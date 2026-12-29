(() => {
  const { $, $$, calmo, sequenza } = Base, n = 97;
  const dis = $('.discesa'), prof = $('.profondo'), metri = $('.metri'), num = $('.metri b'), tubo = $('.tubo');
  const via = () => { const v = dis.getBoundingClientRect().bottom < innerHeight * .8; prof.classList.toggle('via', v); metri.classList.toggle('via', v); };
  addEventListener('scroll', via, { passive: true }); via();
  if (calmo) { const f = () => { const r = dis.getBoundingClientRect(); tubo.style.setProperty('--p', Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)))); }; addEventListener('scroll', f, { passive: true }); return f(); }
  const dip = sequenza({ tela: $('.vetro canvas'), cartella: 'fotogrammi', n, larg: [1600, 900], tel: [720, 1200] });
  const s = { p: 0 };
  gsap.to(s, { p: 1, ease: 'none', scrollTrigger: { trigger: dis, start: 'top top', end: 'bottom bottom', scrub: 1 }, onUpdate: () => { dip(s.p * (n - 1)); num.textContent = (s.p < .02 ? '0' : '\u2212' + Math.round(s.p * 18)) + ' m'; tubo.style.setProperty('--p', s.p); } });
  document.fonts.ready.then(() => $$('.quota h2').forEach(h => { const t = SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'riga' }); gsap.fromTo(t.lines, { yPercent: 105 }, { yPercent: 0, duration: 1, stagger: .09, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 84%', once: true } }); }));
})();
