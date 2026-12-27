/* Pet Glam Spa — shared header, footer, mobile booking bar and salon choice (every page) */
(function () {
  'use strict';
  const data = window.PET_GLAM_DATA;
  if (!data) return;

  /* ---------- Salon state ---------- */
  const KEY = 'petglam-salon';
  const store = {
    get() { try { return localStorage.getItem(KEY); } catch (_) { return null; } },
    set(v) { try { localStorage.setItem(KEY, v); } catch (_) {} }
  };
  const find = (id) => data.salons.find(s => s.id === id);
  const body = document.body;
  const home = body.dataset.page === 'home';
  const pageSalon = find(body.dataset.salon) ? body.dataset.salon : null;
  const fromUrl = new URLSearchParams(window.location.search).get('salon');
  const known = pageSalon || (find(fromUrl) && fromUrl) || (find(store.get()) && store.get()) || null;
  let current = known || data.salons[0].id;
  if (pageSalon || find(fromUrl)) store.set(current);

  const salon = () => find(current);
  const bookUrl = (serviceId, s = salon()) => `${data.square}/location/${s.square}/services${serviceId ? '/' + serviceId : ''}`;
  const telHref = (phone) => 'tel:+1' + phone.replace(/\D/g, '');
  const smsHref = (phone) => 'sms:+1' + phone.replace(/\D/g, '');
  const chat = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5Z"/><path d="M8.5 8.5h7M8.5 11.5h4.5"/></svg>';
  const phoneIco = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6.6 3.5h2.6l1.4 4-2 1.3a12 12 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z"/></svg>';
  const navContact = () => `<div class="nav-contact"><p>Questions before you book?</p><a class="nc-btn" data-salon-sms href="${smsHref(salon().text)}">${chat}<span><strong>Text us</strong><small data-salon-text></small></span></a><a class="nc-btn" data-salon-tel href="${telHref(salon().phone)}">${phoneIco}<span><strong>Call</strong><small data-salon-phone></small></span></a></div>`;
  const msgBtn = (cls) => `<a class="msg-btn ${cls}" data-salon-sms href="${smsHref(salon().text)}" aria-label="Text ${salon().name}">${chat}<span>Text</span></a>`;
  const mapsUrl = (s) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`Pet Glam Spa ${s.street} ${s.city}`);
  const escape = (v) => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => '$' + n;
  /* ---------- Opening hours (weekly hours + holidays, both can come live from Google) ---------- */
  const hourLabel = (h) => { const m = Math.round((h % 1) * 60), n = Math.floor(h); return (n % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (n < 12 || n === 24 ? ' am' : ' pm'); };
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const florida = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }));
  const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const onDay = (s, d) => { const k = isoDay(d); return s.special && k in s.special ? s.special[k] : s.week[d.getDay()] || null; };
  const span = (h) => h ? `${hourLabel(h[0])} – ${hourLabel(h[1])}` : 'Closed';
  function holiday(d) {
    const m = d.getMonth() + 1, n = d.getDate(), w = d.getDay();
    const fixed = { '1-1': 'New Year’s Day', '6-19': 'Juneteenth', '7-4': 'Independence Day', '12-24': 'Christmas Eve', '12-25': 'Christmas Day', '12-31': 'New Year’s Eve' }[m + '-' + n];
    if (fixed) return fixed;
    if (m === 11 && w === 4 && n > 21 && n < 29) return 'Thanksgiving';
    if (m === 5 && w === 1 && n > 24) return 'Memorial Day';
    if (m === 9 && w === 1 && n < 8) return 'Labor Day';
    return '';
  }
  // Monday to Sunday, joining days with the same hours: [['Monday – Saturday', '9 am – 6 pm'], ['Sunday', '9 am – 1 pm']]
  function weekRows(s) {
    const rows = [];
    [1, 2, 3, 4, 5, 6, 0].forEach(d => {
      const text = span(s.week[d]), last = rows[rows.length - 1];
      if (last && last.text === text) last.to = d; else rows.push({ from: d, to: d, text });
    });
    return rows.map(r => [r.from === r.to ? DAYS[r.from] : `${DAYS[r.from]} – ${DAYS[r.to]}`, r.text]);
  }
  // Holidays in the next two weeks
  function holidayRows(s, today = florida()) {
    const rows = [];
    for (let i = 0; i < 14; i++) {
      const d = plus(today, i), k = isoDay(d);
      if (!s.special || !(k in s.special) || span(s.special[k]) === span(s.week[d.getDay()])) continue;
      rows.push([`${holiday(d) || DAYS[d.getDay()]}, ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`, span(s.special[k])]);
    }
    return rows;
  }
  const hoursHtml = (s) => [...weekRows(s).map(r => [...r, '']), ...holidayRows(s).map(r => [...r, ' is-holiday'])]
    .map(([d, h, c]) => `<span class="hours-row${c}"><span>${escape(d)}</span><span>${escape(h)}</span></span>`).join('');
  function openNow(s, date = florida()) {
    const today = onDay(s, date), h = date.getHours() + date.getMinutes() / 60;
    if (today && h < today[0]) return `Opens today at ${hourLabel(today[0])}`;
    if (today && h < today[1]) return `Open today until ${hourLabel(today[1])}`;
    const lead = today ? 'Closed now' : 'Closed today';
    for (let i = 1; i < 15; i++) {
      const next = onDay(s, plus(date, i));
      if (next) return `${lead} · opens ${i === 1 ? 'tomorrow' : DAYS[plus(date, i).getDay()]} at ${hourLabel(next[0])}`;
    }
    return lead;
  }
  const link = (hash) => (home ? '' : '/') + hash;

  /* ---------- Shared markup ---------- */
  const mark = (size) => `<img class="brand-mark" src="/media/brand/logo-round-176.webp" srcset="/media/brand/logo-round-176.webp 176w, /media/brand/logo-round-352.webp 352w" sizes="${size}px" alt="" width="${size}" height="${size}">`;
  const brand = (size) => `${mark(size)}<b class="brand-text">Pet Glam Spa<sup class="tm">®</sup><small>BOUTIQUE · GROOMING · WELLNESS</small></b>`;
  const pin = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  const target = 'target="_blank" rel="noopener"';

  // Main menu: each group's sub-links show as a dropdown on desktop and as a short list in the mobile menu.
  const groups = [
    { label: 'Services &amp; Pricing', href: link('#services'), sub: [['Dog Grooming', '/dog-grooming'], ['Cat Grooming', '/cat-grooming'], ['Spa Extras', link('#extras')], ['Grooming Training', '/grooming-training']] },
    { label: 'Locations', href: link('#locations'), sub: data.salons.map(s => [escape(s.name), '/' + s.slug]) },
    { label: 'FAQs', href: link('#faqs'), sub: [] },
    { label: 'Careers', href: '/careers', sub: [] }
  ];
  const navHtml = groups.map(g => `<div class="nav-group${g.sub.length ? ' has-sub' : ''}"><a class="nav-main" href="${g.href}">${g.label}</a>${g.sub.length ? `<div class="nav-sub">${g.sub.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</div>` : ''}</div>`).join('');

  const header = `<header class="site-header">
<div class="reading-progress" aria-hidden="true"><span></span></div>
<div class="nav-shell">
<a class="brand-logo" href="/" tabindex="-1" aria-hidden="true">${mark(60)}</a>
<a class="brand" href="/"><b class="brand-text">Pet Glam Spa<sup class="tm">®</sup><small>BOUTIQUE · GROOMING · WELLNESS</small></b></a>
<nav id="navigation" class="site-nav" aria-label="Main navigation">
${navHtml}
<div class="nav-book"><p><span>Booking at</span><strong data-salon-name></strong><button type="button" class="change-salon" data-change>Change</button></p><a class="button button-pink" data-book href="${bookUrl()}" ${target}>Book Now</a>${navContact()}</div>
</nav>
<div class="header-book">
<p class="book-where">${pin}<span><span class="sr-only">Booking at </span><strong data-salon-name></strong></span><button type="button" class="change-salon" data-change>Change</button></p>
${msgBtn('msg-header').replace('<span>Text</span>', '<span>Text us</span>')}
<a class="button button-pink" data-book href="${bookUrl()}" ${target}>Book Now</a>
</div>
<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="navigation" aria-label="Open menu"><span></span><span></span></button>
</div>
</header>`;

  const footer = `<footer class="site-footer">
<div class="footer-top"><a class="brand" href="/">${brand(84)}</a><p>Groomed with love.<br>Styled with glam.</p><div class="footer-social"><a href="https://www.instagram.com/petglamspa.official/" ${target} aria-label="Pet Glam Spa on Instagram"><svg class="ui-icon soc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg></a><a href="https://www.facebook.com/profile.php?id=61573016331979" ${target} aria-label="Pet Glam Spa on Facebook"><svg class="ui-icon soc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M14 21v-7.5h2.6l.4-3H14V8.7c0-.9.3-1.5 1.6-1.5H17V4.5c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.2H8.3v3H11V21"/></svg></a><a href="https://x.com/petglamspa" ${target} aria-label="Pet Glam Spa on X"><svg class="ui-icon soc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 4l16 16M20 4 4 20" /></svg></a><a href="https://www.linkedin.com/company/pet-glam-spa/" ${target} aria-label="Pet Glam Spa on LinkedIn"><svg class="ui-icon soc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5V17M8 7.2v.1M12 17v-3.6c0-1.6 1-2.6 2.3-2.6S16.5 11.8 16.5 13.4V17M12 10.5V17"/></svg></a></div></div>
<div class="footer-links">
<div><p>Services</p><a href="${link('#services')}">Services &amp; Pricing</a><a href="/dog-grooming">Dog Grooming</a><a href="/cat-grooming">Cat Grooming</a><a href="${link('#extras')}">Spa Extras</a><a href="/grooming-training">Grooming Training</a></div>
<div><p>Locations</p>${data.salons.map(s => `<a href="/${s.slug}">${escape(s.name)}</a>`).join('')}<a href="${link('#faqs')}">FAQs</a></div>
<div><p>Pet Glam Spa</p><a href="/gallery">Grooming Gallery</a><a href="/blog">Blog</a><a href="/careers">Careers</a><a href="/#follow">Follow us</a></div>
</div>
<div class="footer-bottom"><span>© ${new Date().getFullYear()} Pet Glam Spa · Tampa Heights &amp; Largo, FL</span><span>Designed &amp; developed by Código do Zero</span></div>
</footer>`;

  const bar = `<div class="mobile-booking" id="mobile-booking">
<p class="mb-where"><span>Booking at</span><strong data-salon-name></strong><button type="button" class="change-salon" data-change>Change</button></p>
<a class="button button-pink" data-book href="${bookUrl()}" ${target}>Book Now</a>
</div>`;

  const sheet = `<div class="salon-sheet" id="salon-sheet" hidden>
<div class="sheet-backdrop" data-close></div>
<div class="sheet-panel" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
<div class="sheet-head"><p id="sheet-title">Choose your spa</p><button type="button" class="sheet-close" data-close aria-label="Close">×</button></div>
${data.salons.map(s => `<button type="button" class="salon-option" data-salon="${s.id}" aria-pressed="false"><strong>${escape(s.name)}</strong><span>${escape(s.street)} · <span data-open-for="${s.id}">${escape(openNow(s))}</span></span></button>`).join('')}
<button type="button" class="locate" data-locate>${pin}Find my closest spa</button>
<p class="salon-status" data-salon-status aria-live="polite"></p>
</div>
</div>`;

  const put = (name, html) => { const slot = document.querySelector(`[data-layout="${name}"]`); if (slot) slot.outerHTML = html; };
  put('header', header);
  put('footer', footer);
  // Pages are prerendered with header and footer in place; the bar and sheet are always rebuilt fresh.
  document.querySelectorAll('#mobile-booking,#salon-sheet').forEach(n => n.remove());
  body.insertAdjacentHTML('beforeend', bar + sheet);

  /* ---------- Live hours from Google ---------- */
  function paintHours() {
    data.salons.forEach(s => {
      document.querySelectorAll(`[data-open-for="${s.id}"],[data-card-book="${s.id}"] [data-open]`).forEach(n => { n.textContent = openNow(s); });
      document.querySelectorAll(`[data-hours-for="${s.id}"]`).forEach(n => { n.innerHTML = hoursHtml(s); });
    });
    document.querySelectorAll('[data-hours-text]').forEach(n => {
      const same = data.salons.every(s => hoursHtml(s) === hoursHtml(data.salons[0]));
      n.innerHTML = data.salons.slice(0, same ? 1 : undefined).map(s => (same ? '' : `<strong>${escape(s.name)}</strong><br>`) + [...weekRows(s), ...holidayRows(s)].map(([d, h]) => `${escape(d)}: ${escape(h)}.`).join('<br>')).join('<br>');
    });
  }
  fetch('/api/hours').then(r => r.json()).then(j => {
    if (!j.ok) return;
    data.salons.forEach(s => {
      const g = j.salons[s.id];
      if (!g) return;
      s.week = { ...s.week, ...g.week }; s.special = { ...s.special, ...g.special };
    });
    paintHours();
  }).catch(() => {});
  document.addEventListener('DOMContentLoaded', paintHours);

  /* ---------- Rendering ---------- */
  const listeners = [];
  function render() {
    const s = salon();
    document.querySelectorAll('[data-book]').forEach(a => { a.href = bookUrl(); a.setAttribute('aria-label', `Book now at ${s.name} on Square`); });
    document.querySelectorAll('[data-salon-name]').forEach(n => { n.textContent = s.name; });
    document.querySelectorAll('[data-salon-tel]').forEach(a => { a.href = telHref(s.phone); a.setAttribute('aria-label', `Call ${s.name} at ${s.phone}`); });
    document.querySelectorAll('[data-salon-text]').forEach(n => { n.textContent = s.text; });
    document.querySelectorAll('[data-salon-phone]').forEach(n => { n.textContent = s.phone; });
    document.querySelectorAll('[data-salon-sms]').forEach(a => { a.href = smsHref(s.text); a.setAttribute('aria-label', `Text ${s.name} at ${s.text}`); });
    document.querySelectorAll('button[data-salon]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.salon === s.id)));
  }
  function setSalon(id, message) {
    if (!find(id)) return;
    current = id;
    store.set(id);
    render();
    if (message !== undefined) setStatus(message);
    listeners.forEach(fn => fn(salon()));
  }
  const setStatus = (text) => document.querySelectorAll('[data-salon-status]').forEach(p => { p.textContent = text; });

  /* ---------- Change salon sheet ---------- */
  const sheetEl = document.getElementById('salon-sheet');
  let returnFocus = null;
  function openSheet(trigger) {
    returnFocus = trigger || null;
    sheetEl.hidden = false;
    body.classList.add('sheet-open');
    const pressed = sheetEl.querySelector('[aria-pressed="true"]');
    (pressed || sheetEl.querySelector('.salon-option')).focus();
  }
  function closeSheet() {
    sheetEl.hidden = true;
    body.classList.remove('sheet-open');
    if (returnFocus) returnFocus.focus();
  }
  document.addEventListener('click', (e) => {
    const change = e.target.closest('[data-change]');
    if (change) { closeMenu(); openSheet(change); return; }
    if (e.target.closest('[data-close]')) { closeSheet(); return; }
    const option = e.target.closest('button[data-salon]');
    if (option) {
      setSalon(option.dataset.salon, '');
      if (option.closest('#salon-sheet')) closeSheet();
    }
  });

  /* ---------- Nearest salon ---------- */
  const toRad = (d) => d * Math.PI / 180;
  function miles(a, b) {
    const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 3958.8 * 2 * Math.asin(Math.sqrt(h));
  }
  const setLocating = (busy) => document.querySelectorAll('[data-locate]').forEach(b => { b.disabled = busy; });
  function findNearest(automatic) {
    if (!('geolocation' in navigator)) {
      if (!automatic) setStatus('Location isn’t available in this browser. Choose your spa above.');
      return;
    }
    setLocating(true);
    if (!automatic) setStatus('Finding the spa closest to you…');
    navigator.geolocation.getCurrentPosition(pos => {
      setLocating(false);
      const here = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      const nearest = data.salons.map(s => ({ s, d: miles(here, s) })).sort((a, b) => a.d - b.d)[0];
      const distance = nearest.d < 1 ? 'less than a mile' : `about ${Math.round(nearest.d)} mi`;
      setSalon(nearest.s.id, `${nearest.s.name} is your closest spa, ${distance} away.`);
      document.dispatchEvent(new CustomEvent('petglam:nearest', { detail: nearest.s.id }));
    }, () => {
      setLocating(false);
      setStatus(automatic ? '' : 'We couldn’t get your location. Choose your spa above.');
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 });
  }
  document.addEventListener('click', (e) => { if (e.target.closest('[data-locate]')) findNearest(false); });

  /* ---------- Mobile menu ---------- */
  const menu = document.querySelector('.menu-toggle'), nav = document.getElementById('navigation');
  function closeMenu() {
    if (!body.classList.contains('menu-open')) return;
    body.classList.remove('menu-open');
    menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', 'Open menu');
  }
  menu.addEventListener('click', () => {
    const open = !body.classList.contains('menu-open');
    body.classList.toggle('menu-open', open);
    menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!sheetEl.hidden) closeSheet();
    else if (body.classList.contains('menu-open')) { closeMenu(); menu.focus(); }
  });

  /* ---------- Public API ---------- */
  /* ---------- Conversion events (GA4 / Google Ads / GTM) ----------
     book_now_click: any link to Square booking · call_click: tel: links · text_click: sms: links
     Params: spa_location (Tampa Heights | Largo), service_name, placement, link_url */
  const SQUARE_LOC = Object.fromEntries(data.salons.map(s => [s.square, s.name]));
  const SERVICE_NAME = Object.fromEntries([...data.core.map(s => [s.id, `${s.pet === 'cat' ? 'Cat' : 'Dog'} ${s.title}`]), ...data.extras.filter(x => x.id).map(x => [x.id, x.name]), ['4LA2MNDDD4HYJQXZ4TPTR54O', 'Private Dog Grooming Training']]);
  const digits = (n) => String(n).replace(/\D/g, '').slice(-10);
  const placementOf = (a) => {
    if (a.closest('#mobile-booking')) return 'mobile_bar';
    if (a.closest('.nav-contact, .nav-book')) return 'mobile_menu';
    if (a.closest('.site-header')) return 'header';
    if (a.closest('.site-footer')) return 'footer';
    if (a.closest('.hero')) return 'hero';
    if (a.closest('.service-card, #service-grid')) return 'service_card';
    if (a.closest('#extras')) return 'spa_extras';
    if (a.closest('#locations, .salon-card')) return 'locations';
    const pg = document.body.dataset.page || 'page';
    return pg === 'salon' ? 'location_page' : pg + '_page';
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || typeof window.gtag !== 'function') return;
    const href = a.getAttribute('href');
    let name, loc = '';
    if (/book\.squareup\.com/.test(href)) { name = 'book_now_click'; const m = href.match(/location\/([A-Z0-9]+)/); loc = (m && SQUARE_LOC[m[1]]) || ''; }
    else if (/^tel:/.test(href)) name = 'call_click';
    else if (/^sms:/.test(href)) name = 'text_click';
    else return;
    if (!loc) { const d = digits(href); const s = data.salons.find(x => digits(x.phone) === d || digits(x.text) === d); loc = s ? s.name : salon().name; }
    const sid = (href.match(/services\/([A-Z0-9]{24})/) || [])[1];
    window.gtag('event', name, { spa_location: loc, service_name: (sid && SERVICE_NAME[sid]) || 'All services', placement: placementOf(a), link_url: href, transport_type: 'beacon' });
  }, true);

  window.PetGlam = { data, salon, find, setSalon, bookUrl, telHref, smsHref, mapsUrl, openNow, hoursHtml, escape, money, link,
    onChange(fn) { listeners.push(fn); } };

  render();
  // First visit on the home page with no salon chosen yet: suggest the closest one.
  if (home && !known) setTimeout(() => findNearest(true), 900);
})();
