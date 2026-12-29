(() => {
  const { $, calmo } = Base; if (calmo) { document.documentElement.classList.add('fermo'); return; }
  const luce = (q, su, a) => gsap.fromTo(q, { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: su, start: a || 'top 90%', end: 'top 20%', scrub: true } });
  luce('.cielo .oro', '#tavola'); luce('.cielo .sera', '#sera');
  /* il sole scende dal mattino alla sera e tocca l'orizzonte dell'ultima foto */
  const r = () => $('.sole').offsetHeight;
  gsap.timeline({ scrollTrigger: { trigger: '#contenuto', start: 'top top', endTrigger: '#sera', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true } })
    .fromTo('.sole', { y: () => innerHeight * (innerWidth < 901 ? .43 : .13), x: 0, backgroundColor: '#fff6d8' }, { y: () => innerHeight * .56 - r() * .5, x: () => -innerWidth * .06, backgroundColor: '#fff0b8', ease: 'power1.in' });
  gsap.utils.toArray('.larga img').forEach(i => gsap.fromTo(i, { yPercent: 6 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: i, start: 'top bottom', end: 'bottom bottom', scrub: true } }));
})();
