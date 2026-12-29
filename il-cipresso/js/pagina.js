(() => {
  const { $, $$, calmo, sequenza } = Base;
  if (calmo) { document.documentElement.classList.add('fermo'); return; }
  const dip = sequenza({ tela: $('.olio canvas'), cartella: 'fotogrammi', n: 24, passoTel: 1, larg: [560, 891], tel: [440, 700] }), o = { f: 0 };
  gsap.to(o, { f: 23, ease: 'none', onUpdate: () => dip(o.f), scrollTrigger: { trigger: '.corsa', start: 'top 20%', end: 'bottom bottom', scrub: 1 } });
  gsap.fromTo('.filo i', { xPercent: -50, x: 0, scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.filo', start: 'top bottom', end: 'bottom 70%', scrub: true } });
  gsap.from('.barra', { clipPath: 'inset(0% 100% 0% 0%)', duration: 1.1, ease: 'expo.out', stagger: .14, scrollTrigger: { trigger: '.calen', start: 'top 78%' } });
  for (const s of ['.cielo', '.campo-largo']) gsap.fromTo(s + ' img', { yPercent: s === '.cielo' ? 0 : -10 }, { yPercent: s === '.cielo' ? -9 : 0, ease: 'none', scrollTrigger: { trigger: s, start: s === '.cielo' ? 'top top' : 'top bottom', end: 'bottom top', scrub: true } });
})();
