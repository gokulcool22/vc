# Vasantham Constructions website

Built with [Astro](https://astro.build). English at `/`, Tamil at `/ta/`. Enquiries go to WhatsApp.

## Change something
- `src/data/site.js`: phone, WhatsApp number, email, address, working hours
- `src/data/i18n.js`: all English and Tamil text
- `src/data/properties.js`: properties. Entries with `sample: true` are hidden; the section appears with the first real one
- `src/data/projects.js`: photos of completed homes (files in `public/assets/projects/`)
- Customer reviews: put real ones in `src/data/i18n.js` (`rev.1` to `rev.3`), then set `showReviews: true` in `src/data/site.js`

## Run it
`npm install`, then `npm run dev`. `npm run build` writes the finished site to `dist/`.

## Statistics
Vercel Web Analytics. Taps on WhatsApp and Call appear as pages named `/tap/…` (see `src/scripts/stats.js`).

## Moving to a new web address
Change `site` in `astro.config.mjs`, the addresses in `public/robots.txt` and `public/sitemap.xml`, and the host check in `src/scripts/stats.js`.
