/**
 * Site-wide small details: loader, live clock, day map, scroll reveals, header behaviour,
 * real-time street lights. Booted once; re-binds page-level pieces after each navigation.
 */
import type { DayTick } from './day-engine';
import { istNow, riseSet, sunAt } from '../lib/solar';
import { fmtHour } from '../data/day';
import { weatherNow } from '../lib/weather';
import { clearSkyGhi, ghiAt, kwFromGhi } from '../lib/pv';
import { trClient, basePath } from '../i18n';

const root = document.documentElement;
const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll<T>(s)];

/* ---------------- loader: cells light with real load progress ---------------- */
function runLoader() {
  const el = $('[data-loader]');
  if (!el || root.classList.contains('seen') || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('loaded');
    return;
  }
  const cells = $$('i', el);
  const pct = $('[data-loader-pct]', el);
  const tasks: Promise<unknown>[] = [document.fonts.ready];
  for (const img of $$<HTMLImageElement>('img')) {
    if (!img.complete) tasks.push(new Promise((r) => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); }));
  }
  tasks.push(new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); // first sky frame
  let done = 0, shown = 0;
  const total = tasks.length;
  tasks.forEach((t) => t.then(() => done++));
  const started = performance.now();
  const step = () => {
    const real = done / total;
    const elapsed = performance.now() - started;
    // Never faster than a glance (so it reads), never held hostage by a slow image.
    const target = elapsed > 4000 ? 1 : Math.min(real, elapsed / 650);
    const lit = Math.min(cells.length, Math.max(shown, Math.round(target * cells.length)));
    for (let i = shown; i < lit; i++) cells[i].classList.add('on');
    shown = lit;
    if (pct) pct.textContent = String(Math.round((lit / cells.length) * 100)).padStart(2, '0');
    if (lit < cells.length) return requestAnimationFrame(step);
    // sunlight sweeps diagonally across the finished module, then it opens into the page
    cells.forEach((c, i) => setTimeout(() => c.classList.add('glint'), ((i % 6) + Math.floor(i / 6)) * 22));
    setTimeout(() => { root.classList.add('loaded'); try { sessionStorage.setItem('vs-seen', '1'); } catch {} }, 420);
  };
  requestAnimationFrame(step);
}

/* ---------------- header clock + day-map sun ---------------- */
const PHASE_TE: Record<string, string> = { Night: 'రాత్రి', Dawn: 'తెల్లవారుజాము', Dusk: 'సంధ్య', Morning: 'ఉదయం', Afternoon: 'మధ్యాహ్నం తర్వాత', Midday: 'మధ్యాహ్నం' };
function bindClock() {
  addEventListener('day:tick', (e) => {
    // Looked up each tick: the header is swapped when the language changes.
    const clock = $('[data-clock]');
    const menuSun = $<SVGCircleElement>('[data-menu-sun]');
    const { hour, alt, phase, live } = (e as CustomEvent<DayTick>).detail;
    const L = trClient();
    const ph = L(phase, PHASE_TE[phase] ?? phase);
    if (clock) clock.textContent = `${fmtHour(hour)} IST · ${live ? ph : L(`${ph} preview`, `${ph} ప్రివ్యూ`)}`;
    if (menuSun) {
      const t = Math.max(0, Math.min(1, (hour - 6) / 12.5));
      menuSun.setAttribute('cx', String(2 + t * 24));
      menuSun.setAttribute('cy', String(14 - Math.sin(t * Math.PI) * 12));
      menuSun.setAttribute('opacity', alt > -4 ? '1' : '0.35');
    }
  });
}

/* ---------------- street lights follow the real sunset ---------------- */
function bindLights() {
  const update = () => {
    const { dateStr, hour } = istNow();
    const { alt } = sunAt(hour, dateStr);
    const { set, rise } = riseSet(dateStr);
    const on = alt < 2;
    root.classList.toggle('lights-on', on);
    const note = $('[data-lights-note]');
    const L = trClient();
    if (note) note.textContent = on
      ? L(`Lights on since ${fmtHour(set)} · Hyderabad sunrise ${fmtHour(rise)}`, `${fmtHour(set)} నుంచి దీపాలు వెలుగుతున్నాయి · హైదరాబాద్ సూర్యోదయం ${fmtHour(rise)}`)
      : L(`Street lights switch on at sunset — ${fmtHour(set)} IST today`, `సూర్యాస్తమయానికి వీధి దీపాలు వెలుగుతాయి — ఈ రోజు ${fmtHour(set)} IST`);
  };
  update();
  setInterval(update, 60000);
  document.addEventListener('astro:page-load', update);
}

/* ---------------- day map (menu): today's real solar day ---------------- */
function bindDayMap() {
  const dlg = $('[data-daymap]');
  if (!dlg || dlg.dataset.bound) return;
  dlg.dataset.bound = '1';
  const openers = () => $$('[data-daymap-open]');
  const L = trClient();
  const day = (window as any).__day as { preview(h: number | null): void } | undefined;
  const H0 = 5, H1 = 21, BASE = 230, TOP = 30;
  const X = (h: number) => ((h - H0) / (H1 - H0)) * 1000;
  let lastFocus: HTMLElement | null = null;

  const nowCaption = () => {
    const { dateStr, hour } = istNow();
    const wx = weatherNow();
    const { rise } = riseSet(dateStr);
    const kw = kwFromGhi(1, ghiAt(hour, dateStr, wx).ghi);
    const cap = $('[data-dm-caption]', dlg);
    if (!cap) return;
    cap.textContent = kw > 0.01
      ? L(`Now ${fmtHour(hour)} · 1 kW of panels is making ${kw.toFixed(2)} kW`, `ఇప్పుడు ${fmtHour(hour)} · 1 kW ప్యానెళ్లు ${kw.toFixed(2)} kW ఇస్తున్నాయి`)
      : L(`Now ${fmtHour(hour)} · panels resting · sunrise ${fmtHour(rise)}`, `ఇప్పుడు ${fmtHour(hour)} · ప్యానెళ్లు విశ్రాంతిలో · సూర్యోదయం ${fmtHour(rise)}`);
  };

  const draw = () => {
    const { dateStr, hour: now } = istNow();
    const wx = weatherNow();
    const { rise, set } = riseSet(dateStr);
    const peak = clearSkyGhi(sunAt((rise + set) / 2, dateStr).alt) || 1;
    const Yarc = (h: number) => {
      const { alt } = sunAt(h, dateStr);
      return alt > 0 ? BASE - (clearSkyGhi(alt) / peak) * (BASE - TOP) : Math.min(252, BASE - alt * 1.1);
    };
    const pts: string[] = [];
    const area: string[] = [];
    for (let h = H0; h <= H1 + 0.001; h += 0.1) {
      pts.push(`${pts.length ? 'L' : 'M'}${X(h).toFixed(1)},${Yarc(h).toFixed(1)}`);
      if (h >= rise && h <= set) area.push(`L${X(h).toFixed(1)},${(BASE - (ghiAt(h, dateStr, wx).ghi / peak) * (BASE - TOP)).toFixed(1)}`);
    }
    $('[data-dm-arc]', dlg)?.setAttribute('d', pts.join(''));
    $('[data-dm-area]', dlg)?.setAttribute('d', area.length ? `M${X(rise).toFixed(1)},${BASE}${area.join('')}L${X(set).toFixed(1)},${BASE}Z` : '');
    const ticks = $('[data-dm-ticks]', dlg);
    if (ticks) ticks.innerHTML = [
      ...[6, 9, 12, 15, 18].map((h) => `<line x1="${X(h)}" x2="${X(h)}" y1="${BASE}" y2="${BASE + 6}"/><text x="${X(h)}" y="${BASE + 24}">${fmtHour(h)}</text>`),
      `<text x="${X(rise)}" y="${BASE - 10}" style="fill:#ffd9a8">↑ ${fmtHour(rise)}</text>`,
      `<text x="${X(set)}" y="${BASE - 10}" style="fill:#ffd9a8">${fmtHour(set)} ↓</text>`,
    ].join('');
    const dots = $('[data-dm-dots]', dlg);
    if (dots) dots.innerHTML = $$<HTMLAnchorElement>('a[data-stop]', dlg).map((a) => {
      const h = parseFloat(a.dataset.stop!);
      return `<circle class="dot" r="6" cx="${X(h).toFixed(1)}" cy="${Math.min(BASE, Yarc(h)).toFixed(1)}" data-dot="${a.dataset.stop}"/>`;
    }).join('');
    const nowG = $('[data-dm-now]', dlg);
    const nx = String(X(Math.max(H0, Math.min(H1, now))));
    const line = nowG?.querySelector('line');
    line?.setAttribute('x1', nx); line?.setAttribute('x2', nx);
    const sun = nowG?.querySelector('circle');
    sun?.setAttribute('cx', nx); sun?.setAttribute('cy', String(Math.min(BASE, Yarc(now))));
    sun?.setAttribute('opacity', now > rise && now < set ? '1' : '0.35');
    const src = $('[data-dm-src]', dlg);
    if (src) src.textContent = wx
      ? L(`· live weather, Open-Meteo ${wx.time.slice(11)} IST`, `· ప్రత్యక్ష వాతావరణం, Open-Meteo ${wx.time.slice(11)} IST`)
      : L('· clear-sky estimate (weather unavailable)', '· అంచనా (వాతావరణ సమాచారం అందలేదు)');
    nowCaption();
  };

  const open = () => {
    lastFocus = document.activeElement as HTMLElement;
    draw();
    dlg.hidden = false;
    root.classList.add('map-open');
    requestAnimationFrame(() => dlg.classList.add('open'));
    openers().forEach((b) => b.setAttribute('aria-expanded', 'true'));
    root.style.overflow = 'hidden';
    const here = basePath(location.pathname);
    const current = $$<HTMLAnchorElement>('a[data-stop]', dlg).find((a) => basePath(a.pathname) === here);
    (current ?? $<HTMLAnchorElement>('a[data-stop]', dlg))?.focus();
  };
  const close = () => {
    dlg.classList.remove('open');
    root.classList.remove('map-open');
    dlg.hidden = true;
    openers().forEach((b) => b.setAttribute('aria-expanded', 'false'));
    root.style.overflow = '';
    day?.preview(null);
    lastFocus?.focus?.();
  };
  const unpreview = () => {
    day?.preview(null);
    $$('[data-dot]', dlg).forEach((d) => d.classList.remove('on'));
    nowCaption();
  };
  // The menu button lives in the header; delegate so a swapped header still opens this dialog.
  (dlg as any).__open = open;
  $$('[data-daymap-close]', dlg).forEach((b) => b.addEventListener('click', close));
  addEventListener('weather', () => { if (!dlg.hidden) draw(); });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { // keep focus inside the dialog
      const f = $$<HTMLElement>('a, button', dlg);
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  for (const a of $$<HTMLAnchorElement>('a[data-stop]', dlg)) {
    const preview = () => {
      const h = parseFloat(a.dataset.stop!);
      day?.preview(h);
      $$('[data-dot]', dlg).forEach((d) => d.classList.toggle('on', d.getAttribute('data-dot') === a.dataset.stop));
      const cap = $('[data-dm-caption]', dlg);
      if (cap) cap.textContent = L(
        `Sky preview: ${fmtHour(h)} · ${a.dataset.label}. Move away to return to the live sky.`,
        `ఆకాశ ప్రివ్యూ: ${fmtHour(h)} · ${a.dataset.label}. ప్రత్యక్ష ఆకాశానికి తిరిగి రావడానికి పక్కకు జరపండి.`,
      );
    };
    a.addEventListener('pointerenter', preview);
    a.addEventListener('focus', preview);
    a.addEventListener('pointerleave', unpreview);
    a.addEventListener('click', close);
  }
}

/* ---------------- per-page: active nav, reveals, header hide ---------------- */
let io: IntersectionObserver | null = null;
function bindPage() {
  bindDayMap();
  const path = basePath(location.pathname);
  for (const a of $$<HTMLAnchorElement>('[data-nav], a[data-stop]')) {
    if (basePath(a.pathname) === path) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }

  io?.disconnect();
  io = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) { en.target.classList.add('in'); io!.unobserve(en.target); }
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('[data-reveal]').forEach((el) => io!.observe(el));
}

function bindHeaderHide() {
  let last = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    root.classList.toggle('hide-header', y > 240 && y > last + 4);
    if (y < last - 4 || y < 240) root.classList.remove('hide-header');
    last = y;
  }, { passive: true });
}

document.addEventListener('click', (e) => {
  const btn = (e.target as Element | null)?.closest?.('[data-daymap-open]');
  if (!btn) return;
  const dlg = $('[data-daymap]') as any;
  dlg?.__open?.();
});

let booted = false;
export function bootUI() {
  if (booted) return;
  booted = true;
  runLoader();
  bindClock();
  bindLights();
  bindDayMap();
  bindHeaderHide();
  bindPage();
  document.addEventListener('astro:before-swap', (e: any) => {
    // The loader belongs to the first hard load only.
    e.newDocument.documentElement.classList.add('loaded');
    e.newDocument.querySelector('[data-loader]')?.remove();
  });
  document.addEventListener('astro:after-swap', () => root.classList.add('loaded'));
  document.addEventListener('astro:page-load', bindPage);
}
