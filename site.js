{
  // Mobile menu
  const burger = document.querySelector('.burger');
  const drawer = document.getElementById('drawer');
  if (burger && drawer) {
    burger.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Footer year
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // ZIP checker (DRAFT list, about 35 miles from 32208; confirm before launch)
  const ZIPS = ['32202','32204','32205','32206','32207','32208','32209','32210','32211','32212','32216','32217','32218','32219','32220','32221','32222','32223','32224','32225','32226','32227','32228','32233','32234','32244','32246','32250','32254','32256','32257','32258','32266','32277','32082','32081','32004','32003','32065','32068','32073','32092','32259','32011','32034','32097'];
  const zf = document.getElementById('zipForm');
  if (zf) {
    zf.addEventListener('submit', e => {
      e.preventDefault();
      const z = document.getElementById('zipIn').value.trim();
      const m = document.getElementById('zipMsg');
      if (!/^\d{5}$/.test(z)) { m.textContent = 'Please enter a 5-digit ZIP code.'; return; }
      m.textContent = ZIPS.includes(z)
        ? 'Good news: we serve ' + z + '. Call, text or request a free quote.'
        : 'We may still be able to reach ' + z + '. Call or text and we will check.';
    });
  }

  // Load-size slider + price list (home page)
  const est = document.querySelector('.est');
  if (est) {
    const L = JSON.parse(est.dataset.loads);
    const sl = document.getElementById('loadSlider');
    const $ = id => document.getElementById(id);
    const show = i => {
      const d = L[i];
      sl.value = i;
      sl.setAttribute('aria-valuetext', d.n);
      $('estFill').textContent = d.f;
      $('estName').textContent = d.n;
      $('estPrice').textContent = '$' + d.pr;
      $('estDesc').textContent = d.d;
      $('estLink').href = d.u;
      $('estChips').innerHTML = '';
      d.ex.forEach(t => { const li = document.createElement('li'); li.textContent = t; $('estChips').appendChild(li); });
      est.querySelectorAll('.est-icons').forEach(el => { el.hidden = +el.dataset.i !== i; });
      est.querySelectorAll('.est-step,.est-row').forEach(el => el.classList.toggle('on', +el.dataset.i === i));
    };
    sl.addEventListener('input', () => show(+sl.value));
    est.querySelectorAll('.est-step,.est-row').forEach(el => el.addEventListener('click', () => show(+el.dataset.i)));
  }

  // Quote form: only the service and load size come in from the link (never names or phone numbers)
  const form = document.getElementById('quote');
  if (form) {
    const q = new URLSearchParams(location.search);
    if (q.get('service')) [...form.service.options].forEach(o => { if (o.text === q.get('service')) form.service.value = o.text; });
    if (q.get('load')) form.querySelectorAll('input[name=size]').forEach(r => { if (r.value === q.get('load')) r.checked = true; });
    if (location.search) history.replaceState(null, '', location.pathname);

    const photos = document.getElementById('photos');
    const thumbs = document.getElementById('thumbs');
    if (photos && thumbs) photos.addEventListener('change', () => {
      thumbs.textContent = '';
      [...photos.files].slice(0, 10).forEach(f => {
        if (!f.type.startsWith('image/')) return;
        const img = document.createElement('img');
        img.alt = 'Selected photo';
        img.src = URL.createObjectURL(f);
        thumbs.appendChild(img);
      });
    });
  }

  // Sending. With data-endpoint set, the form is posted there (a form service that
  // emails the business). Without one, the customer's text app opens with the
  // request filled in, addressed to the owner, so they can attach photos and send.
  const labelFor = (f, el) => {
    const fs = el.closest('fieldset');
    const t = fs ? fs.querySelector('legend').textContent
      : ((f.querySelector('label[for="' + el.id + '"]') || {}).textContent || el.name);
    return t.replace(/\s*\(.*?\)\s*/g, '').replace(/\?$/, '').trim();
  };
  const smsBody = f => {
    const lines = [f.dataset.title + ' (from the website)'];
    const seen = new Set();
    [...f.elements].forEach(el => {
      if (!el.name || el.name === 'website' || el.type === 'file' || seen.has(el.name)) return;
      seen.add(el.name);
      const v = new FormData(f).getAll(el.name).filter(x => typeof x === 'string' && x.trim() && x !== 'Choose one').join(', ');
      if (v) lines.push(labelFor(f, el) + ': ' + v.trim());
    });
    if (f.id === 'quote') lines.push('', 'Photos attached:');
    return lines.join('\n');
  };
  document.querySelectorAll('form[data-title]').forEach(f => {
    const m = f.querySelector('.msg');
    const say = t => { m.textContent = t; m.classList.add('on'); m.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (f.website.value) return; // spam bot
      if (!f.checkValidity()) { f.reportValidity(); return; }
      const ep = f.dataset.endpoint;
      if (ep) {
        const btn = f.querySelector('button[type=submit]');
        btn.disabled = true;
        try {
          const r = await fetch(ep, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } });
          if (!r.ok) throw new Error(r.status);
          f.reset();
          say("Got it, thank you. We'll text you back with your price, usually within a few hours during the day.");
        } catch (err) {
          say('Sorry, that did not go through. Please call or text ' + f.dataset.phone + '.');
        } finally { btn.disabled = false; }
        return;
      }
      if (!f.dataset.sms) { say('Please call us to get your quote.'); return; }
      const a = document.createElement('a');
      a.href = 'sms:' + f.dataset.sms + '?&body=' + encodeURIComponent(smsBody(f));
      a.click();
      say('Your text app should open with your request filled in. Attach your photos and press send. Nothing opened? Text your photos to ' + f.dataset.phone + '.');
    });
  });
}
