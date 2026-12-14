/**
 * The day engine. One instance for the whole visit (the sky canvas is persisted across
 * page navigations), so moving between pages moves the sun instead of reloading it.
 *
 * Contract with pages: <html data-hour="live"> or <html data-hour="9.5">.
 * Emits `day:tick` on window with { hour, alt, az, phase, live } for components.
 */
import { Sky } from '../lib/sky';
import { sunAt, istNow, riseSet, phase } from '../lib/solar';
import { REFERENCE_DATE } from '../data/day';
import { loadWeather, weatherNow } from '../lib/weather';

export type DayTick = { hour: number; alt: number; az: number; phase: string; live: boolean };

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const S = {
  live: true,
  base: 12, // the hour currently shown (before scroll drift)
  from: 12, to: 12, t0: 0, dur: 0,
  preview: null as number | null, // hover preview from the day map
  shown: 12,
  scrub: null as number | null, // user scrubbing the hero
  raf: 0, lastKey: '', lastLive: 0, lastDraw: 0,
};

/** Cloud cover 0..1 for an hour today: real when we have it. */
function cloudAt(hour: number) {
  const wx = weatherNow();
  if (!wx) return 0;
  if (S.live && S.scrub === null && S.preview === null) return wx.cloud / 100;
  const h = ((hour % 24) + 24) % 24, i = Math.floor(h), f = h - i;
  const a = wx.hourly.cloud[i] ?? wx.cloud, b = wx.hourly.cloud[Math.min(23, i + 1)] ?? a;
  return (a + (b - a) * f) / 100;
}

let sky: Sky | null = null;
let canvas: HTMLCanvasElement | null = null;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* Paper colour drifts with the light. Night switches the whole site to the dark theme. */
const SURFACE: [number, number[]][] = [[5.5, [236, 222, 210]], [8.8, [245, 239, 228]], [12.4, [249, 246, 239]], [15.8, [242, 231, 211]], [18.6, [232, 210, 186]]];
const ELEVATED: [number, number[]][] = [[5.5, [248, 239, 230]], [8.8, [252, 249, 243]], [12.4, [255, 254, 251]], [15.8, [250, 243, 231]], [18.6, [243, 229, 212]]];
function sample(stops: [number, number[]][], h: number) {
  if (h <= stops[0][0]) return stops[0][1];
  for (let i = 0; i < stops.length - 1; i++) {
    const [ka, a] = stops[i], [kb, b] = stops[i + 1];
    if (h <= kb) { const t = (h - ka) / (kb - ka); return a.map((v, j) => Math.round(lerp(v, b[j], t))); }
  }
  return stops[stops.length - 1][1];
}

function dateFor() { return S.live ? istNow().dateStr : REFERENCE_DATE; }

function applyDaylight(hour: number, alt: number, az: number) {
  const h = ((hour % 24) + 24) % 24;
  const dark = alt < -4;
  const key = `${dark}|${Math.round(h * 20)}|${Math.round(alt)}|${Math.round(az / 3)}`;
  if (key === S.lastKey) return;
  S.lastKey = key;
  root.dataset.theme = dark ? 'dark' : 'light';
  if (!dark) {
    root.style.setProperty('--surface', `rgb(${sample(SURFACE, h).join(',')})`);
    root.style.setProperty('--elevated', `rgb(${sample(ELEVATED, h).join(',')})`);
  } else {
    root.style.removeProperty('--surface');
    root.style.removeProperty('--elevated');
  }
  // Shadows fall away from the sun: long and sideways at dawn/dusk, short at noon.
  const up = clamp(alt / 75);
  const len = alt > 0 ? lerp(26, 5, up) : 6;
  const dir = Math.sin((az * Math.PI) / 180);
  root.style.setProperty('--sh-x', `${(-dir * len).toFixed(1)}px`);
  root.style.setProperty('--sh-y', `${(5 + len * 0.45).toFixed(1)}px`);
  root.style.setProperty('--sh-b', `${(14 + len).toFixed(0)}px`);
  root.style.setProperty('--sh-a', (alt > 0 ? 0.1 + 0.08 * (1 - up) : 0.28).toFixed(3));
  // Text that sits directly on the sky.
  root.dataset.sky = alt > 14 ? 'light' : 'dark';
  root.style.setProperty('--sun-alt', alt.toFixed(1));
  root.style.setProperty('--sun-k', clamp((h - 6) / 12.5).toFixed(3));
}

function readTarget() {
  const v = root.dataset.hour || 'live';
  if (v === 'live') return { live: true, hour: istNow().hour };
  return { live: false, hour: parseFloat(v) };
}

/** Move the sun to the page's hour. Long jumps travel forward through the night. */
function goTo(animate: boolean) {
  const t = readTarget();
  S.live = t.live;
  let to = t.hour;
  const from = S.shown;
  if (animate && !reduced.matches) {
    if (to - from < -6) to += 24;
    S.from = from; S.to = to; S.t0 = performance.now();
    S.dur = Math.min(2200, 900 + Math.abs(to - from) * 110);
  } else {
    S.from = S.to = S.base = to; S.dur = 0;
  }
  kick();
}

function scrollDrift() {
  if (S.live) return 0;
  const max = document.documentElement.scrollHeight - innerHeight;
  return max > 0 ? clamp(scrollY / max) * 0.75 : 0;
}

function frame(now: number) {
  S.raf = 0;
  let animating = false;
  if (S.dur > 0) {
    const t = clamp((now - S.t0) / S.dur);
    S.base = lerp(S.from, S.to, ease(t));
    animating = t < 1;
    if (!animating) { S.dur = 0; S.base = S.to % 24; }
  } else if (S.live && now - S.lastLive > 30000) {
    S.base = istNow().hour; S.lastLive = now;
  }

  let hour = S.scrub ?? S.base + scrollDrift();
  if (S.preview !== null) hour = S.preview;
  // Smooth toward the target so preview/scrub never jumps.
  const diff = hour - S.shown;
  S.shown = Math.abs(diff) > 12 || animating ? hour : S.shown + diff * (reduced.matches ? 1 : 0.18);
  if (Math.abs(hour - S.shown) > 0.002) animating = true;

  const date = dateFor();
  const { alt, az } = sunAt(S.shown, date);
  applyDaylight(S.shown, alt, az);

  const forced = root.classList.contains('map-open') || root.classList.contains('sky-scrub');
  const cloud = cloudAt(S.shown);
  const idle = !animating;
  if (sky && canvas && (scrollY < innerHeight * 1.2 || forced) && !(idle && now - S.lastDraw < 40)) {
    S.lastDraw = now;
    const { rise, set } = riseSet(date);
    const frac = clamp((S.shown - rise) / Math.max(1, set - rise), -0.15, 1.15);
    const sunX = lerp(0.12, 0.88, frac);
    const sunY = clamp(0.16 + Math.sin((Math.max(alt, -10) * Math.PI) / 180) * 0.78, -0.2, 1);
    sky.draw(sunX, sunY, alt, reduced.matches ? 0 : now / 1000, cloud);
  }

  const detail: DayTick = { hour: ((S.shown % 24) + 24) % 24, alt, az, phase: phase(alt, S.shown % 24), live: S.live };
  window.dispatchEvent(new CustomEvent<DayTick>('day:tick', { detail }));

  // Stars twinkle and clouds drift only while the sky is on screen.
  const ambient = (alt < -2 || cloud > 0.03) && (scrollY < innerHeight || forced) && !reduced.matches && !document.hidden;
  if (animating || ambient) kick();
  else if (S.live) setTimeout(kick, 30000);
}

function kick() { if (!S.raf) S.raf = requestAnimationFrame(frame); }

export const day = {
  preview(h: number | null) { S.preview = h; kick(); },
  scrub(h: number | null) { S.scrub = h; kick(); },
  get hour() { return S.shown; },
  get live() { return S.live; },
};
(window as any).__day = day;

function mount() {
  const c = document.getElementById('sky-canvas') as HTMLCanvasElement | null;
  if (c && c !== canvas) { canvas = c; sky = new Sky(c); }
}

let booted = false;
export function bootDay() {
  if (booted) return;
  booted = true;
  mount();
  S.shown = readTarget().hour;
  goTo(false);
  addEventListener('scroll', kick, { passive: true });
  addEventListener('weather', kick);
  loadWeather();
  setInterval(() => loadWeather(), 10 * 60 * 1000);
  addEventListener('resize', kick, { passive: true });
  // The router copies the new page's <html> attributes over ours; carry the live sky across
  // so there is no flash of daytime theme at night, then force a re-apply after the swap.
  document.addEventListener('astro:before-swap', (e: any) => {
    const next = e.newDocument.documentElement as HTMLElement;
    for (const a of ['data-theme', 'data-sky', 'style']) { const v = root.getAttribute(a); if (v !== null) next.setAttribute(a, v); }
    for (const c of ['loaded', 'seen', 'lights-on']) next.classList.toggle(c, root.classList.contains(c));
  });
  document.addEventListener('astro:after-swap', () => { mount(); S.preview = null; S.scrub = null; S.lastKey = ''; goTo(true); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
}
