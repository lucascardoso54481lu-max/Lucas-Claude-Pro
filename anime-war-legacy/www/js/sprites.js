'use strict';
/* =====================================================================
 * sprites.js — personagens em pixel art CHIBI (cabeça grande).
 *
 * Se o personagem.json tiver "spritesheet", usa o PNG da pasta dele.
 * Senão desenha um PLACEHOLDER detalhado com a aparência do JSON:
 * cabelo (formato e cor), roupa com sombra, olhos de anime, acessórios
 * e arma. Cada personagem tem silhueta e paleta próprias.
 *
 * Formato do spritesheet no JSON (para os sprites definitivos):
 *   "spritesheet": { "arquivo": "sprite.png", "quadroL": 32, "quadroA": 36,
 *                    "ancoraX": 16, "ancoraY": 33,
 *                    "animacoes": { "parado": [0,1], "ataque": [2,3], "especial": [4,5], "andar": [6,7,8,9] } }
 *   "retrato": "retrato.png"   (opcional; senão usa a cabeça do sprite)
 * Animações: parado (2 quadros), ataque (2), especial (2), andar (4, inimigos).
 * ===================================================================== */
(function (AWL) {
  const U = AWL.util;
  const QL = 32, QA = 36, AX = 16, AY = 33;
  const CONTORNO = '#140c1c';
  AWL.QUADROS = { parado: 2, ataque: 2, especial: 2, andar: 4 };

  let c = null; // contexto atual de desenho
  const px = (x, y, w = 1, h = 1, cor) => { if (cor) c.fillStyle = cor; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const linha = (x1, y1, x2, y2, cor, esp = 1) => {
    c.fillStyle = cor;
    const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1)));
    for (let i = 0; i <= n; i++) c.fillRect(Math.round(x1 + (x2 - x1) * i / n - (esp - 1) / 2), Math.round(y1 + (y2 - y1) * i / n - (esp - 1) / 2), esp, esp);
  };
  const tri = (pts, cor) => { c.fillStyle = cor; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) c.lineTo(p[0], p[1]); c.closePath(); c.fill(); };
  const claro = (cor, k = 1.28) => U.tom(cor === '#000' ? '#222222' : cor, k);
  const escuro = (cor, k = 0.72) => U.tom(cor === '#000' ? '#111111' : cor, k);

  /* ------------------------------------------------------------------
   * desenha o boneco chibi olhando para a DIREITA
   * anim: parado | ataque | especial | andar ; f = quadro
   * ------------------------------------------------------------------ */
  function boneco(d, anim, f) {
    const a = d.aparencia || {};
    const tem = (x) => (a.acessorios || []).includes(x);
    const pele = a.pele || '#f3c9a4', roupa = a.roupa || '#888', calca = a.calca || roupa;
    const manga = a.camisa || roupa;
    const s = a.escala || 1;
    const cx = AX;
    const extra = Math.round((s - 1) * 10);           // personagens grandes têm o corpo mais alto
    const bob = (anim === 'parado' && f === 1) || (anim === 'andar' && f % 2) ? 1 : 0;
    const peY = AY;                                    // chão
    const quadril = peY - 5 - Math.max(0, extra >> 1);
    const ombro = quadril - 8 - extra + bob;
    const hy = ombro - 13, hx = cx - 7, hw = 14, hh = 13; // cabeça
    const larg = s > 1.1 ? 6 : s < 0.85 ? 4 : 5;        // meia-largura do tronco

    // ---- atrás de tudo ----
    if (tem('capa_branca')) { const cp = a.capa || '#ececec'; px(cx - larg - 2, ombro, larg * 2 + 3, quadril - ombro + 5, cp); px(cx - larg - 2, ombro, 2, quadril - ombro + 5, a.capa ? '#000' : '#c9c9c9'); }
    if (tem('cabaca')) { px(cx - 9, ombro - 3, 6, 5, '#c8a46a'); px(cx - 10, ombro + 2, 8, 8, '#c8a46a'); px(cx - 10, ombro + 2, 2, 8, '#a8844a'); px(cx - 8, ombro + 1, 4, 1, '#8b5a2b'); }
    if (['longo', 'longo_volumoso'].includes(a.cabelo)) { // cabelo comprido cai nas costas
      const cc = a.corCabelo || '#222';
      const comp = a.cabelo === 'longo_volumoso' ? 16 : 11;
      px(hx - 1, hy + 4, hw + 1, comp, escuro(cc, 0.85)); px(hx - 2, hy + 6, 3, comp - 2, escuro(cc, 0.7));
      if (a.cabelo === 'longo_volumoso') px(hx - 4, hy + 4, 4, comp, escuro(cc, 0.75));
    }

    // ---- pernas ----
    const passo = anim === 'andar' ? [0, 1, 0, -1][f % 4] : 0;
    const perna = (x, dy, cor) => { px(x, quadril, 3, peY - quadril - 1 + dy, cor); px(x - (x > cx ? 0 : 1), peY - 2 + dy, 4, 2, a.sapato || '#333'); };
    perna(cx - 4, -passo, escuro(calca, 0.85));
    perna(cx + 1, passo, calca);

    // ---- braço de trás ----
    const ataque = anim === 'ataque', esp = anim === 'especial';
    if (esp) { px(cx - larg - 2, ombro - 6, 2, 7, escuro(manga)); px(cx - larg - 2, ombro - 8, 3, 2, escuro(pele, 0.85)); }
    else { px(cx - larg - 2, ombro + 1, 2, 5, escuro(manga)); px(cx - larg - 2, ombro + 6, 2, 2, escuro(pele, 0.85)); }

    // ---- tronco ----
    px(cx - larg, ombro, larg * 2, quadril - ombro + 1, roupa);
    px(cx + larg - 2, ombro, 2, quadril - ombro + 1, escuro(roupa, 0.8));   // sombra
    px(cx - larg, ombro, 1, quadril - ombro, claro(roupa, 1.18));            // luz
    if (a.camisa && a.camisa !== roupa) { px(cx - 2, ombro, 4, 2, a.camisa); px(cx - 1, ombro + 2, 2, 1, a.camisa); }
    if (d.id === 'ace' || d.id === 'luffy') px(cx - 1, ombro, 2, quadril - ombro - 1, d.id === 'ace' ? pele : escuro(roupa, 0.85));
    if (tem('armadura')) { px(cx - larg, ombro + 1, larg * 2, 3, '#f4f4f4'); px(cx - larg - 2, ombro - 1, 3, 3, '#f4f4f4'); px(cx + larg - 1, ombro - 1, 3, 3, '#f4f4f4'); px(cx - larg, ombro + 3, larg * 2, 1, '#c9c9c9'); }
    px(cx - larg, quadril - 1, larg * 2, 1, a.faixa || '#222');                // faixa
    if (tem('colar')) for (let i = -3; i <= 2; i += 2) px(cx + i, ombro + 1, 1, 1, '#e53935');
    if (tem('cachecol')) { px(cx - larg, ombro - 1, larg * 2, 2, '#eef0f5'); px(cx - larg - 3, ombro, 3, 4, '#d9dde6'); }

    // ---- cabeça ----
    px(hx + 1, hy, hw - 2, hh, pele); px(hx, hy + 1, hw, hh - 2, pele);
    px(hx, hy + hh - 4, 3, 3, escuro(pele, 0.9));                             // sombra da bochecha de trás
    px(hx + 3, hy + hh, hw - 6, 1, escuro(pele, 0.8));                        // pescoço
    // olhos de anime (3/4, olhando para a direita)
    const oy = hy + 6;
    const olho = (x, w) => { px(x, oy, w, 3, a.olhos || '#1b1430'); px(x, oy, 1, 1, '#ffffff'); px(x, oy + 3, w, 1, escuro(pele, 0.85)); };
    if (a.cabelo !== 'mascara_hollow') {
      olho(hx + 9, 3); olho(hx + 4, 2);
      px(hx + 8, hy + 10, 2, 1, '#8d4a3a');                                    // boca
      if (anim === 'especial' || anim === 'ataque' && f === 1) px(hx + 8, hy + 10, 2, 2, '#5d1a1a');
      px(hx + 10, hy + 9, 2, 1, U.tom(pele, 0.92));                            // bochecha
    }
    if (tem('terceiro_olho')) px(hx + 7, hy + 3, 2, 2, '#c62828');
    if (tem('bigodes')) { linha(hx + 10, hy + 9, hx + 13, hy + 9, '#5a3a20'); linha(hx + 2, hy + 9, hx + 5, hy + 9, '#5a3a20'); }
    if (tem('cicatriz')) px(hx + 9, hy + 9, 3, 1, '#b71c1c');
    if (tem('mascara')) { px(hx + 1, hy + 9, hw - 1, 4, '#26324a'); px(hx + 1, hy + 9, hw - 1, 1, '#33415e'); }
    if (tem('scouter')) { px(hx + 9, oy - 1, 5, 4, 'rgba(76,175,80,0.85)'); px(hx + 13, oy - 2, 1, 6, '#9e9e9e'); }
    if (tem('oculos')) { px(hx + 8, oy - 1, 5, 1, '#cfd8dc'); px(hx + 3, oy - 1, 4, 1, '#cfd8dc'); }
    if (tem('oculos_escuros')) { px(hx + 3, oy, 10, 2, '#111'); px(hx + 9, oy, 1, 1, '#90caf9'); }
    if (tem('nariz')) { px(hx + hw - 1, hy + 8, 4, 1, pele); px(hx + hw + 2, hy + 8, 1, 1, escuro(pele)); }
    if (tem('bigode')) { px(hx + 4, hy + 9, 9, 1, '#fafafa'); px(hx + 3, hy + 7, 1, 3, '#fafafa'); px(hx + 13, hy + 7, 1, 3, '#fafafa'); }
    if (tem('brincos')) px(hx + 2, hy + 9, 1, 2, '#ffd54f');
    cabelo(d, a, hx, hy, hw, hh);
    if (tem('barba_longa')) { px(hx + 3, hy + 10, 9, 5, '#eeeeee'); px(hx + 5, hy + 15, 5, 4, '#e0e0e0'); px(hx + 6, hy + 19, 3, 2, '#d6d6d6'); }
    if (tem('chifres')) { const cc = a.corChifre || '#f5f5f5'; px(hx + 1, hy - 3, 2, 4, cc); px(hx, hy - 5, 2, 2, cc); px(hx + hw - 3, hy - 3, 2, 4, cc); px(hx + hw - 2, hy - 5, 2, 2, cc); }
    if (tem('fumaca')) { for (let i = 0; i < 6; i++) px(cx - 8 + i * 3, peY - 2 - (i % 3), 3, 3, 'rgba(10,0,20,0.75)'); }
    if (tem('bandana_testa')) { px(hx - 1, hy + 3, hw + 2, 2, '#26324a'); px(hx + 6, hy + 3, 5, 2, '#b0bec5'); px(hx + 7, hy + 3, 3, 1, '#eceff1'); px(hx - 3, hy + 4, 2, 3, '#26324a'); }

    // ---- braço da frente e arma ----
    const corA = tem('braco_diablo') ? '#4a0e0e' : tem('bracos_grandes') ? '#42a5f5' : manga;
    let mao;
    if (esp) { px(cx + larg, ombro - 6, 2, 7, corA); mao = [cx + larg, ombro - 8]; px(mao[0], mao[1], 3, 2, pele); }
    else if (ataque && f === 1) { px(cx + larg, ombro + 1, 6, 2, corA); mao = [cx + larg + 6, ombro + 1]; px(mao[0], mao[1] - 1, 3, 3, pele); }
    else if (ataque) { px(cx + larg - 1, ombro - 3, 2, 4, corA); mao = [cx + larg - 1, ombro - 5]; px(mao[0], mao[1], 2, 2, pele); }
    else { px(cx + larg, ombro + 1, 2, 5, corA); mao = [cx + larg, ombro + 6]; px(mao[0], mao[1], 2, 2, pele); }
    if (tem('bracos_grandes')) { px(cx + larg - 1, ombro + 2, 4, 4, '#42a5f5'); px(cx + larg, ombro + 3, 1, 1, '#fff'); }
    if (tem('bandana_braco')) px(cx + larg, ombro + 2, 2, 1, '#212121');
    arma(a, tem, mao, anim, f);
    if (tem('capsula')) { px(mao[0] + 1, mao[1] - 2, 3, 3, '#f5f5f5'); px(mao[0] + 1, mao[1] - 1, 3, 1, '#ec407a'); }
    if (esp) { c.globalAlpha = 0.7; px(mao[0] - 1, mao[1] - 3, 4, 3, '#fff59d'); px(cx - larg - 3, ombro - 11, 4, 3, '#fff59d'); c.globalAlpha = 1; }
  }

  function arma(a, tem, mao, anim, f) {
    const [mx, my] = mao;
    const ang = anim === 'ataque' ? (f === 0 ? -120 : -5) : anim === 'especial' ? -90 : 55;
    const r = (g) => g * Math.PI / 180;
    const ponta = (comp, g = ang) => [mx + Math.cos(r(g)) * comp, my + Math.sin(r(g)) * comp];
    if (tem('espada')) { const [ex, ey] = ponta(13); linha(mx, my, ex, ey, '#e8eef5'); linha(mx + 1, my, ex + 1, ey, '#9fb3c8'); px(mx - 1, my - 1, 3, 3, '#ffd54f'); }
    if (tem('espada_grande')) { const [ex, ey] = ponta(15); linha(mx, my, ex, ey, '#1a1a1a', 3); linha(mx, my, ex, ey, '#757575', 1); px(mx - 1, my - 1, 3, 3, '#c62828'); }
    if (tem('bastao')) { const [ex, ey] = ponta(10); const [bx, by] = ponta(5, ang + 180); linha(bx, by, ex, ey, '#64b5f6', 2); }
    if (tem('bisento')) { const [ex, ey] = ponta(17, ang - 10); const [bx, by] = ponta(7, ang + 170); linha(bx, by, ex, ey, '#6d4c41', 2); const [lx, ly] = ponta(23, ang - 10); linha(ex, ey, lx, ly, '#e0e0e0', 3); }
  }

  /* cabelo (e chapéus) — cada formato muda a silhueta */
  function cabelo(d, a, x, y, w, h) {
    const cc = a.corCabelo || '#222';
    const L = claro(cc), E = escuro(cc);
    const r = (xx, yy, ww, hh, cor = cc) => px(xx, yy, ww, hh, cor);
    const topo = () => { r(x - 1, y - 2, w + 2, 5); r(x + 1, y - 3, w - 2, 1); r(x + 2, y - 2, 4, 1, L); };
    const franjas = (cols) => { for (const [cx, alt] of cols) r(x + cx, y + 2, 2, alt); };
    const espetos = (lista, cor = cc) => { for (const p of lista) tri(p, cor); };
    switch (a.cabelo) {
      case 'careca':
        r(x + 3, y, 5, 1, claro(a.pele || '#f3c9a4', 1.12));
        if (d.id === 'kuririn') for (let i = 0; i < 3; i++) r(x + 5 + i * 2, y + 1, 1, 1, '#6d4c41');
        break;
      case 'espetado':
        topo();
        espetos([[[x - 1, y + 1], [x - 6, y - 5], [x + 3, y - 2]], [[x + 1, y - 2], [x - 1, y - 9], [x + 6, y - 3]], [[x + 5, y - 3], [x + 6, y - 11], [x + 10, y - 3]],
          [[x + 9, y - 2], [x + 14, y - 8], [x + w + 1, y]], [[x - 1, y + 3], [x - 6, y + 4], [x, y + 6]]]);
        franjas([[3, 3], [7, 2], [10, 3]]); r(x + 6, y - 6, 2, 3, L); r(x + w - 1, y + 2, 2, 5);
        break;
      case 'espetado_alto':
        tri([[x - 1, y + 3], [x, y - 13], [x + 4, y - 6], [x + 7, y - 16], [x + 10, y - 6], [x + 13, y - 12], [x + w + 1, y + 3]], cc);
        r(x + 5, y - 9, 2, 6, L); franjas([[2, 2], [11, 2]]); r(x - 1, y + 1, 2, 5);
        break;
      case 'espetado_tras':
        topo(); espetos([[[x, y], [x - 9, y - 3], [x + 2, y + 5]], [[x + 1, y - 2], [x - 7, y - 9], [x + 6, y - 2]], [[x + 3, y + 3], [x - 7, y + 5], [x + 1, y + 8]]], E);
        franjas([[8, 4], [11, 5]]); r(x + w - 1, y + 2, 2, 7); r(x + 3, y - 2, 3, 1, L);
        break;
      case 'arrepiado':
        topo();
        for (let i = 0; i < 6; i++) tri([[x - 1 + i * 2.6, y - 1], [x + i * 2.6 - 1 + (i % 2) * 3, y - 7 - (i % 2) * 2], [x + 2 + i * 2.6, y - 1]], i % 2 ? cc : L);
        franjas([[2, 3], [6, 4], [10, 3]]); r(x - 2, y + 1, 2, 4); r(x + w, y + 1, 2, 4);
        break;
      case 'curto': topo(); franjas([[2, 2], [6, 3], [10, 2]]); r(x - 1, y + 2, 2, 5); r(x + w - 1, y + 2, 2, 3); break;
      case 'curto_volumoso': topo(); r(x - 3, y - 1, w + 6, 6); r(x - 3, y + 5, 4, 5); r(x + w - 1, y + 5, 4, 4); r(x - 1, y - 3, 6, 1, L); franjas([[4, 3], [8, 2]]); break;
      case 'cuia': r(x - 1, y - 3, w + 2, 7); r(x - 1, y + 4, 2, 5); r(x + w - 1, y + 4, 2, 3); r(x + 2, y - 3, 6, 1, L); r(x - 1, y + 3, w + 2, 1, E); break;
      case 'rabo': topo(); franjas([[3, 2], [9, 3]]); tri([[x, y - 1], [x - 7, y - 7], [x - 4, y - 2], [x - 9, y - 2], [x + 1, y + 2]], cc); r(x - 1, y + 2, 2, 4); break;
      case 'longo': topo(); franjas([[2, 4], [5, 2], [9, 3], [12, 5]]); r(x - 2, y + 1, 3, 10); r(x + w - 1, y + 1, 2, 8); break;
      case 'longo_volumoso': topo(); r(x - 3, y - 4, w + 5, 5); franjas([[1, 5], [5, 3], [9, 4], [12, 6]]); r(x - 4, y, 4, 12); r(x + 2, y - 4, 4, 1, L); break;
      case 'liso': topo(); franjas([[2, 3], [5, 4], [8, 3], [11, 4]]); r(x - 1, y + 1, 2, 8); r(x + w - 1, y + 1, 2, 7); break;
      case 'franja': topo(); r(x + 7, y + 1, 6, 5); r(x + 9, y + 6, 3, 2, cc); franjas([[2, 2]]); r(x - 1, y + 1, 2, 6); break;
      case 'penteado_tras': r(x - 1, y - 2, w + 1, 4); r(x + 1, y - 3, w - 3, 1, L); r(x - 2, y, 3, 6); r(x + 10, y + 2, 1, 4, cc); break;
      case 'topete': r(x - 1, y - 1, w + 2, 3); tri([[x + 2, y - 1], [x + 8, y - 9], [x + w + 4, y - 6], [x + w, y]], cc); r(x + 7, y - 6, 4, 2, L); break;
      case 'cacheado':
        for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { r(x - 2 + i * 3.4, y - 4 + j * 3 - (i % 2), 4, 4, (i + j) % 2 ? cc : L); }
        r(x - 2, y + 2, 3, 5); r(x + w - 1, y + 2, 3, 4);
        break;
      case 'turbante':
        r(x - 1, y - 4, w + 2, 7, '#f5f5f5'); r(x - 1, y + 2, w + 2, 1, '#d6d6d6'); r(x + 4, y - 4, 7, 2, '#ffffff'); r(x + 5, y - 2, 2, 2, '#bdbdbd');
        r(x + 3, y - 7, 1, 3, a.pele); r(x + 9, y - 8, 1, 4, a.pele); r(x - 2, y + 4, 2, 3, a.pele);
        break;
      case 'chapeu_palha':
        r(x - 1, y, w + 2, 3, '#1b1b1b'); franjas([[3, 2], [9, 3]]); r(x - 1, y + 2, 2, 4, '#1b1b1b');
        r(x - 5, y - 1, w + 10, 2, '#f2d16b'); r(x - 5, y, w + 10, 1, '#c9a646'); r(x, y - 6, w, 5, '#f2d16b'); r(x, y - 3, w, 2, '#d32f2f'); r(x + 2, y - 6, 4, 1, '#fff3c4');
        break;
      case 'chapeu':
        r(x - 1, y + 1, 2, 4, '#1b1b1b'); franjas([[4, 2], [10, 2]]);
        r(x - 5, y - 1, w + 10, 2, '#ef6c00'); r(x, y - 7, w, 6, '#ef6c00'); r(x, y - 3, w, 1, '#4e342e'); r(x + 2, y - 7, 4, 1, '#ffa040');
        r(x + 3, y - 5, 2, 2, '#ffd54f');
        break;
      case 'chapeu_rena':
        r(x - 2, y - 1, w + 4, 3, cc); r(x, y - 8, w, 7, cc); r(x + 2, y - 8, 4, 1, L);
        r(x + 5, y - 6, 4, 1, '#fafafa'); r(x + 6, y - 7, 2, 3, '#fafafa');
        linha(x - 1, y - 6, x - 5, y - 12, '#8d6e63'); linha(x - 3, y - 9, x - 6, y - 9, '#8d6e63');
        linha(x + w, y - 6, x + w + 4, y - 12, '#8d6e63'); linha(x + w + 2, y - 9, x + w + 5, y - 9, '#8d6e63');
        break;
      case 'chapeu_pele': r(x - 1, y - 6, w + 2, 8, '#f3f3f3'); r(x - 1, y + 1, w + 2, 1, '#d9d9d9'); r(x + 2, y - 4, 2, 2, '#6d4c41'); r(x + 7, y - 3, 2, 2, '#6d4c41'); r(x + 11, y - 5, 2, 2, '#6d4c41'); r(x - 1, y + 2, 2, 4, '#1b1b1b'); break;
      case 'bandana_cabeca': r(x - 1, y - 3, w + 2, 5, '#212121'); r(x + 1, y - 3, 5, 1, '#424242'); tri([[x - 1, y - 2], [x - 7, y + 3], [x - 1, y + 2]], '#212121'); break;
      case 'quepe': r(x - 1, y - 5, w + 2, 5, '#fafafa'); r(x - 1, y - 1, w + 4, 2, '#1e3a8a'); r(x + 5, y - 4, 3, 2, '#fdd835'); r(x - 1, y + 1, 2, 3, cc); break;
      case 'mascara_hollow':
        r(x, y - 1, w, h - 1, '#f3f3f3'); r(x, y + h - 3, w, 1, '#cfcfcf');
        r(x + 3, y + 4, 3, 3, '#111'); r(x + 8, y + 4, 3, 3, '#111'); r(x + 3, y + 9, 8, 1, '#111');
        for (let i = 0; i < 4; i++) r(x + 4 + i * 2, y + 9, 1, 2, '#f3f3f3');
        r(x + 1, y - 3, 2, 3, '#f3f3f3'); r(x + w - 3, y - 3, 2, 3, '#f3f3f3');
        break;
      default: topo();
    }
  }

  /* ---------- cache de quadros ---------- */
  const cache = new Map();
  const imagens = new Map();
  function img(d, arq) {
    if (!arq) return null;
    const k = d.id + '|' + arq;
    let im = imagens.get(k);
    if (!im) { im = new Image(); im.onerror = () => { im.falhou = true; }; im.src = d.pasta + arq; imagens.set(k, im); }
    return im.complete && im.naturalWidth && !im.falhou ? im : null;
  }
  function quadro(d, anim, f, branco) {
    const chave = d.id + '|' + anim + '|' + f + (branco ? '|b' : '');
    let q = cache.get(chave);
    if (q) return q;
    q = document.createElement('canvas'); q.width = QL; q.height = QA;
    const qc = q.getContext('2d');
    if (branco) {
      qc.drawImage(quadro(d, anim, f, false), 0, 0);
      qc.globalCompositeOperation = 'source-in'; qc.fillStyle = '#fff'; qc.fillRect(0, 0, QL, QA);
    } else {
      const tmp = document.createElement('canvas'); tmp.width = QL; tmp.height = QA;
      c = tmp.getContext('2d');
      boneco(d, anim, f);
      const sil = document.createElement('canvas'); sil.width = QL; sil.height = QA;
      const sc = sil.getContext('2d'); sc.drawImage(tmp, 0, 0); sc.globalCompositeOperation = 'source-in'; sc.fillStyle = CONTORNO; sc.fillRect(0, 0, QL, QA);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) qc.drawImage(sil, dx, dy);
      qc.drawImage(tmp, 0, 0);
    }
    cache.set(chave, q);
    return q;
  }

  /* versão SOMBRA de qualquer quadro (Exército das Sombras): escuro, contorno roxo e olhos claros viram azul */
  const tintas = new WeakMap();
  function tingir(q) {
    if (tintas.has(q)) return tintas.get(q);
    const w = q.width, h = q.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const c2 = cv.getContext('2d'), sil = document.createElement('canvas'); sil.width = w; sil.height = h;
    const sc = sil.getContext('2d'); sc.drawImage(q, 0, 0); sc.globalCompositeOperation = 'source-in'; sc.fillStyle = '#7c4dff'; sc.fillRect(0, 0, w, h);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c2.drawImage(sil, dx, dy);
    c2.drawImage(q, 0, 0);
    const img = c2.getImageData(0, 0, w, h), p = img.data;
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue;
      const r = p[i], g = p[i + 1], b = p[i + 2], lum = (r + g + b) / 3;
      if (r === 124 && g === 77 && b === 255) continue; // contorno roxo
      if (lum > 215) { p[i] = 143; p[i + 1] = 216; p[i + 2] = 255; continue; } // brilhos → azul
      p[i] = 14 + lum * 0.12; p[i + 1] = 8 + lum * 0.08; p[i + 2] = 30 + lum * 0.22;
    }
    c2.putImageData(img, 0, 0);
    tintas.set(q, cv);
    return cv;
  }

  AWL.sprites = {
    QL, QA, AX, AY,
    quadros(d, anim) {
      const ss = d.spritesheet;
      if (ss && ss.animacoes && ss.animacoes[anim]) return ss.animacoes[anim].length;
      return AWL.QUADROS[anim] || 1;
    },
    /** desenha com os pés em (x, y); lado 1 = olhando para a direita; escala opcional */
    desenhar(ctx, d, anim, f, x, y, lado = 1, op = {}) {
      const folha = d.spritesheet ? img(d, d.spritesheet.arquivo) : null;
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      if (op.escala && op.escala !== 1) ctx.scale(op.escala, op.escala);
      if (op.rot) { const ry = (op.rotY || 12) / (op.escala || 1); ctx.translate(0, -ry); ctx.rotate(op.rot); ctx.translate(0, ry); } // giro em torno do meio do corpo (animação de combate)
      if ((op.sx && op.sx !== 1) || (op.sy && op.sy !== 1)) ctx.scale(op.sx || 1, op.sy || 1); // squash & stretch com os pés no chão
      if (lado < 0) ctx.scale(-1, 1);
      if (op.inclina) ctx.transform(1, 0, -op.inclina, 1, 0, 0); // corrida: o corpo inclina pra frente (os pés ficam no lugar)
      if (op.alfa != null) ctx.globalAlpha = op.alfa;
      if (folha) {
        const ss = d.spritesheet, lista = ss.animacoes[anim] || ss.animacoes.parado || [0];
        const i = lista[f % lista.length], col = Math.max(1, Math.floor(folha.naturalWidth / ss.quadroL));
        ctx.drawImage(folha, (i % col) * ss.quadroL, Math.floor(i / col) * ss.quadroA, ss.quadroL, ss.quadroA, -ss.ancoraX, -ss.ancoraY, ss.quadroL, ss.quadroA);
        if (op.branco) { ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(folha, (i % col) * ss.quadroL, Math.floor(i / col) * ss.quadroA, ss.quadroL, ss.quadroA, -ss.ancoraX, -ss.ancoraY, ss.quadroL, ss.quadroA); }
      } else if (AWL.spritesHD && AWL.spritesHD.tem(d)) { // arte 64x64 desenhada pela metade (o canvas roda em 2x)
        const fr = f % (AWL.QUADROS[anim] || 1), H = AWL.spritesHD, q = H.quadro(d, anim, fr, !!op.branco);
        const fz = H.fator(d) / 2;
        if (q._h2) ctx.drawImage(op.sombra ? tingir(q) : q, -q._ax * fz, -q._ay * fz, q.width * fz, q.height * fz);
        else ctx.drawImage(op.sombra ? tingir(q) : q, -H.AXH * fz, -H.AYH * fz, H.S * fz, H.S * fz);
      } else {
        const fr = f % (AWL.QUADROS[anim] || 1), q = quadro(d, anim, fr, !!op.branco);
        ctx.drawImage(op.sombra ? tingir(q) : q, -AX, -AY);
      }
      ctx.restore();
    },
    /** retrato (cabeça) num canvas novo */
    retrato(d, tam = 48) {
      const cv = document.createElement('canvas'); cv.width = tam; cv.height = tam;
      const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
      const r = d.retrato ? img(d, d.retrato) : null;
      if (r) { x.drawImage(r, 0, 0, tam, tam); return cv; }
      if (AWL.spritesHD && AWL.spritesHD.tem(d)) { x.drawImage(AWL.spritesHD.retrato(d), 0, 0, tam, tam); return cv; }
      const s = (d.aparencia && d.aparencia.escala) || 1;
      const topo = AY - 26 - Math.round((s - 1) * 14);
      x.drawImage(quadro(d, 'parado', 0, false), AX - 11, topo - 2, 22, 22, 0, 0, tam, tam);
      return cv;
    },
    retratoURL(d, tam = 48) {
      const k = 'url|' + (d.skinId || d.id) + '|' + tam;
      if (!cache.has(k)) { try { cache.set(k, this.retrato(d, tam).toDataURL()); } catch (e) { cache.set(k, ''); } }
      return cache.get(k);
    },
  };
})(window.AWL);
