'use strict';
/* =====================================================================
 * sprites.js — desenho dos personagens.
 *
 * Se o personagem.json tiver "spritesheet", usa o PNG da pasta dele.
 * Senão desenha um boneco PLACEHOLDER em pixel art com as cores do
 * personagem (cabelo, roupa, acessórios), pose por pose.
 *
 * Formato do spritesheet no JSON (para os sprites definitivos):
 *   "spritesheet": { "arquivo": "sprite.png", "quadroL": 64, "quadroA": 80,
 *                    "ancoraX": 32, "ancoraY": 76,
 *                    "animacoes": { "parado": [0,1], "andar": [2,3,4,5], ... } }
 * Animações usadas: parado, andar, pulo, soco, soco2, soco3, chute,
 * socoAereo, chuteAereo, carga, solta, dano, caido, defesa, vitoria.
 * ===================================================================== */
(function (AWL) {
  const U = AWL.util;
  const QL = 64, QA = 84, AX = 32, AY = 80; // quadro e âncora (pés)
  const CONTORNO = '#0b0710';

  /* ---------- poses ----------
   * Ângulos em graus: 0 = para frente, 90 = para baixo, -90 = para cima, 180 = para trás.
   * bf/bt = braço da frente/de trás [ombro→cotovelo, cotovelo→mão]; pf/pt = pernas. */
  const P = (o) => Object.assign({ incl: 0, quadril: 0, cab: 0, bf: [60, -35], bt: [75, -15], pf: [78, 96], pt: [104, 88] }, o);
  const POSES = {
    parado: [P({}), P({ quadril: 1, bf: [62, -30], bt: [78, -10] })],
    andar: [
      P({ pf: [62, 92], pt: [118, 96] }), P({ pf: [84, 104], pt: [96, 84], quadril: -1 }),
      P({ pf: [116, 96], pt: [64, 92] }), P({ pf: [96, 84], pt: [84, 104], quadril: -1 }),
    ],
    pulo: [P({ pf: [30, 120], pt: [70, 140], bf: [20, -60], bt: [-30, -10], quadril: -2 })],
    soco: [P({ bf: [110, -150], incl: -1 }), P({ bf: [0, 0], incl: 3, bt: [100, 160] }), P({ bf: [30, -20], incl: 1 })],
    soco2: [P({ bt: [100, -150], incl: -1 }), P({ bt: [-2, -2], incl: 3, bf: [100, 150] }), P({ bt: [30, -20], incl: 1 })],
    soco3: [P({ bf: [100, 140], incl: -2, quadril: 2 }), P({ bf: [-60, -80], incl: 2, quadril: -2, pf: [80, 90] }), P({ bf: [-30, -40] })],
    chute: [P({ pf: [10, 100], incl: -1 }), P({ pf: [-4, -4], incl: -4, pt: [100, 90], bf: [140, 170], bt: [-40, 0] }), P({ pf: [40, 110] })],
    socoAereo: [P({ bf: [30, 30], incl: 2, pf: [40, 120], pt: [80, 140] })],
    chuteAereo: [P({ pf: [30, 30], pt: [80, 150], incl: -2, bf: [-20, -60], bt: [200, 160] })],
    carga: [P({ bf: [140, 170], bt: [150, 180], incl: -3, pf: [60, 100], pt: [120, 90] }), P({ bf: [145, 175], bt: [155, 185], incl: -3, quadril: 1, pf: [60, 100], pt: [120, 90] })],
    solta: [P({ bf: [0, 0], bt: [6, 2], incl: 3, pf: [60, 100], pt: [125, 95] })],
    dano: [P({ incl: -5, cab: -2, bf: [150, 190], bt: [210, 230], pf: [70, 100], pt: [115, 100] })],
    caido: [P({ incl: -5, bf: [150, 190], bt: [210, 230], pf: [80, 90], pt: [95, 85] })],
    defesa: [P({ bf: [30, -95], bt: [20, -100], incl: -1 })],
    vitoria: [P({ bf: [-80, -95], bt: [80, 60] }), P({ bf: [-85, -100], bt: [80, 60], quadril: 1 })],
    // golpes de espada (estilos espada/arma usam estes no lugar do soco)
    corte: [P({ bf: [-110, -140], incl: -2 }), P({ bf: [20, 40], incl: 4, bt: [100, 150] }), P({ bf: [50, 70], incl: 2 })],
    corte2: [P({ bf: [140, 170], incl: -1 }), P({ bf: [-20, -10], incl: 3 }), P({ bf: [10, -10] })],
  };
  const ARMA = { espada: 1, arma: 1 };
  function poseDe(d, anim, f) {
    let nome = anim;
    if (ARMA[d.estilo]) { if (anim === 'soco' || anim === 'soco3') nome = 'corte'; else if (anim === 'soco2') nome = 'corte2'; }
    const lista = POSES[nome] || POSES.parado;
    return lista[f % lista.length];
  }
  AWL.QUADROS = Object.fromEntries(Object.keys(POSES).map((k) => [k, POSES[k].length]));

  /* ---------- primitivas pixel ---------- */
  function linha(c, x1, y1, x2, y2, esp, cor) {
    c.fillStyle = cor;
    const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 2));
    for (let i = 0; i <= n; i++) {
      const x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n;
      c.fillRect(Math.round(x - esp / 2), Math.round(y - esp / 2), esp, esp);
    }
  }
  function poli(c, pts, cor) {
    c.fillStyle = cor; c.beginPath(); c.moveTo(Math.round(pts[0][0]), Math.round(pts[0][1]));
    for (let i = 1; i < pts.length; i++) c.lineTo(Math.round(pts[i][0]), Math.round(pts[i][1]));
    c.closePath(); c.fill();
  }
  const ret = (c, x, y, w, h, cor) => { c.fillStyle = cor; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const rad = (g) => g * Math.PI / 180;
  const ponta = (x, y, ang, comp) => [x + Math.cos(rad(ang)) * comp, y + Math.sin(rad(ang)) * comp];

  /* ---------- boneco placeholder ---------- */
  function desenharBoneco(c, d, pose) {
    const a = d.aparencia || {};
    const s = a.escala || 1;
    const tem = (x) => (a.acessorios || []).includes(x);
    const pele = a.pele || '#f3c9a4';
    const roupa = a.roupa || '#888';
    const calca = a.calca || roupa;
    const manga = a.camisa || roupa;
    const mangaLonga = a.mangaLonga != null ? a.mangaLonga : (d.anime === 'bleach' && roupa === '#151515') || tem('armadura') && d.anime === 'naruto';
    const antebraco = tem('braco_diablo') ? '#3b0d0d' : mangaLonga ? roupa : pele;
    const esc = (cor) => U.tom(cor, 0.72);

    const quadrilY = AY - Math.round(19 * s) + pose.quadril;
    const qx = AX;
    const ombroY = quadrilY - Math.round(14 * s);
    const ox = qx + pose.incl;
    const cabX = ox + 1 + (pose.cab || 0), cabY = ombroY - Math.round(5 * s);
    const coxa = 10 * s, canela = 10 * s, braco = 7 * s, ante = 7 * s;
    const espP = Math.max(3, Math.round(4 * s)), espB = Math.max(2, Math.round(3 * s));

    // perna: devolve a posição do pé
    const perna = (base, ang, cor, sap) => {
      const [jx, jy] = ponta(base[0], base[1], ang[0], coxa);
      const [px, py] = ponta(jx, jy, ang[1], canela);
      linha(c, base[0], base[1], jx, jy, espP, cor);
      linha(c, jx, jy, px, py, espP - 1, cor);
      ret(c, px - 2, py - 1, 5, 3, sap);
    };
    const bracoF = (base, ang, corM, corA, frente) => {
      const [cx, cy] = ponta(base[0], base[1], ang[0], braco);
      const [mx, my] = ponta(cx, cy, ang[1], ante);
      linha(c, base[0], base[1], cx, cy, espB, corM);
      linha(c, cx, cy, mx, my, espB, corA);
      ret(c, mx - 2, my - 2, 4, 4, frente ? pele : esc(pele)); // punho
      return [mx, my, ang[1]];
    };

    // capa atrás de tudo
    if (tem('capa_branca')) poli(c, [[ox - 5 * s, ombroY], [ox + 3 * s, ombroY], [qx + 2, quadrilY + 11 * s], [qx - 10 * s, quadrilY + 12 * s]], '#f1f1f1');
    if (tem('cabaca')) { ret(c, ox - 9 * s, ombroY - 4, 7 * s, 9 * s, '#c8a46a'); ret(c, ox - 8 * s, ombroY + 5 * s, 9 * s, 9 * s, '#c8a46a'); }
    if (tem('cachecol')) linha(c, ox, ombroY, ox - 10 * s, ombroY + 8, 3, '#e8e8f0');

    // braço e perna de trás (mais escuros)
    const bt = bracoF([ox - 2, ombroY + 1], pose.bt, esc(manga), esc(antebraco), false);
    perna([qx - 2, quadrilY], pose.pt, esc(calca), esc(a.sapato || '#333'));
    // tronco
    const lo = 5 * s, lq = 4 * s;
    poli(c, [[ox - lo, ombroY], [ox + lo, ombroY], [qx + lq, quadrilY + 1], [qx - lq, quadrilY + 1]], roupa);
    if (a.camisa && a.camisa !== roupa) poli(c, [[ox - 2, ombroY], [ox + 3, ombroY], [ox + 0.5, ombroY + 5]], a.camisa);
    if (d.anime === 'onepiece' && (d.id === 'luffy' || d.id === 'ace')) ret(c, ox - 1, ombroY + 1, 3, 7 * s, d.id === 'ace' ? pele : U.tom(roupa, 0.8));
    ret(c, qx - lq - 0.5, quadrilY - 2, lq * 2 + 1, 2, a.faixa || '#222'); // faixa/cinto
    if (tem('armadura')) { ret(c, ox - lo - 2, ombroY - 1, 5, 4, '#f3f3f3'); ret(c, ox + lo - 3, ombroY - 1, 5, 4, '#f3f3f3'); ret(c, ox - lo + 1, ombroY + 3, lo * 2 - 2, 3, '#f3f3f3'); }
    if (tem('colar')) for (let i = -3; i <= 3; i += 2) ret(c, ox + i, ombroY + 2 + Math.abs(i) * 0.3, 2, 2, '#d32f2f');
    // perna da frente
    perna([qx + 1, quadrilY], pose.pf, calca, a.sapato || '#333');
    // cabeça
    const hw = Math.round(9 * s), hh = Math.round(9 * s);
    const hx = Math.round(cabX - hw / 2), hy = Math.round(cabY - hh);
    ret(c, hx, hy, hw, hh, pele);
    ret(c, hx + 1, hy + hh, hw - 3, 1, pele); // queixo
    // olhos (olhando para a frente)
    const olhoY = hy + Math.round(hh * 0.45);
    ret(c, hx + hw - 3, olhoY, 1, 2, '#111');
    ret(c, hx + hw - 6, olhoY, 1, 2, '#111');
    if (tem('terceiro_olho')) ret(c, hx + hw - 4, hy + 1, 1, 1, '#c62828');
    if (tem('bigodes')) { ret(c, hx + hw - 3, olhoY + 3, 2, 1, '#5a3a20'); ret(c, hx + hw - 7, olhoY + 3, 2, 1, '#5a3a20'); }
    if (tem('cicatriz')) ret(c, hx + hw - 4, olhoY + 3, 2, 1, '#b71c1c');
    if (tem('mascara')) ret(c, hx + 2, olhoY + 2, hw - 2, hh - (olhoY + 2 - hy) + 1, '#1e2a3a');
    if (tem('scouter')) ret(c, hx + hw - 4, olhoY - 1, 4, 3, '#4caf50');
    if (tem('oculos')) { ret(c, hx + hw - 4, olhoY - 1, 3, 1, '#cfd8dc'); }
    if (tem('nariz')) ret(c, hx + hw, olhoY + 2, 4, 1, pele);
    if (tem('bigode')) { ret(c, hx + hw - 8, olhoY + 3, 9, 2, '#f5f5f5'); ret(c, hx + hw - 9, olhoY + 1, 2, 3, '#f5f5f5'); ret(c, hx + hw, olhoY + 1, 2, 3, '#f5f5f5'); }
    if (tem('brincos')) ret(c, hx + 2, olhoY + 3, 1, 2, '#ffd54f');
    desenharCabelo(c, d, a, hx, hy, hw, hh, s);
    if (tem('bandana_testa')) { ret(c, hx - 1, hy + 2, hw + 2, 2, '#1e2a3a'); ret(c, hx + hw - 5, hy + 2, 4, 2, '#b0bec5'); }
    // braço da frente por último (e a arma na mão)
    const bf = bracoF([ox + 2, ombroY + 1], pose.bf, manga, antebraco, true);
    desenharArma(c, d, a, bf, tem);
    void bt;
  }

  function desenharArma(c, d, a, mao, tem) {
    const [mx, my, ang] = mao;
    if (tem('espada')) { const [ex, ey] = ponta(mx, my, ang - 10, 17); linha(c, mx, my, ex, ey, 2, '#e8eef5'); ret(c, mx - 1, my - 1, 3, 3, '#ffd54f'); }
    if (tem('espada_grande')) { const [ex, ey] = ponta(mx, my, ang - 10, 21); linha(c, mx, my, ex, ey, 4, '#1a1a1a'); linha(c, mx, my, ex, ey, 1, '#9e9e9e'); }
    if (tem('bastao')) { const [ex, ey] = ponta(mx, my, ang - 10, 15); const [bx, by] = ponta(mx, my, ang + 170, 6); linha(c, bx, by, ex, ey, 2, '#64b5f6'); }
    if (tem('bisento')) { const [ex, ey] = ponta(mx, my, ang - 15, 24); const [bx, by] = ponta(mx, my, ang + 165, 10); linha(c, bx, by, ex, ey, 2, '#6d4c41'); const [lx, ly] = ponta(ex, ey, ang - 15, 7); linha(c, ex, ey, lx, ly, 4, '#cfd8dc'); }
  }

  function desenharCabelo(c, d, a, x, y, w, h, s) {
    const cc = a.corCabelo || '#222';
    const cs = U.tom(cc === '#000' ? '#333333' : cc, 1.25);
    const r = (xx, yy, ww, hh, cor = cc) => ret(c, xx, yy, ww, hh, cor);
    switch (a.cabelo) {
      case 'careca': if (d.id === 'kuririn') for (let i = 0; i < 3; i++) r(x + w - 3 - i * 2, y + 1, 1, 1, '#555'); break;
      case 'espetado': // espetos para cima e para trás
        r(x - 1, y - 2, w + 2, 4);
        poli(c, [[x - 1, y + 2], [x - 6, y - 3], [x + 1, y - 2]], cc); poli(c, [[x, y - 1], [x - 3, y - 8], [x + 4, y - 2]], cc);
        poli(c, [[x + 3, y - 2], [x + 4, y - 10], [x + 7, y - 2]], cc); poli(c, [[x + 6, y - 2], [x + 10, y - 7], [x + w, y]], cc);
        poli(c, [[x - 1, y + 2], [x - 5, y + 6], [x + 1, y + 5]], cc); r(x + w - 2, y + 1, 2, 2); r(x + 2, y, 2, 2, cs);
        break;
      case 'espetado_alto': // chama alta (estilo Vegeta)
        poli(c, [[x - 1, y + 2], [x + 1, y - 14], [x + 4, y - 6], [x + 6, y - 15], [x + 8, y - 5], [x + w + 1, y + 1]], cc);
        r(x - 1, y + 1, 2, 4); r(x + 2, y - 4, 2, 2, cs);
        break;
      case 'espetado_tras':
        r(x - 1, y - 2, w + 2, 4); poli(c, [[x, y], [x - 8, y - 2], [x - 2, y + 4]], cc); poli(c, [[x, y - 1], [x - 7, y - 7], [x + 3, y - 2]], cc);
        r(x + w - 3, y + 1, 3, 4); r(x + 1, y - 1, 2, 1, cs);
        break;
      case 'arrepiado':
        r(x - 1, y - 2, w + 2, 4);
        for (let i = 0; i < 5; i++) poli(c, [[x - 1 + i * 2.3, y - 1], [x + i * 2.3 - 2 + (i % 2) * 3, y - 6 - (i % 2) * 2], [x + 2 + i * 2.3, y - 1]], cc);
        poli(c, [[x - 1, y], [x - 5, y + 3], [x, y + 4]], cc); r(x + w - 2, y + 1, 2, 3);
        break;
      case 'curto': r(x - 1, y - 2, w + 2, 4); r(x - 1, y + 1, 3, 4); r(x + 2, y - 2, 3, 1, cs); break;
      case 'cuia': r(x - 1, y - 2, w + 2, 5); r(x - 1, y + 2, 2, 5); r(x + w - 1, y + 2, 2, 2); r(x + 2, y - 2, 3, 1, cs); break;
      case 'rabo': r(x - 1, y - 2, w + 2, 4); r(x - 1, y + 1, 2, 3); poli(c, [[x, y - 1], [x - 5, y - 6], [x - 3, y - 3], [x - 7, y - 4], [x + 1, y + 1]], cc); break;
      case 'longo': r(x - 1, y - 2, w + 2, 4); r(x - 2, y + 1, 4, h + 3); r(x + w - 2, y + 1, 2, 2); r(x + 2, y - 2, 3, 1, cs); break;
      case 'longo_volumoso': poli(c, [[x - 2, y - 3], [x + w + 1, y - 2], [x + w, y + 3], [x + 3, y + 2], [x + 1, y + h + 14], [x - 8, y + h + 10], [x - 6, y + 4]], cc); r(x + 3, y - 2, 3, 1, cs); break;
      case 'liso': r(x - 1, y - 2, w + 2, 4); r(x - 1, y + 1, 3, h - 2); r(x + w - 3, y + 1, 3, 3); r(x + 2, y - 2, 3, 1, cs); break;
      case 'franja': r(x - 1, y - 2, w + 2, 4); r(x - 1, y + 1, 3, 5); r(x + w - 4, y + 1, 4, 5); break;
      case 'penteado_tras': r(x - 1, y - 2, w + 1, 3); r(x - 2, y, 3, 5); r(x + w - 3, y + 1, 1, 4); break;
      case 'cacheado':
        for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) r(x - 2 + i * 3, y - 3 + j * 3 - (i % 2), 4, 4);
        r(x - 2, y + 2, 3, 4);
        break;
      case 'turbante': r(x - 1, y - 4, w + 2, 6, cc); r(x + 1, y - 3, w - 2, 1, '#cfcfcf'); r(x + 2, y - 6, 1, 2, a.pele); r(x + 5, y - 7, 1, 3, a.pele); break;
      case 'chapeu_palha':
        r(x - 1, y - 1, w + 2, 3, '#1b1b1b'); r(x - 1, y + 2, 2, 3, '#1b1b1b');
        r(x - 4, y - 1, w + 8, 2, '#f2d16b'); r(x, y - 5, w, 4, '#f2d16b'); r(x, y - 2, w, 1, '#d32f2f');
        break;
      case 'chapeu':
        r(x - 1, y, 2, 4, cc); r(x - 4, y - 1, w + 8, 2, '#ef6c00'); r(x, y - 6, w, 5, '#ef6c00'); r(x + 2, y - 2, w - 4, 1, '#4e342e');
        break;
      case 'chapeu_rena':
        r(x, y - 7, w, 6, cc); r(x - 2, y - 2, w + 4, 2, cc); r(x + 3, y - 5, 3, 1, '#f5f5f5'); r(x + 4, y - 6, 1, 3, '#f5f5f5');
        linha(c, x - 1, y - 6, x - 4, y - 11, 1, '#8d6e63'); linha(c, x + w, y - 6, x + w + 3, y - 11, 1, '#8d6e63');
        break;
      case 'chapeu_pele': r(x - 1, y - 6, w + 2, 7, '#f3f3f3'); r(x + 1, y - 4, 2, 1, '#6d4c41'); r(x + 5, y - 3, 2, 1, '#6d4c41'); r(x - 1, y + 1, 2, 3, '#1b1b1b'); break;
      case 'bandana_cabeca': r(x - 1, y - 3, w + 2, 4, '#1b1b1b'); poli(c, [[x - 1, y - 2], [x - 6, y + 2], [x - 1, y + 1]], '#1b1b1b'); break;
      case 'quepe': r(x - 1, y - 4, w + 2, 4, '#f5f5f5'); r(x - 1, y - 1, w + 3, 1, '#1e3a8a'); break;
      case 'mascara_hollow': r(x - 1, y - 1, w + 2, h, '#f3f3f3'); r(x + w - 4, y + 3, 2, 2, '#111'); r(x + w - 7, y + 3, 2, 2, '#111'); r(x + 2, y + h - 3, w - 3, 1, '#111'); break;
      default: r(x - 1, y - 2, w + 2, 4);
    }
  }

  /* ---------- cache de quadros ---------- */
  const cache = new Map();
  const imagens = new Map(); // spritesheets carregados
  function folha(d) {
    if (!d.spritesheet) return null;
    let img = imagens.get(d.id);
    if (!img) {
      img = new Image(); img.src = d.pasta + d.spritesheet.arquivo; imagens.set(d.id, img);
      img.onerror = () => { img.falhou = true; };
    }
    return img.complete && img.naturalWidth && !img.falhou ? img : null;
  }

  function quadro(d, anim, f, branco) {
    const chave = d.id + '|' + anim + '|' + f + (branco ? '|b' : '');
    let q = cache.get(chave);
    if (q) return q;
    q = document.createElement('canvas'); q.width = QL; q.height = QA;
    const c = q.getContext('2d');
    if (branco) {
      c.drawImage(quadro(d, anim, f, false), 0, 0);
      c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fff'; c.fillRect(0, 0, QL, QA);
    } else {
      const tmp = document.createElement('canvas'); tmp.width = QL; tmp.height = QA;
      const t = tmp.getContext('2d');
      if (anim === 'caido') { // deitado: o boneco de "dano" girado 90°
        const base = document.createElement('canvas'); base.width = QL; base.height = QA;
        desenharBoneco(base.getContext('2d'), d, POSES.caido[0]);
        t.translate(AX + 22, AY - 2); t.rotate(-Math.PI / 2); t.drawImage(base, -AX, -AY + 6); t.setTransform(1, 0, 0, 1, 0, 0);
      } else desenharBoneco(t, d, poseDe(d, anim, f));
      // contorno escuro de 1 pixel (silhueta deslocada)
      const sil = document.createElement('canvas'); sil.width = QL; sil.height = QA;
      const sc = sil.getContext('2d'); sc.drawImage(tmp, 0, 0); sc.globalCompositeOperation = 'source-in'; sc.fillStyle = CONTORNO; sc.fillRect(0, 0, QL, QA);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.drawImage(sil, dx, dy);
      c.drawImage(tmp, 0, 0);
    }
    cache.set(chave, q);
    return q;
  }

  AWL.sprites = {
    QL, QA, AX, AY,
    quadros(d, anim) {
      const ss = d.spritesheet;
      if (ss && ss.animacoes && ss.animacoes[anim]) return ss.animacoes[anim].length;
      return AWL.QUADROS[anim] || 1;
    },
    /** desenha o personagem com os pés em (x, y); lado 1 = olhando para a direita */
    desenhar(ctx, d, anim, f, x, y, lado, op = {}) {
      const img = folha(d);
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      if (lado < 0) ctx.scale(-1, 1);
      if (op.alfa != null) ctx.globalAlpha = op.alfa;
      if (img) {
        const ss = d.spritesheet, lista = ss.animacoes[anim] || ss.animacoes.parado || [0];
        const i = lista[f % lista.length], col = Math.floor(img.naturalWidth / ss.quadroL);
        ctx.drawImage(img, (i % col) * ss.quadroL, Math.floor(i / col) * ss.quadroA, ss.quadroL, ss.quadroA, -ss.ancoraX, -ss.ancoraY, ss.quadroL, ss.quadroA);
        if (op.branco) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8; ctx.drawImage(img, (i % col) * ss.quadroL, Math.floor(i / col) * ss.quadroA, ss.quadroL, ss.quadroA, -ss.ancoraX, -ss.ancoraY, ss.quadroL, ss.quadroA); }
      } else {
        ctx.drawImage(quadro(d, anim, f, !!op.branco), -AX, -AY);
      }
      ctx.restore();
    },
    /** retrato (cabeça e ombros) num canvas novo, ampliado */
    retrato(d, tam = 48) {
      const c = document.createElement('canvas'); c.width = tam; c.height = tam;
      const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      const s = (d.aparencia && d.aparencia.escala) || 1;
      const topo = AY - Math.round(44 * s) - 12;
      const lado = 28;
      x.drawImage(quadro(d, 'parado', 0, false), AX - lado / 2, topo, lado, lado, 0, 0, tam, tam);
      return c;
    },
    retratoURL(d, tam = 48) {
      const k = 'url|' + d.id + '|' + tam;
      if (!cache.has(k)) { try { cache.set(k, this.retrato(d, tam).toDataURL()); } catch (e) { cache.set(k, ''); } }
      return cache.get(k);
    },
  };
})(window.AWL);
