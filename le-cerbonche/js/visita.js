/* La visita d'apertura: volo sul casale → facciata del Granaio → dentro l'arco → luce della finestra */
(function () {
  'use strict';
  const PAPER = [252 / 255, 251 / 255, 249 / 255];
  const px = p => p.map(([x, y]) => [x / 1500, y / 1000]);
  const inP = (x, y, p) => Foto3D.inPoly(x, y, p);
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), st = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;

  /* 1. la tenuta dall'alto: terreno in prospettiva, casa e alberi come volumi */
  const casa = px([[145, 730], [258, 650], [232, 545], [222, 533], [375, 513], [410, 520], [502, 605], [527, 690], [550, 770], [455, 812], [395, 806], [145, 772]]);
  const cose = [
    [px([[118, 540], [235, 535], [262, 650], [150, 700]]), .53],
    [px([[0, 470], [60, 490], [150, 560], [175, 690], [140, 780], [100, 900], [90, 1000], [0, 1000]]), .74],
    [px([[815, 620], [870, 560], [975, 595], [975, 680], [995, 740], [960, 770], [885, 785], [830, 700]]), .675],
    [px([[505, 500], [560, 400], [620, 430], [662, 570], [650, 640], [520, 640]]), .534],
    [px([[640, 470], [760, 455], [805, 520], [800, 610], [650, 650]]), .53],
    [px([[180, 520], [260, 440], [450, 440], [480, 530], [420, 530]]), .43],
    [px([[750, 350], [900, 330], [1060, 345], [1112, 380], [1108, 470], [850, 472], [750, 470]]), .362],
    [px([[0, 320], [130, 340], [260, 270], [330, 300], [480, 310], [640, 315], [750, 350], [750, 470], [0, 470]]), .36],
    [px([[980, 760], [1040, 740], [1245, 860], [1240, 950], [1100, 860]]), .8],
    [px([[1230, 880], [1300, 825], [1500, 940], [1500, 1000], [1260, 1000]]), .9]];
  const aerea = {
    src: 'img/aerea.avif', f: 1.03, blur: 2, geo: { fn: (x, y) => {
      let d = Math.max(.03, (y - .1) / 1.03);
      if (y < .135) d = .03;
      for (const [p, z] of cose) if (inP(x, y, p)) d = Math.max(d, z);
      if (inP(x, y, casa)) d = .66 - Math.max(0, .62 - y) * .9;
      return d; } } };

  /* 2. la facciata del Granaio: muro, cielo dietro, fronde davanti (dalla maschera) */
  const tetto = [[0, .225], [.165, .165], [.345, .105], [.53, .205], [.61, .42], [.73, .475], [1, .5]];
  const lineaTetto = x => { for (let i = 1; i < tetto.length; i++) if (x <= tetto[i][0]) { const a = tetto[i - 1], b = tetto[i]; return mix(a[1], b[1], (x - a[0]) / (b[0] - a[0])); } return .5; };
  const arco = {
    src: 'img/arco.avif', mask: 'img/arco-maschera.png', f: .95, blur: 2, geo: { fn: (x, y, leaf) => {
      const w = 1 / 3; let d = w;
      if (y < lineaTetto(x) && !leaf) d = .06;
      if (y > .945) d = w * (1 + (y - .945) * 7);
      if (x > .872 && y > .5) d = Math.max(d, w * 1.2);
      if (x > .535 && x < .6 && y > .78 && y < .96) d = Math.max(d, w * 1.1);
      if (leaf) d = Math.max(d, mix(d, w * (x > .48 ? 1 + .14 * st(.62, .82, x) : x < .28 ? 1.1 : 1.05), leaf));
      return d; } } };

  /* 3. il soggiorno del Granaio: due pareti ad angolo, soffitto inclinato, cotto, stanza oltre l'arco */
  const oltre = px([[778, 712], [778, 450], [800, 390], [860, 312], [960, 240], [1060, 208], [1180, 208], [1290, 240], [1380, 300], [1482, 372], [1490, 1000], [778, 1000]]);
  const mobili = [[px([[940, 565], [990, 545], [1230, 545], [1330, 562], [1328, 780], [1270, 800], [985, 760], [940, 640]]), .275], [px([[597, 700], [640, 580], [790, 580], [797, 800], [600, 806]]), .3], [px([[290, 545], [548, 538], [548, 742], [290, 770]]), .28], [px([[0, 712], [268, 698], [264, 900], [215, 1000], [0, 1000]]), .5]];
  const sogg = {
    src: 'img/granaio-soggiorno.avif', f: .85, blur: 5, sun: [.9, .5], geo: { fn: (x, y) => {
      const X = x * 1500, Y = y * 1000, fl = (Y - 510) / 855;
      let d = X < 670 ? .2222 + (670 - X) * .0001125 : .222 + (X - 670) * .000352;
      d = Math.max(d, .3441 - 6.956e-5 * X - 2.643e-4 * Y);
      if (inP(x, y, oltre)) d = X < 1025 ? .235 - (X - 778) * .00004 : .225 + (X - 1025) * .00022;
      d = Math.max(d, fl);
      for (const [p, z] of mobili) if (inP(x, y, p)) d = Math.max(d, z);
      return d; } } };

  const sez = document.querySelector('.visita'), box = sez.querySelector('.scena'), cv = document.getElementById('visita-gl');
  const caps = [...sez.querySelectorAll('.cap')].map(e => ({ e, da: +e.dataset.da, a: +e.dataset.a }));
  const passi = [...sez.querySelectorAll('.passi span')]; let qui = -1;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const statico = () => { document.documentElement.classList.add('ferma'); document.querySelector('.scena').classList.remove('pronta'); };
  let g, S = {}, p = 0, pt = 0, mx = 0, my = 0, tx = 0, ty = 0, vis = true, last = -1, t0 = 0, intro = 0;

  function progress() { const r = sez.getBoundingClientRect(); return cl(-r.top / Math.max(1, r.height - innerHeight)); }
  function dom(v) {
    for (const c of caps) { const o = st(c.da - .04, c.da + .02, v) * (1 - st(c.a - .03, c.a + .02, v)); c.e.style.opacity = o.toFixed(3); c.e.style.visibility = o < .02 ? 'hidden' : 'visible'; c.e.style.transform = `translate3d(0,${((v - (c.da < 0 ? 0 : (c.da + c.a) / 2)) * -160).toFixed(1)}px,0)`; }
    box.style.setProperty('--velo', (1 - st(.75, .87, v)).toFixed(3));
    document.documentElement.classList.toggle('su-foto', v < .8);
    const q = v < .26 ? 0 : v < .6 ? 1 : 2; if (q !== qui) { qui = q; passi.forEach((s, i) => s.classList.toggle('qui', i === q)); }
  }
  function frame(v) {
    const P = g.asp < 1, a = P ? .55 : 1;
    g.clear();
    // 3 · soggiorno, visto prima dentro l'arco e poi a tutto schermo
    const q3 = st(.54, 1.02, v), arcCam = (() => {
      const q = st(.29, .665, v), k = q * q * (1.6 - .6 * q), dz = mix(-.1, 2.42, k);
      return { cam: [mix(mx * .05, -.692, st(0, .9, k)), mix(-my * .03, .33, st(0, .9, k)), dz], focus: P ? [mix(.42, .5, st(.2, .9, k)), .5] : [.5, .5], zoom: 1.05 };
    })();
    if (S.sogg && v > .34) {
      let place = [0, 0, 1];
      if (v < .70 && S.arco) {
        const L = g.project(S.arco, [.222, .46], arcCam), R = g.project(S.arco, [.488, .46], arcCam), T = g.project(S.arco, [.354, .297], arcCam);
        const x0 = cl(L[0], -1, 1), x1 = cl(R[0], -1, 1), y1 = cl(T[1], -1, 1), y0 = cl(L[1] - (T[1] - L[1]) * .25, -1, 1);
        const sc = Math.max((x1 - x0) / 2, (y1 - y0) / 2, .02) * 1.05; place = [(x0 + x1) / 2, (y0 + y1) / 2, sc];
        const e = st(.6, .68, v); place = [place[0] * (1 - e), place[1] * (1 - e), mix(place[2], 1, e)];
        if (L[2] < .12) place = [0, 0, 1];
      }
      const s = q3 * q3 * .55 + q3 * .45;
      g.draw(S.sogg, { cam: [.52 * 1.75 * s + mx * .06, .035 * 1.75 * s - my * .04, 1.75 * s - .05], rot: [st(.2, .95, q3) * (P ? .14 : .1), 0], focus: P ? [mix(.56, .8, st(0, .8, q3)), .5] : [.5, .5], zoom: 1.05, place, flood: st(.74, P ? 1.12 : 1.05, v), exp: mix(1.0, 1.06, q3) });
    }
    // 2 · facciata con l'arco
    if (S.arco && v > .2 && v < .72) g.draw(S.arco, { ...arcCam, portal: st(.36, .45, v), alpha: 1 - st(.6, .66, v), });
    // 1 · aerea, si scioglie dal vicino al lontano
    if (v < .345) {
      const s = st(0, .36, v) * .62 + v * .35, inn = 1 - intro;
      const cz = s - inn * .22, down = s * .42;
      g.draw(S.aerea, { cam: [-.36 * s + mx * .05 * a, .388 * cz - down * .62 + inn * .06 - my * .025, cz], rot: [0, 0], focus: P ? [mix(.255, .25, v * 3), mix(.84, .7, st(.1, .3, v))] : [.5, .3], zoom: P ? mix(1.36, 1.2, st(.08, .3, v)) : 1.05, diss: S.arco ? st(.215, .335, v) : 0 });
    }
  }
  function loop(t) {
    if (!vis) { t0 = 0; return; }
    requestAnimationFrame(loop);
    const dt = t0 ? Math.min(.05, (t - t0) / 1000) : .016; t0 = t;
    pt = progress(); const k = 1 - Math.exp(-dt * 7.5); p += (pt - p) * k; if (Math.abs(pt - p) < .0002) p = pt;
    mx += (tx - mx) * (1 - Math.exp(-dt * 3)); my += (ty - my) * (1 - Math.exp(-dt * 3));
    if (intro < 1 && S.aerea) intro = Math.min(1, intro + (1 - intro) * (1 - Math.exp(-dt * 1.6)) + .0004);
    const key = p * 1e4 + mx * 37 + my * 53 + intro * 91 + g.asp;
    if (Math.abs(key - last) > .004) { last = key; dom(p); if (S.aerea && !g.lost) frame(p); }
  }

  if (!window.Foto3D || calmo) { statico(); window.VISITA = null; return; }
  try { g = new Foto3D(cv, { paper: PAPER, dpr: innerWidth < 761 ? 2 : 1.75, grid: innerWidth < 761 ? [180, 120] : [270, 180] }); } catch (e) { statico(); return; }
  dom(progress());
  p = progress();
  g.scene(aerea).then(async s => {
    S.aerea = s; if (p > .05) intro = 1; frame(p); last = -1; box.classList.add('pronta');
    S.arco = await g.scene(arco); S.sogg = await g.scene(sogg); last = -1;
  }).catch(() => statico());
  cv.addEventListener('foto3d-perso', statico);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { g.resize(); last = -1; }, 60); });
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v && !vis) { vis = true; requestAnimationFrame(loop); } vis = v; if (!v) document.documentElement.classList.remove('su-foto'); }).observe(sez);
  requestAnimationFrame(loop);
  window.VISITA = { frame: v => { p = v; dom(v); frame(v); }, S, g };
})();
