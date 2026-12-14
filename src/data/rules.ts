/**
 * Subsidy, tariff and pricing rules — the single source of truth.
 * Every number on the site is computed from this file. Change it here, it changes everywhere.
 * `verified` is the date someone last checked the sources below.
 */

export const RULES_VERIFIED = { iso: '2026-12-14', label: 'Dec 2026' };

export const PANEL_WP = 550;
/** Typical monthly generation per kWp in Telangana / AP (units). */
export const GEN_PER_KW_MONTH = 120;

export const pmSuryaGhar = {
  standard: { label: 'Standard rate', tier1: 30000, tier2: 18000, cap: 78000 },
  special: { label: 'Special-category state (+10%)', tier1: 33000, tier2: 19800, cap: 85800 },
  rwa: { standardPerKw: 18000, specialPerKw: 19800, kwPerFlat: 3, maxKw: 500 },
  validUntil: '31 March 2027',
  portal: 'https://pmsuryaghar.gov.in/',
};

export const commercial = { gstPct: 5, wdvFull: 0.4, wdvHalf: 0.2 };

/** Indicative turnkey residential prices before subsidy (₹, incl. GST). Confirm quarterly. */
export const residentialPrices = [
  { kw: 1, roofMin: 60, roofMax: 100, min: 55000, max: 75000 },
  { kw: 2, roofMin: 120, roofMax: 200, min: 110000, max: 145000 },
  { kw: 3, roofMin: 180, roofMax: 300, min: 160000, max: 205000 },
  { kw: 4, roofMin: 240, roofMax: 400, min: 200000, max: 260000 },
  { kw: 5, roofMin: 300, roofMax: 500, min: 250000, max: 320000 },
  { kw: 6, roofMin: 360, roofMax: 600, min: 295000, max: 375000 },
  { kw: 8, roofMin: 480, roofMax: 800, min: 385000, max: 485000 },
  { kw: 10, roofMin: 600, roofMax: 1000, min: 475000, max: 600000 },
];

export const ciPricePerKw = (kw: number) => {
  if (kw >= 100) return { min: 35000, max: 45000 };
  if (kw >= 50) return { min: 40000, max: 48000 };
  if (kw >= 25) return { min: 42000, max: 51000 };
  return { min: 45000, max: 55000 };
};

export const pumpSizes = {
  '3': { kwp: '3.0 kWp', panels: '6 × 550 Wp', depthEn: 'Up to ~30 m head', depthTe: 'సుమారు 30 మీ. లోతు వరకు' },
  '5': { kwp: '4.8 kWp', panels: '9 × 550 Wp', depthEn: '~30–50 m head', depthTe: 'సుమారు 30–50 మీ. లోతు' },
  '7.5': { kwp: '6.75 kWp', panels: '12 × 550 Wp', depthEn: '~50–70 m head', depthTe: 'సుమారు 50–70 మీ. లోతు' },
  '10': { kwp: '9.0 kWp', panels: '16–18 × 550 Wp', depthEn: '~70–100 m head', depthTe: 'సుమారు 70–100 మీ. లోతు' },
} as const;
export type PumpHp = keyof typeof pumpSizes;

export type Source = { label: string; url: string };
export type RuleSource = { topic: string; summary: string; links: Source[] };

export const sources: RuleSource[] = [
  {
    topic: 'PM Surya Ghar — homes',
    summary: '₹30,000/kW for the first 2 kW and ₹18,000 for the 3rd kW, capped at ₹78,000. Paid by the Government of India to the consumer after inspection.',
    links: [
      { label: 'National portal', url: 'https://pmsuryaghar.gov.in/' },
      { label: 'PIB, Jul 2024', url: 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2024/jul/doc2024730360201.pdf' },
      { label: 'MNRE guidelines, Sep 2026', url: 'https://solarquarter.com/2026/09/01/pm-surya-ghar-scheme-mnre-details-rooftop-solar-subsidy-guidelines-for-residential-consumers/' },
    ],
  },
  {
    topic: 'Special-category states (incl. Assam & the North-East)',
    summary: '₹33,000/kW for the first 2 kW and ₹19,800 for the 3rd kW, capped at ₹85,800. Housing societies ₹19,800/kW.',
    links: [{ label: 'Rajya Sabha answer, Mar 2025', url: 'https://rsdebate.nic.in/bitstream/123456789/759063/1/PQ_267_11032025_U1428_p475_p475.pdf' }],
  },
  {
    topic: 'Housing societies / RWAs',
    summary: '₹18,000/kW for common facilities, up to 3 kW per house and 500 kW in total, including rooftops residents already have.',
    links: [{ label: 'PIB, Jul 2024', url: 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2024/jul/doc2024730360201.pdf' }],
  },
  {
    topic: 'PM-KUSUM — farms',
    summary: 'Applications go through the state agency (TGREDCO in Telangana, NREDCAP in Andhra Pradesh). Completion extended to 31 Mar 2027 for projects whose PPA/LoA was issued by 31 Dec 2025. KUSUM 2.0 is proposed, not yet approved.',
    links: [
      { label: 'TG extension, May 2026', url: 'https://solarquarter.com/2026/05/19/telangana-regulator-extends-pm-kusum-solar-project-deadlines-until-march-2027/' },
      { label: 'National status, Mar 2026', url: 'https://www.energetica-india.net/news/pm-kusum-scheme-installs-1311-gw-by-march-2026-ppa-projects-extended-until-march-2027' },
      { label: 'TGSPDCL instructions', url: 'https://tgsouthernpower.org/resources/PDF/downloads/Instructions%20-%20PM%20KUSUM.pdf' },
    ],
  },
  {
    topic: 'Business & industry',
    summary: 'No PM Surya Ghar subsidy. Accelerated depreciation at 40% WDV (20% in year one if used under 180 days) and 5% GST on solar systems. Confirm with your CA.',
    links: [{ label: 'Depreciation guide', url: 'https://quickestimate.co/blog/solar-depreciation-accelerated' }],
  },
  {
    topic: 'Telangana & Andhra Pradesh tariffs, FY 2026–27',
    summary: 'TGSPDCL / TGNPDCL LT-I domestic slabs (TGERC order, Mar 2026) and APEPDCL / APSPDCL / APCPDCL Category I(A) slabs, used only to estimate units from your bill.',
    links: [{ label: 'TGSPDCL', url: 'https://tgsouthernpower.org/' }],
  },
];
