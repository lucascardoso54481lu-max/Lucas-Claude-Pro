'use strict';
/* =====================================================================
 * sprites_hd.js — personagens em pixel art 64x64 (alta definição).
 *
 * Cada personagem é montado por PARTES (elipses, retângulos, polígonos,
 * traços). O "pintor" sombreia cada parte em 3 tons (luz em cima/esquerda,
 * sombra embaixo/direita) e no fim passa um contorno de 1 pixel em volta
 * de tudo. Em campo o sprite é desenhado com metade do tamanho num canvas
 * que roda em 2x, então cada pixel da arte aparece inteiro na tela.
 *
 * Animações: parado (respira), ataque, especial (2 quadros) e andar (4).
 * Variantes: normal (Mítico), sombra (invocação do Sung) e evo (forma ★).
 * ===================================================================== */
(function (AWL) {
  const S = 64;            // tamanho do quadro
  const AXH = 32, AYH = 62; // âncora (pés)

  /* ---------------- cores ---------------- */
  const rgb = (h) => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((x) => x + x).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const tom = (c, k) => { const [r, g, b] = rgb(c); return k >= 1 ? hex(r + (255 - r) * (k - 1) * 0.9 + r * (k - 1) * 0.15, g + (255 - g) * (k - 1) * 0.9 + g * (k - 1) * 0.15, b + (255 - b) * (k - 1) * 0.9 + b * (k - 1) * 0.15) : hex(r * k, g * k, b * k * 1.04 + 6 * (1 - k)); };
  const mistura = (a, b, k) => { const x = rgb(a), y = rgb(b); return hex(x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k, x[2] + (y[2] - x[2]) * k); };

  /* ---------------- pintor ---------------- */
  function Pintor(op) {
    const px = new Array(S * S).fill(null);
    const m = new Uint8Array(S * S);
    const P = {
      op,
      /** pinta a máscara atual (m) com 3 tons */
      pintar(cor, o = {}) {
        if (op.paleta) cor = op.paleta(cor, o);
        const luz = o.liso ? cor : tom(cor, o.luz || 1.32), som = o.liso ? cor : tom(cor, o.sombra || 0.62);
        const M = (x, y) => x >= 0 && y >= 0 && x < S && y < S && m[y * S + x];
        for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
          if (!m[y * S + x]) continue;
          let c = cor;
          if (!o.liso) {
            if (!M(x + 1, y) || !M(x, y + 1) || !M(x + 1, y + 1)) c = som;
            else if (!M(x - 1, y) || !M(x, y - 1)) c = luz;
          }
          px[y * S + x] = c;
        }
        m.fill(0);
        return P;
      },
      el(cx, cy, rx, ry, cor, o) {
        for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
          if (x < 0 || y < 0 || x >= S || y >= S) continue;
          const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
          if (dx * dx + dy * dy <= 1) m[y * S + x] = 1;
        }
        return P.pintar(cor, o);
      },
      re(x0, y0, w, h, cor, o) {
        for (let y = Math.round(y0); y < Math.round(y0 + h); y++) for (let x = Math.round(x0); x < Math.round(x0 + w); x++) if (x >= 0 && y >= 0 && x < S && y < S) m[y * S + x] = 1;
        return P.pintar(cor, o);
      },
      po(pts, cor, o) {
        let x0 = 99, y0 = 99, x1 = -1, y1 = -1;
        for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
        for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(S - 1, y1); y++) for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(S - 1, x1); x++) {
          const tx = x + 0.5, ty = y + 0.5; let dentro = false;
          for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
            const [xi, yi] = pts[i], [xj, yj] = pts[j];
            if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) dentro = !dentro;
          }
          if (dentro) m[y * S + x] = 1;
        }
        return P.pintar(cor, o);
      },
      /** traço grosso (membros, armas) */
      li(x1, y1, x2, y2, esp, cor, o) {
        const r = esp / 2, L2 = (x2 - x1) ** 2 + (y2 - y1) ** 2 || 1;
        for (let y = Math.floor(Math.min(y1, y2) - r - 1); y <= Math.max(y1, y2) + r + 1; y++) for (let x = Math.floor(Math.min(x1, x2) - r - 1); x <= Math.max(x1, x2) + r + 1; x++) {
          if (x < 0 || y < 0 || x >= S || y >= S) continue;
          const tx = x + 0.5, ty = y + 0.5, t = Math.max(0, Math.min(1, ((tx - x1) * (x2 - x1) + (ty - y1) * (y2 - y1)) / L2));
          if ((tx - x1 - t * (x2 - x1)) ** 2 + (ty - y1 - t * (y2 - y1)) ** 2 <= r * r) m[y * S + x] = 1;
        }
        return P.pintar(cor, o);
      },
      /** pixel solto (olhos, brilhos) — não passa pela paleta se brilho */
      p(x, y, cor, brilho) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < S && y < S) px[y * S + x] = brilho || !op.paleta ? cor : op.paleta(cor, {}); return P; },
      /** contorno de 1px e canvas final */
      final(contorno) {
        const out = px.slice();
        for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
          if (px[y * S + x]) continue;
          const v = (a, b) => a >= 0 && b >= 0 && a < S && b < S && px[b * S + a];
          if (v(x - 1, y) || v(x + 1, y) || v(x, y - 1) || v(x, y + 1)) out[y * S + x] = contorno;
        }
        const cv = document.createElement('canvas'); cv.width = S; cv.height = S;
        const c = cv.getContext('2d'), img = c.createImageData(S, S);
        for (let i = 0; i < S * S; i++) { if (!out[i]) continue; const [r, g, b] = rgb(out[i]); img.data.set([r, g, b, 255], i * 4); }
        c.putImageData(img, 0, 0);
        return cv;
      },
    };
    return P;
  }

  /* ---------------- pose de cada quadro ---------------- */
  function pose(anim, f) {
    return {
      anim, f,
      bob: anim === 'parado' && f === 1 ? 1 : anim === 'andar' && f % 2 ? 1 : 0, // respiração / passo
      atk: anim === 'ataque' ? (f === 0 ? 1 : 2) : 0,                             // 1 = prepara, 2 = golpe
      esp: anim === 'especial' ? f + 1 : 0,
      passo: anim === 'andar' ? [0, 2, 0, -2][f % 4] : 0,                         // pernas alternando
    };
  }

  /* =================================================================
   * SUNG JIN-WOO — sobretudo preto longo, capuz abaixado, uma adaga em
   * cada mão (lâmina escura com brilho roxo), olhos azuis/roxos.
   * Warlord: casaco esvoaçante, fumaça e olhos mais fortes.
   * ================================================================= */
  function sung(P, q, v) {
    const wl = v.warlord, b = q.bob, lean = 1;
    const casaco = '#1c1b26', forro = wl ? '#3b2a7a' : '#2a2638', calca = '#191822', bota = '#0f0e14', pele = '#e8c4a6', cabelo = '#121018';
    const olho = wl ? '#c8f0ff' : '#7fd4ff', brilho = wl ? '#ffffff' : '#bfe9ff';
    const lam = '#2b2340', fio = wl ? '#d6b8ff' : '#b388ff';
    // fumaça do Warlord nos pés (atrás)
    if (wl) { P.el(24, 60, 9, 3, '#160d2e', { liso: true }); P.el(40, 60, 8, 3, '#1e1240', { liso: true }); }
    // braço de trás + adaga (atrás do corpo)
    const tb = q.atk === 2 ? [[26, 32 + b], [20, 40], [17, 44]] : q.esp ? [[26, 32 + b], [19, 34], [13, 31]] : [[26, 32 + b], [23, 40 + b], [22, 45 + b]];
    P.li(tb[0][0], tb[0][1], tb[1][0], tb[1][1], 4, casaco).li(tb[1][0], tb[1][1], tb[2][0], tb[2][1], 3, casaco);
    P.el(tb[2][0], tb[2][1], 2, 2, pele);
    const lb = q.esp ? [tb[2][0] - 1, tb[2][1] - 2, tb[2][0] - 6, tb[2][1] - 9] : [tb[2][0], tb[2][1] + 1, tb[2][0] - 2, tb[2][1] + 9];
    P.li(lb[0], lb[1], lb[2], lb[3], 2, lam, { liso: true }); P.p(lb[2], lb[3], fio, 1);
    // sobretudo: aba de trás (esvoaça no Warlord)
    const vento = wl ? [2, 4, 1, 3][(q.f + (q.anim === 'parado' ? 0 : 1)) % 4] : 0;
    P.po([[24, 31 + b], [33, 31 + b], [34, 50], [30, 60], [20 - vento, 60 - (wl ? 1 : 0)], [16 - vento, 57], [22, 42]], casaco);
    if (wl) P.po([[18 - vento, 57], [14 - vento * 1.5, 61], [22, 60]], forro);
    // pernas
    const pl = q.passo;
    P.li(29, 46, 27 - pl, 57, 4, calca).li(34, 46, 37 + pl, 57, 4, calca);
    P.re(24 - pl, 56, 6, 5, bota).re(35 + pl, 56, 7, 5, bota);
    // tronco + frente do sobretudo
    P.po([[25, 30 + b], [39, 30 + b], [40, 44], [37, 50], [27, 50], [24, 44]], casaco);
    P.re(30, 31 + b, 3, 14, '#2e2c3c'); // camisa por dentro
    P.po([[36, 32 + b], [41, 44], [40, 58], [35, 52]], casaco); // aba da frente
    P.li(37, 33 + b, 40, 56, 1, forro, { liso: true });
    // capuz abaixado na nuca
    P.el(27, 30 + b, 6, 3, '#15141d');
    // cabeça (levemente à frente: pose de ataque)
    const hx = 33 + lean, hy = 21 + b;
    P.el(hx, hy, 7, 8, pele);
    // cabelo preto curto e bagunçado
    P.el(hx - 1, hy - 4, 8, 6, cabelo);
    P.po([[hx - 9, hy - 2], [hx - 6, hy - 10], [hx - 1, hy - 12], [hx + 4, hy - 11], [hx + 8, hy - 7], [hx + 9, hy - 2], [hx + 6, hy - 5], [hx + 4, hy - 1], [hx + 1, hy - 4], [hx - 2, hy], [hx - 5, hy - 3], [hx - 8, hy + 3]], cabelo);
    P.po([[hx + 3, hy - 7], [hx + 9, hy - 4], [hx + 7, hy + 1]], cabelo); // franja caindo
    P.po([[hx - 8, hy - 4], [hx - 12, hy - 6], [hx - 9, hy]], cabelo);  // mecha de trás
    // orelha e olhos brilhando
    P.re(hx - 2, hy, 2, 3, tom(pele, 0.8), { liso: true });
    P.re(hx + 2, hy, 2, 2, olho, { liso: true }).re(hx + 5, hy, 2, 2, olho, { liso: true });
    P.p(hx + 2, hy, brilho, 1).p(hx + 5, hy, brilho, 1);
    if (wl || q.esp) { P.p(hx + 7, hy, olho, 1).p(hx + 8, hy - 1, olho, 1); }
    P.re(hx + 3, hy + 4, 3, 1, tom(pele, 0.7), { liso: true }); // boca séria
    // braço da frente + adaga
    const tf = q.atk === 1 ? [[38, 32 + b], [42, 36], [40, 30]] : q.atk === 2 ? [[38, 32 + b], [45, 36], [52, 35]] : q.esp ? [[38, 32 + b], [45, 31], [50, 26]] : [[38, 32 + b], [42, 39 + b], [45, 43 + b]];
    P.li(tf[0][0], tf[0][1], tf[1][0], tf[1][1], 4, casaco).li(tf[1][0], tf[1][1], tf[2][0], tf[2][1], 3, casaco);
    P.el(tf[2][0], tf[2][1], 2, 2, pele);
    const ang = q.atk === 2 ? 0 : q.atk === 1 ? -2.3 : q.esp ? -1.1 : 0.6;
    const ex = tf[2][0] + Math.cos(ang) * 10, ey = tf[2][1] + Math.sin(ang) * 10;
    P.li(tf[2][0] + Math.cos(ang) * 2, tf[2][1] + Math.sin(ang) * 2, ex, ey, 2, lam, { liso: true });
    P.li(tf[2][0] + Math.cos(ang) * 3, tf[2][1] + Math.sin(ang) * 3 - 1, ex, ey - 1, 1, fio, { liso: true }); // brilho roxo do fio
    P.li(tf[2][0] - 1, tf[2][1] - 1, tf[2][0] + 1, tf[2][1] + 1, 2, '#3a3348', { liso: true }); // guarda
    if (q.atk === 2) for (let i = 0; i < 7; i++) P.p(44 + i * 2, 28 + Math.round(Math.sin(i / 2) * 3) + (i > 4 ? 6 : 0), i % 2 ? fio : '#e6d6ff', 1); // rastro do corte
    if (q.esp) for (let i = 0; i < 6; i++) { P.p(ex + Math.cos(i) * 3, ey + Math.sin(i) * 3, fio, 1); P.p(lb[2] + Math.cos(i) * 3, lb[3] + Math.sin(i) * 3, fio, 1); }
  }

  /* =================================================================
   * IGRIS — cavaleiro de armadura completa vermelho-escura, elmo
   * fechado com a fenda dos olhos brilhando, pluma vermelha, espada
   * longa e capa rasgada. Postura reta e nobre.
   * ================================================================= */
  function igris(P, q, v) {
    const b = q.bob, arm = '#7a1520', armE = '#4a0c14', metal = '#3a3446', capa = '#2a0d14', pluma = v.evo ? '#ff6a1f' : '#e8283a';
    const fenda = v.sombra ? '#8fd8ff' : v.evo ? '#ffd54f' : '#ff4040';
    // capa rasgada atrás
    P.po([[22, 26 + b], [32, 26 + b], [30, 50], [27, 59], [24, 55], [21, 60], [18, 54], [15, 58], [16, 44]], capa);
    // pluma/crina do elmo caindo para trás
    { const hx = 32, hy = 17 + b, on = q.f % 2; // pluma/crina saindo do topo do elmo e caindo para trás
      P.po([[hx - 1, hy - 8], [hx + 1, hy - 13], [hx - 3, hy - 15], [hx - 9, hy - 13], [hx - 14, hy - 8], [hx - 17 - on, hy], [hx - 19, hy + 7], [hx - 15, hy + 3], [hx - 12, hy - 2], [hx - 8, hy - 6], [hx - 4, hy - 8]], pluma);
      P.li(hx - 3, hy - 13, hx - 15, hy - 2, 1, tom(pluma, 1.4), { liso: true }).li(hx - 6, hy - 10, hx - 17, hy + 4, 1, tom(pluma, 0.6), { liso: true });
      if (v.evo) for (let i = 0; i < 6; i++) P.p(hx - 4 - i * 3, hy - 14 + i * 3 - on * 2, i % 2 ? '#ffd54f' : '#ff6a1f', 1); }
    // braço de trás (escudo do antebraço)
    P.li(25, 28 + b, 22, 38, 5, armE).li(22, 38, 23, 46, 4, armE);
    // pernas com grevas
    const pl = q.passo;
    P.li(28, 45, 26 - pl, 57, 5, armE).li(35, 45, 37 + pl, 57, 5, arm);
    P.re(23 - pl, 56, 7, 5, metal).re(35 + pl, 56, 8, 5, metal);
    P.re(26 - pl, 50, 4, 2, metal, { liso: true }).re(36 + pl, 50, 4, 2, metal, { liso: true }); // joelheiras
    // tronco: peitoral, cintura e saiote de placas
    P.po([[23, 27 + b], [41, 27 + b], [40, 38 + b], [36, 43], [28, 43], [24, 38 + b]], arm);
    P.po([[26, 42], [39, 42], [41, 49], [24, 49]], armE);
    P.re(26, 41, 13, 2, metal, { liso: true }); // cinto
    P.li(32, 29 + b, 32, 40 + b, 1, tom(arm, 1.45), { liso: true }); // quilha do peitoral
    // ombreiras grandes
    P.el(24, 28 + b, 5, 4, arm).el(40, 28 + b, 5, 4, arm);
    P.re(20, 29 + b, 9, 1, armE, { liso: true }).re(36, 29 + b, 9, 1, armE, { liso: true });
    // elmo fechado
    const hx = 32, hy = 17 + b;
    P.po([[hx - 7, hy + 7], [hx - 7, hy - 5], [hx - 5, hy - 8], [hx + 5, hy - 8], [hx + 8, hy - 5], [hx + 8, hy + 5], [hx + 5, hy + 8], [hx - 4, hy + 8]], arm);
    P.re(hx - 7, hy + 5, 15, 2, armE, { liso: true }); // gorjal
    P.re(hx + 2, hy - 8, 2, 15, tom(arm, 1.35), { liso: true }); // aresta da viseira
    P.po([[hx + 1, hy - 1], [hx + 8, hy - 2], [hx + 8, hy + 1], [hx + 1, hy + 1]], '#0a0508', { liso: true }); // fenda dos olhos
    P.re(hx + 3, hy - 1, 2, 1, fenda, { liso: true }).re(hx + 6, hy - 1, 2, 1, fenda, { liso: true });
    P.p(hx + 3, hy, fenda, 1).p(hx + 7, hy, fenda, 1);
    for (let i = 0; i < 3; i++) P.p(hx + 4 + i, hy + 4, '#0a0508', 1); // respiro
    // braço da frente + espada longa
    const sw = q.atk === 1 ? { m: [41, 22], a: -2.2 } : q.atk === 2 ? { m: [46, 34], a: 0.35 } : q.esp ? { m: [42, 20], a: -1.57 } : { m: [42, 40 + b], a: -1.45 };
    P.li(40, 28 + b, (40 + sw.m[0]) / 2 + 1, (28 + b + sw.m[1]) / 2, 5, arm).li((40 + sw.m[0]) / 2 + 1, (28 + b + sw.m[1]) / 2, sw.m[0], sw.m[1], 4, arm);
    const L = 22, ex = sw.m[0] + Math.cos(sw.a) * L, ey = sw.m[1] + Math.sin(sw.a) * L;
    P.li(sw.m[0] + Math.cos(sw.a) * 3, sw.m[1] + Math.sin(sw.a) * 3, ex, ey, 3, v.sombra ? '#5b5f78' : '#9aa3b5');
    P.li(sw.m[0] + Math.cos(sw.a) * 4, sw.m[1] + Math.sin(sw.a) * 4, ex, ey, 1, v.evo ? '#ffb74d' : '#e6ecf5', { liso: true });
    const gx = Math.cos(sw.a + 1.57) * 4, gy = Math.sin(sw.a + 1.57) * 4;
    P.li(sw.m[0] + Math.cos(sw.a) * 2 - gx, sw.m[1] + Math.sin(sw.a) * 2 - gy, sw.m[0] + Math.cos(sw.a) * 2 + gx, sw.m[1] + Math.sin(sw.a) * 2 + gy, 2, '#c9a227'); // guarda dourada
    P.el(sw.m[0], sw.m[1], 2.5, 2.5, metal); // manopla
    if (v.evo) for (let i = 0; i < 6; i++) P.p(sw.m[0] + Math.cos(sw.a) * (6 + i * 3) + ((i + q.f) % 2 ? 1 : -1), sw.m[1] + Math.sin(sw.a) * (6 + i * 3) - 1, i % 2 ? '#ff6a1f' : '#ffd54f', 1);
    if (q.atk === 2) for (let i = 0; i < 8; i++) P.p(46 + i * 2, 20 + i * 3, '#ffe0e0', 1);
  }

  /* =================================================================
   * BERU — formiga humanoide: carapaça preta/roxa segmentada, cabeça
   * de formiga com antenas e mandíbulas, garras, asas de inseto.
   * Postura curvada de predador.
   * ================================================================= */
  function beru(P, q, v) {
    const b = q.bob, cara = '#2a1a3c', cara2 = '#4b2a72', asa = v.evo ? '#cdb8ff' : '#9d8ccf', garra = '#d9d0ea';
    const olho = v.sombra ? '#8fd8ff' : '#c03cff';
    const alto = v.evo ? -3 : 0;
    // asas (atrás de tudo), batendo
    const ab = q.f % 2 ? 3 : 0;
    P.po([[26, 26 + b + alto], [10, 12 - ab + alto], [6, 18 - ab + alto], [12, 30 + alto], [24, 33 + b + alto]], asa, { luz: 1.2 });
    P.po([[27, 29 + b + alto], [8, 28 + ab + alto], [7, 34 + ab + alto], [16, 38 + alto], [25, 35 + b + alto]], tom(asa, 0.85), { luz: 1.2 });
    P.li(24, 28 + alto, 11, 16 - ab + alto, 1, tom(asa, 0.6), { liso: true }).li(24, 31 + alto, 10, 31 + ab + alto, 1, tom(asa, 0.6), { liso: true }); // nervuras
    // abdômen (gáster) segmentado atrás
    P.el(18, 42 + b, 8, 6, cara);
    for (let i = 0; i < 3; i++) P.li(13 + i * 4, 37 + b, 12 + i * 4, 47 + b, 1, cara2, { liso: true });
    // pernas digitígradas com espinhos
    const pl = q.passo;
    P.li(27, 44, 24 - pl, 51, 4, cara).li(24 - pl, 51, 27 - pl, 59, 3, cara);
    P.li(33, 44, 36 + pl, 51, 4, cara).li(36 + pl, 51, 38 + pl, 59, 3, cara);
    P.po([[25 - pl, 58], [31 - pl, 58], [29 - pl, 61], [23 - pl, 61]], cara2).po([[36 + pl, 58], [43 + pl, 58], [42 + pl, 61], [35 + pl, 61]], cara2);
    // tórax curvado (placas)
    P.po([[24, 27 + b + alto], [36, 25 + b + alto], [40, 33 + b], [36, 44], [27, 45], [24, 36]], cara);
    for (let i = 0; i < 3; i++) P.li(26, 30 + i * 5 + b + alto / 2, 37, 28 + i * 5 + b + alto / 2, 1, cara2, { liso: true });
    P.el(30, 45, 5, 2, cara2); // cintura fina
    // braço de trás com garra
    const gb = q.atk === 2 ? [[27, 30 + b], [22, 36], [18, 33]] : [[27, 30 + b], [24, 38 + b], [26, 45 + b]];
    P.li(gb[0][0], gb[0][1], gb[1][0], gb[1][1], 3, cara).li(gb[1][0], gb[1][1], gb[2][0], gb[2][1], 3, cara);
    P.po([[gb[2][0] - 1, gb[2][1]], [gb[2][0] + 2, gb[2][1] + 1], [gb[2][0] - 2, gb[2][1] + 5]], garra, { liso: true });
    // cabeça de formiga (projetada para frente)
    const hx = 40, hy = 20 + b + alto;
    P.po([[hx - 7, hy - 2], [hx - 3, hy - 7], [hx + 4, hy - 7], [hx + 8, hy - 2], [hx + 6, hy + 5], [hx, hy + 7], [hx - 6, hy + 4]], cara);
    P.el(hx - 2, hy - 4, 4, 2, cara2, { liso: true });
    // antenas curvas
    P.li(hx - 1, hy - 7, hx - 3, hy - 13, 1, cara2, { liso: true }).li(hx - 3, hy - 13, hx + 2, hy - 18, 1, cara2, { liso: true });
    P.li(hx + 3, hy - 7, hx + 5, hy - 13, 1, cara2, { liso: true }).li(hx + 5, hy - 13, hx + 10, hy - 16, 1, cara2, { liso: true });
    P.p(hx + 2, hy - 18, cara2).p(hx + 10, hy - 16, cara2);
    // olhos compostos brilhando
    P.el(hx + 3, hy - 2, 2.2, 2, olho, { liso: true }); P.p(hx + 3, hy - 3, '#ffffff', 1);
    P.el(hx - 3, hy - 2, 1.5, 1.5, tom(olho, 0.7), { liso: true });
    // mandíbulas (abrem no ataque)
    const ab2 = q.atk === 2 || q.esp ? 3 : 0;
    P.po([[hx + 4, hy + 3], [hx + 11, hy + 2 - ab2], [hx + 12, hy + 4 - ab2], [hx + 7, hy + 6]], garra, { liso: true });
    P.po([[hx + 2, hy + 5], [hx + 10, hy + 7 + ab2], [hx + 9, hy + 9 + ab2], [hx + 3, hy + 8]], tom(garra, 0.8), { liso: true });
    // braço da frente com garras longas
    const gf = q.atk === 1 ? [[36, 29 + b], [41, 24], [45, 19]] : q.atk === 2 ? [[36, 29 + b], [44, 32], [52, 36]] : q.esp ? [[36, 29 + b], [43, 24], [48, 17]] : [[36, 29 + b], [42, 34 + b], [46, 38 + b]];
    P.li(gf[0][0], gf[0][1], gf[1][0], gf[1][1], 3, cara).li(gf[1][0], gf[1][1], gf[2][0], gf[2][1], 3, cara);
    const [gx, gy] = gf[2];
    P.po([[gx - 1, gy - 1], [gx + 7, gy - 2], [gx + 1, gy + 1]], garra, { liso: true }).po([[gx - 1, gy + 1], [gx + 7, gy + 3], [gx + 1, gy + 3]], garra, { liso: true });
    if (q.atk === 2) for (let i = 0; i < 3; i++) P.li(50, 30 + i * 3, 58, 34 + i * 3, 1, '#e0c8ff', { liso: true });
    if (v.evo) for (let i = 0; i < 5; i++) P.p(20 + i * 5, 52 - (i * 7 + q.f * 3) % 30, '#b45cff', 1);
  }

  /* =================================================================
   * TANK — urso gigante de gelo: pesado e largo, pelagem azul-clara/
   * branca, cristais de gelo nos ombros, garras grandes, olhos brilhando.
   * O maior das 4 sombras (de quatro patas).
   * ================================================================= */
  function tank(P, q, v) {
    const b = q.bob, pelo = '#cfe6f3', pelo2 = '#9cc3dc', gelo = '#7fe3ff', garra = '#f4f8ff';
    const olho = v.sombra ? '#8fd8ff' : '#ff3d3d';
    const ev = v.evo ? 1.4 : 1;
    const pl = q.passo, ergue = q.atk === 1 ? -5 : q.esp ? -3 : 0, bate = q.atk === 2 ? 3 : 0;
    // pernas de trás
    P.li(14, 46, 12 - pl, 58, 8, pelo2).li(22, 47, 23 + pl, 58, 7, pelo2);
    // corpo enorme
    P.el(26, 42 + b, 18, 12, pelo);
    P.el(16, 40 + b, 9, 9, pelo);
    // corcunda com cristais de gelo
    const cx0 = 30, cy0 = 30 + b + ergue / 2;
    P.po([[cx0 - 6, cy0 + 2], [cx0 - 4, cy0 - 8 * ev], [cx0 - 1, cy0 + 1]], gelo, { luz: 1.5 });
    P.po([[cx0 - 1, cy0 + 1], [cx0 + 3, cy0 - 11 * ev], [cx0 + 5, cy0 + 1]], gelo, { luz: 1.5 });
    P.po([[cx0 + 4, cy0 + 2], [cx0 + 9, cy0 - 7 * ev], [cx0 + 10, cy0 + 3]], gelo, { luz: 1.5 });
    P.po([[cx0 - 12, cy0 + 4], [cx0 - 10, cy0 - 3 * ev], [cx0 - 7, cy0 + 4]], gelo, { luz: 1.5 });
    // pernas da frente (grossas) com garras
    P.li(36, 44 + ergue, 38 + pl + bate, 57, 9, pelo).li(43, 42 + ergue, 46 - pl + bate, 57 + (ergue ? ergue : 0), 8, pelo);
    for (let i = 0; i < 3; i++) { P.po([[35 + pl + bate + i * 3, 59], [37 + pl + bate + i * 3, 59], [38 + pl + bate + i * 3, 62]], garra, { liso: true }); P.po([[43 - pl + bate + i * 3, 59 + ergue], [45 - pl + bate + i * 3, 59 + ergue], [46 - pl + bate + i * 3, 62 + ergue]], garra, { liso: true }); }
    // cabeça grande baixa à frente
    const hx = 50 + bate, hy = 36 + b + ergue;
    P.el(hx, hy, 9, 8, pelo);
    P.el(hx + 8, hy + 3, 5, 4, pelo2); // focinho
    P.el(hx + 12, hy + 2, 1.8, 1.5, '#1a2230', { liso: true }); // nariz
    P.el(hx - 5, hy - 7, 3, 3, pelo).el(hx + 2, hy - 8, 3, 3, pelo); // orelhas
    P.el(hx - 5, hy - 7, 1.2, 1.2, pelo2, { liso: true }).el(hx + 2, hy - 8, 1.2, 1.2, pelo2, { liso: true });
    P.re(hx + 1, hy - 2, 3, 2, olho, { liso: true }); P.p(hx + 2, hy - 2, '#ffffff', 1); // olho brilhando
    P.li(hx - 1, hy - 4, hx + 4, hy - 3, 1, '#5a7d96', { liso: true }); // sobrancelha brava
    if (q.atk || q.esp) { P.re(hx + 5, hy + 6, 8, 2, '#3a0e18', { liso: true }); P.p(hx + 6, hy + 5, garra).p(hx + 11, hy + 5, garra); } // boca rugindo
    // pelagem: tufos
    for (let i = 0; i < 6; i++) P.p(12 + i * 5, 52 + b - (i % 2), pelo2);
    if (v.evo || q.esp) for (let i = 0; i < 8; i++) P.p(8 + i * 7, 26 + ((i * 5 + q.f * 4) % 12), '#e0fbff', 1); // névoa gelada
  }

  /* =================================================================
   * TUSK — orc xamã alto: pele verde-escura, presas saindo da boca,
   * roupa de xamã com colares de ossos, cajado com chama na ponta,
   * fogo nas mãos. Postura de mago (cajado levantado).
   * ================================================================= */
  function tusk(P, q, v) {
    const b = q.bob, pele = '#3f6b3a', roupa = '#5a3826', roupa2 = '#7a2e2e', osso = '#efe6cc', pau = '#6d4c2f';
    const fogo = v.sombra ? '#7c4dff' : '#ff8a1f', fogo2 = v.sombra ? '#8fd8ff' : '#ffd54f';
    const olho = v.sombra ? '#8fd8ff' : '#ffb000';
    // cajado (atrás do braço levantado)
    const st = q.atk === 1 ? { x: 44, y: 6, m: [42, 24] } : q.atk === 2 ? { x: 56, y: 22, m: [44, 30] } : q.esp ? { x: 40, y: 2, m: [40, 18] } : { x: 46, y: 8, m: [43, 26 + b] };
    P.li(st.m[0] + (st.m[0] - st.x) * 0.9, st.m[1] + (st.m[1] - st.y) * 0.9, st.x, st.y, 3, pau);
    P.el(st.x, st.y, 3, 3, '#9c6bff', { luz: 1.6 }); // cristal
    const ch = [0, 2, 1, 3][q.f % 4];
    P.po([[st.x - 4, st.y - 1], [st.x - 2, st.y - 8 - ch], [st.x, st.y - 4], [st.x + 2, st.y - 10 + ch], [st.x + 4, st.y - 1]], fogo, { liso: true });
    P.po([[st.x - 2, st.y - 2], [st.x, st.y - 6], [st.x + 2, st.y - 2]], fogo2, { liso: true });
    if (v.evo) for (let i = 0; i < 6; i++) P.p(st.x + Math.cos(i + q.f) * 6, st.y - 3 + Math.sin(i + q.f) * 5, fogo2, 1);
    // pernas
    const pl = q.passo;
    P.li(28, 46, 26 - pl, 58, 5, '#3a2a1c').li(35, 46, 37 + pl, 58, 5, '#3a2a1c');
    P.re(23 - pl, 57, 7, 4, '#2a1c12').re(35 + pl, 57, 8, 4, '#2a1c12');
    // manto de xamã até os joelhos (com franja)
    P.po([[23, 26 + b], [41, 26 + b], [43, 50], [21, 50]], roupa);
    for (let i = 0; i < 6; i++) P.re(22 + i * 4, 49, 2, 3, roupa2, { liso: true });
    P.po([[30, 26 + b], [34, 26 + b], [33, 50], [31, 50]], roupa2, { liso: true }); // faixa
    // braço de trás com chama na mão
    P.li(24, 29 + b, 20, 38 + b, 5, pele).li(20, 38 + b, 22, 45 + b, 4, pele);
    P.el(22, 46 + b, 2.5, 2.5, pele);
    P.po([[19, 46 + b], [21, 39 + b - ch], [23, 44 + b], [25, 40 + b + ch], [26, 47 + b]], fogo, { liso: true }); P.p(22, 45 + b, fogo2, 1);
    // colares de ossos
    for (let i = 0; i < 7; i++) P.el(25 + i * 2.3, 30 + b + Math.sin(i / 6 * Math.PI) * 4, 1.2, 1.5, osso, { liso: true });
    P.el(32, 36 + b, 2, 2.5, osso); // caveirinha
    P.p(31, 36 + b, '#2a1c12', 1).p(33, 36 + b, '#2a1c12', 1);
    // cabeça careca com coque e presas
    const hx = 33, hy = 17 + b;
    P.el(hx, hy, 8, 8, pele);
    P.el(hx - 3, hy - 9, 3, 2.5, '#1d140c'); // coque
    P.li(hx - 5, hy - 8, hx - 9, hy - 2, 2, '#1d140c'); // trança
    P.po([[hx + 3, hy + 1], [hx + 9, hy], [hx + 8, hy + 7], [hx + 2, hy + 7]], tom(pele, 0.9)); // mandíbula larga
    P.re(hx + 2, hy - 3, 6, 1, tom(pele, 0.55), { liso: true }); // sobrancelha pesada
    P.re(hx + 3, hy - 2, 2, 2, olho, { liso: true }).re(hx + 6, hy - 2, 2, 2, olho, { liso: true });
    P.p(hx + 3, hy - 2, '#ffffff', 1);
    P.po([[hx + 4, hy + 4], [hx + 5, hy - 1], [hx + 6, hy + 4]], osso, { liso: true }); // presas
    P.po([[hx + 7, hy + 4], [hx + 8, hy], [hx + 9, hy + 4]], osso, { liso: true });
    P.re(hx - 5, hy - 1, 2, 4, tom(pele, 0.8), { liso: true }); // orelha pontuda
    P.po([[hx - 6, hy - 1], [hx - 10, hy - 5], [hx - 5, hy + 2]], pele);
    // braço da frente segurando o cajado (levantado)
    P.li(39, 28 + b, (39 + st.m[0]) / 2 + 1, (28 + b + st.m[1]) / 2 + 2, 5, pele).li((39 + st.m[0]) / 2 + 1, (28 + b + st.m[1]) / 2 + 2, st.m[0], st.m[1], 4, pele);
    P.el(st.m[0], st.m[1], 2.8, 2.8, pele);
    P.re(st.m[0] - 3, st.m[1] + 2, 6, 2, osso, { liso: true }); // bracelete
    if (q.atk === 2) for (let i = 0; i < 6; i++) P.p(57 + (i % 2) * 2, 18 + i * 2, i % 2 ? fogo : fogo2, 1);
  }

  /* ---------------- registro: id do personagem → desenho + variante ---------------- */
  const DESENHOS = { sung, igris, beru, tank, tusk };
  function qual(d) {
    if (!d) return null;
    const id = d.id;
    if (id === 'sung_jinwoo') return { f: 'sung', v: {} };
    if (id === 'sung_jinwoo_warlord') return { f: 'sung', v: { warlord: true } };
    const sb = /^sombra_(igris|tank|beru|tusk)$/.exec(id); if (sb) return { f: sb[1], v: { sombra: true } };
    const m = /^(igris|tank|beru|tusk)(_evo)?$/.exec(id); if (m) return { f: m[1], v: { evo: !!m[2] } };
    return null;
  }
  // versão SOMBRA (invocação): tudo mais escuro, cor de destaque própria preservada, contorno roxo
  const DESTAQUE = ['#e8283a', '#d3202b', '#ff6a1f', '#7fe3ff', '#9d8ccf', '#c03cff', '#ff8a1f', '#ffd54f', '#7c4dff', '#9c6bff', '#3f6b3a', '#8fd8ff'];
  const MEIO = ['#7a1520', '#4a0c14', '#e8283a', '#cfe6f3', '#9cc3dc'];
  const paletaSombra = (cor) => DESTAQUE.includes(cor) ? mistura(cor, '#1a1030', 0.3) : MEIO.includes(cor) ? mistura(cor, '#120c24', 0.4) : mistura(cor, '#120c24', 0.62);

  const cache = new Map();
  AWL.spritesHD = {
    S, AXH, AYH,
    tem: (d) => !!qual(d),
    quadro(d, anim, f, branco) {
      const k = d.id + '|' + anim + '|' + f + (branco ? '|b' : '');
      if (cache.has(k)) return cache.get(k);
      let cv;
      if (branco) {
        cv = document.createElement('canvas'); cv.width = S; cv.height = S;
        const c = cv.getContext('2d'); c.drawImage(this.quadro(d, anim, f, false), 0, 0);
        c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fff'; c.fillRect(0, 0, S, S);
      } else {
        const w = qual(d), P = Pintor({ paleta: w.v.sombra ? paletaSombra : null });
        DESENHOS[w.f](P, pose(anim, f), w.v);
        cv = P.final(w.v.sombra ? '#3d2a8c' : '#0d0716');
      }
      cache.set(k, cv);
      return cv;
    },
    /** retrato 96x96: rosto e busto (recorte 48x48 do quadro parado, ampliado 2x) com fundo */
    retrato(d) {
      const k = d.id + '|retrato';
      if (cache.has(k)) return cache.get(k);
      const w = qual(d), cv = document.createElement('canvas'); cv.width = 96; cv.height = 96;
      const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
      const fundo = w.v.sombra ? ['#0b0718', '#24164a'] : w.v.warlord ? ['#0d0622', '#3b1d7a'] : { igris: ['#1a0608', '#4a1018'], tank: ['#06121c', '#1d4a66'], beru: ['#0d0716', '#3b1d5e'], tusk: ['#0e1408', '#3a4a1a'], sung: ['#0a0a14', '#232a4a'] }[w.f];
      const g = c.createRadialGradient(48, 40, 6, 48, 48, 70); g.addColorStop(0, fundo[1]); g.addColorStop(1, fundo[0]);
      c.fillStyle = g; c.fillRect(0, 0, 96, 96);
      const recorte = { sung: [10, 6], igris: [8, 2], beru: [16, 2], tank: [16, 16], tusk: [9, 3] }[w.f];
      c.drawImage(this.quadro(d, 'parado', 0, false), recorte[0], recorte[1], 48, 48, 0, 0, 96, 96);
      cache.set(k, cv);
      return cv;
    },
  };
})(window.AWL);
