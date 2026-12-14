# Before launch: facts to confirm with Varna Solar

The site only states what can be checked. Every item below is either hidden or labelled until the client confirms it.

## Numbers that conflict on the current site
- [ ] Installations: the live site says 1,500+, 150+ and 500+ in different places. Which is right? (Hidden for now.)
- [ ] Solar pumps: "15+" vs "300 pumps". (`src/data/projects.ts`, `figure.verified: false`)
- [ ] Commercial: "5 kW+" vs "100 kW". (Same file.)
- [ ] Street lights: "300". (Same file.)
- [ ] Director DINs: the live site shows conflicting numbers. (`src/data/company.ts`, hidden)

## Registrations and paperwork
- [ ] PM Surya Ghar vendor registration ID for each DISCOM (TGSPDCL, TGNPDCL, APEPDCL, APSPDCL, APCPDCL)
- [ ] Waaree channel-partner certificate number
- [ ] TGREDCO / NREDCAP empanelment for PM-KUSUM pumps
- [ ] GSTIN, to show in the footer next to CIN

## Offices
- [ ] Full addresses and phone numbers for the Tandur, Adilabad, Visakhapatnam and Vempalli desks (only HQ has an address now)
- [ ] Map coordinates for the Lankupalli and Assam projects

## Money
- [ ] Indicative turnkey prices in `src/data/rules.ts` (residential bands, ₹/kW for C&I)
- [ ] Bank/loan partner and rate, if they want a loan line (nothing about loans is on the site)
- [ ] Assam state top-up: prototype B listed ₹45,000. It is left off until there is a source.

## Photos
- [x] AI reference frames removed. The site now uses only Varna's own photos, cropped from the collages on varnasolar.com (`public/images/projects/`).
- [ ] The street-light photos carry a GPS stamp of about 26°57′N 88°25′E (Kalimpong / Darjeeling hills), not Assam. Where was this installed? They are shown on the public-lighting page without a place name until confirmed.
- [ ] The other 9 project photos on varnasolar.com (1200×900) look like stock images; they were not used. Send original site photos for Hyderabad, Sangareddy, Choutuppal, Warangal, Karimnagar, Vikarabad, Lankupalli, Kakinada and Assam.
- [ ] Higher-resolution originals of the Sathupalli and Mahbubnagar photos (the site copies are under 800 px wide).
- [ ] Portraits of both directors (About page shows initials)
- [ ] Client logos on the current site (NTPC, ITC, BHEL…) were not used: confirm which are real clients and that each permits its logo.

## Telugu
- [ ] Have a native Telugu speaker at Varna read every /te page once (scheme names and technical terms especially).

## Live data
- Weather comes from Open-Meteo (free, no key, no visitor data). If it fails the site falls back to a clear-sky estimate and says so.
- Map boundaries: geoBoundaries (DataMeet CC BY 2.5 IN; LGD ODbL). Andhra Pradesh district lines are omitted because that dataset predates the 2022 split into 26 districts.

## Before go-live
- [ ] Remove the `X-Robots-Tag: noindex` header from `vercel.json` (it keeps share previews out of Google).
- [ ] Set `PUBLIC_FORM_ENDPOINT` (callback form). Without it, the form opens WhatsApp instead.
- [ ] Deploy `public/_headers` (Cloudflare Pages / Netlify). On another host, copy the same headers.
- [ ] If the inline script in `src/layouts/Base.astro` changes, recompute its sha256 and update the CSP (see README).
- [ ] Re-check subsidy rules on pmsuryaghar.gov.in and update `RULES_VERIFIED` in `src/data/rules.ts`.
