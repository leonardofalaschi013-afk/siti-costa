(() => {
  const { $, $$, calmo } = Base, piano = $('.piano'), o = $('.quante output'), link = $('#ordina'); let q = 10;
  const msg = () => { link.href = 'https://wa.me/393397470598?text=' + encodeURIComponent(`Ciao, vorrei stampare ${q} ${q === 1 ? 'copia' : 'copie'} in formato ${$('.tagli input:checked').value}. Ti mando la foto qui.`); };
  $$('.tagli input').forEach(i => i.addEventListener('change', () => { piano.style.setProperty('--w', i.dataset.w); piano.style.setProperty('--h', i.dataset.h); msg(); }));
  $$('.quante button').forEach(b => b.addEventListener('click', () => { q = Math.max(1, Math.min(200, q + +b.dataset.d)); o.textContent = q; msg(); })); msg();
  $('.mia input').addEventListener('change', e => { const f = e.target.files[0]; if (!f || !f.type.startsWith('image/')) return; const u = URL.createObjectURL(f); $$('.v').forEach(i => { i.src = u; }); });
  if (calmo) { document.documentElement.classList.add('fermo'); return; }
  const tel = innerWidth <= 760, t = $('.tel');
  gsap.set('.poi', { autoAlpha: 0 });
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.stampa', start: 'top top', end: 'bottom bottom', scrub: .5 } })
    .fromTo('.foglio', { scale: tel ? .42 : .4, rotation: 7, yPercent: 0 }, { yPercent: tel ? 62 : 74, rotation: 4, duration: .4, ease: 'power1.inOut' }, 0)
    .fromTo(t, { '--ry': '-24deg', '--rx': '13deg', '--rz': '7deg' }, { '--ry': '0deg', '--rx': '0deg', '--rz': '0deg', duration: .3 }, 0)
    .to('.giu', { autoAlpha: 0, duration: .1 }, .16).to(t, { yPercent: -165, duration: .4, ease: 'power2.in' }, .36).to('.banco h1', { yPercent: -130, duration: .3, ease: 'power1.in' }, .4)
    .to('.foglio', { yPercent: tel ? -8 : 0, scale: 1, rotation: -3, duration: .38, ease: 'power2.inOut' }, .42).to('.poi', { autoAlpha: 1, duration: .12 }, .74).to({}, { duration: .1 }, .9);
  gsap.from('.tessere', { yPercent: 60, rotation: 9, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.cinque', start: 'top 55%' } });
})();
