/* Felipe Lima — portfólio. Lê tudo de content.js (window.SITE). */
(() => {
  'use strict';

  const SITE = window.SITE;
  if (!SITE) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isPhone = () => window.matchMedia('(max-width: 760px)').matches;
  const hasGsap = typeof window.gsap !== 'undefined';

  const get = (path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), SITE);

  const el = (tag, attrs = {}, children = []) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else node.setAttribute(k, v === true ? '' : v);
    }
    for (const c of [].concat(children)) if (c) node.append(c);
    return node;
  };
  const icon = (id) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('aria-hidden', 'true');
    const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    u.setAttribute('href', `#${id}`);
    s.append(u);
    return s;
  };

  /* ---------- Textos e links ---------- */
  $$('[data-text]').forEach((n) => { n.textContent = get(n.dataset.text) ?? ''; });
  $$('[data-year]').forEach((n) => { n.textContent = new Date().getFullYear(); });

  const c = SITE.contato;
  const waHref = `https://wa.me/${c.whatsappNumero}?text=${encodeURIComponent(c.whatsappMensagem)}`;
  $$('[data-wa]').forEach((a) => { a.href = waHref; a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-ig]').forEach((a) => { a.href = c.instagramUrl; });

  const photo = $('[data-hero-photo]');
  photo.src = SITE.pessoa.foto;
  photo.alt = SITE.pessoa.fotoAlt;

  // Menu: barra e celular.
  const linksBox = $('[data-menu-links]');
  const menuList = $('[data-menu-list]');
  const menuLink = (m) => {
    const a = el('a', { href: m.alvo, class: m.novo ? 'is-new' : null }, el('span', { text: m.rotulo }));
    if (m.novo) a.append(el('span', { class: 'new-dot', 'aria-label': 'novidade' }));
    return a;
  };
  SITE.menu.forEach((m) => {
    linksBox.append(menuLink(m));
    menuList.append(el('li', {}, menuLink(m)));
  });

  // Faixa de novidade no topo.
  const news = $('[data-news]');
  const nv = SITE.topo.novidade;
  if (news) {
    if (nv && nv.texto) news.href = nv.alvo || '#lab';
    else news.remove();
  }

  /* ---------- Mídia: vídeo (toca no hover / na rolagem) ---------- */
  const players = [];

  function media({ video, poster, imagem, label, alt, semSom }) {
    const isVideo = Boolean(video);
    const isSlot = !video && !imagem;
    const tag = isVideo ? 'button' : 'div';
    const box = el(tag, {
      class: 'media',
      type: isVideo ? 'button' : null,
      'aria-label': isVideo ? `${semSom ? 'Assistir em tela cheia' : 'Assistir com som'}: ${label}` : null,
    });
    const still = imagem || poster;
    if (still) box.append(el('img', { src: still, alt: isVideo ? '' : (alt || ''), loading: 'lazy', decoding: 'async' }));
    if (isVideo) {
      const v = el('video', { muted: true, loop: true, playsinline: true, preload: 'none', poster, 'aria-hidden': 'true' });
      v.muted = true;
      v.dataset.src = video;
      box.append(v, el('span', { class: 'media__play' }, semSom
        ? [icon('i-play'), el('span', { text: 'Ver em tela cheia' })]
        : [icon('i-sound'), el('span', { text: 'Ver com som' })]));
      players.push({ box, v });
      box.addEventListener('click', () => openPlayer({ video, poster, label, semSom }));
    } else if (isSlot || (!imagem && poster)) {
      // Quadro reservado para um vídeo que ainda vai ser enviado.
      box.append(el('span', { class: 'media__tag', text: 'Vídeo em breve' }));
    }
    return box;
  }

  function startVideo(box, v) {
    if (!v.src) v.src = v.dataset.src;
    const p = v.play();
    if (p && p.then) p.then(() => box.classList.add('is-playing')).catch(() => {});
  }
  function stopVideo(box, v) {
    v.pause();
    box.classList.remove('is-playing');
  }

  /* ---------- 2. Serviços ---------- */
  // Cada área tem os seus serviços e os seus números.
  $$('[data-services]').forEach((ul) => {
    ((SITE[ul.dataset.services] || {}).servicos || []).forEach((s) => ul.append(el('li', {}, [el('strong', { text: s.nome }), el('p', { text: s.beneficio })])));
  });
  $$('[data-results]').forEach((dl) => {
    ((SITE[dl.dataset.results] || {}).resultados || []).forEach((r) => {
      dl.append(el('div', { class: 'results__row' }, [el('dt', { text: r.numero }), el('dd', { text: r.texto })]));
    });
  });

  /* ---------- Creator Lab ---------- */
  // Cada sistema aparece numa janela com a demonstração rodando de verdade.
  // "Ver demonstração" toca um passo a passo ao vivo: um cursor usa o sistema,
  // a câmera aproxima de cada parte e a legenda explica. No fim, a pessoa explora sozinha.
  // Tudo acontece na própria janela, no computador e no celular (no celular a câmera aproxima mais).
  const DEMO_W = 1440;
  const DEMO_H = 900;
  const liveDemos = true;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const POINTER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2.5 19.5 12l-6.6 1.6 3.9 7.2-2.9 1.5-3.8-7.3L4 19.6z"/></svg>';

  // Carrega (ou recarrega) a demo e espera ficar pronta.
  function loadFrame(frame, src) {
    return new Promise((resolve) => {
      frame.addEventListener('load', () => { if (isPhone()) liteDemo(frame); resolve(); }, { once: true });
      frame.src = src;
    });
  }

  // Celular: o navegador trava (tela branca/preta ou aviso de erro) com os efeitos de vidro,
  // desfoques e animações das demos. Aqui a demo roda numa versão leve, com o mesmo conteúdo.
  function liteDemo(frame) {
    try {
      const d = frame.contentDocument;
      const w = frame.contentWindow;
      if (!d || !d.head) return;
      const st = d.createElement('style');
      st.textContent = '*,*::before,*::after{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;'
        + 'animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;}'
        + '.bg-stack,.bg-spotlight{display:none!important}';
      d.head.append(st);
      d.querySelectorAll('body *').forEach((e) => { if (/blur|drop-shadow/.test(w.getComputedStyle(e).filter)) e.style.filter = 'none'; });
    } catch (e) { /* demo de outro endereço: segue sem ajuste */ }
  }
  // só um sistema aberto por vez no celular
  const demoUnloaders = [];

  /* Motor do passo a passo. host = caixa onde a demo aparece; frame = iframe (mesmo site). */
  function runTour({ host, frame, W, H, steps, maxZoom, onEnd }) {
    const run = { off: false };
    const ui = el('div', { class: 'tour' }, [
      el('div', { class: 'tour__progress', 'aria-hidden': 'true' }, steps.filter((s) => s.legenda).map(() => el('i'))),
      el('div', { class: 'tour__ring', 'aria-hidden': 'true' }),
      el('div', { class: 'tour__cursor', 'aria-hidden': 'true' }),
      el('div', { class: 'tour__bar' }, [
        el('span', { class: 'tour__count' }),
        el('p', { class: 'tour__caption', 'aria-live': 'polite' }),
        el('button', { class: 'tour__skip', type: 'button', text: 'Pular' }),
      ]),
    ]);
    const cursor = $('.tour__cursor', ui);
    cursor.innerHTML = POINTER;
    const ring = $('.tour__ring', ui);
    const caption = $('.tour__caption', ui);
    const count = $('.tour__count', ui);
    const bars = $$('.tour__progress i', ui);
    host.append(ui);
    host.classList.add('is-touring');

    const hw = () => host.clientWidth;
    const hh = () => host.clientHeight;
    const base = () => hw() / W;
    let cam = { s: base(), tx: 0, ty: 0 };
    const setCam = (c, instant) => {
      cam = c;
      frame.style.transition = instant ? 'none' : '';
      frame.style.transform = `translate(${c.tx}px, ${c.ty}px) scale(${c.s})`;
    };
    setCam({ s: base(), tx: 0, ty: Math.min(0, (hh() - H * base()) / 2) }, true);
    cursor.style.transform = `translate(${hw() * 0.62}px, ${hh() * 0.6}px)`;

    const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
    const camFor = (r) => {
      const s0 = base();
      const s = clamp(Math.min((hw() * 0.86) / r.width, (hh() * 0.66) / r.height), s0, s0 * maxZoom);
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const tx = clamp(hw() / 2 - cx * s, hw() - W * s, 0);
      const ty = H * s <= hh() ? (hh() - H * s) / 2 : clamp(hh() * 0.44 - cy * s, hh() - H * s, 0);
      return { s, tx, ty };
    };
    const toHost = (r) => ({ x: cam.tx + r.left * cam.s, y: cam.ty + r.top * cam.s, w: r.width * cam.s, h: r.height * cam.s });

    async function step(st) {
      const win = frame.contentWindow;
      const doc = frame.contentDocument;
      if (st.acao === 'rodar') {
        try { win.eval(st.codigo); } catch (e) { /* etapa opcional */ }
        await wait(st.tempo || 400);
        return;
      }
      const target = doc && doc.querySelector(st.alvo);
      if (!target) return;
      // rola só dentro da demo (scrollIntoView rolaria a página do site junto)
      const r0 = target.getBoundingClientRect();
      if (win.getComputedStyle(target).position !== 'fixed' && !target.closest('.ov, .modal-overlay, [role=dialog]')) {
        win.scrollTo(0, Math.max(0, win.scrollY + r0.top + r0.height / 2 - win.innerHeight / 2));
      }
      await wait(260);
      if (run.off) return;
      const focus = (st.foco && doc.querySelector(st.foco)) || target; // a câmera enquadra o bloco; o cursor vai no alvo
      setCam(camFor(focus.getBoundingClientRect()));
      await wait(820);
      if (run.off) return;
      const box = toHost(target.getBoundingClientRect());
      ring.style.transform = `translate(${box.x - 6}px, ${box.y - 6}px)`;
      ring.style.width = `${box.w + 12}px`;
      ring.style.height = `${box.h + 12}px`;
      ring.classList.add('is-on');
      const px = st.acao === 'clicar' ? box.x + box.w / 2 : box.x + box.w * 0.72;
      const py = st.acao === 'clicar' ? box.y + box.h / 2 : box.y + Math.min(box.h * 0.4, 60);
      cursor.style.transform = `translate(${px}px, ${py}px)`;
      await wait(650);
      if (run.off) return;
      if (st.acao === 'clicar') {
        cursor.classList.add('is-press');
        await wait(160);
        cursor.classList.remove('is-press');
        try { target.click(); } catch (e) { /* segue o passeio */ }
      }
      await wait(st.tempo || 2400);
      ring.classList.remove('is-on');
    }

    async function play() {
      let n = 0;
      const total = bars.length;
      for (const st of steps) {
        if (run.off) return;
        if (st.legenda) {
          bars.forEach((b, i) => b.classList.toggle('is-done', i < n));
          if (bars[n]) bars[n].classList.add('is-now');
          caption.textContent = st.legenda;
          count.textContent = `${n + 1}/${total}`;
          n += 1;
        }
        await step(st);
      }
      if (!run.off) finish();
    }

    function finish() {
      if (run.off) return;
      run.off = true;
      ui.remove();
      host.classList.remove('is-touring');
      frame.style.transition = '';
      frame.style.transform = '';
      if (onEnd) onEnd();
    }
    $('.tour__skip', ui).addEventListener('click', finish);
    play();
    return { stop: finish };
  }

  // Tela final: explorar sozinho ou ver de novo.
  function endScreen(host, { onExplore, onReplay }) {
    const box = el('div', { class: 'tour-end' }, [
      el('p', { class: 'tour-end__title', text: 'Agora é com você.' }),
      el('p', { class: 'tour-end__text', text: 'O sistema está liberado: clique onde quiser.' }),
      el('div', { class: 'tour-end__actions' }, [
        el('button', { class: 'btn btn--accent', type: 'button', text: 'Explorar sozinho' }),
        el('button', { class: 'btn btn--ghost', type: 'button', text: 'Ver de novo' }),
      ]),
    ]);
    const [explore, replay] = $$('button', box);
    explore.addEventListener('click', () => { box.remove(); onExplore(); });
    replay.addEventListener('click', () => { box.remove(); onReplay(); });
    host.append(box);
    explore.focus({ preventScroll: true });
  }

  /* ---------- Tela cheia ---------- */
  const demoDlg = el('dialog', { class: 'demo-modal', 'aria-label': 'Demonstração em tela cheia' }, [
    el('div', { class: 'demo-modal__bar' }, [
      el('span', { class: 'demo-modal__title' }),
      el('span', { class: 'demo-modal__tag desc', text: 'Demonstração · dados fictícios' }),
      el('button', { class: 'demo-modal__close', type: 'button', 'aria-label': 'Fechar demonstração' }, icon('i-close')),
    ]),
    el('div', { class: 'demo-modal__stage' }),
  ]);
  document.body.append(demoDlg);
  const demoStage = $('.demo-modal__stage', demoDlg);
  let demoReturn = null;
  let modalTour = null;

  // No celular a demo roda numa largura de computador e a câmera aproxima de cada parte.
  async function modalWithTour(p) {
    const W = Math.max(1100, demoStage.clientWidth);
    const H = Math.round((W * demoStage.clientHeight) / demoStage.clientWidth);
    const frame = el('iframe', { class: 'demo-modal__frame is-staged', title: `${p.nome}, demonstração` });
    frame.style.width = `${W}px`;
    frame.style.height = `${H}px`;
    demoStage.replaceChildren(frame);
    await loadFrame(frame, p.demo);
    if (!demoDlg.open) return;
    const start = () => {
      modalTour = runTour({
        host: demoStage, frame, W, H, steps: p.tour, maxZoom: 2.6,
        onEnd: () => {
          modalTour = null;
          endScreen(demoStage, {
            onExplore: () => { frame.classList.remove('is-staged'); frame.style.width = ''; frame.style.height = ''; },
            onReplay: async () => { await loadFrame(frame, p.demo); if (demoDlg.open) start(); },
          });
        },
      });
    };
    start();
  }

  function openDemo(p, from, withTour) {
    demoReturn = from || null;
    if (isPhone()) { demoUnloaders.forEach((u) => u()); document.querySelectorAll('video').forEach((v) => v.pause()); }
    $('.demo-modal__title', demoDlg).textContent = p.nome;
    if (typeof demoDlg.showModal === 'function') demoDlg.showModal(); else demoDlg.setAttribute('open', '');
    document.body.style.overflow = 'hidden';
    if (lenis) lenis.stop();
    if (withTour && p.tour) modalWithTour(p);
    else {
      const f = el('iframe', { title: `${p.nome}, demonstração` });
      demoStage.replaceChildren(f);
      loadFrame(f, p.demo);
    }
  }
  $('.demo-modal__close', demoDlg).addEventListener('click', () => demoDlg.close());
  demoDlg.addEventListener('close', () => {
    if (demoDlg.open) return; // já foi reaberta com outra demo
    if (modalTour) { const t = modalTour; modalTour = null; t.stop(); }
    demoStage.replaceChildren();
    document.body.style.overflow = '';
    if (lenis) lenis.start();
    if (demoReturn) demoReturn.focus({ preventScroll: true });
  });

  /* ---------- Janela na página ---------- */
  function demoWindow(p) {
    // celular: a demo roda numa tela menor (metade dos pixels), mais leve para a memória de vídeo
    const W = isPhone() ? 1024 : DEMO_W;
    const H = isPhone() ? 640 : DEMO_H;
    const poster = (p.imagens || [])[0];
    const screen = el('div', { class: 'demo__screen' }, [
      poster ? el('img', { class: 'demo__poster', src: poster.src, alt: poster.alt || p.nome, loading: 'lazy', decoding: 'async', width: DEMO_W, height: DEMO_H }) : null,
    ]);
    const play = el('button', { class: 'demo__play', type: 'button' }, [
      el('span', { class: 'demo__play-label', text: 'Ver demonstração' }),
    ]);
    screen.append(play);
    const full = el('button', { class: 'demo__full', type: 'button' }, [el('span', { text: 'Tela cheia' }), el('span', { class: 'demo__full-ic', 'aria-hidden': 'true', text: '↗' })]);
    const box = el('div', { class: 'demo' }, [
      el('div', { class: 'demo__bar' }, [
        el('span', { class: 'demo__dots', 'aria-hidden': 'true' }, [el('i'), el('i'), el('i')]),
        el('span', { class: 'demo__url', text: `${p.nome.toLowerCase()} · demonstração` }),
        full,
      ]),
      screen,
    ]);
    full.addEventListener('click', () => openDemo(p, full, false));

    if (!liveDemos || !p.demo) {
      play.addEventListener('click', () => openDemo(p, play, true));
      return box;
    }

    // Computador: a demo carrega quando a janela chega perto da tela.
    let frame = null;
    let ready = null;
    let tour = null;
    const fit = () => {
      if (frame && !screen.classList.contains('is-touring')) frame.style.transform = `scale(${screen.clientWidth / W})`;
    };
    const load = () => {
      if (ready) return ready;
      frame = el('iframe', { class: 'demo__frame', title: `${p.nome}, demonstração`, tabindex: '-1', width: W, height: H });
      screen.prepend(frame);
      fit();
      ready = loadFrame(frame, p.demo).then(() => screen.classList.add('is-live'));
      return ready;
    };
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(screen);
    // Celular: cada demo é um sistema inteiro em 1440×900. Várias abertas ao mesmo tempo
    // esgotam a memória de vídeo e a tela fica branca/preta. Só carrega ao tocar e
    // descarrega quando a janela sai da tela.
    let unloading = false;
    const unload = () => {
      if (!frame) return;
      unloading = true;
      if (tour) { const t = tour; tour = null; t.stop(); }
      unloading = false;
      $$('.tour-end', screen).forEach((b) => b.remove());
      frame.remove();
      frame = null; ready = null;
      screen.classList.remove('is-live', 'is-started', 'is-active', 'is-touring');
      document.documentElement.classList.remove('demo-on');
    };
    demoUnloaders.push(unload);
    if (isPhone() && 'IntersectionObserver' in window) {
      new IntersectionObserver((en) => { if (!en[0].isIntersecting) unload(); }, { rootMargin: '150px 0px' }).observe(screen);
    } else if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((en) => {
        if (en[0].isIntersecting) { io.disconnect(); load(); }
      }, { rootMargin: '400px 0px' });
      io.observe(screen);
    } else load();

    const explore = () => {
      fit();
      screen.classList.add('is-active');
      frame.setAttribute('tabindex', '0');
      frame.focus({ preventScroll: true });
    };
    const startTour = async (reload) => {
      screen.classList.remove('is-active');
      screen.classList.add('is-started');
      if (isPhone()) document.documentElement.classList.add('demo-on');
      frame && frame.setAttribute('tabindex', '-1');
      await load();
      if (reload) await loadFrame(frame, p.demo);
      if (!p.tour) { explore(); return; }
      tour = runTour({
        host: screen, frame, W, H, steps: p.tour, maxZoom: isPhone() ? 3.4 : 1.7,
        onEnd: () => {
          tour = null;
          if (unloading || !frame) return;
          fit();
          // no celular a janela é pequena para mexer: explorar abre em tela cheia
          const onExplore = isPhone() ? () => openDemo(p, full, false) : explore;
          endScreen(screen, { onExplore, onReplay: () => startTour(true) });
        },
      });
    };
    play.addEventListener('click', () => startTour(false));
    return box;
  }

  const labList = $('[data-lab]');
  if (labList && SITE.lab) {
    SITE.lab.itens.forEach((p, i) => {
      const shots = el('div', { class: 'lab__demo' }, [
        demoWindow(p),
        el('p', { class: 'demo__hint desc', text: liveDemos
          ? 'Dados fictícios. Veja o passo a passo e depois explore o sistema à vontade.'
          : 'Dados fictícios. Toque para ver o passo a passo em tela cheia.' }),
      ]);
      labList.append(el('article', { class: 'lab__item' }, [
        el('span', { class: 'line lab__rule', 'aria-hidden': 'true' }),
        el('div', { class: 'lab__info' }, [
          el('span', { class: 'lab__num', text: String(i + 1).padStart(2, '0') }),
          el('h3', { class: 'lab__name', text: p.nome }),
          p.selo ? el('span', { class: 'lab__tag', text: p.selo }) : null,
          el('p', { class: 'lab__lead', text: p.frase }),
          el('ul', { class: 'lab__points' }, (p.pontos || []).map((t) => el('li', { text: t }))),
        ]),
        shots,
      ]));
    });
  }

  /* ---------- 3. Trabalhos ---------- */
  const workGrid = $('[data-work]');
  SITE.trabalhos.itens.forEach((it) => {
    workGrid.append(el('li', { class: 'work__item' }, el('figure', {}, [
      media({ video: it.video, poster: it.poster, label: it.cliente, semSom: it.semSom }),
      el('figcaption', { text: it.cliente }),
    ])));
  });

  /* ---------- 4. Cases (como no PDF: celular + imagens) ---------- */
  const list = $('[data-cases]');
  const caseNav = $('[data-casenav-list]');
  SITE.cases.itens.forEach((cs) => {
    caseNav.append(el('li', {}, el('a', { href: `#case-${cs.id}`, text: cs.nome })));

    const head = el('header', { class: 'case__head' }, [
      cs.logo ? el('img', { class: 'case__logo', src: cs.logo, alt: `Logo ${cs.nome}`, loading: 'lazy' }) : null,
      el('h3', { class: 'case__name', text: cs.nome }),
      el('span', { class: 'line case__rule', 'aria-hidden': 'true' }),
    ]);
    const text = cs.texto && cs.texto.length
      ? el('div', { class: 'case__text' }, cs.texto.map((t) => el('p', { text: t })))
      : el('div', { class: 'case__text' });

    const cel = cs.celular || {};
    const phone = el('div', { class: 'phone' }, media({
      video: cel.video, poster: cel.poster, imagem: cel.imagem, label: cel.legenda || cs.nome, alt: cel.legenda || cs.nome, semSom: cel.semSom,
    }));
    const gallery = el('div', { class: `gallery gallery--${cs.formato || 'grade'}`, style: cs.proporcao ? `--ratio: ${cs.proporcao.toFixed(4)}` : null },
      (cs.imagens || []).map((src, i) => el('figure', {}, el('img', { src, alt: `${cs.nome}, trabalho ${i + 1}`, loading: 'lazy', decoding: 'async' }))));

    list.append(el('article', { class: 'case', id: `case-${cs.id}` }, [
      el('span', { class: 'line case__top', 'aria-hidden': 'true' }),
      el('div', { class: 'case__body' }, [phone, gallery]),
      el('div', { class: 'case__info' }, [head, text]),
    ]));
  });

  /* ---------- Vídeos: hover no desktop, rolagem no celular ---------- */
  if (players.length) {
    if (canHover) {
      players.forEach(({ box, v }) => {
        box.addEventListener('pointerenter', () => startVideo(box, v));
        box.addEventListener('pointerleave', () => stopVideo(box, v));
        box.addEventListener('focus', () => startVideo(box, v));
        box.addEventListener('blur', () => stopVideo(box, v));
      });
    } else if (!reduceMotion && 'IntersectionObserver' in window) {
      const map = new Map(players.map((p) => [p.box, p.v]));
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          const v = map.get(en.target);
          if (en.isIntersecting && en.intersectionRatio >= 0.6) startVideo(en.target, v);
          else stopVideo(en.target, v);
        });
      }, { threshold: [0, 0.6] });
      players.forEach(({ box }) => io.observe(box));
    }
  }

  /* ---------- Player em tela cheia, com som ---------- */
  const dlg = $('[data-player]');
  const stage = $('[data-player-stage]');
  const caption = $('[data-player-caption]');
  let lastFocus = null;
  let lenis = null;

  function openPlayer({ video, poster, label, semSom }) {
    lastFocus = document.activeElement;
    players.forEach(({ box, v }) => stopVideo(box, v));
    const v = el('video', { src: video, poster, controls: true, playsinline: true, autoplay: true, preload: 'auto' });
    stage.replaceChildren(v);
    v.muted = Boolean(semSom);
    if (semSom) v.setAttribute('muted', '');
    v.play().catch(() => {});
    caption.textContent = label || '';
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    if (lenis) lenis.stop();
  }
  function closePlayer() {
    const v = $('video', stage);
    if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
    stage.replaceChildren();
    if (dlg.open) dlg.close();
  }
  $('[data-player-close]').addEventListener('click', closePlayer);
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target === stage) closePlayer(); });
  dlg.addEventListener('close', () => {
    const v = $('video', stage);
    if (v) v.pause();
    stage.replaceChildren();
    if (lenis) lenis.start();
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  });

  /* ---------- Rolagem suave ---------- */
  if (!reduceMotion && typeof window.Lenis === 'function') {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    if (hasGsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  const nav = $('[data-nav]');
  const navH = () => nav.offsetHeight;
  function goTo(hash) {
    const target = hash === '#topo' ? 0 : $(hash);
    if (target == null) return;
    const extra = target !== 0 && target.closest && target.closest('#cases') && target.id !== 'cases' ? 56 : 0;
    if (lenis) lenis.scrollTo(target, { offset: target === 0 ? 0 : -(navH() + extra) + 1, duration: 1.4 });
    else if (target === 0) window.scrollTo({ top: 0 });
    else target.scrollIntoView();
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const hash = a.getAttribute('href');
    if (hash.length < 2) return;
    e.preventDefault();
    if (!menu.hidden) toggleMenu(false);
    goTo(hash);
  });

  /* ---------- Menu do celular ---------- */
  const menu = $('[data-menu]');
  const toggle = $('[data-menu-toggle]');
  function toggleMenu(open) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Fechar' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
    if (lenis) (open ? lenis.stop() : lenis.start());
    if (open && hasGsap && !reduceMotion) {
      gsap.fromTo($$('.menu__list li', menu), { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: 'expo.out' });
    }
    if (open) $('a', menu).focus({ preventScroll: true });
  }
  toggle.addEventListener('click', () => toggleMenu(menu.hidden));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { toggleMenu(false); toggle.focus(); } });

  /* ---------- Barra: fundo sólido, botão fixo, seção e case ativos ---------- */
  const dock = $('[data-dock]');
  const hero = $('.hero');
  const finalSec = $('#contato');
  const launchSec = $('.launch');
  function onScroll() {
    const y = window.scrollY;
    const heroH = hero.offsetHeight;
    nav.classList.toggle('is-solid', y > heroH * 0.45);
    const fr = finalSec.getBoundingClientRect();
    dock.classList.toggle('is-on', y > heroH * 0.85 && fr.top > window.innerHeight * 0.75);
    // sobre a faixa vermelha do Creator Lab, o botão fica escuro para não sumir
    const lr = launchSec ? launchSec.getBoundingClientRect() : null;
    dock.classList.toggle('is-dark', !!lr && lr.top < window.innerHeight - 40 && lr.bottom > window.innerHeight - 90);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if ('IntersectionObserver' in window) {
    const links = $$('a', linksBox);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === `#${en.target.id}`));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['#sobre', '#video', '#lab', '#contato'].forEach((id) => { const s = $(id); if (s) io.observe(s); });

    const caseLinks = $$('a', caseNav);
    const marker = el('span', { class: 'casenav__marker', 'aria-hidden': 'true' });
    caseNav.append(marker);
    const moveMarker = (l) => {
      marker.style.width = `${l.offsetWidth}px`;
      marker.style.transform = `translateX(${l.offsetLeft}px)`;
      marker.classList.add('is-on');
    };
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        caseLinks.forEach((l) => {
          const on = l.getAttribute('href') === `#${en.target.id}`;
          l.classList.toggle('is-active', on);
          if (on) {
            moveMarker(l);
            caseNav.scrollTo({ left: l.offsetLeft - 24, behavior: 'smooth' });
          }
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    $$('.case').forEach((s) => cio.observe(s));
  }

  /* ---------- Movimento ---------- */
  const done = () => document.documentElement.classList.add('intro-done');

  if (!hasGsap || reduceMotion) {
    done();
    return;
  }

  const ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);

  // Títulos: cada palavra sobe dentro de uma máscara.
  function splitWords(node) {
    const words = node.textContent.trim().split(/\s+/);
    node.textContent = '';
    words.forEach((w, i) => {
      node.append(el('span', { class: 'word' }, el('span', { text: w })));
      if (i < words.length - 1) node.append(' ');
    });
    return $$('.word > span', node);
  }
  function splitChars(node) {
    const text = node.textContent;
    node.setAttribute('aria-label', text);
    node.textContent = '';
    [...text].forEach((ch) => node.append(el('span', { class: ch === ' ' ? 'char char--space' : 'char', 'aria-hidden': 'true', text: ch === ' ' ? ' ' : ch })));
    return $$('.char', node);
  }

  // Revelação diagonal, no ângulo das lâminas do logo.
  const CLIP_FROM = 'polygon(0% 0%, 0% 0%, -60% 100%, -60% 100%)';
  const CLIP_TO = 'polygon(0% 0%, 160% 0%, 100% 100%, -60% 100%)';

  function sectionReveals() {
    $$('.section__head .line, .chapter .wrap > .line, .case__rule, .case__top, .final__line').forEach((ln) => {
      gsap.from(ln, { scaleX: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: ln, start: 'top 90%' } });
    });
    $$('.section .h2, .final__title').forEach((h) => {
      gsap.from(splitWords(h), { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: h, start: 'top 88%' } });
    });

    gsap.from('.statement', { y: 24, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.statement', start: 'top 85%' } });
    // Abertura das áreas: número, título grande e texto.
    $$('.chapter, .launch').forEach((ch) => {
      const trig = { trigger: ch, start: 'top 75%' };
      gsap.from(splitWords($('.chapter__title, .launch__title', ch)), { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.06, scrollTrigger: trig });
      gsap.from($$('.chapter__num, .launch__meta, .chapter__body > *, .launch__body > *', ch), { y: 22, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.15, scrollTrigger: trig });
    });
    const launchMark = $('.launch__mark');
    if (launchMark) gsap.fromTo(launchMark, { yPercent: 8 }, { yPercent: -8, ease: 'none', scrollTrigger: { trigger: '.launch', start: 'top bottom', end: 'bottom top', scrub: true } });

    // Creator Lab: texto sobe, telas abrem em diagonal.
    $$('.lab__item').forEach((it) => {
      const trig = { trigger: it, start: 'top 78%' };
      gsap.from($('.lab__rule', it), { scaleX: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: trig });
      gsap.from($$('.lab__info > *', it), { y: 18, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06, scrollTrigger: trig });
      gsap.fromTo($('.demo', it), { clipPath: CLIP_FROM }, { clipPath: CLIP_TO, duration: 1.2, ease: 'expo.inOut', delay: 0.15, scrollTrigger: trig, clearProps: 'clipPath' });
    });

    // Trabalhos: os quatro vídeos abrem em diagonal, um após o outro.
    const tiles = $$('.work__item .media');
    gsap.fromTo(tiles, { clipPath: CLIP_FROM }, { clipPath: CLIP_TO, duration: 1.2, ease: 'expo.inOut', stagger: 0.09, scrollTrigger: { trigger: '.work__grid', start: 'top 85%' } });
    gsap.from('.work__item figcaption', { y: 12, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.09, delay: 0.4, scrollTrigger: { trigger: '.work__grid', start: 'top 85%' } });

    // Cada case: título, texto, celular sobe, imagens entram em sequência.
    $$('.case').forEach((cs) => {
      const trig = { trigger: cs, start: 'top 78%' };
      gsap.from($$('.case__logo, .case__name', cs), { y: 22, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06, scrollTrigger: trig });
      const ps = $$('.case__text p', cs);
      if (ps.length) gsap.from(ps, { y: 18, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, delay: 0.1, scrollTrigger: trig });
      gsap.from($('.phone', cs), { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', delay: 0.15, scrollTrigger: trig });
      gsap.fromTo($$('.gallery figure', cs), { clipPath: CLIP_FROM }, { clipPath: CLIP_TO, duration: 1.1, ease: 'expo.inOut', stagger: 0.06, delay: 0.25, scrollTrigger: trig });
    });

    $$('.results__row').forEach((row) => {
      gsap.from(row.children, { y: 22, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: row, start: 'top 88%' } });
    });

    // Final: o logo se desenha em linhas finas e depois se acende em vermelho.
    const mark = $('.final__mark');
    const traces = $$('.trace', mark);
    gsap.set(traces, { strokeDashoffset: 1 });
    gsap.timeline({ scrollTrigger: { trigger: '.final', start: 'top 70%' } })
      .to(traces, { strokeDashoffset: 0, duration: 1.8, ease: 'expo.inOut', stagger: 0.18 })
      .add(() => mark.classList.add('is-filled'), '-=0.2');
    gsap.from($$('.final__text > *:not(.final__title)'), { y: 22, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.final__text', start: 'top 80%' } });
  }

  /* ---------- Abertura (a cada carregamento) ---------- */
  // Ritmo da referência: fundo vazio → a marca é desenhada traço a traço → ganha cor
  // → voa para o canto da barra enquanto o site se revela.
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  const intro = $('.intro');
  const introMark = $('.intro__mark');
  const slabs = $$('.slab', introMark);
  const navMark = $('.nav__mark');
  const nameChars = splitChars($('.hero__name'));
  const heroBits = $$('.hero__news, .hero__lead, .hero__support, .hero__cta');

  if (lenis) lenis.stop();
  gsap.set(navMark, { opacity: 0 });

  const tl = gsap.timeline();
  window.__flIntro = tl;

  tl
    // 1. traço: cada lâmina é desenhada pela linha
    .to(slabs, { strokeDashoffset: 0, duration: 1.15, ease: 'power2.inOut', stagger: 0.28 }, 0.35)
    // 2. cor: o preenchimento surge de dentro do desenho
    .to(slabs, { fillOpacity: 1, duration: 0.7, ease: 'power1.out', stagger: 0.2 }, 1.25)
    .to(slabs, { strokeOpacity: 0, duration: 0.4 }, 2.0)
    // 3. a marca vai para o canto da barra
    .add(() => {
      // mede só o desenho (sem a margem do traço), para pousar exatamente sobre o logo da barra
      const svg = introMark.getBoundingClientRect();
      const rs = slabs.map((s) => s.getBoundingClientRect());
      const art = { left: Math.min(...rs.map((r) => r.left)), top: Math.min(...rs.map((r) => r.top)), bottom: Math.max(...rs.map((r) => r.bottom)) };
      const b = navMark.getBoundingClientRect();
      const s = b.height / (art.bottom - art.top);
      // o GSAP assume o "translate: -50% -50%" do CSS nos valores de x/y; por isso a metade da caixa entra na conta
      gsap.to(introMark, {
        x: b.left - svg.left - svg.width / 2 - (art.left - svg.left) * s,
        y: b.top - svg.top - svg.height / 2 - (art.top - svg.top) * s,
        scale: s,
        duration: 1.2,
        ease: 'power3.inOut',
        force3D: true,
        onComplete: () => {
          gsap.set(navMark, { opacity: 1 });
          gsap.set(introMark, { opacity: 0 });
          done();
        },
      });
    }, 2.3)
    // 4. o fundo da abertura sai em diagonal, no ângulo do logo
    .fromTo('.intro__bg',
      { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 190%)' },
      { clipPath: 'polygon(0% 0%, 100% 0%, 100% -90%, 0% 0%)', duration: 1.25, ease: 'expo.inOut' }, 2.35)
    // 5. o topo entra
    .from(photo, { scale: 1.06, opacity: 0, duration: 1.6, ease: 'expo.out' }, 2.75)
    .from(nameChars, { yPercent: 100, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.035 }, 2.7)
    .from(heroBits, { y: 16, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08 }, 3.2)
    .from('.nav__name, .nav__links, .nav__cta, .nav__toggle', { y: -10, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.05 }, 3.1)
    .from('.nav__line', { scaleX: 0, duration: 1.3, ease: 'expo.inOut' }, 3.0)
    .add(() => { if (lenis) lenis.start(); }, 3.5)
    .add(() => { done(); gsap.set(navMark, { opacity: 1 }); }, 3.7);

  // Clique, toque ou tecla pulam a abertura.
  const skip = () => { if (tl.progress() < 0.75) tl.progress(1); };
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((ev) => window.addEventListener(ev, skip, { once: true, passive: true }));

  sectionReveals();
  window.addEventListener('load', () => ST.refresh());
})();
