(() => {
  const { $, $$, calmo, sequenza } = Base, n = 97;
  if (calmo) return;
  const dip = sequenza({ tela: $('.fiore canvas'), cartella: 'fotogrammi', n, larg: [760, 1080], tel: [720, 720] }), s = { f: 0 };
  gsap.to(s, { f: n - 1, ease: 'none', scrollTrigger: { trigger: '.colonna', start: 'top top', end: 'bottom 96%', scrub: 1 }, onUpdate: () => dip(s.f) });
  /* l'etichetta oscilla una volta sola, appena si apre la pagina */
  gsap.fromTo('.etichetta', { rotation: 7 }, { rotation: 0, duration: 2.6, ease: 'elastic.out(1,.32)' });
  $$('.ordina li').forEach(l => gsap.fromTo(l, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: l, start: 'top 88%', once: true } }));
})();
