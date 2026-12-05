/* ============================================================
   ARTE NOVA — cenário da amostra: o Jardim de Dia
   Quintal brasileiro pintado à mão: casinha de barrado azul e
   telha colonial, muro chapiscado, bananeira, mamoeiro e ipê-roxo
   atrás do muro, morros da Mata Atlântica ao fundo, gramado de
   faixas pintadas com marias-sem-vergonha, pedrinhas e trevo.
   Pintado uma vez numa tela própria (não custa nada por quadro).
   ============================================================ */
(function () {
  'use strict';
  var A = window.Arte, P = window.Personagens, TAU = A.TAU, sin = Math.sin, cos = Math.cos;
  var G = { X: 150, Y: 118, CW: 110, CH: 114, COLS: 9, LINS: 5 };

  function ceu(g, w, h) {
    var gr = g.createLinearGradient(0, 0, 0, 150);
    gr.addColorStop(0, '#7cc4e4'); gr.addColorStop(0.7, '#bfe3ea'); gr.addColorStop(1, '#f3e6bd');
    g.fillStyle = gr; g.fillRect(0, 0, w, 160);
    // pinceladas largas no céu
    g.save(); g.globalAlpha = 0.18;
    for (var i = 0; i < 14; i++) A.pincelada(g, A.ruido(i, 1) * 600 + 600, 20 + i * 8, A.ruido(i, 2) * 600 + 640, 16 + i * 8, A.ruido(i, 3) * 600 + 900, 22 + i * 8, 10, i % 2 ? '#ffffff' : '#5fb0d6');
    g.restore();
    // nuvens de guache
    var nuv = [[330, 34, 1], [720, 24, 0.8], [1040, 44, 1.1]];
    for (i = 0; i < nuv.length; i++) {
      var n = nuv[i], k = n[2];
      var pts = [];
      for (var j = 0; j < 16; j++) {
        var a = j / 16 * TAU, rr = (j % 2 ? 26 : 34) * k;
        pts.push(n[0] + cos(a) * rr * 1.9, n[1] + Math.min(sin(a) * rr * 0.75, 9 * k));
      }
      A.pintar(g, pts, { cor: '#fffaf0', sombra: '#d9e2ef', s: 600 + i, linha: 2, tr: 0.8, grao: 0.4 });
    }
  }
  function morros(g, w) {
    var camadas = [[92, '#8fb8a0', '#6e9a84', 24], [108, '#5e9a66', '#457c4e', 18]];
    for (var c = 0; c < camadas.length; c++) {
      var L = camadas[c], pts = [-10, 170];
      for (var x = -10; x <= w + 10; x += 36) {
        var y = L[0] + sin(x * 0.006 + c * 2) * L[3] + sin(x * 0.021 + c) * 8;
        pts.push(x, y - (Math.floor(x / 36) % 2 ? 6 : 0));
      }
      pts.push(w + 10, 170);
      A.pintar(g, A.reto(pts, 40), { cor: L[1], sombra: L[2], s: 610 + c, linha: c ? 2 : 1.4, tr: 1, grao: 0.6 });
    }
  }
  function bananeira(g, x, y, k) {
    A.pintar(g, A.reto([x - 6 * k, y, x - 4 * k, y - 60 * k, x + 5 * k, y - 60 * k, x + 7 * k, y]), { cor: '#8aa04a', sombra: '#5f7330', s: 620, linha: 2, tr: 0.5 });
    var fol = [[-2.6, 62], [-2.1, 70], [-1.4, 66], [-0.6, 60], [-3.1, 50]];
    for (var i = 0; i < fol.length; i++) {
      var a = fol[i][0], l = fol[i][1] * k, bx = x, by = y - 58 * k;
      var ex = bx + cos(a) * l, ey = by + sin(a) * l * 0.7 + l * 0.25;
      var mx = bx + cos(a) * l * 0.5, my = by + sin(a) * l * 0.5 - 10 * k;
      var p = [bx, by, mx - sin(a) * 9 * k, my + cos(a) * 3 * k, ex, ey, mx + sin(a) * 9 * k, my - cos(a) * 9 * k];
      A.pintar(g, p, { cor: i % 2 ? '#5fa846' : '#4f9a3c', sombra: '#356e2a', s: 621 + i, linha: 2, tr: 0.6 });
      A.risco(g, [bx, by, mx, my - 3 * k, ex, ey], 1.3, 'rgba(43,26,18,0.6)', 0.4, 630 + i);
      // rasgos da folha de bananeira
      for (var r = 1; r < 4; r++) { var u = r / 4.5; A.risco(g, [bx + (ex - bx) * u, by + (ey - by) * u - 4 * k, bx + (ex - bx) * u + sin(a) * 7 * k, by + (ey - by) * u + 3 * k], 1, 'rgba(43,26,18,0.5)', 0.2, 640 + r + i * 4); }
    }
    // cacho
    A.pintar(g, A.bolha(x + 8 * k, y - 50 * k, 7 * k, 10 * k, 8, 0.1, 650), { cor: '#c9c23a', sombra: '#8f8a24', s: 650, linha: 1.6, tr: 0.4 });
  }
  function mamoeiro(g, x, y, k) {
    A.pintar(g, A.reto([x - 4 * k, y, x - 3 * k, y - 70 * k, x + 3 * k, y - 70 * k, x + 4 * k, y]), { cor: '#a9a27a', sombra: '#7d7655', s: 660, linha: 1.8, tr: 0.4 });
    for (var i = 0; i < 4; i++) A.risco(g, [x - 3 * k, y - (14 + i * 14) * k, x + 3 * k, y - (16 + i * 14) * k], 1, 'rgba(43,26,18,0.5)', 0.2, 661 + i);
    for (i = 0; i < 6; i++) {
      var a = -Math.PI / 2 + (i - 2.5) * 0.55, l = 30 * k;
      A.risco(g, [x, y - 70 * k, x + cos(a) * l * 0.6, y - 70 * k + sin(a) * l * 0.6 - 4 * k, x + cos(a) * l, y - 70 * k + sin(a) * l + 6 * k], 1.6, '#6b8a3a', 0.3, 670 + i);
      A.pintar(g, A.bolha(x + cos(a) * l, y - 70 * k + sin(a) * l + 6 * k, 9 * k, 6 * k, 7, 0.25, 680 + i), { cor: '#5aa344', sombra: '#3c7a2e', s: 680 + i, linha: 1.6, tr: 0.5 });
    }
    for (i = 0; i < 3; i++) A.pintar(g, A.bolha(x - 6 * k + i * 6 * k, y - 60 * k + (i % 2) * 5 * k, 4.5 * k, 7 * k, 8, 0.05, 690 + i), { cor: i === 1 ? '#f0a032' : '#9cc24a', sombra: i === 1 ? '#c26a1a' : '#6a8a2a', s: 690 + i, linha: 1.6, tr: 0.3 });
  }
  function ipeRoxo(g, x, y, k) {
    A.pintar(g, [x - 6 * k, y, x - 5 * k, y - 30 * k, x - 16 * k, y - 50 * k, x - 10 * k, y - 52 * k, x, y - 38 * k, x + 12 * k, y - 54 * k, x + 17 * k, y - 50 * k, x + 5 * k, y - 30 * k, x + 7 * k, y],
      { cor: '#7a5236', sombra: '#53351f', s: 700, linha: 2, tr: 0.5 });
    var copa = [[-26, -58, 18], [0, -70, 22], [26, -60, 18], [-12, -52, 15], [14, -50, 15]];
    for (var i = 0; i < copa.length; i++) {
      var c = copa[i];
      A.pintar(g, A.bolha(x + c[0] * k, y + c[1] * k, c[2] * k, c[2] * 0.85 * k, 9, 0.12, 701 + i), { cor: '#d06cb8', sombra: '#9a3f8a', luz: '#f6b5e6', s: 701 + i, linha: 2, tr: 0.7 });
    }
  }
  function muro(g, w) {
    var y0 = 100, y1 = G.Y + 4;
    A.pintar(g, A.reto([G.X - 30, y0 + 6, w + 10, y0, w + 10, y1, G.X - 30, y1]), { cor: '#e8c9a0', sombra: '#c79f72', s: 710, linha: 2.2, tr: 0.8, grao: 0.9 });
    // chapisco e uma faixa pintada de amarelo
    g.save(); g.globalAlpha = 0.5;
    A.pincelada(g, G.X - 20, y0 + 9, 600, y0 + 6, w, y0 + 7, 5, '#f2c84a');
    g.restore();
    for (var i = 0; i < 60; i++) {
      g.fillStyle = 'rgba(110,70,40,' + (0.15 + Math.abs(A.ruido(i, 711)) * 0.2) + ')';
      g.beginPath(); g.arc(G.X + Math.abs(A.ruido(i, 712)) * (w - G.X), y0 + 6 + Math.abs(A.ruido(i, 713)) * 14, 1 + Math.abs(A.ruido(i, 714)) * 1.2, 0, TAU); g.fill();
    }
    // tijolinho aparecendo onde o reboco caiu
    var tij = [[420, 106], [880, 108]];
    for (i = 0; i < tij.length; i++) {
      var tx = tij[i][0], ty = tij[i][1];
      A.pintar(g, A.bolha(tx, ty + 4, 22, 8, 9, 0.2, 720 + i), { cor: '#c97b52', sombra: '#9c5532', s: 720 + i, linha: 1.4, tr: 0.6, grao: 0.4 });
      A.risco(g, [tx - 14, ty + 4, tx + 14, ty + 4], 1, 'rgba(43,26,18,0.6)', 0.4, 722 + i);
      A.risco(g, [tx - 2, ty - 1, tx - 2, ty + 4], 1, 'rgba(43,26,18,0.6)', 0.2, 724 + i);
      A.risco(g, [tx + 7, ty + 4, tx + 7, ty + 9], 1, 'rgba(43,26,18,0.6)', 0.2, 726 + i);
    }
  }
  function casinha(g, h) {
    var x1 = G.X - 12;
    // parede
    A.pintar(g, A.reto([-10, 30, x1, 46, x1 + 4, h + 10, -10, h + 10]), { cor: '#f4ead2', sombra: '#d8c8a6', s: 730, linha: 2.6, tr: 1, grao: 0.8 });
    // barrado azul
    A.pintar(g, A.reto([-10, h - 150, x1 + 2, h - 156, x1 + 4, h + 10, -10, h + 10]), { cor: '#3f86c6', sombra: '#2b5f94', s: 731, linha: 2.4, tr: 1, grao: 0.8 });
    A.pincelada(g, -6, h - 151, 70, h - 156, x1, h - 155, 4, '#f4ead2');
    // janela de madeira verde com a vó-planta no peitoril
    A.pintar(g, A.reto([30, 150, 116, 154, 116, 268, 30, 264]), { cor: '#3c2a1e', s: 732, linha: 2.4, tr: 0.6, grao: 0.3 });
    A.pintar(g, A.reto([24, 146, 70, 150, 70, 272, 24, 268]), { cor: '#2f8a5a', sombra: '#1f6340', luz: '#6fc493', s: 733, linha: 2.4, tr: 0.6 });
    A.pintar(g, A.reto([76, 150, 122, 152, 122, 272, 76, 270]), { cor: '#2f8a5a', sombra: '#1f6340', luz: '#6fc493', s: 734, linha: 2.4, tr: 0.6 });
    for (var i = 0; i < 6; i++) {
      A.risco(g, [28, 160 + i * 18, 66, 163 + i * 18], 1.4, 'rgba(23,50,30,0.7)', 0.3, 735 + i);
      A.risco(g, [80, 162 + i * 18, 118, 164 + i * 18], 1.4, 'rgba(23,50,30,0.7)', 0.3, 741 + i);
    }
    A.pintar(g, A.reto([16, 270, 130, 272, 128, 284, 14, 282]), { cor: '#e2d5b5', sombra: '#b9a982', s: 747, linha: 2, tr: 0.5 });
    // vaso de espada-de-são-jorge no peitoril
    A.pintar(g, [52, 248, 82, 248, 78, 272, 56, 272], { cor: '#c56a3a', sombra: '#8f4522', s: 748, linha: 2, tr: 0.4 });
    for (i = 0; i < 4; i++) A.pintar(g, A.gota(58 + i * 6, 250, 26 + (i % 2) * 8, 6, -Math.PI / 2 + (i - 1.5) * 0.18, 1), { cor: i % 2 ? '#4e8c3a' : '#3e7a30', sombra: '#2a5a20', s: 749 + i, linha: 1.6, tr: 0.4 });
    // porta
    A.pintar(g, A.reto([34, h - 250, 112, h - 248, 112, h - 20, 34, h - 20]), { cor: '#a8643a', sombra: '#7a4222', luz: '#d08f5c', s: 760, linha: 2.6, tr: 0.6 });
    A.risco(g, [42, h - 236, 104, h - 234, 104, h - 150, 42, h - 152, 42, h - 236], 1.4, 'rgba(43,26,18,0.6)', 0.4, 761);
    A.risco(g, [42, h - 132, 104, h - 130, 104, h - 36, 42, h - 38, 42, h - 132], 1.4, 'rgba(43,26,18,0.6)', 0.4, 762);
    A.pintar(g, A.bolha(100, h - 140, 4, 4, 7, 0.05, 763), { cor: '#e8b93a', sombra: '#a87a1a', s: 763, linha: 1.6, tr: 0.2 });
    // capacho
    A.pintar(g, A.reto([24, h - 18, 124, h - 20, 130, h - 2, 18, h - 2]), { cor: '#c9a25a', sombra: '#9a7838', s: 764, linha: 2, tr: 0.6 });
    A.texto(g, 'Lar doce lar', 74, h - 10, 13, '#6a4422');
    // telhado colonial (telhas em ondas)
    A.pintar(g, A.reto([-10, -10, x1 + 30, -10, x1 + 34, 52, -10, 36]), { cor: '#c5562e', sombra: '#8e351a', s: 770, linha: 2.8, tr: 0.8 });
    for (var r = 0; r < 4; r++) {
      var y = 4 + r * 12;
      var pts = [];
      for (var x = -6; x <= x1 + 28; x += 13) pts.push(x, y + (x / (x1 + 30)) * 14 + 5, x + 6.5, y + (x / (x1 + 30)) * 14 - 1);
      A.risco(g, pts, 1.6, 'rgba(70,20,8,0.7)', 0.3, 771 + r);
    }
    A.pincelada(g, 0, 40, 80, 44, x1 + 30, 52, 6, '#2b1a12');
  }
  function gramado(g, w, h) {
    var x0 = G.X, y0 = G.Y, ww = G.COLS * G.CW, hh = G.LINS * G.CH;
    // terra por baixo
    A.pintar(g, A.reto([x0 - 14, y0 - 6, x0 + ww + 70, y0 - 8, x0 + ww + 70, h + 10, x0 - 14, h + 10]), { cor: '#6fa53a', sombra: '#4f8a2a', s: 780, linha: 0, tr: 1, grao: 0.7 });
    // faixas de grama cortada (xadrez pintado)
    for (var l = 0; l < G.LINS; l++) {
      for (var c = 0; c < G.COLS; c++) {
        var cx = x0 + c * G.CW, cy = y0 + l * G.CH;
        var claro = (l + c) % 2 === 0;
        var p = [cx + 3, cy + 3, cx + G.CW / 2, cy + 2 + A.ruido(c, l) * 2, cx + G.CW - 3, cy + 4, cx + G.CW - 2, cy + G.CH / 2, cx + G.CW - 3, cy + G.CH - 3, cx + G.CW / 2, cy + G.CH - 2, cx + 3, cy + G.CH - 3, cx + 2, cy + G.CH / 2];
        A.pintar(g, A.reto(p, 30), { cor: claro ? '#8cc152' : '#7db446', s: 800 + l * 9 + c, linha: 0, tr: 1.6, grao: 0.6 });
        // pinceladas de grama deitada
        g.save(); g.globalAlpha = 0.35;
        for (var k = 0; k < 5; k++) {
          var px = cx + 12 + Math.abs(A.ruido(k + c * 5, l + 30)) * (G.CW - 30), py = cy + 14 + Math.abs(A.ruido(k + c * 5, l + 40)) * (G.CH - 28);
          A.pincelada(g, px, py, px + 10, py - 2, px + 22, py, 4, claro ? '#a6d468' : '#69a03a');
        }
        g.restore();
      }
    }
    // tufos, flores e pedrinhas
    var r = A.sorteio(808);
    for (var i = 0; i < 70; i++) {
      var tx = x0 + r() * ww, ty = y0 + 10 + r() * (hh - 10);
      for (var f = 0; f < 4; f++) A.pincelada(g, tx + f * 2.5, ty, tx + f * 2.5 + (f - 1.5) * 1.5, ty - 6, tx + f * 3.5 - 3 + (f - 1.5) * 3, ty - 10 - r() * 4, 2.2, f % 2 ? '#4f8a2a' : '#3c7322');
    }
    for (i = 0; i < 26; i++) {
      tx = x0 + r() * ww; ty = y0 + 12 + r() * (hh - 20);
      var tipo = r();
      if (tipo < 0.45) { // maria-sem-vergonha
        for (var pe = 0; pe < 5; pe++) { var a = pe / 5 * TAU; A.pintar(g, A.bolha(tx + cos(a) * 3.2, ty + sin(a) * 3.2, 2.6, 2.6, 6, 0.1, 820 + i * 5 + pe), { cor: '#f06aa6', linha: 0, grao: 0, tr: 0.2 }); }
        g.fillStyle = '#fff2a0'; g.beginPath(); g.arc(tx, ty, 1.6, 0, TAU); g.fill();
      } else if (tipo < 0.7) { // dente-de-leão
        for (pe = 0; pe < 8; pe++) { a = pe / 8 * TAU; A.pincelada(g, tx, ty, tx + cos(a) * 2, ty + sin(a) * 2, tx + cos(a) * 4.5, ty + sin(a) * 4.5, 2.4, '#ffd23a'); }
      } else { // pedrinha
        A.pintar(g, A.bolha(tx, ty, 5 + r() * 4, 3.5 + r() * 2, 7, 0.15, 830 + i), { cor: '#b9b0a0', sombra: '#857c6c', s: 830 + i, linha: 1.4, tr: 0.3 });
      }
    }
    // linha de terra entre o gramado e a casa
    A.pintar(g, A.reto([x0 - 22, y0 - 4, x0 - 4, y0 - 4, x0 - 2, h + 10, x0 - 26, h + 10]), { cor: '#9a7046', sombra: '#6e4a2a', s: 840, linha: 2, tr: 1.4, grao: 0.8 });
    // calçada de pedra portuguesa à direita (por onde as lendas chegam)
    var xs = x0 + ww + 4;
    A.pintar(g, A.reto([xs, y0 - 8, w + 10, y0 - 10, w + 10, h + 10, xs - 4, h + 10]), { cor: '#e9e2d2', sombra: '#c2b8a2', s: 850, linha: 2.2, tr: 1, grao: 0.6 });
    for (var yy = y0; yy < h; yy += 26) {
      var onda = [];
      for (var xx = xs + 4; xx < w + 10; xx += 8) onda.push(xx, yy + sin(xx * 0.25 + yy) * 5);
      A.risco(g, onda, 3.2, '#4a4646', 0.5, 851 + yy);
    }
  }
  function vinheta(g, w, h) {
    var gr = g.createRadialGradient(w / 2, h * 0.55, h * 0.45, w / 2, h * 0.55, w * 0.75);
    gr.addColorStop(0, 'rgba(60,35,10,0)'); gr.addColorStop(1, 'rgba(60,35,10,0.32)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }
  function papel(g, w, h, forca) {
    g.save();
    g.globalCompositeOperation = 'soft-light';
    g.globalAlpha = forca == null ? 0.55 : forca;
    g.fillStyle = A.papel; g.fillRect(0, 0, w, h);
    g.restore();
  }

  function jardimDia(w, h, k) {
    k = k || 1;
    var c = A.tela(Math.round(w * k), Math.round(h * k)), g = c.getContext('2d');
    g.scale(k, k);
    A.boil = 0;
    ceu(g, w, h);
    morros(g, w);
    ipeRoxo(g, 560, 104, 1);
    bananeira(g, 330, 106, 1);
    mamoeiro(g, 760, 104, 1);
    bananeira(g, 1010, 106, 0.9);
    muro(g, w);
    gramado(g, w, h);
    casinha(g, h);
    vinheta(g, w, h);
    papel(g, w, h);
    return c;
  }

  // fundo do título: o mesmo quintal, mais perto e com luz de fim de tarde
  function fundoTitulo(w, h, k) {
    k = k || 1;
    var c = A.tela(Math.round(w * k), Math.round(h * k)), g = c.getContext('2d');
    g.scale(k, k);
    A.boil = 0;
    var gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#f6b56a'); gr.addColorStop(0.45, '#f9dc9a'); gr.addColorStop(0.62, '#cfe3b0'); gr.addColorStop(1, '#5d9a3c');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // sol de fim de tarde grande, pintado
    g.save(); g.globalAlpha = 0.9; P.sol(g, 960, 150, 70, 0.3); g.restore();
    // morros
    var cores = [['#c9a77a', '#a6845a', 330, 30], ['#8fb07a', '#6f9060', 380, 26], ['#5a8f45', '#40702f', 430, 22]];
    for (var cc = 0; cc < cores.length; cc++) {
      var L = cores[cc], pts = [-10, h + 10];
      for (var x = -10; x <= w + 10; x += 40) pts.push(x, L[2] + sin(x * 0.005 + cc * 1.7) * L[3] + sin(x * 0.02 + cc) * 10);
      pts.push(w + 10, h + 10);
      A.pintar(g, A.reto(pts, 40), { cor: L[0], sombra: L[1], s: 900 + cc, linha: 1.8, tr: 1.2, grao: 0.7 });
    }
    bananeira(g, 90, 470, 2.2);
    ipeRoxo(g, 1110, 460, 2);
    mamoeiro(g, 980, 470, 1.5);
    // chão de grama em primeiro plano
    A.pintar(g, A.reto([-10, 560, 300, 545, 700, 556, w + 10, 540, w + 10, h + 10, -10, h + 10]), { cor: '#6fa53a', sombra: '#4f8a2a', s: 910, linha: 2.4, tr: 1.4, grao: 0.8 });
    var r = A.sorteio(911);
    for (var i = 0; i < 60; i++) {
      var tx = r() * w, ty = 560 + r() * 140;
      for (var f = 0; f < 4; f++) A.pincelada(g, tx + f * 3, ty, tx + f * 3 + (f - 1.5) * 2, ty - 8, tx + f * 4 - 4 + (f - 1.5) * 4, ty - 14 - r() * 5, 2.8, f % 2 ? '#4f8a2a' : '#3c7322');
    }
    vinheta(g, w, h);
    papel(g, w, h);
    return c;
  }

  window.Cenario = { G: G, jardimDia: jardimDia, fundoTitulo: fundoTitulo, papel: papel, vinheta: vinheta, bananeira: bananeira };
})();
