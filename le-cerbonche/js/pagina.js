(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, tocco = !matchMedia('(hover:hover)').matches;

  /* menu */
  const ham = $('.ham'), chiudi = () => { document.body.classList.remove('menu'); ham.setAttribute('aria-expanded', 'false'); $('.v', ham).textContent = 'Menu'; };
  ham.addEventListener('click', () => { const a = document.body.classList.toggle('menu'); ham.setAttribute('aria-expanded', a); $('.v', ham).textContent = a ? 'Chiudi' : 'Menu'; });
  $$('#menu a').forEach(a => a.addEventListener('click', chiudi)); addEventListener('keydown', e => { if (e.key === 'Escape') chiudi(); });
  matchMedia('(min-width:901px)').addEventListener('change', chiudi);

  /* geometria delle foto: dà la profondità a ogni stanza */
  const GEO = {
    'coppaio-pergola': { room: [.52, .5, .36, .42, .66, .68], objects: [{ p: [[0, .62], [.36, .68], [.4, 1], [0, 1]], z: .5 }, { p: [[.62, .74], [.8, .66], [1, .6], [1, 1], [.62, 1]], z: .5 }, { p: [[0, .02], [1, .02], [1, .36], [.66, .42], [.34, .42], [0, .46]], z: .4 }] },
    'coppaio-veranda': { ground: [.3, .9, .07], objects: [{ p: [[0, 0], [.3, 0], [.28, .7], [0, .72]], z: .42 }, { p: [[.6, 0], [1, 0], [1, .8], [.6, .6]], z: .45 }, { p: [[.4, .55], [.85, .55], [.94, .95], [.3, .95]], z: .62 }] },
    'granaio-finestra': { room: [.34, .46, .07, .15, .5, .62], objects: [{ p: [[0, .73], [.4, .68], [.52, .78], [.52, 1], [0, 1]], z: .55 }, { p: [[.31, .02], [.43, .1], [.43, .16], [.31, .16]], z: .42 }] },
    'arco': { room: [.4, .5, .02, .02, .98, .94] },
    'focarile-terrazza': { ground: [.53, .9, .05], objects: [{ p: [[.5, .4], [.72, .3], [1, .25], [1, .62], [.5, .56]], z: .13 }, { p: [[.49, .36], [.93, .12], [1, .26], [.8, .34], [.72, .38]], z: .45 }, { p: [[.36, .62], [.78, .6], [.8, 1], [.44, 1]], z: .5 }] },
    'focarile-camino': { room: [.55, .5, .43, .1, .9, .72], objects: [{ p: [[.0, .25], [.42, .24], [.42, .7], [.0, .95]], z: .36 }, { p: [[.52, .75], [1, .62], [1, 1], [.52, 1]], z: .5 }] },
    'focarile-camera': { room: [.5, .45, .1, .1, .84, .72] },
    'mezzina-camera': { room: [.6, .5, .14, .36, .88, .66], objects: [{ p: [[.16, .6], [.42, .56], [.6, .7], [.3, 1], [.16, .8]], z: .42 }] },
    'mezzina-porta': { room: [.52, .55, .28, .3, .66, .7], objects: [{ p: [[.48, .68], [.75, .55], [1, .72], [1, .95], [.58, 1]], z: .45 }] },
    'boschetto-volte': { room: [.55, .52, .12, .28, .9, .7], objects: [{ p: [[0, .2], [.11, .3], [.12, .95], [0, 1]], z: .75 }, { p: [[.36, .56], [.55, .52], [.69, .7], [.55, .83], [.38, .75]], z: .33 }] },
    'boschetto-amaca': { ground: [.42, .75, .16], objects: [{ p: [[.3, 0], [.85, 0], [.85, .62], [.3, .56]], z: .2 }, { p: [[0, 0], [.18, 0], [.13, .96], [0, 1]], z: .72 }, { p: [[.835, 0], [1, 0], [1, 1], [.86, 1]], z: .75 }, { p: [[.08, .6], [.24, .55], [.45, .72], [.68, .72], [.55, .95], [.2, .85]], z: .6 }] },
    'boschetto-cucina': { room: [.5, .45, .3, .1, .66, .68] },
    'boschetto-parco': { ground: [.5, .85, .12], objects: [{ p: [[.4, .62], [.74, .62], [.74, .92], [.4, .92]], z: .42 }] },
    'oleandro-camera': { room: [.5, .5, .14, .2, .78, .68], objects: [{ p: [[.08, .55], [.3, .5], [.51, .6], [.36, .97], [.1, .82]], z: .45 }, { p: [[.78, .02], [1, 0], [1, .9], [.78, .86]], z: .48 }] },
    'oleandro-pranzo': { room: [.42, .5, .2, .3, .68, .64], objects: [{ p: [[.46, .6], [.84, .6], [.86, .95], [.48, .95]], z: .5 }] },
    'oleandro-finestra': { room: [.48, .45, .08, .2, .56, .64] },
    'amaca': { ground: [.42, .75, .16], objects: [{ p: [[.28, 0], [.96, 0], [.96, .52], [.28, .46]], z: .2 }, { p: [[0, 0], [.11, 0], [.09, .78], [0, .8]], z: .72 }, { p: [[.955, 0], [1, 0], [1, 1], [.955, 1]], z: .75 }, { p: [[.03, .4], [.2, .38], [.42, .58], [.66, .55], [.62, .72], [.3, .8], [.12, .66]], z: .6 }, { p: [[.76, .62], [.96, .62], [.96, 1], [.78, 1]], z: .9 }] },
    'panorama': { ground: [.1, .92, .035], objects: [{ p: [[.51, .6], [.6, .57], [.72, .66], [.71, .78], [.64, .82], [.53, .8]], z: .56 }, { p: [[.7, .75], [.84, .69], [.86, .78], [.77, .92], [.72, .84]], z: .72 }, { p: [[.33, .78], [.45, .7], [.5, .56], [.54, .72], [.52, 1], [.33, .98]], z: .82 }] }
  };
  const esterno = /gazebo|terrazza|parco|prato/;
  const geo = n => GEO[n] || (esterno.test(n) ? { ground: [.4, .8, .1] } : { room: [.5, .48, .24, .22, .76, .68], soft: .45 });

  /* alloggi */
  const pal = $('.al-palco'), foto = $('.al-foto'), cv = $('#alloggi-gl'), did = $('.did'), tabs = $$('.al-tab'), pans = $$('.al-pan'), img = $('.al-img');
  let cur = 0, f = 0, gl = null, tok = 0;
  const st = { A: null, B: null, t: 1, dir: 1, mx: 0, my: 0, tx: 0, ty: 0, on: false, dirty: true, drag: 0 }, cache = new Map();
  try { if (!calmo && window.Foto3D) gl = new Foto3D(cv, { dpr: 1.75, grid: [150, 100] }); } catch (e) { gl = null; }
  if (!gl) pal.classList.add('piatto');
  cv.addEventListener('foto3d-perso', () => { gl = null; st.on = false; pal.classList.remove('carica', 'pronto'); pal.classList.add('piatto'); mostra(cur, f); });
  const get = n => { if (!cache.has(n)) { cache.set(n, gl.scene({ src: `img/${n}.avif`, geo: geo(n), f: .9, blur: 2 })); if (cache.size > 6) { const [k, v] = cache.entries().next().value; if (k !== n) { cache.delete(k); v.then(s => { if (s !== st.A && s !== st.B) gl.free(s); }).catch(() => {}); } } } return cache.get(n); };
  function mostra(i, j, dir = 1, muovi) {
    const al = ALLOGGI[i], nuovo = i !== cur; cur = i; f = (j + al.foto.length) % al.foto.length;
    const [n, t] = al.foto[f];
    if (nuovo) { tabs.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; }); pans.forEach((p, k) => p.hidden = k !== i); }
    $$('.th', pans[i]).forEach((b, k) => { if (k === f) { b.setAttribute('aria-current', 'true'); const w = b.parentNode; w.scrollTo({ left: b.offsetLeft - w.clientWidth / 2 + b.clientWidth / 2, behavior: 'smooth' }); } else b.removeAttribute('aria-current'); });
    did.textContent = t;
    if (muovi) { const w = tabs[i].parentNode; w.scrollTo({ left: tabs[i].offsetLeft - 20, behavior: 'smooth' }); }
    const me = ++tok, piatta = () => { const s = $('source', img); if (s) s.srcset = `img/${n}-m.avif 1000w, img/${n}.avif 2000w`; const g = $('img', img); g.srcset = `img/${n}-m.jpg 1000w, img/${n}.jpg 2000w`; g.alt = t; };
    if (!gl) return piatta();
    pal.classList.add('carica');
    get(n).then(s => { if (me !== tok) return; pal.classList.remove('carica'); if (st.B === s) return; st.A = st.B; st.B = s; st.t = st.A ? 0 : 1; st.dir = dir; st.dirty = true; pal.classList.add('pronto'); piatta(); const nx = al.foto[(f + 1) % al.foto.length][0]; setTimeout(() => { if (me === tok) get(nx); }, 500); }).catch(() => { pal.classList.remove('carica'); piatta(); });
  }
  function disegna(tm) {
    if (!st.on) return; requestAnimationFrame(disegna);
    const dt = Math.min(.05, (tm - (st.tm || tm)) / 1000); st.tm = tm;
    if (tocco) { st.tx = Math.sin(tm / 3800) * .7 + st.drag; st.ty = Math.cos(tm / 5200) * .4; } 
    st.mx += (st.tx - st.mx) * (1 - Math.exp(-dt * 4)); st.my += (st.ty - st.my) * (1 - Math.exp(-dt * 4));
    const muove = Math.abs(st.tx - st.mx) + Math.abs(st.ty - st.my) > .001; if (st.t < 1) st.t = Math.min(1, st.t + dt / .95);
    if (!st.B || (!muove && st.t === 1 && !st.dirty)) return; st.dirty = false;
    const e = 1 - Math.pow(1 - st.t, 3), v = (s, z, x) => ({ cam: [st.mx * .1 + x, -st.my * .05, z], zoom: 1.12 });
    gl.clear();
    gl.draw(st.B, v(st.B, mix(-.02, .18, e), 0));
    if (st.t < 1 && st.A) gl.draw(st.A, { ...v(st.A, mix(.18, 1.15, st.t * st.t), 0), diss: Math.min(1, st.t * 1.15) });
  }
  mostra(0, 0);
  if (gl) {
    new IntersectionObserver(([e]) => { const o = e.isIntersecting; if (o && !st.on) { st.on = true; st.tm = 0; st.dirty = true; gl.resize(); requestAnimationFrame(disegna); } st.on = o; }, { rootMargin: '80px' }).observe(foto);
    if (!tocco) foto.addEventListener('pointermove', e => { const r = foto.getBoundingClientRect(); st.tx = (e.clientX - r.left) / r.width * 2 - 1; st.ty = (e.clientY - r.top) / r.height * 2 - 1; });
    new ResizeObserver(() => { gl.resize(); st.dirty = true; }).observe(foto);
  }
  tabs.forEach((b, i) => { b.addEventListener('click', () => mostra(i, 0, 1, true)); b.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const k = (i + d + 6) % 6; mostra(k, 0, d, true); tabs[k].focus(); } }); });
  pans.forEach((p, i) => $$('.th', p).forEach((b, j) => b.addEventListener('click', () => mostra(i, j, j >= f ? 1 : -1))));
  $('.fr.dx').addEventListener('click', () => mostra(cur, f + 1, 1)); $('.fr.sx').addEventListener('click', () => mostra(cur, f - 1, -1));
  foto.addEventListener('keydown', e => { if (e.target !== foto) return; if (e.key === 'ArrowRight') mostra(cur, f + 1); if (e.key === 'ArrowLeft') mostra(cur, f - 1, -1); });
  let x0 = null, y0 = 0; foto.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  foto.addEventListener('touchmove', e => { if (x0 !== null) st.drag = cl((x0 - e.touches[0].clientX) / 160, -1, 1); }, { passive: true });
  foto.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) mostra(cur, f + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); x0 = null; st.drag = 0; });

  /* quanti siete */
  const esito = $('.esito'), base = esito.textContent; let quanti = 0;
  $$('.q').forEach(b => b.addEventListener('click', () => {
    const n = +b.dataset.n; quanti = quanti === n ? 0 : n; $$('.q').forEach(q => q.setAttribute('aria-pressed', +q.dataset.n === quanti));
    const ok = ALLOGGI.map((a, i) => i).filter(i => !quanti || ALLOGGI[i].cap >= quanti); tabs.forEach((t, i) => t.classList.toggle('no', !ok.includes(i)));
    const nomi = ok.map(i => ALLOGGI[i].nome);
    esito.textContent = !quanti ? base : ok.length === 6 ? 'Vanno bene tutti e sei.' : nomi.length === 1 ? `Per ${quanti} c’è ${nomi[0]}.` : `Per ${quanti} vanno bene ${nomi.slice(0, -1).join(', ')} e ${nomi[nomi.length - 1]}.`;
    if (quanti) { $('#f-ad').value = quanti; ante(); if (!ok.includes(cur)) mostra(ok[0], 0, 1, true); }
  }));

  /* foto grandi in 3D che seguono lo scorrimento */
  if (!calmo && window.Foto3D) $$('[data-3d]').forEach(el => {
    const n = el.dataset['3d']; let g, sc, on = false, partita = false, l = -9;
    const giro = () => {
      if (!on) return; requestAnimationFrame(giro); if (!sc) return;
      const r = el.getBoundingClientRect(), v = cl((innerHeight - r.top) / (innerHeight + r.height)); if (Math.abs(v - l) < .0004) return; l = v;
      const P = g.asp < 1; g.clear();
      g.draw(sc, n === 'panorama' ? { cam: [mix(-.05, .05, v), .34 * v, .42 * v], zoom: 1.1, focus: P ? [.56, .1] : [.5, .42] } : { cam: [mix(-.13, .13, v), mix(.05, -.04, v), mix(0, .3, v)], zoom: 1.17, focus: P ? [.4, .5] : [.5, .5] });
    };
    new IntersectionObserver(([e]) => {
      on = e.isIntersecting; if (on) requestAnimationFrame(giro);
      if (on && !partita) { partita = true; const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); $('picture', el).after(c); try { g = new Foto3D(c, { dpr: 1.6, grid: [180, 120] }); } catch (x) { c.remove(); return; }
        c.addEventListener('foto3d-perso', () => { on = false; sc = null; el.classList.remove('pronta'); c.remove(); });
        g.scene({ src: `img/${n}.avif`, geo: geo(n), f: n === 'panorama' ? 1.03 : .9, blur: 2 }).then(s => { sc = s; l = -9; el.classList.add('pronta'); }).catch(() => c.remove()); new ResizeObserver(() => { g.resize(); l = -9; }).observe(el); }
    }, { rootMargin: '60% 0px' }).observe(el);
  });

  /* richiesta */
  const F = $('.modulo'), err = $('.err'), oggi = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4), iso = d => d.toISOString().slice(0, 10);
  F.dal.min = iso(oggi); F.al.min = iso(new Date(+oggi + 864e5));
  const gg = v => v ? new Date(v + 'T12:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const art = n => ({ 'Il Coppaio': 'al Coppaio', 'Il Granaio': 'al Granaio', 'Il Focarile': 'al Focarile', 'La Mezzina': 'alla Mezzina', 'Il Boschetto': 'al Boschetto', 'L’Oleandro': 'all’Oleandro' }[n]);
  function testo() {
    const a = +F.adulti.value || 0, b = +F.bambini.value || 0, solo = a + b === 1, nome = F.nome.value.trim(), note = F.note.value.trim(), al = F.alloggio.value;
    const chi = a + (a === 1 ? ' adulto' : ' adulti') + (b ? ' e ' + b + (b === 1 ? ' bambino' : ' bambini') : '');
    const date = F.dal.value && F.al.value ? 'dal ' + gg(F.dal.value) + ' al ' + gg(F.al.value) : '(date da scegliere)';
    return ['Buongiorno' + (nome ? ', sono ' + nome + '.' : '.'),
      solo ? `Vorrei venire a Le Cerbonche ${date}, una persona sola.` : `Siamo ${chi} e vorremmo venire a Le Cerbonche ${date}.`,
      al ? (solo ? 'Sono interessato ' : 'Pensavamo ') + art(al) + '.' : `Quale alloggio ${solo ? 'mi' : 'ci'} consigliate?`,
      note, `Potete ${solo ? 'dirmi' : 'dirci'} disponibilità e prezzo? Grazie.`].filter(Boolean).join(' ').replace('Sono interessato ', 'Pensavo ');
  }
  function ante() { $('#ante').textContent = testo(); }
  F.addEventListener('input', e => { e.target.closest('.fld')?.classList.remove('male'); err.textContent = ''; if (e.target === F.dal && F.dal.value) { const m = iso(new Date(+new Date(F.dal.value + 'T12:00') + 864e5)); F.al.min = m; if (F.al.value && F.al.value < m) F.al.value = m; } ante(); });
  F.addEventListener('submit', e => {
    e.preventDefault(); const via = e.submitter?.dataset.via || 'wa', m = [];
    const no = (el, t) => { el.closest('.fld').classList.add('male'); el.setAttribute('aria-invalid', 'true'); m.push([el, t]); };
    [...F.elements].forEach(x => x.removeAttribute('aria-invalid'));
    if (!F.dal.value || F.dal.value < F.dal.min) no(F.dal, 'Scegli il giorno di arrivo.'); if (!F.al.value || F.al.value <= F.dal.value) no(F.al, 'Scegli una partenza dopo l’arrivo.'); if (!(+F.adulti.value >= 1)) no(F.adulti, 'Indica quanti adulti siete.'); if (!F.nome.value.trim()) no(F.nome, 'Scrivi il tuo nome.');
    if (m.length) { err.textContent = m.map(x => x[1]).join(' '); m[0][0].focus(); return; }
    const t = encodeURIComponent(testo()), u = via === 'mail' ? `mailto:${MAIL}?subject=${encodeURIComponent('Richiesta di disponibilità')}&body=${t}` : `https://wa.me/${WA}?text=${t}`;
    F.dataset.link = u; F.dispatchEvent(new CustomEvent('richiesta', { detail: u })); if (window.PROVA) return; if (via === 'mail') location.href = u; else window.open(u, '_blank', 'noopener');
  });
  $$('[data-scegli]').forEach(a => a.addEventListener('click', () => { F.alloggio.value = a.dataset.scegli; ante(); }));
  ante();

  /* barra del telefono: appare dopo la visita, sparisce sul modulo */
  const barra = $('.barra'), ric = $('#richiesta'), vis = $('.visita');
  const upd = () => { const y = scrollY; document.body.classList.toggle('giu', y > 40); barra.classList.toggle('su', vis.getBoundingClientRect().bottom < innerHeight * 1.1 && ric.getBoundingClientRect().top > innerHeight * .7); };
  addEventListener('scroll', upd, { passive: true }); upd();
})();
