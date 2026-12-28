# Apartamenty Dolina Strążyska

Website implemented in React and Typescript.
## Languages

Polish (default), English, Slovak, Hungarian, Czech, German, Ukrainian, Lithuanian, Latvian and Arabic. Texts live in `src/i18n/locales/`; language-neutral data (photos, prices, bed counts, review scores) stays in `src/lists/*.json`. Arabic uses right-to-left layout.

To add a language:

1. Add translated messages as `src/i18n/locales/<code>.json` or a directory like `en/`.
2. Add native name, short code, Intl locale and direction in `src/i18n/languageConfig.json`.
3. Register the messages and date-fns calendar locale in `src/i18n/languages.ts`.
4. Add its four URL slugs to `src/i18n/routeSlugs.json`.

The switcher, routes, calendar, date/number formats, plural forms, page metadata, static HTML and sitemap pick it up automatically. Polish routes have no prefix; other languages use `/<code>/`. TypeScript fails the build if a translation is missing a key. Plural texts use Intl categories (`other` is required); don't name a section key `other`.

URL names are localized and lowercase, for example `/kontakt`, `/en/contact`, `/de/ferienwohnung/1`, and `/ar/شقة/1`. The shared routing helper translates internal paths and language switches while preserving apartment IDs, booking parameters and anchors. Legacy URLs such as `/en/Kontakt` redirect to their replacements. `npm run build` generates Apache `.htaccess` and Netlify `_redirects` rules from the same mapping; deploy the entire `build` directory, including these files.

The eight supplied JSON translations omit the full terms and privacy policy. `withDocuments` uses the existing English document bodies until translated versions are provided, while preserving the supplied translated document labels.

SEO titles and descriptions live in each locale's `meta` section. `meta.apartments` maps apartment IDs to dedicated titles and descriptions, independently of the visible apartment copy. The nine supplied page metadata sets per language are preserved in full and used for search, Open Graph and Twitter tags. `npm run build` pre-renders these tags along with canonical and hreflang links into the static HTML.

## Hidden apartments

An apartment with `"visible": false` in `src/lists/apartmentList.json` is left out of the home page, its page returns 404, and it is not pre-rendered or listed in the sitemap. Its photos are kept in `.private/hidden-apartments/` (not committed, not part of the build), so they are not served either.

To publish a hidden apartment: move its photo folder from `.private/hidden-apartments/` into `public/img/`, add a 640 px wide `-640.webp` copy of its first photo (used by the small apartment links), set `"visible": true`, and run `npm run build`. Apartments 7 (Fuksjowy, `apartament-fuksjowy`) and 8 (Żółty, `apartament-zolty`) are currently hidden. Their texts are already in every language.
