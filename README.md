# Varna Solar website

Astro, static output, no frameworks, no third-party requests at runtime.

```
npm install
npm run dev      # http://localhost:4321
npm run build    # → dist/
```

## How it's put together
- `src/data/`: the only place facts live. `rules.ts` holds subsidy and tax rules plus their verification date, `company.ts` the company and branches, `projects.ts` the projects, `day.ts` where each page sits on the day.
- `src/lib/`: maths. `solar.ts` is NOAA sun position for Hyderabad, `calc.ts` holds tariffs, sizing and subsidy, `sky.ts` the WebGL sky.
- `src/scripts/day-engine.ts`: drives the live sky. By default every page shows the real sky over Hyderabad right now. Set `DAY_MODE = 'pages'` in `src/data/day.ts` to give each page its own fixed hour instead.
- `src/components/`: one file per piece of UI, each with its own styles and script.

## Languages
Every page lives once in `src/pages/[...lang]/` and builds twice: English at `/homes`, Telugu at `/te/homes`.
Write copy as `L('English', 'తెలుగు')` (see `src/i18n/index.ts`). Client scripts use `trClient()`.

## Live data
- `src/lib/weather.ts`: real cloud cover, temperature and irradiance over Hyderabad from Open-Meteo, cached 10 min.
- `src/lib/pv.ts`: output from irradiance (or a clear-sky model when offline).
- Used by the sky (clouds), the live card, the day scroll, the menu chart and the pump.

## Map
`src/data/geo.ts` holds Telangana/AP boundaries pre-projected to SVG paths (geoBoundaries, see header). Do not hand-edit.

## Type
Unbounded for display, Instrument Sans for text and labels, Anek Telugu for Telugu. No italics; the accent word in each title catches a glint that follows the real sun.

## Deploying to Vercel
`vercel.json` holds the same security headers as `public/_headers` (Vercel ignores `_headers`), clean URLs (`/homes`, `/te`) and a `noindex` header so previews stay out of search results.
At launch on www.varnasolar.com: remove the `X-Robots-Tag` header and, if wanted, add `includeSubDomains; preload` to HSTS. If the inline script hash changes, update it in both `vercel.json` and `public/_headers`.

## Security
- `public/_headers` holds a strict CSP: scripts come only from our own bundles plus one inline first-visit check, allowed by its hash. The only outside request allowed is `api.open-meteo.com` (weather).
- Do not add inline `onclick=` / `onsubmit=` handlers; the CSP blocks them. Bind events in the component script instead.
- If you edit the inline `<script>` in `Base.astro`, rebuild and get its new hash with:
  `python3 -c "import re,hashlib,base64;s=open('dist/index.html').read();m=re.search(r'<script>(.*?)</script>',s,re.S).group(1);print(base64.b64encode(hashlib.sha256(m.encode()).digest()).decode())"`
- The contact form has a honeypot field, a minimum fill time and validation. WhatsApp links carry only bill, size, pincode and intent; never a name or phone number.
