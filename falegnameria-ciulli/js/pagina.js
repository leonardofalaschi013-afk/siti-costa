/* Falegnameria Ciulli. Nessun file caricato con fetch: si apre anche con doppio clic. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stretto = matchMedia('(max-width: 760px)');
  const tocco = matchMedia('(pointer: coarse)').matches;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const virgola = (n, d = 0) => n.toFixed(d).replace('.', ',');

  /* scorrimento leggero, solo con mouse o trackpad */
  let lenis;
  if (!calmo && !tocco) {
    lenis = new Lenis({ lerp: .16, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const vai = (el, y) => lenis ? lenis.scrollTo(y ?? el, { duration: 1, onComplete: () => {} }) : (y != null ? scrollTo({ top: y }) : el.scrollIntoView());
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const el = $(a.getAttribute('href')); if (!el) return;
    e.preventDefault(); vai(el, el.id === 'inizio' ? 0 : null);
    if (a.classList.contains('salta') || a.dataset.lavoro) { const f = a.dataset.lavoro ? $('#nome') : el; if (!a.dataset.lavoro) el.tabIndex = -1; f.focus({ preventScroll: true }); }
  }));

  /* quota del titolo: la larghezza vera della scritta, in centimetri */
  const su = $('#su'), largo = $('#largo');
  const quota = () => { largo.textContent = virgola(su.getBoundingClientRect().width / (96 / 2.54), 1) + ' cm'; };
  quota(); document.fonts && document.fonts.ready.then(quota);

  /* metro */
  const metro = $('.metro'), segno = $('.segno'), numero = $('.segno b'), voci = $$('.metro a');
  let alto = 1, soglie = [];
  const misuraMetro = () => {
    alto = document.documentElement.scrollHeight - innerHeight;
    soglie = voci.map(a => a.hash === '#inizio' ? 0 : $(a.hash).getBoundingClientRect().top + scrollY);
    const h = voci.map(a => a.offsetHeight / innerHeight * 100), p = soglie.map(s => Math.min(1, s / alto) * 100);
    let sotto = 100; for (let i = voci.length - 1; i >= 0; i--) { p[i] = Math.min(p[i], sotto - h[i]); sotto = p[i] - .8; }
    voci.forEach((a, i) => a.style.setProperty('--p', Math.max(p[i], i * 9)));
    segna();
  };
  const segna = () => {
    const k = Math.max(0, Math.min(1, scrollY / alto));
    segno.style.setProperty('--y', k * (innerHeight - 24) + 10 + 'px'); segno.style.setProperty('--x', k * (innerWidth - 3) + 'px'); segno.style.setProperty('--k', k);
    numero.textContent = Math.round(k * 200);
    let q = 0; soglie.forEach((s, i) => { if (scrollY >= s - innerHeight * .4) q = i; });
    voci.forEach((a, i) => i === q ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    const contatti = soglie[soglie.length - 1];
    fisso.classList.toggle('su', scrollY > innerHeight * 1.3 && (scrollY < contatti - innerHeight * .6));
  };
  const fisso = $('.fisso');
  addEventListener('scroll', segna, { passive: true });

  /* pannello: la venatura continua da un pezzo all'altro */
  const pannello = $('.pannello'), pezzi = $$('.p');
  const vena = () => {
    const r = pannello.getBoundingClientRect(), s = stretto.matches ? 2.2 : 1;
    pezzi.forEach(p => { p.style.setProperty('--pw', r.width * s + 'px'); p.style.setProperty('--ph', r.height + 'px'); p.style.setProperty('--px', -p.offsetLeft + pannello.offsetLeft + 'px'); p.style.setProperty('--py', -p.offsetTop + pannello.offsetTop + 'px'); });
  };

  /* quote sul pezzo in 3D: stessa proiezione usata per disegnarlo */
  const PR = { o: [.10626, .77043], x: [.09919, -.04134], y: [0, -.10703], z: [.06037, .06792] };
  const pt = (x, y, z) => [(PR.o[0] + x * PR.x[0] + y * PR.y[0] + z * PR.z[0]) * 1100, (PR.o[1] + x * PR.x[1] + y * PR.y[1] + z * PR.z[1]) * 958];
  const q3 = $('#quote3d');
  const tacca = ([x, y]) => `M${x - 9} ${y + 9}L${x + 9} ${y - 9}`;
  const quote3d = u => {
    const a = pt(0, 0, 2.75), b = pt(6.4, 0, 2.75), c = pt(6.95, 0, 2.2), d = pt(6.95, 2.38, 2.2), g = 1.5 * (1 - u), e = pt(6.95, 2.38 + g, 2.2);
    const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], ab = m(a, b), cd = m(c, d), de = m(d, e);
    const s = stretto.matches, lato = (m, t) => s ? `<text transform="translate(${m[0] - 16} ${m[1]}) rotate(-90)" text-anchor="middle">${t}</text>` : `<text x="${m[0] + 16}" y="${m[1] + 12}">${t}</text>`;
    q3.innerHTML = `<path d="M${a}L${b}M${c}L${e}${tacca(a)}${tacca(b)}${tacca(c)}${tacca(d)}${g > .02 ? tacca(e) : ''}"/>
      <text x="${ab[0] + 14}" y="${ab[1] + (stretto.matches ? 62 : 46)}" text-anchor="middle" transform="rotate(-20 ${ab[0]} ${ab[1] + 30})">64 cm</text>
      ${lato(cd, '24 cm')}${g > (s ? 1.42 : .12) ? lato(de, virgola(g * 10, s ? 0 : 1) + ' cm') : ''}`;
  };
  quote3d(calmo ? 1 : 0);

  /* fotogrammi disegnati sul canvas */
  const tela = $('#tela'), ctx = tela.getContext('2d'), N = 90, pezzo = $('#pezzo');
  const piccolo = stretto.matches, passo = piccolo ? 2 : 1, cartella = piccolo ? 'piccoli' : 'grandi';
  const foto = new Array(N); let ora = 0, ultimo = -1;
  if (piccolo) { tela.width = 720; tela.height = 627; }
  const vicino = i => { for (let d = 0; d < N; d++) { if (foto[i - d]) return i - d; if (foto[i + d]) return i + d; } return -1; };
  const dipingi = () => { const i = vicino(Math.round(ora)); if (i < 0 || i === ultimo) return; ultimo = i; ctx.clearRect(0, 0, tela.width, tela.height); ctx.drawImage(foto[i], 0, 0, tela.width, tela.height); pezzo.classList.add('pronto'); };
  const carica = () => {
    const ordine = [], visti = new Set(), nome = i => i === N - 1 ? i : i - i % passo;
    for (const p of [0, N - 1]) { ordine.push(p); visti.add(p); }
    for (const s of [16, 8, 4, 2, 1]) for (let i = 0; i < N; i += s) { const j = nome(i); if (!visti.has(j)) { visti.add(j); ordine.push(j); } }
    let inCorso = 0; const avanti = () => { while (inCorso < 6 && ordine.length) { const i = ordine.shift(), im = new Image(); inCorso++;
      const fatto = ok => { inCorso--; if (ok) { foto[i] = im; if (Math.abs(i - ora) < 17) { ultimo = -1; dipingi(); } } avanti(); };
      im.src = `fotogrammi/${cartella}/${String(i).padStart(3, '0')}.webp`; im.decode().then(() => fatto(1), () => fatto(0)); } };
    avanti();
  };

  if (!calmo) {
    let partito = 0; const parti = () => { if (!partito) { partito = 1; carica(); } };
    addEventListener('scroll', parti, { once: true, passive: true }); addEventListener('pointermove', parti, { once: true });
    if (document.readyState === 'complete') setTimeout(parti, 600); else addEventListener('load', () => setTimeout(parti, 600));

    gsap.from('.quota i', { scaleX: 0, duration: 1.1, ease: 'expo.out' });

    /* il momento centrale: i due legni si chiudono con lo scorrimento */
    const mm = gsap.matchMedia();
    mm.add({ largo: '(min-width: 761px)', stretto: '(max-width: 760px)' }, c => {
      const L = c.conditions.largo, stato = { f: 0 };
      const righe = SplitText.create('.chiusura h2', { type: 'lines', mask: 'lines' });
      gsap.set('.chiusura', { visibility: 'visible' }); gsap.set('.quote3d', { opacity: 0 }); gsap.set('.chiusura .sotto', { autoAlpha: 0 });
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.banco', start: 'top top', end: 'bottom bottom', scrub: 1 } });
      tl.to('.titolo', { y: L ? () => -($('.titolo').offsetTop + $('.titolo').offsetHeight + 30) : -60, autoAlpha: L ? 1 : 0, duration: .26, ease: 'power1.in' }, 0)
        .to('.frase', { autoAlpha: 0, y: -30, duration: .16 }, 0)
        .to('.pezzo', L ? { scale: 1.06, xPercent: -3, yPercent: -7, duration: .5, ease: 'power1.inOut' } : { yPercent: -4, scale: 1.02, duration: .5 }, 0)
        .to('.quote3d', { opacity: 1, duration: .12 }, .16)
        .to(stato, { f: N - 1, duration: .62, ease: 'power1.inOut', onUpdate: () => { ora = stato.f; dipingi(); quote3d(ora / (N - 1)); } }, .08)
        .fromTo(righe.lines, { yPercent: 105 }, { yPercent: 0, duration: .2, stagger: .06, ease: 'power3.out' }, L ? .26 : .3)
        .to('.chiusura .sotto', { autoAlpha: 1, duration: .1 }, .56)
        .to({}, { duration: .1 }, .9);
      return () => righe.revert();
    });

    /* i tagli si aprono: prima il pannello è intero */
    const chiudi = p => { const r = pannello.getBoundingClientRect(), q = p.getBoundingClientRect(); return { x: ((r.left + r.width / 2) - (q.left + q.width / 2)) * .028, y: ((r.top + r.height / 2) - (q.top + q.height / 2)) * (stretto.matches ? .02 : .034) }; };
    gsap.from(pezzi, { x: (i, p) => chiudi(p).x, y: (i, p) => chiudi(p).y, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: pannello, start: 'top 55%', once: true } });

    /* il metro si distende */
    gsap.from('.passi ol', { '--a': '13deg', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.passi ol', start: 'top 82%', once: true } });
  }

  /* l'armadio che si adatta alla parete */
  const parete = $('#parete'), rl = $('#rl'), ra = $('#ra');
  const armadio = () => {
    const l = +rl.value, a = +ra.value, k = 1.8, base = 596, w = l * k, h = a * k, x0 = 46 + (720 - w) / 2, y0 = base - h, ante = 2 * Math.max(1, Math.round(l / 104)), z = 13, sopra = a > 230 ? 62 : 0, b = 11;
    const legno = (x, y, w, h, i) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" overflow="hidden"><image href="img/rovere.webp" width="700" height="700" transform="translate(${-(i * 137 % 380)} 0) rotate(90 350 350)" preserveAspectRatio="none"/><path d="M0 0H${w}M0 0V${h}" stroke="#fff" stroke-opacity=".38" stroke-width="5"/><path d="M0 ${h}H${w}V0" fill="none" stroke="#2a190d" stroke-opacity=".34" stroke-width="5"/></svg>`;
    const p = (w - b * 2) / ante, y1 = y0 + b, y2 = base - z - 4, s = [];
    for (let i = 0; i < ante; i++) { const x = x0 + b + i * p; if (sopra) s.push(legno(x + 1.5, y1, p - 3, sopra, i + 3));
      const t = sopra ? y1 + sopra + 4 : y1; s.push(legno(x + 1.5, t, p - 3, y2 - t, i));
      const m = i % 2 ? x + 13 : x + p - 13; s.push(`<path d="M${m} ${t + (y2 - t) * .45}v52" stroke="#2a190d" stroke-width="5" stroke-linecap="round"/>`); }
    parete.innerHTML = `<defs><linearGradient id="om" x1="0" x2="1"><stop stop-color="#2a190d" stop-opacity=".34"/><stop offset="1" stop-color="#2a190d" stop-opacity="0"/></linearGradient><linearGradient id="ob" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#2a190d" stop-opacity=".4"/><stop offset="1" stop-color="#2a190d" stop-opacity="0"/></linearGradient></defs>
      <rect x="${stretto.matches ? -200 : 0}" y="${base}" width="3000" height="64" fill="#e3a663"/><path d="M${x0} ${base}H${x0 + w}L${x0 + w + 44} ${base + 44}H${x0 + 44}Z" fill="url(#ob)"/>
      <path d="M${x0 + w} ${y0 + 26}L${x0 + w + 44} ${y0 + 60}V${base}H${x0 + w}Z" fill="url(#om)"/>
      <rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#4a2c17"/><path d="M${x0 + 4} ${base}V${y0 + 4}H${x0 + w - 4}V${base}" fill="none" stroke="#c08c55" stroke-width="8"/>${s.join('')}
      <g stroke="#a32a16" stroke-width="3" fill="none"><path d="M${x0} ${y0 - 24}H${x0 + w}M${x0} ${y0 - 34}v20M${x0 + w} ${y0 - 34}v20M${x0 - 24} ${y0}V${base}M${x0 - 34} ${y0}h20M${x0 - 34} ${base}h20"/></g>
      <g fill="#7f1c0b"><text x="${x0 + w / 2}" y="${y0 - 36}" text-anchor="middle">${l} cm</text><text transform="translate(${x0 - 36} ${y0 + h / 2}) rotate(-90)" text-anchor="middle">${a} cm</text></g>`;
    $('#ol').textContent = l + ' cm'; $('#oa').textContent = a + ' cm';
  };
  rl.addEventListener('input', armadio); ra.addEventListener('input', armadio); armadio();

  /* modulo */
  const modulo = $('#modulo'), msg = $('#messaggio');
  const scegli = v => { const r = $(`input[name=lavoro][value="${v}"]`); if (r) r.checked = true; $('#e-lavoro').hidden = true; };
  pezzi.forEach(p => p.addEventListener('click', () => scegli(p.dataset.lavoro)));
  $('#usa').addEventListener('click', () => { scegli('Armadio'); const riga = `Armadio, misure indicative: larghezza ${rl.value} cm, altezza ${ra.value} cm.`; msg.value = /misure indicative/.test(msg.value) ? msg.value.replace(/Armadio, misure indicative:.*?cm\.(?=\s|$)/, riga) : (msg.value ? msg.value + '\n' : '') + riga; });
  const errore = (campo, id, no) => { $('#' + id).hidden = !no; if (campo) no ? campo.setAttribute('aria-invalid', 'true') : campo.removeAttribute('aria-invalid'); return no; };
  const contattoOk = v => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v) || /^\+?[\d\s./-]{6,}$/.test(v) && v.replace(/\D/g, '').length >= 6;
  modulo.addEventListener('submit', e => {
    e.preventDefault(); const f = modulo.elements, no = [];
    if (errore(null, 'e-lavoro', !f.lavoro.value)) no.push(f.lavoro[0]);
    if (errore(f.nome, 'e-nome', !f.nome.value.trim())) no.push(f.nome);
    if (errore(f.contatto, 'e-contatto', !contattoOk(f.contatto.value.trim()))) no.push(f.contatto);
    if (errore(null, 'e-privacy', !f.privacy.checked)) no.push(f.privacy);
    const esito = $('#esito');
    if (no.length) { esito.textContent = ''; no[0].focus(); return; }
    esito.textContent = 'Questa è un\'anteprima: il modulo funziona ma non ha inviato nulla. Per parlare con la falegnameria chiama lo 0586 769034.';
  });
  modulo.addEventListener('input', e => { const t = e.target, id = 'e-' + t.name; if ($('#' + id) && !$('#' + id).hidden) errore(t.type === 'text' ? t : null, id, false); });

  const tutto = () => { quota(); vena(); misuraMetro(); };
  tutto(); addEventListener('resize', tutto); addEventListener('load', () => { tutto(); ScrollTrigger.refresh(); }); ScrollTrigger.addEventListener('refresh', misuraMetro);
})();
