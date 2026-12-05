/* ============================================================
   ARTE NOVA — interface artesanal
   Placas de madeira com prego, papel rasgado com fita crepe,
   pacotinhos de semente no lugar das cartas, caixote de feira,
   cipó como barra de progresso e bandeirinhas de festa junina.
   Nada de painel liso com canto arredondado e degradê.
   ============================================================ */
(function () {
  'use strict';
  var A = window.Arte, P = window.Personagens, TAU = A.TAU, sin = Math.sin, cos = Math.cos;
  var UI = {};

  /* ---------- madeira ---------- */
  var MADEIRAS = {
    clara: ['#c58a4e', '#94602f', '#e8b679'],
    escura: ['#8a5a32', '#5e3a1d', '#b5824f'],
    verde: ['#4f8f4a', '#336a31', '#86c27a'],
    vermelha: ['#c4472e', '#8c2a18', '#ef8460']
  };
  UI.placa = function (g, x, y, w, h, o) {
    o = o || {};
    var m = MADEIRAS[o.madeira || 'clara'], s = o.s || 1000;
    var pts = A.reto([x, y + A.ruido(1, s) * 2, x + w, y + A.ruido(2, s) * 2, x + w + A.ruido(3, s) * 2, y + h, x + A.ruido(4, s) * 2, y + h], 30);
    // sombra projetada
    g.save(); g.globalAlpha = 0.3; g.translate(3, 5);
    A.caminho(g, pts, true, 0.8, s); g.fillStyle = '#1a0f08'; g.fill();
    g.restore();
    A.pintar(g, pts, { cor: m[0], sombra: m[1], s: s, linha: o.linha || 3, tr: 0.8, grao: 0.8, prof: Math.min(8, h * 0.16) });
    // veios
    A.caminho(g, pts, true, 0, s);
    g.save(); g.clip();
    var r = A.sorteio(s), n = Math.max(2, Math.round(h / 14));
    for (var i = 0; i < n; i++) {
      var yy = y + h * (i + 0.5) / n + (r() - 0.5) * 4, vv = [];
      for (var xx = x - 4; xx <= x + w + 4; xx += 18) vv.push(xx, yy + sin(xx * 0.05 + i * 2) * 2 + (r() - 0.5) * 1.5);
      A.risco(g, vv, 1.1, 'rgba(60,32,12,0.38)', 0.3, s + 10 + i);
    }
    if (w > 80) { // um nó na madeira
      var nx = x + w * (0.2 + r() * 0.6), ny = y + h * (0.3 + r() * 0.4);
      g.strokeStyle = 'rgba(60,32,12,0.45)'; g.lineWidth = 1.2;
      g.beginPath(); g.ellipse(nx, ny, 6, 2.6, 0, 0, TAU); g.stroke();
      g.beginPath(); g.ellipse(nx, ny, 2.5, 1, 0, 0, TAU); g.stroke();
    }
    g.restore();
    if (o.pregos !== false) {
      var pr = [[x + 9, y + 9], [x + w - 9, y + 9]];
      if (h > 50) pr.push([x + 9, y + h - 9], [x + w - 9, y + h - 9]);
      for (i = 0; i < pr.length; i++) prego(g, pr[i][0], pr[i][1]);
    }
    return pts;
  };
  function prego(g, x, y) {
    g.fillStyle = '#4a4440'; g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fill();
    g.fillStyle = '#a9a39c'; g.beginPath(); g.arc(x - 0.8, y - 0.8, 2.2, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 1.3, y - 1.3, 0.8, 0, TAU); g.fill();
  }
  UI.prego = prego;

  /* ---------- botão de placa: afunda quando aperta, balança quando passa o dedo ---------- */
  UI.botao = function (g, b, t, o) {
    o = o || {};
    var aperta = b.aperto > 0 ? 3 : 0, bal = b.sobre ? sin(t * 6) * 0.015 : 0;
    g.save();
    g.translate(b.x + b.w / 2, b.y + b.h / 2 + aperta);
    g.rotate((b.rot || 0) + bal);
    g.translate(-b.w / 2, -b.h / 2);
    UI.placa(g, 0, 0, b.w, b.h, { madeira: b.madeira || 'clara', s: b.s || 1100, pregos: b.h > 40 });
    var tx = b.w / 2 + (b.icone ? 16 : 0);
    if (b.icone) UI.icone(g, b.icone, 30, b.h / 2, Math.min(15, b.h * 0.32), t);
    A.letreiro(g, b.texto, tx, b.h / 2 + 1, b.tam || Math.min(32, b.h * 0.5), b.corTexto || '#fff4d6', { s: b.s || 7, linha: 5 });
    g.restore();
  };

  /* ---------- papel rasgado com fita crepe ---------- */
  UI.papel = function (g, x, y, w, h, o) {
    o = o || {};
    var s = o.s || 1200, pts = [], i, n;
    // borda de cima e de baixo rasgadas, lados quase retos
    n = Math.round(w / 12);
    for (i = 0; i <= n; i++) pts.push(x + w * i / n, y + (o.rasgadoCima ? A.ruido(i, s) * 3.5 : A.ruido(i, s) * 1));
    for (i = 1; i < Math.round(h / 30); i++) pts.push(x + w + A.ruido(i, s + 1) * 1.5, y + h * i / Math.round(h / 30));
    for (i = n; i >= 0; i--) pts.push(x + w * i / n, y + h + A.ruido(i, s + 2) * 4);
    for (i = Math.round(h / 30) - 1; i > 0; i--) pts.push(x + A.ruido(i, s + 3) * 1.5, y + h * i / Math.round(h / 30));
    g.save(); g.globalAlpha = 0.28; g.translate(4, 6);
    A.caminho(g, pts, true, 0.4, s); g.fillStyle = '#1a0f08'; g.fill();
    g.restore();
    A.pintar(g, pts, { cor: o.cor || '#f6ecd2', sombra: o.sombra || '#e2d3ae', s: s, linha: 2, tr: 0.4, grao: 0.9, prof: 5 });
    if (o.pauta) { // linhas de caderno
      g.save(); A.caminho(g, pts, true, 0, s); g.clip();
      for (var yy = y + 44; yy < y + h - 8; yy += 26) A.risco(g, [x + 8, yy, x + w - 8, yy + 0.5], 1, 'rgba(90,140,200,0.35)', 0.4, s + yy);
      A.risco(g, [x + 34, y + 4, x + 34, y + h - 4], 1.2, 'rgba(210,80,80,0.4)', 0.4, s + 7);
      g.restore();
    }
    if (o.fita !== false) { UI.fita(g, x + 10, y - 6, -0.3, s); UI.fita(g, x + w - 52, y - 8, 0.25, s + 5); }
    return pts;
  };
  UI.fita = function (g, x, y, rot, s) {
    g.save(); g.translate(x + 21, y + 9); g.rotate(rot);
    var p = [-24, -9, 24, -8, 23, 9, -23, 8];
    // pontas serrilhadas
    var q = [];
    for (var i = 0; i < 4; i++) q.push(-24 + i * 16, -9 + A.ruido(i, s) * 1.2);
    q.push(24, -2, 22, 2);
    for (i = 3; i >= 0; i--) q.push(-24 + i * 16, 9 + A.ruido(i, s + 1) * 1.2);
    q.push(-22, 2, -25, -2);
    g.globalAlpha = 0.82;
    A.pintar(g, q, { cor: '#efe2b8', sombra: '#d8c592', s: s, linha: 0, tr: 0.3, grao: 0.6 });
    g.restore();
  };

  /* ---------- pacotinho de sementes (a "carta") ---------- */
  UI.pacote = function (g, x, y, w, h, tipo, t, o) {
    o = o || {};
    var s = 1300 + tipo.length * 7 + (o.s || 0);
    var custo = o.custo;
    var lev = o.escolhido ? -6 : 0;
    g.save(); g.translate(x, y + lev);
    // papel kraft com a borda de cima picotada
    var pts = [], i, n = 9;
    for (i = 0; i <= n; i++) pts.push(w * i / n, i % 2 ? 0 : 5);
    pts.push(w + 1, h * 0.5, w - 1, h, 1, h, -1, h * 0.5);
    g.save(); g.globalAlpha = 0.3; g.translate(2, 4); A.caminho(g, pts, true, 0.3, s); g.fillStyle = '#1a0f08'; g.fill(); g.restore();
    A.pintar(g, pts, { cor: o.cor || '#d7ad73', sombra: '#b58a52', s: s, linha: o.escolhido ? 3.2 : 2.4, tr: 0.5, grao: 0.9, prof: 4 });
    A.risco(g, [4, 12, w - 4, 12.5], 1, 'rgba(90,55,25,0.55)', 0.3, s + 1);
    // janelinha com a ilustração
    var jw = w - 12, jh = h * 0.56, jx = 6, jy = 16;
    var jan = A.reto([jx, jy, jx + jw, jy, jx + jw, jy + jh, jx, jy + jh], 18);
    A.pintar(g, jan, { cor: '#cfe9d8', sombra: '#a9d2b6', s: s + 2, linha: 1.8, tr: 0.4, grao: 0.5 });
    if (o.lacrado) { g.restore(); return; }
    g.save(); A.caminho(g, jan, true, 0, s + 2); g.clip();
    g.fillStyle = '#9fcf6a'; g.fillRect(jx, jy + jh * 0.78, jw, jh);
    var d = P[tipo];
    var k = (jh * 0.9) / (tipo === 'abobora' ? 62 : tipo === 'jaca' ? 80 : 104);
    if (tipo === 'abobora') k = Math.min(k, jw / 100);
    g.translate(jx + jw / 2 + (tipo === 'acai' ? -6 : 0), jy + jh * 0.93); g.scale(k, k);
    d.desenho(g, o.parado ? 0.4 : t, { acao: 'parado', ta: 9, vida: 1 });
    g.restore();
    // nome escrito à mão
    if (w >= 90) A.texto(g, d.nome.split(' ')[0], w / 2, jy + jh + 13, 17, '#3b2414');
    // etiqueta redonda com o preço
    if (custo != null) {
      var ex = w / 2, ey = h - 13;
      A.pintar(g, A.bolha(ex, ey, w * 0.36, 10, 9, 0.04, s + 3), { cor: '#fff3cf', sombra: '#e8d49a', s: s + 3, linha: 1.6, tr: 0.3, grao: 0.3 });
      P.sol(g, ex - w * 0.2, ey, 6.5, 0);
      A.texto(g, String(custo), ex + 5, ey + 1, 17, '#3b2414', { fonte: A.FONTE_TIT });
    }
    // recarga: hachura de lápis descendo como cortina
    if (o.recarga > 0) {
      g.save(); g.beginPath(); g.rect(-2, -2, w + 4, (h + 4) * o.recarga); g.clip();
      A.caminho(g, pts, true, 0, s); g.fillStyle = 'rgba(40,25,15,0.42)'; g.fill();
      g.strokeStyle = 'rgba(40,25,15,0.55)'; g.lineWidth = 1.2;
      for (i = -h; i < w + h; i += 6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i - h, h); g.stroke(); }
      g.restore();
    } else if (o.semSol) {
      A.caminho(g, pts, true, 0, s); g.fillStyle = 'rgba(70,60,50,0.35)'; g.fill();
    }
    if (o.escolhido) { // contorno de giz em volta
      g.save(); g.globalAlpha = 0.9 + 0.1 * sin(t * 6);
      A.tinta(g, A.reto([-5, -6, w + 5, -6, w + 5, h + 5, -5, h + 5], 20), true, 3, 1.4, s + 9, '#fff6c8');
      g.restore();
    }
    g.restore();
  };

  /* ---------- caixote de feira (barra de sementes) ---------- */
  UI.caixote = function (g, x, y, w, h, t) {
    UI.placa(g, x, y, w, h, { madeira: 'escura', s: 1400, pregos: false });
    // ripas
    for (var i = 1; i < 3; i++) A.risco(g, [x + 4, y + h * i / 3, x + w - 4, y + h * i / 3 + 1], 1.6, 'rgba(30,15,5,0.5)', 0.4, 1401 + i);
    prego(g, x + 8, y + 8); prego(g, x + w - 8, y + 8); prego(g, x + 8, y + h - 8); prego(g, x + w - 8, y + h - 8);
    // carimbo da feira
    g.save(); g.globalAlpha = 0.35; g.translate(x + w - 70, y + h - 16); g.rotate(-0.06);
    A.texto(g, 'FEIRA DO JARDIM', 0, 0, 13, '#2a160a', { fonte: A.FONTE_TIT });
    g.restore();
  };

  /* ---------- contador de sol: prato de barro ---------- */
  UI.contadorSol = function (g, x, y, valor, t, pulo) {
    var e = 1 + (pulo || 0) * 0.15;
    A.pintar(g, A.bolha(x, y + 22, 36, 13, 10, 0.04, 1500), { cor: '#c46a3c', sombra: '#8c4422', luz: '#e89a6a', s: 1500, linha: 2.4, tr: 0.5 });
    P.sol(g, x, y - 4, 22 * e, t);
    g.save(); g.translate(x, y + 24); g.scale(e, e);
    A.letreiro(g, String(valor), 0, 0, 24, '#fff4d6', { s: 1501, linha: 5, torto: 0.04 });
    g.restore();
  };

  /* ---------- cipó de progresso com bandeirinhas ---------- */
  UI.progresso = function (g, x, y, w, frac, bandeiras, t) {
    // galho seco
    A.pintar(g, A.reto([x, y - 4, x + w, y - 3, x + w, y + 4, x, y + 5], 24), { cor: '#8a6440', sombra: '#5b3d22', s: 1600, linha: 2, tr: 0.6, grao: 0.6 });
    // cipó verde cresce da direita para a esquerda (as lendas chegam da direita)
    var x1 = x + w, x0 = x + w * (1 - frac);
    if (frac > 0.01) {
      var pts = [];
      for (var xx = x1; xx >= x0; xx -= 6) pts.push(xx, y + sin(xx * 0.3) * 3);
      if (pts.length >= 4) A.risco(g, pts, 4, '#3f8a35', 0.3, 1601);
      for (xx = x1 - 10; xx > x0; xx -= 22) Personagens.folha(g, xx, y + sin(xx * 0.3) * 3, 10, 5, (xx / 22) % 2 < 1 ? -2.2 : 2.4, '#5aa344', '#2a6125', 1602 + Math.round(xx), 1.2);
    }
    // bandeirinhas nas ondas grandes (num barbante)
    for (var i = 0; i < bandeiras.length; i++) {
      var bx = x + w * (1 - bandeiras[i]), ok = frac >= bandeiras[i] - 0.001;
      A.risco(g, [bx, y + 2, bx, y - 26], 1.8, '#5b3d22', 0.2, 1610 + i);
      var cores = ['#e8453c', '#f2b72e', '#3f86c6', '#4caf50'];
      for (var j = 0; j < 3; j++) {
        var fx = bx - 2 + j * 9, fy = y - 25 + j * 1.5 + sin(t * 4 + j + i) * 1.2;
        A.pintar(g, [fx, fy, fx + 9, fy + 0.5, fx + 4.5 + sin(t * 5 + j) * 1, fy + 11], { cor: ok ? cores[(j + i) % 4] : '#b9ad95', s: 1620 + j + i * 3, linha: 1.4, tr: 0.2, grao: 0.3 });
      }
      A.risco(g, [bx - 2, y - 25, bx + 25, y - 22], 1, '#5b3d22', 0.2, 1630 + i);
    }
    // gorrinho do Saci marcando onde a onda está
    var mx = x0;
    A.pintar(g, [mx - 9, y - 2, mx - 5, y - 13, mx + 4, y - 15, mx + 14, y - 8 + sin(t * 4) * 2, mx + 8, y - 4, mx + 7, y], { cor: '#d63a2a', sombra: '#93211a', s: 1640, linha: 1.8, tr: 0.3 });
  };

  /* ---------- ícones desenhados à mão ---------- */
  UI.icone = function (g, qual, x, y, r, t) {
    g.save(); g.translate(x, y);
    var T = A.TINTA;
    if (qual === 'pausa') {
      A.pintar(g, A.reto([-r * 0.6, -r * 0.7, -r * 0.15, -r * 0.7, -r * 0.15, r * 0.7, -r * 0.6, r * 0.7], 8), { cor: '#fff4d6', s: 1700, linha: 2, tr: 0.4, grao: 0 });
      A.pintar(g, A.reto([r * 0.15, -r * 0.7, r * 0.6, -r * 0.7, r * 0.6, r * 0.7, r * 0.15, r * 0.7], 8), { cor: '#fff4d6', s: 1701, linha: 2, tr: 0.4, grao: 0 });
    } else if (qual === 'jogar') {
      A.pintar(g, [-r * 0.5, -r * 0.75, r * 0.8, 0, -r * 0.5, r * 0.75], { cor: '#fff4d6', s: 1702, linha: 2.2, tr: 0.4, grao: 0 });
    } else if (qual === 'semente') {
      A.pintar(g, A.bolha(0, r * 0.15, r * 0.55, r * 0.75, 9, 0.05, 1703, 0.4), { cor: '#8a5a2a', sombra: '#5a3a1c', s: 1703, linha: 2, tr: 0.3 });
      Personagens.folha(g, 0, -r * 0.4, r * 0.9, r * 0.45, -2.2, '#5aa344', '#2a6125', 1704, 1.6);
    } else if (qual === 'livro') {
      A.pintar(g, A.reto([-r, -r * 0.7, 0, -r * 0.55, 0, r * 0.75, -r, r * 0.6], 10), { cor: '#3f86c6', sombra: '#2b5f94', s: 1705, linha: 2, tr: 0.4 });
      A.pintar(g, A.reto([0, -r * 0.55, r, -r * 0.7, r, r * 0.6, 0, r * 0.75], 10), { cor: '#c4472e', sombra: '#8c2a18', s: 1706, linha: 2, tr: 0.4 });
    } else if (qual === 'moldura') {
      A.pintar(g, A.reto([-r, -r * 0.8, r, -r * 0.8, r, r * 0.8, -r, r * 0.8], 10), { cor: '#e2a43a', sombra: '#a8701a', s: 1707, linha: 2, tr: 0.4 });
      A.pintar(g, A.reto([-r * 0.6, -r * 0.45, r * 0.6, -r * 0.45, r * 0.6, r * 0.45, -r * 0.6, r * 0.45], 8), { cor: '#9fd0e8', s: 1708, linha: 1.6, tr: 0.3, grao: 0 });
      A.pintar(g, [-r * 0.6, r * 0.45, -r * 0.1, -r * 0.1, r * 0.25, r * 0.2, r * 0.6, r * 0.05, r * 0.6, r * 0.45], { cor: '#5aa344', s: 1709, linha: 1.2, tr: 0.2, grao: 0 });
    } else if (qual === 'pa') { // pá de jardim
      A.risco(g, [-r * 0.7, -r * 0.9, r * 0.1, r * 0.05], r * 0.28, '#a8743c', 0.3, 1710);
      A.pintar(g, [r * -0.05, r * -0.05, r * 0.5, r * 0.2, r * 0.95, r * 0.95, r * 0.25, r * 0.55], { cor: '#b8c0c4', sombra: '#7e878c', luz: '#ffffff', s: 1711, linha: 2, tr: 0.3 });
    } else if (qual === 'casa') {
      A.pintar(g, [-r * 0.8, 0, 0, -r * 0.85, r * 0.8, 0], { cor: '#c5562e', s: 1712, linha: 2, tr: 0.3 });
      A.pintar(g, A.reto([-r * 0.6, 0, r * 0.6, 0, r * 0.6, r * 0.8, -r * 0.6, r * 0.8], 8), { cor: '#f4ead2', s: 1713, linha: 2, tr: 0.3 });
    } else if (qual === 'volta') {
      A.risco(g, [r * 0.7, r * 0.5, r * 0.6, -r * 0.4, -r * 0.1, -r * 0.55, -r * 0.6, -r * 0.2], r * 0.3, '#fff4d6', 0.3, 1714);
      A.pintar(g, [-r * 0.95, -r * 0.35, -r * 0.35, -r * 0.8, -r * 0.3, r * 0.15], { cor: '#fff4d6', s: 1715, linha: 1.8, tr: 0.2, grao: 0 });
    }
    g.restore();
  };

  /* ---------- botão redondo de madeira (moeda) ---------- */
  UI.botaoRedondo = function (g, x, y, r, icone, t, aperto) {
    g.save(); g.translate(0, aperto ? 2 : 0);
    g.save(); g.globalAlpha = 0.3; A.caminho(g, A.bolha(x + 2, y + 4, r, r, 10, 0.04, 1720), true, 0.4, 1720); g.fillStyle = '#1a0f08'; g.fill(); g.restore();
    A.pintar(g, A.bolha(x, y, r, r, 10, 0.04, 1720), { cor: '#a8703c', sombra: '#6e4422', luz: '#d9a46a', s: 1720, linha: 2.6, tr: 0.5 });
    A.tinta(g, A.bolha(x, y, r * 0.78, r * 0.78, 10, 0.04, 1721), true, 1.2, 0.4, 1721, 'rgba(60,32,12,0.6)');
    UI.icone(g, icone, x, y, r * 0.55, t);
    g.restore();
  };

  /* ---------- balão de fala de papel ---------- */
  UI.balao = function (g, x, y, w, h, texto, quem, t, retrato) {
    var cauda = [x + 70, y + h - 2, x + 46, y + h + 30, x + 108, y + h - 2];
    UI.papel(g, x, y, w, h, { s: 1800, fita: false });
    A.pintar(g, cauda, { cor: '#f6ecd2', s: 1801, linha: 2, tr: 0.4, grao: 0.6 });
    g.fillStyle = '#f6ecd2'; g.fillRect(x + 72, y + h - 7, 34, 8);
    // retrato numa moldura oval pintada
    var rx = x + 62, ry = y + h / 2;
    A.pintar(g, A.bolha(rx, ry, 48, 50, 12, 0.03, 1802), { cor: '#c58a4e', sombra: '#94602f', luz: '#e8b679', s: 1802, linha: 2.6, tr: 0.5 });
    var dentro = A.bolha(rx, ry, 40, 42, 12, 0.03, 1803);
    A.pintar(g, dentro, { cor: '#bfe3ea', s: 1803, linha: 2, tr: 0.4, grao: 0.4 });
    g.save(); A.caminho(g, dentro, true, 0, 1803); g.clip();
    if (retrato) retrato(g, rx, ry, t);
    g.restore();
    A.letreiro(g, quem, x + 124, y + 30, 26, '#c4472e', { alinhar: 'left', s: 1804, linha: 4, sombra: false });
    var linhas = A.quebrar(g, texto, w - 150, 25);
    for (var i = 0; i < linhas.length; i++) A.texto(g, linhas[i], x + 126, y + 62 + i * 27, 25, '#3b2414', { alinhar: 'left' });
    A.texto(g, 'toque para continuar ▸', x + w - 16, y + h - 16, 17, 'rgba(59,36,20,' + (0.5 + 0.3 * sin(t * 4)) + ')', { alinhar: 'right' });
  };

  /* ---------- faixa de tecido (vitória / derrota) ---------- */
  UI.faixa = function (g, cx, y, w, texto, cor, t) {
    var h = 70, x = cx - w / 2;
    var cor2 = cor === 'verde' ? ['#3f8a35', '#2a6125'] : ['#b8402a', '#7c2416'];
    // pontas dobradas
    A.pintar(g, [x - 40, y + 20, x + 20, y + 20, x + 20, y + h + 12, x - 40, y + h + 12, x - 24, y + h / 2 + 16], { cor: cor2[1], s: 1900, linha: 2.4, tr: 0.5 });
    A.pintar(g, [x + w + 40, y + 20, x + w - 20, y + 20, x + w - 20, y + h + 12, x + w + 40, y + h + 12, x + w + 24, y + h / 2 + 16], { cor: cor2[1], s: 1901, linha: 2.4, tr: 0.5 });
    var pts = [];
    for (var i = 0; i <= 10; i++) pts.push(x + w * i / 10, y + sin(i / 10 * Math.PI) * -8 + sin(t * 2 + i) * 1.2);
    for (i = 10; i >= 0; i--) pts.push(x + w * i / 10, y + h + sin(i / 10 * Math.PI) * -8 + sin(t * 2 + i) * 1.2);
    A.pintar(g, pts, { cor: cor2[0], sombra: cor2[1], luz: cor === 'verde' ? '#7cc46a' : '#e8745a', s: 1902, linha: 3, tr: 0.6 });
    A.letreiro(g, texto, cx, y + h / 2 - 4, 40, '#fff4d6', { s: 1903, linha: 6 });
  };

  /* ---------- varal de bandeirinhas de festa junina ---------- */
  UI.bandeirinhas = function (g, x0, y0, x1, y1, n, t, s) {
    var cores = ['#e8453c', '#f2b72e', '#3f86c6', '#4caf50', '#f06aa6'];
    var pts = [];
    for (var i = 0; i <= 12; i++) { var u = i / 12; pts.push(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sin(u * Math.PI) * 26); }
    A.risco(g, pts, 1.6, '#5b3d22', 0.4, s || 1950);
    for (i = 0; i < n; i++) {
      u = (i + 0.5) / n;
      var bx = x0 + (x1 - x0) * u, by = y0 + (y1 - y0) * u + sin(u * Math.PI) * 26, bal = sin(t * 3 + i) * 2;
      A.pintar(g, [bx - 11, by, bx + 11, by + 1, bx + 10 + bal, by + 24, bx + bal, by + 17, bx - 10 + bal, by + 24], { cor: cores[i % cores.length], s: (s || 1950) + i, linha: 1.6, tr: 0.4, grao: 0.4 });
    }
  };

  window.UI = UI;
})();
