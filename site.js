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

  // Full quote form
  const form = document.getElementById('quote');
  if (form) {
    // Prefill from the home page quick form (?name=&phone=&zip=&service=)
    const q = new URLSearchParams(location.search);
    ['name', 'phone', 'zip'].forEach(k => { if (q.get(k) && form[k]) form[k].value = q.get(k); });
    if (q.get('service')) form.service.value = q.get('service');
    if (q.get('load')) form.querySelectorAll('input[name=size]').forEach(r => { if (r.value === q.get('load')) r.checked = true; });

    const photos = document.getElementById('photos');
    const thumbs = document.getElementById('thumbs');
    photos.addEventListener('change', () => {
      thumbs.textContent = '';
      [...photos.files].slice(0, 10).forEach(f => {
        if (!f.type.startsWith('image/')) return;
        const img = document.createElement('img');
        img.alt = 'Selected photo';
        img.src = URL.createObjectURL(f);
        thumbs.appendChild(img);
      });
    });

    // PREVIEW ONLY: not connected yet (Supabase in Phase 2)
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (form.website.value) return;
      const msg = document.getElementById('msg');
      msg.textContent = 'Preview only: this form is not connected yet, so nothing was sent.';
      msg.classList.add('on');
      msg.scrollIntoView({ block: 'center' });
    });
  }

  // Partner and commercial inquiry forms. PREVIEW ONLY: not connected yet
  [['partnerForm', 'pmsg'], ['bizForm', 'bmsg']].forEach(([fid, mid]) => {
    const f = document.getElementById(fid);
    if (!f) return;
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (f.website.value) return;
      const m = document.getElementById(mid);
      m.textContent = 'Preview only: this form is not connected yet, so nothing was sent.';
      m.classList.add('on');
    });
  });
}
