/* Pet Glam Spa — home page: service guide, extras and booking cards */
(function () {
  'use strict';
  const P = window.PetGlam;
  if (!P) return;
  const { data, escape, money } = P;
  const state = { pet: 'dog', weight: 0, need: 'full', coat: false, extra: 'care' };
  const el = (id) => document.getElementById(id);
  const icon = (kind) => `<svg class="ui-icon ${kind === 'check' ? 'feature-icon' : 'absence-icon'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${kind === 'check' ? 'm5 12 4 4L19 6' : 'M5 12h14'}"/></svg>`;
  const services = () => data.core.filter(s => s.pet === state.pet).sort((a,b) => ['bath','mini','full'].indexOf(a.need)-['bath','mini','full'].indexOf(b.need));
  const price = (service) => service.prices[state.weight] + (state.pet === 'dog' && state.coat ? 20 : 0);
  const checked = (selector, key, value) => document.querySelectorAll(selector).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[key] === value)));
  const updated = (detail) => document.dispatchEvent(new CustomEvent('petglam:updated', { detail }));
  const negative = (f) => /^No |not included/i.test(f);

  /* ---------- Hero booking cards ---------- */
  document.querySelectorAll('[data-card-book]').forEach(card => {
    const s = P.find(card.dataset.cardBook);
    card.href = P.bookUrl(null, s);
    card.querySelector('[data-open]').textContent = P.openNow(s);
    card.addEventListener('click', () => P.setSalon(s.id));
  });
  document.addEventListener('petglam:nearest', (e) => {
    document.querySelectorAll('[data-card-book]').forEach(card => { card.querySelector('.book-card-tag').hidden = card.dataset.cardBook !== e.detail; });
  });

  /* ---------- Service guide ---------- */
  function renderCards() {
    const list = services(), s = P.salon();
    el('service-grid').innerHTML = list.map((item,i) => {
      const recommended = state.need === item.need;
      const tag = recommended ? 'Matches your selection' : item.need === 'bath' ? 'A fresh start' : item.need === 'mini' ? 'The neat little refresh' : 'The complete groom';
      return `<article class="service-card ${recommended ? 'is-recommended' : ''}">
        <span class="tag">${tag}</span><span class="card-number" aria-hidden="true">0${i+1}</span>
        <h3>${escape(item.title)}</h3><p class="official-name">${escape(item.official)}</p>
        <div class="service-price"><small>From</small>${money(price(item))}</div>
        <p class="price-context">${state.pet === 'cat' ? 'Cats' : 'Dogs'} · ${escape(data.weights[state.pet][state.weight])}${state.pet === 'dog' && state.coat ? ' · $20 coat supplement included' : ''}</p>
        <ul>${item.includes.map(f => `<li>${icon('check')}<span>${escape(f)}</span></li>`).join('')}${item.pet === 'cat' && item.need === 'full' ? `<li>${icon('check')}<span>Bath depends on your cat’s tolerance</span></li>` : ''}${item.excludes ? `<li>${icon('minus')}<span>${escape(item.excludes)}</span></li>` : ''}</ul>
        <a class="button ${recommended ? 'button-pink' : 'button-outline'}" href="${escape(P.bookUrl(item.id))}" target="_blank" rel="noopener" aria-label="Book ${escape(item.title)} for ${state.pet === 'cat' ? 'cats' : 'dogs'} at ${escape(s.name)} on Square"><span>Book ${escape(item.title)}</span></a>
      </article>`;
    }).join('');
    const match = list.find(item => item.need === state.need);
    el('service-status').textContent = `${state.pet === 'cat' ? 'Cat' : 'Dog'} services at ${s.name} for ${data.weights[state.pet][state.weight]}. ${match.title} matches your selection, starting at ${money(price(match))}.`;
    el('pet-page').href = state.pet === 'cat' ? '/cat-grooming' : '/dog-grooming';
    el('pet-page').textContent = state.pet === 'cat' ? 'Everything included in cat grooming' : 'Everything included in dog grooming';
    renderComparison(list);
    updated('cards');
  }
  function renderComparison(list) {
    const labels = state.pet === 'dog' ? ['Bath & blow dry','Brush out','Ear cleaning & anal gland expression','Nail trim','Sanitary, face & paw trim','Custom or breed-specific haircut','Pet-safe cologne & a bandana or bow'] : ['Cat-safe bath & blow dry','Full brush out','De-shedding treatment','Sanitary trim','Mat removal','Nail trim & ear cleaning','Full-body trim, partial trim or lion cut','A bandana or bow'];
    const yes = icon('check') + '<span class="sr-only">Included</span>', no = icon('minus') + '<span class="sr-only">Not included</span>', maybe = '<span class="maybe">Depends on tolerance</span>';
    const values = state.pet === 'dog' ? [[1,1,1],[0,1,1],[1,1,1],[1,1,1],[0,1,1],[0,0,1],[1,1,1]] : [[1,1,2],[1,1,0],[0,1,0],[0,1,1],[0,0,1],[1,1,1],[0,0,1],[1,1,0]];
    el('comparison').innerHTML = `<table><caption class="sr-only">${state.pet === 'cat' ? 'Cat' : 'Dog'} grooming service comparison</caption><thead><tr><th scope="col">What’s included</th>${list.map(s => `<th scope="col">${escape(s.title)}</th>`).join('')}</tr></thead><tbody>${labels.map((l,i) => `<tr><th scope="row">${l}</th>${values[i].map(v => `<td>${v === 2 ? maybe : v ? yes : no}</td>`).join('')}</tr>`).join('')}<tr><th scope="row">Starting price</th>${list.map(s => `<td>${money(price(s))}</td>`).join('')}</tr></tbody></table>`;
  }
  function renderExtras() {
    const s = P.salon();
    const list = data.extras.filter(x => x.category === state.extra && (state.pet === 'dog' || !x.dog_only));
    if (!list.length) {
      el('extras-grid').innerHTML = '<p class="pricing-note">The current creative grooming menu is listed for dogs. Please ask the spa about options for your cat.</p>';
    } else {
      el('extras-grid').innerHTML = list.map(x => {
        const p = x.prices.length === 1 ? x.prices[0] : x.prices[state.weight];
        const label = x.id ? 'Book on Square' : 'Book a groom';
        return `<article class="extra-item"><div><p class="extra-name">${escape(x.name)}</p><a href="${escape(P.bookUrl(x.id))}" target="_blank" rel="noopener" aria-label="${x.note ? escape(x.note) + ' · ' : ''}${escape(label)}, ${escape(x.name)} at ${escape(s.name)}">${x.note ? escape(x.note) + ' · ' : ''}${label}</a></div><span class="extra-price">${x.prices.length > 1 ? '<small>From</small>' : ''}${money(p)}</span></article>`;
      }).join('');
    }
    el('extras-note').textContent = state.extra === 'creative' && state.pet === 'dog' ? `Creative grooming starting prices shown for dogs ${data.weights.dog[state.weight].toLowerCase()}. Full-body color packages include the full groom; Color Pop Accents are an add-on. Confirm details with the salon.` : 'Extra service availability and suitability are confirmed by the salon. Ask the team about pairing services and any specific care requirements.';
    updated('extras');
  }
  function updatePet(pet) {
    state.pet = pet; state.weight = 0;
    checked('[data-pet]', 'pet', pet);
    el('pet-weight').innerHTML = data.weights[pet].map((w,i) => `<option value="${i}">${escape(w)}</option>`).join('');
    el('coat-row').hidden = pet !== 'dog';
    renderCards(); renderExtras();
  }

  /* Phones show only the selected service card; this button reveals the other two */
  const cardsToggle = el('cards-toggle');
  if (cardsToggle) cardsToggle.addEventListener('click', () => {
    const open = el('service-grid').classList.toggle('show-all');
    cardsToggle.setAttribute('aria-expanded', String(open));
    cardsToggle.textContent = open ? 'Show only my selection' : 'Compare all 3 services';
    if (!open) el('service-grid').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });

  document.querySelectorAll('[data-pet]').forEach(b => b.addEventListener('click', () => updatePet(b.dataset.pet)));
  document.querySelectorAll('[data-need]').forEach(b => b.addEventListener('click', () => {
    state.need = b.dataset.need; checked('[data-need]', 'need', state.need); renderCards();
  }));
  el('pet-weight').addEventListener('change', (e) => { state.weight = Number(e.target.value); renderCards(); renderExtras(); });
  el('coat-fee').addEventListener('change', (e) => { state.coat = e.target.checked; renderCards(); });
  document.querySelectorAll('[data-extra]').forEach(b => b.addEventListener('click', () => {
    state.extra = b.dataset.extra; checked('[data-extra]', 'extra', state.extra); renderExtras();
  }));
  document.querySelector('.compare-toggle').addEventListener('click', (e) => {
    const button = e.currentTarget, open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(open)); el('comparison').hidden = !open;
    if (open) updated('comparison');
  });
  P.onChange(() => { renderCards(); renderExtras(); updated('salon'); });

  updatePet('dog');
  document.body.classList.add('ready');
})();
