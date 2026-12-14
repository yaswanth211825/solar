/**
 * What a rooftop array is producing. Uses measured/forecast irradiance when we have it
 * (Open-Meteo), otherwise a clear-sky model from the sun's altitude, and says which.
 */
import { sunAt, riseSet } from './solar';
import type { Weather } from './weather';

/** System losses: inverter, wiring, heat, dust. 0.78 is a fair Deccan figure. */
export const PR = 0.78;
/** Tilted panels collect a bit more than flat ground (≈ 1.1 at 15–20° south in Hyderabad). */
const TILT_GAIN = 1.1;

/** Haurwitz clear-sky GHI (W/m²) from solar altitude in degrees. */
export const clearSkyGhi = (altDeg: number) => {
  if (altDeg <= 0) return 0;
  const s = Math.sin((altDeg * Math.PI) / 180);
  return 1098 * s * Math.exp(-0.057 / s);
};

/** kW from an array of `kwp` at irradiance `ghi`. */
export const kwFromGhi = (kwp: number, ghi: number) => Math.max(0, (ghi / 1000) * TILT_GAIN * PR * kwp);

/** Irradiance at a (fractional) hour today: real if we have it, else clear-sky. */
export function ghiAt(hour: number, dateStr: string, wx: Weather | null) {
  const { alt } = sunAt(hour, dateStr);
  if (alt <= 0) return { ghi: 0, real: !!wx };
  if (!wx) return { ghi: clearSkyGhi(alt), real: false };
  // Hourly values are means for the hour starting at that index; interpolate between centres.
  const t = hour - 0.5, i = Math.floor(t), f = t - i;
  const a = wx.hourly.ghi[Math.max(0, Math.min(23, i))] ?? 0;
  const b = wx.hourly.ghi[Math.max(0, Math.min(23, i + 1))] ?? 0;
  return { ghi: a + (b - a) * f, real: true };
}

/** Units (kWh) a `kwp` array makes today between sunrise and `until`. */
export function unitsToday(kwp: number, dateStr: string, wx: Weather | null, until = 24) {
  const { rise, set } = riseSet(dateStr);
  let sum = 0;
  for (let h = rise; h < Math.min(set, until); h += 0.1) sum += kwFromGhi(kwp, ghiAt(h, dateStr, wx).ghi) * 0.1;
  return sum;
}
