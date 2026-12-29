(() => {
  const { $, calmo } = Base, d = $('.disco'), b = $('.buco'), pal = $('.palco');
  const posa = () => { gsap.set(d, { clearProps: 'transform' }); const r = b.getBoundingClientRect(), p = pal.getBoundingClientRect(); Object.assign(d.style, { width: r.width + 'px', height: r.width + 'px', left: r.left - p.left + 'px', top: r.top - p.top + r.height - r.width + r.width * .02 + 'px' }); };
  if (calmo) { document.documentElement.classList.add('fermo'); posa(); addEventListener('resize', posa); document.fonts.ready.then(posa); return; }
  let tl; const monta = () => {
    tl && (tl.scrollTrigger.kill(), tl.kill()); gsap.set(['.palco h1 span', '.palco .sotto', '.veduta', '.detto', d], { clearProps: 'all' }); posa();
    const w = d.offsetWidth, W = innerWidth, H = pal.offsetHeight, s = Math.min(W * .74, H * .74) / w, R = Math.hypot(W, H) / 2 + 20, D0 = w * s / 2;
    tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.scena', start: 'top top', end: 'bottom bottom', scrub: .7 } });
    const al = $('.palco h1').children;
    tl.to('.sotto', { autoAlpha: 0, duration: .1 }, 0).to(al[0], { x: -W * .75, duration: .34, ease: 'power2.in' }, .02).to([al[2], al[3]], { x: W * .95, duration: .34, ease: 'power2.in' }, .02)
      .to(d, { x: W / 2 - (d.offsetLeft + w / 2), y: H / 2 - (d.offsetTop + w / 2), scale: s, rotation: 200, duration: .46, ease: 'power1.inOut' }, .02)
      .fromTo('.veduta', { clipPath: 'circle(0px at 50% 50%)' }, { clipPath: `circle(${D0 * .9}px at 50% 50%)`, duration: .01 }, .47)
      .to(d, { autoAlpha: 0, rotation: 236, scale: s * 1.16, duration: .14 }, .5)
      .to('.veduta', { clipPath: `circle(${R}px at 50% 50%)`, duration: .26, ease: 'power1.in' }, .54)
      .fromTo('.detto', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: .1, ease: 'power2.out' }, .8).to({}, { duration: .08 });
  };
  document.fonts.ready.then(monta); let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw) { lw = innerWidth; monta(); } });
  gsap.to('.vasca img', { rotation: 18, scale: 1.16, ease: 'none', scrollTrigger: { trigger: '.acqua', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.to('.gira img', { rotation: 540, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });
})();
