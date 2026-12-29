(() => {
  const { $$, calmo } = Base; if (calmo) return;
  const t = $$('.tempo'), tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.epoche', start: 'top top', end: 'bottom bottom', scrub: 1 } });
  /* la data che se ne va sale, quella nuova affiora: le foto si sciolgono una nell'altra */
  t.forEach((e, i) => {
    const d = e.querySelector('.data'), p = e.querySelector('.d2'), im = e.querySelector('img');
    if (i) { tl.to(e, { opacity: 1, duration: .5 }, i - .5).fromTo([d, p], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .4 }, i - .3); }
    if (i < t.length - 1) tl.to([d, p], { opacity: 0, y: -40, duration: .32 }, i + .4);
    tl.fromTo(im, { scale: 1.07 }, { scale: 1, duration: 1.2 }, Math.max(0, i - .5));
  });
  tl.to({}, { duration: .3 });
  gsap.fromTo('.gold figure img', { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.gold', start: 'top 72%', once: true } });
})();
