(async () => {
'use strict';
const { cl, mix, ss, fuori, N, TAU, PASSO } = window.P3;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const CREMA = '#FBF4E6', INK = '#17110F', fermo = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ingredienti: posizione nella tavola 4x4 delle immagini */
const I = { basilico: 0, rametto: 1, mozzarella: 2, burrata: 3, pomodoro: 4, mezzo: 5, mortadella: 6, salame: 7, oliva: 8, alice: 9, cipolla: 10, fungo: 11, fiore: 12, pistacchio: 13, secco: 14, aglio: 15 };
const GUSTI = [
  ['margherita', 'Margherita DOP', "Pomodoro, mozzarella, basilico, olio extravergine d'oliva", '#AE0C2A', CREMA, ['pomodoro', 'mozzarella', 'basilico', 'rametto']],
  ['marinara', 'Marinara 2.0', 'Pomodorini del Piennolo DOP, alici, colatura di alici, aglio, origano, basilico', '#0E4657', CREMA, ['mezzo', 'alice', 'aglio', 'basilico']],
  ['myrtatum', 'Myrtatum', 'Pelati, Mortadella di Bologna IGP, burrata, pesto di pistacchio, basilico', '#A9BC5A', INK, ['mortadella', 'pistacchio', 'burrata', 'basilico']],
  ['diavola', 'Diavola', 'Pomodoro, mozzarella, salame piccante', '#D23A12', '#FFF8EC', ['salame', 'pomodoro', 'mozzarella', 'salame']],
  ['formaggi', 'Quattro Formaggi', 'Mozzarella e altri tre formaggi', '#F0B323', INK, ['mozzarella', 'burrata', 'mozzarella', 'basilico']],
  ['tonno', 'Tonno e Cipolla', 'Pomodoro, mozzarella, tonno, cipolla rossa', '#5F1D49', CREMA, ['cipolla', 'mezzo', 'cipolla', 'mozzarella']],
  ['vegetariana', 'Vegetariana', 'Pomodoro, mozzarella, verdure grigliate, basilico', '#1C6240', CREMA, ['mezzo', 'rametto', 'basilico', 'pomodoro']],
  ['fiori', 'Fiori e Alici', 'Pomodoro, mozzarella, fiori di zucca, alici', '#F28A1E', INK, ['fiore', 'alice', 'mozzarella', 'fiore']],
  ['focumeo', 'Focu Meo', "Pelati, pomodorini secchi, burrata affumicata, 'nduja di Spilinga DOP, olive nere, cipolla di Tropea IGP, basilico", '#3E0D12', CREMA, ['secco', 'oliva', 'cipolla', 'burrata']],
  ['bufala', 'Bufala', 'Pomodoro, mozzarella di bufala, basilico', '#F1DFC0', INK, ['mozzarella', 'basilico', 'pomodoro', 'mozzarella']],
  ['napoli', 'Napoli', 'Pomodoro, mozzarella, alici, capperi, origano', '#1E3E75', CREMA, ['alice', 'mezzo', 'alice', 'mozzarella']],
  ['capricciosa', 'Capricciosa', 'Pomodoro, mozzarella, prosciutto, funghi, carciofi, olive', '#59662A', CREMA, ['fungo', 'oliva', 'pomodoro', 'mozzarella']],
  ['funghi', 'Prosciutto e Funghi', 'Pomodoro, mozzarella, prosciutto cotto, funghi', '#EBA79C', INK, ['fungo', 'mozzarella', 'fungo', 'basilico']],
].map(([id, nome, ing, col, su, pz]) => ({ id, nome, ing, col, su, pz: pz.map(k => I[k]) }));
const STRATI = GUSTI.map(g => g.id), TUTTI = GUSTI.map((_, i) => i);

/* ---------- scelta del gusto ---------- */
let gusto = 0, scena = 'apri', auto = !fermo, tCambio = 0, dir = 1;
const elenco = $('#gElenco'), box = $('.gusto'), palco = $('.palco'), gusti = $('.gusti');
GUSTI.forEach((g, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = g.nome; b.onclick = () => scegli(i, true); elenco.append(b) });
let tTesto;
function mondo() { const g = GUSTI[gusto], [c, s] = scena === 'gusti' ? [g.col, g.su] : ['#AE0C2A', CREMA]; palco.style.setProperty('--mondo', c); palco.style.setProperty('--su', s) }
function scegli(i, mano) { if (mano === true && scena !== 'gusti') { scena = 'gusti'; palco.classList.add('scelta') }
  i = (i + N) % N; if (mano) auto = false; if (i === gusto && mano !== 'init') return; if (mano !== 'init' && !fermo) vel += (((i - gusto + N) % N) <= N / 2 ? 1 : -1) * .0062; gusto = i; tCambio = performance.now(); const g = GUSTI[i];
  [...elenco.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  const b = elenco.children[i]; if (elenco.scrollWidth > elenco.clientWidth) elenco.scrollTo({ left: b.offsetLeft - elenco.offsetLeft - elenco.clientWidth / 2 + b.offsetWidth / 2, behavior: fermo ? 'auto' : 'smooth' });
  clearTimeout(tTesto); if (mano === 'init') { $('#gNome').textContent = g.nome; $('#gIng').textContent = g.ing } else { box.classList.add('via'); tTesto = setTimeout(() => { $('#gNome').textContent = g.nome; $('#gIng').textContent = g.ing; box.classList.remove('via'); box.classList.add('sotto'); void box.offsetHeight; box.classList.remove('sotto') }, 240) }
  const ferma = () => { if (!document.documentElement.classList.contains('con3d')) { const f = $('.posto img'); f.removeAttribute('srcset'); f.src = `img/pizze/${g.id}.webp` } }; if (mano === 'init' && !fermo) setTimeout(() => { if (GUSTI[gusto] === g) ferma() }, 5000); else ferma();
  mondo(); if (motore) punta();
}
$('#gPrima').onclick = () => { dir = -1; scegli(gusto - 1, true) }; $('#gDopo').onclick = () => { dir = 1; scegli(gusto + 1, true) };
gusti.addEventListener('keydown', e => { if (e.key === 'ArrowRight') scegli(gusto + 1, true); if (e.key === 'ArrowLeft') scegli(gusto - 1, true) });

/* ---------- 3D: la pizza sta ferma nella sua colonna, non insegue mai lo scorrimento ---------- */
let motore = null;
const POSA = { apri: { tilt: .84, inc: -.10, tent: 1 }, gusti: { tilt: .36, inc: .05, tent: 0 } };
const tela = $('#pizza'), tr = $('.trascina');
function punta() { motore && motore.bersaglio(scena === 'gusti' ? Array(N).fill(gusto) : TUTTI, false, 0) }
function misura() { if (!motore) return; const c = tela.getBoundingClientRect(), q = tr.getBoundingClientRect(), u = 2 / c.height, st = motore.st; st.x = (q.left + q.width / 2 - c.left - c.width / 2) * u; st.y = -(q.top + q.height / 2 - c.top - c.height / 2) * u; st.r = q.width / 2 * u * .97; motore.misura() }

let giro = .3, vel = 0, trasc = null, px = 0, py = 0, pxs = 0, pys = 0;
// pochi ingredienti sospesi: raggio, angolo, profondità, grandezza
const ORB = [[1.16, 1.95, .5, .15], [1.24, 5.45, .5, .15], [1.30, .95, .1, .12], [1.22, 4.2, .3, .12]];
const pz = ORB.map(() => ({ cur: 0, vita: 0 })), CASA = [I.basilico, I.pomodoro, I.oliva, I.mozzarella];
function pezzi(t) {
  const st = motore.st, T = t / 1000, R = st.r, out = [];
  ORB.forEach((o, k) => { if (k === 3 && stretto.matches) return; const p = pz[k], vuole = scena === 'gusti' ? GUSTI[gusto].pz[k] : CASA[k];
    if (vuole !== p.cur) { p.vita -= .06; if (p.vita <= 0) { p.vita = 0; p.cur = vuole } } else p.vita = Math.min(1, p.vita + .035); if (p.vita <= 0) return;
    const e = fuori(p.vita), a = o[1] + Math.sin(T * .35 + k * 1.7) * .07, rr = o[0] * mix(1.35, 1, e), sq = mix(1, .82, ss(.2, .9, st.tilt));
    out.push({ i: p.cur, x: st.x + Math.cos(a) * rr * R + pxs * o[2] * .05, y: st.y + Math.sin(a) * rr * R * sq + pys * o[2] * .04, z: o[2] * R, s: o[3] * R * mix(.6, 1, e), rx: Math.sin(T * .7 + k) * .3, ry: Math.cos(T * .55 + k * 2) * .32, rz: k * 1.9 + Math.sin(T * .25 + k) * .4, lod: 0, op: ss(0, .5, p.vita) }) });
  st.zc0 = 0; st.pezzi = out;
}
let tPrec = 0, vivo = true, tInizio = 0;
function fotogramma(t) {
  if (!motore || !vivo) { tPrec = 0; return } requestAnimationFrame(fotogramma);
  const dt = Math.min(50, t - (tPrec || t)); tPrec = t; motore.ritmo(t); const st = motore.st, P = POSA[scena], k = fermo ? 1 : 1 - Math.exp(-dt / 330);
  st.b1 = mix(st.b1 ?? P.tilt, P.tilt, k); st.b2 = mix(st.b2 ?? P.inc, P.inc, k); st.tent = mix(st.tent, P.tent, fermo ? 1 : 1 - Math.exp(-dt / 380)); if (Math.abs(st.tent - P.tent) < .012) st.tent = P.tent;
  pxs += (px - pxs) * .05; pys += (py - pys) * .05; st.tilt = st.b1 - pys * .06; st.inc = st.b2 + pxs * .10; st.luce[0] = -.35 + pxs * .4; st.luce[1] = .62 + pys * .3;
  if (!trasc) { vel += ((fermo ? 0 : .00016) - vel) * .035; giro += vel * dt } st.giro = giro; st.respiro = 0;
  if (auto && scena === 'gusti' && t - tCambio > 5200 && !document.hidden) scegli(gusto + 1);
  motore.aggiorna(t); pezzi(t); motore.disegna(t);
}
new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v === vivo) return; vivo = v; if (vivo) requestAnimationFrame(fotogramma); else if (motore) motore.ferma() }).observe($('.tavolo'));
const stretto = matchMedia('(max-width:820px)'); let occhio;
function guarda() { occhio && occhio.disconnect(); occhio = new IntersectionObserver(e => { const s = e[0].isIntersecting || e[0].boundingClientRect.top < 0 ? 'gusti' : 'apri'; if (s === scena) return; scena = s; palco.classList.toggle('scelta', s === 'gusti'); tCambio = performance.now(); mondo(); punta() }, { rootMargin: stretto.matches ? '0px 0px -34% 0px' : '0px 0px -55% 0px' }); occhio.observe(stretto.matches ? box : gusti) } guarda(); stretto.addEventListener('change', guarda);
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX / innerWidth * 2 - 1; py = -(e.clientY / innerHeight * 2 - 1) } }, { passive: true });

/* la pizza gira anche con lo scorrimento della pagina */
let ySc = scrollY; if (!fermo) addEventListener('scroll', () => { const d = scrollY - ySc; ySc = scrollY; if (vivo && !trasc) vel = cl(vel + cl(d, -50, 50) * .00003, -.007, .007) }, { passive: true });

/* trascinamento: la pizza gira davvero sotto il dito */
const ang = e => { const b = tr.getBoundingClientRect(); return Math.atan2(-(e.clientY - b.top - b.height / 2), e.clientX - b.left - b.width / 2) };
tr.addEventListener('pointerdown', e => { if (!motore) return; trasc = { a: ang(e), t: performance.now() }; vel = 0; auto = false; tr.setPointerCapture(e.pointerId); palco.classList.add('toccata') });
tr.addEventListener('pointermove', e => { if (!trasc) return; const a = ang(e); let d = a - trasc.a; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; const n = performance.now(), dt = Math.max(4, n - trasc.t); giro += d; vel = mix(vel, d / dt, .4); trasc.a = a; trasc.t = n });
const lascia = () => { if (trasc && performance.now() - trasc.t > 90) vel = 0; trasc = null; vel = cl(vel, -.012, .012) }; tr.addEventListener('pointerup', lascia); tr.addEventListener('pointercancel', lascia);

scegli(0, 'init'); auto = !fermo; new ResizeObserver(misura).observe($('.tavolo'));
(async () => { try {
  motore = await window.Pizza3D(tela, STRATI, { piccolo: innerWidth < 821, fermo }); if (!motore) return; motore.st.tent = 0;
  tela.addEventListener('webglcontextlost', () => { document.documentElement.classList.remove('con3d'); motore = null });
  misura(); punta(); tInizio = performance.now(); requestAnimationFrame(t => { fotogramma(t); document.documentElement.classList.add('con3d') });
} catch (e) { console.warn('3D non disponibile:', e.message); motore = null; document.documentElement.classList.remove('con3d') } })();

/* ---------- video ---------- */
const vid = $('.impasto video'); if (!fermo) new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!vid.src) vid.src = vid.dataset.src; vid.play().catch(() => {}) } else vid.pause() }, { rootMargin: '200px' }).observe(vid);

/* ---------- modulo ---------- */
const FORM_ENDPOINT = ''; // da collegare alla casella del locale alla pubblicazione
const mod = $('#modulo'), err = mod.querySelector('.errore');
mod.addEventListener('submit', async e => { e.preventDefault(); err.hidden = true; let primo = null; const segna = (c, ok) => { c.setAttribute('aria-invalid', !ok); if (!ok && !primo) primo = c };
  const c = mod.elements; segna(c.nome, c.nome.value.trim().length > 1); const v = c.contatto.value.trim(); segna(c.contatto, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || v.replace(/\D/g, '').length >= 8); segna(c.messaggio, c.messaggio.value.trim().length > 2); segna(c.privacy, c.privacy.checked);
  if (primo) { err.textContent = primo === c.contatto ? 'Scrivi un numero di telefono o una email validi.' : primo === c.privacy ? 'Serve il consenso per poterti rispondere.' : 'Controlla i campi evidenziati.'; err.hidden = false; primo.focus(); return }
  const b = mod.querySelector('button'); b.disabled = true; b.textContent = 'Invio…';
  try { if (FORM_ENDPOINT) { const r = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(mod))) }); if (!r.ok) throw 0 } else await new Promise(r => setTimeout(r, 700)); mod.classList.add('fatto'); mod.querySelector('.grazie').hidden = false }
  catch { err.textContent = 'Non siamo riusciti a inviare. Chiamaci allo 0586 752269.'; err.hidden = false; b.disabled = false; b.textContent = 'Invia la richiesta' } });
})();
