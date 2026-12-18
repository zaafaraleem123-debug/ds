/* DS Barbers: a simple help chat with set answers. Nothing leaves the page until the visitor taps WhatsApp or call. */
(function () {
  'use strict';
  const S = window.SITE || {};
  const css = `
.lt-btn{position:fixed;right:18px;bottom:18px;z-index:70;display:flex;align-items:center;gap:10px;padding:9px 18px 9px 9px;border:0;border-radius:14px;background:#161412;color:#fff;font:600 .95rem 'Work Sans',system-ui,sans-serif;cursor:pointer;box-shadow:0 14px 30px -12px rgba(10,9,8,.75);transition:transform .35s cubic-bezier(.22,.7,.2,1),background .3s}
.lt-btn:hover{transform:translateY(-3px);background:#0f0d0c}.lt-btn i{width:34px;height:34px;border-radius:10px;background:#d63a2f;color:#fff;display:grid;place-items:center;font-style:normal;font-size:1rem;transition:transform .5s cubic-bezier(.22,.7,.2,1)}.lt-btn:hover i{transform:rotate(-12deg)}
.lt-box{position:fixed;right:18px;bottom:84px;z-index:80;width:min(370px,calc(100vw - 24px));height:min(520px,calc(100vh - 120px));display:flex;flex-direction:column;background:#f4ede1;border-radius:16px;overflow:hidden;box-shadow:0 30px 60px -20px rgba(10,9,8,.6);transform-origin:bottom right;animation:ltIn .35s cubic-bezier(.22,.7,.2,1)}
@keyframes ltIn{from{opacity:0;transform:scale(.92) translateY(10px)}to{opacity:1;transform:none}}
.lt-head{display:flex;align-items:center;gap:10px;padding:14px 16px;background:#161412;color:#fff;border-bottom:4px solid transparent;border-image:repeating-linear-gradient(-45deg,#d63a2f 0 8px,#f4ede1 8px 12px,#2f5d9e 12px 20px,#f4ede1 20px 24px) 4}
.lt-head b{font:400 1.2rem 'Anton',Impact,sans-serif;letter-spacing:.03em;text-transform:uppercase;display:block}.lt-head small{color:#d4b07a;font:500 .76rem 'Work Sans',sans-serif}
.lt-head button{margin-left:auto;background:transparent;border:0;color:#fff;font-size:1.5rem;cursor:pointer;width:36px;height:36px;border-radius:50%}.lt-head button:hover{background:rgba(255,255,255,.15)}
.lt-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}
.lt-msg{max-width:86%;padding:10px 14px;border-radius:12px;font:.93rem/1.5 'Work Sans',system-ui,sans-serif;white-space:pre-line;animation:ltIn .3s ease}
.lt-bot{background:#fff;color:#191614;border:1px solid #e2d8c6;border-bottom-left-radius:4px;align-self:flex-start}.lt-bot a{color:#a82a20;font-weight:600;text-decoration-thickness:2px}
.lt-me{background:#161412;color:#fff;border-bottom-right-radius:4px;align-self:flex-end}
.lt-chips{display:flex;flex-wrap:wrap;gap:6px}.lt-chips button{border:1.5px solid #161412;background:#fff;color:#161412;border-radius:999px;padding:6px 12px;font:500 .84rem 'Work Sans',system-ui,sans-serif;cursor:pointer;transition:background .25s,color .25s}.lt-chips button:hover{background:#161412;color:#fff}
.lt-form{display:flex;gap:8px;padding:12px;border-top:1px solid #e2d8c6;background:#fff}.lt-form input{flex:1;min-width:0;border:2px solid #e2d8c6;border-radius:10px;padding:10px 12px;font:inherit}.lt-form input:focus{outline:0;border-color:#161412}
.lt-form button{border:0;background:#d63a2f;color:#fff;border-radius:10px;padding:0 14px;font-weight:700;cursor:pointer}
.lt-typing{display:inline-flex;gap:4px}.lt-typing span{width:6px;height:6px;border-radius:50%;background:#8b847b;animation:ltDot 1s infinite}.lt-typing span:nth-child(2){animation-delay:.15s}.lt-typing span:nth-child(3){animation-delay:.3s}
@keyframes ltDot{0%,100%{opacity:.3}50%{opacity:1}}
@media(max-width:640px){.lt-btn{bottom:84px;right:12px;padding:8px}.lt-btn span{display:none}.lt-box{right:12px;bottom:144px;height:min(480px,calc(100vh - 170px))}}
@media(prefers-reduced-motion:reduce){.lt-box,.lt-msg{animation:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const btn = document.createElement('button');
  btn.className = 'lt-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Chat with DS Barbers'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<i aria-hidden="true">✂</i><span>Ask DS</span>';
  document.body.appendChild(btn);
  let box, log, input, started = false;

  const tel = () => `<a href="${S.phoneHref}">${S.phone}</a>`;
  const wa = (t) => `<a href="https://wa.me/${S.whatsapp}?text=${encodeURIComponent(t || `Hi ${S.name}, can I book in for `)}" target="_blank" rel="noopener">WhatsApp</a>`;
  const maps = () => `<a href="${S.map}" target="_blank" rel="noopener">Open in Google Maps</a>`;
  const MAIN = ['Book a cut', 'Services', 'Opening times', 'Find us'];
  const MAP = { 'Book a cut': 'book', 'Services': 'services', 'Opening times': 'opening hours', 'Find us': 'where are you', 'Fades': 'fade', 'Beards': 'beard', 'Kids': 'kids', 'Prices': 'price', 'Walk-ins': 'walk in' };
  const intents = [
    { re: /walk.?in|just turn up|drop in|queue|busy|wait(ing)? time/i, run: () => say(`Give us a quick call on ${tel()} or a message on ${wa('Hi DS Barbers, are you busy today? ')} and we’ll tell you how busy the chair is.`).then(() => chips(['Book a cut', 'Opening times'])) },
    { re: /hour|open|close|times|today|sunday|saturday|weekend|late/i, run: () => say(`Times can change, so the best way is to ask: call ${tel()} or message us on ${wa('Hi DS Barbers, what are your times today? ')}.`).then(() => chips(['Book a cut', 'Walk-ins'])) },
    { re: /price|cost|how much|£|cheap|charge/i, run: () => say(`Ask us when you book and we’ll tell you the price for the cut you want. Message us on ${wa('Hi DS Barbers, how much is a ')}.`).then(() => chips(['Book a cut', 'Services'])) },
    { re: /kid|child|son|boy|little one|school/i, run: () => say(`Kids are welcome, from first cuts to their first fade. <a href="book.html?service=kids">Book a kids’ cut</a>`).then(() => chips(['Book a cut', 'Services'])) },
    { re: /beard|line.?up|edge|shape.?up|moustache|tash/i, run: () => say(`Beard trims, shaping and line-ups, on their own or with a cut. <a href="services.html?tab=extras#beard">Beards & extras</a>`).then(() => chips(['Book a cut', 'Fades'])) },
    { re: /shave|razor|hot towel|wet shave/i, run: () => say(`Hot towel shaves: ask us when you book. <a href="services.html?tab=extras#shave">Hot towel shave</a>`).then(() => chips(['Book a cut', 'Beards'])) },
    { re: /fade|skin|taper|drop|burst|zero|bald/i, run: () => say(`Skin fades (low, mid or high) and tapers. Bring a photo if you have one. <a href="services.html?tab=hair#fade">Fades & tapers</a>`).then(() => chips(['Book a cut', 'Beards'])) },
    { re: /grade|number|clipper|buzz|short all over/i, run: () => say(`Clipper cuts: one grade all over or shorter at the sides. Not sure of your number? We’ll help you pick. <a href="services.html?tab=hair#buzz">Clipper cut</a>`).then(() => chips(['Book a cut', 'Fades'])) },
    { re: /scissor|long|textur|trim|crop|curl|afro/i, run: () => say(`Scissor cuts for longer and textured styles, shaped to the way your hair grows. A photo helps. <a href="services.html?tab=hair#scissor">Scissor cut</a>`).then(() => chips(['Book a cut', 'Services'])) },
    { re: /book|appointment|slot|reserve|come in|get a cut/i, run: () => say(`Use the <a href="book.html">booking form</a> and it writes the WhatsApp message for you, or message us on ${wa()}. Your time is booked once we reply.`).then(() => chips(['Opening times', 'Find us'])) },
    { re: /where|address|find|park|location|direction|map|chorlton|wilbraham/i, run: () => say(`We’re on ${S.address}.\n${maps()}`).then(() => chips(['Book a cut', 'Opening times'])) },
    { re: /photo|picture|style|which cut|suit|mirror|drawing/i, run: () => say(`Send a photo of the cut you want on ${wa('Hi DS Barbers, this is the cut I want: ')}. On our <a href="index.html#top">home page</a> the mirror shows each style. Tap one to read about it.`).then(() => chips(MAIN)) },
    { re: /card|cash|pay|contactless/i, run: () => say(`Please ask us about payment when you book: ${tel()} or ${wa()}.`).then(() => chips(MAIN)) },
    { re: /review|experience|how long|qualif|years/i, run: () => say(`Please ask us directly. Call ${tel()} or message us on ${wa()}.`).then(() => chips(MAIN)) },
    { re: /service|what do you do|offer|do you do/i, run: () => say(`Haircuts: skin fades, tapers, scissor cuts, clipper cuts and kids’ cuts. Extras: beard trims, line-ups, hot towel shaves, and cut and beard together. <a href="services.html">All services</a>`).then(() => chips(['Fades', 'Beards', 'Kids', 'Book a cut'])) },
    { re: /contact|phone|call|whatsapp|text|message/i, run: () => say(`📞 Call ${tel()}\n💬 ${wa()}\n✉️ Text the same number\n📍 ${S.address}`).then(() => chips(MAIN)) },
    { re: /^(hi|hello|hey|hiya|alright|yo|good (morning|afternoon|evening))\b/i, run: () => say('Hi! Fancy a cut?').then(() => chips(MAIN)) },
    { re: /thank|cheers|\bta\b|great|perfect|nice|sound/i, run: () => say('No problem. See you in the chair!').then(() => chips(MAIN)) },
  ];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function say(html, ms = 550) {
    const t = document.createElement('div'); t.className = 'lt-msg lt-bot'; t.innerHTML = '<span class="lt-typing"><span></span><span></span><span></span></span>';
    log.appendChild(t); log.scrollTop = log.scrollHeight; await wait(ms); t.innerHTML = html; log.scrollTop = log.scrollHeight;
  }
  function me(text) { const m = document.createElement('div'); m.className = 'lt-msg lt-me'; m.textContent = text; log.appendChild(m); log.scrollTop = log.scrollHeight; }
  function chips(list) {
    const c = document.createElement('div'); c.className = 'lt-chips';
    list.forEach((l) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.addEventListener('click', () => { c.remove(); me(l); handle(MAP[l] || l); }); c.appendChild(b); });
    log.appendChild(c); log.scrollTop = log.scrollHeight;
  }
  async function handle(q) {
    const hit = intents.find((i) => i.re.test(q));
    if (hit) return hit.run();
    await say(`Best to ask us directly. Message us on ${wa()} or call ${tel()}.`); chips(MAIN);
  }
  function open() {
    if (!box) {
      box = document.createElement('div'); box.className = 'lt-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Chat with DS Barbers');
      box.innerHTML = '<div class="lt-head"><div><b>DS Barbers</b><small>Cuts, fades &amp; beards. Ask away</small></div><button type="button" aria-label="Close chat">×</button></div><div class="lt-log" aria-live="polite"></div><form class="lt-form"><label for="lt-in" style="position:absolute;left:-9999px">Your message</label><input id="lt-in" autocomplete="off" placeholder="Type a question…" maxlength="300"><button type="submit">Send</button></form>';
      document.body.appendChild(box); log = box.querySelector('.lt-log'); input = box.querySelector('#lt-in');
      box.querySelector('.lt-head button').addEventListener('click', close);
      box.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); const v = input.value.trim(); if (!v) return; input.value = ''; log.querySelectorAll('.lt-chips').forEach((c) => c.remove()); me(v); handle(v); });
    }
    box.hidden = false; btn.setAttribute('aria-expanded', 'true'); input.focus();
    if (!started) { started = true; say('Hi! Welcome to <strong>DS Barbers</strong> on Wilbraham Road. Ask about fades, beards, kids’ cuts, opening times or booking.', 300).then(() => chips(MAIN)); }
  }
  function close() { if (!box) return; box.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
  btn.addEventListener('click', () => (box && !box.hidden ? close() : open()));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box && !box.hidden) close(); });
})();
