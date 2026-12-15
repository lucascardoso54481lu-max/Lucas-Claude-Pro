'use strict';
/* =====================================================================
 * principal.js — liga tudo: tamanho do canvas, laço do jogo a 60
 * quadros por segundo (lógica fixa), botão voltar do Android e início.
 * ===================================================================== */
(function (AWL) {
  const tela = document.getElementById('tela');
  const ctx = tela.getContext('2d');
  tela.width = AWL.LARG; tela.height = AWL.ALT;
  AWL.cena = null; // cena do canvas: partida, introdução, summon, fundo dos menus

  function ajustar() { // ocupa a tela mantendo a proporção 480 x 272
    const k = Math.min(innerWidth / AWL.LARG, innerHeight / AWL.ALT);
    tela.style.width = Math.floor(AWL.LARG * k) + 'px';
    tela.style.height = Math.floor(AWL.ALT * k) + 'px';
  }
  addEventListener('resize', ajustar); ajustar();

  let ultimo = performance.now(), acc = 0;
  const DT = 1000 / 60;
  function quadro(agora) {
    acc += Math.min(100, agora - ultimo); ultimo = agora;
    let passos = 0;
    while (acc >= DT && passos < 4) {
      AWL.entrada.atualizar();
      const c = AWL.cena;
      if (c && c.passo) c.passo();
      acc -= DT; passos++;
    }
    if (AWL.cena) { ctx.imageSmoothingEnabled = false; AWL.cena.desenhar(ctx); }
    requestAnimationFrame(quadro);
  }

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
  });
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && !(AWL.ui.atual && AWL.ui.atual.nome === 'partida' && AWL.td.ativa)) AWL.voltar();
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
    AWL.prog.renovarMissoes();
    AWL.prog.arrumarEquipe(true);
    if (!AWL.save.dados.introVista) AWL.cenas.intro();
    else if (!AWL.save.dados.tutorialSummon) AWL.cenas.telaSummon(true);
    else AWL.telas.menu();
  };

  document.fonts.load('10px "Press Start 2P"').catch(() => {}).finally(() => {
    AWL.iniciarJogo();
    requestAnimationFrame(quadro);
  });
})(window.AWL);
