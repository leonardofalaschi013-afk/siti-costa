(() => {
  const { $, calmo } = Base; if (calmo) { document.documentElement.classList.add('fermo'); return; }
  const n = $('.nastro'), p = $('.pellicola');
  gsap.matchMedia().add('(min-width: 901px)', () => {
    /* il nastro scorre di lato quanto è lungo: un pixel di rotella, un pixel di costa */
    const corsa = () => p.scrollWidth - innerWidth, alto = () => n.style.height = corsa() * .92 + innerHeight + 'px';
    alto(); ScrollTrigger.addEventListener('refreshInit', alto);
    gsap.to(p, { x: () => -corsa(), ease: 'none', scrollTrigger: { trigger: n, start: 'top top', end: 'bottom bottom', scrub: .6, invalidateOnRefresh: true } });
    return () => { ScrollTrigger.removeEventListener('refreshInit', alto); n.style.height = ''; };
  });
  Base.pronto(() => ScrollTrigger.refresh());
})();
