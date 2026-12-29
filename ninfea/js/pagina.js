(() => {
  const { $, $$, calmo } = Base, g = String(new Date().getDay()); const r = $$('.passa tr').find(t => t.dataset.g.includes(g)); r && r.classList.add('oggi');
  if (calmo) { document.documentElement.classList.add('fermo'); return; }
  gsap.fromTo('.apre .mano', { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 1.9, ease: 'power2.inOut' });
  gsap.to('.apre .stende', { xPercent: 6, rotation: -3, ease: 'none', scrollTrigger: { trigger: '.apre', start: 'top top', end: 'bottom top', scrub: .6 } });
  $$('.voci article').forEach(a => {
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: a.querySelector('.pasta'), start: 'top 88%', end: 'top 26%', scrub: .7 } })
      .fromTo(a.querySelector('.mano'), { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 1 }, 0).fromTo(a.querySelector('h3'), { clipPath: 'inset(-10% 100% -20% 0%)' }, { clipPath: 'inset(-10% -5% -20% 0%)', duration: .56 }, .4);
  });
})();
