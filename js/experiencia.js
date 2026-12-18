/* Experiência: roda depois do js/main.js e acrescenta as camadas de movimento,
   o tema de câmera do Video Maker e o tema de código do Creator Lab. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const make = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  const root = document.documentElement;
  const gsap = window.gsap, ST = window.ScrollTrigger;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motion = !!(gsap && ST) && !reduce;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isPhone = () => matchMedia('(max-width: 760px)').matches;
  root.classList.add('v2');

  /* ---------- 1. Sai a "página caindo", entra o foco suave ---------- */
  const foco = (targets, trigger) => gsap.fromTo(targets,
    { opacity: 0, y: 18, filter: 'blur(14px)' },
    { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, ease: 'expo.out', stagger: 0.08, clearProps: 'filter,transform', scrollTrigger: { trigger, start: 'top 85%' } });
  if (motion) {
    gsap.globalTimeline.getChildren(true, true, false).forEach((t) => {
      if (!t.scrollTrigger || !t.vars || !('clipPath' in t.vars)) return;
      const targets = t.targets();
      const trigger = t.scrollTrigger.trigger;
      t.scrollTrigger.kill(); t.kill();
      gsap.set(targets, { clearProps: 'clipPath' });
      // os vídeos e as imagens dos cases ganham entradas próprias, logo abaixo
      if (targets[0] && targets[0].closest('.work, .case, .lab__item')) return;
      foco(targets, trigger);
    });
  }

  /* ---------- 2. Trabalhos: carrossel infinito e lento ---------- */
  const grid = $('[data-work]');
  const originals = $$('.work__item', grid);
  const reel = make('div', 'reel');
  const track = make('ul', 'reel__track');
  reel.append(track);
  originals.forEach((li) => track.append(li));
  for (let copy = 0; copy < 2; copy++) {
    originals.forEach((li) => {
      const c = li.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      const m = $('.media', c), om = $('.media', li), v = $('video', c);
      if (!m) return;
      m.tabIndex = -1;
      m.addEventListener('click', () => om.click());
      if (fine && v) {
        m.addEventListener('pointerenter', () => { if (!v.src) v.src = v.dataset.src; v.play().then(() => m.classList.add('is-playing')).catch(() => {}); });
        m.addEventListener('pointerleave', () => { v.pause(); m.classList.remove('is-playing'); });
      }
      track.append(c);
    });
  }
  grid.after(reel);
  reel.after(make('p', 'reel__hint', fine ? 'Passe o mouse para pausar. Clique para assistir com som.' : 'Arraste para o lado ou toque para assistir com som.'));

  let x = 0, speed = reduce ? 0 : 34, cur = speed, dragging = false, moved = 0, visible = true;
  const BASE = speed;
  const setW = () => track.scrollWidth / 3;
  const place = () => { const w = setW(); if (w) { while (x <= -w) x += w; while (x > 0) x -= w; } track.style.transform = `translate3d(${x}px,0,0)`; };
  if (fine) {
    reel.addEventListener('pointerenter', () => { speed = 0; });
    reel.addEventListener('pointerleave', () => { speed = BASE; });
  }
  let sx = 0, x0 = 0;
  reel.addEventListener('pointerdown', (e) => { dragging = true; moved = 0; sx = e.clientX; x0 = x; });
  addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const d = e.clientX - sx; moved = Math.max(moved, Math.abs(d));
    if (moved > 6) { reel.classList.add('is-drag'); x = x0 + d; place(); }
  });
  addEventListener('pointerup', () => { dragging = false; reel.classList.remove('is-drag'); });
  // arrastar não conta como clique
  track.addEventListener('click', (e) => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); moved = 0; } }, true);
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(reel);
  const tick = (dt) => {
    if (!visible) return;
    cur += (speed - cur) * 0.06;
    if (!dragging) { x -= (cur * dt) / 1000; place(); }
  };
  if (gsap) gsap.ticker.add((t, dt) => tick(dt));
  else { let last = performance.now(); const raf = (t) => { tick(t - last); last = t; requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  if (motion) foco(reel, reel);

  /* ---------- 3. Cases: as postagens saem de dentro do celular ---------- */
  // Cada case num bloco só. As postagens ficam no tamanho original dos prints (sem ampliar)
  // e, ao rolar, saem de trás do celular uma a uma até formar o mosaico ao lado.
  const emerges = [];
  $$('.case').forEach((cs) => {
    const body = $('.case__body', cs);
    const phone = $('.phone', body);
    const info = $('.case__info', cs);
    const figs = $$('.gallery figure', body);
    const card = make('div', 'cb');
    const posts = make('div', 'cb__posts');
    const MAX = isPhone() ? 5 : 6; // celular: grade de 3 com o aparelho, fecha em linhas cheias
    figs.forEach((f, i) => { f.className = 'cb__post'; if (i >= MAX) f.hidden = true; posts.append(f); });
    if (figs.length > MAX) figs[MAX - 1].dataset.more = `+${figs.length - MAX + 1}`;
    posts.style.setProperty('--cols', figs.length > 4 ? 3 : 2);
    card.append(info, phone, posts);
    cs.append(card);
    // nunca maior que o print original
    const imgs = figs.map((f) => $('img', f)).filter(Boolean);
    const tile = () => { const ws = imgs.map((im) => im.naturalWidth).filter(Boolean); if (ws.length) { posts.style.setProperty('--tile', `${Math.min(...ws)}px`); if (ST) ST.refresh(); } };
    if (!isPhone()) imgs.forEach((im) => { im.loading = 'eager'; if (im.complete) tile(); else im.addEventListener('load', tile, { once: true }); });
    const shown = figs.filter((f) => !f.hidden);
    if (!motion || !phone || !shown.length) return;
    // distância de cada postagem até o centro do celular (offsets ignoram as transformações)
    const toPhone = (f, axis) => {
      const pc = axis === 'x' ? phone.offsetLeft + phone.offsetWidth / 2 : phone.offsetTop + phone.offsetHeight / 2;
      const fc = axis === 'x' ? f.offsetLeft + f.offsetWidth / 2 : f.offsetTop + f.offsetHeight / 2;
      return pc - fc;
    };
    const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 85%', end: 'center 52%', scrub: 0.7, invalidateOnRefresh: true } });
    tl.fromTo(shown,
      { x: (i, f) => toPhone(f, 'x'), y: (i, f) => toPhone(f, 'y'), scale: 0.32, rotation: (i) => (i % 2 ? -8 : 8), opacity: 0 },
      { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, ease: 'power3.out', stagger: 0.12, duration: 1 }, 0);
    tl.fromTo(card, { '--glow': 0 }, { '--glow': 1, ease: 'none', duration: 0.6 }, 0);
    emerges.push(tl);
  });

  /* ---------- 4. Creator Lab: o site vira código ---------- */
  const lab = $('#lab');
  const labSec = $('#lab .lab');
  const CODE = [
    'const rotina = entender(negocio);',
    'const telas = desenhar(rotina, { simples: true });',
    '// cada ferramenta com endereço e responsável',
    'function avisar(prazo) {',
    '  if (prazo.vencendo) return alerta(prazo);',
    '}',
    'painel.atualizar({ sozinho: true });',
    'for (const pessoa of equipe) {',
    '  if (hoje(pessoa.aniversario)) arte.gerar(pessoa);',
    '}',
    'sistema.testar({ dados: "fictícios" });',
    'export default criarSistema(sobMedida);',
    '',
    '/* menos planilha, menos papel */',
    'const relatorio = ordens.filter(feitasNoMes);',
    'ia.ajudar({ onde: "rotina" });',
  ];
  const codeBlock = (seed) => {
    const lines = [];
    for (let i = 0; i < 46; i++) lines.push(CODE[(i * 7 + seed) % CODE.length]);
    return lines.join('\n');
  };
  // camada de código ao fundo, com profundidade
  const layers = [];
  [labSec, $('.launch')].forEach((host, h) => {
    if (!host) return;
    const bg = make('div', `codebg${h ? ' codebg--launch' : ''}`);
    bg.setAttribute('aria-hidden', 'true');
    [0, 1, 2].forEach((k) => { const pre = make('pre', `codebg__col codebg__col--${k}`); pre.textContent = codeBlock(k * 5 + h * 3); bg.append(pre); layers.push({ pre, k }); });
    host.prepend(bg);
    if (motion) layers.filter((l) => l.pre.parentNode === bg).forEach(({ pre, k }) => {
      gsap.fromTo(pre, { yPercent: 0 }, { yPercent: -(10 + k * 8), ease: 'none', scrollTrigger: { trigger: host, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });
  if (fine && motion) {
    const qs = layers.map(({ pre, k }) => gsap.quickTo(pre, 'x', { duration: 1.2, ease: 'power3' }));
    addEventListener('pointermove', (e) => { const dx = (e.clientX / innerWidth - 0.5); qs.forEach((q, i) => q(dx * -(10 + layers[i].k * 14))); }, { passive: true });
  }
  // a metamorfose: ao entrar no Lab, a barra, a linha do tempo e o cursor viram código
  if (ST) ST.create({ trigger: lab, start: 'top 55%', end: 'bottom 45%', onToggle: (s) => root.classList.toggle('in-lab', s.isActive) });

  // letras embaralham como código até formar o nome
  const GLYPHS = '{}[]<>/=+*;:_#01';
  function decode(node, dur = 900) {
    const final = node.textContent;
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const fixed = Math.floor(final.length * p);
      node.textContent = final.split('').map((ch, i) => (i < fixed || ch === ' ' ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
      if (p < 1) requestAnimationFrame(step); else node.textContent = final;
    };
    requestAnimationFrame(step);
  }

  // cada sistema nasce no terminal antes de aparecer rodando
  const items = $$('.lab__item');
  (window.SITE && SITE.lab ? SITE.lab.itens : []).forEach((p, i) => {
    const it = items[i]; if (!it) return;
    const slug = p.nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-');
    const problema = (p.frase || '').split('. ')[0].replace(/\.$/, '');
    const lines = [
      ['cmd', `~/creator-lab $ novo-sistema ${slug}`],
      ['com', `// o problema: ${problema.charAt(0).toLowerCase() + problema.slice(1)}.`],
      ['ok', 'entendendo a rotina'],
      ['ok', 'desenhando as telas'],
      ['ok', 'testando com dados fictícios'],
      ['done', 'pronto. rodando aqui embaixo ↓'],
    ];
    const term = make('div', 'term');
    term.setAttribute('aria-hidden', 'true');
    const rows = lines.map(([k, t]) => { const r = make('div', `term__row term__row--${k}`); r.dataset.t = t; term.append(r); return r; });
    const demo = $('.demo', it);
    $('.lab__demo', it).prepend(term);
    const name = $('.lab__name', it);
    const run = async () => {
      if (name) decode(name);
      for (const r of rows) {
        const t = r.dataset.t;
        r.classList.add('is-on');
        if (r.classList.contains('term__row--cmd') || r.classList.contains('term__row--com')) {
          for (let c = 1; c <= t.length; c += 2) { r.textContent = t.slice(0, c); await new Promise((ok) => setTimeout(ok, 14)); }
          r.textContent = t;
        } else {
          r.textContent = t;
          await new Promise((ok) => setTimeout(ok, 260));
        }
      }
      demo.classList.add('is-built');
    };
    if (!motion) { rows.forEach((r) => { r.textContent = r.dataset.t; r.classList.add('is-on'); }); demo.classList.add('is-built'); return; }
    demo.classList.add('is-building');
    ST.create({ trigger: it, start: 'top 72%', once: true, onEnter: run });
  });

  /* ---------- 4b. Topo: os objetos da mesa viram o menu ---------- */
  const hero = $('.hero');
  const photo = $('.hero__photo');
  const IMG = { w: 1086, h: 1448 };
  const SPOTS = [
    { at: [92, 812], href: '#video', name: 'Video Maker', sub: 'vídeos, fotos e gravações', side: 'l' },
    { at: [272, 708], href: '#lab', name: 'Creator Lab', sub: 'sistemas e sites com IA', side: 'l', lab: true },
    { at: [125, 1010], href: '#cases', name: 'Cases', sub: 'do roteiro ao resultado', side: 'l' },
    { at: [955, 1000], href: '#sobre', name: 'Sobre mim', sub: 'a história por trás', side: 'l' },
  ];
  const spots = make('nav', 'spots');
  spots.setAttribute('aria-label', 'Explore a mesa');
  spots.innerHTML = SPOTS.map((s) => `<a class="spot spot--${s.side}${s.lab ? ' spot--lab' : ''}" href="${s.href}"><span class="spot__dot"></span><span class="spot__label"><span class="spot__name">${s.name}</span><span class="spot__sub">${s.sub}</span></span></a>`).join('');
  photo.after(spots);
  const spotEls = $$('.spot', spots);
  function placeSpots() {
    const W = photo.offsetWidth, H = photo.offsetHeight, L = photo.offsetLeft, T = photo.offsetTop;
    const s = Math.max(W / IMG.w, H / IMG.h);
    const [px, py] = getComputedStyle(photo).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
    const ox = (W - IMG.w * s) * px, oy = (H - IMG.h * s) * py;
    const narrow = innerWidth <= 1024;
    const textTop = $('.hero__text').offsetTop - T;
    SPOTS.forEach((sp, i) => {
      const x = ox + sp.at[0] * s, y = oy + sp.at[1] * s;
      spotEls[i].hidden = !(x > 8 && x < W - 8 && y > 8 && y < H - 8 && !(narrow && y > textTop - 24));
      // no celular os rótulos abrem para dentro da tela
      const side = narrow && sp.side === 'l' && x < W * 0.6 ? 'r' : sp.side;
      spotEls[i].classList.toggle('spot--l', side === 'l'); spotEls[i].classList.toggle('spot--r', side === 'r');
      spotEls[i].style.left = `${L + x}px`; spotEls[i].style.top = `${T + y}px`;
    });
  }
  placeSpots();
  addEventListener('load', placeSpots);

  // faixa com o que eu faço, passando devagar no pé do topo
  const words = ['Vídeos para redes sociais', 'Fotos', 'Gravações', 'Edição', 'Sistemas com IA', 'Sites e landing pages', 'Automações'];
  const ticker = make('div', 'ticker');
  ticker.setAttribute('aria-hidden', 'true');
  const run = make('div', 'ticker__run');
  const once = words.map((w) => `<span>${w}</span><i></i>`).join('');
  run.innerHTML = once + once;
  ticker.append(run);
  const placeTicker = () => { if (innerWidth > 1024) hero.append(ticker); else hero.after(ticker); };
  placeTicker();
  const placeHero = () => { placeSpots(); placeTicker(); };

  if (motion && window.__flIntro && window.__flIntro.progress() < 1) {
    window.__flIntro.from(ticker, { opacity: 0, duration: 1.2, ease: 'power2.out' }, 3.4)
      .from(spotEls, { opacity: 0, scale: 0.6, duration: 0.8, ease: 'back.out(2)', stagger: 0.12 }, 3.6);
  }

  /* ---------- 4c. Video Maker: o site vira câmera ---------- */
  // Como o Lab vira código, o Video Maker vira o visor de uma câmera gravando:
  // cantos do quadro, REC com timecode, grão de filme, claquete e película no carrossel.
  const vArea = $('#video');
  const hud = make('div', 'hud');
  hud.setAttribute('aria-hidden', 'true');
  hud.innerHTML = '<i class="hud__c hud__c--tl"></i><i class="hud__c hud__c--tr"></i><i class="hud__c hud__c--bl"></i><i class="hud__c hud__c--br"></i>'
    + '<span class="hud__rec"><b></b>REC <span class="hud__tc">00:00:00:00</span></span>'
    + '<span class="hud__fmt">4K · 24p <i class="hud__bat"></i></span>';
  const grain = make('div', 'grain');
  grain.setAttribute('aria-hidden', 'true');
  document.body.append(grain, hud);
  const tcEl = $('.hud__tc', hud);
  let recStart = 0;
  const pad = (n) => String(n).padStart(2, '0');
  const tcTick = () => {
    if (!root.classList.contains('in-video')) return;
    const s = (performance.now() - recStart) / 1000;
    tcEl.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(Math.floor(s) % 60)}:${pad(Math.floor(s * 24) % 24)}`;
  };
  if (gsap) gsap.ticker.add(tcTick); else setInterval(tcTick, 42);
  if (ST) {
    ST.create({ trigger: vArea, start: 'top 55%', end: 'bottom 45%', onToggle: (s) => { root.classList.toggle('in-video', s.isActive); if (s.isActive) recStart = performance.now(); } });
    // com a barra de cases presa no topo, o quadro desce para não cobrir os nomes
    ST.create({ trigger: '#cases', start: 'top 70px', end: 'bottom top', onToggle: (s) => hud.classList.toggle('is-low', s.isActive) });
  }

  // claquete na abertura do Video Maker
  const chHead = $('#video .chapter__head');
  if (chHead) {
    const slate = make('div', 'slate', '<span class="slate__arm"></span><span class="slate__board"><span>CENA 01</span><span>VIDEO MAKER</span><span>TAKE 1</span></span>');
    slate.setAttribute('aria-hidden', 'true');
    chHead.prepend(slate);
    if (motion) gsap.fromTo($('.slate__arm', slate), { rotation: -24 }, { rotation: 0, duration: 0.35, ease: 'power4.in', scrollTrigger: { trigger: slate, start: 'top 80%' }, delay: 0.5 });
  }
  // cada case vira uma cena
  $$('.cb').forEach((card, i) => {
    const tag = make('span', 'cb__scene', `<b></b>CENA ${pad(i + 1)} · TAKE 1`);
    tag.setAttribute('aria-hidden', 'true');
    card.prepend(tag);
  });

  /* ---------- 6. Cursor vivo (só no computador) ---------- */
  if (fine && !reduce && gsap) {
    root.classList.add('has-cursor');
    const curEl = make('div', 'cur', '<div class="cur__ball"><span></span></div>');
    curEl.setAttribute('aria-hidden', 'true');
    document.body.append(curEl);
    const label = $('span', curEl);
    const qx = gsap.quickTo(curEl, 'x', { duration: 0.35, ease: 'power3' });
    const qy = gsap.quickTo(curEl, 'y', { duration: 0.35, ease: 'power3' });
    const style = document.createElement('style');
    style.textContent = 'html.has-cursor dialog, html.has-cursor dialog * { cursor: auto; } html.has-cursor dialog button { cursor: pointer; }';
    document.head.append(style);
    const magnets = new Set();
    addEventListener('pointermove', (e) => {
      qx(e.clientX); qy(e.clientY);
      const t = e.target instanceof Element ? e.target : null;
      const inDialog = !!document.querySelector('dialog[open]');
      curEl.classList.toggle('is-hidden', inDialog);
      if (!t) return;
      const media = t.closest('.media, .demo__play');
      const link = t.closest('a, button, .cb__post');
      curEl.classList.toggle('is-label', !!media);
      curEl.classList.toggle('is-link', !media && !!link);
      if (media) label.textContent = media.classList.contains('demo__play') ? 'Ver demo' : 'Assistir';
      curEl.classList.toggle('on-red', !!t.closest('.launch'));
      // botões puxam o cursor de leve, como um ímã
      const mag = t.closest('.btn, .nav__cta, .dock, .hero__news');
      magnets.forEach((m) => { if (m !== mag) { m.style.translate = '0 0'; magnets.delete(m); } });
      if (mag) {
        if (!mag.dataset.mag) { mag.dataset.mag = '1'; mag.style.transition = `${getComputedStyle(mag).transition}, translate 400ms cubic-bezier(.16,1,.3,1)`; }
        const r = mag.getBoundingClientRect();
        mag.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.22}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
        magnets.add(mag);
      }
    }, { passive: true });
    document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) curEl.classList.add('is-hidden'); });
    document.addEventListener('mouseover', () => { if (!document.querySelector('dialog[open]')) curEl.classList.remove('is-hidden'); });
  }

  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { placeHero(); if (ST) ST.refresh(); }, 200); });
})();
