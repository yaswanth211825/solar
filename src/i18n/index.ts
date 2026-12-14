/**
 * Two languages, one site. English lives at /, Telugu at /te/…, built from the same page files.
 * In a component:   const L = tr(langOf(Astro.url.pathname));   {L('Homes', 'ఇళ్ళు')}
 * In a client script: const L = trClient();                    L('Importing', 'దిగుమతి')
 */
export type Lang = 'en' | 'te';
export const LANGS: Lang[] = ['en', 'te'];

export const langOf = (path: string): Lang => (/^\/te(\/|\.html$|$)/.test(path) ? 'te' : 'en');

/** Strip the language prefix and .html: '/te/homes.html' → '/homes'. */
export const basePath = (path: string) => {
  // Static builds report the home page as '/index' or '/te/index'.
  const p = path.replace(/\.html$/, '').replace(/\/index$/, '').replace(/^\/te(?=\/|$)/, '') || '/';
  return p.length > 1 ? p.replace(/\/$/, '') : p;
};

/** Localise an internal link: href('te', '/homes?bill=1') → '/te/homes?bill=1'. */
export const href = (lang: Lang, path: string) => {
  if (lang === 'en' || !path.startsWith('/') || path.startsWith('/te/')) return path;
  return path === '/' ? '/te' : path.startsWith('/?') || path.startsWith('/#') ? `/te${path.slice(1)}` : `/te${path}`;
};

/** The same page in the other language. */
export const otherLang = (lang: Lang): Lang => (lang === 'en' ? 'te' : 'en');
export const swapHref = (path: string) => href(otherLang(langOf(path)), basePath(path));

export const tr = (lang: Lang) => (en: string, te: string) => (lang === 'te' ? te : en);

/** Static paths for every page file under src/pages/[...lang]/. */
export const langPaths = () => [{ params: { lang: undefined } }, { params: { lang: 'te' } }];

/* ---------- client side ---------- */
export const clientLang = (): Lang => (typeof document !== 'undefined' && document.documentElement.lang === 'te' ? 'te' : 'en');
export const trClient = () => tr(clientLang());
export const hrefClient = (path: string) => href(clientLang(), path);
