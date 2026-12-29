(() => {
  const { $, $$, calmo } = Base; if (calmo) { document.documentElement.classList.add('fermo'); return; }
  const tel = matchMedia('(max-width: 900px)').matches, p = $$('.astro polygon');
  /* le due stelle si rimpiccioliscono sopra le colonne: una diventa un più, l'altra un meno */
  const arriva = i => { const l = $('.l' + i), t = l.querySelector('h2'), a = $('.a' + i), d = tel ? 54 : Math.min(innerHeight * .15, 130), s = d / a.offsetWidth, cx = l.offsetLeft + t.offsetLeft + d / 2, cy = t.offsetTop - d * .5 - (tel ? 12 : 16);
    return { x: cx - a.offsetLeft, y: cy - a.offsetTop, scale: s }; };
  const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: { trigger: '.stelle', start: 'top top', end: 'bottom bottom', scrub: .8, invalidateOnRefresh: true } });
  tl.to('.apri', { autoAlpha: 0, duration: .16, ease: 'none' }, .02).to('.meta', { x: 0, xPercent: 0, startAt: { x: 0, xPercent: 101 }, duration: .5 }, .1);
  [1, 2].forEach(i => {
    gsap.set('.a' + i, { x: 0, y: 0, xPercent: -50, yPercent: tel ? -50 : -56 });
    tl.to('.a' + i, { x: () => arriva(i).x, y: () => arriva(i).y, yPercent: -50, scale: () => arriva(i).scale, rotation: i === 1 ? 360 : -180, color: i === 1 ? '#fff' : '#08291f', duration: .5 }, .1)
      .to(p[i - 1], { attr: { points: p[i - 1].dataset.a }, duration: .22 }, .4)
      .fromTo('.l' + i, { autoAlpha: 0 }, { autoAlpha: 1, duration: .02 }, .5)
      .from(['.l' + i + ' h2', ...$$('.l' + i + ' li')], { opacity: 0, y: 26, duration: .16, stagger: .03, ease: 'power2.out' }, .5);
  });
  tl.to({}, { duration: .14 });
})();
