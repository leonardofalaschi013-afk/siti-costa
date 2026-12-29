(() => {
  const { $, $$, calmo } = Base, al = $('.album');
  if (calmo) { al.classList.add('senza'); return; }
  const f = $$('.fatto'), pezzi = [['.sole'], ['.corona'], ['.onda1', '.onda2'], ['.onda3', '.fondo'], ['.cielo']];
  gsap.set(f.slice(1), { autoAlpha: 0 });
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: al, start: 'top 58px', end: 'bottom bottom', scrub: 1 } });
  f.forEach((e, i) => {
    /* ogni anno accende un pezzo di vetro */
    tl.fromTo(pezzi[i].join(','), { fillOpacity: 0 }, { fillOpacity: 1, duration: .5, stagger: .035 }, i ? i - .04 : 0);
    if (i) { tl.to(f[i - 1], { autoAlpha: 0, duration: .12 }, i - .12); tl.fromTo(e, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .2 }, i); }
  });
  tl.to({}, { duration: .4 });
})();
