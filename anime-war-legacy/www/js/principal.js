'use strict';
/* =====================================================================
 * principal.js — liga tudo: tamanho do canvas, laço do jogo a 60
 * quadros por segundo (lógica fixa), botão voltar do Android e início.
 * ===================================================================== */
(function (AWL) {
  const tela = document.getElementById('tela');
  const ctx = tela.getContext('2d');
  tela.width = AWL.LARG; tela.height = AWL.ALT;
  AWL.cena = null; // cena do canvas: luta, introdução, summon... (null nos menus)

  function ajustar() { // ocupa a tela mantendo 16:9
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
      if (c) {
        if (c === AWL.luta) {
          if (AWL.luta.ativa) {
            if (AWL.entrada.apertou('pausa')) AWL.telas.pausar();
            AWL.luta.passo();
            if (AWL.luta.aoQuadro) AWL.luta.aoQuadro();
          }
        } else if (c.passo) c.passo();
      }
      acc -= DT; passos++;
    }
    if (AWL.cena) { ctx.imageSmoothingEnabled = false; AWL.cena.desenhar(ctx); }
    requestAnimationFrame(quadro);
  }

  // botão voltar do Android (MainActivity chama AWL.voltar()); Esc nos menus faz o mesmo
  AWL.voltar = function () {
    const modal = document.querySelector('#ui .fundo-modal');
    if (modal && !(AWL.luta.ativa && AWL.luta.pausado)) { modal.remove(); return 'ok'; }
    if (AWL.luta.ativa && AWL.luta.pausado) { modal && modal.remove(); AWL.luta.pausado = false; return 'ok'; }
    const a = AWL.ui.atual;
    if (!a || !a.voltar || a.nome === 'menu') return 'sair';
    const r = a.voltar();
    return r === 'nada' ? 'ok' : 'ok';
  };
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && !(AWL.cena === AWL.luta && AWL.luta.ativa)) AWL.voltar();
  });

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
