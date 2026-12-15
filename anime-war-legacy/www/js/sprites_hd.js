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
      const recorte = { sung: [10, 2], igris: [10, 2], beru: [14, 0], tank: [16, 10], tusk: [10, 2] }[w.f];
      c.drawImage(this.quadro(d, 'parado', 0, false), recorte[0], recorte[1], 48, 48, 0, 0, 96, 96);
      cache.set(k, cv);
      return cv;
    },
  };
})(window.AWL);
