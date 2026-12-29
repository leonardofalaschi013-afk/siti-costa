(() => {
  const { $$, calmo } = Base; if (calmo) return;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const f = $$('.foglio[data-i]'), n = f.length, s = { v: 0 };
    /* ogni foglio gira attorno alla costola; chi sta girando passa davanti agli altri */
    const posa = () => f.forEach((e, i) => { const p = gsap.utils.clamp(0, 1, s.v - i); e.style.transform = `translateZ(${(p < .5 ? n - i : i + 1) * .6}px) rotateY(${-180 * p}deg)`; e.style.zIndex = p > 0 && p < 1 ? 50 : p < .5 ? n - i : i + 1; });
    posa();
    const tl = gsap.timeline({ defaults: { ease: 'power1.inOut' }, onUpdate: posa, scrollTrigger: { trigger: '.libro', start: 'top top', end: 'bottom bottom', scrub: 1 } });
    tl.to({}, { duration: .25 }); f.forEach((_, i) => tl.to(s, { v: i + 1, duration: 1 }).to({}, { duration: .3 }));
    tl.to('.cenni', { opacity: 0, duration: .3 }, .3);
    return () => f.forEach(e => e.style.transform = '');
  });
})();
