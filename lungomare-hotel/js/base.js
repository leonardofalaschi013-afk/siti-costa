/* Parti comuni senza aspetto: scorrimento, ancore, menu attivo, modulo in anteprima, fotogrammi. Nessun fetch: si apre con doppio clic. */
const Base = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, stretto = matchMedia('(max-width: 760px)'), tocco = matchMedia('(pointer: coarse)').matches;
  if (window.gsap) { gsap.registerPlugin(...[window.ScrollTrigger, window.SplitText].filter(Boolean)); if (window.ScrollTrigger) ScrollTrigger.config({ ignoreMobileResize: true }); }
  let lenis;
  if (!calmo && !tocco && window.Lenis) { lenis = new Lenis({ lerp: .16 }); if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  const vai = y => lenis ? lenis.scrollTo(y, { duration: 1 }) : scrollTo({ top: typeof y === 'number' ? y : y.getBoundingClientRect().top + scrollY, behavior: calmo ? 'auto' : 'smooth' });
  const scegli = v => { const r = $$('.modulo input[type=radio]').find(i => i.value === v); if (r) { r.checked = true; const e = $('#e-' + r.name); if (e) e.hidden = true; } };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return; const el = a.hash.length > 1 && $(a.hash); if (!el) return;
    e.preventDefault(); if (a.dataset.scegli) scegli(a.dataset.scegli);
    vai(a.dataset.y != null ? +a.dataset.y : el); const f = a.dataset.scegli && $('.modulo input[type=text]') || el; if (f === el && !el.hasAttribute('tabindex')) el.tabIndex = -1; f.focus({ preventScroll: true }); f === el && (el.style.outline = 'none');
  });
  const attivo = (voci = $$('[data-nav] a[href^="#"]')) => {
    const s = voci.map(a => [a, $(a.hash)]).filter(x => x[1]); if (!s.length) return;
    const f = () => { let q = null, m = -1e9; for (const [a, el] of s) { const y = el.getBoundingClientRect().top; if (y < innerHeight * .45 && y > m) { q = a; m = y; } } s.forEach(([a]) => a === q ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); };
    addEventListener('scroll', f, { passive: true }); f();
  };
  const fisso = $('[data-fisso]');
  if (fisso) { const fine = $('.modulo'); const f = () => { const r = fine ? fine.getBoundingClientRect() : { top: 1e9 }; fisso.classList.toggle('su', scrollY > innerHeight * (+fisso.dataset.fisso || .7) && !(r.top < innerHeight * .75 && r.bottom > 0)); }; addEventListener('scroll', f, { passive: true }); f(); }
  const modulo = $('.modulo');
  if (modulo) {
    const ok = v => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v) || /^\+?[\d\s./-]{6,}$/.test(v) && v.replace(/\D/g, '').length >= 6;
    const segna = (n, no) => { const e = $('#e-' + n); if (e) e.hidden = !no; const c = modulo.elements[n]; if (c && c.tagName && c.type !== 'checkbox') no ? c.setAttribute('aria-invalid', 'true') : c.removeAttribute('aria-invalid'); };
    const vale = n => { const c = modulo.elements[n]; if (!c) return true; if (n === 'contatto') return ok(c.value.trim()); if (c.type === 'checkbox') return c.checked; return !!String(c.value).trim(); };
    const primo = n => { const c = modulo.elements[n]; return c.tagName ? c : c[0]; };
    const nomi = $$('.errore', modulo).map(e => e.id.slice(2));
    modulo.addEventListener('submit', e => { e.preventDefault(); const no = nomi.filter(n => { const k = !vale(n); segna(n, k); return k; }); const es = $('.esito', modulo); if (no.length) { es.textContent = ''; primo(no[0]).focus(); return; } es.textContent = modulo.dataset.esito; });
    modulo.addEventListener('input', e => { const n = e.target.name; if (nomi.includes(n) && vale(n)) segna(n, false); });
  }
  /* sequenza di fotogrammi su canvas: poster subito, il resto a poco a poco */
  const sequenza = ({ tela, cartella, n, passoTel = 2, larg = [1600, 900], tel = [720, 1080] }) => {
    const pic = stretto.matches, passo = pic ? passoTel : 1, dim = pic ? tel : larg, dir = cartella + (pic ? '/piccoli/' : '/grandi/'), ctx = tela.getContext('2d'), foto = []; let ora = 0, ult = -1;
    tela.width = dim[0]; tela.height = dim[1];
    const vicino = i => { for (let d = 0; d < n; d++) { if (foto[i - d]) return i - d; if (foto[i + d]) return i + d; } return -1; };
    const dip = f => { if (f != null) ora = f; const i = vicino(Math.round(ora)); if (i < 0 || i === ult) return; ult = i; ctx.drawImage(foto[i], 0, 0, dim[0], dim[1]); tela.classList.add('pronta'); };
    const carica = () => { const o = [], v = new Set(), q = i => i >= n - 1 ? n - 1 : i - i % passo, add = i => { i = q(i); if (!v.has(i)) { v.add(i); o.push(i); } }; add(0); add(n - 1); for (const s of [16, 8, 4, 2, 1]) for (let i = 0; i < n; i += s) add(i);
      let k = 0; const av = () => { while (k < 6 && o.length) { const i = o.shift(), im = new Image(); k++; const fine = b => { k--; if (b) { foto[i] = im; if (Math.abs(i - ora) < 17) { ult = -1; dip(); } } av(); }; im.src = dir + String(i).padStart(3, '0') + '.webp'; im.decode().then(() => fine(1), () => fine(0)); } }; av(); };
    if (!calmo) { let p = 0; const parti = () => { if (!p) { p = 1; carica(); } }; addEventListener('scroll', parti, { once: true, passive: true }); addEventListener('pointermove', parti, { once: true }); document.readyState === 'complete' ? setTimeout(parti, 600) : addEventListener('load', () => setTimeout(parti, 600)); }
    return dip;
  };
  const pronto = f => { f(); addEventListener('resize', f); addEventListener('load', f); document.fonts && document.fonts.ready.then(() => { f(); window.ScrollTrigger && ScrollTrigger.refresh(); }); };
  attivo();
  return { $, $$, calmo, stretto, tocco, lenis, vai, scegli, attivo, sequenza, pronto };
})();
