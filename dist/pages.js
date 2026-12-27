/* Pet Glam Spa — location pages and Dog / Cat Grooming pages, built from services.js */
(function () {
  'use strict';
  const P = window.PetGlam;
  const main = document.getElementById('main');
  if (!P || !main) return;
  const { data, escape, money } = P;
  const page = document.body.dataset.page;
  const target = 'target="_blank" rel="noopener"';
  const check = '<svg class="ui-icon feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m5 12 4 4L19 6"/></svg>';
  const order = ['bath', 'mini', 'full'];
  const from = (s) => Math.min(...s.prices);
  const petName = { dog: 'Dog', cat: 'Cat' };

  /* ---------- Location page ---------- */
  // Photos on each location page, in order (names from media.js)
  const salonPhotos = {
    tampa: 'john/pastel-ears-poodle,john/princess-poodle-window,john/tabby-cat-flowers,john/merle-poodle-face,john/white-standard-poodle-full,john/sheltie-groom,john/white-pomeranian-halloween,salon/yorkie-bow',
    largo: 'john/merle-doodle-pink,john/pomeranian-blush-bowtie,john/scottish-fold-leopard,john/doodle-pigtails,john/schnauzer-pink-wall,john/white-doodle-face,john/grey-cat-pink-tulle,john/apricot-poodle-face'
  };
  function salonPage(s) {
    const other = data.salons.filter(x => x.id !== s.id);
    const row = (svc) => `<li><a href="/${svc.pet}-grooming#${svc.need}"><strong>${escape(petName[svc.pet])} ${escape(svc.title)}</strong><span>${escape(svc.time)}${svc.pet === 'cat' && svc.need === 'full' ? ' · Bath and haircut included' : ''}</span></a><span class="row-price"><small>From</small>${money(from(svc))}</span><a class="button button-outline" href="${escape(P.bookUrl(svc.id, s))}" ${target}>Book</a></li>`;
    const group = (pet) => `<div class="menu-group"><h3>${petName[pet]} grooming</h3><ul class="menu-rows">${data.core.filter(x => x.pet === pet).sort((a, b) => order.indexOf(a.need) - order.indexOf(b.need)).map(row).join('')}</ul><a class="text-link" href="/${pet}-grooming">What’s included in ${pet} grooming</a></div>`;
    main.innerHTML = `
<section class="page-hero salon-hero" aria-labelledby="page-title">
  <div class="page-hero-copy">
    <p class="crumbs"><a href="/#locations">Locations</a><span aria-hidden="true">/</span>${escape(s.name)}</p>
    <h1 id="page-title">Pet Glam Spa<br><em>${escape(s.name)}</em></h1>
    <p class="open-now"><span class="dot" aria-hidden="true"></span><span data-open-for="${s.id}">${escape(P.openNow(s))}</span></p>
    <div class="page-actions">
      <a class="button button-pink" href="${escape(P.bookUrl(null, s))}" ${target}>Book Now</a>
      <a class="button button-outline" href="${P.telHref(s.phone)}">Call ${escape(s.phone)}</a>
      <a class="button button-outline" href="${P.smsHref(s.text)}">Text ${escape(s.text)}</a>
    </div>
  </div>
  <dl class="salon-facts">
    <div><dt>Address</dt><dd>${escape(s.street)}<br>${escape(s.city)}<br><a class="text-link" href="${escape(P.mapsUrl(s))}" ${target}>Get directions</a></dd></div>
    <div><dt>Hours</dt><dd data-hours-for="${s.id}">${P.hoursHtml(s)}</dd></div>
    <div><dt>Contact</dt><dd><span class="contact-row"><span>Call</span><a href="${P.telHref(s.phone)}">${escape(s.phone)}</a></span><span class="contact-row"><span>Text</span><a href="${P.smsHref(s.text)}">${escape(s.text)}</a></span><a href="mailto:${escape(s.email)}">Email the spa</a></dd></div>
    <div class="akc"><dt>Safety</dt><dd><strong>AKC S.A.F.E. Salon</strong>Certified by the American Kennel Club in safety, assurance, fundamentals and education.</dd></div>
  </dl>
</section>
<section class="page-section results salon-photos" aria-labelledby="photos-title">
  <div class="section-heading"><div><p class="eyebrow">OUR GROOMS</p><h2 id="photos-title">Groomed with love,<br><em>styled with glam.</em></h2></div><a class="text-link" href="/gallery">See the full Grooming Gallery</a></div>
  <div class="photo-row" data-media="photos" data-list="${salonPhotos[s.id]}" data-sizes="(max-width: 720px) 46vw, 25vw"></div>
</section>
<section class="page-section" aria-labelledby="menu-title">
  <div class="section-heading"><div><p class="eyebrow">SERVICES &amp; PRICING</p><h2 id="menu-title">Book at<br><em>${escape(s.name)}.</em></h2></div><p>Starting prices for the smallest size. Your pet’s weight and coat set the final price.</p></div>
  <div class="menu-groups">${group('dog')}${group('cat')}</div>
  <p class="pricing-note">Dog grooms add $20 for Doodles, Poodles and double-coated breeds. Spa extras and creative color are on the <a href="/#extras">home page</a>.</p>
</section>
<section class="page-section split" aria-labelledby="policy-title">
  <div><p class="eyebrow">BEFORE YOU BOOK</p><h2 id="policy-title">Good to<br><em>know.</em></h2></div>
  <ul class="policy-list">
    <li><strong>$${data.policy.deposit} deposit per pet</strong>Paid when you book on Square and applied to your total. A card on file is required.</li>
    <li><strong>Cancel or reschedule ${data.policy.cancelHours} hours ahead</strong>Your deposit moves to the new date or is refunded on request. Later cancellations and no-shows keep the deposit.</li>
    <li><strong>More than one pet?</strong>Add a service for each pet in the same Square booking. The deposit is $${data.policy.deposit} per pet.</li>
  </ul>
</section>
${s.id === 'tampa' ? `<section class="page-section reviews reviews-strip" aria-labelledby="strip-title" data-reviews="strip">
  <div class="section-heading"><div><p class="eyebrow">LIVE FROM GOOGLE</p><h2 id="strip-title">What pet parents<br><em>are saying.</em></h2></div><a class="text-link" data-google-link href="https://www.google.com/maps/search/?api=1&query=Pet+Glam+Spa%2C+2307+N+Florida+Ave%2C+Tampa%2C+FL+33602" ${target}>Read all reviews on Google</a></div>
  <div class="reviews-track" data-track><div class="review-card is-skeleton"></div><div class="review-card is-skeleton"></div><div class="review-card is-skeleton"></div></div>
</section>` : ''}
<section class="page-section map-section" aria-label="Map of ${escape(s.name)}">
  <iframe title="Map of Pet Glam Spa ${escape(s.name)}" src="https://www.google.com/maps?q=${encodeURIComponent('Pet Glam Spa ' + s.street + ' ' + s.city)}&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
</section>
${other.map(o => `<section class="other-salon"><p>Closer to ${escape(o.name)}?</p><a class="text-link" href="/${o.slug}">See Pet Glam Spa ${escape(o.name)}</a><a class="button button-white" href="${escape(P.bookUrl(null, o))}" ${target}>Book ${escape(o.name)}</a></section>`).join('')}`;
  }

  /* ---------- Dog / Cat Grooming page ---------- */
  function petPage(pet) {
    const list = data.core.filter(x => x.pet === pet).sort((a, b) => order.indexOf(a.need) - order.indexOf(b.need));
    const weights = data.weights[pet];
    const card = (svc) => `<article class="detail-card" id="${svc.need}">
  <header><p class="detail-time">${escape(svc.time)}</p><h2>${escape(svc.title)}</h2><p class="official-name">${escape(svc.official)}</p><p class="detail-from"><small>From</small>${money(from(svc))}</p></header>
  <div class="detail-body">
    <div><h3>What’s included</h3><ul class="included">${svc.includes.map(i => `<li>${check}<span>${escape(i)}</span></li>`).join('')}</ul>${svc.excludes ? `<p class="excludes">${escape(svc.excludes)}</p>` : ''}${svc.note ? `<p class="detail-note">${escape(svc.note)}</p>` : ''}</div>
    <div><h3>Starting price by weight</h3><table class="weight-table"><tbody>${weights.map((w, i) => `<tr><th scope="row">${escape(w)}</th><td>${money(svc.prices[i])}</td></tr>`).join('')}</tbody></table>${pet === 'dog' ? '<p class="excludes">+$20 for Doodles, Poodles and double-coated breeds.</p>' : ''}</div>
  </div>
  <div class="detail-foot"><span>Book ${escape(svc.title)} at</span>${data.salons.map(s => `<a class="button ${s.id === P.salon().id ? 'button-pink' : 'button-outline'}" data-where="${s.id}" href="${escape(P.bookUrl(svc.id, s))}" ${target}>${escape(s.name)}</a>`).join('')}</div>
</article>`;
    const extras = data.extras.filter(x => x.category === 'care' && (pet === 'dog' || !x.dog_only));
    main.innerHTML = `
<section class="page-hero pet-hero" aria-labelledby="page-title">
  <div class="page-hero-copy">
    <p class="crumbs"><a href="/#services">Services &amp; Pricing</a><span aria-hidden="true">/</span>${petName[pet]} Grooming</p>
    <h1 id="page-title">${petName[pet]}<br><em>Grooming.</em></h1>
    <p class="page-lede">${pet === 'dog' ? 'From a fresh bath to a full breed-specific cut. Every groom includes nails, ears and a bandana or bow.' : 'Low-stress grooming tailored to your cat’s temperament, coat and comfort level.'}</p>
    <div class="jump" role="navigation" aria-label="${petName[pet]} services">${list.map(s => `<a href="#${s.need}">${escape(s.title)} <small>from ${money(from(s))}</small></a>`).join('')}</div>
  </div>
  <figure class="page-hero-photo fit-photo" style="--hero-bg:url(/media/${pet === 'dog' ? 'john/white-standard-poodle-full' : 'john/grey-cat-pink-tulle'}-560.webp)"><img src="/media/${pet === 'dog' ? 'john/white-standard-poodle-full' : 'john/grey-cat-pink-tulle'}-1000.webp" srcset="/media/${pet === 'dog' ? 'john/white-standard-poodle-full' : 'john/grey-cat-pink-tulle'}-560.webp 560w, /media/${pet === 'dog' ? 'john/white-standard-poodle-full' : 'john/grey-cat-pink-tulle'}-1000.webp 1000w" sizes="(max-width: 720px) 92vw, 45vw" alt="${pet === 'dog' ? 'A white standard poodle with a show-style groom at Pet Glam Spa' : 'A grey cat with a pink tulle bow and a rhinestone on its forehead at Pet Glam Spa'}" width="1000" height="1000" fetchpriority="high"></figure>
</section>
<section class="page-section details">${list.map(card).join('')}</section>
<section class="page-section results" aria-labelledby="results-title">
  <div class="section-heading"><div><p class="eyebrow">REAL RESULTS</p><h2 id="results-title">${petName[pet]} grooming<br><em>at Pet Glam Spa.</em></h2></div><a class="text-link" href="/gallery">See the full Grooming Gallery</a></div>
  ${pet === 'dog' ? '<div class="ba-row" data-media="pairs"></div>' : ''}
  <div class="photo-row" data-media="photos" data-pet="${pet}" data-limit="${pet === 'dog' ? 8 : 4}" data-sizes="(max-width: 720px) 46vw, 25vw"></div>
  ${pet === 'dog' ? '<div class="vid-row" data-media="videos"></div>' : ''}
</section>
<section class="page-section split" aria-labelledby="extras-title">
  <div><p class="eyebrow">ADD A LITTLE EXTRA</p><h2 id="extras-title">Spa<br><em>extras.</em></h2><p class="pricing-note">Booked at <span data-salon-name></span>. <button type="button" class="change-salon" data-change>Change spa</button></p></div>
  <div class="extras-grid">${extras.map(x => `<article class="extra-item"><div><p class="extra-name">${escape(x.name)}</p><a data-extra-id="${x.id || ''}" href="${escape(P.bookUrl(x.id))}" ${target}>${x.note ? escape(x.note) + ' · ' : ''}${x.id ? 'Book on Square' : 'Book a groom'}</a></div><span class="extra-price">${money(x.prices[0])}</span></article>`).join('')}</div>
</section>
<section class="other-salon"><p>Not sure which ${pet === 'dog' ? 'groom' : 'option'} fits?</p><a class="text-link" href="/#services">Compare prices by weight</a><a class="button button-white" data-book href="${escape(P.bookUrl())}" ${target}>Book Now</a></section>`;
    // Keep the "your spa" highlight and the extras links in sync with the chosen salon.
    P.onChange((s) => {
      document.querySelectorAll('[data-where]').forEach(a => { a.className = 'button ' + (a.dataset.where === s.id ? 'button-pink' : 'button-outline'); });
      document.querySelectorAll('[data-extra-id]').forEach(a => { a.href = P.bookUrl(a.dataset.extraId || null); });
    });
  }

  if (page === 'salon') salonPage(P.salon());
  if (page === 'pet') petPage(document.body.dataset.pet);
  // Fill salon names in content rendered above
  P.setSalon(P.salon().id);
})();
