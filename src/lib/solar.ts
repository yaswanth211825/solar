/** NOAA solar position for Hyderabad, in IST. Ported from the prototype. */

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;
export const HYD = { lat: 17.38405, lng: 78.45636 };

export function istNow() {
  const now = new Date();
  const d = new Date(now.getTime() + (now.getTimezoneOffset() + 330) * 60000);
  const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return { dateStr, hour: d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600 };
}

/** Altitude and azimuth (degrees) of the sun at `hour` IST on `dateStr`. */
export function sunAt(hour: number, dateStr: string, lat = HYD.lat, lng = HYD.lng) {
  const minutes = hour * 60;
  const [y, m, d] = dateStr.split('-').map(Number);
  const jd = Date.UTC(y, m - 1, d, 0, minutes - 330, 0) / 86400000 + 2440587.5;
  const jc = (jd - 2451545) / 36525;
  const L0 = (280.46646 + jc * (36000.76983 + jc * 0.0003032)) % 360;
  const M = 357.52911 + jc * (35999.05029 - 0.0001537 * jc);
  const e = 0.016708634 - jc * (0.000042037 + 0.0000001267 * jc);
  const C = Math.sin(M * DEG) * (1.914602 - jc * (0.004817 + 0.000014 * jc)) +
    Math.sin(2 * M * DEG) * (0.019993 - 0.000101 * jc) + Math.sin(3 * M * DEG) * 0.000289;
  const omega = 125.04 - 1934.136 * jc;
  const lambda = L0 + C - 0.00569 - 0.00478 * Math.sin(omega * DEG);
  const eps0 = 23 + (26 + (21.448 - jc * (46.815 + jc * (0.00059 - jc * 0.001813))) / 60) / 60;
  const eps = eps0 + 0.00256 * Math.cos(omega * DEG);
  const decl = Math.asin(Math.sin(eps * DEG) * Math.sin(lambda * DEG));
  const yv = Math.tan((eps / 2) * DEG) ** 2;
  const eqTime = 4 * RAD * (yv * Math.sin(2 * L0 * DEG) - 2 * e * Math.sin(M * DEG) +
    4 * e * yv * Math.sin(M * DEG) * Math.cos(2 * L0 * DEG) -
    0.5 * yv * yv * Math.sin(4 * L0 * DEG) - 1.25 * e * e * Math.sin(2 * M * DEG));
  const tst = (((minutes + eqTime + 4 * lng - 330) % 1440) + 1440) % 1440;
  const ha = (tst / 4 - 180) * DEG;
  const latR = lat * DEG;
  const cosZ = Math.max(-1, Math.min(1, Math.sin(latR) * Math.sin(decl) + Math.cos(latR) * Math.cos(decl) * Math.cos(ha)));
  const zen = Math.acos(cosZ);
  const alt = 90 - zen * RAD;
  let az = 180;
  const sinZ = Math.sin(zen);
  if (sinZ > 1e-6) {
    const cosAz = Math.max(-1, Math.min(1, (Math.sin(decl) - Math.sin(latR) * cosZ) / (Math.cos(latR) * sinZ)));
    az = Math.acos(cosAz) * RAD;
    if (ha > 0) az = 360 - az;
  }
  return { alt, az };
}

export function riseSet(dateStr: string) {
  let rise = 6.3, set = 18.3;
  for (let h = 4.5; h <= 8.5; h += 1 / 60) if (sunAt(h, dateStr).alt >= -0.83) { rise = h; break; }
  for (let h = 16.5; h <= 20.5; h += 1 / 60) if (sunAt(h, dateStr).alt <= -0.83) { set = h; break; }
  return { rise, set };
}

export function phase(alt: number, hour: number) {
  if (alt < -6) return 'Night';
  if (alt < 6) return hour < 12 ? 'Dawn' : 'Dusk';
  if (alt < 30) return hour < 12 ? 'Morning' : 'Afternoon';
  return 'Midday';
}
