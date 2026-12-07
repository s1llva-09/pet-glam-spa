/* Pet Glam Spa — Careers application form.
   Sends a normal multipart POST to FormSubmit, which emails the application and its files to the salon. */
(function () {
  'use strict';
  const form = document.getElementById('apply-form');
  const done = document.getElementById('apply-done');
  if (!form || !done) return;

  // Back from FormSubmit after a successful send
  if (new URLSearchParams(location.search).get('applied') === '1') {
    form.hidden = true; done.hidden = false;
    document.getElementById('apply').scrollIntoView();
    done.focus();
    return;
  }

  const LIMIT = 10 * 1024 * 1024;                  // FormSubmit: 10 MB for all files together
  const OK = /\.(pdf|docx|jpe?g|png)$/i;
  const picker = document.getElementById('files');
  const list = document.getElementById('file-list');
  const holder = document.getElementById('file-inputs');
  const error = document.getElementById('form-error');
  let files = [];
  const mb = (n) => (n / 1048576).toFixed(n < 1048576 ? 2 : 1) + ' MB';
  const total = () => files.reduce((s, f) => s + f.size, 0);
  const showError = (msg) => { error.textContent = msg; error.hidden = !msg; };

  // Large phone photos are resized in the browser so more of them fit under the limit.
  function shrink(file) {
    if (!/^image\/(jpeg|png)$/.test(file.type) || file.size < 1.2 * 1048576 || !window.createImageBitmap) return Promise.resolve(file);
    return createImageBitmap(file).then(bmp => {
      const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas');
      c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      return new Promise(res => c.toBlob(b => {
        if (!b || b.size >= file.size) return res(file);
        res(new File([b], file.name.replace(/\.(png|jpe?g)$/i, '') + '.jpg', { type: 'image/jpeg' }));
      }, 'image/jpeg', 0.85));
    }).catch(() => file);
  }

  function render() {
    list.innerHTML = files.map((f, i) => `<li><span class="file-name">${f.name.replace(/[&<>"]/g, '')}</span><span class="file-size">${mb(f.size)}</span><button type="button" data-remove="${i}" aria-label="Remove ${f.name.replace(/[&<>"]/g, '')}">Remove</button></li>`).join('')
      + (files.length ? `<li class="file-total${total() > LIMIT ? ' is-over' : ''}"><span>${files.length} file${files.length > 1 ? 's' : ''}</span><span>${mb(total())} of 10 MB</span></li>` : '');
    // FormSubmit attaches each file input separately: one hidden input per file.
    holder.innerHTML = '';
    if (!files.length) return;
    if (window.DataTransfer) {
      files.forEach((f, i) => {
        const input = document.createElement('input');
        input.type = 'file'; input.name = 'attachment' + (i + 1);
        const dt = new DataTransfer(); dt.items.add(f); input.files = dt.files;
        holder.appendChild(input);
      });
      picker.removeAttribute('name');
    } else {
      picker.name = 'attachment'; // older browsers: send the picker as it is
    }
  }

  picker.addEventListener('change', () => {
    const picked = [...picker.files];
    const bad = picked.filter(f => !OK.test(f.name));
    if (bad.length) showError(`${bad.map(f => f.name).join(', ')}: please use PDF, DOCX, JPG or PNG.`); else showError('');
    Promise.all(picked.filter(f => OK.test(f.name)).map(shrink)).then(ready => {
      files = files.concat(ready).slice(0, 12);
      if (window.DataTransfer) picker.value = '';
      render();
      if (total() > LIMIT) showError(`Your files add up to ${mb(total())}. The limit is 10 MB in total: remove a file, or paste a link to your portfolio in the experience box.`);
    });
  });
  list.addEventListener('click', (e) => {
    const b = e.target.closest('[data-remove]');
    if (!b) return;
    files.splice(Number(b.dataset.remove), 1);
    render();
    if (total() <= LIMIT) showError('');
  });

  form.addEventListener('submit', (e) => {
    const v = (name) => (form.querySelector(`[name="${name}"]:checked`) || {}).value;
    let msg = '';
    if (!v('Position')) msg = 'Choose the position you are applying for.';
    else if (!v('Preferred location')) msg = 'Choose your preferred location.';
    else if (!form.checkValidity()) msg = 'Please fill in your name, a valid email, your phone, years of experience and your experience.';
    else if (!form.querySelector('[name="Available days"]:checked')) msg = 'Pick at least one day you are available.';
    else if (!form.querySelector('[name="Languages"]:checked') && !form.querySelector('[name="Other languages"]').value.trim()) msg = 'Tell us which languages you speak.';
    else if (total() > LIMIT) msg = `Your files add up to ${mb(total())}. The limit is 10 MB in total.`;
    if (msg) {
      e.preventDefault(); showError(msg);
      const first = form.querySelector(':invalid'); if (first) first.focus(); else error.focus?.();
      return;
    }
    form.querySelector('[name="_subject"]').value = `Job application: ${v('Position')}, ${v('Preferred location')}, ${form.querySelector('[name="name"]').value.trim()}`;
    form.querySelector('[name="_next"]').value = location.origin + '/careers?applied=1';
    const btn = form.querySelector('.apply-submit');
    btn.disabled = true; btn.textContent = files.length ? 'Sending your application and files…' : 'Sending your application…';
  });
})();
