'use strict';
/* =====================================================================
 * mapas.js — mapas do Tower Defense (visão de cima, 3/4).
 *
 * Grade de 30 × 17 tiles de 16 px (480 × 272). A linha de cima e as
 * linhas 14-16 ficam sob as barras da partida, então os caminhos ficam
 * nas linhas 3-12 e as vagas nas linhas 3-13.
 *
 * Cada mapa tem:
 *   caminhos: lista de caminhos; cada um é uma lista de pontos [col, lin]
 *             ligados em linha reta (horizontal/vertical). Mapas
 *             avançados têm mais de um caminho (eles se juntam).
 *   tema:     folha | grandline | soulsociety | namekusei
 *   seed:     semente da decoração (árvores, casas, pedras...)
 * As VAGAS (onde dá para colocar unidades) são tiles perto do caminho
 * que não têm decoração — sempre as mesmas para o mesmo mapa.
 * ===================================================================== */
(function (AWL) {
  const U = AWL.util;
  const T = 16, COLS = 40, LINS = 23, LIN_MIN = 2, LIN_MAX = 20; // mapa maior que a tela (a câmera anda); vagas entre LIN_MIN e LIN_MAX
  const ESC_MAPA = 4 / 3; // os traçados abaixo foram feitos na grade antiga de 30x17: viram 40x23 (caminhos mais longos e mais espaço)
  const escalar = (pts) => pts.map(([c, l]) => [c < 0 ? c : Math.round(c * ESC_MAPA), l < 0 ? l : Math.round(l * ESC_MAPA) + 2]); // +2 linhas: centraliza na altura nova (quem entra por cima continua na linha -1)

  // pontos nas LINHAS da grade (cantos dos tiles): o caminho tem 2 tiles de largura
  // (32 px), mais largo que qualquer inimigo, e eles andam pelo meio dele.
  AWL.MAPAS = {
    folha_a: { nome: 'Portões da Vila', tema: 'folha', seed: 11,
      caminhos: [[[-1, 4], [7, 4], [7, 11], [15, 11], [15, 4], [22, 4], [22, 11], [27, 11]]] },
    folha_b: { nome: 'Floresta da Morte', tema: 'folha', seed: 23,
      caminhos: [[[-1, 3], [9, 3], [9, 8], [16, 8], [16, 4], [23, 4], [23, 11], [28, 11]],
                 [[-1, 13], [9, 13], [9, 8], [16, 8], [16, 4], [23, 4], [23, 11], [28, 11]]] },
    grandline_a: { nome: 'Porto de Water 7', tema: 'grandline', seed: 5,
      caminhos: [[[-1, 7], [4, 7], [4, 3], [11, 3], [11, 12], [18, 12], [18, 3], [25, 3], [25, 8], [28, 8]]] },
    grandline_b: { nome: 'Marineford', tema: 'grandline', seed: 37,
      caminhos: [[[-1, 3], [8, 3], [8, 7], [21, 7], [21, 11], [28, 11]],
                 [[-1, 12], [15, 12], [15, 7], [21, 7], [21, 11], [28, 11]]] },
    soulsociety_a: { nome: 'Seireitei', tema: 'soulsociety', seed: 8,
      caminhos: [[[-1, 3], [26, 3], [26, 13], [4, 13], [4, 8], [19, 8]]] },
    soulsociety_b: { nome: 'Colina Sōkyoku', tema: 'soulsociety', seed: 41,
      caminhos: [[[-1, 5], [10, 5], [10, 10], [21, 10], [21, 6], [28, 6]],
                 [[16, -1], [16, 10], [21, 10], [21, 6], [28, 6]]] },
    namekusei_a: { nome: 'Planícies de Namek', tema: 'namekusei', seed: 3,
      caminhos: [[[-1, 11], [5, 11], [5, 4], [10, 4], [10, 12], [16, 12], [16, 4], [21, 4], [21, 12], [26, 12], [26, 7], [28, 7]]] },
    namekusei_b: { nome: 'Nave do Freeza', tema: 'namekusei', seed: 29,
      caminhos: [[[-1, 3], [7, 3], [7, 8], [19, 8], [19, 12], [28, 12]],
                 [[-1, 13], [12, 13], [12, 8], [19, 8], [19, 12], [28, 12]]] },
    // Solo Leveling: dungeon do Gate (atos 1-3) e Ilha de Jeju (atos 4-5)
    gate_a: { nome: 'Dungeon do Gate Duplo', tema: 'gate', seed: 17,
      caminhos: [[[-1, 4], [5, 4], [5, 12], [11, 12], [11, 4], [17, 4], [17, 12], [23, 12], [23, 6], [28, 6]]] },
    gate_b: { nome: 'Ilha de Jeju', tema: 'jeju', seed: 47,
      caminhos: [[[-1, 3], [6, 3], [6, 9], [14, 9], [14, 4], [22, 4], [22, 11], [28, 11]],
                 [[-1, 13], [9, 13], [9, 9], [14, 9], [14, 4], [22, 4], [22, 11], [28, 11]]] },
    // Morioh (atos 1-3) e a Mansão no Cairo (atos 4-5)
    morioh_a: { nome: 'Ruas de Morioh', tema: 'morioh', seed: 61,
      caminhos: [[[-1, 6], [6, 6], [6, 11], [13, 11], [13, 4], [20, 4], [20, 10], [28, 10]]] },
    cairo_b: { nome: 'Mansão no Cairo', tema: 'cairo', seed: 83,
      caminhos: [[[-1, 3], [8, 3], [8, 8], [17, 8], [17, 12], [28, 12]],
                 [[-1, 12], [11, 12], [11, 8], [17, 8], [17, 12], [28, 12]]] },
    // Terra dos Caçadores: 3 mapas — Torre Celestial (atos 1-2), Greed Island (atos 3-4), Palácio de East Gorteau (ato 5)
    torre_a: { nome: 'Torre Celestial', tema: 'torre', seed: 71,
      caminhos: [[[-1, 8], [4, 8], [4, 3], [10, 3], [10, 12], [16, 12], [16, 3], [22, 3], [22, 9], [28, 9]]] },
    greed_b: { nome: 'Greed Island', tema: 'greed', seed: 97,
      caminhos: [[[-1, 4], [7, 4], [7, 10], [14, 10], [14, 5], [21, 5], [21, 11], [28, 11]],
                 [[-1, 13], [10, 13], [10, 10], [14, 10], [14, 5], [21, 5], [21, 11], [28, 11]]] },
    palacio_c: { nome: 'Palácio de East Gorteau', tema: 'palacio', seed: 113,
      caminhos: [[[-1, 3], [12, 3], [12, 7], [18, 7], [18, 12], [28, 12]],
                 [[-1, 9], [6, 9], [6, 12], [12, 12], [12, 7], [18, 7], [18, 12], [28, 12]]] },
    // Reino de Britannia: 3 mapas — Reino de Liones (atos 1-2), Floresta do Rei Fada (atos 3-4), Reino dos Demônios (ato 5)
    liones_a: { nome: 'Reino de Liones', tema: 'liones', seed: 127,
      caminhos: [[[-1, 4], [6, 4], [6, 11], [12, 11], [12, 5], [19, 5], [19, 12], [24, 12], [24, 7], [28, 7]]] },
    fada_b: { nome: 'Floresta do Rei Fada', tema: 'fada', seed: 139,
      caminhos: [[[-1, 3], [9, 3], [9, 8], [16, 8], [16, 4], [23, 4], [23, 10], [28, 10]],
                 [[-1, 12], [5, 12], [5, 8], [16, 8], [16, 4], [23, 4], [23, 10], [28, 10]]] },
    demonio_c: { nome: 'Reino dos Demônios', tema: 'demonio', seed: 151,
      caminhos: [[[-1, 2], [7, 2], [7, 7], [14, 7], [14, 12], [21, 12], [21, 6], [28, 6]],
                 [[-1, 10], [10, 10], [10, 7], [14, 7], [14, 12], [21, 12], [21, 6], [28, 6]]] },
    // Reino de Lugunica: 3 mapas — Capital Real (atos 1-2), Mansão Roswaal (atos 3-4), Santuário (ato 5)
    capital_a: { nome: 'Capital Real', tema: 'capital', seed: 163,
      caminhos: [[[-1, 3], [8, 3], [8, 10], [15, 10], [15, 4], [22, 4], [22, 11], [28, 11]]] },
    mansao_b: { nome: 'Mansão Roswaal', tema: 'mansao', seed: 173,
      caminhos: [[[-1, 6], [5, 6], [5, 2], [12, 2], [12, 12], [19, 12], [19, 6], [28, 6]],
                 [[-1, 12], [12, 12], [19, 12], [19, 6], [28, 6]]] },
    santuario_c: { nome: 'Santuário', tema: 'santuario', seed: 181,
      caminhos: [[[-1, 2], [6, 2], [6, 8], [11, 8], [11, 3], [17, 3], [17, 11], [23, 11], [23, 7], [28, 7]],
                 [[-1, 12], [6, 12], [6, 8], [11, 8], [11, 3], [17, 3], [17, 11], [23, 11], [23, 7], [28, 7]]] },
  };

  /* ---------------- temas (cores) ---------------- */
  const TEMAS = {
    folha:       { chao: ['#5f9e3f', '#579537', '#66a646'], det: '#7fbf55', cam: '#b98f5e', camB: '#8c6a43', camD: '#cfa673', vaga: '#e8f5c8', base: '#e65c2e' },
    grandline:   { chao: ['#e3c98a', '#dcc080', '#e9d39a'], det: '#f3e3b5', cam: '#8f5d34', camB: '#5e3a1f', camD: '#a87043', vaga: '#fff6d6', base: '#e8332a', agua: '#2f8fd8' },
    soulsociety: { chao: ['#d7d1c3', '#cfc8b8', '#ded9cc'], det: '#bdb5a3', cam: '#6c6862', camB: '#46433f', camD: '#827d76', vaga: '#ffffff', base: '#f5f5f5' },
    namekusei:   { chao: ['#68b98d', '#5fb084', '#74c497'], det: '#93dbb1', cam: '#d4dc8e', camB: '#a2ab5e', camD: '#e4eaa6', vaga: '#eafff0', base: '#5cbf6a', agua: '#33c3b5' },
    gate:        { chao: ['#2c2a3c', '#282637', '#312e43'], det: '#423d5e', cam: '#4d4766', camB: '#363150', camD: '#5d567a', vaga: '#b39dff', base: '#5b3df0' },
    morioh:      { chao: ['#7fae5e', '#77a656', '#86b666'], det: '#9cc77a', cam: '#8a8a94', camB: '#62626c', camD: '#a4a4ae', vaga: '#f0f6e0', base: '#d0408a' },
    cairo:       { chao: ['#4a3a52', '#44354c', '#504059'], det: '#5e4c68', cam: '#b8a074', camB: '#8a7450', camD: '#d0b88a', vaga: '#ffe8b0', base: '#ffd23a' },
    torre:       { chao: ['#5a6272', '#555d6c', '#606878'], det: '#6e7686', cam: '#c8b89a', camB: '#9a8a6c', camD: '#ddd0b4', vaga: '#e8f0ff', base: '#2e9e4a' },
    greed:       { chao: ['#5aa060', '#52985a', '#62a868'], det: '#7cc080', cam: '#c8a878', camB: '#987850', camD: '#dcc098', vaga: '#eaffe0', base: '#ffc830', agua: '#3a9ad8' },
    liones:      { chao: ['#6aa84a', '#62a042', '#72b052'], det: '#88c468', cam: '#a8a090', camB: '#7a7466', camD: '#c4bcac', vaga: '#f0f8e0', base: '#c62838' },
    fada:        { chao: ['#2e6a4a', '#2a6244', '#327250'], det: '#4a9a6a', cam: '#6a5a3a', camB: '#4a3e28', camD: '#8a7a52', vaga: '#d8ffe8', base: '#9ccc65', agua: '#3ab8c8' },
    demonio:     { chao: ['#2a1a24', '#261620', '#2e1e28'], det: '#3e2634', cam: '#3a2a2a', camB: '#241818', camD: '#4e3434', vaga: '#ffb0b0', base: '#b71c1c' },
    capital:     { chao: ['#7aa858', '#72a050', '#82b060'], det: '#94c070', cam: '#b8ac98', camB: '#8a806e', camD: '#d0c6b2', vaga: '#f4f0e0', base: '#7e57c2' },
    mansao:      { chao: ['#4e9a56', '#48924f', '#56a25e'], det: '#6ab872', cam: '#d8c8a0', camB: '#a8987a', camD: '#ece0c0', vaga: '#e8ffe8', base: '#5e35b1', agua: '#4fa8d8' },
    santuario:   { chao: ['#2e4a3a', '#2a4434', '#325040'], det: '#3e6450', cam: '#5a5248', camB: '#3e3830', camD: '#6e665a', vaga: '#e0d0ff', base: '#4a148c' },
    palacio:     { chao: ['#3a2e2a', '#342824', '#40332e'], det: '#4e3e36', cam: '#8a1e2a', camB: '#5a1018', camD: '#a83040', vaga: '#ffd8a0', base: '#c8a040' },
    jeju:        { chao: ['#3d4a3e', '#384538', '#435244'], det: '#56664f', cam: '#6f6458', camB: '#4e463d', camD: '#857a6c', vaga: '#d7ccff', base: '#5b3df0', agua: '#1d3550' },
  };

  /* ---------------- semente fixa ---------------- */
  function rng(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

  /* ---------------- montagem ----------------
   * transforma a definição em dados prontos: caminhos em pixels,
   * tiles do caminho, vagas e decoração. */
  function montar(id) {
    const def = AWL.MAPAS[id];
    const tem = TEMAS[def.tema];
    const r = rng(def.seed);
    const noCaminho = new Set();
    const defCam = def.caminhos.map(escalar);
    const caminhos = defCam.map((pts) => {
      const px = pts.map(([c, l]) => ({ x: c * T, y: l * T }));
      const segs = []; let total = 0;
      for (let i = 0; i < px.length - 1; i++) {
        const a = px[i], b = px[i + 1], len = Math.hypot(b.x - a.x, b.y - a.y);
        segs.push({ a, b, len, ini: total }); total += len;
      }
      // marca os tiles do caminho
      for (let i = 0; i < pts.length - 1; i++) {
        const [c1, l1] = pts[i], [c2, l2] = pts[i + 1];
        const n = Math.max(Math.abs(c2 - c1), Math.abs(l2 - l1));
        for (let k = 0; k <= n; k++) {
          const c0 = c1 + Math.sign(c2 - c1) * k, l0 = l1 + Math.sign(l2 - l1) * k;
          for (const [c, l] of [[c0 - 1, l0 - 1], [c0, l0 - 1], [c0 - 1, l0], [c0, l0]]) // 2 x 2 tiles em volta do ponto
            if (c >= 0 && c < COLS && l >= 0 && l < LINS) noCaminho.add(c + ',' + l);
        }
      }
      return { px, segs, total };
    });
    const fim = defCam[0][defCam[0].length - 1];
    const base = { c: fim[0], l: fim[1], x: fim[0] * T, y: fim[1] * T };
    // distância de cada tile ao caminho (Chebyshev)
    const dist = (c, l) => {
      let m = 99;
      for (const k of noCaminho) { const [a, b] = k.split(',').map(Number); m = Math.min(m, Math.max(Math.abs(a - c), Math.abs(b - l))); }
      return m;
    };
    /* vagas e colinas são BLOCOS 2x2 (chave = tile de cima à esquerda): quadrados grandes, fáceis de tocar */
    const agua = new Set(), deco = [];
    const pertoBase = (c, l) => c >= base.c - 3 && c <= base.c + 1 && l >= base.l - 3 && l <= base.l + 1;
    for (let l = 0; l < LINS; l++) for (let c = 0; c < COLS; c++) {
      const k = c + ',' + l;
      if (noCaminho.has(k)) continue;
      const lago = def.tema === 'grandline' || Math.sin(c * 0.45 + def.seed) + Math.cos(l * 0.6 + def.seed * 0.3) > 1.1; // lagos de Namek
      if (tem.agua && dist(c, l) >= 5 && lago) agua.add(k);
    }
    /* posicionamento LIVRE: não há mais vagas fixas. Obstáculos (árvores, pedras, casas...) bloqueiam
     * unidades do chão; perto do caminho fica quase limpo para as curvas e retas longas serem disputadas. */
    const BLOQUEIA = new Set(['barraca', 'sebe', 'lapide', 'arvore_f', 'estandarte', 'chifre', 'coluna', 'estatua', 'placa_carta', 'poste', 'obelisco', 'caixao', 'tocha_c', 'arvore', 'casa', 'pedra', 'palmeira', 'barril', 'caixote', 'cerejeira', 'casa_s', 'lanterna', 'arvore_n', 'domo', 'pedra_n', 'cristal', 'pilar', 'tocha', 'casulo']);
    const bloqueio = new Set(), proibido = new Set();
    for (let l = 0; l < LINS; l++) for (let c = 0; c < COLS; c++) if (pertoBase(c, l)) proibido.add(c + ',' + l);
    for (let l = 0; l < LINS; l++) for (let c = 0; c < COLS; c++) {
      const k = c + ',' + l;
      if (noCaminho.has(k) || agua.has(k) || pertoBase(c, l)) continue;
      const dd = dist(c, l), y = r();
      const dens = dd <= 1 ? 0.06 : dd <= 2 ? 0.14 : dd <= 4 ? 0.3 : 0.55;
      if (y >= dens) continue;
      let tipo = decoTema(def.tema, r());
      if (dd <= 1 && BLOQUEIA.has(tipo)) tipo = def.tema === 'grandline' ? 'concha' : def.tema === 'namekusei' ? 'arbusto_n' : def.tema === 'gate' || def.tema === 'jeju' || def.tema === 'cairo' || def.tema === 'palacio' || def.tema === 'demonio' || def.tema === 'santuario' ? 'osso' : def.tema === 'fada' ? 'cogumelo' : 'arbusto'; // colado no caminho: só enfeite baixo
      deco.push({ c, l, tipo, v: r() });
      if (BLOQUEIA.has(tipo)) bloqueio.add(k);
    }
    const vagas = new Set(), colinas = new Set(), tileBloco = new Map(); // mantidos vazios (compatibilidade)
    return { id, def, tem, caminhos, noCaminho, vagas, colinas, tileBloco, bloqueio, proibido, deco, agua, base, fundo: null, t: 0, W: COLS * T, H: LINS * T };
  }
  function decoTema(tema, x) {
    const L = {
      folha: [['arvore', 0.45], ['arbusto', 0.65], ['casa', 0.78], ['pedra', 0.88], ['flores', 1]],
      grandline: [['palmeira', 0.35], ['barril', 0.55], ['pedra', 0.72], ['caixote', 0.86], ['concha', 1]],
      soulsociety: [['cerejeira', 0.3], ['casa_s', 0.55], ['lanterna', 0.68], ['pedra', 0.8], ['arbusto', 1]],
      namekusei: [['arvore_n', 0.42], ['domo', 0.55], ['pedra_n', 0.75], ['arbusto_n', 1]],
      gate: [['cristal', 0.3], ['pilar', 0.48], ['pedra', 0.66], ['osso', 0.86], ['tocha', 1]],
      morioh: [['casa', 0.25], ['arvore', 0.5], ['poste', 0.62], ['arbusto', 0.8], ['flores', 1]],
      cairo: [['obelisco', 0.2], ['palmeira', 0.4], ['caixao', 0.52], ['tocha_c', 0.7], ['pedra', 1]],
      torre: [['coluna', 0.3], ['pedra', 0.5], ['arbusto', 0.8], ['flores', 1]],
      greed: [['arvore', 0.35], ['pedra', 0.52], ['placa_carta', 0.62], ['arbusto', 0.84], ['flores', 1]],
      palacio: [['coluna', 0.25], ['estatua', 0.38], ['tocha_c', 0.58], ['casulo', 0.72], ['osso', 1]],
      liones: [['arvore', 0.3], ['casa', 0.45], ['estandarte', 0.55], ['pedra', 0.68], ['arbusto', 0.84], ['flores', 1]],
      fada: [['arvore_f', 0.38], ['cogumelo', 0.6], ['arbusto', 0.78], ['flores', 1]],
      demonio: [['chifre', 0.3], ['fenda', 0.52], ['osso', 0.72], ['pedra', 0.86], ['tocha_d', 1]],
      capital: [['casa', 0.28], ['barraca', 0.42], ['poste', 0.52], ['arvore', 0.66], ['caixote', 0.76], ['arbusto', 0.88], ['flores', 1]],
      mansao: [['sebe', 0.26], ['arvore', 0.44], ['estatua', 0.52], ['flores', 0.76], ['arbusto', 1]],
      santuario: [['arvore_n', 0.3], ['lapide', 0.5], ['cristal', 0.6], ['pedra', 0.76], ['cogumelo', 0.86], ['osso', 1]],
      jeju: [['casulo', 0.3], ['pedra', 0.55], ['cristal', 0.7], ['osso', 1]],
    }[tema];
    return L.find(([, p]) => x <= p)[0];
  }

  /* ---------------- desenho estático (feito uma vez) ---------------- */
  function desenharFundo(M) {
    const cv = document.createElement('canvas'); cv.width = COLS * T; cv.height = LINS * T;
    const c = cv.getContext('2d');
    const tem = M.tem, r = rng(M.def.seed + 100);
    const px = (x, y, w, h, cor) => { c.fillStyle = cor; c.fillRect(Math.round(x), Math.round(y), w, h); };
    // chão
    for (let l = 0; l < LINS; l++) for (let ci = 0; ci < COLS; ci++) {
      const x = ci * T, y = l * T;
      px(x, y, T, T, tem.chao[Math.floor(r() * 3)]);
      for (let i = 0; i < 4; i++) px(x + Math.floor(r() * 15), y + Math.floor(r() * 15), 1, r() < 0.5 ? 2 : 1, tem.det);
      if (M.def.tema === 'soulsociety') { px(x, y + 15, T, 1, '#c3bba9'); px(x + (l % 2 ? 8 : 0), y, 1, T, '#c3bba9'); }
    }
    // água
    for (const k of M.agua) {
      const [ci, l] = k.split(',').map(Number), x = ci * T, y = l * T;
      px(x, y, T, T, tem.agua);
      if (r() < 0.6) px(x + Math.floor(r() * 10), y + Math.floor(r() * 14), 4, 1, U.tom(tem.agua, 1.3));
      // borda de areia/espuma onde encosta na terra
      const viz = (a, b) => !M.agua.has(a + ',' + b) && a >= 0 && a < COLS && b >= 0 && b < LINS;
      if (viz(ci, l - 1)) px(x, y, T, 2, '#e8f6ff');
      if (viz(ci - 1, l)) px(x, y, 2, T, '#cbe9ff');
      if (viz(ci + 1, l)) px(x + 14, y, 2, T, '#cbe9ff');
      if (viz(ci, l + 1)) px(x, y + 14, T, 2, U.tom(tem.agua, 0.75));
    }
    // caminho
    for (const k of M.noCaminho) {
      const [ci, l] = k.split(',').map(Number), x = ci * T, y = l * T;
      px(x, y, T, T, tem.cam);
      const tema = M.def.tema;
      if (tema === 'grandline') { // tábuas
        for (let i = 0; i < 4; i++) { px(x, y + i * 4 + 3, T, 1, tem.camB); }
        px(x + 3 + (l % 2) * 6, y, 1, T, tem.camB);
      } else if (tema === 'morioh') { // asfalto com faixa
        for (let i = 0; i < 3; i++) px(x + Math.floor(r() * 15), y + Math.floor(r() * 15), 1, 1, tem.camD);
        if ((ci + l) % 2) px(x + 6, y + 7, 4, 1, '#e8e0b0');
      } else if (tema === 'cairo') { // ladrilhos de pedra
        px(x, y + 7, T, 1, tem.camB); px(x + (l % 2 ? 4 : 11), y, 1, 7, tem.camB); px(x + (l % 2 ? 11 : 4), y + 8, 1, 8, tem.camB);
        px(x + 1, y + 1, 4, 1, tem.camD); px(x + 8, y + 9, 3, 1, tem.camD);
      } else if (tema === 'torre') { // piso da arena (placas quadradas)
        px(x, y + 15, T, 1, tem.camB); px(x + 15, y, 1, T, tem.camB); px(x + 1, y + 1, 6, 1, tem.camD); px(x + 9, y + 9, 3, 1, tem.camD);
      } else if (tema === 'liones') { // calçamento de pedra redonda
        px(x + 1, y + 1, 6, 5, tem.camD); px(x + 9, y + 2, 5, 5, tem.camD); px(x + 3, y + 8, 5, 6, tem.camD); px(x + 10, y + 9, 5, 5, tem.camD);
        px(x + 1, y + 6, 6, 1, tem.camB); px(x + 9, y + 7, 5, 1, tem.camB); px(x + 3, y + 14, 5, 1, tem.camB); px(x + 10, y + 14, 5, 1, tem.camB);
      } else if (tema === 'fada') { // trilha de terra com musgo e pontinhos de luz
        for (let i = 0; i < 3; i++) px(x + Math.floor(r() * 15), y + Math.floor(r() * 15), 2, 1, tem.camB);
        if (r() < 0.5) px(x + Math.floor(r() * 13), y + Math.floor(r() * 13), 2, 2, '#4a7a3a');
        if (r() < 0.35) px(x + Math.floor(r() * 15), y + Math.floor(r() * 15), 1, 1, '#c8ff9a');
      } else if (tema === 'demonio') { // pedra escura rachada com lava
        px(x, y + 7, T, 1, tem.camB); px(x + (l % 2 ? 5 : 11), y, 1, 7, tem.camB);
        if ((ci * 7 + l * 3) % 5 === 0) { px(x + 3, y + 10, 5, 1, '#ff3d00'); px(x + 7, y + 11, 4, 1, '#ff6d00'); px(x + 10, y + 12, 2, 1, '#ffab00'); }
        px(x + 1, y + 1, 4, 1, tem.camD);
      } else if (tema === 'capital') { // calçamento de pedra da capital
        px(x, y + 7, T, 1, tem.camB); px(x + (l % 2 ? 4 : 10), y, 1, 7, tem.camB); px(x + (l % 2 ? 11 : 5), y + 8, 1, 8, tem.camB);
        px(x + 1, y + 1, 3, 1, tem.camD); px(x + 7, y + 9, 3, 1, tem.camD);
      } else if (tema === 'mansao') { // trilha de cascalho claro do jardim
        for (let i = 0; i < 4; i++) px(x + Math.floor(r() * 15), y + Math.floor(r() * 15), 1, 1, tem.camB);
        if (r() < 0.4) px(x + Math.floor(r() * 14), y + Math.floor(r() * 14), 2, 1, tem.camD);
      } else if (tema === 'santuario') { // terra escura com pedras e brilho roxo
        for (let i = 0; i < 3; i++) px(x + Math.floor(r() * 15), y + Math.floor(r() * 15), 2, 1, tem.camB);
        if (r() < 0.25) px(x + Math.floor(r() * 15), y + Math.floor(r() * 15), 1, 1, '#b388ff');
      } else if (tema === 'palacio') { // tapete vermelho com bordado dourado
        for (let i = 0; i < 2; i++) px(x + Math.floor(r() * 15), y + Math.floor(r() * 15), 1, 1, tem.camD);
        if ((ci + l) % 3 === 0) { px(x + 6, y + 6, 4, 4, '#c8a040'); px(x + 7, y + 7, 2, 2, tem.cam); }
      } else if (tema === 'soulsociety') { // pedras
        px(x, y + 7, T, 1, tem.camB); px(x + 7, y, 1, 7, tem.camB); px(x + 3, y + 8, 1, 8, tem.camB); px(x + 12, y + 8, 1, 8, tem.camB);
        px(x + 1, y + 1, 5, 1, tem.camD); px(x + 9, y + 9, 2, 1, tem.camD);
      } else {
        for (let i = 0; i < 5; i++) px(x + Math.floor(r() * 15), y + Math.floor(r() * 15), r() < 0.5 ? 2 : 1, 1, r() < 0.5 ? tem.camB : tem.camD);
      }
      const ehC = (a, b) => M.noCaminho.has(a + ',' + b) || a < 0 || a >= COLS || b < 0;
      if (!ehC(ci, l - 1)) { px(x, y, T, 2, tem.camB); px(x, y - 1, T, 1, 'rgba(0,0,0,0.18)'); }
      if (!ehC(ci, l + 1)) { px(x, y + 14, T, 2, U.tom(tem.camB, 0.85)); px(x, y + 16, T, 2, 'rgba(0,0,0,0.22)'); }
      if (!ehC(ci - 1, l)) px(x, y, 2, T, tem.camB);
      if (!ehC(ci + 1, l)) px(x + 14, y, 2, T, tem.camB);
    }
    // vagas (plaquinhas 2x2 no chão)
    for (const k of M.vagas) {
      const [ci, l] = k.split(',').map(Number), x = ci * T, y = l * T, W2 = T * 2;
      c.globalAlpha = 0.2; px(x + 2, y + 2, W2 - 4, W2 - 4, '#000'); c.globalAlpha = 0.45;
      px(x + 1, y + 1, 7, 2, tem.vaga); px(x + 1, y + 1, 2, 7, tem.vaga);
      px(x + W2 - 8, y + 1, 7, 2, tem.vaga); px(x + W2 - 3, y + 1, 2, 7, tem.vaga);
      px(x + 1, y + W2 - 3, 7, 2, tem.vaga); px(x + 1, y + W2 - 8, 2, 7, tem.vaga);
      px(x + W2 - 8, y + W2 - 3, 7, 2, tem.vaga); px(x + W2 - 3, y + W2 - 8, 2, 7, tem.vaga);
      c.globalAlpha = 1;
    }
    // colinas 2x2 (morrinho de pedra com topo de grama e marquinha de asa)
    for (const k of M.colinas) {
      const [ci, l] = k.split(',').map(Number), x = ci * T, y = l * T, W2 = T * 2;
      c.globalAlpha = 0.3; px(x + 1, y + W2 - 4, W2 - 2, 5, '#000'); c.globalAlpha = 1;
      px(x + 1, y + 7, W2 - 2, W2 - 8, '#7a6a55');
      px(x + 1, y + W2 - 8, W2 - 2, 6, '#5a4c3c');
      px(x + 3, y + 2, W2 - 6, W2 - 11, U.tom(tem.chao[0], 1.15));
      px(x + 2, y + 4, 1, W2 - 15, U.tom(tem.chao[0], 1.15)); px(x + W2 - 3, y + 4, 1, W2 - 15, U.tom(tem.chao[0], 1.15));
      px(x + 6, y + 4, 5, 1, 'rgba(255,255,255,0.35)');
      c.globalAlpha = 0.55; // marquinha de asa
      px(x + 10, y + 12, 12, 1, '#bfe8ff'); px(x + 8, y + 10, 4, 2, '#bfe8ff'); px(x + 20, y + 10, 4, 2, '#bfe8ff'); px(x + 14, y + 13, 4, 2, '#bfe8ff');
      c.globalAlpha = 1;
    }
    // decoração (de cima para baixo, para a de baixo ficar na frente)
    M.deco.sort((a, b) => a.l - b.l || a.c - b.c);
    for (const dd of M.deco) desenharDeco(c, dd, M);
    desenharBase(c, M);
    return cv;
  }

  /* ---------------- decorações em 3/4 (com altura e sombra) ---------------- */
  function desenharDeco(c, dd, M) {
    const x = dd.c * T, y = dd.l * T, v = dd.v;
    const px = (a, b, w, h, cor) => { c.fillStyle = cor; c.fillRect(Math.round(x + a), Math.round(y + b), w, h); };
    const sombra = (w, h = 4, dy = 13) => { c.globalAlpha = 0.25; c.fillStyle = '#000'; c.beginPath(); c.ellipse(x + 8, y + dy, w, h, 0, 0, 7); c.fill(); c.globalAlpha = 1; };
    const bola = (cx, cy, rr, cor) => { c.fillStyle = cor; c.beginPath(); c.arc(x + cx, y + cy, rr, 0, 7); c.fill(); };
    switch (dd.tipo) {
      case 'arvore': {
        sombra(7); px(7, 6, 3, 8, '#5b3a22'); px(7, 6, 1, 8, '#7a5233');
        const g = v < 0.5 ? '#2f7a32' : '#367f2e';
        bola(8, 3, 7, U.tom(g, 0.7)); bola(8, 2, 6, g); bola(6, 0, 3, U.tom(g, 1.25)); px(10, 4, 2, 1, U.tom(g, 1.2));
        break;
      }
      case 'arbusto': case 'arbusto_n': {
        const g = dd.tipo === 'arbusto_n' ? '#3f9e7a' : M.def.tema === 'soulsociety' ? '#5e8f4a' : '#3f8a35';
        sombra(6, 3); bola(5, 10, 4, U.tom(g, 0.8)); bola(10, 10, 4, U.tom(g, 0.8)); bola(8, 8, 4, g); px(6, 6, 2, 1, U.tom(g, 1.3));
        if (v < 0.3) { px(4, 8, 1, 1, '#ff6b9a'); px(11, 9, 1, 1, '#ff6b9a'); }
        break;
      }
      case 'flores': { for (let i = 0; i < 5; i++) { const a = (i * 37 + v * 50) % 12, b = (i * 23 + v * 70) % 12; px(2 + a, 2 + b, 2, 2, ['#ffeb3b', '#ff6b9a', '#ffffff', '#b388ff'][i % 4]); px(2 + a, 4 + b, 1, 2, '#2f7a32'); } break; }
      case 'casa': {
        sombra(8, 3, 15); px(2, 6, 12, 9, '#e9dcc0'); px(2, 13, 12, 2, '#c8b894');
        px(6, 10, 4, 5, '#6b4423'); px(11, 8, 2, 2, '#7ec8ff');
        const tel = v < 0.5 ? '#c0392b' : '#d46a1f';
        c.fillStyle = tel; c.beginPath(); c.moveTo(x, y + 7); c.lineTo(x + 8, y - 1); c.lineTo(x + 16, y + 7); c.fill();
        px(0, 6, 16, 2, U.tom(tel, 0.7)); px(7, 0, 2, 2, U.tom(tel, 1.3));
        break;
      }
      case 'pedra': case 'pedra_n': {
        const g = dd.tipo === 'pedra_n' ? '#8fa3a8' : '#8d8a83';
        sombra(6, 3); px(3, 7, 10, 6, U.tom(g, 0.75)); px(4, 5, 8, 6, g); px(5, 5, 4, 2, U.tom(g, 1.3));
        break;
      }
      case 'palmeira': {
        sombra(7); for (let i = 0; i < 9; i++) px(7 + Math.round(Math.sin(i / 3) * 1.5), 5 + i, 2, 1, i % 2 ? '#8a5a32' : '#a8743f');
        const g = '#2f9e44';
        for (const [dx, dy] of [[-6, 1], [6, 1], [-4, -2], [4, -2], [0, -3]]) { c.strokeStyle = g; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 8, y + 4); c.quadraticCurveTo(x + 8 + dx * 0.6, y + dy - 2, x + 8 + dx, y + 4 + dy + 3); c.stroke(); }
        px(6, 3, 2, 2, '#6b4423'); px(9, 4, 2, 2, '#6b4423');
        break;
      }
      case 'barril': { sombra(5, 3); px(4, 4, 8, 10, '#8f5d34'); px(4, 4, 8, 1, '#5e3a1f'); px(4, 7, 8, 1, '#3d3d3d'); px(4, 11, 8, 1, '#3d3d3d'); px(5, 5, 2, 8, '#a87043'); break; }
      case 'caixote': { sombra(6, 3); px(3, 5, 10, 9, '#b07a42'); px(3, 5, 10, 1, '#d29a5c'); px(3, 5, 1, 9, '#7a5028'); px(12, 5, 1, 9, '#7a5028'); px(3, 9, 10, 1, '#7a5028'); break; }
      case 'concha': { px(5, 10, 5, 3, '#ffb3c1'); px(6, 9, 3, 1, '#ffd1dc'); px(11, 6, 3, 2, '#fff'); break; }
      case 'cerejeira': {
        sombra(7); px(7, 6, 3, 8, '#5b3a22');
        bola(8, 3, 7, '#d46a92'); bola(8, 2, 6, '#f28cb1'); bola(6, 0, 3, '#ffc2d8');
        px(2, 13, 1, 1, '#f28cb1'); px(13, 12, 1, 1, '#f28cb1');
        break;
      }
      case 'casa_s': {
        sombra(8, 3, 15); px(1, 6, 14, 9, '#f5f2ea'); px(1, 13, 14, 2, '#d6d0c2');
        px(4, 9, 3, 6, '#5a4a3a'); px(9, 9, 4, 3, '#3a3a3a'); px(10, 9, 1, 3, '#d6d0c2');
        px(-1, 3, 18, 4, '#3b3f4a'); px(-1, 6, 18, 1, '#23262d'); px(1, 2, 14, 1, '#545a68');
        break;
      }
      case 'lanterna': { sombra(4, 2); px(6, 5, 4, 9, '#9a948a'); px(5, 4, 6, 2, '#6f6a62'); px(6, 7, 4, 3, '#ffd54f'); px(5, 13, 6, 1, '#6f6a62'); break; }
      case 'arvore_n': {
        sombra(5); px(7, 2, 2, 12, '#7a8f5a'); px(7, 2, 1, 12, '#98ad72');
        bola(8, 0, 5, '#2f8f7a'); bola(8, -1, 4, '#3fb59a'); bola(7, -2, 2, '#7fe0c8');
        break;
      }
      case 'cristal': { // cristal de mana azul/roxo
        sombra(5, 3); const g = v < 0.5 ? '#4dd0ff' : '#9c7cff';
        c.fillStyle = U.tom(g, 0.6); c.beginPath(); c.moveTo(x + 4, y + 13); c.lineTo(x + 6, y + 3); c.lineTo(x + 9, y + 13); c.fill();
        c.fillStyle = g; c.beginPath(); c.moveTo(x + 7, y + 13); c.lineTo(x + 9, y - 1); c.lineTo(x + 12, y + 13); c.fill();
        px(9, 2, 1, 6, U.tom(g, 1.4)); px(5, 6, 1, 3, U.tom(g, 1.3));
        break;
      }
      case 'pilar': { sombra(6, 3); px(4, 1, 8, 13, '#4a4560'); px(4, 1, 2, 13, '#5d567a'); px(3, 0, 10, 2, '#5d567a'); px(3, 12, 10, 2, '#363150'); px(7, 5, 2, 3, '#7c4dff'); break; }
      case 'poste': { sombra(4, 2); px(7, 1, 2, 13, '#5a5a66'); px(7, 1, 1, 13, '#7a7a88'); px(5, 0, 6, 2, '#3a3a44'); px(6, 2, 4, 2, '#ffe8a0'); px(5, 13, 6, 1, '#3a3a44'); break; }
      case 'obelisco': { sombra(5, 2); px(5, 2, 6, 12, '#c8b07a'); px(5, 2, 2, 12, '#e0cc98'); px(6, -1, 4, 3, '#d8c08a'); px(7, -3, 2, 2, '#ffd23a'); px(7, 6, 2, 1, '#8a7450'); px(7, 9, 2, 1, '#8a7450'); px(4, 13, 8, 2, '#8a7450'); break; }
      case 'caixao': { sombra(6, 3); px(4, 3, 8, 11, '#3a1e14'); px(5, 2, 6, 1, '#3a1e14'); px(5, 4, 6, 9, '#5a3020'); px(7, 5, 2, 6, '#ffd23a'); px(6, 7, 4, 1, '#ffd23a'); break; }
      case 'tocha_c': { sombra(4, 2); px(7, 5, 2, 9, '#5b3a22'); px(6, 4, 4, 2, '#3a3a3a'); bola(8, 2, 2.5, '#ff8a1f'); bola(8, 1, 1.5, '#ffe14a'); break; }
      case 'coluna': { sombra(6, 3); px(5, 1, 6, 13, '#d8d0c0'); px(5, 1, 2, 13, '#f0eadc'); px(10, 1, 1, 13, '#a8a090'); px(4, 0, 8, 2, '#bcb4a4'); px(4, 13, 8, 2, '#8a8274'); break; }
      case 'estatua': { sombra(6, 3); px(4, 11, 8, 4, '#6a6058'); bola(8, 4, 3, '#8a8a7a'); px(6, 7, 4, 5, '#8a8a7a'); px(5, 1, 1, 3, '#8a8a7a'); px(10, 1, 1, 3, '#8a8a7a'); px(7, 4, 1, 1, '#ff1744'); break; }
      case 'placa_carta': { sombra(5, 2); px(7, 8, 2, 6, '#5b3a22'); px(3, 0, 10, 9, '#1a1a1a'); px(4, 1, 8, 7, '#f0e8d0'); px(6, 2, 4, 1, '#c03030'); px(5, 4, 6, 1, '#2a2a2a'); px(5, 6, 4, 1, '#2a2a2a'); break; }
      case 'arvore_f': { // árvore gigante da floresta das fadas (copa azul-esverdeada com brilhos)
        sombra(8); px(6, 6, 4, 9, '#4a3020'); px(6, 6, 1, 9, '#6a4a30'); px(4, 13, 8, 2, '#3a2414');
        const g = v < 0.5 ? '#2a8a6a' : '#3a9a5a'; bola(8, 4, 7, U.tom(g, 0.7)); bola(7, 3, 6, g); bola(5, 1, 3, U.tom(g, 1.25));
        px(4, 5, 1, 1, '#d8ff9a'); px(11, 2, 1, 1, '#d8ff9a'); px(8, -1, 1, 1, '#ffffff'); break;
      }
      case 'cogumelo': { // cogumelo que brilha
        const g = v < 0.5 ? '#4dd0e1' : '#ce93d8'; sombra(4, 2); px(7, 8, 2, 5, '#e8e0d0');
        c.fillStyle = g; c.beginPath(); c.arc(x + 8, y + 8, 4, Math.PI, 0); c.fill(); px(6, 5, 1, 1, '#ffffff'); px(9, 6, 1, 1, '#ffffff');
        c.globalAlpha = 0.25; bola(8, 7, 6, g); c.globalAlpha = 1; break;
      }
      case 'estandarte': { // bandeira de Liones (leão vermelho)
        sombra(4, 2); px(7, 0, 2, 14, '#5b3a22'); px(4, 1, 8, 9, '#c62838'); px(4, 1, 8, 1, '#ffd54f'); px(6, 4, 4, 3, '#ffd54f'); px(5, 10, 2, 2, '#c62838'); px(9, 10, 2, 2, '#c62838'); break;
      }
      case 'chifre': { // rocha em forma de chifre do reino dos demônios
        sombra(5, 3); c.fillStyle = '#1a0e14'; c.beginPath(); c.moveTo(x + 3, y + 14); c.quadraticCurveTo(x + 4, y + 2, x + 11, y - 2); c.quadraticCurveTo(x + 8, y + 6, x + 12, y + 14); c.fill();
        px(5, 8, 1, 4, '#4a2a34'); px(9, 1, 1, 2, '#6a3a44'); break;
      }
      case 'fenda': { px(2, 8, 5, 1, '#ff3d00'); px(6, 9, 5, 1, '#ff6d00'); px(10, 10, 3, 1, '#ffab00'); px(4, 9, 2, 1, '#8a1a00'); c.globalAlpha = 0.25; bola(8, 9, 5, '#ff3d00'); c.globalAlpha = 1; break; }
      case 'barraca': { // barraca do mercado (toldo listrado e frutas)
        sombra(7, 2); px(2, 6, 1, 8, '#5b3a22'); px(13, 6, 1, 8, '#5b3a22'); px(2, 10, 12, 4, '#8a5a32'); px(2, 10, 12, 1, '#a87444');
        for (let i = 0; i < 6; i++) px(1 + i * 2, 3, 2, 4, i % 2 ? '#fafafa' : (v < 0.5 ? '#c62828' : '#2e7d32'));
        px(4, 9, 2, 2, '#e53935'); px(7, 9, 2, 2, '#ffb300'); px(10, 9, 2, 2, '#e53935'); break;
      }
      case 'sebe': { // cerca viva podada do jardim
        sombra(7, 2); px(1, 5, 14, 9, '#2e7d32'); px(1, 5, 14, 2, '#43a047'); px(2, 4, 12, 1, '#43a047'); px(1, 12, 14, 2, '#1b5e20');
        px(4, 7, 1, 1, '#66bb6a'); px(10, 8, 1, 1, '#66bb6a'); break;
      }
      case 'lapide': { // lápide do Santuário
        sombra(5, 2); px(4, 4, 8, 10, '#78909c'); px(5, 3, 6, 1, '#78909c'); px(4, 4, 2, 10, '#90a4ae'); px(10, 4, 2, 10, '#546e7a');
        px(7, 6, 2, 5, '#455a64'); px(6, 7, 4, 1, '#455a64'); px(3, 13, 10, 2, '#4e5a50'); break;
      }
      case 'tocha_d': { sombra(4, 2); px(7, 5, 2, 9, '#2a1a1a'); px(6, 4, 4, 2, '#4a2a2a'); bola(8, 2, 2.5, '#d50000'); bola(8, 1, 1.5, '#ff8a80'); break; }
      case 'osso': { px(3, 10, 7, 2, '#d9d4c7'); px(2, 9, 2, 2, '#ece8dd'); px(9, 9, 2, 2, '#ece8dd'); px(11, 5, 3, 3, '#d9d4c7'); px(12, 6, 1, 1, '#3a3a3a'); break; }
      case 'tocha': { sombra(4, 2); px(7, 5, 2, 9, '#5b3a22'); px(6, 4, 4, 2, '#3a3a3a'); bola(8, 2, 2.5, '#5b3df0'); bola(8, 1, 1.5, '#8fd8ff'); break; }
      case 'casulo': { // ninho de formiga de Jeju
        sombra(7, 3); c.fillStyle = '#5a4b3a'; c.beginPath(); c.ellipse(x + 8, y + 8, 6, 7, 0, 0, 7); c.fill();
        px(5, 4, 6, 1, '#7a6852'); px(4, 8, 8, 1, '#7a6852'); px(5, 12, 6, 1, '#3f3428'); px(7, 6, 2, 2, '#1a1428');
        break;
      }
      case 'domo': {
        sombra(8, 3, 15); c.fillStyle = '#dfe9e4'; c.beginPath(); c.arc(x + 8, y + 12, 7, Math.PI, 0); c.fill();
        px(1, 12, 14, 3, '#c5d3cc'); px(6, 9, 3, 3, '#3d5a50'); px(4, 6, 2, 2, '#ffffff');
        break;
      }
    }
  }

  /* ---------------- base (o que os inimigos querem destruir) ---------------- */
  function desenharBase(c, M) {
    const x = M.base.x, y = M.base.y, cor = M.tem.base;
    const px = (a, b, w, h, k) => { c.fillStyle = k; c.fillRect(Math.round(x + a), Math.round(y + b), w, h); };
    c.globalAlpha = 0.3; c.fillStyle = '#000'; c.beginPath(); c.ellipse(x, y + 9, 16, 5, 0, 0, 7); c.fill(); c.globalAlpha = 1;
    switch (M.def.tema) {
      case 'folha': // portão da vila
        px(-14, -14, 4, 22, '#7a4a28'); px(10, -14, 4, 22, '#7a4a28'); px(-16, -18, 32, 5, '#2e7d32'); px(-16, -13, 32, 2, '#1b5e20');
        px(-6, -24, 12, 7, '#f5e6c8'); px(-3, -22, 6, 3, '#c0392b');
        px(-10, -6, 20, 14, '#5b3a22'); px(-9, -5, 8, 13, '#6b4423'); px(1, -5, 8, 13, '#6b4423'); break;
      case 'grandline': // navio
        px(-16, -2, 32, 9, '#6b4423'); px(-18, -4, 36, 3, '#8f5d34'); px(-14, 6, 28, 3, '#4a2e16');
        px(-1, -26, 2, 24, '#5e3a1f'); px(-12, -24, 22, 14, '#f5f5f5'); px(-12, -11, 22, 2, '#d8d8d8');
        px(-5, -21, 8, 7, '#111'); px(-3, -20, 4, 3, '#fff'); px(-4, -16, 6, 1, '#fff'); break;
      case 'soulsociety': // portão de Seireitei
        px(-15, -20, 30, 28, '#f5f2ea'); px(-15, -22, 30, 3, '#3b3f4a'); px(-17, -24, 34, 3, '#545a68');
        px(-8, -12, 16, 20, '#3a3a3a'); px(-1, -12, 2, 20, '#555'); px(-13, -17, 4, 3, '#c0392b'); px(9, -17, 4, 3, '#c0392b'); break;
      case 'gate': case 'jeju': { // portal azul do Gate (é ele que os monstros querem fechar)
        c.fillStyle = '#12072a'; c.beginPath(); c.ellipse(x, y - 6, 13, 16, 0, 0, 7); c.fill();
        c.fillStyle = '#3d1a9e'; c.beginPath(); c.ellipse(x, y - 6, 10, 13, 0, 0, 7); c.fill();
        c.fillStyle = '#4dd0ff'; c.beginPath(); c.ellipse(x, y - 6, 6, 9, 0, 0, 7); c.fill();
        c.fillStyle = '#e1f5ff'; c.beginPath(); c.ellipse(x, y - 6, 2, 4, 0, 0, 7); c.fill();
        px(-16, 6, 32, 3, '#363150'); px(-14, 4, 4, 4, '#5d567a'); px(10, 4, 4, 4, '#5d567a'); break;
      }
      case 'morioh': // casa de Morioh (telhado vinho, janelas)
        px(-15, -10, 30, 18, '#efe6d2'); px(-15, 6, 30, 2, '#c8bca0'); px(-17, -12, 34, 3, '#8a1e3a');
        c.fillStyle = '#a02848'; c.beginPath(); c.moveTo(x - 18, y - 11); c.lineTo(x, y - 24); c.lineTo(x + 18, y - 11); c.fill();
        px(-4, -2, 8, 10, '#5a3a22'); px(-12, -6, 6, 5, '#7ec8ff'); px(6, -6, 6, 5, '#7ec8ff'); px(-2, -20, 4, 4, '#ffe8a0'); break;
      case 'cairo': // portão da mansão (pedra escura e dourado)
        px(-16, -22, 7, 30, '#3a2e44'); px(9, -22, 7, 30, '#3a2e44'); px(-17, -25, 9, 4, '#5e4c68'); px(8, -25, 9, 4, '#5e4c68');
        px(-9, -16, 18, 24, '#1a1222'); px(-9, -18, 18, 3, '#ffd23a'); px(-1, -16, 2, 24, '#ffd23a');
        px(-6, -10, 3, 3, '#ffd23a'); px(3, -10, 3, 3, '#ffd23a'); px(-13, -28, 3, 3, '#ff8a1f'); px(10, -28, 3, 3, '#ff8a1f'); break;
      case 'torre': // a Torre Celestial (só a ponta dela no fim do caminho)
        px(-10, -30, 20, 38, '#c8ccd8'); px(-10, -30, 4, 38, '#e4e8f0'); px(7, -30, 3, 38, '#9aa0b0');
        px(-13, -34, 26, 5, '#8a90a0'); px(-3, -42, 6, 9, '#8a90a0'); px(-1, -46, 2, 5, '#ffd54f');
        for (let i = 0; i < 4; i++) { px(-6, -24 + i * 8, 3, 3, '#7ec8ff'); px(3, -24 + i * 8, 3, 3, '#7ec8ff'); } px(-4, 0, 8, 8, '#3a3a4a'); break;
      case 'greed': // o Livro de cartas de Greed Island (aberto)
        px(-16, -8, 32, 16, '#3a2210'); px(-15, -10, 14, 16, '#f0e8d0'); px(1, -10, 14, 16, '#f0e8d0'); px(-1, -10, 2, 17, '#5a3a1a');
        for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { px(-13 + i * 6, -8 + j * 7, 4, 5, '#c03030'); px(3 + i * 6, -8 + j * 7, 4, 5, '#2a6ab0'); }
        px(-4, -22, 8, 10, '#ffc830'); px(-3, -21, 6, 8, '#fff3b0'); px(-1, -19, 2, 4, '#c03030'); break;
      case 'palacio': // portão do palácio real (domo e ouro)
        px(-17, -14, 34, 22, '#e8dcc0'); px(-17, -16, 34, 3, '#c8a040'); c.fillStyle = '#2e7a5a'; c.beginPath(); c.arc(x, y - 16, 11, Math.PI, 0); c.fill();
        px(-1, -32, 2, 6, '#c8a040'); px(-6, -8, 12, 16, '#5a1018'); px(-5, -7, 10, 15, '#8a1e2a'); px(-1, -7, 2, 15, '#c8a040');
        px(-14, -10, 4, 5, '#3a2e2a'); px(10, -10, 4, 5, '#3a2e2a'); break;
      case 'liones': { // o Chapéu do Javali: a taverna nas costas do porco gigante Hawk Mama
        c.fillStyle = '#e8a0a8'; c.beginPath(); c.ellipse(x, y + 2, 17, 8, 0, 0, 7); c.fill();
        px(-17, 0, 34, 2, '#d08890'); px(-14, 7, 5, 4, '#d08890'); px(9, 7, 5, 4, '#d08890'); px(15, -2, 4, 3, '#d08890'); px(17, -1, 1, 1, '#3a2a2a');
        px(-11, -14, 20, 14, '#c8a878'); px(-11, -14, 20, 2, '#a88858'); px(-12, -20, 22, 7, '#6a4a2a'); px(-10, -22, 18, 3, '#7a5a3a');
        px(-3, -8, 6, 8, '#4a2a14'); px(-9, -11, 4, 4, '#ffe8a0'); px(4, -11, 4, 4, '#ffe8a0');
        px(-8, -31, 16, 10, '#6a4a2a'); px(-7, -30, 14, 8, '#c62838'); px(-4, -28, 8, 4, '#2a2a2a'); px(-2, -27, 1, 1, '#ffffff'); px(1, -27, 1, 1, '#ffffff'); break;
      }
      case 'fada': { // a Árvore Sagrada do Rei Fada
        px(-5, -18, 10, 26, '#5a3a22'); px(-5, -18, 3, 26, '#7a5233'); px(-12, 5, 24, 3, '#4a2e18'); px(-9, 3, 4, 3, '#4a2e18'); px(5, 3, 4, 3, '#4a2e18');
        c.fillStyle = '#1e6a4a'; c.beginPath(); c.ellipse(x, y - 24, 19, 12, 0, 0, 7); c.fill();
        c.fillStyle = '#2e8a5a'; c.beginPath(); c.ellipse(x - 2, y - 26, 15, 9, 0, 0, 7); c.fill();
        c.fillStyle = '#5ab07a'; c.beginPath(); c.ellipse(x - 5, y - 29, 7, 4, 0, 0, 7); c.fill();
        px(-12, -22, 2, 2, '#d8ff9a'); px(9, -28, 2, 2, '#d8ff9a'); px(2, -33, 2, 2, '#ffffff'); px(-2, -6, 4, 6, '#ffd54f'); px(-1, -5, 2, 4, '#fff3b0'); break;
      }
      case 'demonio': { // o selo das Deusas na porta do Purgatório (o que eles querem quebrar)
        px(-16, -22, 6, 30, '#2a1a24'); px(10, -22, 6, 30, '#2a1a24'); px(-18, -26, 36, 5, '#3e2634');
        c.fillStyle = '#0a0006'; c.beginPath(); c.ellipse(x, y - 6, 10, 14, 0, 0, 7); c.fill();
        c.strokeStyle = '#ffd54f'; c.lineWidth = 1; c.beginPath(); c.arc(x, y - 6, 8, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x, y - 14); c.lineTo(x, y + 2); c.moveTo(x - 8, y - 6); c.lineTo(x + 8, y - 6); c.stroke();
        px(-1, -8, 2, 4, '#fff3b0'); px(-15, -30, 3, 4, '#d50000'); px(12, -30, 3, 4, '#d50000'); break;
      }
      case 'capital': { // o castelo real de Lugunica (torres com telhado azul e bandeira do dragão)
        px(-16, -14, 32, 22, '#e8e0d0'); px(-16, -14, 32, 2, '#c8c0b0');
        px(-20, -24, 8, 32, '#ddd4c2'); px(12, -24, 8, 32, '#ddd4c2');
        c.fillStyle = '#3949ab'; c.beginPath(); c.moveTo(x - 21, y - 24); c.lineTo(x - 16, y - 34); c.lineTo(x - 11, y - 24); c.fill(); c.beginPath(); c.moveTo(x + 11, y - 24); c.lineTo(x + 16, y - 34); c.lineTo(x + 21, y - 24); c.fill();
        px(-4, -2, 8, 10, '#5d4037'); px(-3, -1, 6, 9, '#795548'); px(-12, -8, 4, 4, '#90caf9'); px(8, -8, 4, 4, '#90caf9');
        px(-1, -30, 1, 16, '#5b3a22'); px(0, -30, 8, 5, '#c62828'); px(2, -29, 3, 3, '#ffd54f'); break;
      }
      case 'mansao': { // a mansão do marquês (telhado roxo, janelas iluminadas)
        px(-22, -14, 44, 22, '#f0e6d8'); px(-22, -14, 44, 2, '#d8ccba');
        c.fillStyle = '#5e35b1'; c.beginPath(); c.moveTo(x - 25, y - 14); c.lineTo(x, y - 30); c.lineTo(x + 25, y - 14); c.fill();
        px(-3, -1, 6, 9, '#4e342e'); px(-2, 0, 4, 8, '#6d4c41');
        for (const k of [-18, -12, 8, 14]) { px(k, -9, 4, 5, '#ffe082'); px(k, -4, 4, 1, '#8d6e63'); }
        px(-1, -24, 2, 4, '#ffe082'); px(-24, 6, 48, 2, '#bcaaa4'); break;
      }
      case 'santuario': { // o túmulo da Bruxa da Ganância (pedra antiga com selo roxo)
        px(-18, -10, 36, 18, '#6d6a62'); px(-18, -10, 36, 2, '#8a867c'); px(-20, 6, 40, 2, '#4e4a44');
        c.fillStyle = '#5a5650'; c.beginPath(); c.moveTo(x - 20, y - 10); c.lineTo(x, y - 26); c.lineTo(x + 20, y - 10); c.fill();
        c.fillStyle = '#12002a'; c.beginPath(); c.ellipse(x, y + 1, 7, 9, 0, Math.PI, 0); c.fill(); px(-7, 1, 14, 7, '#12002a');
        c.strokeStyle = '#b388ff'; c.lineWidth = 1; c.beginPath(); c.arc(x, y - 16, 4, 0, 7); c.stroke();
        px(-14, -6, 2, 10, '#4a148c'); px(12, -6, 2, 10, '#4a148c'); px(-1, -2, 2, 2, '#e1bee7'); break;
      }
      case 'namekusei': // casa-domo namekuseijin
        c.fillStyle = '#e8f1ec'; c.beginPath(); c.arc(x, y + 2, 15, Math.PI, 0); c.fill();
        px(-15, 2, 30, 6, '#c5d3cc'); px(-5, -6, 10, 14, '#3d5a50'); px(-10, -8, 3, 3, '#7fe0c8'); px(7, -8, 3, 3, '#7fe0c8');
        px(-1, -18, 2, 5, '#9fb5ab'); c.fillStyle = '#ffd54f'; c.beginPath(); c.arc(x, y - 19, 2, 0, 7); c.fill(); break;
    }
  }

  /* ---------------- API ---------------- */
  AWL.mapas = {
    T, COLS, LINS, LIN_MAX, W: COLS * T, H: LINS * T, ESC_MAPA,
    montar(id) { const M = montar(id); M.fundo = desenharFundo(M); return M; },
    def: (id) => AWL.MAPAS[id] || null,
    /** posição a uma distância do início do caminho */
    posicao(cam, d) {
      if (d <= 0) return { x: cam.px[0].x, y: cam.px[0].y, dx: 1, dy: 0 };
      for (const s of cam.segs) {
        if (d <= s.ini + s.len) {
          const k = (d - s.ini) / s.len;
          return { x: s.a.x + (s.b.x - s.a.x) * k, y: s.a.y + (s.b.y - s.a.y) * k, dx: Math.sign(s.b.x - s.a.x), dy: Math.sign(s.b.y - s.a.y) };
        }
      }
      const u = cam.px[cam.px.length - 1];
      return { x: u.x, y: u.y, dx: 0, dy: 0 };
    },
    tileEm: (x, y) => ({ c: Math.floor(x / T), l: Math.floor(y / T) }),
    /** área onde dá para colocar unidades (fora das barras de cima e de baixo) */
    LIM: { x0: 7, x1: COLS * T - 7, y0: LIN_MIN * T + 4, y1: (LIN_MAX + 1) * T - 2 },
    /** bloco de vaga/colina (2x2) que contém o ponto, ou null */
    blocoEm(M, x, y) { const k = M.tileBloco.get(Math.floor(x / T) + ',' + Math.floor(y / T)); if (!k) return null; const [c, l] = k.split(',').map(Number); return { c, l }; },
    /** desenha o fundo + animações (água, portais) */
    desenhar(ctx, M, t) {
      ctx.drawImage(M.fundo, 0, 0);
      // brilhos na água
      if (M.agua.size) {
        if (!M._agua) M._agua = [...M.agua].map((k) => k.split(',').map(Number)); // lê uma vez só
        let i = 0;
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        for (const [ci, l] of M._agua) {
          i++; if ((i * 7 + Math.floor(t / 20)) % 9) continue;
          ctx.fillRect(ci * T + ((i * 5 + t / 6) % 12), l * T + (i * 3) % 13, 3, 1);
        }
      }
      // portais de onde saem os inimigos
      for (const cam of M.caminhos) {
        const p0 = cam.px[0], p1 = cam.px[1];
        const x = U.lim(p0.x, 4, COLS * T - 4), y = U.lim(p0.y, 4, LINS * T - 4);
        const vertical = p1.x === p0.x;
        for (let q = 0; q < 3; q++) {
          ctx.strokeStyle = ['#7c4dff', '#b388ff', '#ff3df0'][q]; ctx.lineWidth = 2; ctx.globalAlpha = 0.8 - q * 0.2;
          ctx.beginPath();
          if (vertical) ctx.ellipse(x, y, 16 - q * 4, 5 - q, 0, t / 15 + q, t / 15 + q + 4.6);
          else ctx.ellipse(x, y, 5 - q, 16 - q * 4, 0, t / 15 + q, t / 15 + q + 4.6);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    },
    /** miniatura (para a seleção de atos) */
    miniatura(id, w = 120, h = 68) {
      const M = montar(id); const f = desenharFundo(M);
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
      c.drawImage(f, 0, 0, COLS * T, LINS * T, 0, 0, w, h);
      return cv;
    },
  };
})(window.AWL);
