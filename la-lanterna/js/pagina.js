(() => {
  const { $, $$, calmo, sequenza } = Base, ora = $('.ora'), fr = $$('.frasi p'), sab = $('.sabbia'); let u = -1, k0 = -1;
  if (calmo) { document.documentElement.classList.add('fermo'); if (innerWidth > 760) $('.ferma').src = 'fotogrammi/grandi/006.webp'; $('.sabbia canvas').remove(); ora.textContent = '8 – 20'; return; }
  const dip = sequenza({ tela: $('.sabbia canvas'), cartella: 'fotogrammi', n: 19, passoTel: 1, larg: [1440, 912], tel: [548, 760] }); dip(0);
  const S = [8, 10, 12.6, 15.4, 18];
  const va = p => { const h = 8 + p * 12, min = Math.round(h * 6) * 10, t = Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0'); if (t !== u) { u = t; ora.textContent = t; } let k = 0; S.forEach((s, i) => { if (h >= s) k = i; }); if (k !== k0) { k0 = k; fr.forEach((f, i) => f.classList.toggle('si', i === k)); } dip(p * 18); };
  const o = { p: 0 };
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.giorno', start: 'top top', end: 'bottom bottom', scrub: .5 } }).to(o, { p: 1, duration: 1, onUpdate: () => va(o.p) }, 0).to(sab, { color: '#fff3dc', duration: .03 }, .84);
  gsap.fromTo('.spiaggia .g img', { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.spiaggia .g', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.tramonto .fin img', { clipPath: 'inset(0% 100% 0% 0%)', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.tramonto .fin', start: 'top 62%' } });
})();
