/* Melì Melò – motore 3D della pizza (WebGL2, senza librerie)
   Una pizza vera a 13 spicchi: ogni spicchio ha spessore, cornicione, luce e può ribaltarsi da solo. */
(() => {
'use strict';
const N = 13, TAU = Math.PI * 2, PASSO = TAU / N;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v) };
const fuori = t => 1 - Math.pow(1 - t, 3);
const inout = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* ---------- shader ---------- */
const V_PIZZA = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aI; // aI: spicchio, tipo, v
uniform float uFlip[${N}], uAlza[${N}], uEsci[${N}]; uniform float uGiro, uTilt, uInc, uR, uAsp; uniform vec3 uC;
out vec3 vN, vP; out vec2 vUv; flat out int vS; flat out int vT; out float vV; out float vRag; flat out float vStacco;
const float PASSO=${PASSO.toFixed(8)};
vec3 ruota(vec3 v, vec3 k, float a){ float c=cos(a),s=sin(a); return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c); }
void main(){
  int s=int(aI.x+.5); vS=s; vT=int(aI.y+.5); vStacco=(aI.y<1.5?0.:abs(uEsci[s]))+abs(sin(uFlip[s]*.5)); vV=aI.z;
  float a=(float(s)+.5)*PASSO; vec3 k=vec3(cos(a),sin(a),0.);
  vec3 p=aP, n=aN; vRag=length(p.xy); vec2 dir=vRag>1e-4?p.xy/vRag:vec2(0.); float ur=vT==2?vRag:aI.z; float gi=vT==0?max(0.,vRag-ur)*.30:0.; dir=mat2(cos(gi),sin(gi),-sin(gi),cos(gi))*dir; vUv=vec2(.5+.5*dir.x*ur,.5-.5*dir.y*ur);
  vec3 o=vec3(0.,0.,.045);
  p=ruota(p-o,k,uFlip[s])+o; n=ruota(n,k,uFlip[s]);
  p+=k*uEsci[s]; p.z+=uAlza[s];
  float cg=cos(uGiro),sg=sin(uGiro); mat2 g=mat2(cg,sg,-sg,cg); p.xy=g*p.xy; n.xy=g*n.xy;
  float ct=cos(uTilt),st=sin(uTilt); p=vec3(p.x,p.y*ct+p.z*st,-p.y*st+p.z*ct); n=vec3(n.x,n.y*ct+n.z*st,-n.y*st+n.z*ct);
  float ci=cos(uInc),si=sin(uInc); p=vec3(p.x*ci+p.z*si,p.y,-p.x*si+p.z*ci); n=vec3(n.x*ci+n.z*si,n.y,-n.x*si+n.z*ci);
  p=p*uR+uC; vN=n; vP=p;
  const float D=3.7320508; float w=D-p.z; gl_Position=vec4(p.x*D/uAsp,p.y*D,(w-2.)/4.*w*2.-w,w);
}`;
const F_PIZZA = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec3 vN,vP; in vec2 vUv; flat in int vS; flat in int vT; in float vV; in float vRag; flat in float vStacco;
uniform sampler2DArray uTex; uniform float uA[${N}]; uniform float uB; uniform float uMod, uPro, uStoria[${N}]; uniform float uA2;
uniform vec3 uLuce; uniform float uPx, uGiro, uOp;
out vec4 o;
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return vn(p)*.55+vn(p*2.3+7.)*.3+vn(p*5.1+3.)*.15; }
vec4 leggi(vec2 u){
  int s=vS; if(uStoria[s]<.5) return texture(uTex,vec3(u,uA[s]));
  vec2 c=(u-.5)*2.; float r=length(c), n=fbm(c*4.+3.);
  float m;
  if(uMod<.5) m=0.;
  else if(uMod<1.5){ float an=atan(c.y,c.x)/6.2831853+.5; m=smoothstep(-.05,.05,uPro*1.45-(r+an*.3+n*.16-.06)); }
  else m=smoothstep(-.14,.14,uPro*1.3-n*.78-r*.16);
  vec4 a=texture(uTex,vec3(u,uA2)), b=texture(uTex,vec3(u,uB)); vec4 t=mix(a,b,m);
  if(uMod>2.5){ float f=m*(1.-m)*4.; t.rgb+=vec3(.38,.13,.0)*f*.55*t.a; }
  return t;
}
void main(){
  vec3 N=normalize(vN), V=normalize(vec3(0.,0.,3.732)-vP), L=normalize(uLuce);
  if(vT!=0&&vStacco<.0008) discard;
  if(vT==2){ // taglio dello spicchio: mollica
    float b=fbm(vec2(vRag*26.,vV*9.)); vec3 c=mix(vec3(.80,.62,.40),vec3(.97,.89,.73),smoothstep(.25,.75,b));
    c=mix(c,vec3(.62,.36,.17),smoothstep(.16,.0,vV)); float cima=smoothstep(.72,.95,vV)*(1.-smoothstep(.72,.8,vRag)); c=mix(c,vec3(.72,.13,.06),cima*.85);
    float d=max(dot(N,L),0.); c*=.62+.42*d; o=vec4(c,1.)*uOp; return; }
  if(vT==1){ // sotto: fondo cotto
    vec2 d=normalize(vUv-.5+1e-5); float rr=.43+.045*sin(vRag*17.+vn(vUv*22.)*5.); vec4 t=texture(uTex,vec3(.5+d*rr,uA[vS]));
    float mac=smoothstep(.52,.78,fbm(vUv*15.)); vec3 c=mix(t.rgb/max(t.a,.2)*vec3(.98,.9,.78),vec3(.24,.12,.06),mac*.7);
    float al=1.; c*=.55+.5*max(dot(N,L),0.); o=vec4(c*al,al)*uOp; return; }
  vec4 t=leggi(vUv); t=vec4(t.rgb/max(t.a,.05),1.);
  float e=1.6*uPx; vec3 W=vec3(.299,.587,.114);
  float l0=dot(t.rgb,W), lx=dot(leggi(vUv+vec2(e,0.)).rgb,W)-l0, ly=dot(leggi(vUv+vec2(0.,e)).rgb,W)-l0;
  float dentro=1.-smoothstep(.68,.78,vRag);
  float cg=cos(uGiro),sg=sin(uGiro); vec2 gr=vec2(-lx,ly); gr=mat2(cg,sg,-sg,cg)*gr;
  vec3 Nb=normalize(N+vec3(gr*mix(1.1,1.9,dentro),0.));
  float d=max(dot(Nb,L),0.), base=max(dot(N,L),0.);
  vec3 c=t.rgb*(.64+.24*base+.20*d); c=mix(c,c*(1.-.16*smoothstep(.62,.95,l0)),dentro);
  vec3 H=normalize(L+V); float umido=dentro*smoothstep(.16,.6,l0/max(t.a,.1));
  float sp=pow(max(dot(Nb,H),0.),46.)*umido*.30+pow(max(dot(Nb,H),0.),12.)*.035;
  c+=vec3(1.,.95,.86)*sp*t.a;
  c*=mix(.62,1.,smoothstep(-.15,.5,N.z)); float ri=pow(1.-max(dot(N,V),0.),3.); c+=vec3(1.,.62,.4)*ri*.10*t.a;
  o=vec4(c,t.a)*uOp;
}`;
const V_QUAD = `#version 300 es
precision highp float; layout(location=0) in vec2 aQ;
uniform vec3 uC; uniform vec2 uS; uniform vec3 uRot; uniform float uAsp; uniform vec4 uCella; uniform float uTent, uT, uSpecchio, uGioco;
out vec2 vU; out vec2 vQ; out vec3 vN;
void main(){
  vec2 q=aQ; vQ=q; vec2 u=vec2(q.x*.5+.5,.5-q.y*.5); if(uSpecchio>.5) u.x=1.-u.x; vU=uCella.xy+u*uCella.zw;
  vec3 p=vec3(q*uS,0.), n=vec3(0.,0.,1.);
  if(uTent>.5){ float v=q.y*.5+.5, k=v*v;
    p.x+=(sin(uT*.8+v*2.6+uGioco)*.085+sin(uT*1.7+v*5.+uGioco)*.022)*k*uS.y;
    p.y+=sin(uT*.62+q.x*1.4+uGioco)*.035*k*uS.y; p.z+=(cos(uT*.7+v*3.2+uGioco)*.16+q.x*.10*sin(uT*.5+v*4.))*k*uS.y;
    n=normalize(vec3(-.35*sin(uT*.5+v*4.)*k,.3*sin(uT*.7+v*3.2)*k,1.)); }
  float cz=cos(uRot.z),sz=sin(uRot.z); p.xy=mat2(cz,sz,-sz,cz)*p.xy;
  float cx=cos(uRot.x),sx=sin(uRot.x); p=vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx); n=vec3(n.x,n.y*cx-n.z*sx,n.y*sx+n.z*cx);
  float cy=cos(uRot.y),sy=sin(uRot.y); p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy); n=vec3(n.x*cy+n.z*sy,n.y,-n.x*sy+n.z*cy);
  p+=uC; vN=n; const float D=3.7320508; float w=max(D-p.z,.05); gl_Position=vec4(p.x*D/uAsp,p.y*D,(w-2.)/4.*w*2.-w,w);
}`;
const F_QUAD = `#version 300 es
precision highp float; in vec2 vU; in vec2 vQ; in vec3 vN; uniform sampler2D uTx; uniform float uLod,uOp,uOmbra,uTent; uniform vec3 uLuce; out vec4 o;
void main(){
  if(uOmbra>.5){ float r=length(vQ); float a=exp(-r*r*3.4)*smoothstep(1.,.7,r)*uOp; o=vec4(vec3(.10,.0,.02)*a,a); return; }
  vec4 t=uLod>.3? .25*(texture(uTx,vU+vec2(.0035,.001)*uLod,uLod)+texture(uTx,vU-vec2(.0035,.001)*uLod,uLod)+texture(uTx,vU+vec2(-.001,.0035)*uLod,uLod)+texture(uTx,vU+vec2(.001,-.0035)*uLod,uLod)) : texture(uTx,vU);
  float d=max(dot(normalize(vN),normalize(uLuce)),0.); vec3 c=t.rgb*(.74+.36*d);
  float a=uOp; if(uTent>.5) a*=1.;
  o=vec4(c,t.a)*a;
}`;

/* ---------- geometria ---------- */
function profilo(r) { // altezza della pizza lungo il raggio
  const dentro = .032 + .006 * Math.sin(r * 9);
  if (r < .70) return dentro;
  if (r < .86) return mix(.032, .128, ss(.70, .86, r));
  const k = (r - .86) / .14; return .128 * Math.sqrt(Math.max(0, 1 - k * k * .985));
}
// contorno vero della pizza, misurato sulla foto (117 direzioni, in millesimi)
const BORDO = [981,979,976,975,976,979,986,995,995,986,979,978,980,984,991,998,999,992,985,981,980,979,976,973,976,982,985,982,977,973,969,967,969,974,978,976,971,968,968,971,976,983,991,992,985,977,973,973,976,980,983,980,976,975,978,980,980,979,978,979,980,981,982,986,990,992,991,990,991,995,1000,1006,1009,1007,1003,1000,997,996,997,1000,999,994,989,985,986,987,986,983,981,981,984,989,992,991,989,989,992,997,999,997,996,999,1005,1010,1009,1002,995,991,989,989,989,987,983,980,980,981,981];
function costruisci() {
  const v = [], ix = []; const RAG = [0, .08, .18, .3, .42, .54, .64, .70, .73, .76, .79, .82, .85, .875, .90, .915, .93, .945, .958, .969, .978, .985, .991, .996, 1];
  const largo = (r, k) => { k = k / 2; const i = Math.floor(k), q = k - i; return r * mix(1, mix(BORDO[i % 117], BORDO[(i + 1) % 117], q) / 1000, ss(.6, 1, r)) };
  // sul fianco del cornicione la foto continua a specchio, così non si stira
  const uvR = []; let arco = 0; RAG.forEach((r, i) => { if (r > .93) arco += Math.hypot(r - RAG[i - 1], profilo(r) - profilo(RAG[i - 1])); uvR.push(r > .93 ? .93 - arco : r) });
  const A = 18; const agg = (x, y, z, nx, ny, nz, s, t, q) => v.push(x, y, z, nx, ny, nz, s, t, q);
  const der = r => (profilo(Math.min(1, r + .004)) - profilo(Math.max(0, r - .004))) / (Math.min(1, r + .004) - Math.max(0, r - .004));
  for (let s = 0; s < N; s++) {
    for (const tipo of [0, 1]) {
      const b = v.length / 9;
      for (let i = 0; i < RAG.length; i++) for (let j = 0; j <= A; j++) {
        const r = RAG[i], a = (s + j / A) * PASSO, c = Math.cos(a), n = Math.sin(a);
        if (tipo === 0) { const d = Math.max(-4, der(r)), l = Math.hypot(d, 1); const g = largo(r, s * A + j); agg(c * g, n * g, profilo(r), -d * c / l, -d * n / l, 1 / l, s, 0, r > .93 ? uvR[i] * g / r : g) }
        else { const g = largo(r, s * A + j); agg(c * g, n * g, .004 * r, 0, 0, -1, s, 1, g) }
      }
      const W = A + 1;
      for (let i = 0; i < RAG.length - 1; i++) for (let j = 0; j < A; j++) { const p = b + i * W + j; ix.push(p, p + W, p + 1, p + 1, p + W, p + W + 1) }
    }
    for (const lato of [0, 1]) { const a = (s + lato) * PASSO, c = Math.cos(a), n = Math.sin(a), sg = lato ? 1 : -1, b = v.length / 9;
      for (const r of RAG) { if (r > .985) continue; for (const q of [0, 1]) agg(c * largo(r, (s + lato) * A), n * largo(r, (s + lato) * A), q ? profilo(r) - .002 : .004 * r, -n * sg, c * sg, 0, s, 2, q) }
      const m = v.length / 9 - b; for (let i = 0; i < m - 2; i += 2) ix.push(b + i, b + i + 1, b + i + 2, b + i + 2, b + i + 1, b + i + 3); }
  }
  return [new Float32Array(v), new Uint16Array(ix)];
}

/* ---------- caricamento texture: fetch sul web, script con i dati quando il sito è aperto con doppio clic ---------- */
window.TEX = window.TEX || {};
async function bitmap(cart, nome) {
  let blob;
  if (location.protocol === 'file:') {
    if (!TEX[cart + nome]) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = `tex/${cart}/${nome}.js`; s.onload = ok; s.onerror = no; document.head.append(s) });
    blob = await (await fetch('data:image/webp;base64,' + TEX[cart + nome])).blob(); delete TEX[cart + nome];
  } else { const r = await fetch(`tex/${cart}/${nome}.webp`); if (!r.ok) throw new Error(nome); blob = await r.blob() }
  return createImageBitmap(blob, { premultiplyAlpha: 'premultiply' });
}

/* ---------- motore ---------- */
window.Pizza3D = async function (canvas, strati, opz = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  const cart = opz.piccolo ? 'm' : 'd', LATO = opz.piccolo ? 768 : 1280;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h) }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, nm) } return { p, u } };
  const P = prog(V_PIZZA, F_PIZZA), Q = prog(V_QUAD, F_QUAD);
  const [vert, ind] = costruisci();
  const vaoP = gl.createVertexArray(); gl.bindVertexArray(vaoP); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, vert, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ind, gl.STATIC_DRAW);
  for (const [l, o] of [[0, 0], [1, 12], [2, 24]]) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 36, o) }
  // griglia per ingredienti e tentacoli
  const G = 28, gv = [], gi = []; for (let y = 0; y <= G; y++) for (let x = 0; x <= 8; x++) gv.push(x / 4 - 1, y / G * 2 - 1); for (let y = 0; y < G; y++) for (let x = 0; x < 8; x++) { const a = y * 9 + x; gi.push(a, a + 1, a + 9, a + 1, a + 10, a + 9) }
  const vaoQ = gl.createVertexArray(); gl.bindVertexArray(vaoQ); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(gv), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(gi), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);

  const af = gl.getExtension('EXT_texture_filter_anisotropic'), livelli = Math.floor(Math.log2(LATO)) + 1;
  const arr = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, arr); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, livelli, gl.RGBA8, LATO, LATO, strati.length);
  const filtri = T => { gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (af) gl.texParameterf(T, af.TEXTURE_MAX_ANISOTROPY_EXT, 4) };
  filtri(gl.TEXTURE_2D_ARRAY);
  let fila = Promise.resolve(); const turno = () => fila = fila.then(() => new Promise(r => { const k = setTimeout(r, 60); requestAnimationFrame(() => { clearTimeout(k); r() }) })); // una immagine per fotogramma: la pagina resta libera
  const metti = async (n, i) => { const b = await bitmap(cart, n); await turno(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, arr); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, LATO, LATO, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); b.close() };
  const piana = async n => { const b = await bitmap(cart, n), t = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D); filtri(gl.TEXTURE_2D); const r = { t, w: b.width, h: b.height }; b.close(); return r };
  const [ing, tsx, tdx] = await Promise.all([piana('ingredienti'), piana('tent-sx'), piana('tent-dx'), ...strati.slice(0, N).map(metti)]);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, arr); gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  const resto = strati.length <= N ? null : Promise.all(strati.slice(N).map((n, i) => metti(n, N + i))).then(() => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, arr); gl.generateMipmap(gl.TEXTURE_2D_ARRAY) }).catch(() => {});

  /* stato */
  const st = { x: 0, y: 0, r: .8, tilt: .8, inc: 0, giro: 0, op: 1, tent: 1, luce: [-.35, .55, .8], ombra: .55, storia: { a: N, b: N, mod: 0, p: 0 }, pezzi: [], respiro: 0, esplodi: 0 };
  const sp = Array.from({ length: N }, (_, i) => ({ cur: i, tgt: i, f: 0, t0: 0, in: false, storia: false, tStoria: false }));
  const flip = new Float32Array(N), alza = new Float32Array(N), esci = new Float32Array(N), sA = new Float32Array(N), sS = new Float32Array(N);
  function bersaglio(liste, storia, da = 0) { const t = performance.now(); sp.forEach((s, i) => { const v = liste[i]; if (v === s.tgt && storia === s.tStoria) return; s.tgt = v; s.tStoria = storia; if (!s.in) { s.in = true; s.mezzo = false; s.t0 = t + ((i - da + N) % N) * 48 } else if (s.mezzo) s.ancora = true }) }
  const DUR = 780;
  function aggiorna(t) { let vivo = false; for (let i = 0; i < N; i++) { const s = sp[i]; let f = 0; if (s.in) { vivo = true; const k = (t - s.t0) / DUR; if (k >= 1) { s.in = false; if (s.ancora) { s.ancora = false; s.in = true; s.mezzo = false; s.t0 = t } } else if (k > 0) { f = inout(k); if (f > .5 && !s.mezzo) { s.mezzo = true; s.cur = s.tgt; s.storia = s.tStoria } } }
      if (opz.fermo && s.in) { s.cur = s.tgt; s.storia = s.tStoria; s.in = false; f = 0 }
      flip[i] = f * TAU; const su = Math.sin(f * Math.PI); alza[i] = su * .42; const misto = s.storia || s.cur === sp[(i + 1) % N].cur ? 0 : 1; esci[i] = misto * (.006 + st.respiro * .010) * (1 - 0) + su * .16; sA[i] = s.cur; sS[i] = s.storia ? 1 : 0 } return vivo }

  let W = 0, H = 0, DPR = 1, qual = 1;
  function misura() { const b = canvas.getBoundingClientRect(); DPR = Math.min(devicePixelRatio || 1, opz.piccolo ? 2 : 1.6) * qual; W = b.width; H = b.height; const w = Math.round(W * DPR), h = Math.round(H * DPR); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h } }
  misura();
  function quad(t, o) { const u = Q.u; gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform3f(u.uC, o.x, o.y, o.z); gl.uniform2f(u.uS, o.w, o.h); gl.uniform3f(u.uRot, o.rx || 0, o.ry || 0, o.rz || 0); gl.uniform4f(u.uCella, ...(o.cella || [0, 0, 1, 1])); gl.uniform1f(u.uLod, o.lod || 0); gl.uniform1f(u.uOp, o.op ?? 1); gl.uniform1f(u.uOmbra, o.ombra ? 1 : 0); gl.uniform1f(u.uTent, o.tent ? 1 : 0); gl.uniform1f(u.uSpecchio, o.sp ? 1 : 0); gl.uniform1f(u.uGioco, o.gioco || 0); gl.drawElements(gl.TRIANGLES, gi.length, gl.UNSIGNED_SHORT, 0) }
  const pezzo = p => quad(ing.t, { x: p.x, y: p.y, z: p.z, w: p.s, h: p.s, rx: p.rx, ry: p.ry, rz: p.rz, lod: p.lod, op: p.op * st.op, cella: [(p.i % 4) / 4 + .002, (p.i >> 2) / 4 + .002, .246, .246] });
  function disegna(t) {
    const T = t / 1000, asp = W / H, u = P.u, R = st.r; gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (st.op <= .003) return;
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    const dietro = st.pezzi.filter(p => p.z < st.zc0).sort((a, b) => a.z - b.z), davanti = st.pezzi.filter(p => p.z >= st.zc0).sort((a, b) => a.z - b.z);
    const usaQ = () => { gl.useProgram(Q.p); gl.bindVertexArray(vaoQ); gl.activeTexture(gl.TEXTURE1); gl.uniform1i(Q.u.uTx, 1); gl.uniform1f(Q.u.uAsp, asp); gl.uniform1f(Q.u.uT, T); gl.uniform3fv(Q.u.uLuce, st.luce); gl.depthMask(false) };
    usaQ(); gl.disable(gl.DEPTH_TEST);
    quad(ing.t, { ombra: 1, x: st.x + R * .05, y: st.y - R * mix(.14, .42, ss(.2, 1, st.tilt)), z: -.35 * R, w: R * 1.42, h: R * 1.42 * mix(1, .62, ss(.1, 1.1, st.tilt)), op: st.ombra * st.op });
    const k = 1 - fuori(cl(st.tent)), cima = Math.min(.80, st.y + R * 1.02), hS = (cima + 1.16) / 2, hD = Math.max(R * 1.18, (st.y + R * .62 + (opz.piccolo ? 0 : 1.14)) / 2);
    if (k < .995 && !opz.piccolo) { quad(tsx.t, { tent: 1, gioco: 0, x: st.x - R * .58, y: cima - hS - k * 2.6, z: -.30 * R, w: hS * tsx.w / tsx.h, h: hS, rz: .05, op: st.op }) }
    dietro.forEach(pezzo);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.useProgram(P.p); gl.bindVertexArray(vaoP); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, arr); gl.uniform1i(u.uTex, 0);
    gl.uniform1fv(u.uFlip, flip); gl.uniform1fv(u.uAlza, alza); gl.uniform1fv(u.uEsci, esci); gl.uniform1fv(u.uA, sA); gl.uniform1fv(u.uStoria, sS);
    gl.uniform1f(u.uGiro, st.giro); gl.uniform1f(u.uTilt, st.tilt); gl.uniform1f(u.uInc, st.inc); gl.uniform1f(u.uR, R); gl.uniform1f(u.uAsp, asp); gl.uniform3f(u.uC, st.x, st.y, 0); gl.uniform3fv(u.uLuce, st.luce); gl.uniform1f(u.uPx, 1 / LATO); gl.uniform1f(u.uOp, st.op);
    gl.uniform1f(u.uA2, st.storia.a); gl.uniform1f(u.uB, st.storia.b); gl.uniform1f(u.uMod, st.storia.mod); gl.uniform1f(u.uPro, st.storia.p);
    gl.drawElements(gl.TRIANGLES, ind.length, gl.UNSIGNED_SHORT, 0);
    usaQ(); gl.disable(gl.DEPTH_TEST); davanti.forEach(pezzo);
    if (k < .995) quad(tdx.t, { tent: 1, gioco: 2.1, x: st.x + R * .76, y: st.y + R * .62 - hD - k * R * 3.6, z: .34 * R, w: Math.sqrt(hD * R * 1.18) * tdx.w / tdx.h, h: hD, rz: -.12, op: st.op });
    gl.depthMask(true); gl.bindVertexArray(null);
  }
  st.zc0 = 0;
  // qualità adattiva: se il dispositivo fatica, abbassa la risoluzione invece di andare a scatti
  let camp = [], ult = 0; function ritmo(t) { if (ult) { const d = t - ult; if (d < 120) camp.push(d) } ult = t; if (camp.length >= 50) { camp.sort((a, b) => a - b); const m = camp[25]; camp = []; if (m > 24 && qual > .55) { qual = Math.max(.55, qual - .15); misura() } } }
  return { N, st, sp, bersaglio, aggiorna, disegna, misura, ritmo, ferma() { ult = 0; camp = [] }, resto, gl, get W() { return W }, get H() { return H }, get qual() { return qual } };
};
window.P3 = { cl, mix, ss, fuori, inout, N, TAU, PASSO };
})();
