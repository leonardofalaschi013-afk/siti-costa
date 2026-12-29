(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const fermo = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- apertura: video dell'acqua (lo zoom sul diamante è tutto in CSS) ---------- */
const vid = $('#quadro video'), vert = matchMedia('(max-aspect-ratio:1/1)');
function video() { if (fermo) return; vid.classList.remove('va'); vid.src = vert.matches ? 'img/acqua-v.mp4' : 'img/acqua.mp4'; vid.play().then(() => vid.classList.add('va')).catch(() => {}) }
if (document.readyState === 'complete') video(); else addEventListener('load', video); vert.addEventListener('change', video);
new IntersectionObserver(e => { if (!vid.src) return; if (e[0].isIntersecting) vid.play().catch(() => {}); else vid.pause() }).observe($('.apertura'));

/* ---------- oggetti che girano: fotogrammi veri, colore cambiato dal vivo. Si fermano quando non si vedono ---------- */
const VS = `#version 300 es
  in vec2 p; out vec2 u; void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
function Gira(box, { file, n: NF, gradi, ritmo, fs, nomi, ogni }) {
  const cv = box.querySelector('canvas'), U = {}, mappa = new Map(), attesa = new Set(); let gl, off, dati, tex, ang = 0, extra = 0, vel = 0, trasc = null, pronto = false, visto = false, gira = false, ult = 0;
  const dist = (j, n) => Math.abs(((j - n) % NF + NF * 1.5) % NF - NF / 2);
  function prepara() {
    gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) throw new Error('WebGL2 assente');
    const P = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(P, h) } gl.bindAttribLocation(P, 0, 'p'); gl.linkProgram(P); gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['A', 'B', 'mx', 'ang', ...nomi]) U[n] = gl.getUniformLocation(P, n); gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1);
    tex = [0, 1].map(i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return { t, i: -1 } });
    cv.addEventListener('webglcontextlost', () => { dati = null; box.classList.remove('vivo'); document.documentElement.classList.add('senza3d') });
  }
  async function carica() {
    let r; if (location.protocol === 'file:') { await new Promise((ok, no) => { const s = document.createElement('script'); s.src = `img/${file}.js`; s.onload = ok; s.onerror = no; document.head.append(s) }); r = await fetch('data:application/octet-stream;base64,' + window.GIRO); window.GIRO = null } else r = await fetch(`img/${file}.bin`);
    if (!r.ok) throw new Error(file); const u = new Uint8Array(await r.arrayBuffer()); off = new TextDecoder().decode(u.subarray(0, 4096)).trim().split(',').map(Number); dati = u.subarray(4096);
  }
  function chiedi(i) { i = ((i % NF) + NF) % NF; if (mappa.has(i) || attesa.has(i) || attesa.size > 3) return; attesa.add(i);
    createImageBitmap(new Blob([dati.subarray(off[i], off[i + 1])], { type: 'image/webp' })).then(b => { attesa.delete(i); mappa.set(i, b); if (mappa.size > 26) { const n = ang / gradi * NF; let peggio = -1, d = -1; for (const j of mappa.keys()) { const q = dist(j, n); if (q > d) { d = q; peggio = j } } mappa.get(peggio).close(); mappa.delete(peggio) } }).catch(() => attesa.delete(i)) }
  function metti(k, i) { const s = tex[k]; if (s.i === i) return; const o = tex[1 - k]; gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, s.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mappa.get(i)); s.i = i }
  function passo(t) {
    if (!visto || !dati) { gira = false; ult = 0; return } requestAnimationFrame(passo); const dt = Math.min(50, t - (ult || t)); ult = t;
    if (!trasc) { vel += ((fermo ? 0 : ritmo) - vel) * .03; extra += vel * dt } ang += (extra - ang) * (trasc ? .5 : .2);
    ago && (ago.style.transform = `rotate(${ang.toFixed(1)}deg)`);
    const n = ((ang / gradi * NF) % NF + NF) % NF, a = Math.floor(n), b = (a + 1) % NF, d = vel >= 0 ? 1 : -1; chiedi(a); chiedi(b); for (let i = 1; i < 6; i++) chiedi(a + d * (i + (d > 0 ? 1 : 0)));
    let A = a, B = b, mx = n - a; if (!mappa.has(a) || !mappa.has(b)) { mx = 0; let m = 1e9; for (const j of mappa.keys()) { const q = dist(j, n); if (q < m) { m = q; A = B = j } } if (m > NF / 4) return }
    // i due fotogrammi restano nella loro memoria finché servono: un solo caricamento per passo
    let kA = tex[0].i === A ? 0 : tex[1].i === A ? 1 : tex[0].i === B ? 1 : 0; metti(kA, A); if (B !== A) metti(1 - kA, B); if (kA) mx = 1 - mx; if (B === A) mx = kA;
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform1f(U.mx, mx); gl.uniform1f(U.ang, ang); ogni(gl, U, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!pronto) { pronto = true; box.classList.add('vivo') }
  }
  /* rifinitura: l'anello risponde allo scorrimento e alla tastiera; un quadrante dice dove si è arrivati */
  let ago = null, ySc = scrollY;
  if (gradi === 360) {
    box.insertAdjacentHTML('beforeend', '<svg class="quadrante" viewBox="0 0 114 114" aria-hidden="true"><circle cx="57" cy="57" r="56"/><circle class="ago" cx="57" cy="57" r="56" pathLength="360"/></svg>'); ago = box.querySelector('.ago');
    if (!fermo) addEventListener('scroll', () => { const d = scrollY - ySc; ySc = scrollY; if (visto && !trasc) extra += Math.max(-60, Math.min(60, d)) * .16 }, { passive: true });
    box.addEventListener('keydown', e => { const d = { ArrowRight: 15, ArrowLeft: -15 }[e.key]; if (!d) return; e.preventDefault(); extra += d; vel = 0; box.setAttribute('aria-valuenow', Math.round(((extra % 360) + 360) % 360)) });
  }
  const avvia = () => { if (visto && dati && !gira) { gira = true; requestAnimationFrame(passo) } };
  new IntersectionObserver(async (e, os) => { if (!e.some(x => x.isIntersecting)) return; os.disconnect(); if (document.readyState !== 'complete') await new Promise(r => addEventListener('load', r)); if (scrollY < 40) await new Promise(r => { setTimeout(r, 1200); addEventListener('scroll', r, { once: true, passive: true }) }); try { prepara(); await carica(); for (let i = 0; i < 4; i++) chiedi(i); avvia() } catch (x) { console.warn('3D non disponibile:', x.message); dati = null; document.documentElement.classList.add('senza3d') } }, { rootMargin: '120% 0px' }).observe(box);
  new IntersectionObserver(e => { visto = e[0].isIntersecting; avvia() }).observe(box);
  box.addEventListener('pointerdown', e => { trasc = { x: e.clientX, t: performance.now() }; vel = 0; box.setPointerCapture(e.pointerId); box.classList.add('toccato') });
  box.addEventListener('pointermove', e => { if (!trasc) return; const n = performance.now(), g = (e.clientX - trasc.x) / box.offsetWidth * gradi * .64; extra += g; vel = vel * .5 + g / Math.max(4, n - trasc.t) * .5; trasc = { x: e.clientX, t: n } });
  const lascia = () => { if (trasc && performance.now() - trasc.t > 90) vel = 0; trasc = null; vel = Math.max(-gradi / 500, Math.min(gradi / 500, vel)) }; box.addEventListener('pointerup', lascia); box.addEventListener('pointercancel', lascia);
}
const piccolo = Math.min(innerWidth, screen.width) < 821;

/* l'anello */
const sez = $('.anello'), ori = $$('.ori button'), giro = $('#giro'); let oro = 0, manuale = false, tOro = 0; const tinta = [0, 0];
function scegli(i, mano) { if (mano) manuale = true; tOro = performance.now(); if (i === oro) return; oro = i; sez.dataset.oro = i; ori.forEach((b, k) => b.setAttribute('aria-pressed', k === i)) }
ori.forEach((b, i) => b.onclick = () => scegli(i, true));
Gira(giro, { file: piccolo ? 'giro-m' : 'giro-d', n: 286, gradi: 360, ritmo: .024, nomi: ['ti'], fs: `#version 300 es
  precision highp float; in vec2 u; out vec4 o; uniform sampler2D A,B; uniform float mx,ang; uniform vec2 ti;
  vec3 oro(vec3 c){ float mn=min(c.r,min(c.g,c.b)),M=max(c.r,max(c.g,c.b)); float sat=(M-mn)/max(M,.02); float g=smoothstep(mix(.05,.10,step(u.y,.235)),mix(.12,.28,step(u.y,.235)),sat)*step(c.b,c.r+.02); float l=dot(c,vec3(.36,.52,.12));
    float q=pow(clamp(l*1.12,0.,1.),1.75); vec3 bianco=mix(vec3(q*.95,q*.985,q*1.02),vec3(q),.25); vec3 rosa=vec3(pow(l,.95)*1.09,l*.79+.015,l*.69+.02); rosa=mix(rosa,vec3(1.),smoothstep(.80,1.,l)*.55);
    return mix(c,mix(mix(c,bianco,ti.x),rosa,ti.y),g*max(ti.x,ti.y)); }
  float stella(vec2 c,float r){ vec2 d=(u-c)/r; float a=length(d); float x=max(0.,1.-abs(d.x)*9.)*max(0.,1.-abs(d.y)), y=max(0.,1.-abs(d.y)*9.)*max(0.,1.-abs(d.x)); return x*x+y*y+exp(-a*a*26.); }
  void main(){ vec3 c=mix(texture(A,u).rgb,texture(B,u).rgb,mx); float mn0=min(c.r,min(c.g,c.b)); c=oro(pow(c,vec3(1.12))); float mn=min(mn0,min(c.r,min(c.g,c.b))); float a=smoothstep(.0,.12,1.-mn);
    vec3 pm=clamp(c-(1.-a),0.,1.); float s=0.; float t=radians(ang);
    s+=pow(max(0.,sin(t*3.+.4)),26.)*stella(vec2(.465,.095),.075); s+=pow(max(0.,sin(t*4.+2.1)),30.)*stella(vec2(.545,.122),.06); s+=pow(max(0.,sin(t*2.+4.)),34.)*stella(vec2(.503,.165),.05);
    o=vec4(min(pm+s,1.),min(1.,a+s)); }`,
  ogni(gl, U, t) { if (!manuale && !fermo) { if (!tOro) tOro = t; if (t - tOro > 5000) scegli((oro + 1) % 3) } tinta[0] += ((oro === 1) - tinta[0]) * .07; tinta[1] += ((oro === 2) - tinta[1]) * .07; gl.uniform2f(U.ti, tinta[0], tinta[1]) } });

/* la pietra del mese: colore dato dal percorso della luce dentro la pietra */
const PIETRE = [[.78, .03, .06, 1.5], [.50, .18, .86, 1.25], [.50, .88, .95, .9], [1, 1, 1, 0], [.04, .66, .30, 1.5], [.12, .50, .46, 1.3], [.95, .04, .20, 1.5], [.60, .84, .10, 1.3], [.08, .22, .88, 1.5], [.98, .34, .58, 1.1], [1, .66, .16, 1.2], [.44, .27, .92, 1.25]];
const FONDI = ['#F3E3E1', '#EAE3F1', '#DDECEE', '#E8ECEE', '#DFEDE3', '#DCEAE7', '#F6E1E4', '#EAF0DA', '#DFE5F3', '#F7E4EA', '#F6EBD8', '#E5E3F3'];
const mesi = $$('.mesi button'), pietre = $('.pietre'), nomeP = $('.nomePietra b'); let mese = 0; const cor = [...PIETRE[0]];
function scegliMese(i) { mese = i; mesi.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); nomeP.textContent = mesi[i].dataset.pietra; $('#gemma img').src = `img/pietra-${i + 1}.webp`; pietre.style.setProperty('--fondo', FONDI[i]); pietre.style.setProperty('--tinta', `rgb(${PIETRE[i].slice(0, 3).map(v => Math.round(v * 235)).join(',')})`) }
mesi.forEach((b, i) => b.onclick = () => scegliMese(i)); scegliMese(new Date().getMonth());
$('#chiediPietra').onclick = () => { const f = $('#modulo').elements; f.tema.value = 'Un gioiello su misura'; if (!f.messaggio.value || /^Vorrei informazioni su un gioiello con/.test(f.messaggio.value)) f.messaggio.value = `Vorrei informazioni su un gioiello con ${mesi[mese].dataset.pietra.toLowerCase()}.` };
Gira($('#gemma'), { file: 'pietra', n: 48, gradi: 45, ritmo: .0085, nomi: ['K'], fs: `#version 300 es
  precision highp float; in vec2 u; out vec4 o; uniform sampler2D A,B; uniform float mx,ang; uniform vec4 K;
  void main(){ vec2 a=vec2(u.x*.5,u.y); a.x=min(a.x,.499); vec2 b=a+vec2(.5,0.); vec3 c=mix(texture(A,a).rgb,texture(B,a).rgb,mx), d=mix(texture(A,b).rgb,texture(B,b).rgb,mx);
    vec3 l=pow(c,vec3(2.2))*1.35*pow(K.rgb,vec3(d.r*9.*K.a*.42))+d.g*d.g*.9; l=pow(min(l,1.),vec3(1./2.2)); float m=smoothstep(.35,.85,d.b); o=vec4(l*m,m); }`,
  ogni(gl, U) { const v = PIETRE[mese]; for (let i = 0; i < 4; i++) cor[i] += (v[i] - cor[i]) * .08; gl.uniform4f(U.K, Math.max(.01, cor[0]), Math.max(.01, cor[1]), Math.max(.01, cor[2]), cor[3]) } });

/* ---------- incisione ---------- */
const scr = $('#scritta'), tp = $$('.inciso textPath'); const incidi = () => { const v = scr.value.trim() || scr.placeholder; tp.forEach(t => { t.textContent = v; t.parentNode.style.fontSize = Math.min(66, 1180 / Math.max(14, v.length)) + 'px' }) }; scr.addEventListener('input', incidi); incidi();

/* ---------- modulo ---------- */
const FORM_ENDPOINT = ''; // da collegare alla casella della bottega alla pubblicazione
const mod = $('#modulo'), err = mod.querySelector('.errore');
mod.addEventListener('submit', async e => { e.preventDefault(); err.hidden = true; let primo = null; const segna = (c, ok) => { c.setAttribute('aria-invalid', !ok); if (!ok && !primo) primo = c };
  const c = mod.elements, v = c.contatto.value.trim(); segna(c.nome, c.nome.value.trim().length > 1); segna(c.contatto, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || v.replace(/\D/g, '').length >= 8); segna(c.messaggio, c.messaggio.value.trim().length > 2); segna(c.privacy, c.privacy.checked);
  if (primo) { err.textContent = primo === c.contatto ? 'Scrivi un numero di telefono o una email validi.' : primo === c.privacy ? 'Serve il consenso per poterti rispondere.' : 'Controlla i campi evidenziati.'; err.hidden = false; primo.focus(); return }
  const b = mod.querySelector('button'); b.disabled = true; b.textContent = 'Invio…';
  try { if (FORM_ENDPOINT) { const r = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(mod))) }); if (!r.ok) throw 0 } else await new Promise(r => setTimeout(r, 700)); mod.classList.add('fatto'); mod.querySelector('.grazie').hidden = false }
  catch { err.textContent = 'Non siamo riusciti a inviare. Chiamaci allo 0586 788540.'; err.hidden = false; b.disabled = false; b.textContent = 'Invia la richiesta' } });
})();
