/* Pet Glam Spa — live Google reviews (Tampa Heights), from /api/reviews */
(function () {
  'use strict';
  const blocks = document.querySelectorAll('[data-reviews]');
  if (!blocks.length) return;
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const stars = (n) => `<span class="stars" role="img" aria-label="${n} out of 5 stars">${'★'.repeat(Math.round(n))}<span class="stars-off">${'★'.repeat(5 - Math.round(n))}</span></span>`;
  function ago(iso) {
    const days = Math.floor((Date.now() - new Date(iso)) / 864e5);
    if (!iso || isNaN(days)) return '';
    if (days < 1) return 'Today';
    if (days < 2) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    if (days < 30) { const w = Math.floor(days / 7); return w === 1 ? 'Last week' : `${w} weeks ago`; }
    const m = Math.floor(days / 30); return m <= 1 ? 'Last month' : `${m} months ago`;
  }
  const avatar = (r) => r.photo
    ? `<img class="avatar" src="${esc(r.photo)}" alt="" width="40" height="40" loading="lazy" referrerpolicy="no-referrer">`
    : `<span class="avatar avatar-initial" aria-hidden="true">${esc((r.author || 'G').trim().charAt(0))}</span>`;
  const card = (r, i) => `<figure class="review-card" data-i="${i}">
<div class="review-top">${avatar(r)}<figcaption><strong>${esc(r.author || 'Google user')}</strong><span>${esc(ago(r.date))}</span></figcaption></div>
${stars(r.rating)}
<blockquote>${esc(r.text)}</blockquote>
${r.text.length > 220 ? '<button type="button" class="review-more" aria-expanded="false">Read more</button>' : ''}
</figure>`;

  function wireCarousel(root) {
    const track = root.querySelector('[data-track]');
    const step = () => { const c = track.querySelector('.review-card'); return c ? c.getBoundingClientRect().width + 16 : 300; };
    const go = (dir) => {
      const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      if (dir > 0 && end) track.scrollTo({ left: 0, behavior: 'smooth' });
      else track.scrollBy({ left: dir * step(), behavior: 'smooth' });
    };
    root.querySelector('[data-prev]')?.addEventListener('click', () => go(-1));
    root.querySelector('[data-next]')?.addEventListener('click', () => go(1));
    // Gentle auto-advance; stops while the visitor is reading or interacting.
    let paused = false, timer = null;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ['mouseenter', 'focusin', 'touchstart'].forEach(e => root.addEventListener(e, () => { paused = true; }, { passive: true }));
    root.addEventListener('mouseleave', () => { paused = false; });
    if (!reduced && 'IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        clearInterval(timer);
        if (entry.isIntersecting) timer = setInterval(() => { if (!paused && !document.hidden) go(1); }, 6500);
      }, { threshold: .4 }).observe(track);
    }
  }

  function render(block, d) {
    const mode = block.dataset.reviews;
    block.querySelectorAll('[data-google-link]').forEach(a => { a.href = d.url; });
    const list = mode === 'strip' ? d.reviews.slice(0, 3) : d.reviews;
    const track = block.querySelector('[data-track]');
    track.innerHTML = list.map(card).join('');
    track.addEventListener('click', (e) => {
      const btn = e.target.closest('.review-more');
      if (!btn) return;
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.closest('.review-card').classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Show less' : 'Read more';
    });
    const score = block.querySelector('[data-score]');
    if (score) {
      score.querySelector('[data-rating]').textContent = Number(d.rating).toFixed(1);
      score.querySelector('[data-stars]').innerHTML = stars(d.rating);
      score.querySelector('[data-count]').textContent = `${Number(d.count).toLocaleString('en-US')} Google reviews`;
      score.hidden = false;
    }
    const fresh = block.querySelector('[data-fresh]');
    if (fresh && d.lastMonth) { fresh.querySelector('span:last-child').textContent = `${d.lastMonth} new reviews in the last 30 days`; fresh.hidden = false; }
    const faces = block.querySelector('[data-faces]');
    if (faces && d.faces && d.faces.length) {
      const names = d.faces.slice(0, 2).map(f => esc(f.name.split(' ')[0]));
      faces.innerHTML = `<span class="face-stack">${d.faces.map(f => `<img src="${esc(f.photo)}" alt="" width="34" height="34" loading="lazy" referrerpolicy="no-referrer">`).join('')}</span><span>${names.join(', ')} and ${Math.max(0, d.count - 2).toLocaleString('en-US')} other pet parents</span>`;
      faces.hidden = false;
    }
    block.classList.add('is-loaded');
    if (mode === 'full') wireCarousel(block);
  }

  fetch('/api/reviews', { headers: { accept: 'application/json' } })
    .then(r => r.ok ? r.json() : null)
    .then(d => {
      if (!d || !d.ok || !d.reviews || !d.reviews.length) throw new Error('no reviews');
      blocks.forEach(b => render(b, d));
      // Live numbers elsewhere on the page (hero stats)
      document.querySelectorAll('[data-live="rating"]').forEach(n => { n.textContent = Number(d.rating).toFixed(1); });
      document.querySelectorAll('[data-live="count"]').forEach(n => { n.textContent = Number(d.count).toLocaleString('en-US'); });
    })
    .catch(() => blocks.forEach(b => {
      b.classList.add('is-fallback');
      const t = b.querySelector('[data-track]'); if (t) t.innerHTML = '';
    }));
})();
