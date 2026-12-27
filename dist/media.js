/* Pet Glam Spa — photos and videos (files live in /media, copied from the GitHub repo at build time) */
(function () {
  'use strict';
  const p = (src, w, h, pet, cap, alt, tags = []) => ({ src, w, h, pet, cap, alt, tags });
  const photos = [
    // John's newest photos first
    p('john/merle-doodle-pink', 1000, 1302, 'dog', 'Merle Doodle teddy face', 'A merle Doodle with a round, hand-scissored teddy face and fluffy ears on a pink background', ['dog']),
    p('john/pomeranian-blush-bowtie', 1000, 1200, 'dog', 'Pomeranian teddy bear', 'A white Pomeranian with a round teddy-bear trim, pink blush cheeks and a black bow tie', ['dog']),
    p('john/pastel-ears-poodle', 1000, 1285, 'dog', 'Pastel color ears', 'A white poodle with pastel pink and blue dyed ears and a floral bandana', ['dog', 'color']),
    p('john/scottish-fold-leopard', 1000, 1280, 'cat', 'Lion cut with leopard color', 'A Scottish Fold cat with a lion cut, leopard-print color on its body and an orange bow, on a pink chair', ['cat', 'color']),
    p('john/grey-poodle-table', 768, 1024, 'dog', 'Poodle pom-pom tail', 'A grey poodle on the grooming table with a scissored pom-pom tail and sculpted legs', ['dog']),
    p('john/merle-poodle-face', 1000, 1333, 'dog', 'Merle Poodle teddy face', 'A merle poodle with a rounded teddy-bear face trim', ['dog']),
    p('john/princess-poodle-window', 1000, 1431, 'dog', 'Pet Glam princess', 'A cream poodle in a pink bandana posing on a pink chair by the salon window', ['dog', 'spa']),
    p('john/white-doodle-face', 1000, 1333, 'dog', 'Doodle teddy face', 'A white Doodle with a rounded teddy face and fluffy ears', ['dog']),
    p('john/white-pomeranian-halloween', 1000, 1333, 'dog', 'Pomeranian glam', 'A white Pomeranian with rhinestones and a purple tulle collar', ['dog', 'color']),
    p('john/dachshund-tub-neon', 1000, 1333, 'dog', 'Bath time, Guau Guau!', 'A wet long-haired Dachshund licking its nose in the spa tub under the pink “You look Guau Guau!” neon sign', ['dog', 'spa']),
    p('john/frenchie-tub', 1000, 1333, 'dog', 'Frenchie spa bath', 'A black French Bulldog resting its paws on the edge of the spa tub under a green flower wall', ['dog', 'spa']),
    p('john/schnauzer-pink-wall', 1000, 1333, 'dog', 'Schnauzer trim', 'A black and tan Schnauzer with a fresh trim and an orange flower collar, sitting in front of the pink wall', ['dog']),
    p('john/bath-time-duck', 1000, 1333, 'dog', 'Bath time', 'A groomer bathing a smiling black dog with a rubber duck on its head under a “You look Guau Guau!” neon sign', ['dog', 'spa', 'team']),
    p('john/tabby-cat-flowers', 900, 1599, 'cat', 'Kitty with a flower collar', 'A tabby cat with a crochet flower collar and a gem on its ear', ['cat']),
    p('john/doodle-pigtails', 1000, 1103, 'dog', 'Doodle pigtails', 'A Doodle with a round face and ears tied into pigtails', ['dog', 'color']),
    p('john/sheltie-groom', 1000, 1333, 'dog', 'Sheltie tidy groom', 'A Shetland Sheepdog standing on the table after a neat tidy groom', ['dog']),
    p('john/grey-cat-pink-tulle', 1000, 1333, 'cat', 'Kitty glam', 'A grey cat with a pink tulle collar and a rhinestone on its forehead', ['cat']),
    p('john/yorkie-show-coat', 729, 486, 'dog', 'Yorkie show coat', 'A Yorkshire Terrier with a long, silky show coat and a red bow', ['dog']),
    p('john/shih-tzu-pink-color', 346, 327, 'dog', 'Pink color accents', 'A Shih Tzu with pink colored ears, tail and paws', ['dog', 'color']),
    p('john/lion-cut-cat', 392, 570, 'cat', 'Cat lion cut', 'A long-haired cat with a lion cut, full mane and fluffy boots', ['cat']),
    p('john/pomeranian-pink-chair', 1000, 1333, 'dog', 'Pom on the pink chair', 'A black Pomeranian on a pink velvet shell chair next to a gingerbread pillow', ['dog', 'spa']),
    p('john/schnauzer-puppy', 1000, 1333, 'dog', 'Schnauzer puppy', 'A Miniature Schnauzer puppy with a fluffy white beard', ['dog']),
    p('john/white-standard-poodle-full', 984, 1600, 'dog', 'Standard Poodle, show-style groom', 'A white standard poodle with a show-style continental groom standing on the grooming table', ['dog']),
    p('salon/yorkie-bow', 1000, 1452, 'dog', 'Yorkie with a bow', 'A Yorkshire Terrier with a long silky coat and a pink bow', ['dog']),
    p('salon/pug-spa-cucumbers', 1000, 1248, 'dog', 'Spa day', 'A pug relaxing in a towel with cucumber slices over its eyes', ['dog', 'spa']),
    p('john/apricot-poodle-face', 1000, 1333, 'dog', 'Toy Poodle round face', 'An apricot toy poodle with a round face and long feathered ears', ['dog']),
    p('salon/tiger-color-dog', 768, 768, 'dog', 'Color Lounge', 'A dog colored with pet-safe dye in orange and black tiger stripes', ['dog', 'color']),
    p('john/white-maltipoo-face', 1000, 1333, 'dog', 'Maltipoo puppy cut', 'A white Maltipoo with a fresh round puppy-cut face', ['dog']),
    p('salon/black-poodle-show', 1000, 1000, 'dog', 'Signature groom', 'A black standard poodle with a sculpted show-style groom', ['dog']),
    p('john/merle-poodle-full', 1000, 1333, 'dog', 'Merle Poodle full groom', 'A merle poodle sitting tall after a full groom', ['dog']),
    p('salon/shih-tzu-birthday', 1000, 1333, 'dog', 'Birthday glam', 'A Shih Tzu in a floral bandana posing next to a birthday cake', ['dog']),
    p('salon/poodle-pink-throne', 1000, 1764, 'dog', 'Our photo corner', 'A white poodle posing on a pink velvet chair in front of a flower wall', ['dog', 'spa']),
    p('salon/schnauzer-face', 1000, 1333, 'dog', 'Schnauzer trim', 'A grey Miniature Schnauzer with a classic beard and brows trim', ['dog']),
    p('salon/apricot-teddy-face', 1000, 1237, 'dog', 'Teddy bear face', 'An apricot poodle mix with a round teddy bear face', ['dog']),
    p('salon/samoyed', 1000, 1400, 'dog', 'Samoyed blowout', 'A fluffy white Samoyed after a bath and full blowout', ['dog']),
    p('salon/grey-poodle-pompom', 1000, 1356, 'dog', 'Poodle pom-poms', 'A grey poodle with a scissored pom-pom tail and topknot', ['dog']),
    p('salon/black-cocker-spaniel', 1000, 1333, 'dog', 'Cocker Spaniel', 'A black Cocker Spaniel with a smooth feathered coat', ['dog']),
    p('salon/white-maltese', 1000, 1303, 'dog', 'Maltese trim', 'A small white Maltese with a neat puppy trim', ['dog']),
    p('salon/chocolate-poodle', 1000, 1231, 'dog', 'Chocolate Poodle', 'A chocolate poodle with a bandana after a full groom', ['dog']),
    p('salon/black-tan-puppy', 1000, 1333, 'dog', 'First groom', 'A black and tan puppy after its first grooming visit', ['dog']),
    p('salon/white-poodle-bandana', 1000, 1135, 'dog', 'Poodle with a bandana', 'A white poodle with a round face trim and an orange bandana', ['dog']),
    p('john/black-poodle-after-2', 1000, 1333, 'dog', 'Black Poodle teddy face', 'A black poodle with a sculpted round teddy face', ['dog']),
    p('john/team-photo-2', 768, 1024, 'dog', 'The Pet Glam team', 'Three Pet Glam Spa team members in pink uniforms sitting together on the grass', ['team']),
    p('salon/groomer-with-doodle', 1000, 1778, 'dog', 'Our team', 'A Pet Glam Spa groomer hugging a fluffy golden Doodle', ['dog', 'team'])
  ];
  const beforeAfter = [
    { name: 'Black Poodle', service: 'Full Groom', note: 'Overgrown curls shaped into a round teddy face',
      before: p('john/black-poodle-before', 1000, 1333, 'dog', 'Before', 'A black poodle with an overgrown, curly face before grooming'),
      after: p('john/black-poodle-after', 1000, 1333, 'dog', 'After', 'The same black poodle after grooming, with a sculpted round teddy face') },
    { name: 'Teeth Cleaning', service: 'Non-Anesthesia Teeth Cleaning', note: 'Tartar and stains removed, no anesthesia', wide: true,
      before: p('john/teeth-before', 1000, 500, 'dog', 'Before', 'A dog’s canine tooth with yellow tartar before teeth cleaning'),
      after: p('john/teeth-after', 1000, 500, 'dog', 'After', 'The same tooth clean and white after non-anesthesia teeth cleaning') }
  ];
  const videos = [
    { src: 'video/scissor-face.mp4', poster: 'video/scissor-face.jpg', w: 464, h: 832, cap: 'Scissor finish, in slow motion', alt: 'A groomer scissoring a white poodle’s face in slow motion' },
    { src: 'video/scissor-bichon-v3.mp4', poster: 'video/scissor-bichon-v3.jpg', w: 540, h: 960, cap: 'Hand-scissored teddy face', alt: 'A groomer hand-scissoring a fluffy white dog’s teddy face' },
    { src: 'video/cocker-head-massage.mp4', poster: 'video/cocker-head-massage.jpg', w: 464, h: 832, cap: 'Spa head massage', alt: 'A Cocker Spaniel enjoying a pink head massager during its bath' },
    { src: 'video/frenchie-bath.mp4', poster: 'video/frenchie-bath.jpg', w: 540, h: 960, cap: 'Frenchie bath time', alt: 'A groomer in pink gloves gently bathing a black French Bulldog in the spa tub' },
    { src: 'video/poodle-pov-v2.mp4', poster: 'video/poodle-pov-v2.jpg', w: 480, h: 708, cap: 'Toy Poodle, groomer’s view', alt: 'A red Toy Poodle being scissored into a round teddy face, filmed from the groomer’s point of view in the pink salon' }
  ];

  const esc = (v) => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const img = (x, sizes = '(max-width: 720px) 50vw, 25vw', eager = false) =>
    `<img src="/media/${x.src}-560.webp" srcset="/media/${x.src}-560.webp 560w, /media/${x.src}-1000.webp ${Math.min(1000, x.w)}w" sizes="${sizes}" width="${x.w}" height="${x.h}" alt="${esc(x.alt)}"${eager ? '' : ' loading="lazy"'} decoding="async">`;
  const photo = (x, sizes) => `<figure class="ph" data-tags="${x.tags.join(' ')}"><a href="/media/${x.src}-1000.webp" data-lightbox>${img(x, sizes)}</a><figcaption>${esc(x.cap)}</figcaption></figure>`;
  const pair = (b) => `<figure class="ba${b.wide ? ' ba-wide' : ''}"><div class="ba-pair">
<div class="ba-side">${img(b.before, '(max-width: 720px) 46vw, 300px')}<span class="ba-tag">Before</span></div>
<div class="ba-side">${img(b.after, '(max-width: 720px) 46vw, 300px')}<span class="ba-tag ba-tag-after">After</span></div>
</div><figcaption><strong>${esc(b.name)}</strong><span>${esc(b.service)} · ${esc(b.note)}</span></figcaption></figure>`;
  // Before/after slider: the after photo underneath, the before photo clipped on top
  const compare = (b) => `<figure class="cmp${b.wide ? ' cmp-wide' : ''}" style="--pos:50%"><div class="cmp-frame">
${img(b.after, '(max-width: 720px) 92vw, 640px')}
<div class="cmp-before" aria-hidden="true">${img(b.before, '(max-width: 720px) 92vw, 640px')}</div>
<span class="cmp-label">Before</span><span class="cmp-label cmp-label-after">After</span>
<span class="cmp-handle" aria-hidden="true"></span>
<input class="cmp-range" type="range" min="0" max="100" value="50" aria-label="Slide to compare ${esc(b.name)} before and after grooming">
</div><figcaption><span>${esc(b.name)} · ${esc(b.service)}</span>${esc(b.note)}</figcaption></figure>`;
  const video = (v) => `<figure class="vid"><video muted loop playsinline preload="none" poster="/media/${v.poster}" width="${v.w}" height="${v.h}" aria-label="${esc(v.alt)}"><source src="/media/${v.src}" type="video/mp4"></video><button type="button" class="vid-toggle" aria-label="Pause video"><span></span></button><figcaption>${esc(v.cap)}</figcaption></figure>`;

  /* Fill every [data-media] slot: data-media="photos|pairs|videos", data-pet, data-tag, data-limit */
  function fill(root = document) {
    root.querySelectorAll('[data-media]').forEach(slot => {
      const kind = slot.dataset.media, skip = Number(slot.dataset.skip) || 0, limit = skip + (Number(slot.dataset.limit) || Infinity);
      let html = '';
      if (kind === 'pairs') html = beforeAfter.slice(skip, limit).map(compare).join('');
      if (kind === 'compare') html = beforeAfter.slice(0, 1).map(compare).join('');
      if (kind === 'videos') html = videos.slice(skip, limit).map(video).join('');
      if (kind === 'photos') {
        const pick = (slot.dataset.list || '').split(',').filter(Boolean);
        const list = pick.length ? pick.map(n => photos.find(x => x.src === n)).filter(Boolean) : photos.filter(x => (!slot.dataset.pet || x.pet === slot.dataset.pet) && (!slot.dataset.tag || x.tags.includes(slot.dataset.tag)));
        html = list.slice(skip, limit).map(x => photo(x, slot.dataset.sizes)).join('');
      }
      slot.innerHTML = html;
    });
  }

  /* Videos: play while on screen (muted), pause off screen; respect reduced motion */
  function wireVideos() {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const vids = [...document.querySelectorAll('.vid video')];
    const setBtn = (v) => { const b = v.parentElement.querySelector('.vid-toggle'); b.classList.toggle('is-paused', v.paused); b.setAttribute('aria-label', v.paused ? 'Play video' : 'Pause video'); };
    vids.forEach(v => {
      v.dataset.user = still ? 'paused' : '';
      v.addEventListener('play', () => setBtn(v)); v.addEventListener('pause', () => setBtn(v));
      v.parentElement.querySelector('.vid-toggle').addEventListener('click', () => {
        if (v.paused) { v.dataset.user = ''; v.play().catch(() => {}); } else { v.dataset.user = 'paused'; v.pause(); }
      });
      setBtn(v);
    });
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      const v = e.target;
      if (e.isIntersecting && !v.dataset.user) v.play().catch(() => {}); else if (!e.isIntersecting) v.pause();
    }), { threshold: 0.35 });
    vids.forEach(v => io.observe(v));
  }

  /* Lightbox for gallery photos */
  function wireLightbox() {
    let box = null;
    document.addEventListener('click', (e) => {
      const a = e.target.closest('[data-lightbox]');
      if (!a) return;
      e.preventDefault();
      if (!box) {
        document.body.insertAdjacentHTML('beforeend', '<dialog class="lightbox" aria-label="Photo"><form method="dialog"><button class="lightbox-close" aria-label="Close">×</button></form><img alt=""><p></p></dialog>');
        box = document.querySelector('.lightbox');
        box.addEventListener('click', (ev) => { if (ev.target === box) box.close(); });
      }
      const im = a.querySelector('img');
      box.querySelector('img').src = a.href; box.querySelector('img').alt = im.alt;
      box.querySelector('p').textContent = a.parentElement.querySelector('figcaption')?.textContent || '';
      box.showModal();
    });
  }

  /* Gallery page filter chips */
  function wireFilters() {
    document.querySelectorAll('[data-filter]').forEach(b => b.addEventListener('click', () => {
      const tag = b.dataset.filter;
      document.querySelectorAll('[data-filter]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      document.querySelectorAll('.ph[data-tags]').forEach(f => { f.hidden = tag !== 'all' && !f.dataset.tags.split(' ').includes(tag); });
    }));
  }

  /* Hero video: muted autoplay loop, with a pause button; stays on its poster for reduced motion */
  document.querySelectorAll('.hero-video').forEach(v => {
    const btn = v.parentElement.querySelector('.hero-vid-toggle');
    const sync = () => { btn.classList.toggle('is-paused', v.paused); btn.setAttribute('aria-label', v.paused ? 'Play video' : 'Pause video'); };
    // Always try to autoplay (muted, slow motion); the pause button stays for anyone who wants it still.
    // iPhones in Low Power Mode block autoplay: start it on the visitor's first touch instead.
    let userPaused = false;
    v.muted = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    const start = () => { if (!userPaused && v.paused) v.play().catch(() => {}); };
    start(); v.addEventListener('loadeddata', start, { once: true });
    const kick = () => { start(); ['touchstart', 'pointerdown', 'scroll', 'keydown'].forEach(t => window.removeEventListener(t, kick)); };
    ['touchstart', 'pointerdown', 'scroll', 'keydown'].forEach(t => window.addEventListener(t, kick, { passive: true }));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
    v.addEventListener('play', sync); v.addEventListener('pause', sync); sync();
    btn.addEventListener('click', () => { if (v.paused) { userPaused = false; v.play().catch(() => {}); } else { userPaused = true; v.pause(); } });
  });

  document.addEventListener('input', (e) => {
    if (!e.target.classList.contains('cmp-range')) return;
    e.target.closest('.cmp').style.setProperty('--pos', e.target.value + '%');
  });

  window.PetGlamMedia = { photos, beforeAfter, videos, fill };
  fill();
  wireVideos();
  wireLightbox();
  wireFilters();
})();
