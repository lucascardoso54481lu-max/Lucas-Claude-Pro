'use strict';
/* =====================================================================
 * cenarios.js — cenários das lutas em pixel art, desenhados por código.
 * Cada cenário tem uma camada de fundo (paralaxe) e o chão, mais um
 * efeito de ambiente animado (pétalas, ondas, folhas...).
 * ===================================================================== */
(function (AWL) {
  const U = AWL.util;
  const MUNDO = 576;       // largura da arena
  const CHAO = 194;        // altura do chão
  AWL.MUNDO = MUNDO; AWL.CHAO = CHAO;
  const FL = Math.round(AWL.LARG + (MUNDO - AWL.LARG) * 0.5); // largura do fundo (paralaxe 0,5)

  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // céu em faixas (cara de pixel art)
  function faixas(c, cores, y0, y1, w) {
    const h = (y1 - y0) / cores.length;
    cores.forEach((cor, i) => { c.fillStyle = cor; c.fillRect(0, Math.round(y0 + i * h), w, Math.ceil(h) + 1); });
  }
  const r = (c, x, y, w, h, cor) => { c.fillStyle = cor; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function nuvem(c, x, y, k, cor) { r(c, x, y, 26 * k, 6 * k, cor); r(c, x + 5 * k, y - 4 * k, 14 * k, 5 * k, cor); r(c, x + 13 * k, y - 7 * k, 8 * k, 4 * k, cor); }
  function arvore(c, x, y, cor, tronco) { r(c, x - 1, y - 16, 3, 16, tronco); r(c, x - 7, y - 24, 15, 10, cor); r(c, x - 5, y - 28, 11, 5, cor); r(c, x - 4, y - 22, 3, 2, U.tom(cor, 1.25)); }

  // gerador de números fixo (o cenário sai igual toda vez)
  function semente(n) { let s = n; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  const CENARIOS = {
    folha: {
      base: '#3f8f3a',
      nome: 'Vila da Folha',
      fundo(c) {
        faixas(c, ['#6ec6ff', '#83d0ff', '#9adaff', '#b3e4ff', '#cdeeff'], 0, 140, FL);
        nuvem(c, 40, 30, 1.4, '#fff'); nuvem(c, 300, 20, 1, '#fff'); nuvem(c, 410, 44, 1.2, '#f2fbff');
        // montanha com os rostos esculpidos
        r(c, 150, 52, 190, 100, '#a1784f'); r(c, 140, 70, 210, 82, '#8d6440'); r(c, 165, 46, 160, 10, '#a1784f');
        for (let i = 0; i < 4; i++) { const x = 168 + i * 40; r(c, x, 60, 26, 34, '#b98d5f'); r(c, x + 5, 70, 4, 2, '#5d3f22'); r(c, x + 16, 70, 4, 2, '#5d3f22'); r(c, x + 10, 80, 6, 2, '#5d3f22'); r(c, x - 1, 56, 28, 6, '#7d5636'); }
        // casas
        const al = semente(7);
        for (let x = -10; x < FL; x += 34) {
          const h = 22 + al() * 22, cor = ['#f3e3c3', '#ead2a8', '#f6ecd8'][Math.floor(al() * 3)];
          r(c, x, 150 - h, 30, h + 12, cor); r(c, x - 3, 146 - h, 36, 6, ['#d84315', '#e64a19', '#bf360c'][Math.floor(al() * 3)]);
          r(c, x + 6, 158 - h, 6, 6, '#5d4037'); r(c, x + 18, 158 - h, 6, 6, '#5d4037');
        }
        for (let x = 10; x < FL; x += 70) arvore(c, x, 164, '#2e7d32', '#5d4037');
      },
      chao(c) {
        r(c, 0, CHAO - 30, MUNDO, 30, '#3f8f3a'); r(c, 0, CHAO - 32, MUNDO, 3, '#58a94f');
        r(c, 0, CHAO, MUNDO, 30, '#b98d5f'); r(c, 0, CHAO, MUNDO, 2, '#8d6440');
        const al = semente(3);
        for (let i = 0; i < 70; i++) r(c, al() * MUNDO, CHAO + 4 + al() * 18, 3, 2, '#8d6440');
        for (let x = 0; x < MUNDO; x += 48) { r(c, x, CHAO - 26, 4, 26, '#6d4c41'); r(c, x - 2, CHAO - 22, 52, 3, '#8d6e63'); }
      },
      ambiente: { tipo: 'folhas', cor: ['#43a047', '#7cb342'] },
    },
    grandline: {
      base: '#1e88e5',
      nome: 'Grand Line',
      fundo(c) {
        faixas(c, ['#3aa0ff', '#55b0ff', '#72c0ff', '#93d0ff', '#b6e0ff'], 0, 120, FL);
        nuvem(c, 30, 40, 1.5, '#fff'); nuvem(c, 220, 26, 1.1, '#fff'); nuvem(c, 380, 50, 1.3, '#fff');
        faixas(c, ['#0d47a1', '#1565c0', '#1976d2', '#1e88e5'], 120, 175, FL);
        // navio distante
        r(c, 330, 104, 50, 10, '#5d4037'); r(c, 352, 70, 2, 34, '#3e2723'); r(c, 338, 74, 28, 22, '#f5f5f5'); r(c, 349, 80, 7, 7, '#111');
        r(c, 60, 112, 34, 6, '#6d4c41'); r(c, 75, 90, 2, 22, '#3e2723'); r(c, 66, 92, 18, 14, '#eee');
      },
      chao(c) {
        r(c, 0, CHAO - 24, MUNDO, 24, '#1e88e5');
        r(c, 0, CHAO - 6, MUNDO, 6, '#8d5a2b'); // amurada
        for (let x = 0; x < MUNDO; x += 24) r(c, x, CHAO - 18, 4, 14, '#8d5a2b');
        r(c, 0, CHAO - 19, MUNDO, 3, '#a0682f');
        r(c, 0, CHAO, MUNDO, 30, '#b07a43');
        for (let y = CHAO; y < CHAO + 30; y += 6) r(c, 0, y, MUNDO, 1, '#8a5a2b');
        const al = semente(11);
        for (let i = 0; i < 40; i++) r(c, al() * MUNDO, CHAO + Math.floor(al() * 5) * 6 + 1, 1, 5, '#8a5a2b');
        r(c, 60, 20, 6, CHAO - 20, '#6d4c41'); r(c, 26, 40, 74, 50, '#f5f5f5'); r(c, 50, 56, 26, 18, '#111'); r(c, 56, 60, 14, 8, '#f5f5f5');
      },
      ambiente: { tipo: 'ondas' },
    },
    soulsociety: {
      base: '#f2efe6',
      nome: 'Soul Society',
      fundo(c) {
        faixas(c, ['#4fa3e0', '#64b5f6', '#81c4f8', '#a2d4fa', '#c3e3fc'], 0, 150, FL);
        nuvem(c, 80, 30, 1.2, '#fff'); nuvem(c, 340, 40, 1.4, '#fff');
        // torre e muralhas brancas com telhados
        r(c, 222, 30, 30, 120, '#f4f1ea'); r(c, 214, 26, 46, 6, '#c62828'); r(c, 218, 60, 38, 5, '#c62828'); r(c, 218, 96, 38, 5, '#c62828');
        const al = semente(5);
        for (let x = -20; x < FL; x += 46) {
          const h = 26 + al() * 26;
          r(c, x, 160 - h, 42, h + 10, '#f7f5ef'); r(c, x - 4, 155 - h, 50, 6, '#e0e0e0'); r(c, x - 4, 152 - h, 50, 3, '#d84315');
        }
      },
      chao(c) {
        r(c, 0, CHAO - 26, MUNDO, 26, '#f2efe6'); r(c, 0, CHAO - 29, MUNDO, 4, '#b0bec5');
        for (let x = 0; x < MUNDO; x += 64) { r(c, x + 8, CHAO - 26, 3, 26, '#e0dccf'); }
        r(c, 0, CHAO, MUNDO, 30, '#cfd8dc');
        for (let x = 0; x < MUNDO; x += 32) r(c, x, CHAO, 1, 30, '#b0bec5');
        r(c, 0, CHAO + 14, MUNDO, 1, '#b0bec5');
        // cerejeiras
        for (const x of [40, 300, 520]) { r(c, x, CHAO - 50, 4, 50, '#5d4037'); r(c, x - 16, CHAO - 70, 36, 22, '#f8a5c2'); r(c, x - 10, CHAO - 78, 24, 10, '#fbc4d8'); }
      },
      ambiente: { tipo: 'petalas', cor: ['#f8a5c2', '#fbc4d8'] },
    },
    namekusei: {
      base: '#3fbfae',
      nome: 'Namekusei',
      fundo(c) {
        faixas(c, ['#5cbf6a', '#71c97a', '#8ad38c', '#a5dea2', '#c3e8bd'], 0, 140, FL);
        r(c, 360, 24, 18, 18, '#f9fbe7'); r(c, 70, 40, 12, 12, '#e6ee9c'); r(c, 104, 30, 6, 6, '#fff59d');
        faixas(c, ['#26a69a', '#2bbbad', '#4db6ac'], 140, 176, FL);
        // ilhas com árvores de bolinha
        const al = semente(9);
        for (let x = 10; x < FL; x += 60 + al() * 30) {
          const h = 18 + al() * 26;
          r(c, x, 150 - h, 30, h, '#8aa36b'); r(c, x - 2, 150 - h, 34, 4, '#6fbf73');
          r(c, x + 14, 132 - h, 2, 18, '#5d4037'); r(c, x + 8, 124 - h, 14, 10, '#2e7d32'); r(c, x + 10, 122 - h, 10, 2, '#43a047');
        }
      },
      chao(c) {
        r(c, 0, CHAO - 14, MUNDO, 14, '#3fbfae');
        r(c, 0, CHAO, MUNDO, 30, '#7ccf8a'); r(c, 0, CHAO, MUNDO, 3, '#5bb96b');
        const al = semente(21);
        for (let i = 0; i < 60; i++) r(c, al() * MUNDO, CHAO + 4 + al() * 22, 2, 2, '#4caf50');
        for (const x of [90, 470]) { r(c, x, CHAO - 34, 3, 34, '#5d4037'); r(c, x - 9, CHAO - 48, 21, 15, '#2e7d32'); r(c, x - 6, CHAO - 51, 15, 4, '#43a047'); }
        r(c, 250, CHAO - 10, 30, 10, '#9e9d89'); r(c, 256, CHAO - 14, 18, 5, '#b5b49f');
      },
      ambiente: { tipo: 'brilho', cor: ['#e6ee9c', '#ffffff'] },
    },
    treino: {
      base: '#2a1840',
      nome: 'Arena do Tempo',
      fundo(c) {
        faixas(c, ['#1b0a2e', '#2a0f45', '#3d1460', '#5a1d7a', '#7b2d8c', '#a34a8c'], 0, 160, FL);
        const al = semente(4);
        for (let i = 0; i < 60; i++) r(c, al() * FL, al() * 110, 1, 1, '#fff');
        r(c, 210, 40, 30, 30, '#ffcc80'); r(c, 214, 36, 22, 38, '#ffcc80'); r(c, 206, 44, 38, 22, '#ffcc80');
        for (let x = 0; x < FL; x += 60) { r(c, x + 10, 100, 12, 70, '#3a2350'); r(c, x + 6, 96, 20, 6, '#4a2d66'); }
      },
      chao(c) {
        r(c, 0, CHAO, MUNDO, 30, '#3a2350'); r(c, 0, CHAO, MUNDO, 2, '#c084fc');
        for (let x = 0; x < MUNDO; x += 24) r(c, x, CHAO + 2, 1, 28, '#2a1840');
      },
      ambiente: { tipo: 'brilho', cor: ['#c084fc', '#ffd1ff'] },
    },
  };

  const prontos = {};
  function preparar(id) {
    if (prontos[id]) return prontos[id];
    const def = CENARIOS[id] || CENARIOS.treino;
    const f = canvas(FL, AWL.ALT), ch = canvas(MUNDO, AWL.ALT);
    const fc = f.getContext('2d'), cc = ch.getContext('2d');
    fc.fillStyle = def.base || '#000'; fc.fillRect(0, 0, FL, AWL.ALT); // sem buracos no fundo
    def.fundo(fc); def.chao(cc);
    const parts = [];
    for (let i = 0; i < 26; i++) parts.push({ x: Math.random() * AWL.LARG, y: Math.random() * AWL.ALT, v: 0.2 + Math.random() * 0.5, f: Math.random() * 6 });
    return (prontos[id] = { def, fundo: f, chao: ch, parts });
  }

  AWL.cenarios = {
    lista: CENARIOS,
    preparar,
    /** desenha o cenário com a câmera em camX (canto esquerdo do mundo visível) */
    desenhar(ctx, id, camX, t) {
      const p = preparar(id);
      ctx.drawImage(p.fundo, -Math.round(camX * 0.5), 0);
      ctx.drawImage(p.chao, -Math.round(camX), 0);
      const amb = p.def.ambiente;
      if (amb.tipo === 'ondas') {
        ctx.fillStyle = '#90caf9';
        for (let i = 0; i < 12; i++) { const x = ((i * 53 + t * 0.4) % (FL)) - camX * 0.5; ctx.fillRect(Math.round(x), 150 + (i % 3) * 8, 10, 1); }
      }
    },
    /** partículas de ambiente desenhadas por cima de tudo */
    ambiente(ctx, id, t) {
      const p = preparar(id), amb = p.def.ambiente;
      if (amb.tipo === 'ondas') return;
      for (const q of p.parts) {
        q.y += q.v; q.x += Math.sin((t / 40) + q.f) * 0.3 - (amb.tipo === 'brilho' ? 0 : 0.2);
        if (amb.tipo === 'brilho') q.y -= q.v * 1.6;
        if (q.y > AWL.ALT) { q.y = -4; q.x = Math.random() * AWL.LARG; }
        if (q.y < -6) { q.y = AWL.ALT; q.x = Math.random() * AWL.LARG; }
        if (q.x < -4) q.x = AWL.LARG;
        ctx.fillStyle = amb.cor[Math.floor(q.f) % 2];
        ctx.globalAlpha = amb.tipo === 'brilho' ? 0.4 + 0.4 * Math.sin(t / 10 + q.f) : 0.9;
        ctx.fillRect(Math.round(q.x), Math.round(q.y), amb.tipo === 'brilho' ? 1 : 2, amb.tipo === 'brilho' ? 1 : 2);
      }
      ctx.globalAlpha = 1;
    },
  };
})(window.AWL);
