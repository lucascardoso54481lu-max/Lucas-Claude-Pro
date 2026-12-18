'use strict';
/* =====================================================================
 * cenas.js — cenas animadas no canvas:
 *  - Introdução da SOMBRA (primeira vez que abre o jogo)
 *  - Tela de SUMMON e a animação de invocação com suspense
 * ===================================================================== */
(function (AWL) {
  const U = AWL.util, el = U.el, UI = AWL.ui, P = AWL.prog;
  const S = () => AWL.save.dados;
  const W = () => AWL.LARG, H = () => AWL.ALT;
  const r = (c, x, y, w, h, cor) => { c.fillStyle = cor; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const estrelas = Array.from({ length: 120 }, () => ({ x: Math.random() * 480, y: Math.random() * 272, v: Math.random() }));

  function fundoCosmico(c, t, cor = '#1b0a2e') {
    const g = c.createLinearGradient(0, 0, 0, H()); g.addColorStop(0, '#05010c'); g.addColorStop(1, cor);
    c.fillStyle = g; c.fillRect(0, 0, W(), H());
    for (const e of estrelas) { c.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t / 40 + e.v * 9)); r(c, e.x, e.y, 1, 1, '#fff'); }
    c.globalAlpha = 1;
  }

  /* ---------- a Sombra (pixel art) ---------- */
  function desenharSombra(c, x, y, t, fala) {
    const fl = Math.sin(t / 25) * 3;
    y += fl;
    // névoa
    for (let i = 0; i < 6; i++) { c.globalAlpha = 0.15; r(c, x - 30 + Math.sin(t / 30 + i) * 8, y + 28 + i * 3, 60, 3, '#7c4dff'); }
    c.globalAlpha = 1;
    // manto
    const cor = '#0a0612', cor2 = '#1d1030';
    c.fillStyle = cor;
    c.beginPath(); c.moveTo(x, y - 46); c.lineTo(x + 16, y - 30); c.lineTo(x + 22, y + 30); c.lineTo(x + 12, y + 26); c.lineTo(x + 6, y + 34); c.lineTo(x - 2, y + 27); c.lineTo(x - 10, y + 35); c.lineTo(x - 16, y + 26); c.lineTo(x - 22, y + 30); c.lineTo(x - 16, y - 30); c.closePath(); c.fill();
    r(c, x - 12, y - 40, 24, 4, cor2); r(c, x - 3, y - 20, 6, 46, cor2);
    // capuz e rosto escuro
    r(c, x - 9, y - 36, 18, 16, '#000');
    // olhos brilhando
    const pisca = (t % 180) > 172;
    if (!pisca) { r(c, x - 6, y - 29, 4, fala ? 2 : 2, '#ff3df0'); r(c, x + 2, y - 29, 4, 2, '#ff3df0'); c.globalAlpha = 0.4; r(c, x - 8, y - 31, 16, 6, '#ff3df0'); c.globalAlpha = 1; }
    // mãos de energia
    const m = Math.sin(t / 12) * 2;
    c.globalAlpha = 0.8; r(c, x - 26, y - 4 + m, 5, 5, '#b388ff'); r(c, x + 21, y - 4 - m, 5, 5, '#b388ff'); c.globalAlpha = 1;
  }
  // linha do tempo rachada (fundo da introdução)
  function linhaDoTempo(c, t) {
    const y = 60;
    for (let x = 0; x < W(); x += 4) {
      const g = (Math.sin(x * 0.13 + t / 10) > 0.85) ? U.alea(-6, 6) : 0;
      r(c, x, y + Math.sin(x / 30 + t / 40) * 4 + g, 4, 2, g ? '#ff3d71' : '#7c4dff');
    }
    const mundos = [['#ff8a1f', 75], ['#e8332a', 185], ['#f5f5f5', 295], ['#5cbf6a', 405]];
    mundos.forEach(([cor, x], i) => {
      const yy = y + Math.sin(x / 30 + t / 40) * 4;
      const glitch = Math.sin(t / 7 + i * 3) > 0.9;
      c.fillStyle = cor; c.beginPath(); c.arc(x + (glitch ? U.alea(-3, 3) : 0), yy, 7, 0, 7); c.fill();
      c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.arc(x + 2, yy + 2, 5, 0, 7); c.fill();
      if (glitch) { r(c, x - 12, yy - 2, 24, 2, '#ff3d71'); }
    });
  }

  const FALAS = [
    '...Finalmente. Você consegue me ouvir, viajante?',
    'Eu sou a SOMBRA. Observo as linhas do tempo desde antes do primeiro herói.',
    'Alguém... quebrou as linhas do tempo. Quem foi, não importa agora.',
    'Vilas ninjas, mares piratas, mundos espirituais e planetas inteiros estão se misturando. Os guerreiros de cada universo marcham em ondas, destruindo tudo.',
    'Por isso você foi convocado. Você é um dos HERÓIS DO TEMPO.',
    'Sua missão: posicionar aliados nos caminhos, DEFENDER cada base e restaurar cada linha do tempo.',
    'Mas ninguém defende sozinho. Tome estas 500 GEMAS. Use-as para invocar aliados.',
    'Mostre-me até onde vai a sua força, Herói do Tempo.',
    'Vamos. Faça o seu primeiro SUMMON x10.',
    '(risada baixa) ...Estarei observando.',
  ];
  // falas ao zerar cada mapa do Legend Stage (mais sombrias a cada mapa); o 5º é a revelação
  const FALAS_LEGEND = [
    ['Impressionante...', 'Mas ainda não é o bastante.'],
    ['Duas linhas do tempo restauradas.', 'Você está ficando mais forte... exatamente como eu queria.'],
    ['Sinto a sua força crescer, Herói do Tempo.', 'Os outros que convoquei antes de você... nunca chegaram tão longe.', '(risada baixa)'],
    ['Quatro linhas do tempo restauradas.', 'Mas ainda resta um mundo... bizarro até para mim.'],
    ['Cinco linhas do tempo restauradas.', 'Mas uma nova apareceu... um mundo onde os fortes caçam os fortes.'],
    ['Seis linhas do tempo restauradas.', 'Os caçadores do próximo mundo já sentiram o seu cheiro.'],
    ['Sete.', 'Restam dois reinos: um onde pecadores lutam contra um rei feito de trevas...', '...e outro onde a morte é só um recomeço. Interessante. Até eu tenho medo daquele lugar.'],
    ['Só falta uma.', 'Quando você terminar... nós finalmente vamos conversar de verdade.', 'Não me decepcione.'],
  ];
  const FALAS_REVELACAO = [
    'HA... HA HA HA HA!',
    'Parabéns, Herói do Tempo. Todas as linhas do tempo... restauradas.',
    'Você ainda não percebeu? Fui EU quem corrompeu as linhas do tempo.',
    'Eu precisava saber se algum herói seria forte o bastante para me enfrentar.',
    'Então convoquei você... e mandei os guerreiros mais fortes de cada universo contra você.',
    'E você venceu todos eles.',
    'Você passou no teste.',
    'A partir de agora... eu luto ao seu lado.',
  ];

  const C = AWL.cenas = {
    /* =================== INTRODUÇÃO =================== */
    intro(rever = false) {
      // rever a introdução depois que a Sombra já luta ao seu lado: ela estranha
      if (rever && S().introVista && S().colecao.some((c) => c.id === 'sombra')) {
        C.falaSombra(['...Hm?', 'O que você está fazendo aqui?', 'Você já cumpriu seu propósito, Herói do Tempo.', '(risada baixa) ...Volte para o campo de batalha. Eu luto ao seu lado agora.'], () => AWL.telas.opcoes());
        return;
      }
      let i = 0, mostrado = 0, t = 0, fim = false, gemas = 0, somindo = 0;
      const texto = el('span');
      const caixa = el('div', { class: 'dialogo', onclick: () => avancar() }, el('div', { class: 'quem' }, 'SOMBRA'), texto, el('div', { class: 'seta' }, '▼'));
      const pular = UI.btn('Pular ▶▶', () => terminar(), 'pular peq');
      const box = el('div', { class: 'sobre-canvas' }, caixa, pular);
      UI.mostrar('intro', box, () => terminar());
      function avancar() {
        if (fim) return;
        if (mostrado < FALAS[i].length) { mostrado = FALAS[i].length; return; }
        i++; mostrado = 0;
        if (i === 6) gemas = 1;
        if (i === FALAS.length - 1) somindo = t; // última fala: a Sombra some
        if (i >= FALAS.length) terminar();
      }
      function terminar() {
        if (fim) return; fim = true;
        if (!S().introVista) { S().introVista = true; S().gemas += 500; if (AWL.UPDATES) S().updateVista = AWL.UPDATES[0].versao; AWL.save.salvar(); } // jogador novo não vê o pop-up de novidades
        if (rever && S().tutorialSummon) { AWL.telas.opcoes(); return; }
        AWL.som('moeda');
        C.telaSummon(!S().tutorialSummon);
      }
      AWL.cena = {
        passo() {
          t++;
          if (fim) return;
          if (mostrado < FALAS[i].length) { mostrado++; if (mostrado % 2) AWL.som('letra'); }
          texto.textContent = FALAS[i].slice(0, mostrado);
          if (AWL.entrada.apertou('soco') || AWL.entrada.apertou('pausa')) avancar();
          if (gemas) gemas++;
        },
        desenhar(c) {
          fundoCosmico(c, t);
          linhaDoTempo(c, t);
          if (somindo) c.globalAlpha = Math.max(0, 1 - (t - somindo) / 120);
          desenharSombra(c, W() / 2, 130, t, mostrado < (FALAS[i] || '').length);
          c.globalAlpha = 1;
          if (gemas && !somindo) { // gemas caindo
            for (let k = 0; k < 14; k++) {
              const yy = ((gemas * 1.6 + k * 23) % 160) - 10, xx = 150 + ((k * 53) % 180);
              c.save(); c.translate(xx, yy); c.rotate(Math.PI / 4); r(c, -3, -3, 6, 6, '#4dd0ff'); r(c, -3, -3, 3, 3, '#e1f5fe'); c.restore();
            }
            c.font = '10px "Press Start 2P", monospace'; c.textAlign = 'center'; c.fillStyle = '#000'; c.fillText('+500 GEMAS', W() / 2 + 1, 31); c.fillStyle = '#4dd0ff'; c.fillText('+500 GEMAS', W() / 2, 30);
          }
        },
      };
    },

    /** cena curta de diálogo com a Sombra (Legend Stage e revelação). rindo: treme e os olhos ficam vermelhos */
    falaSombra(falas, depois, rindo = false) {
      let i = 0, mostrado = 0, t = 0, fim = false;
      const texto = el('span');
      const caixa = el('div', { class: 'dialogo', onclick: () => avancar() }, el('div', { class: 'quem' }, rindo ? 'A SOMBRA' : 'SOMBRA'), texto, el('div', { class: 'seta' }, '▼'));
      const box = el('div', { class: 'sobre-canvas' }, caixa, UI.btn('Pular ▶▶', () => terminar(), 'pular peq'));
      UI.mostrar('falaSombra', box, () => terminar());
      function avancar() { if (fim) return; if (mostrado < falas[i].length) { mostrado = falas[i].length; return; } i++; mostrado = 0; if (i >= falas.length) terminar(); }
      function terminar() { if (fim) return; fim = true; depois(); }
      AWL.som('suspense');
      AWL.cena = {
        passo() {
          t++; if (fim) return;
          if (mostrado < falas[i].length) { mostrado++; if (mostrado % 2) AWL.som('letra'); }
          texto.textContent = falas[i].slice(0, mostrado);
          if (AWL.entrada.apertou('soco') || AWL.entrada.apertou('pausa')) avancar();
        },
        desenhar(c) {
          fundoCosmico(c, t, rindo ? '#2a0018' : '#1b0a2e');
          linhaDoTempo(c, t);
          const ri = rindo && /HA|risada/.test(falas[i] || '');
          desenharSombra(c, W() / 2 + (ri ? U.alea(-2, 2) : 0), 130 + (ri ? U.alea(-2, 2) : 0), t, mostrado < (falas[i] || '').length);
          if (ri) { c.font = '8px "Press Start 2P", monospace'; c.textAlign = 'center'; for (let k = 0; k < 3; k++) { c.globalAlpha = 0.5 + 0.5 * Math.sin(t / 6 + k); c.fillStyle = '#ff3df0'; c.fillText('HA', W() / 2 - 60 + k * 60, 70 + Math.sin(t / 8 + k * 2) * 6); } c.globalAlpha = 1; }
        },
      };
    },
    /** fala da Sombra ao zerar um mapa do Legend (n = quantos mapas já zerados) */
    falaLegend(n, depois) {
      if (n >= AWL.FASES.length) return C.revelacaoSombra(depois);
      C.falaSombra(FALAS_LEGEND[Math.min(n, FALAS_LEGEND.length) - 1], depois);
    },
    /** zerou todo o Legend Stage: a Sombra se revela e entra na coleção (100%, uma vez) */
    revelacaoSombra(depois) {
      C.falaSombra(FALAS_REVELACAO, () => {
        const inst = P.revelarSombra();
        if (inst) AWL.telas.revelarSecreto(inst, depois); else depois();
      }, true);
    },

    /* =================== TELA DE SUMMON =================== */
    telaSummon(tutorial = false, banner = C._banner || 'normal') {
      const s = S();
      if (tutorial) banner = 'normal';
      C._banner = banner;
      const B = AWL.BANNERS[banner], sec = B.secreto && AWL.personagens.porId(B.secreto);
      const ch = P.chances();
      const sorte = P.sorteAtiva();
      let fundoT = 0;
      AWL.cena = sec
        ? { passo() { fundoT++; }, desenhar(c) { fundoCosmico(c, fundoT, '#0c2a06'); portal(c, W() / 2, 110, fundoT, 0.7, '#7dff3a'); } }
        : { passo() { fundoT++; }, desenhar(c) { fundoCosmico(c, fundoT, '#2a0f45'); portal(c, W() / 2, 110, fundoT, 0.6, '#7c4dff'); } };
      const abas = tutorial ? null : el('div', { class: 'abas' }, Object.keys(AWL.BANNERS).map((k) =>
        el('div', { class: 'aba' + (k === banner ? ' on' : ''), onclick: () => { AWL.som('clique'); C.telaSummon(false, k); } }, AWL.BANNERS[k].nome)));
      // estampa do banner (artes grandes dos destaques; a garantia por gemas do Broly fica escondida)
      const destaque = tutorial ? null : C.estampaBanner(banner);
      const fazer = (n) => {
        const preco = n === 10 ? AWL.SUMMON.preco10 : AWL.SUMMON.preco1;
        if (s.gemas < preco) { AWL.som('erro'); UI.aviso('Gemas insuficientes', '#ff5252'); return; }
        const res = P.summon(n, tutorial, banner);
        if (tutorial) { s.tutorialSummon = true; AWL.save.salvar(); }
        C.animarSummon(res, tutorial);
      };
      const pocoes = Object.keys(AWL.POCOES).filter((k) => s.itens.pocoes[k]);
      const tela = el('div', { class: 'tela', style: 'background:transparent' },
        UI.topo(tutorial ? 'Summon — seu primeiro x10!' : 'Summon', tutorial ? null : () => AWL.telas.menu()), abas,
        el('div', { class: 'conteudo', style: 'display:flex;flex-direction:column;justify-content:flex-end;gap:8px' }, destaque,
          el('div', { class: 'painel', style: 'background:rgba(28,18,48,0.85)' },
            el('div', { class: 'chances' }, AWL.ORDEM_RARIDADE.filter((k) => k !== 'secreto' && k !== 'warlord').map((k) => el('div', null, el('div', { class: 't-' + k }, AWL.RARIDADES[k].nome), el('b', { class: sorte && AWL.RARIDADES[k].ordem >= 3 ? 'verde-t' : '' }, (Math.round(ch[k] * 10) / 10).toString().replace('.', ',') + '%')))),
            el('div', { class: 'linha', style: 'justify-content:space-between;margin-top:8px;font-size:8px' },
              el('span', { class: 'fraco' }, 'Lendário garantido em ' + (AWL.SUMMON.pity - (B.pityMitico ? s.pityMitico || 0 : s.pity)) + (B.pityMitico ? ' • Mítico em ' + (B.pityMitico - (s.pityMitBanner || 0)) : ' summons (pity deste banner)')),
              sorte ? el('span', { class: 'verde-t' }, '🧪 Sorte ativa' + (s.sorte.summons ? ' (' + s.sorte.summons + ' summons)' : '') + (s.sorte.ate > Date.now() ? ' ' + Math.ceil((s.sorte.ate - Date.now()) / 60000) + 'min' : ''))
                : pocoes.length && !tutorial ? UI.btn('Usar poção de sorte', () => {
                  UI.caixa('Poção de sorte', el('div', { class: 'col' }, pocoes.map((k) => el('div', { class: 'item' }, UI.iconeItem('pocao', k), el('div', { class: 'info', style: 'text-align:left' }, AWL.POCOES[k].nome + ' x' + s.itens.pocoes[k], el('small', null, AWL.POCOES[k].desc)),
                    UI.btn('Usar', () => { P.usarPocao(k); AWL.som('revelar', 2); C.telaSummon(); }, 'peq verde')))), [{ txt: 'Fechar' }]);
                }, 'peq verde') : el('span', { class: 't-secreto' }, sec ? 'Um Secreto se esconde neste banner...' : 'Secretos: só no Legend Stage e banners'))),
          el('div', { class: 'linha', style: 'justify-content:center' },
            tutorial ? null : UI.btn('Summon x1  •  ' + AWL.SUMMON.preco1, () => fazer(1), 'azul'),
            UI.btn('Summon x10  •  ' + AWL.SUMMON.preco10, () => fazer(10), 'prim'),
            tutorial ? null : UI.btn('Ver chances', () => C.verChances(banner), 'peq'),
            tutorial ? null : UI.btn('Auto Sell / Fuse' + (C.autoLigado() ? ' ●' : ''), () => C.configAuto(), 'peq' + (C.autoLigado() ? ' verde' : '')))));
      UI.mostrar('summon', tela, tutorial ? () => 'nada' : () => AWL.telas.menu());
    },

    autoLigado() { const o = S().opcoes; return Object.values(o.autoSell || {}).some(Boolean) || !!(o.autoFuse && o.autoFuse.alvo && P.inst(o.autoFuse.alvo) && Object.values(o.autoFuse.raridades || {}).some(Boolean)); },
    /** configuração do Auto Sell e do Auto Fuse */
    configAuto() {
      const s = S(), o = s.opcoes;
      o.autoSell = o.autoSell || {}; o.autoFuse = o.autoFuse || { alvo: null, raridades: {} }; o.autoFuse.raridades = o.autoFuse.raridades || {};
      if (o.autoFuse.alvo && !P.inst(o.autoFuse.alvo)) o.autoFuse.alvo = null;
      const corpo = el('div', { class: 'col config-auto' });
      const chips = (mapa, extra) => el('div', { class: 'filtros auto-chips' }, AWL.RARIDADES_AUTO.map((r) => {
        const b = UI.btn(AWL.RARIDADES[r].nome + (extra ? extra(r) : ''), () => { mapa[r] = !mapa[r]; AWL.save.salvar(); b.classList.toggle('on', !!mapa[r]); }, 'peq t-' + r);
        b.classList.toggle('on', !!mapa[r]); return b;
      }));
      const desenhar = () => {
        corpo.innerHTML = '';
        const alvo = o.autoFuse.alvo && P.inst(o.autoFuse.alvo);
        corpo.append(
          el('b', { class: 'ouro-t' }, 'Auto Sell'),
          el('small', { class: 'fraco' }, 'Vende sozinho, depois do summon, as raridades marcadas (ouro por personagem):'),
          chips(o.autoSell, (r) => ' ' + U.fmt(AWL.VENDA_RARIDADE[r])),
          el('b', { class: 'ouro-t', style: 'margin-top:8px' }, 'Auto Fuse'),
          el('small', { class: 'fraco' }, 'Funde no personagem escolhido tudo o que sair das raridades marcadas (até ele chegar no LV ' + AWL.NIVEL_MAX + ').'),
          el('div', { class: 'linha', style: 'gap:6px;align-items:center' },
            alvo ? UI.carta(alvo, { classe: 'mini' }) : el('span', { class: 'fraco' }, 'Nenhum personagem escolhido'),
            UI.btn(alvo ? 'Trocar' : 'Escolher personagem', () => escolher(), 'peq azul'),
            alvo ? UI.btn('Remover', () => { o.autoFuse.alvo = null; AWL.save.salvar(); desenhar(); }, 'peq perigo') : null),
          chips(o.autoFuse.raridades),
          el('small', { class: 'fraco', style: 'margin-top:6px' }, 'A primeira cópia de um personagem e os Secretos nunca são vendidos nem fundidos. Se a mesma raridade estiver nos dois, o Fuse vem primeiro e o que sobrar é vendido.'));
      };
      const escolher = () => {
        const ord = (r) => AWL.RARIDADES[r].ordem, lista = [...s.colecao].sort((a, b) => ord(P.dados(b).raridade) - ord(P.dados(a).raridade) || b.nivel - a.nivel);
        const cx = UI.caixa('Escolha quem recebe o Auto Fuse', el('div', { class: 'grade auto-grade' }, lista.map((c) => UI.carta(c, { aoClicar: () => { o.autoFuse.alvo = c.uid; AWL.save.salvar(); cx.fechar(); desenhar(); } }))), [{ txt: 'Cancelar' }]);
      };
      desenhar();
      UI.caixa('Auto Sell / Auto Fuse', corpo, [{ txt: 'Pronto', classe: 'prim', acao: () => { if (AWL.ui.atual && AWL.ui.atual.nome === 'summon') C.telaSummon(); } }]);
    },
    /** silhueta preta com brilho (personagem escondido) */
    silhueta(d, k = 4) {
      const cv = C.figura(d, k), c = cv.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#07020f'; c.fillRect(0, 0, cv.width, cv.height);
      c.globalCompositeOperation = 'source-over';
      cv.style.filter = 'drop-shadow(0 0 ' + k + 'px #7dff3a)';
      return cv;
    },
    /** personagem de corpo inteiro grande (pixel art nítida) */
    figura(d, k = 4) {
      const cv = document.createElement('canvas'); cv.width = 44 * k; cv.height = 44 * k; cv.className = 'px';
      const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.scale(k, k);
      AWL.sprites.desenhar(c, d, 'parado', 0, 22, 41, 1);
      return cv;
    },
    /** estampa do banner no estilo dos TD do Roblox: destaques grandes, nome e raridade, cores fortes, contador da troca */
    estampaBanner(banner) {
      const B = AWL.BANNERS[banner], dst = P.destaques(banner), mit = !!B.pityMitico;
      const card = (d, grande, rotulo, oculto) => el('div', { class: 'ban-card r-' + d.raridade + (grande ? ' grande' : '') + (oculto ? ' oculto' : '') },
        rotulo ? el('span', { class: 'ban-rot' }, rotulo) : null,
        oculto ? C.silhueta(d, grande ? 4 : 3) : C.figura(d, grande ? 4 : 3),
        el('b', { class: 't-' + d.raridade }, oculto ? '???' : d.nome),
        el('small', { class: 't-' + d.raridade }, AWL.RARIDADES[d.raridade].nome.toUpperCase()));
      const relogio = el('span', { class: 'ban-relogio' });
      const atualizar = () => {
        const ms = Math.max(0, P.fimRotacao() - Date.now()), m = Math.floor(ms / 60000), sg = Math.floor(ms / 1000) % 60;
        relogio.textContent = '⟳ Destaques trocam em ' + m + ':' + String(sg).padStart(2, '0');
      };
      atualizar();
      const per = P.periodoBanner();
      const tm = setInterval(() => {
        if (!relogio.isConnected) { clearInterval(tm); return; }
        if (P.periodoBanner() !== per) { clearInterval(tm); if (AWL.ui.atual && AWL.ui.atual.nome === 'summon') C.telaSummon(false, banner); return; }
        atualizar();
      }, 1000);
      const sec = AWL.personagens.porId(B.secreto);
      const cards = mit
        ? [card(dst.mitico[0], false, 'DESTAQUE'), card(dst.mitico[1], false, 'DESTAQUE'), card(sec, true, '★ SECRETO', true), card(dst.mitico[2], false, 'DESTAQUE')]
        : [card(dst.lendario[0], false, 'DESTAQUE'), card(dst.mitico[0], true, 'DESTAQUE')];
      return el('div', { class: 'banner-estampa ' + (mit ? 'mitico' : 'standard') },
        el('div', { class: 'ban-titulo' }, el('b', null, mit ? 'BANNER MÍTICO' : 'BANNER STANDARD'), el('small', null, mit ? '3 Míticos em destaque + um Secreto escondido' : 'Todos os personagens do Summon')),
        el('div', { class: 'ban-cards' }, cards), relogio);
    },
    /** chance de cada raridade e de cada destaque */
    verChances(banner) {
      const B = AWL.BANNERS[banner], ch = P.chances(), dst = P.destaques(banner), f = (v) => (Math.round(v * 1000) / 1000).toString().replace('.', ',') + '%';
      const linhas = AWL.ORDEM_RARIDADE.filter((k) => k !== 'secreto' && k !== 'warlord').map((k) => el('div', { class: 'linha', style: 'justify-content:space-between' }, el('span', { class: 't-' + k }, AWL.RARIDADES[k].nome), el('b', null, f(ch[k]))));
      const dl = [];
      if (B.pityMitico) {
        for (const d of dst.mitico) dl.push(el('div', { class: 'linha', style: 'justify-content:space-between' }, el('span', { class: 't-mitico' }, d.nome), el('b', null, f(ch.mitico / dst.mitico.length))));
        dl.push(el('div', { class: 'linha', style: 'justify-content:space-between' }, el('span', { class: 't-secreto' }, '??? (Secreto)'), el('b', null, '???')));
      } else for (const r in dst) for (const d of dst[r]) {
        const n = AWL.personagens.daRaridade(r).filter((x) => !x.banner && !x.exclusivo).length;
        dl.push(el('div', { class: 'linha', style: 'justify-content:space-between' }, el('span', { class: 't-' + r }, d.nome + ' (destaque)'), el('b', null, f(ch[r] / n))));
      }
      UI.caixa('Chances — ' + B.nome, el('div', { class: 'col', style: 'gap:4px;font-size:8px;min-width:240px' },
        el('b', { class: 'ouro-t' }, 'Por raridade'), ...linhas, el('b', { class: 'ouro-t', style: 'margin-top:6px' }, 'Destaques (agora)'), ...dl,
        P.sorteAtiva() ? el('small', { class: 'verde-t' }, 'Poção de Sorte ativa (já contada)') : null,
        el('small', { class: 'fraco' }, 'Pity: Lendário ou melhor a cada ' + AWL.SUMMON.pity + ' summons, separado por banner.' + (B.pityMitico ? ' Mítico em destaque garantido a cada ' + B.pityMitico + ' summons.' : ''))), [{ txt: 'Fechar' }]);
    },

    /* =================== ANIMAÇÃO DO SUMMON ===================
     * Cada invocação: portal → orbe que pulsa e passa pelas cores
     * das raridades (quanto mais rara, mais suspense) → revelação. */
    animarSummon(res, tutorial) {
      let i = 0, t = 0, fase = 'portal', pulou = false;
      const rapido = res.length > 1;
      const box = el('div', { class: 'sobre-canvas', onclick: () => toque() });
      // secreto de banner (Broly): cinemática própria que NÃO pode ser pulada
      const ehCine = (x) => x && x.d.banner && x.d.raridade === 'secreto';
      let cineVista = false;
      const pularTudo = () => {
        if (fase === 'cinematica') return; // não pula a cena
        const k = res.findIndex(ehCine);
        if (k >= 0 && !cineVista) { i = k; iniciarCine(); return; }
        pulou = true; resumo();
      };
      const pular = UI.btn('Pular ▶▶', (e) => { e.stopPropagation(); pularTudo(); }, 'pular peq');
      box.append(pular);
      UI.mostrar('summonAnim', box, () => { pularTudo(); return 'nada'; });
      function iniciarCine() {
        fase = 'cinematica'; t = 0; cineVista = true; pular.style.display = 'none';
        AWL.som('suspense');
      }
      if (ehCine(res[0])) iniciarCine();
      AWL.som('suspense');
      function alvo() { return res[i]; }
      function passos() { return AWL.RARIDADES[alvo().d.raridade].ordem + 1; }
      function duracaoSusp() { return passos() * (rapido ? 12 : 18) + (AWL.RARIDADES[alvo().d.raridade].ordem >= 3 ? 30 : 0); }
      function toque() {
        if (fase === 'cinematica') return;
        if (fase === 'revelado') { proximo(); return; }
        if (fase === 'portal' || fase === 'suspense') { // acelera
          if (rapido) { fase = 'revelado'; t = 0; revelar(); }
        }
      }
      function revelar() {
        const o = AWL.RARIDADES[alvo().d.raridade].ordem;
        AWL.som('revelar', o + 1);
        if (o >= 3) AWL.vibrar(150);
      }
      function proximo() {
        i++;
        if (i >= res.length) { resumo(); return; }
        pular.style.display = '';
        if (ehCine(alvo()) && !cineVista) { iniciarCine(); return; }
        fase = 'portal'; t = 0; AWL.som('suspense');
      }
      function resumo() {
        if (fase === 'fim') return;
        fase = 'fim';
        const grade = el('div', { class: 'resultado-summon' }, res.map((x, k) => {
          const c = UI.carta(x.inst); c.style.animationDelay = (k * 0.06) + 's';
          if (x.novo) c.append(el('div', { class: 'novo' }, 'NOVO!'));
          if (x.vendido) { c.classList.add('auto-feito'); c.append(el('div', { class: 'auto-selo venda' }, 'VENDIDO +' + x.vendido)); }
          if (x.fundido) { c.classList.add('auto-feito'); c.append(el('div', { class: 'auto-selo fuse' }, 'FUNDIDO')); }
          return c;
        }));
        const au = res.auto;
        const resAuto = au && (au.vendidos || au.fundidos) ? el('div', { class: 'auto-resumo' },
          au.fundidos ? el('span', { class: 'verde-t' }, 'Auto Fuse: ' + au.fundidos + ' → ' + au.alvo + ' (LV ' + au.nivel + (au.subiu ? ', +' + au.subiu + ' nível' : '') + ')') : null,
          au.vendidos ? el('span', { class: 'ouro-t' }, 'Auto Sell: ' + au.vendidos + ' vendido(s) • +' + U.fmt(au.ouro) + ' ouro') : null) : null;
        const botoes = el('div', { class: 'botoes' });
        if (tutorial) botoes.append(UI.btn('Continuar ▶', () => { UI.caixa('Equipe pronta!', 'A Sombra montou sua equipe de 6 com os mais fortes (e uma farm, se você tirou). Agora vá ao MODO HISTÓRIA e defenda a Vila da Folha!', [{ txt: 'Vamos!', classe: 'prim', acao: () => AWL.telas.menu() }]); }, 'prim'));
        else {
          botoes.append(UI.btn('Voltar', () => C.telaSummon()));
          botoes.append(UI.btn('Summon x1 • ' + AWL.SUMMON.preco1, () => repetir(1), 'azul'));
          botoes.append(UI.btn('Summon x10 • ' + AWL.SUMMON.preco10, () => repetir(10), 'prim'));
        }
        UI.mostrar('summonRes', el('div', { class: 'tela', style: 'background:rgba(5,0,12,0.75)' }, UI.topo('Resultado', tutorial ? null : () => C.telaSummon()),
          el('div', { class: 'conteudo' }, grade, resAuto, botoes)), () => (tutorial ? 'nada' : C.telaSummon()));
        void pulou;
      }
      function repetir(n) {
        const preco = n === 10 ? AWL.SUMMON.preco10 : AWL.SUMMON.preco1;
        if (S().gemas < preco) { AWL.som('erro'); UI.aviso('Gemas insuficientes', '#ff5252'); return; }
        C.animarSummon(P.summon(n, false, C._banner || 'normal'), false);
      }
      AWL.cena = {
        passo() {
          t++;
          if (fase === 'cinematica') {
            if (t === 70 || t === 130 || t === 190) { AWL.som('ko'); AWL.vibrar(120); }
            if (t === 200) AWL.som('carga');
            if (t === 270 || t === 330 || t === 390) AWL.som('carga');
            if (t === 470) { AWL.som('especial'); AWL.vibrar(400); }
            if (t >= CINE_FIM) { fase = 'revelado'; t = 0; revelar(); }
            return;
          }
          if (fase === 'portal' && t > (rapido ? 20 : 36)) { fase = 'suspense'; t = 0; }
          else if (fase === 'suspense') {
            const dur = duracaoSusp(), passo = Math.floor(dur / passos());
            if (t % passo === 1) AWL.som('carga');
            if (t >= dur) { fase = 'revelado'; t = 0; revelar(); }
          }
          if (AWL.entrada.apertou('soco')) toque();
        },
        desenhar(c) {
          if (fase === 'fim' || !alvo()) { fundoCosmico(c, t, '#2a0f45'); return; }
          if (fase === 'cinematica') { desenharCine(c, alvo().d, t); return; }
          const d = alvo().d, ordem = AWL.RARIDADES[d.raridade].ordem;
          const cx = W() / 2, cy = 118;
          let cor = '#9aa0a6', trem = 0;
          if (fase === 'suspense') {
            const dur = duracaoSusp(), k = Math.min(passos() - 1, Math.floor(t / (dur / passos())));
            const rr = AWL.ORDEM_RARIDADE[k];
            cor = AWL.corRaridade(rr, performance.now());
            if (rr === 'secreto') cor = '#120018';
            trem = k * 0.8 + (t / dur) * 2;
          } else if (fase === 'revelado') cor = d.raridade === 'secreto' ? '#6a1b9a' : AWL.corRaridade(d.raridade, performance.now());
          c.save();
          if (trem) c.translate(U.alea(-trem, trem), U.alea(-trem, trem));
          fundoCosmico(c, t + i * 50, fase === 'revelado' && ordem >= 4 ? '#3b0d4a' : '#2a0f45');
          portal(c, cx, cy, t + i * 30, fase === 'portal' ? Math.min(1, t / 30) : 1, fase === 'portal' ? '#7c4dff' : cor);
          if (fase === 'suspense') {
            const k = t / duracaoSusp();
            const raio = 6 + k * 10 + Math.sin(t / 2) * 2;
            c.fillStyle = cor; c.beginPath(); c.arc(cx, cy, raio, 0, 7); c.fill();
            c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, cy, raio * 0.45, 0, 7); c.fill();
            for (let q = 0; q < 6; q++) { const a = t / 8 + q; r(c, cx + Math.cos(a) * (40 - k * 30), cy + Math.sin(a) * (40 - k * 30), 2, 2, cor); }
          }
          if (fase === 'revelado') {
            // raios de luz
            c.save(); c.translate(cx, cy); c.rotate(t / 90);
            for (let q = 0; q < 12; q++) { c.rotate(Math.PI / 6); c.globalAlpha = 0.25; c.fillStyle = ordem === 4 ? `hsl(${q * 30 + t * 3},100%,60%)` : cor; c.fillRect(0, -3, 200, 6); }
            c.restore(); c.globalAlpha = 1;
            if (t < 10) { c.globalAlpha = 1 - t / 10; r(c, 0, 0, W(), H(), d.raridade === 'secreto' ? '#000' : '#fff'); c.globalAlpha = 1; }
            if (d.raridade === 'secreto') for (let q = 0; q < 20; q++) r(c, cx + U.alea(-40, 40), cy + U.alea(-40, 50), 2, 2, '#6a1b9a');
            // personagem grande
            c.save(); c.imageSmoothingEnabled = false; c.translate(cx, cy + 62); c.scale(3, 3);
            AWL.sprites.desenhar(c, d, t < 40 ? 'especial' : 'parado', Math.floor(t / 18), 0, 0, 1);
            c.restore();
            c.font = '12px "Press Start 2P", monospace'; c.textAlign = 'center';
            const nomeCor = d.raridade === 'secreto' ? '#c03cff' : AWL.corRaridade(d.raridade, performance.now());
            c.fillStyle = '#000'; c.fillText(d.nome, cx + 1, 228 + 1); c.fillStyle = '#fff'; c.fillText(d.nome, cx, 228);
            c.font = '8px "Press Start 2P", monospace'; c.fillStyle = '#000'; c.fillText(AWL.RARIDADES[d.raridade].nome.toUpperCase() + ' • ' + AWL.ANIMES[d.anime].nome + (d.farm ? ' • FARM' : ''), cx + 1, 245);
            c.fillStyle = nomeCor; c.fillText(AWL.RARIDADES[d.raridade].nome.toUpperCase() + ' • ' + AWL.ANIMES[d.anime].nome + (d.farm ? ' • FARM' : ''), cx, 244);
            if (alvo().novo) { c.fillStyle = '#69f0ae'; c.fillText('NOVO!', cx + 80, 40); }
            c.fillStyle = '#ffffffaa'; c.textAlign = 'left'; c.fillText((i + 1) + '/' + res.length, 8, 14);
            if (t > 30 && t % 40 < 30) { c.textAlign = 'center'; c.fillStyle = '#ffffffbb'; c.fillText('toque para continuar', cx, 24); }
          }
          c.restore();
        },
      };
    },
  };

  /* ---------- cinemática do secreto de banner ----------
   * tela escurece → planície rochosa à noite com uma cratera → o chão treme →
   * luz verde sai da cratera → ele sobe devagar envolto em aura verde → clarão. */
  const CINE_FIM = 540;
  function desenharCine(c, d, t) {
    const w = W(), h = H(), cx = w / 2, cy = 196; // cy: borda da cratera
    const cor = (d.especial && d.especial.cor) || '#7dff3a', cor2 = (d.especial && d.especial.cor2) || '#eaffd0';
    r(c, 0, 0, w, h, '#000');
    if (t < 50) return; // tela escura
    const k = Math.min(1, (t - 50) / 60); // aparece a cena
    const trem = t > 60 && t < 200 ? (t % 60 < 20 ? 2.5 : 0.5) : t >= 200 && t < 480 ? 1 + (t - 200) / 120 : 0;
    c.save();
    if (trem) c.translate(U.alea(-trem, trem), U.alea(-trem, trem));
    c.globalAlpha = k;
    // céu
    const g = c.createLinearGradient(0, 0, 0, cy);
    g.addColorStop(0, '#02040a'); g.addColorStop(1, t > 190 ? '#0b2a10' : '#0a0f1c');
    c.fillStyle = g; c.fillRect(0, 0, w, cy + 4);
    for (let q = 0; q < 40; q++) r(c, (q * 97) % w, (q * 53) % (cy - 40), 1, 1, q % 5 ? '#3a4660' : '#8899bb');
    // montanhas ao longe
    c.fillStyle = '#05070d'; c.beginPath(); c.moveTo(0, cy - 20);
    for (let x = 0; x <= w; x += 20) c.lineTo(x, cy - 30 - Math.abs(Math.sin(x * 0.031)) * 34 - (x % 60 === 0 ? 10 : 0));
    c.lineTo(w, cy); c.lineTo(0, cy); c.fill();
    // chão
    r(c, 0, cy - 6, w, h - cy + 6, '#141110');
    for (let q = 0; q < 30; q++) r(c, (q * 71) % w, cy + (q * 37) % (h - cy), 6 + q % 8, 2, '#1e1915');
    // cratera (fundo)
    c.fillStyle = '#070505'; c.beginPath(); c.ellipse(cx, cy, 96, 20, 0, 0, 7); c.fill();
    // luz verde saindo da cratera
    const luz = t < 190 ? 0 : Math.min(1, (t - 190) / 60);
    if (luz > 0) {
      const lw = 20 + luz * 60 + Math.sin(t / 3) * 4;
      c.globalAlpha = 0.18 * luz * k; c.fillStyle = cor; c.fillRect(cx - lw, 0, lw * 2, cy);
      c.globalAlpha = 0.35 * luz * k; c.fillRect(cx - lw * 0.5, 0, lw, cy);
      c.globalAlpha = 0.6 * luz * k; c.fillStyle = cor2; c.fillRect(cx - lw * 0.15, 0, lw * 0.3, cy);
      c.globalAlpha = 0.5 * luz * k; c.fillStyle = cor; c.beginPath(); c.ellipse(cx, cy, 90, 18, 0, 0, 7); c.fill();
      c.globalAlpha = k;
    }
    // ele sobe devagar (de dentro da cratera)
    const sobe = t < 260 ? 0 : Math.min(1, (t - 260) / 200);
    if (sobe > 0) {
      const esc = 3, pe = cy + 90 - sobe * 100; // pé: sai de baixo da borda até ficar acima dela
      c.save();
      c.beginPath(); c.rect(0, 0, w, cy + 2); c.clip(); // só aparece acima da borda da cratera
      // aura verde (chamas que sobem)
      for (let q = 0; q < 26; q++) {
        const a = (q / 26) * Math.PI * 2, rr = 30 + Math.sin(t / 4 + q * 1.7) * 6;
        const fx = cx + Math.cos(a) * rr * 0.8, fy = pe - 40 + Math.sin(a) * rr * 1.3 - ((t * 2 + q * 13) % 30);
        c.globalAlpha = 0.35 * k; r(c, fx - 3, fy - 6, 6, 10, q % 3 ? cor : cor2);
      }
      c.globalAlpha = 0.22 * k; c.fillStyle = cor; c.beginPath(); c.ellipse(cx, pe - 38, 34 + Math.sin(t / 5) * 3, 56, 0, 0, 7); c.fill();
      c.globalAlpha = k;
      c.imageSmoothingEnabled = false;
      c.translate(cx, pe); c.scale(esc, esc);
      AWL.sprites.desenhar(c, d, sobe >= 1 ? 'especial' : 'parado', Math.floor(t / 18), 0, 0, 1);
      c.restore();
    }
    // pedras flutuando para cima
    if (t > 230) for (let q = 0; q < 14; q++) {
      const px = cx + ((q * 47) % 220) - 110, py = cy - (((t - 230) * (0.3 + (q % 4) * 0.15) + q * 20) % 160);
      r(c, px, py, 3 + q % 3, 2 + q % 2, '#2b241e');
    }
    // borda da frente da cratera
    c.globalAlpha = k; c.strokeStyle = '#2a2219'; c.lineWidth = 4; c.beginPath(); c.ellipse(cx, cy, 98, 21, 0, 0.05, Math.PI - 0.05); c.stroke();
    // partículas verdes
    if (luz > 0) for (let q = 0; q < 30; q++) { const px = cx + U.alea(-90, 90), py = cy - U.alea(0, 150) * luz; r(c, px, py, 2, 2, Math.random() < 0.5 ? cor : cor2); }
    c.restore();
    // barras de cinema
    r(c, 0, 0, w, 22, '#000'); r(c, 0, h - 22, w, 22, '#000');
    // clarão final
    if (t > 470) { c.globalAlpha = Math.min(1, (t - 470) / 50); r(c, 0, 0, w, h, cor2); c.globalAlpha = 1; }
  }

  // portal giratório
  function portal(c, x, y, t, k, cor) {
    for (let q = 0; q < 4; q++) {
      c.strokeStyle = cor; c.globalAlpha = (0.25 + q * 0.15) * k; c.lineWidth = 2;
      c.beginPath(); c.ellipse(x, y, (60 - q * 12) * k, (24 - q * 5) * k, 0, t / 20 + q, t / 20 + q + 4.5); c.stroke();
    }
    c.globalAlpha = 1;
  }
})(window.AWL);
