(function () {
  'use strict';
  // Motion is always on. Only visitors whose device asks for reduced motion get a still page.
  const reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const header = document.querySelector('.site-header');
  const progress = document.querySelector('.reading-progress span');
  const hero = document.querySelector('.hero-art');
  const photo = document.querySelector('.hero-photo');
  const tag = document.querySelector('.hero-tag');
  const animations = new Set();
  let frame = 0, resizeFrame = 0;
  const enabled = () => !reduced.matches && !document.hidden;
  const ease = 'cubic-bezier(.22,1,.36,1)';

  function animate(node, frames, options) {
    if (!node || !enabled() || typeof node.animate !== 'function') return;
    const animation = node.animate(frames, { easing: ease, fill: 'none', ...options });
    animations.add(animation);
    animation.finished.then(() => animations.delete(animation), () => animations.delete(animation));
  }
  function stopAll() {
    animations.forEach(a => a.cancel()); animations.clear();
    photo.style.removeProperty('--photo-shift'); tag.style.removeProperty('--tag-shift');
  }
  if (reduced.addEventListener) reduced.addEventListener('change', () => { if (reduced.matches) stopAll(); scheduleScroll(); });

  function syncControls() {
    document.querySelectorAll('.segmented').forEach(group => {
      const selected = group.querySelector('[aria-pressed="true"]');
      if (!selected || !selected.offsetWidth) return;
      group.style.setProperty('--pill-x', (selected.offsetLeft - 4) + 'px');
      group.style.setProperty('--pill-width', selected.offsetWidth + 'px');
      group.classList.add('pill-ready');
    });
    const tabs = document.querySelector('.extras-tabs'), tab = tabs && tabs.querySelector('[aria-pressed="true"]');
    if (tab && tab.offsetWidth) {
      tabs.style.setProperty('--tab-x', tab.offsetLeft + 'px');
      tabs.style.setProperty('--tab-width', tab.offsetWidth + 'px');
      tabs.classList.add('tab-ready');
    }
  }
  function scrollFrame() {
    frame = 0;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
    if (!enabled()) return;
    const distance = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = 'scaleX(' + Math.max(0, Math.min(1, window.scrollY / Math.max(1, distance))) + ')';
    if (!hero || !photo || !tag) return;
    if (window.innerWidth > 900) {
      const rect = hero.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        const shift = Math.max(-18, Math.min(18, (window.innerHeight * .4 - rect.top) * .045));
        photo.style.setProperty('--photo-shift', shift + 'px');
        tag.style.setProperty('--tag-shift', (-shift * .6) + 'px');
      }
    } else {
      photo.style.removeProperty('--photo-shift'); tag.style.removeProperty('--tag-shift');
    }
  }
  function scheduleScroll() {
    if (!frame && typeof requestAnimationFrame === 'function') frame = requestAnimationFrame(scrollFrame);
  }
  window.addEventListener('scroll', scheduleScroll, { passive: true });
  window.addEventListener('resize', () => {
    if (resizeFrame) return;
    resizeFrame = requestAnimationFrame(() => { resizeFrame = 0; syncControls(); scheduleScroll(); });
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { animations.forEach(a => a.cancel()); animations.clear(); }
    else scheduleScroll();
  });

  document.addEventListener('petglam:updated', event => {
    syncControls();
    if (event.detail === 'cards') {
      const grid = document.getElementById('service-grid');
      grid.querySelectorAll('.service-price,.tag,.price-context').forEach((item, i) => {
        animate(item, [{ opacity: .35, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 320, delay: (i % 3) * 25 });
      });
      animate(grid.querySelector('.is-recommended'), [{ transform: 'translateY(3px)' }, { transform: 'translateY(0)' }], { duration: 380 });
    } else if (event.detail === 'salon') {
      animate(document.querySelector('.salon-card.is-selected'), [{ transform: 'translateY(6px)' }, { transform: 'translateY(0)' }], { duration: 420 });
    } else {
      const container = document.getElementById(event.detail === 'extras' ? 'extras-grid' : 'comparison');
      animate(container, [{ opacity: .25, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 380 });
    }
  });
  document.querySelectorAll('.faq-list details').forEach(detail => detail.addEventListener('toggle', () => {
    if (detail.open) animate(detail.querySelector('p'), [{ opacity: .2, transform: 'translateY(-5px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 280 });
  }));

  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        animate(entry.target, [{ opacity: .15, transform: 'translateY(26px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 650 });
        reveal.unobserve(entry.target);
      });
    }, { threshold: .12, rootMargin: '0px 0px -24px 0px' });
    document.querySelectorAll('.section-heading,.guide-controls,.service-grid,.gallery-head,.gallery-grid,.extras-intro,.extras-content,.booking-strip>div,.booking-strip>a,.faq-intro,.faq-list,.visit-intro,.salon-card,.footer-top').forEach(node => reveal.observe(node));
    const sections = new Map();
    const nav = new IntersectionObserver(entries => {
      entries.forEach(entry => sections.set(entry.target.id, entry));
      const visible = [...sections.values()].filter(e => e.isIntersecting).sort((a, b) => Math.abs(a.boundingClientRect.top - 150) - Math.abs(b.boundingClientRect.top - 150));
      document.querySelectorAll('#navigation a[href^="#"]').forEach(link => {
        if (visible[0] && link.hash === '#' + visible[0].target.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-90px 0px -50% 0px', threshold: 0 });
    document.querySelectorAll('main>section[id]').forEach(section => nav.observe(section));
  }

  syncControls(); scheduleScroll();
  document.querySelectorAll('.hero-copy .eyebrow,.title-line,.hero-description,.hero-copy>.text-link,.hero-detail').forEach((node, i) => {
    animate(node, [{ opacity: .2, transform: 'translateY(22px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 700, delay: Math.min(i * 65, 350) });
  });
  if (photo) animate(photo.querySelector('img, video'), [{ opacity: .6, transform: 'scale(1.055)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 1150 });
  if (tag) animate(tag, [{ opacity: .1, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 850, delay: 220 });
})();
