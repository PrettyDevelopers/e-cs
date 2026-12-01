/* ECS site behaviour: reveals, scroll effects, menus, page transitions, cart, forms */
(function () {
'use strict';
class DCLogic { constructor(p) { this.props = p || {}; this.state = {}; } setState(s) { Object.assign(this.state, s); } }
class Component extends DCLogic {
componentDidMount() {
  const d = document, root = d.documentElement, w = window;
  const $ = (s, c) => Array.prototype.slice.call((c || d).querySelectorAll(s));
  const hw = d.querySelector('.hdrw'), hdr = d.querySelector('.hdr');
  if (!hw || !hdr) return;
  try {
  const mq = w.matchMedia ? w.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const still = !!(mq && mq.matches);
  const cur = this.props.current;
  $('[data-nav]', hw).forEach((a) => { if (a.getAttribute('data-nav') === cur) a.setAttribute('aria-current', 'page'); });
  const vh = () => w.innerHeight || 860;
  const setVh = () => root.style.setProperty('--vh', Math.max(560, Math.min(vh(), 1080)) + 'px');
  setVh();
  root.classList.add('js');
  if (!still) root.style.scrollBehavior = 'smooth';
  let scrolls = false, lastY = 0, ticking = false;
  const lightTop = !!d.querySelector('.hero.lt');
  const measure = () => { scrolls = root.scrollHeight > vh() + 300; root.classList.toggle('scrolls', scrolls); };
  const count = (el) => {
    const to = parseFloat(el.getAttribute('data-count')), dec = parseInt(el.getAttribute('data-dec') || '0', 10), t0 = performance.now();
    const step = (t) => { const p = Math.min(1, (t - t0) / 1500), e = 1 - Math.pow(1 - p, 3); el.textContent = (to * e).toFixed(dec); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const scan = () => {
    const H = vh();
    $('[data-rv]:not(.in)').forEach((el) => { if (!scrolls || el.getBoundingClientRect().top < H * 0.9) el.classList.add('in'); });
    if (scrolls && !still) $('[data-count]:not([data-done])').forEach((el) => { if (el.getBoundingClientRect().top < H * 0.92) { el.setAttribute('data-done', '1'); count(el); } });
  };
  const frame = () => {
    ticking = false;
    const y = w.scrollY || 0, H = vh();
    hdr.classList.toggle('solid', y > 40);
    hdr.classList.toggle('onlight', lightTop && y <= 40 && !hw.classList.contains('open'));
    if (!hw.classList.contains('open')) hdr.classList.toggle('away', y > lastY && y > H * 0.7 && !hdr.classList.contains('mopen'));
    lastY = y;
    const bar = hw.querySelector('.bar'), max = root.scrollHeight - H;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    scan();
    if (!scrolls || still) return;
    $('[data-hero]').forEach((h) => {
      const p = Math.min(1, y / H), m = h.querySelector('.hero-m'), c = h.querySelector('.hero-c');
      if (m) m.style.transform = 'scale(' + (1 + p * 0.14).toFixed(4) + ')';
      if (c) { c.style.transform = 'translate3d(0,' + (-p * 110).toFixed(1) + 'px,0)'; c.style.opacity = String(Math.max(0, 1 - p * 1.4)); }
    });
    $('[data-px]').forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > H + 100) return;
      const f = parseFloat(el.getAttribute('data-px')) || 0.1;
      el.style.transform = 'translate3d(0,' + ((r.top + r.height / 2 - H / 2) * -f).toFixed(1) + 'px,0)';
    });
    $('[data-scrub]').forEach((el) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--p', Math.max(0, Math.min(1, (H * 0.96 - r.top) / (H * 0.5))).toFixed(3));
    });
    if (w.innerWidth > 900) $('.hgal').forEach((g) => {
      const r = g.getBoundingClientRect(), t = g.querySelector('.hgal-t');
      if (!t) return;
      const p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - H)));
      t.style.transform = 'translate3d(' + (-p * Math.max(0, t.scrollWidth - w.innerWidth + 40)).toFixed(1) + 'px,0,0)';
      const pr = g.querySelector('[data-gp]'); if (pr) pr.style.transform = 'scaleX(' + p.toFixed(3) + ')';
    });
    $('.story').forEach((s) => {
      const steps = $('.step', s); let best = 0, bd = 1e9;
      steps.forEach((st, i) => { const r = st.getBoundingClientRect(), dd = Math.abs(r.top + r.height / 2 - H * 0.52); if (dd < bd) { bd = dd; best = i; } });
      s.setAttribute('data-active', String(best));
      steps.forEach((st, i) => st.classList.toggle('on', i === best));
    });
  };
  this.onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  this.onResize = () => { setVh(); measure(); this.onScroll(); };
  w.addEventListener('scroll', this.onScroll, { passive: true });
  w.addEventListener('resize', this.onResize);
  const io = ('IntersectionObserver' in w) ? new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause();
  }), { threshold: 0.05 }) : null;
  this.io = io;
  const vids = () => $('video[data-bgv]:not([data-seen])').forEach((v) => {
    v.setAttribute('data-seen', '1');
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    if (still || !io) return;
    io.observe(v);
  });
  const boot = () => { measure(); vids(); frame(); };
  boot();
  this.timers = [150, 600, 1500, 3500].map((t) => setTimeout(boot, t));
  /* mega menu */
  const megaBtn = hw.querySelector('[data-megabtn]'), mega = hw.querySelector('.mega');
  const setMega = (o) => { hdr.classList.toggle('mopen', o); if (megaBtn) megaBtn.setAttribute('aria-expanded', String(o)); };
  if (megaBtn && ['systems', 'mobile', 'chem', 'coal'].indexOf(cur) > -1) megaBtn.setAttribute('aria-current', 'page');
  if (megaBtn && mega) {
    megaBtn.addEventListener('mouseenter', () => { if (w.innerWidth > 1100) setMega(true); });
    hdr.addEventListener('mouseleave', () => setMega(false));
  }
  /* cart */
  const cart = {}, items = {};
  const money = (n) => '$' + Math.round(n).toLocaleString('en-AU');
  const drawCart = () => {
    let n = 0, sub = 0;
    $('[data-line]').forEach((ln) => {
      const k = ln.getAttribute('data-line'), q = cart[k] || 0, it = items[k];
      ln.hidden = !q;
      if (q && it) { n += q; sub += q * it.price; const a = ln.querySelector('[data-lq]'), b = ln.querySelector('[data-lt]'); if (a) a.textContent = String(q); if (b) b.textContent = money(q * it.price); }
    });
    $('[data-cc]').forEach((e) => { e.textContent = String(n); });
    $('[data-sub]').forEach((e) => { e.textContent = money(sub); });
    $('[data-gst]').forEach((e) => { e.textContent = '$' + (sub / 11).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); });
    $('[data-empty]').forEach((e) => { e.hidden = n > 0; });
    $('[data-has]').forEach((e) => { e.hidden = n === 0; });
  };
  const openCart = (o) => { root.classList.toggle('cart-open', o); };
  /* product detail view */
  let pdBack = null;
  const closePd = () => {
    const on = d.querySelector('.pdv.on'); if (!on) return;
    on.classList.remove('on'); on.setAttribute('aria-hidden', 'true'); root.classList.remove('pd-open'); d.body.style.overflow = '';
    if (pdBack && pdBack.focus) { try { pdBack.focus({ preventScroll: true }); } catch (e2) {} } pdBack = null;
  };
  const openPd = (k, from) => {
    const v = d.querySelector('.pdv[data-pd="' + k + '"]'); if (!v) return;
    closePd(); pdBack = from; v.scrollTop = 0; v.classList.add('on'); v.setAttribute('aria-hidden', 'false'); root.classList.add('pd-open'); d.body.style.overflow = 'hidden';
    const x = v.querySelector('.pdv-x'); if (x) setTimeout(() => { try { x.focus({ preventScroll: true }); } catch (e2) {} }, 80);
  };
  /* clicks */
  this.onClick = (e) => {
    const t = e.target && e.target.closest ? e.target : (e.target ? e.target.parentElement : null);
    if (!t || !t.closest) return;
    let el;
    if ((el = t.closest('[data-burger]'))) { const o = !hw.classList.contains('open'); hw.classList.toggle('open', o); el.setAttribute('aria-expanded', String(o)); d.body.style.overflow = o ? 'hidden' : ''; hdr.classList.remove('away'); return; }
    if ((el = t.closest('[data-megabtn]'))) { setMega(!hdr.classList.contains('mopen')); return; }
    if (!t.closest('.mega')) setMega(false);
    if ((el = t.closest('[data-tab]'))) {
      const box = el.closest('[data-tabs]'), id = el.getAttribute('data-tab');
      if (box) { $('[data-tab]', box).forEach((b) => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); }); $('[data-panel]', box).forEach((p) => p.classList.toggle('on', p.getAttribute('data-panel') === id)); }
      return;
    }
    if ((el = t.closest('[data-open]'))) { openPd(el.getAttribute('data-open'), el); return; }
    if (t.closest('[data-pd-close]')) { closePd(); if (!t.closest('a[href]')) return; }
    if ((el = t.closest('[data-qs]'))) { const inp = el.parentElement.querySelector('input'); if (inp) inp.value = String(Math.max(1, Math.min(999, (parseInt(inp.value, 10) || 1) + parseInt(el.getAttribute('data-qs'), 10)))); return; }
    if ((el = t.closest('[data-add]'))) {
      const pk = el.closest('[data-buy]') || el.closest('.pk'), sel = pk ? pk.querySelector('[data-opt]') : null, inp = pk ? pk.querySelector('.qty input') : null;
      const k = sel ? sel.value : el.getAttribute('data-add'), ln = d.querySelector('[data-line="' + k + '"]');
      if (ln) { items[k] = { price: parseFloat(ln.getAttribute('data-price')) }; cart[k] = (cart[k] || 0) + (inp ? Math.max(1, parseInt(inp.value, 10) || 1) : 1); drawCart(); closePd(); openCart(true); }
      return;
    }
    if ((el = t.closest('[data-rem]'))) { const ln = el.closest('[data-line]'); if (ln) { delete cart[ln.getAttribute('data-line')]; drawCart(); } return; }
    if (t.closest('[data-cart-open]')) { openCart(true); return; }
    if (t.closest('[data-cart-close]')) { openCart(false); return; }
    if ((el = t.closest('[data-show]'))) { const tg = d.querySelector(el.getAttribute('data-show')); if (tg) { tg.hidden = false; const hd = el.getAttribute('data-hide'); if (hd) { const h2 = d.querySelector(hd); if (h2) h2.hidden = true; } } return; }
    if ((el = t.closest('a[href]'))) {
      const h = el.getAttribute('href') || '';
      if (h && !/[:#?]/.test(h) && !/\.[a-z0-9]+$/i.test(h) && !el.target && !still && !el.__go && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
        e.preventDefault(); e.stopPropagation();
        hw.classList.remove('open'); d.body.style.overflow = ''; setMega(false);
        root.classList.add('leaving'); el.__go = true;
        setTimeout(() => { el.click(); setTimeout(() => { el.__go = false; root.classList.remove('leaving'); }, 1600); }, 460);
      } else if (h.charAt(0) === '#') { hw.classList.remove('open'); d.body.style.overflow = ''; }
    }
  };
  w.addEventListener('click', this.onClick, true);
  this.onInput = (e) => { const t = e.target; if (t && t.matches && t.matches('[data-ba]')) t.parentElement.style.setProperty('--pos', t.value + '%'); };
  d.addEventListener('input', this.onInput);
  this.onSubmit = (e) => {
    const f = e.target; if (!f || !f.matches || !f.matches('[data-form]')) return;
    e.preventDefault();
    const bad = $('[required]', f).filter((i) => !String(i.value || '').trim() || (i.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value)));
    const err = f.querySelector('[data-err]');
    if (bad.length) { if (err) err.textContent = 'Please complete your name and a valid email address.'; bad[0].focus(); return; }
    if (err) err.textContent = '';
    const val = (n2) => { const i = f.querySelector('[name="' + n2 + '"]'); return i ? String(i.value || '').trim() : ''; };
    const lab = { name: 'Name', company: 'Company', email: 'Email', phone: 'Phone', material: 'Material', tph: 'Throughput (tph)', location: 'Site location', interest: 'Interested in', fleet: 'Trucks or equipment', postcode: 'Delivery postcode', message: 'Message' };
    const rows = Object.keys(lab).filter((k2) => val(k2)).map((k2) => lab[k2] + ': ' + val(k2));
    const isOrder = !!f.closest('.drawer');
    if (isOrder) { rows.unshift(''); $('[data-line]').filter((l) => !l.hidden).reverse().forEach((l) => rows.unshift(l.querySelector('b').textContent + ' x ' + l.querySelector('[data-lq]').textContent + ' = ' + l.querySelector('[data-lt]').textContent)); rows.push('', 'Subtotal inc. GST: ' + d.querySelector('[data-sub]').textContent); }
    const subj = isOrder ? 'Crete-Away+ order request' : (d.querySelector('[data-page="crete"]') ? 'Crete-Away+ enquiry' : 'Website enquiry');
    w.location.href = 'mailto:info@e-cs.com.au?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(rows.join('\n'));
    const ok = d.querySelector(f.getAttribute('data-form')); f.hidden = true; if (ok) ok.hidden = false;
  };
  d.addEventListener('submit', this.onSubmit);
  this.onKey = (e) => { if (e.key === 'Escape') { setMega(false); openCart(false); closePd(); if (hw.classList.contains('open')) { hw.classList.remove('open'); d.body.style.overflow = ''; } } };
  d.addEventListener('keydown', this.onKey);
  this.onShow = () => { root.classList.remove('leaving'); };
  w.addEventListener('pageshow', this.onShow);
  drawCart();
  } catch (err) { root.classList.remove('js'); root.classList.remove('scrolls'); }
}
componentWillUnmount() {
  const w = window, d = document;
  w.removeEventListener('scroll', this.onScroll); w.removeEventListener('resize', this.onResize);
  w.removeEventListener('click', this.onClick, true); w.removeEventListener('pageshow', this.onShow);
  d.removeEventListener('input', this.onInput); d.removeEventListener('submit', this.onSubmit); d.removeEventListener('keydown', this.onKey);
  (this.timers || []).forEach(clearTimeout);
  if (this.io) this.io.disconnect();
  d.body.style.overflow = '';
}
renderVals() {
  return {};
}
}

const start = () => { const r = document.querySelector('.ecs'); new Component({ current: r ? r.getAttribute('data-page') : '' }).componentDidMount(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
