#!/usr/bin/env node
/*
 * Pet Glam Spa — builds the HTML pages in dist/ from src/ and content/.
 *   - adds SEO tags (canonical, Open Graph, Twitter) and structured data (JSON-LD) to every page
 *   - builds Careers, Gallery, the Blog index and every blog post at its old GoDaddy URL (/f/<slug>)
 *   - writes sitemap.xml and robots.txt
 * Then run scripts/prerender.js so each page ships with its content already in the HTML.
 *
 * SITE_URL decides the canonical domain. Default (live): https://petglamspa.com
 * Preview-only build:  SITE_URL=https://petglamspaverceldrop.vercel.app node scripts/build.js
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'src'), OUT = path.join(ROOT, 'dist');
const SITE = (process.env.SITE_URL || 'https://petglamspa.com').replace(/\/$/, '');
const TODAY = new Date().toISOString().slice(0, 10);

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(OUT, 'services.js'), 'utf8'), ctx);
const D = ctx.window.PET_GLAM_DATA;
const blog = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'blog.json'), 'utf8')).sort((a, b) => b.date.localeCompare(a.date));
const shell = fs.readFileSync(path.join(SRC, '_shell.html'), 'utf8');

const esc = (v) => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const media = (src) => `${SITE}/media/${src}-1000.webp`;
const longDate = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const bookUrl = (s, id) => `${D.square}/location/${s.square}/services${id ? '/' + id : ''}`;
const minPrice = (svc) => Math.min(...svc.prices);

/* ---------- Structured data ---------- */
const ORG_ID = SITE + '/#organization';
const org = {
  '@type': 'Organization', '@id': ORG_ID, name: 'Pet Glam Spa', url: SITE + '/', logo: SITE + '/media/brand/logo-square-512.jpg',
  slogan: 'Groomed with Love, Styled with Glam.', sameAs: ['https://www.instagram.com/petglamspa.official/', 'https://www.facebook.com/profile.php?id=61573016331979', 'https://x.com/petglamspa', 'https://www.linkedin.com/company/pet-glam-spa/'],
  hasCredential: { '@type': 'EducationalOccupationalCredential', name: 'AKC S.A.F.E. Salon', credentialCategory: 'certification',
    recognizedBy: { '@type': 'Organization', name: 'American Kennel Club', url: 'https://www.akc.org/' } },
  department: D.salons.map(s => ({ '@id': `${SITE}/${s.slug}#business` }))
};
// Holidays in services.js that have not passed yet
const clock = (h) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
const upcoming = (s) => Object.entries(s.special || {}).filter(([d]) => d >= TODAY).map(([d, h]) => ({ '@type': 'OpeningHoursSpecification', validFrom: d, validThrough: d, opens: h ? clock(h[0]) : '00:00', closes: h ? clock(h[1]) : '00:00' }));
function business(s) {
  const [city, rest] = s.city.split(', '), [region, zip] = rest.split(' ');
  return {
    '@type': 'LocalBusiness', '@id': `${SITE}/${s.slug}#business`, name: `Pet Glam Spa ${s.name}`, url: `${SITE}/${s.slug}`,
    description: `Luxury dog and cat grooming in ${s.name}: full grooms, baths, cat grooming, spa add-ons and creative color.`,
    image: [media('john/pastel-ears-poodle'), media('john/bath-time-duck'), media('john/princess-poodle-window')],
    logo: SITE + '/media/brand/logo-square-512.jpg', telephone: '+1-' + s.phone.replace(/\D/g, '').replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3'), email: s.email,
    priceRange: '$45–$470', currenciesAccepted: 'USD', parentOrganization: { '@id': ORG_ID },
    address: { '@type': 'PostalAddress', streetAddress: s.street, addressLocality: city, addressRegion: region, postalCode: zip, addressCountry: 'US' },
    geo: { '@type': 'GeoCoordinates', latitude: s.lat, longitude: s.lng },
    hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Pet Glam Spa ' + s.street + ' ' + s.city)}`,
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '09:00', closes: '18:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Sunday', opens: '09:00', closes: '13:00' }],
    ...(upcoming(s).length ? { specialOpeningHoursSpecification: upcoming(s) } : {}),
    potentialAction: { '@type': 'ReserveAction', target: { '@type': 'EntryPoint', urlTemplate: bookUrl(s), actionPlatform: ['http://schema.org/DesktopWebPlatform', 'http://schema.org/MobileWebPlatform'] }, result: { '@type': 'Reservation', name: 'Grooming appointment' } },
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Dog and cat grooming', itemListElement: D.core.map(svc => ({
      '@type': 'Offer', url: bookUrl(s, svc.id), priceCurrency: 'USD',
      priceSpecification: { '@type': 'PriceSpecification', minPrice: minPrice(svc), priceCurrency: 'USD' },
      itemOffered: { '@type': 'Service', name: `${svc.pet === 'dog' ? 'Dog' : 'Cat'} ${svc.title}`, alternateName: svc.official, description: svc.includes.join(', ') + (svc.note ? '. ' + svc.note : '') } })) }
  };
}
const crumbs = (items) => ({ '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...items].map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + url })) });
function faqs(html) {
  const out = [];
  html.replace(/<details><summary>([\s\S]*?)<svg[\s\S]*?<\/summary><p>([\s\S]*?)<\/p><\/details>/g, (_, q, a) => {
    out.push({ '@type': 'Question', name: q.replace(/<[^>]+>/g, '').trim(), acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() } });
  });
  return { '@type': 'FAQPage', mainEntity: out };
}
const jobs = [
  ['Pet Groomer', 'Full grooms, breed-specific cuts, hand scissoring and creative styling for dogs and cats at Pet Glam Spa.'],
  ['Bather', 'Baths, blow-outs, brushing, nail trims and ear cleaning, getting every pet ready for the groomer.'],
  ['Front Desk', 'Welcoming pet parents, managing grooming appointments on Square and keeping the salon running smoothly.']
].map(([title, text]) => ({
  '@type': 'JobPosting', title, description: `<p>${text}</p><p>Positions available at our Tampa Heights and Largo salons. Apply online at ${SITE}/careers with your résumé, portfolio or certificates.</p>`,
  datePosted: TODAY, validThrough: new Date(Date.now() + 120 * 864e5).toISOString().slice(0, 10) + 'T23:59', employmentType: ['FULL_TIME', 'PART_TIME'], directApply: true,
  hiringOrganization: { '@type': 'Organization', name: 'Pet Glam Spa', sameAs: SITE + '/', logo: SITE + '/media/brand/logo-square-512.jpg' },
  jobLocation: D.salons.map(s => { const [city, rest] = s.city.split(', '), [region, zip] = rest.split(' '); return { '@type': 'Place', address: { '@type': 'PostalAddress', streetAddress: s.street, addressLocality: city, addressRegion: region, postalCode: zip, addressCountry: 'US' } }; })
}));

/* ---------- Tracking: GA4 + Google Ads (gtag) and Google Tag Manager ----------
   Loaded at runtime only (skipped for automated browsers such as the prerender), so nothing is baked twice. */
const TRACKING = `<!-- tracking:start -->
<script>
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
if (!navigator.webdriver) {
  gtag('js', new Date());
  gtag('config', 'G-TGS07JNTFX');
  gtag('config', 'AW-186571477576');
  (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-5S3DFNZQ');
  (function(d){var g=d.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtag/js?id=G-TGS07JNTFX';d.head.appendChild(g);})(document);
}
</script>
<!-- tracking:end -->`;

/* ---------- Head ---------- */
// Registered trademark: page titles show "Pet Glam Spa®" (first mention).
const tm = (t) => t.replace(/Pet Glam Spa(?!®)/, 'Pet Glam Spa®');
function head(html, p) {
  const url = SITE + p.path;
  const tags = `<link rel="canonical" href="${url}">
<meta property="og:site_name" content="Pet Glam Spa">
<meta property="og:type" content="${p.type || 'website'}">
<meta property="og:title" content="${esc(tm(p.ogTitle || p.title))}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/media/og/${p.image.replace('/', '-')}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(p.imageAlt || 'Pet Glam Spa grooming')}">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<link rel="apple-touch-icon" href="/media/icons/apple-touch-icon.png">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': p.schema }).replace(/</g, '\\u003c')}</script>`;
  return html
    .replace(/<!-- tracking:start -->[\s\S]*?<!-- tracking:end -->\n?/g, '')
    .replace(/(<meta charset="utf-8">\n)/i, `$1${TRACKING}\n`)
    .replace(/<meta name="robots"[^>]*>\n?/g, '').replace(/<meta property="og:[^>]*>\n?/g, '').replace(/<meta name="twitter:[^>]*>\n?/g, '')
    .replace(/<link rel="canonical"[^>]*>\n?/g, '').replace(/<link rel="apple-touch-icon"[^>]*>\n?/g, '').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/g, '')
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(tm(p.title))}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(p.desc)}">`)
    .replace(/<meta name="theme-color" content="[^"]*">/, '<meta name="theme-color" content="#000000">')
    .replace(/(<meta name="viewport"[^>]*>)/, `$1\n${tags}`);
}
const fromShell = (p, main, scripts) => shell.replace('{{title}}', esc(tm(p.title))).replace('{{desc}}', esc(p.desc)).replace('{{page}}', p.page)
  .replace('{{scripts}}', scripts.map(s => `<script src="/${s}" defer></script>`).join('\n')).replace('{{main}}', main);

/* ---------- Blog ---------- */
const postPhoto = (slug) => /cat|purr/.test(slug) ? 'john/grey-cat-pink-tulle' : /doodle/.test(slug) ? 'john/doodle-pigtails'
  : /matting/.test(slug) ? 'salon/samoyed' : /summer/.test(slug) ? 'salon/pug-spa-cucumbers' : /luxury/.test(slug) ? 'salon/poodle-pink-throne'
  : /industry|best-groomer/.test(slug) ? 'salon/groomer-with-doodle' : /why-go/.test(slug) ? 'john/white-standard-poodle-full'
  : /essential/.test(slug) ? 'salon/yorkie-bow' : /owners/.test(slug) ? 'john/merle-poodle-face' : 'john/apricot-poodle-face';
const pic = (src, alt, sizes, eager) => `<img src="/media/${src}-1000.webp" srcset="/media/${src}-560.webp 560w, /media/${src}-1000.webp 1000w" sizes="${sizes}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
const card = (b) => `<article class="post-card"><a href="/f/${b.slug}"><figure>${pic(postPhoto(b.slug), '', '(max-width: 720px) 92vw, 30vw')}</figure><p class="post-meta"><time datetime="${b.date}">${longDate(b.date)}</time> · ${b.minutes} min read</p><h3>${esc(b.title)}</h3><p>${esc(b.desc)}</p></a></article>`;

// GoDaddy's post descriptions are short; extend them with the opening paragraph, up to ~155 characters.
function postDesc(b) {
  if (b.desc.length >= 110) return b.desc;
  const first = (b.html.match(/<p>([\s\S]*?)<\/p>/) || [, ''])[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  let text = (b.desc.replace(/[.!?]?$/, '.') + ' ' + first).trim();
  if (text.length > 155) text = text.slice(0, 152).replace(/\s+\S*$/, '') + '…';
  return text;
}
const pages = [];
function write(file, html) { const f = path.join(OUT, file); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); }

/* Existing pages */
const indexSrc = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
const salonPage = (s) => ({ file: `${s.slug}.html`, path: `/${s.slug}`, src: `${s.slug}.html`, title: `Pet Glam Spa ${s.name} | Dog & Cat Grooming, ${s.city.split(',')[0]} FL`,
  desc: `Dog and cat grooming at ${s.street}, ${s.city}. Open Monday to Saturday 9 am to 6 pm and Sunday 9 am to 1 pm. Call ${s.phone} or book online.`,
  image: 'brand/logo', schema: [org, business(s), crumbs([['Locations', '/#locations'], [s.name, '/' + s.slug]])] });
const petPage = (pet) => { const list = D.core.filter(x => x.pet === pet), from = Math.min(...list.map(minPrice)); const P = pet === 'dog' ? 'Dog' : 'Cat';
  return { file: `${pet}-grooming.html`, path: `/${pet}-grooming`, src: `${pet}-grooming.html`, title: `${P} Grooming Tampa & Largo FL from $${from} | Pet Glam Spa`,
    desc: `${P} grooming at Pet Glam Spa: Glam Bath, Mini Groom and Full Groom from $${from}. See what’s included, prices by weight and book in Tampa Heights or Largo.`,
    image: pet === 'dog' ? 'john/white-standard-poodle-full' : 'john/grey-cat-pink-tulle',
    schema: [org, crumbs([['Services & Pricing', '/#services'], [`${P} Grooming`, `/${pet}-grooming`]]),
      { '@type': 'Service', name: `${P} grooming`, serviceType: `${P} grooming`, provider: D.salons.map(s => ({ '@id': `${SITE}/${s.slug}#business` })), areaServed: ['Tampa, FL', 'Largo, FL'],
        offers: list.map(svc => ({ '@type': 'Offer', name: svc.title, priceCurrency: 'USD', priceSpecification: { '@type': 'PriceSpecification', minPrice: minPrice(svc), priceCurrency: 'USD' } })) }] }; };

pages.push({ file: 'index.html', path: '/', src: 'index.html', title: 'Pet Glam Spa | Dog & Cat Grooming in Tampa & Largo, FL',
  desc: 'Luxury dog and cat grooming in Tampa Heights and Largo, FL: full grooms, baths, cat grooming, spa add-ons and creative color. Book online in minutes.',
  image: 'john/merle-doodle-pink', imageAlt: 'A merle Doodle with a round, hand-scissored teddy face at Pet Glam Spa',
  schema: [org, { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: 'Pet Glam Spa', publisher: { '@id': ORG_ID } }, ...D.salons.map(business), faqs(indexSrc)] });
D.salons.forEach(s => pages.push(salonPage(s)));
pages.push(petPage('dog'), petPage('cat'));
for (const p of pages) write(p.file, head(fs.readFileSync(path.join(SRC, p.src), 'utf8'), p));

/* New pages from the shell */
const built = [];
const careers = { file: 'careers.html', path: '/careers', page: 'careers', title: 'Grooming Jobs in Tampa & Largo, FL | Pet Glam Spa Careers',
  desc: 'Join Pet Glam Spa in Tampa Heights or Largo, FL. We’re hiring pet groomers, bathers and front desk staff. Apply online with your résumé or portfolio.',
  image: 'john/team-photo-1', imageAlt: 'The Pet Glam Spa team', schema: [org, crumbs([['Careers', '/careers']]), ...jobs] };
built.push([careers, fs.readFileSync(path.join(SRC, 'careers.main.html'), 'utf8'), ['careers.js', 'motion.js']]);

const training = { file: 'grooming-training.html', path: '/grooming-training', page: 'training', title: 'Private Dog Grooming Training | Pet Glam Spa',
  desc: 'Private, one-on-one dog grooming training at Pet Glam Spa: 4 weeks, about 40 hours of hands-on instruction with live dog models and tools included. Tuition $4,000.',
  image: 'john/grey-poodle-table', imageAlt: 'A groomer scissoring a grey poodle at Pet Glam Spa',
  schema: [org, crumbs([['Services & Pricing', '/#services'], ['Grooming Training', '/grooming-training']]), { '@type': 'Course', name: 'Private Dog Grooming Training', description: 'Private, hands-on dog grooming training: tools, techniques, safety and client handling. 4 weeks, about 40 hours of one-on-one instruction with live dog models.', provider: { '@id': ORG_ID }, offers: { '@type': 'Offer', price: 4000, priceCurrency: 'USD', category: 'Paid', url: SITE + '/grooming-training' } }] };
built.push([training, fs.readFileSync(path.join(SRC, 'grooming-training.main.html'), 'utf8'), ['motion.js']]);

const gallery = { file: 'gallery.html', path: '/gallery', page: 'gallery', title: 'Before & After Dog and Cat Grooming | Pet Glam Spa',
  desc: 'Before and after photos and videos from Pet Glam Spa in Tampa Heights and Largo: poodle and doodle grooms, cat grooming, spa days and creative color.',
  image: 'john/black-poodle-after', imageAlt: 'A black poodle after a full groom at Pet Glam Spa', schema: [org, crumbs([['Grooming Gallery', '/gallery']])] };
built.push([gallery, fs.readFileSync(path.join(SRC, 'gallery.main.html'), 'utf8'), ['media.js', 'motion.js']]);

const blogIndex = { file: 'blog.html', path: '/blog', page: 'blog', title: 'Pet Grooming Blog | Pet Glam Spa Tampa & Largo',
  desc: 'Grooming tips for dogs and cats from the Pet Glam Spa team: matting, doodle care, cat grooming, summer grooming in Tampa and more.',
  image: 'john/apricot-poodle-face', schema: [org, crumbs([['Blog', '/blog']]), { '@type': 'Blog', name: 'Pet Glam Spa Blog', url: SITE + '/blog', publisher: { '@id': ORG_ID },
    blogPost: blog.map(b => ({ '@type': 'BlogPosting', headline: b.title, url: `${SITE}/f/${b.slug}`, datePublished: b.date })) }] };
built.push([blogIndex, `<section class="page-hero blog-hero" aria-labelledby="page-title"><div class="page-hero-copy"><p class="crumbs"><a href="/">Home</a><span aria-hidden="true">/</span>Blog</p><h1 id="page-title">Pet Glam Spa <em>Blog</em></h1><p class="page-lede">Grooming advice for dogs and cats from our team in Tampa Heights and Largo.</p></div></section>
<section class="page-section"><div class="post-grid">${blog.map(card).join('')}</div></section>`, ['motion.js']]);

blog.forEach((b, i) => {
  const photo = postPhoto(b.slug);
  const p = { file: `f/${b.slug}.html`, path: `/f/${b.slug}`, page: 'post', type: 'article', title: b.title.length <= 45 ? `${b.title} | Pet Glam Spa` : b.title, ogTitle: b.title, desc: postDesc(b), image: photo,
    schema: [org, crumbs([['Blog', '/blog'], [b.title, '/f/' + b.slug]]), { '@type': 'BlogPosting', headline: b.title, description: b.desc, datePublished: b.date, dateModified: b.date,
      image: media(photo), author: { '@id': ORG_ID }, publisher: { '@id': ORG_ID }, mainEntityOfPage: `${SITE}/f/${b.slug}`, wordCount: b.minutes * 220 }] };
  const more = blog.filter(x => x.slug !== b.slug).slice(0, 3);
  built.push([p, `<article class="post">
<header class="post-hero"><p class="crumbs"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/blog">Blog</a></p><h1 id="page-title">${esc(b.title)}</h1><p class="post-meta"><time datetime="${b.date}">${longDate(b.date)}</time> · ${b.minutes} min read</p></header>
<figure class="post-photo">${pic(photo, 'Pet Glam Spa grooming', '(max-width: 720px) 92vw, 760px', true)}</figure>
<div class="post-body">${b.html}</div>
<aside class="post-cta"><p>Ready for their next glam moment?</p><div><a class="button button-pink" data-book href="${bookUrl(D.salons[0])}" target="_blank" rel="noopener">Book Now</a><a class="text-link" href="/#services">Services &amp; Pricing</a></div></aside>
</article>
<section class="page-section"><div class="section-heading"><div><p class="eyebrow">KEEP READING</p><h2>More from<br><em>the blog</em></h2></div><a class="text-link" href="/blog">All posts</a></div><div class="post-grid">${more.map(card).join('')}</div></section>`, ['motion.js']]);
});
built.push([{ file: '404.html', path: '/404', page: '404', title: 'Page not found | Pet Glam Spa', desc: 'This page moved or no longer exists. Book a groom, see prices or find your salon.', image: 'john/pastel-ears-poodle', noindex: true, schema: [org] },
  `<section class="page-hero notfound"><div class="page-hero-copy"><p class="crumbs"><a href="/">Home</a></p><h1 id="page-title">This page went <em>for a walk.</em></h1><p class="page-lede">The link may be old or mistyped. Here is where most people are headed:</p><div class="page-actions"><a class="button button-pink" data-book href="${bookUrl(D.salons[0])}" target="_blank" rel="noopener">Book Now</a><a class="button button-outline" href="/#services">Services &amp; Pricing</a><a class="button button-outline" href="/gallery">Grooming Gallery</a><a class="button button-outline" href="/blog">Blog</a></div></div><figure class="page-hero-photo"><img src="/media/john/scottish-fold-leopard-1000.webp" alt="A Scottish Fold cat looking to the side" width="1000" height="1278"></figure></section>`, ['motion.js']]);
for (const [p, main, scripts] of built) { write(p.file, head(fromShell(p, main, scripts), p).replace('<meta name="theme-color"', p.noindex ? '<meta name="robots" content="noindex">\n<meta name="theme-color"' : '<meta name="theme-color"')); if (!p.noindex) pages.push(p); }

/* ---------- Sitemap and robots ---------- */
const prio = (p) => p.path === '/' ? '1.0' : /^\/f\//.test(p.path) ? '0.6' : '0.8';
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `<url><loc>${SITE}${p.path}</loc><lastmod>${p.path.startsWith('/f/') ? blog.find(b => '/f/' + b.slug === p.path).date : TODAY}</lastmod><priority>${prio(p)}</priority></url>`).join('\n')}
</urlset>
`);
write('robots-live.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
write('robots-preview.txt', 'User-agent: *\nDisallow: /\n');
console.log(`Built ${pages.length} pages for ${SITE}`);
