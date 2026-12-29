(() => {
  const { $, $$, calmo, stretto } = Base;
  /* camere per colore */
  const sez = $('.camere');
  $$('.colori button').forEach(b => b.addEventListener('click', () => {
    $$('.colori button').forEach(x => x.setAttribute('aria-pressed', x === b)); sez.style.setProperty('--c1', b.dataset.c);
    $('#cNome').textContent = b.dataset.nome; $('#cTesto').textContent = b.dataset.testo; $('#cPrezzo').textContent = b.dataset.prezzo;
    const t = b.dataset.nome.split(' ')[0]; Base.scegli(t);
  }));
  /* prima e dopo */
  const cu = $('.cursore'); $('input', cu).addEventListener('input', e => cu.style.setProperty('--v', e.target.value + '%'));
  /* targhetta: esce quando la porta è aperta, si ritira sul modulo */
  const targa = $('[data-targa]'), porta = $('.porta'), arr = $('.arrivi');
  const f = () => targa.classList.toggle('su', porta.getBoundingClientRect().bottom < innerHeight * .42 && $('.piede').getBoundingClientRect().top > innerHeight); addEventListener('scroll', f, { passive: true }); f();
  if (calmo) { document.documentElement.classList.add('fermo'); return; }
  /* la chiave gira, la porta si apre, si entra nella fotografia */
  const N = 26, tela = $('.vano canvas'), ctx = tela.getContext('2d'), pic = innerWidth < 901, dir = 'img/porta/' + (pic ? 'piccoli/' : 'grandi/'), passo = pic ? 2 : 1, foto = []; let ora = 0, ult = -1;
  if (pic) { tela.width = 620; tela.height = 800; }
  const vicino = i => { for (let d = 0; d < N; d++) { if (foto[i - d]) return i - d; if (foto[i + d]) return i + d; } return -1; };
  const dip = () => { const i = vicino(Math.round(ora)); if (i < 0 || i === ult) return; ult = i; ctx.clearRect(0, 0, tela.width, tela.height); ctx.drawImage(foto[i], 0, 0, tela.width, tela.height); if (!tela.classList.contains('pronta')) { tela.classList.add('pronta'); $('.soglia').style.visibility = 'hidden'; } };
  const carica = () => { const o = []; for (const s of [8, 4, 2, 1]) for (let i = 0; i < N; i += s) if (!o.includes(i) && (i % passo === 0)) o.push(i); o.push(N - 1); let k = 0; const av = () => { while (k < 5 && o.length) { const i = o.shift(), im = new Image(); k++; im.src = dir + String(i).padStart(3, '0') + '.webp'; im.decode().then(() => { foto[i] = im; ult = -1; dip(); }, () => {}).then(() => { k--; av(); }); } }; av(); };
  document.readyState === 'complete' ? carica() : addEventListener('load', carica);
  /* sul telefono si inquadra la serratura: il punto in cui passa il vano resta sempre visibile */
  const mira = () => { if (!pic) return; tela.style.objectPosition = '64% 50%'; $('.soglia').style.objectPosition = '67% 50%'; };
  mira();
  const st = { f: 0 };
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.porta', start: 'top top', end: 'bottom bottom', scrub: .6 } })
    .to(st, { f: N - 1, duration: .62, onUpdate: () => { ora = st.f; dip(); } }, 0)
    .to('.detto', { autoAlpha: 0, y: -40, duration: .16, ease: 'power1.in' }, .12)
    .fromTo('.stanza img', { scale: 1.16 }, { scale: 1, duration: .8 }, .15)
    .to(tela, { scale: pic ? 3.4 : 6, duration: .3, ease: 'power2.in' }, .56)
    .to(tela, { autoAlpha: 0, duration: .06 }, .82)
    .fromTo('.dentro', { autoAlpha: 0 }, { autoAlpha: 1, duration: .1 }, .8);
  gsap.from('.banco', { scaleX: 0, ease: 'power3.out', duration: 1.1, scrollTrigger: { trigger: '.righello', start: 'top 82%' } });
})();
