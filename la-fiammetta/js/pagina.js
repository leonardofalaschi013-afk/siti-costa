(() => {
  const { $, $$, calmo, lenis } = Base, pod = $('.podere'), map = $('.mappa'), punti = $$('.punto'), RA = 2000 / 1410;
  let W, H, w, h, st = { x: .5, y: .5, z: 1 }, base, aperto = null, tl;
  const metti = () => { let x = W / 2 - st.x * w * st.z, y = H / 2 - st.y * h * st.z; x = Math.min(0, Math.max(W - w * st.z, x)); y = Math.min(0, Math.max(H - h * st.z, y)); map.style.transform = `translate3d(${x}px,${y}px,0) scale(${st.z})`;
    for (const p of punti) p.style.transform = `translate3d(${x + p.dataset.x * w * st.z}px,${y + p.dataset.y * h * st.z}px,0)`; };
  const vai = (t, d = 1.1) => { gsap.killTweensOf(st); calmo ? (Object.assign(st, t), metti()) : gsap.to(st, { ...t, duration: d, ease: 'power3.inOut', onUpdate: metti }); };
  const chiudi = (f) => { if (!aperto) return; aperto.setAttribute('aria-expanded', 'false'); $('#' + aperto.getAttribute('aria-controls')).hidden = true; if (f) aperto.focus({ preventScroll: true }); aperto = null; pod.classList.remove('dentro'); };
  for (const p of punti) p.addEventListener('click', () => { const u = aperto === p; chiudi(); if (u) return vai(base); aperto = p; p.setAttribute('aria-expanded', 'true'); pod.classList.add('dentro'); const f = $('#' + p.getAttribute('aria-controls')); f.hidden = false; f.focus({ preventScroll: true }); vai({ x: +p.dataset.x, y: +p.dataset.y + (W < 900 ? .06 : 0), z: +p.dataset.z }); });
  $$('.torna').forEach(b => b.addEventListener('click', () => { chiudi(1); vai(base); }));
  addEventListener('keydown', e => { if (e.key === 'Escape' && aperto) { chiudi(1); vai(base); } });
  const misura = () => { W = pod.clientWidth; H = pod.clientHeight; const st0 = W < 900; if (W / H > RA) { w = W; h = W / RA; } else { h = H; w = H * RA; } if (st0) { h = H * .8; w = h * RA; }
    map.style.width = w + 'px'; map.style.height = h + 'px'; base = st0 ? { x: .44, y: .62, z: H / h } : { x: .5, y: .5, z: 1.0 }; if (!aperto) Object.assign(st, base); metti(); };
  misura();
  if (calmo) { document.documentElement.classList.add('fermo'); addEventListener('resize', misura); return; }
  const FAG = $('#fagiolo path').getAttribute('d').match(/[A-Z]|-?[0-9]*[.]?[0-9]+/g), v = { s: 0 }, ver = $('.vera');
  const buco = () => { if (v.s > .995) { ver.style.clipPath = 'none'; return; } const L = Math.max(W, H * 1.35), g = (W < 900 ? W * .5 : W * .26) + v.s * L * 2.7, X = W / 2 - g * .5, Y = H / 2 - g * .74 * .5 + v.s * g * .02; let i = 0; ver.style.clipPath = `path("${FAG.map(t => /[A-Z]/.test(t) ? t : (i++ % 2 ? Y + t * g * .74 : X + t * g).toFixed(1)).join(' ')}")`; ver.style.opacity = Math.min(1, v.s * 14); };
  const monta = () => {
    tl && (tl.scrollTrigger.kill(), tl.kill()); const o = { k: 0 }, px = .4842, py = .6281;
    const giro = () => { if (o.k > 0) chiudi(); const e = o.k; st.z = base.z + (2.7 - base.z) * e; st.x = base.x + (px - base.x) * Math.min(1, e * 1.5); st.y = base.y + (py - base.y) * Math.min(1, e * 1.5); gsap.killTweensOf(st); metti(); };
    tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.viaggio', start: 'top top', end: 'bottom bottom', scrub: .6 } });
    tl.to(o, { k: 1, duration: .5, ease: 'power1.inOut', onUpdate: giro }, 0).to('.nome,.posti', { autoAlpha: 0, duration: .12 }, .04).to('.podere', { '--velo': 0, duration: .2 }, .06).to('.podere .fogli', { autoAlpha: 0, duration: .05 }, 0)
      .set('.vera', { visibility: 'visible' }, .42).fromTo(v, { s: 0 }, { s: 1, duration: .36, ease: 'power2.in', onUpdate: buco }, .42)
      .fromTo('.podere .detto', { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: .09, ease: 'power2.out' }, .82).to({}, { duration: .09 });
  };
  monta(); let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw) { lw = innerWidth; misura(); monta(); } });
  gsap.from('.bestie .fila span', { y: 70, rotation: i => (i % 2 ? 7 : -7), opacity: 0, duration: .8, ease: 'back.out(1.6)', stagger: .07, scrollTrigger: { trigger: '.bestie', start: 'top 66%' } });
  gsap.fromTo('.orto .alto img', { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.orto .alto', start: 'top bottom', end: 'bottom top', scrub: true } });
})();
