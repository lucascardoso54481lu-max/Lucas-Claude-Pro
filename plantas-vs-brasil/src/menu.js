  /* ================= MENU 3.1: QUINTAL, MAPA DE AVENTURAS E FUMAÇA =================
     O menu principal é o quintal: o carrinho de pamonha leva ao Modo Arraial (os minigames),
     a porteira leva ao mapa de aventuras, as placas cuidam do som e dos créditos e o livro
     é o Almanaque. O mapa de aventuras troca os cartões de capítulo por quatro lugares de
     verdade ligados por um caminho de terra. Toda troca de tela passa por uma fumaça branca
     desenhada à mão. Os cenários parados ficam numa tela guardada (camada de fundo); a cada
     quadro só se desenham os objetos que mexem. */

  function ez(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function ezSai(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return 1 - (1 - x) * (1 - x) * (1 - x); }
  function molaM(t, f, a) { return t < 0 ? 0 : Math.exp(-t * (a || 6)) * Math.sin(t * (f || 30)); }
  function garantirArte() { if (!arteIniciada) iniciarArte(ctx); }

  // telinhas guardadas do menu (refeitas quando a resolução muda ou as fontes chegam)
  var cacheMenu = {};
  function limparCacheMenu() { cacheMenu = {}; ui.fundoTitulo = null; ui.fundoAventura = null; }
  function telaMenu(chave, w, h, fn) {
    var k = escalaReal(), c = cacheMenu[chave];
    if (c && c.kf === k) return c;
    garantirArte();
    var b0 = ARTE.boil; ARTE.boil = 0;
    try { c = telaFora(w, h, k, fn); } finally { ARTE.boil = b0; }
    c.altMundo = h;
    return (cacheMenu[chave] = c);
  }
  function por(c, x, y) { ctx.drawImage(c, x, y, c.larguraMundo, c.altMundo); }

  // pintura rápida com a caixa de ferramentas da arte nova
  function pint(p, cor, sombra, luz, s, lw, o) {
    var op = { cor: cor, sombra: sombra, luz: luz, s: s || 1, linha: lw == null ? 2.4 : lw };
    if (o) for (var q in o) op[q] = o[q];
    ARTE.pintar(ctx, p, op);
  }
  function bolhaM(x, y, rx, ry, s, irr) { return ARTE.bolha(x, y, rx, ry, 12, irr == null ? 0.07 : irr, s); }
  function retM(x, y, w, h) { return ARTE.reto([x, y, x + w, y, x + w, y + h, x, y + h], 22); }

  /* ---------------- hover suave e animação do toque ---------------- */
  var menuHov = {}, menuT = null, acaoMenu = null;
  function passoMenu(t) { var d = menuT == null ? 0 : Math.max(0, Math.min(0.1, t - menuT)); menuT = t; return d; }
  function alvoMenu(id, x, y, w, h, acao, dtm) {
    var on = !ui.fumaca && !ui.dialogo && !ui.adm && sobre(x, y, w, h);
    var v = menuHov[id] || 0;
    v += ((on ? 1 : 0) - v) * Math.min(1, dtm * 9);
    if (Math.abs(v) < 0.002) v = 0;
    menuHov[id] = v;
    if (on && !menuHov[id + ':on']) menuHov[id + ':t'] = ui.tempo; // o "pulinho" de quando o cursor chega
    menuHov[id + ':on'] = on;
    registrar(x, y, w, h, acao, { semSom: true });
    return v;
  }
  function entrouHa(id) { return menuHov[id + ':t'] == null ? 99 : ui.tempo - menuHov[id + ':t']; }
  function tocou(id) { acaoMenu = { id: id, t0: ui.tempo }; }
  function desdeToque(id) { return acaoMenu && acaoMenu.id === id ? ui.tempo - acaoMenu.t0 : -1; }

  // etiqueta de papel perto do objeto (só com mouse: no celular o próprio objeto já diz o que é)
  function etiqueta(txt, x, y, alfa, sub) {
    if (alfa < 0.04) return;
    ctx.save(); ctx.globalAlpha *= Math.min(1, alfa * 1.4);
    ctx.font = '900 19px ' + FONTE;
    var w = Math.max(ctx.measureText(txt).width, sub ? (ctx.font = '800 15px ' + FONTE, ctx.measureText(sub).width) : 0) + 30, h = sub ? 54 : 36;
    x = Math.max(VX0 + w / 2 + 6, Math.min(VX0 + VW - w / 2 - 6, x));
    var sobe = (1 - alfa) * 8;
    ctx.translate(x, y + sobe);
    caixa(-w / 2 + 3, -h + 4, w, h, 10, 'rgba(40,25,10,0.25)');
    caixa(-w / 2, -h, w, h, 10, '#fff6dc', CONT, 2.5);
    ctx.beginPath(); ctx.moveTo(-8, -1); ctx.lineTo(0, 9); ctx.lineTo(8, -1); ctx.closePath(); ctx.fillStyle = '#fff6dc'; ctx.fill();
    ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(0, 9); ctx.lineTo(8, 0); ctx.stroke();
    texto(txt, 0, sub ? -h + 18 : -h / 2, 19, '#3b2416', { fonte: FONTE, peso: '900' });
    if (sub) texto(sub, 0, -h + 39, 15, '#7a4b22', { fonte: FONTE, peso: '800' });
    ctx.restore();
  }

  /* ================= FUMAÇA BRANCA (transição) =================
     1) o objeto anima e a câmera chega perto; 2) nuvenzinhas nascem perto do objeto e a
     frente da fumaça se espalha até cobrir tudo; 3) a tela troca por trás da fumaça;
     4) as nuvens encolhem e sobem, do centro para as beiradas, revelando o lugar novo. */
  var FUM = { cobre: 0.82, segura: 0.12, revela: 0.72 };
  function pufe(g, R, s) {
    // nuvem de pufes redondos: contorno de nanquim azulado, barriga sombreada e luz no alto
    var bolas = [[0, 0, 0.6]];
    for (var i = 0; i < 7; i++) {
      var a = i / 7 * TAU + semente(s, i) * 0.5, d = 0.42 + semente(s, i + 9) * 0.1;
      bolas.push([Math.cos(a) * d, Math.sin(a) * d * 0.82, 0.38 + semente(s, i + 19) * 0.14]);
    }
    function caminhoBolas(dx, dy, k) {
      g.beginPath();
      for (var j = 0; j < bolas.length; j++) { var b = bolas[j]; g.moveTo((b[0] + dx) * R + b[2] * R * k, (b[1] + dy) * R); g.arc((b[0] + dx) * R, (b[1] + dy) * R, b[2] * R * k, 0, TAU); }
    }
    caminhoBolas(0, 0, 1);
    g.lineJoin = 'round'; g.strokeStyle = 'rgba(78,92,128,0.6)'; g.lineWidth = R * 0.07; g.stroke();
    g.fillStyle = '#e3eaf3'; g.fill();
    g.save(); g.clip();
    caminhoBolas(-0.07, -0.09, 0.93); g.fillStyle = '#ffffff'; g.fill();
    g.restore();
    // risquinhos de desenho animado (os "cachos" da fumaça)
    g.strokeStyle = 'rgba(120,135,170,0.45)'; g.lineWidth = R * 0.035; g.lineCap = 'round';
    for (var c = 1; c < 4; c++) { var b = bolas[c * 2]; g.beginPath(); g.arc(b[0] * R * 0.8, b[1] * R * 0.8 + R * 0.05, b[2] * R * 0.5, 0.2 * Math.PI, 0.75 * Math.PI); g.stroke(); }
  }
  function spritePufe(v) {
    return telaMenu('pufe' + v, 240, 220, function () { ctx.translate(120, 112); pufe(ctx, 100, 7 + v * 13); });
  }
  // desenho que mexe "em dois": refeito só 8 a 12 vezes por segundo (como desenho animado
  // feito à mão) numa telinha reaproveitada; nos outros quadros só é copiado
  var quadrosMenu = {};
  function emDois(id, w, h, ox, oy, passo, fn) {
    var k = escalaReal(), q = quadrosMenu[id];
    if (!q || q.k !== k) { q = quadrosMenu[id] = { c: document.createElement('canvas'), k: k, passo: null }; q.c.width = Math.ceil(w * k); q.c.height = Math.ceil(h * k); }
    if (q.passo !== passo) {
      q.passo = passo;
      var g = q.c.getContext('2d'), antes = ctx;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, q.c.width, q.c.height);
      g.setTransform(k, 0, 0, k, ox * k, oy * k);
      ctx = g;
      try { fn(); } finally { ctx = antes; }
    }
    ctx.drawImage(q.c, -ox, -oy, w, h);
  }
  function transicao(fx, fy, acao, o) {
    if (ui.fumaca) return;
    o = o || {};
    var f = { x: fx, y: fy, acao: acao, t: 0, espera: o.espera == null ? 0.45 : o.espera, zoom: o.zoom || 1.45, trocou: false, tTroca: 0, pufes: [] };
    f.inicio = f.espera * 0.6;
    f.tCobre = f.inicio + FUM.cobre;
    // grade de pufes (com folga) cobrindo a parte visível; cada um nasce quando a frente chega nele
    var x0 = VX0 - 40, x1 = VX0 + VW + 40, pw = 170, ph = 128, dmax = 1, i = 0, r, c;
    for (r = 0; r * ph < H + 120; r++) for (c = 0; x0 + c * pw - (r % 2 ? pw / 2 : 0) < x1 + pw; c++) {
      var px0 = x0 + c * pw - (r % 2 ? pw / 2 : 0) + (semente(r, c, 3) - 0.5) * 30, py0 = -30 + r * ph + (semente(r, c, 4) - 0.5) * 24;
      var d = Math.hypot(px0 - fx, py0 - fy);
      dmax = Math.max(dmax, d);
      f.pufes.push({ x: px0, y: py0, r: 1.2 + semente(r, c, 5) * 0.3, v: i++ % 3, d: d, rot: (semente(r, c, 6) - 0.5) * 0.8, dc: Math.hypot(px0 - W / 2, py0 - H / 2) });
    }
    for (i = 0; i < f.pufes.length; i++) f.pufes[i].atraso = 0.06 + f.pufes[i].d / dmax * 0.42;
    // estouro perto do objeto: nuvens menores que saem primeiro
    for (i = 0; i < 7; i++) {
      var a = i / 7 * TAU;
      f.pufes.push({ x: fx + Math.cos(a) * 40, y: fy + Math.sin(a) * 30, r: 0.55 + semente(i, 8) * 0.3, v: i % 3, d: 0, atraso: i * 0.02, rot: a, dc: Math.hypot(fx - W / 2, fy - H / 2), voa: a });
    }
    ui.fumaca = f;
    Som.tocar('fumaca');
  }
  function atualizarFumaca(dt) {
    var f = ui.fumaca;
    if (!f) return;
    f.t += dt;
    if (!f.trocou && f.t >= f.tCobre) {
      f.trocou = true; f.tTroca = f.t;
      menuHov = {}; acaoMenu = null;
      try { f.acao(); } catch (e) { if (window.console) console.error(e); }
    }
    if (f.trocou && f.t >= f.tTroca + FUM.segura + FUM.revela) ui.fumaca = null;
  }
  // câmera da transição: chega perto do objeto antes da troca; depois a tela nova "pousa"
  function cameraFumaca() {
    var f = ui.fumaca;
    if (!f || RM) return null;
    if (!f.trocou) return { z: 1 + (f.zoom - 1) * ez(f.t / f.tCobre), x: f.x, y: f.y };
    var u = (f.t - f.tTroca) / (FUM.segura + FUM.revela);
    return { z: 1 + 0.05 * (1 - ez(u)), x: W / 2, y: H / 2 };
  }
  function fumacaCobriu() {
    var f = ui.fumaca;
    return !!f && f.trocou && f.t - f.tTroca < FUM.segura;
  }
  // a fumaça é pintada numa tela de 0,6× e esticada de uma vez (são dezenas de nuvens grandes
  // umas por cima das outras: na resolução cheia isso pesava em celular fraco)
  var telaFumaca = null, Q_FUMACA = 0.5;
  function desenharFumaca() {
    var f = ui.fumaca;
    if (!f) return;
    var lw = VW + 40, lh = H + 40, cw = Math.ceil(lw * Q_FUMACA), ch = Math.ceil(lh * Q_FUMACA);
    if (!telaFumaca) telaFumaca = document.createElement('canvas');
    if (telaFumaca.width !== cw || telaFumaca.height !== ch) { telaFumaca.width = cw; telaFumaca.height = ch; }
    var g = telaFumaca.getContext('2d'), antes = ctx;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch);
    g.setTransform(Q_FUMACA, 0, 0, Q_FUMACA, (20 - VX0) * Q_FUMACA, 20 * Q_FUMACA);
    ctx = g;
    try { pintarFumaca(f); } finally { ctx = antes; }
    ctx.drawImage(telaFumaca, VX0 - 20, -20, lw, lh);
  }
  function pintarFumaca(f) {
    var i, p, s, cobrindo = !f.trocou, u = cobrindo ? f.t - f.inicio : f.t - f.tTroca - FUM.segura;
    if (cobrindo && u <= 0) return;
    // por baixo de tudo, um branco que só aparece quando a fumaça já cobriu quase tudo
    var fundoBranco = cobrindo ? ez((u - (FUM.cobre - 0.12)) / 0.12) : 1 - ez(u / 0.1);
    if (fundoBranco > 0) { ctx.fillStyle = 'rgba(250,252,255,' + fundoBranco.toFixed(3) + ')'; ctx.fillRect(VX0 - 10, -10, VW + 20, H + 20); }
    var sp = [spritePufe(0), spritePufe(1), spritePufe(2)], tt = ui.tempo;
    for (i = 0; i < f.pufes.length; i++) {
      p = f.pufes[i];
      var dx = 0, dy = 0;
      if (cobrindo) {
        var k = (u - p.atraso) / 0.36;
        if (k <= 0) continue;
        // cresce com um pulinho no fim (como desenho animado)
        s = k >= 1 ? 1 : ezSai(k) * (1 + 0.12 * Math.sin(k * Math.PI));
        if (p.voa != null) { dx = Math.cos(p.voa) * 60 * ezSai(k); dy = Math.sin(p.voa) * 45 * ezSai(k); }
      } else {
        var kr = (u - p.dc / 900 * 0.3) / 0.38;
        if (kr >= 1) continue;
        s = kr <= 0 ? 1 : 1 - ez(kr);
        var sai = kr <= 0 ? 0 : ez(kr);
        dy = -50 * sai; dx = (p.x - W / 2) * 0.12 * sai;
      }
      if (s <= 0.01) continue;
      // sem girar (imagem reta é bem mais barata); a variedade vem das 3 nuvens e do tamanho
      var R = p.r * s * (1 + (RM ? 0 : Math.sin(tt * 4 + i * 1.7) * 0.03));
      ctx.drawImage(sp[p.v], p.x + dx - 120 * R, p.y + dy - 112 * R, 240 * R, 220 * R);
    }
  }

  /* ================= QUINTAL (menu principal) ================= */
  var POS = {
    porteira: { x: 600, chao: 472, esq: 484, dir: 716, topo: 362 },
    carrinho: { x: 232, y: 604, s: 2.1 },
    vendedor: { x: 336, y: 606, s: 0.9 },
    panela: { x: 258, y: 494 },
    poste: { x: 1041 },
    livro: { lomba: 1012, base: 588, w: 128, h: 164 }
  };
  // um coqueiro pintado à mão (tronco no fundo; folhas balançam numa telinha)
  function troncoCoqueiro(x, y, alt, s) {
    var p = [];
    for (var i = 0; i <= 8; i++) { var f = i / 8; p.push(x - 11 + Math.sin(f * 2.2) * 26 * f + f * 8, y - f * alt); }
    for (i = 8; i >= 0; i--) { var f2 = i / 8; p.push(x + 11 + Math.sin(f2 * 2.2) * 26 * f2 - f2 * 4, y - f2 * alt); }
    pint(p, '#a87445', '#7a4f2a', '#d39a64', s, 2.6);
    for (i = 1; i < 12; i++) { var f3 = i / 12, cx = x + Math.sin(f3 * 2.2) * 26 * f3 + f3 * 2; ARTE.risco(ctx, [cx - 10, y - f3 * alt + 3, cx, y - f3 * alt - 1, cx + 9, y - f3 * alt + 3], 1.6, 'rgba(80,45,20,0.6)', 0.4, s + i); }
  }
  function folhasCoqueiro(s, lado) {
    var angs = lado ? [-2.75, -2.2, -1.55, -0.95, -0.35, 0.25] : [-3.05, -1.25, 0.05, 0.55];
    for (var i = 0; i < angs.length; i++) {
      var a = angs[i], L2 = lado ? 135 : 120, ca = Math.cos(a), sa = Math.sin(a);
      // folha de coqueiro: nervura curva e folíolos em pinceladas
      var mx = ca * L2 * 0.55, my = sa * L2 * 0.55 - 18, ex = ca * L2, ey = sa * L2 + 30;
      for (var k = 1; k <= 11; k++) {
        var f = k / 12, u = 1 - f;
        var bx = 2 * u * f * mx + f * f * ex, by = 2 * u * f * my + f * f * ey;
        var nx = -(2 * u * (mx) + 2 * f * (ex - mx)), ny = 2 * u * my + 2 * f * (ey - my), nd = Math.hypot(nx, ny) || 1;
        var comp = 30 * Math.sin(Math.PI * (0.15 + f * 0.8));
        for (var lr = -1; lr <= 1; lr += 2) ARTE.pincelada(ctx, bx, by, bx + ny / nd * comp * 0.5 * lr + 3, by - nx / nd * comp * 0.5 * lr + 8, bx + ny / nd * comp * lr, by - nx / nd * comp * lr + 14, 7, (k + lr + i) % 3 ? '#3aa64a' : '#2b8a3c', true);
      }
      ARTE.risco(ctx, [0, 0, mx, my, ex, ey], 3, '#24692f', 0.3, s + i);
    }
    if (!lado) for (var c = 0; c < 3; c++) pint(bolhaM(-10 + c * 10, 8 + (c % 2) * 6, 11, 11, s + 40 + c), '#7e9a2e', '#5c731f', '#a8c450', s + 40 + c, 2);
  }
  // fundo do tamanho da tela mais larga (MARGEM de cada lado), desenhado de verdade nas
  // beiradas em vez de espelhado (o espelho duplicava o sol, o coqueiro e a rosa dos ventos)
  function telaLarga(fn) {
    var k = escalaReal(), M = MARGEM;
    var c = telaFora(W + 2 * M, H, k, function () { ctx.translate(M, 0); fn(-M, W + M); });
    c.xMundo = -M;
    pinturaDeFundo(c.getContext('2d'), c.width, c.height, k);
    return c;
  }
  function fundoQuintal(X0, X1) {
    garantirArte();
    var i, x, y, LW = X1 - X0;
    // céu
    ctx.fillStyle = gradL(0, 0, 0, 430, ['#78c4f2', '#b4e2fa', '#e4f6ff']); ctx.fillRect(X0, 0, LW, 440);
    // sol de guache
    circ(118, 92, 92, gradR(118, 92, 30, 96, ['rgba(255,240,160,0.75)', 'rgba(255,236,140,0)']));
    for (i = 0; i < 12; i++) { var a = i / 12 * TAU; ARTE.pincelada(ctx, 118 + Math.cos(a) * 52, 92 + Math.sin(a) * 52, 118 + Math.cos(a + 0.1) * 64, 92 + Math.sin(a + 0.1) * 64, 118 + Math.cos(a) * (i % 2 ? 74 : 84), 92 + Math.sin(a) * (i % 2 ? 74 : 84), 13, i % 2 ? '#ffc23a' : '#ffa62b'); }
    pint(bolhaM(118, 92, 46, 46, 31, 0.03), '#ffd84a', '#f2a51e', '#fff6c0', 31, 2.6);
    // morros ao longe
    var m1 = [X0, 440];
    for (x = X0; x <= X1; x += 60) m1.push(x, 352 - Math.sin(x / 210 + 1) * 26 - Math.sin(x / 90) * 8);
    m1.push(X1, 440);
    pint(m1, '#a9d78c', '#8cc46f', null, 41, 1.6, { tr: 0.6 });
    for (i = 0; i < 20; i++) { x = X0 + 40 + pseudo(i + 900) * (LW - 80); y = 352 - Math.sin(x / 210 + 1) * 26 - 4; pint(bolhaM(x, y - 10, 13, 15, 50 + i), '#6fae55', '#558f40', null, 50 + i, 1.4); }
    var m2 = [X0, 450];
    for (x = X0; x <= X1; x += 50) m2.push(x, 392 - Math.sin(x / 160 + 3) * 16);
    m2.push(X1, 450);
    pint(m2, '#8cc86c', '#72ad55', null, 42, 1.6, { tr: 0.6 });
    // caminho que continua depois da porteira, sumindo no morro
    pint([POS.porteira.esq + 6, 474, POS.porteira.dir - 6, 474, 616, 392, 588, 392], '#d8b07a', '#b98c55', null, 43, 1.8);
    // mangueira do lado direito, atrás da cerca
    pint([872, 474, 864, 360, 846, 318, 858, 314, 878, 350, 896, 318, 908, 322, 892, 366, 892, 474], '#8a5a34', '#5e3a1e', '#b07a4a', 60, 2.4);
    var copa = [[880, 270, 92, 70], [820, 300, 58, 48], [940, 296, 60, 50], [870, 228, 64, 46], [912, 250, 50, 40]];
    for (i = 0; i < copa.length; i++) pint(bolhaM(copa[i][0], copa[i][1], copa[i][2], copa[i][3], 61 + i, 0.12), i % 2 ? '#3f9447' : '#35833e', '#286630', '#62b464', 61 + i, 2.4);
    for (i = 0; i < 6; i++) pint(bolhaM(830 + pseudo(i + 70) * 110, 248 + pseudo(i + 80) * 70, 9, 8, 70 + i), '#ffb52b', '#e0861a', null, 70 + i, 1.6); // mangas
    // nas beiradas da tela larga: a casa (de quem é o quintal) e uma bananeira
    if (X0 < -60) {
      pint(retM(-292, 236, 236, 250), '#f6b8c4', '#d08a9a', '#ffe0e6', 230, 2.6);
      pint([-306, 244, -174, 170, -40, 244], '#c8553d', '#9a3a26', '#e88a6a', 231, 2.6);
      for (i = 0; i < 5; i++) ARTE.risco(ctx, [-286 + i * 8, 238 - i * 14, -56 - i * 8, 238 - i * 14], 1.6, 'rgba(110,40,25,0.5)', 0.5, 232 + i);
      pint(retM(-262, 290, 70, 62), '#9fd6f5', '#6aa8c8', '#e6f6ff', 237, 2.2); ARTE.risco(ctx, [-227, 290, -227, 352], 2.4, '#ffffff', 0.3, 238); ARTE.risco(ctx, [-262, 321, -192, 321], 2.4, '#ffffff', 0.3, 239);
      pint(retM(-160, 330, 62, 150), '#8a5a34', '#6b4423', '#b07a4a', 240, 2.2); circ(-110, 410, 4, '#e8c25a');
    }
    if (X1 > W + 60) {
      pint([1340, 476, 1336, 300, 1352, 300, 1356, 476], '#8fae5a', '#6e8c3c', null, 245, 2.2);
      for (i = 0; i < 6; i++) { var ba = -2.6 + i * 0.45; ARTE.pincelada(ctx, 1346, 300, 1346 + Math.cos(ba) * 60, 300 + Math.sin(ba) * 60 - 20, 1346 + Math.cos(ba) * 110, 300 + Math.sin(ba) * 110 + 30, 34, i % 2 ? '#3aa64a' : '#2f8f3f'); }
    }
    // coqueiro à esquerda (tronco; as folhas balançam por cima)
    troncoCoqueiro(112, 476, 300, 80);
    // poste das placas
    pint(retM(POS.poste.x - 11, 150, 22, 330), '#9a6a3c', '#6e4724', '#c48e58', 90, 2.6);
    pint([POS.poste.x - 15, 152, POS.poste.x, 136, POS.poste.x + 15, 152], '#b07a45', '#7a4f2a', null, 91, 2.2);
    // cerca de madeira com um vão no meio para a porteira
    function tabua(x0, y0, w, h, s) { pint(retM(x0, y0, w, h), '#c28a52', '#94602f', '#e8b67c', s, 2.2); }
    var xc0 = X0 < -60 ? -40 : X0 - 20;
    tabua(xc0, 392, POS.porteira.esq - 18 - xc0, 15, 100); tabua(xc0, 432, POS.porteira.esq - 18 - xc0, 15, 101);
    tabua(POS.porteira.dir + 18, 392, X1 + 20 - POS.porteira.dir - 18, 15, 102); tabua(POS.porteira.dir + 18, 432, X1 + 20 - POS.porteira.dir - 18, 15, 103);
    for (x = 12 - Math.floor((12 - xc0) / 62) * 62 + 62; x < X1; x += 62) {
      if (x > POS.porteira.esq - 40 && x < POS.porteira.dir + 30) continue;
      pint([x - 9, 476, x - 9, 380, x, 368, x + 9, 380, x + 9, 476], '#b07a45', '#7a4f2a', '#d8a06a', 110 + x, 2.2);
    }
    // mourões e travessa da porteira (as folhas e a placa mexem: ficam fora daqui)
    var pe = POS.porteira;
    pint(retM(pe.esq - 28, 262, 28, 216), '#8d5f35', '#5f3c1d', '#b88452', 120, 2.8);
    pint(retM(pe.dir, 262, 28, 216), '#8d5f35', '#5f3c1d', '#b88452', 121, 2.8);
    pint(retM(pe.esq - 48, 252, pe.dir - pe.esq + 96, 24), '#9a6a3c', '#6e4724', '#c48e58', 122, 2.8);
    ARTE.risco(ctx, [pe.esq - 40, 262, 600, 258, pe.dir + 40, 262], 1.4, 'rgba(70,40,15,0.5)', 0.6, 123);
    // gramado
    ctx.fillStyle = '#6cbb47'; ctx.fillRect(X0, 462, LW, H - 462);
    pint([X0, 462, X1, 462, X1, 480, X0, 486], '#5aa83a', null, null, 124, 0, { tr: 1.2 });
    for (i = 0; i < 13; i++) pint(bolhaM(X0 + pseudo(i + 130) * LW, 520 + pseudo(i + 140) * 170, 90 + pseudo(i + 150) * 70, 24, 130 + i, 0.2), 'rgba(140,210,100,0.35)', null, null, 130 + i, 0);
    // caminho de terra da porteira até a frente
    var cam = [pe.esq + 4, 470, pe.dir - 4, 470, 690, 540, 760, 620, 830, 706, 370, 706, 438, 620, 508, 540];
    pint(cam, '#d4a46a', '#b0814a', '#ecc794', 160, 2.4, { tr: 1.4 });
    for (i = 0; i < 34; i++) { var fy = pseudo(i + 170), lx = 600 + (pseudo(i + 180) - 0.5) * (240 + fy * 300); pint(bolhaM(lx, 480 + fy * 220, 5 + pseudo(i + 190) * 5, 3.5, 170 + i), '#b58b5a', '#8f683e', null, 170 + i, 1.2); }
    // tufos de grama e flores
    for (i = 0; i < Math.round(260 * LW / W); i++) {
      x = X0 + pseudo(i + 300) * LW; y = 470 + pseudo(i + 400) * 230;
      var dentro = Math.abs(x - 600) < 110 + (y - 470) * 0.95;
      if (dentro) continue;
      ARTE.pincelada(ctx, x, y, x + 2, y - 6, x + (pseudo(i + 500) - 0.5) * 8, y - 13 - pseudo(i + 600) * 6, 3, i % 3 ? '#4f9c34' : '#3d8228', true);
    }
    // canteiros de flor na beira da cerca
    var flores = [[30, 470], [300, 474], [400, 470], [760, 472], [935, 476], [1170, 470], [-40, 472], [1290, 474], [1420, 470]];
    for (i = 0; i < flores.length; i++) {
      var fx = flores[i][0], fy0 = flores[i][1];
      pint(bolhaM(fx, fy0 - 10, 40, 20, 200 + i, 0.2), '#3f8f3a', '#2d6e2a', '#5fb055', 200 + i, 2);
      for (var p = 0; p < 5; p++) {
        var px0 = fx - 28 + p * 14, py0 = fy0 - 18 - (p % 2) * 10, cor = ['#ff5d8f', '#ffd23f', '#ff8a3d', '#ffffff', '#e64a7a'][(i + p) % 5];
        for (var pe2 = 0; pe2 < 5; pe2++) { var pa = pe2 / 5 * TAU; circ(px0 + Math.cos(pa) * 5, py0 + Math.sin(pa) * 5, 4, cor, 'rgba(60,30,20,0.6)', 1); }
        circ(px0, py0, 3, '#ffcf3a');
      }
    }
    // sombras no chão
    ARTE.sombraChao(ctx, POS.carrinho.x - 6, POS.carrinho.y + 2, 120, 16, 0.25);
    ARTE.sombraChao(ctx, 1052, 690, 92, 12, 0.25);
    // banquinho do livro
    var bq = { x: 968, y: 590, w: 168 };
    pint(retM(bq.x + 14, bq.y + 14, 14, 92), '#8d5f35', '#5f3c1d', null, 210, 2.2);
    pint(retM(bq.x + bq.w - 28, bq.y + 14, 14, 92), '#8d5f35', '#5f3c1d', null, 211, 2.2);
    pint(retM(bq.x + 22, bq.y + 62, bq.w - 44, 10), '#8d5f35', '#5f3c1d', null, 212, 2);
    pint(retM(bq.x, bq.y, bq.w, 18), '#b07a45', '#7a4f2a', '#d8a06a', 213, 2.4);
  }
  function fundoQuintalPronto() {
    var k = escalaReal();
    if (!ui.fundoTitulo || ui.fundoTitulo.kf !== k) ui.fundoTitulo = telaLarga(fundoQuintal);
    return ui.fundoTitulo;
  }

  // ---- porteira: duas folhas presas nos mourões, que abrem para dentro do quintal ----
  function folhaPorteira(espelho) {
    var w = (POS.porteira.dir - POS.porteira.esq) / 2, h = POS.porteira.chao - POS.porteira.topo;
    if (espelho) return telaMenu('folhaPorteiraE', w + 8, h + 8, function () { ctx.translate(w + 8, 0); ctx.scale(-1, 1); var f = folhaPorteira(); ctx.drawImage(f, 0, 0, w + 8, h + 8); });
    return telaMenu('folhaPorteira', w + 8, h + 8, function () {
      ctx.translate(4, 4);
      var cor = '#c99a5e', sb = '#9a6c38', lz = '#ecc58c';
      pint(retM(0, 0, 13, h), cor, sb, lz, 300, 2.4);
      pint(retM(w - 13, 6, 13, h - 6), cor, sb, lz, 301, 2.4);
      for (var r = 0; r < 4; r++) pint(retM(4, 8 + r * (h - 24) / 3, w - 8, 12), cor, sb, lz, 302 + r, 2.2);
      // mão-francesa na diagonal
      pint([8, h - 14, 18, h - 6, w - 8, 14, w - 18, 6], '#b88650', sb, lz, 310, 2.2);
      // dobradiças de ferro
      for (var d = 0; d < 2; d++) { pint(retM(-2, 10 + d * (h - 36), 30, 8), '#4a4a4a', '#2a2a2a', '#7a7a7a', 312 + d, 1.8); circ(5, 14 + d * (h - 36), 2.2, '#9a9a9a'); }
      // pregos
      for (var n = 0; n < 6; n++) circ(6 + (n % 2) * (w - 12), 14 + Math.floor(n / 2) * (h - 24) / 2.6, 1.6, '#4a3020');
    });
  }
  function placaJogar() {
    return telaMenu('placaJogar', 200, 84, function () {
      pint(retM(8, 8, 184, 66), '#e2a253', '#b2722e', '#ffd79a', 320, 3);
      for (var v = 0; v < 3; v++) ARTE.risco(ctx, [18, 26 + v * 18, 100, 24 + v * 18, 182, 27 + v * 18], 1.2, 'rgba(120,70,20,0.35)', 0.6, 321 + v);
      circ(20, 20, 3, '#5a3a20'); circ(180, 20, 3, '#5a3a20');
      ARTE.letreiro(ctx, 'JOGAR', 100, 43, 46, '#fff3c4', { s: 7, brilho: '#ffffff', linha: 6 });
    });
  }
  function entrarPelaPorteira() {
    if (ui.fumaca) return;
    Som.tocar('comecar'); tocou('porteira');
    transicao(600, 410, function () { irPara('capitulos'); }, { espera: 0.55, zoom: 1.6 });
  }
  function desenharPorteira(t, dtm) {
    var pe = POS.porteira, hov = alvoMenu('porteira', pe.esq - 50, 250, pe.dir - pe.esq + 100, 230, entrarPelaPorteira, dtm);
    var dc = desdeToque('porteira'), abre = dc < 0 ? 0 : ezSai(dc / 0.55);
    var balanco = RM ? 0 : hov * (0.08 + Math.sin(t * 5) * 0.04) + molaM(entrouHa('porteira'), 12, 4) * 0.12;
    if (Math.abs(balanco) < 0.003) balanco = 0;
    var ang = Math.min(1.45, abre * 1.45 + balanco);
    // luz quente do outro lado quando abre
    if (abre > 0) circ(600, 420, 150, gradR(600, 420, 10, 150, ['rgba(255,240,180,' + (0.85 * abre).toFixed(3) + ')', 'rgba(255,240,180,0)']));
    var fp = folhaPorteira(), w = fp.larguraMundo - 8, h = fp.altMundo - 8, c = Math.cos(ang), sn = Math.sin(ang);
    if (ang === 0) {
      ctx.drawImage(fp, pe.esq - 4, pe.topo - 4, w + 8, h + 8);
      ctx.drawImage(folhaPorteira(true), pe.dir - w - 4, pe.topo - 4, w + 8, h + 8);
    } else {
      ctx.save(); ctx.translate(pe.esq, pe.topo); ctx.transform(c, sn * 0.14, 0, 1, 0, 0); ctx.drawImage(fp, -4, -4, w + 8, h + 8);
      ctx.restore();
      ctx.save(); ctx.translate(pe.dir, pe.topo); ctx.transform(-c, sn * 0.14, 0, 1, 0, 0); ctx.drawImage(fp, -4, -4, w + 8, h + 8);
      ctx.restore();
    }
    // trinco no meio (some quando abre)
    if (abre < 0.1) { circ(600, pe.topo + 52, 7, null, '#3a3a3a', 3); linha(593, pe.topo + 52, 607, pe.topo + 52, '#3a3a3a', 3); }
    // placa JOGAR pendurada na travessa
    var rot = (RM ? 0 : Math.sin(t * 1.6) * 0.025) + hov * (RM ? 0 : Math.sin(t * 6) * 0.06) + molaM(entrouHa('porteira'), 14, 4) * 0.1 + molaM(dc, 16, 3) * 0.3;
    var pul = 1 + (RM ? 0 : Math.sin(t * 2.4) * 0.015) + hov * 0.05;
    ctx.save(); ctx.translate(600, 276); ctx.rotate(rot);
    linha(-60, 0, -62, 30, '#6b4a2a', 3); linha(60, 0, 62, 30, '#6b4a2a', 3);
    ctx.scale(pul, pul);
    por(placaJogar(), -100, 22);
    ctx.restore();
  }

  // ---- carrinho de pamonha (o mesmo das partidas, em tamanho grande) ----
  function telaCarrinhoMenu() {
    var s = POS.carrinho.s;
    return telaMenu('carrinho', 110 * s, 140 * s, function () { ctx.scale(s, s); ctx.translate(55, 124); desenharCarrinhoVetor(0, false); });
  }
  function panelaMenu() {
    return telaMenu('panela', 70, 46, function () {
      ctx.translate(35, 40);
      ARTE.risco(ctx, [-30, -24, -36, -20, -30, -14], 3, '#3a3a3a', 0.2, 330); ARTE.risco(ctx, [30, -24, 36, -20, 30, -14], 3, '#3a3a3a', 0.2, 331);
      pint([-28, -28, 28, -28, 26, -2, -26, -2], '#b9c1c9', '#7d8791', '#ffffff', 332, 2.4);
      pint(bolhaM(0, -2, 27, 4, 333, 0.03), '#8d96a0', null, null, 333, 2);
    });
  }
  function tampaMenu() {
    return telaMenu('tampa', 70, 30, function () {
      ctx.translate(35, 22);
      var tp = [];
      for (var i = 0; i <= 10; i++) { var a = Math.PI + i / 10 * Math.PI; tp.push(Math.cos(a) * 30, Math.sin(a) * 11); }
      pint(tp, '#d6dce1', '#9aa3ac', '#ffffff', 334, 2.2);
      pint(bolhaM(0, -13, 6, 4, 335, 0.05), '#2b2b2b', null, null, 335, 1.6, { grao: 0 });
    });
  }
  function lousaMinigames(livre) {
    return telaMenu('lousa' + (livre ? 1 : 0) + '|' + (ui.progresso.completo ? 1 : 0), 190, 150, function () {
      ctx.translate(95, 142); ctx.rotate(-0.06); ctx.translate(-85, -132);
      // cavalete
      pint([30, 132, 40, 40, 48, 40, 40, 132], '#8d5f35', '#5f3c1d', null, 340, 2);
      pint([140, 132, 130, 40, 122, 40, 130, 132], '#8d5f35', '#5f3c1d', null, 341, 2);
      pint(retM(10, 10, 150, 96), '#b07a45', '#7a4f2a', '#d8a06a', 342, 2.6);
      pint(retM(18, 18, 134, 80), '#2f4a3a', '#23382b', null, 343, 1.6);
      ctx.globalAlpha = 0.18; for (var m = 0; m < 5; m++) ARTE.risco(ctx, [24 + m * 25, 30, 40 + m * 25, 90], 6, '#ffffff', 1, 344 + m); ctx.globalAlpha = 1;
      ARTE.letreiro(ctx, 'MINIGAMES', 85, 42, 26, '#fffbe8', { s: 3, linha: 0, sombra: false, torto: 0.08 });
      if (livre) {
        texto(ui.progresso.completo ? 'Arraial · Boliche' : 'Boliche de Abóbora', 85, 68, 14, '#ffe58a', { fonte: FONTE, peso: '900' });
        texto(ui.progresso.completo ? '· Esteira ·' : 'anarriê!', 85, 86, 13, '#d8f0dc', { fonte: FONTE, peso: '800' });
      } else {
        texto('fechado', 98, 76, 16, '#ffbcb0', { fonte: FONTE, peso: '900' });
        ctx.save(); ctx.translate(52, 78); ctx.scale(0.5, 0.5); cadeado(0, 0, 1); ctx.restore();
      }
    });
  }
  var falaVendedor = null; // balão do Seu Zé (quando o Arraial ainda está fechado)
  var painelMini = null;
  var CARTAS_MINI = [
    { id: 'arraial', nome: 'Modo Arraial', desc: 'Ondas sem fim de lendas. Até onde você aguenta?', trava: 'Vença o Capítulo 1', cor: '#c2185b', escura: '#7b0f3a' },
    { id: 'boliche', nome: 'Boliche de Abóbora', desc: 'Sem solzinho: role abóboras pela grama e derrube as lendas!', trava: 'Vença a fase 6 do Capítulo 1', cor: '#e07a1f', escura: '#94500f' },
    { id: 'esteira', nome: 'Esteira da Feira', desc: 'As plantas chegam sozinhas pela esteira. Se vira com elas!', trava: 'Vença o Capítulo 1', cor: '#2d7dd2', escura: '#1a4f8a' }
  ];
  function desenharPainelMinigames(t) {
    if (!painelMini) return;
    var k = RM ? 1 : Math.min(1, (ui.tempo - painelMini.t0) * 4);
    ctx.fillStyle = 'rgba(20,30,12,' + (0.55 * k).toFixed(3) + ')'; ctx.fillRect(VX0, 0, VW, H);
    registrar(VX0, 0, VW, H, function () { painelMini = null; Som.tocar('cartaVolta'); }, { semSom: true });
    ctx.save(); ctx.translate(W / 2, H / 2); var e0 = 0.85 + 0.15 * k; ctx.scale(e0, e0); ctx.translate(-W / 2, -H / 2);
    tabua(W / 2 - 470, 90, 940, 560);
    caixa(W / 2 - 450, 110, 900, 520, 20, '#2f4a3a', '#23382b', 4);
    texto('MINIGAMES', W / 2, 162, 50, '#fffbe8', { contorno: '#23382b', lw: 8 });
    var rec = ui.progresso.minigames || {};
    for (var i = 0; i < CARTAS_MINI.length; i++) {
      var c = CARTAS_MINI[i], x = W / 2 - 420 + i * 290, y = 200, w = 260, h = 400;
      var livre = L.minigameLiberado(ui.progresso, c.id);
      caixa(x, y + 5, w, h, 18, 'rgba(0,0,0,0.3)');
      caixa(x, y, w, h, 18, livre ? '#f6e7c1' : '#bdb3a0', CONT, 4);
      caixa(x + 16, y + 16, w - 32, 170, 14, livre ? '#a8d8ff' : '#8f9aa3', CONT, 2.5);
      ctx.save(); ctx.beginPath(); rret(x + 16, y + 16, w - 32, 170, 14); ctx.clip();
      ctx.translate(x + w / 2, y + 112);
      if (!livre) ctx.globalAlpha = 0.45;
      if (c.id === 'boliche') { ctx.translate(-40, 0); desenharBolaAbobora('abobora', RM ? 0 : t * 1.5, t); ctx.translate(76, 12); ctx.scale(0.8, 0.8); desenharBolaAbobora('aboboraBomba', 0, t); }
      else if (c.id === 'esteira') {
        caixa(-104, 34, 208, 26, 8, '#3a3632', CONT, 2.5);
        ctx.save(); ctx.translate(-50, 30); ctx.scale(0.7, 0.7); desenharPlantaIcone('acai', t); ctx.restore();
        ctx.save(); ctx.translate(40, 30); ctx.scale(0.7, 0.7); desenharPlantaIcone('pimenta', t); ctx.restore();
      } else {
        for (var b = 0; b < 7; b++) { var bx = -110 + b * 36; ctx.beginPath(); ctx.moveTo(bx, -70); ctx.lineTo(bx + 32, -70); ctx.lineTo(bx + 16, -48); ctx.closePath(); ctx.fillStyle = ['#e63946', '#ffd23f', '#2fa84f', '#2d7dd2'][b % 4]; ctx.fill(); }
        fogueira(0, 52, 0.55, t);
      }
      ctx.restore();
      texto(c.nome, x + w / 2, y + 220, c.nome.length > 16 ? 24 : 28, livre ? '#3b2416' : '#5a5048', { fonte: FONTE, peso: '900' });
      var linhas = quebrarTexto(livre ? c.desc : c.trava + ' para liberar.', w - 36, '800 17px ' + FONTE);
      for (var l = 0; l < linhas.length; l++) texto(linhas[l], x + w / 2, y + 252 + l * 22, 17, livre ? '#5a3a22' : '#5a5048', { fonte: FONTE, peso: '800' });
      var placar = c.id === 'arraial' ? (ui.progresso.recordeArraial ? 'Recorde: onda ' + ui.progresso.recordeArraial : '') : ('Vitórias: ' + (rec[c.id] || 0) + ' · prêmio: ' + L.moedasMinigame((rec[c.id] || 0) + 1));
      if (livre && placar) texto(placar, x + w / 2, y + 322, 16, '#1e9b4b', { fonte: FONTE, peso: '900' });
      if (livre) {
        (function (c, x, y) {
          botao(x + 30, y + 336, w - 60, 52, 'Jogar', function () {
            painelMini = null;
            transicao(x + w / 2, y + 200, function () { ui.cap = 1; abrirEscolha(c.id); }, { espera: 0.6, zoom: 1.3 });
          }, { cor: c.cor, escura: c.escura, tam: 26 });
        })(c, x, y);
      } else {
        ctx.save(); ctx.translate(x + w / 2, y + 362); ctx.scale(0.7, 0.7); cadeado(0, 0, 1); ctx.restore();
        registrar(x, y, w, h, function () { Som.tocar('erro'); }, { semSom: true });
      }
    }
    ctx.restore();
    botaoRedondo(W / 2 + 448, 112, 28, function () { texto('✕', 0, 2, 30, '#fff', { fonte: FONTE, peso: '900' }); }, function () { painelMini = null; });
  }
  function desenharCarrinhoMenu(t, dtm) {
    // 3.9: o carrinho abre o painel de minigames (Arraial, Boliche de Abóbora e Esteira da Feira)
    var livre = L.minigameLiberado(ui.progresso, 'boliche') || !!ui.progresso.completo, cr = POS.carrinho, ve = POS.vendedor;
    var hov = alvoMenu('carrinho', 30, 330, 360, 300, function () {
      if (painelMini) return;
      if (!livre) {
        Som.tocar('erro'); tocou('carrinhoNao');
        falaVendedor = { t0: ui.tempo, texto: 'Ainda tô fazendo a massa! Vença a fase 6 do Capítulo 1 para liberar os minigames.' };
        return;
      }
      Som.tocar('pamonha'); tocou('carrinho');
      painelMini = { t0: ui.tempo };
    }, dtm);
    var ativo = desdeToque('carrinho') >= 0 || hov > 0.05 || desdeToque('carrinhoNao') >= 0, fps = ativo ? 12 : 8;
    var tq = RM ? t : Math.floor(t * fps) / fps, ajuste = t - tq;
    var dc = desdeToque('carrinho'), dn = desdeToque('carrinhoNao');
    if (dc >= 0) dc = Math.max(0, dc - ajuste);
    // lousa encostada no carrinho
    var lw = RM ? 0 : molaM(entrouHa('carrinho'), 12, 4) * 0.05 + molaM(dn, 18, 4) * 0.08;
    ctx.save(); ctx.translate(98, 640); if (Math.abs(lw) > 0.002) ctx.rotate(lw); por(lousaMinigames(livre), -95, -142); ctx.restore();
    // carrinho: pulinho quando o cursor chega e quando é tocado
    var pulo = molaM(entrouHa('carrinho'), 14, 5) * 0.04 + molaM(dc, 16, 4) * 0.06;
    var tc = telaCarrinhoMenu();
    ctx.save(); ctx.translate(cr.x, cr.y); ctx.scale(1 - pulo * 0.5, 1 + pulo);
    por(tc, -55 * cr.s, -124 * cr.s);
    ctx.restore();
    // panela em cima do carrinho; o Seu Zé levanta a tampa quando você toca
    var pn = POS.panela;
    por(panelaMenu(), pn.x - 35, pn.y - 40);
    var lev = dc < 0 ? 0 : ez((dc - 0.12) / 0.2) * (1 - ez((dc - 0.85) / 0.2));
    var tampaX = pn.x + lev * 8, tampaY = pn.y - 40 - lev * 46;
    // vapor: fiapo calmo sempre; uma baforada quando a tampa sai
    var nv = lev > 0.1 ? 7 : (hov > 0.3 ? 4 : 3);
    for (var v = 0; v < nv; v++) {
      var q = ((RM ? 0.3 : t * (lev > 0.1 ? 1.1 : 0.55)) + v / nv) % 1, vr = (lev > 0.1 ? 9 : 5) + q * (lev > 0.1 ? 18 : 9);
      ctx.save(); ctx.globalAlpha = 0.8 * (1 - q);
      ctx.translate(pn.x - 10 + v * 5 + Math.sin(t * 2 + v) * 5 + q * 10, pn.y - 44 - q * (lev > 0.1 ? 110 : 60));
      ctx.scale(vr / 100, vr / 100); ctx.drawImage(spritePufe(v % 3), -120, -112, 240, 220);
      ctx.restore();
    }
    por(tampaMenu(), tampaX - 35, tampaY - 18);
    // Seu Zé: olha para o cursor, chama com a mão, pega a pamonha
    var st = { quieto: RM };
    if (ui.mouse.dentro && hov > 0.05) {
      var hx = ve.x, hy = ve.y - 186 * ve.s, dx = ui.mouse.x - hx, dy = ui.mouse.y - hy, d = Math.hypot(dx, dy) || 1;
      st.olhar = [dx / d * Math.min(1, d / 80), dy / d * Math.min(1, d / 80)];
    }
    st.acena = Math.min(1, hov * 1.2);
    if (dc >= 0) { st.olhar = dc < 0.6 ? [-0.9, 0.3] : [0, 0]; if (lev > 0.05) st.mao = [(tampaX - ve.x) / ve.s, (tampaY - 6 - ve.y) / ve.s]; st.pamonha = ez((dc - 0.45) / 0.3); st.acena = 0; }
    if (dn >= 0 && dn < 1.4) st.nao = 1 - ez((dn - 0.9) / 0.5);
    garantirArte();
    ctx.save(); ctx.translate(ve.x, ve.y);
    if (!ativo) {
      // parado: respira em 3 alturas e pisca; cada pose fica guardada (6 telinhas, nada a refazer)
      var nivel = RM ? 1 : Math.round(Math.sin(t * 2.2) + 1), pisca = RM ? 0 : (ARTE.piscada(t, 7) > 0.5 ? 1 : 0);
      var pose = telaMenu('ze|' + nivel + '|' + pisca, 200, 300, function () {
        ctx.translate(95, 282); ctx.scale(ve.s, ve.s);
        NOVOS.pamonheiro.desenho(ctx, 0, { resp: (nivel - 1) * 2, fecha: pisca ? 0.9 : 0, olhar: [0.3, 0.2] });
      });
      ctx.drawImage(pose, -95, -282, 200, 300);
    } else emDois('vendedor', 200, 300, 95, 282, Math.round(tq * 1000), function () {
      var b0 = ARTE.boil; ARTE.boil = RM ? 0 : Math.floor(tq * 8) % 3;
      ctx.scale(ve.s, ve.s);
      try { NOVOS.pamonheiro.desenho(ctx, tq, st); } finally { ARTE.boil = b0; }
    });
    ctx.restore();
    if (falaVendedor) {
      var ft = ui.tempo - falaVendedor.t0;
      if (ft > 4) falaVendedor = null;
      else balaoMenu(falaVendedor.texto, ve.x + 40, ve.y - 230, Math.min(1, ft * 6) * Math.min(1, (4 - ft) * 3));
    }
    if (livre) etiqueta('Minigames', cr.x + 40, 338, hov, ui.progresso.recordeArraial > 0 ? 'Modo Arraial · recorde: onda ' + ui.progresso.recordeArraial : 'Modo Arraial');
    else etiqueta('Minigames', cr.x + 40, 338, hov, 'Modo Arraial · vença o Capítulo 1');
  }
  function balaoMenu(txt, x, y, alfa) {
    if (alfa <= 0) return;
    var fonte = '800 18px ' + FONTE, linhas = quebrarTexto(txt, 260, fonte), h = linhas.length * 24 + 22, w = 290;
    x = Math.max(VX0 + 10, Math.min(VX0 + VW - w - 10, x));
    ctx.save(); ctx.globalAlpha *= alfa;
    caixa(x, y - h, w, h, 14, '#fffaf0', CONT, 3);
    ctx.beginPath(); ctx.moveTo(x + 22, y - 2); ctx.lineTo(x + 14, y + 16); ctx.lineTo(x + 42, y - 2); ctx.closePath(); ctx.fillStyle = '#fffaf0'; ctx.fill();
    for (var i = 0; i < linhas.length; i++) texto(linhas[i], x + 16, y - h + 20 + i * 24, 18, '#3b2416', { fonte: FONTE, peso: '800', alinhar: 'left' });
    ctx.restore();
  }

  // ---- placas de madeira: som e créditos ----
  function placaSeta(txt, sub, larg, esquerda, s, icone) {
    return telaMenu('placa|' + txt + '|' + sub, larg + 20, 76, function () {
      var y0 = 12, h = 52, p = esquerda ? [26, y0, larg + 6, y0, larg + 6, y0 + h, 26, y0 + h, 6, y0 + h / 2] : [8, y0, larg - 16, y0, larg + 6, y0 + h / 2, larg - 16, y0 + h, 8, y0 + h];
      pint(ARTE.reto(p, 22), s % 2 ? '#d99a4e' : '#c98a42', '#a26a2c', '#f6c98a', s, 2.6);
      ARTE.risco(ctx, [esquerda ? 34 : 16, y0 + 14, larg / 2, y0 + 12, esquerda ? larg : larg - 24, y0 + 15], 1.2, 'rgba(120,70,20,0.35)', 0.6, s + 1);
      var cx = esquerda ? larg / 2 + 22 : larg / 2 - 6;
      if (icone) { ctx.save(); ctx.translate(esquerda ? 46 : 30, y0 + h / 2); icone(); ctx.restore(); }
      ARTE.letreiro(ctx, txt, cx + 12, y0 + (sub ? 20 : h / 2), sub ? 24 : 26, '#fff3c4', { s: s, linha: 4.5 });
      if (sub) texto(sub, cx + 12, y0 + 41, 14, '#4a2a10', { fonte: FONTE, peso: '900' });
    });
  }
  function desenharPlacas(t, dtm) {
    var px = POS.poste.x, mudo = !!ui.progresso.mudo;
    var placas = [
      { id: 'som', y: 206, larg: 176, esq: true, txt: 'SOM', sub: mudo ? 'desligado' : 'ligado', dica: mudo ? 'Ligar o som' : 'Desligar o som',
        icone: function () { ctx.scale(0.95, 0.95); iconeSom(mudo); },
        acao: function () { alternarMudo(); } },
      { id: 'creditos', y: 278, larg: 160, esq: false, txt: 'CRÉDITOS', sub: '', dica: 'Quem fez o jogo',
        icone: function () { estrela(0, 0, 13, '#ffd23f'); },
        acao: function () { Som.tocar('clique'); transicao(px + 80, 300, abrirCreditos, { espera: 0.4, zoom: 1.35 }); } }
    ];
    for (var i = 0; i < placas.length; i++) {
      var p = placas[i], c = placaSeta(p.txt, p.sub, p.larg, p.esq, 400 + i * 7, p.icone);
      var bx = p.esq ? px - p.larg - 6 : px - 4;
      (function (p) {
        p.hov = alvoMenu(p.id, bx, p.y, p.larg + 14, 66, function () { tocou(p.id); p.acao(); }, dtm);
      })(p);
      var dc = desdeToque(p.id), lado = p.esq ? 1 : -1;
      var rot = RM ? 0 : lado * (p.hov * 0.06 + molaM(entrouHa(p.id), 13, 4) * 0.14 + molaM(dc, 17, 3) * 0.35);
      if (Math.abs(rot) < 0.002) rot = 0;
      ctx.save(); ctx.translate(px, p.y + 30); if (rot) ctx.rotate(rot);
      por(c, p.esq ? -p.larg - 14 : -6, -42);
      ctx.restore();
      // pregos no poste
      circ(px, p.y + 30, 3.2, '#3a2a1a');
      etiqueta(p.dica, p.esq ? px - p.larg / 2 : px + p.larg / 2, p.y + 4, p.hov);
    }
  }

  // ---- livro do Almanaque no banquinho ----
  function capaLivro() {
    var L0 = POS.livro;
    return telaMenu('capaLivro', L0.w + 8, L0.h + 8, function () {
      ctx.translate(4, 4);
      var w = L0.w, h = L0.h;
      pint(retM(0, 0, w, h), '#9b3b26', '#6e2515', '#c8644a', 500, 2.8);
      ARTE.risco(ctx, [12, 12, w - 12, 12, w - 12, h - 12, 12, h - 12, 12, 12], 2.6, '#e8c25a', 0.5, 501);
      ARTE.risco(ctx, [18, 18, w - 18, 18, w - 18, h - 18, 18, h - 18, 18, 18], 1.2, 'rgba(232,194,90,0.7)', 0.5, 502);
      // cantoneiras de metal
      var cant = [[0, 0], [w, 0], [w, h], [0, h]];
      for (var c = 0; c < 4; c++) { var sx = c === 1 || c === 2 ? -1 : 1, sy = c >= 2 ? -1 : 1; pint([cant[c][0], cant[c][1], cant[c][0] + 20 * sx, cant[c][1], cant[c][0], cant[c][1] + 20 * sy], '#e8c25a', '#b08a2a', null, 503 + c, 1.6); }
      ARTE.letreiro(ctx, 'ALMANAQUE', w / 2, 38, 19, '#ffd86b', { s: 9, linha: 3.5, esp: 0.5 });
      // emblema: flor de ipê dentro de um círculo
      pint(bolhaM(w / 2, h / 2 + 18, 32, 32, 510, 0.03), '#7d2c1a', '#5a1d10', null, 510, 2.2);
      ARTE.risco(ctx, ARTE.bolha(w / 2, h / 2 + 18, 32, 32, 14, 0.02, 511).concat([w / 2 + 32, h / 2 + 18]), 2, '#e8c25a', 0.4, 511);
      for (var pt = 0; pt < 5; pt++) { var a = pt / 5 * TAU - Math.PI / 2; pint(bolhaM(w / 2 + Math.cos(a) * 12, h / 2 + 18 + Math.sin(a) * 12, 9, 7, 512 + pt), '#ffd23f', '#e09a16', null, 512 + pt, 1.4); }
      circ(w / 2, h / 2 + 18, 5, '#b8860b');
      texto('do Quintal', w / 2, h - 30, 14, '#e8c25a', { fonte: FONTE, peso: '900' });
    });
  }
  function versoCapa() {
    var L0 = POS.livro;
    return telaMenu('versoCapa', L0.w + 8, L0.h + 8, function () {
      ctx.translate(4, 4);
      pint(retM(0, 0, L0.w, L0.h), '#9b3b26', '#6e2515', null, 520, 2.4);
      pint(retM(8, 8, L0.w - 16, L0.h - 16), '#e9d7b0', '#cdb68a', null, 521, 1.6);
      for (var i = 0; i < 14; i++) ARTE.risco(ctx, [12 + pseudo(i + 40) * 90, 14 + pseudo(i + 50) * 140, 30 + pseudo(i + 60) * 80, 20 + pseudo(i + 70) * 130], 2, 'rgba(160,110,60,0.3)', 2, 522 + i);
      texto('Este almanaque', L0.w / 2, L0.h / 2 - 10, 14, '#6b3f1f', { fonte: FONTE, peso: '800' });
      texto('é do quintal', L0.w / 2, L0.h / 2 + 10, 14, '#6b3f1f', { fonte: FONTE, peso: '800' });
    });
  }
  function paginaLivro(n) {
    var L0 = POS.livro;
    return telaMenu('pagina' + n, L0.w, L0.h - 10, function () {
      var w = L0.w - 8, h = L0.h - 18;
      pint(retM(2, 2, w, h), '#fbf1d8', '#e2d2ac', null, 530 + n, 1.6, { tr: 0.6 });
      // rabiscos de almanaque: um desenhinho e linhas de texto
      if (n % 2 === 0) { pint(bolhaM(w / 2, 46, 20, 20, 540 + n), '#7c3aa8', '#57247a', null, 540 + n, 1.6); circ(w / 2 - 6, 42, 3, '#fff'); circ(w / 2 + 6, 42, 3, '#fff'); ARTE.pincelada(ctx, w / 2, 26, w / 2 + 6, 16, w / 2 + 14, 12, 5, '#3f9447', true); }
      else { pint(bolhaM(w / 2, 46, 16, 22, 540 + n), '#c94a2a', '#8e2418', null, 540 + n, 1.6); ARTE.pincelada(ctx, w / 2 - 4, 26, w / 2 - 14, 14, w / 2 - 20, 6, 6, '#e63946', true); }
      for (var l = 0; l < 6; l++) ARTE.risco(ctx, [14, 84 + l * 12, 40, 83 + l * 12, w - 14 - (l === 5 ? 40 : 0), 85 + l * 12], 1.6, 'rgba(90,60,30,0.45)', 0.8, 550 + l + n);
    });
  }
  function mioloLivro() {
    var L0 = POS.livro;
    return telaMenu('miolo', L0.w + 8, L0.h + 6, function () { pint(retM(4, 4, L0.w - 2, L0.h - 6), '#efe2bf', '#d4c08e', null, 560, 2, { tr: 0.4 }); });
  }
  function lombadaLivro() {
    var L0 = POS.livro;
    return telaMenu('lombada', 20, L0.h + 10, function () { pint(retM(4, 4, 12, L0.h + 2), '#7a2c1a', '#521b0e', null, 570, 2.2); });
  }
  function desenharLivro(t, dtm) {
    var L0 = POS.livro, x0 = L0.lomba, top = L0.base - L0.h;
    var hov = alvoMenu('livro', x0 - 30, top - 20, L0.w + 60, L0.h + 40, function () {
      Som.tocar('pacote'); tocou('livro');
      transicao(x0 + L0.w / 2 - 40, top + L0.h / 2, function () { abrirAlmanaque('titulo'); }, { espera: 1.0, zoom: 1.55 });
    }, dtm);
    var dc = desdeToque('livro');
    // capa: entreabre no hover; abre toda (vira para a esquerda) no toque
    var aCapa = dc >= 0 ? Math.PI * ezSai(dc / 0.4) : hov * (0.85 + (RM ? 0 : Math.sin(t * 4) * 0.08)) + molaM(entrouHa('livro'), 12, 5) * 0.15;
    // miolo (bloco de páginas) e a página da direita
    por(mioloLivro(), x0 + 2, top + 2);
    if (aCapa > 0.02) {
      por(paginaLivro(0), x0 + 4, top + 10);
      // páginas virando: no hover uma treme; no toque três viram
      var nPag = dc >= 0 ? 4 : 1;
      for (var i = 0; i < nPag; i++) {
        var ap = dc >= 0 ? Math.PI * ez((dc - 0.3 - i * 0.16) / 0.3) : hov * (RM ? 0.2 : 0.18 + Math.abs(Math.sin(t * 5)) * 0.22);
        if (ap <= 0.01) continue;
        var cp = Math.cos(ap), pg = paginaLivro(cp < 0 ? i + 1 : i);
        ctx.save(); ctx.translate(x0 + 4, top + 10); ctx.transform(cp, -Math.sin(ap) * 0.08, 0, 1, 0, 0);
        if (cp < 0) { ctx.scale(-1, 1); ctx.drawImage(pg, -pg.larguraMundo, 0, pg.larguraMundo, pg.altMundo); }
        else ctx.drawImage(pg, 0, 0, pg.larguraMundo, pg.altMundo);
        ctx.restore();
      }
    }
    var cc = Math.cos(aCapa), capa = cc >= 0 ? capaLivro() : versoCapa();
    ctx.save(); ctx.translate(x0, top); ctx.transform(cc, -Math.sin(aCapa) * 0.1, 0, 1, 0, 0);
    if (cc < 0) ctx.scale(-1, 1);
    ctx.drawImage(capa, -4, -4, capa.larguraMundo, capa.altMundo);
    ctx.restore();
    // lombada e fitinha marcadora
    por(lombadaLivro(), x0 - 11, top - 5);
    var fita = RM ? 0 : Math.sin(t * 2) * 3;
    ARTE.pincelada(ctx, x0 + 40, L0.base - 2, x0 + 42 + fita, L0.base + 14, x0 + 38 + fita * 1.5, L0.base + 30, 7, '#2d6bd6', true);
    etiqueta('Almanaque', x0 + L0.w / 2, top - 22, hov, 'plantas e lendas');
  }

  // ---- vida no quintal: nuvens, coqueiro, borboletas e grama da frente ----
  function folhasCoqueiroTela(lado) {
    return telaMenu('coqueiro' + lado, 340, 260, function () { ctx.translate(170, 110); folhasCoqueiro(800 + lado * 20, !!lado); });
  }
  function borboleta(x, y, t, cor, s) {
    var bate = RM ? 0.7 : 0.25 + Math.abs(Math.sin(t * 13 + s)) * 0.75;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2 + s) * 0.2);
    for (var l = -1; l <= 1; l += 2) {
      ctx.save(); ctx.scale(l * bate, 1);
      elip(7, -4, 8, 6, -0.4, cor, CONT, 1.6); elip(6, 5, 5.5, 4.5, 0.4, cor, CONT, 1.6);
      ctx.restore();
    }
    elip(0, 0, 1.8, 7, 0, CONT);
    ctx.restore();
  }
  function nuvensCeu(t, ymax) {
    var sp = spritePufe(1), n1 = RM ? 300 : ((t * 10) % (VW + 500)) + VX0 - 250, n2 = RM ? 760 : ((t * 6 + 700) % (VW + 500)) + VX0 - 250, n3 = RM ? 1000 : ((t * 8 + 300) % (VW + 500)) + VX0 - 250;
    ctx.save(); ctx.globalAlpha = 0.95;
    ctx.drawImage(sp, n1 - 72, 40, 144, 70);
    ctx.drawImage(sp, n2 - 54, 16 + (ymax ? 0 : 0), 108, 54);
    ctx.drawImage(sp, n3 - 60, 120, 120, 56);
    ctx.restore();
  }
  function desenharVidaQuintal(t) {
    // folhas do coqueiro balançando (duas camadas fora de compasso)
    var c0 = folhasCoqueiroTela(0), c1 = folhasCoqueiroTela(1);
    var ax = 135, ay = 178;
    var d1 = RM ? 0 : Math.sin(t * 1.1) * 4, d0 = RM ? 0 : Math.sin(t * 1.1 + 1.3) * 6;
    ctx.drawImage(c1, ax - 170 + d1, ay - 110 + Math.abs(d1) * 0.3, 340, 260);
    ctx.drawImage(c0, ax - 170 + d0, ay - 110 + Math.abs(d0) * 0.4, 340, 260);
    // borboletas passeando pelo gramado
    if (!RM) {
      borboleta(520 + Math.sin(t * 0.37) * 160, 540 + Math.sin(t * 0.9) * 40, t, '#ffd23f', 1);
      borboleta(820 + Math.sin(t * 0.29 + 2) * 120, 520 + Math.cos(t * 0.7) * 50, t + 0.4, '#ff8fab', 2);
    }
  }
  function gramaDaFrente(t) {
    var tufos = [170, 300, 890, 1180];
    for (var i = 0; i < tufos.length; i++) {
      var x = tufos[i], y = 700;
      var bal = RM ? 0 : Math.sin(t * 1.8 + i) * 5;
      for (var f = -1; f <= 1; f++) ARTE.pincelada(ctx, x + f * 6, y + 4, x + f * 8 + bal * 0.5, y - 14, x + f * 11 + bal, y - 30 - Math.abs(f) * -4, 6, f % 2 ? '#3d8a2a' : '#4fa236', true);
    }
  }
  var ELENCO_QUINTAL = [
    { tipo: 'acai', x: 450, y: 668, s: 1.0 }, { tipo: 'ipe', x: 750, y: 680, s: 0.9 }
  ];
  function desenharTitulo(t) {
    var dtm = passoMenu(t), k = escalaReal();
    garantirArte();
    fundoQuintalPronto();
    if (!camadas.fundo) telaNoMundo(ui.fundoTitulo, 0);
    nuvensCeu(t);
    desenharVidaQuintal(t);
    desenharPlacas(t, dtm);
    desenharPorteira(t, dtm);
    // logotipo no céu
    if (!telaLogo || telaLogo.kf !== k) telaLogo = telaFora(700, 300, k, function () {
      ctx.translate(350, 150); ctx.rotate(-0.03);
      letreiro('Plantas', 0, -40, 96, '#ffd84a', '#2b1a12', 1);
      letreiro('versus', 0, 22, 44, '#fff6e0', '#2b1a12', 2);
      letreiro('Brasil', 0, 92, 108, '#4cc96a', '#2b1a12', 3);
    });
    ctx.save(); ctx.translate(W / 2, 120);
    var pulso = (RM ? 1 : 1 + Math.sin(t * 2) * 0.015) * 0.74;
    ctx.scale(pulso, pulso); ctx.drawImage(telaLogo, -350, -150, 700, 300);
    ctx.restore();
    // turma no gramado, do cache de sprites
    for (var i = 0; i < ELENCO_QUINTAL.length; i++) {
      var a = ELENCO_QUINTAL[i], resp = RM ? 1 : 1 + Math.sin(t * 2.4 + i) * 0.025;
      ctx.save(); ctx.translate(a.x, a.y); ctx.scale(a.s / resp, a.s * resp);
      (function (a) { Sprites.desenhar('P_' + a.tipo, 'titulo|' + a.tipo, function (g) { DESENHO_PLANTA[a.tipo](g, 0, 0, 0.6, {}); }); })(a);
      ctx.restore();
    }
    desenharBarracaLoja(t, dtm);
    desenharCarrinhoMenu(t, dtm);
    desenharLivro(t, dtm);
    gramaDaFrente(t);
    desenharPainelMinigames(t);
    texto('versão __VERSAO__', VX0 + 14, H - 14, 14, 'rgba(255,255,255,0.9)', { fonte: FONTE, peso: '900', alinhar: 'left', contorno: 'rgba(0,0,0,0.45)', lw: 3 });
    registrar(VX0, H - 40, 130, 40, tocarVersao, { semSom: true });
    desenharTecladoAdm();
  }

  /* ================= CRÉDITOS (pela placa do quintal) ================= */
  function abrirCreditos() { irPara('creditos'); ui.creditos = { desde: ui.tempo }; }
  function desenharTelaCreditos(t) {
    if (!ui.creditos) ui.creditos = { desde: ui.tempo };
    fundoQuintalPronto();
    if (!camadas.fundo) telaNoMundo(ui.fundoTitulo, 0);
    quintalParado(t);
    ctx.fillStyle = 'rgba(20,30,12,0.3)'; ctx.fillRect(VX0, 0, VW, H);
    var dt = ui.tempo - ui.creditos.desde + CREDITOS_INICIO;
    var fim = dt >= CREDITOS_FIM;
    registrar(VX0, 0, VW, H, function () {
      if (ui.tempo - ui.creditos.desde + CREDITOS_INICIO < CREDITOS_FIM) { ui.creditos.desde = ui.tempo - CREDITOS_FIM + CREDITOS_INICIO; return; }
      voltarAoQuintal(W / 2, H / 2);
    }, { semSom: true });
    ctx.save(); ctx.translate(VX0 + 150, H - 6); ctx.scale(1.05, 1.05); desenharSamuLouco(t, !fim && Math.sin(t * 1.5) > 0.3); ctx.restore();
    cuscuz(VX0 + 270, H - 190, 1);
    desenharCreditos(dt, t, 'Toque para voltar ao quintal ▶');
  }
  // os objetos do quintal, parados, desenhados só das telinhas guardadas (fundo dos créditos)
  function quintalParado(t) {
    var pe = POS.porteira, fp = folhaPorteira(), L0 = POS.livro, cr = POS.carrinho;
    desenharVidaQuintal(t);
    ctx.drawImage(fp, pe.esq - 4, pe.topo - 4, fp.larguraMundo, fp.altMundo);
    ctx.save(); ctx.translate(pe.dir, pe.topo); ctx.scale(-1, 1); ctx.drawImage(fp, -4, -4, fp.larguraMundo, fp.altMundo); ctx.restore();
    ctx.save(); ctx.translate(600, 276); linha(-60, 0, -62, 30, '#6b4a2a', 3); linha(60, 0, 62, 30, '#6b4a2a', 3); por(placaJogar(), -100, 22); ctx.restore();
    por(telaCarrinhoMenu(), cr.x - 55 * cr.s, cr.y - 124 * cr.s);
    por(panelaMenu(), POS.panela.x - 35, POS.panela.y - 40); por(tampaMenu(), POS.panela.x - 35, POS.panela.y - 58);
    por(mioloLivro(), L0.lomba + 2, L0.base - L0.h + 2);
    var capa = capaLivro(); ctx.drawImage(capa, L0.lomba - 4, L0.base - L0.h - 4, capa.larguraMundo, capa.altMundo);
  }
  function voltarAoQuintal(x, y) { transicao(x, y, function () { irPara('titulo'); }, { espera: 0.2, zoom: 1.15 }); }

  /* ================= MAPA DE AVENTURAS (escolha de capítulo) ================= */
  // rio do mapa: linha do meio e largura; a ponte do Capítulo 3 atravessa em y ≈ 500
  var RIO_MAPA = [748, 96, 792, 220, 772, 352, 834, 500, 884, 618, 912, 716];
  var DESTINOS = [
    { id: 1, x: 250, y: 486, caixa: [118, 300, 280, 280], placa: [338, 532], foco: [250, 440] },
    { id: 2, x: 548, y: 372, caixa: [402, 140, 300, 280], placa: [652, 404], foco: [548, 320] },
    { id: 3, x: 834, y: 500, caixa: [720, 396, 236, 220], placa: [712, 586], foco: [834, 470] },
    { id: 4, x: 1060, y: 392, caixa: [944, 136, 250, 300], placa: [936, 428], foco: [1060, 330] }
  ];
  var CAMINHO_MAPA = [56, 716, 92, 640, 170, 566, 250, 500, 330, 506, 420, 470, 500, 404, 548, 382, 610, 404, 700, 470, 782, 500, 886, 500, 950, 470, 1010, 420, 1060, 400];
  function pontoRio(y) {
    for (var i = 0; i < RIO_MAPA.length - 2; i += 2) if (y <= RIO_MAPA[i + 3]) { var f = (y - RIO_MAPA[i + 1]) / (RIO_MAPA[i + 3] - RIO_MAPA[i + 1]); return RIO_MAPA[i] + (RIO_MAPA[i + 2] - RIO_MAPA[i]) * ez(f); }
    return RIO_MAPA[RIO_MAPA.length - 2];
  }
  function arvoreMapa(x, y, r, s, escura) {
    ARTE.sombraChao(ctx, x + 4, y + 4, r * 0.8, r * 0.22, 0.25);
    pint(retM(x - r * 0.12, y - r * 0.7, r * 0.24, r * 0.72), '#7a4f2a', '#53351f', null, s, 2);
    pint(bolhaM(x, y - r * 1.05, r, r * 0.85, s + 1, 0.14), escura ? '#2c6e34' : '#45a24a', escura ? '#1d4f25' : '#2f7d36', escura ? '#3f8a46' : '#72c46a', s + 1, 2.2);
  }
  function fundoAventura(X0, X1) {
    garantirArte();
    var i, x, y, LW = X1 - X0;
    // céu da beirada de cima e serra ao longe
    ctx.fillStyle = gradL(0, 0, 0, 150, ['#9fd6f5', '#d9f1fb']); ctx.fillRect(X0, 0, LW, 160);
    var serra = [X0, 160];
    for (x = X0; x <= X1; x += 50) serra.push(x, 112 - Math.abs(Math.sin(x / 130 + 0.6)) * 34 - Math.sin(x / 47) * 6);
    serra.push(X1, 160);
    pint(serra, '#9cc7c2', '#7fadab', null, 600, 1.4, { tr: 0.5 });
    // chão do mapa
    ctx.fillStyle = '#7fc35a'; ctx.fillRect(X0, 128, LW, H - 128);
    pint([X0, 128, X1, 128, X1, 150, X0, 156], '#93cf6b', null, null, 601, 0, { tr: 1 });
    for (i = 0; i < 22; i++) pint(bolhaM(X0 + pseudo(i + 610) * LW, 180 + pseudo(i + 620) * 500, 70 + pseudo(i + 630) * 80, 30, 610 + i, 0.25), i % 2 ? 'rgba(150,215,110,0.35)' : 'rgba(80,150,60,0.2)', null, null, 610 + i, 0);
    // árvores nas beiradas da tela larga (a floresta continua à direita)
    if (X0 < -60) { var be = [[-120, 250, 34], [-230, 420, 30], [-70, 560, 28], [-250, 620, 32], [-180, 180, 26]]; for (i = 0; i < be.length; i++) arvoreMapa(be[i][0], be[i][1], be[i][2], 1600 + i * 3, false); }
    if (X1 > W + 60) { for (i = 0; i < 14; i++) pint(bolhaM(1210 + pseudo(i + 1620) * 280, 140 + pseudo(i + 1630) * 300, 40 + pseudo(i + 1640) * 20, 32, 1620 + i, 0.18), ['#2c6e34', '#367f3c', '#245c2b'][i % 3], '#1a4720', '#4f9a4e', 1620 + i, 2); var bd = [[1260, 560, 30], [1400, 620, 28], [1330, 480, 26]]; for (i = 0; i < bd.length; i++) arvoreMapa(bd[i][0], bd[i][1], bd[i][2], 1660 + i * 3, i === 2); }
    for (i = 0; i < Math.round(300 * LW / W); i++) { x = X0 + pseudo(i + 640) * LW; y = 140 + pseudo(i + 650) * 560; ARTE.pincelada(ctx, x, y, x + 1, y - 4, x + (pseudo(i + 660) - 0.5) * 6, y - 9, 2.4, i % 3 ? 'rgba(60,130,40,0.7)' : 'rgba(40,100,30,0.6)', true); }
    // ---- região do Capítulo 1: jardim ensolarado com cerquinha branca ----
    pint(bolhaM(250, 430, 150, 118, 700, 0.1), '#97d46c', '#7fbf58', null, 700, 0, { tr: 1 });
    pint(ARTE.reto([150, 404, 350, 404, 350, 478, 150, 478], 20), '#8a5a34', '#6b4423', null, 701, 1.6);
    for (i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#7a4d2a' : '#8f5f37'; ctx.fillRect(158, 412 + i * 16, 184, 7); }
    for (i = 0; i < 9; i++) { var gx = 168 + i * 21; pint(bolhaM(gx, 410, 9, 8, 702 + i), '#4fae4a', '#2f7d36', null, 702 + i, 1.4); circ(gx + 3, 404, 3.2, ['#ff5d8f', '#ffd23f', '#ff8a3d'][i % 3]); }
    for (x = 140; x <= 360; x += 18) { if (x > 214 && x < 290) continue; pint([x - 5, 486, x - 5, 456, x, 448, x + 5, 456, x + 5, 486], '#fbfbf2', '#d8d8c6', null, 710 + x, 1.6); }
    pint(retM(140, 462, 74, 7), '#fbfbf2', '#d8d8c6', null, 711, 1.4); pint(retM(290, 462, 74, 7), '#fbfbf2', '#d8d8c6', null, 712, 1.4);
    for (i = 0; i < 3; i++) { var gs = 150 + i * 90; ARTE.risco(ctx, [gs, 404, gs + 2, 370], 3, '#3d8a2a', 0.3, 720 + i); for (var p = 0; p < 8; p++) { var pa = p / 8 * TAU; pint(bolhaM(gs + 2 + Math.cos(pa) * 10, 364 + Math.sin(pa) * 10, 6, 4, 730 + i * 8 + p, 0.1), '#ffd23f', '#e09a16', null, 730 + i * 8 + p, 1.2); } circ(gs + 2, 364, 6, '#7a4b22'); }
    arvoreMapa(132, 360, 40, 740, false);
    // casinha do quintal (de onde o jogador saiu)
    pint(retM(18, 590, 96, 64), '#f6b8c4', '#d08a9a', '#ffe0e6', 750, 2.2);
    pint([8, 594, 66, 548, 124, 594], '#c8553d', '#9a3a26', '#e88a6a', 751, 2.2);
    pint(retM(36, 612, 22, 22), '#9fd6f5', '#6aa8c8', null, 752, 1.6); pint(retM(74, 618, 22, 36), '#8a5a34', '#6b4423', null, 753, 1.6);
    // ---- região do Capítulo 2: morro de noite (um pedaço de céu escuro com lua) ----
    var noite = bolhaM(552, 272, 172, 150, 800, 0.08);
    pint(noite, '#233466', '#18244a', null, 800, 2.6);
    ctx.save(); ARTE.caminho(ctx, noite, true, 0, 800); ctx.clip();
    for (i = 0; i < 40; i++) circ(390 + pseudo(i + 810) * 330, 130 + pseudo(i + 820) * 150, 0.8 + pseudo(i + 830) * 1.6, 'rgba(255,255,230,' + (0.5 + pseudo(i + 840) * 0.5).toFixed(2) + ')');
    var morroN = [370, 430, 380, 330, 460, 300, 560, 316, 660, 296, 740, 330, 740, 430];
    pint(morroN, '#2e5a3c', '#1f4029', '#3f7a52', 801, 2);
    for (i = 0; i < 6; i++) pint(bolhaM(430 + i * 50, 324 - (i % 2) * 10, 24, 20, 802 + i, 0.15), '#24502f', '#173a20', null, 802 + i, 1.6);
    ctx.restore();
    circ(474, 178, 40, gradR(474, 178, 10, 44, ['rgba(255,250,210,0.5)', 'rgba(255,250,210,0)']));
    pint(bolhaM(474, 178, 22, 22, 810, 0.03), '#fff6c8', '#e8d896', null, 810, 2);
    circ(486, 172, 18, '#233466');
    // ---- rio ----
    var mg = [], mgD = [];
    for (y = 90; y <= 716; y += 26) { var cx = pontoRio(y), lg = 30 + (y - 90) / 626 * 26; mg.push(cx - lg, y); mgD.unshift(cx + lg, y); }
    var areia = [], areiaD = [];
    for (y = 90; y <= 716; y += 26) { var cx2 = pontoRio(y), lg2 = 42 + (y - 90) / 626 * 30; areia.push(cx2 - lg2, y); areiaD.unshift(cx2 + lg2, y); }
    pint(areia.concat(areiaD), '#d9c08a', '#b89c62', null, 820, 1.6, { tr: 1 });
    pint(mg.concat(mgD), '#4fa8d8', '#3584b5', '#8fd0ef', 821, 2.4, { tr: 1 });
    for (i = 0; i < 18; i++) { y = 130 + i * 32; var bx = pontoRio(y) + (pseudo(i + 830) - 0.5) * 30; ARTE.risco(ctx, [bx - 10, y, bx, y - 2, bx + 12, y], 2, 'rgba(230,248,255,0.6)', 0.4, 830 + i); }
    // taboas na beira do rio
    for (i = 0; i < 10; i++) { y = 400 + i * 30; var tx = pontoRio(y) + (i % 2 ? 1 : -1) * (48 + (y - 90) / 626 * 30); ARTE.risco(ctx, [tx, y, tx + 2, y - 26], 2.4, '#4f8a2a', 0.3, 840 + i); pint(bolhaM(tx + 2, y - 30, 3.5, 8, 850 + i), '#7a4b22', '#53351f', null, 850 + i, 1.2); }
    // casinha de palafita na beira do rio
    pint(retM(950, 584, 8, 40), '#7a4f2a', '#53351f', null, 860, 1.6); pint(retM(1010, 584, 8, 40), '#7a4f2a', '#53351f', null, 861, 1.6);
    pint(retM(940, 548, 86, 42), '#d9a86a', '#b0814a', null, 862, 2); pint([932, 552, 983, 516, 1034, 552], '#a8763c', '#7a5226', null, 863, 2);
    pint(retM(974, 560, 18, 30), '#6b4423', '#4a2c17', null, 864, 1.4);
    // ---- região do Capítulo 4: floresta fechada com dois troncos gigantes na entrada ----
    pint(bolhaM(1080, 270, 170, 170, 900, 0.12), '#2f7a3a', '#235f2c', null, 900, 2);
    for (i = 0; i < 26; i++) { var fx = 940 + pseudo(i + 910) * 260, fy = 130 + pseudo(i + 920) * 250; pint(bolhaM(fx, fy, 36 + pseudo(i + 930) * 22, 30 + pseudo(i + 940) * 16, 910 + i, 0.18), ['#2c6e34', '#367f3c', '#245c2b'][i % 3], '#1a4720', '#4f9a4e', 910 + i, 2); }
    pint([1012, 396, 1016, 250, 1002, 200, 1030, 210, 1040, 300, 1040, 396], '#6b4a2a', '#4a3019', '#8c6640', 950, 2.4);
    pint([1080, 396, 1080, 300, 1090, 210, 1118, 200, 1104, 250, 1108, 396], '#6b4a2a', '#4a3019', '#8c6640', 951, 2.4);
    for (i = 0; i < 4; i++) { pint([1000 + i * 4, 396, 990 - i * 6, 404 + i, 1006 + i * 2, 400], '#5a3d22', null, null, 952 + i, 1.4); }
    pint(bolhaM(1060, 214, 80, 46, 956, 0.15), '#2c6e34', '#1a4720', '#4f9a4e', 956, 2.2);
    arvoreMapa(1170, 440, 34, 960, true); arvoreMapa(1150, 300, 30, 962, true);
    // ---- caminho de terra ligando tudo ----
    ctx.save();
    ARTE.caminho(ctx, CAMINHO_MAPA, false, 0, 1);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#8a643a'; ctx.lineWidth = 34; ctx.stroke();
    ctx.strokeStyle = '#d7aa6c'; ctx.lineWidth = 26; ctx.stroke();
    ctx.setLineDash([3, 14]); ctx.strokeStyle = 'rgba(120,80,40,0.5)'; ctx.lineWidth = 5; ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    // ponte de madeira sobre o rio (Capítulo 3)
    var pY = 500;
    pint([780, pY - 8, 888, pY - 8, 892, pY + 14, 776, pY + 14], '#b88650', '#8a5e30', '#dcae74', 970, 2.4);
    for (i = 0; i < 9; i++) ARTE.risco(ctx, [784 + i * 12.5, pY - 6, 784 + i * 12.5, pY + 12], 1.4, 'rgba(90,55,20,0.6)', 0.3, 971 + i);
    // árvores e moitas espalhadas
    var arv = [[420, 560, 30], [640, 600, 34], [560, 650, 26], [330, 640, 28], [700, 180, 26], [380, 190, 26], [160, 220, 30], [1140, 640, 28]];
    for (i = 0; i < arv.length; i++) arvoreMapa(arv[i][0], arv[i][1], arv[i][2], 980 + i * 3, false);
    // rosa dos ventos
    ctx.save(); ctx.translate(1110, 600);
    circ(0, 0, 40, 'rgba(255,246,220,0.85)', CONT, 2.4);
    for (i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2); pint([0, -36, 8, 0, 0, 6, -8, 0], i ? '#c8553d' : '#e63946', null, null, 990 + i, 1.6); ctx.restore(); }
    texto('N', 0, -48, 16, '#3b2416', { fonte: FONTE_TIT });
    ctx.restore();
  }
  function fundoAventuraPronto() {
    var k = escalaReal();
    if (!ui.fundoAventura || ui.fundoAventura.kf !== k) ui.fundoAventura = telaLarga(fundoAventura);
    return ui.fundoAventura;
  }
  // ---- placa de madeira de cada destino (nome e progresso) ----
  function estadoCapitulo(cap) {
    var livre = L.capituloLiberado(ui.progresso, cap.id), pc = L.progCap(ui.progresso, cap.id);
    var venc = livre ? (pc.completo ? L.TOTAL_FASES : Math.max(0, pc.liberadas - 1)) : 0;
    return { livre: livre, completo: livre && !!pc.completo, venc: venc };
  }
  function placaDestino(cap, es) {
    return telaMenu('placaCap|' + cap.id + '|' + es.livre + '|' + es.venc + '|' + es.completo, 168, 92, function () {
      pint(retM(76, 50, 14, 40), '#8d5f35', '#5f3c1d', null, 1000 + cap.id, 2);
      pint(retM(6, 6, 156, 58), es.livre ? '#e2a253' : '#a8957c', es.livre ? '#b2722e' : '#7e6e58', es.livre ? '#ffd79a' : '#c8b8a0', 1010 + cap.id, 2.6);
      texto(cap.nome, 84, 24, cap.nome.length > 15 ? 16 : 18, '#3b2416', { fonte: FONTE_TIT });
      if (es.livre) {
        texto(es.venc + '/' + L.TOTAL_FASES + ' fases', 84, 46, 15, '#5a3416', { fonte: FONTE, peso: '900' });
        if (es.completo) { estrela(150, 12, 13, '#ffd23f'); }
      } else {
        ctx.save(); ctx.translate(36, 48); ctx.scale(0.38, 0.38); cadeado(0, 0, 1); ctx.restore();
        texto('bloqueado', 92, 46, 15, '#4a3a2a', { fonte: FONTE, peso: '900' });
      }
    });
  }
  // ---- entradas físicas de cada capítulo ----
  function entradaJardim(d, abre, hov, t) {
    // portãozinho branco com arco de primavera
    var x = d.x, y = d.y;
    ARTE.risco(ctx, [x - 42, y, x - 42, y - 74], 7, '#e8e8d8', 0.3, 1100); ARTE.risco(ctx, [x + 42, y, x + 42, y - 74], 7, '#e8e8d8', 0.3, 1101);
    ctx.beginPath(); ctx.arc(x, y - 74, 42, Math.PI, TAU); ctx.strokeStyle = '#fbfbf2'; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = 'rgba(120,120,100,0.6)'; ctx.lineWidth = 1.6; ctx.stroke();
    for (var i = 0; i < 9; i++) { var a = Math.PI + i / 8 * Math.PI, fx = x + Math.cos(a) * 42, fy = y - 74 + Math.sin(a) * 42; circ(fx, fy, 7, i % 2 ? '#e64a8a' : '#ff7ab0', 'rgba(90,20,50,0.5)', 1.2); }
    var ang = Math.min(1.35, abre * 1.35 + hov * (0.18 + (RM ? 0 : Math.sin(t * 6) * 0.05)));
    for (var l = -1; l <= 1; l += 2) {
      ctx.save(); ctx.translate(x + l * 38, y - 52); ctx.transform(-l * Math.cos(ang), Math.sin(ang) * 0.12, 0, 1, 0, 0);
      for (var r = 0; r < 4; r++) { caixa(r * 9 + 1, -2 + (r % 2) * 3, 6, 50, 3, '#fbfbf2', '#9a9a86', 1.4); }
      caixa(0, 10, 37, 6, 2, '#fbfbf2', '#9a9a86', 1.2); caixa(0, 34, 37, 6, 2, '#fbfbf2', '#9a9a86', 1.2);
      ctx.restore();
    }
  }
  function entradaNoite(d, abre, hov, t) {
    // arco de cerca-viva com uma lamparina pendurada
    var x = d.x, y = d.y, luz = 0.55 + hov * 0.35 + abre * 0.9 + (RM ? 0 : Math.sin(t * 7) * 0.05 + Math.sin(t * 13) * 0.03);
    circ(x, y - 58, 70 * (0.8 + luz * 0.35), gradR(x, y - 58, 4, 70 * (0.8 + luz * 0.35), ['rgba(255,220,120,' + (0.45 * Math.min(1.4, luz)).toFixed(3) + ')', 'rgba(255,200,90,0)']));
    pint([x - 36, y, x - 36, y - 70, x - 20, y - 96, x + 20, y - 96, x + 36, y - 70, x + 36, y, x + 22, y, x + 22, y - 66, x + 12, y - 80, x - 12, y - 80, x - 22, y - 66, x - 22, y], '#1f4a2c', '#14341e', '#2f6a40', 1110, 2.2, { tr: 1.6 });
    for (var i = 0; i < 8; i++) { var a = Math.PI + i / 7 * Math.PI; pint(bolhaM(x + Math.cos(a) * 34, y - 66 + Math.sin(a) * 30, 12, 10, 1111 + i, 0.2), i % 2 ? '#24502f' : '#2c5e38', '#173a20', null, 1111 + i, 1.6); }
    // interior: escuro, e uma trilha clara quando abre
    if (abre > 0) { ctx.save(); ctx.globalAlpha = abre; pint([x - 14, y, x + 14, y, x + 6, y - 60, x - 6, y - 60], 'rgba(255,236,170,0.8)', null, null, 1120, 0); ctx.restore(); }
    var bal = RM ? 0 : Math.sin(t * 2.2) * 0.08 + hov * Math.sin(t * 7) * 0.06;
    ctx.save(); ctx.translate(x, y - 80); ctx.rotate(bal);
    linha(0, 0, 0, 16, '#3a3a3a', 2);
    pint([-8, 16, 8, 16, 10, 34, -10, 34], 'rgba(255,214,110,' + Math.min(1, 0.75 + luz * 0.2).toFixed(2) + ')', '#e0a030', null, 1121, 2, { grao: 0 });
    caixa(-9, 12, 18, 5, 2, '#5a5a5a'); caixa(-10, 33, 20, 5, 2, '#5a5a5a');
    ctx.restore();
  }
  function entradaRio(d, abre, hov, t) {
    // ponte: as tábuas pulam uma por uma (passos) e as cordas do corrimão balançam
    var x0 = 780, pY = 500;
    for (var i = 0; i < 9; i++) {
      var pulo = abre > 0 ? Math.max(0, Math.sin(Math.min(1, Math.max(0, abre * 1.6 - i * 0.08)) * Math.PI)) * 5 : hov * (RM ? 0 : Math.max(0, Math.sin(t * 6 - i * 0.7))) * 2.5;
      if (pulo > 0.2) caixa(x0 + 2 + i * 12.5, pY - 8 - pulo, 11, 20, 2, '#dcae74', '#8a5e30', 1.4);
    }
    var cord = RM ? 0 : Math.sin(t * 2) * 2 + hov * Math.sin(t * 6) * 3;
    for (var lado = 0; lado < 2; lado++) {
      var yy = pY - 26 + lado * 30;
      linha(x0, yy + 8, x0, yy - 6 + 20, '#6b4423', 4); linha(x0 + 110, yy + 8, x0 + 110, yy + 14, '#6b4423', 4);
      ARTE.risco(ctx, [x0, yy, x0 + 55, yy + 6 + cord, x0 + 110, yy], 2.4, '#c9a46a', 0.3, 1130 + lado);
    }
    // canoa amarrada balançando
    var b = RM ? 0 : Math.sin(t * 1.6) * 2.5;
    ctx.save(); ctx.translate(pontoRio(600) - 4, 600 + b); ctx.rotate(-0.5 + (RM ? 0 : Math.sin(t * 1.2) * 0.04));
    pint([-30, -4, 30, -4, 22, 8, -22, 8], '#a8763c', '#7a5226', '#d9a86a', 1132, 2);
    ctx.restore();
  }
  function entradaFloresta(d, abre, hov, t) {
    // cortina de cipós entre os dois troncos: balança no hover e se abre no toque
    var x = d.x, y = d.y;
    if (abre > 0) circ(x, y - 50, 60, gradR(x, y - 50, 4, 60, ['rgba(255,240,170,' + (0.7 * abre).toFixed(3) + ')', 'rgba(255,240,170,0)']));
    for (var i = 0; i < 6; i++) {
      var f = (i + 0.5) / 6, bx = x - 32 + f * 64, lado = f < 0.5 ? -1 : 1;
      var desvio = lado * abre * (26 + Math.abs(f - 0.5) * 20) + (RM ? 0 : Math.sin(t * 1.6 + i) * 3) + hov * (RM ? 0 : Math.sin(t * 5 + i) * 4);
      var comp = 92 - Math.abs(f - 0.5) * 30;
      ARTE.risco(ctx, [bx, y - 128, bx + desvio * 0.4, y - 128 + comp * 0.5, bx + desvio, y - 128 + comp], 3, '#2f7a32', 0.3, 1140 + i);
      for (var fo = 1; fo < 4; fo++) { var fy = y - 128 + comp * fo / 4, fx = bx + desvio * (fo / 4); ARTE.pincelada(ctx, fx, fy, fx + 6 * (fo % 2 ? 1 : -1), fy + 2, fx + 10 * (fo % 2 ? 1 : -1), fy + 8, 5, '#4fae4a', true); }
    }
  }
  var ENTRADAS = [entradaJardim, entradaNoite, entradaRio, entradaFloresta];
  // vida de cada região: sol, vaga-lumes e estrelas, água, folhas caindo
  function vidaAventura(t) {
    // sol do Jardim de Dia girando devagar
    var sp = solMapa();
    ctx.save(); ctx.translate(232, 236); ctx.rotate(RM ? 0 : t * 0.25); ctx.drawImage(sp, -60, -60, 120, 120); ctx.restore();
    pint(bolhaM(232, 236, 26, 26, 1200, 0.03), '#ffd84a', '#f2a51e', '#fff6c0', 1200, 2.2);
    circ(224, 232, 2.6, CONT); circ(240, 232, 2.6, CONT);
    ctx.beginPath(); ctx.arc(232, 239, 6, 0.2, Math.PI - 0.2); ctx.strokeStyle = CONT; ctx.lineWidth = 2.2; ctx.stroke();
    if (RM) return;
    borboleta(300 + Math.sin(t * 0.6) * 60, 370 + Math.sin(t * 1.3) * 20, t, '#ffd23f', 3);
    // estrelas piscando e vaga-lumes no morro da noite
    for (var i = 0; i < 6; i++) {
      var a = 0.5 + 0.5 * Math.sin(t * (1.5 + i * 0.4) + i * 2);
      if (a > 0.6) estrelinhaMapa(420 + pseudo(i + 1210) * 260, 150 + pseudo(i + 1220) * 90, 3 + a * 3, a);
    }
    for (i = 0; i < 6; i++) {
      var vx = 470 + pseudo(i + 1230) * 160 + Math.sin(t * 0.8 + i * 2) * 22, vy = 300 + pseudo(i + 1240) * 60 + Math.cos(t * 1.1 + i) * 14, br = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
      circ(vx, vy, 7 * br + 2, 'rgba(255,240,120,' + (0.25 * br).toFixed(3) + ')'); circ(vx, vy, 2, 'rgba(255,250,170,' + (0.5 + 0.5 * br).toFixed(3) + ')');
    }
    // água correndo no rio
    for (i = 0; i < 10; i++) {
      var q = (t * 0.06 + i / 10) % 1, y = 110 + q * 590, x = pontoRio(y) + (pseudo(i + 1250) - 0.5) * 34;
      ctx.globalAlpha = Math.sin(q * Math.PI) * 0.8;
      linha(x - 8, y, x + 8, y + 3, '#e6f8ff', 2.4);
      ctx.globalAlpha = 1;
    }
    // folhas caindo na floresta
    for (i = 0; i < 4; i++) {
      var qf = (t * 0.12 + i / 4) % 1, lx = 980 + pseudo(i + 1260) * 180 + Math.sin(t * 2 + i) * 14, ly = 180 + qf * 230;
      ctx.save(); ctx.globalAlpha = Math.sin(qf * Math.PI); ctx.translate(lx, ly); ctx.rotate(Math.sin(t * 3 + i) * 0.8);
      elip(0, 0, 6, 3, 0, i % 2 ? '#6fbf4a' : '#d8b13a', 'rgba(40,60,20,0.6)', 1);
      ctx.restore();
    }
  }
  function estrelinhaMapa(x, y, r, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
    ctx.beginPath(); for (var i = 0; i < 8; i++) { var an = i / 8 * TAU, rr = i % 2 ? r * 0.3 : r; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
    ctx.closePath(); ctx.fillStyle = '#fff7c8'; ctx.fill();
    ctx.restore();
  }
  function solMapa() {
    return telaMenu('solMapa', 120, 120, function () {
      ctx.translate(60, 60);
      for (var i = 0; i < 10; i++) { var a = i / 10 * TAU; ARTE.pincelada(ctx, Math.cos(a) * 30, Math.sin(a) * 30, Math.cos(a + 0.12) * 40, Math.sin(a + 0.12) * 40, Math.cos(a) * (i % 2 ? 48 : 56), Math.sin(a) * (i % 2 ? 48 : 56), 9, i % 2 ? '#ffc23a' : '#ffa62b'); }
    });
  }
  function bandeiraTitulo() {
    return telaMenu('bandeiraMapa', 460, 96, function () {
      pint([20, 30, 60, 22, 60, 70, 20, 78, 36, 52], '#b2722e', '#8a5420', null, 1300, 2.2);
      pint([440, 30, 400, 22, 400, 70, 440, 78, 424, 52], '#b2722e', '#8a5420', null, 1301, 2.2);
      pint(ARTE.reto([50, 14, 410, 14, 410, 70, 50, 70], 30), '#e2a253', '#b2722e', '#ffd79a', 1302, 2.8);
      ARTE.letreiro(ctx, 'Escolha o capítulo', 230, 42, 36, '#fff3c4', { s: 5, linha: 5.5 });
    });
  }
  var selMapa = null; // destino tocado (bloqueado: mostra o que falta)
  function quadroInfo(cap, es, d, alfa, t) {
    if (alfa < 0.03) return;
    var w = 270, h = es.livre ? 132 : 158;
    var x = d.x - w / 2, y = d.caixa[1] - h + 26;
    if (y < 92) y = d.y + 34;
    x = Math.max(VX0 + 8, Math.min(VX0 + VW - w - 8, x));
    var esc = 0.9 + 0.1 * ezSai(alfa);
    ctx.save(); ctx.globalAlpha *= Math.min(1, alfa * 1.3);
    ctx.translate(x + w / 2, y + h / 2); ctx.scale(esc, esc); ctx.translate(-w / 2, -h / 2);
    caixa(4, 6, w, h, 14, 'rgba(40,25,10,0.28)');
    caixa(0, 0, w, h, 14, '#f8ecc8', CONT, 3);
    texto('Capítulo ' + cap.id, 16, 20, 15, '#7a4b22', { fonte: FONTE, peso: '900', alinhar: 'left' });
    texto(cap.nome, 16, 46, 26, es.livre ? '#1e7a3e' : '#5a4a3a', { alinhar: 'left' });
    // dez bolinhas: uma para cada fase vencida
    for (var i = 0; i < L.TOTAL_FASES; i++) circ(22 + i * 23, 76, 8, i < es.venc ? '#ffd23f' : 'rgba(120,90,50,0.18)', 'rgba(60,40,20,0.6)', 1.6);
    if (es.livre) {
      texto(es.completo ? 'Capítulo vencido! Pode jogar de novo.' : es.venc + ' de ' + L.TOTAL_FASES + ' fases vencidas', 16, 100, 15, '#3b2416', { fonte: FONTE, peso: '800', alinhar: 'left' });
      if (RM || Math.sin(t * 5) > -0.4) texto('Toque para entrar ▶', w - 16, 120, 15, '#1e7a3e', { fonte: FONTE, peso: '900', alinhar: 'right' });
    } else {
      texto(cap.bloqueado ? 'Em breve!' : 'Para liberar: vença o Capítulo ' + (cap.precisa || cap.id - 1), 16, 100, 16, '#b3261e', { fonte: FONTE, peso: '900', alinhar: 'left' });
      var f = FALAS['capitulo' + cap.id];
      if (f && f[0]) {
        var linhas = quebrarTexto('SamuLouco: “' + f[0].texto + '”', w - 32, 'italic 700 12px ' + FONTE);
        for (var l = 0; l < Math.min(2, linhas.length); l++) texto(linhas[l] + (l === 1 && linhas.length > 2 ? '…' : ''), 16, 122 + l * 15, 12, '#6b4a2a', { fonte: FONTE, peso: 'italic 700', alinhar: 'left' });
      }
    }
    ctx.restore();
  }
  function desenharCapitulos(t) {
    var dtm = passoMenu(t);
    garantirArte();
    fundoAventuraPronto();
    if (!camadas.fundo) telaNoMundo(ui.fundoAventura, 0);
    nuvensCeu(t);
    vidaAventura(t);
    var caps = L.CHAPTERS, i, infoMostrar = null;
    for (i = 0; i < caps.length && i < DESTINOS.length; i++) {
      var cap = caps[i], d = DESTINOS[i], es = estadoCapitulo(cap), cx = d.caixa;
      (function (cap, d, es) {
        d.hov = alvoMenu('cap' + cap.id, cx[0], cx[1], cx[2], cx[3], function () {
          if (es.livre) {
            Som.tocar('comecar'); tocou('cap' + cap.id); selMapa = null;
            transicao(d.foco[0], d.foco[1], function () { ui.cap = cap.id; irPara('mapa'); }, { espera: 0.6, zoom: 1.7 });
          } else {
            Som.tocar('erro'); tocou('trava' + cap.id);
            selMapa = { id: cap.id, t0: ui.tempo };
          }
        }, dtm);
      })(cap, d, es);
      var dc = desdeToque('cap' + cap.id), abre = dc < 0 ? 0 : ezSai(dc / 0.5);
      // destaque do destino: um brilho no chão quando o cursor passa
      if (d.hov > 0.02 && es.livre) { ctx.save(); ctx.globalAlpha = d.hov * 0.5; ARTE.sombraChao(ctx, d.x, d.y + 4, 70, 16, 1); ctx.restore(); circ(d.x, d.y - 40, 90, gradR(d.x, d.y - 40, 10, 90, ['rgba(255,250,200,' + (0.35 * d.hov).toFixed(3) + ')', 'rgba(255,250,200,0)'])); }
      ENTRADAS[i](d, abre, es.livre ? d.hov : 0, t);
      if (!es.livre) {
        // destino trancado: névoa por cima, correntes e um cadeado que treme quando tocado
        ctx.save(); ctx.globalAlpha = 0.42; ARTE.caminho(ctx, ARTE.bolha(cx[0] + cx[2] / 2, cx[1] + cx[3] / 2, cx[2] * 0.52, cx[3] * 0.5, 12, 0.08, 1400 + i), true, 0, 1400 + i); ctx.fillStyle = '#4a4458'; ctx.fill(); ctx.restore();
        var tr = desdeToque('trava' + cap.id), sac = molaM(tr, 24, 4) * 0.35;
        linha(d.x - 44, d.y - 70, d.x + 44, d.y - 20, '#8a8f96', 5); linha(d.x + 44, d.y - 70, d.x - 44, d.y - 20, '#8a8f96', 5);
        ctx.save(); ctx.translate(d.x, d.y - 40); ctx.rotate(sac); ctx.scale(1.15 + Math.abs(sac) * 0.3, 1.15 + Math.abs(sac) * 0.3); cadeado(0, 0, 1); ctx.restore();
      }
      // plaquinha com nome e progresso
      var pr = d.placa, pb = (RM ? 0 : molaM(entrouHa('cap' + cap.id), 12, 4) * 0.12) + (RM ? 0 : Math.sin(t * 1.3 + i) * 0.015);
      ctx.save(); ctx.translate(pr[0], pr[1] + 46); ctx.rotate(pb); por(placaDestino(cap, es), -84, -88); ctx.restore();
      if (ui.mouse.dentro && d.hov > 0.05) infoMostrar = { cap: cap, es: es, d: d, a: d.hov };
      if (selMapa && selMapa.id === cap.id) { var st = ui.tempo - selMapa.t0; if (st < 4) infoMostrar = { cap: cap, es: es, d: d, a: Math.min(1, st * 6) * Math.min(1, (4 - st) * 2) }; else selMapa = null; }
    }
    // saída de volta para o quintal: plaquinha em forma de seta na porta de casa
    var hv = alvoMenu('voltaQuintal', VX0 + 4, 560, 220, 140, function () { Som.tocar('clique'); tocou('voltaQuintal'); voltarAoQuintal(90, 620); }, dtm);
    var rv = (RM ? 0 : Math.sin(t * 1.4) * 0.02) + hv * 0.08 + molaM(entrouHa('voltaQuintal'), 13, 4) * 0.12 + molaM(desdeToque('voltaQuintal'), 17, 3) * 0.3;
    ctx.save(); ctx.translate(VX0 + 150, 640); ctx.rotate(rv);
    linha(0, -10, 0, 54, '#6b4423', 7);
    por(placaSeta('Quintal', '', 150, true, 1500, function () { ctx.scale(0.8, 0.8); casinhaIcone(); }), -150, -48);
    ctx.restore();
    etiqueta('Voltar ao menu', VX0 + 90, 586, hv);
    // título e informações
    por(bandeiraTitulo(), W / 2 - 230, 8);
    if (infoMostrar) quadroInfo(infoMostrar.cap, infoMostrar.es, infoMostrar.d, infoMostrar.a, t);
  }
  function casinhaIcone() {
    pint([-12, -2, 0, -13, 12, -2], '#c8553d', '#9a3a26', null, 1510, 1.6);
    pint(retM(-9, -3, 18, 14), '#f6b8c4', '#d08a9a', null, 1511, 1.6);
  }

  /* ================= MAPA DE FASES (3.3): mais detalhe e mais vida =================
     O cenário de cada capítulo (céu, serra, gramado, caminho com pedrinhas e os enfeites:
     moitas, flores, pedras, cogumelos, juncos, samambaias...) é pintado uma vez numa tela
     guardada. Os enfeites são espalhados sem cair no caminho, nos medalhões nem nos botões.
     A cada quadro só mexem nuvens, borboletas, passarinhos, folhas e o marcador da fase. */
  function tracarCaminhoFases(g) {
    g.moveTo(-20, 300);
    for (var i = 0; i < NOS_MAPA.length; i++) {
      var a = i ? NOS_MAPA[i - 1] : { x: -20, y: 300 }, b = NOS_MAPA[i];
      if (i === 5) g.bezierCurveTo(1200, 300, 1160, 470, b.x, b.y);
      else g.bezierCurveTo((a.x + b.x) / 2, a.y, (a.x + b.x) / 2, b.y, b.x, b.y);
    }
    g.bezierCurveTo(20, 470, 40, 600, 160, 610);
    g.lineTo(600, 610);
  }
  // pontos do caminho (com a direção), calculados uma vez: servem para a beirada e para afastar enfeites
  var PONTOS_CAMINHO = null;
  function pontosCaminho() {
    if (PONTOS_CAMINHO) return PONTOS_CAMINHO;
    var segs = [], a = { x: -20, y: 300 }, i, k;
    for (i = 0; i < NOS_MAPA.length; i++) {
      var b = NOS_MAPA[i];
      segs.push(i === 5 ? [a.x, a.y, 1200, 300, 1160, 470, b.x, b.y] : [a.x, a.y, (a.x + b.x) / 2, a.y, (a.x + b.x) / 2, b.y, b.x, b.y]);
      a = b;
    }
    segs.push([a.x, a.y, 20, 470, 40, 600, 160, 610]);
    segs.push([160, 610, 306, 610, 453, 610, 600, 610]);
    var pts = [];
    for (i = 0; i < segs.length; i++) {
      var s = segs[i];
      for (k = 0; k < 40; k++) {
        var t = k / 40, u = 1 - t;
        var x = u * u * u * s[0] + 3 * u * u * t * s[2] + 3 * u * t * t * s[4] + t * t * t * s[6];
        var y = u * u * u * s[1] + 3 * u * u * t * s[3] + 3 * u * t * t * s[5] + t * t * t * s[7];
        var dx = 3 * u * u * (s[2] - s[0]) + 6 * u * t * (s[4] - s[2]) + 3 * t * t * (s[6] - s[4]);
        var dy = 3 * u * u * (s[3] - s[1]) + 6 * u * t * (s[5] - s[3]) + 3 * t * t * (s[7] - s[5]);
        var l = Math.hypot(dx, dy) || 1;
        pts.push([x, y, -dy / l, dx / l]);
      }
    }
    return (PONTOS_CAMINHO = pts);
  }
  function pertoDoCaminho(x, y, d) {
    var pts = pontosCaminho(), d2 = d * d;
    for (var i = 0; i < pts.length; i++) { var ax = pts[i][0] - x, ay = pts[i][1] - y; if (ax * ax + ay * ay < d2) return true; }
    return false;
  }
  // lugares livres para enfeites: fora do caminho, dos medalhões (com nome e estrelas) e dos botões
  function lugaresLivres(n, semente, minDist, y0) {
    var proib = [[24, 600, 170, 90], [W - 216, 600, 200, 90], [450, 560, 300, 110], [W - 96, 0, 96, 96], [20, 84, 420, 76], [360, 20, 480, 90], [176, 330, 100, 84]];
    var achados = [];
    for (var i = 0; i < n * 12 && achados.length < n; i++) {
      var x = 20 + pseudo(semente + i * 2) * (W - 40), y = (y0 || 165) + pseudo(semente + i * 2 + 1) * (H - 10 - (y0 || 165));
      var ok = !pertoDoCaminho(x, y, 39);
      for (var k = 0; ok && k < NOS_MAPA.length; k++) { var dx = x - NOS_MAPA[k].x, dy = (y - NOS_MAPA[k].y - 18) / 1.05; if (dx * dx + dy * dy < 98 * 98) ok = false; }
      for (k = 0; ok && k < proib.length; k++) { var r = proib[k]; if (x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3]) ok = false; }
      for (k = 0; ok && k < achados.length; k++) { var ax = achados[k][0] - x, ay = achados[k][1] - y; if (ax * ax + ay * ay < minDist * minDist) ok = false; }
      if (ok) achados.push([x, y, i]);
    }
    return achados.sort(function (a, b) { return a[1] - b[1]; });
  }
  // ---- enfeites pintados ----
  function moitaMapa(x, y, r, s, cores) {
    ARTE.sombraChao(ctx, x + 3, y + 2, r * 1.2, r * 0.3, 0.22);
    pint(bolhaM(x - r * 0.55, y - r * 0.45, r * 0.7, r * 0.6, s, 0.12), cores[0], cores[1], cores[2], s, 2);
    pint(bolhaM(x + r * 0.5, y - r * 0.4, r * 0.65, r * 0.55, s + 1, 0.12), cores[0], cores[1], cores[2], s + 1, 2);
    pint(bolhaM(x, y - r * 0.75, r * 0.8, r * 0.7, s + 2, 0.12), cores[0], cores[1], cores[2], s + 2, 2);
  }
  function floresMapa(x, y, s, paleta) {
    for (var i = 0; i < 5; i++) {
      var fx = x + (pseudo(s + i) - 0.5) * 34, fy = y + (pseudo(s + i + 9) - 0.5) * 12, h = 10 + pseudo(s + i + 3) * 10;
      ARTE.risco(ctx, [fx, fy, fx + 1, fy - h], 1.8, '#3d8a2a', 0.3, s + i);
      var cor = paleta[i % paleta.length];
      for (var p = 0; p < 5; p++) { var a = p / 5 * TAU; circ(fx + 1 + Math.cos(a) * 3.4, fy - h + Math.sin(a) * 3.4, 2.8, cor); }
      circ(fx + 1, fy - h, 2.2, '#ffe14d');
    }
  }
  function pedraMapa(x, y, r, s, escura) {
    ARTE.sombraChao(ctx, x + 2, y + 1, r * 1.1, r * 0.3, 0.2);
    pint(bolhaM(x, y - r * 0.4, r, r * 0.65, s, 0.16), escura ? '#7d8590' : '#a7aab0', escura ? '#5b626c' : '#7f838b', escura ? '#9aa2ad' : '#cfd2d6', s, 1.8);
  }
  function cogumeloMapa(x, y, k, cor, s) {
    pint(retM(x - 3 * k, y - 12 * k, 6 * k, 12 * k), '#f3ead6', '#d3c6a6', null, s, 1.4);
    pint(ARTE.bolha(x, y - 13 * k, 10 * k, 6 * k, 10, 0.05, s + 1), cor, escurecer(cor), null, s + 1, 1.6);
    circ(x - 4 * k, y - 15 * k, 1.6 * k, '#fff'); circ(x + 3 * k, y - 16 * k, 1.3 * k, '#fff'); circ(x + 1, y - 12 * k, 1.1 * k, '#fff');
  }
  function juncoMapa(x, y, s) {
    for (var i = -2; i <= 2; i++) {
      var h = 30 + pseudo(s + i + 5) * 18;
      ARTE.pincelada(ctx, x + i * 4, y, x + i * 5, y - h * 0.6, x + i * 7, y - h, 3, i % 2 ? '#4f8f3a' : '#3f7d30', true);
      if (i % 2 === 0) elip(x + i * 5.5, y - h * 0.82, 2.6, 7, 0, '#7a4b22');
    }
  }
  function samambaiaMapa(x, y, k, s) {
    for (var i = 0; i < 6; i++) {
      var a = -Math.PI / 2 + (i - 2.5) * 0.42, L = (24 + pseudo(s + i) * 10) * k;
      var ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L * 0.8;
      ARTE.pincelada(ctx, x, y, (x + ex) / 2 + Math.cos(a + 1.2) * 6, (y + ey) / 2 - 6, ex, ey, 5 * k, i % 2 ? '#2f7a3a' : '#3c8f42', true);
    }
  }
  function bromeliaMapa(x, y, s) {
    for (var i = 0; i < 7; i++) { var a = Math.PI + 0.25 + i / 6 * (Math.PI - 0.5); ARTE.pincelada(ctx, x, y, x + Math.cos(a) * 12, y + Math.sin(a) * 12 - 4, x + Math.cos(a) * 20, y + Math.sin(a) * 16, 4.5, i % 2 ? '#2d7a3f' : '#45a24a', true); }
    pint(ARTE.bolha(x, y - 8, 5, 8, 8, 0.1, s), '#e8384f', '#a51f33', '#ff7a8a', s, 1.4);
  }
  function tocoMapa(x, y, r, s) {
    ARTE.sombraChao(ctx, x + 3, y + 2, r * 1.3, r * 0.35, 0.25);
    pint(retM(x - r, y - r * 1.1, r * 2, r * 1.1), '#7a4f2a', '#53351f', '#9a6a3c', s, 2);
    pint(ARTE.bolha(x, y - r * 1.1, r, r * 0.38, 12, 0.04, s + 1), '#c89a62', '#9a6a3c', null, s + 1, 1.8);
    ctx.beginPath(); ctx.ellipse(x, y - r * 1.1, r * 0.55, r * 0.2, 0, 0, TAU); ctx.strokeStyle = 'rgba(110,70,30,0.6)'; ctx.lineWidth = 1.4; ctx.stroke();
  }
  function placaInicio(x, y) {
    ARTE.risco(ctx, [x, y, x + 1, y - 46], 5, '#7a4b22', 0.3, 1801);
    pint(ARTE.reto([x - 34, y - 62, x + 24, y - 62, x + 40, y - 49, x + 24, y - 36, x - 34, y - 36], 22), '#d99a4e', '#a26a2c', '#f6c98a', 1802, 2.4);
    texto('Início', x, y - 49, 15, '#5a3416', { fonte: FONTE, peso: '900' });
  }
  function serraMapa(cor, sombra, y0, alt, s) {
    var serra = [0, 160];
    for (var x = 0; x <= W; x += 50) serra.push(x, y0 - Math.abs(Math.sin(x / 130 + s)) * alt - Math.sin(x / 47 + s) * 6);
    serra.push(W, 160);
    pint(serra, cor, sombra, null, 600 + s, 1.4, { tr: 0.5 });
  }
  function fundoDoMapaFases(cap) {
    garantirArte();
    var b0 = ARTE.boil; ARTE.boil = 0;
    try { fundoDoMapaFases2(cap); } finally { ARTE.boil = b0; }
  }
  function fundoDoMapaFases2(cap) {
    var i, x, y, noite = cap === 2, rio = cap === 3, mata = cap === 4;
    // ---- céu e horizonte ----
    if (mata) {
      ctx.fillStyle = gradL(0, 0, 0, 160, ['#1f5a2e', '#2f7440', '#3f8a46']); ctx.fillRect(0, 0, W, 160);
      for (i = 0; i < 10; i++) { x = 20 + i * 128 + pseudo(i + 300) * 50; pint(retM(x, -10, 24 + pseudo(i + 310) * 14, 170), i % 2 ? '#5a3d22' : '#6b4a2a', '#3f2a16', '#8a6440', 1700 + i, 1.8); }
      for (i = 0; i < 26; i++) pint(bolhaM(pseudo(i + 400) * W, pseudo(i + 450) * 60 - 6, 50 + pseudo(i + 460) * 40, 28 + pseudo(i + 470) * 14, 1710 + i, 0.2), ['#2c6e34', '#367f3c', '#245c2b'][i % 3], '#1a4720', '#4f9a4e', 1710 + i, 2);
      for (i = 0; i < 9; i++) { x = 60 + pseudo(i + 480) * (W - 120); ARTE.risco(ctx, [x, 20, x + 8, 70, x - 4, 110 + pseudo(i + 490) * 30], 2.6, '#2f5a22', 0.6, 1740 + i); circ(x - 4, 112 + pseudo(i + 490) * 30, 4, '#3f8a2e'); }
    } else if (noite) {
      ceuNoite(160);
      serraMapa('#1d2c55', '#141f40', 128, 30, 0.9);
      for (i = 0; i < 7; i++) { x = 120 + i * 160 + pseudo(i + 520) * 60; y = 136 - pseudo(i + 530) * 14; ctx.fillStyle = '#121a36'; ctx.fillRect(x - 14, y - 14, 28, 18); ctx.beginPath(); ctx.moveTo(x - 18, y - 14); ctx.lineTo(x, y - 28); ctx.lineTo(x + 18, y - 14); ctx.fill(); if (i % 2 === 0) { ctx.fillStyle = '#ffd96a'; ctx.fillRect(x - 5, y - 9, 6, 6); } }
    } else {
      ctx.fillStyle = gradL(0, 0, 0, 160, ['#7cc4f2', '#b6e2f9', '#e3f5fc']); ctx.fillRect(0, 0, W, 160);
      circ(80, 52, 46, gradR(80, 52, 10, 60, ['rgba(255,240,170,0.7)', 'rgba(255,240,170,0)']));
      serraMapa('#9cc7c2', '#7fadab', 116, 34, 0.6);
      serraMapa(rio ? '#7fb79a' : '#8fc77a', rio ? '#5f9a7e' : '#6eaa5c', 136, 18, 2.1);
      for (i = 0; i < 14; i++) { x = pseudo(i + 540) * W; y = 134 - pseudo(i + 550) * 8; pint(bolhaM(x, y - 8, 9, 10, 1760 + i, 0.15), rio ? '#4f8f5a' : '#4f9a46', '#336b33', null, 1760 + i, 1.2); }
      if (!rio) { // casinha de sítio lá longe
        pint(retM(930, 112, 34, 22), '#f3e3c3', '#cdb894', null, 1790, 1.4); pint([925, 114, 947, 98, 969, 114], '#c8553d', '#9a3a26', null, 1791, 1.4);
        ctx.fillStyle = '#7a4b22'; ctx.fillRect(943, 122, 7, 12);
      }
    }
    // ---- chão ----
    var chao = mata ? '#3f7f34' : (noite ? '#245a3e' : (rio ? '#6fb85a' : '#7fc35a'));
    ctx.fillStyle = chao; ctx.fillRect(0, 140, W, H - 140);
    pint([0, 140, W, 140, W, 158, 0, 164], mata ? '#4a8f3e' : (noite ? '#2c6a48' : '#93cf6b'), null, null, 601, 0, { tr: 1 });
    for (i = 0; i < 24; i++) pint(bolhaM(pseudo(i + 610) * W, 190 + pseudo(i + 620) * 500, 70 + pseudo(i + 630) * 80, 30, 610 + i, 0.25), noite ? (i % 2 ? 'rgba(60,120,90,0.3)' : 'rgba(10,30,30,0.25)') : (i % 2 ? 'rgba(150,215,110,0.35)' : 'rgba(60,120,40,0.2)'), null, null, 610 + i, 0);
    if (rio) {
      // o rio passa por baixo do caminho, com margem de areia
      var rioP = [0, 372]; for (x = 0; x <= W; x += 60) rioP.push(x, 380 + Math.sin(x / 190) * 30 - (x > 300 && x < 900 ? 10 : 0));
      for (x = W; x >= 0; x -= 60) rioP.push(x, 470 + Math.sin(x / 170 + 1) * 26);
      pint(rioP, '#e8d39a', '#cdb57a', null, 1770, 0, { tr: 1 });
      var agua = [0, 386]; for (x = 0; x <= W; x += 60) agua.push(x, 392 + Math.sin(x / 190) * 30 - (x > 300 && x < 900 ? 10 : 0));
      for (x = W; x >= 0; x -= 60) agua.push(x, 458 + Math.sin(x / 170 + 1) * 26);
      pint(agua, '#3a9ab0', '#2a7a90', '#6fc3d3', 1771, 2);
      for (i = 0; i < 30; i++) { x = pseudo(i + 40) * W; y = 410 + pseudo(i + 70) * 40 + Math.sin(x / 190) * 20; linha(x, y, x + 22, y, 'rgba(230,250,245,0.45)', 2.2); }
      for (i = 0; i < 6; i++) { x = 80 + pseudo(i + 1780) * 1040; y = 420 + pseudo(i + 1785) * 30 + Math.sin(x / 190) * 20; pint(ARTE.bolha(x, y, 14, 7, 10, 0.05, 1786 + i), '#4fae4a', '#2f7d36', null, 1786 + i, 1.4); if (i % 2) circ(x + 4, y - 3, 3, '#ff9ec2'); }
    }
    // capim: pinceladinhas no gramado todo
    for (i = 0; i < 320; i++) { x = pseudo(i + 640) * W; y = 165 + pseudo(i + 650) * 535; ARTE.pincelada(ctx, x, y, x + 1, y - 4, x + (pseudo(i + 660) - 0.5) * 6, y - 9, 2.4, noite ? (i % 3 ? 'rgba(20,60,45,0.7)' : 'rgba(80,140,110,0.45)') : (i % 3 ? 'rgba(60,130,40,0.7)' : 'rgba(40,100,30,0.6)'), true); }
    if (mata) for (i = 0; i < 4; i++) { var ax0 = 700 + i * 110, ay0 = 330 + (i % 2) * 60; pint(ARTE.bolha(ax0 + 45, ay0 + 25, 52, 28, 12, 0.12, 1795 + i), '#3c3f46', '#25272c', '#5a5e66', 1795 + i, 2.2); caixa(ax0 + 14, ay0 + 22, 18, 5, 2, '#f2c230'); caixa(ax0 + 50, ay0 + 22, 18, 5, 2, '#f2c230'); ARTE.risco(ctx, [ax0 + 30, ay0 + 8, ax0 + 38, ay0 + 18, ax0 + 33, ay0 + 30], 1.4, 'rgba(0,0,0,0.5)', 0.4, 1799 + i); }
    // ---- caminho de terra com beirada pintada e pedrinhas ----
    ctx.beginPath(); tracarCaminhoFases(ctx);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 52; ctx.save(); ctx.translate(0, 5); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = noite ? '#5a3a22' : '#7a4b22'; ctx.lineWidth = 46; ctx.stroke();
    ctx.strokeStyle = noite ? '#9a7a55' : '#c8955a'; ctx.lineWidth = 36; ctx.stroke();
    ctx.strokeStyle = noite ? 'rgba(200,170,120,0.25)' : 'rgba(240,200,140,0.55)'; ctx.lineWidth = 14; ctx.save(); ctx.translate(-2, -4); ctx.stroke(); ctx.restore();
    ctx.setLineDash([12, 16]); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]);
    // pedrinhas e tufos na beirada (sorteados e testados contra o traço do caminho)
    var pc0 = pontosCaminho(), beira = [];
    for (i = 0; i < pc0.length; i += 2) {
      var lado = pseudo(i + 3000) < 0.5 ? -1 : 1, dd = 20 + pseudo(i + 3001) * 6;
      x = pc0[i][0] + pc0[i][2] * dd * lado; y = pc0[i][1] + pc0[i][3] * dd * lado;
      if (x > 4 && x < W - 4 && y > 160 && !pertoDoCaminho(x, y, 19)) beira.push([x, y, i]);
    }
    for (i = 0; i < beira.length; i++) {
      var b = beira[i];
      if (i % 3 === 0) ARTE.pincelada(ctx, b[0], b[1] + 2, b[0] + 2, b[1] - 6, b[0] + (pseudo(b[2]) - 0.5) * 8, b[1] - 13, 3, noite ? '#2f6a4a' : '#4f9a36', true);
      else elip(b[0], b[1], 3 + pseudo(b[2] + 1) * 3, 2 + pseudo(b[2] + 2) * 2, pseudo(b[2]) * 3, noite ? '#7a7f8a' : '#a49a8a', 'rgba(60,40,20,0.5)', 1);
    }
    placaInicio(222, 404);
    // ---- enfeites de cada capítulo ----
    var lug = lugaresLivres(mata ? 30 : 34, 2000 + cap * 97, 54);
    var paleta = noite ? ['#f4f1ff', '#c9b8ff', '#9fd0ff'] : ['#ff5d8f', '#ffd23f', '#ff8a3d', '#c77dff', '#ffffff'];
    for (i = 0; i < lug.length; i++) {
      x = lug[i][0]; y = lug[i][1]; var s = 2100 + i * 7, tipo = (lug[i][2] * 7 + i) % 6;
      if (rio && y > 360 && y < 490) { if (tipo % 2) juncoMapa(x, y, s); continue; } // na água só juncos
      if (mata) {
        if (tipo === 0) arvoreMapa(x, y + 4, 26 + pseudo(s) * 8, s, true);
        else if (tipo === 1 || tipo === 4) samambaiaMapa(x, y, 1 + pseudo(s) * 0.3, s);
        else if (tipo === 2) bromeliaMapa(x, y, s);
        else if (tipo === 3) tocoMapa(x, y, 12, s);
        else cogumeloMapa(x, y, 1, '#e07a1f', s);
      } else if (noite) {
        if (tipo === 0 || tipo === 3) moitaMapa(x, y, 20 + pseudo(s) * 8, s, ['#1f5a3e', '#143d2a', '#2f7a55']);
        else if (tipo === 1 || tipo === 4) floresMapa(x, y, s, paleta);
        else if (tipo === 2) cogumeloMapa(x, y, 1.1, '#5ad1e0', s);
        else pedraMapa(x, y, 10, s, true);
      } else {
        if (tipo === 0) (rio ? arvoreMapa : arvoreMapa)(x, y + 4, 24 + pseudo(s) * 10, s, false);
        else if (tipo === 1 || tipo === 4) floresMapa(x, y, s, paleta);
        else if (tipo === 2) moitaMapa(x, y, 18 + pseudo(s) * 8, s, ['#4fae4a', '#2f7d36', '#7fd06a']);
        else if (tipo === 3) pedraMapa(x, y, 9 + pseudo(s) * 6, s, false);
        else if (rio) juncoMapa(x, y, s);
        else cogumeloMapa(x, y, 1, '#e8384f', s);
      }
    }
    if (rio) { casinhaPalafita(1110, 150, 70, 60); }
    else if (!mata && !noite) { coqueiro(1150, 214, 0.32, 0); }
    else if (noite) { // poste de luz da rua
      ARTE.risco(ctx, [1160, 214, 1160, 150], 5, '#2a2a3a', 0.2, 1810); circ(1160, 146, 22, gradR(1160, 146, 2, 24, ['rgba(255,230,140,0.7)', 'rgba(255,230,140,0)'])); circ(1160, 146, 6, '#ffe9a0', '#2a2a3a', 2);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.1)'; ctx.fillRect(0, 140, W, 6);
  }
  // ---- o que mexe no mapa de fases (barato: poucas formas por quadro) ----
  function vidaDoMapa(t, cap) {
    var i, noite = cap === 2, rio = cap === 3, mata = cap === 4;
    if (!noite && !mata) {
      var sp = spritePufe(1);
      ctx.save(); ctx.globalAlpha = 0.9;
      var n1 = RM ? 260 : ((t * 9) % (W + 400)) - 200, n2 = RM ? 820 : ((t * 6 + 650) % (W + 400)) - 200;
      ctx.drawImage(sp, n1 - 60, 22, 120, 58); ctx.drawImage(sp, n2 - 46, 60, 92, 44);
      ctx.restore();
    }
    if (RM) return;
    // passarinhos atravessando o céu de vez em quando
    if (!noite) {
      var ciclo = (t % 14) / 14;
      if (ciclo < 0.6) for (i = 0; i < 3; i++) {
        var bx = -60 + ciclo / 0.6 * (W + 120) + i * 26, by = 96 - i * 9 + Math.sin(t * 2 + i) * 4, asa = Math.sin(t * 14 + i * 1.3) * 5;
        ctx.beginPath(); ctx.moveTo(bx - 7, by - asa); ctx.quadraticCurveTo(bx - 3, by - 3, bx, by); ctx.quadraticCurveTo(bx + 3, by - 3, bx + 7, by - asa);
        ctx.strokeStyle = mata ? '#e8f0d0' : '#2b1a12'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.stroke();
      }
    }
    if (noite) {
      desenharVagalumes(t, W);
      // estrela cadente a cada 9 s
      var ec = (t % 9) / 9;
      if (ec < 0.08) { var ex = 200 + ec / 0.08 * 500, ey = 20 + ec / 0.08 * 70; linha(ex - 40, ey - 6, ex, ey, 'rgba(255,255,230,0.8)', 2.4); circ(ex, ey, 2.6, '#fffbe6'); }
    } else if (mata) {
      // folhas caindo das copas
      for (i = 0; i < 6; i++) {
        var fq = ((t * (0.07 + i * 0.012) + pseudo(i + 1900)) % 1), fx = pseudo(i + 1910) * W + Math.sin(t * 1.3 + i) * 26, fy = 60 + fq * 600;
        ctx.save(); ctx.translate(fx, fy); ctx.rotate(Math.sin(t * 2 + i) * 0.9); ctx.globalAlpha = fq > 0.85 ? (1 - fq) / 0.15 : 1;
        elip(0, 0, 7, 3.2, 0, i % 2 ? '#3f8a2e' : '#c9a23a', 'rgba(30,40,10,0.6)', 1); ctx.restore();
      }
      borboletaRapida(560 + Math.sin(t * 0.33) * 220, 380 + Math.sin(t * 0.8) * 30, t, '#3fa9ff', 3);
      borboletaRapida(300 + Math.sin(t * 0.27 + 1) * 140, 640 + Math.cos(t * 0.6) * 20, t + 0.5, '#3fa9ff', 4);
    } else {
      borboletaRapida(560 + Math.sin(t * 0.33) * 260, 385 + Math.sin(t * 0.8) * 28, t, '#ffd23f', 1);
      borboletaRapida(860 + Math.sin(t * 0.27 + 2) * 90, 640 + Math.cos(t * 0.6) * 22, t + 0.4, '#ff8fab', 2);
      borboletaRapida(330 + Math.sin(t * 0.21 + 4) * 90, 405 + Math.cos(t * 0.5) * 14, t + 0.8, '#ffffff', 5);
      if (rio) {
        // brilho da correnteza e um peixinho pulando
        for (i = 0; i < 8; i++) { var rx = ((t * 30 + i * 160) % (W + 60)) - 30, ry = 418 + (i % 3) * 13 + Math.sin(rx / 190) * 22; linha(rx, ry, rx + 16, ry, 'rgba(255,255,255,0.6)', 2); }
        var pq = (t % 6) / 6;
        if (pq < 0.12) { var pf = pq / 0.12, px0 = 680 + pf * 60, py0 = 430 - Math.sin(pf * Math.PI) * 34; ctx.save(); ctx.translate(px0, py0); ctx.rotate(-0.9 + pf * 1.8); elip(0, 0, 9, 4.5, 0, '#ff9a3d', CONT, 1.4); ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-14, -4); ctx.lineTo(-14, 4); ctx.closePath(); ctx.fillStyle = '#ff9a3d'; ctx.fill(); ctx.restore(); }
      }
    }
  }
  // borboleta guardada em telinhas (6 aberturas de asa por cor): 1 drawImage por quadro
  function borboletaRapida(x, y, t, cor, s) {
    var bate = RM ? 0.7 : 0.25 + Math.abs(Math.sin(t * 13 + s)) * 0.75, q = Math.round(bate * 5);
    var c = telaMenu('borb|' + cor + '|' + q, 44, 36, function () { borboleta(22, 18, 0, cor, (q / 5 - 0.25) / 0.75 > 0 ? Math.asin(Math.min(1, (q / 5 - 0.25) / 0.75)) - 0 : 0); });
    ctx.save(); ctx.translate(x, y); ctx.rotate(RM ? 0 : Math.sin(t * 2 + s) * 0.2);
    ctx.drawImage(c, -22, -18, 44, 36);
    ctx.restore();
  }
  // marcador da fase da vez: anel que pulsa, setinha que pula e o Açaí esperando ao lado
  function marcadorDaFase(t, pc) {
    if (pc.completo) return;
    var n = Math.min(L.TOTAL_FASES, pc.liberadas), no = NOS_MAPA[n - 1];
    if (!no) return;
    var p = RM ? 0.5 : (t * 1.2) % 1;
    ctx.save();
    ctx.globalAlpha = (1 - p) * 0.8; ctx.beginPath(); ctx.arc(no.x, no.y, 54 + p * 22, 0, TAU); ctx.strokeStyle = '#fff3a0'; ctx.lineWidth = 5; ctx.stroke();
    ctx.restore();
    var pulo = RM ? 0 : Math.abs(Math.sin(t * 4)) * 9;
    ctx.save(); ctx.translate(no.x, no.y - 92 - pulo);
    ctx.beginPath(); ctx.moveTo(-12, -14); ctx.lineTo(12, -14); ctx.lineTo(12, -2); ctx.lineTo(20, -2); ctx.lineTo(0, 16); ctx.lineTo(-20, -2); ctx.lineTo(-12, -2); ctx.closePath();
    ctx.fillStyle = '#ff7a2f'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
    // o Açaí do quintal acompanha o jogador no mapa (pose do cache de sprites)
    var lado = no.x < 200 ? 1 : -1, ax = no.x + lado * 66, ay = no.y + 44, hop = RM ? 0 : Math.max(0, Math.sin(t * 3.2)) * 7;
    ARTE.sombraChao(ctx, ax, ay + 2, 18 - hop, 5, 0.25);
    ctx.save(); ctx.translate(ax, ay - hop); ctx.scale(0.42 * -lado, 0.42);
    Sprites.desenhar('P_acai', 'titulo|acai', function (g) { DESENHO_PLANTA.acai(g, 0, 0, 0.6, {}); });
    ctx.restore();
  }
