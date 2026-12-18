'use strict';
/* =====================================================================
 * principal.js — liga tudo: tamanho do canvas, laço do jogo a 60
 * quadros por segundo (lógica fixa), botão voltar do Android e início.
 * ===================================================================== */
(function (AWL) {
  const U = AWL.util, tela = document.getElementById('tela');
  const ctx = tela.getContext('2d');
  tela.width = AWL.LARG * AWL.RES; tela.height = AWL.ALT * AWL.RES; // canvas em 4x: o jogo desenha em 480x272 lógicos, os sprites detalhados usam os pixels extras
  AWL.cena = null; // cena do canvas: partida, introdução, summon, fundo dos menus

  /* ---------- interface PC x celular ----------
   * auto: celular se o apontador principal é o dedo (ou tela de toque pequena); senão PC.
   * A escolha manual (Opções / pausa) fica guardada à parte do save. */
  const CH_MODO = 'anime-war-legacy:modoUI';
  AWL.modoEscolhido = () => { try { return localStorage.getItem(CH_MODO) || 'auto'; } catch (e) { return 'auto'; } };
  AWL.detectarModo = () => {
    const mm = (q) => window.matchMedia && matchMedia(q).matches;
    const dedo = mm('(pointer: coarse)') && !mm('(any-pointer: fine)');
    const toquePequeno = (navigator.maxTouchPoints || 0) > 0 && Math.min(innerWidth, innerHeight) < 600;
    return dedo || toquePequeno ? 'cel' : 'pc';
  };
  AWL.definirModo = (m) => { try { localStorage.setItem(CH_MODO, m); } catch (e) { /* ok */ } ajustar(); };
  function ajustar() {
    const W = innerWidth, H = innerHeight, esc = AWL.modoEscolhido();
    const modo = AWL.modoUI = esc === 'pc' || esc === 'cel' ? esc : AWL.detectarModo();
    document.body.classList.toggle('pc', modo === 'pc'); document.body.classList.toggle('cel', modo === 'cel');
    // menus/HUD: PC pensa numa tela de 1024x576 "lógicos" (1920x1080 → 1,875x; 1366x768 → 1,33x);
    // celular mantém o tamanho de toque (e cresce em tablets)
    const z = modo === 'pc' ? U.lim(Math.min(W / 1024, H / 576), 1, 4) : U.lim(Math.min(W / 840, H / 400), 1, 2.2);
    AWL.zoomUI = Math.round(z * 100) / 100;
    document.getElementById('ui').style.zoom = AWL.zoomUI;
    // canvas: escala inteira quando perde pouco espaço (pixel art nítido); senão a maior possível
    const k = Math.min(W / AWL.LARG, H / AWL.ALT), ki = Math.floor(k);
    const kk = ki >= 1 && ki / k >= 0.88 ? ki : k;
    tela.style.width = Math.floor(AWL.LARG * kk) + 'px';
    tela.style.height = Math.floor(AWL.ALT * kk) + 'px';
  }
  addEventListener('resize', ajustar); ajustar();

  let ultimo = performance.now(), acc = 0, ultimoQuadro = 0;
  const DT = 1000 / 60;
  function avancar(max) {
    const agora = performance.now();
    acc += Math.min(max * DT, agora - ultimo); ultimo = agora;
    let passos = 0;
    while (acc >= DT && passos < max) {
      AWL.entrada.atualizar();
      const c = AWL.cena;
      if (c && c.passo) c.passo();
      acc -= DT; passos++;
    }
  }
  function quadro() {
    ultimoQuadro = performance.now();
    avancar(4);
    if (AWL.cena) { ctx.setTransform(AWL.RES, 0, 0, AWL.RES, 0, 0); ctx.imageSmoothingEnabled = false; AWL.cena.desenhar(ctx); }
    requestAnimationFrame(quadro);
  }
  // segundo plano: com a janela minimizada ou escondida o navegador para de desenhar quadros;
  // aí o jogo continua andando por este relógio (sem desenhar), até a pessoa voltar.
  AWL.segundoPlano = () => { const o = AWL.save.dados && AWL.save.dados.opcoes; return !o || o.segundoPlano !== false; };
  let avisado = null;
  setInterval(() => {
    const liga = AWL.segundoPlano();
    // Android: o app sabe se deve continuar rodando fora da tela
    if (liga !== avisado && window.AWLAndroid) { try { AWLAndroid.segundoPlano(liga); avisado = liga; } catch (e) { /* */ } }
    if (!ultimoQuadro || performance.now() - ultimoQuadro < 250) return;
    if (!liga) { ultimo = performance.now(); acc = 0; return; }
    // fora da tela o sistema pode rodar este relógio bem devagar (até 1 vez por minuto): aí recupera o tempo todo
    avancar(document.hidden || AWL.emFundo ? 3600 : 240);
  }, 50);

  // botão voltar do Android (MainActivity chama AWL.voltar()); Esc nos menus faz o mesmo
  AWL.voltar = function () {
    const modal = document.querySelector('#ui .fundo-modal');
    const td = AWL.td, jogando = AWL.ui.atual && AWL.ui.atual.nome === 'partida' && td.ativa;
    if (modal && jogando && td.pausado) { modal.remove(); td.pausado = false; return 'ok'; }
    if (modal) { modal.remove(); return 'ok'; }
    const a = AWL.ui.atual;
    if (!a || !a.voltar || a.nome === 'menu') return 'sair';
    const r = a.voltar();
    return r === 'nada' ? 'ok' : 'ok';
  };
  // teclado na partida: 1..6 escolhem a unidade da barra (mesmo número mostrado no slot; apertar de novo cancela)
  addEventListener('keydown', (e) => {
    const a = AWL.ui.atual, td = AWL.td;
    if (!a || a.nome !== 'partida' || !td.ativa || e.repeat || /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) return;
    const m = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
    if (m) { const b = (AWL._slotsPartida || [])[+m[1] - 1]; if (b) { e.preventDefault(); b.click(); } return; }
    const h = AWL._hud; if (!h || td.pausado) return;
    if (e.code === 'KeyQ') h.evo();
    else if (e.code === 'KeyE') h.esp();
    else if (e.code === 'KeyX') h.vender();
    else if (e.code === 'KeyF') { if (h.um) h.um(); }
    else if (e.code === 'KeyV') h.vel();
    else if (e.code === 'Tab') { e.preventDefault(); if (h.um) h.um(); }
    else if (e.code === 'Escape') { e.stopImmediatePropagation(); if (!h.cancelar()) AWL.telas.pausar(); }
  });
  // PC: setas/WASD movem a câmera; + e - dão zoom (o mapa é maior que a tela)
  addEventListener('keydown', (e) => {
    const a = AWL.ui.atual, td = AWL.td;
    if (!a || a.nome !== 'partida' || !td.ativa || /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) return;
    const P = 24 * td.cam.z, d = { ArrowLeft: [P, 0], KeyA: [P, 0], ArrowRight: [-P, 0], KeyD: [-P, 0], ArrowUp: [0, P], KeyW: [0, P], ArrowDown: [0, -P], KeyS: [0, -P] }[e.code];
    if (d) { e.preventDefault(); td.arrastarCam(d[0], d[1]); return; }
    if (e.code === 'Equal' || e.code === 'NumpadAdd') td.zoom(td.cam.z * 1.15, 240, 136);
    else if (e.code === 'Minus' || e.code === 'NumpadSubtract') td.zoom(td.cam.z / 1.15, 240, 136);
  });
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && !(AWL.ui.atual && AWL.ui.atual.nome === 'partida' && AWL.td.ativa && !AWL.td.pausado)) AWL.voltar();
  });

  // tempo de jogo (perfil): conta enquanto o app está aberto e visível; salva a cada 30s
  let ultimoTempo = Date.now(), desdeSalvar = 0;
  setInterval(() => {
    const agora = Date.now(), dt = Math.min(5, (agora - ultimoTempo) / 1000);
    ultimoTempo = agora;
    const d = AWL.save.dados;
    if (!d || !d.stats || document.hidden) return;
    d.stats.tempo += dt; desdeSalvar += dt;
    if (desdeSalvar >= 30) { desdeSalvar = 0; AWL.save.salvar(); }
  }, 1000);
  addEventListener('visibilitychange', () => { if (document.hidden && AWL.save.dados) AWL.save.salvar(); });

  AWL.iniciarJogo = function () {
    AWL.save.carregar();
    AWL.cursor.retro(); AWL.cursor.aplicar(); AWL.prog.retroJogador();
    AWL.prog.renovarMissoes();
    AWL.prog.arrumarEquipe(true);
    try { AWL.rede.iniciar(); } catch (e) { /* sem multiplayer */ }
    if (!AWL.save.dados.introVista) AWL.cenas.intro();
    else if (!AWL.save.dados.tutorialSummon) AWL.cenas.telaSummon(true);
    else AWL.telas.menu();
  };

  document.fonts.load('10px "Press Start 2P"').catch(() => {}).finally(() => {
    AWL.iniciarJogo();
    requestAnimationFrame(quadro);
  });
})(window.AWL);
