/* DS Barbers: site interactions, no dependencies. Forms write a ready-made WhatsApp or text message to SITE.phone, so no email or server is needed. */
(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = window.SITE || {};
  const params = new URLSearchParams(location.search);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Header + mobile menu */
  const hdr = $('.hdr');
  const onScroll = () => hdr && hdr.classList.toggle('scrolled', window.scrollY > 10);
  onScroll(); addEventListener('scroll', onScroll, { passive: true });
  const burger = $('.burger'), nav = $('.nav');
  if (burger && nav) {
    const close = () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu'); document.body.style.overflow = ''; };
    burger.addEventListener('click', () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', String(o)); burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); document.body.style.overflow = o ? 'hidden' : ''; });
    $$('a', nav).forEach((a) => a.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  /* Reveal on scroll, never leaves content hidden */
  const rv = $$('.rv'); const show = (el) => el.classList.add('in');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    rv.forEach((el) => io.observe(el));
    let tk = false;
    addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(() => { tk = false; rv.forEach((el) => { if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight) show(el); }); }); } }, { passive: true });
  } else rv.forEach(show);
  setTimeout(() => rv.forEach(show), 2500);

  /* Tabs with sliding indicator + arrow keys (?tab=lead opens a tab) */
  $$('[role=tablist]').forEach((list) => {
    const tabs = $$('[role=tab]', list), ind = $('.ind', list);
    const cur = () => tabs.find((x) => x.getAttribute('aria-selected') === 'true');
    const move = (tb) => { if (ind && tb) { ind.style.width = tb.offsetWidth + 'px'; ind.style.transform = `translateX(${tb.offsetLeft}px)`; } };
    const select = (tb, focus) => {
      tabs.forEach((x) => { const on = x === tb; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
      move(tb); if (focus) tb.focus();
    };
    tabs.forEach((tb, i) => {
      tb.addEventListener('click', () => select(tb));
      tb.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true); } });
    });
    const want = tabs.find((x) => x.dataset.id === params.get('tab'));
    select(want || cur() || tabs[0]);
    if (want && location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView({ block: 'start' }), 60); }
    addEventListener('resize', () => move(cur())); addEventListener('load', () => move(cur()));
    if (document.fonts) document.fonts.ready.then(() => move(cur()));
  });

  /* Pick your cut: show each style on the drawing, tap a style to read about it */
  const build = $('.build');
  if (build) {
    const steps = $$('.stages button'), out = $('.spot'), bar = $('.stages .bar i');
    const go = (n) => {
      build.dataset.stage = String(n);
      $$('.st', build).forEach((g) => { const from = +g.dataset.s, until = +(g.dataset.until || 99); g.classList.toggle('on', from <= n && n <= until); });
      steps.forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.stage === n)));
      if (bar) bar.style.width = `${(n / steps.length) * 100}%`;
      const h = steps[n - 1];
      $('[data-n]', out).textContent = `Style ${n} of ${steps.length}`;
      $('[data-t]', out).textContent = h.dataset.title;
      $('[data-p]', out).textContent = h.dataset.text;
      $('[data-l]', out).innerHTML = h.dataset.signs.split('|').map((t) => `<li>${esc(t)}</li>`).join('');
      $('[data-a]', out).href = `book.html?service=${encodeURIComponent(h.dataset.key)}&issue=${encodeURIComponent(h.dataset.issue)}`;
      out.classList.remove('flash'); void out.offsetWidth; out.classList.add('flash');
    };
    steps.forEach((b) => b.addEventListener('click', () => { build.dataset.touched = '1'; go(+b.dataset.stage); }));
    go(1);
    // Show each style once, unless the visitor takes over
    if (!reduce) { let n = 1; const t = setInterval(() => { if (build.dataset.touched || n >= steps.length) return clearInterval(t); go(++n); }, 1700); }
  }

  /* Prefill from links: ?service=key ticks a service, ?issue=... (from Pick your cut) starts the notes */
  const svc = params.get('service');
  if (svc) $$(`input[name="service"]`).forEach((r) => { if (r.dataset.key === svc) r.checked = true; });
  const issue = params.get('issue'), det = $('#q-details');
  if (issue && det && !det.value) det.value = issue + ' ';
  const topic = params.get('topic');
  if (topic) $$('input[name="topic"]').forEach((r) => { if (r.value === topic) r.checked = true; });

  /* Forms */
  const rules = {
    name: (v) => v.trim().length >= 2 || 'Please enter your name.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email address.',
    phone: (v) => { const d = v.replace(/\D/g, ''); return (d.length >= 10 && d.length <= 13) || 'Please enter a valid phone number, e.g. 07700 900123.'; },
    postcode: (v) => /^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test(v.trim()) || 'Please enter a valid postcode, e.g. SW1A 1AA.',
    details: (v) => v.trim().length >= 10 || 'Please tell us what you’d like done in a few words (10+ characters).',
    message: (v) => v.trim().length >= 5 || 'Please tell us a little more.',
  };
  $$('form[data-send]').forEach((form) => {
    const fields = $$('input, textarea, select', form).filter((el) => rules[el.name] && el.required);
    const check = (el) => { const r = rules[el.name](el.value), box = el.closest('.f'), err = box && $('.err', box), ok = r === true; if (box) box.classList.toggle('bad', !ok); if (err) err.textContent = ok ? '' : r; el.setAttribute('aria-invalid', String(!ok)); return ok; };
    fields.forEach((el) => {
      el.addEventListener('blur', (e) => { if (e.relatedTarget && e.relatedTarget.closest('.form-foot')) return; const bx = el.closest('.f'); if (!el.value.trim() && !(bx && bx.classList.contains('bad'))) return; check(el); });
      el.addEventListener('input', () => { const bx = el.closest('.f'); if (bx && bx.classList.contains('bad')) check(el); });
    });
    const status = $('.status', form), btn = $('button[type=submit]', form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (form.elements._honey && form.elements._honey.value) return;
      if (fields.map(check).includes(false)) { status.className = 'status bad'; status.textContent = 'Please fix the highlighted fields and try again.'; const f = $('.f.bad input, .f.bad textarea, .f.bad select', form); if (f) f.focus(); return; }
      const via = (e.submitter && e.submitter.value) || 'wa';
      const fd = new FormData(form);
      $$('fieldset[data-multi]', form).forEach((fs) => { const n = fs.dataset.multi, vals = fd.getAll(n); fd.set(n, vals.join(', ')); });
      const labels = { service: 'Service', topic: 'For', when: 'Day', time: 'Time', details: 'Notes', postcode: 'Postcode', name: 'Name', phone: 'Phone', message: 'Message', subject: 'About' };
      const lines = [...fd].filter(([k, v]) => labels[k] && String(v).trim()).map(([k, v]) => `${labels[k]}: ${String(v).trim()}`);
      const msg = `Hi ${S.name}, ${form.dataset.send} from your website.\n\n${lines.join('\n')}`;
      const waUrl = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`, smsUrl = `sms:${S.phoneIntl}?&body=${encodeURIComponent(msg)}`;
      const first = String(fd.get('name') || '').trim().split(' ')[0];
      status.className = 'status ok';
      status.innerHTML = `<strong>Nearly there${first ? ', ' + esc(first) : ''}!</strong> Your message is written and waiting in ${via === 'sms' ? 'your messages app' : 'WhatsApp'}. Just press <b>send</b>. Didn’t open? <a href="${waUrl}" target="_blank" rel="noopener" data-via="wa">Open WhatsApp</a>, <a href="${smsUrl}" data-via="sms">send it as a text</a> or call <a href="${S.phoneHref}">${S.phone}</a>.`;
      if (via === 'sms') location.href = smsUrl; else window.open(waUrl, '_blank', 'noopener');
      status.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
  });

  /* Cookie notice + year */
  const ck = $('.cookie');
  if (ck) {
    let seen = false; try { seen = localStorage.getItem('dsb-cookie-ok') === '1'; } catch (e) {}
    if (!seen) ck.hidden = false;
    $('button', ck).addEventListener('click', () => { ck.hidden = true; try { localStorage.setItem('dsb-cookie-ok', '1'); } catch (e) {} });
  }
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
