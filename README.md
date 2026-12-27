# Pet Glam Spa — website

Preview: https://petglamspaverceldrop.vercel.app (Vercel project `pet_glam_spa_vercel_drop`)

## Folders
- `src/` — page sources (home, locations, dog/cat grooming, careers, gallery)
- `content/blog.json` — the 12 blog posts copied from petglamspa.com, published at the same URLs (`/f/<slug>`)
- `dist/` — the built site that Vercel serves (CSS, JS and prerendered HTML)
- `media/` — web-ready photos and videos (`john/` = sent by John, `salon/` = from petglamspa.com, `video/`)
- `api/reviews.js` — Google reviews for Tampa Heights
- `api/hours.js` — opening hours and holidays of both spas from Google (needs `GOOGLE_PLACES_API_KEY` in Vercel; without it the site uses `week` and `special` in `dist/services.js`)
- branch `originals` — full-size originals of every photo and video, and the raw blog export

## Build
    node scripts/build.js        # pages, SEO tags, structured data, sitemap
    node scripts/prerender.js    # bakes each page's content into its HTML (needs Playwright)
    python3 scripts/serve.py mock 8772   # local preview at http://127.0.0.1:8772

## Deploy
Vercel runs `scripts/fetch-site.sh`, which copies `dist/` and `media/` from this repo at the commit written in `site.ref`.

## When the site moves to petglamspa.com
1. `SITE_URL=https://petglamspa.com node scripts/build.js && node scripts/prerender.js`, commit, deploy.
2. Point the domain to Vercel. `noindex` and the blocking robots.txt apply only on *.vercel.app, so the real domain is indexable automatically.
3. Submit https://petglamspa.com/sitemap.xml in Google Search Console and keep the Google Business Profile website link on the same domain.
4. Careers form: the first application triggers a FormSubmit confirmation email to john.burns@petglamspa.com. John must click Activate once.
