(() => {
  const { $, $$, calmo } = Base; if (calmo) { document.documentElement.classList.add('fermo'); return; }
  const l = s => $$(s + ' .gig span'), quando = (t, start = 'top 72%') => ({ trigger: t, start });
  /* ogni parola si muove come la sua disciplina, una volta sola */
  gsap.from(l('.pesi'), { y: '-105vh', rotation: i => [-7, 5, -4, 8][i], duration: .72, ease: 'bounce.out', stagger: .19, scrollTrigger: quando('.pesi', 'top 55%') });
  gsap.fromTo('.pesi .f img', { yPercent: -9 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.pesi .f', start: 'top bottom', end: 'bottom top', scrub: true } });
  const c = gsap.timeline({ scrollTrigger: quando('.corsi h2', 'top 62%') }); for (let k = 0; k < 4; k++) c.to(l('.corsi'), { keyframes: [{ y: '-.17em', scaleY: 1.05, duration: .15, ease: 'power2.out' }, { y: 0, scaleY: .93, duration: .13, ease: 'power2.in' }, { scaleY: 1, duration: .07 }], transformOrigin: '50% 100%', stagger: { each: .105, from: k % 2 ? 'end' : 'start' } }, k * .8);
  const d = l('.danza'); gsap.to({ t: 0 }, { t: 1, ease: 'none', scrollTrigger: { trigger: '.danza h2', start: 'top bottom', end: 'bottom top', scrub: .8 }, onUpdate() { const t = this.targets()[0].t; d.forEach((e, i) => gsap.set(e, { yPercent: Math.sin(t * 7 - i * .95) * 15 * (1 - Math.abs(t - .5)), rotation: Math.cos(t * 7 - i * .95) * 6 * (1 - Math.abs(t - .5)) })); } });
  gsap.fromTo('.yoga .gig', { scale: .8, letterSpacing: '-.03em' }, { scale: 1, letterSpacing: '.03em', duration: 4, ease: 'sine.inOut', yoyo: true, repeat: 2, scrollTrigger: quando('.yoga', 'top 55%') });
  gsap.from(l('.afa'), { x: '-60vw', duration: 2.1, ease: 'steps(7)', stagger: { each: .3, from: 'end' }, scrollTrigger: quando('.afa', 'top 68%') });
})();
