(() => {
  const { $, calmo } = Base; if (calmo) return;
  const acqua = $('.acqua'), dentro = $('.dentro'), onda = $('.onda'), sopra = $('.cielo'), dopo = $('.riemersa'), pesci = $('.fondali'), sotto = $('.sottotitolo'), s = { l: 70 };
  /* s.l: altezza della linea dell'acqua, in percentuale dello schermo */
  const linea = () => { acqua.style.transform = `translateY(${Math.max(0, s.l)}%)`; dentro.style.transform = `translateY(${-Math.max(0, s.l)}%)`; onda.style.transform = `translateY(calc(${s.l}vh - 22px))`; };
  linea();
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.tuffo', start: 'top top', end: 'bottom bottom', scrub: 1 }, onUpdate: linea })
    .to(sotto, { opacity: 0, duration: .25 }, 0).to(s, { l: -4, duration: 1 }, 0)
    .fromTo(pesci, { y: 90, opacity: 0 }, { y: 0, opacity: 1, duration: .5 }, .55)
    .set(sopra, { autoAlpha: 0 }, 1.25).set(dopo, { autoAlpha: 1 }, 1.25)
    .to(pesci, { opacity: 0, y: -60, duration: .4 }, 1.7).to(s, { l: 104, duration: 1 }, 1.75).to({}, { duration: .3 });
  const tr = $('.traccia'), L = tr.getTotalLength();
  gsap.fromTo(tr, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.mappa', start: 'top 75%', once: true } });
})();
