(() => {
  const { $, calmo } = Base, c = $('.conta'), n = $('.cifra'), u = $('.unita');
  if (calmo) { document.documentElement.classList.add('fermo'); return; }
  const mm = gsap.matchMedia(), mare = $('#mare'), porta = $('#porta');
  /* i metri scendono da 100 a 0 tra la porta e il mare */
  const metri = () => { const a = porta.offsetHeight * .5, b = mare.offsetTop - innerHeight * .12, p = Math.min(1, Math.max(0, (scrollY - a) / (b - a))); n.textContent = Math.round(100 * (1 - p)); };
  addEventListener('scroll', metri, { passive: true });
  mm.add('(min-width: 901px)', () => {
    gsap.timeline({ scrollTrigger: { trigger: porta, start: 'top top', end: 'bottom 30%', scrub: 1 } }).fromTo(c, { scale: 1, y: 0 }, { scale: () => Math.min(innerWidth * .115 / c.offsetWidth, .32), y: -46, ease: 'power2.inOut' }).fromTo(u, { opacity: 0 }, { opacity: 1, duration: .2 }, .4);
    gsap.set(u, { fontSize: () => 19 / Math.min(innerWidth * .115 / c.offsetWidth, .32), top: '100%', marginTop: '.45em' });
  });
  mm.add('(max-width: 900px)', () => {
    /* su telefono il numero va in alto, dentro una striscia */
    const fine = () => 34 / n.offsetHeight;
    gsap.set(u, { fontSize: () => 17 / fine(), top: '50%', left: '100%', marginLeft: '.9em', yPercent: -50 });
    gsap.timeline({ scrollTrigger: { trigger: porta, start: 'top top', end: 'bottom 40%', scrub: true, invalidateOnRefresh: true, onUpdate: s => $('.targa').classList.toggle('su', s.progress > .93) } })
      .fromTo(c, { scale: 1, y: () => -n.offsetHeight, yPercent: 0, color: '#17294d' }, { scale: fine, y: () => 11 - c.offsetTop, ease: 'none' }).to(c, { color: '#fff', duration: .06 }, .47).fromTo(u, { opacity: 0 }, { opacity: 1, duration: .06 }, .46);
  });
  ScrollTrigger.matchMedia && mm.add('(min-width: 901px)', () => { ScrollTrigger.create({ trigger: mare, start: 'top 88%', end: () => ScrollTrigger.maxScroll(window) + 200, toggleClass: { targets: c, className: 'chiaro' } }); ScrollTrigger.create({ trigger: '#camere', start: 'top 88%', end: 'bottom 88%', toggleClass: { targets: c, className: 'chiaro' } }); });
})();
