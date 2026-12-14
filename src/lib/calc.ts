/**
 * Sizing and money maths. Pure functions, no DOM — safe to unit test.
 */
import { branches, type Branch } from '../data/company';
import {
  GEN_PER_KW_MONTH, PANEL_WP, pmSuryaGhar, residentialPrices, ciPricePerKw, commercial,
} from '../data/rules';

export type Region = 'TG' | 'AP' | 'AS';
export type Place = {
  pin: string; town: string; state: string; region: Region; discom: string;
  branch: Branch; special: boolean;
};

const B = (id: string) => branches.find((b) => b.id === id)!;

/** Pincode → state, DISCOM, nearest branch, and which subsidy rate applies. */
export function resolvePincode(raw: string): Place {
  const pin = String(raw || '').replace(/\D/g, '').slice(0, 6);
  const p3 = parseInt(pin.slice(0, 3), 10);
  const base = { pin, special: false } as const;
  if (pin.length < 3 || Number.isNaN(p3))
    return { ...base, pin: '500038', town: 'Hyderabad', state: 'Telangana', region: 'TG', discom: 'TGSPDCL', branch: B('hyd') };
  if (p3 >= 781 && p3 <= 788)
    return { ...base, town: 'Assam', state: 'Assam', region: 'AS', discom: 'APDCL', branch: B('hyd'), special: true };
  if (p3 >= 790 && p3 <= 799)
    return { ...base, town: 'North-East', state: 'North-East', region: 'AS', discom: 'State DISCOM', branch: B('hyd'), special: true };
  if (p3 >= 530 && p3 <= 535)
    return { ...base, town: p3 === 533 ? 'Kakinada' : 'Visakhapatnam', state: 'Andhra Pradesh', region: 'AP', discom: 'APEPDCL', branch: B('vzg') };
  if ((p3 >= 515 && p3 <= 518) || p3 === 524)
    return { ...base, town: p3 === 518 ? 'Kurnool' : 'Kadapa', state: 'Andhra Pradesh', region: 'AP', discom: 'APSPDCL', branch: B('vmp') };
  if (p3 >= 520 && p3 <= 523)
    return { ...base, town: 'Vijayawada', state: 'Andhra Pradesh', region: 'AP', discom: 'APCPDCL', branch: B('vzg') };
  if (p3 === 501)
    return { ...base, town: pin === '501141' ? 'Tandur' : 'Vikarabad', state: 'Telangana', region: 'TG', discom: 'TGSPDCL', branch: B('tan') };
  if (p3 >= 503 && p3 <= 507) {
    const t: Record<number, string> = { 503: 'Nizamabad', 504: 'Adilabad', 505: 'Karimnagar', 506: 'Warangal', 507: 'Khammam' };
    return { ...base, town: t[p3], state: 'Telangana', region: 'TG', discom: 'TGNPDCL', branch: B('adb') };
  }
  if (p3 >= 500 && p3 <= 509)
    return { ...base, town: p3 === 509 ? 'Mahbubnagar' : 'Hyderabad', state: 'Telangana', region: 'TG', discom: 'TGSPDCL', branch: B('hyd') };
  return { ...base, town: 'Outside our service area', state: '—', region: 'TG', discom: 'Your DISCOM', branch: B('hyd') };
}

const slab = (u: number, from: number, size: number) => Math.min(Math.max(u - from, 0), size);

/** Domestic monthly bill estimate (FY 2026–27 slabs). Used only to turn a bill into units. */
export function domesticBill(units: number, region: Region, loadKw = 1): number {
  const u = Math.max(0, Math.round(units));
  const load = Math.max(1, loadKw);
  if (region === 'AP') {
    const energy = slab(u, 0, 30) * 1.9 + slab(u, 30, 45) * 3 + slab(u, 75, 50) * 4.5 +
      slab(u, 125, 100) * 6 + slab(u, 225, 175) * 8.75 + Math.max(u - 400, 0) * 9.75;
    const cust = u <= 30 ? 25 : u <= 75 ? 30 : u <= 125 ? 45 : u <= 225 ? 50 : 55;
    return Math.round(energy + cust + load * 10);
  }
  if (region === 'AS') {
    const energy = slab(u, 0, 120) * 4.25 + slab(u, 120, 120) * 6.3 + slab(u, 240, 60) * 7.2 +
      slab(u, 300, 200) * 7.4 + Math.max(u - 500, 0) * 8.19;
    return Math.round(energy + load * 70);
  }
  let energy: number, cust: number;
  if (u <= 100) { energy = slab(u, 0, 50) * 1.95 + slab(u, 50, 50) * 3.1; cust = u <= 50 ? 40 : 70; }
  else if (u <= 200) { energy = 100 * 3.4 + (u - 100) * 4.8; cust = 90; }
  else {
    energy = 200 * 5.1 + slab(u, 200, 100) * 7.7 + slab(u, 300, 100) * 9 + slab(u, 400, 400) * 9.5 + Math.max(u - 800, 0) * 10;
    cust = u <= 300 ? 100 : u <= 400 ? 120 : u <= 800 ? 140 : 160;
  }
  return Math.round(energy + cust + load * (u > 800 ? 50 : 10) + u * 0.06);
}

export function unitsFromBill(bill: number, region: Region): number {
  const load = Math.max(1, Math.min(10, Math.round(bill / 1100)));
  let lo = 0, hi = 3000;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (domesticBill(mid, region, load) < bill) lo = mid + 1; else hi = mid;
  }
  return lo;
}

export function homeSubsidy(kw: number, special: boolean) {
  const r = special ? pmSuryaGhar.special : pmSuryaGhar.standard;
  const first = Math.min(kw, 2) * r.tier1;
  const third = kw >= 3 ? r.tier2 : 0;
  return { first, third, total: Math.min(first + third, r.cap), cap: r.cap, rate: r };
}

export function priceBand(kw: number) {
  const exact = residentialPrices.find((p) => p.kw === kw);
  if (exact) return exact;
  const lo = [...residentialPrices].reverse().find((p) => p.kw < kw) ?? residentialPrices[0];
  const hi = residentialPrices.find((p) => p.kw > kw) ?? residentialPrices[residentialPrices.length - 1];
  const t = hi.kw === lo.kw ? 0 : (kw - lo.kw) / (hi.kw - lo.kw);
  const r = (a: number, b: number) => Math.round((a + (b - a) * t) / 1000) * 1000;
  return { kw, roofMin: kw * 60, roofMax: kw * 100, min: r(lo.min, hi.min), max: r(lo.max, hi.max) };
}

/** Everything the Homes page needs from a bill + pincode. */
export function sizeHome(bill: number, pin: string, kwOverride?: number | null) {
  const place = resolvePincode(pin);
  const units = unitsFromBill(bill, place.region);
  const recommended = Math.max(1, Math.min(10, Math.round(units / GEN_PER_KW_MONTH)));
  const kw = kwOverride ? Math.max(1, Math.min(10, Math.round(kwOverride))) : recommended;
  const panels = Math.ceil((kw * 1000) / PANEL_WP);
  const gen = kw * GEN_PER_KW_MONTH;
  const after = domesticBill(Math.max(0, units - gen), place.region, kw);
  const saving = Math.max(0, bill - after);
  const price = priceBand(kw);
  const subsidy = homeSubsidy(kw, place.special);
  const netMin = Math.max(0, price.min - subsidy.total);
  const netMax = Math.max(0, price.max - subsidy.total);
  const payback = saving > 0 ? (netMin + netMax) / 2 / (saving * 12) : Infinity;
  return { place, units, recommended, kw, panels, gen, after, saving, price, subsidy, netMin, netMax, payback };
}

export function sizeSociety(o: { flats: number; kw: number; existingKw: number; tariff: number; special: boolean }) {
  const r = pmSuryaGhar.rwa;
  const cap = Math.max(0, Math.min(o.flats * r.kwPerFlat, r.maxKw) - o.existingKw);
  const subsidisedKw = Math.min(o.kw, cap);
  const perKw = o.special ? r.specialPerKw : r.standardPerKw;
  const subsidy = subsidisedKw * perKw;
  const p = ciPricePerKw(o.kw);
  const capex = o.kw * (p.min + p.max) / 2;
  const yearly = o.kw * GEN_PER_KW_MONTH * 12 * o.tariff;
  const net = Math.max(0, capex - subsidy);
  return { cap, subsidisedKw, perKw, subsidy, capex, net, yearly, payback: yearly ? net / yearly : Infinity, perFlat: o.flats ? net / o.flats : 0 };
}

export function sizeBusiness(o: { kw: number; tariff: number; taxRate: number; fullYear: boolean }) {
  const p = ciPricePerKw(o.kw);
  const capex = o.kw * (p.min + p.max) / 2;
  const units = o.kw * GEN_PER_KW_MONTH * 12;
  const yearly = units * o.tariff;
  let wdv = capex;
  const schedule = Array.from({ length: 5 }, (_, i) => {
    const rate = i === 0 && !o.fullYear ? commercial.wdvHalf : commercial.wdvFull;
    const dep = wdv * rate;
    const row = { year: i + 1, opening: wdv, rate, dep, shield: dep * o.taxRate, closing: wdv - dep };
    wdv -= dep;
    return row;
  });
  return { perKw: p, capex, units, yearly, schedule, payback: yearly ? (capex - schedule[0].shield) / yearly : Infinity };
}

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
export const lakh = (n: number) => (n >= 100000 ? `₹${(n / 100000).toFixed(n >= 1e6 ? 1 : 2)} L` : inr(n));
