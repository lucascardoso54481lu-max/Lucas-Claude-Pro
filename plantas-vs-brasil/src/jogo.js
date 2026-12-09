/* ============================================================
   Plantas versus Brasil — DESENHO, TELAS, ENTRADA E SOM
   Toda regra mora em Logica (script "logica"). Aqui só se
   desenha o estado e se traduz clique/toque em ações.
   ============================================================ */
(function () {
  'use strict';
  var L = window.Logica;

  /* ---------------- tela e escala ---------------- */
  var W = 1200, H = 700;
  var GX = 150, GY = 112, CW = 110, CH = 115; // gramado
  // número de caminhos do capítulo: 5 (Capítulos 1 e 2) ou 6 (Beira do Rio); ESC_G encolhe os bonecos para caber
  var NLIN = 5, ESC_G = 1;
  function usarGrade(estado) {
    var n = estado && estado.linhas ? estado.linhas.length : 5;
    if (n === NLIN) return;
    NLIN = n; CH = n === 6 ? 96 : 115; ESC_G = CH / 115;
  }
  var TAU = Math.PI * 2;
  var CONT = '#2a1a10';
  // arte nova: títulos em letra desenhada à mão (Chewy); textos corridos continuam em Nunito
  var FONTE_TIT = 'Chewy, "Lilita One", "Arial Black", Impact, sans-serif';
  var FONTE = 'Nunito, "Trebuchet MS", system-ui, sans-serif';

  var canvas = document.getElementById('tela');
  var ctx = canvas.getContext('2d');
  var escala = 1, offX = 0, offY = 0, dpr = 1;
  /* ---- tela larga: em celulares mais compridos que 12:7 o mundo continua dos lados
     (até MARGEM de cada lado), em vez de faixas pretas. VX0 e VW dizem o que aparece. ---- */
  var MARGEM = 300, extE = 0, extD = 0, VX0 = 0, VW = W;

  function redimensionar() {
    // nitidez limitada: 2 no computador, 1,5 no celular (tela de toque)
    var toque = 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0;
    dpr = Math.min(window.devicePixelRatio || 1, toque ? 1.5 : 2);
    var vw = window.innerWidth, vh = window.innerHeight;
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    escala = Math.min(vw / W, vh / H);
    offX = (vw - W * escala) / 2;
    offY = (vh - H * escala) / 2;
    var sobra = Math.max(0, Math.min(2 * MARGEM, vw / escala - W));
    extE = extD = Math.floor(sobra / 2);
    VX0 = -extE; VW = W + extE + extD;
  }
  /* ---- camadas no DOM: o fundo estático (jardim + rua, ou o mapa) e o caderno do menu
     ficam em canvas próprios embaixo do canvas do jogo. Eles só são pintados quando o
     conteúdo muda; câmera, tremor e o deslizar do menu são transformações CSS. ---- */
  var telaFundo = document.getElementById('fundo'), telaCamada = document.getElementById('camada');
  var CAMADAS = !!(telaFundo && telaCamada);
  // grão de papel do fundo numa camada própria (CSS): montar um fundo não paga o grão
  var telaGrao = document.getElementById('grao'), GRAO_CSS = !!(CAMADAS && telaGrao), graoCss = '';
  var idTela = 0;
  function marcar(c) { c._id = ++idTela; return c; }
  function encherCamada(el, fontes, largura) {
    var k = fontes[0].kf || 1;
    if (typeof debug !== 'undefined') debug.enchidas = (debug.enchidas || 0) + 1;
    var lw = Math.round(largura * k), lh = Math.round(H * k);
    var g = el.getContext('2d'), x = 0;
    // x conta a partir do começo da primeira tela (que pode começar antes de 0: margem da tela larga)
    if (el.width !== lw || el.height !== lh) { el.width = lw; el.height = lh; } else g.clearRect(0, 0, lw, lh);
    for (var i = 0; i < fontes.length; i++) {
      var w = fontes[i].larguraMundo || W;
      g.drawImage(fontes[i], Math.round(x * k), 0, Math.round(w * k), Math.round(H * k));
      x += w;
    }
    el.style.width = largura + 'px'; el.style.height = H + 'px';
  }
  // conteúdo e visibilidade separados: esconder e mostrar de novo a mesma camada não a repinta
  var camadaAtual = { fundo: '', fundoCss: '', fundoVisivel: false, menu: '', menuCss: '', menuVisivel: false };
  function posicionar(el, qual, chave, fontes, largura, dx, dy, cam) {
    if (!chave) {
      // some com opacidade (não com display): a camada continua pronta na placa de vídeo
      if (camadaAtual[qual + 'Visivel']) { el.style.opacity = '0'; camadaAtual[qual + 'Visivel'] = false; }
      return false;
    }
    if (camadaAtual[qual] !== chave) { encherCamada(el, fontes, largura); camadaAtual[qual] = chave; }
    if (!camadaAtual[qual + 'Visivel']) { el.style.display = 'block'; el.style.opacity = '1'; camadaAtual[qual + 'Visivel'] = true; }
    var z = cam ? cam.z : 1, fx = cam ? cam.x * (1 - z) : 0, fy = cam ? cam.y * (1 - z) : 0;
    var css = 'translate(' + (offX + (fx + dx * z) * escala).toFixed(2) + 'px,' + (offY + (fy + dy * z) * escala).toFixed(2) + 'px) scale(' + (escala * z).toFixed(5) + ')';
    if (camadaAtual[qual + 'Css'] !== css) { el.style.transform = css; camadaAtual[qual + 'Css'] = css; }
    return true;
  }
  var camadas = { fundo: false, menu: false };
  function atualizarCamadas() {
    camadas.fundo = camadas.menu = false;
    if (!CAMADAS) return;
    var tela = ui.tela, fontes = null, largura = W, dx = 0, dy = 0;
    if ((tela === 'jogo' || tela === 'escolha') && ui.fundo && ui.fundo.kf === escalaReal() && (!ui.rua || ui.rua.kf === escalaReal())) {
      fontes = ui.rua ? [ui.fundo, ui.rua] : [ui.fundo];
      dx = -(ui.cam || 0) + (ui.trX || 0); dy = ui.trY || 0;
    } else if (tela === 'mapa' && ui.fundoMapa && ui.fundoMapa.kf === escalaReal()) fontes = [ui.fundoMapa];
    else if ((tela === 'titulo' || tela === 'creditos') && ui.fundoTitulo && ui.fundoTitulo.kf === escalaReal()) fontes = [ui.fundoTitulo];
    else if (tela === 'capitulos' && ui.fundoAventura && ui.fundoAventura.kf === escalaReal()) fontes = [ui.fundoAventura];
    // a câmera da fumaça também aproxima a camada de fundo (pelo CSS, sem redesenhar)
    var camF = cameraFumaca();
    if (camF && camF.z <= 1.001) camF = null;
    var chave = fontes ? fontes.map(function (f) { return f._id; }).join(',') : '';
    if (fontes) {
      largura = 0;
      for (var fi = 0; fi < fontes.length; fi++) largura += fontes[fi].larguraMundo || W;
      dx += fontes[0].xMundo || 0;
    }
    camadas.fundo = posicionar(telaFundo, 'fundo', chave, fontes, largura, dx, dy, camF);
    if (GRAO_CSS) {
      var cssG = camadas.fundo ? largura + '|' + camadaAtual.fundoCss : '';
      if (cssG !== graoCss) {
        graoCss = cssG;
        if (cssG) {
          if (!telaGrao.style.backgroundImage && telaPadraoGrao) telaGrao.style.backgroundImage = 'url(' + telaPadraoGrao.toDataURL() + ')';
          telaGrao.style.backgroundSize = '77px 77px';
          telaGrao.style.width = largura + 'px'; telaGrao.style.height = H + 'px';
          telaGrao.style.transform = camadaAtual.fundoCss;
          telaGrao.style.display = 'block'; telaGrao.style.opacity = '0.85';
        } else telaGrao.style.opacity = '0';
      }
    }
    var es = ui.escolha, chaveM = '';
    if (tela === 'escolha' && es && es.comMenu && es.camada && es.camada.kf === escalaReal() && (es.etapa === 'menu' || es.etapa === 'saindo')) chaveM = String(es.camada._id);
    camadas.menu = posicionar(telaCamada, 'menu', chaveM, chaveM ? [es.camada] : null, W, 0, chaveM ? deslocMenu(es) : 0);
  }
  window.addEventListener('resize', redimensionar);
  window.addEventListener('orientationchange', function () { setTimeout(redimensionar, 200); });
  redimensionar();

  var RM = false; // prefers-reduced-motion
  try {
    var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    RM = mq.matches;
    var mudouRM = function (e) { RM = e.matches; };
    if (mq.addEventListener) mq.addEventListener('change', mudouRM);
    else if (mq.addListener) mq.addListener(mudouRM);
  } catch (e) { /* sem matchMedia */ }

  /* ---------------- progresso ---------------- */
  var armazenamento = null;
  try { armazenamento = window.localStorage; } catch (e) { armazenamento = null; }

  var ui = {
    tela: 'titulo',
    progresso: L.carregarProgresso(armazenamento),
    estado: null,
    selecao: null,
    mouse: { x: -1, y: -1, dentro: false },
    dialogo: null,
    pausado: false,
    pacote: null, pitaco: null, pitacoVistos: {}, pitacoT: 40,
    premio: null,
    derrota: 0,
    aviso: 0,
    textoInicio: 0,
    particulas: [],
    baloes: [],
    pegadas: [],
    aneis: [],
    voos: [],
    tremor: 0,
    tempo: 0,
    velocidade: 1, // multiplicador de passos (só para testes automáticos)
    fundo: null,
    fundoFase: 0,
    fantasmas: [], fogos: [], textos: [], itens: [],
    avisoOnda: null, musicaT: 0, chefeFalou: false, vento: 0,
    escolha: null, ultimaEscolha: null, almanaque: null, avisoCadeado: null
  };

  function salvar() { L.salvarProgresso(armazenamento, ui.progresso); }

  /* ---------------- som: trilha e efeitos ficam em src/som.js (entra no lugar de NOITE) ---------------- */
  function falar(texto) {
    if (ui.progresso.mudo) return;
    try {
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
      var u = new SpeechSynthesisUtterance(texto);
      u.lang = 'pt-BR'; u.rate = 1.15; u.pitch = 0.8; u.volume = 0.8;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch (e) { /* sem voz */ }
  }

  function alternarMudo() {
    ui.progresso.mudo = !ui.progresso.mudo;
    salvar();
    if (ui.progresso.mudo) { try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
    Som.tocar('clique');
  }

  /* ---------------- ajudantes de desenho ---------------- */
  var BRANCO = false; // inimigo piscando
  function F(c) { return BRANCO ? '#ffffff' : c; }
  /* ---- estilo limpo dos personagens (2.1) ----
     Dentro de pintar() os personagens usam cores chapadas: degradê vira a cor do meio, o
     contorno é uma versão escura da cor da própria parte (não preto) e a sombra no chão é
     clara. Fora dele (SamuLouco, telas, fundo) tudo continua como era. */
  var LIMPO = 0, CONT_ANTIGO = '#2a1a10', CONT_LIMPO = '#2b1a12';
  var memoCor = {};
  function lerCor(s) {
    if (typeof s !== 'string') return null;
    var m = memoCor[s];
    if (m !== undefined) return m;
    var r = null, h;
    if (s[0] === '#') {
      h = s.slice(1);
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      if (h.length === 6) { var n = parseInt(h, 16); r = [n >> 16, (n >> 8) & 255, n & 255, 1]; }
    } else if (/^rgba?\(/.test(s)) {
      var v = s.replace(/[^0-9.,]/g, '').split(',').map(Number);
      r = [v[0], v[1], v[2], v.length > 3 ? v[3] : 1];
    }
    memoCor[s] = r;
    return r;
  }
  function corTexto(a) {
    var r = Math.round(a[0]), g = Math.round(a[1]), b = Math.round(a[2]);
    return a[3] < 1 ? 'rgba(' + r + ',' + g + ',' + b + ',' + a[3] + ')' : '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  var memoEscuro = {}, memoEscuroAntigo = {};
  // versão escura e um pouco mais saturada da cor, para o contorno
  function escurecer(s) {
    if (ANTIGA) {
      var ma = memoEscuroAntigo[s];
      if (ma) return ma;
      var aa = lerCor(s);
      if (!aa) return '#4a2f22';
      var ka = (aa[0] + aa[1] + aa[2]) / 3 > 200 ? 0.5 : 0.55, oa = [aa[0] * ka, aa[1] * ka, aa[2] * ka, Math.min(1, aa[3] + 0.4)];
      return (memoEscuroAntigo[s] = corTexto([oa[0] * 0.8 + 74 * 0.2, oa[1] * 0.8 + 47 * 0.2, oa[2] * 0.8 + 34 * 0.2, oa[3]]));
    }
    var m = memoEscuro[s];
    if (m) return m;
    var a = lerCor(s);
    if (!a) return CONT_LIMPO;
    var k = 0.55, lum = (a[0] + a[1] + a[2]) / 3;
    if (lum > 200) k = 0.5;
    var o = [a[0] * k, a[1] * k, a[2] * k, Math.min(1, a[3] + 0.4)];
    // nanquim (arte nova): quase o marrom-escuro da tinta, com um toque da cor da parte
    o = [o[0] * 0.42 + 43 * 0.58, o[1] * 0.42 + 26 * 0.58, o[2] * 0.42 + 18 * 0.58, o[3]];
    return (memoEscuro[s] = corTexto(o));
  }
  var memoMistura = {};
  function misturar(c1, c2, t) {
    var k = c1 + '|' + c2 + '|' + t, m = memoMistura[k];
    if (m) return m;
    var a = lerCor(c1), b = lerCor(c2);
    if (!a || !b) return c1;
    return (memoMistura[k] = corTexto([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t]));
  }
  // cor chapada de um degradê: puxa para o lado claro, para ficar vivo
  function corChapada(stops, radial) {
    if (stops.length === 1) return stops[0];
    if (radial) return misturar(stops[0], stops[1], 0.55);
    if (stops.length === 2) return misturar(stops[0], stops[1], 0.4);
    return stops[Math.floor((stops.length - 1) / 2)];
  }
  function contornoDe(fill, stroke) {
    if (LIMPO && stroke === CONT && typeof fill === 'string') return escurecer(fill);
    return stroke;
  }

  function circ(x, y, r, fill, stroke, lw) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = lw || 3; ctx.strokeStyle = contornoDe(fill, stroke); ctx.stroke(); }
  }
  function elip(x, y, rx, ry, rot, fill, stroke, lw) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = lw || 3; ctx.strokeStyle = contornoDe(fill, stroke); ctx.stroke(); }
  }
  /* ---- arte nova na interface: caixas (painéis, botões, cartas) com borda feita à mão ----
     Fora dos personagens, toda caixa razoável vira um retângulo de cantos redondos com lados
     levemente barrigudos (sorteados pela posição e tamanho, então não tremem de um quadro para
     o outro). O caminho também fica num Path2D para o guache da caixa. */
  var UI_MAO = true, rretPath = null;
  function rretMao(x, y, w, h, r) {
    var sd = semente(x * 0.37 + w * 1.7, y * 0.71 + h * 2.3);
    var j = function (i) { return semente(sd * 97 + i, w - h) * 2 - 1; };
    var a = Math.min(2.2, Math.max(w, h) * 0.012), q = 0.7;
    var P = typeof Path2D !== 'undefined' ? new Path2D() : null;
    var pts = [
      ['M', x + r, y + j(1) * q],
      ['Q', x + w / 2, y + j(2) * a, x + w - r, y + j(3) * q],
      ['Q', x + w + j(4) * q, y + j(5) * q, x + w + j(6) * q, y + r],
      ['Q', x + w + j(7) * a, y + h / 2, x + w + j(8) * q, y + h - r],
      ['Q', x + w + j(9) * q, y + h + j(10) * q, x + w - r, y + h + j(11) * q],
      ['Q', x + w / 2, y + h + j(12) * a, x + r, y + h + j(13) * q],
      ['Q', x + j(14) * q, y + h + j(15) * q, x + j(16) * q, y + h - r],
      ['Q', x + j(17) * a, y + h / 2, x + j(18) * q, y + r],
      ['Q', x + j(19) * q, y + j(20) * q, x + r, y + j(1) * q]
    ];
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) {
      var c = pts[i];
      if (c[0] === 'M') { ctx.moveTo(c[1], c[2]); if (P) P.moveTo(c[1], c[2]); }
      else { ctx.quadraticCurveTo(c[1], c[2], c[3], c[4]); if (P) P.quadraticCurveTo(c[1], c[2], c[3], c[4]); }
    }
    ctx.closePath(); if (P) P.closePath();
    rretPath = P;
  }
  function rret(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    rretPath = null;
    if (UI_MAO && !LIMPO && !PASSADA && w > 22 && h > 14) { rretMao(x, y, w, h, Math.max(2, r)); return; }
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function caixa(x, y, w, h, r, fill, stroke, lw) {
    rret(x, y, w, h, r);
    var mao = rretPath;
    if (fill) {
      ctx.fillStyle = fill; ctx.fill();
      // guache na interface: só nas caixas com borda e de bom tamanho (objetos, não sombras)
      if (mao && stroke && GUACHE && w * h > 1800) guache(ctx, mao);
    }
    if (stroke) {
      ctx.lineWidth = lw || 3; ctx.strokeStyle = contornoDe(fill, stroke); ctx.stroke();
      // segunda pincelada de nanquim, um pouco deslocada e mais fina
      if (mao && (lw || 3) >= 2) {
        ctx.save(); ctx.translate(0.7, 0.6); ctx.lineWidth = (lw || 3) * 0.55; ctx.globalAlpha *= 0.7; ctx.stroke(mao); ctx.restore();
      }
    }
  }
  function linha(x0, y0, x1, y1, cor, lw) {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
    ctx.strokeStyle = cor; ctx.lineWidth = lw || 3; ctx.lineCap = 'round'; ctx.stroke();
  }
  function gradL(x0, y0, x1, y1, stops) {
    if (BRANCO) return '#ffffff';
    if (LIMPO) return corChapada(stops, false);
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    for (var i = 0; i < stops.length; i++) g.addColorStop(i / (stops.length - 1), stops[i]);
    return g;
  }
  function gradR(x, y, r0, r1, stops) {
    if (BRANCO) return '#ffffff';
    if (LIMPO) return corChapada(stops, true);
    var g = ctx.createRadialGradient(x, y, r0, x, y, r1);
    for (var i = 0; i < stops.length; i++) g.addColorStop(i / (stops.length - 1), stops[i]);
    return g;
  }
  function sombra(x, y, rx, ry) { elip(x, y, rx, ry || rx * 0.28, 0, LIMPO ? 'rgba(20,40,10,0.16)' : 'rgba(0,0,0,0.25)'); }
  function olho(x, y, r, dx, dy, fechado) {
    if (PASSADA) { var a = arguments; manterTraco(function () { olhoDesenho.apply(null, a); }); return; }
    olhoDesenho(x, y, r, dx, dy, fechado);
  }
  function olhoDesenho(x, y, r, dx, dy, fechado) {
    if (fechado) {
      ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.stroke();
      return;
    }
    if (olho.espiral) {
      // enfeitiçado pelo Berrante: espiral dourada no lugar da pupila
      circ(x, y, r, '#fffbe6', '#5a4036', 2);
      ctx.beginPath();
      for (var a = 0; a <= 14; a++) { var ang = a * 0.75, rr = r * 0.85 * a / 14; if (a) ctx.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr); else ctx.moveTo(x, y); }
      ctx.strokeStyle = '#d99a12'; ctx.lineWidth = Math.max(1.4, r * 0.22); ctx.lineCap = 'round'; ctx.stroke();
      return;
    }
    if (LIMPO) {
      // olho fofo: branco, íris colorida, pupila e dois pontos de brilho
      var ix = x + (dx || 0) * r * 0.36, iy = y + (dy || 0) * r * 0.36;
      // medroso: íris e pupila pequeninas (olhar assustado)
      var ki = olho.medo ? 0.4 : 0.62, kp = olho.medo ? 0.22 : 0.34;
      circ(x, y, r, '#ffffff', '#5a4036', 2);
      circ(ix, iy, r * ki, BRANCO ? '#fff' : (olho.iris || '#6b4423'));
      circ(ix, iy, r * kp, BRANCO ? '#fff' : '#1d1410');
      circ(ix - r * 0.22, iy - r * 0.24, r * 0.2, '#ffffff');
      circ(ix + r * 0.2, iy + r * 0.2, r * 0.09, 'rgba(255,255,255,0.85)');
      return;
    }
    circ(x, y, r, '#fff', CONT, 2);
    circ(x + (dx || 0) * r * 0.4, y + (dy || 0) * r * 0.4, r * 0.5, '#1a1a1a');
    circ(x + (dx || 0) * r * 0.4 - r * 0.18, y + (dy || 0) * r * 0.4 - r * 0.2, r * 0.17, '#fff');
  }
  /* ---- expressões: nem toda planta é fofinha ---- */
  // pálpebra de cima caída (rabugento): cobre a fração k do olho, inclinada em inc (radianos)
  function palpebra(x, y, r, cor, k, inc) {
    var yb = -r + 2 * r * k;
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r + 0.6, 0, TAU); ctx.clip();
    ctx.translate(x, y); ctx.rotate(inc || 0);
    ctx.fillStyle = BRANCO ? '#ffffff' : cor;
    ctx.fillRect(-r * 1.6, -r * 1.6, r * 3.2, yb + r * 1.6);
    ctx.restore();
    ctx.save(); ctx.translate(x, y); ctx.rotate(inc || 0);
    var hw = Math.sqrt(Math.max(0, r * r - yb * yb)) + 1;
    linha(-hw, yb, hw, yb, BRANCO ? '#ffffff' : escurecer(cor), 2.5);
    ctx.restore();
  }
  // boca de quem está de cara amarrada (arco para baixo), torta se torto != 0
  function bocaBrava(x, y, w, torto) {
    ctx.beginPath(); ctx.moveTo(x - w, y + (torto || 0)); ctx.quadraticCurveTo(x, y - w * 0.55, x + w, y - (torto || 0));
    ctx.strokeStyle = '#4a2f22'; ctx.lineWidth = 2.8; ctx.lineCap = 'round'; ctx.stroke();
  }
  // boca tremida de medo (zigue-zague)
  function bocaMedo(x, y, w) {
    ctx.beginPath(); ctx.moveTo(x - w, y);
    for (var i = 1; i <= 4; i++) ctx.lineTo(x - w + i * w / 2, y + (i % 2 ? -2.2 : 2.2));
    ctx.strokeStyle = '#4a2f22'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  }
  // gotinha de suor
  function gotaSuor(x, y, s) {
    if (PASSADA) { var a = arguments; manterTraco(function () { gotaDesenho.apply(null, a); }); return; }
    gotaDesenho(x, y, s);
  }
  function gotaDesenho(x, y, s) {
    s = s || 1;
    ctx.beginPath(); ctx.moveTo(x, y - 7 * s); ctx.quadraticCurveTo(x + 5 * s, y + 1 * s, x, y + 3 * s); ctx.quadraticCurveTo(x - 5 * s, y + 1 * s, x, y - 7 * s);
    ctx.fillStyle = BRANCO ? '#fff' : '#9fd8ff'; ctx.fill(); ctx.strokeStyle = BRANCO ? '#fff' : '#4a90c0'; ctx.lineWidth = 1.5; ctx.stroke();
    circ(x - 1.2 * s, y - 1 * s, 1.1 * s, '#ffffff');
  }
  // tremedeira de medo (some com movimento reduzido)
  function tremer(t, a) { if (!RM) ctx.translate(Math.sin(t * 47) * (a || 0.8), Math.cos(t * 39) * (a || 0.8) * 0.4); }
  function folha(x0, y0, x1, y1, cor, largura) {
    var mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    var nx = -(y1 - y0), ny = x1 - x0, len = Math.hypot(nx, ny) || 1;
    var k = (largura || 0.35) * len;
    nx = nx / len * k; ny = ny / len * k;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(mx + nx, my + ny, x1, y1);
    ctx.quadraticCurveTo(mx - nx, my - ny, x0, y0);
    ctx.fillStyle = cor; ctx.fill();
    ctx.strokeStyle = contornoDe(cor, CONT); ctx.lineWidth = LIMPO ? 2.5 : 2; ctx.stroke();
    linha(x0, y0, mx + (x1 - mx) * 0.6, my + (y1 - my) * 0.6, LIMPO ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.22)', 1.5);
  }
  function chama(x, y, h, w, t, fraca) {
    var fl = RM ? 0 : Math.sin(t * 17 + x) * 0.12 + Math.sin(t * 9.3 + y) * 0.08;
    h = h * (1 + fl);
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(-w / 2, 0);
    ctx.bezierCurveTo(-w / 2, -h * 0.5, -w * 0.1 + fl * 20, -h * 0.6, fl * 18, -h);
    ctx.bezierCurveTo(w * 0.2, -h * 0.6, w / 2, -h * 0.45, w / 2, 0);
    ctx.quadraticCurveTo(0, w * 0.35, -w / 2, 0);
    ctx.fillStyle = BRANCO ? '#fff' : (fraca ? gradL(0, 0, 0, -h, ['#b04a1a', '#8a6a5a', 'rgba(120,120,120,0.4)'])
      : gradL(0, 0, 0, -h, ['#e02a0a', '#ff7b00', '#ffd23f']));
    ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(120,20,0,0.6)'; ctx.stroke();
    if (!fraca) {
      ctx.beginPath();
      ctx.moveTo(-w / 4, -2);
      ctx.quadraticCurveTo(-w / 5, -h * 0.45, fl * 10, -h * 0.6);
      ctx.quadraticCurveTo(w / 5, -h * 0.4, w / 4, -2);
      ctx.fillStyle = BRANCO ? '#fff' : 'rgba(255,240,150,0.85)';
      ctx.fill();
    }
    ctx.restore();
  }
  function texto(txt, x, y, tam, cor, opcoes) {
    opcoes = opcoes || {};
    ctx.font = (opcoes.peso || '') + ' ' + tam + 'px ' + (opcoes.fonte || FONTE_TIT);
    ctx.textAlign = opcoes.alinhar || 'center';
    ctx.textBaseline = opcoes.base || 'middle';
    if (opcoes.contorno) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = opcoes.lw || Math.max(3, tam / 6);
      ctx.strokeStyle = opcoes.contorno;
      ctx.strokeText(txt, x, y);
    }
    ctx.fillStyle = cor;
    ctx.fillText(txt, x, y);
  }
  function quebrarTexto(txt, larguraMax, fonte) {
    ctx.font = fonte;
    var palavras = txt.split(' '), linhas = [], atual = '';
    for (var i = 0; i < palavras.length; i++) {
      var teste = atual ? atual + ' ' + palavras[i] : palavras[i];
      if (ctx.measureText(teste).width > larguraMax && atual) { linhas.push(atual); atual = palavras[i]; }
      else atual = teste;
    }
    if (atual) linhas.push(atual);
    return linhas;
  }
  function pseudo(i) { var s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

  /* ---------------- botões (modo imediato) ---------------- */
  var botoes = [];
  function registrar(x, y, w, h, acao, opcoes) {
    botoes.push({ x: x, y: y, w: w, h: h, acao: acao, som: !(opcoes && opcoes.semSom) });
  }
  function sobre(x, y, w, h) {
    return ui.mouse.dentro && ui.mouse.x >= x && ui.mouse.x <= x + w && ui.mouse.y >= y && ui.mouse.y <= y + h;
  }
  // letreiro feito à mão: letra por letra, cada uma um pouco girada e fora da linha
  function letreiro(txt, x, y, tam, cor, tinta, sd) {
    ctx.save();
    ctx.font = tam + 'px ' + FONTE_TIT;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    var larg = [], total = 0, esp = tam * 0.02;
    for (var i = 0; i < txt.length; i++) { larg.push(ctx.measureText(txt[i]).width); total += larg[i] + esp; }
    var cx = x - total / 2;
    for (var pass = 0; pass < 3; pass++) {
      var px0 = cx;
      for (i = 0; i < txt.length; i++) {
        var rot = (semente(sd, i) * 2 - 1) * 0.08, dy = (semente(sd, i + 40) * 2 - 1) * tam * 0.05;
        ctx.save(); ctx.translate(px0 + larg[i] / 2, y + dy); ctx.rotate(rot);
        if (pass === 0) { ctx.fillStyle = 'rgba(43,26,18,0.35)'; ctx.fillText(txt[i], -larg[i] / 2 + tam * 0.05, tam * 0.07); }
        else if (pass === 1) { ctx.lineWidth = tam * 0.17; ctx.strokeStyle = tinta; ctx.strokeText(txt[i], -larg[i] / 2, 0); }
        else {
          ctx.fillStyle = cor; ctx.fillText(txt[i], -larg[i] / 2, 0);
          // luz de pincel seco no alto da letra
          ctx.save(); ctx.beginPath(); ctx.rect(-larg[i], -tam, larg[i] * 2, tam * 0.62); ctx.clip();
          ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffffff'; ctx.fillText(txt[i], -larg[i] / 2 - tam * 0.02, -tam * 0.03); ctx.restore();
        }
        ctx.restore();
        px0 += larg[i] + esp;
      }
    }
    ctx.restore();
  }
  function botao(x, y, w, h, rotulo, acao, opcoes) {
    opcoes = opcoes || {};
    var hov = sobre(x, y, w, h);
    var cor = opcoes.cor || '#2fa84f', escura = opcoes.escura || '#1d6e33';
    ctx.save();
    if (hov) { ctx.translate(x + w / 2, y + h / 2); ctx.scale(1.04, 1.04); ctx.translate(-(x + w / 2), -(y + h / 2)); }
    caixa(x, y + 5, w, h, 16, 'rgba(0,0,0,0.3)');
    caixa(x, y, w, h, 16, escura);
    caixa(x, y, w, h - 5, 16, GUACHE ? cor : gradL(0, y, 0, y + h, [lighten(cor), cor]), CONT, 3);
    texto(rotulo, x + w / 2, y + h / 2 - 2, opcoes.tam || 28, '#fff', { contorno: 'rgba(0,0,0,0.45)', lw: 5 });
    ctx.restore();
    registrar(x, y, w, h, acao, opcoes);
  }
  // botão redondinho de cerâmica: afunda quando apertado
  function botaoMadeira(x, y, w, h, rotulo, acao, cor, tam) {
    var hov = sobre(x, y, w, h), apertado = hov && ui.mouse.apertado;
    var afunda = apertado ? 5 : 0;
    ctx.save();
    if (hov && !apertado) { ctx.translate(x + w / 2, y + h / 2); ctx.scale(1.04, 1.04); ctx.translate(-(x + w / 2), -(y + h / 2)); }
    caixa(x, y + 6, w, h, h / 2, escurecer(cor));
    caixa(x, y + afunda, w, h - 2, h / 2, cor, escurecer(cor), 3);
    caixa(x + 10, y + afunda + 5, w - 20, h * 0.32, h * 0.2, 'rgba(255,255,255,0.28)');
    texto(rotulo, x + w / 2, y + afunda + h / 2, tam || Math.min(34, h * 0.46), '#fff', { contorno: escurecer(cor), lw: 6 });
    ctx.restore();
    registrar(x, y, w, h, acao);
  }
  function lighten(hex) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.min(255, (n >> 16) + 50), g = Math.min(255, ((n >> 8) & 255) + 50), b = Math.min(255, (n & 255) + 50);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  function botaoRedondo(cx, cy, r, desenho, acao) {
    var hov = sobre(cx - r, cy - r, 2 * r, 2 * r);
    circ(cx, cy + 3, r, 'rgba(0,0,0,0.3)');
    circ(cx, cy, r * (hov ? 1.06 : 1), GUACHE ? '#f7c51e' : gradL(0, cy - r, 0, cy + r, ['#ffe680', '#f2b705']), CONT, 3);
    if (GUACHE) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r * (hov ? 1.06 : 1) - 1.5, 0, TAU); ctx.clip(); circ(cx + r * 0.25, cy + r * 0.3, r * 0.95, 'rgba(190,110,10,0.35)'); circ(cx - r * 0.3, cy - r * 0.35, r * 0.45, 'rgba(255,250,200,0.45)'); ctx.restore(); }
    ctx.save(); ctx.translate(cx, cy); desenho(); ctx.restore();
    registrar(cx - r, cy - r, 2 * r, 2 * r, acao);
  }
  function iconeSom(mudo) {
    ctx.fillStyle = CONT;
    ctx.beginPath(); ctx.moveTo(-11, -5); ctx.lineTo(-5, -5); ctx.lineTo(3, -12); ctx.lineTo(3, 12); ctx.lineTo(-5, 5); ctx.lineTo(-11, 5); ctx.closePath(); ctx.fill();
    if (mudo) { linha(7, -6, 15, 6, '#c0392b', 3.5); linha(15, -6, 7, 6, '#c0392b', 3.5); }
    else {
      ctx.beginPath(); ctx.arc(4, 0, 8, -0.8, 0.8); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(4, 0, 13, -0.8, 0.8); ctx.stroke();
    }
  }
  function iconePausa() { caixa(-9, -10, 6, 20, 2, CONT); caixa(3, -10, 6, 20, 2, CONT); }

  /* ================= PERSONAGENS =================
     Cada personagem tem a sua função drawX(c, x, y, t, st):
       c  = contexto 2D onde desenhar
       x,y = ponto do pé no chão
       t  = tempo da animação (segundos)
       st = estado: dano (estagio 0–2), ataque (acao/comendo), morte (0–1) etc.
     Plantas olham para a direita; lendas, para a esquerda (para a casa). */
  function pintar(c, x, y, fn) {
    var antes = ctx, contAntes = CONT;
    ctx = c;
    c.save();
    c.translate(x, y);
    c.lineJoin = 'round';
    LIMPO++; CONT = ANTIGA ? '#4a2f22' : CONT_LIMPO;
    try {
      if (PASSADA || !DUAS_PASSADAS) fn();
      else {
        // 1ª passada: só os contornos das formas, com o dobro da espessura (ficam todos atrás)
        c.save(); passada(c, 1);
        try { fn(); } finally { desfazerPassada(c); c.restore(); }
        // 2ª passada: os preenchimentos e as linhas soltas; o contorno de dentro some embaixo das cores
        passada(c, 2);
        try { fn(); } finally { desfazerPassada(c); }
      }
    } finally { c.restore(); ctx = antes; LIMPO--; CONT = LIMPO ? CONT_LIMPO : contAntes; }
  }
  /* ---- contorno em duas passadas (2.3) ----
     Cada forma com preenchimento + traço tem o traço desenhado na 1ª passada (2× mais grosso) e o
     preenchimento na 2ª. Assim, onde duas partes se sobrepõem não aparece risco por dentro: a silhueta
     inteira fica com um contorno só. Linhas soltas (sobrancelha, boca, rachadura) continuam na 2ª passada.
     Detalhes que precisam do risco por dentro (olhos, gota) chamam manterTraco(). */
  var DUAS_PASSADAS = true, PASSADA = 0, MANTER = 0;
  var PCTX = (typeof CanvasRenderingContext2D !== 'undefined') ? CanvasRenderingContext2D.prototype : null;
  function nada() {}
  function passada(c, n) {
    PASSADA = n;
    var ultimo = null;
    c.beginPath = function () { ultimo = null; caminhoGuache = GUACHE ? new Path2D() : null; trCur = trIni = null; return PCTX.beginPath.call(this); };
    // o caminho atual também é copiado num Path2D (para o guache recortar a forma sem mexer no
    // caminho de quem está desenhando) e passa pelo traço à mão (tremido)
    if (GUACHE) for (var mi = 0; mi < METODOS_CAMINHO.length; mi++) (function (nome) {
      c[nome] = TREMIDO[nome] ? function () { if (ANTIGA || LEVE) { emitir(this, nome, arguments); return; } TREMIDO[nome](this, arguments); }
        : function () { emitir(this, nome, arguments); };
    })(METODOS_CAMINHO[mi]);
    c.fill = function (a) {
      ultimo = (typeof Path2D !== 'undefined' && a instanceof Path2D) ? a : 'atual';
      if (n === 2 || MANTER) {
        PCTX.fill.apply(this, arguments);
        if (n === 2 && !MANTER && GUACHE && !BRANCO && !ANTIGA && !LEVE) guache(this, ultimo === 'atual' ? caminhoGuache : a);
      }
    };
    c.stroke = function (a) {
      var dePath = typeof Path2D !== 'undefined' && a instanceof Path2D;
      var contorno = !MANTER && (dePath ? a === ultimo : ultimo === 'atual');
      if (n === 1) {
        if (!contorno && !MANTER) return;
        if (MANTER) return; // o detalhe é desenhado inteiro na 2ª passada
        var lw = this.lineWidth; this.lineWidth = lw * 2;
        PCTX.stroke.apply(this, arguments);
        // traço de nanquim: uma segunda pincelada levemente deslocada deixa o contorno
        // mais grosso de um lado, como a pressão do pincel
        var cam = dePath ? a : caminhoGuache;
        if (cam && GUACHE && !ANTIGA && !LEVE) {
          PCTX.save.call(this);
          PCTX.translate.call(this, 0.9, 0.7);
          this.lineWidth = lw * 1.7;
          PCTX.stroke.call(this, cam);
          PCTX.restore.call(this);
        }
        this.lineWidth = lw;
        return;
      }
      if (!contorno) return PCTX.stroke.apply(this, arguments);
    };
    if (n === 1) {
      c.fillRect = c.strokeRect = c.fillText = c.strokeText = c.drawImage = c.clearRect = nada;
      c.fill = function (a) { ultimo = (typeof Path2D !== 'undefined' && a instanceof Path2D) ? a : 'atual'; };
    }
  }
  function desfazerPassada(c) {
    for (var mi = 0; mi < METODOS_CAMINHO.length; mi++) delete c[METODOS_CAMINHO[mi]];
    caminhoGuache = null;
    delete c.beginPath; delete c.fill; delete c.stroke;
    delete c.fillRect; delete c.strokeRect; delete c.fillText; delete c.strokeText; delete c.drawImage; delete c.clearRect;
    PASSADA = 0; MANTER = 0;
  }
  /* ---- guache (arte nova) ----
     Cada parte pintada de cor chapada ganha volume como no guache feito à mão: uma sombra em
     meia-lua embaixo à direita e uma luz de pincel seco em cima à esquerda, as duas dentro da
     própria forma. É uma "sombra de dentro": recorta a forma e enche o lado de fora com sombra
     deslocada, sem desfoque (barato). Só na 2ª passada, só em cor opaca. */
  var GUACHE = typeof Path2D !== 'undefined', memoGuache = {}, caminhoGuache = null, ANTIGA = 0;
  // LEVE: desenho direto a cada quadro (chefões, poses raras, memória de poses cheia):
  // mantém o nanquim e as cores e pula a sombra de guache, o traço tremido e o 2º traço,
  // que são caros para refazer a cada quadro
  var LEVE = 0;
  /* ---- traço à mão (tremido) ----
     Dentro dos personagens, círculos e elipses viram contornos levemente irregulares (ondas
     suaves e fixas, sorteadas pela posição) e as retas compridas ganham uma barriguinha, como
     linha feita a pincel. O resultado é o mesmo nas duas passadas, então contorno e cor casam. */
  var trCur = null, trIni = null;
  function emitir(c, nome, args) {
    if (caminhoGuache) caminhoGuache[nome].apply(caminhoGuache, args);
    PCTX[nome].apply(c, args);
    if (nome === 'moveTo') { trCur = [args[0], args[1]]; trIni = trCur; }
    else if (nome === 'lineTo') { trCur = [args[0], args[1]]; if (!trIni) trIni = trCur; }
    else if (nome === 'quadraticCurveTo') trCur = [args[2], args[3]];
    else if (nome === 'bezierCurveTo') trCur = [args[4], args[5]];
    else if (nome === 'arcTo') trCur = [args[2], args[3]];
    else if (nome === 'closePath') trCur = trIni;
  }
  function semente(a, b, c) { var v = Math.sin(a * 12.9898 + b * 78.233 + (c || 0) * 37.719) * 43758.5453; return v - Math.floor(v); }
  function varrida(a0, a1, ccw) {
    var v;
    if (!ccw) { v = a1 - a0; if (v >= TAU) return TAU; v = ((v % TAU) + TAU) % TAU; return v; }
    v = a0 - a1; if (v >= TAU) return -TAU; v = ((v % TAU) + TAU) % TAU; return -v;
  }
  function arcoTremido(c, x, y, rx, ry, rot, a0, a1, ccw) {
    var sw = varrida(a0, a1, ccw), rm = Math.min(rx, ry);
    var n = Math.max(4, Math.min(34, Math.ceil(Math.abs(sw) * Math.max(rx, ry) / 4.5)));
    var amp = Math.min(1.15, rm * 0.05), f1 = semente(x, y, rx) * TAU, f2 = semente(y, x, ry) * TAU, f3 = 2 + Math.floor(semente(rx, ry, x) * 2);
    var cr = Math.cos(rot), sr = Math.sin(rot);
    for (var i = 0; i <= n; i++) {
      var an = a0 + sw * i / n;
      var d = amp * (0.65 * Math.sin(an * f3 + f1) + 0.35 * Math.sin(an * 5 + f2));
      var ex = Math.cos(an) * (rx + d), ey = Math.sin(an) * (ry + d);
      var px2 = x + ex * cr - ey * sr, py2 = y + ex * sr + ey * cr;
      emitir(c, i === 0 && !trCur ? 'moveTo' : 'lineTo', [px2, py2]);
    }
  }
  var TREMIDO = {
    arc: function (c, a) {
      if (a[2] < 2.6) return emitir(c, 'arc', a);
      arcoTremido(c, a[0], a[1], a[2], a[2], 0, a[3], a[4], a[5]);
    },
    ellipse: function (c, a) {
      if (Math.min(a[2], a[3]) < 2.6) return emitir(c, 'ellipse', a);
      arcoTremido(c, a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7]);
    },
    lineTo: function (c, a) {
      if (!trCur) return emitir(c, 'lineTo', a);
      var x0 = trCur[0], y0 = trCur[1], dx = a[0] - x0, dy = a[1] - y0, len = Math.hypot(dx, dy);
      if (len < 14) return emitir(c, 'lineTo', a);
      var bow = (semente(x0 + a[0], y0 + a[1]) * 2 - 1) * Math.min(1.3, len * 0.022);
      emitir(c, 'quadraticCurveTo', [(x0 + a[0]) / 2 - dy / len * bow, (y0 + a[1]) / 2 + dx / len * bow, a[0], a[1]]);
    },
    rect: function (c, a) {
      if (a[2] < 14 && a[3] < 14) return emitir(c, 'rect', a);
      emitir(c, 'moveTo', [a[0], a[1]]);
      TREMIDO.lineTo(c, [a[0] + a[2], a[1]]); TREMIDO.lineTo(c, [a[0] + a[2], a[1] + a[3]]); TREMIDO.lineTo(c, [a[0], a[1] + a[3]]);
      emitir(c, 'closePath', []);
    }
  };
  var METODOS_CAMINHO = ['moveTo', 'lineTo', 'arc', 'arcTo', 'ellipse', 'quadraticCurveTo', 'bezierCurveTo', 'rect', 'closePath'];
  function corGuache(cor) {
    var m = memoGuache[cor];
    if (m !== undefined) return m;
    var a = lerCor(cor);
    if (!a || a[3] < 0.99) return (memoGuache[cor] = null);
    var lum = (a[0] * 0.3 + a[1] * 0.55 + a[2] * 0.15);
    if (lum < 34) return (memoGuache[cor] = null); // preto e quase preto (pupila, boca) ficam lisos
    // sombra: a mesma cor, mais escura e puxada para o roxo-marrom; luz: mais clara e quente
    var sb = corTexto([a[0] * 0.62 + 30 * 0.38 * 0.5, a[1] * 0.56 + 10, a[2] * 0.6 + 24 * 0.4, 0.55]);
    var lz = corTexto([Math.min(255, a[0] + (255 - a[0]) * 0.5), Math.min(255, a[1] + (255 - a[1]) * 0.45), Math.min(255, a[2] + (255 - a[2]) * 0.3), lum > 200 ? 0.35 : 0.5]);
    return (memoGuache[cor] = { sombra: sb, luz: lz });
  }
  function guache(c, path) {
    var fs = c.fillStyle;
    if (!path || typeof fs !== 'string') return;
    var gc = corGuache(fs);
    if (!gc) return;
    var mt = c.getTransform(), esc = Math.hypot(mt.a, mt.b);
    var d = Math.max(1.5, 4.2 * esc), dl = Math.max(1, 2.6 * esc);
    PCTX.save.call(c);
    PCTX.clip.call(c, path);
    var fora = new Path2D(path);
    fora.rect(-4000, -4000, 8000, 8000);
    c.fillStyle = '#000';
    c.shadowBlur = 0;
    c.shadowColor = gc.sombra; c.shadowOffsetX = -d; c.shadowOffsetY = -d * 1.1;
    PCTX.fill.call(c, fora, 'evenodd');
    c.shadowColor = gc.luz; c.shadowOffsetX = dl; c.shadowOffsetY = dl * 1.2;
    PCTX.fill.call(c, fora, 'evenodd');
    PCTX.restore.call(c);
  }
  // desenha fn com os traços por dentro (só na 2ª passada, por cima das cores)
  function manterTraco(fn) {
    if (PASSADA === 1) return; // na 1ª passada o detalhe não entra
    MANTER++;
    try { fn(); } finally { MANTER--; }
  }
  function brilho(x, y, rx, ry, rot, a) { elip(x, y, rx, ry, rot || 0, 'rgba(255,255,255,' + (a == null ? 0.38 : a) + ')'); }
  function respirar(t, amp) {
    if (RM) return;
    var r = 1 + Math.sin(t * 2.4) * amp;
    ctx.scale(1 + (1 - r) * 0.6, r);
  }
  function estagioLenda(e) { return e.vida > e.vidaMax * 2 / 3 ? 0 : (e.vida > e.vidaMax / 3 ? 1 : 2); }
  function cabelinhos(x, y, n, larg, alt, cor) {
    for (var i = 0; i < n; i++) {
      var xx = x - larg / 2 + (i + 0.5) * larg / n;
      ctx.beginPath(); ctx.moveTo(xx - 3, y); ctx.lineTo(xx, y - alt * (0.7 + pseudo(i + n) * 0.5)); ctx.lineTo(xx + 3, y);
      ctx.closePath(); ctx.fillStyle = cor; ctx.fill();
    }
  }
  function sobrancelha(x0, y0, x1, y1) { linha(x0, y0, x1, y1, CONT, 3.5); }
  // aumenta a cabeça das lendas em volta do centro (cx, cy), para combinar com as plantas
  function cabecaGrande(cx, cy, k) { ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy); }
  function morteBasica(m, rot) {
    if (!m) return;
    ctx.globalAlpha *= Math.max(0, 1 - m * 0.85);
    ctx.rotate((rot || 1) * m * 0.9);
  }

  /* ---------------- plantas ---------------- */
  function drawAcai(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var coice = st.acao || 0, m = st.morte || 0;
      var bal = RM ? 0 : Math.sin(t * 2.2) * 2;
      sombra(0, 0, 26, 7);
      if (m) { ctx.translate(m * 10, 0); ctx.rotate(m * 1.1); ctx.globalAlpha *= 1 - m * 0.7; }
      respirar(t, 0.022);
      folha(-2, -3, -28, -12, '#46a336', 0.3);
      folha(2, -3, 28, -10, '#3c9330', 0.3);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-7, -24, bal, -42);
      ctx.strokeStyle = CONT; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.stroke();
      ctx.strokeStyle = '#3a8f2c'; ctx.lineWidth = 7; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.save();
      var esticar = 1 + coice * 0.14;
      ctx.translate(bal - coice * 8, -60);
      ctx.scale(1 / esticar, esticar);
      for (var i = 0; i < 5; i++) {
        var a = -2.6 + i * 0.45 + (RM ? 0 : Math.sin(t * 1.7 + i) * 0.05);
        folha(0, -14, Math.cos(a) * 44, -14 + Math.sin(a) * 34, i % 2 ? '#2f8a3b' : '#3aa047', 0.18);
      }
      circ(0, 0, 25, gradR(-8, -8, 2, 28, ['#a85cbb', '#5b1a6e', '#2e0839']), CONT, 3);
      var bagas = [[-15, -12], [-2, -18], [12, -14], [-19, 3], [18, 2], [-9, 15], [7, 16], [-4, 2]];
      for (var b = 0; b < bagas.length; b++) {
        var bx = bagas[b][0], by = bagas[b][1] + (m ? m * m * 30 * (b % 3) : 0);
        circ(bx, by, 8, gradR(bx - 2, by - 3, 1, 9, ['#b56ccc', '#4c1160']), 'rgba(30,0,40,0.8)', 1.5);
        circ(bx - 3, by - 3, 2, 'rgba(255,255,255,0.65)');
      }
      caixa(16, -9, 26, 18, 6, gradL(0, -9, 0, 9, ['#8f3ea8', '#5b1a6e']), CONT, 3);
      brilho(28, -5, 9, 2.5, 0, 0.3);
      elip(42, 0, 5, 10, 0, '#24052c', CONT, 2.5);
      if (coice > 0.5) circ(50, 0, 9 * coice, 'rgba(210,140,255,0.7)');
      if (m || st.dormindo) { olho(-5, -4, 7.5, 0, 0, true); olho(9, -5, 6.5, 0, 0, true); }
      else { olho(-5, -4, 7.5, 1, 0); olho(9, -5, 6.5, 1, 0); }
      sobrancelha(-12, -14, -1, -12);
      brilho(-10, -14, 7, 4, -0.6, 0.3);
      ctx.restore();
    });
  }

  var FLORES_IPE = [[0, 0], [-18, -6], [18, -6], [-26, 10], [26, 10], [-10, -22], [10, -22], [0, -32], [-16, 18],
    [16, 18], [0, 16], [-30, -8], [30, -8], [-20, -24], [20, -24]];
  function drawIpe(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0, br = st.brilho || 0;
      var bal = RM ? 0 : Math.sin(t * 1.6) * 0.04;
      sombra(0, 0, 28, 7);
      ctx.save(); ctx.rotate(bal + m * 0.3);
      if (m) ctx.globalAlpha *= 1 - m * 0.5;
      respirar(t + 1, 0.015);
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-2, -42); ctx.moveTo(-2, -36); ctx.lineTo(-16, -50); ctx.moveTo(-1, -38); ctx.lineTo(14, -52);
      ctx.strokeStyle = CONT; ctx.lineWidth = 13; ctx.stroke();
      ctx.strokeStyle = '#7a4b2a'; ctx.lineWidth = 8; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,220,180,0.3)'; ctx.lineWidth = 2; ctx.stroke();
      if (br > 0) circ(0, -64, 50, gradR(0, -64, 10, 52, ['rgba(255,240,120,' + (0.6 * br) + ')', 'rgba(255,230,90,0)']));
      ctx.save(); ctx.translate(0, -64);
      var i, cai = function (k) { return m ? m * m * (60 + pseudo(k) * 60) : 0; };
      for (i = 0; i < FLORES_IPE.length; i++) circ(FLORES_IPE[i][0], FLORES_IPE[i][1] + cai(i), 15, CONT);
      var cores = ['#ffd21f', '#ffc300', '#ffe14d'];
      for (i = 0; i < FLORES_IPE.length; i++) {
        var fx0 = FLORES_IPE[i][0], fy0 = FLORES_IPE[i][1] + cai(i);
        circ(fx0, fy0, 12.5, gradR(fx0 - 4, fy0 - 4, 1, 13, ['#fff19a', cores[i % 3], '#e0a800']));
      }
      for (i = 0; i < FLORES_IPE.length; i += 2) {
        var fx = FLORES_IPE[i][0] + 3, fy = FLORES_IPE[i][1] - 3 + cai(i);
        for (var p = 0; p < 5; p++) {
          var a = p / 5 * TAU + t * (RM ? 0 : 0.3);
          circ(fx + Math.cos(a) * 3.5, fy + Math.sin(a) * 3.5, 2.6, '#fff4a8');
        }
        circ(fx, fy, 1.8, '#e67e22');
      }
      if (!m) {
        // rostinho em destaque: uma "carinha" mais clara com contorno, para não sumir nas flores
        elip(0, 6, 21, 17, 0, gradR(-5, 0, 2, 22, ['#fffbe0', '#ffe680']), 'rgba(150,90,0,0.75)', 2.5);
        if (st.dormindo) { olho(-8, 3, 6.5, 0, 0, true); olho(8, 3, 6.5, 0, 0, true); }
        else { olho(-8, 3, 6.5, 1, 0.2); olho(8, 3, 6.5, 1, 0.2); }
        ctx.beginPath(); ctx.arc(0, 10, 6.5, 0.12 * Math.PI, 0.88 * Math.PI); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
        circ(-15, 11, 4, 'rgba(255,110,70,0.6)');
        circ(15, 11, 4, 'rgba(255,110,70,0.6)');
      }
      ctx.restore();
      ctx.restore();
    });
  }

  function drawInhame(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var arm = !!st.armado, prog = st.progresso || 0, m = st.morte || 0;
      var sobe = arm ? 1 : 0.42 + prog * 0.12;
      sombra(0, 0, 30, 7);
      elip(0, -3, 30, 10, 0, gradL(0, -12, 0, 6, ['#9a6a3a', '#5a3415']), CONT, 2.5);
      ctx.save();
      ctx.beginPath(); ctx.rect(-60, -140, 120, 136); ctx.clip();
      ctx.translate(0, (1 - sobe) * 46 + m * 52);
      var pulo = arm && !RM ? -Math.abs(Math.sin(t * 5)) * 3 : 0;
      ctx.translate(0, pulo);
      // broto
      var pulso = arm ? 1 : 0.55 + 0.45 * Math.abs(Math.sin(t * (2.5 + prog * 7)));
      var topo = -50 - 16 * pulso;
      linha(0, -46, 0, topo, CONT, 6); linha(0, -46, 0, topo, '#5aa832', 3);
      folha(0, topo + 6, -14 * pulso - 4, topo - 4, '#4caf50', 0.4);
      folha(0, topo + 6, 14 * pulso + 4, topo - 6, '#66bb6a', 0.4);
      if (arm) {
        var pisca = RM || Math.sin(t * 9) > 0;
        circ(0, topo - 2, 8, 'rgba(255,60,40,0.35)');
        circ(0, topo - 2, 4.5, pisca ? '#ff3b30' : '#a01a12', CONT, 1.5);
      } else {
        circ(0, topo - 1, 3 + pulso * 2, '#8bc34a', CONT, 1.5);
      }
      // tubérculo
      elip(0, -24, 23, 27, 0, gradR(-8, -36, 3, 32, ['#d6a678', '#a0704a', '#6e4527']), CONT, 3);
      for (var k = 0; k < 7; k++) {
        var hx = -16 + pseudo(k + 3) * 32, hy = -40 + pseudo(k + 9) * 34;
        linha(hx, hy, hx + 3, hy + 2, 'rgba(60,30,10,0.55)', 1.5);
      }
      elip(-12, -14, 3, 2, 0.4, 'rgba(90,50,20,0.5)');
      brilho(-9, -38, 7, 4, -0.5, 0.35);
      if (arm) {
        sobrancelha(-14, -34, -4, -30); sobrancelha(14, -34, 4, -30);
        olho(-8, -25, 5, 0.6, 0.2); olho(8, -25, 5, 0.6, 0.2);
        caixa(-8, -14, 16, 6, 2, '#fff', CONT, 2);
      } else {
        olho(-8, -26, 5, 0, 0, true); olho(8, -26, 5, 0, 0, true);
        linha(-4, -15, 4, -15, CONT, 2);
      }
      ctx.restore();
      elip(0, 1, 30, 6, 0, '#7a4b22');
      ctx.beginPath(); ctx.ellipse(0, 1, 30, 6, 0, 0, Math.PI); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
      if (!arm && !m) {
        ctx.beginPath(); ctx.arc(0, 1, 34, Math.PI * 0.9, Math.PI * 0.9 + prog * Math.PI * 1.2 + 0.01);
        ctx.strokeStyle = 'rgba(255,230,120,0.8)'; ctx.lineWidth = 3; ctx.stroke();
      }
    });
  }

  function drawJaca(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var pavio = st.pavio == null ? null : Math.max(0, Math.min(1, st.pavio)), idade = st.idade;
      var queda = 0;
      if (idade != null && idade < 0.35) queda = -320 * Math.pow(1 - idade / 0.35, 2);
      var s = 1, tremer = 0;
      if (pavio != null) {
        s = 1 + Math.max(0, 1 - pavio) * 0.22;
        tremer = RM ? 0 : Math.sin(t * 60) * (1 - pavio) * 3;
      }
      sombra(0, 0, 30 * (queda < -50 ? 0.6 : 1), 8);
      ctx.save();
      ctx.translate(tremer, queda);
      ctx.scale(s, s);
      elip(0, -38, 31, 38, 0, gradR(-10, -55, 4, 44, ['#d2e877', '#8fb431', '#5d8519']), CONT, 3);
      for (var yy = -70; yy < -6; yy += 8) {
        var off = (Math.round(yy / 8) % 2) * 4;
        for (var xx = -28 + off; xx < 30; xx += 8) {
          var nx = xx / 30, ny = (yy + 38) / 37;
          if (nx * nx + ny * ny < 0.88) {
            ctx.beginPath(); ctx.moveTo(xx - 3, yy + 2); ctx.lineTo(xx, yy - 3); ctx.lineTo(xx + 3, yy + 2);
            ctx.strokeStyle = 'rgba(60,90,15,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
          }
        }
      }
      brilho(-13, -58, 9, 5, -0.6, 0.35);
      caixa(-4, -84, 8, 12, 3, '#6b4423', CONT, 2);
      folha(2, -80, 22, -90, '#3c9330', 0.35);
      sobrancelha(-17, -50, -5, -45);
      sobrancelha(17, -50, 5, -45);
      olho(-10, -40, 6, 0, 0.3);
      olho(10, -40, 6, 0, 0.3);
      caixa(-11, -27, 22, 9, 3, '#fff', CONT, 2.5);
      for (var d = -6; d <= 6; d += 6) linha(d, -27, d, -18, CONT, 1.5);
      if (pavio != null && pavio < 0.6 && !RM) circ(0, -40, 40 * (1 - pavio), 'rgba(255,240,120,' + (0.3 * (1 - pavio)) + ')');
      ctx.restore();
    });
  }

  var FOLHAS_BOLDO = [];
  for (var fb = 0; fb < 11; fb++) FOLHAS_BOLDO.push({ a: -Math.PI + (fb / 10) * Math.PI, r: 30 + (fb % 3) * 5 });
  function drawBoldo(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var curando = st.acao || 0, m = st.morte || 0;
      var bal = RM ? 0 : Math.sin(t * 2) * 0.03;
      sombra(0, 0, 32, 8);
      if (curando > 0) circ(0, -36, 52, gradR(0, -36, 8, 54, ['rgba(140,255,160,' + (0.5 * curando) + ')', 'rgba(120,255,140,0)']));
      ctx.save(); ctx.rotate(bal);
      if (m) { ctx.scale(1 + m * 0.3, 1 - m * 0.75); ctx.globalAlpha *= 1 - m * 0.5; }
      respirar(t, 0.025);
      for (var i = 0; i < FOLHAS_BOLDO.length; i++) {
        var f = FOLHAS_BOLDO[i];
        var a = f.a + (RM ? 0 : Math.sin(t * 1.5 + i) * 0.04);
        folha(0, -22, Math.cos(a) * f.r, -22 + Math.sin(a) * f.r * 1.05, i % 2 ? '#5e9f37' : '#77b94a', 0.32);
      }
      folha(-4, -4, -30, -8, '#5e9f37', 0.32);
      folha(4, -4, 30, -8, '#77b94a', 0.32);
      elip(0, -26, 22, 19, 0, gradR(-6, -32, 2, 24, ['#8cc95a', '#69ab3f', '#4f8a2c']), CONT, 2.5);
      for (var p = 0; p < 9; p++) circ(-16 + p * 4, -40 + (p % 2) * 3, 1.1, 'rgba(255,255,255,0.5)');
      brilho(-9, -36, 6, 3, -0.4, 0.3);
      olho(-8, -28, 5, 0, 0, true);
      olho(8, -28, 5, 0, 0, true);
      ctx.beginPath(); ctx.arc(0, -22, 5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
      circ(-14, -21, 3.5, 'rgba(255,120,120,0.55)');
      circ(14, -21, 3.5, 'rgba(255,120,120,0.55)');
      ctx.restore();
      caixa(18, -14, 14, 12, 3, '#fff', CONT, 2);
      ctx.beginPath(); ctx.arc(33, -8, 4, -1.4, 1.4); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
      elip(25, -14, 6, 2, 0, '#8a6d1f');
      if (!RM) {
        var v = (t * 0.8) % 1;
        ctx.globalAlpha *= 1 - v;
        ctx.beginPath(); ctx.moveTo(23, -18 - v * 14); ctx.quadraticCurveTo(28, -24 - v * 14, 24, -30 - v * 14);
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.stroke();
      }
    });
  }

  function drawAbobora(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      sombra(0, 0, 46, 9);
      function corpo() {
        var gomos = [[-30, 30, 16, 30], [30, 30, 16, 30], [-16, 34, 18, 34], [16, 34, 18, 34], [0, 36, 19, 36]];
        for (var g = 0; g < gomos.length; g++) {
          var G = gomos[g];
          elip(G[0], -G[1], G[2], G[3], 0, gradR(G[0] - 5, -G[1] - 12, 2, G[3] + 6, ['#ffb25c', '#f07a1e', '#b8500f']), CONT, 3);
        }
        brilho(-16, -52, 5, 11, -0.2, 0.4);
        brilho(4, -58, 4, 8, 0, 0.3);
        // talo e gavinha
        caixa(-5, -82, 10, 14, 3, gradL(-5, 0, 5, 0, ['#6b8e23', '#4b6b16']), CONT, 2.5);
        ctx.beginPath(); ctx.moveTo(4, -78); ctx.bezierCurveTo(16, -90, 22, -76, 14, -72); ctx.strokeStyle = '#4b6b16'; ctx.lineWidth = 2.5; ctx.stroke();
        folha(-4, -76, -24, -86, '#5aa832', 0.4);
        // rachaduras
        if (est >= 1) {
          ctx.beginPath(); ctx.moveTo(-22, -62); ctx.lineTo(-16, -52); ctx.lineTo(-24, -44); ctx.lineTo(-18, -34);
          ctx.moveTo(24, -20); ctx.lineTo(18, -28); ctx.lineTo(26, -36);
          ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
        }
        if (est >= 2) {
          ctx.beginPath(); ctx.moveTo(30, -60); ctx.lineTo(36, -50); ctx.lineTo(44, -54); ctx.lineTo(40, -42); ctx.closePath();
          ctx.fillStyle = '#ffd59a'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
          for (var sd = 0; sd < 3; sd++) elip(36 + sd * 2, -50 + sd * 2, 1.6, 2.6, 0.5, '#fff6d8');
          ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(-2, -18); ctx.lineTo(-8, -26); ctx.lineTo(-2, -34);
          ctx.moveTo(-36, -24); ctx.lineTo(-28, -18); ctx.lineTo(-34, -10);
          ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
        }
        // carinha
        if (est === 0) {
          olho(-11, -40, 6, 0.6, 0); olho(11, -40, 6, 0.6, 0);
          ctx.beginPath(); ctx.arc(0, -30, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
        } else {
          olho(-11, -40, 6, 0.4, -0.4); olho(11, -40, 6, 0.4, -0.4);
          sobrancelha(-17, -50, -6, -53); sobrancelha(17, -50, 6, -53);
          ctx.beginPath(); ctx.arc(0, -24, 6, 1.15 * Math.PI, 1.85 * Math.PI); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
          if (est >= 2) elip(20, -48, 3, 5, 0, 'rgba(120,200,255,0.9)', CONT, 1.5);
        }
      }
      if (!m) { respirar(t, 0.012); corpo(); return; }
      for (var lado = -1; lado <= 1; lado += 2) {
        ctx.save();
        ctx.globalAlpha *= 1 - m * 0.6;
        ctx.translate(lado * m * 26, m * m * 6);
        ctx.rotate(lado * m * 0.5);
        ctx.beginPath(); ctx.rect(lado < 0 ? -70 : 0, -110, 70, 116); ctx.clip();
        corpo();
        ctx.restore();
      }
    });
  }

  function drawCaju(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var coice = st.acao || 0, m = st.morte || 0;
      var bal = RM ? 0 : Math.sin(t * 2) * 2;
      sombra(0, 0, 28, 7);
      if (m) { ctx.rotate(-m * 1.4); ctx.globalAlpha *= 1 - m * 0.7; }
      respirar(t, 0.02);
      folha(-2, -4, -30, -16, '#3f9a35', 0.32);
      folha(2, -4, 24, -18, '#58b347', 0.32);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(6, -22, bal - 4, -38);
      ctx.strokeStyle = CONT; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.stroke();
      ctx.strokeStyle = '#6d8f2a'; ctx.lineWidth = 6; ctx.stroke();
      ctx.save();
      ctx.translate(bal - coice * 8 - 4, -58);
      ctx.scale(1 / (1 + coice * 0.12), 1 + coice * 0.12);
      folha(-6, -26, -28, -42, '#3f9a35', 0.35);
      folha(2, -26, 14, -46, '#58b347', 0.35);
      // castanha pendurada EMBAIXO do caju, como na fruta de verdade
      ctx.save(); ctx.translate(-2, 24); ctx.rotate(RM ? 0 : Math.sin(t * 2.5) * 0.08);
      ctx.beginPath();
      ctx.moveTo(-12, -4); ctx.bezierCurveTo(-16, 8, -4, 18, 6, 14);
      ctx.bezierCurveTo(14, 10, 10, 2, 4, 4); ctx.bezierCurveTo(0, 6, 2, -4, 8, -6);
      ctx.bezierCurveTo(2, -10, -8, -10, -12, -4); ctx.closePath();
      ctx.fillStyle = gradL(-14, -8, 12, 16, ['#c7a27a', '#8a6440', '#5e3f22']); ctx.fill();
      ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
      brilho(-7, 0, 3, 5, 0.4, 0.35);
      ctx.restore();
      // pedúnculo em forma de sino: fino em cima, largo embaixo
      ctx.beginPath();
      ctx.moveTo(-9, -26);
      ctx.bezierCurveTo(-16, -20, -28, -2, -25, 10);
      ctx.bezierCurveTo(-22, 22, 22, 22, 25, 10);
      ctx.bezierCurveTo(28, -2, 16, -20, 9, -26);
      ctx.bezierCurveTo(4, -30, -4, -30, -9, -26);
      ctx.closePath();
      ctx.fillStyle = gradL(0, -28, 0, 20, ['#ffd166', '#f77f00', '#d62828']);
      ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
      brilho(-12, -8, 5, 10, -0.3, 0.35);
      for (var pt = 0; pt < 6; pt++) circ(-14 + pseudo(pt + 7) * 28, -10 + pseudo(pt + 17) * 24, 1.2, 'rgba(120,30,0,0.35)');
      // a única boca: um biquinho que atira castanhas
      caixa(16, 0, 22, 16, 6, gradL(0, 0, 0, 16, ['#f9a03f', '#d62828']), CONT, 3);
      elip(38, 8, 5, 8.5, 0, '#3a0f05', CONT, 2.5);
      brilho(26, 4, 7, 2, 0, 0.3);
      if (coice > 0.5) circ(46, 8, 9 * coice, 'rgba(255,220,150,0.75)');
      if (m || st.dormindo) { olho(-9, -6, 7, 0, 0, true); olho(7, -7, 6, 0, 0, true); }
      else {
        // rabugento: pálpebras caídas e sobrancelhas franzidas
        olho(-9, -6, 7, 1, 0.2); olho(7, -7, 6, 1, 0.2);
        palpebra(-9, -6, 7, '#f77f00', 0.5, 0.3); palpebra(7, -7, 6, '#f77f00', 0.5, -0.3);
      }
      sobrancelha(-17, -18, -3, -12); sobrancelha(2, -12, 13, -18);
      ctx.restore();
    });
  }

  function drawMaracuja(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var coice = st.acao || 0, m = st.morte || 0;
      var bal = RM ? 0 : Math.sin(t * 1.6) * 2.5;
      sombra(0, 0, 26, 7);
      if (m) { ctx.scale(1, 1 - m * 0.6); ctx.globalAlpha *= 1 - m * 0.7; }
      respirar(t, 0.025);
      // folhas de três pontas
      for (var s = -1; s <= 1; s += 2) {
        ctx.save(); ctx.translate(s * 6, -6); ctx.scale(s, 1);
        folha(0, 0, 24, -6, '#3f8f3a', 0.35); folha(0, 0, 20, -18, '#4ea845', 0.3); folha(0, 0, 18, 6, '#367d31', 0.3);
        ctx.restore();
      }
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-6, -24, bal, -40);
      ctx.strokeStyle = CONT; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.stroke();
      ctx.strokeStyle = '#4c9a3c'; ctx.lineWidth = 6; ctx.stroke();
      // gavinha enroladinha
      ctx.beginPath(); ctx.moveTo(-3, -24); ctx.bezierCurveTo(-18, -26, -20, -40, -12, -40); ctx.bezierCurveTo(-6, -40, -8, -34, -12, -34);
      ctx.strokeStyle = '#4c9a3c'; ctx.lineWidth = 2; ctx.stroke();
      ctx.save();
      ctx.translate(bal - coice * 7, -60);
      ctx.scale(1 / (1 + coice * 0.12), 1 + coice * 0.12);
      // flor do maracujá (coroa)
      ctx.save(); ctx.translate(-4, -22);
      for (var p = 0; p < 10; p++) {
        var a = Math.PI + p / 9 * Math.PI;
        folha(0, 0, Math.cos(a) * 20, Math.sin(a) * 16, '#f3eaff', 0.35);
      }
      for (var r = 0; r < 18; r++) {
        var a2 = Math.PI + r / 17 * Math.PI;
        linha(Math.cos(a2) * 5, Math.sin(a2) * 4, Math.cos(a2) * 15, Math.sin(a2) * 12, r % 2 ? '#7b2cbf' : '#c77dff', 1.8);
      }
      circ(0, -2, 4, '#9acd32', CONT, 1.5);
      ctx.restore();
      circ(0, 0, 24, gradR(-8, -8, 2, 27, ['#fff59a', '#f4d03f', '#c9a10a']), CONT, 3);
      for (var d = 0; d < 9; d++) circ(-14 + pseudo(d + 31) * 26, -14 + pseudo(d + 41) * 28, 1.4, 'rgba(150,110,10,0.6)');
      brilho(-9, -11, 7, 4, -0.6, 0.4);
      // boca: metade de maracujá com polpa
      caixa(14, -9, 22, 18, 6, gradL(0, -9, 0, 9, ['#f6dc5a', '#d4a90e']), CONT, 3);
      elip(36, 0, 6, 9.5, 0, '#fbe7a1', CONT, 2.5);
      for (var sm = 0; sm < 4; sm++) circ(35 + (sm % 2) * 2, -5 + sm * 3.4, 1.4, '#1a1a1a');
      if (coice > 0.5) circ(44, 0, 8 * coice, 'rgba(160,210,255,0.7)');
      // olhos calmos, meio fechados
      if (m || st.dormindo) { olho(-6, -3, 7, 0, 0, true); olho(8, -4, 6, 0, 0, true); }
      else {
        olho(-6, -3, 7, 1, 0.3); olho(8, -4, 6, 1, 0.3);
        ctx.fillStyle = '#e6c22e';
        ctx.beginPath(); ctx.arc(-6, -3, 7.2, Math.PI, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(8, -4, 6.2, Math.PI, TAU); ctx.fill();
        linha(-13, -3, 1, -3, CONT, 2); linha(2, -4, 14, -4, CONT, 2);
      }
      ctx.restore();
    });
  }

  function drawMandacaru(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0, pica = st.acao || 0;
      sombra(0, 0, 40, 8);
      if (m) { ctx.scale(1 + m * 0.4, Math.max(0.1, 1 - m * 0.85)); ctx.globalAlpha *= 1 - m * 0.5; }
      var cols = [[-22, 30, 13], [22, 26, 12], [0, 44, 16]];
      for (var i = 0; i < cols.length; i++) {
        var cx = cols[i][0], h = cols[i][1], w = cols[i][2];
        caixa(cx - w, -h, w * 2, h + 2, w, gradL(cx - w, 0, cx + w, 0, ['#3d7d37', '#78c06a', '#4c9444', '#2f6a2a']), CONT, 2.5);
        linha(cx - w * 0.4, -h + 8, cx - w * 0.4, -2, 'rgba(20,60,20,0.45)', 2);
        linha(cx + w * 0.4, -h + 8, cx + w * 0.4, -2, 'rgba(20,60,20,0.45)', 2);
        for (var e = 0; e < Math.floor(h / 9); e++) {
          var ey = -h + 8 + e * 9;
          var cor = pica > 0 ? 'rgba(255,240,120,' + (0.6 + pica * 0.4) + ')' : '#f4f1de';
          linha(cx - w, ey, cx - w - 6, ey - 3, cor, 1.6);
          linha(cx + w, ey, cx + w + 6, ey - 3, cor, 1.6);
          linha(cx, ey - 2, cx, ey - 7, cor, 1.4);
        }
      }
      // braço do mandacaru
      ctx.beginPath(); ctx.moveTo(12, -26); ctx.lineTo(24, -26); ctx.quadraticCurveTo(30, -26, 30, -34); ctx.lineTo(30, -46);
      ctx.strokeStyle = CONT; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.strokeStyle = '#5aa64c'; ctx.lineWidth = 8; ctx.stroke();
      brilho(-4, -36, 3, 8, 0, 0.35);
      // flor branca no alto
      for (var p = 0; p < 7; p++) {
        var a = p / 7 * TAU + (RM ? 0 : t * 0.2);
        elip(Math.cos(a) * 6, -48 + Math.sin(a) * 4, 5, 3, a, '#ffffff', 'rgba(0,0,0,0.3)', 1);
      }
      circ(0, -48, 3, '#ffd23f');
      olho(-5, -24, 4.5, 0.5, 0.2); olho(5, -24, 4.5, 0.5, 0.2);
      palpebra(-5, -24, 4.5, '#4f9a44', 0.5, 0.35); palpebra(5, -24, 4.5, '#4f9a44', 0.5, -0.35);
      sobrancelha(-10, -32, -2, -28); sobrancelha(10, -32, 2, -28);
      bocaBrava(0, -13, 5, 1.2);
    });
  }

  function drawPimenta(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var pavio = st.pavio == null ? 1 : Math.max(0, Math.min(1, st.pavio));
      var calor = 1 - pavio;
      var tre = RM ? 0 : Math.sin(t * 50) * calor * 3;
      sombra(0, 0, 26, 6);
      ctx.translate(tre, 0);
      if (calor > 0) circ(0, -34, 30 + calor * 20, gradR(0, -34, 4, 50, ['rgba(255,90,40,' + (0.5 * calor) + ')', 'rgba(255,60,20,0)']));
      folha(-2, -4, -22, -10, '#3f8f3a', 0.35);
      folha(2, -4, 22, -10, '#4ea845', 0.35);
      var pims = [[-17, 40, -0.32, 6.5], [17, 38, 0.32, 6.5], [0, 66, 0, 14]];
      for (var i = 0; i < pims.length; i++) {
        var px0 = pims[i][0], h = pims[i][1], rot = pims[i][2], w = pims[i][3];
        ctx.save(); ctx.translate(px0, -6); ctx.rotate(rot);
        ctx.beginPath();
        ctx.moveTo(-w, -4);
        ctx.bezierCurveTo(-w - 2, -h * 0.5, -w * 0.4, -h * 0.9, 2, -h);
        ctx.bezierCurveTo(w * 0.5, -h * 0.8, w + 2, -h * 0.4, w, -4);
        ctx.closePath();
        var s = 1 + calor * 0.2;
        ctx.fillStyle = gradL(-w, 0, w, 0, calor > 0.5 && !RM && Math.sin(t * 30) > 0 ? ['#ff6b3d', '#ffd166', '#ff6b3d'] : ['#9d0208', '#e5383b', '#ba181b']);
        ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
        brilho(-w * 0.35, -h * 0.55, w * 0.25 * s, h * 0.18, 0.1, 0.4);
        elip(0, -4, w + 2, 4, 0, '#3f8f3a', CONT, 2);
        ctx.restore();
      }
      // carona brava na pimenta do meio
      ctx.lineWidth = 4;
      sobrancelha(-12, -48, -2, -42); sobrancelha(12, -48, 2, -42);
      olho(-5.5, -37, 5.5, 0.6, 0.1); olho(5.5, -37, 5.5, 0.6, 0.1);
      ctx.beginPath(); ctx.moveTo(-6, -22); ctx.quadraticCurveTo(0, -30, 6, -22); ctx.quadraticCurveTo(0, -25, -6, -22); ctx.closePath();
      ctx.fillStyle = '#3a0505'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
      linha(-3, -25.5, -3, -23.5, '#fff', 1.6); linha(3, -25.5, 3, -23.5, '#fff', 1.6);
      if (calor > 0.2 && !RM) {
        for (var v = 0; v < 3; v++) {
          var k = (t * 1.6 + v / 3) % 1;
          circ(-10 + v * 10, -64 - k * 30, 3 + k * 5, 'rgba(230,230,230,' + (0.5 * (1 - k)) + ')');
        }
      }
    });
  }

  /* ---------------- lendas ---------------- */
  var PELE_CURUPIRA = '#b8682f';
  function inclinarAtaque(st, forca) {
    if (st.estado !== 'comendo' || RM) return 0;
    var come = Math.sin((st.idade || 0) * 14);
    ctx.translate(-Math.abs(come) * (forca || 5), 0);
    ctx.rotate(-Math.abs(come) * 0.06);
    return come;
  }

  function drawCurupira(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      var anda = st.estado === 'andando' && !RM ? Math.sin(st.idade * 6) : 0;
      sombra(0, 0, 22 * (1 - m * 0.5), 6);
      if (m) { ctx.translate(0, m * m * 26); ctx.rotate(-m * 0.5); ctx.scale(1 - m * 0.3, 1 - m * 0.3); ctx.globalAlpha *= 1 - m; }
      var come = inclinarAtaque(st, 6);
      for (var s = -1; s <= 1; s += 2) {
        var px0 = s * 6 + anda * s * 7;
        linha(s * 5, -30, px0, -5, CONT, 9);
        linha(s * 5, -30, px0, -5, F(PELE_CURUPIRA), 5.5);
        // pés virados para trás: calcanhar na frente (esquerda), dedos atrás (direita)
        elip(px0 + 7, -3, 11, 5, 0, F('#8a4a1f'), CONT, 2);
        for (var dd = 0; dd < 3; dd++) circ(px0 + 16 + dd * 0.5, -6 + dd * 3, 2.3, F('#a65a26'), CONT, 1.2);
        elip(px0 - 2, -2, 3, 2.5, 0, F('#6e3812'));
      }
      linha(-6, -50, -22 - Math.abs(come) * 6, -42, CONT, 8);
      linha(-6, -50, -22 - Math.abs(come) * 6, -42, F(PELE_CURUPIRA), 4.5);
      linha(7, -50, 15, -36 + anda * 3, CONT, 8);
      linha(7, -50, 15, -36 + anda * 3, F(PELE_CURUPIRA), 4.5);
      elip(0, -44, 14, 17, 0, gradR(-4, -50, 2, 18, ['#d98a4f', PELE_CURUPIRA, '#8a4a1f']), CONT, 3);
      for (var i = -3; i <= 3; i++) {
        ctx.beginPath(); ctx.moveTo(i * 4.5 - 4, -36); ctx.lineTo(i * 4.5, -24 + (i % 2) * 3); ctx.lineTo(i * 4.5 + 4, -36);
        ctx.closePath(); ctx.fillStyle = F(i % 2 ? '#2f8f3a' : '#3fae4a'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.5; ctx.stroke();
      }
      var hy = -77 + (RM ? 0 : Math.abs(anda) * -2);
      cabecaGrande(-2, hy, 1.3);
      // cabelo de fogo: 5 chamas, depois 3, depois quase apagado
      var n = [5, 3, 1][est], alt = [30, 18, 9][est];
      if (m) { n = 1; alt = 6; }
      for (var cc = 0; cc < n; cc++) {
        var cx = n === 1 ? -2 : -12 + cc * (24 / (n - 1));
        chama(cx, hy - 8, alt + (cc % 2) * (est ? 3 : 8), est === 2 ? 9 : 12, t + cc, est === 2 || !!m);
      }
      if ((est >= 1 || m) && !RM) {
        for (var f = 0; f < est + (m ? 2 : 0); f++) {
          var fumo = (t * 0.7 + f * 0.4) % 1;
          circ(4 + fumo * 8 - f * 6, hy - 22 - fumo * 22, 5 + fumo * 5, 'rgba(90,90,90,' + (0.4 * (1 - fumo)) + ')');
        }
      }
      circ(-2, hy, 15, gradR(-7, hy - 6, 2, 16, ['#d98a4f', PELE_CURUPIRA, '#8a4a1f']), CONT, 3);
      elip(12, hy + 1, 3.5, 5, 0, F('#a65a26'), CONT, 2);
      brilho(-8, hy - 8, 5, 3, -0.5, 0.3);
      if (m) { olho(-9, hy - 2, 5, 0, 0, true); olho(1, hy - 2, 5, 0, 0, true); }
      else { olho(-9, hy - 2, 5, -1, 0); olho(1, hy - 2, 5, -1, 0); }
      ctx.beginPath();
      if (st.estado === 'comendo') elip(-8, hy + 8, 4, 3 + Math.abs(come) * 3, 0, '#5a1010', CONT, 2);
      else { ctx.arc(-6, hy + 6, 5, 0.15 * Math.PI, 0.75 * Math.PI); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke(); }
      ctx.restore();
    });
  }

  function gorroSaci(hy, t) {
    ctx.beginPath();
    ctx.moveTo(-14, hy - 8);
    ctx.quadraticCurveTo(-6, hy - 36, 14, hy - 36);
    ctx.quadraticCurveTo(26, hy - 34, 24, hy - 18 + (RM ? 0 : Math.sin(t * 6) * 3));
    ctx.quadraticCurveTo(14, hy - 24, 12, hy - 8);
    ctx.closePath();
    ctx.fillStyle = gradL(0, hy - 36, 0, hy - 8, ['#ff5c5c', '#c1121f']); ctx.fill();
    ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
    brilho(-2, hy - 26, 6, 3, -0.6, 0.35);
  }
  function cachimbo(x, y) {
    linha(x, y, x - 11, y + 1, CONT, 3);
    caixa(x - 18, y - 5, 8, 9, 2, F('#7a4b2a'), CONT, 1.8);
  }
  function drawSaci(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      var pulando = st.estado === 'pulando';
      var hop = 0;
      if (st.estado === 'andando' && !RM) hop = -Math.abs(Math.sin(st.idade * 7)) * 14;
      if (pulando && st.pulo) { var k = Math.min(1, st.pulo.t / 0.9); hop = -Math.sin(k * Math.PI) * 70; }
      sombra(0, 0, 18 * (1 + hop / 160) * (1 - m * 0.6), 5);
      ctx.save();
      ctx.translate(0, hop - m * 90);
      var rodando = pulando || m > 0;
      if (rodando) {
        for (var r = 0; r < 4; r++) {
          ctx.beginPath();
          var rot = t * 14 + r * 1.6;
          ctx.ellipse(0, -45 + r * 4, 30 - r * 4, 10 + r * 6, 0, rot, rot + 4.2);
          ctx.strokeStyle = 'rgba(140,105,60,' + (0.75 - r * 0.12) * (1 - m) + ')'; ctx.lineWidth = 4 - r * 0.5; ctx.stroke();
        }
        ctx.translate(0, -45);
        ctx.rotate(RM ? 0 : t * 12);
        ctx.scale(0.75 * (1 - m * 0.6), 0.75 * (1 - m * 0.6));
        ctx.translate(0, 45);
        if (m) ctx.globalAlpha *= 1 - m;
      }
      inclinarAtaque(st, 4);
      linha(0, -30, -1, -6, CONT, 10);
      linha(0, -30, -1, -6, F('#5a3418'), 6.5);
      elip(-6, -3, 9, 4.5, 0, F('#4a2a12'), CONT, 2);
      caixa(-12, -40, 24, 14, 4, gradL(0, -40, 0, -26, ['#e63946', '#a4161a']), CONT, 2.5);
      elip(0, -50, 12, 13, 0, gradR(-4, -55, 2, 14, ['#8a5530', '#6b3f1f', '#4a2a12']), CONT, 2.5);
      linha(-6, -54, -17, -44, CONT, 7); linha(-6, -54, -17, -44, F('#6b3f1f'), 4);
      linha(6, -54, 14, -44, CONT, 7); linha(6, -54, 14, -44, F('#6b3f1f'), 4);
      var hy = -76;
      cabecaGrande(-1, hy, 1.3);
      if (est === 0) gorroSaci(hy, t);
      circ(-1, hy, 13.5, gradR(-6, hy - 5, 2, 14, ['#8a5530', '#6b3f1f', '#4a2a12']), CONT, 3);
      if (est >= 1) for (var cc = 0; cc < 6; cc++) circ(-11 + cc * 4.5, hy - 12 + (cc % 2), 3.4, F('#1a0d05'));
      brilho(-6, hy - 6, 4, 2.5, -0.5, 0.3);
      olho(-7, hy - 2, 5, -1, 0);
      olho(3, hy - 2, 5, -1, 0);
      ctx.beginPath(); ctx.arc(-4, hy + 5, 5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
      if (est < 2) {
        cachimbo(-9, hy + 7);
        if (!RM && !pulando) {
          var fm = (t * 0.9 + (st.id || 0) * 0.3) % 1;
          circ(-24 - fm * 6, hy - 4 - fm * 18, 3 + fm * 4, 'rgba(220,220,220,' + (0.6 * (1 - fm)) + ')');
        }
      }
      ctx.restore();
      ctx.restore();
    });
  }

  // perna de cavalo: coxa/antebraço, joelho ou jarrete dobrado, canela e casco (dx: balanço do passo)
  function pernaEquina(hx, hy, dx, tras, cor, escura) {
    var c1 = escura ? escurecer(cor) : cor;
    // dianteira: cotovelo, joelho e canela retos; traseira: coxa para trás, jarrete dobrado e canela para a frente
    var jx = tras ? hx + 9 + dx * 0.5 : hx - 1 + dx * 0.5, jy = tras ? -27 : -25;
    var px = hx + dx + (tras ? 2 : 0), py = -7;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(jx, jy); ctx.lineTo(px, py);
    ctx.strokeStyle = CONT; ctx.lineWidth = tras ? 16 : 14; ctx.stroke();
    ctx.strokeStyle = F(c1); ctx.lineWidth = tras ? 11 : 9.5; ctx.stroke();
    if (tras) circ(jx, jy, 5.5, F(c1));
    else circ(jx, jy, 5.2, F(c1));
    // boleto e casco
    circ(px, py - 1, 5, F(c1), CONT, 2);
    ctx.beginPath(); ctx.moveTo(px - 6, py + 6); ctx.lineTo(px - 5, py - 1); ctx.lineTo(px + 5, py - 1); ctx.lineTo(px + 7, py + 6); ctx.closePath();
    ctx.fillStyle = F('#2b2420'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
    linha(px - 5, py + 1.5, px + 5, py + 1.5, 'rgba(255,255,255,0.18)', 1.4);
  }
  function drawMula(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      var anda = st.estado === 'andando' && !RM ? Math.sin(st.idade * 5) : 0;
      var pelo = '#7a4a26', peloCl = '#a56c3c';
      sombra(2, 0, 48, 8);
      if (m) { ctx.translate(m * 20, 0); ctx.rotate(m * 1.35); ctx.globalAlpha *= 1 - m * 0.7; }
      var come = inclinarAtaque(st, 7);
      var sobe = RM ? 0 : Math.abs(anda) * -1.5;
      // pernas do lado de lá (mais escuras), atrás do corpo
      pernaEquina(-17, -50, -anda * 7, false, pelo, true);
      pernaEquina(22, -52, anda * 7, true, pelo, true);
      // rabo comprido e cheio, balançando
      var ab = RM ? 0 : Math.sin(t * 3.2) * 5;
      ctx.beginPath(); ctx.moveTo(40, -72 + sobe);
      ctx.bezierCurveTo(56, -74, 60 + ab * 0.5, -54, 54 + ab, -26);
      ctx.quadraticCurveTo(58 + ab, -18, 52 + ab, -14);
      ctx.quadraticCurveTo(48 + ab, -22, 46 + ab, -28);
      ctx.bezierCurveTo(48, -48, 46, -60, 38, -64 + sobe); ctx.closePath();
      ctx.fillStyle = F('#3b2210'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
      linha(50, -60, 52 + ab * 0.8, -30, 'rgba(255,255,255,0.14)', 1.5);
      ctx.save(); ctx.translate(0, sobe);
      // corpo de cavalo: peito largo, linha das costas, garupa redonda e barriga
      ctx.beginPath();
      ctx.moveTo(-36, -80);
      ctx.quadraticCurveTo(-22, -86, -8, -80);
      ctx.quadraticCurveTo(10, -75, 24, -80);
      ctx.bezierCurveTo(40, -86, 50, -70, 44, -54);
      ctx.quadraticCurveTo(40, -44, 30, -42);
      ctx.quadraticCurveTo(6, -34, -18, -40);
      ctx.bezierCurveTo(-34, -42, -46, -52, -44, -66);
      ctx.quadraticCurveTo(-43, -76, -36, -80); ctx.closePath();
      ctx.fillStyle = gradR(-6, -70, 6, 52, ['#b47a46', peloCl, '#6b3d1e']); ctx.fill();
      ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
      // músculo do peito, garupa e barriga marcados de leve
      ctx.beginPath(); ctx.moveTo(-30, -48); ctx.quadraticCurveTo(-26, -58, -32, -68); ctx.strokeStyle = 'rgba(60,30,10,0.35)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(22, -46); ctx.quadraticCurveTo(26, -62, 36, -72); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, -40); ctx.quadraticCurveTo(8, -37, 20, -42); ctx.strokeStyle = 'rgba(255,220,180,0.25)'; ctx.lineWidth = 2.5; ctx.stroke();
      brilho(8, -76, 16, 3.5, 0, 0.22);
      ctx.restore();
      // pernas do lado de cá: anterior com joelho, posterior com coxa e jarrete
      pernaEquina(-30, -48 + sobe, anda * 7, false, pelo, false);
      pernaEquina(33, -52 + sobe, -anda * 7, true, pelo, false);
      // coxa traseira bem marcada por cima da perna
      ctx.beginPath(); ctx.moveTo(18, -74 + sobe); ctx.bezierCurveTo(34, -78 + sobe, 46, -64 + sobe, 40, -46 + sobe);
      ctx.quadraticCurveTo(36, -40 + sobe, 30, -42 + sobe); ctx.strokeStyle = 'rgba(60,30,10,0.4)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.save(); ctx.translate(0, sobe);
      // manta listrada vermelha, amarela e verde nas costas
      ctx.beginPath();
      ctx.moveTo(-12, -82); ctx.quadraticCurveTo(4, -76, 20, -81);
      ctx.lineTo(22, -56); ctx.quadraticCurveTo(4, -52, -14, -56); ctx.closePath();
      ctx.fillStyle = F('#c0392b'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.save(); ctx.clip();
      var faixas = ['#f4d03f', '#27ae60', '#f4d03f'];
      for (var fx = 0; fx < 3; fx++) linha(-16, -73 + fx * 7, 24, -74 + fx * 7, F(faixas[fx]), 3);
      ctx.restore();
      for (var fr = 0; fr < 7; fr++) linha(-12 + fr * 5.3, -55.5 + Math.abs(fr - 3) * 0.3, -12.5 + fr * 5.3, -51.5, F('#f4d03f'), 1.6);
      // pescoço forte inclinado para a frente (o ataque é uma marrada com o pescoço)
      ctx.save(); ctx.translate(-34, -72); ctx.rotate(-Math.abs(come) * 0.18);
      ctx.beginPath();
      ctx.moveTo(-10, 14); ctx.quadraticCurveTo(-18, -4, -22, -24);
      ctx.lineTo(-4, -30); ctx.quadraticCurveTo(4, -12, 16, -6);
      ctx.quadraticCurveTo(6, 8, -10, 14); ctx.closePath();
      ctx.fillStyle = gradL(-20, -28, 10, 10, [peloCl, pelo]); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
      linha(-12, 6, -17, -16, 'rgba(255,220,180,0.25)', 2.5);
      // crina curta e eriçada na nuca
      for (var cr = 0; cr < 6; cr++) {
        var k = cr / 5, cx0 = -5 + k * 18 - k * k * 4, cy0 = -29 + k * 22;
        ctx.beginPath(); ctx.moveTo(cx0 - 3, cy0 - 1); ctx.lineTo(cx0 + 4, cy0 - 7 + k * 2); ctx.lineTo(cx0 + 3, cy0 + 3); ctx.closePath();
        ctx.fillStyle = F('#2b1a0e'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.2; ctx.stroke();
      }
      // corte do pescoço e o fogo saindo direto dele, em camadas (diminui com o dano)
      elip(-13, -27.5, 10, 4.5, -0.33, F('#6e1408'), CONT, 2.2);
      elip(-13, -28.5, 6.5, 2.4, -0.33, F('#ff8a2a'));
      ctx.save(); ctx.translate(-13, -29); ctx.rotate(-0.33);
      if (m) chama(0, 0, 14, 12, t, true);
      else {
        var alt = [58, 38, 20][est], larg = [26, 20, 13][est];
        // camadas: labareda de trás larga e escura, línguas dos lados inclinadas e a chama principal
        if (est < 2) {
          ctx.save(); ctx.globalAlpha *= 0.85; chama(0, 3, alt * 0.85, larg * 1.45, t + 4.1, false); ctx.restore();
          ctx.save(); ctx.translate(-larg * 0.34, 2); ctx.rotate(-0.42); chama(0, 0, alt * 0.6, larg * 0.55, t + 1.3, false); ctx.restore();
          ctx.save(); ctx.translate(larg * 0.34, 2); ctx.rotate(0.38); chama(0, 0, alt * 0.66, larg * 0.55, t + 2.6, false); ctx.restore();
        }
        chama(0, 2, alt, larg, t, false);
        if (est === 0 && !BRANCO) {
          // brasas subindo
          for (var br = 0; br < 3; br++) {
            var fb = RM ? 0.3 + br * 0.25 : (t * 0.9 + br * 0.33) % 1;
            circ(Math.sin(br * 2.1 + fb * 6) * 8, -alt * 0.7 - fb * 26, 1.8 * (1 - fb) + 0.4, 'rgba(255,210,80,' + (0.9 * (1 - fb)) + ')');
          }
        }
      }
      ctx.restore();
      if ((est === 2 || m) && !RM) {
        var fumo = (t * 0.8) % 1;
        circ(-16 - fumo * 4, -44 - fumo * 24, 5 + fumo * 6, 'rgba(90,90,90,' + (0.45 * (1 - fumo)) + ')');
      }
      ctx.restore();
      ctx.restore();
    });
  }

  function chinelo(x, y, cor) {
    elip(x, y, 10, 4.5, 0, F(cor), CONT, 2);
    ctx.beginPath(); ctx.moveTo(x - 6, y - 2); ctx.lineTo(x, y - 6); ctx.lineTo(x + 5, y - 2);
    ctx.strokeStyle = F('#ffffff'); ctx.lineWidth = 2; ctx.stroke();
  }
  function drawBebado(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      var sobrio = st.sobrio;
      var anda = st.estado === 'andando' && !RM ? Math.sin(st.idade * (sobrio ? 3 : 5)) : 0;
      var bal = RM ? 0 : (sobrio ? Math.sin(t * 1.5) * 0.02 : Math.sin(st.idade * 2.3) * 0.17);
      sombra(0, 0, 24 + m * 26, 6);
      ctx.save();
      if (m) { ctx.translate(m * 14, 0); ctx.rotate(m * 1.45); }
      else ctx.rotate(bal);
      inclinarAtaque(st, 5);
      for (var s = -1; s <= 1; s += 2) {
        var px0 = s * 6 + anda * s * 6;
        linha(s * 6, -34, px0, -6, CONT, 11);
        linha(s * 6, -34, px0, -6, F('#6c757d'), 7.5);
        if (est >= 2 && s === 1) {
          // perdeu um chinelo: pé descalço
          elip(px0 - 4, -4, 8, 4, 0, F('#e5a97c'), CONT, 2);
          for (var d = 0; d < 3; d++) circ(px0 - 10 + d * 3, -6, 1.6, F('#e5a97c'), CONT, 1);
        } else chinelo(px0 - 4, -4, s < 0 ? '#2d6bd6' : '#2d6bd6');
      }
      elip(0, -50, 19, 22, 0, gradR(-6, -58, 3, 24, ['#f2c09c', '#e5a97c', '#c58a5f']), CONT, 3);
      circ(-3, -42, 1.8, F('#a5694a'));
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, -50, 19, 22, 0, 0, TAU); ctx.clip();
      caixa(-22, -75, 14, 50, 0, F('#1f7acc'));
      caixa(9, -75, 14, 50, 0, F('#1f7acc'));
      if (!BRANCO) {
        var flores = [[-16, -62], [-13, -46], [-18, -36], [14, -60], [16, -44], [12, -34]];
        for (var f = 0; f < flores.length; f++) {
          for (var p = 0; p < 4; p++) circ(flores[f][0] + Math.cos(p * 1.57) * 2.5, flores[f][1] + Math.sin(p * 1.57) * 2.5, 2, '#fff');
          circ(flores[f][0], flores[f][1], 1.5, '#ffd21f');
        }
      }
      ctx.restore();
      elip(0, -50, 19, 22, 0, null, CONT, 3);
      brilho(-5, -60, 6, 3, -0.4, 0.3);
      var mx = -24, my = sobrio ? -48 : -58 + (RM ? 0 : Math.sin(st.idade * 2.3) * 3);
      linha(-12, -60, mx, my, CONT, 8);
      linha(-12, -60, mx, my, F('#e5a97c'), 4.5);
      if (sobrio) {
        caixa(mx - 7, my - 8, 12, 10, 3, '#fff', CONT, 2);
        elip(mx - 1, my - 8, 5, 1.8, 0, '#6b8e23');
      } else {
        // a mão fecha na garrafa: inteira pelo corpo, quebrada pelo gargalo (nunca solta no ar)
        ctx.save(); ctx.translate(mx, my);
        var vidro = BRANCO ? '#fff' : 'rgba(200,230,215,0.92)';
        if (est === 0) {
          ctx.rotate(-0.3);
          // garrafa em pé, a mão em volta do meio do corpo
          caixa(-6.5, -26, 13, 30, 4, vidro, CONT, 2);
          ctx.beginPath(); ctx.moveTo(-6, -22); ctx.quadraticCurveTo(-6, -30, -3, -32); ctx.lineTo(3, -32); ctx.quadraticCurveTo(6, -30, 6, -22); ctx.closePath();
          ctx.fillStyle = vidro; ctx.fill();
          caixa(-3, -42, 6, 12, 2, vidro, CONT, 2);
          caixa(-3.5, -45, 7, 4, 1, F('#c0392b'), CONT, 1.2);
          // rótulo simples com "87" (genérico, sem marca nenhuma)
          caixa(-6.5, -21, 13, 11, 1, F('#ffffff'), CONT, 1.2);
          texto('87', 0, -15.3, 8.5, F('#c0392b'), { fonte: FONTE, peso: '900' });
          brilho(-3.5, -4, 1.4, 5, 0, 0.55);
          // punho fechado por cima da garrafa
          elip(0.5, 0, 9, 7, 0, F('#e5a97c'), CONT, 2.2);
          for (var dd = 0; dd < 3; dd++) linha(-6 + dd * 0.4, -3 + dd * 3, -1.5, -3 + dd * 3, escurecer('#e5a97c'), 1.4);
          elip(6.5, -3, 3.4, 4.6, 0.3, F('#e5a97c'), CONT, 1.8);
        } else {
          // garrafa quebrada: a mão segura o gargalo e o caco aponta para a frente
          ctx.rotate(2.25);
          caixa(-3, -9, 6, 20, 2, vidro, CONT, 2);
          caixa(-3.5, -12, 7, 4, 1, F('#c0392b'), CONT, 1.2);
          ctx.beginPath();
          ctx.moveTo(-3, 9); ctx.quadraticCurveTo(-7, 12, -7.5, 18);
          ctx.lineTo(-6, 25); ctx.lineTo(-3.5, 20); ctx.lineTo(-1, 29); ctx.lineTo(1.5, 21); ctx.lineTo(4, 26); ctx.lineTo(7.5, 18);
          ctx.quadraticCurveTo(7, 12, 3, 9); ctx.closePath();
          ctx.fillStyle = vidro; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
          brilho(-4, 15, 1.2, 3.5, 0, 0.6);
          // punho em volta do gargalo
          elip(0, 1, 7, 7.5, 0, F('#e5a97c'), CONT, 2.2);
          for (var dq = 0; dq < 3; dq++) linha(-5, -2.5 + dq * 3, 0, -2.5 + dq * 3, escurecer('#e5a97c'), 1.4);
          elip(5, -1, 3.2, 4.2, 0.3, F('#e5a97c'), CONT, 1.8);
        }
        ctx.restore();
      }
      linha(12, -60, 20, -42 + anda * 3, CONT, 8);
      linha(12, -60, 20, -42 + anda * 3, F('#e5a97c'), 4.5);
      var hy = -85;
      cabecaGrande(-2, hy, 1.25);
      circ(-2, hy, 14, gradR(-7, hy - 5, 2, 15, ['#f2c09c', '#e5a97c', '#c58a5f']), CONT, 3);
      for (var cb = 0; cb < 4; cb++) elip(-8 + cb * 5, hy - 13, 4, 2.5, cb * 0.4, F('#3b2a1a'));
      for (var b = 0; b < 9; b++) circ(-10 + (b % 5) * 4, hy + 6 + Math.floor(b / 5) * 3, 0.9, 'rgba(60,40,30,0.7)');
      if (m) { olho(-8, hy - 1, 4.5, 0, 0, true); olho(2, hy - 1, 4.5, 0, 0, true); }
      else if (sobrio) { olho(-8, hy - 2, 4.5, -1, 0); olho(2, hy - 2, 4.5, -1, 0); }
      else {
        olho(-8, hy - 1, 4.5, -1, 0.4); olho(2, hy - 1, 4.5, -1, 0.4);
        ctx.fillStyle = F('#d9946a');
        ctx.beginPath(); ctx.arc(-8, hy - 1, 4.6, Math.PI, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(2, hy - 1, 4.6, Math.PI, TAU); ctx.fill();
      }
      circ(-14, hy + 2, 4.5, F(sobrio ? '#e5a97c' : '#e74c3c'), CONT, 1.5);
      ctx.beginPath();
      if (sobrio) { ctx.arc(-6, hy + 7, 4, 0.1 * Math.PI, 0.9 * Math.PI); }
      else { ctx.moveTo(-10, hy + 8); ctx.quadraticCurveTo(-5, hy + 12, 0, hy + 7); }
      ctx.strokeStyle = CONT; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.restore();
      ctx.restore();
      if (m > 0.4) {
        ctx.globalAlpha *= Math.min(1, (m - 0.4) * 3);
        texto('z', 30, -50 - m * 20, 16, '#fff', { fonte: FONTE, peso: '900', contorno: CONT, lw: 4 });
        texto('Z', 44, -66 - m * 26, 22, '#fff', { fonte: FONTE, peso: '900', contorno: CONT, lw: 4 });
      } else if (!sobrio && !RM && ((st.idade || 0) % 3.2) < 0.7) {
        texto('hic!', 16, -104, 15, '#fff', { fonte: FONTE, peso: '900', contorno: CONT, lw: 4 });
      }
    });
  }

  function drawBoitata(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      var andando = st.estado === 'andando' && !RM;
      var onda = andando ? 9 : 4;
      sombra(50, 0, 72, 8);
      var cores = [['#fff3b0', '#ffb703', '#e85d04'], ['#ffe8a0', '#f48c06', '#c2410c'], ['#ffd8a8', '#c76b2a', '#7a2f10']][est];
      var n = 12;
      // corpo comprido e ondulante de cobra (do rabo para a cabeça)
      var pts = [];
      for (var i = 0; i < n; i++) {
        var sx = 10 + i * 12, sy = -20 + Math.sin(t * 6 - i * 0.7) * onda * (i / n + 0.3);
        var r = 13 - i * 0.85;
        if (m) { sy -= m * 40 * (1 + (i % 3)); r *= 1 - m; }
        pts.push({ x: sx, y: sy, r: Math.max(0.5, r) });
      }
      if (m) {
        // na morte o corpo se desfaz em brasas
        ctx.globalAlpha = Math.max(0, 1 - m);
        for (i = n - 1; i >= 0; i--) circ(pts[i].x, pts[i].y, pts[i].r, gradR(pts[i].x, pts[i].y, 1, pts[i].r, cores));
      } else {
        // brilho do fogo em volta
        for (i = 0; i < n; i += 2) circ(pts[i].x, pts[i].y, pts[i].r * 2.6, gradR(pts[i].x, pts[i].y, 1, pts[i].r * 2.6, ['rgba(255,170,40,0.32)', 'rgba(255,120,0,0)']));
        // crina de fogo saindo das costas
        for (i = n - 1; i >= 0; i--) chama(pts[i].x + 2, pts[i].y - pts[i].r * 0.55, pts[i].r * (1.5 + (i % 2) * 0.7), pts[i].r * 1.25, t + i, est === 2);
        // contorno e corpo contínuos (nada de bolinhas)
        for (i = n - 1; i >= 1; i--) linha(pts[i].x, pts[i].y, pts[i - 1].x, pts[i - 1].y, CONT, pts[i].r + pts[i - 1].r + 5);
        for (i = n - 1; i >= 1; i--) linha(pts[i].x, pts[i].y, pts[i - 1].x, pts[i - 1].y, cores[2], pts[i].r + pts[i - 1].r);
        for (i = n - 1; i >= 1; i--) linha(pts[i].x, pts[i].y - pts[i].r * 0.25, pts[i - 1].x, pts[i - 1].y - pts[i - 1].r * 0.25, cores[1], (pts[i].r + pts[i - 1].r) * 0.6);
        for (i = n - 1; i >= 1; i--) linha(pts[i].x, pts[i].y - pts[i].r * 0.5, pts[i - 1].x, pts[i - 1].y - pts[i - 1].r * 0.5, cores[0], (pts[i].r + pts[i - 1].r) * 0.2);
        // escamas
        for (i = 1; i < n - 1; i++) { ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, pts[i].r * 0.55, 0.2 * Math.PI, 0.8 * Math.PI); ctx.strokeStyle = 'rgba(120,30,0,0.45)'; ctx.lineWidth = 1.5; ctx.stroke(); }
        // ponta do rabo em chama
        var cauda = pts[n - 1];
        chama(cauda.x + 6, cauda.y + 2, 16, 10, t + 7, est === 2);
      }
      ctx.globalAlpha = 1;
      if (m) ctx.globalAlpha *= Math.max(0, 1 - m * 1.2);
      var bote = 0;
      if (st.estado === 'comendo' && !RM) bote = Math.abs(Math.sin((st.idade || 0) * 12)) * 9;
      ctx.save(); ctx.translate(-bote, Math.sin(t * 6) * 2);
      cabecaGrande(-6, -30, 1.3);
      // brilho dos olhos de fogo (a marca do Boitatá)
      if (!m) circ(-4, -36, 22, gradR(-4, -36, 2, 22, ['rgba(255,250,190,0.75)', 'rgba(255,200,80,0)']));
      // cabeça
      elip(-6, -30, 24, 16, -0.08, gradR(-12, -36, 2, 26, cores), CONT, 3);
      chama(4, -40, 22, 16, t + 3, est === 2);
      elip(-24, -26, 10, 8, 0, gradR(-26, -28, 1, 10, cores), CONT, 2.5);
      // olhos de fogo enormes
      circ(-10, -36, 8.5, gradR(-10, -36, 1, 9, ['#ffffff', '#fff3b0', '#ffb703']), CONT, 2.5);
      circ(-12, -36, 3.2, '#7a1a00');
      circ(4, -37, 6.5, gradR(4, -37, 1, 7, ['#ffffff', '#fff3b0', '#ffb703']), CONT, 2);
      circ(2.5, -37, 2.4, '#7a1a00');
      circ(-29, -27, 1.6, CONT);
      if (!RM && (t % 1.4) < 0.4) {
        linha(-34, -24, -44, -22, '#e63946', 2.5);
        linha(-44, -22, -48, -25, '#e63946', 2); linha(-44, -22, -48, -19, '#e63946', 2);
      }
      ctx.restore();
      ctx.restore();
    });
  }

  function drawIara(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      var anda = st.estado === 'andando' && !RM ? Math.sin(st.idade * 6) : 0;
      // poça d'água
      elip(6, 0, 44 * (1 + m * 0.4), 8, 0, 'rgba(80,170,255,0.45)', 'rgba(40,110,200,0.6)', 1.5);
      if (m) {
        for (var g = 0; g < 6; g++) {
          var ga = Math.PI + g / 5 * Math.PI;
          circ(Math.cos(ga) * 30 * m + 6, -6 + Math.sin(ga) * 34 * m, 4 * (1 - m) + 1, 'rgba(120,200,255,' + (1 - m) + ')');
        }
        ctx.beginPath(); ctx.rect(-80, -200, 200, 200); ctx.clip();
        ctx.translate(0, m * 110);
      }
      var bob = Math.abs(anda) * -4;
      ctx.translate(0, bob);
      var come = inclinarAtaque(st, 6);
      // cauda de sereia (refeita do zero): sai do quadril, deita no chão e sobe numa nadadeira bifurcada
      var bal = RM ? 0 : Math.sin(t * 3.2) * 4;
      var P0 = [-4, -40], P1 = [-4, -6], P2 = [30, 6], P3 = [50 + bal * 0.3, -22 - bal];
      var bz = function (k, i) { var u = 1 - k; return u * u * u * P0[i] + 3 * u * u * k * P1[i] + 3 * u * k * k * P2[i] + k * k * k * P3[i]; };
      var bzd = function (k, i) { var u = 1 - k; return 3 * u * u * (P1[i] - P0[i]) + 6 * u * k * (P2[i] - P1[i]) + 3 * k * k * (P3[i] - P2[i]); };
      var NC = 18, esq = [], dir = [];
      for (var q = 0; q <= NC; q++) {
        var kq = q / NC, px = bz(kq, 0), py = bz(kq, 1), tx = bzd(kq, 0), ty = bzd(kq, 1);
        var tl = Math.sqrt(tx * tx + ty * ty) || 1, nx = -ty / tl, ny = tx / tl;
        var larg = 14 * (1 - kq) + 3.5 + (kq < 0.25 ? (0.25 - kq) * 8 : 0);
        esq.push([px + nx * larg, py + ny * larg]); dir.push([px - nx * larg, py - ny * larg]);
      }
      var corCauda = '#1fb5a0', corBarriga = '#8beedd';
      ctx.beginPath(); ctx.moveTo(esq[0][0], esq[0][1]);
      for (q = 1; q <= NC; q++) ctx.lineTo(esq[q][0], esq[q][1]);
      for (q = NC; q >= 0; q--) ctx.lineTo(dir[q][0], dir[q][1]);
      ctx.closePath();
      ctx.fillStyle = F(corCauda); ctx.fill();
      // escamas (fileiras de meia-lua ao longo da cauda) e barriguinha clara
      ctx.save(); ctx.clip();
      for (q = 1; q < NC; q += 1) {
        var kk = q / NC, ex = bz(kk, 0), ey = bz(kk, 1), lg = 14 * (1 - kk) + 3.5;
        var dx0 = bzd(kk, 0), dy0 = bzd(kk, 1), ll = Math.sqrt(dx0 * dx0 + dy0 * dy0) || 1;
        var ang = Math.atan2(dy0 / ll, dx0 / ll);
        for (var sx = -1; sx <= 1; sx++) {
          var ox = ex + (-dy0 / ll) * sx * lg * 0.55 + (q % 2 ? 0 : 0), oy = ey + (dx0 / ll) * sx * lg * 0.55;
          ctx.beginPath(); ctx.arc(ox, oy, 3.6, ang + Math.PI * 0.1, ang + Math.PI * 0.9);
          ctx.strokeStyle = 'rgba(8,90,78,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
        }
      }
      ctx.beginPath(); ctx.moveTo(dir[0][0], dir[0][1]);
      for (q = 1; q <= NC; q++) ctx.lineTo(dir[q][0] * 0.82 + bz(q / NC, 0) * 0.18, dir[q][1] * 0.82 + bz(q / NC, 1) * 0.18);
      for (q = NC; q >= 0; q--) ctx.lineTo(dir[q][0], dir[q][1]);
      ctx.fillStyle = F(corBarriga); ctx.globalAlpha = 0.7; ctx.fill(); ctx.globalAlpha = 1;
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(esq[0][0], esq[0][1]);
      for (q = 1; q <= NC; q++) ctx.lineTo(esq[q][0], esq[q][1]);
      for (q = NC; q >= 0; q--) ctx.lineTo(dir[q][0], dir[q][1]);
      ctx.closePath(); ctx.strokeStyle = escurecer(corCauda); ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
      // nadadeira da ponta, em leque com duas pontas, balançando
      var fimA = Math.atan2(bzd(1, 1), bzd(1, 0));
      ctx.save(); ctx.translate(P3[0], P3[1]); ctx.rotate(fimA + (RM ? 0 : Math.sin(t * 3.2 + 0.6) * 0.18));
      var corNad = est === 2 ? '#7fd8cb' : '#5ee0cf';
      ctx.beginPath();
      ctx.moveTo(-2, -3);
      ctx.bezierCurveTo(6, -10, 18, -22, 26, -26);
      ctx.bezierCurveTo(22, -14, 18, -6, 14, 0);
      ctx.bezierCurveTo(18, 6, 22, 14, 26, 26);
      ctx.bezierCurveTo(18, 22, 6, 10, -2, 3);
      ctx.closePath();
      ctx.fillStyle = F(corNad); ctx.fill(); ctx.strokeStyle = escurecer(corCauda); ctx.lineWidth = 2.8; ctx.stroke();
      for (var raio = -2; raio <= 2; raio++) linha(2, raio * 1.2, 20, raio * 9, 'rgba(10,110,95,0.45)', 1.5);
      if (est === 2) { ctx.beginPath(); ctx.moveTo(24, -18); ctx.lineTo(16, -12); ctx.lineTo(22, -6); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke(); }
      ctx.restore();
      // nadadeirinhas do quadril e a cinta de alga onde a cauda encontra o corpo
      ctx.save(); ctx.translate(16, -2); ctx.rotate(0.5);
      elip(0, 0, 9, 4, 0, F(corNad), escurecer(corCauda), 2);
      ctx.restore();
      elip(-4, -38, 15, 5.5, 0, F('#3fae5a'), escurecer('#3fae5a'), 2);
      for (var al = -2; al <= 2; al++) elip(-4 + al * 6, -34, 2.6, 5, al * 0.2, F('#3fae5a'), escurecer('#3fae5a'), 1.5);
      // cabelo comprido para trás
      var vento = RM ? 0 : Math.sin(t * 2.5) * 4;
      ctx.beginPath();
      ctx.moveTo(-14, -86); ctx.bezierCurveTo(16, -96, 30 + vento, -64, 22 + vento, -36);
      ctx.bezierCurveTo(18, -28, 10, -30, 4, -40);
      ctx.bezierCurveTo(6, -60, 0, -72, -14, -76); ctx.closePath();
      ctx.fillStyle = F('#1c1c2e'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
      // braços e tronco
      linha(-8, -60, -22 - Math.abs(come) * 4, -50, CONT, 7); linha(-8, -60, -22 - Math.abs(come) * 4, -50, F('#b9774c'), 4);
      elip(-4, -50, 11, 17, 0, gradR(-8, -56, 2, 18, ['#d79b6e', '#b9774c', '#8f5634']), CONT, 2.5);
      // conchinhas
      elip(-9, -54, 4.5, 3.5, 0, F('#ffb3c6'), CONT, 1.5); elip(1, -54, 4.5, 3.5, 0, F('#ffb3c6'), CONT, 1.5);
      linha(4, -62, 12, -48, CONT, 7); linha(4, -62, 12, -48, F('#b9774c'), 4);
      // cabeça
      var hy = -82;
      cabecaGrande(-6, hy, 1.25);
      circ(-6, hy, 13, gradR(-10, hy - 5, 2, 14, ['#d79b6e', '#b9774c', '#8f5634']), CONT, 2.5);
      // franja
      ctx.beginPath(); ctx.arc(-4, hy - 2, 14, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(8, hy + 4);
      ctx.fillStyle = F('#1c1c2e'); ctx.fill();
      if (est >= 2) for (var fio = 0; fio < 4; fio++) linha(-12 + fio * 6, hy - 14, -16 + fio * 7, hy - 22 - fio % 2 * 3, '#1c1c2e', 2);
      if (est === 0) {
        for (var pf = 0; pf < 5; pf++) { var a = pf / 5 * TAU; circ(4 + Math.cos(a) * 4, hy - 12 + Math.sin(a) * 4, 3.2, '#ff8fab', CONT, 1); }
        circ(4, hy - 12, 2, '#ffd23f');
      }
      brilho(-11, hy - 5, 4, 2.5, -0.5, 0.3);
      if (st.cantando) {
        olho(-12, hy, 4, 0, 0, true); olho(-2, hy, 4, 0, 0, true);
        elip(-9, hy + 7, 3, 4 + (RM ? 0 : Math.abs(Math.sin(t * 8)) * 2), 0, '#7a1a2a', CONT, 1.5);
      } else {
        olho(-12, hy, 4.2, -1, 0); olho(-2, hy, 4.2, -1, 0);
        ctx.beginPath(); ctx.arc(-8, hy + 5, 3.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
      }
      circ(-15, hy + 4, 2.5, 'rgba(255,110,130,0.5)');
      ctx.restore();
      if (st.cantando && !RM) {
        for (var nn = 0; nn < 3; nn++) {
          var k = (t * 0.7 + nn / 3) % 1;
          ctx.globalAlpha = 1 - k;
          texto(nn % 2 ? '♫' : '♪', -26 - k * 40 + Math.sin(k * 8 + nn) * 6, hy - 10 - k * 46, 18 + nn * 2, ['#ff5d8f', '#4cc9f0', '#ffd23f'][nn], { fonte: FONTE, peso: '900', contorno: CONT, lw: 3 });
        }
        ctx.globalAlpha = 1;
      }
    });
  }

  // perna de lobo em pé (digitígrada): coxa de jeans, joelho para a frente, jarrete alto e pata na ponta dos dedos
  function pernaLobo(hx, hy, dx, fur, escura) {
    var jeans = escura ? '#2c4462' : '#3d5a80', pelo = escura ? escurecer(fur) : fur;
    var kx = hx - 9 + dx * 0.6, ky = -35, ax = hx + 5 + dx, ay = -15, tx = hx - 5 + dx, ty = -4;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(ax, ay); ctx.lineTo(tx, ty);
    ctx.strokeStyle = CONT; ctx.lineWidth = 11; ctx.stroke();
    ctx.strokeStyle = F(pelo); ctx.lineWidth = 7; ctx.stroke();
    // pata comprida com três garras
    elip(tx - 3, ty, 8, 4, 0, F(pelo), CONT, 2);
    for (var g = 0; g < 3; g++) {
      var gy = ty - 2 + g * 2.2;
      ctx.beginPath(); ctx.moveTo(tx - 9, gy - 1.2); ctx.quadraticCurveTo(tx - 14, gy, tx - 15, gy + 2.5); ctx.lineTo(tx - 9, gy + 1.2); ctx.closePath();
      ctx.fillStyle = F('#f4ecd8'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1; ctx.stroke();
    }
    // coxa de calça jeans, rasgada logo abaixo do joelho
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(kx, ky);
    ctx.strokeStyle = CONT; ctx.lineWidth = 16; ctx.stroke();
    ctx.strokeStyle = F(jeans); ctx.lineWidth = 12; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(kx - 7, ky - 1); ctx.lineTo(kx - 5, ky + 6); ctx.lineTo(kx - 2, ky + 2); ctx.lineTo(kx + 1, ky + 8);
    ctx.lineTo(kx + 4, ky + 3); ctx.lineTo(kx + 7, ky + 6); ctx.lineTo(kx + 7, ky - 3); ctx.closePath();
    ctx.fillStyle = F(jeans); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.8; ctx.stroke();
    linha(hx - 2, hy + 4, kx - 1, ky - 4, 'rgba(255,255,255,0.18)', 2);
  }
  // braço comprido: manga xadrez rasgada no cotovelo, antebraço peludo e mão com garras grandes
  function bracoLobo(sx, sy, ex, ey, wx, wy, fur, escura) {
    var pelo = escura ? escurecer(fur) : fur, camisa = escura ? '#8a2836' : '#b23a48';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(wx, wy);
    ctx.strokeStyle = CONT; ctx.lineWidth = 10; ctx.stroke();
    ctx.strokeStyle = F(pelo); ctx.lineWidth = 6.5; ctx.stroke();
    // mão grande e garras compridas curvas
    var ang = Math.atan2(wy - ey, wx - ex);
    ctx.save(); ctx.translate(wx, wy); ctx.rotate(ang);
    elip(3, 0, 7, 6, 0, F(pelo), CONT, 2);
    for (var g = 0; g < 4; g++) {
      var gy = -4.5 + g * 3;
      ctx.beginPath(); ctx.moveTo(8, gy - 1.3); ctx.quadraticCurveTo(15, gy - 1, 18, gy + 3.5); ctx.lineTo(8, gy + 1.3); ctx.closePath();
      ctx.fillStyle = F('#f4ecd8'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.1; ctx.stroke();
    }
    ctx.restore();
    // manga
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey);
    ctx.strokeStyle = CONT; ctx.lineWidth = 14; ctx.stroke();
    ctx.strokeStyle = F(camisa); ctx.lineWidth = 10; ctx.stroke();
    var ma = Math.atan2(ey - sy, ex - sx);
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(ma);
    ctx.beginPath(); ctx.moveTo(-3, -6); ctx.lineTo(3, -5); ctx.lineTo(1, -2); ctx.lineTo(5, 0); ctx.lineTo(1, 2); ctx.lineTo(4, 5); ctx.lineTo(-3, 6); ctx.closePath();
    ctx.fillStyle = F(camisa); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
    linha(sx + (ex - sx) * 0.3, sy + (ey - sy) * 0.3 - 3, sx + (ex - sx) * 0.3 + 3, sy + (ey - sy) * 0.3 + 3, 'rgba(0,0,0,0.3)', 1.6);
  }
  function drawLobisomem(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      // virou lobo de vez (st.lobo): mesmo corpo, mais curvado, boca aberta e olhos acesos
      var furia = st.lobo ? 1 : 0;
      var anda = st.estado === 'andando' && !RM ? Math.sin(st.idade * (furia ? 10 : 5)) : 0;
      var fur = '#5f646b', furCl = '#80868e', furEsc = '#3d4147';
      sombra(-2, 0, 30, 7);
      if (m) { ctx.translate(m * 16, 0); ctx.rotate(m * 1.4); ctx.globalAlpha *= 1 - m * 0.7; }
      var come = inclinarAtaque(st, 8), golpe = Math.abs(come);
      var pulo = RM ? 0 : Math.abs(anda) * -2;
      ctx.translate(0, pulo);
      // rabo peludo
      var ab = RM ? 0 : Math.sin(t * (furia ? 9 : 4)) * 4;
      ctx.beginPath(); ctx.moveTo(14, -60);
      ctx.quadraticCurveTo(30, -56, 34 + ab, -38); ctx.lineTo(29 + ab, -40); ctx.lineTo(30 + ab * 0.8, -33);
      ctx.quadraticCurveTo(22, -46, 12, -52); ctx.closePath();
      ctx.fillStyle = F(fur); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
      // perna e braço do lado de lá
      pernaLobo(10, -56, -anda * 8, fur, true);
      ctx.save(); ctx.rotate(-0.06 * furia);
      bracoLobo(6, -96, 15, -74, 4 - furia * 10, -54 - furia * 4, fur, true);
      ctx.restore();
      // quadril de jeans
      ctx.beginPath(); ctx.moveTo(-8, -64); ctx.lineTo(16, -64); ctx.quadraticCurveTo(18, -54, 12, -50); ctx.lineTo(-6, -50); ctx.quadraticCurveTo(-10, -56, -8, -64); ctx.closePath();
      ctx.fillStyle = F('#3d5a80'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
      linha(-8, -62, 16, -62, F('#2c4462'), 2);
      pernaLobo(-2, -56, anda * 8, fur, false);
      // tronco magro e curvado, ombros altos (inclina mais quando vira lobo de vez)
      ctx.save(); ctx.translate(4, -60); ctx.rotate(-0.1 - furia * 0.14); ctx.translate(-4, 60);
      ctx.beginPath();
      ctx.moveTo(14, -60); ctx.bezierCurveTo(22, -74, 20, -92, 10, -104);
      ctx.quadraticCurveTo(-2, -110, -14, -102);
      ctx.quadraticCurveTo(-20, -88, -10, -74); ctx.quadraticCurveTo(-8, -66, -8, -60); ctx.closePath();
      ctx.fillStyle = F(fur); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
      // camisa xadrez vermelha rasgada (barra em farrapos; mais buracos com o dano)
      ctx.save(); ctx.clip();
      ctx.beginPath();
      ctx.moveTo(-20, -112); ctx.lineTo(26, -112); ctx.lineTo(24, -68);
      ctx.lineTo(18, -63); ctx.lineTo(14, -69); ctx.lineTo(9, -62); ctx.lineTo(4, -70); ctx.lineTo(-1, -63); ctx.lineTo(-5, -70); ctx.lineTo(-12, -66); ctx.lineTo(-20, -70); ctx.closePath();
      ctx.fillStyle = F('#b23a48'); ctx.fill();
      ctx.save(); ctx.clip();
      if (!BRANCO) {
        for (var xq = -18; xq < 26; xq += 7) linha(xq, -112, xq + 3, -60, 'rgba(40,0,10,0.32)', 2.6);
        for (var yq = -108; yq < -60; yq += 7) linha(-20, yq, 26, yq - 2, 'rgba(40,0,10,0.32)', 2.6);
        for (var xl = -15; xl < 26; xl += 14) linha(xl, -112, xl + 3, -60, 'rgba(255,220,200,0.22)', 1.2);
      }
      ctx.restore();
      ctx.restore();
      // pelo do peito saindo pela gola e pelos rasgos
      ctx.beginPath(); ctx.moveTo(-14, -102); ctx.lineTo(-4, -100); ctx.lineTo(-9, -86); ctx.closePath(); ctx.fillStyle = F(furCl); ctx.fill();
      for (var rg = 0; rg <= est; rg++) {
        var rx = [6, -6, 10][rg], ry = [-86, -78, -96][rg];
        ctx.beginPath(); ctx.moveTo(rx - 5, ry); ctx.lineTo(rx - 1, ry - 4); ctx.lineTo(rx + 1, ry); ctx.lineTo(rx + 5, ry - 3); ctx.lineTo(rx + 4, ry + 5); ctx.lineTo(rx - 3, ry + 6); ctx.closePath();
        ctx.fillStyle = F(fur); ctx.fill(); ctx.strokeStyle = 'rgba(40,0,10,0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
      }
      // pelo eriçado nas costas e nos ombros
      var eric = 1 + furia * 0.5;
      for (var pe = 0; pe < 6; pe++) {
        var bx = 18 - pe * 5.5, by = -74 - pe * 6 + (pe > 3 ? (pe - 3) * 6 : 0);
        ctx.beginPath(); ctx.moveTo(bx - 3, by + 2); ctx.lineTo(bx + 5 * eric, by - 4 * eric); ctx.lineTo(bx + 2, by + 4); ctx.closePath();
        ctx.fillStyle = F(furEsc); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.2; ctx.stroke();
      }
      ctx.restore();
      // braço do lado de cá, comprido até o joelho; no ataque dá uma patada para a frente
      var wx = -24 - golpe * 12 - furia * 8, wy = -50 - golpe * 10 - furia * 4;
      bracoLobo(-8, -96, -18 - golpe * 4, -76, wx, wy, fur, false);
      // cabeça de lobo projetada para a frente
      var hx = -24 - furia * 5, hy = -108 + furia * 6;
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(furia * 0.12);
      var boca = 2 + golpe * 7 + furia * 4;
      // orelhas pontudas
      for (var oe = 1; oe >= 0; oe--) {
        var ex0 = 6 + oe * 7;
        ctx.beginPath(); ctx.moveTo(ex0 - 6, -8); ctx.lineTo(ex0 + 4, -30); ctx.lineTo(ex0 + 8, -6); ctx.closePath();
        ctx.fillStyle = F(oe ? furEsc : fur); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
        if (!oe) { ctx.beginPath(); ctx.moveTo(ex0 - 2, -9); ctx.lineTo(ex0 + 4, -23); ctx.lineTo(ex0 + 5, -8); ctx.closePath(); ctx.fillStyle = F('#b98282'); ctx.fill(); }
      }
      // juba desgrenhada atrás das bochechas
      for (var tu = 0; tu < 6; tu++) {
        var ta = -0.9 + tu * 0.42;
        ctx.beginPath(); ctx.moveTo(8 + Math.cos(ta - 0.35) * 11, 2 + Math.sin(ta - 0.35) * 11);
        ctx.lineTo(8 + Math.cos(ta) * (20 + (tu % 2) * 4), 2 + Math.sin(ta) * (20 + (tu % 2) * 4));
        ctx.lineTo(8 + Math.cos(ta + 0.35) * 11, 2 + Math.sin(ta + 0.35) * 11); ctx.closePath();
        ctx.fillStyle = F(furEsc); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.5; ctx.stroke();
      }
      // crânio
      elip(6, -2, 14, 13, 0, gradR(2, -7, 2, 15, [furCl, fur, furEsc]), CONT, 3);
      // maxilar de baixo (abre no ataque)
      ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(-24, 4 + boca); ctx.quadraticCurveTo(-25, 9 + boca, -20, 10 + boca); ctx.lineTo(4, 12); ctx.closePath();
      ctx.fillStyle = F(furEsc); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
      // boca por dentro
      ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(-26, 2); ctx.lineTo(-22, 4 + boca); ctx.lineTo(2, 8); ctx.closePath();
      ctx.fillStyle = F('#5a1212'); ctx.fill();
      // presas de baixo
      for (var pb = 0; pb < 2; pb++) { var fx = -18 + pb * 9; ctx.beginPath(); ctx.moveTo(fx, 5 + boca * 0.85); ctx.lineTo(fx + 1.5, -1 + boca * 0.7); ctx.lineTo(fx + 3, 5 + boca * 0.85); ctx.closePath(); ctx.fillStyle = '#fffbe6'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1; ctx.stroke(); }
      // focinho comprido de cima
      ctx.beginPath(); ctx.moveTo(-2, -10); ctx.quadraticCurveTo(-18, -9, -28, -4); ctx.quadraticCurveTo(-34, -2, -32, 3);
      ctx.lineTo(-2, 5); ctx.closePath();
      ctx.fillStyle = F(furCl); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
      linha(-6, -7, -24, -4, 'rgba(255,255,255,0.22)', 1.6);
      // presas de cima
      for (var pr = 0; pr < 2; pr++) { var fy = -24 + pr * 11; ctx.beginPath(); ctx.moveTo(fy, 3); ctx.lineTo(fy + 2, 10 + pr); ctx.lineTo(fy + 4, 3); ctx.closePath(); ctx.fillStyle = '#fffbe6'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.1; ctx.stroke(); }
      // nariz preto
      elip(-31, -1, 4.5, 3.6, 0, F('#1d1d20'), CONT, 1.5);
      circ(-32.5, -2.5, 1.2, 'rgba(255,255,255,0.6)');
      // olhos amarelos acesos com brilho em volta e sobrancelha brava
      var acesa = 0.16 + furia * 0.16 + (RM ? 0 : Math.sin(t * 5) * 0.04);
      if (!BRANCO) { circ(-8, -7, 8 + furia * 2, 'rgba(255,214,0,' + acesa + ')'); circ(3, -8, 6.5 + furia * 2, 'rgba(255,214,0,' + (acesa * 0.8) + ')'); }
      if (PASSADA) manterTraco(function () { olhoLobo(-8, -7, 4.6); olhoLobo(3, -8, 3.8); });
      else { olhoLobo(-8, -7, 4.6); olhoLobo(3, -8, 3.8); }
      sobrancelha(-15, -13, -4, -11); sobrancelha(0, -13, 8, -15);
      ctx.restore();
    });
  }
  function olhoLobo(x, y, r) {
    elip(x, y, r, r * 0.8, -0.2, BRANCO ? '#fff' : '#ffe14d', '#3a2a10', 1.6);
    elip(x - r * 0.15, y, r * 0.22, r * 0.62, 0, BRANCO ? '#fff' : '#1d1410');
    circ(x - r * 0.45, y - r * 0.35, r * 0.2, '#fff');
  }

  function drawHomemDoSaco(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      var foge = !!st.fugindo;
      var anda = st.estado === 'andando' && !RM ? Math.sin(st.idade * (foge ? 12 : 5)) : 0;
      sombra(0, 0, 28, 6);
      if (foge) ctx.scale(-1, 1);
      if (m) { ctx.translate(-m * 12, 0); ctx.rotate(-m * 1.3); ctx.globalAlpha *= 1 - m * 0.7; }
      var come = inclinarAtaque(st, 5);
      // saco nas costas
      var cheio = !!st.saco;
      ctx.save(); ctx.translate(20, -62 + (RM ? 0 : Math.abs(anda) * -3)); ctx.rotate(0.15);
      var sr = cheio ? 1.2 : 1;
      ctx.scale(sr, sr);
      ctx.beginPath();
      ctx.moveTo(-10, -26); ctx.bezierCurveTo(-30, -18, -26, 30, 0, 32); ctx.bezierCurveTo(28, 32, 30, -16, 10, -26); ctx.closePath();
      ctx.fillStyle = gradR(-6, -6, 2, 34, ['#e3c88f', '#c2a46b', '#8f7443']); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
      caixa(2, 0, 12, 10, 2, F('#8f7443'), CONT, 1.5);
      linha(4, 2, 12, 8, 'rgba(0,0,0,0.35)', 1); linha(12, 2, 4, 8, 'rgba(0,0,0,0.35)', 1);
      if (est >= 2) { ctx.beginPath(); ctx.moveTo(-14, 10); ctx.lineTo(-8, 14); ctx.lineTo(-12, 20); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke(); }
      if (cheio) {
        ctx.save(); ctx.translate(0, -18); ctx.scale(0.34, 0.34);
        desenharPlantaIcone(st.saco, t);
        ctx.restore();
      }
      elip(0, -26, 12, 4, 0, F('#8f7443'), CONT, 2);
      ctx.restore();
      for (var s = -1; s <= 1; s += 2) {
        var px0 = s * 6 + anda * s * (foge ? 10 : 6);
        linha(s * 5, -34, px0, -6, CONT, 9); linha(s * 5, -34, px0, -6, F('#4b3a2a'), 5);
        elip(px0 - 4, -3, 9, 4, 0, F('#2b1d12'), CONT, 2);
      }
      // casaco comprido remendado
      ctx.beginPath(); ctx.moveTo(-14, -78); ctx.lineTo(14, -78); ctx.lineTo(20, -30); ctx.lineTo(-18, -30); ctx.closePath();
      ctx.fillStyle = gradL(-18, 0, 20, 0, ['#6e5a45', '#5c4a3a', '#3e3127']); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
      caixa(-12, -50, 10, 10, 2, F('#8c6d3f'), CONT, 1.5);
      linha(0, -76, 0, -32, 'rgba(0,0,0,0.3)', 2);
      // braço segurando o saco e braço livre
      linha(8, -72, 22, -84, CONT, 8); linha(8, -72, 22, -84, F('#5c4a3a'), 5);
      linha(-10, -72, -24 - Math.abs(come) * 8, -56, CONT, 8); linha(-10, -72, -24 - Math.abs(come) * 8, -56, F('#5c4a3a'), 5);
      circ(-25 - Math.abs(come) * 8, -55, 4.5, F('#d9a77c'), CONT, 2);
      var hy = -94;
      cabecaGrande(-2, hy, 1.25);
      circ(-2, hy, 13, gradR(-6, hy - 5, 2, 14, ['#f0c39c', '#d9a77c', '#b07e56']), CONT, 2.5);
      // barba grisalha comprida
      ctx.beginPath(); ctx.moveTo(-14, hy + 2); ctx.quadraticCurveTo(-12, hy + 30, -2, hy + 32); ctx.quadraticCurveTo(6, hy + 26, 8, hy + 4); ctx.closePath();
      ctx.fillStyle = F('#d9d9d9'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
      for (var bb = 0; bb < 4; bb++) linha(-10 + bb * 4, hy + 8, -8 + bb * 3, hy + 24, 'rgba(0,0,0,0.15)', 1.2);
      elip(-14, hy + 1, 4, 3, 0, F('#c98f66'), CONT, 1.5);
      olho(-8, hy - 3, 3.8, -1, 0.2); olho(1, hy - 3, 3.4, -1, 0.2);
      sobrancelha(-13, hy - 9, -3, hy - 7);
      if (est !== 0) {
        // sem o chapéu: careca lisa com brilho, orelha e tufinhos brancos dos lados e atrás
        elip(10, hy + 1, 3.2, 4.5, 0.2, F('#d9a77c'), CONT, 1.8);
        linha(9.5, hy - 1, 10.5, hy + 3, 'rgba(120,70,40,0.5)', 1.2);
        // tufinhos fofos de cabelo branco: atrás da orelha, na nuca e na têmpora
        var tufos = [[11, hy - 4, 3.2], [14, hy - 0.5, 3.4], [13, hy + 4, 3], [9.5, hy + 6.5, 2.6], [-11.5, hy - 5, 2.4], [-13, hy - 1.5, 2.2]];
        for (var tf = 0; tf < tufos.length; tf++) circ(tufos[tf][0], tufos[tf][1], tufos[tf][2], F('#eeeeee'), CONT, 1.4);
        elip(10, hy + 1, 3, 4.2, 0.2, F('#d9a77c'), CONT, 1.8);
        linha(9.6, hy - 0.5, 10.4, hy + 2.5, 'rgba(120,70,40,0.5)', 1.1);
        // brilho da careca
        elip(-5, hy - 9.5, 5.5, 2.4, -0.35, 'rgba(255,255,255,0.8)');
        circ(2, hy - 11.6, 1.3, 'rgba(255,255,255,0.8)');
        linha(-0.5, hy - 8, 4.5, hy - 9, CONT, 2.6);
      }
      if (est === 0) {
        // chapéu de palha velho
        elip(-2, hy - 10, 24, 6, 0, gradL(-26, 0, 22, 0, ['#e9c46a', '#c9a227']), CONT, 2.5);
        caixa(-14, hy - 26, 24, 16, 6, gradL(0, hy - 26, 0, hy - 10, ['#e9c46a', '#c9a227']), CONT, 2.5);
        linha(-14, hy - 14, 10, hy - 14, F('#7a4b22'), 3);
      }
      if (est === 0) brilho(-7, hy - 6, 3.5, 2, -0.5, 0.3);
      ctx.restore();
    });
  }

  function drawMapinguari(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      var anda = st.estado === 'andando' && !RM ? Math.sin(st.idade * 3) : 0;
      sombra(0, 0, 56, 11);
      ctx.scale(1.3, 1.3);
      if (m) { ctx.translate(m * 20, 0); ctx.rotate(m * 1.45); ctx.globalAlpha *= 1 - m * 0.6; }
      var cor = ['#b0683a', '#8a4b26', '#5a2d14'];
      // pernas grossas com pés virados
      for (var s = -1; s <= 1; s += 2) {
        var px0 = s * 16 + anda * s * 6;
        linha(s * 16, -40, px0, -8, CONT, 20); linha(s * 16, -40, px0, -8, F(cor[1]), 15);
        elip(px0 + 6, -5, 14, 6, 0, F('#3b2414'), CONT, 2);
        for (var u = 0; u < 3; u++) linha(px0 + 16, -8 + u * 3, px0 + 21, -7 + u * 3, '#f4f1de', 2);
      }
      // corpão peludo
      var by = -84;
      for (var p = 0; p < 26; p++) {
        var a = p / 26 * TAU;
        var rx = Math.cos(a) * 46, ry = Math.sin(a) * 56;
        ctx.beginPath(); ctx.moveTo(rx * 0.86, by + ry * 0.86);
        ctx.lineTo(rx * 1.12 + Math.cos(a + 1.4) * 4, by + ry * 1.1 + Math.sin(a + 1.4) * 4);
        ctx.lineTo(rx * 0.86 + Math.cos(a + 0.35) * 10, by + ry * 0.86 + Math.sin(a + 0.35) * 10);
        ctx.closePath(); ctx.fillStyle = F(p % 2 ? cor[1] : cor[2]); ctx.fill();
      }
      elip(0, by, 46, 56, 0, gradR(-14, by - 22, 6, 60, cor), CONT, 3.5);
      for (var tf = 0; tf < 12; tf++) {
        var tx = -34 + pseudo(tf + 5) * 66, ty = by - 44 + pseudo(tf + 15) * 84;
        linha(tx, ty, tx + 3, ty + 8, 'rgba(50,20,5,0.45)', 2);
      }
      // falhas no pelo com o dano
      if (est >= 1) { elip(-26, by - 20, 8, 6, 0.3, F('#d9a07a'), CONT, 1.5); elip(28, by + 18, 7, 5, -0.3, F('#d9a07a'), CONT, 1.5); }
      if (est >= 2) { elip(18, by - 36, 6, 5, 0, F('#d9a07a'), CONT, 1.5); elip(-30, by + 26, 7, 5, 0, F('#d9a07a'), CONT, 1.5); }
      // braços: um sobe devagar e desce no tapão
      var golpe = st.atacando > 0 ? 1 : 0;
      var prep = st.estado === 'comendo' && st.golpeT != null ? Math.max(0, 1 - st.golpeT / 2) : 0;
      var ang = golpe ? 0.5 : -0.4 - prep * 1.8;
      ctx.save(); ctx.translate(-34, by - 18); ctx.rotate(ang);
      linha(0, 0, -6, 46, CONT, 18); linha(0, 0, -6, 46, F(cor[1]), 13);
      for (var gq = 0; gq < 3; gq++) linha(-12 + gq * 5, 50, -16 + gq * 5, 60, '#f4f1de', 3);
      ctx.restore();
      ctx.save(); ctx.translate(36, by - 14); ctx.rotate(-0.25 + anda * 0.1);
      linha(0, 0, 6, 48, CONT, 18); linha(0, 0, 6, 48, F(cor[1]), 13);
      for (var gq2 = 0; gq2 < 3; gq2++) linha(0 + gq2 * 5, 52, -2 + gq2 * 5, 62, '#f4f1de', 3);
      ctx.restore();
      if (golpe && !RM) for (var po = 0; po < 4; po++) circ(-56 + po * 10, -6 - po % 2 * 4, 6, 'rgba(160,130,90,0.5)');
      // boca na barriga
      var mastiga = st.estado === 'comendo' && !RM ? Math.abs(Math.sin(st.idade * 6)) * 6 : 0;
      elip(-2, by + 20, 24, 12 + mastiga, 0, '#4a0d0d', CONT, 3);
      elip(-2, by + 26 + mastiga * 0.6, 12, 4, 0, '#c0392b');
      for (var d = 0; d < 6; d++) {
        var dx = -18 + d * 6.5;
        ctx.beginPath(); ctx.moveTo(dx, by + 10 - mastiga * 0.3); ctx.lineTo(dx + 3, by + 17); ctx.lineTo(dx + 6, by + 10 - mastiga * 0.3); ctx.fillStyle = '#fffbe6'; ctx.fill();
        ctx.beginPath(); ctx.moveTo(dx, by + 30 + mastiga); ctx.lineTo(dx + 3, by + 24 + mastiga * 0.7); ctx.lineTo(dx + 6, by + 30 + mastiga); ctx.fill();
      }
      // cabeça pequena com um olho só
      var hy = by - 62;
      circ(-6, hy, 18, gradR(-12, hy - 6, 2, 20, cor), CONT, 3);
      cabelinhos(-6, hy - 14, 7, 30, 9, F(cor[2]));
      circ(-10, hy, 9, '#fffbe6', CONT, 2.5);
      circ(-13, hy, 4.5, '#2a0a00'); circ(-14.5, hy - 1.5, 1.4, '#fff');
      if (est >= 2) { ctx.beginPath(); ctx.arc(-10, hy, 11, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = '#6a2c91'; ctx.lineWidth = 3; ctx.stroke(); }
      sobrancelha(-20, hy - 12, -2, hy - 9);
      brilho(-14, by - 30, 10, 6, -0.6, 0.18);
    });
  }

  function drawCuca(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0, brava = !!st.furiosa;
      var anda = st.estado === 'andando' && !RM ? Math.sin(st.idade * 3) : 0;
      sombra(0, 0, 64, 12);
      ctx.scale(1.55, 1.55);
      if (m) {
        ctx.translate(0, -m * 30);
        ctx.rotate(RM ? 0 : m * 9);
        ctx.scale(1 - m * 0.8, 1 - m * 0.8);
        ctx.globalAlpha *= 1 - m * 0.9;
      }
      var pele = brava ? ['#b5653e', '#8f4a2e', '#5c2a18'] : ['#7cc26a', '#4f9d3a', '#2f6b22'];
      if (brava && !RM) circ(0, -70, 70, gradR(0, -70, 10, 74, ['rgba(255,60,40,0.28)', 'rgba(255,60,40,0)']));
      // rabo de jacaré
      ctx.beginPath(); ctx.moveTo(14, -30); ctx.quadraticCurveTo(52, -24, 68, -4 + (RM ? 0 : Math.sin(t * 3) * 3)); ctx.quadraticCurveTo(40, -8, 10, -14); ctx.closePath();
      ctx.fillStyle = gradL(14, -30, 68, 0, pele); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
      for (var e = 0; e < 5; e++) { ctx.beginPath(); ctx.moveTo(22 + e * 9, -27 + e * 3); ctx.lineTo(26 + e * 9, -33 + e * 3.4); ctx.lineTo(30 + e * 9, -26 + e * 3); ctx.fillStyle = F(pele[2]); ctx.fill(); }
      // pernas curtas
      for (var s = -1; s <= 1; s += 2) {
        var px0 = s * 10 + anda * s * 5;
        linha(s * 10, -30, px0, -6, CONT, 13); linha(s * 10, -30, px0, -6, F(pele[1]), 9);
        elip(px0 - 5, -4, 11, 4.5, 0, F(pele[2]), CONT, 2);
      }
      // vestido roxo e avental branco
      ctx.beginPath(); ctx.moveTo(-22, -84); ctx.lineTo(22, -84); ctx.lineTo(30, -26); ctx.lineTo(-30, -26); ctx.closePath();
      ctx.fillStyle = gradL(-30, 0, 30, 0, ['#9d4edd', '#7b2cbf', '#5a189a']); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-16, -74); ctx.lineTo(14, -74); ctx.lineTo(20, -30);
      for (var bd = 0; bd < 6; bd++) ctx.quadraticCurveTo(17 - bd * 7, -24, 14 - bd * 7 - 3.5, -30);
      ctx.lineTo(-20, -30); ctx.closePath();
      ctx.fillStyle = F('#fbfbf2'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
      caixa(-8, -52, 14, 12, 3, F('#ffd6e0'), CONT, 1.5);
      if (est >= 1) linha(-14, -62, -6, -56, 'rgba(120,80,40,0.6)', 3);
      if (est >= 2) { circ(10, -44, 4, 'rgba(120,200,60,0.6)'); circ(-12, -38, 3, 'rgba(120,200,60,0.6)'); }
      // braços: um com a concha de mexer caldeirão
      var lanca = st.caldeiraoT != null && st.caldeiraoT > 7.3 ? 1 : 0;
      var mexe = RM ? 0 : Math.sin(t * 4) * 0.2;
      ctx.save(); ctx.translate(-16, -76); ctx.rotate(lanca ? -2.3 : 0.6 + mexe);
      linha(0, 0, 0, 26, CONT, 9); linha(0, 0, 0, 26, F(pele[1]), 6);
      linha(0, 26, -2, 46, CONT, 4); linha(0, 26, -2, 46, F('#a0703f'), 2.5);
      elip(-2, 48, 7, 4, 0, F('#9aa3ad'), CONT, 2);
      ctx.restore();
      linha(18, -76, 26, -52 + anda * 2, CONT, 9); linha(18, -76, 26, -52 + anda * 2, F(pele[1]), 6);
      // cabeça de jacaré
      var hy = -100;
      var bocaAberta = st.estado === 'comendo' && !RM ? Math.abs(Math.sin(st.idade * 10)) * 0.3 : 0;
      // cabelo loiro cacheado (atrás)
      // cabelo loiro só atrás da cabeça (nuca), para o rosto de jacaré aparecer bem
      var cachos = [[18, -12], [24, -1], [23, 11], [16, 20], [8, -20]];
      for (var cc = 0; cc < cachos.length; cc++) circ(cachos[cc][0], hy + cachos[cc][1], 8.5, F('#e0a800'), CONT, 2);
      for (cc = 0; cc < cachos.length; cc++) { circ(cachos[cc][0] - 1.5, hy + cachos[cc][1] - 1.5, 5, F('#ffd84d')); ctx.beginPath(); ctx.arc(cachos[cc][0], hy + cachos[cc][1], 4, 0.2, 2.6); ctx.strokeStyle = 'rgba(150,100,0,0.6)'; ctx.lineWidth = 1.5; ctx.stroke(); }
      circ(4, hy, 17, gradR(-2, hy - 6, 2, 18, pele), CONT, 3);
      ctx.save(); ctx.translate(-8, hy + 4);
      // focinho comprido (mandíbula de cima e de baixo)
      ctx.save(); ctx.rotate(-bocaAberta);
      caixa(-42, -10, 46, 14, 6, gradL(0, -10, 0, 4, [pele[0], pele[1]]), CONT, 3);
      for (var dt0 = 0; dt0 < 6; dt0++) { ctx.beginPath(); ctx.moveTo(-38 + dt0 * 6, 4); ctx.lineTo(-35 + dt0 * 6, 9); ctx.lineTo(-32 + dt0 * 6, 4); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1; ctx.stroke(); }
      circ(-38, -9, 2.2, CONT); circ(-32, -10, 2.2, CONT);
      if (brava && !RM) for (var vp = 0; vp < 2; vp++) { var k = (t * 1.5 + vp * 0.5) % 1; circ(-44 - k * 10, -14 - k * 14, 3 + k * 5, 'rgba(240,240,240,' + (0.7 * (1 - k)) + ')'); }
      ctx.restore();
      ctx.save(); ctx.rotate(bocaAberta);
      caixa(-36, 4, 38, 9, 4, F(pele[1]), CONT, 2.5);
      ctx.restore();
      ctx.restore();
      brilho(-2, hy - 8, 6, 3, -0.4, 0.3);
      // olhos de jacaré com cílios
      circ(-2, hy - 12, 9, '#fff9c4', CONT, 2.5);
      elip(-3.5, hy - 12, 2.3, 6.5, 0, '#1a1a1a'); circ(-5, hy - 15, 1.6, '#fff');
      circ(11, hy - 13, 7.5, '#fff9c4', CONT, 2.5);
      elip(9.5, hy - 13, 2, 5.5, 0, '#1a1a1a'); circ(8.5, hy - 15.5, 1.4, '#fff');
      for (var cl = 0; cl < 3; cl++) linha(-8 + cl * 4, hy - 19, -10 + cl * 4, hy - 24, CONT, 1.8);
      if (brava) { sobrancelha(-10, hy - 24, 2, hy - 18); sobrancelha(16, hy - 24, 6, hy - 18); }
      // laço
      ctx.beginPath(); ctx.moveTo(16, hy - 20); ctx.lineTo(28, hy - 28); ctx.lineTo(28, hy - 14); ctx.closePath();
      ctx.moveTo(16, hy - 20); ctx.lineTo(6, hy - 30); ctx.lineTo(8, hy - 16); ctx.closePath();
      ctx.fillStyle = F('#e63946'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
      circ(16, hy - 20, 3, F('#c1121f'), CONT, 1.5);
    });
  }

  /* ---------------- lendas novas do Capítulo 1 ---------------- */
  var PELE_MORENA = '#a8643a', PELE_CLARA = '#e5a97c';
  function corpoMorte(m, lado) {
    if (!m) return;
    ctx.translate(lado * m * 14, 0);
    ctx.rotate(lado * m * 1.4);
    ctx.globalAlpha *= 1 - m * 0.75;
  }
  function bracinho(x0, y0, x1, y1, cor, grossura) {
    linha(x0, y0, x1, y1, CONT, (grossura || 5) + 3.5);
    linha(x0, y0, x1, y1, F(cor), grossura || 5);
  }
  function rostoSimples(cx, hy, r, pele, m, olhar) {
    circ(cx, hy, r, gradR(cx - r * 0.4, hy - r * 0.4, 2, r + 1, [lighten(pele), pele, '#7a4320']), CONT, 3);
    brilho(cx - r * 0.45, hy - r * 0.5, r * 0.32, r * 0.2, -0.5, 0.3);
    if (m) { olho(cx - r * 0.45, hy - r * 0.1, r * 0.34, 0, 0, true); olho(cx + r * 0.25, hy - r * 0.1, r * 0.34, 0, 0, true); }
    else { olho(cx - r * 0.45, hy - r * 0.1, r * 0.36, olhar || -1, 0); olho(cx + r * 0.25, hy - r * 0.1, r * 0.36, olhar || -1, 0); }
  }

  // Porta-Bandeira: saia rodada verde e amarela e o pavilhão girando
  function drawPortaBandeira(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      var gira = RM ? 0 : (st.idade || t) * 4;
      sombra(0, 0, 34 * (1 - m * 0.4), 7);
      if (m) { ctx.translate(0, -m * 10); ctx.rotate(-m * 0.3); ctx.scale(1 - m * 0.4, 1 - m * 0.4); ctx.globalAlpha *= 1 - m; }
      inclinarAtaque(st, 5);
      // saia rodada em gomos que giram
      var sy = -14, sr = 36;
      ctx.beginPath(); ctx.moveTo(-13, -46); ctx.quadraticCurveTo(-sr - 6, -24, -sr, sy); ctx.quadraticCurveTo(0, sy + 12, sr, sy);
      ctx.quadraticCurveTo(sr + 6, -24, 13, -46); ctx.closePath();
      ctx.fillStyle = gradL(0, -46, 0, sy + 8, ['#ffe14d', '#f2b705']); ctx.fill();
      ctx.save(); ctx.clip();
      for (var g = 0; g < 8; g++) {
        var gx = ((g * 14 + gira * 9) % 112) - 56;
        ctx.beginPath(); ctx.moveTo(gx * 0.3, -46); ctx.lineTo(gx - 6, sy + 10); ctx.lineTo(gx + 6, sy + 10); ctx.closePath();
        ctx.fillStyle = F(g % 2 ? '#1e9b4b' : '#2fbf5f'); ctx.fill();
      }
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(-13, -46); ctx.quadraticCurveTo(-sr - 6, -24, -sr, sy); ctx.quadraticCurveTo(0, sy + 12, sr, sy);
      ctx.quadraticCurveTo(sr + 6, -24, 13, -46); ctx.closePath();
      ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
      for (var b = 0; b < 7; b++) circ(-30 + b * 10, sy + 3 + Math.abs(b - 3) * -1.2, 2.6, F('#fff7c2'), CONT, 1);
      if (est >= 2) { ctx.beginPath(); ctx.moveTo(18, sy - 2); ctx.lineTo(24, sy - 12); ctx.lineTo(28, sy); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke(); }
      // pés
      elip(-8, -3, 7, 3.5, 0, F('#d9d9d9'), CONT, 1.5); elip(9, -3, 7, 3.5, 0, F('#d9d9d9'), CONT, 1.5);
      // corpete
      caixa(-12, -66, 24, 24, 8, gradL(0, -66, 0, -42, ['#2fbf5f', '#1e9b4b']), CONT, 2.5);
      linha(-10, -54, 10, -54, F('#ffe14d'), 3);
      // pavilhão no braço da frente
      var ang = -0.25 + (RM ? 0 : Math.sin(gira * 0.6) * 0.18);
      ctx.save(); ctx.translate(-14, -62); ctx.rotate(ang);
      bracinho(0, 0, -10, -10, PELE_MORENA, 4.5);
      linha(-10, 26, -10, -62, CONT, 5); linha(-10, 26, -10, -62, F('#c9a227'), 3);
      circ(-10, -64, 4, F('#ffe14d'), CONT, 1.5);
      if (est < 2) {
        var onda = RM ? 0 : Math.sin(t * 8) * 4;
        ctx.beginPath(); ctx.moveTo(-10, -60);
        ctx.quadraticCurveTo(-30, -62 + onda, -46, -58); ctx.lineTo(-46, est ? -40 : -30);
        ctx.quadraticCurveTo(-30, -34 - onda, -10, -34); ctx.closePath();
        ctx.fillStyle = gradL(-46, 0, -10, 0, ['#1e9b4b', '#2fbf5f']); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.2; ctx.stroke();
        // pavilhão genérico: estrela dourada com coroa de louros e franja
        estrela(-28, -47, 8, F('#ffe14d'));
        ctx.beginPath(); ctx.arc(-28, -47, 11, 0.6 * Math.PI, 2.4 * Math.PI); ctx.strokeStyle = F('#fff7c2'); ctx.lineWidth = 1.6; ctx.stroke();
        for (var fr = 0; fr < 6; fr++) linha(-44 + fr * 6, est ? -40 : -31, -44 + fr * 6, (est ? -40 : -31) + 4, F('#ffe14d'), 1.6);
        if (est === 1) { ctx.beginPath(); ctx.moveTo(-46, -40); ctx.lineTo(-38, -44); ctx.lineTo(-42, -36); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke(); }
      }
      ctx.restore();
      bracinho(12, -62, 24, -76 + (RM ? 0 : Math.sin(gira) * 4), PELE_MORENA, 4.5);
      var hy = -82;
      cabecaGrande(-1, hy, 1.25);
      // coque com flor e brinco
      circ(8, hy - 10, 9, F('#2b1a0e'), CONT, 2);
      circ(-1, hy, 13, gradR(-5, hy - 5, 2, 14, ['#c47a4a', PELE_MORENA, '#7a4320']), CONT, 2.5);
      ctx.beginPath(); ctx.arc(-1, hy - 3, 13.5, Math.PI * 1.05, Math.PI * 1.95); ctx.fillStyle = F('#2b1a0e'); ctx.fill();
      if (est === 0) {
        // tiara de plumas
        for (var p = -2; p <= 2; p++) folha(-1 + p * 5, hy - 12, -1 + p * 9, hy - 34 + Math.abs(p) * 4, F(p % 2 ? '#ffe14d' : '#2fbf5f'), 0.3);
        caixa(-12, hy - 15, 22, 5, 2, F('#ffe14d'), CONT, 1.5);
      }
      if (m) { olho(-7, hy, 4, 0, 0, true); olho(3, hy, 4, 0, 0, true); }
      else { olho(-7, hy, 4.2, -1, 0); olho(3, hy, 4.2, -1, 0); }
      circ(-12, hy + 5, 2.5, 'rgba(230,80,90,0.45)');
      ctx.beginPath(); ctx.arc(-4, hy + 6, 4, 0.1 * Math.PI, 0.9 * Math.PI); ctx.strokeStyle = CONT; ctx.lineWidth = 2.2; ctx.stroke();
      circ(9, hy + 7, 2.5, F('#ffe14d'), CONT, 1);
      ctx.restore();
    });
  }

  // Chibamba: coberto de folhas de bananeira, dançando e roncando
  function drawChibamba(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var m = st.morte || 0;
      var fol = st.folhasMax ? (st.folhas <= 0 ? 3 : (st.folhas > st.folhasMax * 2 / 3 ? 0 : (st.folhas > st.folhasMax / 3 ? 1 : 2))) : 0;
      var danca = RM ? 0 : Math.sin((st.idade || t) * (fol === 3 ? 7 : 5));
      sombra(0, 0, 30, 7);
      corpoMorte(m, 1);
      ctx.rotate(danca * 0.08);
      inclinarAtaque(st, 5);
      // pernas e pés de palha
      for (var s = -1; s <= 1; s += 2) {
        var pl = s * 8 + danca * s * 5;
        bracinho(s * 7, -30, pl, -5, '#5a3418', 5);
        elip(pl - 3, -3, 8, 4, 0, F('#4a2a12'), CONT, 1.8);
      }
      // corpo de palha (aparece quando as folhas caem)
      elip(0, -52, 24, 30, 0, gradL(-24, 0, 24, 0, ['#e9c46a', '#d4a24c', '#b9853a']), CONT, 3);
      for (var pa = 0; pa < 9; pa++) linha(-18 + pa * 4.5, -76 + Math.abs(pa - 4) * 2, -20 + pa * 5, -26, 'rgba(120,80,30,0.45)', 1.5);
      // folhas de bananeira penduradas (quantas sobram dependem do estágio)
      var nFolhas = [9, 6, 3, 0][fol];
      for (var f = 0; f < nFolhas; f++) {
        var ang = -1.25 + f * (2.5 / 8) + danca * 0.06;
        var x0 = Math.sin(ang) * 10, y0 = -82 + Math.abs(ang) * 4;
        var x1 = Math.sin(ang) * 40, y1 = -24 - (f % 2) * 6;
        folha(x0, y0, x1, y1, F(f % 3 === 0 ? '#3fae4a' : (f % 3 === 1 ? '#2f8f3a' : '#56c25a')), 0.32);
        if (fol >= 1 && f % 2 === 0) linha(x1 - 4, y1 - 4, x1 + 2, y1 - 12, 'rgba(255,255,255,0.4)', 1.5);
      }
      // braços balançando
      bracinho(-16, -64, -28 + danca * 6, -50 - Math.abs(danca) * 6, '#5a3418', 4.5);
      bracinho(16, -64, 26 - danca * 6, -78 + Math.abs(danca) * 6, '#5a3418', 4.5);
      var hy = -92;
      cabecaGrande(0, hy, 1.2);
      circ(0, hy, 15, gradR(-5, hy - 6, 2, 16, ['#7a4b2a', '#5a3418', '#3a200e']), CONT, 2.8);
      // chapéu de folha (some com as folhas)
      if (fol < 3) {
        folha(-18, hy - 8, 6, hy - 30, F('#3fae4a'), 0.42);
        folha(18, hy - 8, -6, hy - 30, F('#2f8f3a'), 0.42);
      } else {
        for (var cp = 0; cp < 7; cp++) linha(-12 + cp * 4, hy - 12, -14 + cp * 4.5, hy - 24, F('#d4a24c'), 2.5);
      }
      if (m) { olho(-6, hy - 2, 4.5, 0, 0, true); olho(5, hy - 2, 4.5, 0, 0, true); }
      else { olho(-6, hy - 3, 4.8, -1, 0); olho(5, hy - 3, 4.8, -1, 0); }
      // focinho de quem ronca
      elip(-3, hy + 7, 7, 5, 0, F('#c98f66'), CONT, 1.8);
      circ(-5.5, hy + 7, 1.4, CONT); circ(-0.5, hy + 7, 1.4, CONT);
      ctx.restore();
      if (!m && !RM && ((st.idade || t) % 2.4) < 0.8) texto('ronc!', 22, -128, 15, '#fff', { fonte: FONTE, peso: '900', contorno: CONT, lw: 4 });
    });
  }

  // Papangu: mascarado de Bezerros, roupa de chita
  function chita(x, y, w, h) {
    ctx.save(); rret(x, y, w, h, 8); ctx.clip();
    ctx.fillStyle = gradL(0, y, 0, y + h, ['#e63946', '#c1121f']); ctx.fillRect(x, y, w, h);
    if (!BRANCO) {
      for (var i = 0; i < 14; i++) {
        var fx = x + pseudo(i + 40) * w, fy = y + pseudo(i + 80) * h;
        for (var p = 0; p < 5; p++) { var a = p / 5 * TAU; circ(fx + Math.cos(a) * 3, fy + Math.sin(a) * 3, 2.2, i % 2 ? '#ffd23f' : '#ffffff'); }
        circ(fx, fy, 1.6, '#2d6bd6');
      }
    }
    ctx.restore();
    caixa(x, y, w, h, 8, null, CONT, 2.5);
  }
  function drawPapangu(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      var anda = st.estado === 'andando' && !RM ? Math.sin((st.idade || t) * 5) : 0;
      sombra(0, 0, 26, 6);
      corpoMorte(m, 1);
      inclinarAtaque(st, 5);
      for (var s = -1; s <= 1; s += 2) {
        var pl = s * 7 + anda * s * 6;
        linha(s * 6, -36, pl, -6, CONT, 12); linha(s * 6, -36, pl, -6, F('#c1121f'), 8.5);
        elip(pl - 4, -3, 8, 4, 0, F('#1a1a1a'), CONT, 1.5);
      }
      // camisolão de chita com babado
      chita(-20, -84, 40, 52);
      if (est >= 1) { ctx.beginPath(); ctx.moveTo(14, -40); ctx.lineTo(20, -34); ctx.lineTo(12, -32); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke(); }
      for (var bb = 0; bb < 6; bb++) circ(-17 + bb * 7, -32, 4, F('#ffd23f'), CONT, 1.2);
      bracinho(-16, -76, -30 - (st.estado === 'comendo' ? 6 : 0), -58, '#c1121f', 7);
      circ(-31, -57, 5, F('#f2f2f2'), CONT, 1.8);
      bracinho(16, -76, 26, -56 + anda * 3, '#c1121f', 7);
      circ(27, -55, 5, F('#f2f2f2'), CONT, 1.8);
      var hy = -100;
      cabecaGrande(-1, hy, 1.25);
      // capuz de chita
      ctx.beginPath(); ctx.arc(-1, hy + 2, 19, Math.PI * 0.85, Math.PI * 2.15); ctx.closePath();
      ctx.fillStyle = F('#c1121f'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
      if (est < 2) {
        // chapéu de palha com fitas
        elip(-1, hy - 16, 24, 5, 0, F('#e9c46a'), CONT, 2);
        caixa(-12, hy - 30, 22, 14, 6, F('#e9c46a'), CONT, 2);
        linha(-12, hy - 20, 10, hy - 20, F('#2d6bd6'), 3);
        for (var fi = 0; fi < 3; fi++) linha(10, hy - 18, 18 + fi * 4, hy + 4 + fi * 3, F(['#ffd23f', '#2fbf5f', '#2d6bd6'][fi]), 2.5);
      }
      if (st.mascara !== false) {
        // máscara colorida de narigão
        elip(-2, hy + 2, 15, 17, 0, gradR(-7, hy - 5, 2, 18, ['#fff7e0', '#ffe0b3', '#f5c27a']), CONT, 2.8);
        circ(-9, hy - 2, 5.5, F('#ffffff'), CONT, 1.5); circ(3, hy - 2, 5.5, F('#ffffff'), CONT, 1.5);
        circ(-10, hy - 2, 2.2, '#1a1a1a'); circ(2, hy - 2, 2.2, '#1a1a1a');
        linha(-15, hy - 10, -5, hy - 8, F('#2d6bd6'), 3); linha(-1, hy - 8, 9, hy - 10, F('#2d6bd6'), 3);
        ctx.beginPath(); ctx.moveTo(-3, hy - 1); ctx.lineTo(-16, hy + 7); ctx.lineTo(-4, hy + 8); ctx.closePath();
        ctx.fillStyle = F('#ff8f6b'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
        circ(-12, hy + 9, 3, 'rgba(230,57,70,0.55)'); circ(6, hy + 9, 3, 'rgba(230,57,70,0.55)');
        ctx.beginPath(); ctx.arc(-3, hy + 10, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = '#c1121f'; ctx.lineWidth = 3; ctx.stroke();
      } else {
        // sem máscara: um rosto comum, assustado de ter sido descoberto
        rostoSimples(-2, hy + 2, 13, PELE_CLARA, m);
        circ(-4, hy + 10, 3.5, '#5a1010', CONT, 1.5);
        if (!m) { linha(-12, hy - 11, -6, hy - 9, CONT, 2); linha(2, hy - 9, 8, hy - 11, CONT, 2); }
      }
      ctx.restore();
    });
  }

  // Romãozinho: menino travesso que joga pedra
  function drawRomaozinho(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      var jogando = st.estado === 'jogando';
      var anda = st.estado === 'andando' && !RM ? Math.sin((st.idade || t) * 7) : 0;
      sombra(0, 0, 18, 5);
      corpoMorte(m, 1);
      inclinarAtaque(st, 4);
      for (var s = -1; s <= 1; s += 2) {
        var pl = s * 6 + anda * s * 7;
        bracinho(s * 4, -26, pl, -5, PELE_MORENA, 5);
        elip(pl - 3, -3, 6, 3, 0, F('#7a4b22'), CONT, 1.5);
      }
      // bermuda e camiseta listrada
      caixa(-11, -34, 22, 12, 4, F('#2d6bd6'), CONT, 2);
      ctx.save(); rret(-12, -60, 24, 28, 7); ctx.clip();
      ctx.fillStyle = F('#ffd23f'); ctx.fillRect(-12, -60, 24, 28);
      for (var li = 0; li < 4; li++) { ctx.fillStyle = F('#e07a1f'); ctx.fillRect(-12, -56 + li * 7, 24, 3); }
      ctx.restore();
      caixa(-12, -60, 24, 28, 7, null, CONT, 2.5);
      if (est >= 2) { ctx.beginPath(); ctx.moveTo(-6, -38); ctx.lineTo(-2, -44); ctx.lineTo(2, -38); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke(); }
      // braço do arremesso: gira para trás e solta
      var k = jogando ? (st.atacando > 0 ? 1 - st.atacando / 0.35 : 0) : 0;
      var ang = jogando ? (st.atacando > 0 ? -2.4 + k * 3 : -2.6 + (RM ? 0 : Math.sin(t * 6) * 0.15)) : 0.4 + anda * 0.3;
      ctx.save(); ctx.translate(9, -54); ctx.rotate(ang);
      bracinho(0, 0, 0, 20, PELE_MORENA, 4.5);
      if (jogando && !(st.atacando > 0 && k > 0.4)) circ(0, 23, 4.5, F('#8a8a8a'), CONT, 1.5);
      ctx.restore();
      bracinho(-9, -54, -20, -42 + anda * 3, PELE_MORENA, 4.5);
      var hy = -74;
      cabecaGrande(0, hy, 1.3);
      circ(0, hy, 12, gradR(-4, hy - 5, 2, 13, ['#c47a4a', PELE_MORENA, '#7a4320']), CONT, 2.5);
      // cabelo arrepiado
      cabelinhos(0, hy - 8, 7, 22, 8, F('#1a0d05'));
      if (est === 0) {
        // boné virado para trás
        ctx.beginPath(); ctx.arc(1, hy - 4, 12.5, Math.PI, TAU); ctx.closePath();
        ctx.fillStyle = F('#e63946'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.2; ctx.stroke();
        caixa(10, hy - 7, 12, 4, 2, F('#c1121f'), CONT, 1.5);
      }
      if (m) { olho(-5, hy, 4, 0, 0, true); olho(4, hy, 4, 0, 0, true); }
      else { olho(-5, hy - 1, 4.2, -1, 0); olho(4, hy - 1, 4.2, -1, 0); }
      // sorriso de moleque com um dente faltando
      ctx.beginPath(); ctx.arc(-2, hy + 5, 5, 0.05 * Math.PI, 0.95 * Math.PI); ctx.closePath();
      ctx.fillStyle = '#5a1010'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.8; ctx.stroke();
      caixa(-5, hy + 5, 3, 2.5, 0.5, '#fff'); caixa(0, hy + 5, 3, 2.5, 0.5, '#fff');
      circ(-10, hy + 4, 2.4, 'rgba(230,80,90,0.45)');
      ctx.restore();
    });
  }

  // ET de Varginha: pele marrom, olhos vermelhos e três calombos na cabeça
  function discoVoador(t, luz) {
    if (luz > 0) {
      ctx.beginPath(); ctx.moveTo(-18, 6); ctx.lineTo(18, 6); ctx.lineTo(40, 160); ctx.lineTo(-40, 160); ctx.closePath();
      ctx.fillStyle = 'rgba(180,255,200,' + (0.28 * luz) + ')'; ctx.fill();
    }
    elip(0, 0, 50, 14, 0, gradL(0, -10, 0, 14, ['#e0e6ee', '#8a96a8']), CONT, 3);
    elip(0, -8, 22, 15, 0, 'rgba(160,230,255,0.85)', CONT, 2.5);
    for (var l = 0; l < 6; l++) circ(-38 + l * 15, 4, 3.2, (Math.floor(t * 6) + l) % 2 ? '#ffe14d' : '#ff5d5d', CONT, 1);
  }
  function drawEt(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      if (st.estado === 'pousando') {
        // sombra crescendo e o disco descendo
        var k = 1 - Math.max(0, st.pousoT || 0) / 2;
        sombra(0, 0, 18 + 26 * k, 5 + 5 * k);
        ctx.save(); ctx.translate(0, -230 + k * 110); discoVoador(t, k > 0.5 ? (k - 0.5) * 2 : 0); ctx.restore();
        if (k < 0.75) return;
        ctx.globalAlpha *= (k - 0.75) * 4;
        ctx.translate(0, -(1 - k) * 160);
      } else sombra(0, 0, 20, 5);
      corpoMorte(m, -1);
      var anda = st.estado === 'andando' && !RM ? Math.sin((st.idade || t) * 6) : 0;
      inclinarAtaque(st, 4);
      var pele = '#b98a62';
      for (var s = -1; s <= 1; s += 2) {
        var pl = s * 6 + anda * s * 5;
        bracinho(s * 5, -30, pl, -5, pele, 4.5);
        elip(pl - 4, -3, 7, 3, 0, F('#8a5f3e'), CONT, 1.5);
      }
      elip(0, -42, 14, 17, 0, gradR(-4, -48, 2, 17, ['#d4a77f', pele, '#8a5f3e']), CONT, 2.8);
      brilho(-5, -48, 4, 6, -0.3, 0.2);
      // braços finos e compridos
      bracinho(-10, -50, -24 - (st.estado === 'comendo' ? 5 : 0), -30, pele, 3.5);
      bracinho(10, -50, 22, -30 + anda * 3, pele, 3.5);
      var hy = -78;
      cabecaGrande(0, hy, 1.2);
      // cabeção com três calombos
      for (var cb = -1; cb <= 1; cb++) circ(cb * 9, hy - 18 + Math.abs(cb) * 3, 7, F(pele), CONT, 2.2);
      elip(0, hy, 20, 21, 0, gradR(-7, hy - 8, 3, 22, ['#d4a77f', pele, '#8a5f3e']), CONT, 3);
      if (est >= 1) { caixa(4, hy - 22, 12, 6, 2, F('#f2f2f2'), CONT, 1.5); linha(6, hy - 19, 14, hy - 19, 'rgba(200,0,0,0.4)', 1.5); }
      // olhões vermelhos
      for (var o = 0; o < 2; o++) {
        var ox = -9 + o * 14;
        elip(ox, hy - 1, 7, 9, o ? 0.2 : -0.2, F('#c1121f'), CONT, 2);
        if (m || est >= 2) { linha(ox - 4, hy - 4, ox + 4, hy + 2, '#2a0a00', 2); linha(ox + 4, hy - 4, ox - 4, hy + 2, '#2a0a00', 2); }
        else circ(ox - 2, hy - 4, 2.2, 'rgba(255,255,255,0.8)');
      }
      ctx.beginPath(); ctx.moveTo(-4, hy + 12); ctx.lineTo(2, hy + 13); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    });
  }

  // Boi-Bumbá: boi de festa com saia de fitas, cai e levanta ao som do tambor
  var FITAS_BOI = ['#e63946', '#ffd23f', '#2d6bd6', '#2fbf5f', '#ff8fab', '#ff9f1c', '#9b5de5'];
  function drawBoiBumba(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      var caido = st.estado === 'caido';
      var gira = RM ? 0 : (st.idade || t) * 2.6;
      sombra(0, 0, 50, 9);
      if (m) { ctx.translate(m * 16, 0); ctx.rotate(m * 1.4); ctx.globalAlpha *= 1 - m * 0.7; }
      if (caido) {
        // deitado de lado esperando o tambor
        ctx.translate(14, -6); ctx.rotate(1.35);
        if (!RM) ctx.translate(Math.sin(t * 20) * 1.5, 0);
      } else ctx.rotate(Math.sin(gira) * 0.07);
      inclinarAtaque(st, 6);
      // pernas do brincante por baixo da saia
      for (var s = -1; s <= 1; s += 2) {
        var pl = s * 12 + (st.estado === 'andando' && !RM ? Math.sin(gira * 2) * s * 6 : 0);
        bracinho(s * 10, -26, pl, -5, PELE_MORENA, 5);
        elip(pl - 3, -3, 7, 3, 0, F('#1a1a1a'), CONT, 1.5);
      }
      // saia de fitas
      var nf = est >= 1 ? 9 : 14;
      for (var f = 0; f < nf; f++) {
        var fx = -44 + f * (88 / (nf - 1));
        var bal = RM ? 0 : Math.sin(gira * 2 + f) * 4;
        caixa(fx - 3 + bal * 0.3, -48, 7, 26 + (f % 3) * 3 + bal, 3, F(FITAS_BOI[(f + Math.floor(gira)) % FITAS_BOI.length]), CONT, 1.2);
      }
      // corpo bordado
      elip(0, -62, 50, 26, 0, gradL(0, -88, 0, -36, ['#3a3a3a', '#1a1a1a']), CONT, 3);
      if (!BRANCO) {
        for (var b = 0; b < 12; b++) { var bx = -38 + b * 7, by = -66 + Math.sin(b) * 8; circ(bx, by, 2.4, b % 2 ? '#ffd23f' : '#ffffff'); }
        estrela(10, -66, 9, '#ffd23f');
      }
      // rabo
      ctx.beginPath(); ctx.moveTo(48, -70); ctx.quadraticCurveTo(62, -64 + (RM ? 0 : Math.sin(t * 5) * 5), 58, -48);
      ctx.strokeStyle = CONT; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = F('#1a1a1a'); ctx.lineWidth = 3; ctx.stroke();
      // cabeça do boi
      var hx = -48, hy = -80;
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.15 + (RM ? 0 : Math.sin(gira) * 0.1));
      ctx.scale(1.2, 1.2);
      // chifres
      ctx.beginPath(); ctx.moveTo(-4, -14); ctx.quadraticCurveTo(-18, -26, -12, -34); ctx.quadraticCurveTo(-10, -24, 2, -16); ctx.closePath();
      ctx.fillStyle = F('#f4f1de'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
      if (est < 2) {
        ctx.beginPath(); ctx.moveTo(8, -14); ctx.quadraticCurveTo(20, -26, 16, -34); ctx.quadraticCurveTo(12, -24, 2, -16); ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
      elip(0, 0, 17, 19, 0, gradR(-5, -6, 2, 20, ['#4a4a4a', '#2a2a2a', '#111']), CONT, 2.8);
      elip(-4, 12, 12, 8, 0, F('#e8a1a1'), CONT, 2);
      circ(-8, 12, 1.8, CONT); circ(-1, 12, 1.8, CONT);
      estrela(1, -8, 6, '#ffd23f');
      if (caido || m) { olho(-8, -2, 4, 0, 0, true); olho(5, -2, 4, 0, 0, true); }
      else { olho(-8, -2, 4.4, -1, 0); olho(5, -2, 4.4, -1, 0); }
      // fitas na cabeça
      for (var fc = 0; fc < 3; fc++) linha(8, -12, 18 + fc * 3, 6 + fc * 5, F(FITAS_BOI[fc]), 2.5);
      ctx.restore();
      if (caido && !RM) {
        var nota = (t * 1.2) % 1;
        ctx.rotate(-1.35);
        texto('♪', 30 + nota * 10, -40 - nota * 30, 22, '#ffe14d', { fonte: FONTE, peso: '900', contorno: CONT, lw: 4 });
        texto('TUM!', -20, -60 - nota * 10, 15, '#fff', { fonte: FONTE, peso: '900', contorno: CONT, lw: 4 });
      }
    });
  }

  // Quibungo: grandalhão peludo com uma bocarra nas costas
  function drawQuibungo(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      var anda = st.estado === 'andando' && !RM ? Math.sin((st.idade || t) * 3) : 0;
      sombra(0, 0, 54, 11);
      ctx.scale(1.25, 1.25);
      if (m) { ctx.translate(m * 18, 0); ctx.rotate(m * 1.4); ctx.globalAlpha *= 1 - m * 0.6; }
      // virando de costas: o corpo gira (escala x vai de 1 a -1)
      var vira = 1;
      if (st.estado === 'virando') vira = Math.cos(Math.min(1, 1 - (st.viraT || 0) / 2) * Math.PI);
      if (st.estado === 'mastigando') vira = -1;
      var costas = vira < 0;
      var cor = ['#6b4a7a', '#4e3359', '#33203d'];
      for (var s = -1; s <= 1; s += 2) {
        var pl = s * 16 + anda * s * 6;
        linha(s * 16, -36, pl, -8, CONT, 19); linha(s * 16, -36, pl, -8, F(cor[1]), 14);
        elip(pl - 4, -5, 13, 6, 0, F('#2a1a30'), CONT, 2);
      }
      ctx.save(); ctx.scale(Math.max(0.15, Math.abs(vira)), 1);
      var by = -80;
      // pelagem
      for (var p = 0; p < 24; p++) {
        var a = p / 24 * TAU, rx = Math.cos(a) * 44, ry = Math.sin(a) * 52;
        ctx.beginPath(); ctx.moveTo(rx * 0.86, by + ry * 0.86);
        ctx.lineTo(rx * 1.1 + Math.cos(a + 1.4) * 4, by + ry * 1.1 + Math.sin(a + 1.4) * 4);
        ctx.lineTo(rx * 0.86 + Math.cos(a + 0.35) * 9, by + ry * 0.86 + Math.sin(a + 0.35) * 9);
        ctx.closePath(); ctx.fillStyle = F(p % 2 ? cor[1] : cor[2]); ctx.fill();
      }
      elip(0, by, 44, 52, 0, gradR(-12, by - 20, 6, 56, cor), CONT, 3.5);
      if (est >= 1) { elip(-24, by - 18, 7, 5, 0.3, F('#b89cc2'), CONT, 1.5); elip(26, by + 16, 6, 5, -0.3, F('#b89cc2'), CONT, 1.5); }
      if (costas) {
        // a boca das costas, enorme
        var abre = st.estado === 'mastigando' ? (RM ? 8 : 6 + Math.abs(Math.sin((st.idade || t) * 7)) * 12) : 22 * Math.min(1, Math.abs(vira));
        elip(0, by + 4, 32, 6 + abre, 0, '#3a0610', CONT, 3);
        elip(0, by + 10 + abre * 0.5, 18, 5, 0, '#c0392b');
        for (var d = 0; d < 8; d++) {
          var dx = -26 + d * 7.4;
          if (est >= 2 && d === 3) continue;
          ctx.beginPath(); ctx.moveTo(dx, by + 4 - abre); ctx.lineTo(dx + 3.5, by + 12 - abre * 0.4); ctx.lineTo(dx + 7, by + 4 - abre);
          ctx.fillStyle = '#fffbe6'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(dx, by + 4 + abre); ctx.lineTo(dx + 3.5, by - 4 + abre * 0.6); ctx.lineTo(dx + 7, by + 4 + abre);
          ctx.fill(); ctx.stroke();
        }
        if (st.estado === 'mastigando' && !RM && ((st.idade || t) % 1) < 0.5) texto('nhac!', 0, by - 64, 16, '#fff', { fonte: FONTE, peso: '900', contorno: CONT, lw: 4 });
      } else {
        // de frente: barrigão e uma linha costurada da boca de trás aparecendo no ombro
        elip(-4, by + 12, 26, 30, 0, F('#8a6a96'), 'rgba(0,0,0,0.25)', 2);
        brilho(-14, by - 26, 10, 6, -0.6, 0.18);
      }
      ctx.restore();
      // braços
      var come = st.estado === 'comendo' && st.atacando > 0 ? 1 : 0;
      bracinho(-36 * Math.abs(vira), by - 10, -48 - come * 10, by + 30, cor[1], 12);
      bracinho(36 * Math.abs(vira), by - 10, 46, by + 28 + anda * 4, cor[1], 12);
      // cabecinha
      if (!costas) {
        var hy = by - 58;
        circ(-6, hy, 17, gradR(-11, hy - 6, 2, 19, cor), CONT, 3);
        cabelinhos(-6, hy - 13, 7, 28, 9, F(cor[2]));
        if (m) { olho(-12, hy, 5, 0, 0, true); olho(0, hy, 5, 0, 0, true); }
        else { olho(-12, hy - 1, 5.2, -1, 0); olho(0, hy - 1, 5.2, -1, 0); }
        sobrancelha(-18, hy - 9, -7, hy - 6);
        ctx.beginPath(); ctx.arc(-6, hy + 8, 4, 0.1 * Math.PI, 0.9 * Math.PI); ctx.strokeStyle = CONT; ctx.lineWidth = 2.2; ctx.stroke();
      } else {
        circ(6, by - 58, 17, gradR(1, by - 64, 2, 19, cor), CONT, 3);
        cabelinhos(6, by - 70, 9, 30, 10, F(cor[2]));
      }
    });
  }

  // Saci do Redemoinho: um Saci gigante dentro de um redemoinho de poeira
  function drawSaciRedemoinho(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var m = st.morte || 0, brava = !!st.furiosa;
      sombra(0, 0, 70, 13);
      // redemoinho de poeira em volta da perna
      var gir = RM ? 0 : t * 9;
      for (var r = 0; r < 6; r++) {
        ctx.beginPath();
        var rot = gir + r * 1.3;
        ctx.ellipse(0, -10 - r * 22, 58 - r * 5, 12 + r * 2, 0, rot, rot + 4.4);
        ctx.strokeStyle = brava ? 'rgba(170,70,50,' + (0.7 - r * 0.08) * (1 - m) + ')' : 'rgba(150,115,70,' + (0.7 - r * 0.08) * (1 - m) + ')';
        ctx.lineWidth = 6 - r * 0.6; ctx.stroke();
      }
      if (!RM) {
        for (var f = 0; f < 6; f++) {
          var a = gir * 0.7 + f * 1.05, rr = 54 + (f % 2) * 10;
          ctx.save(); ctx.translate(Math.cos(a) * rr, -40 - f * 16 + Math.sin(a) * 10); ctx.rotate(a);
          folha(-6, 0, 6, 0, F(f % 2 ? '#8fb431' : '#c9a227'), 0.5);
          ctx.restore();
        }
      }
      ctx.save();
      ctx.scale(2.1, 2.1);
      var st2 = {};
      for (var k in st) st2[k] = st[k];
      st2.estado = st.estado === 'comendo' ? 'comendo' : 'andando';
      if (m) { st2.morte = m; st2.estado = 'pulando'; }
      NOVO_SACI(ctx, 0, 0, t, st2);
      ctx.restore();
      if (brava && !RM && !m) {
        for (var fu = 0; fu < 3; fu++) {
          var kk = (t * 0.9 + fu / 3) % 1;
          circ(-52 - kk * 18, -170 - kk * 40, 7 + kk * 9, 'rgba(220,40,30,' + (0.55 * (1 - kk)) + ')');
        }
      }
    });
  }

  /* ---------------- tabelas de personagens ---------------- */
  /*NOITE*/
  /* ================= ARTE NOVA: os 8 personagens redesenhados =================
     Açaí, Ipê, Abóbora, Jaca, Saci, Curupira, Boitatá e Cuca vêm de Personagens (src/personagens.js),
     desenhados com as ferramentas de Arte (src/arte.js): nanquim, guache, grão e o traço que "ferve"
     8 vezes por segundo. Aqui o estado do jogo vira o estado do desenho novo. Só entra o que está na
     chave do cache de poses (nada de piscar de golpe), para a pose guardada sair sempre igual. */
  var ARTE = window.Arte, NOVOS = window.Personagens, arteIniciada = false;
  // no jogo o grão vai uma vez só no desenho pronto (granular); o grão de cada forma
  // (soft-light, caro) fica só na amostra
  function iniciarArte(g) { ARTE.iniciar(g); ARTE.grao = null; arteIniciada = true; }
  function desenhoNovo(tipo, antigo, conv) {
    if (!ARTE || !NOVOS || !NOVOS[tipo]) return antigo;
    return function (c, x, y, t, st) {
      st = st || {};
      if (!arteIniciada) iniciarArte(c);
      var o = conv(st, t) || {}, m = st.morte || 0, ns = o.st || {};
      if (m) ns.humor = 'triste';
      c.save(); c.translate(x, y);
      if (o.dy) c.translate(0, o.dy);
      if (o.gira) { c.translate(0, o.gira[0]); c.rotate(o.gira[1]); c.scale(o.gira[2], o.gira[2]); c.translate(0, -o.gira[0]); }
      if (m) { c.globalAlpha *= Math.max(0, 1 - m * 0.85); c.rotate((o.lenda ? -1 : 1) * m * 0.9); }
      if (o.escala) c.scale(o.escala, o.escala);
      var boil = ARTE.boil;
      ARTE.boil = RM ? 0 : Math.floor(t * 8) % 3;
      try { NOVOS[tipo].desenho(c, t, ns); } finally { ARTE.boil = boil; c.restore(); }
    };
  }
  function humorLenda(st) { return (st.estagio || 0) >= 2 ? 'triste' : null; }
  var NOVO_ACAI = desenhoNovo('acai', drawAcai, function (st) {
    var a = st.acao || 0;
    return { st: { acao: a > 0 ? 'ataque' : 'parado', ta: a > 0 ? (1 - a) * 0.18 : 9, humor: st.dormindo ? 'feliz' : null } };
  });
  var NOVO_IPE = desenhoNovo('ipe', drawIpe, function (st) {
    var b = st.brilho || 0;
    return { st: { acao: b > 0 ? 'ataque' : 'parado', ta: b > 0 ? (1 - b) * 0.7 : 9, humor: st.dormindo ? 'feliz' : null } };
  });
  var NOVO_ABOBORA = desenhoNovo('abobora', drawAbobora, function (st) {
    return { st: { vida: [1, 0.5, 0.2][st.estagio || 0] || 1 } };
  });
  var NOVO_JACA = desenhoNovo('jaca', drawJaca, function (st) {
    var aceso = st.pavio != null, pv = aceso ? Math.max(0.001, 1 - Math.max(0, Math.min(1, st.pavio))) : 0, dy = 0;
    if (st.idade != null && st.idade < 0.35) dy = -320 * Math.pow(1 - st.idade / 0.35, 2);
    return { st: { pavio: pv, acesa: aceso }, dy: dy };
  });
  var NOVO_SACI = desenhoNovo('saci', drawSaci, function (st) {
    var o = { lenda: true, st: { andando: st.estado === 'andando', comendo: st.estado === 'comendo', humor: humorLenda(st) } };
    if (st.estado === 'pulando' && st.pulo) {
      var k = Math.min(1, st.pulo.t / 0.9);
      o.dy = -Math.sin(k * Math.PI) * 70;
      o.gira = [-45, RM ? 0 : -k * TAU, 0.85];
      o.st.andando = false; o.st.humor = 'feliz';
    }
    return o;
  });
  var NOVO_CURUPIRA = desenhoNovo('curupira', drawCurupira, function (st) {
    return { lenda: true, st: { andando: st.estado === 'andando', comendo: st.estado === 'comendo', humor: humorLenda(st) } };
  });
  var NOVO_BOITATA = desenhoNovo('boitata', drawBoitata, function (st) {
    return { lenda: true, st: { andando: st.estado === 'andando', comendo: st.estado === 'comendo', humor: humorLenda(st) } };
  });
  var NOVO_CUCA = desenhoNovo('cuca', drawCuca, function (st) {
    // furiosa: cara de brava (sem riso); jogando caldeirão: "ataque"
    // a chefona fica um pouco maior que as outras lendas
    return { lenda: true, escala: 1.2, st: { andando: st.estado === 'andando', comendo: st.estado === 'comendo', dor: st.furiosa && !RM ? 0.25 : 0, humor: humorLenda(st) } };
  });

  // o Inhame fica exatamente como era (pedido do autor): sem guache, sem tremido, contorno antigo
  function inhameComoEra(c, x, y, t, st) { ANTIGA++; try { drawInhame(c, x, y, t, st); } finally { ANTIGA--; } }
  var DESENHO_PLANTA = {
    acai: NOVO_ACAI, ipe: NOVO_IPE, inhame: inhameComoEra, jaca: NOVO_JACA, boldo: drawBoldo,
    abobora: NOVO_ABOBORA, caju: drawCaju, maracuja: drawMaracuja, mandacaru: drawMandacaru, pimenta: drawPimenta,
    jabuticaba: drawJabuticaba, damaDaNoite: drawDamaDaNoite, cabaca: drawCabaca, arrudaSiamesa: drawArrudaSiamesa, gameleira: drawGameleira,
    guarana: drawGuarana, dormideira: drawDormideira, jambu: drawJambu, pequi: drawPequi,
    vitoria: drawVitoria, aguape: drawAguape, taboa: drawTaboa, canaFacao: drawCanaFacao, leque: drawLeque, mandioca: drawMandioca,
    samauma: drawSamauma, castanheira: drawCastanheira, seringueira: drawSeringueira, jatoba: drawJatoba, pauBrasil: drawPauBrasil
  };
  var DESENHO_LENDA = {
    curupira: NOVO_CURUPIRA, saci: NOVO_SACI, portaBandeira: drawPortaBandeira, bebado: drawBebado, chibamba: drawChibamba,
    papangu: drawPapangu, romaozinho: drawRomaozinho, homemDoSaco: drawHomemDoSaco, et: drawEt, boiBumba: drawBoiBumba,
    quibungo: drawQuibungo, saciRedemoinho: drawSaciRedemoinho,
    // próximos capítulos
    mula: drawMula, boitata: NOVO_BOITATA, iara: drawIara, lobisomem: drawLobisomem, mapinguari: drawMapinguari, cuca: NOVO_CUCA,
    corpoSeco: drawCorpoSeco, bichoPapao: drawBichoPapao, pisadeira: drawPisadeira, cabraCabriola: drawCabraCabriola, labatut: drawLabatut,
    caboclo: drawCaboclo, cabecaCuia: drawCabecaCuia, boto: drawBoto, minhocao: drawMinhocao, barbaRuiva: drawBarbaRuiva,
    cobraNorato: drawCobraNorato, ipupiara: drawIpupiara, boiuna: drawBoiuna,
    // Capítulo 4: as lendas enfeitiçadas pelo Berrante do Coronel
    caipora: encantar('caipora', drawCaipora), peDeGarrafa: encantar('peDeGarrafa', drawPeDeGarrafa), matinta: encantar('matinta', drawMatinta),
    anhanga: encantar('anhanga', drawAnhanga), fulozinha: encantar('fulozinha', drawFulozinha), curupiraAnciao: encantar('curupiraAnciao', drawCurupiraAnciao),
    coronel: drawCoronel
  };
  DESENHO_LENDA.curupira = encantar('curupira', DESENHO_LENDA.curupira);
  DESENHO_LENDA.mapinguari = encantar('mapinguari', DESENHO_LENDA.mapinguari);
  // escala para caber num cartão de semente / ficha
  var ESCALA_ICONE = { acai: 0.5, ipe: 0.47, inhame: 0.62, jaca: 0.6, boldo: 0.72, abobora: 0.58, caju: 0.56, maracuja: 0.52, mandacaru: 0.8, pimenta: 0.7,
    jabuticaba: 0.75, damaDaNoite: 0.55, cabaca: 0.6, arrudaSiamesa: 0.52, gameleira: 0.52, guarana: 0.55, dormideira: 0.6, jambu: 0.62, pequi: 0.56,
    vitoria: 0.62, aguape: 0.7, taboa: 0.5, canaFacao: 0.55, leque: 0.6, mandioca: 0.62,
    samauma: 0.62, castanheira: 0.5, seringueira: 0.5, jatoba: 0.55, pauBrasil: 0.5 };
  var ESCALA_LENDA = {
    curupira: 1, saci: 1, portaBandeira: 0.85, bebado: 0.95, chibamba: 0.85, papangu: 0.85, romaozinho: 1, homemDoSaco: 0.95,
    et: 1, boiBumba: 0.7, quibungo: 0.52, saciRedemoinho: 0.42,
    mula: 0.8, boitata: 0.62, iara: 0.95, lobisomem: 0.9, mapinguari: 0.5, cuca: 0.47,
    corpoSeco: 1, bichoPapao: 0.95, pisadeira: 0.85, cabraCabriola: 0.8, labatut: 0.45,
    caboclo: 1, cabecaCuia: 0.9, boto: 0.95, minhocao: 0.8, barbaRuiva: 0.95, cobraNorato: 0.72, ipupiara: 0.7, boiuna: 0.3,
    caipora: 0.8, peDeGarrafa: 0.9, matinta: 0.85, anhanga: 0.7, fulozinha: 0.95, curupiraAnciao: 0.9, coronel: 0.22
  };

  function desenharPlantaIcone(tipo, t, st) {
    var f = DESENHO_PLANTA[tipo];
    if (f) f(ctx, 0, 0, t, st || {});
  }
  function lendaParada(tipo, t, extra) {
    var st = { estado: 'andando', idade: t, id: 1, vida: 1, vidaMax: 1, estagio: 0, morte: 0 };
    if (extra) for (var k in extra) st[k] = extra[k];
    return st;
  }
  function desenharLendaIcone(tipo, t, extra) {
    var f = DESENHO_LENDA[tipo];
    if (f) f(ctx, 0, 0, t, lendaParada(tipo, t, extra));
  }
  function estadoDaLenda(e) {
    var st = {};
    for (var k in e) st[k] = e[k];
    st.estagio = estagioLenda(e);
    st.morte = e.estado === 'morrendo' ? Math.min(1, Math.max(0, 1 - e.morteT / (e.morteMax || 0.6))) : 0;
    if (st.morte) st.estagio = 2;
    st.saco = e.saco ? e.saco.tipo : null;
    if (ui.estado && ui.estado.capitulo === 4 && !e.acordada) st.encantada = true;
    // quem anda para a direita (dir > 0: Guaraná, acordada do encanto, Bicho-Papão) é espelhado inteiro
    // em desenharInimigoNoJogo, com todas as peças juntas; aqui o desenho fica sempre na pose normal
    if (e.dir > 0) st.dir = 0;
    if (e.tipo === 'coronel' && ui.estado && ui.estado.coronelDerrotado) st.semBerrante = true;
    if (e.tres) st.altLinha = CH;
    return st;
  }

  var MAX_PARTICULAS = 150, POOL_PARTICULAS = [];
  // aparelho fraco (média de quadro alta): efeitos especiais com menos peças
  var FX_LEVE = false, mediaQuadro = 1 / 60;
  var TOQUE_TELA = 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0;

  /* ---- efeitos das habilidades (só desenho; nada aqui mexe em dano, alcance ou tempo) ---- */
  function marcarLendas(tipo, l0, l1, x0, x1, atrasoPorCol) {
    var ins = ui.estado ? ui.estado.inimigos : [];
    for (var i = 0; i < ins.length; i++) {
      var q = ins[i];
      var lq = q.linha, lf = q.linha + (q.tres ? 2 : (q.duas ? 1 : 0));
      if (lf < l0 || lq > l1 || q.x < x0 || q.x > x1) continue;
      if (tipo === 'fogo') q.queimadoT = ui.tempo + (atrasoPorCol ? Math.max(0, q.x) * atrasoPorCol : 0);
      else if (tipo === 'explosao') q.explodidoT = ui.tempo;
      else if (tipo === 'choque') q.choqueT = ui.tempo;
    }
  }
  function fumacaFx(x, y, r, cor) { circ(x, y, r, cor); circ(x - r * 0.7, y + r * 0.2, r * 0.7, cor); circ(x + r * 0.7, y + r * 0.25, r * 0.65, cor); }
  function desenharFx(fx, t) {
    var k = Math.min(1, fx.t / fx.dur), i, n, a, d;
    var leve = FX_LEVE;
    ctx.save();
    if (fx.tipo === 'jaca') {
      // 1) clarão  2) bola de fogo que incha  3) onda de choque  4) gomos de jaca voando  5) fumaça subindo e sumindo
      var kc = Math.min(1, k / 0.22);
      if (k < 0.1) { ctx.globalAlpha = 1 - k / 0.1; circ(fx.x, fx.y, CW * (0.9 + k * 8), 'rgba(255,250,220,0.85)'); }
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, k - 0.2) / 0.4);
      var rb = CW * 1.35 * suave(kc);
      circ(fx.x, fx.y, rb, '#ff9a2a'); circ(fx.x, fx.y - rb * 0.08, rb * 0.72, '#ffd23f'); circ(fx.x, fx.y - rb * 0.14, rb * 0.4, '#fff8d8');
      ctx.globalAlpha = Math.max(0, 1 - k * 1.6);
      ctx.strokeStyle = 'rgba(255,250,225,0.95)'; ctx.lineWidth = 12 * (1 - k) + 2;
      ctx.beginPath(); ctx.ellipse(fx.x, fx.y + 10, CW * 2.3 * suave(k * 1.3), CH * 1.2 * suave(k * 1.3), 0, 0, TAU); ctx.stroke();
      n = leve ? 4 : 9;
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, k - 0.55) / 0.45);
      for (i = 0; i < n; i++) {
        a = (i / n) * TAU + semente(fx.s, i) * 0.6; d = (180 + semente(fx.s, i, 2) * 160) * suave(k);
        var gx = fx.x + Math.cos(a) * d, gy = fx.y + Math.sin(a) * d * 0.6 - 120 * Math.sin(Math.min(1, k * 1.4) * Math.PI) + 260 * k * k;
        var gr = 12 * (1 - k * 0.4);
        elip(gx, gy, gr * 1.25, gr, a, i % 3 ? '#f5d14a' : '#7a9a26', CONT, 2.5);
        if (i % 3) circ(gx - gr * 0.3, gy - gr * 0.3, gr * 0.3, '#fff2a8');
      }
      n = leve ? 3 : 6;
      for (i = 0; i < n; i++) {
        var ks = Math.max(0, (k - 0.18) / 0.82); if (ks <= 0) break;
        a = (i / n) * TAU + fx.s;
        ctx.globalAlpha = 0.75 * (1 - ks);
        fumacaFx(fx.x + Math.cos(a) * CW * (0.5 + ks * 0.7), fx.y - 20 + Math.sin(a) * CH * 0.35 - ks * 90, 22 + ks * 26, i % 2 ? '#6d6058' : '#8c7f74');
      }
    } else if (fx.tipo === 'terra') {
      // inhame: o chão estufa, racha e cospe torrões; sobe uma poeira
      var yc = fx.y + 32, km = k < 0.3 ? suave(k / 0.3) : 1 - suave((k - 0.3) / 0.5);
      if (km > 0) { elip(fx.x, yc, CW * 0.55, 34 * km, 0, '#6a4325', CONT, 3); elip(fx.x, yc - 26 * km, CW * 0.3, 12 * km, 0, '#8a5a32'); }
      ctx.globalAlpha = Math.max(0, 1 - k);
      ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (i = 0; i < 5; i++) {
        a = Math.PI + (i / 4) * Math.PI; d = CW * 0.8 * suave(k * 3);
        ctx.beginPath(); ctx.moveTo(fx.x, yc); ctx.lineTo(fx.x + Math.cos(a) * d * 0.5 + 8, yc + 6 + Math.sin(a) * -6); ctx.lineTo(fx.x + Math.cos(a) * d, yc + 10); ctx.stroke();
      }
      n = leve ? 4 : 8;
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, k - 0.6) / 0.4);
      for (i = 0; i < n; i++) {
        var vx = (semente(fx.s, i) - 0.5) * 340, vy = -(300 + semente(fx.s, i, 3) * 260), tk = k * fx.dur;
        var cx2 = fx.x + vx * tk, cy2 = yc + vy * tk + 900 * tk * tk;
        if (cy2 > yc + 20) continue;
        elip(cx2, cy2, 9, 7, i, i % 2 ? '#7a4b22' : '#5a3415', CONT, 2);
      }
      ctx.globalAlpha = 0.55 * (1 - k);
      fumacaFx(fx.x, yc - 10 - k * 40, 26 + k * 40, '#c9a57a');
    } else if (fx.tipo === 'raios') {
      // jambu: raiozinhos que piscam em zigue-zague
      var sem = Math.floor(fx.t * 22);
      ctx.globalAlpha = 1 - k * k; ctx.lineJoin = 'round';
      n = leve ? 4 : 7;
      for (var pass = 0; pass < 2; pass++) {
        ctx.strokeStyle = pass ? '#fffbe0' : '#f2c200'; ctx.lineWidth = pass ? 2.5 : 7;
        for (i = 0; i < n; i++) {
          a = (i / n) * TAU + semente(sem, i) * 0.5; ctx.beginPath(); ctx.moveTo(fx.x, fx.y);
          for (var sg = 1; sg <= 4; sg++) {
            var rr = CW * 1.45 * (sg / 4) * (0.5 + k * 0.6), off = (semente(sem, i, sg) - 0.5) * 34;
            ctx.lineTo(fx.x + Math.cos(a) * rr - Math.sin(a) * off, fx.y + Math.sin(a) * rr * 0.75 + Math.cos(a) * off);
          }
          ctx.stroke();
        }
      }
      circ(fx.x, fx.y, 26 * (1 - k), 'rgba(255,250,200,0.9)');
    } else if (fx.tipo === 'agua') {
      // aguapé: um redemoinho e uma coluna d'água que puxa a lenda pro fundo
      var yc2 = fx.y + 30, kh = Math.sin(Math.min(1, k / 0.7) * Math.PI);
      ctx.globalAlpha = 0.85 * (1 - k * 0.6);
      ctx.strokeStyle = '#e9f8ff'; ctx.lineWidth = 3;
      for (i = 0; i < 2; i++) { var ra = (k + i * 0.3) % 1; ctx.globalAlpha = 0.8 * (1 - ra); ctx.beginPath(); ctx.ellipse(fx.x, yc2, CW * 0.7 * ra + 8, 16 * ra + 3, 0, 0, TAU); ctx.stroke(); }
      ctx.globalAlpha = 0.9;
      if (kh > 0.01) {
        ctx.fillStyle = '#9fdcff'; ctx.beginPath();
        ctx.moveTo(fx.x - 30, yc2); ctx.quadraticCurveTo(fx.x - 16, yc2 - 120 * kh, fx.x, yc2 - 150 * kh); ctx.quadraticCurveTo(fx.x + 16, yc2 - 120 * kh, fx.x + 30, yc2); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
        circ(fx.x - 6, yc2 - 90 * kh, 6, '#ffffff');
      }
      n = leve ? 3 : 6;
      for (i = 0; i < n; i++) {
        var tk2 = k * fx.dur, vx2 = (i - (n - 1) / 2) * 70;
        var dy2 = yc2 - 120 * kh - (220 * tk2 - 500 * tk2 * tk2);
        if (k < 0.25) continue;
        circ(fx.x + vx2 * tk2, Math.min(yc2, dy2), 5, '#cdeeff', CONT, 1.5);
      }
    } else if (fx.tipo === 'vento') {
      // leque: rajadas varrendo o gramado da esquerda para a direita
      n = leve ? 5 : 10;
      ctx.lineCap = 'round';
      for (i = 0; i < n; i++) {
        var lin = i % NLIN, x0 = GX - 200 + (k * 1.5 - semente(fx.s, i) * 0.5) * (CW * 9 + 260);
        var y0 = GY + (lin + 0.25 + semente(fx.s, i, 2) * 0.5) * CH;
        ctx.globalAlpha = 0.7 * Math.sin(Math.min(1, k * 1.1) * Math.PI);
        ctx.strokeStyle = i % 2 ? '#ffffff' : '#dff3c8'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(x0 - 160, y0); ctx.quadraticCurveTo(x0 - 60, y0 - 14, x0, y0); ctx.arc(x0 - 10, y0 - 12, 12, Math.PI / 2, -Math.PI * 0.9, true); ctx.stroke();
      }
    }
    ctx.restore();
  }
  // pimenta: a frente de fogo corre pela linha, as chamas ficam acesas e baixam no fim
  function desenharFogoDaLinha(fg, t) {
    var kf = fg.t / fg.dur, largura = CW * 9 + 60, frente = GX + largura * suave(Math.min(1, kf / 0.35));
    var baixa = 1 - Math.max(0, (kf - 0.55) / 0.45), yf = pyPe(fg.linha);
    ctx.save();
    ctx.globalAlpha = 0.3 * baixa; ctx.fillStyle = '#ff5a14'; ctx.fillRect(GX, GY + fg.linha * CH, frente - GX, CH);
    ctx.globalAlpha = Math.max(0, baixa);
    var n = FX_LEVE ? 10 : 18, passo = largura / n;
    for (var i = 0; i < n; i++) {
      var xf = GX + 20 + i * passo + (i % 2) * 10;
      if (xf > frente) break;
      var novo = Math.max(0, 1 - (frente - xf) / 160);
      chama(xf, yf - 2, (55 + (i % 3) * 18) * (0.4 + 0.6 * baixa) * (1 + novo * 0.5), 40 + novo * 12, t + i, false);
    }
    if (kf < 0.38) chama(frente, yf, 120, 70, t * 1.3, false);
    if (!FX_LEVE) for (i = 0; i < 8; i++) {
      var ke = (kf * 2.4 + semente(fg.linha, i)) % 1, xe = GX + semente(i, fg.linha, 2) * (frente - GX);
      ctx.globalAlpha = baixa * (1 - ke); circ(xe + Math.sin(ke * 9 + i) * 8, yf - 30 - ke * 110, 3.5, i % 2 ? '#ffd23f' : '#ff7a1a');
    }
    ctx.restore();
  }
  /* ---- cache de sprites ----
     Desenhar cada lenda com centenas de curvas a cada quadro era o que pesava: com 40 lendas
     na tela o navegador gastava a maior parte do tempo rasterizando vetores. Agora cada pose
     (tipo + estado + estágio + quadro da animação) é desenhada uma vez numa tela pequena e
     depois só copiada. A animação roda a 10 quadros por segundo num ciclo de 2π s: as
     ondas sin(t·k) com k inteiro fecham o ciclo sem pulo. */
  /* ---- grão de papel e guache por cima dos desenhos guardados (só onde já tem tinta) ---- */
  var padraoGrao = null, telaPadraoGrao = null;
  function granular(g, pw, ph) {
    if (!GUACHE) return;
    if (padraoGrao === null) {
      var gc = document.createElement('canvas'); gc.width = gc.height = 96;
      var gg = gc.getContext('2d'), img = gg.createImageData(96, 96), d = img.data;
      for (var i = 0; i < d.length; i += 4) {
        var v = semente(i * 0.25, i * 0.013) * 2 - 1, claro = v > 0;
        d[i] = d[i + 1] = d[i + 2] = claro ? 255 : 40;
        d[i + 3] = Math.round(Math.abs(v) * (claro ? 40 : 46));
      }
      gg.putImageData(img, 0, 0);
      // fibras do papel
      for (var f = 0; f < 22; f++) {
        var fx = semente(f, 1) * 96, fy = semente(f, 2) * 96, fa = semente(f, 3) * TAU, fl = 6 + semente(f, 4) * 12;
        gg.beginPath(); gg.moveTo(fx, fy); gg.lineTo(fx + Math.cos(fa) * fl, fy + Math.sin(fa) * fl);
        gg.strokeStyle = f % 2 ? 'rgba(255,255,255,0.16)' : 'rgba(40,25,15,0.12)'; gg.lineWidth = 0.8; gg.stroke();
      }
      telaPadraoGrao = gc;
      padraoGrao = g.createPattern(gc, 'repeat') || false;
    }
    if (!padraoGrao) return;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = padraoGrao; g.fillRect(0, 0, pw, ph);
    g.restore();
  }
  var Sprites = (function () {
    var QPS = 10, CICLO = TAU, NQ = Math.round(CICLO * QPS);
    // memória máxima das telas guardadas (menos no celular)
    var TOQUE_S = ('ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0);
    // teto conforme a memória do aparelho (deviceMemory em GB; sem a informação, 4)
    var memGB = navigator.deviceMemory || 4;
    var TETO = (TOQUE_S ? (memGB >= 6 ? 128 : (memGB >= 4 ? 96 : 64)) : 128) * 1024 * 1024;
    // poses novas por quadro: o resto usa o quadro guardado mais perto (sem engasgo quando chega muita lenda)
    var NOVOS_MAX = TOQUE_S ? 3 : 6, novosNoQuadro = 0, ultimoLiberar = -99;
    // e um teto de tempo (ms) por quadro para desenhar poses novas
    var ORCAMENTO = TOQUE_S ? 4 : 8, gastoNoQuadro = 0;
    // fila de poses para preparar antes de precisar (menu de sementes, abertura, momentos calmos)
    var fila = [];
    // quadros guardados de cada pose (para achar o vizinho quando falta memória)
    var porBase = {};
    // caixas medidas de cada desenho (x, y, largura, altura), com folga
    var CAIXAS = {
      curupira: [-40, -139, 85, 149], saci: [-67, -151, 110, 160], portaBandeira: [-89, -130, 128, 137],
      bebado: [-61, -114, 91, 120], chibamba: [-51, -139, 97, 146], papangu: [-50, -139, 85, 145],
      romaozinho: [-31, -97, 61, 102], homemDoSaco: [-47, -129, 92, 135], et: [-39, -110, 65, 115],
      boiBumba: [-91, -127, 153, 136], quibungo: [-82, -202, 150, 213], mula: [-78, -176, 138, 184],
      boitata: [-70, -115, 255, 135], iara: [-44, -124, 140, 134], lobisomem: [-72, -146, 110, 153],
      mapinguari: [-104, -224, 193, 237], cuca: [-110, -202, 210, 218],
      P_acai: [-47, -135, 105, 146], P_ipe: [-52, -137, 101, 149], P_inhame: [-32, -79, 64, 88],
      P_boldo: [-51, -87, 102, 102], P_abobora: [-62, -81, 124, 94], P_caju: [-39, -113, 80, 120],
      P_maracuja: [-32, -106, 77, 113], P_mandacaru: [-42, -58, 83, 66],
      saciRedemoinho: [-112, -286, 184, 299], P_jaca: [-40, -119, 80, 130], P_pimenta: [-32, -74, 65, 80],
      corpoSeco: [-44, -122, 76, 127], bichoPapao: [-45, -110, 88, 117], pisadeira: [-60, -190, 106, 196],
      cabraCabriola: [-95, -98, 138, 105], labatut: [-128, -260, 220, 272],
      P_jabuticaba: [-25, -65, 56, 70], P_damaDaNoite: [-48, -91, 96, 98], P_cabaca: [-46, -104, 92, 110], P_arrudaSiamesa: [-62, -112, 124, 118],
      P_gameleira: [-48, -106, 88, 114], P_guarana: [-31, -98, 62, 104], P_dormideira: [-34, -87, 64, 93],
      P_jambu: [-36, -86, 71, 92], P_pequi: [-40, -99, 80, 108],
      P_vitoria: [-52, -24, 104, 26], P_aguape: [-40, -80, 80, 98], P_taboa: [-36, -178, 80, 182], P_canaFacao: [-34, -116, 100, 120],
      P_leque: [-62, -108, 124, 112], P_mandioca: [-42, -112, 84, 116],
      caboclo: [-40, -120, 78, 124], cabecaCuia: [-44, -148, 88, 152], boto: [-64, -140, 112, 146], minhocao: [-56, -78, 140, 84],
      barbaRuiva: [-42, -128, 82, 132], cobraNorato: [-70, -70, 166, 80], ipupiara: [-62, -150, 116, 154],
      P_samauma: [-42, -97, 86, 115], P_castanheira: [-42, -133, 94, 142], P_seringueira: [-36, -121, 72, 129], P_jatoba: [-46, -163, 93, 174],
      P_pauBrasil: [-48, -119, 102, 128], caipora: [-58, -141, 94, 149], peDeGarrafa: [-53, -134, 88, 142], matinta: [-56, -184, 85, 192],
      anhanga: [-67, -140, 107, 149], fulozinha: [-88, -129, 114, 137], curupiraAnciao: [-41, -134, 74, 142]
    };
    var FOLGA = 16;
    var mapa = {}, n = 0, bytes = 0, quadro = 0, livres = [];
    var api = {
      ligado: true, acertos: 0, erros: 0,
      caixa: function (id) { return CAIXAS[id]; },
      quadroDe: function (tempo) {
        var q = Math.floor(((tempo % CICLO) + CICLO) % CICLO * QPS);
        return q >= NQ ? NQ - 1 : q;
      },
      tempoDe: function (q) { return q / QPS; },
      // desenha a pose guardada (ou cria) no ponto (0,0) do contexto atual
      // tinta (opcional): versão pintada por cima (ex.: fuligem), feita uma vez a partir da pose já guardada
      desenhar: function (id, chave, fn, tinta) {
        var cx = CAIXAS[id];
        var mt = ctx.getTransform();
        var bruta = Math.hypot(mt.a, mt.b);
        // perto da escala do jogo (pulinho ao plantar, respiração, amasso) usa a mesma pose guardada
        var esc = api.padrao && Math.abs(bruta - api.padrao) < api.padrao * 0.3 ? api.padrao : Math.min(1.5, Math.max(0.5, Math.round(bruta * 4) / 4));
        var k = chave + '@' + esc;
        var ent = mapa[k];
        var x0 = cx[0] - FOLGA, y0 = cx[1] - FOLGA, w = cx[2] + FOLGA * 2, h = cx[3] + FOLGA * 2;
        if (!ent) {
          var pw = Math.ceil(w * esc), ph = Math.ceil(h * esc), tam = pw * ph * 4;
          var cheio = bytes + tam > TETO;
          // memória cheia: tenta soltar pose sem uso há mais de 8 s, mas no máximo duas vezes por segundo
          if (cheio && quadro - ultimoLiberar > 30) { ultimoLiberar = quadro; cheio = !liberar(tam); }
          if (cheio || novosNoQuadro >= NOVOS_MAX || gastoNoQuadro >= ORCAMENTO) {
            var viz = vizinho(chave, esc);
            if (viz) { api.reusos++; viz.uso = quadro; ctx.drawImage(viz.tela, x0, y0, w, h); return; }
            if (cheio) { api.erros++; LEVE++; try { fn(ctx); } finally { LEVE--; } return; }
          }
          novosNoQuadro++;
          var tela = livres.pop() || document.createElement('canvas');
          var t0c = performance.now();
          ent = criar(id, chave, esc, fn, tela, x0, y0, pw, ph, tam);
          gastoNoQuadro += performance.now() - t0c;
        } else api.acertos++;
        ent.uso = quadro;
        if (tinta) {
          var kt = k + '#' + tinta, et = mapa[kt];
          if (!et && bytes + ent.tam <= TETO) {
            var tt = livres.pop() || document.createElement('canvas');
            tt.width = ent.tela.width; tt.height = ent.tela.height;
            var gt = tt.getContext('2d');
            gt.drawImage(ent.tela, 0, 0);
            gt.globalCompositeOperation = 'source-atop'; gt.fillStyle = tinta; gt.fillRect(0, 0, tt.width, tt.height);
            gt.globalCompositeOperation = 'source-over';
            et = mapa[kt] = { tela: tt, tam: ent.tam, uso: quadro };
            n++; bytes += ent.tam;
          }
          if (et) { et.uso = quadro; ent = et; }
        }
        ctx.drawImage(ent.tela, x0, y0, w, h);
      },
      contagem: function () { return n; },
      megas: function () { return bytes / 1048576; },
      limpar: function () { mapa = {}; porBase = {}; fila = []; n = 0; bytes = 0; },
      fimDoQuadro: function () { quadro++; novosNoQuadro = 0; gastoNoQuadro = 0; },
      // escala em que o jogo vai pedir a pose (mesmo arredondamento de desenhar)
      escalaPara: function (s) { return Math.min(1.5, Math.max(0.5, Math.round(s * 4) / 4)); },
      enfileirar: function (id, chave, esc, fn, frente) { if (frente) fila.unshift([id, chave, esc, fn]); else fila.push([id, chave, esc, fn]); },
      // aparelho com pouca memória: lenda machucada com menos quadros
      passoMachucada: function () { return TETO <= 64 * 1048576 ? 4 : 2; },
      naFila: function () { return fila.length; },
      esvaziarFila: function () { fila = []; },
      // prepara poses da fila até gastar ms; para quando a memória enche
      trabalhar: function (ms) {
        if (!fila.length || ms <= 0) return 0;
        var t0 = performance.now(), feitas = 0;
        while (fila.length && performance.now() - t0 < ms) {
          var j = fila.shift(), cx = CAIXAS[j[0]];
          if (!cx || mapa[j[1] + '@' + j[2]]) continue;
          var x0 = cx[0] - FOLGA, y0 = cx[1] - FOLGA, w = cx[2] + FOLGA * 2, h = cx[3] + FOLGA * 2;
          var pw = Math.ceil(w * j[2]), ph = Math.ceil(h * j[2]), tam = pw * ph * 4;
          if (bytes + tam > TETO * 0.85) { fila = []; break; } // deixa folga para o que o jogo pedir
          criar(j[0], j[1], j[2], j[3], livres.pop() || document.createElement('canvas'), x0, y0, pw, ph, tam);
          feitas++;
        }
        return feitas;
      }
    };
    function criar(id, chave, esc, fn, tela, x0, y0, pw, ph, tam) {
      tela.width = pw; tela.height = ph;
      var g = tela.getContext('2d');
      g.setTransform(esc, 0, 0, esc, -x0 * esc, -y0 * esc);
      fn(g);
      if (id !== 'P_inhame') granular(g, pw, ph);
      var ent = mapa[chave + '@' + esc] = { tela: tela, tam: tam, uso: quadro };
      n++; bytes += tam;
      anotar(chave, esc, true);
      return ent;
    }
    api.reusos = 0; api.padrao = 0;
    // a chave termina em |quadro; a base é o resto (+ a escala)
    function anotar(chave, esc, poe) {
      var i = chave.lastIndexOf('|'); if (i < 0) return;
      var b = chave.slice(0, i) + '@' + esc, q = +chave.slice(i + 1), l = porBase[b];
      if (poe) { if (!l) l = porBase[b] = []; l.push(q); }
      else if (l) { var j = l.indexOf(q); if (j >= 0) l.splice(j, 1); }
    }
    function vizinho(chave, esc) {
      var i = chave.lastIndexOf('|'); if (i < 0) return null;
      var base = chave.slice(0, i), q = +chave.slice(i + 1), l = porBase[base + '@' + esc];
      if (!l || !l.length) return null;
      var melhor = -1, dm = 1e9;
      for (var j = 0; j < l.length; j++) { var d = Math.abs(l[j] - q); d = Math.min(d, NQ - d); if (d < dm) { dm = d; melhor = l[j]; } }
      return mapa[base + '|' + melhor + '@' + esc] || null;
    }
    function liberar(precisa) {
      // 8 s a 60 FPS: mais que um ciclo inteiro da animação
      var velhas = [];
      for (var k in mapa) if (quadro - mapa[k].uso > 480) velhas.push(k);
      velhas.sort(function (a, b) { return mapa[a].uso - mapa[b].uso; });
      for (var i = 0; i < velhas.length && bytes + precisa > TETO; i++) {
        var ent = mapa[velhas[i]];
        bytes -= ent.tam; n--;
        if (velhas[i].indexOf('#') < 0) { var at = velhas[i].lastIndexOf('@'); anotar(velhas[i].slice(0, at), velhas[i].slice(at + 1), false); }
        ent.tela.width = 1; ent.tela.height = 1;
        if (livres.length < 32) livres.push(ent.tela);
        delete mapa[velhas[i]];
      }
      return bytes + precisa <= TETO;
    }
    return api;
  })();
  /* ---- poses preparadas antes da hora ----
     As lendas da fase têm a caminhada desenhada aos poucos enquanto se escolhe o time e
     durante a abertura, quando sobra tempo no quadro. Assim, na partida, quase nenhuma pose
     nova precisa ser desenhada na hora (era isso que engasgava no celular). */
  function prepararPoses(e, n) {
    Sprites.esvaziarFila();
    if (RM || !Sprites.ligado || !e) return;
    usarGrade(e);
    var cap = e.capitulo || capAtual(), tipos;
    try { tipos = n === 'arraial' ? L.lendasDaFase(10, 1) : L.lendasDaFase(n, cap); } catch (x) { return; }
    var tmp;
    try { tmp = L.criarEstado(typeof n === 'number' ? n : 10, { semente: 7, sementes: [], progresso: ui.progresso, capitulo: cap }); } catch (x) { return; }
    var esc = Sprites.escalaPara(dpr * escala * ESC_G), NQ = Sprites.quadroDe(TAU - 1e-6) + 1, falsas = [];
    Sprites.padrao = esc;
    for (var i = 0; i < tipos.length && falsas.length < 9; i++) {
      var def = L.INIMIGOS[tipos[i]];
      if (!def || def.chefe || !Sprites.caixa(tipos[i]) || !DESENHO_LENDA[tipos[i]]) continue;
      try { var f = L.criarInimigo(tmp, tipos[i], 0, 8); if (f && !f.duas && !f.tres) falsas.push(f); } catch (x) { /* lenda que não nasce sozinha */ }
    }
    // primeiro um quadro a cada 8 de todas as lendas (inteiras e machucadas), depois vai enchendo
    for (var passo = 0; passo < 8; passo++) for (var est = 0; est < 3; est++) for (var q = passo; q < NQ; q += 8) for (var j = 0; j < falsas.length; j++) {
      if (est > 0 && q % Sprites.passoMachucada()) continue; // machucada anda em dois
      var fi = falsas[j], st = estadoDaLenda(fi), tq = Sprites.tempoDe(q);
      st.idade = tq; st.estagio = est;
      var ch = chaveLenda(fi, st, q);
      if (ch) Sprites.enfileirar(fi.tipo, ch, esc, (function (tipo, tq2, st2) { return function (g) { DESENHO_LENDA[tipo](g, 0, 0, tq2, st2); }; })(fi.tipo, tq, st));
    }
  }
  // as plantas do time: o balanço parado, em dois (as variações curtas ficam para a hora)
  function prepararPlantas(e) {
    if (RM || !Sprites.ligado || !e || !e.sementes) return;
    var esc = Sprites.escalaPara(dpr * escala * ESC_G), NQ = Sprites.quadroDe(TAU - 1e-6) + 1, fazer = [];
    for (var passo = 0; passo < 8; passo += 2) for (var i = 0; i < e.sementes.length; i++) for (var q = passo; q < NQ; q += 8) {
      var tipo = e.sementes[i], def = L.PLANTAS[tipo];
      if (!def || !DESENHO_PLANTA[tipo]) continue;
      var p = { id: 0, tipo: tipo, linha: 0, col: 0, vida: def.vida, vidaMax: def.vida, timer: 99, idade: 0, ultimaAcao: -99, dormindo: 0, queimando: 0, estagio: 0, armado: false, rajada: 0, rajadaT: 0, susto: 0, cipo: 0, santinho: 0 };
      var st;
      try { st = estadoDaPlanta(e, p); } catch (x) { continue; }
      if (st.acao || st.brilho || p.noiteDorme) continue;
      var ch = chavePlanta(p, st);
      if (!ch) continue;
      var tq = Sprites.tempoDe(q);
      fazer.push(['P_' + tipo, ch + '|' + q, esc, (function (tp, t2, s2) { return function (g) { DESENHO_PLANTA[tp](g, 0, 0, t2, s2); }; })(tipo, tq, st)]);
    }
    // as plantas aparecem primeiro: vão para a frente da fila, na mesma ordem
    for (var k = fazer.length - 1; k >= 0; k--) Sprites.enfileirar(fazer[k][0], fazer[k][1], fazer[k][2], fazer[k][3], true);
    // depois (no fim da fila) o tiro/golpe de cada uma: as poses curtas que o jogo pede de oito em oito
    var vistas = {};
    for (var i2 = 0; i2 < e.sementes.length; i2++) {
      var tp2 = e.sementes[i2], d2 = L.PLANTAS[tp2];
      if (!d2 || !DESENHO_PLANTA[tp2]) continue;
      for (var desde = 0.004; desde < 1; desde += 0.02) {
        var p2 = { id: 0, tipo: tp2, linha: 0, col: 0, vida: d2.vida, vidaMax: d2.vida, timer: 99, idade: 0, ultimaAcao: (e.tempo || 0) - desde, dormindo: 0, queimando: 0, estagio: 0, armado: false, rajada: 0, rajadaT: 0, susto: 0, cipo: 0, santinho: 0 };
        var st2;
        try { st2 = estadoDaPlanta(e, p2); } catch (x) { break; }
        if (!st2.acao || st2.brilho || p2.noiteDorme) continue;
        var ch2 = chavePlanta(p2, st2);
        if (!ch2 || vistas[ch2]) continue;
        vistas[ch2] = 1;
        for (var q2 = 0; q2 < NQ; q2 += 8) Sprites.enfileirar('P_' + tp2, ch2 + '|' + q2, esc, (function (tp, t2, s2) { return function (g) { DESENHO_PLANTA[tp](g, 0, 0, t2, s2); }; })(tp2, Sprites.tempoDe(q2), st2));
      }
    }
  }
  // chave da pose de uma lenda; null quando a pose é rara ou única (desenha direto)
  var ESTADOS_SEM_CACHE = { morrendo: 1, pulando: 1, pousando: 1, virando: 1, jogando: 1, pisando: 1 };
  function chaveLenda(inim, st, q) {
    var def = L.INIMIGOS[inim.tipo];
    if (!Sprites.ligado || RM || def.chefe || st.morte || ESTADOS_SEM_CACHE[inim.estado] || inim.pulo || !Sprites.caixa(inim.tipo)) return null;
    var f = '';
    if (st.lobo) f += 'L'; if (st.cantando) f += 'C'; if (st.furiosa) f += 'F'; if (st.sobrio) f += 'S'; if (st.fugindo) f += 'G';
    if (st.mascara === false) f += 'm';
    if (st.dir > 0) f += 'D'; if (st.paralisado > 0) f += 'P';
    if (st.folhasMax) f += 'f' + (st.folhas <= 0 ? 3 : (st.folhas > st.folhasMax * 2 / 3 ? 0 : (st.folhas > st.folhasMax / 3 ? 1 : 2)));
    if (st.saco) f += 's' + st.saco;
    if (st.encantada) f += 'E'; if (st.voando) f += 'v'; if (st.porco > 0) f += 'q';
    if (st.mergulhado) f += 'M'; if (st.homem) f += 'H'; if (st.cavando) f += 'V';
    if (st.chapeu > 0) f += 'c'; if (st.etapa != null) f += 'e' + st.etapa + 'r' + (st.fase || 1);
    if (st.atacando > 0) f += 'a';
    if (inim.tipo === 'quibungo' && st.golpeT != null && inim.estado === 'comendo') f += 'g' + Math.floor(Math.max(0, 1 - st.golpeT / 2) * 4);
    if (inim.tipo === 'labatut' && st.golpeT != null && inim.estado === 'comendo') f += 'g' + Math.floor(Math.max(0, 1 - st.golpeT / 3) * 6);
    return inim.tipo + '|' + inim.estado + '|' + st.estagio + '|' + f + '|' + q;
  }

  /* ---- pintura com tinta (piscar branco, lentidão azulada, sono...) ---- */
  var telaTinta = null;
  function comTinta(tintas, x0, y0, w, h, fn) {
    if (!tintas.length || !ctx.getTransform) {
      BRANCO = tintas.length > 0 && tintas[0].branco;
      fn(ctx);
      BRANCO = false;
      return;
    }
    var mt = ctx.getTransform();
    var s = Math.max(0.5, Math.min(4, Math.hypot(mt.a, mt.b)));
    var pw = Math.ceil(w * s), ph = Math.ceil(h * s);
    if (!telaTinta) telaTinta = document.createElement('canvas');
    if (telaTinta.width < pw) telaTinta.width = pw;
    if (telaTinta.height < ph) telaTinta.height = ph;
    var c2 = telaTinta.getContext('2d');
    c2.setTransform(1, 0, 0, 1, 0, 0);
    c2.globalCompositeOperation = 'source-over';
    c2.globalAlpha = 1;
    c2.clearRect(0, 0, pw, ph);
    c2.setTransform(s, 0, 0, s, -x0 * s, -y0 * s);
    fn(c2);
    c2.setTransform(1, 0, 0, 1, 0, 0);
    c2.globalCompositeOperation = 'source-atop';
    for (var i = 0; i < tintas.length; i++) {
      c2.fillStyle = tintas[i].cor;
      c2.fillRect(0, 0, pw, ph);
    }
    c2.globalCompositeOperation = 'source-over';
    ctx.drawImage(telaTinta, 0, 0, pw, ph, x0, y0, w, h);
  }

  /* ---- SamuLouco ---- */
  var BARBA = [];
  for (var bi = 0; bi < 26; bi++) {
    var ang = 0.15 * Math.PI + pseudo(bi) * 0.7 * Math.PI;
    var rr = 18 + pseudo(bi + 50) * 18;
    BARBA.push([Math.cos(ang) * rr, 4 + Math.sin(ang) * rr, 5 + pseudo(bi + 99) * 5]);
  }
  // SamuLouco repaginado (arte nova, desenho em personagens.js); o antigo fica de reserva
  function desenharSamuLouco(t, falando) {
    if (ARTE && NOVOS && NOVOS.samuLouco) {
      if (!arteIniciada) iniciarArte(ctx);
      var b0 = ARTE.boil; ARTE.boil = RM ? 0 : Math.floor(t * 8) % 3;
      try { NOVOS.samuLouco.desenho(ctx, t, { falando: falando, quieto: RM }); } finally { ARTE.boil = b0; }
      return;
    }
    var u = UI_MAO, gq = GUACHE;
    UI_MAO = false; GUACHE = false;
    try { samuLoucoComoEra(t, falando); } finally { UI_MAO = u; GUACHE = gq; }
  }
  function samuLoucoComoEra(t, falando) {
    var b = RM ? 0 : Math.sin(t * 3) * 3;
    var boca = falando ? (Math.sin(t * 22) > 0 ? 1 : 0.3) : 0.15;
    sombra(0, 0, 46, 10);
    // pernas e chinelos
    for (var s = -1; s <= 1; s += 2) {
      linha(s * 14, -70, s * 16, -10, CONT, 13);
      linha(s * 14, -70, s * 16, -10, '#c98a5a', 9);
      elip(s * 16 - 4, -4, 18, 6, 0, '#2d6bd6', CONT, 2.5);
      ctx.beginPath(); ctx.moveTo(s * 16 - 12, -6); ctx.lineTo(s * 16 - 2, -12); ctx.lineTo(s * 16 + 6, -6);
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3.5; ctx.stroke();
    }
    ctx.save(); ctx.translate(0, b);
    // bermuda
    caixa(-32, -100, 64, 40, 8, '#1f6fd1', CONT, 3);
    linha(0, -88, 0, -62, CONT, 2);
    linha(-30, -78, -12, -78, 'rgba(255,255,255,0.5)', 3);
    linha(12, -78, 30, -78, 'rgba(255,255,255,0.5)', 3);
    // braços
    var aceno = falando && !RM ? Math.sin(t * 6) * 0.5 : 0.1;
    ctx.save(); ctx.translate(30, -150); ctx.rotate(-2.1 + aceno);
    linha(0, 0, 46, 0, CONT, 12); linha(0, 0, 46, 0, '#c98a5a', 8);
    circ(50, 0, 9, '#c98a5a', CONT, 2.5);
    ctx.restore();
    linha(-30, -150, -40, -100, CONT, 12); linha(-30, -150, -40, -100, '#c98a5a', 8);
    circ(-41, -96, 8.5, '#c98a5a', CONT, 2.5);
    // regata
    ctx.beginPath();
    ctx.moveTo(-34, -96); ctx.lineTo(-36, -150); ctx.quadraticCurveTo(-30, -162, -22, -160);
    ctx.quadraticCurveTo(-14, -140, 0, -138); ctx.quadraticCurveTo(14, -140, 22, -160);
    ctx.quadraticCurveTo(30, -162, 36, -150); ctx.lineTo(34, -96); ctx.closePath();
    ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-22, -158); ctx.quadraticCurveTo(-14, -140, 0, -138); ctx.quadraticCurveTo(14, -140, 22, -158);
    ctx.strokeStyle = '#1e9b4b'; ctx.lineWidth = 4; ctx.stroke();
    linha(-34, -100, 34, -100, '#1e9b4b', 4);
    circ(-10, -118, 4, 'rgba(160,110,40,0.35)'); // mancha de cuscuz
    // cabeça
    var hy = -182;
    circ(0, hy, 30, '#d99a6c', CONT, 3);
    elip(-29, hy + 2, 6, 9, 0, '#c98a5a', CONT, 2.5);
    elip(29, hy + 2, 6, 9, 0, '#c98a5a', CONT, 2.5);
    // barba desgrenhada
    for (var i = 0; i < BARBA.length; i++) circ(BARBA[i][0], hy + BARBA[i][1], BARBA[i][2] + 1.5, CONT);
    for (i = 0; i < BARBA.length; i++) circ(BARBA[i][0], hy + BARBA[i][1], BARBA[i][2], i % 3 ? '#4a2c18' : '#5e3a22');
    for (i = 0; i < 6; i++) {
      var bx = -18 + i * 7;
      ctx.beginPath(); ctx.moveTo(bx, hy + 34); ctx.quadraticCurveTo(bx + 6, hy + 42, bx + 2, hy + 48);
      ctx.strokeStyle = '#4a2c18'; ctx.lineWidth = 3; ctx.stroke();
    }
    // boca
    elip(0, hy + 14, 10, 3 + boca * 7, 0, '#5a1010', CONT, 2.5);
    if (boca > 0.5) caixa(-6, hy + 6 + (1 - boca) * 4, 12, 4, 1, '#fff');
    // olhos doidos
    var gira = RM ? 0 : t * 4;
    olho(-12, hy - 6, 9, Math.cos(gira), Math.sin(gira));
    olho(11, hy - 7, 6.5, Math.cos(-gira * 1.3), Math.sin(-gira * 1.3));
    linha(-22, hy - 20, -4, hy - 16, CONT, 3.5);
    linha(4, hy - 18, 20, hy - 22, CONT, 3.5);
    elip(0, hy + 2, 5, 4, 0, '#c47c52');
    // cuscuzeira na cabeça
    ctx.save(); ctx.translate(2, hy - 30); ctx.rotate(0.12 + (RM ? 0 : Math.sin(t * 2.5) * 0.04));
    var metal = gradL(-30, 0, 30, 0, ['#8d96a0', '#e9edf1', '#b6bec6', '#f5f7f9', '#7d8791']);
    caixa(-30, -38, 60, 36, 6, metal, CONT, 3);
    elip(0, -2, 32, 6, 0, '#a7b0b9', CONT, 3);
    for (var f = -20; f <= 20; f += 10) circ(f, -22, 2, '#5d6670');
    elip(0, -38, 30, 7, 0, metal, CONT, 3);
    ctx.beginPath(); ctx.ellipse(0, -40, 26, 14, 0, Math.PI, TAU); ctx.fillStyle = metal; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
    caixa(-6, -60, 12, 8, 3, '#222', CONT, 2);
    ctx.beginPath(); ctx.arc(-34, -22, 7, Math.PI * 0.5, Math.PI * 1.5); ctx.strokeStyle = '#222'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(34, -22, 7, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    if (!RM) {
      for (var v = 0; v < 3; v++) {
        var k = (t * 0.6 + v / 3) % 1;
        circ(-14 + v * 14 + Math.sin(t * 2 + v) * 4, -64 - k * 40, 5 + k * 8, 'rgba(255,255,255,' + (0.55 * (1 - k)) + ')');
      }
    }
    ctx.restore();
    ctx.restore();
  }

  /* ---- carrinho de pamonha ---- */
  var telaCarrinho = null;
  function desenharCarrinho(t, correndo) {
    if (!correndo) {
      // parado: desenho guardado
      var k = escalaReal();
      if (!telaCarrinho || telaCarrinho.kf !== k) telaCarrinho = telaFora(110, 140, k, function () { ctx.translate(55, 124); desenharCarrinhoVetor(0, false); });
      ctx.drawImage(telaCarrinho, -55, -124, 110, 140);
      return;
    }
    desenharCarrinhoVetor(t, correndo);
  }
  function desenharCarrinhoVetor(t, correndo) {
    var tr = correndo && !RM ? Math.sin(t * 40) * 1.5 : 0;
    sombra(0, 0, 36, 7);
    ctx.save(); ctx.translate(0, tr);
    linha(-24, -50, -24, -92, CONT, 4);
    ctx.save(); ctx.translate(-24, -92);
    for (var i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.arc(0, 0, 32, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6);
      ctx.closePath(); ctx.fillStyle = i % 2 ? '#1e9b4b' : '#ffd23f'; ctx.fill();
    }
    ctx.beginPath(); ctx.arc(0, 0, 32, Math.PI, TAU); ctx.closePath(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.restore();
    // alto-falante
    ctx.beginPath(); ctx.moveTo(-22, -80); ctx.lineTo(-40, -88); ctx.lineTo(-40, -70); ctx.closePath();
    ctx.fillStyle = '#c8ced4'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
    caixa(-32, -52, 62, 34, 5, gradL(0, -52, 0, -18, ['#3fbf63', '#1e8a42']), CONT, 3);
    texto('PAMONHA', -1, -40, 11, '#ffe14d', { fonte: FONTE, peso: '900', contorno: '#0d4a22', lw: 3 });
    // espiga
    elip(18, -27, 4, 7, 0.4, '#ffd23f', CONT, 1.5);
    folha(14, -22, 8, -32, '#5aa832', 0.4);
    linha(30, -40, 42, -48, CONT, 4);
    var giro = correndo ? t * 20 : 0;
    for (var s = -1; s <= 1; s += 2) {
      circ(s * 18, -11, 11, '#333', CONT, 2.5);
      circ(s * 18, -11, 4, '#999');
      linha(s * 18 + Math.cos(giro) * 9, -11 + Math.sin(giro) * 9, s * 18 - Math.cos(giro) * 9, -11 - Math.sin(giro) * 9, '#777', 2);
    }
    ctx.restore();
  }

  /* ---- solzinho ---- */
  /* ---- solzinho (2.1): amarelo-ouro, centro claro, olhinhos fechados e sorriso, raios
     arredondados girando devagar. Brilho, raios e rosto ficam guardados em três telinhas;
     a cada quadro são só três drawImage (o brilho pulsa pela escala). ---- */
  var SOL_R = 64, telasSol = null;
  function prepararSol() {
    function nova(tam, fn) {
      var c = document.createElement('canvas'); c.width = c.height = tam;
      var g = c.getContext('2d'), antes = ctx; ctx = g;
      g.translate(tam / 2, tam / 2);
      try { fn(); } finally { ctx = antes; }
      return c;
    }
    var R = SOL_R;
    telasSol = {
      brilho: nova(R * 4, function () {
        var g = ctx.createRadialGradient(0, 0, R * 0.5, 0, 0, R * 2);
        g.addColorStop(0, 'rgba(255,236,140,0.75)'); g.addColorStop(0.5, 'rgba(255,220,90,0.3)'); g.addColorStop(1, 'rgba(255,220,90,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * 2, 0, TAU); ctx.fill();
      }),
      raios: ARTE ? nova(R * 3.4, function () {
        // arte nova: raios de pincelada, alternando laranja e amarelo
        for (var i = 0; i < 12; i++) {
          var a = i / 12 * TAU, r0 = R * 1.02, r1 = R * (i % 2 ? 1.45 : 1.68);
          ARTE.pincelada(ctx, Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a + 0.12) * (r0 + r1) / 2, Math.sin(a + 0.12) * (r0 + r1) / 2, Math.cos(a) * r1, Math.sin(a) * r1, R * 0.32, i % 2 ? '#ffb31f' : '#f58a1f');
        }
      }) : nova(R * 3.2, function () {
        ctx.beginPath();
        for (var i = 0; i < 9; i++) {
          var a = i / 9 * TAU;
          var bx = Math.cos(a) * R * 1.22, by = Math.sin(a) * R * 1.22;
          ctx.moveTo(bx + Math.cos(a) * R * 0.32, by + Math.sin(a) * R * 0.32);
          ctx.arc(bx, by, R * 0.3, 0, TAU);
        }
        ctx.fillStyle = '#ffb627'; ctx.fill();
        ctx.lineWidth = R * 0.08; ctx.strokeStyle = '#e8890c'; ctx.stroke();
      }),
      corpo: ARTE ? nova(R * 2.4, function () {
        // arte nova: bolinha de guache com nanquim, olhos de jabuticaba e bochecha
        if (!arteIniciada) iniciarArte(ctx);
        var x = 0, y = 0, r = R, b0 = ARTE.boil; ARTE.boil = 0;
        ARTE.pintar(ctx, ARTE.bolha(x, y, r, r, 10, 0.04, 480), { cor: '#ffd93b', sombra: '#f2a01c', luz: '#fff7c2', s: 480, linha: Math.max(1.6, r * 0.11) });
        var e = r * 0.3;
        ctx.fillStyle = ARTE.TINTA;
        ctx.beginPath(); ctx.ellipse(x - e, y - r * 0.12, r * 0.08, r * 0.12, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x + e, y - r * 0.12, r * 0.08, r * 0.12, 0, 0, TAU); ctx.fill();
        ARTE.risco(ctx, [x - r * 0.25, y + r * 0.18, x, y + r * 0.34, x + r * 0.25, y + r * 0.18], Math.max(1.2, r * 0.09), ARTE.TINTA, 0.2, 481);
        ctx.globalAlpha = 0.5; ctx.fillStyle = '#f5865f';
        ctx.beginPath(); ctx.ellipse(x - r * 0.52, y + r * 0.15, r * 0.15, r * 0.09, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x + r * 0.52, y + r * 0.15, r * 0.15, r * 0.09, 0, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1; ARTE.boil = b0;
      }) : nova(R * 2.4, function () {
        circ(0, 0, R, '#ffc93c', '#e8890c', R * 0.09);
        circ(-R * 0.08, -R * 0.08, R * 0.72, '#ffe27a');
        circ(-R * 0.1, -R * 0.12, R * 0.42, '#fff3b8');
        // olhinhos fechados (felizes) e sorriso
        ctx.lineCap = 'round'; ctx.strokeStyle = '#8a4b00'; ctx.lineWidth = R * 0.09;
        ctx.beginPath(); ctx.arc(-R * 0.33, -R * 0.05, R * 0.15, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
        ctx.beginPath(); ctx.arc(R * 0.33, -R * 0.05, R * 0.15, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, R * 0.12, R * 0.3, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        circ(-R * 0.58, R * 0.2, R * 0.14, 'rgba(255,110,80,0.5)');
        circ(R * 0.58, R * 0.2, R * 0.14, 'rgba(255,110,80,0.5)');
        circ(-R * 0.5, -R * 0.52, R * 0.12, 'rgba(255,255,255,0.9)');
      })
    };
  }
  // r = raio do corpo; com os raios o sol tem ~2,9·r de diâmetro
  function desenharSol(x, y, r, t, alfa, destaque) {
    if (!telasSol) prepararSol();
    var k = r / SOL_R;
    ctx.save();
    ctx.globalAlpha *= alfa == null ? 1 : alfa;
    ctx.translate(x, y);
    var pul = RM ? 1 : 1 + Math.sin(t * 4) * 0.08;
    var b = telasSol.brilho, tb = b.width * k * (destaque ? 1.15 : 0.9) * pul;
    ctx.drawImage(b, -tb / 2, -tb / 2, tb, tb);
    ctx.save(); ctx.rotate(RM ? 0 : t * 0.5);
    var rr = telasSol.raios, tr = rr.width * k;
    ctx.drawImage(rr, -tr / 2, -tr / 2, tr, tr);
    ctx.restore();
    var cc = telasSol.corpo, tc = cc.width * k;
    ctx.drawImage(cc, -tc / 2, -tc / 2, tc, tc);
    ctx.restore();
  }

  function desenharTrofeu(t, prata) {
    sombra(0, 0, 50, 10);
    caixa(-44, -30, 88, 30, 6, '#6b3f1f', CONT, 3);
    caixa(-30, -46, 60, 18, 4, '#8a5a2b', CONT, 3);
    var metal = prata === 'bronze'
      ? gradL(-50, 0, 50, 0, ['#7a4416', '#e0a060', '#c07a38', '#f6c48c', '#8a5020'])
      : prata
      ? gradL(-50, 0, 50, 0, ['#7d8791', '#e9edf1', '#b6bec6', '#ffffff', '#8d96a0'])
      : gradL(-50, 0, 50, 0, ['#b8860b', '#ffe066', '#ffd23f', '#fff3b0', '#c9971a']);
    var bronze = prata === 'bronze', alca = bronze ? '#d89858' : prata ? '#cfd6dc' : '#ffd23f';
    caixa(-8, -80, 16, 36, 3, metal, CONT, 3);
    ctx.beginPath();
    ctx.moveTo(-50, -170); ctx.lineTo(50, -170); ctx.quadraticCurveTo(48, -92, 0, -82); ctx.quadraticCurveTo(-48, -92, -50, -170);
    ctx.closePath(); ctx.fillStyle = metal; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(-50, -140, 20, Math.PI * 0.5, Math.PI * 1.5); ctx.strokeStyle = CONT; ctx.lineWidth = 9; ctx.stroke();
    ctx.strokeStyle = alca; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(50, -140, 20, -Math.PI * 0.5, Math.PI * 0.5); ctx.strokeStyle = CONT; ctx.lineWidth = 9; ctx.stroke();
    ctx.strokeStyle = alca; ctx.lineWidth = 5; ctx.stroke();
    elip(0, -170, 50, 9, 0, bronze ? '#b0703a' : prata ? '#aab3bc' : '#e0b400', CONT, 3);
    caixa(-38, -134, 76, 16, 3, '#1e9b4b', CONT, 2);
    linha(-36, -126, 36, -126, '#ffd23f', 4);
    brilho(-26, -150, 6, 14, 0.2, 0.45);
    ctx.save(); ctx.translate(0, -104); ctx.rotate(RM ? 0 : Math.sin(t * 2) * 0.1);
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 6 : 13;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    texto(bronze ? 'BRONZE DO RIO' : prata ? 'PRATA DA CASA' : 'DEFENSOR DO BRASIL', 0, -15, 11, '#ffe14d', { fonte: FONTE, peso: '900' });
  }

  // placa de prêmio: o aviso sai do chefe configurado na fase seguinte à que dá a placa
  // (se o chefe de uma fase mudar, a placa acompanha sozinha)
  var NOME_NA_PLACA = { saciRedemoinho: ['O', 'SACI'], cuca: ['A', 'CUCA'], boiuna: ['A', 'BOIÚNA'], mapinguari: ['O', 'MAPINGUARI'], coronel: ['O', 'CORONEL'] };
  var memoPlaca = {};
  function chefeDaPlaca(premio) {
    if (premio in memoPlaca) return memoPlaca[premio];
    var achado = null;
    for (var cap = 1; cap <= 4 && !achado; cap++) {
      var lista = L.listaFases(cap) || [];
      for (var i = 0; i < lista.length; i++) {
        if (lista[i].premio !== premio) continue;
        var prox = lista[i + 1];
        achado = prox && prox.chefe ? prox.chefe : null;
        break;
      }
    }
    return (memoPlaca[premio] = achado);
  }
  function textoDaPlaca(premio) {
    // placa que não é aviso de chefe: o texto vem do próprio nome do prêmio ("Placa "Proibido Cimentar"")
    var def = L.PREMIOS[premio], aspas = def && /"([^"]+)"/.exec(def.nome);
    var chefe = chefeDaPlaca(premio);
    if (aspas && !/^Cuidado com/i.test(aspas[1])) {
      var pal = aspas[1].toUpperCase().split(' ');
      return { l1: pal[0], l2: pal.slice(1).join(' ') + '!', chefe: null };
    }
    if (!chefe) return { l1: 'CUIDADO', l2: 'COM O SACI!', chefe: 'saciRedemoinho' };
    var n = NOME_NA_PLACA[chefe] || ['', (L.INIMIGOS[chefe] ? L.INIMIGOS[chefe].nome : chefe).toUpperCase()];
    return { l1: 'CUIDADO', l2: 'COM ' + (n[0] ? n[0] + ' ' : '') + n[1] + '!', chefe: chefe };
  }
  function desenharPlaca(t, premio) {
    var info = textoDaPlaca(premio || 'placa');
    sombra(0, 0, 40, 8);
    var bal = RM ? 0 : Math.sin(t * 1.5) * 0.03;
    caixa(-7, -120, 14, 120, 3, gradL(-7, 0, 7, 0, ['#8a5a2b', '#6b4423']), CONT, 3);
    ctx.save(); ctx.translate(0, -118); ctx.rotate(bal);
    linha(-50, 0, -8, -20, CONT, 2); linha(50, 0, 8, -20, CONT, 2);
    caixa(-82, 0, 164, 84, 8, gradL(0, 0, 0, 84, ['#e2b97a', '#c4945a']), CONT, 3);
    for (var v = 0; v < 4; v++) linha(-78, 14 + v * 20, 78, 14 + v * 20, 'rgba(90,50,20,0.2)', 2);
    texto(info.l1, 0, 22, 24, '#b5121b', { contorno: '#fff4d6', lw: 4 });
    ctx.font = '20px ' + FONTE_TIT;
    var tam = Math.min(20, 20 * 148 / Math.max(1, ctx.measureText(info.l2).width));
    texto(info.l2, 0, 50, tam, '#b5121b', { contorno: '#fff4d6', lw: 4 });
    if (info.chefe && DESENHO_LENDA[info.chefe]) {
      // o próprio chefe, pequenininho, espiando no canto da placa
      var cx = caixaDoPersonagem(info.chefe), k = Math.min(48 / cx[3], 60 / cx[2]);
      ctx.save(); ctx.translate(60 - (cx[0] + cx[2] / 2) * k, 116 - (cx[1] + cx[3]) * k); ctx.scale(k, k);
      desenharLendaIcone(info.chefe, t, { estado: 'parado' }); ctx.restore();
    }
    ctx.restore();
  }

  function desenharMedalha(t) {
    var bal = RM ? 0 : Math.sin(t * 2) * 0.08;
    ctx.save(); ctx.rotate(bal);
    // fita verde e amarela
    ctx.beginPath(); ctx.moveTo(-34, -150); ctx.lineTo(-4, -60); ctx.lineTo(14, -66); ctx.lineTo(-14, -150); ctx.closePath();
    ctx.fillStyle = '#1e9b4b'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(34, -150); ctx.lineTo(4, -60); ctx.lineTo(-14, -66); ctx.lineTo(14, -150); ctx.closePath();
    ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.stroke();
    // medalha
    circ(0, -20, 50, gradR(-14, -36, 4, 54, ['#fff3b0', '#f2b807', '#a36c00']), CONT, 4);
    circ(0, -20, 38, null, 'rgba(120,70,0,0.6)', 3);
    // saco vazio no meio
    ctx.save(); ctx.translate(0, -16);
    elip(0, 4, 18, 20, 0, '#c9a26b', CONT, 2.5);
    caixa(-7, -20, 14, 8, 3, '#a47c4a', CONT, 2);
    linha(-8, 0, 8, 10, 'rgba(60,30,10,0.5)', 2); linha(8, 0, -8, 10, 'rgba(60,30,10,0.5)', 2);
    ctx.restore();
    if (!RM) { var b = (t * 1.3) % 2; if (b < 1) { ctx.save(); ctx.globalAlpha = 1 - b; estrela(-26 + b * 50, -50 + b * 20, 7, '#fff'); ctx.restore(); } }
    ctx.restore();
  }


  // +1 espaço de semente: uma carta nova brilhando com um "+1"
  function desenharCartaoEspaco(t) {
    var bal = RM ? 0 : Math.sin(t * 2) * 0.06;
    ctx.save(); ctx.rotate(bal);
    if (!RM) { for (var r = 0; r < 8; r++) { ctx.save(); ctx.rotate(r / 8 * TAU + t * 0.6); caixa(-4, -110, 8, 40, 4, 'rgba(255,225,77,0.45)'); ctx.restore(); } }
    caixa(-48, -64, 96, 118, 12, 'rgba(0,0,0,0.25)');
    caixa(-50, -70, 100, 118, 12, '#f6e7c1', CONT, 4);
    ctx.setLineDash([8, 7]);
    caixa(-38, -58, 76, 70, 9, 'rgba(168,216,255,0.6)', '#2d6bd6', 3);
    ctx.setLineDash([]);
    texto('+1', 0, -22, 46, '#1e9b4b', { contorno: '#fff', lw: 7 });
    texto('ESPAÇO', 0, 30, 20, '#3b2416', { fonte: FONTE, peso: '900' });
    ctx.restore();
  }

  // prêmio de qualquer tipo (planta, espaço, troféus, placa)
  function desenharPremioIcone(tipo, t, escalaPlanta) {
    var premioOrig = tipo;
    tipo = visualPremio(tipo);
    if (L.PLANTAS[tipo]) { ctx.save(); ctx.scale(escalaPlanta || 1, escalaPlanta || 1); desenharPlantaIcone(tipo, t); ctx.restore(); }
    else if (tipo === 'trofeu') { ctx.save(); ctx.scale(0.62, 0.62); ctx.translate(0, 40); desenharTrofeu(t, false); ctx.restore(); }
    else if (tipo === 'prata') { ctx.save(); ctx.scale(0.62, 0.62); ctx.translate(0, 40); desenharTrofeu(t, true); ctx.restore(); }
    else if (tipo === 'bronze') { ctx.save(); ctx.scale(0.62, 0.62); ctx.translate(0, 40); desenharTrofeu(t, 'bronze'); ctx.restore(); }
    else if (tipo === 'placa' || tipo === 'placaRio') { ctx.save(); ctx.scale(0.7, 0.7); ctx.translate(0, 30); desenharPlaca(t, premioOrig); ctx.restore(); }
    else if (tipo === 'espaco') { ctx.save(); ctx.scale(0.7, 0.7); ctx.translate(0, 20); desenharCartaoEspaco(t); ctx.restore(); }
    else if (tipo === 'mapaCoronel') { ctx.save(); ctx.scale(0.5, 0.5); ctx.translate(0, -90); desenharMapaCoronel(t); ctx.restore(); }
  }

  function cadeado(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.arc(0, -10, 14, Math.PI, TAU); ctx.strokeStyle = CONT; ctx.lineWidth = 10; ctx.stroke();
    ctx.strokeStyle = '#b8bec5'; ctx.lineWidth = 6; ctx.stroke();
    caixa(-22, -12, 44, 34, 6, gradL(0, -12, 0, 22, ['#ffd86b', '#d49b0c']), CONT, 3);
    circ(0, 2, 5, CONT);
    caixa(-2, 2, 4, 10, 1, CONT);
    ctx.restore();
  }

  function estrela(x, y, r, cor) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fillStyle = cor || '#ffd23f'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
  }

  /* ================= CENÁRIOS ================= */
  function ceu(h) {
    ctx.fillStyle = gradL(0, 0, 0, h, ['#1e88e5', '#4fb3ff', '#a8dcff']);
    ctx.fillRect(0, 0, W, h);
  }
  function ceuNoite(h, comLua) {
    ctx.fillStyle = gradL(0, 0, 0, h, ['#0b1026', '#1b2a5a', '#3b3f80']);
    ctx.fillRect(0, 0, W, h);
    for (var i = 0; i < 70; i++) {
      var x = pseudo(i + 500) * W, y = pseudo(i + 600) * h * 0.9;
      circ(x, y, 0.6 + pseudo(i + 700) * 1.4, 'rgba(255,255,230,' + (0.4 + pseudo(i + 800) * 0.6) + ')');
    }
    if (comLua !== false) {
      circ(1020, Math.min(56, h * 0.5), 46, gradR(1020, 56, 20, 70, ['rgba(255,250,210,0.45)', 'rgba(255,250,210,0)']));
      circ(1020, Math.min(56, h * 0.5), 30, gradR(1010, 46, 4, 32, ['#fffbe6', '#f3e7b3', '#d9c98a']), 'rgba(0,0,0,0.25)', 2);
      circ(1010, 50, 5, 'rgba(180,165,110,0.5)'); circ(1030, 66, 4, 'rgba(180,165,110,0.5)'); circ(1026, 44, 3, 'rgba(180,165,110,0.5)');
    }
  }
  function nuvem(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, TAU); ctx.arc(30, -12, 32, 0, TAU); ctx.arc(64, 0, 26, 0, TAU); ctx.arc(32, 10, 26, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  function muro(y, h, cor) {
    ctx.fillStyle = cor; ctx.fillRect(0, y, W, h);
    for (var i = 0; i < 380; i++) {
      var x = pseudo(i) * W, yy = y + 10 + pseudo(i + 400) * (h - 10);
      circ(x, yy, 1 + pseudo(i + 800) * 1.6, pseudo(i + 7) > 0.5 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.18)');
    }
    ctx.fillStyle = '#d9d2c3'; ctx.fillRect(0, y - 8, W, 12);
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(0, y + 4, W, 3);
  }
  function coqueiro(x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(-30, -150, 20, -300); ctx.lineTo(36, -298); ctx.quadraticCurveTo(-8, -150, 12, 0); ctx.closePath();
    ctx.fillStyle = gradL(-10, 0, 20, 0, ['#8a5a2b', '#b07a45', '#7a4b22']); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
    for (var a = 0; a < 14; a++) {
      var yy = -20 - a * 20, xx = -6 + Math.sin(a * 0.25) * 8 + a * 1.6;
      linha(xx - 10, yy, xx + 12, yy - 3, 'rgba(60,30,10,0.4)', 2);
    }
    ctx.translate(28, -300);
    var mov = RM ? 0 : Math.sin(t * 1.2) * 0.05;
    var angs = [-2.9, -2.4, -1.9, -1.2, -0.6, -0.15, 0.4, 3.4];
    for (var i = 0; i < angs.length; i++) {
      var ang = angs[i] + mov;
      ctx.save(); ctx.rotate(ang);
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(70, -30, 140, 20);
      ctx.quadraticCurveTo(70, -6, 0, 0);
      ctx.fillStyle = i % 2 ? '#2e9e44' : '#3cb556'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
      for (var k = 1; k < 9; k++) linha(k * 15, -12 + k * 2.4, k * 15 + 8, 4 + k * 2.6, '#1f7a32', 2);
      ctx.restore();
    }
    circ(-8, 14, 12, '#6b8e23', CONT, 2.5); circ(10, 18, 12, '#5a7d1c', CONT, 2.5); circ(2, 2, 12, '#7aa22c', CONT, 2.5);
    ctx.restore();
  }
  function varal(x0, x1, y, t) {
    linha(x0, y, x0, y + 260, '#7a4b22', 8);
    linha(x1, y, x1, y + 260, '#7a4b22', 8);
    ctx.beginPath(); ctx.moveTo(x0, y + 6); ctx.quadraticCurveTo((x0 + x1) / 2, y + 36, x1, y + 6);
    ctx.strokeStyle = '#eee'; ctx.lineWidth = 2; ctx.stroke();
    var roupas = [
      { f: 0.12, c: '#ffd23f', tipo: 'camisa' }, { f: 0.3, c: '#1e9b4b', tipo: 'short' },
      { f: 0.46, c: '#e63946', tipo: 'meia' }, { f: 0.58, c: '#2d6bd6', tipo: 'camisa' }, { f: 0.78, c: '#ff8fab', tipo: 'canga' }
    ];
    for (var i = 0; i < roupas.length; i++) {
      var r = roupas[i];
      var x = x0 + (x1 - x0) * r.f;
      var yy = y + 6 + 30 * 4 * r.f * (1 - r.f);
      ctx.save(); ctx.translate(x, yy); ctx.rotate(RM ? 0 : Math.sin(t * 1.8 + i) * 0.08);
      ctx.fillStyle = r.c; ctx.strokeStyle = CONT; ctx.lineWidth = 2.5;
      ctx.beginPath();
      if (r.tipo === 'camisa') {
        ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.lineTo(36, 18); ctx.lineTo(24, 24); ctx.lineTo(22, 60); ctx.lineTo(-22, 60); ctx.lineTo(-24, 24); ctx.lineTo(-36, 18);
      } else if (r.tipo === 'short') {
        ctx.moveTo(-22, 0); ctx.lineTo(22, 0); ctx.lineTo(26, 40); ctx.lineTo(4, 40); ctx.lineTo(0, 16); ctx.lineTo(-4, 40); ctx.lineTo(-26, 40);
      } else if (r.tipo === 'meia') {
        ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.lineTo(6, 30); ctx.lineTo(18, 38); ctx.lineTo(14, 46); ctx.lineTo(-6, 40);
      } else {
        ctx.moveTo(-30, 0); ctx.lineTo(30, 0); ctx.lineTo(28, 70); ctx.lineTo(-28, 70);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      if (r.tipo === 'canga') for (var k = 0; k < 4; k++) circ(-14 + k * 10, 20 + (k % 2) * 22, 5, 'rgba(255,255,255,0.6)');
      caixa(-3, -6, 6, 10, 2, '#c47c52');
      ctx.restore();
    }
  }
  function grama(y) {
    ctx.fillStyle = gradL(0, y, 0, H, ['#5cc13d', '#3e9a2a']);
    ctx.fillRect(0, y, W, H - y);
    for (var i = 0; i < 160; i++) {
      var x = pseudo(i + 3) * W, yy = y + pseudo(i + 9) * (H - y);
      linha(x, yy, x + 3, yy - 9, 'rgba(30,100,20,0.5)', 2);
    }
  }
  var CORES_BANDEIRA = ['#e63946', '#ffd23f', '#2d6bd6', '#2fa84f', '#ff8fab', '#ff9f1c'];
  function bandeirinhas(x0, x1, y, curva, t, n) {
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo((x0 + x1) / 2, y + curva * 2, x1, y);
    ctx.strokeStyle = '#3b2416'; ctx.lineWidth = 1.5; ctx.stroke();
    for (var i = 0; i < n; i++) {
      var f = (i + 0.5) / n;
      var bx = x0 + (x1 - x0) * f, by = y + curva * 4 * f * (1 - f);
      var bal = RM || t == null ? 0 : Math.sin(t * 2 + i) * 0.12;
      ctx.save(); ctx.translate(bx, by); ctx.rotate(bal);
      ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.lineTo(9, 18); ctx.lineTo(0, 12); ctx.lineTo(-9, 18); ctx.closePath();
      ctx.fillStyle = CORES_BANDEIRA[i % CORES_BANDEIRA.length]; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
    }
  }
  function fogueira(x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    circ(0, -30, 70, gradR(0, -30, 10, 74, ['rgba(255,170,60,0.4)', 'rgba(255,120,40,0)']));
    elip(0, 0, 40, 9, 0, 'rgba(0,0,0,0.3)');
    ctx.save(); ctx.rotate(0.35); caixa(-38, -7, 76, 14, 6, '#6b4423', CONT, 2.5); ctx.restore();
    ctx.save(); ctx.rotate(-0.35); caixa(-38, -7, 76, 14, 6, '#7a4b2a', CONT, 2.5); ctx.restore();
    chama(-12, -4, 46, 26, t, false);
    chama(12, -4, 40, 24, t + 1.3, false);
    chama(0, -6, 62, 30, t + 2.1, false);
    if (!RM) {
      for (var f = 0; f < 4; f++) {
        var k = (t * 0.8 + f / 4) % 1;
        circ(Math.sin(f * 7 + t) * 16, -50 - k * 70, 2.2 * (1 - k), 'rgba(255,220,120,' + (1 - k) + ')');
      }
    }
    ctx.restore();
  }

  /* fundo da fase (desenhado uma vez numa tela fora da vista) */
  function tipoCenario(estado) {
    return estado.modo === 'arraial' ? 'arraial' : (estado.cenario === 'noite' ? 'noite' : (estado.cenario === 'rio' ? 'rio' : (estado.cenario === 'floresta' ? 'floresta' : 'dia')));
  }
  function ceuTarde(h) {
    ctx.fillStyle = gradL(0, 0, 0, h, ['#ff9a5a', '#ffc46b', '#ffe3a3']);
    ctx.fillRect(0, 0, W, h);
    circ(1020, 70, 60, gradR(1020, 70, 10, 90, ['rgba(255,240,180,0.9)', 'rgba(255,200,120,0)']));
    circ(1020, 70, 34, '#fff1b8');
  }
  function barraquinha(x, y, cor, rotulo) {
    caixa(x, y, 120, 70, 6, '#f6e7c1', CONT, 3);
    for (var i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(x - 8 + i * 22.6, y); ctx.lineTo(x + 14.6 + i * 22.6, y); ctx.lineTo(x + 3 + i * 22.6, y + 18); ctx.closePath();
      ctx.fillStyle = i % 2 ? '#fff' : cor; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.5; ctx.stroke();
    }
    linha(x - 8, y, x + 128, y, CONT, 3);
    texto(rotulo, x + 60, y + 44, 15, '#7a2b10', { fonte: FONTE, peso: '900' });
  }
  /* ---- tocos secos (desenho guardado numa telinha) e vaga-lumes ---- */
  var telaToco = null, telaVagalume = null;
  function desenharTocos(e, t) {
    if (!e || !e.tocos || !e.tocos.length) return;
    var k = escalaReal();
    if (!telaToco || telaToco.kf !== k) {
      telaToco = telaFora(110, 90, k, function () {
        ctx.translate(55, 74);
        LIMPO++;
        elip(0, 2, 38, 9, 0, 'rgba(10,30,20,0.25)');
        // raízes
        for (var r = -1; r <= 1; r += 2) { ctx.beginPath(); ctx.moveTo(r * 18, -6); ctx.quadraticCurveTo(r * 32, -2, r * 36, 4); ctx.lineTo(r * 26, 4); ctx.closePath(); ctx.fillStyle = '#8a6440'; ctx.fill(); ctx.strokeStyle = escurecer('#8a6440'); ctx.lineWidth = 2.5; ctx.stroke(); }
        caixa(-24, -46, 48, 48, 10, '#9a7048', escurecer('#9a7048'), 3);
        linha(-10, -36, -12, -4, '#7a5434', 2.5); linha(8, -30, 10, -6, '#7a5434', 2.5);
        elip(0, -46, 24, 9, 0, '#d7b382', escurecer('#d7b382'), 3);
        ctx.beginPath(); ctx.ellipse(0, -46, 14, 5, 0, 0, TAU); ctx.strokeStyle = '#b08a5c'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, -46, 6, 2.5, 0, 0, TAU); ctx.stroke();
        // galhinho seco
        linha(14, -40, 30, -62, '#7a5434', 4); linha(24, -54, 34, -56, '#7a5434', 3);
        LIMPO--;
      });
      telaToco.kf = k;
    }
    for (var i = 0; i < e.tocos.length; i++) {
      var tc = e.tocos[i];
      ctx.drawImage(telaToco, px(tc.col + 0.5) - 55, pyPe(tc.linha) - 74, 110, 90);
    }
  }
  // até 20 vaga-lumes, cada um uma telinha de brilho já pronta
  function desenharVagalumes(t, largura) {
    if (!telaVagalume) {
      telaVagalume = telaFora(32, 32, 2, function () {
        var g = ctx.createRadialGradient(16, 16, 1, 16, 16, 16);
        g.addColorStop(0, 'rgba(255,255,190,1)'); g.addColorStop(0.25, 'rgba(230,255,120,0.8)'); g.addColorStop(1, 'rgba(200,255,90,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 32, 32);
      });
    }
    for (var i = 0; i < 20; i++) {
      var bx = pseudo(i + 900) * (largura || W), by = GY + 20 + pseudo(i + 950) * (H - GY - 40);
      var x = bx + (RM ? 0 : Math.sin(t * 0.7 + i * 1.7) * 30), y = by + (RM ? 0 : Math.sin(t * 1.1 + i) * 18);
      var a = RM ? 0.8 : 0.35 + 0.65 * Math.max(0, Math.sin(t * 2 + i * 2.3));
      ctx.globalAlpha = a;
      ctx.drawImage(telaVagalume, x - 10, y - 10, 20, 20);
    }
    ctx.globalAlpha = 1;
  }
  // fundos já montados (por cenário, linhas de grama e resolução): abrir de novo é instantâneo
  var fundosProntos = {};
  function montarFundo(estado) {
    var chaveF = tipoCenario(estado) + (estado.cenario === 'floresta' ? estado.fase : '') + '|' + estado.linhas.join('') + '|' + (estado.agua ? 'a' : '') + '|' + escalaReal();
    if (fundosProntos[chaveF]) return fundosProntos[chaveF];
    var cenF = tipoCenario(estado);
    return (fundosProntos[chaveF] = alargar(montarFundoNovo(estado), true, false, function () { casaDaMargem(cenF, estado); }));
  }
  function montarFundoNovo(estado) {
    usarGrade(estado);
    var c = marcar(document.createElement('canvas'));
    // na resolução real da tela (até 2×), para o fundo não ficar borrado
    var kf = Math.max(1, Math.min(2, Math.round(dpr * escala * 4) / 4));
    c.width = Math.round(W * kf); c.height = Math.round(H * kf);
    c.kf = kf;
    var real = ctx;
    ctx = c.getContext('2d');
    ctx.scale(kf, kf);
    var cen = tipoCenario(estado);
    if (cen === 'rio') { fundoBeiraRio(estado); ctx = real; return c; }
    if (cen === 'floresta') { fundoFloresta(estado); ctx = real; return c; }
    var noite = false, tarde = cen === 'arraial', jardimNoite = cen === 'noite';
    if (tarde) ceuTarde(110);
    else if (jardimNoite) ceuNoite(110, false);
    else { ceu(110); nuvem(250, 30, 0.6); nuvem(700, 20, 0.5); }
    muro(40, 72, tarde ? '#e9b26a' : (jardimNoite ? '#7b7aa8' : '#f4c95d'));
    if (tarde) {
      barraquinha(330, 26, '#e63946', 'Pamonha');
      barraquinha(700, 30, '#2d6bd6', 'Quentão');
      bandeirinhas(150, 650, 36, 14, null, 22);
      bandeirinhas(620, 1140, 40, 12, null, 22);
      bandeirinhas(40, 420, 64, 10, null, 16);
    } else if (jardimNoite) {
      // noite: cores próprias (sem camada escura por cima), coqueiro e lanterna na varanda
      coqueiro(1150, 100, 0.42, 0);
      for (var ja = 0; ja < 3; ja++) {
        var jx = 300 + ja * 260;
        caixa(jx - 22, 58, 44, 34, 5, '#ffd86b', '#8a6a2a', 3);
        linha(jx, 58, jx, 92, '#8a6a2a', 2.5); linha(jx - 22, 75, jx + 22, 75, '#8a6a2a', 2.5);
      }
    } else {
      // varal e coqueiro do quintal (parados: o fundo é desenhado uma vez só)
      varal(560, 900, 36, 0);
      coqueiro(1150, 100, 0.42, 0);
    }
    ctx.fillStyle = tarde ? '#d98f86' : (jardimNoite ? '#9a86b8' : '#f1a7a7'); ctx.fillRect(0, GY - 2, 46, H);
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(40, GY - 2, 6, H);
    caixa(8, 250, 26, 160, 4, '#7a4b22', CONT, 3);
    circ(28, 330, 3, '#ffd23f');
    for (var ty = GY; ty < H; ty += 34) {
      for (var tx = 46; tx < GX; tx += 34) {
        var par = ((tx - 46) / 34 + (ty - GY) / 34) % 2 === 0;
        ctx.fillStyle = par ? '#e9dcc5' : '#c75b39'; ctx.fillRect(tx, ty, 34, 34);
        circ(tx + 17, ty + 17, 8, par ? '#2a6f97' : '#f2e3c6');
        circ(tx + 17, ty + 17, 3, par ? '#f2e3c6' : '#2a6f97');
      }
    }
    for (var l = 0; l < NLIN; l++) {
      var y = GY + l * CH;
      if (estado.linhas[l]) {
        for (var col = 0; col < L.COLUNAS; col++) {
          ctx.fillStyle = jardimNoite ? ((col + l) % 2 ? '#2f8a5a' : '#287a50') : ((col + l) % 2 ? '#5dbb3f' : '#4fab33');
          ladrilho(GX + col * CW, y, CW, CH, l * 16 + col);
        }
        for (var g = 0; g < 70; g++) {
          var gx = GX + pseudo(l * 100 + g) * CW * 9, gy = y + 6 + pseudo(l * 100 + g + 50) * (CH - 10);
          linha(gx, gy, gx + 2, gy - 7, jardimNoite ? 'rgba(10,50,40,0.4)' : 'rgba(25,90,15,0.35)', 2);
        }
        if (jardimNoite) for (var fl = 0; fl < 4; fl++) {
          var flx = GX + pseudo(l * 40 + fl) * CW * 9, fly = y + 14 + pseudo(l * 40 + fl + 9) * (CH - 24);
          circ(flx, fly, 2.2, '#e9e3ff'); circ(flx + 3, fly + 1, 1.6, '#cfc6ff');
        }
      } else {
        ctx.fillStyle = '#a06f3f'; ctx.fillRect(GX, y, CW * 9, CH);
        for (var t = 0; t < 60; t++) {
          var dx = GX + pseudo(l * 300 + t) * CW * 9, dy = y + 8 + pseudo(l * 300 + t + 70) * (CH - 16);
          elip(dx, dy, 4 + pseudo(t + l) * 6, 2.5 + pseudo(t + 3) * 2, 0, t % 3 ? 'rgba(80,45,15,0.35)' : 'rgba(255,220,170,0.25)');
        }
        for (var m = 0; m < 6; m++) {
          var mx = GX + 60 + pseudo(l * 17 + m) * CW * 8, my = y + 30 + pseudo(l * 23 + m) * 60;
          linha(mx, my, mx - 5, my - 12, '#8c9b3a', 2); linha(mx, my, mx + 4, my - 11, '#8c9b3a', 2);
        }
      }
      ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(GX, y + CH - 3, CW * 9, 3);
    }
    var yb = GY + CH * NLIN;
    ctx.fillStyle = jardimNoite ? '#4a3a3a' : '#6b4a2a'; ctx.fillRect(GX, yb, CW * 9, H - yb);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(GX, yb, CW * 9, 3);
    ctx.fillStyle = jardimNoite ? '#c9c6d8' : '#f3efe6'; ctx.fillRect(GX + CW * 9, GY, W - GX - CW * 9, H - GY);
    ctx.fillStyle = jardimNoite ? '#2a2a3a' : '#222';
    for (var yy = GY; yy < H; yy += 4) {
      var off = Math.sin(yy / 22) * 14;
      ctx.fillRect(GX + CW * 9 + 18 + off, yy, 16, 4);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(GX + CW * 9, GY, 4, H - GY);
    if (tarde) {
      // luz de fim de tarde
      ctx.fillStyle = 'rgba(255,140,60,0.12)'; ctx.fillRect(0, GY - 6, W, H);
      bandeirinhas(GX - 30, GX + CW * 4.5, GY - 4, 10, null, 18);
      bandeirinhas(GX + CW * 4.5, GX + CW * 9 + 40, GY - 4, 10, null, 18);
    }
    if (noite) {
      // tudo um pouco mais escuro e azulado, com a luz quente da fogueira na direita
      ctx.fillStyle = 'rgba(12,20,75,0.42)'; ctx.fillRect(0, GY - 6, W, H);
      ctx.fillStyle = gradR(GX + CW * 4.5, GY + CH * 2.5, 200, 760, ['rgba(0,0,0,0)', 'rgba(0,0,30,0.35)']);
      ctx.fillRect(0, GY - 6, W, H);
      if (cen === 'festa') {
        ctx.fillStyle = gradR(1172, 520, 20, 420, ['rgba(255,160,60,0.3)', 'rgba(255,160,60,0)']);
        ctx.fillRect(700, GY, 500, H);
        bandeirinhas(GX - 30, GX + CW * 4.5, GY - 4, 10, null, 18);
        bandeirinhas(GX + CW * 4.5, GX + CW * 9 + 40, GY - 4, 10, null, 18);
      } else {
        circ(1172, GY + 60, 26, gradR(1172, GY + 60, 8, 40, ['rgba(255,250,210,0.5)', 'rgba(255,250,210,0)']));
        circ(1172, GY + 60, 18, gradR(1166, GY + 54, 3, 20, ['#fffbe6', '#f3e7b3', '#d9c98a']), 'rgba(0,0,0,0.25)', 2);
      }
    }
    ctx = real;
    return c;
  }

  /* ---- arte nova: casa do gramado pintada à mão. A cor (fillStyle já escolhido) vai num
     quadrado de bordas tremidas que passa um pouco da casa (a costura fica ondulada), com
     duas pinceladas secas por dentro, uma clara e uma escura. ---- */
  function ladrilho(x, y, w, h, sd) {
    if (!GUACHE) { ctx.fillRect(x, y, w, h); return; }
    var e = 3, pts = [], i, n = 5;
    var cantos = [[x - e, y - e], [x + w + e, y - e], [x + w + e, y + h + e], [x - e, y + h + e]];
    for (var c = 0; c < 4; c++) {
      var a = cantos[c], b = cantos[(c + 1) % 4];
      for (i = 0; i < n; i++) {
        var f = i / n, j = i === 0 ? 0 : (semente(sd, c * 7 + i) * 2 - 1) * 2.6;
        var nx = c % 2 ? 1 : 0, ny = c % 2 ? 0 : 1;
        pts.push([a[0] + (b[0] - a[0]) * f + nx * j, a[1] + (b[1] - a[1]) * f + ny * j]);
      }
    }
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (i = 1; i <= pts.length; i++) {
      var p0 = pts[i - 1], p1 = pts[i % pts.length];
      ctx.quadraticCurveTo(p0[0], p0[1], (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2);
    }
    ctx.closePath(); ctx.fill();
    ctx.save(); ctx.lineCap = 'round';
    for (var k = 0; k < 2; k++) {
      var sx = x + 14 + semente(sd, 40 + k) * (w - 50), sy = y + 16 + semente(sd, 50 + k) * (h - 32), cmp = 26 + semente(sd, 60 + k) * 30;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + cmp / 2, sy - 4 + semente(sd, 70 + k) * 8, sx + cmp, sy + 2);
      ctx.strokeStyle = k ? 'rgba(20,50,10,0.07)' : 'rgba(255,255,220,0.09)'; ctx.lineWidth = 9 + semente(sd, 80 + k) * 8; ctx.stroke();
    }
    ctx.restore();
  }

  /* ---- tela larga: a casa que as lendas querem alcançar continua na margem esquerda (x < 0).
     A faixa 0..46 é a fachada (com a porta); dali para a esquerda vêm parede, janelas e telhado.
     Os carrinhos (x ≈ 50..130) ficam sempre livres, na frente da casa. ---- */
  function casaDaMargem(cen, estado) {
    var M = MARGEM, topo = GY - 2;
    var madeira = cen === 'floresta' || cen === 'rio';
    var noite = cen === 'noite', tarde = cen === 'arraial';
    var cor = madeira ? '#a7713f' : (tarde ? '#d98f86' : (noite ? '#9a86b8' : '#f1a7a7'));
    if (cen === 'rio') {
      ctx.fillStyle = '#8a6438'; ctx.fillRect(-M, topo, M, H);
      ctx.fillStyle = '#3f9a8a'; ctx.fillRect(-M, GY + CH * 2, M, CH * 2);
      casinhaPalafita(-164, GY + CH * 1.3, 128, CH * 2.4);
      // trapiche de tábuas na fachada (onde ficava a casinha)
      for (var tr = 0; tr < 2; tr++) {
        var ty0 = GY + tr * CH * 4, ty1 = ty0 + CH * 2;
        caixa(2, ty0 + 6, 34, ty1 - ty0 - 12, 4, '#9a6a3a', escurecer('#9a6a3a'), 2.5);
        for (var tb = 1; tb < 6; tb++) linha(5, ty0 + 6 + tb * (ty1 - ty0 - 12) / 6, 33, ty0 + 6 + tb * (ty1 - ty0 - 12) / 6, 'rgba(70,40,15,0.45)', 2);
      }
      for (var es = 0; es < 3; es++) caixa(6 + es * 12, GY + CH * 2, 6, CH * 2, 2, '#6a4a2a', escurecer('#6a4a2a'), 1.5);
      return;
    }
    if (cen === 'floresta') { ctx.fillStyle = '#7a5530'; ctx.fillRect(-M, topo, M + GX, H); }
    // parede da casa (da margem até a fachada)
    ctx.fillStyle = cor; ctx.fillRect(-M, topo, M + 46, H);
    if (madeira) for (var i = 0; i < 22; i++) linha(-M, topo + 18 + i * 28, 44, topo + 18 + i * 28, 'rgba(70,40,15,0.4)', 2);
    else {
      // barrado azul embaixo, como nas casas do interior
      ctx.fillStyle = noite ? '#4a5a9a' : '#3f7fc0'; ctx.fillRect(-M, H - 46, M + 46, 46);
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-M, H - 46, M + 46, 4);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(40, topo, 6, H);
    // porta na fachada
    caixa(8, 250, 26, 160, 4, madeira ? '#6b3f1f' : '#7a4b22', CONT, 3);
    circ(28, 330, 3, '#ffd23f');
    // janelas (com luz acesa de noite)
    var vidro = noite ? '#ffe27a' : (madeira ? '#ffe9a8' : '#bfe6ff'), folhaJ = madeira ? '#6b3f1f' : (tarde ? '#2d6bd6' : '#2e8b57');
    for (var j = 0; j < 2; j++) {
      var jx = -112 - j * 150, jy = GY + 90;
      if (noite) circ(jx + 30, jy + 42, 70, gradR(jx + 30, jy + 42, 10, 80, ['rgba(255,230,130,0.35)', 'rgba(255,230,130,0)']));
      caixa(jx, jy, 60, 84, 4, vidro, CONT, 3);
      linha(jx + 30, jy, jx + 30, jy + 84, CONT, 2.5); linha(jx, jy + 42, jx + 60, jy + 42, CONT, 2.5);
      caixa(jx - 24, jy - 2, 22, 88, 3, folhaJ, CONT, 2.5); caixa(jx + 62, jy - 2, 22, 88, 3, folhaJ, CONT, 2.5);
      caixa(jx - 8, jy + 84, 76, 10, 3, madeira ? '#8a5a2e' : '#f3efe6', CONT, 2.5);
      // vaso de flor na janela
      caixa(jx + 14, jy + 70, 32, 16, 4, '#c75b39', CONT, 2);
      circ(jx + 22, jy + 66, 7, tarde ? '#ffd23f' : '#e63946', CONT, 2); circ(jx + 38, jy + 64, 7, '#ff8fb1', CONT, 2);
    }
    // vasos no chão, encostados na parede
    for (var v = 0; v < 2; v++) {
      var vx = -60 - v * 170, vy = H - 52;
      caixa(vx - 18, vy - 30, 36, 32, 6, '#c75b39', CONT, 2.5);
      folha(vx, vy - 28, vx - 22, vy - 66, '#3f9a3a', 0.4); folha(vx, vy - 28, vx + 20, vy - 70, '#4fab33', 0.4); folha(vx, vy - 28, vx + 2, vy - 80, '#3f9a3a', 0.35);
    }
    // telhado: beiral de telhas por cima da parede
    var ty = topo - 40;
    ctx.beginPath(); ctx.moveTo(-M, ty - 14); ctx.lineTo(58, ty + 4); ctx.lineTo(58, topo + 10); ctx.lineTo(-M, topo + 10); ctx.closePath();
    ctx.fillStyle = madeira ? '#d8b25a' : '#c75b39'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
    for (var tl = 0; tl < 15; tl++) {
      var tx = -M + 6 + tl * 24;
      if (madeira) linha(tx, ty - 8, tx + 8, topo + 8, 'rgba(120,80,20,0.4)', 2);
      else { ctx.beginPath(); ctx.arc(tx + 12, topo + 10, 12, Math.PI, 0); ctx.fillStyle = '#b04a2c'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke(); }
    }
    if (tarde) bandeirinhas(-M, 58, topo + 16, 8, null, 16);
  }

  // Capítulo 3: margens de terra com mato (caminhos 0–1 e 4–5), o rio no meio (2–3) e a casinha de palafita.
  // A água do rio é desenhada por cima, a cada quadro, com 4 quadros prontos (ver desenharAguaRio).
  function fundoBeiraRio(estado) {
    fundoDoRio();
    var xFim = GX + CW * L.COLUNAS;
    // barranco à esquerda (onde ficava a casa) e casinha de palafita
    ctx.fillStyle = '#8a6438'; ctx.fillRect(0, GY - 2, GX, H);
    ctx.fillStyle = '#3f9a8a'; ctx.fillRect(0, GY + CH * 2, GX, CH * 2);
    for (var l = 0; l < NLIN; l++) {
      var y = GY + l * CH;
      if (estado.agua && estado.agua[l]) {
        ctx.fillStyle = '#3a9a8e'; ctx.fillRect(GX, y, CW * L.COLUNAS, CH);
        continue;
      }
      for (var col = 0; col < L.COLUNAS; col++) {
        ctx.fillStyle = (col + l) % 2 ? '#7cb84a' : '#6eaa40';
        ladrilho(GX + col * CW, y, CW, CH, l * 16 + col);
      }
      for (var g = 0; g < 60; g++) {
        var gx = GX + pseudo(l * 100 + g) * CW * 9, gy = y + 6 + pseudo(l * 100 + g + 50) * (CH - 10);
        linha(gx, gy, gx + 2, gy - 7, 'rgba(40,90,15,0.35)', 2);
      }
      // barranco de terra na beira do rio
      var beira = l === 1 ? y + CH - 10 : (l === 4 ? y : -1);
      if (beira >= 0) {
        ctx.fillStyle = '#9a6a3a'; ctx.fillRect(GX - 40, beira, CW * 9 + 40, 10);
        for (var p = 0; p < 30; p++) elip(GX + pseudo(l * 9 + p) * CW * 9, beira + 5, 6, 2.5, 0, 'rgba(70,40,15,0.35)');
      }
      // moitinhas
      for (var mt = 0; mt < 5; mt++) {
        var mx = GX + 40 + pseudo(l * 31 + mt) * CW * 8.4, my = y + 18 + pseudo(l * 13 + mt) * (CH - 36);
        for (var fo = -2; fo <= 2; fo++) linha(mx, my, mx + fo * 5, my - 12 + Math.abs(fo) * 2, '#4c8a2e', 2.5);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(GX, y + CH - 3, CW * 9, 3);
    }
    // a margem continua à direita (por onde as lendas chegam)
    ctx.fillStyle = '#7cb84a'; ctx.fillRect(xFim, GY, W - xFim, CH * 2);
    ctx.fillRect(xFim, GY + CH * 4, W - xFim, H);
    ctx.fillStyle = '#3a9a8e'; ctx.fillRect(xFim, GY + CH * 2, W - xFim, CH * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(xFim, GY, 4, H - GY);
    var yb = GY + CH * NLIN;
    if (yb < H) { ctx.fillStyle = '#6b4a2a'; ctx.fillRect(0, yb, W, H - yb); }
  }
  // água do rio animada: 4 quadros prontos em ciclo (sem desenhar vetor por quadro)
  function desenharAguaRio(e, t) {
    if (!e.agua) return;
    var l0 = e.agua.indexOf(true);
    if (l0 < 0) return;
    var w = CW * L.COLUNAS + GX, h = CH * 2;
    var qs = quadrosDaAgua(w, h, escalaReal());
    var q = RM ? 0 : Math.floor(t * 4) % 4;
    ctx.drawImage(qs[q], 0, GY + l0 * CH, w, h);
    ctx.drawImage(qs[(q + 2) % 4], W - (W - GX - CW * L.COLUNAS), GY + l0 * CH, W - GX - CW * L.COLUNAS, h);
    // casinha de palafita por cima da água
    if (!telaCasinha || telaCasinha.kf !== escalaReal()) {
      telaCasinha = telaFora(GX, CH * 3, escalaReal(), function () { casinhaPalafita(8, CH * 0.3, GX - 22, CH * 2.4); });
      telaCasinha.kf = escalaReal();
    }
    // na margem (tela larga): a água continua e a casinha de palafita fica lá, fora do caminho dos barcos
    if (extE > 0) {
      ctx.drawImage(qs[(q + 1) % 4], -w, GY + l0 * CH, w, h);
      ctx.drawImage(telaCasinha, -172, GY + CH, GX, CH * 3);
    }
  }
  var telaCasinha = null;
  // cheia: água subindo nas colunas 4–8 dos caminhos 1 e 4 (1,5 s para subir e para baixar)
  function desenharCheia(e) {
    var ch = e.cheia;
    if (!ch) return;
    var k = Math.max(0, Math.min(1, (e.tempo - ch.mudou) / 1.5));
    var nivel = ch.alagado ? k : 1 - k;
    if (nivel <= 0) return;
    var c0 = L.CHEIA_COLS[0], nc = L.CHEIA_COLS[1] - c0 + 1;
    var tela = aguaDaCheia(CW * nc, CH, escalaReal());
    ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * nivel;
    for (var i = 0; i < L.CHEIA_LINHAS.length; i++) {
      var l = L.CHEIA_LINHAS[i], hh = CH * nivel;
      ctx.drawImage(tela, GX + c0 * CW, GY + l * CH + (CH - hh), CW * nc, hh);
    }
    ctx.restore();
  }
  // capim alto: um tufo pronto por casa; só balança onde tem lenda escondida
  function desenharCapimLinha(e, l, t) {
    if (!e.capim) return;
    var tufos = tufosDeCapim(escalaReal());
    for (var c = 5; c < L.COLUNAS; c++) {
      if (!L.capimEm(e, l, c)) continue;
      var q = 1;
      if (!RM) for (var i = 0; i < e.inimigos.length; i++) {
        var en = e.inimigos[i];
        if (en.linha === l && Math.floor(en.x) === c && L.escondida(e, en)) { q = [0, 1, 2, 1][Math.floor(t * 6 + c) % 4]; break; }
      }
      var hc = CH * 0.95;
      ctx.drawImage(tufos[q], GX + c * CW - 5, GY + l * CH + CH - hc * 1.02, CW + 10, hc);
    }
  }

  /* ================= CONVERSÃO DE COORDENADAS ================= */
  function px(x) { return GX + x * CW; }
  function pyPe(linhaV) { return GY + linhaV * CH + CH * 0.84; }
  function casaDoPonto(x, y) {
    usarGrade(ui.estado);
    if (x < GX || x >= GX + CW * L.COLUNAS || y < GY || y >= GY + CH * NLIN) return null;
    return { col: Math.floor((x - GX) / CW), linha: Math.floor((y - GY) / CH) };
  }
  function posSol(s) { return { x: px(s.x), y: GY + s.y * CH }; }

  /* ================= FALAS DO SAMULOUCO ================= */
  var FALAS = window.Falas; // src/falas.js

  function abrirDialogo(falas, fim) {
    ui.dialogo = { falas: falas, i: 0, chars: 0, fim: fim, ultimoBla: 0 };
  }
  function avancarDialogo() {
    var d = ui.dialogo;
    if (!d) return;
    var atual = d.falas[d.i].texto;
    if (d.chars < atual.length) { d.chars = atual.length; return; }
    Som.tocar('clique');
    d.i++;
    d.chars = 0;
    if (d.i >= d.falas.length) {
      ui.dialogo = null;
      if (d.fim) d.fim();
    }
  }
  function atualizarDialogo(dt) {
    var d = ui.dialogo;
    if (!d) return;
    var atual = d.falas[d.i].texto;
    if (d.chars < atual.length) {
      var antes = Math.floor(d.chars);
      d.chars = Math.min(atual.length, d.chars + dt * (RM ? 90 : 38));
      var depois = Math.floor(d.chars);
      if (Math.floor(depois / 3) > Math.floor(antes / 3) && atual[depois - 1] !== ' ') Som.tocar(d.falas[d.i].audio ? 'blaCoronel' : 'bla');
    }
  }

  /* ================= FLUXO ================= */
  function irPara(tela) {
    ui.tela = tela;
    ui.pausado = false;
    ui.selecao = null;
    ui.dialogo = null;
  }

  function limparEfeitos() {
    ui.particulas = []; ui.baloes = []; ui.pegadas = []; ui.aneis = []; ui.voos = [];
    ui.fantasmas = []; ui.fogos = []; ui.fx = []; ui.textos = []; ui.itens = [];
    ui.pacote = null; ui.premio = null; ui.derrota = 0; ui.aviso = 0; ui.tremor = 0; ui.textoInicio = 0;
    ui.avisoOnda = null; ui.musicaT = 0; ui.chefeFalou = false; ui.vento = 0;
    ui.pitaco = null; ui.pitacoVistos = {}; ui.pitacoT = 35 + Math.random() * 20;
  }

  /* ---- pitacos do SamuLouco: balãozinho no canto, sem pausar o jogo ---- */
  var PITACO_DUR = 5.5, pitacosUsados = {};
  function sortearFala(lista, chave) {
    // não repete a mesma fala até ter usado todas da lista
    var usados = pitacosUsados[chave] || (pitacosUsados[chave] = []);
    if (usados.length >= lista.length) usados.length = 0;
    var livres = [];
    for (var i = 0; i < lista.length; i++) if (usados.indexOf(i) < 0) livres.push(i);
    var esc = livres[Math.floor(Math.random() * livres.length)];
    usados.push(esc);
    return lista[esc];
  }
  // os pitacos do canto da tela atrapalhavam: ficam desligados (as falas continuam em falas.js)
  var PITACOS = false;
  function mostrarPitaco(chave) {
    if (!PITACOS) return false;
    var P = FALAS.pitacos;
    // cada capítulo pode ter os próprios pitacos; os gerais valem para o resto
    var PC = ui.estado && ui.estado.capitulo === 4 ? FALAS.floresta.pitacos : (ui.estado && ui.estado.capitulo === 3 ? FALAS.rio.pitacos : null);
    if (PC && PC[chave]) P = PC;
    if (!P || !P[chave] || ui.pitaco) return false;
    var txt = sortearFala(P[chave], chave);
    var k = escalaReal(), fonte = '800 17px ' + FONTE;
    var linhas = quebrarTexto(txt, 400, fonte);
    var largura = 0;
    ctx.font = fonte;
    for (var i = 0; i < linhas.length; i++) largura = Math.max(largura, ctx.measureText(linhas[i]).width);
    var bw = Math.ceil(largura) + 36, bh = linhas.length * 22 + 22;
    // o balão é desenhado uma vez só numa telinha guardada
    var tela = telaFora(bw + 14, bh + 8, k, function () {
      caixa(14, 2, bw, bh, 14, '#fffaf0', '#4a2f22', 3);
      ctx.beginPath(); ctx.moveTo(16, bh - 22); ctx.lineTo(2, bh - 8); ctx.lineTo(18, bh - 10); ctx.closePath();
      ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.strokeStyle = '#4a2f22'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#fffaf0'; ctx.fillRect(15, bh - 22, 5, 13);
      ctx.font = fonte; ctx.fillStyle = '#3b2416'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      for (var j = 0; j < linhas.length; j++) ctx.fillText(linhas[j], 32, 2 + 22 + j * 22);
    });
    ui.pitaco = { tela: tela, w: bw + 14, h: bh + 8, t: 0, dur: PITACO_DUR + linhas.length * 0.6 };
    return true;
  }
  // rostinho do SamuLouco no medalhão (o mesmo desenho dele, só menor), com a boca aberta e fechada
  var rostoSamu = {};
  function telaRostoSamu(falando) {
    var k = escalaReal(), ch = (falando ? 1 : 0) + '|' + k;
    return rostoSamu[ch] || (rostoSamu[ch] = telaFora(104, 104, k, function () {
      circ(52, 52, 48, '#ffd23f', '#4a2f22', 3.5);
      ctx.save(); ctx.beginPath(); ctx.arc(52, 52, 45, 0, TAU); ctx.clip();
      circ(52, 52, 45, '#7fd0ff');
      ctx.translate(52, 52 + 192 * 0.92); ctx.scale(0.92, 0.92);
      desenharSamuLouco(falando ? 0.07 : 0, falando);
      ctx.restore();
    }));
  }
  function atualizarPitaco(dt, e) {
    if (ui.pitaco) {
      ui.pitaco.t += dt;
      if (ui.pitaco.t >= ui.pitaco.dur) ui.pitaco = null;
      return;
    }
    if (!PITACOS || !e || e.status !== 'jogando' || ui.dialogo || ui.prepara > 0) return;
    ui.pitacoT -= dt;
    if (ui.pitacoT <= 0) { mostrarPitaco('geral'); ui.pitacoT = 45 + Math.random() * 30; }
  }
  function desenharPitaco(t) {
    var p = ui.pitaco;
    if (!p) return;
    var ent = Math.min(1, p.t / 0.25), sai = Math.min(1, (p.dur - p.t) / 0.3);
    var a = Math.max(0, Math.min(ent, sai));
    ctx.save(); ctx.globalAlpha = a;
    var dy = RM ? 0 : (1 - ent) * 30;
    var cx = 8, cy = H - 112 + dy;
    var falando = p.t < p.dur - 0.8 && (RM || Math.sin(t * 18) > 0);
    ctx.drawImage(telaRostoSamu(falando), cx, cy, 104, 104);
    ctx.drawImage(p.tela, cx + 100, cy + 52 - p.h + 30, p.w, p.h);
    ctx.restore();
  }

  function iniciarFase(n, sementes) {
    irPara('jogo');
    var opcoes = { semente: (Date.now() & 0x7fffffff) || 1 };
    if (sementes && sementes.length) opcoes.sementes = sementes.slice();
    opcoes.progresso = ui.progresso;
    opcoes.capitulo = n === 'arraial' ? 1 : capAtual();
    ui.estado = L.criarEstado(n, opcoes);
    ui.fundo = montarFundo(ui.estado);
    ui.rua = montarRua(tipoCenario(ui.estado)); ui.cam = 0;
    limparEfeitos();
    prepararPoses(ui.estado, n);
    prepararPlantas(ui.estado);
    abrirDialogo(falasDaFase(n, opcoes.capitulo), function () { ui.prepara = RM ? 0.9 : 1.5; Som.tocar('preparaPlanta'); });
  }

  /* ---- capítulo atual ---- */
  function capAtual() { return ui.cap || 1; }
  function pcAtual() { return L.progCap(ui.progresso, capAtual()); }
  function faseInfo(n, cap) { return L.faseDe(n, cap || capAtual()); }
  function falasDaFase(n, cap) {
    if (n === 'arraial') return FALAS.arraial;
    if (cap === 2) {
      // 2.3: a Dama-da-Noite já vem na fase 1, as plantas do dia dormem, a Cabaça e a Arruda Siamesa são prêmios
      var N = FALAS.noite, N2 = FALAS.noite22;
      if (n === 1) return N.inicio.concat([N[1][0], N[2][1]], N2.dormem);
      if (n === 2) return N2.cabaca.concat([N[2][0]]);
      if (n === 3) return N2.siamesa.concat(N[3]);
      return N[n];
    }
    if (cap === 4) {
      // antes das fases 1, 4, 7 e 10 chega um "áudio" do Coronel
      var Fl = FALAS.floresta, lista = [];
      if (Fl.audios[n]) lista.push({ audio: true, texto: Fl.audios[n].texto, duracao: Fl.audios[n].duracao });
      if (n === 1) lista = lista.concat(Fl.inicio);
      return lista.concat(Fl[n] || []);
    }
    if (cap === 3) {
      var R = FALAS.rio;
      if (n === 1) return R.inicio.concat(R[1]);
      return R[n];
    }
    return FALAS[n];
  }
  var VISUAL_PREMIO = { espaco2: 'espaco', prataNoite: 'prata', placaCuca: 'placa', trofeuNoite: 'trofeu',
    espaco3: 'espaco', bronzeRio: 'bronze', prataRio: 'prata', placaBoiuna: 'placaRio', trofeuRio: 'trofeu',
    espaco4: 'espaco', bronzeFloresta: 'bronze', placaFloresta: 'placa', prataFloresta: 'prata', trofeuFloresta: 'trofeu' };
  function visualPremio(tipo) { return VISUAL_PREMIO[tipo] || tipo; }

  /* ================= ABERTURA COM CÂMERA + ESCOLHA DE SEMENTES =================
     O mundo é mais largo que a tela: o jardim (0..W) e a rua à direita (W..W+RUA_W).
     A câmera começa na rua, com as lendas da fase paradas respirando (do cache de
     sprites). Da fase 4 em diante (e no Capítulo 2 todo) o menu aparece por cima dessa
     cena; nas fases 1–3 a cena dura 2 s e segue sozinha. "Bora plantar!" → câmera desliza
     para o jardim (1,2 s) → Prepara... Aponta... PLANTA!
     Desempenho: o menu é montado uma vez (camada estática numa tela fora da tela) e as
     cartas são retratos estáticos guardados em cache; nada de planta animada no menu. */
  var RUA_W = 520, CAMERA_DUR = 1.2, OLHAR_DUR = 2, SAIDA_DUR = 0.25, VOO_DUR = 0.3;
  var PREPARA = ['Prepara...', 'Aponta...', 'PLANTA!'];
  function escolhaInfo(es) {
    var modo = es.fase === 'arraial' ? 'arraial' : 'fase';
    var lim = L.limiteSementes(ui.progresso, modo, es.cap);
    var disp = modo === 'arraial' ? L.ORDEM_PLANTAS.slice() : L.plantasDisponiveis(ui.progresso, es.cap);
    // de noite, as plantas da noite vêm primeiro; as do dia (que dormem) ficam no fim
    if (es.cap === 2 && modo === 'fase') disp = disp.filter(function (p) { return L.PLANTAS[p].noite; }).concat(disp.filter(function (p) { return !L.PLANTAS[p].noite; }));
    // na Beira do Rio (de dia), as do rio primeiro, depois as do dia e o Jambu; as da noite (que dormem) no fim
    if (es.cap === 3 && modo === 'fase') {
      var dorme3 = function (p) { return L.plantaDorme({ capitulo: 3, modo: 'fase' }, p); };
      disp = disp.filter(function (p) { return L.ORDEM_RIO.indexOf(p) >= 0; })
        .concat(disp.filter(function (p) { return L.ORDEM_RIO.indexOf(p) < 0 && !dorme3(p); }), disp.filter(dorme3));
    }
    return { modo: modo, lim: lim, disp: disp };
  }
  // tábua no alto com as escolhidas
  var SLOT_W = 74, SLOT_H = 88, SLOT_P = 80;
  function posBarraEscolha(i, lim) {
    var bx = (W - (lim * SLOT_P + 24)) / 2;
    return { x: bx + 12 + i * SLOT_P, y: 18, w: SLOT_W, h: SLOT_H };
  }
  // caderno à esquerda com as disponíveis (até 7 por linha, 3 linhas cabem 21 cartas)
  // com mais de 21 cartas (Capítulo 3) vira caderno de 4 linhas, com cartas mais baixas
  var CARTA_W = 84, CARTA_H = 112;
  // com mais de 28 plantas (Capítulo 4) as cartas ficam mais baixas para caber 5 fileiras
  function ajustarCaderno(n) { CARTA_H = n > 28 ? 78 : (n > 21 ? 100 : 112); }
  function posGradeEscolha(k) {
    return { x: 36 + (k % 7) * 92, y: 184 + Math.floor(k / 7) * (CARTA_H === 112 ? 122 : (CARTA_H === 100 ? 104 : 81)), w: CARTA_W, h: CARTA_H };
  }
  function suave(p) { p = Math.max(0, Math.min(1, p)); return 1 - Math.pow(1 - p, 3); }
  function suaveDosLados(p) { p = Math.max(0, Math.min(1, p)); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function molinha(p) { p = Math.max(0, Math.min(1, p)); var c = 1.70158; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); }
  function sementesPadrao(n, cap) {
    var es = { fase: n, cap: cap };
    var info = escolhaInfo(es), lim = info.lim, disp = info.disp;
    var antes = (ui.ultimaEscolha || []).filter(function (p) { return disp.indexOf(p) >= 0; });
    var r = antes.slice(0, lim);
    var pref = cap >= 2 ? L.timeAutomatico(n, ui.progresso, cap) : ['ipe', 'acai', 'caju', 'abobora', 'pimenta', 'maracuja', 'jaca', 'inhame', 'boldo', 'mandacaru'];
    for (var i = 0; i < pref.length && r.length < lim; i++) if (disp.indexOf(pref[i]) >= 0 && r.indexOf(pref[i]) < 0 && !dormeNoMenu(es, pref[i])) r.push(pref[i]);
    return r;
  }
  // lendas paradas na rua: posição no mundo (x além de W) e linha
  // grade fixa da lógica (ninguém encosta em ninguém), já em ordem de trás para a frente
  function montarLendasDaRua(n, cap) {
    var pos = n === 'arraial' ? L.posicoesDaRua(n, cap, L.ORDEM_LENDAS.slice(0, 8)) : L.posicoesDaRua(n, cap);
    var r = [];
    for (var i = 0; i < pos.length; i++) {
      var ps = pos[i];
      r.push({ tipo: ps.tipo, x: W + ps.peX, y: ps.peY, corpo: ps.corpo, largura: ps.w, destaque: ps.destaque, id: i + 1 });
    }
    return r;
  }
  function abrirEscolha(n) {
    var cap = n === 'arraial' ? 1 : capAtual();
    var comMenu = n === 'arraial' || L.temEscolha(n, ui.progresso, cap);
    var sug = comMenu ? sementesPadrao(n, cap) : L.timeAutomatico(n, ui.progresso, cap);
    var opcoes = { semente: (Date.now() & 0x7fffffff) || 1, sementes: sug.slice(), progresso: ui.progresso, capitulo: cap };
    irPara('escolha');
    ui.estado = L.criarEstado(n, opcoes);
    ui.fundo = montarFundo(ui.estado);
    ui.rua = montarRua(tipoCenario(ui.estado));
    limparEfeitos();
    prepararPoses(ui.estado, n);
    ui.cam = RM ? (comMenu ? RUA_W : 0) : RUA_W;
    ui.escolha = {
      fase: n, cap: cap, lista: [], msg: null, t: 0, voos: [], comMenu: comMenu,
      etapa: comMenu ? 'menu' : 'olhando', et: 0, rua: montarLendasDaRua(n, cap), camada: null
    };
    var es = ui.escolha;
    if (comMenu) {
      var info = escolhaInfo(es);
      ajustarCaderno(info.disp.length);
      for (var i = 0; i < sug.length; i++) es.lista.push(sug[i]);
      es.camada = montarCamadaMenu(es, info);
      es.titulo = tituloDoMenu(es);
      for (var rp = 0; rp < info.disp.length; rp++) { retratoCarta(info.disp[rp], CARTA_W, CARTA_H, true, dormeNoMenu(es, info.disp[rp])); retratoCarta(info.disp[rp], SLOT_W, SLOT_H, false); }
      Som.tocar('pacote');
    } else es.lista = sug.slice();
    // já deixa pronto o que o primeiro quadro usaria (camadas e poses das lendas da rua),
    // para a abertura não engasgar
    atualizarCamadas();
    ctx.save();
    ctx.setTransform(dpr * escala, 0, 0, dpr * escala, dpr * offX, dpr * offY);
    ctx.translate(-ui.cam, 0);
    desenharLendasDaRua(es, 0);
    ctx.restore();
  }
  // de noite (Capítulo 2), as plantas do dia dormem — menos a Jaca-Bomba
  // e de dia (Capítulo 3), as plantas da noite dormem — menos o Jambu ('dia' = faixa "Dorme de dia")
  function dormeNoMenu(es, tipo) {
    if (es.fase === 'arraial' || (es.cap !== 2 && es.cap !== 3)) return false;
    if (!L.plantaDorme({ capitulo: es.cap, modo: 'fase' }, tipo)) return false;
    return es.cap === 3 ? 'dia' : true;
  }
  function alternarSemente(tipo) {
    var es = ui.escolha;
    if (es.etapa !== 'menu') return;
    var info = escolhaInfo(es), lim = info.lim;
    var k = info.disp.indexOf(tipo);
    var i = es.lista.indexOf(tipo);
    if (i >= 0) {
      // volta voando para o caderno; as outras escorregam para o lado
      es.voos = es.voos.filter(function (v) { return v.tipo !== tipo; });
      es.voos.push({ tipo: tipo, de: posBarraEscolha(i, lim), para: posGradeEscolha(k), t: 0, volta: true });
      es.lista.splice(i, 1);
      Som.tocar('cartaVolta');
      return;
    }
    if (es.lista.length >= lim) { Som.tocar('erro'); es.msg = { texto: 'Só cabem ' + lim + ' plantas no time! Tire uma primeiro.', t: 2 }; return; }
    es.voos = es.voos.filter(function (v) { return v.tipo !== tipo; });
    es.voos.push({ tipo: tipo, de: posGradeEscolha(k), para: posBarraEscolha(es.lista.length, lim), t: 0, volta: false });
    es.lista.push(tipo);
    Som.tocar('carta');
    if (dormeNoMenu(es, tipo)) es.msg = { texto: 'Essa daí vai dormir, hein!', t: 2, suave: true };
  }
  function confirmarEscolha() {
    var es = ui.escolha;
    if (!es || es.etapa !== 'menu') return false;
    var modo = es.fase === 'arraial' ? 'arraial' : 'fase';
    var v = L.validarEscolha(ui.progresso, es.lista, modo, es.cap);
    if (!v.ok) { Som.tocar('erro'); es.msg = { texto: v.motivo === 'escolha pelo menos uma planta' ? 'Escolha pelo menos uma planta!' : 'Escolha inválida: ' + v.motivo, t: 2 }; return false; }
    ui.ultimaEscolha = es.lista.slice();
    es.etapa = 'saindo'; es.et = 0; // o menu desce, depois a câmera vai para o jardim
    Som.tocar('confirma');
    return true;
  }
  // as sementes escolhidas entram no estado já criado (com os mesmos tocos e linhas)
  function aplicarSementes(e, lista) {
    e.sementes = lista.slice();
    prepararPlantas(e);
    e.recargas = {};
    for (var i = 0; i < e.sementes.length; i++) e.recargas[e.sementes[i]] = 0;
  }
  function avancarAbertura(dt) {
    var es = ui.escolha;
    es.t += dt; es.et += dt;
    for (var vi = 0; vi < es.voos.length; vi++) {
      var vo = es.voos[vi], antes = vo.t;
      vo.t += dt;
      if (antes < VOO_DUR && vo.t >= VOO_DUR && !vo.volta) { es.ultimoPouso = { tipo: vo.tipo, t: es.t }; Som.tocar('clique'); }
    }
    if (es.voos.length) es.voos = es.voos.filter(function (v) { return v.t < VOO_DUR; });
    if (es.etapa === 'olhando' && es.et >= OLHAR_DUR) { es.etapa = 'camera'; es.et = 0; }
    else if (es.etapa === 'saindo' && es.et >= SAIDA_DUR) { es.etapa = 'camera'; es.et = 0; }
    else if (es.etapa === 'camera') {
      var dur = RM ? 0 : CAMERA_DUR;
      ui.cam = RUA_W * (1 - suaveDosLados(dur ? es.et / dur : 1));
      if (es.et >= dur) comecarPartida();
    }
  }
  // toque ou Espaço: pula a animação da abertura
  function pularAbertura() {
    var es = ui.escolha;
    if (!es) return false;
    if (es.etapa === 'olhando' || es.etapa === 'saindo' || es.etapa === 'camera') { comecarPartida(); return true; }
    return false;
  }
  function comecarPartida() {
    var es = ui.escolha, e = ui.estado;
    aplicarSementes(e, es.lista);
    ui.cam = 0;
    es.etapa = 'fim';
    irPara('jogo');
    ui.escolha = null;
    abrirDialogo(falasDaFase(es.fase, es.cap), function () { ui.prepara = RM ? 0.9 : 1.5; Som.tocar('preparaPlanta'); });
  }

  function abrirPacote() {
    var e = ui.estado;
    Som.tocar('pacote');
    var premio = faseInfo(e.fase, e.capitulo).premio;
    ui.pacote = null;
    if (premio === 'trofeuFloresta') {
      abrirDialogo(FALAS.floresta.vitoria, function () { irPara('premio'); ui.premio = { tipo: premio, fase: e.fase, t: 0 }; });
    } else if (premio === 'trofeuRio') {
      abrirDialogo(FALAS.rio.vitoria, function () { irPara('premio'); ui.premio = { tipo: premio, fase: e.fase, t: 0 }; });
    } else if (premio === 'trofeuNoite') {
      abrirDialogo(FALAS.noite.final, function () { irPara('premio'); ui.premio = { tipo: premio, fase: e.fase, t: 0 }; });
    } else if (premio === 'trofeu') {
      abrirDialogo(FALAS.final.concat(FALAS.arraialLiberado), function () { irPara('premio'); ui.premio = { tipo: 'trofeu', fase: e.fase, t: 0 }; });
    } else {
      irPara('premio');
      ui.premio = { tipo: premio, fase: e.fase, t: 0 };
    }
  }

  function alternarVelocidade() {
    ui.progresso.velocidade = ui.progresso.velocidade === 1.5 ? 1 : 1.5;
    salvar();
    Som.tocar('clique');
  }

  /* ================= EVENTOS DA LÓGICA ================= */
  var ultimaMordida = 0;
  function particula(x, y, vx, vy, vida, cor, r, g) {
    if (RM && ui.particulas.length > 40) return null;
    if (ui.particulas.length >= MAX_PARTICULAS) return null;
    // objetos reaproveitados do pool (nada de lixo novo a cada faísca)
    var pt = POOL_PARTICULAS.pop() || {};
    pt.x = x; pt.y = y; pt.vx = vx; pt.vy = vy; pt.vida = vida; pt.max = vida; pt.cor = cor; pt.r = r; pt.g = g == null ? 600 : g; pt.mais = false;
    ui.particulas.push(pt);
    return pt;
  }
  function explosaoDeParticulas(x, y, n, cores, vel, r) {
    n = RM ? Math.ceil(n / 3) : n;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * TAU, v = vel * (0.3 + Math.random() * 0.7);
      particula(x, y, Math.cos(a) * v, Math.sin(a) * v - vel * 0.3, 0.5 + Math.random() * 0.5, cores[i % cores.length], r * (0.5 + Math.random() * 0.7));
    }
  }
  function textoVoando(x, y, txt, cor, tam) {
    ui.textos.push({ x: x, y: y, texto: txt, cor: cor || '#fff', tam: tam || 30, t: 0, dur: 1.1 });
  }
  function centroCasa(linha, col) { return { x: px(col + 0.5), y: GY + (linha + 0.5) * CH }; }
  function marcarVisto(tipo) {
    var novo = L.registrarVisto(ui.progresso, tipo);
    if (novo !== ui.progresso) { ui.progresso = novo; salvar(); }
  }
  function soltarItem(inim, estagio) {
    var x = px(inim.x), y = pyPe(inim.linhaVisual);
    var item = null;
    if (inim.tipo === 'saci') item = estagio === 1 ? 'gorro' : 'cachimbo';
    else if (inim.tipo === 'bebado') item = estagio === 1 ? 'cacos' : 'chinelo';
    else if (inim.tipo === 'homemDoSaco' && estagio === 1) item = 'chapeu';
    else if (inim.tipo === 'papangu' && estagio === 2) item = 'chapeu';
    else if (inim.tipo === 'romaozinho' && estagio === 1) item = 'bone';
    else if (inim.tipo === 'portaBandeira' && estagio === 2) item = 'bandeira';
    else if (inim.tipo === 'iara' && estagio === 1) item = 'flor';
    if (item === 'cacos') {
      for (var i = 0; i < 5; i++) ui.itens.push({ tipo: 'caco', x: x - 26, y: y - 70, vx: -80 + Math.random() * 160, vy: -200 - Math.random() * 120, rot: 0, vr: 8, t: 0 });
      Som.tocar('rachou');
    } else if (item) {
      var alto = { gorro: 100, cachimbo: 66, chinelo: 6, chapeu: 106, flor: 92, bone: 92, bandeira: 120 }[item];
      ui.itens.push({ tipo: item, x: x, y: y - alto, vx: 60 + Math.random() * 60, vy: -260, rot: 0, vr: 6, t: 0, chao: y });
    } else if (inim.tipo === 'curupira' || inim.tipo === 'mula' || inim.tipo === 'boitata') {
      for (var f = 0; f < 6; f++) particula(x - (inim.tipo === 'mula' ? 40 : 0), y - (inim.tipo === 'mula' ? 100 : 80), (Math.random() - 0.5) * 60, -60 - Math.random() * 40, 0.9, 'rgba(110,110,110,0.6)', 7, -20);
    } else if (inim.tipo === 'mapinguari') {
      for (var p = 0; p < 8; p++) particula(x, y - 110, (Math.random() - 0.5) * 200, -100 - Math.random() * 100, 0.8, '#7b3f1d', 4);
    }
  }

  // som de tiro de cada planta atiradora e o impacto de cada projétil (som, respingo e anel)
  var SOM_TIRO = { acai: 'tiro', caju: 'tiroCaju', maracuja: 'tiroCalmo', jabuticaba: 'tiroJabuticaba', dormideira: 'tiroDormideira', taboa: 'tiroTaboa', castanheira: 'tiroCastanha', pauBrasil: 'tiroPauBrasil' };
  var ACERTO = {
    acai: { som: 'acerto', cores: ['#6a1b80', '#9b4dca', '#3b0d4a'] },
    caju: { som: 'acertoCaju', cores: ['#8d6e4f', '#b08a5a', '#5a3f22'] },
    maracuja: { som: 'acertoGelo', cores: ['#f4d03f', '#9ad1ff', '#ffffff'], anel: 34, corAnel: '160,210,255' },
    jabuticaba: { som: 'acertoJabuticaba', cores: ['#2a1035', '#5b2a6e', '#e8e0f0'] },
    dormideira: { som: 'acertoJabuticaba', cores: ['#5aa832', '#9ad45a', '#2f6e1a'] },
    taboa: { som: 'acertoEspinho', cores: ['#7a4b22', '#c49a6a', '#fff3c4'], n: 4, vel: 180, tam: 3 },
    castanheira: { som: 'acertoCastanha', cores: ['#7a4b22', '#a0704a', '#d6c3a0', '#5a3415'], n: 10, vel: 220, tam: 6, anel: 50, corAnel: '160,110,60' },
    pauBrasil: { som: 'acertoPauBrasil', cores: ['#c0392b', '#e8705a', '#7a1a10'], n: 7, vel: 170 },
    arrudaSiamesa: { som: 'acertoArruda', cores: ['#c8ebdc', '#9fd6c0', '#ffffff'], n: 6, vel: 110, tam: 5 }
  };
  function processarEventos() {
    var e = ui.estado;
    if (!e) return;
    var evs = e.eventos;
    e.eventos = [];
    for (var i = 0; i < evs.length; i++) {
      var ev = evs[i], cc, inim = ev.inimigo;
      switch (ev.tipo) {
        case 'tiro': Som.tocar(SOM_TIRO[ev.planta && ev.planta.tipo] || 'tiro'); break;
        case 'acerto': {
          // cada projétil tem o seu som de impacto e a sua cor de respingo
          var ac = ACERTO[ev.projetil] || ACERTO.acai;
          Som.tocar(ac.som);
          explosaoDeParticulas(px(ev.x), pyPe(inim.linhaVisual) - 55, ac.n || 5, ac.cores, ac.vel || 140, ac.tam || 4);
          if (ac.anel && !RM) ui.aneis.push({ x: px(ev.x), y: pyPe(inim.linhaVisual) - 55, r: 0, max: ac.anel, cor: ac.corAnel, vida: 0.25 });
          inim.trancoT = ui.tempo; // o corpo dá um tranquinho para trás
          break;
        }
        case 'plantou':
          Som.tocar('plantar');
          if (ev.planta.tipo === 'jaca') setTimeout(function () { Som.tocar('jacaArmando'); }, 120);
          explosaoDeParticulas(px(ev.planta.col + 0.5), pyPe(ev.planta.linha), 8, ['#7a4b22', '#5a3415', '#9c6a3a'], 160, 4);
          break;
        case 'removeu': Som.tocar('pa'); break;
        case 'explosao':
          Som.tocar('explosao');
          ui.tremor = RM ? 0 : 0.45;
          cc = centroCasa(ev.linha, ev.col);
          ui.fx.push({ tipo: 'jaca', x: cc.x, y: cc.y, t: 0, dur: 0.95, s: Math.random() * 50 });
          explosaoDeParticulas(cc.x, cc.y, FX_LEVE ? 8 : 16, ['#ffe066', '#ffd23f', '#8fb431', '#fff3b0', '#5d8519'], 480, 7);
          marcarLendas('explosao', ev.linha - 1, ev.linha + 1, ev.col - 1.2, ev.col + 2.4);
          break;
        case 'inhame':
          Som.tocar('inhame');
          ui.tremor = RM ? 0 : 0.35;
          cc = centroCasa(ev.linha, ev.col);
          ui.aneis.push({ x: cc.x, y: cc.y + 20, r: 0, max: CW * 0.8, cor: '200,140,80', vida: 0.45 });
          ui.fx.push({ tipo: 'terra', x: cc.x, y: cc.y, t: 0, dur: 0.85, s: Math.random() * 50 });
          explosaoDeParticulas(cc.x, cc.y + 30, FX_LEVE ? 6 : 12, ['#7a4b22', '#a0704a', '#d6a678', '#5a3415'], 380, 6);
          marcarLendas('explosao', ev.linha, ev.linha, ev.col - 0.6, ev.col + 1.6);
          textoVoando(cc.x, cc.y - 30, 'BUM!', '#ffd23f', 40);
          break;
        case 'pimenta':
          Som.tocar('pimenta');
          ui.tremor = RM ? 0 : 0.3;
          ui.fogos.push({ linha: ev.linha, t: 0, dur: 1.1 });
          marcarLendas('fogo', ev.linha, ev.linha, -1, 99, 0.35 / 9);
          break;
        case 'armou': Som.tocar('armou'); if (ev.planta) { cc = centroCasa(ev.planta.linha, ev.planta.col); explosaoDeParticulas(cc.x, cc.y + 30, 8, ['#a0704a', '#d6a678', '#7a4b22'], 120, 4); } break;
        case 'cura': {
          Som.tocar('cura');
          cc = centroCasa(ev.linha, ev.col);
          ui.aneis.push({ x: cc.x, y: cc.y, r: 0, max: CW * 1.5, cor: '120,255,140', vida: 0.8 });
          for (var k = 0; k < (RM ? 2 : 6); k++) {
            var pm = particula(cc.x + (Math.random() - 0.5) * CW * 2.6, cc.y + (Math.random() - 0.3) * CH * 2, 0, -40, 1, '#3ddc84', 7, 0);
            if (pm) pm.mais = true;
          }
          break;
        }
        case 'surgiu':
          marcarVisto(inim.tipo);
          // primeira vez que essa lenda aparece na fase: o SamuLouco dá um pitaco
          if (!ui.pitacoVistos[inim.tipo] && !ui.dialogo) {
            if (mostrarPitaco(inim.tipo)) { ui.pitacoVistos[inim.tipo] = 1; ui.pitacoT = Math.max(ui.pitacoT, 25); }
          }
          break;
        case 'chefe':
          Som.tocar('chefe');
          ui.tremor = RM ? 0 : 1.4;
          ui.vento = 5;
          ui.musicaT = 3.2;
          var falaChefe = e.capitulo === 4 ? (inim && inim.tipo === 'mapinguari' ? FALAS.floresta.mapinguari : FALAS.floresta.chefe) : e.capitulo === 3 ? FALAS.rio.chefe : e.capitulo === 2 ? FALAS.noite.chefe : FALAS.chefe;
          if (!ui.chefeFalou && falaChefe) { ui.chefeFalou = true; abrirDialogo(falaChefe, function () { ui.tremor = RM ? 0 : 0.8; }); }
          break;
        case 'mascara':
          Som.tocar('rachou');
          ui.baloes.push({ alvo: inim, texto: 'Descobriram!', t: 1.6 });
          explosaoDeParticulas(px(inim.x), pyPe(inim.linhaVisual) - 110, 10, ['#ffe0b3', '#ff8f6b', '#2d6bd6', '#ffd23f'], 220, 5);
          break;
        case 'folhas':
          explosaoDeParticulas(px(inim.x), pyPe(inim.linhaVisual) - 60, ev.estagio === 3 ? 14 : 7, ['#3fae4a', '#2f8f3a', '#56c25a'], 200, 7);
          if (ev.estagio === 3) ui.baloes.push({ alvo: inim, texto: 'Fiquei de palha!', t: 1.6 });
          break;
        case 'boiCaiu':
          Som.tocar('golpe');
          ui.baloes.push({ alvo: inim, texto: 'Ê boi...', t: 1.6 });
          break;
        case 'ressuscitou':
          Som.tocar('tambor');
          ui.baloes.push({ alvo: inim, texto: 'Ê boi! Levantou!', t: 1.8 });
          explosaoDeParticulas(px(inim.x), pyPe(inim.linhaVisual) - 60, 14, FITAS_BOI, 260, 6);
          break;
        case 'disco': Som.tocar('disco'); break;
        case 'pousou':
          explosaoDeParticulas(px(inim.x), pyPe(inim.linhaVisual) - 10, 10, ['#c6ffd8', '#ffffff', '#8fd14f'], 200, 5);
          break;
        case 'pedra': Som.tocar('pedra'); break;
        case 'pedrada':
          cc = centroCasa(ev.planta.linha, ev.planta.col);
          explosaoDeParticulas(cc.x, cc.y - 20, 6, ['#8a8a8a', '#bdbdbd', '#5a5a5a'], 160, 4);
          ev.planta._flash = 0.1;
          break;
        case 'romaoParou': ui.baloes.push({ alvo: inim, texto: 'Lá vai pedra!', t: 1.4 }); break;
        case 'virando': Som.tocar('redemoinho'); ui.baloes.push({ alvo: inim, texto: 'Hmmm... que fome!', t: 1.6 }); break;
        case 'engoliu': Som.tocar('engoliu'); ui.tremor = RM ? 0 : 0.2; break;
        case 'amassou':
          Som.tocar('golpe');
          ui.tremor = RM ? 0 : 0.25;
          cc = centroCasa(ev.planta.linha, ev.planta.col);
          explosaoDeParticulas(cc.x, cc.y + 20, 10, ['#5d8519', '#8fb431', '#d6c3a0'], 240, 6);
          break;
        case 'trocou': {
          Som.tocar('redemoinho');
          var pa = centroCasa(ev.a.linha, ev.a.col), pb = centroCasa(ev.b.linha, ev.b.col);
          ui.aneis.push({ x: pa.x, y: pa.y, r: 0, max: CW * 0.7, cor: '200,160,100', vida: 0.6 });
          ui.aneis.push({ x: pb.x, y: pb.y, r: 0, max: CW * 0.7, cor: '200,160,100', vida: 0.6 });
          break;
        }
        case 'redemoinhoChefe': ui.baloes.push({ alvo: inim, texto: 'Troca-troca!', t: 1.4 }); break;
        case 'chefePulou': ui.tremor = RM ? 0 : 0.4; Som.tocar('golpe'); break;
        case 'pesada': ui.baloes.push({ alvo: inim, texto: ev.fala, t: 2 }); break;
        case 'morreu':
          Som.tocar(L.INIMIGOS[inim.tipo].chefe ? 'morreuChefe' : 'morreu');
          if (inim.tipo === 'quibungo' || L.INIMIGOS[inim.tipo].chefe) { ui.tremor = RM ? 0 : 0.7; Som.tocar('golpe'); }
          explosaoDeParticulas(px(inim.x), pyPe(inim.linhaVisual) - 40, 10, ['#ffffff', '#dddddd', '#bbbbbb'], 180, 8);
          break;
        case 'mordeu':
          if (ui.tempo - ultimaMordida > 0.25) { Som.tocar('mordida'); ultimaMordida = ui.tempo; }
          break;
        case 'plantaMorreu':
          Som.tocar('plantaMorreu');
          ui.fantasmas.push({ p: ev.planta, t: 0, dur: 0.7 });
          break;
        case 'rachou':
          Som.tocar('rachou');
          cc = centroCasa(ev.planta.linha, ev.planta.col);
          ui.baloes.push({ x: cc.x, y: cc.y - 70, texto: 'ai, ai!', t: 1.6, fixo: false });
          explosaoDeParticulas(cc.x, cc.y, 6, ['#f07a1e', '#ffb25c'], 160, 4);
          break;
        case 'redemoinho': Som.tocar('redemoinho'); break;
        case 'sobrio':
          Som.tocar('sobrio');
          ui.baloes.push({ alvo: inim, texto: ev.fala, t: 3.2 });
          break;
        case 'cambaleou': Som.tocar('hic'); break;
        case 'canto': Som.tocar('canto'); break;
        case 'uivo':
          // transformação do Lobisomem: rosnado e estalos durante a mudança, uivo no fim
          Som.tocar('lobisomemVira');
          inim.viraLoboT = ui.tempo;
          setTimeout(function () { Som.tocar('uivo'); }, RM ? 0 : 650);
          ui.baloes.push({ alvo: inim, texto: 'AUUUUUU!', t: 2.2, atraso: RM ? 0 : 0.65 });
          explosaoDeParticulas(px(inim.x), pyPe(inim.linhaVisual) - 70, RM ? 4 : 12, ['#6b4a2b', '#8a6a4a', '#c9b79c', '#3a2a1a'], 170, 6);
          ui.tremor = RM ? 0 : 0.25;
          break;
        case 'ensacou':
          Som.tocar('saco');
          ui.baloes.push({ alvo: inim, texto: 'Essa é minha!', t: 1.6 });
          break;
        case 'fugiu':
          if (inim.hipnotizado) {
            Som.tocar('guaranaFim');
            explosaoDeParticulas(W - 60, pyPe(inim.linha) - 70, 12, ['#e8392f', '#fffaf0', '#2a1a12', '#ff5db1'], 200, 6);
          }
          ui.baloes.push({ x: W - 170, y: pyPe(inim.linha) - 100, texto: inim.hipnotizado ? 'Foi embora tonto!' : 'Levou a planta embora!', t: 2, fixo: true });
          break;
        /* ---- Capítulo 2 ---- */
        case 'coice':
          Som.tocar('pedrada'); ui.tremor = RM ? 0 : 0.3;
          if (ev.planta) { cc = centroCasa(ev.planta.linha, ev.planta.col); textoVoando(cc.x, cc.y - 30, 'COICE!', '#ff8c42', 30); }
          break;
        case 'pisou':
          Som.tocar('pesada'); ui.tremor = RM ? 0 : 0.35;
          if (ev.planta) { cc = centroCasa(ev.planta.linha, ev.planta.col); explosaoDeParticulas(cc.x, cc.y + 20, 8, ['#c6d4f0', '#ffffff', '#8a96a8'], 160, 4); }
          break;
        case 'cantiga':
          Som.tocar('canto');
          ui.baloes.push({ alvo: inim, texto: 'Dorme, neném...', t: 2.4 });
          break;
        case 'hipnotizou':
          Som.tocar('guarana');
          inim.guaranaT = ui.tempo; // animação de virada (ver desenharInimigoNoJogo)
          ui.baloes.push({ alvo: inim, texto: 'Ôxe... pra onde eu ia?', t: 2 });
          explosaoDeParticulas(px(inim.x), pyPe(inim.linhaVisual) - 90, 8, ['#ff5db1', '#fffaf0', '#e8392f'], 140, 4);
          break;
        case 'sombra': Som.tocar('uivo'); break;
        case 'papaoSaiu':
          Som.tocar('rachou');
          explosaoDeParticulas(px(inim.x), pyPe(inim.linhaVisual) - 40, 10, ['#5b3486', '#2a1040', '#7a52a8'], 180, 6);
          break;
        case 'tocoSumiu':
          cc = centroCasa(ev.linha, ev.col);
          explosaoDeParticulas(cc.x, cc.y + 10, 10, ['#9a7048', '#d7b382', '#4fae48'], 170, 5);
          break;
        case 'saiuDoToco':
          cc = centroCasa(ev.linha, ev.col);
          Som.tocar('rachou');
          explosaoDeParticulas(cc.x, cc.y, 10, ['#9a7048', '#d7b382', '#c9a24a'], 200, 5);
          break;
        case 'baforada':
          Som.tocar('baforada');
          if (ev.planta) { cc = centroCasa(ev.planta.linha, ev.planta.col); explosaoDeParticulas(cc.x + ev.lado * 44, cc.y - 30, 4, ['#c8ebdc', '#9fd6c0', '#ffffff'], 90, 5); }
          break;
        case 'jambu':
          Som.tocar('jambu'); ui.tremor = RM ? 0 : 0.5;
          cc = centroCasa(ev.linha, ev.col);
          ui.aneis.push({ x: cc.x, y: cc.y, r: 0, max: CW * 1.6, vida: 0.5, cor: '255,243,107' });
          ui.fx.push({ tipo: 'raios', x: cc.x, y: cc.y, t: 0, dur: 0.5, s: Math.random() * 50 });
          explosaoDeParticulas(cc.x, cc.y, FX_LEVE ? 6 : 12, ['#ffd23f', '#fff36b', '#e8392f'], 260, 5);
          marcarLendas('choque', ev.linha - 1, ev.linha + 1, ev.col - 1.2, ev.col + 2.4);
          break;
        case 'espinho':
          if (ev.planta) { cc = centroCasa(ev.planta.linha, ev.planta.col); textoVoando(cc.x + 20, cc.y - 40, 'Ai!', '#ffcf33', 24); }
          break;
        case 'desabrochou':
          Som.tocar('desabrochou');
          if (ev.planta) { cc = centroCasa(ev.planta.linha, ev.planta.col); explosaoDeParticulas(cc.x, cc.y - 30, 10, ['#fffdf0', '#ffe066', '#ffffff'], 120, 4); }
          break;
        case 'devolveu':
          Som.tocar('cura');
          cc = centroCasa(ev.planta.linha, ev.planta.col);
          explosaoDeParticulas(cc.x, cc.y, 12, ['#3ddc84', '#fff3b0', '#c8f7c5'], 220, 5);
          ui.baloes.push({ x: cc.x, y: cc.y - 70, texto: 'Voltei!', t: 1.5, fixo: false });
          break;
        case 'golpe':
          Som.tocar('golpe');
          ui.tremor = RM ? 0 : 0.25;
          cc = centroCasa(ev.planta.linha, ev.planta.col);
          explosaoDeParticulas(cc.x, cc.y + 30, 10, ['#a0704a', '#d6c3a0', '#7a4b22'], 240, 6);
          break;
        case 'caldeirao': Som.tocar('caldeirao'); ui.baloes.push({ alvo: inim, texto: 'Nana, plantinha!', t: 1.4 }); break;
        case 'dormiu':
          Som.tocar('dormiu');
          cc = centroCasa(ev.planta.linha, ev.planta.col);
          explosaoDeParticulas(cc.x, cc.y - 20, 12, ['#8fd14f', '#b9f26b', '#5a9e2a'], 200, 6);
          break;
        case 'chamado': Som.tocar('chamado'); ui.baloes.push({ alvo: inim, texto: inim.tipo === 'cuca' ? 'Vem, Curupira!' : (inim.tipo === 'boiuna' ? 'Vem, Caboclada!' : (inim.tipo === 'curupiraAnciao' ? 'Vem, netinhos!' : 'Vem, molecada!')), t: 1.8 }); break;
        case 'furiosa':
          Som.tocar('furiosa');
          ui.tremor = RM ? 0 : 0.7;
          ui.baloes.push({ alvo: inim, texto: inim.tipo === 'coronel' ? FALAS.floresta.coronel.furioso : (inim.tipo === 'cuca' || inim.tipo === 'boiuna' ? 'AGORA EU FIQUEI BRAVA!' : 'AGORA EU FIQUEI BRAVO!'), t: 2.4 });
          break;
        case 'carrinho':
          Som.tocar('pamonha');
          ui.baloes.push({ carrinho: ev.linha, texto: ev.fala, t: 2.8 });
          break;
        case 'onda': if (!ev.grande && !ev.final && !ev.chefe) Som.tocar('onda'); break;
        case 'turma': Som.tocar('turma'); ui.aviso = 3.6; ui.avisoFinal = !!ev.final; ui.avisoTexto = null; break;
        // Capítulo 3
        case 'avisoCheia': Som.tocar('turma'); ui.aviso = 3.6; ui.avisoFinal = false; ui.avisoTexto = FALAS.rio.cheia; break;
        case 'cheia': case 'vazante': Som.tocar('pa'); break;
        case 'aguape':
          Som.tocar('aguape');
          cc = centroCasa(ev.linha, ev.col);
          ui.fx.push({ tipo: 'agua', x: cc.x, y: cc.y, t: 0, dur: 0.85, s: Math.random() * 50 });
          explosaoDeParticulas(cc.x, cc.y + 20, FX_LEVE ? 6 : 12, ['#bfe9ff', '#ffffff', '#7ccf5a'], 220, 6);
          break;
        case 'leque':
          Som.tocar('leque');
          ui.fx.push({ tipo: 'vento', x: 0, y: 0, t: 0, dur: 0.9, s: Math.random() * 50 });
          for (var lq = 0; lq < 8; lq++) explosaoDeParticulas(GX + lq * CW * 1.2, GY + CH * (lq % NLIN + 0.5), FX_LEVE ? 2 : 4, ['#7fa83a', '#b0c860'], 260, 5);
          break;
        case 'tremor': case 'puxouMinhocao':
          Som.tocar('golpe'); ui.tremor = RM ? 0 : 0.3;
          if (ev.planta) { cc = centroCasa(ev.planta.linha, ev.planta.col); explosaoDeParticulas(cc.x, cc.y + 30, 10, ['#8a5a2e', '#9a6a3a', '#c49a6a'], 220, 6); }
          if (ev.tipo === 'puxouMinhocao') ui.baloes.push({ alvo: inim, texto: 'Ai! Me puxaram!', t: 1.4 });
          break;
        case 'botoVirou': ui.baloes.push({ alvo: inim, texto: 'Boa noite, moça!', t: 1.4 }); break;
        case 'chapeuCaiu': if (inim && inim.homem) ui.baloes.push({ alvo: inim, texto: 'Meu chapéu!', t: 1.3 }); break;
        case 'rabada': Som.tocar('golpe'); break;
        case 'engoliu': if (inim && (inim.tipo === 'ipupiara' || inim.tipo === 'boiuna')) Som.tocar('golpe'); break;
        case 'ondaBoiuna':
          Som.tocar('furiosa'); ui.tremor = RM ? 0 : 0.5;
          for (var ob = 0; ob < 9; ob++) explosaoDeParticulas(GX + (ob + 0.5) * CW, GY + CH * 3, 5, ['#bfe9ff', '#ffffff', '#6fc3df'], 260, 6);
          break;
        // Capítulo 4
        case 'asfaltoQuebrou':
          Som.tocar('asfaltoQuebrou');
          cc = centroCasa(ev.linha, ev.col);
          explosaoDeParticulas(cc.x, cc.y + 20, 14, ['#3c3f46', '#5a5e66', '#4f8f3c', '#a0703f'], 240, 6);
          textoVoando(cc.x, cc.y - 30, 'CRAC!', '#ffe14d', 30);
          break;
        case 'latex':
          cc = centroCasa(ev.linha, ev.col);
          explosaoDeParticulas(cc.x, cc.y + 30, 5, ['#ffffff', '#f7f4e6'], 90, 4);
          break;
        case 'grudou': Som.tocar('grudou'); ui.baloes.push({ alvo: inim, texto: 'Grudei!', t: 1.2 }); break;
        case 'grito':
          Som.tocar('grito'); ui.tremor = RM ? 0 : 0.2;
          ui.baloes.push({ alvo: inim, texto: 'UAAAAAH!', t: 1.4 });
          break;
        case 'anhangaSumiu':
          Som.tocar('disco');
          explosaoDeParticulas(px(ev.de), pyPe(inim.linhaVisual) - 60, 10, ['#ffffff', '#ff8a1e', '#ffd23f'], 180, 5);
          explosaoDeParticulas(px(ev.para), pyPe(inim.linhaVisual) - 60, 10, ['#ffffff', '#ff8a1e', '#ffd23f'], 180, 5);
          break;
        case 'anhangaBarrado': ui.baloes.push({ alvo: inim, texto: 'Ih, madeira dura!', t: 1.3 }); break;
        case 'desviou':
          if (ev.planta) { cc = centroCasa(ev.planta.linha, ev.planta.col); textoVoando(cc.x + 30, cc.y - 50, 'Tortinho!', '#ffb25c', 22); }
          break;
        case 'rugido':
          Som.tocar('uivo'); ui.tremor = RM ? 0 : 0.5;
          ui.baloes.push({ alvo: inim, texto: 'GRAAAUR!', t: 1.6 });
          break;
        case 'cipo': Som.tocar('saco'); ui.baloes.push({ alvo: inim, texto: 'Enrolei!', t: 1.3 }); break;
        case 'matintaPousou': case 'matintaCaiu':
          ui.baloes.push({ alvo: inim, texto: 'Fiiiiit!', t: 1.2 });
          explosaoDeParticulas(px(inim.x), pyPe(inim.linhaVisual) - 30, 8, ['#3a2f4a', '#6a5a7a', '#ffffff'], 150, 4);
          break;
        case 'porcoFugiu': Som.tocar('golpe'); ui.baloes.push({ alvo: inim, texto: 'Volta, porquinho!', t: 1.5 }); break;
        case 'barbaCresceu': explosaoDeParticulas(px(inim.x), pyPe(inim.linhaVisual) - 70, 8, ['#ff8a1e', '#ffd23f', '#e8392f'], 160, 5); break;
        case 'ouricoCaiu': explosaoDeParticulas(px(ev.x), pyPe(ev.linha) - 10, 5, ['#8a5a2e', '#5a3415'], 120, 4); break;
        case 'avisoChuva': Som.tocar('turma'); ui.aviso = 3.2; ui.avisoFinal = false; ui.avisoTexto = FALAS.floresta.chuva; break;
        case 'chuva': Som.tocar('chuva'); break;
        case 'avisoRolo': case 'avisoCoronel': Som.tocar('buzina'); break;
        case 'rolo': case 'asfaltoQuente':
          Som.tocar('maquina');
          for (var ca = 0; ca < (ev.casas || []).length; ca++) { cc = centroCasa(ev.casas[ca].linha, ev.casas[ca].col); explosaoDeParticulas(cc.x, cc.y + 20, 6, ['#3c3f46', '#25272c', '#ff8a1e'], 160, 5); }
          if (ev.chuva && (!ev.casas || !ev.casas.length)) textoVoando(W / 2, 200, 'A chuva esfriou o asfalto!', '#bfe9ff', 34);
          break;
        case 'santinhos':
          Som.tocar('saco');
          ui.baloes.push({ alvo: inim, texto: 'Vote 00!', t: 1.6 });
          for (var sa = 0; sa < ev.plantas.length; sa++) { cc = centroCasa(ev.plantas[sa].linha, ev.plantas[sa].col); explosaoDeParticulas(cc.x, cc.y - 30, 6, ['#fff3dc', '#ff8a1e'], 160, 5); }
          break;
        case 'carroDeSom': Som.tocar('jingle'); ui.baloes.push({ alvo: inim, texto: ev.fala, t: 3 }); break;
        case 'roloFrente':
          Som.tocar('maquina'); Som.tocar('golpe'); ui.tremor = RM ? 0 : 0.8;
          for (var es = 0; es < ev.esmagadas.length; es++) { cc = centroCasa(ev.esmagadas[es].linha, ev.esmagadas[es].col); explosaoDeParticulas(cc.x, cc.y + 20, 10, ['#5d8519', '#8fb431', '#3c3f46'], 240, 6); }
          break;
        case 'discurso': Som.tocar('jingle'); ui.baloes.push({ alvo: inim, texto: ev.fala, t: 3.2 }); break;
        case 'berranteQuebrou':
          Som.tocar('berrante'); ui.tremor = RM ? 0 : 1;
          ui.aviso = 3.4; ui.avisoFinal = false; ui.avisoTexto = 'O BERRANTE QUEBROU!';
          explosaoDeParticulas(px(inim.x) + 60, pyPe(inim.linha + 2) - 180, 30, ['#f2c230', '#ffe14d', '#b8781a', '#ffffff'], 420, 7);
          break;
        case 'ondaArraial':
          Som.tocar('comecar');
          ui.avisoOnda = { n: ev.onda, t: 2.6 };
          ui.progresso = L.registrarRecorde(ui.progresso, ev.onda);
          salvar();
          break;
        case 'vitoria': {
          Som.tocar('vitoria'); Musica.calar();
          ui.progresso = L.registrarVitoria(ui.progresso, e.fase, e.capitulo);
          salvar();
          var onde = ev.onde || { linha: 2, x: 5 };
          var x = Math.max(GX + 60, Math.min(GX + CW * 9 - 60, px(onde.x)));
          ui.pacote = { x: x, y: pyPe(onde.linha) - 120, chao: pyPe(onde.linha) - 40, vy: -320, t: 0, premio: ev.premio };
          ui.selecao = null;
          ui.aviso = 0;
          break;
        }
        case 'derrota':
          Musica.calar(); Som.tocar('derrota'); ui.derrota = 0.001; ui.selecao = null; ui.aviso = 0;
          if (e.modo === 'arraial') { ui.progresso = L.registrarRecorde(ui.progresso, e.arraial.onda); salvar(); }
          break;
      }
    }
  }

  /* ================= ATUALIZAÇÃO VISUAL ================= */
  function atualizarVisual(dt) {
    var i;
    // compacta no lugar e devolve as mortas ao pool
    var vivasP = 0;
    for (i = 0; i < ui.particulas.length; i++) {
      var p = ui.particulas[i];
      p.vida -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt;
      if (p.vida > 0) ui.particulas[vivasP++] = p;
      else if (POOL_PARTICULAS.length < MAX_PARTICULAS) POOL_PARTICULAS.push(p);
    }
    ui.particulas.length = vivasP;
    for (i = ui.aneis.length - 1; i >= 0; i--) {
      var a = ui.aneis[i];
      a.vida -= dt; a.r += (a.max - a.r) * Math.min(1, dt * 9);
      if (a.vida <= 0) ui.aneis.splice(i, 1);
    }
    for (i = ui.baloes.length - 1; i >= 0; i--) { if (ui.baloes[i].atraso > 0) { ui.baloes[i].atraso -= dt; continue; } ui.baloes[i].t -= dt; if (ui.baloes[i].t <= 0) ui.baloes.splice(i, 1); }
    for (i = ui.voos.length - 1; i >= 0; i--) {
      var v = ui.voos[i];
      v.t += dt * 1.8;
      if (v.t >= 1) { ui.voos.splice(i, 1); ui.solPulso = 1; }
    }
    for (i = ui.pegadas.length - 1; i >= 0; i--) { ui.pegadas[i].t -= dt; if (ui.pegadas[i].t <= 0) ui.pegadas.splice(i, 1); }
    for (i = ui.fantasmas.length - 1; i >= 0; i--) { ui.fantasmas[i].t += dt; if (ui.fantasmas[i].t >= ui.fantasmas[i].dur) ui.fantasmas.splice(i, 1); }
    for (i = ui.fogos.length - 1; i >= 0; i--) { ui.fogos[i].t += dt; if (ui.fogos[i].t >= ui.fogos[i].dur) ui.fogos.splice(i, 1); }
    if (ui.fx) for (i = ui.fx.length - 1; i >= 0; i--) { ui.fx[i].t += dt; if (ui.fx[i].t >= ui.fx[i].dur) ui.fx.splice(i, 1); }
    for (i = ui.textos.length - 1; i >= 0; i--) { ui.textos[i].t += dt; if (ui.textos[i].t >= ui.textos[i].dur) ui.textos.splice(i, 1); }
    for (i = ui.itens.length - 1; i >= 0; i--) {
      var it = ui.itens[i];
      it.t += dt; it.x += it.vx * dt; it.y += it.vy * dt; it.vy += 700 * dt; it.rot += it.vr * dt;
      if (it.chao != null && it.y > it.chao) { it.y = it.chao; it.vy = -Math.abs(it.vy) * 0.3; it.vx *= 0.6; it.vr *= 0.5; }
      if (it.t > 1.6) ui.itens.splice(i, 1);
    }
    if (ui.tremor > 0) ui.tremor = Math.max(0, ui.tremor - dt);
    if (ui.vento > 0) ui.vento = Math.max(0, ui.vento - dt);
    if (ui.aviso > 0) ui.aviso = Math.max(0, ui.aviso - dt);
    if (ui.avisoOnda) { ui.avisoOnda.t -= dt; if (ui.avisoOnda.t <= 0) ui.avisoOnda = null; }
    if (ui.tela === 'jogo') atualizarPitaco(dt, ui.estado);
    if (ui.textoInicio > 0) ui.textoInicio = Math.max(0, ui.textoInicio - dt);
    if (ui.derrota > 0) ui.derrota += dt;
    if (ui.pacote) {
      var pk = ui.pacote;
      pk.t += dt;
      pk.vy += 900 * dt; pk.y += pk.vy * dt;
      if (pk.y > pk.chao) { pk.y = pk.chao; pk.vy = Math.abs(pk.vy) > 120 ? -Math.abs(pk.vy) * 0.4 : 0; }
    }
    if (ui.premio) ui.premio.t += dt;
    if (ui.solPulso > 0) ui.solPulso = Math.max(0, ui.solPulso - dt * 3);
    if (ui.semSol > 0) ui.semSol = Math.max(0, ui.semSol - dt);
    if (ui.cartaTreme) { ui.cartaTreme.t -= dt; if (ui.cartaTreme.t <= 0) ui.cartaTreme = null; }
    if (ui.estado && ui.estado.sol !== ui.solMostrado) {
      if (ui.solMostrado == null || ui.solDe !== ui.estado) { ui.solMostrado = ui.estado.sol; ui.solDe = ui.estado; }
      else {
        if (ui.estado.sol > ui.solMostrado) ui.solPulso = 1;
        var dif = ui.estado.sol - ui.solMostrado;
        var passo = Math.max(1, Math.abs(dif) * Math.min(1, dt * 10));
        ui.solMostrado = Math.abs(dif) <= passo ? ui.estado.sol : ui.solMostrado + Math.sign(dif) * Math.round(passo);
      }
    }
    if (ui.escolha && ui.escolha.msg) { ui.escolha.msg.t -= dt; if (ui.escolha.msg.t <= 0) ui.escolha.msg = null; }
    if (ui.escolha && ui.tela === 'escolha') avancarAbertura(dt);
    if (ui.prepara > 0 && ui.tela === 'jogo' && !ui.dialogo) {
      var antesP = ui.prepara, durP = RM ? 0.9 : 1.5;
      ui.prepara = Math.max(0, ui.prepara - dt);
      var faseA = Math.min(2, Math.floor((durP - antesP) / (durP / 3))), faseD = Math.min(2, Math.floor((durP - ui.prepara) / (durP / 3)));
      if (faseD !== faseA) Som.tocar(faseD === 1 ? 'apontaPlanta' : 'plantaGrito');
    }
    var e = ui.estado;
    if (!e || ui.tela !== 'jogo') return;
    // plantas piscam em branco quando apanham
    for (i = 0; i < e.plantas.length; i++) {
      var pl = e.plantas[i];
      if (pl._v == null) pl._v = pl.vida;
      pl._cd = Math.max(0, (pl._cd || 0) - dt);
      pl._flash = Math.max(0, (pl._flash || 0) - dt);
      if (pl.vida < pl._v - 0.01 && pl._cd <= 0) { pl._flash = 0.1; pl._cd = 0.3; }
      pl._v = pl.vida;
    }
    for (i = 0; i < e.inimigos.length; i++) {
      var inim = e.inimigos[i];
      // pegadas do Curupira (apontando ao contrário)
      if (inim.tipo === 'curupira' && inim.estado === 'andando') {
        if (inim._pegadaX == null || inim._pegadaX - inim.x > 0.28) {
          inim._pegadaX = inim.x;
          inim._pe = !inim._pe;
          ui.pegadas.push({ x: px(inim.x), y: pyPe(inim.linhaVisual) - (inim._pe ? 2 : -4), t: 4 });
        }
      }
      // estágios de dano: cada lenda vai perdendo pedaços
      if (inim.estado !== 'morrendo' && inim.estado !== 'fugiu') {
        var est = estagioLenda(inim);
        if (inim._est == null) inim._est = est;
        while (inim._est < est) { inim._est++; soltarItem(inim, inim._est); }
      }
    }
    // música da chefona
    if (e.chefe && e.chefe.estado !== 'morrendo' && e.chefe.vida > 0 && e.status === 'jogando') {
      ui.musicaT -= dt;
      if (ui.musicaT <= 0) { ui.musicaT = 3.2; Som.tocar(e.chefe.furiosa ? 'chefeBrava' : 'chefeLoop'); }
    }
  }

  /* ================= DESENHO DAS TELAS ================= */
  // título: cenário parado numa camada, logotipo numa telinha, personagens do cache de sprites
  // título e escolha de capítulo: agora no quintal e no mapa de aventuras (src/menu.js)
  var telaLogo = null, telaNuvem = null;

  /* ---- mapa das 10 fases ---- */
  var NOS_MAPA = [
    { x: 140, y: 250 }, { x: 370, y: 215 }, { x: 600, y: 250 }, { x: 830, y: 215 }, { x: 1060, y: 270 },
    { x: 1000, y: 470 }, { x: 770, y: 500 }, { x: 540, y: 465 }, { x: 310, y: 500 }, { x: 110, y: 470 }
  ];
  function iconeDaFase(n) {
    var f = faseInfo(n);
    if (f.chefe) return f.chefe;
    // o ícone combina com o nome da fase (Contato Imediato → ET)
    if (f.novas && f.novas.indexOf('et') >= 0) return 'et';
    if (f.novas && f.novas.length) return f.novas[0];
    return null;
  }
  // sol de meio-dia, ícone da fase 9
  function solzinhoMapa(t) {
    var gir = RM ? 0 : t * 0.8;
    ctx.save(); ctx.rotate(gir);
    for (var r = 0; r < 10; r++) { ctx.save(); ctx.rotate(r / 10 * TAU); caixa(-4, -34, 8, 12, 3, '#ffd23f', CONT, 1.5); ctx.restore(); }
    ctx.restore();
    circ(0, 0, 21, gradR(-6, -6, 2, 24, ['#fff6b0', '#ffc81e']), CONT, 2.5);
    circ(-7, -2, 2.6, CONT); circ(7, -2, 2.6, CONT);
    ctx.beginPath(); ctx.arc(0, 4, 7, 0.2, Math.PI - 0.2); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
  }
  function faseVencida(n) { var pc = pcAtual(); return n < pc.liberadas || (n === L.TOTAL_FASES && pc.completo); }
  // o mapa ilustrado (céu, grama e caminho) é desenhado uma vez numa tela guardada
  function fundoMapaPronto(cap) {
    if (ui.fundoMapa && ui.fundoMapa.cap === cap && ui.fundoMapa.kf === escalaReal()) return;
    ui.fundoMapa = alargar(telaFora(W, H, escalaReal(), function () { fundoDoMapaFases(cap); }), true, true);
    ui.fundoMapa.cap = cap; ui.fundoMapa.kf = escalaReal();
  }
  function desenharMapa(t) {
    var noite = capAtual() === 2, pc = pcAtual();
    fundoMapaPronto(capAtual());
    if (!camadas.fundo) telaNoMundo(ui.fundoMapa, 0);
    vidaDoMapa(t, capAtual());
    var rio = capAtual() === 3, mata = capAtual() === 4;
    texto(noite ? 'Capítulo 2 · Jardim de Noite' : (rio ? 'Capítulo 3 · Beira do Rio' : (mata ? 'Floresta Amazônica' : 'Escolha a fase')), mata ? W / 2 + 40 : W / 2, 70, noite || rio ? 44 : (mata ? 42 : 50), '#ffe14d', { contorno: noite ? '#1b2a5a' : (rio ? '#0f4a5a' : (mata ? '#123d1c' : '#0f5a2a')), lw: 11 });
    desenharMapaResto(t, noite || rio || mata, pc);
    marcadorDaFase(t, pc);
  }
  function desenharMapaResto(t, noite, pc) {
    // troféus conquistados (do capítulo aberto)
    var tx = 30, lib = pc.liberadas, fim = pc.completo;
    if (capAtual() === 3) {
      // Capítulo 3: espaço (6), bronze (7), prata (8), placa da cobra (9), ouro (10)
      if (lib > 6 || fim) { ctx.save(); ctx.translate(tx + 30, 112); ctx.scale(0.38, 0.38); desenharCartaoEspaco(t); ctx.restore(); tx += 70; }
      if (lib > 7 || fim) { ctx.save(); ctx.translate(tx + 30, 126); ctx.scale(0.36, 0.36); desenharTrofeu(t, 'bronze'); ctx.restore(); tx += 70; }
      if (lib > 8 || fim) { ctx.save(); ctx.translate(tx + 30, 126); ctx.scale(0.36, 0.36); desenharTrofeu(t, true); ctx.restore(); tx += 70; }
      if (lib > 9 || fim) { ctx.save(); ctx.translate(tx + 30, 126); ctx.scale(0.34, 0.34); desenharPlaca(t, 'placaBoiuna'); ctx.restore(); tx += 70; }
      if (fim) { ctx.save(); ctx.translate(tx + 30, 126); ctx.scale(0.36, 0.36); desenharTrofeu(t, false); ctx.restore(); }
      lib = -1; fim = false;
    }
    if (capAtual() === 4) {
      // Capítulo 4: espaço (5), bronze (6), placa (7), prata (8), mapa do Coronel (9), ouro (10)
      if (lib > 5 || fim) { ctx.save(); ctx.translate(tx + 30, 112); ctx.scale(0.38, 0.38); desenharCartaoEspaco(t); ctx.restore(); tx += 58; }
      if (lib > 6 || fim) { ctx.save(); ctx.translate(tx + 30, 126); ctx.scale(0.36, 0.36); desenharTrofeu(t, 'bronze'); ctx.restore(); tx += 58; }
      if (lib > 7 || fim) { ctx.save(); ctx.translate(tx + 30, 126); ctx.scale(0.34, 0.34); desenharPlaca(t, 'placaFloresta'); ctx.restore(); tx += 58; }
      if (lib > 8 || fim) { ctx.save(); ctx.translate(tx + 30, 126); ctx.scale(0.36, 0.36); desenharTrofeu(t, true); ctx.restore(); tx += 58; }
      if (lib > 9 || fim) { ctx.save(); ctx.translate(tx + 30, 100); ctx.scale(0.3, 0.3); desenharMapaCoronel(t); ctx.restore(); tx += 58; }
      if (fim) { ctx.save(); ctx.translate(tx + 30, 126); ctx.scale(0.36, 0.36); desenharTrofeu(t, false); ctx.restore(); }
      lib = -1; fim = false;
    }
    if (noite && (lib > 6 || fim)) { ctx.save(); ctx.translate(tx + 30, 112); ctx.scale(0.38, 0.38); desenharCartaoEspaco(t); ctx.restore(); tx += 70; }
    if (!noite && (lib > 7 || fim)) { ctx.save(); ctx.translate(tx + 30, 112); ctx.scale(0.38, 0.38); desenharCartaoEspaco(t); ctx.restore(); tx += 70; }
    if (lib > 8 || fim) { ctx.save(); ctx.translate(tx + 30, 126); ctx.scale(0.36, 0.36); desenharTrofeu(t, true); ctx.restore(); tx += 70; }
    if (lib > 9 || fim) { ctx.save(); ctx.translate(tx + 30, 126); ctx.scale(0.34, 0.34); desenharPlaca(t, noite ? 'placaCuca' : 'placa'); ctx.restore(); tx += 70; }
    if (fim) { ctx.save(); ctx.translate(tx + 30, 126); ctx.scale(0.36, 0.36); desenharTrofeu(t, false); ctx.restore(); }
    for (var n = 1; n <= L.TOTAL_FASES; n++) desenharNoMapa(n, t);
    if (ui.avisoCadeado && ui.avisoCadeado.t > 0) {
      var ac = ui.avisoCadeado.fase === 'arraial' ? { x: 600, y: 640 } : NOS_MAPA[ui.avisoCadeado.fase - 1];
      var msg = ui.avisoCadeado.fase === 'arraial' ? 'Vença a fase 10 para liberar!' : 'Vença a fase ' + (ui.avisoCadeado.fase - 1) + ' primeiro!';
      texto(msg, Math.max(170, Math.min(W - 170, ac.x)), ac.y - 76, 22, '#fff', { fonte: FONTE, peso: '900', contorno: '#c0392b', lw: 6 });
    }
    // Modo Arraial (só no mapa do Capítulo 1)
    var libA = ui.progresso.completo;
    var ax = 470, ay = 582, aw = 260, ah = 64;
    if (noite) { /* sem arraial à noite */ }
    else if (libA) {
      botao(ax, ay, aw, ah, 'Modo Arraial', function () { abrirEscolha('arraial'); }, { cor: '#c2185b', escura: '#7b0f3a', tam: 30 });
      bandeirinhas(ax - 10, ax + aw + 10, ay - 8, 6, t, 12);
      texto('Recorde: onda ' + ui.progresso.recordeArraial, ax + aw / 2, ay + ah + 14, 17, '#fff', { fonte: FONTE, peso: '900', contorno: CONT, lw: 4 });
    } else {
      caixa(ax, ay, aw, ah, 16, 'rgba(60,60,60,0.75)', CONT, 3);
      texto('Modo Arraial', ax + aw / 2 + 18, ay + ah / 2, 26, '#d0d0d0', { contorno: CONT, lw: 4 });
      cadeado(ax + 34, ay + ah / 2 + 2, 0.6);
      registrar(ax, ay, aw, ah, function () { Som.tocar('erro'); ui.avisoCadeado = { fase: 'arraial', t: 1.5 }; }, { semSom: true });
    }
    botao(24, 620, 160, 58, 'Voltar', function () { transicao(104, 649, function () { irPara('capitulos'); }, { espera: 0.2, zoom: 1.15 }); }, { cor: '#e07a1f', escura: '#94500f', tam: 26 });
    botao(W - 210, 620, 186, 58, 'Almanaque', function () { abrirAlmanaque('mapa'); }, { cor: '#2d7dd2', escura: '#1a4f8a', tam: 26 });
    botaoRedondo(W - 50, 50, 28, function () { iconeSom(ui.progresso.mudo); }, alternarMudo);
  }
  // cada nó do mapa (medalhão, ícone, número, estrelas e plaquinha) fica guardado numa telinha
  var telasNos = {};
  function telaDoNo(n, f, liberada, vencida) {
    var k = escalaReal(), chave = capAtual() + '|' + n + '|' + liberada + '|' + vencida + '|' + k;
    if (telasNos[chave]) return telasNos[chave];
    var R = 50;
    return (telasNos[chave] = telaFora(200, 200, k, function () {
      ctx.translate(100, 76);
      circ(0, 6, R, 'rgba(0,0,0,0.25)');
      circ(0, 0, R, liberada ? '#f7cc3a' : '#a9a9a9', liberada ? '#a8780a' : '#6a6a6a', 4);
      circ(0, 0, R - 11, liberada ? (capAtual() === 2 ? '#3b4a8a' : (capAtual() === 3 ? '#3a9a8e' : (capAtual() === 4 ? '#2f7a3a' : '#62c06a'))) : '#6d6d6d', liberada ? '#2a5a2a' : '#4a4a4a', 3);
      if (liberada) {
        ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R - 13, 0, TAU); ctx.clip();
        var ic = iconeDaFase(n);
        if (ic === 'coronel') { desenharFiguraCoronel(0, 46, 0.42, false, false, false); }
        else if (n === 9 && capAtual() === 4) {
          // tempestade: nuvem com chuva
          for (var gc = 0; gc < 5; gc++) linha(-20 + gc * 10, 4, -26 + gc * 10, 26, '#bfe9ff', 3);
          circ(-12, -8, 14, '#d8dde4', '#8a96a8', 2); circ(8, -12, 17, '#d8dde4', '#8a96a8', 2); circ(20, -2, 11, '#d8dde4', '#8a96a8', 2);
          caixa(-24, -6, 50, 14, 6, '#d8dde4');
        }
        else if (ic) { ctx.translate(ic === 'boitata' ? -14 : 0, 30); var es = ESCALA_LENDA[ic] * 0.5; ctx.scale(es, es); desenharLendaIcone(ic, 0.6); }
        else if (n === 9 && capAtual() === 2) { circ(0, 0, 22, '#fff6cc', '#d9c98a', 3); circ(-6, -4, 4, 'rgba(200,185,120,0.5)'); circ(7, 6, 3, 'rgba(200,185,120,0.5)'); }
        else if (n === 9 && capAtual() === 3) {
          // a cheia: três ondas subindo
          for (var o = 0; o < 3; o++) {
            ctx.beginPath(); ctx.moveTo(-34, 14 - o * 14);
            for (var ox = -34; ox <= 34; ox += 17) ctx.quadraticCurveTo(ox + 8.5, 4 - o * 14, ox + 17, 14 - o * 14);
            ctx.strokeStyle = o === 2 ? '#e8f8ff' : '#a6e0f0'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
          }
        }
        else if (n === 9) { solzinhoMapa(0); }
        ctx.restore();
      } else cadeado(0, 4, 0.85);
      circ(-R + 6, -R + 8, 17, liberada ? '#1e9b4b' : '#555', liberada ? '#0f5a2a' : '#333', 3);
      texto(String(n), -R + 6, -R + 9, 20, '#fff');
      if (vencida) for (var q = 0; q < 3; q++) estrela(-22 + q * 22, -R - 6 - (q === 1 ? 6 : 0), 11);
      ctx.font = '900 14px ' + FONTE;
      var pw = Math.max(90, ctx.measureText(f.nome).width + 22);
      linha(0, R + 2, 0, R + 12, '#7a4b22', 5);
      caixa(-pw / 2, R + 8, pw, 24, 7, liberada ? '#d9a866' : '#a9a29a', liberada ? '#9a6a34' : '#77706a', 2.5);
      texto(f.nome, 0, R + 21, 14, liberada ? '#4a2f22' : '#555', { fonte: FONTE, peso: '900' });
    }));
  }
  function desenharNoMapa(n, t) {
    var no = NOS_MAPA[n - 1], f = faseInfo(n), pc = pcAtual();
    var liberada = n <= pc.liberadas || pc.completo;
    var vencida = faseVencida(n);
    var R = 50;
    var hov = liberada && sobre(no.x - R, no.y - R, 2 * R, 2 * R);
    var sc = hov ? 1.08 : 1;
    if (liberada && !vencida && !RM) sc *= 1 + Math.sin(t * 3) * 0.04;
    var tn = telaDoNo(n, f, liberada, vencida);
    ctx.save(); ctx.translate(no.x, no.y); ctx.scale(sc, sc);
    ctx.drawImage(tn, -100, -76, 200, 200);
    ctx.restore();
    registrar(no.x - R, no.y - R, 2 * R, 2 * R, function () {
      if (liberada) abrirEscolha(n); else { Som.tocar('erro'); ui.avisoCadeado = { fase: n, t: 1.5 }; }
    }, { semSom: !liberada });
  }

  /* ---- escolha de sementes ---- */
  // escala das telas guardadas: a resolução real do canvas (até 2×)
  function escalaReal() { return Math.max(1, Math.min(2, Math.round(dpr * escala * 4) / 4)); }
  function telaFora(w, h, k, fn) {
    var c = marcar(document.createElement('canvas'));
    c.kf = k; c.larguraMundo = w;
    c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
    var antes = ctx;
    ctx = c.getContext('2d');
    ctx.scale(k, k);
    try { fn(); } finally { ctx = antes; }
    return c;
  }
  // tela larga: alarga uma tela guardada espelhando as beiradas (esq e/ou dir) por MARGEM,
  // com um leve escurecido para fora; pinta() desenha por cima, em coordenadas do mundo
  function alargar(c, esq, dir, pinta) {
    var k = c.kf || 1, w = c.larguraMundo || W, mE = esq ? MARGEM : 0, mD = dir ? MARGEM : 0;
    var n = marcar(document.createElement('canvas'));
    n.kf = k; n.larguraMundo = w + mE + mD; n.xMundo = (c.xMundo || 0) - mE;
    n.width = Math.round(n.larguraMundo * k); n.height = c.height;
    var g = n.getContext('2d'), sE = Math.round(mE * k), sD = Math.round(mD * k), x1 = sE + c.width;
    g.drawImage(c, sE, 0);
    if (sE) { g.save(); g.translate(sE, 0); g.scale(-1, 1); g.drawImage(c, 0, 0, sE, c.height, 0, 0, sE, c.height); g.restore(); }
    if (sD) { g.save(); g.translate(x1, 0); g.scale(-1, 1); g.drawImage(c, c.width - sD, 0, sD, c.height, -sD, 0, sD, c.height); g.restore(); }
    if (pinta) {
      var antes = ctx; ctx = g;
      g.save(); g.setTransform(k, 0, 0, k, (mE - (c.xMundo || 0)) * k, 0);
      try { pinta(); } finally { ctx = antes; g.restore(); }
    }
    // escurecido leve para fora, como a beira de uma folha pintada
    if (sE) { var gE = g.createLinearGradient(0, 0, sE, 0); gE.addColorStop(0, 'rgba(20,12,6,0.22)'); gE.addColorStop(1, 'rgba(20,12,6,0)'); g.fillStyle = gE; g.fillRect(0, 0, sE, n.height); }
    if (sD) { var gD = g.createLinearGradient(x1, 0, x1 + sD, 0); gD.addColorStop(0, 'rgba(20,12,6,0)'); gD.addColorStop(1, 'rgba(20,12,6,0.22)'); g.fillStyle = gD; g.fillRect(x1, 0, sD, n.height); }
    pinturaDeFundo(g, n.width, n.height, k);
    return n;
  }
  /* ---- arte nova nos cenários: manchas de aquarela (o pigmento junta mais em uns lugares),
     papel com grão e fibras, e as bordas um pouco mais escuras, como folha pintada ---- */
  var manchasFundo = {};
  function pinturaDeFundo(g, pw, ph, k) {
    if (!GUACHE) return;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    // as manchas são borradas: pintadas em 1/6 da resolução, guardadas por tamanho e
    // esticadas de uma vez (antes eram ~140 degradês grandes a cada fundo montado)
    var ch = Math.round(pw / 6) + 'x' + Math.round(ph / 6) + '@' + k.toFixed(2), m = manchasFundo[ch];
    if (!m) {
      var q = 6, mw = Math.max(1, Math.round(pw / q)), mh = Math.max(1, Math.round(ph / q));
      m = document.createElement('canvas'); m.width = mw; m.height = mh;
      var mg = m.getContext('2d'), n = Math.round(pw * ph / (k * k) / 9000);
      for (var i = 0; i < n; i++) {
        var x = semente(i, 11) * mw, y = semente(i, 12) * mh, r = (30 + semente(i, 13) * 110) * k / q;
        var claro = semente(i, 14) > 0.55;
        var gr = mg.createRadialGradient(x, y, r * 0.15, x, y, r);
        gr.addColorStop(0, claro ? 'rgba(255,250,225,0.07)' : 'rgba(70,45,20,0.06)');
        gr.addColorStop(0.75, claro ? 'rgba(255,250,225,0.04)' : 'rgba(70,45,20,0.035)');
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        mg.fillStyle = gr; mg.fillRect(x - r, y - r, r * 2, r * 2);
      }
      var nomes = Object.keys(manchasFundo); if (nomes.length > 8) delete manchasFundo[nomes[0]];
      manchasFundo[ch] = m;
    }
    g.imageSmoothingEnabled = true;
    g.drawImage(m, 0, 0, pw, ph);
    if (padraoGrao === null) granular(document.createElement('canvas').getContext('2d'), 1, 1);
    // com a camada de grão em CSS o fundo sai sem grão (a camada põe por cima)
    if (padraoGrao && !GRAO_CSS) {
      g.globalAlpha = 0.85;
      g.fillStyle = padraoGrao;
      if (k > 1.2) { g.scale(k / 1.25, k / 1.25); g.fillRect(0, 0, pw * 1.25 / k, ph * 1.25 / k); }
      else g.fillRect(0, 0, pw, ph);
    }
    g.restore();
  }
  // desenha uma tela do mundo (que pode começar antes de 0) a partir de x
  function telaNoMundo(c, x) { ctx.drawImage(c, x + (c.xMundo || 0), 0, c.larguraMundo || W, H); }
  // retrato estático da carta (envelope de papel com a planta, o nome e o custo num selo),
  // desenhado uma vez por tipo/tamanho/resolução
  var retratos = {};
  // selo desenhado no canto da carta: sol para as plantas do dia, lua para as da noite
  function seloDiaNoite(x, y, noite) {
    circ(x, y, 11, noite ? '#2e3a78' : '#ffe9a8', noite ? '#1b2350' : '#c98a1a', 2);
    if (noite) {
      ctx.beginPath(); ctx.arc(x, y, 6.5, 0, TAU); ctx.arc(x + 3.6, y - 2.4, 5.6, 0, TAU, true);
      ctx.fillStyle = '#ffe680'; ctx.fill('evenodd');
      circ(x + 5, y + 5, 1.1, '#fff6cc');
    } else {
      ctx.save(); ctx.translate(x, y); ctx.scale(0.5, 0.5); desenharSol(0, 0, 10, 0.4); ctx.restore();
    }
  }
  // nome que cabe na carta: uma linha, ou duas, ou fonte menor (nunca abaixo de 11 px)
  function linhasDoNome(nome, larg) {
    var fonte = function (tam) { return '900 ' + tam + 'px ' + FONTE; };
    ctx.font = fonte(12.5);
    if (ctx.measureText(nome).width <= larg) return { linhas: [nome], tam: 12.5 };
    var partes = nome.match(/[^ -]+[ -]?/g) || [nome], melhor = null;
    for (var i = 1; i < partes.length; i++) {
      var l1 = partes.slice(0, i).join('').trim(), l2 = partes.slice(i).join('').trim();
      var maior = Math.max(ctx.measureText(l1).width, ctx.measureText(l2).width);
      if (!melhor || maior < melhor.maior) melhor = { linhas: [l1, l2], maior: maior };
    }
    var linhas = melhor ? melhor.linhas : [nome];
    for (var tam = 12.5; tam >= 11; tam -= 0.5) {
      ctx.font = fonte(tam);
      var cabe = true;
      for (var j = 0; j < linhas.length; j++) if (ctx.measureText(linhas[j]).width > larg) cabe = false;
      if (cabe) return { linhas: linhas, tam: tam };
    }
    return { linhas: linhas, tam: 11 };
  }
  // carta de semente: o mesmo estilo para todas; dia ou noite fica só no selo
  function retratoCarta(tipo, w, h, comNome, dorme) {
    var k = escalaReal(), chave = tipo + '|' + w + '|' + h + '|' + (comNome ? 1 : 0) + '|' + (dorme ? String(dorme) : 0) + '|' + k;
    var r = retratos[chave];
    if (r) return r;
    var def = L.PLANTAS[tipo], noite = !!def.noite;
    r = retratos[chave] = telaFora(w + 8, h + 8, k, function () {
      ctx.translate(4, 2);
      var nome = comNome ? linhasDoNome(def.nome, w - 10) : null;
      var altNome = nome ? (nome.linhas.length > 1 ? 30 : 18) : 0;
      caixa(0, 4, w, h, 10, 'rgba(60,35,15,0.22)');
      caixa(0, 0, w, h, 10, '#fbf0d4', '#b48a52', 2.5);
      // aba do envelope
      ctx.beginPath(); ctx.moveTo(4, 4); ctx.lineTo(w / 2, 16); ctx.lineTo(w - 4, 4);
      ctx.strokeStyle = 'rgba(150,100,40,0.3)'; ctx.lineWidth = 2; ctx.stroke();
      // carta baixa (caderno de 4 linhas): a faixa "Dorme" fica por cima do pé do desenho
      var sobre = h < 112, faixa = dorme && !sobre ? 15 : 0;
      var ah = h - 28 - altNome - faixa;
      caixa(6, 8, w - 12, ah, 8, '#bfe6ff');
      ctx.save(); ctx.beginPath(); rret(6, 8, w - 12, ah, 8); ctx.clip();
      elip(w / 2, 8 + ah - 4, w * 0.36, 6, 0, 'rgba(40,90,30,0.25)');
      ctx.translate(w / 2, 8 + ah - 4);
      var es = ESCALA_ICONE[tipo] * Math.min(w / 82, (ah + 10) / 82);
      ctx.scale(es, es);
      desenharPlantaIcone(tipo, 0.6, tipo === 'abobora' || tipo === 'pequi' || tipo === 'cabaca' ? { estagio: 0, dormindo: dorme } : { dormindo: dorme });
      if (dorme) desenharTouca(tipo);
      ctx.restore();
      if (dorme) {
        // faixa no pé do desenho: esta dorme de noite
        var fy = sobre ? ah - 8 : 9 + ah;
        caixa(2, fy, w - 4, 14, 5, '#26306a');
        texto(dorme === 'dia' ? 'Dorme de dia' : 'Dorme à noite', w / 2, fy + 7, 11, '#e8eeff', { fonte: FONTE, peso: '800' });
      }
      if (nome) {
        // o nome fica logo abaixo do desenho (e da faixa "Dorme à noite"), sem encostar em nada
        var y0 = h - 20 - altNome + 8;
        for (var li = 0; li < nome.linhas.length; li++) texto(nome.linhas[li], w / 2, y0 + li * 12, nome.tam, '#4a2f22', { fonte: FONTE, peso: '900' });
      }
      seloDiaNoite(14, 15, noite);
      // selo do custo
      circ(15, h - 12, 11, '#ffd23f', '#c98a1a', 2);
      ctx.save(); ctx.translate(15, h - 12); ctx.scale(0.55, 0.55); desenharSol(0, 0, 10, 0.4); ctx.restore();
      texto(String(def.custo), w / 2 + 8, h - 11, 17, '#4a2f22', { fonte: FONTE, peso: '900' });
    });
    r.kw = w + 8; r.kh = h + 8;
    return r;
  }
  function cartaoPlanta(x, y, w, h, tipo, t, opcoes) {
    opcoes = opcoes || {};
    var r = retratoCarta(tipo, w, h, !!opcoes.comNome, opcoes.dorme || false);
    var hov = !opcoes.apagado && sobre(x, y, w, h);
    if (hov) {
      ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(1.06, 1.06); ctx.translate(-(x + w / 2), -(y + h / 2));
      ctx.drawImage(r, x - 4, y - 2, r.kw, r.kh);
      ctx.restore();
    } else ctx.drawImage(r, x - 4, y - 2, r.kw, r.kh);
    // escolhida: só um pouco apagada (o check verde diz o resto)
    if (opcoes.apagado) caixa(x, y, w, h, 10, 'rgba(255,250,235,0.24)');
    if (opcoes.marcado) {
      circ(x + w - 10, y + 10, 13, '#1e9b4b', '#0f5a2a', 2.5);
      ctx.beginPath(); ctx.moveTo(x + w - 16, y + 10); ctx.lineTo(x + w - 11, y + 15); ctx.lineTo(x + w - 3, y + 5);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.stroke();
    }
  }
  // tábua de madeira clara (barra de sementes e menu)
  function tabua(x, y, w, h) {
    caixa(x, y + 5, w, h, 14, 'rgba(60,35,15,0.28)');
    caixa(x, y, w, h, 14, '#d9a866', '#9a6a34', 3);
    for (var v = 1; v < 3; v++) linha(x + 10, y + v * h / 3, x + w - 10, y + v * h / 3, 'rgba(154,106,52,0.35)', 2);
    for (var n = 0; n < 6; n++) elip(x + 30 + pseudo(n + 11) * (w - 60), y + 10 + pseudo(n + 31) * (h - 20), 6, 2.5, 0, 'rgba(154,106,52,0.25)');
    circ(x + 12, y + 12, 3.5, '#8a5a2a'); circ(x + w - 12, y + 12, 3.5, '#8a5a2a');
    circ(x + 12, y + h - 12, 3.5, '#8a5a2a'); circ(x + w - 12, y + h - 12, 3.5, '#8a5a2a');
  }
  // faixa de festa ("Lá vem a turma!", "Última onda!", início de fase)
  function faixaFesta(x, y, w, cor) {
    var h = 86;
    ctx.save(); ctx.translate(x, y);
    for (var s = -1; s <= 1; s += 2) {
      ctx.beginPath(); ctx.moveTo(s * w / 2, -h / 2 + 14); ctx.lineTo(s * (w / 2 + 50), -h / 2 + 14); ctx.lineTo(s * (w / 2 + 30), 6); ctx.lineTo(s * (w / 2 + 50), h / 2 + 2); ctx.lineTo(s * w / 2, h / 2 + 2); ctx.closePath();
      ctx.fillStyle = escurecer(cor); ctx.fill();
    }
    caixa(-w / 2, -h / 2, w, h, 12, cor, escurecer(cor), 4);
    for (var b = 0; b < 9; b++) {
      var bx = -w / 2 + 20 + b * (w - 40) / 8;
      ctx.beginPath(); ctx.moveTo(bx - 9, -h / 2 + 4); ctx.lineTo(bx + 9, -h / 2 + 4); ctx.lineTo(bx, -h / 2 + 18); ctx.closePath();
      ctx.fillStyle = CORES_BANDEIRA[b % CORES_BANDEIRA.length]; ctx.fill();
    }
    ctx.restore();
  }
  // camada estática do menu: caderno, tábua e títulos — montada uma vez ao abrir
  // o caderno é igual em todas as fases com o mesmo número de vagas: monta uma vez só e reaproveita
  // (assim a camada do DOM não é recriada nem reenviada à placa de vídeo a cada abertura)
  var camadasMenuProntas = {};
  function montarCamadaMenu(es, info) {
    var k = escalaReal();
    var arraial = es.fase === 'arraial';
    var chaveC = info.lim + '|' + (arraial ? 1 : 0) + '|' + k;
    if (camadasMenuProntas[chaveC]) return camadasMenuProntas[chaveC];
    var c = telaFora(W, H, k, function () {
      var lim = info.lim, larg = lim * SLOT_P + 24, bx = (W - larg) / 2;
      tabua(bx, 8, larg, SLOT_H + 20);
      for (var i = 0; i < lim; i++) {
        var p = posBarraEscolha(i, lim);
        ctx.setLineDash([6, 6]);
        caixa(p.x, p.y, p.w, p.h, 10, 'rgba(255,255,255,0.18)', 'rgba(110,70,30,0.55)', 2.5);
        ctx.setLineDash([]);
      }
      // caderno aberto
      var cx = 22, cy = 128, cw = 668, ch = 470;
      caixa(cx + 4, cy + 8, cw, ch, 18, 'rgba(30,20,10,0.28)');
      caixa(cx, cy, cw, ch, 18, '#fffaf0', '#b9a98a', 3);
      for (var l = cy + 60; l < cy + ch - 8; l += 26) linha(cx + 14, l, cx + cw - 14, l, 'rgba(110,160,220,0.28)', 1.5);
      linha(cx + 64, cy + 10, cx + 64, cy + ch - 10, 'rgba(230,90,90,0.35)', 2);
      for (var a = 0; a < 12; a++) { circ(cx + 30 + a * 55, cy + 2, 7, '#cfd6e0', '#8a96a8', 2); }
      // plaquinha das lendas na rua
      caixa(W - 300, 132, 270, 40, 10, '#d9a866', '#9a6a34', 3);
      linha(W - 240, 172, W - 240, 196, '#9a6a34', 6); linha(W - 90, 172, W - 90, 196, '#9a6a34', 6);
      texto(arraial ? 'Na rua: todas as lendas!' : 'Na rua: lendas desta fase', W - 165, 153, 17, '#4a2f22', { fonte: FONTE, peso: '900' });
    });
    c.kf = k;
    camadasMenuProntas[chaveC] = c;
    return c;
  }
  // título do caderno (muda por fase): numa telinha própria, guardada
  var titulosMenu = {};
  function tituloDoMenu(es) {
    var arraial = es.fase === 'arraial', k = escalaReal();
    var titulo = arraial ? 'Modo Arraial' : 'Fase ' + es.fase + ' · ' + faseInfo(es.fase, es.cap).nome;
    var ch = titulo + '|' + k;
    return titulosMenu[ch] || (titulosMenu[ch] = telaFora(660, 52, k, function () {
      texto(titulo, 330, 26, 28, '#1e9b4b', { contorno: '#fff', lw: 6 });
    }));
  }
  // rua à direita do jardim (fundo estático, numa tela própria)
  var ruasProntas = {};
  function montarRua(cen) {
    var chaveR = cen + '|' + escalaReal();
    return ruasProntas[chaveR] || (ruasProntas[chaveR] = alargar(montarRuaNova(cen), false, true));
  }
  function montarRuaNova(cen) {
    var noite = cen === 'noite', tarde = cen === 'arraial';
    if (cen === 'floresta') return telaFora(RUA_W, H, escalaReal(), ruaFloresta);
    return telaFora(RUA_W, H, escalaReal(), function () {
      ctx.save(); ctx.translate(-W + RUA_W, 0);
      if (noite) ceuNoite(110, false); else if (tarde) ceuTarde(110); else ceu(110);
      ctx.restore();
      if (noite) {
        circ(RUA_W - 90, 46, 26, '#fff6cc', '#e0d39a', 2); circ(RUA_W - 98, 40, 5, 'rgba(200,185,120,0.5)'); circ(RUA_W - 80, 54, 4, 'rgba(200,185,120,0.5)');
      } else if (!tarde) nuvem(RUA_W - 160, 24, 0.5);
      // muro baixo do outro lado da rua
      var cm = noite ? '#7b7aa8' : (tarde ? '#e9b26a' : '#f4c95d');
      ctx.fillStyle = cm; ctx.fillRect(0, 62, RUA_W, 50);
      ctx.fillStyle = noite ? '#a3a2c8' : '#fbe7b0'; ctx.fillRect(0, 56, RUA_W, 10);
      for (var tj = 0; tj < 8; tj++) linha(tj * 70 + 20, 70, tj * 70 + 20, 110, 'rgba(0,0,0,0.08)', 2);
      // calçada de pedra portuguesa (ondas pretas e brancas)
      ctx.fillStyle = noite ? '#c9c6d8' : '#f3efe6'; ctx.fillRect(0, 112, RUA_W, H - 112);
      ctx.fillStyle = noite ? '#2a2a3a' : '#222';
      for (var yy = 112; yy < H; yy += 4) {
        var off = Math.sin(yy / 22) * 14;
        ctx.fillRect(14 + off, yy, 16, 4);
        ctx.fillRect(RUA_W - 60 + off, yy, 16, 4);
      }
      // asfalto
      ctx.fillStyle = noite ? '#3a3d52' : '#5b5f6b'; ctx.fillRect(60, 112, RUA_W - 140, H - 112);
      ctx.fillStyle = noite ? '#4a4d62' : '#6b6f7b'; ctx.fillRect(60, 112, 6, H - 112); ctx.fillRect(RUA_W - 86, 112, 6, H - 112);
      for (var fx = 130; fx < H; fx += 70) caixa(RUA_W / 2 - 46, fx, 12, 38, 4, noite ? '#d8c86a' : '#ffe680');
      // orelhão
      var ox = RUA_W - 40, oy = 160;
      linha(ox, oy + 30, ox, oy + 110, '#8a8f9a', 6);
      ctx.beginPath(); ctx.ellipse(ox, oy + 18, 30, 34, 0, Math.PI * 1.05, Math.PI * 1.95 + 0.1); ctx.lineTo(ox + 28, oy + 40); ctx.lineTo(ox - 28, oy + 40); ctx.closePath();
      ctx.fillStyle = '#f2a516'; ctx.fill(); ctx.strokeStyle = '#a86a00'; ctx.lineWidth = 3; ctx.stroke();
      caixa(ox - 8, oy + 14, 16, 20, 3, '#5a6a7a', '#3a4450', 2);
      // poste
      var px0 = 90;
      linha(px0, 112, px0, 640, noite ? '#5a5e70' : '#8a8f9a', 9);
      linha(px0, 120, px0 + 54, 112, noite ? '#5a5e70' : '#8a8f9a', 6);
      caixa(px0 + 42, 104, 30, 12, 5, noite ? '#ffe680' : '#d8dce2', '#5a5e70', 2);
      if (noite) {
        var g = ctx.createRadialGradient(px0 + 57, 120, 6, px0 + 57, 300, 220);
        g.addColorStop(0, 'rgba(255,220,110,0.55)'); g.addColorStop(1, 'rgba(255,220,110,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(px0 + 44, 116); ctx.lineTo(px0 + 70, 116); ctx.lineTo(px0 + 200, 600); ctx.lineTo(px0 - 90, 600); ctx.closePath(); ctx.fill();
      }
    });
  }
  // lendas paradas na rua, respirando (poses do cache de sprites)
  function desenharLendasDaRua(es, t) {
    for (var i = 0; i < es.rua.length; i++) {
      var r = es.rua[i], x = r.x, y = r.y;
      var enc = es.cap === 4;
      var st = lendaParada(r.tipo, 0, { estado: 'parado', idade: 0, encantada: enc });
      if (r.tipo === 'coronel') { palanqueDaRua(x, y, r.corpo, t); continue; }
      ctx.save(); ctx.translate(x, y);
      // cabe na vaga: a altura do desenho vira a altura da vaga
      var cxR = Sprites.caixa(r.tipo), altR = cxR ? -cxR[1] : 120, largR = cxR ? cxR[2] : 90;
      var esc = Math.min(1, r.corpo / altR, r.largura * 1.5 / largR);
      if (!RM) { var resp = 1 + Math.sin(t * 2.6 + r.id) * 0.025; ctx.scale(esc / resp, esc * resp); }
      else ctx.scale(esc, esc);
      // pose única guardada no cache; a respiração é só a escala acima
      if (Sprites.ligado && Sprites.caixa(r.tipo)) {
        Sprites.desenhar(r.tipo, r.tipo + (enc ? 'E' : '') + '|rua', function (g) { DESENHO_LENDA[r.tipo](g, 0, 0, 0.6, st); });
      } else DESENHO_LENDA[r.tipo](ctx, 0, 0, 0.6, st);
      ctx.restore();
      var def = L.INIMIGOS[r.tipo], fx = faseInfo(es.fase, es.cap) || {};
      if (r.destaque && (def.chefe || (fx.novas && fx.novas.indexOf(r.tipo) >= 0))) {
        var ty = y - r.corpo - 24;
        caixa(x - 30, ty, 60, 22, 8, def.chefe ? '#c0392b' : '#ffd23f', def.chefe ? '#7b1a12' : '#a8780a', 2.5);
        texto(def.chefe ? 'CHEFE' : 'NOVA', x, ty + 12, 13, def.chefe ? '#fff' : '#4a2f22', { fonte: FONTE, peso: '900' });
      }
    }
  }
  // cena do mundo (jardim + rua) vista pela câmera
  function desenharCena(t) {
    var e = ui.estado;
    if (ui.fundo && ui.fundo.kf !== escalaReal()) ui.fundo = montarFundo(e);
    if (ui.rua && ui.rua.kf !== escalaReal()) ui.rua = montarRua(tipoCenario(e));
    ctx.save();
    // com o caderno numa camada embaixo do canvas, o mundo (tocos, carrinhos, vagalumes) é recortado
    // em volta do caderno e da tábua: a ordem fica fundo → gramado → lendas → efeitos → interface
    var esM = ui.escolha;
    if (camadas.menu && esM && esM.comMenu) {
      var dyM = deslocMenu(esM), limM = escolhaInfo(esM).lim, largT = limM * SLOT_P + 24;
      ctx.beginPath(); ctx.rect(VX0 - 10, -10, VW + 20, H + 20);
      ctx.rect(22, 128 + dyM, 672, 478); ctx.rect((W - largT) / 2, 8 + dyM, largT, SLOT_H + 25);
      ctx.clip('evenodd');
    }
    ctx.translate(-ui.cam, 0);
    if (!camadas.fundo) {
      if (ui.fundo) telaNoMundo(ui.fundo, 0);
      if (ui.rua) telaNoMundo(ui.rua, W);
    }
    desenharTocos(e, t);
    if (tipoCenario(e) === 'noite') desenharVagalumes(t, W + RUA_W);
    for (var c = 0; c < e.carrinhos.length; c++) {
      ctx.save(); ctx.translate(px(e.carrinhos[c].x), pyPe(e.carrinhos[c].linha)); desenharCarrinho(t, false); ctx.restore();
    }
    if (ui.escolha) desenharLendasDaRua(ui.escolha, t);
    ctx.restore();
  }
  // entrada: o menu sobe de baixo (250 ms); saída: desce (250 ms)
  function deslocMenu(es) {
    var ent = es.etapa === 'saindo' ? 1 - suave(es.et / SAIDA_DUR) : (RM ? 1 : molinha(es.t / 0.28));
    return (1 - ent) * 620;
  }
  function desenharEscolha(t) {
    var es = ui.escolha;
    desenharCena(t);
    if (es.etapa === 'olhando') {
      var ko = Math.min(1, es.et * 3, (OLHAR_DUR - es.et) * 3);
      ctx.save(); ctx.globalAlpha = Math.max(0, ko);
      ctx.translate(W - 250, 70); faixaFesta(0, 0, 330, '#2d6bd6');
      texto('Lá vem a turma!', 0, 2, 38, '#fff', { contorno: '#123a7a', lw: 9 });
      ctx.restore();
      texto('Toque para pular', W - 110, H - 24, 16, '#fff', { fonte: FONTE, peso: '900', contorno: 'rgba(0,0,0,0.5)', lw: 4 });
      registrar(VX0, 0, VW, H, pularAbertura, { semSom: true });
      return;
    }
    if (es.etapa === 'camera') {
      registrar(VX0, 0, VW, H, pularAbertura, { semSom: true });
      return;
    }
    if (!es.comMenu) return;
    var arraial = es.fase === 'arraial';
    var info = escolhaInfo(es), lim = info.lim, disp = info.disp;
    var dy = deslocMenu(es);
    if (!es.camada || es.camada.kf !== escalaReal()) es.camada = montarCamadaMenu(es, info);
    ctx.save(); ctx.translate(0, dy);
    if (!camadas.menu) ctx.drawImage(es.camada, 0, 0, W, H);
    if (!es.titulo || es.titulo.kf !== escalaReal()) es.titulo = tituloDoMenu(es);
    ctx.drawImage(es.titulo, 22 + 334 - 330, 128 + 30 - 26, 660, 52);
    var voando = null;
    for (var vv = 0; vv < es.voos.length; vv++) { (voando || (voando = {}))[es.voos[vv].tipo] = es.voos[vv]; }
    // "Seu time" num lugar próprio: plaquinha à direita da tábua
    var pbFim = posBarraEscolha(lim - 1, lim), stx = pbFim.x + pbFim.w + 26;
    caixa(stx, 44, 118, 40, 12, '#fff7df', '#9a6a34', 2.5);
    texto('Seu time', stx + 59, 56, 13, '#7a4b22', { fonte: FONTE, peso: '900' });
    texto(es.lista.length + '/' + lim, stx + 59, 73, 17, es.lista.length >= lim ? '#1e9b4b' : '#4a2f22', { fonte: FONTE, peso: '900' });
    for (var i = 0; i < lim; i++) {
      var pb = posBarraEscolha(i, lim), tipo = es.lista[i];
      if (!tipo) continue;
      if (voando && voando[tipo] && !voando[tipo].volta) {
        caixa(pb.x, pb.y, pb.w, pb.h, 10, 'rgba(255,225,77,0.35)', 'rgba(255,255,255,0.8)', 2.5);
        continue;
      }
      var pulo = es.ultimoPouso && es.ultimoPouso.tipo === tipo ? Math.max(0, 1 - (es.t - es.ultimoPouso.t) / 0.25) : 0;
      if (pulo > 0) { ctx.save(); ctx.translate(pb.x + pb.w / 2, pb.y + pb.h / 2); ctx.scale(1 + 0.12 * pulo, 1 + 0.12 * pulo); ctx.translate(-(pb.x + pb.w / 2), -(pb.y + pb.h / 2)); }
      cartaoPlanta(pb.x, pb.y, pb.w, pb.h, tipo, t);
      if (pulo > 0) ctx.restore();
      (function (tp) { registrar(pb.x, pb.y + dy, pb.w, pb.h, function () { alternarSemente(tp); }, { semSom: true }); })(tipo);
    }
    for (var k = 0; k < disp.length; k++) {
      var pg = posGradeEscolha(k), tp2 = disp[k];
      var marcado = es.lista.indexOf(tp2) >= 0;
      if (voando && voando[tp2] && voando[tp2].volta) continue;
      cartaoPlanta(pg.x, pg.y, pg.w, pg.h, tp2, t, { marcado: marcado, apagado: marcado, comNome: true, dorme: dormeNoMenu(es, tp2) });
      (function (tp) { registrar(pg.x, pg.y + dy, pg.w, pg.h, function () { alternarSemente(tp); }, { semSom: true }); })(tp2);
    }
    // cartas voando entre o caderno e a tábua
    for (var vo = 0; vo < es.voos.length; vo++) {
      var v = es.voos[vo];
      if (v.t < 0 || v.t >= VOO_DUR) continue;
      var pv = suave(v.t / VOO_DUR);
      var vw = v.de.w + (v.para.w - v.de.w) * pv, vh = v.de.h + (v.para.h - v.de.h) * pv;
      var vx = v.de.x + (v.para.x - v.de.x) * pv;
      var vy = v.de.y + (v.para.y - v.de.y) * pv - 70 * Math.sin(Math.PI * pv);
      ctx.save();
      ctx.translate(vx + vw / 2, vy + vh / 2); ctx.rotate((v.volta ? -1 : 1) * 0.4 * Math.sin(Math.PI * pv)); ctx.scale(vw / v.para.w, vh / v.para.h);
      cartaoPlanta(-v.para.w / 2, -v.para.h / 2, v.para.w, v.para.h, v.tipo, t, { comNome: v.volta, dorme: v.volta && dormeNoMenu(es, v.tipo) });
      ctx.restore();
    }
    var aviso = !es.msg && es.lista.length && L.avisoSemExplosiva(arraial ? 'arraial' : es.fase, es.lista, es.cap);
    if (aviso) {
      caixa(40, 556, 632, 32, 10, '#fff1c9', '#c98a1a', 2.5);
      texto('Dica: tem lenda grandona! Uma planta que explode ajuda.', 356, 572, 15, '#7a4b10', { fonte: FONTE, peso: '900' });
    }
    if (es.msg && es.msg.suave) {
      // aviso suave: só um lembrete, não um erro
      caixa(196, 556, 320, 32, 10, '#e8eeff', '#5b6aa8', 2.5);
      texto(es.msg.texto, 356, 572, 16, '#26306a', { fonte: FONTE, peso: '900' });
    } else if (es.msg) texto(es.msg.texto, 356, 572, 20, '#fff', { fonte: FONTE, peso: '900', contorno: '#c0392b', lw: 6 });
    ctx.restore();
    botaoMadeira(30, 616, 190, 64, 'Voltar', function () { sairDaPartida(56, 648); }, '#e07a1f');
    var pronto = es.lista.length > 0;
    botaoMadeira(W - 300, 610, 270, 74, 'Bora plantar!', confirmarEscolha, pronto ? '#2fa84f' : '#8a8a8a');
  }

  /* ---- Almanaque do Folclore ---- */
  function lendasEncontradas() {
    var r = ui.progresso.vistos.slice();
    var ate = ui.progresso.completo ? L.TOTAL_FASES : ui.progresso.liberadas - 1;
    for (var n = 1; n <= ate; n++) {
      var ls = L.lendasDaFase(n);
      for (var i = 0; i < ls.length; i++) if (r.indexOf(ls[i]) < 0) r.push(ls[i]);
    }
    // Capítulo 2: as lendas das fases já vencidas da noite
    // Capítulos 2, 3 e 4: as lendas das fases já vencidas
    for (var cn = 2; cn <= 4; cn++) {
      var c2 = ui.progresso.capitulos && ui.progresso.capitulos[cn];
      if (!c2) continue;
      var ate2 = c2.completo ? L.TOTAL_FASES : (c2.liberadas || 1) - 1;
      for (var n2 = 1; n2 <= ate2; n2++) {
        var ls2 = L.lendasDaFase(n2, cn);
        for (var j = 0; j < ls2.length; j++) if (r.indexOf(ls2[j]) < 0) r.push(ls2[j]);
      }
    }
    return r;
  }
  function abrirAlmanaque(volta) {
    Som.tocar('abrir');
    irPara('almanaque');
    ui.almanaque = { aba: 'plantas', sel: 'acai', volta: volta || 'titulo', t: 0 };
  }
  function velocidadeTexto(def) {
    var r = def.vel / L.VEL_NORMAL;
    if (r < 0.75) return 'lenta';
    if (r <= 1.1) return 'normal';
    return 'rápida';
  }
  /* Almanaque: a página (livro, abas, grade de fichas, textos) fica numa tela guardada que só é
     refeita quando muda a aba, a ficha escolhida ou o que já foi encontrado; o personagem grande
     da ficha é redesenhado 12 vezes por segundo numa tela própria. Antes tudo era vetor a cada
     quadro (60 bonecos com recorte) e passava de 80 ms por quadro. */
  function listaAlmanaque(plantas) {
    return plantas ? L.ORDEM_PLANTAS.concat(L.ORDEM_NOITE, L.ORDEM_RIO, L.ORDEM_FLORESTA) : L.ORDEM_LENDAS.concat(L.ORDEM_LENDAS2, L.ORDEM_LENDAS3, L.ORDEM_LENDAS4).filter(function (x, i, arr) { return arr.indexOf(x) === i; });
  }
  function achadosAlmanaque(plantas) {
    return plantas ? L.plantasDisponiveis(ui.progresso).concat(L.plantasDisponiveis(ui.progresso, 2), L.capituloLiberado(ui.progresso, 3) ? L.plantasDisponiveis(ui.progresso, 3) : [], L.capituloLiberado(ui.progresso, 4) ? L.plantasDisponiveis(ui.progresso, 4) : []) : lendasEncontradas();
  }
  function gradeAlmanaque(n) {
    var muitas = n > 24;
    return { cols: muitas ? 8 : 6, passoX: muitas ? 52 : 68, passoY: muitas ? 72 : 90, cw: muitas ? 48 : 62, ch: muitas ? 66 : 82, k: muitas ? 0.68 : 0.86 };
  }
  function paginaAlmanaque(al, plantas, lista, achados, gr) {
    // livro aberto
    caixa(30, 70, W - 60, 540, 22, '#f3e3bd', CONT, 4);
    linha(470, 80, 470, 600, 'rgba(90,60,30,0.35)', 4);
    texto('Almanaque do Folclore', W / 2, 38, 44, '#ffe14d', { contorno: '#3b2416', lw: 9 });
    var abas = [['plantas', 'Plantas'], ['lendas', 'Lendas']];
    for (var a = 0; a < abas.length; a++) {
      var ax = 60 + a * 200, ativa = al.aba === abas[a][0];
      caixa(ax, 84, 180, 46, 12, ativa ? '#1e9b4b' : '#c8b48a', CONT, 3);
      texto(abas[a][1], ax + 90, 107, 24, ativa ? '#fff' : '#3b2416', { fonte: FONTE, peso: '900' });
    }
    for (var i = 0; i < lista.length; i++) {
      var tp = lista[i];
      var gx = 50 + (i % gr.cols) * gr.passoX, gy = 146 + Math.floor(i / gr.cols) * gr.passoY;
      var achou = achados.indexOf(tp) >= 0, sel = al.sel === tp;
      caixa(gx, gy, gr.cw, gr.ch, 10, sel ? '#fff7cf' : (L.PLANTAS[tp] && L.PLANTAS[tp].noite) || (L.INIMIGOS[tp] && L.INIMIGOS[tp].capitulo === 2) ? '#d9cfe8' : ((L.ORDEM_RIO.indexOf(tp) >= 0 || (L.INIMIGOS[tp] && L.INIMIGOS[tp].capitulo === 3)) ? '#cfe8e2' : ((L.ORDEM_FLORESTA.indexOf(tp) >= 0 || (L.INIMIGOS[tp] && L.INIMIGOS[tp].capitulo === 4)) ? '#d2e6c0' : '#e9d6a8')), sel ? '#e67e22' : CONT, sel ? 4 : 2.5);
      if (achou) {
        // a figurinha vem da tela guardada; a que ainda não existe é feita nos próximos quadros
        var ic = iconesAlmanaque[chaveIconeAlm(tp, gr)];
        if (ic) ctx.drawImage(ic, gx + 4, gy + 4, gr.cw - 8, gr.ch - 8);
        else (al.pendentes || (al.pendentes = [])).push([tp, gx, gy]);
      } else {
        texto('?', gx + gr.cw / 2, gy + gr.ch / 2 + 2, 40, '#a08a60', { contorno: '#6e5a3a', lw: 3 });
      }
    }
    texto((plantas ? 'Plantas' : 'Lendas') + ' encontradas: ' + lista.filter(function (x) { return achados.indexOf(x) >= 0; }).length + '/' + lista.length,
      260, 560, 18, '#5a3415', { fonte: FONTE, peso: '900' });
    // moldura da ficha (o céu e o chão; o personagem vem por cima, na tela animada)
    var tipo = al.sel, achouSel = achados.indexOf(tipo) >= 0;
    var def = plantas ? L.PLANTAS[tipo] : L.INIMIGOS[tipo];
    caixa(500, 96, 660, 270, 16, gradL(0, 96, 0, 366, al.aba === 'lendas' ? ['#3b3f80', '#1b2a5a'] : ['#a8dcff', '#6fd0ff']), CONT, 3);
    ctx.fillStyle = plantas ? '#4fab33' : '#3f6b2a'; ctx.fillRect(503, 300, 654, 63);
    if (!achouSel) texto('?', 830, 230, 140, 'rgba(255,255,255,0.4)', { contorno: 'rgba(0,0,0,0.3)', lw: 6 });
    if (achouSel) {
      texto(def.nome, 830, 396, 34, '#1e9b4b', { contorno: CONT, lw: 3 });
      var dados = plantas ? 'Custo: ' + def.custo + ' de solzinho  ·  Vida: ' + (def.semVida ? '—' : def.vida)
        : 'Vida: ' + def.vida + '  ·  Velocidade: ' + velocidadeTexto(def) + (def.chefe ? '  ·  CHEFÃO' : '');
      texto(dados, 830, 432, 19, '#7a4b22', { fonte: FONTE, peso: '900' });
      var linhas = quebrarTexto(def.descricao, 620, '800 20px ' + FONTE);
      for (var li = 0; li < linhas.length; li++) texto(linhas[li], 830, 468 + li * 27, 20, '#3b2416', { fonte: FONTE, peso: '800' });
    } else {
      texto('Ainda não encontrado', 830, 410, 30, '#8a6d3f', { contorno: '#f3e3bd', lw: 3 });
      texto(plantas ? 'Continue jogando para ganhar esta planta!' : 'Continue jogando para encontrar esta lenda!', 830, 452, 20, '#7a4b22', { fonte: FONTE, peso: '900' });
    }
  }
  // figurinhas da grade: uma tela pequena por tipo, tamanho e resolução (fica guardada)
  var iconesAlmanaque = {};
  function chaveIconeAlm(tp, gr) { return tp + '|' + gr.cw + '|' + escalaReal(); }
  function fazerIconeAlm(tp, gr) {
    var plantas = !!L.PLANTAS[tp] && !L.INIMIGOS[tp];
    var c = telaFora(gr.cw - 8, gr.ch - 8, escalaReal(), function () {
      ctx.beginPath(); rret(0, 0, gr.cw - 8, gr.ch - 8, 8); ctx.clip();
      ctx.translate(gr.cw / 2 - 4 + (tp === 'boitata' ? -10 : 0), gr.ch - 12);
      var es = (plantas ? ESCALA_ICONE[tp] * 0.85 : ESCALA_LENDA[tp] * 0.55) * gr.k;
      ctx.scale(es, es);
      if (plantas) desenharPlantaIcone(tp, 0); else desenharLendaIcone(tp, 0);
    });
    iconesAlmanaque[chaveIconeAlm(tp, gr)] = c;
    return c;
  }
  // completa a página guardada com as figurinhas que faltam, sem passar de ~6 ms por quadro
  function completarAlmanaque(al, gr) {
    if (!al.pendentes || !al.pendentes.length || !al.pagina) return;
    var t0 = performance.now(), g = al.pagina.getContext('2d'), k = al.pagina.kf;
    g.setTransform(k, 0, 0, k, 0, 0);
    while (al.pendentes.length && performance.now() - t0 < 6) {
      var p = al.pendentes.shift();
      var ic = iconesAlmanaque[chaveIconeAlm(p[0], gr)] || fazerIconeAlm(p[0], gr);
      g.drawImage(ic, p[1] + 4, p[2] + 4, gr.cw - 8, gr.ch - 8);
    }
  }
  function personagemAlmanaque(tipo, plantas, t) {
    var bx = tipo === 'boitata' ? 780 : (tipo === 'boiuna' ? 760 : (tipo === 'coronel' ? 760 : 830));
    ctx.translate(bx, 330);
    if (plantas) { ctx.scale(1.9, 1.9); desenharPlantaIcone(tipo, t, tipo === 'inhame' ? { armado: (t % 6) > 3, progresso: (t % 3) / 3 } : (tipo === 'abobora' ? { estagio: Math.floor(t / 2) % 3 } : {})); return; }
    var def = L.INIMIGOS[tipo];
    var esF = { mapinguari: 0.85, cuca: 0.78, boitata: 1.2, boiuna: 0.62, coronel: 0.95 }[tipo] || Math.min(1.5, ESCALA_LENDA[tipo] * 1.75);
    ctx.scale(esF, esF);
    var extra = { estado: 'andando' };
    if (tipo === 'lobisomem') extra.lobo = (t % 6) > 3;
    if (tipo === 'iara') extra.cantando = (t % 7) < 3;
    if (tipo === 'cuca' || tipo === 'saciRedemoinho') extra.furiosa = (t % 8) > 4;
    if (tipo === 'chibamba') { extra.folhasMax = def.folhas; extra.folhas = def.folhas * (1 - (Math.floor(t / 2.5) % 3) / 2); }
    if (tipo === 'papangu') extra.mascara = (t % 6) < 4;
    if (tipo === 'barbaRuiva') { extra.etapa = Math.floor(t / 3) % 3; extra.fase = 6; }
    if (tipo === 'boto') { extra.homem = (t % 8) > 4; extra.chapeu = 300; }
    if (tipo === 'boiuna') { extra.furiosa = (t % 8) > 4; extra.altLinha = 60; }
    if (tipo === 'cabecaCuia') extra.mergulhado = false;
    if (tipo === 'coronel') { extra.altLinha = 80; extra.discursoT = (t % 8) > 4 ? 1 : 0; extra.falando = true; }
    if (tipo === 'matinta') extra.voando = (t % 6) > 3;
    if (tipo === 'caipora') extra.porco = (t % 6) < 3 ? 1 : 0;
    // no almanaque as lendas da floresta aparecem acordadas, sem o feitiço
    extra.estagio = Math.floor(t / 2.5) % 3;
    desenharLendaIcone(tipo, t, extra);
  }
  function desenharAlmanaque(t) {
    var al = ui.almanaque, k = escalaReal();
    var plantas = al.aba === 'plantas';
    if (!al.lista || al.listaAba !== al.aba) { al.listaAba = al.aba; al.lista = listaAlmanaque(plantas); al.achados = achadosAlmanaque(plantas); }
    var lista = al.lista, achados = al.achados, gr = gradeAlmanaque(lista.length);
    ctx.fillStyle = gradL(0, 0, 0, H, ['#7a4b22', '#5a3415']);
    ctx.fillRect(VX0, 0, VW, H);
    for (var v = 0; v < 12; v++) linha(VX0, 40 + v * 60, VX0 + VW, 40 + v * 60, 'rgba(0,0,0,0.12)', 3);
    var chave = al.aba + '|' + al.sel + '|' + achados.length + '|' + k;
    if (!al.pagina || al.pagina.chave !== chave) {
      al.pendentes = [];
      al.pagina = telaFora(W, H, k, function () { paginaAlmanaque(al, plantas, lista, achados, gr); });
      al.pagina.chave = chave;
    }
    completarAlmanaque(al, gr);
    ctx.drawImage(al.pagina, 0, 0, W, H);
    // personagem da ficha: a pose é guardada numa tela própria e só muda a cada 1,5 s (troca de
    // forma: lobo, máscara, estágio...); no meio tempo ele respira e quica por transformação
    var tipo = al.sel;
    if (achados.indexOf(tipo) >= 0) {
      var tq = RM ? 0 : Math.floor(t / 1.5) * 1.5 + 0.35;
      var bxp = tipo === 'boitata' ? 780 : (tipo === 'boiuna' ? 760 : (tipo === 'coronel' ? 760 : 830));
      var resp = RM ? 1 : 1 + Math.sin(t * 3.2) * 0.025, quica = RM ? 0 : Math.abs(Math.sin(t * 1.6)) * -4;
      ctx.save(); ctx.translate(bxp, 330 + quica); ctx.scale(1 / resp, resp); ctx.translate(500 - bxp, 96 - 330);
      emDois('almanaque', 660, 270, 0, 0, tipo + '|' + tq, function () {
        ctx.beginPath(); rret(3, 3, 654, 264, 14); ctx.clip();
        ctx.translate(-500, -96);
        personagemAlmanaque(tipo, plantas, tq);
      });
      ctx.restore();
      caixa(500, 96, 660, 270, 16, null, CONT, 3);
    }
    // toques: abas e fichas
    for (var a = 0; a < 2; a++) {
      (function (id, ax) { registrar(ax, 84, 180, 46, function () { if (al.aba === id) return; al.aba = id; al.sel = id === 'plantas' ? 'acai' : 'curupira'; Som.tocar('pagina'); }, { semSom: true }); })(a ? 'lendas' : 'plantas', 60 + a * 200);
    }
    for (var i = 0; i < lista.length; i++) {
      (function (id, gx, gy) { registrar(gx, gy, gr.cw, gr.ch, function () { if (al.sel !== id) { al.sel = id; Som.tocar(achados.indexOf(id) >= 0 ? 'ficha' : 'clique'); } }, { semSom: true }); })(lista[i], 50 + (i % gr.cols) * gr.passoX, 146 + Math.floor(i / gr.cols) * gr.passoY);
    }
    botao(40, 624, 200, 62, 'Voltar', function () { var v = al.volta; transicao(140, 655, function () { irPara(v); }, { espera: 0.2, zoom: 1.15 }); }, { cor: '#e07a1f', escura: '#94500f', tam: 28 });
  }

  /* ---- HUD do jogo ---- */
  /* ---- barra de sementes: tábua de madeira clara com envelopes de papel ----
     A base (tábua, medalhão do sol e envelopes com retrato e selo do custo) é desenhada
     numa tela guardada que só muda quando o time muda; por cima vêm só a cortina da
     recarga, o cinza sem solzinho, a seleção e o número do sol. */
  function geometriaBarra(n) {
    var passo = Math.min(86, Math.floor(614 / n));
    return { passo: passo, cw: passo - 8, x0: 112, xp: 112 + n * passo + 4 };
  }
  function montarBaseBarra(e) {
    var g = geometriaBarra(e.sementes.length), k = escalaReal();
    var larg = g.xp + 82;
    var c = telaFora(larg + 10, 100, k, function () {
      tabua(4, 2, larg, 90);
      // medalhão do sol
      circ(58, 46, 40, '#f6e3b0', '#b98a3a', 4);
      circ(58, 46, 33, '#fff4d0', '#e0b860', 2);
      for (var i = 0; i < e.sementes.length; i++) {
        var r = retratoCarta(e.sementes[i], g.cw, 82, false);
        ctx.drawImage(r, g.x0 + i * g.passo - 4, 6 - 2, r.kw, r.kh);
        circ(g.x0 + i * g.passo + 10, 16, 9, '#4a2f22', '#fbf0d4', 1.5);
        texto(String(i + 1), g.x0 + i * g.passo + 10, 17, 12, '#fff', { fonte: FONTE, peso: '900' });
      }
    });
    c.chave = e.sementes.join(',') + '|' + k;
    return c;
  }
  function desenharBarra(e, t) {
    var sementes = e.sementes, g = geometriaBarra(sementes.length);
    if (!ui.baseBarra || ui.baseBarra.chave !== sementes.join(',') + '|' + escalaReal()) ui.baseBarra = montarBaseBarra(e);
    ctx.drawImage(ui.baseBarra, 0, 0, ui.baseBarra.larguraMundo, 100);
    var treme = ui.semSol > 0 && !RM ? Math.sin(ui.semSol * 60) * 5 * ui.semSol : 0;
    var pulo = RM ? 1 : 1 + (ui.solPulso || 0) * 0.22;
    ctx.save(); ctx.translate(treme, 0);
    if (ui.semSol > 0) circ(58, 46, 37, null, '#c0392b', 4);
    ctx.save(); ctx.translate(58, 34); ctx.scale(pulo, pulo); desenharSol(0, 0, 11, t); ctx.restore();
    var solTxt = ui.solMostrado == null || ui.solDe !== e ? e.sol : ui.solMostrado;
    texto(String(solTxt), 58, 66, 22, ui.semSol > 0 ? '#c0392b' : '#4a2f22', { fonte: FONTE, peso: '900' });
    ctx.restore();
    for (var i = 0; i < sementes.length; i++) {
      var tipo = sementes[i], def = L.PLANTAS[tipo];
      var x = g.x0 + i * g.passo, y = 6, w = g.cw;
      var sel = ui.selecao === tipo;
      var rec = e.recargas[tipo] || 0;
      var barato = e.sol >= def.custo;
      var tremeC = ui.cartaTreme && ui.cartaTreme.tipo === tipo && !RM ? Math.sin(ui.cartaTreme.t * 60) * 5 * ui.cartaTreme.t * 2 : 0;
      if (sel || tremeC) {
        // carta selecionada sobe um pouquinho (redesenha o retrato por cima)
        var r = retratoCarta(tipo, w, 82, false);
        ctx.drawImage(r, x - 4 + tremeC, y - 2 - (sel ? 4 : 0), r.kw, r.kh);
        if (sel) caixa(x + tremeC, y - 4, w, 82, 10, null, '#e67e22', 4);
      }
      if (!barato && rec <= 0) caixa(x, y, w, 82, 10, 'rgba(70,60,50,0.5)');
      if (rec > 0) {
        // recarga: cortina escura que vai subindo
        var fr = rec / def.recarga;
        ctx.fillStyle = 'rgba(30,20,10,0.55)';
        ctx.fillRect(x + 1, y + 1, w - 2, (82 - 2) * fr);
      }
      (function (tp) {
        registrar(x, y, w, 82, function () { selecionar(tp); }, { semSom: true });
      })(tipo);
    }
    var xp = g.xp;
    var selPa = ui.selecao === 'pa';
    caixa(xp, 6, 74, 82, 10, selPa ? '#fff7cf' : '#e9d6ae', selPa ? '#e67e22' : '#9a6a34', selPa ? 4 : 2.5);
    ctx.save(); ctx.translate(xp + 37, 42); ctx.rotate(-0.6); ctx.scale(0.9, 0.9); desenharPa(); ctx.restore();
    texto('Pá', xp + 37, 77, 16, '#4a2f22', { fonte: FONTE, peso: '900' });
    registrar(xp, 6, 74, 82, function () { selecionar('pa'); }, { semSom: true });

    // barra de ondas
    var bx = 826, by = 50, bw = 190, bh = 22;
    var arraial = e.modo === 'arraial';
    var rotulo = arraial ? 'Arraial · Onda ' + e.arraial.onda + ' · Recorde ' + ui.progresso.recordeArraial : 'Fase ' + e.fase + ' · ' + faseInfo(e.fase, e.capitulo).nome;
    caixa(bx - 16, 4, bw + 32, 84, 14, 'rgba(59,36,22,0.72)', 'rgba(255,255,255,0.25)', 2);
    // com uma planta selecionada, a dica aparece aqui em cima (nada por cima do gramado)
    var selecionando = ui.selecao && e.status === 'jogando' && !ui.pausado && !ui.dialogo;
    if (selecionando) {
      rotulo = ui.selecao === 'pa' ? 'Toque numa planta para arrancar' : 'Toque na grama para plantar';
      texto(rotulo, bx + bw / 2, 24, 14, '#ffe14d', { fonte: FONTE, peso: '900', contorno: CONT, lw: 5 });
    } else texto(rotulo, bx + bw / 2, 24, rotulo.length > 26 ? 15 : 17, '#fff', { fonte: FONTE, peso: '900', contorno: CONT, lw: 5 });
    var chefe = e.chefe && e.chefe.vida > 0 && e.chefe.estado !== 'morrendo' ? e.chefe : null;
    if (chefe) {
      // vida do chefão dentro do painel
      var fc = Math.max(0, chefe.vida / chefe.vidaMax);
      var pulC = chefe.furiosa && !RM ? 0.75 + Math.sin(t * 10) * 0.25 : 1;
      var nomeChefe = L.INIMIGOS[chefe.tipo].nome.toUpperCase();
      texto(chefe.furiosa ? nomeChefe + (chefe.tipo === 'boiuna' ? ' FURIOSA' : ' FURIOSO') : nomeChefe, bx + bw / 2, by - 2, chefe.furiosa ? 12 : 14, chefe.furiosa ? '#ff8a7a' : '#ffe14d', { fonte: FONTE, peso: '900', contorno: CONT, lw: 4 });
      caixa(bx - 4, by + 8, bw + 8, bh + 4, 12, '#3b1020', CONT, 2.5);
      if (fc > 0) caixa(bx, by + 11, bw * fc, bh - 2, 9, gradL(0, by + 11, 0, by + bh + 9, chefe.furiosa ? ['rgba(255,90,60,' + pulC + ')', 'rgba(170,20,20,' + pulC + ')'] : ['#b8f26b', '#4f9d3a']));
    } else {
    caixa(bx - 4, by - 4, bw + 8, bh + 8, 12, '#3b2416');
    caixa(bx, by, bw, bh, 9, '#5b4a2e');
    var prog = L.progressoOndas(e);
    if (prog > 0) caixa(bx + bw - bw * prog, by, bw * prog, bh, 9, gradL(0, by, 0, by + bh, ['#7ee06a', '#2fa84f']));
    var marcos = arraial ? [] : L.marcosOndas(e);
    for (var m = 0; m < marcos.length; m++) {
      var mx = bx + bw - bw * marcos[m];
      linha(mx, by - 12, mx, by + bh, CONT, 3);
      ctx.beginPath(); ctx.moveTo(mx, by - 12); ctx.lineTo(mx + 16, by - 7); ctx.lineTo(mx, by - 1); ctx.closePath();
      ctx.fillStyle = '#e63946'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.5; ctx.stroke();
    }
    var hx = bx + bw - bw * prog;
    circ(hx, by + bh / 2, 13, PELE_CURUPIRA, CONT, 2.5);
    chama(hx - 5, by - 1, 10, 7, t, false); chama(hx + 4, by - 1, 12, 7, t + 1, false);
    circ(hx - 4, by + bh / 2 - 1, 2.5, '#fff'); circ(hx - 5, by + bh / 2 - 1, 1.3, '#000');
    }

    // botão de velocidade (ao lado da pausa)
    var rapido = ui.progresso.velocidade === 1.5;
    var vx = 1034, vy = 23, vw = 82, vh = 46;
    var hovV = sobre(vx, vy, vw, vh);
    caixa(vx, vy + 3, vw, vh, 14, 'rgba(0,0,0,0.3)');
    caixa(vx, vy, vw, vh, 14, rapido ? gradL(0, vy, 0, vy + vh, ['#ffe680', '#f2b705']) : gradL(0, vy, 0, vy + vh, ['#f6e7c1', '#d8c49a']), CONT, hovV ? 4 : 3);
    texto(rapido ? '1.5x' : '1x', vx + vw / 2 + 6, vy + vh / 2 + 1, 24, '#3b2416', { fonte: FONTE, peso: '900' });
    ctx.beginPath(); ctx.moveTo(vx + 10, vy + 15); ctx.lineTo(vx + 20, vy + 23); ctx.lineTo(vx + 10, vy + 31); ctx.closePath();
    ctx.fillStyle = '#3b2416'; ctx.fill();
    registrar(vx, vy, vw, vh, alternarVelocidade, { semSom: true });
    botaoRedondo(1158, 46, 28, iconePausa, function () { ui.pausado = true; ui.selecao = null; });
  }

  /* ---- cabeças por cima da barra: plantas e lendas altas do primeiro caminho passam da altura
     da barra de sementes. A parte que fica embaixo dela é desenhada de novo por cima, meio
     transparente (numa telinha reaproveitada), para a cabeça não "sumir" atrás do menu. ---- */
  var telaTopo = null, ALTO_BARRA = 98;
  function desenharTopos(e, t, itens) {
    var lista = [];
    for (var i = 0; i < itens.length; i++) {
      var it = itens[i];
      var cxT = it.p && it.p.linha === 0 ? Sprites.caixa('P_' + it.p.tipo) : null;
      if (it.p && it.p.linha === 0 && (!cxT || -cxT[1] * ESC_G > pyPe(0) - ALTO_BARRA)) lista.push(it);
      else if (it.e && it.e.linhaVisual < 0.8 && it.e.estado !== 'fugiu') lista.push(it);
    }
    if (!lista.length) return;
    // mesma escala da tela do jogo: assim as poses guardadas servem aqui também (sem desenhar de novo)
    var k = dpr * escala, lw = Math.ceil(VW * k), lh = Math.ceil(ALTO_BARRA * k);
    if (!telaTopo) telaTopo = document.createElement('canvas');
    if (telaTopo.width !== lw || telaTopo.height !== lh) { telaTopo.width = lw; telaTopo.height = lh; }
    var g = telaTopo.getContext('2d'), real = ctx;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, lw, lh);
    g.setTransform(k, 0, 0, k, -VX0 * k + (ui.trX || 0) * k, (ui.trY || 0) * k);
    ctx = g;
    try {
      for (var j = 0; j < lista.length; j++) {
        if (lista[j].p) desenharPlanta(e, lista[j].p, t); else desenharInimigoNoJogo(lista[j].e, t);
      }
    } finally { ctx = real; }
    ctx.save(); ctx.globalAlpha = 0.55;
    ctx.drawImage(telaTopo, VX0, 0, lw / k, ALTO_BARRA);
    ctx.restore();
  }

  function desenharPa() {
    linha(0, -26, 0, 8, CONT, 8);
    linha(0, -26, 0, 8, '#a0703f', 5);
    caixa(-9, -32, 18, 8, 3, '#7a4b22', CONT, 2);
    ctx.beginPath(); ctx.moveTo(-12, 6); ctx.lineTo(12, 6); ctx.lineTo(10, 26); ctx.quadraticCurveTo(0, 36, -10, 26); ctx.closePath();
    ctx.fillStyle = gradL(-12, 0, 12, 0, ['#9aa3ad', '#e9edf1', '#8d96a0']); ctx.fill();
    ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
  }

  function selecionar(tipo) {
    var e = ui.estado;
    if (!e || e.status !== 'jogando') return;
    if (ui.selecao === tipo) { ui.selecao = null; Som.tocar('clique'); return; }
    if (tipo === 'pa') { ui.selecao = 'pa'; Som.tocar('clique'); return; }
    var def = L.PLANTAS[tipo];
    if (e.sol < def.custo || (e.recargas[tipo] || 0) > 0) {
      Som.tocar('erro');
      if (e.sol < def.custo) { ui.semSol = 0.6; Som.tocar('semSol'); }
      ui.cartaTreme = { tipo: tipo, t: 0.5 };
      return;
    }
    ui.selecao = tipo;
    Som.tocar('carta');
  }

  function desenharCaldeirao(x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(RM ? 0 : t * 6);
    elip(0, 0, 18, 14, 0, gradR(-5, -4, 2, 18, ['#555', '#222', '#000']), CONT, 2.5);
    elip(0, -10, 16, 5, 0, '#7cfc00', CONT, 2);
    circ(-5, -12, 3, '#b9ff66'); circ(5, -11, 2, '#b9ff66');
    ctx.restore();
  }

  function desenharJogo(t) {
    var e = ui.estado;
    var i;
    usarGrade(e);
    ctx.save();
    if (ui.trX || ui.trY) ctx.translate(ui.trX, ui.trY);
    if (ui.fundo && ui.estado && ui.fundo.kf !== escalaReal()) ui.fundo = montarFundo(ui.estado);
    if (ui.rua && ui.rua.kf !== escalaReal()) ui.rua = montarRua(tipoCenario(e));
    if (ui.fundo && !camadas.fundo) { telaNoMundo(ui.fundo, 0); if (ui.rua && extD > 0) telaNoMundo(ui.rua, W); }
    var cen = tipoCenario(e);
    if (cen === 'arraial') { fogueira(1172, 672, 0.42, t); fogueira(1172, 400, 0.42, t + 2); }
    if (cen === 'rio') { desenharAguaRio(e, t); desenharCheia(e); }
    if (cen === 'floresta') desenharChaoFloresta(e, t);
    desenharTocos(e, t);
    // aviso do Bicho-Papão: 3 s antes de sair, o caminho pisca e a sombra cresce debaixo da cama
    for (i = 0; i < e.inimigos.length; i++) {
      var sp = e.inimigos[i];
      if (sp.estado !== 'sombra') continue;
      var pisca = RM ? 0.5 : 0.5 + 0.5 * Math.sin(t * 9);
      ctx.fillStyle = 'rgba(90,40,140,' + (0.12 + 0.16 * pisca).toFixed(3) + ')';
      ctx.fillRect(GX, GY + sp.linha * CH, CW * L.COLUNAS, CH);
      var cresce = 1 - Math.max(0, sp.sombraT) / L.PAPAO_SOMBRA;
      elip(px(sp.x), pyPe(sp.linha) - 6, 20 + 26 * cresce, 7 + 8 * cresce, 0, 'rgba(20,0,40,' + (0.35 + 0.3 * cresce).toFixed(3) + ')');
    }

    for (var pg = 0; pg < ui.pegadas.length; pg++) {
      var pe = ui.pegadas[pg];
      ctx.globalAlpha = Math.min(1, pe.t / 2) * 0.55;
      elip(pe.x, pe.y, 7, 3.5, 0, '#2d5a1b');
      for (var d = 0; d < 3; d++) circ(pe.x + 9, pe.y - 3 + d * 3, 1.6, '#2d5a1b');
      ctx.globalAlpha = 1;
    }

    var casa = ui.mouse.dentro ? casaDoPonto(ui.mouse.x, ui.mouse.y) : null;
    if (casa && ui.selecao && e.status === 'jogando' && !ui.pausado && !ui.dialogo) {
      var ok = ui.selecao === 'pa' ? !!L.plantaEm(e, casa.linha, casa.col) : L.podePlantar(e, ui.selecao, casa.linha, casa.col).ok;
      if (ui.selecao !== 'pa') {
        ctx.fillStyle = ok ? 'rgba(255,255,255,0.22)' : 'rgba(200,0,0,0.18)';
        ctx.fillRect(GX, GY + casa.linha * CH, CW * 9, CH);
        ctx.fillRect(GX + casa.col * CW, GY, CW, CH * NLIN);
      }
      if (ok && ui.selecao !== 'pa') {
        ctx.save(); ctx.globalAlpha = 0.5;
        ctx.translate(px(casa.col + 0.5), pyPe(casa.linha));
        desenharPlantaIcone(ui.selecao, t);
        ctx.restore();
      }
    }

    for (var c = 0; c < e.carrinhos.length; c++) {
      var car = e.carrinhos[c];
      if (car.estado === 'usado') continue;
      ctx.save(); ctx.translate(px(car.x), pyPe(car.linha)); ctx.scale(ESC_G, ESC_G);
      if (car.tipo === 'canoa') desenharCanoa(t, car.estado === 'correndo'); else desenharCarrinho(t, car.estado === 'correndo');
      ctx.restore();
      if (car.estado === 'correndo' && !RM) {
        for (var sl = 0; sl < 3; sl++) linha(px(car.x) - 50 - sl * 12, pyPe(car.linha) - 30 - sl * 14, px(car.x) - 80 - sl * 12, pyPe(car.linha) - 30 - sl * 14, 'rgba(255,255,255,0.7)', 3);
      }
    }

    // plantas (e as que acabaram de ser comidas) e lendas, de cima para baixo
    var itens = [];
    for (i = 0; i < e.plantas.length; i++) itens.push({ y: e.plantas[i].linha, z: e.plantas[i].tipo === 'mandacaru' || e.plantas[i].tipo === 'vitoria' ? -1 : 0, p: e.plantas[i] });
    if (e.capim) for (i = 0; i < NLIN; i++) itens.push({ y: i, z: 2, capim: i });
    for (i = 0; i < ui.fantasmas.length; i++) itens.push({ y: ui.fantasmas[i].p.linha, z: 0, f: ui.fantasmas[i] });
    for (i = 0; i < e.inimigos.length; i++) if (e.inimigos[i].estado !== 'fugiu') itens.push({ y: e.inimigos[i].linhaVisual, z: 1, e: e.inimigos[i] });
    itens.sort(function (a, b) { return (a.y - b.y) || (a.z - b.z); });
    for (i = 0; i < itens.length; i++) {
      var it = itens[i];
      if (it.p) desenharPlanta(e, it.p, t);
      else if (it.capim != null) desenharCapimLinha(e, it.capim, t);
      else if (it.f) desenharFantasma(it.f, t);
      else desenharInimigoNoJogo(it.e, t);
    }

    // pedras do Romãozinho voando em arco (por cima da Abóbora)
    for (i = 0; i < e.pedras.length; i++) {
      var pd = e.pedras[i], kp = Math.max(0, Math.min(1, 1 - pd.t / pd.total));
      var pxp = px(pd.x0 + (pd.x1 - pd.x0) * kp), pyp = pyPe(pd.linha) - 70 - Math.sin(kp * Math.PI) * 120;
      elip(pxp, pyPe(pd.linha) - 2, 5, 2, 0, 'rgba(0,0,0,0.2)');
      circ(pxp, pyp, 6, gradR(pxp - 2, pyp - 2, 1, 7, ['#c9c9c9', '#7a7a7a']), CONT, 2);
    }
    // caldeirões da Cuca voando
    for (i = 0; i < e.caldeiroes.length; i++) {
      var cd = e.caldeiroes[i], k = Math.max(0, Math.min(1, 1 - cd.t / 0.8));
      var x0 = px(cd.de.x) - 30, y0 = pyPe(cd.de.linha) - 150;
      var x1 = px(cd.alvo.col + 0.5), y1 = pyPe(cd.alvo.linha) - 50;
      desenharCaldeirao(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 140, 1, t);
    }

    // projéteis
    for (i = 0; i < e.projeteis.length; i++) {
      var pr = e.projeteis[i];
      if (pr.arco) { desenharOurico(pr, t); continue; }
      var prx = px(pr.x), pry = pyPe(pr.guiado ? pr.y : pr.linha) - 60 * ESC_G;
      if (pr.guiado) {
        // espinho da Taboa voando na direção do alvo
        ctx.save(); ctx.translate(prx, pry); ctx.rotate(pr.ang || 0);
        ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-8, -3.5); ctx.lineTo(-5, 0); ctx.lineTo(-8, 3.5); ctx.closePath();
        ctx.fillStyle = '#8a5a2e'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.restore();
        continue;
      }
      elip(prx, pyPe(pr.linha) - 2, 7, 2.5, 0, 'rgba(0,0,0,0.2)');
      if (pr.tipo === 'caju') {
        ctx.save(); ctx.translate(prx, pry); ctx.rotate(RM ? 0 : t * 14);
        ctx.beginPath(); ctx.moveTo(-8, -5); ctx.bezierCurveTo(0, -10, 10, -6, 9, 1); ctx.bezierCurveTo(8, 8, -2, 8, -4, 3); ctx.bezierCurveTo(0, 0, -4, -2, -8, -5); ctx.closePath();
        ctx.fillStyle = '#9c7a4e'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
      } else if (pr.tipo === 'maracuja') {
        circ(prx, pry, 11, 'rgba(140,200,255,0.35)');
        circ(prx, pry, 7.5, gradR(prx - 2, pry - 2, 1, 8, ['#fff6c2', '#f4d03f']), CONT, 2);
        circ(prx + 1, pry, 2.4, '#1a1a1a');
      } else if (pr.tipo === 'jabuticaba') {
        circ(prx, pry + 14, 6.5, '#4a1f6e', '#2a0f40', 2);
        circ(prx - 2, pry + 12, 1.8, 'rgba(255,255,255,0.7)');
      } else if (pr.tipo === 'arrudaSiamesa') {
        desenharBaforada(prx, pry - 6, pr.dir || 1, t + pr.id * 0.37);
      } else if (pr.tipo === 'pauBrasil') {
        desenharLasca(prx, pry);
      } else if (pr.tipo === 'dormideira') {
        circ(prx, pry, 9, 'rgba(255,150,210,0.35)');
        circ(prx, pry, 6.5, '#f06aa8', '#a83a70', 2);
        circ(prx - 2, pry - 2, 1.8, 'rgba(255,255,255,0.8)');
      } else {
        circ(prx, pry, 8, gradR(prx - 2, pry - 3, 1, 9, ['#b56ccc', '#5b1a6e', '#2e0839']), CONT, 2);
        circ(prx - 2.5, pry - 2.5, 2, 'rgba(255,255,255,0.7)');
      }
    }

    // pimenta: a linha inteira pegando fogo
    for (i = 0; i < ui.fogos.length; i++) desenharFogoDaLinha(ui.fogos[i], t);
    if (ui.fx && !RM) for (i = 0; i < ui.fx.length; i++) desenharFx(ui.fx[i], t);

    for (i = 0; i < ui.aneis.length; i++) {
      var an = ui.aneis[i];
      ctx.globalAlpha = Math.max(0, an.vida * 1.6);
      circ(an.x, an.y, an.r, 'rgba(' + an.cor + ',0.25)', 'rgba(' + an.cor + ',0.9)', 5);
      ctx.globalAlpha = 1;
    }
    for (i = 0; i < ui.particulas.length; i++) {
      var p = ui.particulas[i];
      ctx.globalAlpha = Math.max(0, Math.min(1, p.vida / p.max * 1.5));
      if (p.mais) texto('+', p.x, p.y, 26, p.cor, { fonte: FONTE, peso: '900', contorno: '#0d4a22', lw: 4 });
      else circ(p.x, p.y, p.r, p.cor);
      ctx.globalAlpha = 1;
    }
    for (i = 0; i < ui.itens.length; i++) desenharItemCaindo(ui.itens[i], t);
    for (i = 0; i < ui.textos.length; i++) {
      var tx = ui.textos[i], kt = tx.t / tx.dur;
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - kt * kt);
      ctx.translate(tx.x, tx.y - kt * 40);
      var sc = RM ? 1 : 0.6 + Math.min(1, kt * 6) * 0.5;
      ctx.scale(sc, sc);
      texto(tx.texto, 0, 0, tx.tam, tx.cor, { contorno: CONT, lw: 7 });
      ctx.restore();
    }
    for (i = 0; i < ui.baloes.length; i++) desenharBalao(e, ui.baloes[i]);

    if (cen === 'floresta') desenharPorCimaFloresta(e, t);
    for (i = 0; i < e.sois.length; i++) {
      var s = e.sois[i], ps = posSol(s);
      var alfa = s.noChao > L.VIDA_SOL - 2 ? (Math.sin(s.noChao * 14) > 0 ? 1 : 0.3) : 1;
      var sx = ps.x, sy = ps.y;
      if (!RM) {
        // do céu desce balançando como folha; da planta dá um pulinho
        if (s.origem === 'ceu' && !s.noChao) sx += Math.sin(s.idade * 2.6) * 16;
        else if (s.origem !== 'ceu' && s.idade < 0.6) sy -= Math.sin(s.idade / 0.6 * Math.PI) * 34;
      }
      desenharSol(sx, sy, 19, t + s.id, alfa, true);
    }
    for (i = 0; i < ui.voos.length; i++) {
      // voa em arco até o contador
      var v = ui.voos[i], kv = RM ? v.t : v.t * v.t * (3 - 2 * v.t);
      desenharSol(v.x0 + (57 - v.x0) * kv, v.y0 + (36 - v.y0) * kv - Math.sin(kv * Math.PI) * 110, 19 - 6 * kv, t, 1);
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - v.t * 1.2);
      texto('+' + (v.valor || L.VALOR_SOL), v.x0 + 30, v.y0 - 26 - v.t * 40, 28, '#ffe14d', { contorno: '#8a4b00', lw: 6 });
      ctx.restore();
    }
    if (ui.pacote) desenharPacote(ui.pacote, t);
    if (ui.vento > 0 && !RM) {
      // vento soprando folhas quando o chefão chega
      ctx.save(); ctx.globalAlpha = Math.min(1, ui.vento);
      for (var fv = 0; fv < 18; fv++) {
        var kv2 = ((t * (0.5 + pseudo(fv) * 0.4) + pseudo(fv + 9)) % 1);
        var vx2 = W + 40 - kv2 * (W + 120), vy2 = 140 + pseudo(fv + 20) * 520 + Math.sin(t * 3 + fv) * 30;
        ctx.save(); ctx.translate(vx2, vy2); ctx.rotate(t * 5 + fv);
        folha(-7, 0, 7, 0, fv % 3 ? '#8fb431' : '#c9a227', 0.5);
        ctx.restore();
        if (fv % 3 === 0) linha(vx2 + 20, vy2, vx2 + 70, vy2, 'rgba(255,255,255,0.35)', 2);
      }
      ctx.restore();
    }
    ctx.restore();

    if (cen === 'noite') desenharVagalumes(t, W);
    desenharBarra(e, t);
    desenharTopos(e, t, itens);

    if (ui.aviso > 0) {
      var ka = ui.aviso;
      var sca = 1 + (RM ? 0 : Math.max(0, ka - 3.1) * 1.5);
      ctx.save(); ctx.translate(W / 2 + (RM ? 0 : Math.sin(t * 40) * 3), H / 2);
      ctx.scale(sca, sca);
      ctx.globalAlpha = Math.min(1, ka);
      faixaFesta(0, 0, 640, ui.avisoFinal ? '#e63946' : '#2d6bd6');
      texto(ui.avisoTexto || (ui.avisoFinal ? 'Última onda!' : 'Lá vem a turma!'), 0, 4, 70, '#fff', { contorno: ui.avisoFinal ? '#7b0f1a' : '#123a7a', lw: 12 });
      ctx.restore();
    }
    desenharPitaco(t);
    if (ui.avisoOnda) {
      ctx.save(); ctx.globalAlpha = Math.min(1, ui.avisoOnda.t * 1.5);
      texto('Onda ' + ui.avisoOnda.n + '!', W / 2, 190, 64, '#ffe14d', { contorno: '#7b0f3a', lw: 12 });
      ctx.restore();
    }
    if (ui.prepara > 0) {
      // Prepara... Aponta... PLANTA! (0,5 s cada)
      var dur = RM ? 0.9 : 1.5, passo = dur / 3, dec = dur - ui.prepara;
      var ip = Math.min(2, Math.floor(dec / passo)), kp = (dec - ip * passo) / passo;
      var escP = RM ? 1 : (ip === 2 ? 0.6 + molinha(kp * 1.6) * 0.6 : 0.8 + suave(kp * 2) * 0.25);
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(escP, escP);
      ctx.globalAlpha = ip === 2 ? 1 : Math.min(1, (1 - kp) * 3);
      faixaFesta(0, 0, ip === 2 ? 560 : 440, ip === 2 ? '#e63946' : '#2fa84f');
      texto(PREPARA[ip], 0, 2, ip === 2 ? 76 : 60, '#fff', { contorno: ip === 2 ? '#7b0f1a' : '#0f5a2a', lw: 12 });
      ctx.restore();
    }
  }

  function desenharItemCaindo(it, t) {
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, (1.6 - it.t) * 2));
    ctx.translate(it.x, it.y); ctx.rotate(it.rot);
    if (it.tipo === 'gorro') { ctx.scale(0.9, 0.9); gorroSaci(0, t); }
    else if (it.tipo === 'cachimbo') cachimbo(6, 0);
    else if (it.tipo === 'chinelo') chinelo(0, 0, '#2d6bd6');
    else if (it.tipo === 'caco') { ctx.beginPath(); ctx.moveTo(-4, -3); ctx.lineTo(4, -4); ctx.lineTo(1, 5); ctx.closePath(); ctx.fillStyle = 'rgba(200,230,215,0.9)'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.2; ctx.stroke(); }
    else if (it.tipo === 'chapeu') { elip(0, 0, 22, 5, 0, '#e9c46a', CONT, 2); caixa(-11, -14, 22, 14, 5, '#e9c46a', CONT, 2); }
    else if (it.tipo === 'bone') { ctx.beginPath(); ctx.arc(0, 0, 12, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = '#e63946'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke(); caixa(8, -3, 12, 4, 2, '#c1121f', CONT, 1.5); }
    else if (it.tipo === 'bandeira') { caixa(-16, -12, 32, 24, 3, '#1e9b4b', CONT, 2); estrela(0, 0, 7, '#ffe14d'); }
    else if (it.tipo === 'flor') { for (var pf = 0; pf < 5; pf++) { var a = pf / 5 * TAU; circ(Math.cos(a) * 4, Math.sin(a) * 4, 3.2, '#ff8fab', CONT, 1); } circ(0, 0, 2, '#ffd23f'); }
    ctx.restore();
  }

  function sendoComida(e, p) {
    for (var i = 0; i < e.inimigos.length; i++) {
      var en = e.inimigos[i];
      if (en.estado === 'comendo' && en.linha === p.linha && en.x <= p.col + 1.05 && en.x >= p.col + 0.3) return true;
    }
    return false;
  }
  function estadoDaPlanta(e, p) {
    var st = { dormindo: p.dormindo > 0 || !!p.noiteDorme, idade: p.idade };
    var desde = e.tempo - p.ultimaAcao;
    if (p.tipo === 'acai' || p.tipo === 'caju' || p.tipo === 'maracuja') st.acao = desde < 0.18 ? 1 - desde / 0.18 : 0;
    else if (p.tipo === 'boldo') st.acao = desde < 0.8 ? 1 - desde / 0.8 : 0;
    else if (p.tipo === 'ipe') st.brilho = p.timer < 1.2 ? (1.2 - p.timer) / 1.2 : 0;
    else if (p.tipo === 'inhame') { st.armado = p.armado; st.progresso = 1 - p.timer / L.PLANTAS.inhame.arma; }
    else if (p.tipo === 'jaca') { st.pavio = p.timer; st.idade = p.idade; }
    else if (p.tipo === 'pimenta') st.pavio = p.timer / L.PLANTAS.pimenta.pavio;
    else if (p.tipo === 'abobora') st.estagio = L.estagioAbobora(p);
    else if (p.tipo === 'jabuticaba' || p.tipo === 'dormideira') { st.acao = desde < 0.18 ? 1 - desde / 0.18 : 0; st.fechada = !!p.fechada; }
    else if (p.tipo === 'arrudaSiamesa') {
      // cada cabeça tem o seu sopro: estufa a bochecha e recua
      var dF = e.tempo - (p.ultimaF == null ? -9 : p.ultimaF), dT = e.tempo - (p.ultimaT == null ? -9 : p.ultimaT);
      st.soproF = dF < 0.3 ? 1 - dF / 0.3 : 0; st.soproT = dT < 0.3 ? 1 - dT / 0.3 : 0;
    } else if (p.tipo === 'cabaca') st.estagio = L.estagioAbobora(p);
    else if (p.tipo === 'damaDaNoite') { st.aberta = !!p.aberta; st.brilho = p.timer < 1.2 ? (1.2 - p.timer) / 1.2 : 0; }
    else if (p.tipo === 'jambu') st.pavio = p.timer / L.PLANTAS.jambu.pavio;
    else if (p.tipo === 'taboa') st.acao = desde < 0.25 ? 1 - desde / 0.25 : 0;
    else if (p.tipo === 'leque') st.pavio = p.timer / L.PLANTAS.leque.pavio;
    else if (p.tipo === 'mandioca') st.estagio = L.estagioAbobora(p);
    else if (p.tipo === 'samauma') { st.estagio = Math.max(0, Math.min(3, Math.floor((1 - p.timer / L.PLANTAS.samauma.quebra) * 4))); st.acao = 1; }
    else if (p.tipo === 'castanheira' || p.tipo === 'pauBrasil') st.acao = desde < 0.25 ? 1 - desde / 0.25 : 0;
    else if (p.tipo === 'seringueira') st.acao = desde < 0.6 ? 1 - desde / 0.6 : 0;
    else if (p.tipo === 'jatoba') st.estagio = L.estagioAbobora(p);
    else if (p.tipo === 'pequi') st.estagio = p.vida > p.vidaMax * 2 / 3 ? 0 : (p.vida > p.vidaMax / 3 ? 1 : 2);
    else if (p.tipo === 'mandacaru') {
      for (var i = 0; i < e.inimigos.length; i++) {
        var en = e.inimigos[i];
        if (en.estado !== 'morrendo' && en.linha === p.linha && en.x >= p.col - 0.1 && en.x <= p.col + 1.1) { st.acao = 0.5 + 0.5 * Math.abs(Math.sin(e.tempo * 10)); break; }
      }
    }
    return st;
  }

  var SEM_CACHE_PLANTA = { jaca: 1, pimenta: 1, jambu: 1, leque: 1 };
  // altura do topo da planta (a partir do pé), pela caixa do cache
  function alturaDaPlanta(tipo) { var cx = Sprites.caixa('P_' + tipo); return cx ? cx[1] + 6 : -90; }
  // touquinha de dormir (guardada): cone listrado caído para o lado, com pompom
  var telaTouca = null;
  function desenharTouca(tipo) {
    var k = escalaReal();
    if (!telaTouca || telaTouca.kf !== k) {
      telaTouca = telaFora(70, 50, k, function () {
        ctx.translate(30, 40); LIMPO++;
        var cone = new Path2D();
        cone.moveTo(-24, 0); cone.bezierCurveTo(-18, -26, 6, -34, 30, -22); cone.bezierCurveTo(14, -18, 10, -6, 22, 0); cone.closePath();
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#1b3a7a'; ctx.lineWidth = 5; ctx.stroke(cone);
        ctx.fillStyle = '#4f7fe0'; ctx.fill(cone);
        ctx.save(); ctx.clip(cone);
        for (var lst = -20; lst < 34; lst += 12) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(lst, -40, 5, 44); }
        ctx.restore();
        caixa(-27, -5, 52, 9, 4.5, '#fffdf4', '#9aa6c8', 2);
        circ(31, -22, 6, '#fffdf4', '#9aa6c8', 2);
        LIMPO--;
      });
      telaTouca.kf = k;
    }
    var top = alturaDaPlanta(tipo);
    ctx.drawImage(telaTouca, -30 - 2, top - 30, 70, 50);
  }
  function desenharZzz(x, y, t) {
    for (var z = 0; z < 3; z++) {
      var kz = RM ? z / 3 : (t * 0.5 + z / 3) % 1;
      ctx.save(); ctx.globalAlpha = Math.min(1, (1 - kz) * 1.6);
      texto('z', x + 26 + kz * 16 + Math.sin(kz * 6) * 3, y - 4 - kz * 34, 13 + kz * 9, '#cfe3ff', { fonte: FONTE, peso: '900', contorno: '#1b2a5a', lw: 4 });
      ctx.restore();
    }
  }
  // baforada da Arruda Siamesa: bolinha verde-clara com folhinhas (2 quadros guardados), virada para o lado do sopro
  var telasBaforada = {};
  function desenharBaforada(x, y, dir, t) {
    var k = escalaReal(), q = RM ? 0 : Math.floor(t * 8) % 2, ch = q + '|' + k;
    var tb = telasBaforada[ch];
    if (!tb) {
      tb = telasBaforada[ch] = telaFora(44, 36, k, function () {
        ctx.translate(22, 18); LIMPO++;
        circ(0, 0, 14, 'rgba(200,240,215,0.45)');
        circ(2, 0, 9.5, '#c8f0d2', '#6fb88a', 2.5);
        circ(-1, -3, 3, 'rgba(255,255,255,0.85)');
        for (var f = 0; f < 3; f++) {
          var a = (q ? 0.5 : 0) + f * 2.1;
          ctx.save(); ctx.translate(Math.cos(a) * 11 - 3, Math.sin(a) * 9); ctx.rotate(a);
          elip(0, 0, 4.5, 2.2, 0, '#5fae5a', '#2f6b35', 1.5);
          ctx.restore();
        }
        // rastrinho atrás
        circ(-15, 2, 3.5, 'rgba(200,240,215,0.6)'); circ(-21, 4, 2.2, 'rgba(200,240,215,0.45)');
        LIMPO--;
      });
    }
    ctx.save(); ctx.translate(x, y); if (dir < 0) ctx.scale(-1, 1);
    ctx.drawImage(tb, -22, -18, 44, 36);
    ctx.restore();
  }
  function chavePlanta(p, st) {
    if (!Sprites.ligado || RM || !Sprites.caixa('P_' + p.tipo) || st.morte || SEM_CACHE_PLANTA[p.tipo]) return null;
    var f = p.tipo;
    if (st.dormindo) f += 'd';
    if (st.acao) f += 'a' + Math.ceil(st.acao * 3);
    if (st.brilho) f += 'b' + Math.ceil(st.brilho * 3);
    if (p.tipo === 'inhame') f += (st.armado ? 'A' : 'p' + Math.floor(st.progresso * 6));
    if (st.estagio != null) f += 'e' + st.estagio;
    if (st.fechada) f += 'F';
    if (st.aberta) f += 'O';
    if (st.soproF) f += 'f' + Math.ceil(st.soproF * 3);
    if (st.soproT) f += 't' + Math.ceil(st.soproT * 3);
    return f;
  }
  function desenharPlanta(e, p, t) {
    var x = px(p.col + 0.5), y = pyPe(p.linha);
    // em cima da vitória-régia a planta fica um pouco mais alta; boiando na cheia, balança
    if (p.sobreVitoria) y -= 9 * ESC_G;
    if (p.boiando) y -= 6 + (RM ? 0 : Math.sin(t * 2.5 + p.id) * 4);
    var tt = t + p.id * 0.7;
    var st = estadoDaPlanta(e, p);
    var tintas = [];
    var encantada = L.encantada(e, p);
    if (p.dormindo > 0) tintas.push({ cor: 'rgba(40,60,150,0.35)' });
    if (p.queimando > 0) tintas.push({ cor: 'rgba(255,110,20,' + (0.2 + (RM ? 0 : Math.abs(Math.sin(t * 9)) * 0.2)) + ')' });
    if (encantada) tintas.push({ cor: 'rgba(255,120,200,0.2)' });
    if (p._flash > 0) tintas.push({ cor: 'rgba(255,255,255,0.8)', branco: true });
    var empurra = sendoComida(e, p) && !RM ? Math.sin(t * 30) * 2 : 0;
    ctx.save(); ctx.translate(x + empurra, y); if (ESC_G !== 1) ctx.scale(ESC_G, ESC_G);
    if (p.boiando) ctx.rotate(RM ? 0 : Math.sin(t * 2 + p.id) * 0.08);
    var chP = chavePlanta(p, st);
    if (chP) {
      // plantas em dois; nas variações curtas (tiro, brilho) bem menos quadros
      var qP = Sprites.quadroDe(p.dormindo > 0 || p.noiteDorme ? 0 : tt); qP -= qP % (st.acao || st.brilho ? 8 : 2); var tqP = Sprites.tempoDe(qP);
      var cxP = Sprites.caixa('P_' + p.tipo);
      comTinta(tintas, cxP[0] - 16, cxP[1] - 16, cxP[2] + 32, cxP[3] + 32, function (c) {
        var real = ctx; ctx = c;
        Sprites.desenhar('P_' + p.tipo, chP + '|' + qP, function (g) { DESENHO_PLANTA[p.tipo](g, 0, 0, tqP, st); });
        ctx = real;
      });
    } else comTinta(tintas, -80, -150, 160, 170, function (c) { DESENHO_PLANTA[p.tipo](c, 0, 0, p.dormindo > 0 || p.noiteDorme ? 0 : tt, st); });
    // planta do dia de noite: touquinha na cabeça e "zzz"
    if (p.noiteDorme) desenharTouca(p.tipo);
    ctx.restore();
    if (p.noiteDorme) desenharZzz(x, y + alturaDaPlanta(p.tipo), t + p.id);
    if (p.santinho > 0 || p.cipo > 0 || p.susto > 0) efeitosDaPlanta(p, x, y, t);
    if (p.queimando > 0) {
      chama(x - 18, y - 4, 22, 14, t + p.id, false);
      chama(x + 16, y - 6, 18, 12, t + p.id + 1, false);
    }
    if (p.dormindo > 0) {
      var kz = RM ? 0.5 : (t * 0.8) % 1;
      ctx.save(); ctx.globalAlpha = 1 - kz;
      texto('Z', x + 22 + kz * 10, y - 70 - kz * 26, 18 + kz * 10, '#cfe3ff', { contorno: '#1b2a5a', lw: 4 });
      ctx.restore();
    }
    if (encantada && !RM) {
      var kn = (t * 0.9 + p.id * 0.3) % 1;
      ctx.save(); ctx.globalAlpha = 1 - kn;
      texto('♥', x - 14 + Math.sin(kn * 9) * 6, y - 80 - kn * 24, 18, '#ff5d8f', { fonte: FONTE, peso: '900', contorno: CONT, lw: 3 });
      ctx.restore();
    }
    if (p.tipo !== 'jaca' && p.tipo !== 'pimenta' && p.vida < p.vidaMax) {
      var f = Math.max(0, p.vida / p.vidaMax);
      caixa(x - 26, y + 6, 52, 7, 3, 'rgba(0,0,0,0.45)');
      caixa(x - 26, y + 6, 52 * f, 7, 3, f > 0.5 ? '#3ddc84' : (f > 0.25 ? '#ffd23f' : '#e63946'));
    }
    if (ui.selecao === 'pa' && !L.PLANTAS[p.tipo].usoUnico) {
      var cs = ui.mouse.dentro ? casaDoPonto(ui.mouse.x, ui.mouse.y) : null;
      if (cs && cs.linha === p.linha && cs.col === p.col) {
        caixa(x - CW / 2 + 4, GY + p.linha * CH + 4, CW - 8, CH - 8, 10, 'rgba(255,80,60,0.25)', '#e63946', 3);
      }
    }
  }

  function desenharFantasma(f, t) {
    var p = f.p;
    var k = Math.min(1, f.t / f.dur);
    var st = { morte: k, estagio: 2, armado: p.armado };
    DESENHO_PLANTA[p.tipo](ctx, px(p.col + 0.5), pyPe(p.linha), t + p.id * 0.7, st);
  }

  function desenharInimigoNoJogo(inim, t) {
    var e3 = ui.estado;
    // escondida no capim alto: não desenha (só o capim balança)
    if (e3 && e3.capim && L.escondida(e3, inim)) return;
    var x = px(inim.x), y = pyPe(inim.linhaVisual + (inim.duas ? 1 : (inim.tres ? 2 : 0)));
    // tela larga: quem acabou de surgir entra correndo da rua (só no desenho), em vez de aparecer do nada
    if (extD > 0 && inim.x >= 9 && inim.idade < 0.9 && inim.estado !== 'morrendo' && !RM) x += (1 - suave(inim.idade / 0.9)) * (extD + 90);
    var st = estadoDaLenda(inim);
    if (inim.duas || inim.tres) st.altLinha = CH / ESC_G;
    // reações de desenho: fogo, explosão, choque, tranco do tiro, guaraná e virada do lobisomem
    var ag = ui.tempo, dxR = 0, dyR = 0, sxR = 1, syR = 1, fumacinha = 0;
    var kq = inim.queimadoT != null ? ag - inim.queimadoT : -1;
    var kx = inim.explodidoT != null ? ag - inim.explodidoT : -1;
    var kc = inim.choqueT != null ? ag - inim.choqueT : -1;
    var fuligem = 0;
    if (kq >= 0 && kq < 2.4) { fuligem = Math.max(fuligem, kq < 1.2 ? 1 : 1 - (kq - 1.2) / 1.2); fumacinha = Math.max(fumacinha, 1 - kq / 2.4); if (kq < 0.4 && !RM) dyR -= Math.sin(kq / 0.4 * Math.PI) * 26; }
    if (kx >= 0 && kx < 2) {
      fuligem = Math.max(fuligem, kx < 1 ? 0.85 : 0.85 * (2 - kx)); fumacinha = Math.max(fumacinha, 1 - kx / 2);
      if (kx < 0.5 && !RM) { var kk = kx / 0.5; sxR = 1 + 0.28 * (1 - kk) * Math.cos(kk * Math.PI * 3); syR = 1 / sxR; dxR += (1 - kk) * (1 - kk) * 30; }
    }
    if (inim.trancoT != null && !RM) { var ktr = ag - inim.trancoT; if (ktr >= 0 && ktr < 0.12) dxR += (1 - ktr / 0.12) * 5; }
    var choque = kc >= 0 && kc < 0.6;
    if (choque && !RM) dxR += Math.sin(kc * 80) * 4;
    // orientação: o desenho sempre olha para onde a lenda anda. Para a esquerda (rumo às plantas) fica
    // normal; para a direita (dir > 0: recuo do Guaraná, acordada do encanto) fica espelhado, de frente
    // para a base. O espelho é em volta do ponto dos pés, então a posição e a área de acerto não mudam.
    var olhaCasa = inim.dir > 0 ? -1 : 1;
    var kg = inim.guaranaT != null ? ag - inim.guaranaT : 99;
    if (inim.hipnotizado && !st.morte) {
      if (inim.estado === 'andando' && !RM) dyR -= Math.abs(Math.sin((inim.idade || 0) * 5)) * 3;
      // virada ao comer o Guaraná: gira de frente para as plantas até ficar de frente para a base
      if (kg < 0.6 && !RM) { var cg = Math.cos(kg / 0.6 * Math.PI); olhaCasa = Math.abs(cg) < 0.12 ? (cg < 0 ? -0.12 : 0.12) : cg; }
    }
    // lobisomem virando: treme e pisca entre homem e lobo cada vez mais rápido
    var kv = inim.viraLoboT != null ? ag - inim.viraLoboT : 99;
    if (kv >= 0 && kv < 0.65 && !st.morte && !RM) {
      st.lobo = kv > 0.55 ? true : Math.floor(kv * (6 + kv * 40)) % 2 === 1;
      dxR += Math.sin(kv * 95) * 3.5; syR *= 1 + Math.sin(kv / 0.65 * Math.PI) * 0.12; sxR *= 1 + Math.sin(kv / 0.65 * Math.PI) * 0.06;
    }
    // grudada no látex da Seringueira: poça branca nos pés
    if (inim.grudadoT > 0 && !st.morte) { elip(x, y - 2, 30, 8, 0, 'rgba(250,248,236,0.92)', '#c9c3a8', 2); circ(x - 14, y - 8, 5, '#fbf9ef'); circ(x + 10, y - 10, 4, '#fbf9ef'); }
    // quem anda dentro d'água (rio ou margem alagada) fica com as pernas escondidas
    var naAgua = e3 && e3.agua && !NADADORES[inim.tipo] && (L.ehRio(e3, Math.round(inim.linhaVisual)) || L.alagadaCasa(e3, inim.linha, Math.floor(inim.x))) && !st.morte;
    var tintas = [];
    if (inim.lento > 0 && !st.morte) tintas.push({ cor: 'rgba(70,140,255,0.38)' });
    if (inim.flash > 0 && !st.morte) tintas.push({ cor: 'rgba(255,255,255,0.85)', branco: true });
    // fuligem em 4 tons: com a pose guardada, a versão suja também fica guardada (barato)
    var corFuligem = fuligem > 0 && !FX_LEVE ? 'rgba(48,32,26,' + (0.62 * Math.ceil(fuligem * 4) / 4).toFixed(3) + ')' : null;
    if (choque) tintas.push({ cor: Math.floor(kc * 24) % 2 ? 'rgba(255,240,90,0.55)' : 'rgba(255,255,255,0.5)' });
    ctx.save(); ctx.translate(x + dxR, y + dyR); if (sxR !== 1 || syR !== 1) ctx.scale(sxR, syR); if (ESC_G !== 1) ctx.scale(ESC_G, ESC_G);
    if (olhaCasa !== 1) ctx.scale(olhaCasa, 1);
    if (inim.voando && !st.morte) elip(0, -2, 22, 6, 0, 'rgba(20,40,10,0.18)');
    if (naAgua) { ctx.save(); aneisAgua(30, t + inim.id); ctx.restore(); ctx.beginPath(); ctx.rect(-200, -400, 400, 386); ctx.clip(); ctx.translate(0, 14); }
    if (!RM && !st.morte && inim.estado !== 'comendo') {
      var resp = 1 + Math.sin(t * 3 + inim.id) * 0.018;
      ctx.scale(1 / resp, resp);
    }
    var grande = inim.tipo === 'mapinguari' || inim.tipo === 'cuca' || inim.tipo === 'quibungo' || inim.tipo === 'saciRedemoinho' || inim.tipo === 'boiBumba' || inim.estado === 'pousando';
    var qL = Sprites.quadroDe(st.idade || 0);
    if (st.estagio > 0 || inim.estado === 'comendo') qL -= qL % Sprites.passoMachucada(); // machucada ou comendo: em dois
    var chL = chaveLenda(inim, st, qL), tintaPose = null;
    if (corFuligem) { if (chL && !tintas.length) tintaPose = corFuligem; else tintas.push({ cor: corFuligem }); }
    if (chL) {
      // pose guardada: tempo e idade "presos" no quadro da animação
      var tq = Sprites.tempoDe(qL);
      st.idade = tq;
      var cxL = Sprites.caixa(inim.tipo);
      comTinta(tintas, cxL[0] - 16, cxL[1] - 16, cxL[2] + 32, cxL[3] + 32, function (c) {
        var real = ctx; ctx = c;
        Sprites.desenhar(inim.tipo, chL, function (g) { DESENHO_LENDA[inim.tipo](g, 0, 0, tq, st); }, tintaPose);
        ctx = real;
      });
    } else {
      LEVE++;
      try {
        if (inim.tipo === 'coronel') comTinta(tintas, -320, -CH * 3, 640, CH * 3 + 30, function (c) { DESENHO_LENDA.coronel(c, 0, 0, t, st); });
        else comTinta(tintas, -120, grande ? -300 : -200, grande ? 320 : 290, grande ? 330 : 230, function (c) { DESENHO_LENDA[inim.tipo](c, 0, 0, t, st); });
      } finally { LEVE--; }
    }
    ctx.restore();
    var altoR = ({ mapinguari: 220, cuca: 220, quibungo: 200, saciRedemoinho: 250, boiBumba: 150 }[inim.tipo] || 130) * ESC_G;
    // fumacinha de quem levou fogo ou explosão (desenho de carvão, sem machucado)
    if (fumacinha > 0 && !RM) {
      ctx.save();
      for (var fm = 0; fm < (FX_LEVE ? 1 : 3); fm++) {
        var kfm = (t * 0.8 + fm / 3 + inim.id * 0.13) % 1;
        ctx.globalAlpha = fumacinha * 0.55 * (1 - kfm);
        circ(x + dxR - 14 + fm * 14 + Math.sin(kfm * 6 + fm) * 6, y + dyR - altoR * 0.55 - kfm * 60, 8 + kfm * 10, '#5e5450');
      }
      ctx.restore();
    }
    // choque do jambu: faísca pulando em volta
    if (choque && !RM) {
      ctx.save(); ctx.strokeStyle = '#fff36b'; ctx.lineWidth = 3; ctx.globalAlpha = 1 - kc / 0.6;
      var sz = Math.floor(kc * 20);
      for (var fz = 0; fz < 2; fz++) {
        var zx = x + (semente(sz, fz, inim.id) - 0.5) * 70, zy = y - altoR * (0.3 + semente(fz, sz) * 0.5);
        ctx.beginPath(); ctx.moveTo(zx, zy); ctx.lineTo(zx + 8, zy + 10); ctx.lineTo(zx - 2, zy + 14); ctx.lineTo(zx + 8, zy + 26); ctx.stroke();
      }
      ctx.restore();
    }
    // guaraná: o "olhinho" de guaraná flutuando em cima da cabeça (e estrelinhas na virada)
    if (inim.hipnotizado && !st.morte) {
      var gx = x + dxR, gy = y + dyR - altoR - 16 + (RM ? 0 : Math.sin(t * 3 + inim.id) * 3);
      var pg = RM ? 1 : Math.min(1, kg / 0.35);
      ctx.save(); ctx.translate(gx, gy); ctx.scale(pg, pg); ctx.globalAlpha = 0.95;
      elip(0, 0, 11, 9, 0, '#d8322a', CONT, 2.5); elip(0, 1, 7, 6, 0, '#fdfbf2'); circ(0.5, 1.5, 3.4, '#1a1a1a'); circ(-0.6, 0.2, 1.1, '#ffffff');
      ctx.restore();
      if (kg < 0.9 && !RM) {
        ctx.save(); ctx.globalAlpha = 1 - kg / 0.9;
        for (var es = 0; es < 3; es++) { var ae = kg * 9 + es * TAU / 3; texto('★', gx + Math.cos(ae) * 30, gy + 14 + Math.sin(ae) * 9, 16, '#ffe14d', { contorno: CONT, lw: 3 }); }
        ctx.restore();
      }
    }
    if (inim.lento > 0 && !st.morte) {
      var kz = RM ? 0.5 : (t * 0.9 + inim.id * 0.37) % 1;
      ctx.save(); ctx.globalAlpha = 1 - kz;
      texto('z', x + 18 + kz * 8, y - 110 - kz * 20, 16, '#bfe0ff', { contorno: '#1b2a5a', lw: 4 });
      texto('z', x + 30 + kz * 10, y - 126 - kz * 26, 22, '#bfe0ff', { contorno: '#1b2a5a', lw: 4 });
      ctx.restore();
    }
  }

  // desenham a própria água (nadam): não leva o recorte de "pernas na água"
  var NADADORES = { iara: 1, boto: 1, cabecaCuia: 1, cobraNorato: 1, ipupiara: 1, boiuna: 1, minhocao: 1 };

  function desenharBalao(e, b) {
    var x, y;
    if (b.atraso > 0) return; // fala que espera a animação terminar
    if (b.alvo) {
      if (e.inimigos.indexOf(b.alvo) < 0) return;
      var alto = { mapinguari: 220, cuca: 220, quibungo: 200, saciRedemoinho: 250, boiBumba: 150 }[b.alvo.tipo] || 130;
      x = px(b.alvo.x); y = pyPe(b.alvo.linhaVisual) - alto;
    } else if (b.carrinho != null) {
      var car = null;
      for (var i = 0; i < e.carrinhos.length; i++) if (e.carrinhos[i].linha === b.carrinho) car = e.carrinhos[i];
      if (!car) return;
      x = Math.min(W - 200, Math.max(200, px(car.x))); y = pyPe(car.linha) - 130;
    } else { x = b.x; y = b.y; }
    y = Math.max(128, y);
    var fonte = '900 18px ' + FONTE;
    ctx.font = fonte;
    var w = ctx.measureText(b.texto).width + 28;
    x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x));
    ctx.globalAlpha = Math.min(1, b.t * 3);
    caixa(x - w / 2, y - 20, w, 40, 14, '#fff', CONT, 3);
    if (!b.fixo) {
      ctx.beginPath(); ctx.moveTo(x - 8, y + 18); ctx.lineTo(x, y + 34); ctx.lineTo(x + 8, y + 18);
      ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillRect(x - 7, y + 15, 14, 5);
    }
    texto(b.texto, x, y + 1, 18, '#3b2416', { fonte: FONTE, peso: '900' });
    ctx.globalAlpha = 1;
  }

  function desenharPacote(pk, t) {
    ctx.save();
    ctx.translate(pk.x, pk.y);
    if (!RM) {
      ctx.save(); ctx.rotate(t * 0.8);
      for (var r = 0; r < 12; r++) {
        ctx.rotate(TAU / 12);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-14, -120); ctx.lineTo(14, -120); ctx.closePath();
        ctx.fillStyle = 'rgba(255,240,150,0.28)'; ctx.fill();
      }
      ctx.restore();
    }
    var bal = RM ? 0 : Math.sin(t * 4) * 0.08;
    ctx.rotate(bal);
    if (L.PLANTAS[pk.premio]) {
      caixa(-42, -54, 84, 108, 10, '#f6e7c1', CONT, 3);
      caixa(-34, -46, 68, 60, 6, '#a8d8ff');
      ctx.save(); ctx.beginPath(); rret(-34, -46, 68, 60, 6); ctx.clip();
      ctx.translate(0, 12); ctx.scale(0.55, 0.55); desenharPlantaIcone(pk.premio, t); ctx.restore();
      texto(L.PLANTAS[pk.premio].nome, 0, 32, L.PLANTAS[pk.premio].nome.length > 12 ? 10 : 12, '#3b2416', { fonte: FONTE, peso: '900' });
    } else {
      ctx.translate(0, 40);
      desenharPremioIcone(pk.premio, t);
    }
    ctx.restore();
    if (pk.vy === 0) texto('Toque no prêmio!', pk.x, pk.y - 84, 20, '#fff', { fonte: FONTE, peso: '900', contorno: CONT, lw: 5 });
  }

  function desenharDialogo(t) {
    var d = ui.dialogo;
    var fala = d.falas[d.i];
    if (fala.audio) {
      var ultima = d.i >= d.falas.length - 1, acabou = d.chars >= fala.texto.length;
      desenharAudio(fala, d.chars / fala.texto.length, t, acabou ? (ultima ? 'Toque para começar ▶' : 'Toque para continuar ▶') : 'Toque para pular ▶');
      return;
    }
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(VX0, 0, VW, H);
    var falando = d.chars < fala.texto.length;
    ctx.save(); ctx.translate(170, H - 6); ctx.scale(1.55, 1.55); desenharSamuLouco(t, falando); ctx.restore();
    var bx = 330, by = H - 230, bw = W - bx - 30, bh = 200;
    caixa(bx, by + 6, bw, bh, 22, 'rgba(0,0,0,0.3)');
    caixa(bx, by, bw, bh, 22, '#fffaf0', CONT, 4);
    ctx.beginPath(); ctx.moveTo(bx + 2, by + 70); ctx.lineTo(bx - 34, by + 92); ctx.lineTo(bx + 2, by + 110);
    ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillRect(bx - 2, by + 72, 8, 36);
    caixa(bx + 24, by - 22, 190, 42, 12, '#1e9b4b', CONT, 3);
    texto('SamuLouco', bx + 119, by - 1, 26, '#ffe14d', { contorno: '#0d4a22', lw: 5 });
    var visivel = fala.texto.slice(0, Math.floor(d.chars));
    var fonte = '800 27px ' + FONTE;
    var linhas = quebrarTexto(fala.texto, bw - (fala.mostrar ? 190 : 60), fonte);
    ctx.font = fonte; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = '#2b1a10';
    var resto = visivel.length;
    for (var i = 0; i < linhas.length && resto > 0; i++) {
      var parte = linhas[i].slice(0, resto);
      ctx.fillText(parte, bx + 30, by + 34 + i * 36);
      resto -= linhas[i].length + 1;
    }
    if (fala.mostrar) {
      var cx = bx + bw - 90, cy = by + 88;
      var s = RM ? 1 : 1 + Math.sin(t * 4) * 0.04;
      ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
      caixa(-62, -78, 124, 150, 12, '#f6e7c1', CONT, 3);
      caixa(-52, -68, 104, 96, 8, '#a8d8ff');
      ctx.save(); ctx.beginPath(); rret(-52, -68, 104, 96, 8); ctx.clip();
      ctx.translate(0, 22); var em = ESCALA_ICONE[fala.mostrar] / 0.62; ctx.scale(em, em); desenharPlantaIcone(fala.mostrar, t); ctx.restore();
      texto(L.PLANTAS[fala.mostrar].nome, 0, 46, L.PLANTAS[fala.mostrar].nome.length > 14 ? 12 : 15, '#3b2416', { fonte: FONTE, peso: '900' });
      ctx.restore();
    }
    if (!falando) {
      var pisca = RM || Math.sin(t * 6) > -0.3;
      if (pisca) texto(d.i < d.falas.length - 1 ? 'Toque para continuar ▶' : 'Toque para começar ▶', bx + bw - (fala.mostrar ? 170 : 24), by + bh - 26, 18, '#1e9b4b', { fonte: FONTE, peso: '900', alinhar: 'right' });
    }
  }

  function desenharPausa() {
    ctx.fillStyle = 'rgba(10,30,15,0.6)'; ctx.fillRect(VX0, 0, VW, H);
    caixa(W / 2 - 220, 110, 440, 500, 26, '#f6e7c1', CONT, 4);
    texto('Pausado', W / 2, 168, 56, '#1e9b4b', { contorno: CONT, lw: 6 });
    texto('Velocidade: ' + (ui.progresso.velocidade === 1.5 ? '1.5x' : '1x'), W / 2, 214, 20, '#7a4b22', { fonte: FONTE, peso: '900' });
    botao(W / 2 - 160, 234, 320, 62, 'Continuar', function () { ui.pausado = false; });
    botao(W / 2 - 160, 306, 320, 62, ui.estado.modo === 'arraial' ? 'Recomeçar Arraial' : 'Recomeçar fase', function () { iniciarFase(ui.estado.modo === 'arraial' ? 'arraial' : ui.estado.fase, ui.estado.sementes); }, { cor: '#f2a007', escura: '#a36c00', tam: 26 });
    botao(W / 2 - 160, 378, 320, 62, ui.progresso.mudo ? 'Ligar som' : 'Desligar som', alternarMudo, { cor: '#2d7dd2', escura: '#1a4f8a', tam: 26 });
    // música e efeitos separados (só valem com o som ligado)
    var apagado = ui.progresso.mudo;
    botao(W / 2 - 160, 450, 154, 56, 'Música: ' + (ui.progresso.semMusica ? 'não' : 'sim'), function () { ui.progresso.semMusica = !ui.progresso.semMusica; salvar(); }, { cor: apagado ? '#8a8f96' : '#7a4fc2', escura: apagado ? '#5a5f66' : '#4a2d82', tam: 19 });
    botao(W / 2 + 6, 450, 154, 56, 'Efeitos: ' + (ui.progresso.semEfeitos ? 'não' : 'sim'), function () { ui.progresso.semEfeitos = !ui.progresso.semEfeitos; salvar(); }, { cor: apagado ? '#8a8f96' : '#2a9a8e', escura: apagado ? '#5a5f66' : '#16665c', tam: 19 });
    botao(W / 2 - 160, 520, 320, 62, emArraial() ? 'Menu principal' : 'Mapa de fases', function () { sairDaPartida(W / 2, 551); }, { cor: '#e07a1f', escura: '#94500f', tam: 26 });
  }

  function desenharDerrota(t) {
    var e = ui.estado;
    var k = Math.min(1, ui.derrota * 1.5);
    ctx.fillStyle = 'rgba(70,0,0,' + (0.65 * k) + ')'; ctx.fillRect(VX0, 0, VW, H);
    if (ui.derrota < 0.4) return;
    ctx.save(); ctx.translate(W / 2, 200);
    var s = RM ? 1 : 1 + Math.sin(t * 5) * 0.03;
    ctx.scale(s, s);
    texto('As lendas invadiram', 0, -40, 70, '#ffe14d', { contorno: '#5a0a0a', lw: 12 });
    texto('sua casa!', 0, 40, 70, '#ffe14d', { contorno: '#5a0a0a', lw: 12 });
    ctx.restore();
    if (e.modo === 'arraial') {
      texto('Você aguentou até a onda ' + e.arraial.onda + '!  Recorde: ' + ui.progresso.recordeArraial, W / 2, 300, 28, '#fff', { fonte: FONTE, peso: '900', contorno: '#5a0a0a', lw: 6 });
    }
    ctx.save(); ctx.translate(W / 2 - 120, 480); ctx.scale(1.4, 1.4);
    desenharLendaIcone('curupira', t * 2, { estado: RM ? 'parado' : 'andando' }); ctx.restore();
    ctx.save(); ctx.translate(W / 2 + 120, 480); ctx.scale(1.4, 1.4);
    desenharLendaIcone('saci', t * 1.5, { estado: RM ? 'parado' : 'andando' }); ctx.restore();
    var de = e.modo === 'arraial' ? 'arraial' : e.fase;
    botao(W / 2 - 300, 520, 280, 72, 'Tentar de novo', function () { ui.ultimaEscolha = e.sementes.slice(); abrirEscolha(de); }, { tam: 30 });
    botao(W / 2 + 20, 520, 280, 72, emArraial() ? 'Menu principal' : 'Mapa de fases', function () { sairDaPartida(W / 2 + 160, 556); }, { cor: '#e07a1f', escura: '#94500f', tam: 30 });
  }

  var TITULO_PREMIO = {
    espaco: 'Mais um espaço no time!', prata: 'Você ganhou o Troféu de Prata!',
    placa: 'Você ganhou uma placa!', trofeu: 'Você venceu o Capítulo 1!',
    espaco2: 'Mais um espaço no time!', prataNoite: 'Você ganhou o Troféu da Lua!',
    placaCuca: 'Você ganhou uma placa!', trofeuNoite: 'Você venceu o Capítulo 2!',
    espaco3: 'Mais um espaço no time!', bronzeRio: 'Troféu de Bronze do Rio!',
    prataRio: 'Troféu de Prata do Rio!', placaBoiuna: 'Você ganhou uma placa!',
    trofeuRio: 'Você venceu o Capítulo 3!',
    espaco4: 'Mais um espaço no time!', bronzeFloresta: 'Troféu de Bronze da Floresta!',
    placaFloresta: 'Você ganhou uma placa!', prataFloresta: 'Troféu de Prata da Floresta!',
    mapaCoronel: 'Você achou um mapa!', trofeuFloresta: 'Você salvou a Floresta!'
  };
  function desenharPremio(t) {
    var pr = ui.premio;
    if (pr && !pr.tocou) { pr.tocou = true; Som.tocar('desbloqueou'); }
    ctx.fillStyle = gradR(W / 2, H / 2, 40, 760, ['#2fa84f', '#0f5a2a', '#072d14']);
    ctx.fillRect(VX0, 0, VW, H);
    if (!RM) {
      ctx.save(); ctx.translate(W / 2, 300); ctx.rotate(t * 0.25);
      for (var r = 0; r < 16; r++) {
        ctx.rotate(TAU / 16);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-40, -800); ctx.lineTo(40, -800); ctx.closePath();
        ctx.fillStyle = r % 2 ? 'rgba(255,225,77,0.12)' : 'rgba(255,255,255,0.06)'; ctx.fill();
      }
      ctx.restore();
    }
    var planta = !!L.PLANTAS[pr.tipo];
    texto(planta ? 'Você ganhou uma planta nova!' : TITULO_PREMIO[pr.tipo], W / 2, 62, 46, '#ffe14d', { contorno: '#072d14', lw: 10 });
    var entrada = RM ? 1 : Math.min(1, pr.t * 2.2);
    var esc = entrada < 1 ? 0.6 + 0.4 * (1 - Math.pow(1 - entrada, 3)) + Math.sin(entrada * Math.PI) * 0.1 : 1;
    ctx.save(); ctx.translate(W / 2, 310); ctx.scale(esc, esc);
    caixa(-300, -200, 600, 360, 26, '#f6e7c1', CONT, 5);
    caixa(-130, -180, 260, 200, 16, '#a8d8ff', CONT, 3);
    ctx.save(); ctx.beginPath(); rret(-130, -180, 260, 200, 16); ctx.clip();
    if (planta) { ctx.scale(1.7, 1.7); desenharPlantaIcone(pr.tipo, t); }
    else if (visualPremio(pr.tipo) === 'trofeu' || visualPremio(pr.tipo) === 'prata' || visualPremio(pr.tipo) === 'bronze') { var vp = visualPremio(pr.tipo); ctx.translate(0, 12); ctx.scale(0.95, 0.95); desenharTrofeu(t, vp === 'bronze' ? 'bronze' : vp === 'prata'); }
    else if (visualPremio(pr.tipo) === 'placa' || visualPremio(pr.tipo) === 'placaRio') { ctx.translate(0, 14); ctx.scale(1.15, 1.15); desenharPlaca(t, pr.tipo); }
    else if (visualPremio(pr.tipo) === 'espaco') { ctx.translate(0, -78); ctx.scale(1.1, 1.1); desenharCartaoEspaco(t); }
    else if (pr.tipo === 'mapaCoronel') { ctx.translate(0, -80); desenharMapaCoronel(t); }
    ctx.restore();
    var nome = planta ? L.PLANTAS[pr.tipo].nome : L.PREMIOS[pr.tipo].nome;
    var desc = planta ? L.PLANTAS[pr.tipo].descricao + ' Custa ' + L.PLANTAS[pr.tipo].custo + ' de solzinho.' : L.PREMIOS[pr.tipo].descricao;
    texto(nome, 0, 52, nome.length > 22 ? 28 : 36, '#1e9b4b', { contorno: CONT, lw: 3 });
    var fonte = '800 21px ' + FONTE;
    var linhas = quebrarTexto(desc, 540, fonte);
    for (var i = 0; i < linhas.length; i++) texto(linhas[i], 0, 92 + i * 27, 21, '#3b2416', { fonte: FONTE, peso: '800' });
    ctx.restore();
    if (pr.tipo === 'trofeuFloresta') {
      botao(W / 2 - 150, 600, 300, 72, 'Continuar ▶', function () { abrirFinal(); }, { tam: 32 });
    } else if (pr.tipo === 'trofeuNoite' || (pr.fase >= 10 && pr.tipo !== 'trofeu')) {
      botao(W / 2 - 150, 600, 300, 72, 'Mapa de fases', function () { irPara('mapa'); }, { cor: '#e07a1f', escura: '#94500f', tam: 30 });
    } else if (pr.tipo === 'trofeu') {
      botao(W / 2 - 320, 600, 300, 72, 'Modo Arraial', function () { abrirEscolha('arraial'); }, { cor: '#c2185b', escura: '#7b0f3a', tam: 32 });
      botao(W / 2 + 20, 600, 300, 72, 'Mapa de fases', function () { irPara('mapa'); }, { cor: '#e07a1f', escura: '#94500f', tam: 30 });
    } else {
      botao(W / 2 - 320, 600, 300, 72, 'Próxima fase', function () { abrirEscolha(pr.fase + 1); }, { tam: 32 });
      botao(W / 2 + 20, 600, 300, 72, 'Mapa de fases', function () { irPara('mapa'); }, { cor: '#e07a1f', escura: '#94500f', tam: 30 });
    }
  }

  /* ================= ENTRADA (mouse e toque) ================= */
  var cursorAtual = '';
  function atualizarCursor() {
    var mao = false;
    if (ui.mouse.dentro && !ui.fumaca) for (var i = botoes.length - 1; i >= 0; i--) { var b = botoes[i]; if (ui.mouse.x >= b.x && ui.mouse.x <= b.x + b.w && ui.mouse.y >= b.y && ui.mouse.y <= b.y + b.h) { mao = true; break; } }
    var c = mao && ui.tela !== 'jogo' && ui.tela !== 'final' && ui.tela !== 'creditos' ? 'pointer' : '';
    if (c !== cursorAtual) { cursorAtual = c; canvas.style.cursor = c; }
  }
  function coordenadas(ev) {
    var r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left - offX) / escala, y: (ev.clientY - r.top - offY) / escala };
  }

  function clicar(x, y) {
    ui.mouse.x = x; ui.mouse.y = y;
    if (ui.fumaca) return;
    if (ui.dialogo) { avancarDialogo(); return; }
    if (ui.tela === 'jogo' && ui.prepara > 0) { ui.prepara = 0; return; }
    for (var i = botoes.length - 1; i >= 0; i--) {
      var b = botoes[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        if (b.som) Som.tocar('clique');
        b.acao();
        return;
      }
    }
    if (ui.tela !== 'jogo' || ui.pausado || !ui.estado) return;
    var e = ui.estado;
    if (ui.pacote) {
      if (Math.abs(x - ui.pacote.x) < 70 && Math.abs(y - ui.pacote.y) < 80) abrirPacote();
      return;
    }
    if (e.status !== 'jogando') return;
    if (pegarSolEm(e, x, y)) return;
    var casa = casaDoPonto(x, y);
    if (casa && ui.selecao) {
      if (ui.selecao === 'pa') {
        if (L.remover(e, casa.linha, casa.col)) ui.selecao = null;
        else Som.tocar('erro');
      } else {
        var teste = L.podePlantar(e, ui.selecao, casa.linha, casa.col);
        if (teste.ok) { L.plantar(e, ui.selecao, casa.linha, casa.col); ui.selecao = null; }
        else {
          Som.tocar('erro');
          var msg = { 'caminho sem grama': 'Aí é só terra!', 'casa ocupada': 'Já tem planta aí!', 'solzinho insuficiente': 'Falta solzinho!' }[teste.motivo] || 'Não dá!';
          ui.baloes.push({ x: x, y: y - 40, texto: msg, t: 1.1, fixo: true });
        }
      }
      return;
    }
    if (!casa) ui.selecao = null;
  }

  function pegarSolEm(e, x, y) {
    for (var s = e.sois.length - 1; s >= 0; s--) {
      var ps = posSol(e.sois[s]);
      if (Math.hypot(ps.x - x, ps.y - y) < 42) {
        ui.voos.push({ x0: ps.x, y0: ps.y, t: 0, valor: e.sois[s].valor });
        L.coletarSol(e, e.sois[s].id);
        Som.tocar('sol');
        return true;
      }
    }
    return false;
  }
  // no computador (mouse): basta passar o cursor por cima do solzinho para pegar.
  // Confere o caminho entre a posição anterior e a atual, para não pular sol com o mouse rápido.
  function pegarSolPassando(x0, y0, x1, y1) {
    var e = ui.estado;
    if (ui.tela !== 'jogo' || ui.pausado || !e || e.status !== 'jogando' || ui.dialogo || ui.pacote || ui.prepara > 0 || !e.sois.length) return;
    var passos = Math.min(12, Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 30)));
    for (var i = 1; i <= passos; i++) {
      var k = i / passos, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
      for (var n = 0; n < 20 && pegarSolEm(e, x, y); n++) { /* pega todos os sóis empilhados nesse ponto */ }
    }
  }
  canvas.addEventListener('pointerdown', function (ev) {
    ev.preventDefault();
    Som.iniciar();
    try { canvas.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    var p = coordenadas(ev);
    ui.mouse.dentro = ev.pointerType === 'mouse';
    ui.mouse.apertado = true;
    if (ev.button === 2) { ui.selecao = null; return; }
    clicar(p.x, p.y);
  });
  window.addEventListener('pointerup', function () { ui.mouse.apertado = false; });
  canvas.addEventListener('pointermove', function (ev) {
    var p = coordenadas(ev);
    var antX = ui.mouse.dentro ? ui.mouse.x : p.x, antY = ui.mouse.dentro ? ui.mouse.y : p.y;
    ui.mouse.x = p.x; ui.mouse.y = p.y;
    ui.mouse.dentro = ev.pointerType === 'mouse';
    if (ui.mouse.dentro) pegarSolPassando(antX, antY, p.x, p.y);
  });
  canvas.addEventListener('pointerleave', function () { ui.mouse.dentro = false; });
  canvas.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
  function podePausar() { return ui.tela === 'jogo' && ui.estado && ui.estado.status === 'jogando' && !ui.dialogo; }
  window.addEventListener('keydown', function (ev) {
    Som.iniciar();
    var k = ev.key;
    if (ui.dialogo && (k === ' ' || k === 'Enter')) { ev.preventDefault(); avancarDialogo(); return; }
    if (k === 'Escape') {
      if (ui.selecao) ui.selecao = null;
      else if (podePausar()) ui.pausado = !ui.pausado;
    } else if (k === 'p' || k === 'P') {
      if (podePausar()) ui.pausado = !ui.pausado;
    } else if (k === 'm' || k === 'M') {
      alternarMudo();
    } else if (k === 'f' || k === 'F') {
      debug.ligado = !debug.ligado;
    } else if ((k === 'v' || k === 'V') && ui.tela === 'jogo') {
      alternarVelocidade();
    } else if (k === ' ' && ui.tela === 'escolha' && pularAbertura()) {
      ev.preventDefault();
    } else if (k === ' ' && ui.tela === 'jogo' && ui.prepara > 0) {
      ev.preventDefault(); ui.prepara = 0;
    } else if (ui.tela === 'jogo' && ui.estado && /^[0-9]$/.test(k)) {
      var tipo = ui.estado.sementes[k === '0' ? 9 : Number(k) - 1];
      if (tipo) selecionar(tipo);
    } else if ((k === 'Enter' || k === ' ') && ui.tela === 'titulo') {
      entrarPelaPorteira();
    }
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && podePausar()) ui.pausado = true;
    // na volta, não deixa um dt gigante acumulado
    ultimo = 0; acumulador = 0;
  });
  window.addEventListener('hashchange', function () { debug.ligado = /debug/.test(location.hash || ''); });

  /* ================= LAÇO PRINCIPAL ================= */
  // passo fixo de 1/60 s com acumulador: a lógica anda igual em qualquer tela (30, 60 ou 120 Hz)
  var PASSO = 1 / 60, MAX_PASSOS = 12;
  var ultimo = 0, acumulador = 0;
  // contador de FPS (tecla F ou endereço com #debug)
  var debug = { perf: /perf/.test(location.hash || ''), registro: [], ligado: /debug/.test(location.hash || ''), quadros: 0, desde: 0, fps: 0, ms: 0, msMax: 0, somaMs: 0, logica: 0, somaLog: 0 };
  function desenharDebug() {
    var e = ui.estado;
    var txt = debug.fps + ' FPS · ' + debug.ms.toFixed(1) + ' ms/quadro (pior ' + debug.msMax.toFixed(1) + ') · lógica ' + debug.logica.toFixed(2) + ' ms';
    var txt2 = e ? 'lendas ' + e.inimigos.length + ' · tiros ' + e.projeteis.length + ' · partículas ' + ui.particulas.length + ' · sprites ' + Sprites.contagem() + ' (' + Sprites.megas().toFixed(0) + ' MB)' : '';
    ctx.font = '900 14px ' + FONTE;
    var w = Math.max(ctx.measureText(txt).width, ctx.measureText(txt2).width) + 20;
    ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(W - w - 6, H - 50, w, 44);
    ctx.fillStyle = debug.fps >= 55 ? '#7CFC8A' : (debug.fps >= 40 ? '#ffe14d' : '#ff6b6b');
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, W - w + 4, H - 38);
    ctx.fillStyle = '#fff'; ctx.fillText(txt2, W - w + 4, H - 18);
  }
  function quadro(agora) {
    var inicioQuadro = performance.now();
    var dt = ultimo ? Math.min(0.1, (agora - ultimo) / 1000) : 0;
    ultimo = agora;
    if (dt > 0) { mediaQuadro += (dt - mediaQuadro) * 0.03; if (mediaQuadro > 0.03) FX_LEVE = true; else if (mediaQuadro < 0.02) FX_LEVE = false; }
    var e = ui.estado;
    var emJogo = ui.tela === 'jogo' && e && !ui.dialogo && !(ui.prepara > 0);
    // botão 1.5x: tudo do jogo acelera junto (o dt do laço é multiplicado);
    // as falas do SamuLouco seguem no ritmo normal
    var fator = emJogo && !ui.pausado ? (ui.progresso.velocidade === 1.5 ? 1.5 : 1) : 1;
    var dtJogo = dt * fator;
    ui.tempo += dtJogo;
    if (ui.avisoCadeado) ui.avisoCadeado.t -= dt;

    if (ui.tela === 'jogo' && e) {
      if (ui.dialogo) atualizarDialogo(dt);
      else if (ui.prepara > 0) atualizarVisual(dt);
      else if (!ui.pausado) {
        var passos = Math.max(1, Math.round(ui.velocidade));
        var t0l = performance.now();
        acumulador = Math.min(acumulador + dtJogo, PASSO * MAX_PASSOS);
        while (acumulador >= PASSO) {
          for (var s = 0; s < passos; s++) L.atualizar(e, PASSO);
          acumulador -= PASSO;
        }
        debug.somaLog += performance.now() - t0l;
        processarEventos();
        atualizarVisual(dtJogo);
      }
    } else if (ui.dialogo) {
      atualizarDialogo(dt);
    } else {
      atualizarVisual(dt);
    }
    if (ui.fumaca) atualizarFumaca(dt);

    var msLogica = debug.perf ? performance.now() - inicioQuadro : 0, spr0 = debug.perf ? Sprites.contagem() : 0;
    botoes = [];
    ui.trX = ui.trY = 0;
    if (ui.tela === 'jogo' && ui.tremor > 0) { ui.trX = (Math.random() - 0.5) * 14 * Math.min(1, ui.tremor); ui.trY = (Math.random() - 0.5) * 14 * Math.min(1, ui.tremor); }
    atualizarCamadas();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // o fundo da página aparece nas bordas; o canvas do jogo é transparente
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr * escala, 0, 0, dpr * escala, dpr * offX, dpr * offY);
    Sprites.padrao = Sprites.escalaPara(dpr * escala * ESC_G);
    ctx.save();
    ctx.beginPath(); ctx.rect(VX0, 0, VW, H); ctx.clip();
    var t = ui.tempo;
    var camQ = cameraFumaca();
    ctx.save();
    if (camQ && camQ.z > 1.001) {
      // a câmera chega perto do objeto tocado (sem sair da área visível)
      ctx.translate(camQ.x, camQ.y); ctx.scale(camQ.z, camQ.z); ctx.translate(-camQ.x, -camQ.y);
    }
    if (fumacaCobriu()) { /* tudo branco: a tela de trás nem precisa ser desenhada */ }
    else if (ui.tela === 'titulo') desenharTitulo(t);
    else if (ui.tela === 'creditos') desenharTelaCreditos(t);
    else if (ui.tela === 'capitulos') desenharCapitulos(t);
    else if (ui.tela === 'mapa') desenharMapa(t);
    else if (ui.tela === 'escolha' && ui.escolha) desenharEscolha(t);
    else if (ui.tela === 'almanaque' && ui.almanaque) desenharAlmanaque(t);
    else if (ui.tela === 'jogo' && e) {
      desenharJogo(t);
      if (ui.dialogo) { botoes = []; desenharDialogo(t); }
      else if (ui.pausado) { botoes = []; desenharPausa(); }
      else if (e.status === 'derrota') { botoes = []; desenharDerrota(t); }
    } else if (ui.tela === 'premio' && ui.premio) desenharPremio(t);
    else if (ui.tela === 'final') desenharFinal(t);
    if (ui.dialogo && ui.tela !== 'jogo') { botoes = []; desenharDialogo(t); }
    ctx.restore();
    if (ui.fumaca) desenharFumaca();
    atualizarCursor();
    if (debug.ligado) desenharDebug();
    ctx.restore();
    // sobra de tempo: prepara poses (mais no menu de sementes, na abertura e no pause)
    if (Sprites.naFila()) {
      var calmo = ui.tela === 'escolha' || (ui.tela === 'jogo' && (ui.prepara > 0 || ui.dialogo || ui.pausado));
      // só a sobra do quadro: o que já se gastou nele sai do orçamento (no máximo 3 ms, no mínimo 1)
      var gasto = performance.now() - inicioQuadro;
      Sprites.trabalhar(calmo ? Math.max(1, Math.min(3, (TOQUE_TELA ? 6 : 8) - gasto)) : (ui.tela === 'jogo' && mediaQuadro < 0.019 ? 1.5 : 0));
    }
    Sprites.fimDoQuadro();
    // #perf: lê 1 pixel para o navegador terminar de rasterizar dentro do quadro (mede o custo real)
    var msDesenho = debug.perf ? performance.now() - inicioQuadro : 0, spr1 = debug.perf ? Sprites.contagem() : 0;
    if (debug.perf) { try { ctx.getImageData(0, 0, 1, 1); } catch (er) { /* ignore */ } }
    var gasto = performance.now() - inicioQuadro;
    if (debug.perf) { debug.registro.push({ tela: ui.tela, ms: gasto, etapa: ui.escolha ? ui.escolha.etapa : '', logica: +msLogica.toFixed(1), desenho: +(msDesenho - msLogica).toFixed(1), novos: spr1 - spr0, enche: debug.enchidas || 0, heap: (performance.memory ? performance.memory.usedJSHeapSize : 0) }); if (debug.registro.length > 20000) debug.registro.shift(); }
    debug.quadros++; debug.somaMs += gasto; debug.msMax = Math.max(debug.msMax, gasto);
    if (agora - debug.desde >= 1000) {
      var nq = debug.quadros || 1;
      debug.fps = Math.round(debug.quadros * 1000 / (agora - debug.desde || 1000));
      debug.ms = debug.somaMs / nq; debug.logica = debug.somaLog / nq;
      debug.ultimoMax = debug.msMax;
      debug.quadros = 0; debug.somaMs = 0; debug.somaLog = 0; debug.msMax = 0; debug.desde = agora;
    }
    window.requestAnimationFrame(quadro);
  }
  window.requestAnimationFrame(quadro);

  // botão "voltar" do Android: devolve 'sair' quando não há mais para onde voltar
  // Modo Arraial é minigame do quintal: quem sai dele volta para o menu principal
  function emArraial() {
    if (ui.tela === 'escolha') return !!(ui.escolha && ui.escolha.fase === 'arraial');
    return !!(ui.estado && ui.estado.modo === 'arraial');
  }
  function sairDaPartida(x, y) {
    if (emArraial()) { ui.pausado = false; voltarAoQuintal(x, y); }
    else irPara('mapa');
  }
  function voltar() {
    if (ui.fumaca) return 'ok';
    if (ui.tela === 'titulo') return 'sair';
    if (ui.tela === 'creditos') { voltarAoQuintal(W / 2, H / 2); return 'ok'; }
    if (ui.dialogo && ui.tela !== 'jogo') { ui.dialogo = null; return 'ok'; }
    if (ui.tela === 'capitulos') { voltarAoQuintal(90, 620); return 'ok'; }
    if (ui.tela === 'mapa') { irPara('capitulos'); return 'ok'; }
    if (ui.tela === 'escolha') { sairDaPartida(W / 2, H / 2); return 'ok'; }
    if (ui.tela === 'premio') { irPara('mapa'); return 'ok'; }
    if (ui.tela === 'final') { avancarFinal(); return 'ok'; }
    if (ui.tela === 'almanaque') { irPara(ui.almanaque ? ui.almanaque.volta : 'titulo'); return 'ok'; }
    var e = ui.estado;
    if (ui.tela === 'jogo' && e) {
      if (ui.dialogo) return 'ok';
      if (ui.selecao) { ui.selecao = null; return 'ok'; }
      if (e.status === 'jogando') { ui.pausado = !ui.pausado; return 'ok'; }
      sairDaPartida(W / 2, H / 2);
      return 'ok';
    }
    irPara('titulo');
    return 'ok';
  }

  // ícone do aplicativo, desenhado com a arte do próprio jogo
  function desenharIcone(alvo) {
    var tam = alvo.width;
    var real = ctx;
    ctx = alvo.getContext('2d');
    ctx.save();
    ctx.scale(tam / 512, tam / 512);
    ctx.fillStyle = gradL(0, 0, 0, 512, ['#3fc860', '#1e9b4b', '#0f6a30']);
    ctx.fillRect(0, 0, 512, 512);
    ctx.save(); ctx.translate(256, 256);
    for (var r = 0; r < 12; r++) {
      ctx.rotate(TAU / 12);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-40, -400); ctx.lineTo(40, -400); ctx.closePath();
      ctx.fillStyle = 'rgba(255,225,77,0.22)'; ctx.fill();
    }
    ctx.restore();
    elip(256, 420, 190, 42, 0, '#ffd23f');
    desenharSol(400, 120, 46, 0.4);
    ctx.translate(236, 418); ctx.scale(3.3, 3.3);
    desenharPlantaIcone('acai', 0.6);
    ctx.restore();
    ctx = real;
  }

  try {
    if (document.fonts && document.fonts.load) {
      document.fonts.load('40px "Lilita One"');
      document.fonts.load('40px Chewy');
      document.fonts.load('800 20px Nunito');
      // telas guardadas com texto são refeitas quando as fontes chegam
      if (document.fonts.ready) document.fonts.ready.then(function () { ui.fundoTitulo = null; ui.baseBarra = null; titulosMenu = {}; telaLogo = null; limparCacheMenu(); });
    }
  } catch (e) { /* sem API de fontes */ }

  /* ---- galeria (#galeria): todos os personagens a 200 px e a 48 px, de dia e de noite ---- */
  function caixaDoPersonagem(id) {
    // a Boiúna (chefona, sem sprite guardado) é comprida: ocupa os dois caminhos do rio
    if (id === 'boiuna') return [-90, -165, 430, 180];
    if (id === 'coronel') return [-100, -330, 360, 336];
    return Sprites.caixa(id) || [-60, -140, 120, 146];
  }
  function montarGaleria() {
    var lendas = [], vistos = {};
    L.ORDEM_LENDAS.concat(L.ORDEM_LENDAS2 || [], L.ORDEM_LENDAS3 || [], L.ORDEM_LENDAS4 || [], L.LENDAS_FUTURAS || []).forEach(function (x) { if (!vistos[x] && DESENHO_LENDA[x]) { vistos[x] = 1; lendas.push(x); } });
    var plantas = (L.TODAS_PLANTAS || L.ORDEM_PLANTAS).filter(function (x) { return DESENHO_PLANTA[x]; });
    var itens = plantas.map(function (x) { return { tipo: x, planta: true }; }).concat(lendas.map(function (x) { return { tipo: x }; }));
    var COL = 6, CEL = 230, ALT = 300, porPag = Math.ceil(itens.length / COL);
    var div = document.createElement('div');
    div.id = 'galeria';
    div.style.cssText = 'position:fixed;inset:0;overflow:auto;z-index:5;background:#222';
    var tela = document.createElement('canvas');
    tela.width = COL * CEL; tela.height = porPag * ALT * 2 + 80;
    tela.style.cssText = 'position:static;width:' + tela.width + 'px;height:' + tela.height + 'px;touch-action:auto';
    div.appendChild(tela);
    document.body.appendChild(div);
    var real = ctx;
    ctx = tela.getContext('2d');
    var noite;
    function celula(it, x0, y0) {
      ctx.fillStyle = noite ? '#1d2a55' : '#bfe8ff';
      ctx.fillRect(x0 + 4, y0 + 4, CEL - 8, ALT - 8);
      ctx.fillStyle = noite ? '#24452c' : '#7cc95a';
      ctx.fillRect(x0 + 4, y0 + 200, CEL - 8, ALT - 204);
      var id = it.planta ? 'P_' + it.tipo : it.tipo, cx = caixaDoPersonagem(id);
      var k = 200 / Math.max(cx[3], cx[2] * 0.9);
      var st = it.planta ? { estagio: 0 } : lendaParada(it.tipo, 0.6, it.tipo === 'barbaRuiva' ? { etapa: 1, fase: 5 } : null);
      ctx.save(); ctx.translate(x0 + CEL / 2 - (cx[0] + cx[2] / 2) * k, y0 + 214 - (cx[1] + cx[3]) * k); ctx.scale(k, k);
      (it.planta ? DESENHO_PLANTA : DESENHO_LENDA)[it.tipo](ctx, 0, 0, 0.6, st);
      ctx.restore();
      var k2 = 48 / Math.max(cx[3], cx[2]);
      ctx.save(); ctx.translate(x0 + 40 - (cx[0] + cx[2] / 2) * k2, y0 + 286 - (cx[1] + cx[3]) * k2); ctx.scale(k2, k2);
      (it.planta ? DESENHO_PLANTA : DESENHO_LENDA)[it.tipo](ctx, 0, 0, 0.6, st);
      ctx.restore();
      texto((it.planta ? L.PLANTAS[it.tipo] : L.INIMIGOS[it.tipo]).nome, x0 + CEL / 2 + 30, y0 + 262, 17, noite ? '#fff' : '#1b2a10', { fonte: FONTE, peso: '900' });
    }
    for (var fase = 0; fase < 2; fase++) {
      noite = fase === 1;
      var oy = fase * (porPag * ALT + 40);
      texto(noite ? 'Noite' : 'Dia', 20, oy + 20, 22, '#fff', { alinhar: 'left' });
      for (var i = 0; i < itens.length; i++) celula(itens[i], (i % COL) * CEL, oy + 40 + Math.floor(i / COL) * ALT);
    }
    ctx = real;
  }
  if (/galeria/.test(location.hash || '')) setTimeout(montarGaleria, 300);
  // retratos das cartas preparados aos poucos depois de abrir o jogo (o menu abre sem esperar)
  function prepararRetratos() {
    var fila = (L.TODAS_PLANTAS || L.ORDEM_PLANTAS).slice(), cedo = window.requestIdleCallback || function (f) { return setTimeout(f, 30); };
    function passo() {
      var tp = fila.shift();
      if (!tp) return;
      retratoCarta(tp, CARTA_W, CARTA_H, true); retratoCarta(tp, SLOT_W, SLOT_H, false);
      cedo(passo);
    }
    cedo(passo);
  }
  setTimeout(prepararRetratos, 400);
  // o mapa de aventuras é montado num tempo livre enquanto o jogador olha o quintal
  setTimeout(function () { (window.requestIdleCallback || function (f) { return setTimeout(f, 30); })(function () { if (ui.tela === 'titulo') fundoAventuraPronto(); }); }, 1500);
  // no quintal, aproveita o tempo livre para deixar prontas as figurinhas do Almanaque (uma ou
  // duas por vez), assim abrir o livro e trocar de aba não engasga. O mapa de fases é montado
  // por trás da fumaça branca, quando ela cobre a tela.
  (function () {
    var cedo = window.requestIdleCallback ? function (f) { return window.requestIdleCallback(f, { timeout: 600 }); } : function (f) { return setTimeout(f, 60); };
    var filaAlm = null;
    function ocioso(prazo) {
      var folga = prazo && prazo.timeRemaining ? prazo.timeRemaining() > 8 : true;
      var tem = function () { return prazo && prazo.timeRemaining && !prazo.didTimeout ? prazo.timeRemaining() > 8 : false; };
      if (ui.tela === 'titulo' && !ui.fumaca && (folga || (prazo && prazo.didTimeout))) {
        {
          if (!filaAlm) {
            filaAlm = [];
            var grP = gradeAlmanaque(listaAlmanaque(true).length), grL = gradeAlmanaque(listaAlmanaque(false).length);
            achadosAlmanaque(true).forEach(function (tp) { filaAlm.push([tp, grP]); });
            achadosAlmanaque(false).forEach(function (tp) { filaAlm.push([tp, grL]); });
          }
          var n = 0;
          while (filaAlm.length && (n < 1 || (n < 3 && tem()))) { var f = filaAlm.shift(); if (!iconesAlmanaque[chaveIconeAlm(f[0], f[1])]) { fazerIconeAlm(f[0], f[1]); n++; } }
        }
      }
      setTimeout(function () { cedo(ocioso); }, 250);
    }
    setTimeout(function () { cedo(ocioso); }, 2500);
  })();

  // gancho para o Android e para testes automáticos no navegador
  window.PVB = {
    voltar: voltar, desenharIcone: desenharIcone, Som: Som, Musica: Musica,
    ui: ui, iniciarFase: iniciarFase, clicar: clicar, avancarDialogo: avancarDialogo,
    abrirPacote: abrirPacote, abrirFinal: function () { abrirFinal(); }, abrirEscolha: abrirEscolha, confirmarEscolha: confirmarEscolha,
    abrirAlmanaque: abrirAlmanaque, abrirCreditos: abrirCreditos, transicao: transicao, alternarVelocidade: alternarVelocidade, irPara: irPara, alternarSemente: alternarSemente,
    DESENHO_LENDA: DESENHO_LENDA, DESENHO_PLANTA: DESENHO_PLANTA, lendaParada: lendaParada,
    debug: debug, Sprites: function () { return Sprites; }, explosaoDeParticulas: explosaoDeParticulas,
    coordenadas: function () { return { escala: escala, offX: offX, offY: offY }; },
    casaParaTela: function (linha, col) { return { x: px(col + 0.5), y: GY + (linha + 0.5) * CH }; }
  };
})();
