(() => {
  const { $, $$, calmo, stretto, sequenza, pronto } = Base, P = {"tetto": [0.1284, 0.2346], "uno": [0.7733, 0.5088], "zero": [0.1788, 0.683], "terra": [0.8832, 0.8282]}, nota = $$('.nota'), tela = $('.tavola canvas'), ferma = $('.ferma');
  const tele = matchMedia('(max-width: 900px)');
  /* i righi arrivano al piano giusto della casa aperta */
  const misura = () => { if (tele.matches) return; const h = Math.min(innerHeight * .98, innerWidth * .72), w = h * 780 / 1035, x0 = innerWidth / 2 - w / 2, y0 = innerHeight - h; nota.forEach(n => { const [x, y] = P[n.dataset.k], px = x0 + x * w, s = n.classList.contains('s'), r = s ? parseFloat(getComputedStyle(n).left) : 92; n.style.top = Math.min(innerHeight - 215, y0 + y * h) + 'px'; n.style.setProperty('--l', Math.max(40, s ? px - r : document.documentElement.clientWidth - 92 - px) + 'px'); }); };
  pronto(misura);
  if (calmo) { document.documentElement.classList.add('fermo'); ferma.src = 'fotogrammi/grandi/028.webp'; tela.remove(); }
  else {
    const dip = sequenza({ tela, cartella: 'fotogrammi', n: 29, passoTel: 1, larg: [780, 1035], tel: [560, 743] }), o = { f: 0 };
    dip(0);
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.casa', start: 'top top', end: 'bottom bottom', scrub: .5 } });
    tl.to('.tavola h1', { yPercent: -150, duration: .16 }, .02).to('.sotto', { autoAlpha: 0, duration: .08 }, .02).to(o, { f: 28, duration: .62, onUpdate: () => dip(o.f) }, .06);
    gsap.set(nota, { autoAlpha: 0 }); const tel = tele.matches, t0 = tel ? [.16, .38, .6, .8] : [.3, .46, .6, .72];
    nota.forEach((n, i) => { tl.fromTo(n, { autoAlpha: 0, '--k': 0 }, { autoAlpha: 1, '--k': 1, duration: tel ? .05 : .1, ease: 'power2.out' }, t0[i]); if (tel && i < 3) tl.to(n, { autoAlpha: 0, duration: .03 }, t0[i + 1] - .03); }); tl.to({}, { duration: .1 }, .9);
    gsap.utils.toArray('.zona li').forEach((l, i) => gsap.fromTo(l, { x: (i % 2 ? 9 : -5) + 'vw' }, { x: 0, ease: 'none', scrollTrigger: { trigger: l, start: 'top 100%', end: 'top 45%', scrub: .6 } }));
    if (!tele.matches) gsap.from('.scala li', { yPercent: 100, duration: .9, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.scala ol', start: 'top 70%' } });
    const m = $('.muro'), L = m.getTotalLength(); gsap.fromTo(m, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', scrollTrigger: { trigger: '.carte svg', start: 'top 72%' } });
    gsap.from('.fine,.quota,.carte text', { autoAlpha: 0, duration: .7, delay: 1.1, scrollTrigger: { trigger: '.carte svg', start: 'top 72%' } });
  }
})();
