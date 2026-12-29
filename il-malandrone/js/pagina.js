(() => {
  const { $, $$, calmo } = Base, b = $('.menu button'), v = $('#voci');
  const apri = s => { v.hidden = !s; b.setAttribute('aria-expanded', s); b.textContent = s ? 'Chiudi' : 'Menù e contatti'; };
  b.addEventListener('click', () => apri(v.hidden)); v.addEventListener('click', e => e.target.closest('a') && apri(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !v.hidden) { apri(false); b.focus(); } }); document.addEventListener('click', e => !e.target.closest('.menu') && apri(false));
  if (calmo) { document.documentElement.classList.add('fermo'); return; }
  const monta = tel => {
    const da1 = tel ? 'inset(56svh 16vw 0svh 16vw round 34vw 34vw 0vw 0vw)' : 'inset(13vh 8vw 15vh 57vw round 20vw 20vw 0vw 0vw)', u = tel ? 'svh' : 'vh';
    const pieno = `inset(0${u} 0vw 0${u} 0vw round 0vw 0vw 0vw 0vw)`, piccolo = tel ? 'inset(100svh 24vw 0svh 24vw round 26vw 26vw 0vw 0vw)' : 'inset(100vh 38vw 0vh 38vw round 12vw 12vw 0vw 0vw)', mezzo = tel ? 'inset(38svh 24vw 0svh 24vw round 26vw 26vw 0vw 0vw)' : 'inset(36vh 38vw 0vh 38vw round 12vw 12vw 0vw 0vw)';
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.vista', start: 'top top', end: 'bottom bottom', scrub: .7 } });
    const targa = (q, a, z) => { tl.fromTo(q, { autoAlpha: 0, x: -60 }, { autoAlpha: 1, x: 0, duration: .05, ease: 'power2.out' }, a); if (z) tl.to(q, { autoAlpha: 0, duration: .04 }, z); };
    tl.to('.entra', { autoAlpha: 0, duration: .08 }, 0).fromTo('.a1', { clipPath: da1 }, { clipPath: pieno, duration: .24, ease: 'power1.inOut' }, 0); targa('.t1', .23, .36);
    tl.fromTo('.a2', { clipPath: piccolo }, { clipPath: mezzo, duration: .1 }, .33).to('.a2', { clipPath: pieno, duration: .18, ease: 'power1.in' }, .43); targa('.t2', .6, .7);
    tl.fromTo('.a3', { clipPath: piccolo }, { clipPath: mezzo, duration: .08 }, .68).to('.a3', { clipPath: pieno, duration: .16, ease: 'power1.in' }, .76); targa('.t3', .92); tl.to({}, { duration: .04 });
  };
  const mm = gsap.matchMedia(); mm.add('(min-width: 901px)', () => monta(false)); mm.add('(max-width: 900px)', () => monta(true));
})();
