(() => {
  const { $, calmo } = Base; const img = $('.ramo img');
  /* il menu diventa scuro quando sotto c'è la riva */
  const riva = $('.riva'), f = () => { const n = $('.rametto').getBoundingClientRect(); document.body.classList.toggle('sfondo-chiaro', riva.getBoundingClientRect().top < n.top + n.height * .5 + innerHeight * .2); }; addEventListener('scroll', f, { passive: true }); f();
  if (calmo) { document.documentElement.classList.add('fermo'); return; }
  const luce = (q, su, a, b) => gsap.fromTo(q, { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: su, start: a, end: b, scrub: true } });
  luce('.acqua .b', '#diretto', 'top 90%', 'bottom 60%'); luce('.acqua .c', '#passi', 'top 95%', 'top 10%');
  /* si risale: il ramo scende mentre il testo sale, dalla base fino alla punta */
  const corsa = () => Math.max(0, img.offsetHeight - innerHeight * .93);
  gsap.fromTo(img, { y: 0 }, { y: corsa, ease: 'none', scrollTrigger: { trigger: '#contenuto', start: 'top top', endTrigger: '#riva', end: 'top 55%', scrub: .5, invalidateOnRefresh: true } });
  gsap.from('.fondale h1', { yPercent: 14, autoAlpha: 0, duration: 1.1, ease: 'expo.out' });
})();
