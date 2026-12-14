/**
 * The menu is a solar day over Hyderabad. Each page sits at the hour when its subject is
 * happening on a real roof or field, with one line saying what is going on at that moment.
 */

export type DayStop = {
  href: string;
  label: string;
  te: string;
  hour: number;
  /** What solar is doing at this hour, in one line. */
  moment: string;
  momentTe: string;
  /** Shown in the header on wide screens. */
  primary?: boolean;
};

export const REFERENCE_DATE = '2026-03-21';

/**
 * 'live'  — every page shows the real sky over Hyderabad right now (default).
 * 'pages' — each page owns an hour below and navigation moves the sun between them.
 */
export const DAY_MODE: 'live' | 'pages' = 'live';

export const day: DayStop[] = [
  { href: '/farm', label: 'Farms & pumps', te: 'రైతులు & పంపులు', hour: 7.25, moment: 'Panels wake up. Borewell pumps start.', momentTe: 'ప్యానెళ్లు మేల్కొంటాయి. బోరు పంపులు మొదలవుతాయి.', primary: true },
  { href: '/homes', label: 'Homes', te: 'ఇళ్ళు', hour: 9.5, moment: 'Your roof covers the fridge, fans and geyser.', momentTe: 'ఫ్రిజ్, ఫ్యాన్లు, గీజర్ — అన్నీ మీ పైకప్పు నుంచే.', primary: true },
  { href: '/societies', label: 'Housing societies', te: 'సొసైటీలు', hour: 11, moment: 'Lifts and water pumps run on the common roof.', momentTe: 'లిఫ్టులు, నీటి పంపులు కామన్ రూఫ్‌పై నడుస్తాయి.' },
  { href: '/business', label: 'Business & industry', te: 'వ్యాపారం & పరిశ్రమ', hour: 12.5, moment: 'Peak sun meets peak factory load.', momentTe: 'గరిష్ఠ ఎండ, గరిష్ఠ ఫ్యాక్టరీ లోడ్ ఒకేసారి.', primary: true },
  { href: '/how-we-work', label: 'How we engineer', te: 'మా ఇంజనీరింగ్', hour: 14, moment: 'Shadows start to grow. This is why we check them.', momentTe: 'నీడలు పెరగడం మొదలవుతుంది. అందుకే మేము వాటిని లెక్కిస్తాం.' },
  { href: '/subsidies', label: 'Subsidies & rules', te: 'సబ్సిడీలు & నియమాలు', hour: 15, moment: 'The net meter has been running backwards since 10.', momentTe: 'ఉదయం 10 నుంచి నెట్ మీటర్ వెనక్కి తిరుగుతోంది.' },
  { href: '/projects', label: 'Projects', te: 'ప్రాజెక్టులు', hour: 16.25, moment: 'Low sun across the arrays we have built.', momentTe: 'మేము నిర్మించిన ప్లాంట్లపై సాయంత్రం ఎండ.', primary: true },
  { href: '/about', label: 'About us', te: 'మా గురించి', hour: 17.3, moment: 'Panels wind down. The team logs the day.', momentTe: 'ప్యానెళ్లు నెమ్మదిస్తాయి. టీమ్ రోజు లెక్కలు రాస్తుంది.' },
  { href: '/government', label: 'Public lighting', te: 'వీధి దీపాలు', hour: 18.45, moment: 'Batteries take over. Street lights come on.', momentTe: 'బ్యాటరీలు పని మొదలుపెడతాయి. వీధి దీపాలు వెలుగుతాయి.' },
  { href: '/contact', label: 'Contact', te: 'సంప్రదించండి', hour: 19.6, moment: 'Talk to us about tomorrow’s sun.', momentTe: 'రేపటి ఎండ గురించి మాతో మాట్లాడండి.' },
];

export const stopFor = (path: string) => day.find((d) => d.href === path.replace(/\.html$/, '').replace(/^\/te(?=\/|$)/, '').replace(/\/$/, ''));

export const fmtHour = (h: number) => {
  const m = Math.round((((h % 24) + 24) % 24) * 60);
  return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};
