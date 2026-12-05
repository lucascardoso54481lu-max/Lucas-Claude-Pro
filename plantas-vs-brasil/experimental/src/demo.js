/* ============================================================
   ARTE NOVA — amostra jogável
   Telas: título → sementes → partida curta (com fala, pausa,
   vitória e derrota) e a galeria de animações. Regras simples,
   só para ver a arte em movimento: o jogo de verdade continua
   intacto no index.html.
   ============================================================ */
(function () {
  'use strict';
  var A = window.Arte, P = window.Personagens, C = window.Cenario, UI = window.UI, G = C.G;
  var W = 1200, H = 700, TAU = A.TAU, sin = Math.sin, cos = Math.cos, abs = Math.abs;

  var canvas = document.getElementById('tela'), ctx = canvas.getContext('2d');
  var escala = 1, offX = 0, offY = 0, dpr = 1, kFundo = 1;
  function redimensionar() {
    var toque = 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0;
    dpr = Math.min(window.devicePixelRatio || 1, toque ? 1.5 : 2);
    var vw = window.innerWidth, vh = window.innerHeight;
    canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
    escala = Math.min(vw / W, vh / H);
    offX = (vw - W * escala) / 2; offY = (vh - H * escala) / 2;
    var k = Math.min(2, Math.max(1, Math.round(dpr * escala * 4) / 4));
    if (k !== kFundo) { kFundo = k; fundos = {}; }
  }
  var fundos = {};
  function fundo(nome) {
    if (!fundos[nome]) fundos[nome] = nome === 'titulo' ? C.fundoTitulo(W, H, kFundo) : C.jardimDia(W, H, kFundo);
    return fundos[nome];
  }

  /* ---------------- estado geral ---------------- */
  var tela = 'titulo', tempo = 0, entrada = 0; // entrada: tempo desde que a tela abriu
  var mouse = { x: -1, y: -1 };
  var botoes = [];
  function irPara(t) { tela = t; entrada = 0; if (t === 'jogo') novaPartida(); }

  function botao(id, x, y, w, h, texto, acao, o) {
    o = o || {};
    var b = botao.mem[id] || (botao.mem[id] = { aperto: 0 });
    b.x = x; b.y = y; b.w = w; b.h = h; b.texto = texto; b.acao = acao;
    b.icone = o.icone; b.madeira = o.madeira; b.rot = o.rot; b.tam = o.tam; b.s = o.s || (id.length * 97 + 1100);
    b.sobre = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
    b.desligado = !!o.desligado;
    if (!b.desligado) botoes.push(b);
    g0.save(); if (b.desligado) g0.globalAlpha = 0.5;
    UI.botao(g0, b, tempo);
    g0.restore();
    return b;
  }
  botao.mem = {};
  function areaClique(x, y, w, h, acao) { botoes.push({ x: x, y: y, w: w, h: h, acao: acao, invisivel: true }); }
  var g0 = ctx; // contexto em que se desenha a tela lógica

  /* ---------------- animação "em dois" (12 desenhos por segundo) ----------------
     Como no desenho animado feito à mão, cada personagem é redesenhado 12 vezes por
     segundo numa telinha própria; nos outros quadros só se move a imagem pronta.
     O deslocamento pelo gramado continua liso (60 quadros), e o custo cai muito. */
  var CAIXA = { padrao: [-80, -175, 250, 190], boitata: [-100, -130, 340, 145], cuca: [-120, -190, 230, 205], abobora: [-70, -120, 140, 132] };
  function quadroCache(memo, w, h, k, q, desenho) {
    var cw = Math.ceil(w * k), ch = Math.ceil(h * k);
    if (!memo.cv || memo.cv.width !== cw || memo.cv.height !== ch) { memo.cv = A.tela(cw, ch); memo.q = null; }
    if (memo.q !== q) {
      memo.q = q;
      var g = memo.cv.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch);
      g.setTransform(k, 0, 0, k, 0, 0);
      var boil = A.boil; desenho(g); A.boil = boil;
    }
    return memo.cv;
  }
  // desenha o personagem na origem do contexto atual, usando o desenho guardado
  // desenhos prontos ficam num depósito comum: dois Açaís no mesmo estado e no mesmo
  // quadro da animação usam o mesmo desenho
  var deposito = {}, nDeposito = 0, livres = [];
  function limparDeposito() {
    for (var c in deposito) { if (deposito[c].usado < tempo - 0.5) { livres.push(deposito[c].cv); delete deposito[c]; nDeposito--; } }
  }
  function personagem(memo, tipo, st, t, kExtra) {
    var bx = CAIXA[tipo] || CAIXA.padrao, k = kFundo * (kExtra || 1), q = Math.floor(t * 12);
    var chave = tipo + '|' + k + '|' + q + '|' + JSON.stringify(st);
    var d = deposito[chave];
    if (!d) {
      if (nDeposito > 160) limparDeposito();
      var cw = Math.ceil(bx[2] * k), ch = Math.ceil(bx[3] * k), cv = null;
      for (var i = livres.length - 1; i >= 0; i--) if (livres[i].width === cw && livres[i].height === ch) { cv = livres.splice(i, 1)[0]; break; }
      if (!cv) cv = A.tela(cw, ch);
      var g = cv.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch); g.setTransform(k, 0, 0, k, 0, 0);
      var boil = A.boil;
      A.boil = A.tremer ? Math.floor(q / 1.5) % 3 : 0;
      g.translate(-bx[0], -bx[1]);
      P[tipo].desenho(g, q / 12, st);
      A.boil = boil;
      d = deposito[chave] = { cv: cv }; nDeposito++;
    }
    d.usado = tempo;
    g0.drawImage(d.cv, bx[0], bx[1], bx[2], bx[3]);
  }
  var memos = {};
  function memo(id) { return memos[id] || (memos[id] = {}); }

  /* ---------------- partículas de enfeite (flores de ipê caindo) ---------------- */
  var petalas = [];
  function enfeite(dt, cor) {
    if (petalas.length < 14 && Math.random() < dt * 2) petalas.push({ x: Math.random() * W, y: -10, vx: 10 + Math.random() * 25, vy: 25 + Math.random() * 20, a: Math.random() * TAU, s: (Math.random() * 999) | 0 });
    for (var i = petalas.length - 1; i >= 0; i--) {
      var p = petalas[i]; p.x += (p.vx + sin(tempo * 2 + p.s) * 20) * dt; p.y += p.vy * dt; p.a += dt * 2;
      if (p.y > H + 10) { petalas.splice(i, 1); continue; }
      A.pintar(g0, A.gota(p.x, p.y, 9, 6, p.a, 1.5), { cor: cor || '#f7c02c', linha: 1.2, grao: 0, tr: 0.3, s: p.s });
    }
  }

  /* ======================= TÍTULO ======================= */
  var tiroTitulo = { t: 0 };
  function desenharTitulo(dt) {
    g0.drawImage(fundo('titulo'), 0, 0, W, H);
    // a placa do título pendurada em dois cipós
    var bal = sin(tempo * 0.9) * 0.012, q12 = Math.floor(tempo * 12);
    g0.save(); g0.translate(600, -10); g0.rotate(bal);
    g0.drawImage(quadroCache(memo('placaTit'), 620, 290, kFundo, q12, function (g) {
    var g0 = g, tempo = q12 / 12; g.translate(310, 0);
    A.risco(g0, [-215, 0, -212, 40, -215, 88], 4, '#3f7a2a', 0.5, 2001);
    A.risco(g0, [215, 0, 218, 40, 215, 88], 4, '#3f7a2a', 0.5, 2002);
    for (var i = 0; i < 4; i++) {
      P.folha(g0, -214 + (i % 2 ? 4 : -4), 14 + i * 20, 14, 7, i % 2 ? 0.4 : 2.7, '#5aa344', '#2a6125', 2003 + i, 1.4);
      P.folha(g0, 214 + (i % 2 ? -4 : 4), 20 + i * 18, 14, 7, i % 2 ? 2.7 : 0.4, '#5aa344', '#2a6125', 2010 + i, 1.4);
    }
    UI.placa(g0, -280, 70, 560, 188, { madeira: 'clara', s: 2020 });
    A.letreiro(g0, 'Plantas', -10, 128, 84, '#8fd14f', { s: 21, linha: 9, brilho: '#e9ffd0', onda: tempo * 2 });
    // selo "vs"
    A.pintar(g0, A.bolha(210, 160, 30, 28, 10, 0.06, 2021), { cor: '#d63a2a', sombra: '#93211a', luz: '#ff8f6c', s: 2021, linha: 3 });
    A.letreiro(g0, 'vs', 210, 158, 34, '#fff4d6', { s: 22, linha: 5 });
    A.letreiro(g0, 'Brasil', -20, 208, 84, '#ffd23a', { s: 23, linha: 9, brilho: '#fff8d0', onda: tempo * 2 + 2 });
    P.folha(g0, -282, 82, 34, 15, 3.6, '#4f9a3c', '#2a6125', 2030);
    P.folha(g0, -270, 92, 28, 12, 2.4, '#5fa846', '#2a6125', 2031);
    P.folha(g0, 280, 240, 30, 13, -0.4, '#4f9a3c', '#2a6125', 2032);
    }), -310, 0, 620, 290);
    g0.restore();

    // a cena: o Açaí atira, o Saci pula o caroço e ri
    tiroTitulo.t += dt;
    var ciclo = tiroTitulo.t % 3.6, voo = ciclo - 0.1;
    var saciPulo = voo > 0.55 && voo < 1.15 ? sin((voo - 0.55) / 0.6 * Math.PI) : 0;
    desenhar('ipe', 160, 610, 1.45, { acao: (tempo % 7) < 0.7 ? 'ataque' : 'parado', ta: tempo % 7 });
    desenhar('acai', 330, 600, 1.7, { acao: 'ataque', ta: ciclo });
    desenhar('abobora', 470, 640, 1.2, {});
    if (voo > 0 && voo < 1.6) { g0.save(); g0.translate(330 + 88 * 1.7 / 1.7 + voo * 640, 600 - 66 * 1.7); P.semente(g0, 0, 0, tempo); g0.restore(); }
    g0.save(); g0.translate(0, -saciPulo * 90);
    desenhar('saci', 900, 610, 1.7, { andando: saciPulo > 0, humor: voo > 1.15 && voo < 2.2 ? 'feliz' : null });
    g0.restore();
    desenhar('curupira', 1060, 620, 1.55, {});
    enfeite(dt);

    var bx = 600 - 190;
    botao('jogar', bx, 300, 380, 74, 'Jogar a amostra', function () { irPara('escolha'); }, { icone: 'jogar', madeira: 'verde', rot: -0.015 });
    botao('galeria', bx + 20, 388, 340, 64, 'Galeria animada', function () { irPara('galeria'); }, { icone: 'moldura', rot: 0.012, tam: 30 });
    botao('antes', bx + 40, 466, 300, 54, 'O que muda', function () { irPara('antes'); }, { icone: 'livro', madeira: 'escura', rot: -0.01, tam: 26 });

    // carimbo de amostra
    g0.save(); g0.translate(1080, 40); g0.rotate(0.12); g0.globalAlpha = 0.85;
    A.tinta(g0, A.reto([-110, -26, 110, -26, 110, 26, -110, 26], 20), true, 3, 1, 2040, '#c4472e');
    A.letreiro(g0, 'AMOSTRA', 0, -6, 30, '#c4472e', { s: 24, linha: 0, sombra: false, torto: 0.03 });
    A.texto(g0, 'arte nova · experimental', 0, 15, 17, '#c4472e');
    g0.restore();
  }
  function desenhar(tipo, x, y, k, st) {
    g0.save(); g0.translate(x, y); g0.scale(k, k);
    var s2 = Object.assign({ acao: 'parado', ta: 9, vida: 1 }, st || {});
    if (s2.ta !== 9) s2.ta = Math.round(s2.ta * 12) / 12;
    personagem(memo('t_' + tipo), tipo, s2, tempo, k);
    g0.restore();
  }

  /* ======================= ESCOLHA DE SEMENTES ======================= */
  var CARTAS = { acai: 100, ipe: 50, abobora: 50, jaca: 150 };
  var ORDEM = ['acai', 'ipe', 'abobora', 'jaca'];
  var escolhidas = ['acai', 'ipe'];
  var LENDAS_RUA = [['saci', 830, 228, -0.06], ['curupira', 990, 222, 0.05], ['boitata', 880, 380, 0.03]];
  function polaroide(g, i, fundoSo) {
    var L = LENDAS_RUA[i], w = i === 2 ? 220 : 140;
    g.save(); g.translate(L[1] + 70, L[2] + 75); g.rotate(L[3]);
    var foto = A.reto([-w / 2 + 9, -67, w / 2 - 9, -67, w / 2 - 9, 50, -w / 2 + 9, 50], 20);
    if (fundoSo) {
      A.pintar(g, A.reto([-w / 2, -76, w / 2, -76, w / 2, 80, -w / 2, 80], 24), { cor: '#fdfaf2', sombra: '#e3dccb', s: 2130 + i, linha: 2, tr: 0.4, grao: 0.4 });
      A.pintar(g, foto, { cor: '#bfe3ea', s: 2133 + i, linha: 1.4, tr: 0.3, grao: 0.3 });
      g.save(); A.caminho(g, foto, true, 0, 2133 + i); g.clip(); g.fillStyle = '#8cc152'; g.fillRect(-w / 2, 20, w, 40); g.restore();
      A.texto(g, P[L[0]].nome, 0, 66, 21, '#3b2414');
    } else {
      A.caminho(g, foto, true, 0, 2133 + i); g.clip();
      g.translate(i === 2 ? -40 : 4, 44); g.scale(0.9, 0.9);
      personagem(memo('pol_' + i), L[0], { andando: true }, tempo, 0.9);
    }
    g.restore();
    if (fundoSo) { g.save(); g.translate(L[1] + 70, L[2] + 75); g.rotate(L[3]); UI.fita(g, -22, -86, 0.05, 2140 + i); g.restore(); }
  }
  function desenharEscolha(dt) {
    var i;
    // tudo o que não se mexe fica guardado numa tela só
    g0.drawImage(quadroCache(memo('escFundo'), W, H, kFundo, 1, function (g) {
      g.drawImage(fundo('jardim'), 0, 0, W, H);
      g.fillStyle = 'rgba(40,24,10,0.38)'; g.fillRect(0, 0, W, H);
      UI.caixote(g, 14, 8, 470, 108, 0);
      for (var i = 0; i < 4; i++) { var sx = 30 + i * 88; A.tinta(g, A.reto([sx, 18, sx + 78, 18, sx + 78, 106, sx, 106], 14), true, 1.6, 0.8, 2100 + i, 'rgba(255,240,200,0.35)'); }
      UI.papel(g, 60, 150, 680, 520, { pauta: true, s: 2110 });
      A.letreiro(g, 'Escolha suas sementes', 400, 190, 38, '#3f8a35', { s: 31, linha: 5 });
      for (i = 0; i < ORDEM.length; i++) A.texto(g, P[ORDEM[i]].papel, 110 + i * 150 + 60, 228 + 182, 18, '#6a4a2a');
      for (i = 0; i < 4; i++) {
        var lx = 110 + i * 150, ly = 440;
        g.save(); g.globalAlpha = 0.55; UI.pacote(g, lx, ly, 120, 150, 'ipe', 0, { s: 50 + i, lacrado: true, cor: '#bfa27a' }); g.restore();
        A.letreiro(g, '?', lx + 60, ly + 70, 60, '#fff4d6', { s: 40 + i, linha: 6 });
      }
      A.texto(g, 'Os outros pacotes ganham arte nova na etapa 2.', 400, 618, 21, '#6a4a2a');
      UI.papel(g, 780, 150, 380, 410, { s: 2120, cor: '#efe4c6' });
      A.letreiro(g, 'Quem vem pela rua', 970, 188, 30, '#c4472e', { s: 32, linha: 4 });
      for (i = 0; i < LENDAS_RUA.length; i++) polaroide(g, i, true);
    }), 0, 0, W, H);
    // caixote com as escolhidas
    for (i = 0; i < 4; i++) {
      if (!escolhidas[i]) continue;
      var tp = escolhidas[i];
      g0.drawImage(quadroCache(memo('cx_' + i), 90, 110, kFundo, tp, (function (tp) { return function (g) { g.translate(9, 12); UI.pacote(g, 0, 0, 74, 86, tp, 0, { custo: CARTAS[tp], parado: true }); }; })(tp)), 30 + i * 88 + 2 - 9, 19 - 12, 90, 110);
    }
    A.texto(g0, escolhidas.length + '/4', 448, 64, 24, '#fff4d6', { contorno: '#2b1a12', lc: 4 });
    // os quatro pacotes (com o bonequinho mexendo)
    var q12 = Math.floor(tempo * 12);
    for (i = 0; i < ORDEM.length; i++) {
      var tipo = ORDEM[i], px = 110 + i * 150, py = 228, esc = escolhidas.indexOf(tipo) >= 0;
      (function (tipo) {
        areaClique(px, py, 120, 160, function () {
          var k = escolhidas.indexOf(tipo);
          if (k >= 0) escolhidas.splice(k, 1); else if (escolhidas.length < 4) escolhidas.push(tipo);
        });
      })(tipo);
      g0.drawImage(quadroCache(memo('esc_' + tipo), 140, 186, kFundo, q12 + '|' + esc, (function (tipo, esc, i) { return function (g) { var bo = A.boil; A.boil = Math.floor(q12 / 1.5) % 3; g.translate(10, 14); UI.pacote(g, 0, 0, 120, 160, tipo, q12 / 12, { custo: CARTAS[tipo], escolhido: esc, s: i }); A.boil = bo; }; })(tipo, esc, i)), px - 10, py - 14, 140, 186);
    }
    for (i = 0; i < LENDAS_RUA.length; i++) polaroide(g0, i, false);
    botao('plantar', 820, 580, 320, 84, 'Plantar!', function () { irPara('jogo'); }, { icone: 'semente', madeira: 'verde', rot: 0.01, desligado: !escolhidas.length, tam: 40 });
    voltar();
  }
  function voltar() {
    var b = botao.mem._voltar || (botao.mem._voltar = {});
    botoes.push({ x: 1112, y: 6, w: 80, h: 80, acao: function () { irPara('titulo'); } });
    UI.botaoRedondo(g0, 1152, 46, 32, 'casa', tempo);
  }

  /* ======================= PARTIDA ======================= */
  var J;
  var VIDA = { curupira: 200, saci: 120, boitata: 300 };
  var VEL = { curupira: 22, saci: 40, boitata: 32 };
  var ROTEIRO = [[18, 'curupira', 2], [30, 'saci', 1], [40, 'curupira', 3], [50, 'boitata', 0], [58, 'saci', 4], [64, 'curupira', 2],
    [76, 'curupira', 0], [77, 'saci', 2], [79, 'boitata', 4], [81, 'curupira', 1], [83, 'curupira', 3],
    [100, 'boitata', 2], [103, 'saci', 0], [105, 'curupira', 4], [107, 'boitata', 1], [109, 'saci', 3]];
  var ONDAS = [6, 11]; // índices em que começa uma onda grande
  var FALAS = [
    ['Saci', 'saci', 'Ê, jardim bonito! Vai ficar mais bonito ainda todo pisadinho, ó!'],
    ['Curupira', 'curupira', 'Psiu, Saci... pisa devagar. A mata tá olhando. E esse açaí aí tá com uma cara de poucos amigos.']
  ];
  function novaPartida() {
    J = { sol: 150, pulo: 0, plantas: [], lendas: [], tiros: [], sois: [], fx: [], t: 0, prox: 0, fim: null, tFim: 0, sel: null, pa: false,
      recarga: {}, fala: 0, pausa: false, ceu: 6, aviso: 0 };
  }
  function cel(c, l) { return { x: G.X + c * G.CW + G.CW / 2, y: G.Y + l * G.CH + G.CH - 16 }; }
  function plantaEm(c, l) { for (var i = 0; i < J.plantas.length; i++) if (J.plantas[i].c === c && J.plantas[i].l === l) return J.plantas[i]; return null; }
  function plantar(tipo, c, l) {
    var p = cel(c, l);
    J.plantas.push({ tipo: tipo, c: c, l: l, x: p.x, y: p.y, vida: tipo === 'abobora' ? 1400 : 300, max: tipo === 'abobora' ? 1400 : 300, t0: J.t, prox: J.t + (tipo === 'ipe' ? 4 : 0.6), ta: 9, acao: 'parado', dor: 0, pavio: tipo === 'jaca' ? 0.001 : 0 });
    J.sol -= CARTAS[tipo];
    J.recarga[tipo] = tipo === 'jaca' ? 20 : tipo === 'abobora' ? 12 : 5;
    J.recarga[tipo + '_max'] = J.recarga[tipo];
    fx('terra', p.x, p.y);
  }
  function fx(tipo, x, y, o) { var e = { tipo: tipo, x: x, y: y, t0: J ? J.t : 0, s: (Math.random() * 999) | 0 }; if (o) for (var k in o) e[k] = o[k]; J.fx.push(e); return e; }

  function atualizarJogo(dt) {
    if (J.fala < FALAS.length || J.pausa) return;
    if (J.fim) { J.tFim += dt; atualizarEfeitos(dt); return; }
    J.t += dt;
    var t = J.t, i, j;
    for (var k in J.recarga) if (k.indexOf('_max') < 0 && J.recarga[k] > 0) J.recarga[k] = Math.max(0, J.recarga[k] - dt);
    J.pulo = Math.max(0, J.pulo - dt * 3);
    // lendas chegando
    while (J.prox < ROTEIRO.length && ROTEIRO[J.prox][0] <= t) {
      var r = ROTEIRO[J.prox];
      if (ONDAS.indexOf(J.prox) >= 0) J.aviso = 2.4;
      var lp = cel(0, r[2]);
      J.lendas.push({ tipo: r[1], l: r[2], x: W + 40, y: lp.y, vida: VIDA[r[1]], max: VIDA[r[1]], vel: VEL[r[1]], come: null, dor: 0, pulou: false, salto: 0, morto: 0, t0: (J.prox % 3) * 0.45 });
      J.prox++;
    }
    J.aviso = Math.max(0, J.aviso - dt);
    // sol do céu
    J.ceu -= dt;
    if (J.ceu <= 0) {
      J.ceu = 8;
      var sx = G.X + 60 + Math.random() * (G.COLS * G.CW - 120);
      J.sois.push({ x: sx, y: -30, alvo: G.Y + 80 + Math.random() * 380, valor: 25, vida: 12, voa: 0 });
    }
    // plantas
    for (i = J.plantas.length - 1; i >= 0; i--) {
      var p = J.plantas[i];
      p.dor = Math.max(0, p.dor - dt * 3); p.ta += dt;
      if (p.vida <= 0) { fx('puf', p.x, p.y - 40, { cor: '#c9b48a' }); J.plantas.splice(i, 1); continue; }
      if (p.tipo === 'acai' && t >= p.prox) {
        var alvo = false;
        for (j = 0; j < J.lendas.length; j++) { var L = J.lendas[j]; if (L.l === p.l && !L.morto && L.x > p.x && L.x < W + 10) { alvo = true; break; } }
        if (alvo) { p.prox = t + 1.4; p.ta = 0; p.acao = 'ataque'; J.tiros.push({ x: p.x + 50, y: p.y - 67, l: p.l }); }
      }
      if (p.tipo === 'ipe' && t >= p.prox) {
        p.prox = t + 10; p.ta = 0; p.acao = 'ataque';
        J.sois.push({ x: p.x, y: p.y - 80, alvo: p.y - 20, valor: 25, vida: 12, voa: 0, pulo: -260, vx: (Math.random() - 0.5) * 80 });
      }
      if (p.tipo === 'jaca' && p.pavio > 0) {
        p.pavio += dt / 1.3;
        if (p.pavio >= 1) {
          fx('explosao', p.x, p.y - 40);
          for (j = 0; j < J.lendas.length; j++) { L = J.lendas[j]; if (!L.morto && abs(L.l - p.l) <= 1 && abs(L.x - p.x) < G.CW * 1.5) { L.vida -= 1800; L.dor = 1; } }
          J.plantas.splice(i, 1);
        }
      }
    }
    // caroços
    for (i = J.tiros.length - 1; i >= 0; i--) {
      var tr = J.tiros[i]; tr.x += 430 * dt;
      var acertou = null;
      for (j = 0; j < J.lendas.length; j++) { L = J.lendas[j]; if (L.l === tr.l && !L.morto && tr.x > L.x - 18 && tr.x < L.x + 30) { acertou = L; break; } }
      if (acertou) { acertou.vida -= 20; acertou.dor = 1; fx('respingo', tr.x, tr.y); J.tiros.splice(i, 1); }
      else if (tr.x > W + 30) J.tiros.splice(i, 1);
    }
    // lendas
    for (i = J.lendas.length - 1; i >= 0; i--) {
      L = J.lendas[i];
      L.dor = Math.max(0, L.dor - dt * 3.5);
      if (L.morto) { L.morto += dt; if (L.morto > 0.9) { fx('puf', L.x, L.y - 40); J.lendas.splice(i, 1); } continue; }
      if (L.vida <= 0) { L.morto = 0.001; continue; }
      if (L.salto > 0) { L.salto += dt / 0.6; L.x -= G.CW * 1.1 * dt / 0.6; if (L.salto >= 1) L.salto = 0; continue; }
      var frente = null;
      for (j = 0; j < J.plantas.length; j++) { p = J.plantas[j]; if (p.l === L.l && p.x < L.x + 5 && L.x - p.x < 42 && !(p.tipo === 'jaca' && p.pavio > 0)) frente = p; }
      if (frente && L.tipo === 'saci' && !L.pulou) { L.pulou = true; L.salto = 0.001; L.come = null; continue; }
      L.come = frente;
      if (frente) { frente.vida -= (L.tipo === 'boitata' ? 50 : 35) * dt; if (Math.random() < dt * 4) frente.dor = 0.6; }
      else L.x -= L.vel * dt;
      if (L.x < G.X - 40) { J.fim = 'derrota'; J.tFim = 0; }
    }
    if (!J.fim && J.prox >= ROTEIRO.length && !J.lendas.length) { J.fim = 'vitoria'; J.tFim = 0; }
    // sóis
    for (i = J.sois.length - 1; i >= 0; i--) {
      var s = J.sois[i];
      if (s.voa) { s.voa += dt / 0.55; if (s.voa >= 1) { J.sol += s.valor; J.pulo = 1; J.sois.splice(i, 1); } continue; }
      if (s.pulo != null) { s.pulo += 700 * dt; s.y += s.pulo * dt; s.x += s.vx * dt; if (s.y >= s.alvo && s.pulo > 0) { s.y = s.alvo; s.pulo = null; } }
      else if (s.y < s.alvo) s.y = Math.min(s.alvo, s.y + 60 * dt);
      else { s.vida -= dt; if (s.vida <= 0) J.sois.splice(i, 1); }
    }
    atualizarEfeitos(dt);
  }
  function atualizarEfeitos() {
    for (var i = J.fx.length - 1; i >= 0; i--) if (J.t - J.fx[i].t0 > (J.fx[i].tipo === 'explosao' ? 1.1 : 0.9)) J.fx.splice(i, 1);
  }

  function cliqueJogo(x, y) {
    if (J.fala < FALAS.length) { J.fala++; return true; }
    if (J.pausa || J.fim) return false;
    // sol
    for (var i = J.sois.length - 1; i >= 0; i--) {
      var s = J.sois[i];
      if (!s.voa && Math.hypot(x - s.x, y - s.y) < 40) { s.voa = 0.001; s.x0 = s.x; s.y0 = s.y; return true; }
    }
    // gramado
    if (x >= G.X && x < G.X + G.COLS * G.CW && y >= G.Y && y < G.Y + G.LINS * G.CH) {
      var c = Math.floor((x - G.X) / G.CW), l = Math.floor((y - G.Y) / G.CH);
      var ali = plantaEm(c, l);
      if (J.pa) { if (ali) { fx('terra', ali.x, ali.y); J.plantas.splice(J.plantas.indexOf(ali), 1); } J.pa = false; return true; }
      if (J.sel && !ali) { plantar(J.sel, c, l); J.sel = null; return true; }
      return true;
    }
    return false;
  }

  function desenharJogo(dt) {
    atualizarJogo(dt);
    g0.drawImage(fundo('jardim'), 0, 0, W, H);
    var t = tempo, i, j;
    // marca a célula sob o dedo quando há semente escolhida
    if ((J.sel || J.pa) && mouse.x >= G.X && mouse.x < G.X + G.COLS * G.CW && mouse.y >= G.Y && mouse.y < G.Y + G.LINS * G.CH) {
      var mc = Math.floor((mouse.x - G.X) / G.CW), ml = Math.floor((mouse.y - G.Y) / G.CH);
      var cx = G.X + mc * G.CW, cy = G.Y + ml * G.CH;
      g0.save(); g0.globalAlpha = 0.35;
      A.pintar(g0, A.reto([cx + 6, cy + 6, cx + G.CW - 6, cy + 6, cx + G.CW - 6, cy + G.CH - 6, cx + 6, cy + G.CH - 6], 20), { cor: J.pa ? '#c4472e' : '#fff6c8', linha: 0, grao: 0, tr: 1.2, s: 3000 });
      g0.restore();
      if (J.sel && !plantaEm(mc, ml)) { g0.save(); g0.globalAlpha = 0.45; var pc = cel(mc, ml); g0.translate(pc.x, pc.y); P[J.sel].desenho(g0, t, { acao: 'parado', ta: 9, vida: 1 }); g0.restore(); }
    }
    // caminho por caminho, de cima para baixo
    for (var l = 0; l < G.LINS; l++) {
      for (i = 0; i < J.plantas.length; i++) {
        var p = J.plantas[i]; if (p.l !== l) continue;
        var nasc = J.t - p.t0, e = nasc < 0.5 ? 1 - A.mola(nasc, 22, 7) * 0.35 : 1;
        g0.save(); g0.translate(p.x, p.y); g0.scale(1 / e * (nasc < 0.15 ? 0.7 + nasc * 2 : 1), e * (nasc < 0.15 ? 0.7 + nasc * 2 : 1));
        personagem(p, p.tipo, { acao: p.acao, ta: Math.round(Math.min(p.ta, 9) * 12) / 12, dor: Math.round(p.dor * 4) / 4, vida: Math.round(p.vida / p.max * 6) / 6, pavio: Math.round(p.pavio * 24) / 24, humor: J.fim === 'vitoria' && J.tFim > 0.5 ? 'feliz' : J.fim === 'derrota' ? 'triste' : null }, t + (p.c % 3) * 0.7);
        g0.restore();
      }
      for (i = 0; i < J.lendas.length; i++) {
        var L = J.lendas[i]; if (L.l !== l) continue;
        g0.save();
        var dy = L.salto > 0 ? -sin(L.salto * Math.PI) * 70 : 0;
        g0.translate(L.x, L.y + dy);
        if (L.morto) { g0.globalAlpha = Math.max(0, 1 - L.morto / 0.9); g0.rotate(L.morto * 0.6); }
        personagem(L, L.tipo, { andando: !L.come && !L.morto, comendo: !!L.come, dor: Math.round(L.dor * 4) / 4, humor: L.morto ? 'triste' : J.fim === 'derrota' ? 'feliz' : null }, t + L.t0);
        g0.restore();
      }
      for (i = 0; i < J.tiros.length; i++) if (J.tiros[i].l === l) P.semente(g0, J.tiros[i].x, J.tiros[i].y, t);
    }
    desenharEfeitos();
    // sóis
    for (i = 0; i < J.sois.length; i++) {
      var s = J.sois[i], sx = s.x, sy = s.y, sr = 24;
      if (s.voa) { var u = A.suave(s.voa); sx = s.x0 + (62 - s.x0) * u; sy = s.y0 + (42 - s.y0) * u - sin(u * Math.PI) * 60; sr = 24 - u * 8; }
      P.sol(g0, sx + (s.voa ? 0 : sin(t * 2 + i) * 3), sy, sr, t, s.vida < 3 ? 0.4 + 0.6 * abs(sin(t * 8)) : 1);
    }
    desenharHUD();
    if (J.aviso > 0) {
      var a = Math.min(1, J.aviso * 2, (2.4 - J.aviso) * 4);
      g0.save(); g0.globalAlpha = a; g0.translate(600, 360); g0.scale(0.8 + a * 0.2, 0.8 + a * 0.2);
      A.letreiro(g0, 'Lá vem a onda grande!', 0, 0, 56, '#ffd23a', { s: 51, linha: 8, onda: tempo * 4 });
      g0.restore();
    }
    if (J.fala < FALAS.length) desenharFala();
    else if (J.pausa) desenharPausa();
    else if (J.fim) desenharFim();
  }

  function desenharHUD() {
    g0.drawImage(quadroCache(memo('caixote'), 510, 124, kFundo, 1, function (g) { g.translate(4, 4); UI.caixote(g, 4, 2, 492, 106, 0); }), 0, 0, 510, 124);
    var q12 = Math.floor(tempo * 12), pulo = Math.round(J.pulo * 8) / 8, sol = J.sol;
    g0.drawImage(quadroCache(memo('sol'), 120, 110, kFundo, sol + '|' + pulo + '|' + q12, function (g) { g.translate(60 - 62, 50 - 42); UI.contadorSol(g, 62, 42, sol, q12 / 12, pulo); }), 2, -8, 120, 110);
    var tipos = escolhidas.length ? escolhidas : ['acai'];
    for (var i = 0; i < tipos.length; i++) {
      var tp = tipos[i], x = 122 + i * 80, y = 14;
      var rec = J.recarga[tp] > 0 ? J.recarga[tp] / J.recarga[tp + '_max'] : 0;
      var pode = !rec && J.sol >= CARTAS[tp] && J.fala >= FALAS.length;
      var op = { custo: CARTAS[tp], escolhido: J.sel === tp, recarga: Math.ceil(rec * 30) / 30, semSol: J.sol < CARTAS[tp], s: i, parado: true };
      var cvp = quadroCache(memo('hud_' + tp), 90, 110, kFundo, JSON.stringify(op), (function (tp, op) { return function (g) { g.translate(9, 12); UI.pacote(g, 0, 0, 72, 90, tp, 0, op); }; })(tp, op));
      g0.drawImage(cvp, x - 9, y - 12, 90, 110);
      (function (tp, pode) { areaClique(x, y, 72, 90, function () { if (pode) { J.sel = J.sel === tp ? null : tp; J.pa = false; } }); })(tp, pode);
    }
    // pá
    var px = 122 + tipos.length * 80 + 4;
    UI.placa(g0, px, 22, 60, 72, { madeira: J.pa ? 'vermelha' : 'clara', s: 3100, pregos: false });
    UI.icone(g0, 'pa', px + 30, 58 + (J.pa ? -4 : 0), 20, tempo);
    areaClique(px, 22, 60, 72, function () { J.pa = !J.pa; J.sel = null; });
    // progresso
    var frac = J.prox / ROTEIRO.length;
    g0.drawImage(quadroCache(memo('prog'), 350, 80, kFundo, frac + '|' + q12, function (g) {
      g.translate(-850, -620);
      UI.placa(g, 860, 640, 330, 52, { madeira: 'escura', s: 3110, pregos: false });
      UI.progresso(g, 900, 672, 270, frac, [ONDAS[0] / ROTEIRO.length, 1], q12 / 12);
      A.texto(g, 'Ondas', 880, 668, 18, '#fff4d6', { contorno: '#2b1a12', lc: 4 });
    }), 850, 620, 350, 80);
    // pausa
    if (!J.fim && J.fala >= FALAS.length) {
      var ic = J.pausa ? 'jogar' : 'pausa';
      g0.drawImage(quadroCache(memo('bp'), 90, 90, kFundo, ic, function (g) { g.translate(-1107, 1); UI.botaoRedondo(g, 1152, 46, 32, ic, 0); }), 1107, -1, 90, 90);
      botoes.push({ x: 1112, y: 6, w: 80, h: 80, acao: function () { J.pausa = !J.pausa; } });
    }
  }

  function desenharEfeitos() {
    for (var i = 0; i < J.fx.length; i++) {
      var e = J.fx[i], k = (J.t - e.t0), j;
      g0.save();
      if (e.tipo === 'respingo') {
        var f = k / 0.45; if (f > 1) { g0.restore(); continue; }
        g0.globalAlpha = 1 - f;
        for (j = 0; j < 6; j++) {
          var a = j / 6 * TAU + e.s, d = 6 + f * 22;
          A.pintar(g0, A.bolha(e.x + cos(a) * d, e.y + sin(a) * d * 0.8 + f * f * 10, 3.5 - f * 2, 3 - f * 1.6, 6, 0.2, e.s + j), { cor: '#6b2a78', linha: 1, grao: 0, tr: 0.2 });
        }
        A.pintar(g0, A.bolha(e.x, e.y, 8 * (1 - f * 0.5), 6, 8, 0.25, e.s), { cor: '#5b2266', linha: 1.4, grao: 0, tr: 0.3 });
      } else if (e.tipo === 'terra') {
        f = k / 0.5; if (f > 1) { g0.restore(); continue; }
        g0.globalAlpha = 1 - f;
        for (j = 0; j < 5; j++) { a = Math.PI + j / 4 * Math.PI; A.pintar(g0, A.bolha(e.x + cos(a) * (10 + f * 26), e.y - 4 + sin(a) * (6 + f * 10), 6 + f * 4, 4 + f * 3, 7, 0.2, e.s + j), { cor: '#a07a4a', sombra: '#7a5530', linha: 1.2, grao: 0, tr: 0.3 }); }
      } else if (e.tipo === 'puf') {
        f = k / 0.8; if (f > 1) { g0.restore(); continue; }
        g0.globalAlpha = 1 - f * f;
        for (j = 0; j < 6; j++) { a = j / 6 * TAU + e.s; A.pintar(g0, A.bolha(e.x + cos(a) * f * 30, e.y + sin(a) * f * 22 - f * 10, 12 + f * 8, 10 + f * 6, 8, 0.15, e.s + j), { cor: e.cor || '#f1ece2', sombra: '#c9c0b0', linha: 1.4, grao: 0, tr: 0.4 }); }
        for (j = 0; j < 3; j++) Personagens.folha(g0, e.x - 20 + j * 20 + f * 10, e.y - 10 + f * 40, 10, 5, f * 6 + j, '#5aa344', '#2a6125', e.s + 20 + j, 1.2);
        g0.translate(e.x, e.y - 40 - f * 20); g0.rotate(-0.1);
        A.letreiro(g0, 'puf!', 0, 0, 26 + f * 6, '#fff4d6', { s: e.s, linha: 4 });
      } else if (e.tipo === 'explosao') {
        f = k / 1.05; if (f > 1) { g0.restore(); continue; }
        var r = 40 + A.suave(Math.min(1, f * 2.5)) * 110;
        g0.globalAlpha = f < 0.6 ? 1 : 1 - (f - 0.6) / 0.4;
        // fumaça
        for (j = 0; j < 8; j++) { a = j / 8 * TAU; A.pintar(g0, A.bolha(e.x + cos(a) * r * 0.9, e.y + sin(a) * r * 0.55 - f * 30, r * 0.32, r * 0.26, 8, 0.15, 3200 + j), { cor: '#8d8478', sombra: '#5f574d', linha: 1.8, tr: 0.6 }); }
        // fogo em camadas
        var cores = ['#d8361a', '#f58a1f', '#ffd84a', '#fff6d0'];
        for (var c = 0; c < 4; c++) {
          var rr = r * (1 - c * 0.22) * (f < 0.3 ? 1 : 1 - (f - 0.3) * 0.6), pts = [];
          for (j = 0; j < 14; j++) { a = j / 14 * TAU + c; var rad = rr * (j % 2 ? 0.7 : 1); pts.push(e.x + cos(a) * rad, e.y + sin(a) * rad * 0.7); }
          A.pintar(g0, pts, { cor: cores[c], linha: c === 0 ? 2.6 : 0, grao: 0.2, tr: 1, s: 3210 + c });
        }
        // riscos de força
        for (j = 0; j < 10; j++) { a = j / 10 * TAU; A.pincelada(g0, e.x + cos(a) * r * 0.9, e.y + sin(a) * r * 0.62, e.x + cos(a) * r * 1.15, e.y + sin(a) * r * 0.78, e.x + cos(a) * r * 1.4, e.y + sin(a) * r * 0.95, 5, A.TINTA); }
        g0.globalAlpha = 1;
        var pop = f < 0.15 ? f / 0.15 : 1;
        g0.translate(e.x, e.y - r * 0.9); g0.scale(pop, pop); g0.rotate(-0.08);
        A.letreiro(g0, 'CABRUM!', 0, 0, 48, '#ffd23a', { s: 60, linha: 7 });
      }
      g0.restore();
    }
  }

  function desenharFala() {
    var f = FALAS[J.fala];
    g0.fillStyle = 'rgba(30,18,8,0.25)'; g0.fillRect(0, 0, W, H);
    UI.balao(g0, 150, 470, 900, 170, f[2], f[0], tempo, function (g, x, y, t) {
      // enquadra o rosto: a cabeça fica no centro da moldura
      var k = 1.7, cab = f[1] === 'saci' ? [-6, -62] : [-10, -64];
      g.save(); g.translate(x - cab[0] * k + 4, y + 10 - cab[1] * k); g.scale(k, k);
      P[f[1]].desenho(g, t, { humor: f[1] === 'saci' ? 'feliz' : null, vida: 1 });
      g.restore();
    });
    areaClique(0, 0, W, H, function () { J.fala++; });
  }
  function desenharPausa() {
    g0.fillStyle = 'rgba(30,18,8,0.45)'; g0.fillRect(0, 0, W, H);
    UI.papel(g0, 400, 170, 400, 380, { s: 3300, pauta: true });
    A.letreiro(g0, 'Pausa', 600, 222, 56, '#3f86c6', { s: 70, linha: 6 });
    A.texto(g0, 'O Saci prometeu não mexer em nada.', 600, 270, 22, '#6a4a2a');
    A.texto(g0, '(Não acredite.)', 600, 296, 20, '#9a7a5a');
    botao('continuar', 450, 330, 300, 62, 'Continuar', function () { J.pausa = false; }, { icone: 'jogar', madeira: 'verde', rot: -0.01 });
    botao('recomecar', 465, 404, 270, 56, 'Recomeçar', function () { novaPartida(); J.fala = FALAS.length; }, { icone: 'volta', rot: 0.012, tam: 28 });
    botao('menu', 480, 472, 240, 54, 'Menu', function () { irPara('titulo'); }, { icone: 'casa', madeira: 'escura', rot: -0.012, tam: 28 });
  }
  function desenharFim() {
    var a = Math.min(1, J.tFim * 2);
    g0.fillStyle = 'rgba(30,18,8,' + (0.35 * a) + ')'; g0.fillRect(0, 0, W, H);
    if (J.tFim < 0.4) return;
    g0.save(); g0.globalAlpha = Math.min(1, (J.tFim - 0.4) * 3);
    if (J.fim === 'vitoria') {
      UI.bandeirinhas(g0, -10, 120, 610, 110, 12, tempo, 3400);
      UI.bandeirinhas(g0, 590, 110, 1210, 124, 12, tempo, 3420);
      UI.faixa(g0, 600, 250, 560, 'O jardim resistiu!', 'verde', tempo);
      A.texto(g0, 'As lendas voltaram pra mata. O Ipê já está fazendo festa.', 600, 360, 26, '#fff4d6', { contorno: '#2b1a12', lc: 5 });
    } else {
      UI.faixa(g0, 600, 250, 640, 'As lendas entraram em casa!', 'vermelha', tempo);
      A.texto(g0, 'O Saci já está tomando café na sua cozinha.', 600, 360, 26, '#fff4d6', { contorno: '#2b1a12', lc: 5 });
    }
    g0.restore();
    botao('denovo', 420, 410, 360, 70, 'Jogar de novo', function () { novaPartida(); J.fala = FALAS.length; }, { icone: 'volta', madeira: 'verde', rot: -0.01 });
    botao('fimmenu', 470, 496, 260, 58, 'Menu', function () { irPara('titulo'); }, { icone: 'casa', madeira: 'escura', rot: 0.012, tam: 28 });
  }

  /* ======================= GALERIA ======================= */
  var ACOES = [['parado', 'Parado'], ['ataque', 'Ataque'], ['dor', 'Golpe'], ['andar', 'Andar'], ['feliz', 'Vitória'], ['triste', 'Derrota']];
  var acaoGal = 'parado', tAcao = 0;
  var GAL = ['acai', 'ipe', 'abobora', 'jaca', 'saci', 'curupira', 'boitata', 'cuca'];
  function desenharGaleria(dt) {
    tAcao += dt;
    // a parede, o letreiro e as molduras não mudam: ficam guardados numa tela só
    g0.drawImage(quadroCache(memo('galFundo'), W, H, kFundo, 1, function (g) {
      g.fillStyle = '#d9c39a'; g.fillRect(0, 0, W, H);
      for (var i = 0; i < 8; i++) UI.placa(g, -10, i * 90 - 6, W + 20, 92, { madeira: i % 2 ? 'clara' : 'escura', s: 3500 + i, pregos: false, linha: 1.6 });
      g.fillStyle = 'rgba(30,18,8,0.2)'; g.fillRect(0, 0, W, H);
      UI.bandeirinhas(g, -10, 4, 1210, 10, 22, 0, 3520);
      A.letreiro(g, 'Galeria de personagens', 600, 62, 46, '#ffd23a', { s: 80, linha: 7 });
      for (i = 0; i < GAL.length; i++) {
        var tipo = GAL[i], col = i % 4, lin = Math.floor(i / 4);
        var fx = 40 + col * 285, fy = 104 + lin * 262, fw = 260, fh = 228;
        g.save(); g.translate(fx + fw / 2, fy + fh / 2); g.rotate(A.ruido(i, 81) * 0.02); g.translate(-fw / 2, -fh / 2);
        UI.placa(g, 0, 0, fw, fh, { madeira: 'escura', s: 3600 + i, pregos: false });
        var dentro = A.reto([14, 14, fw - 14, 14, fw - 14, fh - 44, 14, fh - 44], 24);
        var noite = tipo === 'cuca' || tipo === 'boitata';
        A.pintar(g, dentro, { cor: noite ? '#3a4f86' : '#bfe3ea', sombra: noite ? '#2a3a66' : '#9fd0e0', s: 3610 + i, linha: 2, tr: 0.4, grao: 0.6 });
        A.caminho(g, dentro, true, 0, 3610 + i); g.save(); g.clip();
        g.fillStyle = noite ? '#3f6a3a' : '#8cc152'; g.fillRect(0, fh - 80, fw, 50);
        g.restore();
        A.letreiro(g, P[tipo].nome, fw / 2, fh - 26, 24, '#fff4d6', { s: 90 + i, linha: 4 });
        A.texto(g, P[tipo].papel, fw / 2, fh - 6, 17, '#f2dcb0');
        g.restore();
      }
    }), 0, 0, W, H);
    for (var i = 0; i < GAL.length; i++) {
      var tipo = GAL[i], col = i % 4, lin = Math.floor(i / 4);
      var fx = 40 + col * 285, fy = 104 + lin * 262, fw = 260, fh = 228;
      g0.save(); g0.translate(fx + fw / 2, fy + fh / 2); g0.rotate(A.ruido(i, 81) * 0.02); g0.translate(-fw / 2, -fh / 2);
      var dentro = A.reto([14, 14, fw - 14, 14, fw - 14, fh - 44, 14, fh - 44], 24);
      g0.save(); A.caminho(g0, dentro, true, 0, 3610 + i); g0.clip();
      var st = estadoGaleria(tipo);
      var k = tipo === 'cuca' ? 0.95 : tipo === 'boitata' ? 0.92 : 1.25;
      var ox = tipo === 'boitata' ? fw / 2 - 62 : tipo === 'cuca' ? fw / 2 + 30 : fw / 2;
      g0.translate(ox, fh - 54); g0.scale(k, k);
      if (tipo === 'acai' && acaoGal === 'ataque') { var tt = tAcao % 1.4; if (tt < 0.9) P.semente(g0, 60 + tt * 260, -67, tempo); }
      if (st.ta !== 9) st.ta = Math.round(st.ta * 12) / 12;
      if (st.pavio) st.pavio = Math.round(st.pavio * 24) / 24;
      personagem(memo('g_' + tipo), tipo, st, tempo + i * 0.5, k);
      g0.restore();
      if (tipo === 'ipe' && acaoGal === 'ataque') { var ts = tAcao % 2.4; if (ts < 1.4) P.sol(g0, fw / 2 + 40 + ts * 20, 60 - sin(ts / 1.4 * Math.PI) * 40, 14, tempo); }
      if (tipo === 'jaca' && acaoGal === 'ataque' && (tAcao % 2.6) > 1.6) {
        var fe = ((tAcao % 2.6) - 1.6) / 1;
        g0.save(); g0.globalAlpha = 1 - fe;
        var cores = ['#d8361a', '#f58a1f', '#ffd84a'];
        for (var c = 0; c < 3; c++) { var pts = [], rr = (30 + fe * 60) * (1 - c * 0.25); for (var j = 0; j < 12; j++) { var a = j / 12 * TAU; pts.push(fw / 2 + cos(a) * rr * (j % 2 ? 0.7 : 1), fh - 110 + sin(a) * rr * 0.75 * (j % 2 ? 0.7 : 1)); } A.pintar(g0, pts, { cor: cores[c], linha: c ? 0 : 2, grao: 0.2, tr: 0.8, s: 3700 + c }); }
        A.letreiro(g0, 'CABRUM!', fw / 2, fh - 160, 30, '#ffd23a', { s: 61, linha: 5 });
        g0.restore();
      }
      g0.restore();
    }
    // ações
    for (i = 0; i < ACOES.length; i++) {
      (function (ac) {
        botao('ac_' + ac[0], 34 + i * 162, 632, 150, 54, ac[1], function () { acaoGal = ac[0]; tAcao = 0; }, { madeira: acaoGal === ac[0] ? 'verde' : 'clara', tam: 26, rot: A.ruido(i, 3) * 0.02 });
      })(ACOES[i]);
    }
    botao('traco', 1010, 632, 156, 54, A.tremer ? 'Traço vivo' : 'Traço parado', function () { A.tremer = !A.tremer; }, { madeira: 'escura', tam: 22 });
    voltar();
  }
  function estadoGaleria(tipo) {
    var st = { acao: 'parado', ta: 9, vida: 1 }, a = acaoGal;
    if (a === 'ataque') {
      if (tipo === 'acai') { st.acao = 'ataque'; st.ta = tAcao % 1.4; }
      else if (tipo === 'ipe') { st.acao = 'ataque'; st.ta = tAcao % 2.4; }
      else if (tipo === 'jaca') { var c = tAcao % 2.6; st.pavio = c < 1.6 ? c / 1.6 : 0; st.acesa = true; }
      else if (tipo === 'abobora') { st.dor = (tAcao % 1.2) < 0.3 ? 0.6 : 0; st.vida = 0.3; }
      else st.comendo = true;
    } else if (a === 'dor') { var d = tAcao % 1.1; st.dor = d < 0.35 ? 1 - d / 0.35 : 0; st.vida = 0.6; }
    else if (a === 'andar') { st.andando = true; }
    else if (a === 'feliz' || a === 'triste') st.humor = a;
    return st;
  }

  /* ======================= COMO ERA ANTES ======================= */
  // o desenho atual do jogo fica dentro do index.html; aqui mostramos o que mudou, lado a lado com a arte nova
  function desenharAntes() {
    g0.fillStyle = '#efe4c6'; g0.fillRect(0, 0, W, H);
    C.papel(g0, W, H, 0.6);
    A.letreiro(g0, 'O que muda na arte nova', 600, 50, 44, '#3f8a35', { s: 85, linha: 6 });
    var itens = [
      ['Traço', 'Contorno de nanquim marrom, grosso embaixo e fino em cima, com uma segunda linha de esboço. Ele "ferve" 8 vezes por segundo, como desenho animado feito quadro a quadro.'],
      ['Pintura', 'Cor de guache chapada, sombra em meia-lua do lado oposto à luz (que vem sempre de cima e da esquerda), pincelada seca de luz e grão de tinta sobre papel.'],
      ['Formas', 'Nada é círculo perfeito: cada forma é torta do seu jeito, e cada personagem tem silhueta própria (palmeirinha, copa fofa, gomos, cobra ondulando).'],
      ['Personalidade', 'Rostos diferentes: Açaí de sobrancelha fechada, Abóbora de bochecha rosada, Jaca de dente cerrado, Saci piscando, Curupira de olho verde, Boitatá com olhos de brasa.'],
      ['Interface', 'Placas de madeira com prego, papel de caderno com fita crepe, pacotinhos de semente no lugar das cartas, caixote de feira, cipó com bandeirinhas na barra das ondas.'],
      ['Letras', 'Duas fontes desenhadas à mão (Chewy nos letreiros, Patrick Hand nos textos), com letra torta e contorno de nanquim. Vão dentro do arquivo: funciona sem internet.']
    ];
    for (var i = 0; i < itens.length; i++) {
      var col = i % 2, lin = Math.floor(i / 2), x = 60 + col * 560, y = 100 + lin * 170;
      UI.papel(g0, x, y, 520, 150, { s: 3800 + i, fita: i < 2 });
      A.letreiro(g0, itens[i][0], x + 20, y + 32, 30, '#c4472e', { alinhar: 'left', s: 86 + i, linha: 4, sombra: false });
      var linhas = A.quebrar(g0, itens[i][1], 480, 21);
      for (var j = 0; j < linhas.length; j++) A.texto(g0, linhas[j], x + 22, y + 66 + j * 23, 21, '#3b2414', { alinhar: 'left' });
    }
    A.texto(g0, 'O jogo original continua igualzinho em index.html: esta amostra não mexe nele.', 600, 640, 22, '#6a4a2a');
    voltar();
  }

  /* ======================= LAÇO ======================= */
  var ultimo = 0, fps = { n: 0, soma: 0, pior: 0 };
  function quadro(agora) {
    if (window.__parar) return;
    var dt = Math.min(0.05, (agora - (ultimo || agora)) / 1000);
    ultimo = agora;
    passo(dt);
    requestAnimationFrame(quadro);
  }
  function passo(dt) {
    tempo += dt; entrada += dt;
    A.atualizar(tempo);
    var t0 = performance.now();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#2b1e14'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr * escala, 0, 0, dpr * escala, dpr * offX, dpr * offY);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    botoes = [];
    g0 = ctx;
    if (tela === 'titulo') desenharTitulo(dt);
    else if (tela === 'escolha') desenharEscolha(dt);
    else if (tela === 'jogo') desenharJogo(dt);
    else if (tela === 'galeria') desenharGaleria(dt);
    else if (tela === 'antes') desenharAntes(dt);
    ctx.restore();
    var gasto = performance.now() - t0;
    fps.n++; fps.soma += gasto; fps.pior = Math.max(fps.pior, gasto);
    window.__desempenho = fps;
    for (var k in botao.mem) if (botao.mem[k].aperto > 0) botao.mem[k].aperto -= dt;
  }
  // mede o custo de desenho a 60 quadros por segundo, sem depender do navegador
  function medir(n) {
    var t0 = performance.now(), pior = 0;
    for (var i = 0; i < n; i++) { var a = performance.now(); passo(1 / 60); ctx.getImageData(0, 0, 1, 1); pior = Math.max(pior, performance.now() - a); }
    ctx.getImageData(0, 0, 1, 1);
    return { media: (performance.now() - t0) / n, pior: pior };
  }

  function pos(ev) { return { x: (ev.clientX - offX) / escala, y: (ev.clientY - offY) / escala }; }
  canvas.addEventListener('pointermove', function (ev) { var p = pos(ev); mouse.x = p.x; mouse.y = p.y; });
  canvas.addEventListener('pointerdown', function (ev) {
    ev.preventDefault();
    var p = pos(ev); mouse.x = p.x; mouse.y = p.y;
    for (var i = botoes.length - 1; i >= 0; i--) {
      var b = botoes[i];
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { b.aperto = 0.12; b.acao(); return; }
    }
    if (tela === 'jogo') cliqueJogo(p.x, p.y);
  });
  window.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') { if (tela === 'jogo' && J && !J.fim) J.pausa = !J.pausa; else irPara('titulo'); }
  });
  window.addEventListener('resize', redimensionar);

  // abre direto numa tela pelo endereço: arte-nova.html#jogo, #galeria, #escolha, #antes
  var hash = (location.hash || '').slice(1);
  window.ArteNova = { medir: function (n) { return medir(n); }, irPara: irPara, estado: function () { return J; }, tela: function () { return tela; } };
  function comecar() {
    redimensionar();
    A.iniciar(ctx);
    if (['jogo', 'galeria', 'escolha', 'antes'].indexOf(hash) >= 0) irPara(hash);
    requestAnimationFrame(quadro);
  }
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('40px Chewy'), document.fonts.load('20px "Patrick Hand"')]).then(comecar, comecar);
  else comecar();
})();
