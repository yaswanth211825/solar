/**
 * Real weather over Hyderabad from Open-Meteo (free, no key, no cookies).
 * Only fixed city coordinates are sent; nothing about the visitor. Cached for 10 minutes per tab.
 * If the request fails, everything falls back to the clear-sky model and says so.
 */
import { company } from '../data/company';

export type Weather = {
  /** When Open-Meteo's current values were valid (IST, 'YYYY-MM-DDTHH:mm'). */
  time: string;
  temp: number;
  cloud: number; // %
  ghi: number; // W/m², global horizontal irradiance right now
  isDay: boolean;
  code: number; // WMO weather code
  wind: number; // km/h
  /** Today's 24 hourly values (index = hour IST). */
  hourly: { ghi: number[]; cloud: number[] };
  fetchedAt: number;
};

const URL_ =
  'https://api.open-meteo.com/v1/forecast' +
  `?latitude=${company.hq.lat.toFixed(3)}&longitude=${company.hq.lng.toFixed(3)}` +
  '&current=temperature_2m,cloud_cover,shortwave_radiation,is_day,weather_code,wind_speed_10m' +
  '&hourly=shortwave_radiation,cloud_cover&timezone=Asia%2FKolkata&forecast_days=1';
const KEY = 'vs-wx';
const TTL = 10 * 60 * 1000;

let inflight: Promise<Weather | null> | null = null;
let latest: Weather | null = null;

export const weatherNow = () => latest;

function parse(j: any): Weather | null {
  const c = j?.current, h = j?.hourly;
  if (!c || !h || !Array.isArray(h.shortwave_radiation)) return null;
  const num = (v: unknown, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  return {
    time: String(c.time ?? ''),
    temp: num(c.temperature_2m),
    cloud: Math.max(0, Math.min(100, num(c.cloud_cover))),
    ghi: Math.max(0, num(c.shortwave_radiation)),
    isDay: c.is_day === 1,
    code: num(c.weather_code),
    wind: num(c.wind_speed_10m),
    hourly: {
      ghi: h.shortwave_radiation.slice(0, 24).map((v: unknown) => Math.max(0, num(v))),
      cloud: (h.cloud_cover ?? []).slice(0, 24).map((v: unknown) => Math.max(0, Math.min(100, num(v)))),
    },
    fetchedAt: Date.now(),
  };
}

export function loadWeather(force = false): Promise<Weather | null> {
  if (!force) {
    if (latest && Date.now() - latest.fetchedAt < TTL) return Promise.resolve(latest);
    try {
      const cached = JSON.parse(sessionStorage.getItem(KEY) || 'null') as Weather | null;
      if (cached && Date.now() - cached.fetchedAt < TTL) {
        latest = cached;
        queueMicrotask(() => dispatchEvent(new CustomEvent('weather', { detail: cached })));
        return Promise.resolve(cached);
      }
    } catch {}
  }
  if (inflight) return inflight;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  inflight = fetch(URL_, { signal: ctrl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      const w = parse(j);
      if (w) {
        latest = w;
        try { sessionStorage.setItem(KEY, JSON.stringify(w)); } catch {}
        dispatchEvent(new CustomEvent('weather', { detail: w }));
      }
      return w;
    })
    .catch(() => null)
    .finally(() => { clearTimeout(timer); inflight = null; });
  return inflight;
}

/** Plain-language sky, from the WMO code. */
export function describe(code: number, cloud: number, te = false) {
  const L = (en: string, t: string) => (te ? t : en);
  if (code >= 95) return L('Thunderstorm', 'ఉరుములతో వాన');
  if (code >= 80) return L('Rain showers', 'జల్లులు');
  if (code >= 61) return L('Rain', 'వర్షం');
  if (code >= 51) return L('Drizzle', 'చినుకులు');
  if (code === 45 || code === 48) return L('Fog / haze', 'పొగమంచు');
  if (cloud >= 85) return L('Overcast', 'మేఘావృతం');
  if (cloud >= 50) return L('Mostly cloudy', 'ఎక్కువ మేఘాలు');
  if (cloud >= 20) return L('Partly cloudy', 'కొన్ని మేఘాలు');
  return L('Clear', 'నిర్మలమైన ఆకాశం');
}
