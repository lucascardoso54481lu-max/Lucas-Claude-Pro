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
   * Todos em proporção CHIBI (igual aos outros personagens do jogo):
   * cabeça grande (~metade da altura), corpo curto, olhos grandes.
   * ================================================================= */

  /* SUNG JIN-WOO — cabelo preto bagunçado, sobretudo preto longo com capuz
   * abaixado, uma adaga em cada mão (brilho roxo), olhos azuis brilhando.
   * Warlord: casaco esvoaçante, forro roxo, fumaça e olhos mais fortes. */
  function sung(P, q, v) {
    const wl = v.warlord, b = q.bob;
    const casaco = '#1c1b26', forro = wl ? '#4a32a0' : '#2a2638', calca = '#191822', bota = '#0f0e14', pele = '#efcdb0', cabelo = '#121018';
    const olho = wl ? '#a8ecff' : '#5cc8ff', brilho = '#ffffff';
    const lam = '#2b2340', fio = wl ? '#e0c8ff' : '#b388ff';
    if (wl) { P.el(22, 60, 10, 3, '#160d2e', { liso: true }); P.el(42, 60, 9, 3, '#1e1240', { liso: true }); }
    // braço de trás + adaga
    const hb = q.atk === 2 ? [18, 44] : q.esp ? [17, 36] : [22, 48 + b];
    P.li(26, 39 + b, hb[0], hb[1], 5, casaco);
    P.el(hb[0], hb[1], 2.5, 2.5, pele);
    const lb = q.esp ? [hb[0] - 2, hb[1] - 2, hb[0] - 6, hb[1] - 9] : [hb[0], hb[1] + 1, hb[0] - 2, hb[1] + 8];
    P.li(lb[0], lb[1], lb[2], lb[3], 2, lam, { liso: true }); P.p(lb[2], lb[3], fio, 1);
    // aba de trás do sobretudo (esvoaça no Warlord)
    const vento = wl ? [2, 4, 1, 3][q.f % 4] : 0;
    P.po([[25, 38 + b], [33, 38 + b], [33, 52], [27, 60], [18 - vento, 60], [15 - vento, 57], [22, 48]], casaco);
    if (wl) P.po([[17 - vento, 57], [12 - vento * 1.5, 61], [22, 60]], forro);
    // pernas curtas
    const pl = q.passo;
    P.li(29, 50, 28 - pl, 56, 5, calca).li(35, 50, 36 + pl, 56, 5, calca);
    P.re(24 - pl, 55, 7, 6, bota).re(34 + pl, 55, 8, 6, bota);
    // tronco + frente do sobretudo
    P.po([[24, 37 + b], [41, 37 + b], [42, 48], [39, 53], [26, 53], [23, 47]], casaco);
    P.re(31, 38 + b, 3, 12, '#2e2c3c');
    P.po([[37, 39 + b], [43, 48], [42, 58], [36, 53]], casaco);
    P.li(38, 40 + b, 42, 57, 1, forro, { liso: true });
    P.el(26, 37 + b, 7, 3, '#15141d'); // capuz abaixado
    // cabeça grande
    const hx = 33, hy = 23 + b;
    P.el(hx + 1, hy + 2, 11, 10, pele);
    // cabelo preto bagunçado (cobre o topo e a nuca)
    P.el(hx - 1, hy - 3, 13, 10, cabelo);
    P.po([[hx - 13, hy + 2], [hx - 12, hy - 8], [hx - 6, hy - 14], [hx + 1, hy - 15], [hx + 8, hy - 13], [hx + 13, hy - 8], [hx + 14, hy - 2], [hx + 12, hy - 5], [hx + 10, hy - 2], [hx + 7, hy - 5], [hx + 4, hy - 2], [hx + 1, hy - 5], [hx - 3, hy], [hx - 8, hy], [hx - 10, hy + 9]], cabelo);
    P.po([[hx + 8, hy - 7], [hx + 15, hy - 4], [hx + 13, hy + 2]], cabelo); // franja
    P.po([[hx - 11, hy - 5], [hx - 17, hy - 7], [hx - 12, hy + 1]], cabelo); // mecha de trás
    P.po([[hx - 4, hy - 13], [hx - 6, hy - 18], [hx, hy - 14]], cabelo);
    P.li(hx - 6, hy - 9, hx + 6, hy - 11, 1, '#2c2a3e', { liso: true }); // brilho do cabelo
    // orelha
    P.el(hx - 5, hy + 3, 2, 2.5, tom(pele, 0.9));
    // olhos grandes brilhando
    for (const ox of [hx + 3, hx + 9]) { P.re(ox - 1, hy + 1, 4, 1, '#0c0a14', { liso: true }); P.re(ox, hy + 2, 3, 4, olho, { liso: true }); P.re(ox + 1, hy + 3, 1, 3, '#1a3a6a', { liso: true }); P.p(ox, hy + 2, brilho, 1); }
    P.li(hx + 2, hy - 1, hx + 6, hy, 1, cabelo, { liso: true }).li(hx + 9, hy, hx + 12, hy - 1, 1, cabelo, { liso: true }); // sobrancelhas sérias
    if (wl || q.esp) { P.p(hx + 13, hy + 3, olho, 1).p(hx + 14, hy + 2, olho, 1).p(hx + 6, hy + 3, olho, 1); }
    P.re(hx + 6, hy + 9, 3, 1, tom(pele, 0.65), { liso: true }); // boca séria
    // braço da frente + adaga
    const hf = q.atk === 1 ? [42, 34] : q.atk === 2 ? [50, 42] : q.esp ? [47, 33] : [44, 47 + b];
    P.li(39, 39 + b, hf[0], hf[1], 5, casaco);
    P.el(hf[0], hf[1], 2.5, 2.5, pele);
    const ang = q.atk === 2 ? 0 : q.atk === 1 ? -2.3 : q.esp ? -1.1 : 0.7;
    const ex = hf[0] + Math.cos(ang) * 10, ey = hf[1] + Math.sin(ang) * 10;
    P.li(hf[0] + Math.cos(ang) * 2, hf[1] + Math.sin(ang) * 2, ex, ey, 2, lam, { liso: true });
    P.li(hf[0] + Math.cos(ang) * 3, hf[1] + Math.sin(ang) * 3 - 1, ex, ey - 1, 1, fio, { liso: true });
    if (q.atk === 2) for (let i = 0; i < 6; i++) P.p(48 + i * 2, 32 + Math.round(Math.sin(i / 2) * 3) + (i > 3 ? 6 : 0), i % 2 ? fio : '#e6d6ff', 1);
    if (q.esp) for (let i = 0; i < 6; i++) { P.p(ex + Math.cos(i) * 3, ey + Math.sin(i) * 3, fio, 1); P.p(lb[2] + Math.cos(i) * 3, lb[3] + Math.sin(i) * 3, fio, 1); }
  }

  /* IGRIS — elmo fechado grande (cabeça chibi) com fenda dos olhos brilhando,
   * pluma vermelha, armadura vermelho-escura, espada longa e capa rasgada. */
  function igris(P, q, v) {
    const b = q.bob, arm = '#7a1520', armE = '#4a0c14', metal = '#3a3446', capa = '#2a0d14', pluma = v.evo ? '#ff6a1f' : '#e8283a';
    const fenda = v.sombra ? '#8fd8ff' : v.evo ? '#ffd54f' : '#ff4040';
    const hx = 33, hy = 22 + b, on = q.f % 2;
    // capa rasgada
    P.po([[23, 36 + b], [33, 36 + b], [31, 52], [28, 60], [25, 56], [22, 61], [19, 55], [16, 59], [18, 46]], capa);
    // pluma saindo do topo do elmo e caindo para trás
    P.po([[hx - 1, hy - 11], [hx + 2, hy - 17], [hx - 3, hy - 19], [hx - 10, hy - 17], [hx - 16, hy - 11], [hx - 20 - on, hy - 2], [hx - 22, hy + 6], [hx - 17, hy + 2], [hx - 14, hy - 4], [hx - 9, hy - 9], [hx - 4, hy - 11]], pluma);
    P.li(hx - 3, hy - 17, hx - 18, hy - 3, 1, tom(pluma, 1.4), { liso: true }).li(hx - 7, hy - 13, hx - 19, hy + 3, 1, tom(pluma, 0.6), { liso: true });
    if (v.evo) for (let i = 0; i < 6; i++) P.p(hx - 4 - i * 3, hy - 18 + i * 3 - on * 2, i % 2 ? '#ffd54f' : '#ff6a1f', 1);
    // braço de trás
    P.li(26, 39 + b, 22, 49 + b, 5, armE);
    // pernas curtas com grevas
    const pl = q.passo;
    P.li(29, 50, 28 - pl, 56, 6, armE).li(36, 50, 37 + pl, 56, 6, arm);
    P.re(24 - pl, 55, 8, 6, metal).re(34 + pl, 55, 9, 6, metal);
    // tronco: peitoral e saiote de placas
    P.po([[24, 36 + b], [42, 36 + b], [41, 45 + b], [37, 49], [28, 49], [25, 45 + b]], arm);
    P.po([[26, 47], [40, 47], [42, 53], [24, 53]], armE);
    P.re(26, 46, 15, 2, metal, { liso: true });
    P.li(33, 38 + b, 33, 46 + b, 1, tom(arm, 1.45), { liso: true });
    P.el(24, 37 + b, 5, 4, arm).el(42, 37 + b, 5, 4, arm); // ombreiras
    // elmo grande
    P.po([[hx - 11, hy + 10], [hx - 11, hy - 6], [hx - 8, hy - 11], [hx + 7, hy - 11], [hx + 11, hy - 6], [hx + 11, hy + 7], [hx + 7, hy + 11], [hx - 7, hy + 11]], arm);
    P.re(hx + 3, hy - 11, 2, 21, tom(arm, 1.35), { liso: true }); // aresta
    P.re(hx - 11, hy + 8, 22, 2, armE, { liso: true }); // gorjal
    P.po([[hx + 1, hy - 1], [hx + 11, hy - 2], [hx + 11, hy + 2], [hx + 1, hy + 2]], '#0a0508', { liso: true }); // fenda
    P.re(hx + 4, hy - 1, 3, 2, fenda, { liso: true }).re(hx + 8, hy - 1, 3, 2, fenda, { liso: true });
    P.p(hx + 4, hy - 1, '#ffffff', 1).p(hx + 8, hy - 1, '#ffffff', 1);
    for (let i = 0; i < 3; i++) P.p(hx + 6 + i * 2, hy + 5, '#0a0508', 1); // respiros
    for (const [rx, ry] of [[hx - 8, hy - 8], [hx - 8, hy + 6]]) P.p(rx, ry, tom(arm, 1.6), 1); // rebites
    // braço da frente + espada longa
    const sw = q.atk === 1 ? { m: [42, 30], a: -2.2 } : q.atk === 2 ? { m: [48, 42], a: 0.35 } : q.esp ? { m: [43, 28], a: -1.57 } : { m: [44, 47 + b], a: -1.45 };
    P.li(41, 38 + b, sw.m[0], sw.m[1], 5, arm);
    const L = 20, ex = sw.m[0] + Math.cos(sw.a) * L, ey = sw.m[1] + Math.sin(sw.a) * L;
    P.li(sw.m[0] + Math.cos(sw.a) * 3, sw.m[1] + Math.sin(sw.a) * 3, ex, ey, 3, v.sombra ? '#5b5f78' : '#9aa3b5');
    P.li(sw.m[0] + Math.cos(sw.a) * 4, sw.m[1] + Math.sin(sw.a) * 4, ex, ey, 1, v.evo ? '#ffb74d' : '#e6ecf5', { liso: true });
    const gx = Math.cos(sw.a + 1.57) * 4, gy = Math.sin(sw.a + 1.57) * 4;
    P.li(sw.m[0] + Math.cos(sw.a) * 2 - gx, sw.m[1] + Math.sin(sw.a) * 2 - gy, sw.m[0] + Math.cos(sw.a) * 2 + gx, sw.m[1] + Math.sin(sw.a) * 2 + gy, 2, '#c9a227');
    P.el(sw.m[0], sw.m[1], 2.5, 2.5, metal);
    if (v.evo) for (let i = 0; i < 6; i++) P.p(sw.m[0] + Math.cos(sw.a) * (6 + i * 3) + ((i + q.f) % 2 ? 1 : -1), sw.m[1] + Math.sin(sw.a) * (6 + i * 3) - 1, i % 2 ? '#ff6a1f' : '#ffd54f', 1);
    if (q.atk === 2) for (let i = 0; i < 7; i++) P.p(49 + i * 2, 28 + i * 3, '#ffe0e0', 1);
  }

  /* BERU — formiga: cabeça grande de formiga com antenas, mandíbulas e olho
   * composto, corpo pequeno de carapaça segmentada preta/roxa, gáster atrás,
   * asas de inseto e garras. Curvado, de predador. */
  function beru(P, q, v) {
    const b = q.bob, cara = '#2a1a3c', cara2 = '#4b2a72', asa = v.evo ? '#cdb8ff' : '#9d8ccf', garra = '#d9d0ea';
    const olho = v.sombra ? '#8fd8ff' : '#c03cff';
    const alto = v.evo ? -2 : 0, ab = q.f % 2 ? 3 : 0;
    // asas atrás
    P.po([[26, 37 + b + alto], [11, 25 - ab + alto], [7, 31 - ab + alto], [13, 41 + alto], [25, 43 + b + alto]], asa, { luz: 1.2 });
    P.po([[26, 40 + b + alto], [10, 41 + ab + alto], [10, 46 + ab + alto], [18, 48 + alto], [26, 45 + b + alto]], tom(asa, 0.85), { luz: 1.2 });
    P.li(24, 38 + alto, 11, 29 - ab + alto, 1, tom(asa, 0.6), { liso: true });
    // gáster segmentado atrás
    P.el(18, 49 + b, 8, 6, cara);
    for (let i = 0; i < 3; i++) P.li(13 + i * 4, 44 + b, 12 + i * 4, 54 + b, 1, cara2, { liso: true });
    // pernas curtas com esporões
    const pl = q.passo;
    P.li(28, 51, 26 - pl, 57, 4, cara).li(35, 51, 37 + pl, 57, 4, cara);
    P.po([[22 - pl, 56], [30 - pl, 56], [29 - pl, 61], [21 - pl, 61]], cara2).po([[35 + pl, 56], [43 + pl, 56], [42 + pl, 61], [34 + pl, 61]], cara2);
    // tórax segmentado
    P.po([[24, 38 + b], [39, 37 + b], [41, 44 + b], [37, 52], [27, 52], [24, 45]], cara);
    for (let i = 0; i < 3; i++) P.li(26, 41 + i * 4 + b, 39, 40 + i * 4 + b, 1, cara2, { liso: true });
    // braço de trás com garra
    const gb = q.atk === 2 ? [18, 42] : [22, 49 + b];
    P.li(27, 40 + b, gb[0], gb[1], 4, cara);
    P.po([[gb[0] - 1, gb[1]], [gb[0] + 2, gb[1] + 1], [gb[0] - 2, gb[1] + 6]], garra, { liso: true });
    // cabeça grande de formiga
    const hx = 35, hy = 23 + b + alto;
    P.po([[hx - 12, hy - 1], [hx - 8, hy - 10], [hx, hy - 12], [hx + 8, hy - 10], [hx + 12, hy - 3], [hx + 11, hy + 6], [hx + 4, hy + 11], [hx - 5, hy + 11], [hx - 11, hy + 6]], cara);
    P.el(hx - 3, hy - 6, 6, 3, cara2, { liso: true }); // reflexo da carapaça
    P.li(hx - 8, hy + 2, hx + 2, hy + 9, 1, cara2, { liso: true }); // sutura
    // antenas curvas
    P.li(hx - 2, hy - 11, hx - 5, hy - 17, 2, cara2).li(hx - 5, hy - 17, hx + 1, hy - 23, 1, cara2, { liso: true });
    P.li(hx + 4, hy - 11, hx + 6, hy - 17, 2, cara2).li(hx + 6, hy - 17, hx + 13, hy - 21, 1, cara2, { liso: true });
    // olho composto grande brilhando
    P.el(hx + 5, hy - 2, 4, 3.5, olho, { liso: true });
    P.p(hx + 4, hy - 4, '#ffffff', 1).p(hx + 5, hy - 4, '#ffffff', 1);
    for (const [ox, oy] of [[hx + 3, hy - 1], [hx + 6, hy], [hx + 7, hy - 3]]) P.p(ox, oy, tom(olho, 0.6), 1);
    P.el(hx - 5, hy - 2, 2, 2, tom(olho, 0.7), { liso: true });
    // mandíbulas (abrem no ataque)
    const am = q.atk === 2 || q.esp ? 3 : 0;
    P.po([[hx + 6, hy + 5], [hx + 15, hy + 3 - am], [hx + 16, hy + 6 - am], [hx + 9, hy + 8]], garra, { liso: true });
    P.po([[hx + 4, hy + 8], [hx + 13, hy + 10 + am], [hx + 12, hy + 12 + am], [hx + 5, hy + 11]], tom(garra, 0.8), { liso: true });
    // braço da frente com garras longas
    const gf = q.atk === 1 ? [44, 30] : q.atk === 2 ? [51, 43] : q.esp ? [47, 29] : [45, 47 + b];
    P.li(38, 40 + b, gf[0], gf[1], 4, cara);
    const [gx, gy] = gf;
    P.po([[gx - 1, gy - 1], [gx + 7, gy - 2], [gx + 1, gy + 1]], garra, { liso: true }).po([[gx - 1, gy + 1], [gx + 7, gy + 3], [gx + 1, gy + 3]], garra, { liso: true });
    if (q.atk === 2) for (let i = 0; i < 3; i++) P.li(52, 36 + i * 3, 59, 40 + i * 3, 1, '#e0c8ff', { liso: true });
    if (v.evo) for (let i = 0; i < 5; i++) P.p(20 + i * 5, 56 - (i * 7 + q.f * 3) % 30, '#b45cff', 1);
  }

  /* TANK — urso de gelo chibi: cabeçona, corpo largo e baixo, patas curtas,
   * pelagem azul-clara/branca, cristais de gelo nas costas, olhos brilhando.
   * Continua o maior das 4 sombras. */
  function tank(P, q, v) {
    const b = q.bob, pelo = '#cfe6f3', pelo2 = '#9cc3dc', gelo = '#7fe3ff', garra = '#f4f8ff';
    const olho = v.sombra ? '#8fd8ff' : '#ff3d3d';
    const ev = v.evo ? 1.4 : 1, pl = q.passo, ergue = q.atk === 1 ? -4 : q.esp ? -2 : 0, bate = q.atk === 2 ? 3 : 0;
    // patas de trás
    P.li(12, 50, 11 - pl, 57, 8, pelo2).li(21, 51, 22 + pl, 57, 8, pelo2);
    // corpo largo
    P.el(22, 47 + b, 16, 11, pelo);
    // cristais de gelo nas costas
    const cy0 = 38 + b;
    P.po([[13, cy0 + 3], [15, cy0 - 6 * ev], [18, cy0 + 2]], gelo, { luz: 1.5 });
    P.po([[18, cy0 + 1], [21, cy0 - 10 * ev], [24, cy0 + 1]], gelo, { luz: 1.5 });
    P.po([[24, cy0 + 2], [28, cy0 - 7 * ev], [30, cy0 + 4]], gelo, { luz: 1.5 });
    P.po([[8, cy0 + 7], [9, cy0 - 1 * ev], [12, cy0 + 6]], gelo, { luz: 1.5 });
    // patas da frente com garras
    P.li(30, 50 + ergue, 31 + pl + bate, 57, 9, pelo).li(36, 49 + ergue, 38 - pl + bate, 57 + ergue, 8, pelo);
    for (let i = 0; i < 3; i++) { P.po([[27 + pl + bate + i * 3, 59], [29 + pl + bate + i * 3, 59], [30 + pl + bate + i * 3, 62]], garra, { liso: true }); P.po([[35 - pl + bate + i * 3, 59 + ergue], [37 - pl + bate + i * 3, 59 + ergue], [38 - pl + bate + i * 3, 62 + ergue]], garra, { liso: true }); }
    // cabeçona
    const hx = 43 + bate, hy = 33 + b + ergue;
    P.el(hx - 7, hy - 11, 4.5, 4.5, pelo).el(hx + 6, hy - 12, 4.5, 4.5, pelo); // orelhas
    P.el(hx - 7, hy - 11, 2, 2, '#e8a8b8', { liso: true }).el(hx + 6, hy - 12, 2, 2, '#e8a8b8', { liso: true });
    P.el(hx, hy, 13, 12, pelo);
    if (v.evo) { P.po([[hx - 4, hy - 10], [hx - 2, hy - 18], [hx + 1, hy - 10]], gelo, { luz: 1.5 }); }
    P.el(hx + 9, hy + 5, 6, 5, pelo2); // focinho
    P.el(hx + 13, hy + 3, 2.5, 2, '#1a2230', { liso: true }); P.p(hx + 12, hy + 2, '#8aa0b8', 1);
    // olhos brilhando (bravo)
    P.re(hx + 1, hy - 3, 4, 4, '#0c1428', { liso: true }); P.re(hx + 2, hy - 2, 2, 2, olho, { liso: true }); P.p(hx + 2, hy - 3, '#ffffff', 1);
    P.re(hx + 8, hy - 3, 3, 4, '#0c1428', { liso: true }); P.re(hx + 8, hy - 2, 2, 2, olho, { liso: true });
    P.li(hx, hy - 6, hx + 5, hy - 4, 1, '#5a7d96', { liso: true }).li(hx + 7, hy - 4, hx + 11, hy - 6, 1, '#5a7d96', { liso: true });
    if (q.atk || q.esp) { P.re(hx + 6, hy + 9, 8, 3, '#3a0e18', { liso: true }); P.p(hx + 7, hy + 9, garra).p(hx + 12, hy + 9, garra); }
    for (let i = 0; i < 5; i++) P.p(9 + i * 6, 56 + b - (i % 2), pelo2);
    if (v.evo || q.esp) for (let i = 0; i < 8; i++) P.p(6 + i * 7, 22 + ((i * 5 + q.f * 4) % 12), '#e0fbff', 1);
  }

  /* TUSK — orc xamã chibi: cabeçona verde careca com coque, presas saindo
   * da boca, manto com colar de ossos, cajado erguido com chama, fogo na mão. */
  function tusk(P, q, v) {
    const b = q.bob, pele = '#3f6b3a', roupa = '#5a3826', roupa2 = '#7a2e2e', osso = '#efe6cc', pau = '#6d4c2f';
    const fogo = v.sombra ? '#7c4dff' : '#ff8a1f', fogo2 = v.sombra ? '#8fd8ff' : '#ffd54f';
    const olho = v.sombra ? '#8fd8ff' : '#ffb000';
    const ch = [0, 2, 1, 3][q.f % 4];
    // cajado (erguido)
    const st = q.atk === 1 ? { x: 48, y: 8, m: [45, 34] } : q.atk === 2 ? { x: 59, y: 24, m: [47, 40] } : q.esp ? { x: 46, y: 5, m: [45, 30] } : { x: 50, y: 12, m: [46, 37 + b] };
    P.li(st.m[0] + (st.m[0] - st.x) * 0.55, st.m[1] + (st.m[1] - st.y) * 0.55, st.x, st.y, 3, pau);
    P.el(st.x, st.y, 3, 3, '#9c6bff', { luz: 1.6 });
    P.po([[st.x - 4, st.y - 1], [st.x - 2, st.y - 8 - ch], [st.x, st.y - 4], [st.x + 2, st.y - 10 + ch], [st.x + 4, st.y - 1]], fogo, { liso: true });
    P.po([[st.x - 2, st.y - 2], [st.x, st.y - 6], [st.x + 2, st.y - 2]], fogo2, { liso: true });
    if (v.evo) for (let i = 0; i < 6; i++) P.p(st.x + Math.cos(i + q.f) * 6, st.y - 3 + Math.sin(i + q.f) * 5, fogo2, 1);
    // pernas curtas
    const pl = q.passo;
    P.li(29, 51, 28 - pl, 56, 5, '#3a2a1c').li(36, 51, 37 + pl, 56, 5, '#3a2a1c');
    P.re(24 - pl, 56, 8, 5, '#2a1c12').re(34 + pl, 56, 9, 5, '#2a1c12');
    // manto com franja
    P.po([[24, 36 + b], [42, 36 + b], [44, 53], [22, 53]], roupa);
    for (let i = 0; i < 6; i++) P.re(23 + i * 4, 52, 2, 3, roupa2, { liso: true });
    P.po([[31, 36 + b], [35, 36 + b], [34, 53], [32, 53]], roupa2, { liso: true });
    // braço de trás com chama na mão
    P.li(25, 39 + b, 20, 48 + b, 5, pele);
    P.el(20, 49 + b, 2.8, 2.8, pele);
    P.po([[16, 49 + b], [18, 42 + b - ch], [20, 47 + b], [22, 42 + b + ch], [24, 50 + b]], fogo, { liso: true }); P.p(20, 48 + b, fogo2, 1);
    // colar de ossos + caveirinha
    for (let i = 0; i < 7; i++) P.el(26 + i * 2.3, 39 + b + Math.sin(i / 6 * Math.PI) * 4, 1.2, 1.5, osso, { liso: true });
    P.el(33, 45 + b, 2, 2.5, osso); P.p(32, 45 + b, '#2a1c12', 1).p(34, 45 + b, '#2a1c12', 1);
    // cabeçona verde
    const hx = 33, hy = 22 + b;
    P.po([[hx - 13, hy - 2], [hx - 18, hy - 7], [hx - 12, hy + 3]], pele); // orelha pontuda
    P.el(hx, hy, 12, 12, pele);
    P.el(hx - 3, hy - 13, 4, 3, '#1d140c'); // coque
    P.li(hx - 6, hy - 12, hx - 12, hy - 4, 2, '#1d140c');
    P.po([[hx + 2, hy + 3], [hx + 12, hy + 2], [hx + 11, hy + 11], [hx + 2, hy + 11]], tom(pele, 0.9)); // mandíbula
    P.re(hx + 2, hy - 4, 10, 2, tom(pele, 0.55), { liso: true }); // sobrancelha pesada
    for (const ox of [hx + 3, hx + 8]) { P.re(ox, hy - 2, 3, 3, '#1a0c00', { liso: true }); P.re(ox, hy - 1, 3, 2, olho, { liso: true }); P.p(ox, hy - 2, '#ffffff', 1); }
    P.re(hx + 4, hy + 8, 7, 1, '#1a2a18', { liso: true }); // boca
    P.po([[hx + 4, hy + 8], [hx + 5, hy + 2], [hx + 7, hy + 8]], osso, { liso: true }); // presas
    P.po([[hx + 9, hy + 8], [hx + 10, hy + 2], [hx + 12, hy + 8]], osso, { liso: true });
    // braço da frente segurando o cajado
    P.li(40, 39 + b, st.m[0], st.m[1], 5, pele);
    P.el(st.m[0], st.m[1], 3, 3, pele);
    P.re(st.m[0] - 3, st.m[1] + 2, 6, 2, osso, { liso: true });
    if (q.atk === 2) for (let i = 0; i < 6; i++) P.p(58 + (i % 2) * 2, 30 + i * 2, i % 2 ? fogo : fogo2, 1);
  }

  /* =================================================================
   * SECRETOS (Legend Stage) — Kaguya, Kaido, Yamamoto, Janemba, Thomas Andre e A Sombra.
   * Variante evo (★): visual da evolução do Craft.
   * ================================================================= */
  /** olhos grandes do chibi (2 olhos virados para a direita) */
  function olhosChibi(P, hx, hy, iris, o = {}) {
    for (const ox of [hx + 3, hx + 9]) {
      P.re(ox - 1, hy + 1, 4, 1, o.cilio || '#0c0a14', { liso: true });
      P.re(ox, hy + 2, 3, o.alto || 4, o.branco || iris, { liso: true });
      if (o.pupila !== false) P.re(ox + 1, hy + 3, 1, (o.alto || 4) - 1, o.pupila || tom(iris, 0.4), { liso: true });
      P.p(ox, hy + 2, '#ffffff', 1);
    }
  }
  const pernasCurtas = (P, q, calca, bota, larg = 5) => {
    const pl = q.passo;
    P.li(29, 50, 28 - pl, 56, larg, calca).li(35, 50, 36 + pl, 56, larg, calca);
    P.re(24 - pl, 55, 7, 6, bota).re(34 + pl, 55, 8, 6, bota);
  };
  const faisca = (P, x, y, cor, n, q, r = 6) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + q.f * 0.9; P.p(x + Math.cos(a) * (r * (0.4 + (i % 3) * 0.3)), y + Math.sin(a) * (r * (0.4 + (i % 3) * 0.3)), cor, 1); } };

  /* KAGUYA — cabelo branco enorme até o chão, dois chifres, terceiro olho vermelho na testa,
   * Byakugan (olhos claros com veias), quimono branco longo com mangas largas. ★: quimono roxo-escuro, dourado e aura. */
  function kaguya(P, q, v) {
    const b = q.bob, ev = v.evo, pele = '#f7eef2', cab = ev ? '#ece6ff' : '#f6f4fb', robe = ev ? '#3b2460' : '#f2eff8', robe2 = ev ? '#241440' : '#cfc6e2', trim = ev ? '#ffd54f' : '#8a6cc0', chifre = '#efe9f5';
    const hx = 33, hy = 22 + b, fl = [0, 1, 2, 1][q.f % 4];
    if (ev) for (let i = 0; i < 9; i++) P.p(14 + i * 4, 58 - ((i * 9 + q.f * 5) % 44), i % 2 ? '#c03cff' : '#e1bee7', 1);
    // cabelo comprido atrás (até o chão)
    P.po([[hx - 10, hy - 8], [hx - 15, hy + 6], [hx - 19 - fl, hy + 22], [hx - 20 - fl, 61], [hx - 6, 61], [hx - 8, hy + 22], [hx - 2, hy + 6]], cab);
    P.li(hx - 13, hy + 4, hx - 17 - fl, 58, 1, tom(cab, 0.8), { liso: true });
    // manga de trás
    const mb = q.esp ? [16, 34] : q.atk === 2 ? [18, 42] : [21, 50 + b];
    P.po([[25, 38 + b], [mb[0] - 3, mb[1]], [mb[0] + 3, mb[1] + 4], [29, 44 + b]], robe2);
    // quimono até o chão
    P.po([[25, 36 + b], [41, 36 + b], [45, 61], [21, 61]], robe);
    P.li(33, 38 + b, 33, 60, 1, robe2, { liso: true });
    P.po([[29, 36 + b], [37, 36 + b], [33, 44 + b]], robe2); // gola em V
    P.re(24, 46 + b, 19, 3, trim, { liso: true }); // faixa (obi)
    P.re(22, 59, 24, 2, trim, { liso: true }); // barra
    if (!ev) for (const [x, y] of [[27, 53], [38, 55]]) P.el(x, y, 1.5, 1.5, '#b39ddb', { liso: true }); // pétalas
    // cabeça
    P.el(hx + 1, hy + 2, 11, 10, pele);
    P.el(hx - 2, hy - 5, 13, 7, cab);
    P.po([[hx - 13, hy + 6], [hx - 12, hy - 8], [hx - 3, hy - 14], [hx + 7, hy - 13], [hx + 13, hy - 7], [hx + 14, hy - 1], [hx + 11, hy - 3], [hx + 8, hy - 1], [hx + 5, hy - 4], [hx + 2, hy - 1], [hx - 2, hy - 3], [hx - 4, hy + 3]], cab);
    P.li(hx + 14, hy - 3, hx + 15, hy + 14, 3, cab); // mecha da frente
    P.li(hx - 5, hy - 2, hx - 6, hy + 12, 3, cab); // mecha do outro lado
    P.li(hx - 6, hy - 10, hx + 6, hy - 12, 1, '#ffffff', { liso: true });
    // chifres
    P.po([[hx - 7, hy - 10], [hx - 11, hy - 20], [hx - 3, hy - 12]], chifre);
    P.po([[hx + 5, hy - 12], [hx + 7, hy - 21], [hx + 10, hy - 11]], chifre);
    // terceiro olho (Rinne-Sharingan) na testa
    P.el(hx + 6, hy - 5, 2, 1.5, '#d0102a', { liso: true }); P.p(hx + 6, hy - 5, '#1a0004', 1);
    // Byakugan: olhos claros com veias
    olhosChibi(P, hx, hy, ev ? '#c9a8ff' : '#ddd4f2', { pupila: false, cilio: '#3a2a4a' });
    for (const ox of [hx + 3, hx + 9]) { P.re(ox, hy + 2, 3, 4, ev ? '#c9a8ff' : '#ddd4f2', { liso: true }); P.re(ox + 2, hy + 2, 1, 4, ev ? '#8a5ad0' : '#9a8ab8', { liso: true }); P.p(ox, hy + 2, '#ffffff', 1); P.p(ox - 1, hy + 4, '#b8a0d0', 1); }
    P.p(hx + 2, hy + 7, '#f0b8c8', 1).p(hx + 12, hy + 7, '#f0b8c8', 1); // blush
    P.re(hx + 6, hy + 9, 2, 1, '#c0607a', { liso: true });
    // manga da frente
    const mf = q.atk === 1 ? [44, 30] : q.atk === 2 ? [52, 40] : q.esp ? [48, 30] : [43, 50 + b];
    P.po([[38, 38 + b], [mf[0] - 3, mf[1] - 3], [mf[0] + 3, mf[1] + 3], [40, 46 + b]], robe);
    P.el(mf[0] + 1, mf[1], 2, 2, pele);
    if (q.atk === 2 || q.esp) { // ossos (Ossos de Cinzas Totais)
      const osso = '#f4efe2';
      P.li(mf[0] + 2, mf[1], mf[0] + 10, mf[1] - 2, 2, osso, { liso: true }); P.p(mf[0] + 11, mf[1] - 2, '#ffffff', 1);
      if (q.esp) for (let i = 0; i < 3; i++) P.li(40 + i * 7, 10 + i * 2, 44 + i * 7, 4 + i * 2, 2, osso, { liso: true });
    }
  }

  /* KAIDO — enorme, pele morena, cabelo preto comprido, chifres grandes e curvos, bigode,
   * casaco branco aberto, peito com tatuagem, clava de ferro com espinhos (Hassaikai).
   * ★ (Fruta do Dragão Azul): pele de escamas azuis, olhos e chifres dourados, aura. */
  function kaido(P, q, v) {
    const b = q.bob, ev = v.evo, pele = ev ? '#4a7fd6' : '#d29a6e', cab = '#16141c', chifre = ev ? '#ffd54f' : '#e8e2d6';
    const casaco = ev ? '#6a1b9a' : '#ece7f0', calca = '#3a2a4a', bota = '#1a1420', clava = '#4a4a5a', esp = '#d7d7e0';
    const hx = 33, hy = 21 + b;
    if (ev) for (let i = 0; i < 8; i++) P.p(12 + i * 6, 50 - ((i * 11 + q.f * 6) % 40), i % 2 ? '#4dd0ff' : '#ffd54f', 1);
    // cabelo comprido caindo nas costas
    P.po([[hx - 9, hy - 6], [hx - 18, hy + 8], [hx - 20, hy + 30], [hx - 12, hy + 28], [hx - 8, hy + 12], [hx - 2, hy + 2]], cab);
    // clava atrás (pose parada) ou erguida
    const cl = q.atk === 1 ? { m: [44, 30], a: -1.9 } : q.atk === 2 ? { m: [50, 42], a: 0.2 } : q.esp ? { m: [44, 28], a: -1.57 } : { m: [45, 46 + b], a: -1.25 };
    // braço de trás
    P.li(25, 39 + b, 21, 49 + b, 6, pele);
    // pernas grossas
    pernasCurtas(P, q, calca, bota, 7);
    // tronco largo, casaco aberto
    P.po([[22, 35 + b], [44, 35 + b], [45, 47], [42, 53], [24, 53], [21, 47]], casaco);
    P.po([[28, 36 + b], [38, 36 + b], [37, 51], [29, 51]], pele); // peito à mostra
    P.li(30, 43 + b, 36, 43 + b, 1, ev ? '#2d5fb0' : tom(pele, 0.75), { liso: true }).li(33, 38 + b, 33, 49 + b, 1, ev ? '#2d5fb0' : tom(pele, 0.75), { liso: true }); // músculos
    if (ev) for (let y = 38; y < 50; y += 3) for (let x = 30; x < 37; x += 3) P.p(x + (y % 2), y + b, '#2d5fb0', 1); // escamas
    P.re(23, 48, 21, 3, '#c62828', { liso: true }); // faixa vermelha
    P.el(22, 37 + b, 5, 4, casaco).el(44, 37 + b, 5, 4, casaco);
    // cabeça
    P.el(hx + 1, hy + 2, 11, 10, pele);
    P.el(hx - 2, hy - 5, 12, 6, cab);
    P.po([[hx - 12, hy + 6], [hx - 11, hy - 7], [hx - 2, hy - 12], [hx + 8, hy - 11], [hx + 12, hy - 6], [hx + 9, hy - 5], [hx + 4, hy - 6], [hx - 1, hy - 3], [hx - 5, hy + 6]], cab);
    P.li(hx - 6, hy - 1, hx + 12, hy - 3, 1, '#c62828', { liso: true }); // faixa na testa
    // chifres grandes curvos
    P.po([[hx - 4, hy - 9], [hx - 10, hy - 16], [hx - 14, hy - 24], [hx - 9, hy - 22], [hx - 3, hy - 14], [hx, hy - 10]], chifre);
    P.po([[hx + 5, hy - 10], [hx + 10, hy - 17], [hx + 13, hy - 25], [hx + 15, hy - 20], [hx + 11, hy - 11], [hx + 9, hy - 8]], chifre);
    // olhos bravos
    olhosChibi(P, hx, hy, ev ? '#ffd54f' : '#e0b040', { alto: 3 });
    P.li(hx + 2, hy, hx + 7, hy + 1, 1, cab, { liso: true }).li(hx + 9, hy + 1, hx + 13, hy, 1, cab, { liso: true });
    // bigode longo e barba
    P.li(hx + 5, hy + 8, hx + 1, hy + 14, 2, cab).li(hx + 9, hy + 8, hx + 13, hy + 14, 2, cab);
    P.re(hx + 5, hy + 7, 5, 2, cab, { liso: true });
    // braço da frente + clava
    P.li(40, 38 + b, cl.m[0], cl.m[1], 6, pele);
    P.el(cl.m[0], cl.m[1], 3, 3, pele);
    const L = 22, ex = cl.m[0] + Math.cos(cl.a) * L, ey = cl.m[1] + Math.sin(cl.a) * L;
    P.li(cl.m[0] - Math.cos(cl.a) * 3, cl.m[1] - Math.sin(cl.a) * 3, ex, ey, 5, clava);
    for (let i = 0; i < 4; i++) { const t = 0.45 + i * 0.17, x = cl.m[0] + Math.cos(cl.a) * L * t, y = cl.m[1] + Math.sin(cl.a) * L * t, nx = Math.cos(cl.a + 1.57) * 4, ny = Math.sin(cl.a + 1.57) * 4; P.p(x + nx, y + ny, esp, 1).p(x - nx, y - ny, esp, 1); }
    if (q.atk === 2) for (let i = 0; i < 7; i++) P.p(52 + i, 54 - (i % 3) * 3, i % 2 ? '#ffd54f' : '#ffffff', 1);
    if (q.esp) faisca(P, ex, ey, ev ? '#4dd0ff' : '#ff8a1f', 10, q, 7);
  }

  /* YAMAMOTO — velho careca com cicatrizes, sobrancelhas e barba branca enorme,
   * shihakusho preto, haori branco de capitão (1ª Divisão), bengala que vira a espada Ryujin Jakka.
   * ★ (Bankai): haori queimando, espada negra com fio em brasa, chamas em volta. */
  function yamamoto(P, q, v) {
    const b = q.bob, ev = v.evo, pele = '#e8c3a0', barba = '#f4f4f4', preto = '#1b1b22', haori = '#f2f2f2', bota = '#e8e8e8';
    const hx = 33, hy = 22 + b, chama = ['#ff6d00', '#ffb300', '#ff3d00'];
    if (ev) for (let i = 0; i < 12; i++) P.p(12 + i * 3.5, 60 - ((i * 7 + q.f * 4) % 26), chama[i % 3], 1);
    // haori (capa) atrás
    P.po([[22, 36 + b], [44, 36 + b], [46, 60], [20, 60]], haori);
    if (ev) for (let x = 20; x < 46; x += 2) P.p(x, 60 - (x % 4), chama[x % 3], 1); // barra queimando
    else P.re(20, 57, 26, 2, '#b0b0b8', { liso: true });
    // braço de trás
    P.li(25, 39 + b, 21, 49 + b, 5, haori);
    pernasCurtas(P, q, preto, bota);
    // shihakusho (preto) na frente
    P.po([[26, 36 + b], [40, 36 + b], [40, 52], [26, 52]], preto);
    P.po([[30, 36 + b], [36, 36 + b], [33, 42 + b]], '#ffffff'); // gola branca
    P.re(26, 46, 14, 2, '#3a3a44', { liso: true });
    // cabeça careca
    P.el(hx + 1, hy, 11, 11, pele);
    P.li(hx - 4, hy - 9, hx + 2, hy - 3, 1, tom(pele, 0.7), { liso: true }).li(hx + 2, hy - 9, hx - 4, hy - 3, 1, tom(pele, 0.7), { liso: true }); // cicatriz em X
    P.el(hx - 5, hy + 1, 2, 2.5, tom(pele, 0.9));
    // sobrancelhas brancas longas caindo
    P.po([[hx + 2, hy - 1], [hx + 7, hy - 3], [hx + 12, hy - 3], [hx + 15, hy - 2], [hx + 18, hy + 4], [hx + 13, hy], [hx + 3, hy]], barba);
    // olhos fechados/sérios (abre no especial)
    for (const ox of [hx + 3, hx + 8]) { P.re(ox, hy + 1, 3, 3, '#1a0c00', { liso: true }); P.re(ox, hy + 2, 3, 2, ev || q.esp ? '#ff9100' : '#6a4a2a', { liso: true }); P.p(ox, hy + 2, '#ffffff', 1); }
    // barba enorme (até o peito) com 2 pontas
    P.po([[hx, hy + 5], [hx + 14, hy + 5], [hx + 13, hy + 14], [hx + 10, hy + 24], [hx + 8, hy + 18], [hx + 5, hy + 26], [hx + 2, hy + 16], [hx, hy + 10]], barba);
    P.li(hx + 6, hy + 8, hx + 6, hy + 20, 1, '#cfcfd8', { liso: true });
    P.re(hx + 5, hy + 7, 5, 1, '#9a8070', { liso: true }); // boca
    // braço da frente + espada (Ryujin Jakka)
    const sw = q.atk === 1 ? { m: [42, 30], a: -2.1 } : q.atk === 2 ? { m: [49, 42], a: 0.3 } : q.esp ? { m: [43, 28], a: -1.57 } : { m: [44, 48 + b], a: -1.5 };
    P.li(39, 39 + b, sw.m[0], sw.m[1], 5, haori);
    P.el(sw.m[0], sw.m[1], 2.5, 2.5, pele);
    const L = 18, ex = sw.m[0] + Math.cos(sw.a) * L, ey = sw.m[1] + Math.sin(sw.a) * L;
    if (!q.atk && !q.esp && !ev) { P.li(sw.m[0], sw.m[1] - 2, sw.m[0], 60, 3, '#6d4c2f'); } // bengala de madeira
    else {
      P.li(sw.m[0] + Math.cos(sw.a) * 2, sw.m[1] + Math.sin(sw.a) * 2, ex, ey, 2, ev ? '#2a1a14' : '#c9ccd6', { liso: true });
      P.li(sw.m[0] + Math.cos(sw.a) * 3, sw.m[1] + Math.sin(sw.a) * 3 - 1, ex, ey - 1, 1, ev ? '#ff6d00' : '#ffffff', { liso: true });
      if (q.esp || q.atk === 2 || ev) for (let i = 0; i < 8; i++) { const t = i / 8; P.p(sw.m[0] + Math.cos(sw.a) * L * t + (i % 2 ? 2 : -2), sw.m[1] + Math.sin(sw.a) * L * t - 2 - (i % 3), chama[i % 3], 1); }
    }
  }

  /* PIXEL ART FEITA À MÃO (js/sprites_px.js): um mapa de letras + paleta por personagem, vista de frente.
   * "<id>_evo" é a forma ASCENDIDA. Animação: respira, avança no golpe, salta no especial. */
  function px(P, q, v) {
    const m = AWL.SPRITES_PX[v.chave], g = m.g, w = g[0].length, z = m.z || 1; // z = 2: pixel grosso (estilo novo, contorno incluso no desenho)
    const dx = Math.round(32 - w * z / 2) + (q.atk === 2 ? 2 : q.atk === 1 ? -1 : 0), dy = 62 - g.length * z + q.bob - (q.esp ? 2 : 0);
    const vazio = (x, y) => y < 0 || y >= g.length || x < 0 || x >= w || g[y][x] === ' ';
    // ANDAR: ciclo de 4 quadros (contato, passagem, contato invertido, passagem). As pernas (último ~28%)
    // abrem e fecham em metades opostas, o pé de trás levanta, o tronco sobe na passagem e inclina pra frente.
    const anda = q.anim === 'andar', H = g.length, pernaY = anda ? H - Math.max(2, Math.ceil(H * 0.28)) : H, fw = q.f % 4;
    const passoL = [1, 0, -1, 0][fw], liftL = fw === 2 ? 1 : 0, liftR = fw === 0 ? 1 : 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
      const c = g[y][x];
      if (c === ' ') continue;
      let ox = 0, oy = 0;
      if (anda) {
        if (y >= pernaY) { const esq = x < w / 2; ox = (esq ? passoL : -passoL) * z; oy = -(esq ? liftL : liftR) * z - q.bob; } // pés no chão (não balançam com o tronco)
        else { oy = -2 * q.bob; if (y < pernaY * 0.55) ox = 1; }                                                                                               // cabeça/tronco inclinados
      }
      if (z === 1) { if (c === 'K' && (vazio(x - 1, y) || vazio(x + 1, y) || vazio(x, y - 1) || vazio(x, y + 1))) continue; P.p(dx + x + ox, dy + y + oy, m.p[c]); continue; } // o contorno de fora vem do P.final
      if (c === 'K' && (vazio(x - 1, y) || vazio(x + 1, y) || vazio(x, y - 1) || vazio(x, y + 1))) continue; // contorno de fora fino: quem desenha é o P.final (1px)
      for (let a = 0; a < z; a++) for (let b = 0; b < z; b++) P.p(dx + x * z + a + ox, dy + y * z + b + oy, m.p[c]);
    }
    if (q.esp) faisca(P, dx + w * z / 2, dy + 4, m.efeito || '#ffe14a', 10, q, 9);
  }

  /* THOMAS ANDRE — gigante loiro, cabelo curto penteado, óculos escuros, camisa branca justa,
   * jaqueta/calça preta, punhos enormes. ★ (Golias): armadura dourada por cima, aura dourada. */
  function thomas_andre(P, q, v) {
    const b = q.bob, ev = v.evo, pele = '#f0c8a4', cab = '#e8c45a', camisa = '#f6f6f6', jaq = ev ? '#c9a227' : '#202028', calca = '#1c1c24', bota = '#101014', ouro = '#ffd54f';
    const hx = 33, hy = 23 + b;
    if (ev) for (let i = 0; i < 10; i++) P.p(12 + i * 4.5, 58 - ((i * 9 + q.f * 5) % 40), i % 2 ? ouro : '#fff3b0', 1);
    // braço de trás (enorme)
    P.li(24, 39 + b, 19, 48 + b, 8, jaq);
    P.el(18, 50 + b, 4, 4, pele);
    pernasCurtas(P, q, calca, bota, 7);
    // tronco largo: jaqueta aberta + camisa
    P.po([[20, 35 + b], [46, 35 + b], [44, 52], [22, 52]], jaq);
    P.po([[27, 36 + b], [39, 36 + b], [38, 51], [28, 51]], camisa);
    if (ev) { P.re(21, 36 + b, 6, 6, ouro).re(39, 36 + b, 6, 6, ouro); P.li(28, 44 + b, 38, 44 + b, 1, '#b8860b', { liso: true }); }
    P.el(20, 37 + b, 6, 5, jaq).el(46, 37 + b, 6, 5, jaq); // ombros enormes
    // pescoço grosso + cabeça
    P.re(29, 31 + b, 9, 5, pele);
    P.el(hx + 1, hy, 11, 10, pele);
    P.po([[hx - 11, hy - 1], [hx - 10, hy - 9], [hx - 2, hy - 13], [hx + 7, hy - 12], [hx + 12, hy - 7], [hx + 12, hy - 3], [hx + 8, hy - 6], [hx + 3, hy - 5], [hx - 2, hy - 6], [hx - 7, hy - 3]], cab);
    P.li(hx - 4, hy - 10, hx + 6, hy - 10, 1, '#fff0a0', { liso: true });
    P.el(hx - 5, hy + 1, 2, 2.5, tom(pele, 0.9));
    // óculos escuros
    P.re(hx + 1, hy, 13, 1, '#0c0c10', { liso: true });
    P.re(hx + 2, hy, 5, 4, '#0c0c10', { liso: true }).re(hx + 8, hy, 5, 4, '#0c0c10', { liso: true });
    P.p(hx + 3, hy + 1, '#7a7a90', 1).p(hx + 9, hy + 1, '#7a7a90', 1);
    P.re(hx + 5, hy + 8, 5, 1, tom(pele, 0.6), { liso: true }); // sorriso de lado
    P.p(hx + 10, hy + 7, tom(pele, 0.6), 1);
    // braço da frente: soco
    const hf = q.atk === 1 ? [40, 34] : q.atk === 2 ? [54, 40] : q.esp ? [48, 30] : [46, 48 + b];
    P.li(41, 39 + b, hf[0], hf[1], 8, jaq);
    P.el(hf[0] + 1, hf[1], 4.5, 4.5, pele);
    if (q.atk === 2) for (let i = 0; i < 5; i++) P.p(58 + (i % 2), 34 + i * 3, i % 2 ? '#ffffff' : ouro, 1);
    if (q.esp) faisca(P, hf[0] + 1, hf[1], ouro, 10, q, 8);
  }

  /* A SOMBRA — vilã da linha do tempo: manto preto esfumaçado com capuz, rosto vazio
   * com olhos brilhando, ampulheta rachada no peito, fumaça roxa. ★: olhos vermelhos e ampulheta em brasa. */
  function sombra(P, q, v) {
    const b = q.bob, ev = v.evo, manto = '#14081f', manto2 = '#24123a', olho = ev ? '#ff1744' : '#e040fb', fum = ev ? '#4a0d2a' : '#3a1d5e', vidro = ev ? '#ff6d6d' : '#b388ff';
    const hx = 33, hy = 22 + b, on = q.f % 4;
    // fumaça embaixo
    for (let i = 0; i < 5; i++) P.el(18 + i * 7, 58 - ((i + on) % 3), 5, 3, fum, { liso: true });
    // manto (sem pernas, flutua)
    P.po([[24, 32 + b], [42, 32 + b], [47, 58], [40, 55], [36, 59], [31, 55], [26, 59], [19, 57]], manto);
    P.po([[27, 34 + b], [39, 34 + b], [41, 52], [25, 52]], manto2);
    // braço de trás (manga)
    P.po([[25, 36 + b], [17, 47 + b], [21, 50 + b], [28, 42 + b]], manto);
    // capuz grande (cabeça)
    P.el(hx, hy, 13, 12, manto);
    P.po([[hx - 10, hy - 8], [hx - 4, hy - 17], [hx + 2, hy - 12]], manto); // ponta do capuz
    P.el(hx + 4, hy + 3, 8, 8, '#05010a', { liso: true }); // rosto vazio
    // olhos brilhando
    for (const ox of [hx + 1, hx + 7]) { P.re(ox, hy + 2, 3, 2, olho, { liso: true }); P.p(ox + 1, hy + 2, '#ffffff', 1); }
    if (q.esp || ev) for (let i = 0; i < 4; i++) P.p(hx + 2 + i * 2, hy + 6 + (i % 2), tom(olho, 0.6), 1);
    // ampulheta rachada no peito
    P.po([[30, 38 + b], [36, 38 + b], [33, 42 + b]], vidro).po([[30, 46 + b], [36, 46 + b], [33, 42 + b]], vidro);
    P.re(29, 37 + b, 8, 1, '#ffd54f', { liso: true }).re(29, 46 + b, 8, 1, '#ffd54f', { liso: true });
    P.p(32, 40 + b, '#ffffff', 1).p(34, 44 + b, '#1a0010', 1).p(33, 45 + b, '#1a0010', 1);
    // braço da frente (mão espectral)
    const hf = q.atk === 1 ? [43, 31] : q.atk === 2 ? [51, 41] : q.esp ? [47, 29] : [44, 46 + b];
    P.po([[38, 36 + b], [hf[0] - 2, hf[1] - 3], [hf[0] + 2, hf[1] + 3], [40, 43 + b]], manto);
    P.el(hf[0] + 1, hf[1], 2, 2, '#2a1a3a');
    if (q.atk === 2 || q.esp) faisca(P, hf[0] + 3, hf[1], olho, q.esp ? 12 : 6, q, q.esp ? 9 : 5);
    for (let i = 0; i < 4; i++) P.p(16 + ((i * 13 + on * 3) % 34), 30 - ((i * 7 + on * 4) % 20), olho, 1); // partículas
  }

  /* ESTILO 16/32-BIT (h2): cada desenho tem a tela do tamanho da própria anatomia (o dragão é bem maior que um humano).
   * Animação igual à do px: respira, avança no golpe, salta no especial, pernas alternam ao andar. Âncora = pés no meio. */
  const ESC_H2 = 0.35; // 1 pixel do desenho novo na tela (relativo ao quadro antigo de 64 desenhado pela metade)
  function quadroH2(m, q, paleta, contorno) {
    const g = m.g, w = g[0].length, H = g.length, M = 3;
    const W = w + M * 2 + 4, HH = H + M * 2 + 4, bx = M + 2, by = M + 2;
    const dx0 = (q.atk === 2 ? 2 : q.atk === 1 ? -1 : 0), dy0 = q.bob - (q.esp ? 2 : 0);
    const px = new Array(W * HH).fill(null);
    const vazio = (x, y) => y < 0 || y >= H || x < 0 || x >= w || g[y][x] === ' ';
    const anda = q.anim === 'andar', pernaY = anda ? H - Math.max(2, Math.ceil(H * 0.22)) : H, fw = q.f % 4;
    const passoL = [1, 0, -1, 0][fw], liftL = fw === 2 ? 1 : 0, liftR = fw === 0 ? 1 : 0;
    const cor = (c) => (paleta ? paleta(m.p[c]) : m.p[c]);
    for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
      const c = g[y][x];
      if (c === ' ') continue;
      if (c === 'K' && (vazio(x - 1, y) || vazio(x + 1, y) || vazio(x, y - 1) || vazio(x, y + 1))) continue;
      let ox = dx0, oy = dy0;
      if (anda) {
        if (y >= pernaY) { const esq = x < w / 2; ox = (esq ? passoL : -passoL); oy = -(esq ? liftL : liftR); }
        else { oy = -q.bob; if (y < pernaY * 0.5) ox += 1; }
      }
      const X = bx + x + ox, Y = by + y + oy;
      if (X >= 0 && Y >= 0 && X < W && Y < HH) px[Y * W + X] = cor(c);
    }
    const out = px.slice();
    for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) {
      if (px[y * W + x]) continue;
      const v = (a, b) => a >= 0 && b >= 0 && a < W && b < HH && px[b * W + a];
      if (v(x - 1, y) || v(x + 1, y) || v(x, y - 1) || v(x, y + 1)) out[y * W + x] = contorno;
    }
    const cv = document.createElement('canvas'); cv.width = W; cv.height = HH;
    const c = cv.getContext('2d'), img = c.createImageData(W, HH);
    for (let i = 0; i < W * HH; i++) { if (!out[i]) continue; const [r, gg, b] = rgb(out[i]); img.data.set([r, gg, b, 255], i * 4); }
    c.putImageData(img, 0, 0);
    if (q.esp) { const P = { p: (x, y, k) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), 1, 1); } }; faiscaSimples(c, bx + w / 2, by + 4, m.efeito || '#ffe14a', q); }
    cv._ax = bx + w / 2; cv._ay = by + H; cv._h2 = true;
    return cv;
  }
  function faiscaSimples(c, x, y, cor, q) {
    c.fillStyle = cor;
    for (let i = 0; i < 10; i++) { const a = i * 0.63 + (q.esp || 0), r = 4 + ((i * 7) % 9); c.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.7), 1, 1); }
  }

  /* ---------------- registro: id do personagem → desenho + variante ---------------- */
  const DESENHOS = { sung, igris, beru, tank, tusk, kaguya, kaido, yamamoto, thomas_andre, sombra, px };
  function qual(d) {
    if (!d) return null;
    const id = d.id, PX = AWL.SPRITES_PX || {};
    if (d.skinId && AWL.SKINS && AWL.SKINS[d.skin]) { // skin: o mesmo mapa com a paleta trocada
      const base = PX[d.id] || PX[d.id.replace(/_evo$/, '')];
      if (base && !PX[d.skinId]) PX[d.skinId] = { g: base.g, p: Object.assign({}, base.p, AWL.SKINS[d.skin].p), h2: base.h2, ret: base.ret, efeito: base.efeito };
      if (PX[d.skinId]) return { f: PX[d.skinId].h2 ? 'h2' : 'px', v: { chave: d.skinId, evo: /_evo/.test(d.id) } };
    }
    // pixel art feita à mão tem prioridade (sombra_<id> = invocação do Sung com a paleta escura)
    if (PX[id]) return { f: PX[id].h2 ? 'h2' : 'px', v: { chave: id, evo: /_evo$/.test(id) } }; // (sombra_igris etc. podem ter desenho próprio)
    const sbp = /^sombra_(.+)$/.exec(id); if (sbp && PX[sbp[1]]) return { f: PX[sbp[1]].h2 ? 'h2' : 'px', v: { chave: sbp[1], sombra: true } };
    const evp = /^(.+)_evo$/.exec(id); if (evp && PX[evp[1]]) return { f: PX[evp[1]].h2 ? 'h2' : 'px', v: { chave: evp[1], evo: true } };
    if (id === 'sung_jinwoo') return { f: 'sung', v: {} };
    if (id === 'sung_jinwoo_warlord') return { f: 'sung', v: { warlord: true } };
    const sb = /^sombra_(igris|tank|beru|tusk)$/.exec(id); if (sb) return { f: sb[1], v: { sombra: true } };
    const m = /^(igris|tank|beru|tusk|kaguya|kaido|yamamoto|thomas_andre|sombra)(_evo)?$/.exec(id); if (m) return { f: m[1], v: { evo: !!m[2] } };
    return null;
  }
  // versão SOMBRA (invocação): tudo mais escuro, cor de destaque própria preservada, contorno roxo
  const DESTAQUE = ['#e8283a', '#d3202b', '#ff6a1f', '#7fe3ff', '#9d8ccf', '#c03cff', '#ff8a1f', '#ffd54f', '#7c4dff', '#9c6bff', '#3f6b3a', '#8fd8ff'];
  const MEIO = ['#7a1520', '#4a0c14', '#e8283a', '#cfe6f3', '#9cc3dc'];
  const paletaSombra = (cor) => DESTAQUE.includes(cor) ? mistura(cor, '#1a1030', 0.3) : MEIO.includes(cor) ? mistura(cor, '#120c24', 0.4) : mistura(cor, '#120c24', 0.62);

  // retrato de quem tem um stand atrás (forma ascendida): recorte no rosto do personagem [x, y a partir do topo do desenho, tamanho]
  const RETRATO_PX = { howzer: [16, 4, 32], galand: [16, 3, 32], jotaro_evo: [18, 14, 30], dio_evo: [18, 14, 30], giorno_evo: [18, 14, 30], kira_evo: [18, 14, 30], diavolo_evo: [18, 14, 30], netero_evo: [18, 14, 30] };
  const cache = new Map();
  AWL.spritesHD = {
    S, AXH, AYH,
    tem: (d) => !!qual(d),
    /** tamanho na tela: o estilo novo (pixel grosso, z=2) enche o quadro todo, então sai um pouco menor pra ficar do tamanho do resto */
    fator(d) {
      const k = (d.skinId || d.id) + '|fator';
      if (!cache.has(k)) { const w = qual(d), m = w && w.f === 'px' && AWL.SPRITES_PX[w.v.chave]; cache.set(k, w && w.f === 'h2' ? 0.9 * ESC_H2 * 2 : m && m.z ? 0.72 : 0.9); }
      return cache.get(k);
    },
    quadro(d, anim, f, branco) {
      const k = (d.skinId || d.id) + '|' + anim + '|' + f + (branco ? '|b' : '');
      if (cache.has(k)) return cache.get(k);
      let cv;
      if (branco) {
        const o = this.quadro(d, anim, f, false);
        cv = document.createElement('canvas'); cv.width = o.width; cv.height = o.height;
        const c = cv.getContext('2d'); c.drawImage(o, 0, 0);
        c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fff'; c.fillRect(0, 0, o.width, o.height);
        if (o._h2) { cv._ax = o._ax; cv._ay = o._ay; cv._h2 = true; }
      } else if (qual(d).f === 'h2') {
        const w = qual(d);
        cv = quadroH2(AWL.SPRITES_PX[w.v.chave], pose(anim, f), w.v.sombra ? paletaSombra : null, w.v.sombra ? '#3d2a8c' : '#0d0716');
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
      const k = (d.skinId || d.id) + '|retrato';
      if (cache.has(k)) return cache.get(k);
      const w = qual(d), cv = document.createElement('canvas'); cv.width = 96; cv.height = 96;
      const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
      const fundo = w.f === 'h2' && !w.v.sombra ? ['#10101c', '#3a3a5a'] : w.v.sombra ? ['#0b0718', '#24164a'] : w.v.warlord ? ['#0d0622', '#3b1d7a'] : { igris: ['#1a0608', '#4a1018'], tank: ['#06121c', '#1d4a66'], beru: ['#0d0716', '#3b1d5e'], tusk: ['#0e1408', '#3a4a1a'], sung: ['#0a0a14', '#232a4a'], kaguya: ['#140c1e', '#4a3a6a'], kaido: ['#0a0e1c', '#2a3a6a'], yamamoto: ['#1a0600', '#6a2a08'], janemba: ['#1a0408', '#5a1020'], thomas_andre: ['#141008', '#5a4a1a'], sombra: ['#050208', '#2a0d3a'], px: ['#10101c', '#3a3a5a'] }[w.f];
      const g = c.createRadialGradient(48, 40, 6, 48, 48, 70); g.addColorStop(0, fundo[1]); g.addColorStop(1, fundo[0]);
      c.fillStyle = g; c.fillRect(0, 0, 96, 96);
      const pxm = w.f === 'px' && AWL.SPRITES_PX[w.v.chave], rx = pxm && !pxm.z && RETRATO_PX[w.v.chave.split('@')[0]], recorte = rx ? [rx[0], Math.max(0, 62 - pxm.g.length + rx[1]), rx[2]] : pxm ? (pxm.z ? [10, Math.max(0, 62 - pxm.g.length * pxm.z - 2), 44] : [16, Math.max(0, 62 - pxm.g.length - 1), 32]) : { sung: [10, 2], igris: [10, 2], beru: [14, 0], tank: [16, 10], tusk: [10, 2], kaguya: [10, 0], kaido: [10, 0], yamamoto: [10, 4], janemba: [8, 18], thomas_andre: [10, 2], sombra: [10, 2] }[w.f];
      if (w.f === 'h2') {
        const m = AWL.SPRITES_PX[w.v.chave], q0 = this.quadro(d, 'parado', 0, false), gw = m.g[0].length, gh = m.g.length;
        const r = m.ret || [Math.round(gw / 2 - gh * 0.21), 0, Math.round(gh * 0.42)], ox = q0._ax - gw / 2, oy = q0._ay - gh;
        c.drawImage(q0, ox + r[0] - 1, oy + r[1] - 1, r[2] + 2, r[2] + 2, 0, 0, 96, 96);
      } else c.drawImage(this.quadro(d, 'parado', 0, false), recorte[0], recorte[1], recorte[2] || 48, recorte[2] || 48, 0, 0, 96, 96);
      cache.set(k, cv);
      return cv;
    },
  };
})(window.AWL);
