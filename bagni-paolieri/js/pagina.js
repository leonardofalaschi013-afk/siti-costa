(() => {
  const { $, $$, calmo } = Base;
  const bot = $$('.posti button'), qu = $$('.quadro img'); let z = 1;
  bot.forEach((b, i) => b.addEventListener('click', () => {
    if (b.getAttribute('aria-expanded') === 'true') return;
    bot.forEach((x, k) => { x.setAttribute('aria-expanded', k === i); $('#p-' + x.dataset.k).classList.toggle('apri', k === i); });
    qu[i].style.zIndex = ++z; if (calmo) { qu.forEach((q, k) => q.classList.toggle('su', k === i)); return; }
    gsap.fromTo(qu[i], { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .9, ease: 'expo.out' });
  }));
  const sc = $('.scena'), st = $('.stampa'), co = $('.cornice'), di = $('.did1'), ta = $('.taglio'), og = $('.oggi');
  const quadro = () => { const W = sc.clientWidth, H = sc.clientHeight; return W < 900 ? { t: H * .33, r: 20, b: H * .30, l: 20, W, H } : { t: H * .09, r: W * .05, b: H * .15, l: W * .41, W, H }; };
  const posa = k => { const q = quadro(), f = 1 - k, a = { t: q.t * f, r: q.r * f, b: q.b * f, l: q.l * f }; st.style.clipPath = `inset(${a.t}px ${a.r}px ${a.b}px ${a.l}px)`; const w = k < .995 ? (q.W < 900 ? 8 : 13) * f : 0;
    Object.assign(co.style, { top: a.t - w + 'px', left: a.l - w + 'px', right: a.r - w + 'px', bottom: a.b - w + 'px', borderWidth: w + 'px', opacity: k < .995 ? 1 : 0 }); Object.assign(di.style, { left: q.l + 'px', top: q.H - q.b + 22 + 'px' }); };
  const tenda = k => { const W = sc.clientWidth, x = W * (1 - k); og.style.clipPath = `inset(0 0 0 ${x}px)`; ta.style.transform = `translateX(${x - 1.5}px)`; ta.style.opacity = k > .002 && k < .998 ? 1 : 0; };
  const o = { a: 0, b: 0 }, agg = () => { posa(o.a); tenda(o.b); }; agg(); co.style.display = 'block'; addEventListener('resize', agg);
  if (calmo) { document.documentElement.classList.add('fermo'); return; }
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.tempo', start: 'top top', end: 'bottom bottom', scrub: .7 } })
    .to(['.scena .nome', '.scena .giu', '.did1'], { autoAlpha: 0, duration: .14 }, .04).to(o, { a: 1, duration: .36, ease: 'power2.inOut', onUpdate: agg }, .02)
    .to(o, { b: 1, duration: .42, ease: 'power1.inOut', onUpdate: agg }, .38).fromTo('.scena .detto', { autoAlpha: 0 }, { autoAlpha: 1, duration: .1 }, .76).to({}, { duration: .1 });
  gsap.fromTo('.sera>img', { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.sera', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  $$('.stampe figure').forEach((f, i) => gsap.from(f, { rotation: [-3, 2.4, -1.6][i], y: 60, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: f, start: 'top 88%' } }));
})();
