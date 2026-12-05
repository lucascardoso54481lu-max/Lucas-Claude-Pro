/* ============================================================
   Plantas versus Brasil — ARTE NOVA (experimental)
   Caixa de ferramentas do "desenho feito à mão":
   - traço de nanquim irregular que "ferve" (muda um pouquinho
     8 vezes por segundo, como desenho animado feito quadro a quadro);
   - preenchimento de guache: cor chapada, sombra em meia-lua do
     lado oposto à luz, pincelada seca de luz e grão de tinta;
   - pinceladas afinando nas pontas (cabelo, folha, chama, grama);
   - papel: textura de fibra por cima de tudo.
   A luz vem sempre de cima e da esquerda.
   ============================================================ */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  var A = {
    TAU: TAU,
    TINTA: '#2b1a12',      // nanquim marrom-escuro (nunca preto puro)
    boil: 0,               // quadro do tremor do traço (0, 1 ou 2)
    tremer: true,          // liga/desliga o traço "fervendo"
    FONTE_TIT: 'Chewy, "Comic Sans MS", cursive',
    FONTE: '"Patrick Hand", "Comic Sans MS", cursive'
  };

  /* ---------- ruído determinístico ---------- */
  function hash(a) {
    a |= 0;
    a = Math.imul(a ^ (a >>> 16), 0x45d9f3b);
    a = Math.imul(a ^ (a >>> 16), 0x45d9f3b);
    a ^= a >>> 16;
    return ((a >>> 0) / 4294967296) * 2 - 1; // -1..1
  }
  A.ruido = function (i, s) { return hash(i * 374761 + s * 66826 + 1013); };
  A.sorteio = function (seed) {
    var s = (seed >>> 0) || 1;
    return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  };
  A.atualizar = function (t) { A.boil = A.tremer ? Math.floor(t * 8) % 3 : 0; };

  /* ---------- caminho suave e irregular (Catmull-Rom) ----------
     p: [x0, y0, x1, y1, ...]; tr: tremor em px; s: semente */
  function caminho(g, p, fechado, tr, s) {
    var n = p.length / 2, q = caminho.q || (caminho.q = []), i;
    var b = A.boil * 7919;
    for (i = 0; i < n; i++) {
      q[2 * i] = p[2 * i] + tr * hash(i * 31 + s * 977 + b);
      q[2 * i + 1] = p[2 * i + 1] + tr * hash(i * 57 + s * 1499 + b + 1);
    }
    g.beginPath();
    g.moveTo(q[0], q[1]);
    var lim = fechado ? n : n - 1;
    for (i = 0; i < lim; i++) {
      var i0, i2, i3;
      if (fechado) { i0 = (i - 1 + n) % n; i2 = (i + 1) % n; i3 = (i + 2) % n; }
      else { i0 = Math.max(i - 1, 0); i2 = i + 1; i3 = Math.min(i + 2, n - 1); }
      var x1 = q[2 * i], y1 = q[2 * i + 1], x2 = q[2 * i2], y2 = q[2 * i2 + 1];
      g.bezierCurveTo(
        x1 + (x2 - q[2 * i0]) / 6, y1 + (y2 - q[2 * i0 + 1]) / 6,
        x2 - (q[2 * i3] - x1) / 6, y2 - (q[2 * i3 + 1] - y1) / 6,
        x2, y2);
    }
    if (fechado) g.closePath();
  }
  A.caminho = caminho;

  function caixa(p) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (var i = 0; i < p.length; i += 2) {
      if (p[i] < x0) x0 = p[i]; if (p[i] > x1) x1 = p[i];
      if (p[i + 1] < y0) y0 = p[i + 1]; if (p[i + 1] > y1) y1 = p[i + 1];
    }
    return [x0, y0, x1 - x0, y1 - y0];
  }
  A.caixa = caixa;

  /* ---------- formas orgânicas ---------- */
  // polígono de lados retos: põe pontos no meio dos lados compridos para a curva não "estufar"
  // (o traço continua tremido, mas as quinas só arredondam um pouquinho)
  A.reto = function (p, passo) {
    passo = passo || 26;
    var n = p.length / 2, q = [];
    for (var i = 0; i < n; i++) {
      var x0 = p[2 * i], y0 = p[2 * i + 1], x1 = p[(2 * i + 2) % p.length], y1 = p[(2 * i + 3) % p.length];
      var d = Math.hypot(x1 - x0, y1 - y0), k = Math.max(1, Math.round(d / passo));
      q.push(x0 + (x1 - x0) * 0.06, y0 + (y1 - y0) * 0.06);
      for (var j = 1; j < k; j++) q.push(x0 + (x1 - x0) * j / k, y0 + (y1 - y0) * j / k);
      q.push(x0 + (x1 - x0) * 0.94, y0 + (y1 - y0) * 0.94);
    }
    return q;
  };

  // elipse torta: raio varia um pouco a cada ponto (sempre igual para a mesma semente)
  A.bolha = function (cx, cy, rx, ry, n, irreg, seed, rot) {
    var p = [], c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    n = n || 10;
    for (var i = 0; i < n; i++) {
      var a = i / n * TAU, k = 1 + (irreg || 0) * hash(i * 13 + (seed || 1) * 101);
      var x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
      p.push(cx + x * c - y * s, cy + x * s + y * c);
    }
    return p;
  };
  // gota/lingua (chama, folha, pétala): base em (x, y), ponta a distância len no ângulo ang
  A.gota = function (x, y, len, larg, ang, curva) {
    var c = Math.cos(ang), s = Math.sin(ang), cv = curva || 0, p = [];
    var pts = [[0, -larg * 0.5], [len * 0.35, -larg * 0.55 + cv * 0.3], [len * 0.75, -larg * 0.25 + cv * 0.75], [len, cv],
      [len * 0.72, larg * 0.22 + cv * 0.7], [len * 0.32, larg * 0.5 + cv * 0.25], [0, larg * 0.45]];
    for (var i = 0; i < pts.length; i++) p.push(x + pts[i][0] * c - pts[i][1] * s, y + pts[i][0] * s + pts[i][1] * c);
    return p;
  };

  /* ---------- texturas ---------- */
  function tela(w, h, cpu) { var c = document.createElement('canvas'); c.width = w; c.height = h; if (cpu || A.telaCpu) c.getContext('2d', { willReadFrequently: true }); return c; }
  A.tela = tela;
  function fazerGrao() {
    var c = tela(180, 180), g = c.getContext('2d'), r = A.sorteio(7);
    g.fillStyle = '#808080'; g.fillRect(0, 0, 180, 180);
    for (var i = 0; i < 900; i++) { // pontinhos de pigmento
      var v = r() < 0.5 ? 40 + r() * 50 : 170 + r() * 60;
      g.fillStyle = 'rgba(' + (v | 0) + ',' + (v | 0) + ',' + (v | 0) + ',' + (0.25 + r() * 0.35) + ')';
      g.fillRect(r() * 180, r() * 180, 1 + r() * 2, 1 + r() * 1.5);
    }
    g.lineCap = 'round';
    for (i = 0; i < 70; i++) { // marcas de pincel
      var x = r() * 180, y = r() * 180, a = -0.6 + r() * 0.5, l = 8 + r() * 22;
      g.strokeStyle = r() < 0.5 ? 'rgba(60,60,60,0.18)' : 'rgba(210,210,210,0.22)';
      g.lineWidth = 1 + r() * 3;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    return c;
  }
  function fazerPapel() {
    var c = tela(400, 400), g = c.getContext('2d'), r = A.sorteio(91);
    g.fillStyle = '#808080'; g.fillRect(0, 0, 400, 400);
    for (var i = 0; i < 60; i++) { // manchas largas
      var x = r() * 400, y = r() * 400, rad = 20 + r() * 60, v = r() < 0.5 ? 100 : 150;
      var gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, 'rgba(' + v + ',' + v + ',' + v + ',0.25)'); gr.addColorStop(1, 'rgba(128,128,128,0)');
      g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (i = 0; i < 2600; i++) {
      v = r() < 0.5 ? 70 + r() * 40 : 175 + r() * 50;
      g.fillStyle = 'rgba(' + (v | 0) + ',' + (v | 0) + ',' + (v | 0) + ',0.3)';
      g.fillRect(r() * 400, r() * 400, 1, 1);
    }
    g.lineWidth = 0.6;
    for (i = 0; i < 220; i++) { // fibras
      x = r() * 400; y = r() * 400; var a = r() * TAU, l = 4 + r() * 12;
      g.strokeStyle = r() < 0.5 ? 'rgba(90,90,90,0.35)' : 'rgba(200,200,200,0.35)';
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 1) * l * 0.5, y + Math.sin(a + 1) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    return c;
  }
  A.iniciar = function (g) {
    A.grao = g.createPattern(fazerGrao(), 'repeat');
    A.papelTela = fazerPapel();
    A.papel = g.createPattern(A.papelTela, 'repeat');
  };

  /* ---------- pintar uma forma ----------
     o.cor (obrigatória), o.sombra, o.luz, o.linha (largura do nanquim; 0 = sem),
     o.tr (tremor), o.s (semente), o.prof (quanto a sombra entra), o.grao (0..1) */
  A.pintar = function (g, p, o) {
    var tr = o.tr == null ? 1 : o.tr, s = o.s || 1, bx = caixa(p);
    caminho(g, p, true, tr, s);
    g.fillStyle = o.cor; g.fill();
    var grao = o.grao == null ? 0.55 : o.grao;
    if (o.sombra || o.luz || grao) {
      g.save(); g.clip();
      if (o.sombra) {
        var d = o.prof || Math.max(2, Math.min(bx[2], bx[3]) * 0.16);
        g.fillStyle = o.sombra;
        g.fillRect(bx[0] - 2, bx[1] - 2, bx[2] + 4, bx[3] + 4);
        g.translate(-d * 0.6, -d);
        caminho(g, p, true, 0, s);
        g.fillStyle = o.cor; g.fill();
        g.translate(d * 0.6, d);
      }
      if (o.luz) { // pincelada seca de luz no alto à esquerda
        var cx = bx[0] + bx[2] * 0.36, cy = bx[1] + bx[3] * 0.3, rr = Math.min(bx[2], bx[3]) * 0.3;
        g.globalAlpha = 0.75;
        A.pincelada(g, cx - rr * 0.8, cy + rr * 0.35, cx - rr * 0.5, cy - rr * 0.55, cx + rr * 0.45, cy - rr * 0.75, Math.max(1.5, rr * 0.32), o.luz);
        g.globalAlpha = 1;
      }
      if (grao && A.grao) {
        g.globalCompositeOperation = 'soft-light';
        g.globalAlpha = grao;
        g.fillStyle = A.grao;
        g.fillRect(bx[0] - 2, bx[1] - 2, bx[2] + 4, bx[3] + 4);
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'source-over';
      }
      g.restore();
    }
    if (o.linha === 0) return;
    if (o.simples) { // contorno suave: um traço só, sem a linha de esboço
      g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = o.corLinha || A.TINTA; g.lineWidth = o.linha || 2.6;
      caminho(g, p, true, tr, s); g.stroke();
    } else A.tinta(g, p, true, o.linha || 2.6, tr, s, o.corLinha);
  };

  // contorno de nanquim: traço principal + um segundo traço mais fino e levemente deslocado
  // (o pincel pesa mais embaixo e à direita, e a linha dupla dá cara de esboço)
  A.tinta = function (g, p, fechado, lw, tr, s, cor) {
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = cor || A.TINTA;
    caminho(g, p, fechado, tr == null ? 1 : tr, s || 1);
    g.lineWidth = lw; g.stroke();
    g.save();
    g.translate(lw * 0.3, lw * 0.4);
    caminho(g, p, fechado, (tr == null ? 1 : tr) * 1.4, (s || 1) + 3);
    g.globalAlpha = 0.55; g.lineWidth = lw * 0.55; g.stroke();
    g.restore();
  };

  // linha solta de nanquim (sobrancelha, ruga, risco de casca)
  A.risco = function (g, p, lw, cor, tr, s) {
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = cor || A.TINTA; g.lineWidth = lw || 2;
    caminho(g, p, false, tr == null ? 0.6 : tr, s || 5);
    g.stroke();
  };

  /* pincelada que afina nas pontas: curva quadrática de (x0,y0) a (x2,y2) passando por (x1,y1) */
  A.pincelada = function (g, x0, y0, x1, y1, x2, y2, w, cor, cauda) {
    var N = 10, L = [], R = [], i;
    for (i = 0; i <= N; i++) {
      var t = i / N, u = 1 - t;
      var x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      var dx = 2 * u * (x1 - x0) + 2 * t * (x2 - x1), dy = 2 * u * (y1 - y0) + 2 * t * (y2 - y1);
      var d = Math.hypot(dx, dy) || 1;
      // cauda: a ponta final fica fina; sem cauda, as duas pontas afinam
      var k = cauda ? Math.pow(1 - t, 0.8) * Math.min(1, t * 6 + 0.35) : Math.sin(Math.PI * Math.min(1, Math.max(0, t * 0.96 + 0.02)));
      var hw = w * 0.5 * k;
      L.push(x - dy / d * hw, y + dx / d * hw);
      R.push(x + dy / d * hw, y - dx / d * hw);
    }
    g.beginPath(); g.moveTo(L[0], L[1]);
    for (i = 2; i < L.length; i += 2) g.lineTo(L[i], L[i + 1]);
    for (i = R.length - 2; i >= 0; i -= 2) g.lineTo(R[i], R[i + 1]);
    g.closePath();
    g.fillStyle = cor || A.TINTA; g.fill();
  };

  /* sombra no chão: mancha de aquarela */
  A.sombraChao = function (g, x, y, rx, ry, alfa) {
    g.save();
    g.globalAlpha = alfa == null ? 0.22 : alfa;
    caminho(g, A.bolha(x, y, rx, ry, 9, 0.08, 3), true, 0.5, 9);
    g.fillStyle = '#2a3b14'; g.fill();
    g.restore();
  };

  /* ---------- olhos ----------
     o: { olhar:[dx,dy] (-1..1), fecha:0..1, raiva:-1..1 (inclina a pálpebra; + = bravo),
          iris:cor, pupila:0..1 (tamanho), pele:cor da pálpebra, lado:-1|1, ry: achatamento } */
  A.olho = function (g, x, y, r, o) {
    o = o || {};
    var ry = r * (o.ry || 1.1), lado = o.lado || 1, s = o.s || 17;
    var forma = A.bolha(x, y, r, ry, 9, 0.06, s);
    caminho(g, forma, true, 0.4, s);
    g.fillStyle = o.branco || '#fff8e6'; g.fill();
    g.save(); g.clip();
    // sombra do globo (embaixo)
    g.fillStyle = 'rgba(120,90,60,0.18)'; g.beginPath(); g.ellipse(x + r * 0.15, y + ry * 0.5, r * 1.1, ry * 0.6, 0, 0, TAU); g.fill();
    var ol = o.olhar || [0, 0], pr = r * (o.pupila == null ? 0.62 : o.pupila);
    var px = x + ol[0] * (r - pr * 0.8), py = y + ol[1] * (ry - pr * 0.8);
    if (o.iris) {
      g.fillStyle = o.iris; g.beginPath(); g.arc(px, py, pr, 0, TAU); g.fill();
      g.fillStyle = A.TINTA; g.beginPath();
      if (o.fenda) g.ellipse(px, py, pr * 0.22, pr * 0.85, 0, 0, TAU); else g.arc(px, py, pr * 0.55, 0, TAU);
      g.fill();
    } else {
      g.fillStyle = A.TINTA; g.beginPath(); g.arc(px, py, pr * 0.8, 0, TAU); g.fill();
    }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(px - pr * 0.3, py - pr * 0.35, Math.max(1, pr * 0.28), 0, TAU); g.fill();
    g.beginPath(); g.arc(px + pr * 0.3, py + pr * 0.2, Math.max(0.6, pr * 0.12), 0, TAU); g.fill();
    // pálpebra
    var fecha = o.fecha || 0, raiva = o.raiva || 0;
    if (fecha > 0.02 || raiva) {
      var yb = y - ry + 2 * ry * fecha;
      var inc = raiva * ry * 0.55 * lado; // + = canto de dentro mais baixo
      g.fillStyle = o.pele || '#c98b5a';
      g.beginPath();
      g.moveTo(x - r * 1.3, y - ry * 1.4);
      g.lineTo(x + r * 1.3, y - ry * 1.4);
      g.lineTo(x + r * 1.3, yb + inc);
      g.lineTo(x - r * 1.3, yb - inc);
      g.closePath(); g.fill();
      g.strokeStyle = A.TINTA; g.lineWidth = Math.max(1.2, r * 0.2); g.lineCap = 'round';
      g.beginPath(); g.moveTo(x - r * 1.2, yb - inc * 0.92); g.lineTo(x + r * 1.2, yb + inc * 0.92); g.stroke();
    }
    g.restore();
    A.tinta(g, forma, true, Math.max(1.3, r * 0.22), 0.4, s);
  };
  // olho fechado de alegria (^) ou de dor (>)
  A.olhoFechado = function (g, x, y, r, tipo, lw) {
    g.lineCap = 'round'; g.strokeStyle = A.TINTA; g.lineWidth = lw || Math.max(1.6, r * 0.32);
    g.beginPath();
    if (tipo === 'feliz') { g.moveTo(x - r, y + r * 0.3); g.quadraticCurveTo(x, y - r * 0.9, x + r, y + r * 0.3); }
    else if (tipo === 'dor') { g.moveTo(x - r, y - r * 0.6); g.lineTo(x + r * 0.6, y); g.lineTo(x - r, y + r * 0.6); }
    else if (tipo === 'tonto') { // espiral
      for (var i = 0; i <= 20; i++) { var a = i * 0.7, rr = r * i / 20; if (i) g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else g.moveTo(x, y); }
    } else { g.moveTo(x - r, y); g.quadraticCurveTo(x, y + r * 0.5, x + r, y); }
    g.stroke();
  };

  /* ---------- texto desenhado à mão ---------- */
  // cada letra com uma leve rotação e subida própria, contorno de nanquim e sombra deslocada
  A.letreiro = function (g, txt, x, y, tam, cor, o) {
    o = o || {};
    g.save();
    g.font = tam + 'px ' + (o.fonte || A.FONTE_TIT);
    g.textBaseline = 'middle';
    var larg = [], total = 0, esp = o.esp == null ? tam * 0.02 : o.esp;
    for (var i = 0; i < txt.length; i++) { larg[i] = g.measureText(txt[i]).width; total += larg[i] + esp; }
    total -= esp;
    var cx = o.alinhar === 'left' ? x : o.alinhar === 'right' ? x - total : x - total / 2;
    var seed = o.s || 11, lw = o.linha == null ? Math.max(3, tam * 0.11) : o.linha;
    for (var passo = 0; passo < 3; passo++) {
      var px = cx;
      for (i = 0; i < txt.length; i++) {
        var ch = txt[i];
        if (ch !== ' ') {
          var rot = (o.torto == null ? 0.06 : o.torto) * hash(i * 7 + seed), dy = tam * 0.04 * hash(i * 11 + seed + 3);
          if (o.onda) dy += Math.sin(o.onda + i * 0.6) * tam * 0.03;
          g.save(); g.translate(px + larg[i] / 2, y + dy); g.rotate(rot);
          g.textAlign = 'center';
          if (passo === 0 && o.sombra !== false) { g.fillStyle = o.sombra || 'rgba(43,26,18,0.85)'; g.fillText(ch, lw * 0.35, lw * 0.55); }
          if (passo === 1 && lw) { g.lineJoin = 'round'; g.strokeStyle = o.corLinha || A.TINTA; g.lineWidth = lw; g.strokeText(ch, 0, 0); }
          if (passo === 2) {
            g.fillStyle = Array.isArray(cor) ? cor[i % cor.length] : cor; g.fillText(ch, 0, 0);
            if (o.brilho) { // risquinho de luz na letra
              g.globalAlpha = 0.55; g.fillStyle = o.brilho;
              g.fillRect(-larg[i] * 0.22, -tam * 0.26, larg[i] * 0.16, tam * 0.1);
              g.globalAlpha = 1;
            }
          }
          g.restore();
        }
        px += larg[i] + esp;
      }
    }
    g.restore();
    return total;
  };
  // texto simples na fonte de mão (legível, para frases)
  A.texto = function (g, txt, x, y, tam, cor, o) {
    o = o || {};
    g.save();
    g.font = (o.peso || '') + ' ' + tam + 'px ' + (o.fonte || A.FONTE);
    g.textAlign = o.alinhar || 'center'; g.textBaseline = o.base || 'middle';
    if (o.contorno) { g.lineJoin = 'round'; g.strokeStyle = o.contorno; g.lineWidth = o.lc || tam * 0.18; g.strokeText(txt, x, y); }
    g.fillStyle = cor; g.fillText(txt, x, y);
    g.restore();
  };
  A.quebrar = function (g, txt, larg, tam, fonte) {
    g.save(); g.font = tam + 'px ' + (fonte || A.FONTE);
    var pal = txt.split(' '), linhas = [], at = '';
    for (var i = 0; i < pal.length; i++) {
      var t = at ? at + ' ' + pal[i] : pal[i];
      if (g.measureText(t).width > larg && at) { linhas.push(at); at = pal[i]; } else at = t;
    }
    if (at) linhas.push(at);
    g.restore();
    return linhas;
  };

  /* ---------- utilidades de animação ---------- */
  A.piscada = function (t, seed) { // 0 aberto .. 1 fechado; pisca a cada 2,5–5 s
    var per = 2.6 + (seed % 7) * 0.35, f = (t + seed * 0.37) % per;
    return f < 0.07 ? f / 0.07 : f < 0.14 ? 1 - (f - 0.07) / 0.07 : 0;
  };
  A.suave = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  A.mola = function (t, freq, amort) { return t < 0 ? 0 : Math.exp(-t * (amort || 6)) * Math.sin(t * (freq || 30)); };

  window.Arte = A;
})();
