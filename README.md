# Vasantham Constructions website
Static site (HTML/CSS/JS), English + Tamil, WhatsApp enquiries.

- `js/config.js` – WhatsApp number (digits with country code), phone, email, address, hours
- `data/properties.js` – property listings; add photo paths to `images`. Entries with `sample: true` are hidden; the Properties section appears once a real listing is added
- `data/projects.js` – photos of completed homes
- `js/i18n.js` – all English/Tamil text
- Preview: `python3 -m http.server` then open http://localhost:8000
- Deploy: any static host (GitHub Pages, Netlify, Vercel)

Hidden until real content is supplied: property listings, customer reviews (`showReviews` in `js/config.js`), office hours. Still needed: full office address.
