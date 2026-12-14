/* ============================================================
   ARTE NOVA — personagens da amostra
   Cada um é desenhado na origem com os pés em (0, 0).
   Plantas olham para a direita; lendas andam para a esquerda.
   st: { acao: 'parado'|'ataque', ta: s desde o ataque, dor: 0..1 (golpe recente),
         humor: null|'feliz'|'triste', vida: 0..1, andando: bool, comendo: bool, pavio: 0..1 }
   ============================================================ */
(function () {
  'use strict';
  var A = window.Arte, TAU = A.TAU, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  var TINTA = A.TINTA;

  function folha(g, x, y, len, larg, ang, cor, sombra, s, lw) {
    var p = A.gota(x, y, len, larg, ang, larg * 0.18);
    A.pintar(g, p, { cor: cor, sombra: sombra, s: s, linha: lw || 1.8, tr: 0.6 });
    A.risco(g, [x, y, x + cos(ang) * len * 0.45 - sin(ang) * larg * 0.06, y + sin(ang) * len * 0.45 + cos(ang) * larg * 0.06, x + cos(ang) * len * 0.82, y + sin(ang) * len * 0.82], 1, 'rgba(43,26,18,0.55)', 0.3, s);
  }
  // membro (braço, perna, caule): faixa entre dois pontos com joelho/cotovelo
  function membro(g, x0, y0, xm, ym, x1, y1, w0, w1, o) {
    var pts = [[x0, y0], [xm, ym], [x1, y1]], L = [], R = [];
    for (var i = 0; i < 3; i++) {
      var a = pts[Math.max(0, i - 1)], b = pts[Math.min(2, i + 1)];
      var dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = (i === 0 ? w0 : i === 1 ? (w0 + w1) / 2 : w1) / 2;
      L.push(pts[i][0] - dy / d * w, pts[i][1] + dx / d * w);
      R.unshift(pts[i][0] + dy / d * w, pts[i][1] - dx / d * w); // unshift(x, y) mantém o par na ordem
    }
    A.pintar(g, L.concat(R), o);
  }
  function fumaca(g, x, y, t, n, cor) {
    for (var i = 0; i < n; i++) {
      var f = (t * 0.6 + i / n) % 1;
      g.save();
      g.globalAlpha = (1 - f) * 0.7;
      var px = x + sin(f * 6 + i) * 6 + f * 8, py = y - f * 34, r = 3 + f * 7;
      A.pintar(g, A.bolha(px, py, r, r * 0.85, 7, 0.12, 50 + i), { cor: cor || '#f4efe6', sombra: '#cfc6b8', linha: 1.2, grao: 0, tr: 0.4, s: 50 + i });
      g.restore();
    }
  }

  /* ======================= AÇAÍ ATIRADOR =======================
     Ofensivo e decidido: palmeirinha magra (o açaizeiro), cabeça de
     caroço roxo-escuro com a "flor" branca do açaí, cocar de folhas
     de palmeira, um único cano de boca e um colar de caroços que é
     a munição. Sobrancelha grossa e olhar fixo no caminho. */
  function acai(g, t, st) {
    var at = st.acao === 'ataque' ? st.ta : 9;
    var recuo = at < 0.32 ? sin(Math.min(1, at / 0.32) * Math.PI) : 0;
    var feliz = st.humor === 'feliz', triste = st.humor === 'triste', dor = st.dor || 0;
    var resp = sin(t * 2.2);
    var hx = -recuo * 8 + sin(t * 1.3) * 1.5 + (triste ? -5 : 0) + dor * sin(t * 60) * 2;
    var hy = -68 + resp * 1.3 + (triste ? 9 : 0) - (feliz ? abs(sin(t * 7)) * 7 : 0);
    A.sombraChao(g, 0, 1, 26, 7);
    // folhas da base
    folha(g, -3, -2, 26, 9, Math.PI + 0.45, '#3f8a35', '#2a6125', 3);
    folha(g, 3, -2, 27, 9, -0.4, '#4a9a3c', '#2f6b2a', 4);
    // caule de palmeira com anéis
    var cx = hx * 0.4;
    A.pintar(g, [-3.5, 0, cx - 4, -26, hx - 4.5, hy + 18, hx + 3.5, hy + 18, cx + 4, -26, 4, 0], { cor: '#8a6440', sombra: '#5b3d22', s: 21, linha: 2.2, tr: 0.5, grao: 0.4 });
    for (var k = 1; k <= 4; k++) {
      var f = k / 5, ax = f < 0.5 ? cx * f * 2 : cx + (hx - cx) * (f - 0.5) * 2, ay = -f * (-hy - 18) - (f < 0.5 ? 0 : 0);
      A.risco(g, [ax - 4, ay + 1, ax, ay - 0.6, ax + 4, ay + 1], 1.3, 'rgba(43,26,18,0.75)', 0.3, 30 + k);
    }
    // cocar de folhas de açaizeiro (atrás da cabeça)
    for (k = 0; k < 4; k++) {
      var a0 = -2.25 + k * 0.32 + sin(t * 2 + k) * 0.06 + (triste ? 0.5 : 0) - recuo * 0.15;
      var bx = hx - 8 + k * 3, by = hy - 16;
      var len = 30 + k * 3, ex = bx + cos(a0) * len, ey = by + sin(a0) * len;
      var mx = bx + cos(a0 + 0.35) * len * 0.55, my = by + sin(a0 + 0.35) * len * 0.55;
      for (var j = 1; j <= 6; j++) {
        var u = j / 7, v = 1 - u;
        var px = v * v * bx + 2 * v * u * mx + u * u * ex, py = v * v * by + 2 * v * u * my + u * u * ey;
        var cai = a0 + 1.1 + sin(t * 3 + j + k) * 0.08;
        A.pincelada(g, px, py, px + cos(cai) * 6, py + sin(cai) * 6 + 2, px + cos(cai) * 13, py + sin(cai) * 13 + 4, 4.2, j % 2 ? '#3d8a33' : '#2e6c28');
        A.pincelada(g, px, py, px + cos(cai - 1.9) * 5, py + sin(cai - 1.9) * 5, px + cos(cai - 1.6) * 11, py + sin(cai - 1.6) * 11 + 3, 3.6, j % 2 ? '#2e6c28' : '#4c9e3e');
      }
      A.risco(g, [bx, by, mx, my, ex, ey], 2, '#24501f', 0.4, 40 + k);
    }
    // cabeça
    var R = 25;
    var cab = A.bolha(hx, hy, R * (1 + recuo * 0.07), R * (1 - recuo * 0.05), 11, 0.05, 31);
    A.pintar(g, cab, { cor: '#4b1f52', sombra: '#2b0e30', luz: '#a57bbd', s: 31, linha: 2.8 });
    // a "flor" esbranquiçada do açaí
    g.fillStyle = 'rgba(214,190,230,0.5)';
    for (k = 0; k < 9; k++) { g.beginPath(); g.arc(hx + A.ruido(k, 3) * 17, hy + A.ruido(k, 4) * 15, 1 + abs(A.ruido(k, 5)) * 1.3, 0, TAU); g.fill(); }
    // cano (uma boca só)
    var L = 21 - recuo * 5, bx0 = hx + R * 0.55, bx1 = hx + R + L, rr = 9 + recuo * 3;
    A.pintar(g, [bx0, hy - 7, bx1 - 2, hy - rr + 1, bx1 + 1, hy + 1, bx1 - 2, hy + rr + 1, bx0, hy + 11], { cor: '#56245e', sombra: '#2f1034', s: 33, linha: 2.6, tr: 0.5 });
    A.pintar(g, A.bolha(bx1, hy + 1, 5.5 + recuo * 1.5, rr, 8, 0.05, 34), { cor: '#1a0719', s: 34, linha: 2.4, grao: 0, tr: 0.4 });
    // colar de caroços (munição)
    for (k = 0; k < 5; k++) {
      var cu = k / 4, cxk = hx - 17 + cu * 30, cyk = hy + 17 + sin(cu * Math.PI) * 7 + sin(t * 2.2 + k) * 0.6;
      A.pintar(g, A.bolha(cxk, cyk, 4.6, 4.4, 7, 0.06, 60 + k), { cor: '#3d1744', sombra: '#220a26', s: 60 + k, linha: 1.6, grao: 0, tr: 0.3 });
      g.fillStyle = '#c9a6da'; g.beginPath(); g.arc(cxk - 1.4, cyk - 1.6, 1.1, 0, TAU); g.fill();
    }
    // olhos e sobrancelhas
    var pisc = A.piscada(t, 5);
    if (dor > 0.3) { A.olhoFechado(g, hx + 1, hy - 6, 6, 'dor'); A.olhoFechado(g, hx + 15, hy - 7, 5, 'dor'); }
    else if (feliz) { A.olhoFechado(g, hx + 1, hy - 6, 6.5, 'feliz'); A.olhoFechado(g, hx + 15, hy - 7, 5.5, 'feliz'); }
    else {
      var ol = triste ? [0.2, 0.7] : [0.65, recuo ? -0.1 : 0.05];
      var raiva = triste ? -0.7 : 0.6;
      A.olho(g, hx + 1, hy - 6, 7.2, { olhar: ol, fecha: Math.max(pisc, triste ? 0.35 : 0.22), raiva: raiva, pele: '#4b1f52', lado: 1, s: 71 });
      A.olho(g, hx + 15.5, hy - 7, 6.2, { olhar: ol, fecha: Math.max(pisc, triste ? 0.35 : 0.22), raiva: raiva, pele: '#4b1f52', lado: -1, s: 72 });
    }
    if (triste) {
      A.pincelada(g, hx - 7, hy - 16, hx + 1, hy - 20, hx + 8, hy - 19, 3.4, TINTA);
    } else {
      A.pincelada(g, hx - 8, hy - 21, hx + 1, hy - 18, hx + 9, hy - 13, 4.4, TINTA);
      A.pincelada(g, hx + 11, hy - 16, hx + 16, hy - 17, hx + 22, hy - 16, 3.6, TINTA);
    }
  }
  function sementeAcai(g, x, y, t) {
    g.save(); g.globalAlpha = 0.45;
    A.pincelada(g, x - 30, y + 1, x - 18, y - 1, x - 4, y, 7, '#8d5aa0');
    g.globalAlpha = 0.3;
    A.pincelada(g, x - 22, y + 5, x - 13, y + 4, x - 5, y + 3, 3.5, '#8d5aa0');
    g.restore();
    A.pintar(g, A.bolha(x, y, 7, 6.5, 8, 0.07, 81), { cor: '#4b1f52', sombra: '#260b2a', s: 81, linha: 2, grao: 0, tr: 0.4 });
    g.fillStyle = '#d7b8e6'; g.beginPath(); g.arc(x - 2.2, y - 2.4, 1.6, 0, TAU); g.fill();
  }

  /* ======================= IPÊ-AMARELO =======================
     Suporte, acolhedor: arvorezinha de tronco torto e copa fofa de
     flores amarelas, bochecha corada e braços de galho. Quando faz
     solzinho, sacode a copa e solta flores. */
  var COPA = [[-30, 2, 13], [30, 4, 13], [-27, -14, 13], [27, -13, 13], [-15, -28, 14], [14, -29, 14], [0, -34, 12], [-18, 15, 12], [18, 16, 12], [0, 18, 11], [0, -3, 24]];
  function ipe(g, t, st) {
    var at = st.acao === 'ataque' ? st.ta : 9;
    var sac = at < 0.7 ? sin(at * 38) * (1 - at / 0.7) * 3.5 : 0;
    var feliz = st.humor === 'feliz', triste = st.humor === 'triste', dor = st.dor || 0;
    var bal = sin(t * 1.6) * 1.8 + sac + dor * sin(t * 50) * 2;
    var cy = -80 + sin(t * 2.2) * 1 + (triste ? 6 : 0) - (feliz ? abs(sin(t * 6)) * 6 : 0);
    A.sombraChao(g, 0, 1, 30, 8);
    // tronco torto com raízes
    A.pintar(g, [-12, 1, -6, -6, -6, -22, -4, -40, bal * 0.5 - 4, cy + 26, bal * 0.5 + 5, cy + 26, 6, -36, 5, -20, 7, -6, 13, 1, 2, 3], { cor: '#8d5b33', sombra: '#5e3a1d', luz: '#c08a5a', s: 91, linha: 2.4 });
    A.risco(g, [-2, -8, -3, -18, -1, -30], 1.2, 'rgba(43,26,18,0.6)', 0.4, 92);
    A.risco(g, [3, -14, 2, -26], 1.1, 'rgba(43,26,18,0.5)', 0.4, 93);
    // bracinhos de galho
    var aceno = feliz ? sin(t * 10) * 0.5 : sin(t * 1.8) * 0.12;
    A.pincelada(g, -4, -34, -16, -42 - aceno * 10, -24, -50 - aceno * 16, 4, '#6b4424');
    A.pincelada(g, 4, -36, 15, -44, 24, -46 + (triste ? 10 : 0), 4, '#6b4424');
    folha(g, -24, -50 - aceno * 16, 10, 5, -2.2, '#5aa344', '#3c7a2e', 94, 1.4);
    // copa
    for (var i = 0; i < COPA.length; i++) {
      var c = COPA[i], ox = bal * (1 + c[1] / -40), r = c[2] * (1 + sin(t * 2 + i) * 0.02);
      A.pintar(g, A.bolha(c[0] + ox, cy + c[1], r, r * 0.92, 9, 0.1, 100 + i), {
        cor: i === COPA.length - 1 ? '#ffd23a' : (i % 3 ? '#f7c02c' : '#f2b326'), sombra: '#de8e1a', luz: '#fff2a6', s: 100 + i, linha: 2.3
      });
    }
    // florzinhas
    for (i = 0; i < 11; i++) {
      var fx = A.ruido(i, 8) * 34 + bal, fy = cy + A.ruido(i, 9) * 26;
      if (abs(fx - bal) < 16 && abs(fy - cy) < 14) continue; // não cobre o rosto
      g.fillStyle = '#fff6c2';
      for (var p = 0; p < 5; p++) { var a = p / 5 * TAU + i; g.beginPath(); g.arc(fx + cos(a) * 2.6, fy + sin(a) * 2.6, 1.8, 0, TAU); g.fill(); }
      g.fillStyle = '#e07a12'; g.beginPath(); g.arc(fx, fy, 1.4, 0, TAU); g.fill();
    }
    // rosto
    var x = bal, y = cy;
    g.save(); g.globalAlpha = 0.5;
    A.pintar(g, A.bolha(x - 13, y + 4, 5, 3.2, 7, 0.1, 110), { cor: '#f58a6a', linha: 0, grao: 0, tr: 0.3 });
    A.pintar(g, A.bolha(x + 13, y + 4, 5, 3.2, 7, 0.1, 111), { cor: '#f58a6a', linha: 0, grao: 0, tr: 0.3 });
    g.restore();
    if (dor > 0.3) { A.olhoFechado(g, x - 7, y - 4, 5, 'dor'); A.olhoFechado(g, x + 7, y - 4, 5, 'dor'); }
    else if (feliz || at < 0.7) { A.olhoFechado(g, x - 7, y - 3, 5.5, 'feliz'); A.olhoFechado(g, x + 7, y - 3, 5.5, 'feliz'); }
    else {
      var pis = A.piscada(t, 3);
      A.olho(g, x - 7, y - 4, 5.6, { olhar: triste ? [0, 0.7] : [0.15, 0.1], fecha: Math.max(pis, triste ? 0.3 : 0), raiva: triste ? -0.8 : 0, iris: '#6b3b10', pupila: 0.72, pele: '#ffd23a', s: 112, lado: 1 });
      A.olho(g, x + 7, y - 4, 5.6, { olhar: triste ? [0, 0.7] : [0.15, 0.1], fecha: Math.max(pis, triste ? 0.3 : 0), raiva: triste ? -0.8 : 0, iris: '#6b3b10', pupila: 0.72, pele: '#ffd23a', s: 113, lado: -1 });
    }
    if (triste) A.risco(g, [x - 5, y + 9, x, y + 7, x + 5, y + 9], 2, TINTA, 0.3, 114);
    else {
      var aberta = feliz || at < 0.7 ? 1.4 : 1;
      var boca = [x - 7, y + 5, x - 3, y + 6, x + 3, y + 6, x + 7, y + 5, x + 4, y + 5 + 6 * aberta, x - 4, y + 5 + 6 * aberta];
      A.pintar(g, boca, { cor: '#8e2c1e', linha: 1.8, grao: 0, tr: 0.3, s: 115 });
      g.fillStyle = '#f07a6a'; g.beginPath(); g.ellipse(x, y + 4 + 5 * aberta, 3.2, 1.8, 0, 0, TAU); g.fill();
    }
  }

  /* ======================= ABÓBORA MORANGA =======================
     Defensiva, teimosa "que nem a vó no sofá": larga, de gomos,
     de olhos redondos e bochecha rosada, com cara de quem não
     sai dali. Racha quando apanha e começa a suar de nervoso. */
  function abobora(g, t, st) {
    var dor = st.dor || 0, vida = st.vida == null ? 1 : st.vida, feliz = st.humor === 'feliz', triste = st.humor === 'triste';
    var resp = sin(t * 1.3), sx = 1 + resp * 0.025 + dor * 0.06 * sin(t * 40), sy = 1 - resp * 0.025 - dor * 0.05;
    A.sombraChao(g, 0, 1, 46, 9);
    g.save(); g.scale(sx, sy);
    // talo, gavinha e folha
    A.pincelada(g, -2, -60, 2, -70, 7, -76, 9, '#6d6a2c');
    A.risco(g, [6, -70, 14, -74, 17, -68, 13, -64, 10, -68], 1.6, '#3c6b23', 0.3, 120);
    folha(g, -4, -62, 22, 11, -2.6 + sin(t * 1.5) * 0.08, '#5aa344', '#3c7a2e', 121);
    // gomos: de fora para dentro
    var gomos = [[-31, 25, 27, 0], [31, 25, 27, 1], [-16, 26, 31, 2], [16, 26, 31, 3], [0, 25, 33, 4]];
    for (var i = 0; i < gomos.length; i++) {
      var q = gomos[i];
      A.pintar(g, A.bolha(q[0], -33, q[1], q[2], 14, 0.015, 130 + i), { cor: i === 4 ? '#ee8a32' : '#e57c2c', sombra: '#b8602a', luz: '#ffc07a', s: 130 + i, linha: 2, tr: 0.35, simples: true, corLinha: '#6b3418' });
    }
    // rachaduras conforme a vida
    if (vida < 0.67) A.risco(g, [-38, -46, -33, -40, -36, -35, -30, -29, -33, -24], 1.8, TINTA, 0.3, 140);
    if (vida < 0.34) A.risco(g, [36, -50, 31, -44, 34, -38, 29, -31], 1.8, TINTA, 0.3, 141);
    // rosto: bochechas rosadas e olhos redondos de íris marrom, iguais aos do Ipê
    var nervosa = vida < 0.34 || triste;
    g.save(); g.globalAlpha = 0.5;
    A.pintar(g, A.bolha(-17, -27, 5, 3.2, 7, 0.1, 146), { cor: '#f0604a', linha: 0, grao: 0, tr: 0.3 });
    A.pintar(g, A.bolha(17, -27, 5, 3.2, 7, 0.1, 147), { cor: '#f0604a', linha: 0, grao: 0, tr: 0.3 });
    g.restore();
    if (dor > 0.3) { A.olhoFechado(g, -8, -37, 5, 'dor'); A.olhoFechado(g, 8, -37, 5, 'dor'); }
    else if (feliz) { A.olhoFechado(g, -8, -36, 5.5, 'feliz'); A.olhoFechado(g, 8, -36, 5.5, 'feliz'); }
    else {
      var pis = A.piscada(t * 0.8, 9);
      A.olho(g, -8, -37, 5.6, { olhar: nervosa ? [-0.5, 0.2] : [0.15, 0.1], fecha: Math.max(pis, nervosa ? 0.3 : 0), raiva: nervosa ? -0.8 : 0, iris: '#6b3b10', pupila: 0.72, pele: '#ee8a32', s: 142, lado: 1 });
      A.olho(g, 8, -37, 5.6, { olhar: nervosa ? [-0.5, 0.2] : [0.15, 0.1], fecha: Math.max(pis, nervosa ? 0.3 : 0), raiva: nervosa ? -0.8 : 0, iris: '#6b3b10', pupila: 0.72, pele: '#ee8a32', s: 143, lado: -1 });
    }
    // boca
    if (feliz) A.risco(g, [-6, -24, 0, -20, 6, -24], 2.2, TINTA, 0.3, 155);
    else if (dor > 0.3) { A.pintar(g, A.bolha(0, -23, 4, 3, 7, 0.1, 156), { cor: '#7a2416', linha: 1.6, grao: 0, tr: 0.3 }); }
    else A.risco(g, [-6, -22, -2, -23.5, 2, -23.5, 6, -22], 2, TINTA, 0.3, 157);
    if (!feliz && !nervosa) { A.risco(g, [-9, -21, -8, -19], 1.1, 'rgba(43,26,18,0.6)', 0.1, 158); A.risco(g, [9, -21, 8, -19], 1.1, 'rgba(43,26,18,0.6)', 0.1, 159); }
    // suor de nervoso
    if (nervosa) {
      var gy = -54 + ((t * 0.8) % 1) * 18;
      A.pintar(g, A.gota(22, gy, 9, 6, Math.PI / 2, 0), { cor: '#bfe6ff', sombra: '#7fbbe0', linha: 1.4, grao: 0, tr: 0.2, s: 160 });
    }
    if (triste) { g.fillStyle = '#9fd4ff'; g.beginPath(); g.arc(-12, -28 + ((t * 1.2) % 1) * 10, 2, 0, TAU); g.fill(); }
    g.restore();
  }

  /* ======================= JACA-BOMBA =======================
     Explosiva e ranzinza: fruta comprida cheia de calombos, dente
     cerrado, o cabinho é o pavio. Treme cada vez mais até estourar. */
  function jaca(g, t, st) {
    var pav = st.pavio || 0, feliz = st.humor === 'feliz', triste = st.humor === 'triste', dor = st.dor || 0;
    var tx = sin(t * 37) * (0.6 + pav * 3 + dor * 2);
    var inch = 1 + pav * 0.12;
    A.sombraChao(g, 0, 1, 26, 7);
    g.save(); g.translate(tx, 0); g.scale(inch, inch);
    var corpo = A.bolha(0, -41, 24, 37, 12, 0.05, 170, 0.1);
    A.pintar(g, corpo, { cor: pav > 0.5 ? '#b6b33c' : '#a3bd3f', sombra: '#5f7a1f', luz: '#e2ec8e', s: 170, linha: 2.8 });
    // calombos (pinceladinhas em V)
    A.caminho(g, corpo, true, 0, 170);
    g.save(); g.clip();
    g.strokeStyle = 'rgba(52,72,14,0.55)'; g.lineWidth = 1.2; g.lineCap = 'round';
    for (var yy = -76, r = 0; yy < -4; yy += 6.5, r++) {
      for (var xx = -24 + (r % 2) * 3.5; xx < 26; xx += 7) {
        if (abs(xx) < 15 && yy > -50 && yy < -20) continue; // rosto limpo
        g.beginPath(); g.moveTo(xx - 2, yy - 1); g.lineTo(xx, yy + 1.2); g.lineTo(xx + 2, yy - 1); g.stroke();
      }
    }
    g.restore();
    // cabinho-pavio e faísca
    A.pincelada(g, 2, -76, 4, -88, 12, -94, 5, '#6b4a26');
    if (pav > 0 || st.acesa) {
      var fr = t * 20;
      for (var i = 0; i < 7; i++) {
        var a = i / 7 * TAU + fr * 0.2, l = 6 + 4 * abs(sin(fr + i * 2.1));
        A.pincelada(g, 12, -94, 12 + cos(a) * l * 0.5, -94 + sin(a) * l * 0.5, 12 + cos(a) * l, -94 + sin(a) * l, 3, i % 2 ? '#ffd23a' : '#ff7a1a');
      }
      g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(12, -94, 2.6, 0, TAU); g.fill();
    }
    // rosto bravo
    if (feliz) { A.olhoFechado(g, -8, -46, 5, 'feliz'); A.olhoFechado(g, 8, -46, 5, 'feliz'); }
    else if (dor > 0.3) { A.olhoFechado(g, -8, -46, 5, 'dor'); A.olhoFechado(g, 8, -46, 5, 'dor'); }
    else {
      var pis = A.piscada(t, 4), ol = triste ? [0, 0.7] : [0.1, 0.1];
      A.olho(g, -8, -46, 5.4, { olhar: ol, fecha: Math.max(pis, 0.15), raiva: triste ? -0.6 : 0.85, pele: '#a3bd3f', lado: 1, s: 171, pupila: 0.55 });
      A.olho(g, 8, -46, 5.4, { olhar: ol, fecha: Math.max(pis, 0.15), raiva: triste ? -0.6 : 0.85, pele: '#a3bd3f', lado: -1, s: 172, pupila: 0.55 });
    }
    if (!triste) {
      A.pincelada(g, -16, -58, -9, -55, -2, -51, 4.4, TINTA);
      A.pincelada(g, 16, -58, 9, -55, 2, -51, 4.4, TINTA);
    }
    // dentes cerrados (ou boca de choro)
    if (triste) A.risco(g, [-7, -26, 0, -30, 7, -26], 2.2, TINTA, 0.3, 173);
    else {
      var dentes = [-11, -35, 11, -35, 12, -27, -12, -27];
      A.pintar(g, dentes, { cor: '#fffbe9', linha: 2, grao: 0, tr: 0.4, s: 174 });
      g.strokeStyle = TINTA; g.lineWidth = 1.2;
      for (i = -7; i <= 7; i += 4.6) { g.beginPath(); g.moveTo(i, -34.5); g.lineTo(i + 0.3, -27.5); g.stroke(); }
      g.beginPath(); g.moveTo(-11, -31); g.lineTo(11, -31); g.stroke();
    }
    // vapor de raiva
    if (!feliz && !triste) {
      for (i = 0; i < 2; i++) {
        var f = (t * 0.7 + i * 0.5) % 1, sx = i ? 16 : -16;
        g.save(); g.globalAlpha = (1 - f) * 0.8;
        A.pintar(g, A.bolha(sx + (i ? 1 : -1) * f * 8, -70 - f * 18, 3 + f * 4, 2.6 + f * 3.5, 7, 0.15, 175 + i), { cor: '#ffffff', sombra: '#d9dde0', linha: 1.2, grao: 0, tr: 0.3 });
        g.restore();
      }
    }
    g.restore();
  }

  /* ======================= SACI =======================
     Travesso e rápido: pula numa perna só, gorro vermelho que
     balança atrasado, cachimbo soltando fumaça, uma piscadela
     e o sorriso de quem já aprontou. */
  // mão de quatro dedos e polegar (estilo pintado); abre = dedos esticados
  function maoArte(g, x, y, ang, cor, sombra, s, abre) {
    g.save(); g.translate(x, y); g.rotate(ang);
    var curva = abre ? 0.15 : 0.5;
    for (var i = 0; i < 4; i++) {
      var dy = -2.7 + i * 1.8, c = [5.6, 6.4, 6, 4.8][i];
      var pts = [3.2, dy * 0.85, 3.2 + c * 0.55, dy, 3.2 + c * (1 - curva * 0.4), dy + c * curva * 0.6];
      A.risco(g, pts, 3.4, TINTA, 0.1, s + i);
      A.risco(g, pts, 1.9, cor, 0.1, s + 10 + i);
    }
    A.risco(g, [1, -2.2, 3, -5.4, 5.6, -6], 3.6, TINTA, 0.1, s + 5);
    A.risco(g, [1, -2.2, 3, -5.4, 5.6, -6], 2.1, cor, 0.1, s + 15);
    A.pintar(g, A.bolha(1.2, 0, 4.2, 3.7, 7, 0.05, s + 20), { cor: cor, sombra: sombra, s: s + 20, linha: 1.6, tr: 0.2 });
    g.restore();
  }
  // pé normal, dedos para a frente (esquerda), calcanhar atrás; (x, y) = tornozelo
  function peArte(g, x, y, cor, sombra, s) {
    A.pintar(g, [x + 7, y + 5, x + 8, y, x + 4, y - 4, x - 2, y - 3.5, x - 8, y - 1, x - 14, y + 0.5, x - 16, y + 3.5, x - 14, y + 5.5],
      { cor: cor, sombra: sombra, s: s, linha: 2, tr: 0.3 });
    var dedos = [[x - 16, y + 3.4, 2.4], [x - 14.2, y + 0.6, 1.9], [x - 11.6, y - 0.4, 1.7], [x - 9.2, y - 1, 1.5]];
    for (var d = 0; d < dedos.length; d++) {
      A.pintar(g, A.bolha(dedos[d][0], dedos[d][1], dedos[d][2], dedos[d][2] * 0.9, 6, 0.04, s + 2 + d), { cor: cor, sombra: sombra, s: s + 2 + d, linha: 1.3, tr: 0.2 });
      g.fillStyle = 'rgba(255,236,210,0.7)'; g.beginPath(); g.arc(dedos[d][0] - dedos[d][2] * 0.35, dedos[d][1] - 0.3, dedos[d][2] * 0.42, 0, TAU); g.fill();
    }
  }
  function saci(g, t, st) {
    var anda = st.andando, fase = t * 6, dor = st.dor || 0, feliz = st.humor === 'feliz', triste = st.humor === 'triste';
    var pulo = anda ? abs(sin(fase)) : 0.12 * abs(sin(t * 3.2));
    var chao = anda ? Math.pow(1 - abs(sin(fase)), 8) : 0;
    if (st.comendo) { pulo = 0.1 * abs(sin(t * 9)); chao = 0; }
    var y0 = -pulo * 22;
    A.sombraChao(g, 0, 1, 17 - pulo * 5, 5, 0.24 - pulo * 0.08);
    if (anda && chao > 0.15) { // poeirinha do redemoinho
      g.save(); g.globalAlpha = chao * 0.8;
      A.pincelada(g, -16, -2, -8, -9, 4, -6, 3, '#d9b98a', true);
      A.pincelada(g, 14, -1, 8, -10, -4, -8, 3, '#d9b98a', true);
      g.restore();
    }
    g.save(); g.translate(0, y0); g.scale(1 + chao * 0.12, 1 - chao * 0.14);
    var lean = anda ? -0.08 + cos(fase) * 0.05 : 0;
    g.rotate(lean);
    // braço de trás
    var bal = anda ? sin(fase) * 6 : sin(t * 2) * 2;
    membro(g, 6, -52, 13, -45, 16 + bal, -37, 6.5, 5.5, { cor: '#5d3520', sombra: '#3f2213', s: 180, linha: 2, tr: 0.4 });
    maoArte(g, 16 + bal, -37, 1.1 + bal * 0.03, '#5d3520', '#3f2213', 175, true);
    // perna única
    var dobra = anda ? (1 - pulo) * 6 : 2;
    membro(g, 1, -32, 5 + dobra, -17, 0, -4, 10, 8, { cor: '#6e4127', sombra: '#4b2a17', s: 181, linha: 2.2, tr: 0.4 });
    peArte(g, 0, -3, '#6e4127', '#4b2a17', 182);
    // bermuda vermelha remendada
    A.pintar(g, [-12, -45, 12, -45, 13, -34, 8, -28, -4, -29, -12, -32], { cor: '#c43b2a', sombra: '#8a2217', luz: '#f07a5a', s: 183, linha: 2.2 });
    A.pintar(g, [-6, -41, 0, -41, 0, -36, -6, -36], { cor: '#e0a33a', s: 184, linha: 1.3, grao: 0.3, tr: 0.3 });
    // tronco
    A.pintar(g, A.bolha(0, -52, 12.5, 12, 9, 0.05, 185), { cor: '#6e4127', sombra: '#4b2a17', luz: '#a06a44', s: 185, linha: 2.4 });
    // braço da frente (segura o cachimbo junto da boca)
    membro(g, -6, -56, -15, -56, -20, -64, 6, 5.5, { cor: '#74462b', sombra: '#4e2c18', s: 191, linha: 2, tr: 0.4 });
    maoArte(g, -20, -64, -2.1, '#74462b', '#4e2c18', 170, false);
    // cabeça (grande, de desenho animado)
    g.save(); g.translate(-3 + (dor ? sin(t * 50) * 1.5 : 0), -80); g.scale(1.25, 1.25);
    var hx = 0, hy = 0;
    A.pintar(g, A.bolha(hx + 13, hy + 1, 4, 5.5, 7, 0.08, 186), { cor: '#6e4127', sombra: '#4b2a17', s: 186, linha: 2, tr: 0.3 });
    A.pintar(g, A.bolha(hx, hy, 16.5, 15.5, 10, 0.05, 187), { cor: '#74462b', sombra: '#4e2c18', luz: '#a87250', s: 187, linha: 2.6 });
    // olhos: um piscando, outro arregalado de malícia
    if (dor > 0.3) { A.olhoFechado(g, hx - 10, hy - 1, 4.5, 'dor'); A.olhoFechado(g, hx + 1, hy - 3, 4.5, 'dor'); }
    else if (triste) { A.olhoFechado(g, hx - 10, hy - 1, 4.5, 'tonto', 1.6); A.olhoFechado(g, hx + 1, hy - 3, 4.5, 'tonto', 1.6); }
    else {
      A.olhoFechado(g, hx - 10, hy - 1, 4.8, 'feliz');
      if (feliz) A.olhoFechado(g, hx + 1, hy - 3, 5, 'feliz');
      else A.olho(g, hx + 1, hy - 3, 5.8, { olhar: [-0.65, -0.2], fecha: A.piscada(t, 2) * 0.9, pele: '#74462b', s: 188 });
      A.pincelada(g, hx - 4, hy - 12, hx + 2, hy - 15, hx + 8, hy - 12, 2.8, TINTA); // sobrancelha erguida
    }
    // sorrisão com o dente faltando
    var ab = feliz ? 1.6 : 1;
    A.pintar(g, [hx - 19, hy + 5, hx - 12, hy + 8, hx - 4, hy + 8, hx + 2, hy + 5, hx - 3, hy + 6 + 6 * ab, hx - 13, hy + 6 + 5 * ab], { cor: '#5e1a12', linha: 2, grao: 0, tr: 0.3, s: 189 });
    g.fillStyle = '#fffbea';
    g.fillRect(hx - 16, hy + 6.3, 6, 2.6); g.fillRect(hx - 7.5, hy + 6.3, 7, 2.6);
    A.risco(g, [hx - 21, hy + 3, hx - 18, hy + 5.5], 1.4, TINTA, 0.1, 190);
    A.risco(g, [hx - 14, hy + 7, hx - 20, hy + 13, hx - 25, hy + 14], 2.2, '#5a3a1c', 0.2, 192);
    A.pintar(g, [hx - 30, hy + 8, hx - 22, hy + 8, hx - 23, hy + 16, hx - 29, hy + 16], { cor: '#8a5a2a', sombra: '#5a3a1c', linha: 1.8, s: 193, tr: 0.3 });
    fumaca(g, hx - 26, hy + 5, t, 3);
    // gorro vermelho que balança atrasado
    var vel = anda ? cos(fase - 0.8) : sin(t * 2) * 0.3;
    var px = hx + 30 + vel * 3 + (triste ? -4 : 0), py = hy - 13 - vel * 7 + (triste ? 16 : 0) - dor * 10;
    A.pintar(g, [hx - 17, hy - 6, hx - 12, hy - 17, hx - 1, hy - 23, hx + 12, hy - 21, px, py, hx + 15, hy - 11, hx + 13, hy - 4, hx - 2, hy - 9], { cor: '#d63a2a', sombra: '#93211a', luz: '#ff8f6c', s: 194, linha: 2.2 });
    g.restore();
    g.restore();
  }

  /* ======================= CURUPIRA =======================
     Misterioso e ágil, protetor da mata: cabelo de fogo pintado em
     pinceladas, pés virados para trás, saia de folhas, cipó no
     peito e olhos verdes atentos. */
  function curupira(g, t, st) {
    var anda = st.andando, f = t * 4.4, dor = st.dor || 0, feliz = st.humor === 'feliz', triste = st.humor === 'triste';
    if (st.comendo) anda = false;
    var passo = anda ? sin(f) : 0, bob = anda ? -abs(cos(f)) * 3 : sin(t * 2) * 1;
    A.sombraChao(g, 0, 1, 22, 6);
    var hipX = 0, hipY = -33 + bob;
    function perna(ang, cor, sombra, s) {
      var kx = hipX + sin(ang) * 15, ky = hipY + cos(ang) * 15;
      var fx = kx + sin(ang * 0.4) * 16, fy = Math.min(-3, ky + 16);
      membro(g, hipX, hipY, kx, ky, fx, fy, 10, 7.5, { cor: cor, sombra: sombra, s: s, linha: 2.2, tr: 0.4 });
      // pé virado para trás: o calcanhar aponta para onde ele anda (esquerda) e os dedos para trás
      A.pintar(g, [fx - 6, fy + 2, fx - 7.5, fy - 3, fx - 4, fy - 8, fx + 2, fy - 7, fx + 8, fy - 4.5, fx + 14, fy - 3.5, fx + 16, fy - 0.5, fx + 14, fy + 2],
        { cor: cor, sombra: sombra, s: s + 1, linha: 2, tr: 0.3 });
      var dedos = [[fx + 16, fy - 0.6, 2.4], [fx + 14.2, fy - 3.6, 1.9], [fx + 11.6, fy - 4.6, 1.7], [fx + 9.2, fy - 5.2, 1.5]];
      for (var d = 0; d < dedos.length; d++) {
        A.pintar(g, A.bolha(dedos[d][0], dedos[d][1], dedos[d][2], dedos[d][2] * 0.9, 6, 0.04, s + 2 + d), { cor: cor, sombra: sombra, s: s + 2 + d, linha: 1.3, tr: 0.2 });
        g.fillStyle = 'rgba(255,236,210,0.7)'; g.beginPath(); g.arc(dedos[d][0] + dedos[d][2] * 0.35, dedos[d][1] - 0.3, dedos[d][2] * 0.42, 0, TAU); g.fill();
      }
      A.risco(g, [fx - 5, fy - 5, fx - 3, fy - 2], 1, 'rgba(43,26,18,0.4)', 0.1, s + 7);
    }
    // mão de dedos: palma e quatro dedos dobrados, mais o polegar
    function mao(x, y, ang, cor, sombra, s, abre) {
      g.save(); g.translate(x, y); g.rotate(ang);
      var curva = abre ? 0.15 : 0.5;
      for (var i = 0; i < 4; i++) {
        var dy = -2.7 + i * 1.8, c = [5.6, 6.4, 6, 4.8][i];
        var pts = [3.2, dy * 0.85, 3.2 + c * 0.55, dy, 3.2 + c * (1 - curva * 0.4), dy + c * curva * 0.6];
        A.risco(g, pts, 3.4, TINTA, 0.1, s + i);
        A.risco(g, pts, 1.9, cor, 0.1, s + 10 + i);
      }
      A.risco(g, [1, -2.2, 3, -5.4, 5.6, -6], 3.6, TINTA, 0.1, s + 5);
      A.risco(g, [1, -2.2, 3, -5.4, 5.6, -6], 2.1, cor, 0.1, s + 15);
      A.pintar(g, A.bolha(1.2, 0, 4.2, 3.7, 7, 0.05, s + 20), { cor: cor, sombra: sombra, s: s + 20, linha: 1.6, tr: 0.2 });
      g.restore();
    }
    perna(-passo * 0.5, '#6e4127', '#4b2a17', 200);
    // braço de trás
    membro(g, 4, -62 + bob, 10 + passo * 5, -52 + bob, 12 + passo * 9, -42 + bob, 6, 5, { cor: '#6e4127', sombra: '#4b2a17', s: 204, linha: 2, tr: 0.4 });
    mao(12 + passo * 9, -40 + bob, Math.PI / 2 + 0.2, '#6e4127', '#4b2a17', 600, false);
    perna(passo * 0.5, '#8b5634', '#5d3620', 205);
    // saia de folhas em camadas: folhas de tamanhos e verdes diferentes, um cipó segurando
    var verdes = [['#2f7a2c', '#1f5a20'], ['#4a9a3a', '#2a6125'], ['#6cb64a', '#3f8a35'], ['#3d8f4f', '#256a38'], ['#8cc65a', '#5a9a3a']];
    for (var cam2 = 0; cam2 < 2; cam2++) {
      var nf = cam2 ? 6 : 7;
      for (var i = 0; i < nf; i++) {
        var ax = -14 + i * (28 / (nf - 1)) + (cam2 ? 1.5 : 0), sw = sin(t * 3 + i + cam2) * 0.08 + passo * 0.1;
        var vv = verdes[(i * 2 + cam2 * 3) % verdes.length], comp = (cam2 ? 13 : 17) + (i % 3) * 2.5;
        folha(g, ax, hipY - 6 + cam2 * 3, comp, cam2 ? 6 : 7.5, Math.PI / 2 + 0.3 - i * (0.6 / nf) + sw, vv[0], vv[1], 210 + i + cam2 * 10, 1.5);
      }
    }
    A.risco(g, [-15, hipY - 6, -5, hipY - 4, 6, hipY - 5, 15, hipY - 7], 2.6, '#3f7a2a', 0.3, 228);
    // tronco inclinado para frente
    g.save(); g.translate(hipX, hipY - 4); g.rotate(-0.13 + (triste ? 0.2 : 0));
    A.pintar(g, A.bolha(-1, -15, 11.5, 15, 9, 0.05, 220), { cor: '#8b5634', sombra: '#5d3620', luz: '#bb8256', s: 220, linha: 2.4 });
    // cipó atravessado no peito
    A.risco(g, [-10, -26, -2, -16, 9, -4], 3, '#3f7a2a', 0.3, 221);
    folha(g, -2, -16, 8, 4, -0.6, '#5aa344', '#2a6125', 222, 1.2);
    folha(g, 5, -8, 7, 4, 2.2, '#5aa344', '#2a6125', 223, 1.2);
    // braço da frente (estendido, ágil)
    membro(g, -6, -24, -15 - passo * 3, -18, -22 - passo * 6, -12 + (feliz ? -16 : 0), 5.5, 5, { cor: '#8b5634', sombra: '#5d3620', s: 224, linha: 2, tr: 0.4 });
    mao(-23 - passo * 6, -11 + (feliz ? -16 : 0), Math.PI * 0.82, '#8b5634', '#5d3620', 610, true);
    // cabeça angulosa, queixo fino
    g.save(); g.translate(-4 + (dor ? sin(t * 50) * 1.5 : 0), -42); g.scale(1.3, 1.3);
    var hx = 0, hy = 0;
    // cabelo de fogo atrás
    var chama = 1 + dor * 0.5 + (feliz ? 0.2 : 0) - (triste ? 0.4 : 0);
    var cores = [['#d93a17', '#9c2410'], ['#f2841d', '#c45512'], ['#ffd23f', '#f0a020']];
    for (var cam = 0; cam < 3; cam++) {
      for (i = 0; i < 7; i++) {
        var ang = -2.3 + i * 0.3 + sin(t * 9 + i * 1.7 + cam) * 0.09 + (anda ? 0.15 : 0);
        var len = (24 - cam * 6 + 5 * sin(t * 11 + i * 2.3 + cam)) * chama;
        var bx = hx + 2 + cos(ang + 0.3) * 8, by = hy - 6 + sin(ang + 0.3) * 6;
        var p = A.gota(bx, by, len, 11 - cam * 3, ang + 0.35, sin(t * 7 + i) * 2.5);
        if (cam === 0) A.pintar(g, p, { cor: cores[0][0], sombra: cores[0][1], s: 230 + i, linha: 2, tr: 0.6 });
        else A.pintar(g, p, { cor: cores[cam][0], linha: 0, grao: 0.2, tr: 0.6, s: 240 + i + cam * 10 });
      }
    }
    // orelha pontuda
    A.pintar(g, A.gota(hx + 9, hy - 2, 12, 7, -0.5, -1), { cor: '#8b5634', sombra: '#5d3620', s: 260, linha: 2, tr: 0.3 });
    A.pintar(g, [hx - 13, hy - 9, hx - 6, hy - 16, hx + 6, hy - 15, hx + 11, hy - 5, hx + 8, hy + 6, hx - 2, hy + 12, hx - 12, hy + 9, hx - 16, hy + 2],
      { cor: '#8b5634', sombra: '#5d3620', luz: '#bb8256', s: 261, linha: 2.6 });
    // olhos verdes atentos (com um brilho de mata)
    if (dor > 0.3) { A.olhoFechado(g, hx - 9, hy - 3, 4, 'dor'); A.olhoFechado(g, hx + 1, hy - 4, 4, 'dor'); }
    else if (feliz) { A.olhoFechado(g, hx - 9, hy - 3, 4.2, 'feliz'); A.olhoFechado(g, hx + 1, hy - 4, 4.2, 'feliz'); }
    else {
      g.save(); g.globalAlpha = 0.3;
      var gr = g.createRadialGradient(hx - 4, hy - 4, 1, hx - 4, hy - 4, 16);
      gr.addColorStop(0, '#9dff9a'); gr.addColorStop(1, 'rgba(157,255,154,0)');
      g.fillStyle = gr; g.fillRect(hx - 22, hy - 22, 36, 36); g.restore();
      var pis = A.piscada(t, 6), ol = triste ? [0, 0.8] : [-0.7, 0.05];
      A.olho(g, hx - 9, hy - 3, 4.6, { olhar: ol, fecha: Math.max(pis, 0.28), raiva: triste ? -0.5 : 0.3, iris: '#3fc85e', pupila: 0.7, ry: 0.85, pele: '#8b5634', s: 262, lado: 1 });
      A.olho(g, hx + 1.5, hy - 4, 4.4, { olhar: ol, fecha: Math.max(pis, 0.28), raiva: triste ? -0.5 : 0.3, iris: '#3fc85e', pupila: 0.7, ry: 0.85, pele: '#8b5634', s: 263, lado: -1 });
      A.pincelada(g, hx - 14, hy - 10, hx - 9, hy - 11, hx - 4, hy - 9, 2.6, TINTA);
    }
    // sorriso de canto
    if (triste) A.risco(g, [hx - 11, hy + 6, hx - 6, hy + 4, hx - 1, hy + 6], 1.8, TINTA, 0.2, 264);
    else {
      A.risco(g, [hx - 12, hy + 4, hx - 7, hy + 6, hx - 1, hy + 3.5, hx + 1, hy + 1.5], 1.9, TINTA, 0.2, 265);
      g.fillStyle = '#fffbea'; g.beginPath(); g.moveTo(hx - 4, hy + 5); g.lineTo(hx - 2.6, hy + 7.4); g.lineTo(hx - 1.6, hy + 4.4); g.fill();
    }
    g.restore();
    g.restore();
  }

  /* ======================= BOITATÁ =======================
     Imponente e sinuoso: cobra de fogo que ondula de verdade,
     chamas em pinceladas ao longo das costas, olhos enormes de
     brasa e a língua que estala de vez em quando. */
  function boitata(g, t, st) {
    var dor = st.dor || 0, feliz = st.humor === 'feliz', triste = st.humor === 'triste';
    var anda = st.andando && !st.comendo, N = 16, sp = [], i;
    var amp = triste ? 0.4 : anda ? 1 : 0.55;
    for (i = 0; i <= N; i++) {
      var x = -6 + i * 8.6, y = -22 + sin(i * 0.55 - t * 6) * (3 + i * 0.5) * amp - (i < 3 ? (3 - i) * 4 : 0);
      if (triste) y = -8 + i * 0.1;
      sp.push([x, y]);
    }
    var top = [], bot = [];
    for (i = 0; i <= N; i++) {
      var a = sp[Math.max(0, i - 1)], b = sp[Math.min(N, i + 1)];
      var dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      var w = 14 * Math.pow(1 - i / N, 0.75) + 1.5;
      top.push([sp[i][0] + dy / d * w, sp[i][1] - dx / d * w]);
      bot.push([sp[i][0] - dy / d * w, sp[i][1] + dx / d * w]);
    }
    g.save(); g.scale(1.35, 1.35); // cobra grande e imponente
    A.sombraChao(g, 58, 1, 74, 6, 0.18);
    // chamas das costas (atrás do corpo)
    var fl = 1 + dor * 0.6 + (feliz ? 0.3 : 0) - (triste ? 0.5 : 0);
    for (var cam = 0; cam < 3; cam++) {
      for (i = 1; i < N - 1; i++) {
        var q = top[i], k = 1 - i / N * 0.6;
        var len = (16 + 7 * sin(t * 10 + i * 1.3 + cam)) * k * fl - cam * 5;
        if (len < 3) continue;
        var ang = -Math.PI / 2 + 0.55 + sin(t * 7 + i) * 0.16 + (anda ? 0.2 : 0);
        var p = A.gota(q[0], q[1] + 2, len, (10 - cam * 3) * k, ang, sin(t * 8 + i) * 2);
        if (cam === 0) A.pintar(g, p, { cor: '#d8361a', sombra: '#9a220e', linha: 1.6, tr: 0.5, s: 300 + i });
        else A.pintar(g, p, { cor: cam === 1 ? '#f58a1f' : '#ffd84a', linha: 0, grao: 0.2, tr: 0.5, s: 320 + i + cam * 20 });
      }
    }
    var corpo = [];
    for (i = 0; i <= N; i++) corpo.push(top[i][0], top[i][1]);
    for (i = N; i >= 0; i--) corpo.push(bot[i][0], bot[i][1]);
    A.pintar(g, corpo, { cor: '#f2832b', sombra: '#b83c17', luz: '#ffd36a', s: 360, linha: 2.6, tr: 0.6 });
    // escamas em "u"
    g.strokeStyle = 'rgba(122,36,10,0.6)'; g.lineWidth = 1.2; g.lineCap = 'round';
    for (i = 2; i < N - 1; i += 1) {
      var s0 = sp[i], ww = 6 * (1 - i / N);
      g.beginPath(); g.arc(s0[0], s0[1] - 1, Math.max(1.5, ww * 0.5), 0.2, Math.PI - 0.2); g.stroke();
    }
    // barriga clara
    g.save(); g.globalAlpha = 0.55;
    for (i = 1; i < N - 2; i++) A.pincelada(g, bot[i][0], bot[i][1] - 3, (bot[i][0] + bot[i + 1][0]) / 2, (bot[i][1] + bot[i + 1][1]) / 2 - 3, bot[i + 1][0], bot[i + 1][1] - 3, 3.5 * (1 - i / N) + 1, '#ffe0a0');
    g.restore();
    // cabeça
    var hx = sp[0][0] - 4 + (dor ? sin(t * 50) * 1.5 : 0), hy = sp[0][1] - 4;
    var morde = st.comendo ? abs(sin(t * 8)) : 0;
    var lng = (t % 2.4) < 0.35 && !st.comendo;
    if (lng) {
      var lx = hx - 32, ly = hy + 3;
      A.risco(g, [hx - 24, hy + 3, lx, ly, lx - 6, ly - 4], 2, '#c41f3a', 0.2, 370);
      A.risco(g, [lx, ly, lx - 6, ly + 4], 2, '#c41f3a', 0.2, 371);
    }
    A.pintar(g, [hx + 12, hy - 14, hx - 4, hy - 18, hx - 18, hy - 13, hx - 28, hy - 5 - morde * 4, hx - 28, hy + 3, hx - 14, hy + 10 + morde * 5, hx + 4, hy + 14, hx + 14, hy + 6],
      { cor: '#f58e2d', sombra: '#b83c17', luz: '#ffd36a', s: 372, linha: 2.8 });
    A.risco(g, [hx - 27, hy + 1, hx - 16, hy + 3 + morde * 2, hx - 4, hy + 4], 1.8, TINTA, 0.2, 373);
    g.fillStyle = TINTA; g.beginPath(); g.ellipse(hx - 24, hy - 6, 1.6, 1.1, 0, 0, TAU); g.fill();
    // olhos de brasa, enormes
    g.save(); g.globalAlpha = 0.45 + 0.15 * sin(t * 5);
    var gr = g.createRadialGradient(hx - 6, hy - 16, 2, hx - 6, hy - 16, 26);
    gr.addColorStop(0, '#fff3a0'); gr.addColorStop(1, 'rgba(255,180,40,0)');
    g.fillStyle = gr; g.fillRect(hx - 34, hy - 44, 56, 56); g.restore();
    if (dor > 0.3) { A.olhoFechado(g, hx - 10, hy - 16, 7, 'dor'); A.olhoFechado(g, hx + 4, hy - 18, 6, 'dor'); }
    else if (feliz) { A.olhoFechado(g, hx - 10, hy - 16, 7, 'feliz'); A.olhoFechado(g, hx + 4, hy - 18, 6, 'feliz'); }
    else {
      A.olho(g, hx + 4, hy - 18, 7.5, { olhar: [-0.5, 0.1], iris: '#ff8c1a', fenda: true, pupila: 0.75, branco: '#fff1a8', ry: 1, raiva: triste ? -0.5 : 0.25, fecha: triste ? 0.4 : 0.15, pele: '#f58e2d', s: 374, lado: -1 });
      A.olho(g, hx - 10, hy - 16, 9, { olhar: [-0.5, 0.1], iris: '#ff8c1a', fenda: true, pupila: 0.75, branco: '#fff1a8', ry: 1, raiva: triste ? -0.5 : 0.25, fecha: triste ? 0.4 : 0.15, pele: '#f58e2d', s: 375, lado: 1 });
      // sobrancelhas de chama
      A.pintar(g, A.gota(hx - 16, hy - 26, 14, 6, -0.25 - 0.1 * sin(t * 9), 2), { cor: '#d8361a', linha: 1.4, grao: 0, tr: 0.4, s: 376 });
    }
    // brasas subindo
    for (i = 0; i < 6; i++) {
      var ff = (t * 0.7 + i / 6) % 1, ex = 10 + i * 18 + sin(ff * 8 + i) * 5, ey = -30 - ff * 40;
      g.fillStyle = 'rgba(255,' + (140 + i * 15) + ',40,' + (1 - ff).toFixed(2) + ')';
      g.beginPath(); g.arc(ex, ey, 1.8 * (1 - ff) + 0.6, 0, TAU); g.fill();
    }
    g.restore();
  }

  /* ======================= CUCA =======================
     Astuta e intimidadora: bruxa-jacaré corcunda, xale de retalhos
     costurado à mão, coque grisalho espetado com um grampo, unhas
     compridas mexendo o caldeirão. Olho de fenda meio fechado:
     sempre tramando alguma. */
  function cuca(g, t, st) {
    var dor = st.dor || 0, feliz = st.humor === 'feliz', triste = st.humor === 'triste';
    var mex = t * 2.4, resp = sin(t * 1.6);
    A.sombraChao(g, -14, 1, 58, 10);
    // rabo de jacaré
    A.pintar(g, [14, -8, 34, -10, 58, -6, 76 + sin(t * 2) * 3, -2, 56, 0, 30, 1, 12, 0], { cor: '#5f9b40', sombra: '#3b6a27', s: 400, linha: 2.4 });
    for (var i = 0; i < 4; i++) A.risco(g, [24 + i * 11, -9, 27 + i * 11, -13, 30 + i * 11, -8], 1.4, TINTA, 0.2, 401 + i);
    // caldeirão (atrás do braço)
    var cx = -62, cy = -18;
    A.pintar(g, A.bolha(cx, cy, 24, 18, 10, 0.04, 410), { cor: '#3e3735', sombra: '#211c1b', luz: '#77706b', s: 410, linha: 2.6 });
    A.pintar(g, A.bolha(cx, cy - 15, 23, 5.5, 10, 0.04, 411), { cor: '#7ccf4a', sombra: '#4e9a2a', s: 411, linha: 2.2, grao: 0.3 });
    for (i = 0; i < 4; i++) {
      var f = (t * 0.9 + i / 4) % 1, bx = cx - 14 + i * 9 + sin(i * 3) * 3, by = cy - 16 - f * 26;
      g.save(); g.globalAlpha = 1 - f;
      A.tinta(g, A.bolha(bx, by, 2 + f * 3, 2 + f * 3, 7, 0.1, 412 + i), true, 1.3, 0.2, 412 + i);
      g.fillStyle = 'rgba(160,240,120,0.5)'; g.beginPath(); g.arc(bx, by, 2 + f * 3, 0, TAU); g.fill();
      g.restore();
    }
    // saia de barra rasgada
    A.pintar(g, [-26, -66, 24, -66, 30, -30, 34, -2, 26, -6, 18, 0, 8, -5, -2, 1, -12, -5, -22, 0, -30, -4, -34, -30], { cor: '#3d2a4f', sombra: '#241733', luz: '#6b5480', s: 420, linha: 2.6 });
    // pés de garra
    for (i = 0; i < 2; i++) {
      var px = -16 + i * 22;
      A.pintar(g, A.bolha(px - 4, -3, 9, 4, 8, 0.06, 421 + i), { cor: '#5f9b40', sombra: '#3b6a27', s: 421 + i, linha: 2, tr: 0.3 });
      A.risco(g, [px - 13, -3, px - 16, -1], 1.6, '#f4ead2', 0.1, 423 + i);
    }
    // corcunda + xale de retalhos
    var cb = resp * 1.2;
    A.pintar(g, [-34, -96 + cb, -18, -112 + cb, 10, -114 + cb, 30, -100 + cb, 34, -76, 22, -54, 0, -62, -22, -54, -36, -70], { cor: '#7a3f93', sombra: '#4e2361', luz: '#b07ac6', s: 430, linha: 2.8 });
    var ret = [[-22, -94, '#d98c2b'], [6, -104, '#3f8f7a'], [14, -78, '#c9475b'], [-14, -74, '#e6c84a']];
    for (i = 0; i < ret.length; i++) {
      var r = ret[i];
      var q = [r[0] - 7, r[1] - 6, r[0] + 7, r[1] - 7, r[0] + 8, r[1] + 6, r[0] - 6, r[1] + 7];
      A.pintar(g, q, { cor: r[2], s: 431 + i, linha: 1.5, tr: 0.4, grao: 0.4 });
      g.save(); g.setLineDash([2, 2.5]); A.risco(g, [r[0] - 5, r[1] - 4, r[0] + 5.5, r[1] - 5, r[0] + 6, r[1] + 4, r[0] - 4.5, r[1] + 5, r[0] - 5, r[1] - 4], 0.9, '#f4ead2', 0.1, 435 + i); g.restore();
    }
    // franja do xale
    for (i = 0; i < 7; i++) A.risco(g, [-30 + i * 9, -60 - (i === 3 ? 6 : 0), -31 + i * 9, -52 - (i === 3 ? 6 : 0)], 1.4, '#4e2361', 0.2, 440 + i);
    // braço mexendo a colher
    var hxm = cx + 18 + cos(mex) * 8, hym = -70 + sin(mex) * 3;
    A.risco(g, [hxm - 2, hym + 4, cx + 4 + cos(mex) * 10, cy - 10], 4, '#a8743c', 0.3, 450); // colher de pau
    membro(g, -22, -94 + cb, -34, -82, hxm, hym, 10, 8, { cor: '#7a3f93', sombra: '#4e2361', s: 451, linha: 2.4, tr: 0.4 });
    A.pintar(g, A.bolha(hxm, hym, 6.5, 5.5, 8, 0.08, 452), { cor: '#5f9b40', sombra: '#3b6a27', s: 452, linha: 2, tr: 0.3 });
    for (i = 0; i < 3; i++) A.pincelada(g, hxm - 4, hym - 2 + i * 3, hxm - 9, hym - 1 + i * 3.5, hxm - 13, hym + 2 + i * 4, 2.2, '#f1e6c8', true);
    // cabeça de jacaré
    var hx = -6 + (dor ? sin(t * 50) * 2 : 0), hy = -124 + cb + (triste ? 8 : 0);
    var abre = feliz ? 6 + abs(sin(t * 12)) * 4 : dor > 0.3 ? 5 : 0;
    // coque grisalho atrás (nuvem fofa) com dois grampos
    A.risco(g, [hx + 10, hy - 22, hx + 2, hy - 36], 2, '#5a4a3a', 0.1, 461);
    A.risco(g, [hx + 22, hy - 24, hx + 30, hy - 37], 2, '#5a4a3a', 0.1, 468);
    A.pintar(g, A.bolha(hx + 2, hy - 37, 2.6, 2.6, 6, 0.05, 462), { cor: '#d63a2a', linha: 1.2, grao: 0, tr: 0.2, s: 462 });
    A.pintar(g, A.bolha(hx + 30, hy - 37, 2.6, 2.6, 6, 0.05, 469), { cor: '#3f8f7a', linha: 1.2, grao: 0, tr: 0.2, s: 469 });
    var coque = [];
    for (i = 0; i < 14; i++) { var ca = i / 14 * TAU, cr = (i % 2 ? 12.5 : 15) * (1 + A.ruido(i, 460) * 0.05); coque.push(hx + 16 + cos(ca) * cr * 1.15, hy - 17 + sin(ca) * cr); }
    A.pintar(g, coque, { cor: '#e6e0d4', sombra: '#a29b90', luz: '#ffffff', s: 460, linha: 2.4, tr: 0.5 });
    A.risco(g, [hx + 8, hy - 20, hx + 14, hy - 24, hx + 20, hy - 20], 1.2, 'rgba(43,26,18,0.5)', 0.3, 463);
    A.risco(g, [hx + 12, hy - 12, hx + 19, hy - 15, hx + 25, hy - 11], 1.2, 'rgba(43,26,18,0.5)', 0.3, 464);
    // mandíbula de baixo
    A.pintar(g, [hx + 10, hy + 6, hx - 14, hy + 8 + abre * 0.4, hx - 44, hy + 6 + abre, hx - 58, hy + 2 + abre, hx - 52, hy + 10 + abre, hx - 20, hy + 18, hx + 8, hy + 16], { cor: '#6aa648', sombra: '#3b6a27', s: 463, linha: 2.4 });
    // focinho de cima
    A.pintar(g, [hx + 14, hy - 8, hx + 2, hy - 18, hx - 24, hy - 14, hx - 50, hy - 8, hx - 62, hy - 4, hx - 62, hy + 3, hx - 40, hy + 3, hx - 12, hy + 6, hx + 12, hy + 8],
      { cor: '#5f9b40', sombra: '#3b6a27', luz: '#9cc96a', s: 464, linha: 2.8 });
    // dentes em zigue-zague
    g.fillStyle = '#fffbe9'; g.strokeStyle = TINTA; g.lineWidth = 1.2;
    for (i = 0; i < 3; i++) {
      var dx = hx - 54 + i * 15;
      g.beginPath(); g.moveTo(dx, hy + 2); g.lineTo(dx + 2.5, hy + 8 + abre * 0.3); g.lineTo(dx + 5, hy + 2); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(dx + 3, hy + 8 + abre); g.lineTo(dx + 5.5, hy + 3 + abre); g.lineTo(dx + 8, hy + 8 + abre); g.closePath(); g.fill(); g.stroke();
    }
    // narinas e calombos
    g.fillStyle = TINTA;
    g.beginPath(); g.ellipse(hx - 57, hy - 6, 2, 1.3, 0.3, 0, TAU); g.fill();
    for (i = 0; i < 4; i++) { g.beginPath(); g.arc(hx - 40 + i * 8, hy - 12 + abs(i - 1.5), 1.1, 0, TAU); g.fill(); }
    // olho no calombo, de fenda e meio fechado (tramando)
    A.pintar(g, A.bolha(hx - 2, hy - 18, 11, 9, 9, 0.06, 465), { cor: '#5f9b40', sombra: '#3b6a27', s: 465, linha: 2.4, tr: 0.4 });
    if (dor > 0.3) A.olhoFechado(g, hx - 2, hy - 19, 6, 'dor');
    else if (feliz) A.olhoFechado(g, hx - 2, hy - 19, 6, 'feliz');
    else A.olho(g, hx - 2, hy - 19, 6.6, { olhar: [-0.5, 0.15], iris: '#f2c230', fenda: true, pupila: 0.8, fecha: Math.max(A.piscada(t, 8), triste ? 0.55 : 0.4), raiva: triste ? -0.5 : 0.55, pele: '#5f9b40', s: 466, lado: 1 });
    A.pincelada(g, hx - 12, hy - 28 - (feliz ? 2 : 0), hx - 2, hy - 33, hx + 8, hy - 30, 3, TINTA);
    // verruga, porque bruxa que se preza tem
    A.pintar(g, A.bolha(hx - 30, hy - 13, 2.4, 2.2, 6, 0.05, 467), { cor: '#7f6a3a', linha: 1.2, grao: 0, tr: 0.2, s: 467 });
  }

  /* ======================= SOLZINHO ======================= */
  function sol(g, x, y, r, t, alfa) {
    g.save(); g.globalAlpha = alfa == null ? 1 : alfa;
    var gr = g.createRadialGradient(x, y, r * 0.5, x, y, r * 2);
    gr.addColorStop(0, 'rgba(255,230,120,0.5)'); gr.addColorStop(1, 'rgba(255,230,120,0)');
    g.fillStyle = gr; g.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
    for (var i = 0; i < 12; i++) {
      var a = i / 12 * TAU + t * 0.6, r0 = r * 1.02, r1 = r * (i % 2 ? 1.45 : 1.7);
      A.pincelada(g, x + cos(a) * r0, y + sin(a) * r0, x + cos(a + 0.12) * (r0 + r1) / 2, y + sin(a + 0.12) * (r0 + r1) / 2, x + cos(a) * r1, y + sin(a) * r1, r * 0.32, i % 2 ? '#ffb31f' : '#f58a1f');
    }
    A.pintar(g, A.bolha(x, y, r, r, 10, 0.04, 480), { cor: '#ffd93b', sombra: '#f2a01c', luz: '#fff7c2', s: 480, linha: Math.max(1.6, r * 0.11) });
    var e = r * 0.3;
    g.fillStyle = A.TINTA;
    g.beginPath(); g.ellipse(x - e, y - r * 0.12, r * 0.08, r * 0.12, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(x + e, y - r * 0.12, r * 0.08, r * 0.12, 0, 0, TAU); g.fill();
    A.risco(g, [x - r * 0.25, y + r * 0.18, x, y + r * 0.34, x + r * 0.25, y + r * 0.18], Math.max(1.2, r * 0.09), A.TINTA, 0.2, 481);
    g.globalAlpha *= 0.5; g.fillStyle = '#f5865f';
    g.beginPath(); g.ellipse(x - r * 0.52, y + r * 0.15, r * 0.15, r * 0.09, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(x + r * 0.52, y + r * 0.15, r * 0.15, r * 0.09, 0, 0, TAU); g.fill();
    g.restore();
  }


  /* ======================= SAMULOUCO (repaginado) =======================
     O vizinho doido que narra tudo: cuscuzeira soltando vapor na cabeça,
     barba desgrenhada em tufos de guache, regata amarela com a gola verde
     (e uma mancha de cuscuz), bermuda azul e chinelo de dedo. Um olho
     grande e um pequeno, rodando cada um para um lado. Pés em (0, 0),
     cabeça em y = -182 (mesmo tamanho do desenho antigo).
     st: { falando: bool } */
  var PELE = '#d99a6c', PELE_S = '#b0703f', PELE_L = '#f3c49a';
  function samuLouco(g, t, st) {
    st = st || {};
    var falando = !!st.falando, quieto = !!st.quieto;
    var b = quieto ? 0 : sin(t * 3) * 3;
    var boca = falando ? (sin(t * 22) > 0 ? 1 : 0.3) : 0.15;
    A.sombraChao(g, 0, 1, 44, 9);
    // pernas e chinelos
    for (var k = -1; k <= 1; k += 2) {
      membro(g, k * 14, -74, k * 16, -40, k * 16, -10, 14, 12, { cor: PELE, sombra: PELE_S, s: 700 + k, linha: 2.4, tr: 0.4 });
      A.pintar(g, A.bolha(k * 16 - 4, -4, 19, 6, 9, 0.05, 703 + k), { cor: '#2d6bd6', sombra: '#1b4a9c', s: 703 + k, linha: 2.2, tr: 0.3 });
      A.risco(g, [k * 16 - 13, -6, k * 16 - 3, -13, k * 16 + 6, -6], 3.4, '#ffd23f', 0.2, 705 + k);
    }
    g.save(); g.translate(0, b);
    // bermuda (com as listras do lado)
    A.pintar(g, [-34, -104, 34, -104, 36, -62, 4, -60, 0, -82, -4, -60, -36, -62], { cor: '#2a72d6', sombra: '#1b4f9c', luz: '#6aa6ff', s: 710, linha: 2.6 });
    A.risco(g, [-33, -96, -35, -66], 3, 'rgba(255,255,255,0.7)', 0.3, 711);
    A.risco(g, [33, -96, 35, -66], 3, 'rgba(255,255,255,0.7)', 0.3, 712);
    // braço de trás, solto do lado
    membro(g, -30, -150, -40, -126, -41, -102, 12, 10, { cor: PELE, sombra: PELE_S, s: 713, linha: 2.2, tr: 0.4 });
    A.pintar(g, A.bolha(-41, -97, 9, 8.5, 8, 0.1, 714), { cor: PELE, sombra: PELE_S, s: 714, linha: 2.2, tr: 0.3 });
    // regata amarela
    A.pintar(g, [-34, -98, -37, -150, -29, -163, -20, -159, -12, -145, 0, -141, 12, -145, 20, -159, 29, -163, 37, -150, 34, -98],
      { cor: '#ffd23f', sombra: '#e09a16', luz: '#fff3a8', s: 715, linha: 2.6 });
    A.risco(g, [-20, -158, -12, -145, 0, -141, 12, -145, 20, -158], 4.2, '#1e9b4b', 0.3, 716);
    A.risco(g, [-34, -101, 0, -99, 34, -101], 4.2, '#1e9b4b', 0.3, 717);
    A.pintar(g, A.bolha(-11, -120, 5, 4, 7, 0.25, 718), { cor: 'rgba(196,140,60,0.55)', linha: 0, grao: 0, tr: 0.3, s: 718 }); // mancha de cuscuz
    A.pintar(g, A.bolha(-4, -126, 2.2, 2, 6, 0.2, 719), { cor: 'rgba(196,140,60,0.5)', linha: 0, grao: 0, tr: 0.3, s: 719 });
    // braço da frente: acena quando fala, senão fica com a mão na cintura
    if (falando && !quieto) {
      var ac = sin(t * 6) * 12;
      membro(g, 30, -150, 48, -166, 50 + ac, -194, 12, 10, { cor: PELE, sombra: PELE_S, s: 720, linha: 2.2, tr: 0.4 });
      A.pintar(g, A.bolha(51 + ac, -199, 9.5, 9, 8, 0.12, 721), { cor: PELE, sombra: PELE_S, s: 721, linha: 2.2, tr: 0.3 });
    } else {
      membro(g, 30, -150, 46, -126, 34, -106, 12, 10, { cor: PELE, sombra: PELE_S, s: 722, linha: 2.2, tr: 0.4 });
      A.pintar(g, A.bolha(32, -104, 8.5, 8, 8, 0.1, 723), { cor: PELE, sombra: PELE_S, s: 723, linha: 2.2, tr: 0.3 });
    }
    // cabeça
    var hy = -182;
    A.pintar(g, A.bolha(-29, hy + 2, 6.5, 9, 7, 0.08, 724), { cor: PELE, sombra: PELE_S, s: 724, linha: 2.2, tr: 0.3 });
    A.pintar(g, A.bolha(29, hy + 2, 6.5, 9, 7, 0.08, 725), { cor: PELE, sombra: PELE_S, s: 725, linha: 2.2, tr: 0.3 });
    A.pintar(g, A.bolha(0, hy, 32, 31, 12, 0.04, 726), { cor: PELE, sombra: PELE_S, luz: PELE_L, s: 726, linha: 2.8 });
    // barba desgrenhada: um tufo grande e fiapos soltos
    A.pintar(g, A.bolha(0, hy + 27, 30, 21, 16, 0.2, 727), { cor: '#4f2f1a', sombra: '#2e1a0e', luz: '#7c4c2c', s: 727, linha: 2.6, tr: 1.3 });
    for (var f = 0; f < 6; f++) {
      var fx = -20 + f * 8;
      A.pincelada(g, fx, hy + 40, fx + 5, hy + 48, fx + 1 + (f % 2 ? 3 : -3), hy + 56, 3.4, f % 2 ? '#4f2f1a' : '#3a2213', true);
    }
    A.pincelada(g, -26, hy + 10, -33, hy + 22, -30, hy + 34, 3, '#3a2213', true);
    A.pincelada(g, 26, hy + 10, 33, hy + 22, 30, hy + 34, 3, '#3a2213', true);
    // boca (abre quando fala) dentro da barba
    var ab = 3 + boca * 8;
    A.pintar(g, A.bolha(0, hy + 21, 10.5, ab, 9, 0.05, 728), { cor: '#5e1a12', linha: 2.2, grao: 0, tr: 0.3, s: 728 });
    if (boca > 0.5) { g.fillStyle = '#fffbea'; g.fillRect(-6, hy + 21 - ab + 2, 12, 3.4); }
    // nariz de batata
    A.pintar(g, A.bolha(1, hy + 5, 6.5, 5.5, 8, 0.08, 729), { cor: '#c97f52', sombra: '#a1603a', s: 729, linha: 2, tr: 0.3 });
    // olhos doidos: um grande e um pequeno, rodando cada um para um lado
    var gira = quieto ? 0.8 : t * 4;
    A.olho(g, -13, hy - 7, 11, { olhar: [cos(gira) * 0.8, sin(gira) * 0.8], pupila: 0.5, pele: PELE, s: 730 });
    A.olho(g, 13, hy - 8, 7.8, { olhar: [cos(-gira * 1.3) * 0.8, sin(-gira * 1.3) * 0.8], pupila: 0.55, pele: PELE, s: 731 });
    A.pincelada(g, -25, hy - 23, -15, hy - 27, -4, hy - 21, 3.8, TINTA);
    A.pincelada(g, 6, hy - 21, 14, hy - 18, 23, hy - 24, 3.8, TINTA);
    // cuscuzeira na cabeça (balança um pouco)
    g.save(); g.translate(2, hy - 30); g.rotate(0.12 + (quieto ? 0 : sin(t * 2.5) * 0.04));
    A.risco(g, [-30, -30, -38, -26, -38, -18, -31, -14], 3.6, '#2b2b2b', 0.2, 732); // alças
    A.risco(g, [30, -30, 38, -26, 38, -18, 31, -14], 3.6, '#2b2b2b', 0.2, 733);
    A.pintar(g, [-30, -38, 30, -38, 32, -3, -32, -3], { cor: '#c9d0d6', sombra: '#8d96a0', luz: '#ffffff', s: 734, linha: 2.6, tr: 0.5 });
    for (var fu = -20; fu <= 20; fu += 10) { g.fillStyle = '#5d6670'; g.beginPath(); g.arc(fu, -21, 2, 0, TAU); g.fill(); }
    A.pintar(g, A.bolha(0, -2, 33, 6, 12, 0.03, 735), { cor: '#a7b0b9', sombra: '#7d8791', s: 735, linha: 2.4, tr: 0.4 });
    var tampa = [];
    for (var i = 0; i <= 10; i++) { var a = Math.PI + i / 10 * Math.PI; tampa.push(cos(a) * 28, -38 + sin(a) * 15); }
    A.pintar(g, tampa, { cor: '#d6dce1', sombra: '#9aa3ac', luz: '#ffffff', s: 736, linha: 2.4, tr: 0.4 });
    A.pintar(g, A.bolha(0, -55, 6, 4.5, 8, 0.06, 737), { cor: '#2b2b2b', s: 737, linha: 1.8, tr: 0.2, grao: 0 });
    // vapor: nuvenzinhas brancas e macias subindo da tampa
    if (!quieto) for (var v = 0; v < 3; v++) {
      var q = (t * 0.6 + v / 3) % 1, vx = -8 + v * 8 + sin(t * 2 + v) * 4 + q * 6, vy = -62 - q * 42, vr = 5 + q * 8;
      g.save(); g.globalAlpha = 0.75 * (1 - q);
      A.pintar(g, A.bolha(vx, vy, vr, vr * 0.85, 8, 0.12, 740 + v), { cor: '#ffffff', sombra: '#e4e8ec', linha: 0, grao: 0, tr: 0.4, s: 740 + v });
      g.restore();
    }
    g.restore();
    g.restore();
  }

  /* ======================= SEU ZÉ DA PAMONHA (menu) =======================
     O dono do carrinho de pamonha do quintal. Pés em (0, 0), cabeça em y = -186.
     st: { olhar:[dx,dy] (-1..1), acena: 0..1 (chama com a mão), mao:[x,y] (a mão de trás
     vai até esse ponto: a tampa da panela), pamonha: 0..1 (levanta a pamonha), nao: 0..1
     (balança a cabeça dizendo "ainda não"), quieto } */
  var PELE_Z = '#c98b5a', PELE_ZS = '#9c6338', PELE_ZL = '#e8b48a';
  function misturaPt(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
  function bracoAte(g, ombro, mao, lado, s) {
    // cotovelo: no meio, sempre empurrado para FORA do corpo (lado) e um pouco para baixo
    var mx = (ombro[0] + mao[0]) / 2, my = (ombro[1] + mao[1]) / 2;
    var dx = mao[0] - ombro[0], dy = mao[1] - ombro[1], d = Math.hypot(dx, dy) || 1;
    var dobra = Math.max(0, 70 - d) * 0.5 + 7;
    var px = -dy / d, py = dx / d;               // uma das perpendiculares
    if (px * lado + py * 0.5 < 0) { px = -px; py = -py; } // escolhe a que aponta para fora/baixo
    var cx = mx + px * dobra, cy = my + py * dobra;
    membro(g, ombro[0], ombro[1], cx, cy, mao[0], mao[1], 15, 12, { cor: '#d64933', sombra: '#a3301f', s: s, linha: 2.2, tr: 0.4 });
    A.pintar(g, A.bolha(mao[0], mao[1], 8.5, 8, 8, 0.1, s + 1), { cor: PELE_Z, sombra: PELE_ZS, s: s + 1, linha: 2.2, tr: 0.3 });
  }
  function pamonhaNaMao(g, x, y, ang) {
    g.save(); g.translate(x, y); g.rotate(ang);
    var p = A.bolha(0, -14, 13, 21, 10, 0.06, 760);
    A.pintar(g, p, { cor: '#9cc95a', sombra: '#6f9a35', luz: '#d6ef9a', s: 760, linha: 2.4, tr: 0.4 });
    A.risco(g, [-6, -30, -3, -14, -5, 2], 1.4, 'rgba(60,80,20,0.7)', 0.3, 761);
    A.risco(g, [5, -31, 4, -14, 6, 1], 1.4, 'rgba(60,80,20,0.7)', 0.3, 762);
    A.risco(g, [-12, -14, 0, -11, 12, -14], 2.6, '#f2e2b0', 0.2, 763); // amarrinho de palha
    A.pincelada(g, 0, -34, 4, -42, 9, -46, 4, '#7fae40', true);
    g.restore();
  }
  function pamonheiro(g, t, st) {
    st = st || {};
    var quieto = !!st.quieto, acena = st.acena || 0, pam = st.pamonha || 0, nao = st.nao || 0;
    var resp = st.resp != null ? st.resp : quieto ? 0 : sin(t * 2.2) * 2;
    A.sombraChao(g, 0, 1, 40, 8);
    // pernas (calça marrom) e botinas
    for (var k = -1; k <= 1; k += 2) {
      membro(g, k * 13, -92, k * 14, -50, k * 14, -12, 18, 15, { cor: '#7a5233', sombra: '#53351f', s: 750 + k, linha: 2.4, tr: 0.4 });
      A.pintar(g, A.bolha(k * 15 + 3 * k, -6, 17, 8, 9, 0.05, 752 + k), { cor: '#4a2c19', sombra: '#2e1a0e', luz: '#7a5233', s: 752 + k, linha: 2.2, tr: 0.3 });
    }
    g.save(); g.translate(0, resp);
    // camisa xadrez vermelha
    var tronco = [-31, -150, -36, -120, -34, -88, 34, -88, 36, -120, 31, -150, 14, -156, 0, -150, -14, -156];
    A.pintar(g, tronco, { cor: '#d64933', sombra: '#a3301f', luz: '#f07a5c', s: 754, linha: 2.6 });
    g.save(); A.caminho(g, tronco, true, 0, 754); g.clip();
    g.globalAlpha = 0.35; g.fillStyle = '#7a1a10';
    for (var xq = -36; xq < 36; xq += 12) g.fillRect(xq, -158, 4, 72);
    for (var yq = -152; yq < -86; yq += 12) g.fillRect(-38, yq, 76, 4);
    g.globalAlpha = 1; g.restore();
    // avental branco com bolso e um milhinho bordado
    A.pintar(g, [-22, -138, 22, -138, 26, -62, -26, -62], { cor: '#fbf6ea', sombra: '#ddd2bd', luz: '#ffffff', s: 755, linha: 2.4, tr: 0.5 });
    A.risco(g, [-20, -138, -14, -156], 2.4, '#ddd2bd', 0.2, 756);
    A.risco(g, [20, -138, 14, -156], 2.4, '#ddd2bd', 0.2, 757);
    A.pintar(g, [-13, -104, 13, -104, 12, -82, -12, -82], { cor: '#f3ecdc', sombra: '#ddd2bd', s: 758, linha: 1.8, tr: 0.4, grao: 0 });
    A.pintar(g, A.bolha(0, -122, 4, 7, 8, 0.05, 759), { cor: '#ffd23f', sombra: '#e09a16', s: 759, linha: 1.4, tr: 0.2, grao: 0 });
    A.pincelada(g, 2, -118, 8, -124, 10, -132, 3, '#5aa832', true);
    // braço de trás (lado do carrinho): colher de pau parada ou a mão na tampa da panela
    var ombroT = [-30, -146];
    var maoT = st.mao ? [st.mao[0], st.mao[1] - resp] : [-48, -96];
    if (!st.mao) {
      A.pintar(g, [-51, -96, -47, -92, -60, -48, -64, -51], { cor: '#c48a4a', sombra: '#94602f', s: 764, linha: 1.8, tr: 0.3 });
      A.pintar(g, A.bolha(-64, -46, 6, 8, 8, 0.05, 765, 0.3), { cor: '#c48a4a', sombra: '#94602f', s: 765, linha: 1.8, tr: 0.3 });
    }
    bracoAte(g, ombroT, maoT, -1, 766);
    // braço da frente: mão na cintura, chamando o jogador ou levantando a pamonha
    var ombroF = [30, -146];
    var repouso = [47, -96], chama = [56 + (quieto ? 0 : sin(t * 9) * 7), -196 + (quieto ? 0 : cos(t * 9) * 4)], alto = [40, -226];
    var maoF = misturaPt(misturaPt(repouso, chama, acena * (1 - pam)), alto, A.suave(pam));
    bracoAte(g, ombroF, maoF, 1, 768);
    if (pam > 0.05) pamonhaNaMao(g, maoF[0], maoF[1] - 4, -0.25 + sin(t * 10) * 0.08 * pam);
    // cabeça (balança dizendo "não" quando o Arraial ainda está fechado)
    var hy = -186, gira = nao * sin(t * 18) * 0.12;
    g.save(); g.translate(0, hy + 30); g.rotate(gira); g.translate(0, -hy - 30);
    A.pintar(g, A.bolha(0, hy + 34, 11, 9, 8, 0.05, 770), { cor: PELE_Z, sombra: PELE_ZS, s: 770, linha: 2.2, tr: 0.3 }); // pescoço
    A.pintar(g, A.bolha(-28, hy + 4, 6, 8.5, 7, 0.08, 771), { cor: PELE_Z, sombra: PELE_ZS, s: 771, linha: 2.2, tr: 0.3 });
    A.pintar(g, A.bolha(28, hy + 4, 6, 8.5, 7, 0.08, 772), { cor: PELE_Z, sombra: PELE_ZS, s: 772, linha: 2.2, tr: 0.3 });
    A.pintar(g, A.bolha(0, hy + 2, 29, 31, 12, 0.04, 773), { cor: PELE_Z, sombra: PELE_ZS, luz: PELE_ZL, s: 773, linha: 2.8 });
    // bochechas coradas
    g.fillStyle = 'rgba(230,90,70,0.28)';
    g.beginPath(); g.ellipse(-17, hy + 12, 7, 5, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(17, hy + 12, 7, 5, 0, 0, TAU); g.fill();
    // olhos: seguem o jogador (st.olhar) e piscam
    var ol = st.olhar || [sin(t * 0.6) * 0.4, 0.15], fecha = st.fecha != null ? st.fecha : quieto ? 0 : A.piscada(t, 7);
    var feliz = pam > 0.4;
    if (feliz) { A.olhoFechado(g, -11, hy - 2, 6.5, 'feliz', 2.6); A.olhoFechado(g, 11, hy - 2, 6.5, 'feliz', 2.6); }
    else {
      A.olho(g, -11, hy - 3, 7.5, { olhar: ol, pupila: 0.6, pele: PELE_Z, fecha: fecha, s: 774 });
      A.olho(g, 11, hy - 3, 7.5, { olhar: ol, pupila: 0.6, pele: PELE_Z, fecha: fecha, s: 775 });
    }
    A.pincelada(g, -19, hy - 14, -11, hy - 18 - acena * 3, -3, hy - 14, 3.4, '#4a2c19');
    A.pincelada(g, 3, hy - 14, 11, hy - 18 - acena * 3, 19, hy - 14, 3.4, '#4a2c19');
    // nariz e bigodão
    A.pintar(g, A.bolha(0, hy + 7, 6, 5, 8, 0.08, 776), { cor: '#c07a4c', sombra: '#9c6338', s: 776, linha: 2, tr: 0.3 });
    var sorriso = Math.max(acena, pam, 0.25);
    A.pintar(g, A.bolha(0, hy + 21, 9 + sorriso * 3, 2 + sorriso * 6, 9, 0.05, 777), { cor: '#6b1e14', linha: 2.2, grao: 0, tr: 0.3, s: 777 });
    if (sorriso > 0.6) { g.fillStyle = '#fffbea'; g.fillRect(-7, hy + 17 - sorriso * 3, 14, 3); }
    A.pincelada(g, -1, hy + 13, -12, hy + 12, -20, hy + 19, 6, '#3a2213', true);
    A.pincelada(g, 1, hy + 13, 12, hy + 12, 20, hy + 19, 6, '#3a2213', true);
    // chapéu de palha com fita vermelha
    A.pintar(g, A.bolha(0, hy - 20, 48, 11, 14, 0.05, 778, -0.04), { cor: '#e8c46a', sombra: '#b8913a', luz: '#fff0b0', s: 778, linha: 2.6 });
    var copa = [-26, -18, -24, -38, -12, -48, 12, -48, 24, -38, 26, -18];
    for (var c = 0; c < copa.length; c += 2) copa[c + 1] += hy;
    A.pintar(g, copa, { cor: '#e8c46a', sombra: '#b8913a', luz: '#fff0b0', s: 779, linha: 2.6 });
    A.pintar(g, [-26, hy - 26, 26, hy - 26, 26, hy - 19, -26, hy - 19], { cor: '#c0392b', sombra: '#8e2418', s: 780, linha: 2, tr: 0.3, grao: 0 });
    for (var p = -18; p <= 18; p += 9) A.risco(g, [p, hy - 46, p * 1.08, hy - 28], 1.2, 'rgba(140,100,30,0.55)', 0.3, 781 + p);
    g.restore();
    g.restore();
  }

  window.Personagens = {
    pamonheiro: { nome: 'Seu Zé da Pamonha', desenho: pamonheiro, papel: 'Vendedor · animado' },
    acai: { nome: 'Açaí Atirador', desenho: acai, planta: true, papel: 'Ofensivo · decidido' },
    ipe: { nome: 'Ipê-Amarelo', desenho: ipe, planta: true, papel: 'Suporte · acolhedor' },
    abobora: { nome: 'Abóbora Moranga', desenho: abobora, planta: true, papel: 'Defensiva · teimosa' },
    jaca: { nome: 'Jaca-Bomba', desenho: jaca, planta: true, papel: 'Explosiva · ranzinza' },
    saci: { nome: 'Saci', desenho: saci, papel: 'Travesso · rápido' },
    curupira: { nome: 'Curupira', desenho: curupira, papel: 'Misterioso · ágil' },
    boitata: { nome: 'Boitatá', desenho: boitata, papel: 'Imponente · sinuoso' },
    cuca: { nome: 'Cuca', desenho: cuca, papel: 'Astuta · chefona' },
    samuLouco: { nome: 'SamuLouco', desenho: samuLouco, papel: 'Narrador · doido' },
    sol: sol, semente: sementeAcai, folha: folha, membro: membro, fumaca: fumaca
  };
})();
