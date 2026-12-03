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
  var TAU = Math.PI * 2;
  var CONT = '#2a1a10';
  var FONTE_TIT = '"Lilita One", "Arial Black", Impact, sans-serif';
  var FONTE = 'Nunito, "Trebuchet MS", system-ui, sans-serif';

  var canvas = document.getElementById('tela');
  var ctx = canvas.getContext('2d');
  var escala = 1, offX = 0, offY = 0, dpr = 1;

  function redimensionar() {
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    var vw = window.innerWidth, vh = window.innerHeight;
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    escala = Math.min(vw / W, vh / H);
    offX = (vw - W * escala) / 2;
    offY = (vh - H * escala) / 2;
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
    pacote: null,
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
    velocidade: 1,
    fundo: null,
    fundoFase: 0
  };

  function salvar() { L.salvarProgresso(armazenamento, ui.progresso); }

  /* ---------------- som (Web Audio) ---------------- */
  var Som = {
    ac: null, saida: null,
    iniciar: function () {
      if (this.ac) {
        if (this.ac.state === 'suspended') { try { this.ac.resume(); } catch (e) { /* ignore */ } }
        return;
      }
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ac = new AC();
        this.saida = this.ac.createGain();
        this.saida.gain.value = 0.45;
        this.saida.connect(this.ac.destination);
      } catch (e) { this.ac = null; }
    },
    pronto: function () { return this.ac && !ui.progresso.mudo && this.ac.state === 'running'; },
    tom: function (freq, dur, tipo, vol, freqFim, atraso) {
      if (!this.pronto()) return;
      try {
        var t0 = this.ac.currentTime + (atraso || 0);
        var o = this.ac.createOscillator(), g = this.ac.createGain();
        o.type = tipo || 'sine';
        o.frequency.setValueAtTime(freq, t0);
        if (freqFim) o.frequency.exponentialRampToValueAtTime(Math.max(20, freqFim), t0 + dur);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g); g.connect(this.saida);
        o.start(t0); o.stop(t0 + dur + 0.05);
      } catch (e) { /* ignore */ }
    },
    ruido: function (dur, vol, filtro, atraso) {
      if (!this.pronto()) return;
      try {
        var t0 = this.ac.currentTime + (atraso || 0);
        var n = Math.floor(this.ac.sampleRate * dur);
        var buf = this.ac.createBuffer(1, n, this.ac.sampleRate);
        var d = buf.getChannelData(0);
        for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
        var src = this.ac.createBufferSource(); src.buffer = buf;
        var f = this.ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filtro || 1200;
        var g = this.ac.createGain(); g.gain.value = vol || 0.3;
        src.connect(f); f.connect(g); g.connect(this.saida);
        src.start(t0);
      } catch (e) { /* ignore */ }
    },
    tocar: function (nome) {
      var s = this;
      switch (nome) {
        case 'tiro': s.tom(520, 0.08, 'triangle', 0.12, 260); break;
        case 'acerto': s.tom(180, 0.07, 'square', 0.05, 90); break;
        case 'plantar': s.ruido(0.12, 0.25, 700); s.tom(300, 0.1, 'sine', 0.15, 450); break;
        case 'pa': s.ruido(0.18, 0.25, 1600); s.tom(200, 0.12, 'triangle', 0.1, 120); break;
        case 'sol': s.tom(880, 0.09, 'sine', 0.18); s.tom(1320, 0.14, 'sine', 0.15, null, 0.07); break;
        case 'clique': s.tom(660, 0.05, 'triangle', 0.12); break;
        case 'erro': s.tom(160, 0.15, 'square', 0.08, 120); break;
        case 'explosao': s.ruido(0.7, 0.6, 500); s.tom(90, 0.6, 'sine', 0.4, 35); break;
        case 'morreu': s.tom(400, 0.25, 'triangle', 0.1, 120); break;
        case 'mordida': s.ruido(0.06, 0.12, 2500); break;
        case 'engoliu': s.tom(220, 0.18, 'sine', 0.15, 80); break;
        case 'cura': s.tom(523, 0.12, 'sine', 0.08); s.tom(784, 0.18, 'sine', 0.07, null, 0.1); break;
        case 'redemoinho': s.ruido(0.5, 0.2, 3000); s.tom(300, 0.5, 'sawtooth', 0.04, 900); break;
        case 'sobrio': s.tom(392, 0.12, 'triangle', 0.1); s.tom(523, 0.18, 'triangle', 0.1, null, 0.12); break;
        case 'hic': s.tom(700, 0.08, 'square', 0.04, 1200); break;
        case 'bla': s.tom(150 + Math.random() * 160, 0.07, 'square', 0.045, 100 + Math.random() * 300); break;
        case 'turma':
          for (var i = 0; i < 3; i++) { s.tom(440, 0.22, 'sawtooth', 0.09, 660, i * 0.3); }
          break;
        case 'vitoria':
          [523, 659, 784, 1047].forEach(function (f, i) { s.tom(f, 0.25, 'triangle', 0.16, null, i * 0.13); });
          break;
        case 'derrota':
          [392, 330, 262, 196].forEach(function (f, i) { s.tom(f, 0.4, 'sawtooth', 0.08, f * 0.97, i * 0.28); });
          break;
        case 'pacote': s.tom(660, 0.1, 'sine', 0.12); s.tom(990, 0.25, 'sine', 0.12, null, 0.1); break;
        case 'pamonha':
          [392, 392, 523, 392, 392, 523, 392, 392, 587].forEach(function (f, i) {
            s.tom(f, 0.16, 'square', 0.06, null, i * 0.18);
          });
          falar('Pamonha, pamonha, pamonha!');
          break;
        case 'comecar': s.tom(392, 0.12, 'triangle', 0.12); s.tom(587, 0.2, 'triangle', 0.12, null, 0.12); break;
      }
    }
  };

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

  function circ(x, y, r, fill, stroke, lw) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = lw || 3; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function elip(x, y, rx, ry, rot, fill, stroke, lw) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = lw || 3; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function rret(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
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
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = lw || 3; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function linha(x0, y0, x1, y1, cor, lw) {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
    ctx.strokeStyle = cor; ctx.lineWidth = lw || 3; ctx.lineCap = 'round'; ctx.stroke();
  }
  function gradL(x0, y0, x1, y1, stops) {
    if (BRANCO) return '#ffffff';
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    for (var i = 0; i < stops.length; i++) g.addColorStop(i / (stops.length - 1), stops[i]);
    return g;
  }
  function gradR(x, y, r0, r1, stops) {
    if (BRANCO) return '#ffffff';
    var g = ctx.createRadialGradient(x, y, r0, x, y, r1);
    for (var i = 0; i < stops.length; i++) g.addColorStop(i / (stops.length - 1), stops[i]);
    return g;
  }
  function sombra(x, y, rx, ry) { elip(x, y, rx, ry || rx * 0.28, 0, 'rgba(0,0,0,0.25)'); }
  function olho(x, y, r, dx, dy, fechado) {
    if (fechado) {
      ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.stroke();
      return;
    }
    circ(x, y, r, '#fff', CONT, 2);
    circ(x + (dx || 0) * r * 0.4, y + (dy || 0) * r * 0.4, r * 0.5, '#1a1a1a');
    circ(x + (dx || 0) * r * 0.4 - r * 0.18, y + (dy || 0) * r * 0.4 - r * 0.2, r * 0.17, '#fff');
  }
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
    ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
    linha(x0, y0, mx + (x1 - mx) * 0.6, my + (y1 - my) * 0.6, 'rgba(0,0,0,0.22)', 1.5);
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
  function botao(x, y, w, h, rotulo, acao, opcoes) {
    opcoes = opcoes || {};
    var hov = sobre(x, y, w, h);
    var cor = opcoes.cor || '#2fa84f', escura = opcoes.escura || '#1d6e33';
    ctx.save();
    if (hov) { ctx.translate(x + w / 2, y + h / 2); ctx.scale(1.04, 1.04); ctx.translate(-(x + w / 2), -(y + h / 2)); }
    caixa(x, y + 5, w, h, 16, 'rgba(0,0,0,0.3)');
    caixa(x, y, w, h, 16, escura);
    caixa(x, y, w, h - 5, 16, gradL(0, y, 0, y + h, [lighten(cor), cor]), CONT, 3);
    texto(rotulo, x + w / 2, y + h / 2 - 2, opcoes.tam || 28, '#fff', { contorno: 'rgba(0,0,0,0.45)', lw: 5 });
    ctx.restore();
    registrar(x, y, w, h, acao, opcoes);
  }
  function lighten(hex) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.min(255, (n >> 16) + 50), g = Math.min(255, ((n >> 8) & 255) + 50), b = Math.min(255, (n & 255) + 50);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  function botaoRedondo(cx, cy, r, desenho, acao) {
    var hov = sobre(cx - r, cy - r, 2 * r, 2 * r);
    circ(cx, cy + 3, r, 'rgba(0,0,0,0.3)');
    circ(cx, cy, r * (hov ? 1.06 : 1), gradL(0, cy - r, 0, cy + r, ['#ffe680', '#f2b705']), CONT, 3);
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

  /* ================= PERSONAGENS ================= */

  /* ---- plantas (origem: pés no chão, centro) ---- */
  function desenharAcai(t, coice) {
    var bal = RM ? 0 : Math.sin(t * 2.2) * 2;
    sombra(0, 0, 26, 7);
    folha(-2, -3, -28, -12, '#46a336', 0.3);
    folha(2, -3, 28, -10, '#3c9330', 0.3);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-7, -24, bal, -42);
    ctx.strokeStyle = CONT; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.stroke();
    ctx.strokeStyle = '#3a8f2c'; ctx.lineWidth = 7; ctx.stroke();
    ctx.save();
    var esticar = coice > 0 ? 1 + coice * 0.12 : 1;
    ctx.translate(bal - coice * 6, -60);
    ctx.scale(1 / esticar, esticar);
    // folhas de palmeira atrás
    for (var i = 0; i < 5; i++) {
      var a = -2.6 + i * 0.45 + (RM ? 0 : Math.sin(t * 1.7 + i) * 0.05);
      folha(0, -14, Math.cos(a) * 44, -14 + Math.sin(a) * 34, i % 2 ? '#2f8a3b' : '#3aa047', 0.18);
    }
    circ(0, 0, 25, gradR(-8, -8, 2, 28, ['#9a48ad', '#5b1a6e', '#2e0839']), CONT, 3);
    var bagas = [[-15, -12], [-2, -18], [12, -14], [-19, 3], [18, 2], [-9, 15], [7, 16], [-4, 2]];
    for (var b = 0; b < bagas.length; b++) {
      var bx = bagas[b][0], by = bagas[b][1];
      circ(bx, by, 8, gradR(bx - 2, by - 3, 1, 9, ['#a65cba', '#4c1160']), 'rgba(30,0,40,0.8)', 1.5);
      circ(bx - 3, by - 3, 2, 'rgba(255,255,255,0.6)');
    }
    // boca-tubo
    caixa(16, -9, 26, 18, 6, '#6a2280', CONT, 3);
    elip(42, 0, 5, 10, 0, '#24052c', CONT, 2.5);
    olho(-5, -4, 7.5, 1, 0);
    olho(9, -5, 6.5, 1, 0);
    ctx.beginPath(); ctx.moveTo(-12, -14); ctx.lineTo(-1, -12); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.restore();
  }

  var FLORES_IPE = [[0, 0], [-18, -6], [18, -6], [-26, 10], [26, 10], [-10, -22], [10, -22], [0, -32], [-16, 18],
    [16, 18], [0, 16], [-30, -8], [30, -8], [-20, -24], [20, -24]];
  function desenharIpe(t, brilho) {
    var bal = RM ? 0 : Math.sin(t * 1.6) * 0.04;
    sombra(0, 0, 28, 7);
    ctx.save(); ctx.rotate(bal);
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-2, -42); ctx.moveTo(-2, -36); ctx.lineTo(-16, -50); ctx.moveTo(-1, -38); ctx.lineTo(14, -52);
    ctx.strokeStyle = CONT; ctx.lineWidth = 13; ctx.stroke();
    ctx.strokeStyle = '#7a4b2a'; ctx.lineWidth = 8; ctx.stroke();
    if (brilho > 0) circ(0, -64, 48, 'rgba(255,230,90,' + (0.45 * brilho) + ')');
    ctx.save(); ctx.translate(0, -64);
    var i;
    for (i = 0; i < FLORES_IPE.length; i++) circ(FLORES_IPE[i][0], FLORES_IPE[i][1], 15, CONT);
    var cores = ['#ffd21f', '#ffc300', '#ffe14d'];
    for (i = 0; i < FLORES_IPE.length; i++) circ(FLORES_IPE[i][0], FLORES_IPE[i][1], 12.5, cores[i % 3]);
    for (i = 0; i < FLORES_IPE.length; i += 2) {
      var fx = FLORES_IPE[i][0] + 3, fy = FLORES_IPE[i][1] - 3;
      for (var p = 0; p < 5; p++) {
        var a = p / 5 * TAU + t * (RM ? 0 : 0.3);
        circ(fx + Math.cos(a) * 3.5, fy + Math.sin(a) * 3.5, 2.6, '#fff4a8');
      }
      circ(fx, fy, 1.8, '#e67e22');
    }
    olho(-8, 2, 5, 0, 0, true);
    olho(8, 2, 5, 0, 0, true);
    ctx.beginPath(); ctx.arc(0, 8, 6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
    circ(-14, 9, 3.5, 'rgba(255,120,80,0.55)');
    circ(14, 9, 3.5, 'rgba(255,120,80,0.55)');
    ctx.restore();
    ctx.restore();
  }

  function desenharJaca(t, pavio, idade) {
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
    elip(0, -38, 31, 38, 0, gradR(-10, -55, 4, 44, ['#c4dc63', '#8fb431', '#5d8519']), CONT, 3);
    for (var y = -70; y < -6; y += 8) {
      var off = (Math.round(y / 8) % 2) * 4;
      for (var x = -28 + off; x < 30; x += 8) {
        var nx = x / 30, ny = (y + 38) / 37;
        if (nx * nx + ny * ny < 0.88) {
          ctx.beginPath(); ctx.moveTo(x - 3, y + 2); ctx.lineTo(x, y - 3); ctx.lineTo(x + 3, y + 2);
          ctx.strokeStyle = 'rgba(60,90,15,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
        }
      }
    }
    caixa(-4, -84, 8, 12, 3, '#6b4423', CONT, 2);
    folha(2, -80, 22, -90, '#3c9330', 0.35);
    // cara brava
    linha(-17, -50, -5, -45, CONT, 3.5);
    linha(17, -50, 5, -45, CONT, 3.5);
    olho(-10, -40, 6, 0, 0.3);
    olho(10, -40, 6, 0, 0.3);
    caixa(-11, -27, 22, 9, 3, '#fff', CONT, 2.5);
    for (var d = -6; d <= 6; d += 6) linha(d, -27, d, -18, CONT, 1.5);
    ctx.restore();
  }

  var FOLHAS_BOLDO = [];
  for (var fb = 0; fb < 11; fb++) FOLHAS_BOLDO.push({ a: -Math.PI + (fb / 10) * Math.PI, r: 30 + (fb % 3) * 5 });
  function desenharBoldo(t, curando) {
    var bal = RM ? 0 : Math.sin(t * 2) * 0.03;
    sombra(0, 0, 32, 8);
    if (curando > 0) circ(0, -36, 52, 'rgba(120,255,140,' + (0.35 * curando) + ')');
    ctx.save(); ctx.rotate(bal);
    for (var i = 0; i < FOLHAS_BOLDO.length; i++) {
      var f = FOLHAS_BOLDO[i];
      var a = f.a + (RM ? 0 : Math.sin(t * 1.5 + i) * 0.04);
      folha(0, -22, Math.cos(a) * f.r, -22 + Math.sin(a) * f.r * 1.05, i % 2 ? '#5e9f37' : '#77b94a', 0.32);
    }
    folha(-4, -4, -30, -8, '#5e9f37', 0.32);
    folha(4, -4, 30, -8, '#77b94a', 0.32);
    elip(0, -26, 22, 19, 0, '#69ab3f', CONT, 2.5);
    // pelinhos do boldo
    for (var p = 0; p < 9; p++) circ(-16 + p * 4, -40 + (p % 2) * 3, 1.1, 'rgba(255,255,255,0.5)');
    olho(-8, -28, 5, 0, 0, true);
    olho(8, -28, 5, 0, 0, true);
    ctx.beginPath(); ctx.arc(0, -22, 5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
    circ(-14, -21, 3.5, 'rgba(255,120,120,0.55)');
    circ(14, -21, 3.5, 'rgba(255,120,120,0.55)');
    ctx.restore();
    // xicrinha de chá
    caixa(18, -14, 14, 12, 3, '#fff', CONT, 2);
    ctx.beginPath(); ctx.arc(33, -8, 4, -1.4, 1.4); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
    elip(25, -14, 6, 2, 0, '#8a6d1f');
    if (!RM) {
      var v = (t * 0.8) % 1;
      ctx.globalAlpha = 1 - v;
      ctx.beginPath(); ctx.moveTo(23, -18 - v * 14); ctx.quadraticCurveTo(28, -24 - v * 14, 24, -30 - v * 14);
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  function desenharPlantaIcone(tipo, t) {
    if (tipo === 'acai') desenharAcai(t, 0);
    else if (tipo === 'ipe') desenharIpe(t, 0);
    else if (tipo === 'jaca') desenharJaca(t, null, null);
    else if (tipo === 'boldo') desenharBoldo(t, 0);
  }

  /* ---- inimigos (virados para a esquerda) ---- */
  var PELE_CURUPIRA = '#b8682f';
  function desenharCurupira(e, t) {
    var anda = e.estado === 'andando' && !RM ? Math.sin(e.idade * 6) : 0;
    var come = e.estado === 'comendo' && !RM ? Math.sin(e.idade * 14) : 0;
    var forte = e.vida > e.vidaMax * 0.5;
    sombra(0, 0, 22, 6);
    // pernas com os pés virados para trás (apontando para a direita)
    for (var s = -1; s <= 1; s += 2) {
      var px = s * 6 + anda * s * 7;
      linha(s * 5, -30, px, -5, CONT, 9);
      linha(s * 5, -30, px, -5, F(PELE_CURUPIRA), 5.5);
      elip(px + 7, -3, 10, 4.5, 0, F('#8a4a1f'), CONT, 2);
      linha(px + 13, -5, px + 16, -6, CONT, 1.5);
    }
    // braços
    linha(-6, -50, -22 - come * 6, -42, CONT, 8);
    linha(-6, -50, -22 - come * 6, -42, F(PELE_CURUPIRA), 4.5);
    linha(7, -50, 15, -36 + anda * 3, CONT, 8);
    linha(7, -50, 15, -36 + anda * 3, F(PELE_CURUPIRA), 4.5);
    elip(0, -44, 14, 17, 0, F(PELE_CURUPIRA), CONT, 3);
    // saia de folhas
    for (var i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(i * 4.5 - 4, -36); ctx.lineTo(i * 4.5, -24 + (i % 2) * 3); ctx.lineTo(i * 4.5 + 4, -36);
      ctx.closePath(); ctx.fillStyle = F(i % 2 ? '#2f8f3a' : '#3fae4a'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.5; ctx.stroke();
    }
    // cabeça
    var hy = -72 + (RM ? 0 : Math.abs(anda) * -2);
    // cabelo de fogo
    var nChamas = forte ? 5 : 3;
    for (var c = 0; c < nChamas; c++) {
      var cx = -12 + c * (24 / (nChamas - 1));
      chama(cx, hy - 8, forte ? 26 + (c % 2) * 8 : 12, 12, t + c, !forte);
    }
    if (!forte && !RM) {
      var fumo = (t * 0.7) % 1;
      circ(4 + fumo * 8, hy - 26 - fumo * 20, 5 + fumo * 5, 'rgba(90,90,90,' + (0.4 * (1 - fumo)) + ')');
    }
    circ(-2, hy, 15, F(PELE_CURUPIRA), CONT, 3);
    elip(12, hy + 1, 3.5, 5, 0, F('#a65a26'), CONT, 2);
    olho(-9, hy - 2, 5, -1, 0);
    olho(1, hy - 2, 5, -1, 0);
    ctx.beginPath();
    if (e.estado === 'comendo') elip(-8, hy + 8, 4, 3 + Math.abs(come) * 3, 0, '#5a1010', CONT, 2);
    else { ctx.arc(-6, hy + 6, 5, 0.15 * Math.PI, 0.75 * Math.PI); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke(); }
  }

  function desenharSaci(e, t) {
    var pulando = e.estado === 'pulando';
    var forte = e.vida > e.vidaMax * 0.5;
    var hop = 0;
    if (e.estado === 'andando' && !RM) hop = -Math.abs(Math.sin(e.idade * 7)) * 14;
    var k = 0;
    if (pulando && e.pulo) { k = Math.min(1, e.pulo.t / 0.9); hop = -Math.sin(k * Math.PI) * 70; }
    sombra(0, 0, 18 * (1 + hop / 160), 5);
    ctx.save();
    ctx.translate(0, hop);
    if (pulando) {
      // redemoinho
      for (var r = 0; r < 4; r++) {
        ctx.beginPath();
        var rot = t * 14 + r * 1.6;
        ctx.ellipse(0, -45 + r * 4, 30 - r * 4, 10 + r * 6, 0, rot, rot + 4.2);
        ctx.strokeStyle = 'rgba(140,105,60,' + (0.75 - r * 0.12) + ')'; ctx.lineWidth = 4 - r * 0.5; ctx.stroke();
      }
      ctx.translate(0, -45);
      ctx.rotate(RM ? 0 : t * 12);
      ctx.scale(0.75, 0.75);
      ctx.translate(0, 45);
    }
    // perna única
    linha(0, -30, -1, -6, CONT, 10);
    linha(0, -30, -1, -6, F('#5a3418'), 6.5);
    elip(-6, -3, 9, 4.5, 0, F('#4a2a12'), CONT, 2);
    caixa(-12, -40, 24, 14, 4, F('#d62828'), CONT, 2.5);
    elip(0, -50, 12, 13, 0, F('#6b3f1f'), CONT, 2.5);
    linha(-6, -54, -17, -44, CONT, 7); linha(-6, -54, -17, -44, F('#6b3f1f'), 4);
    linha(6, -54, 14, -44, CONT, 7); linha(6, -54, 14, -44, F('#6b3f1f'), 4);
    var hy = -72;
    if (forte) {
      // gorro vermelho
      ctx.beginPath();
      ctx.moveTo(-14, hy - 8);
      ctx.quadraticCurveTo(-6, hy - 36, 14, hy - 36);
      ctx.quadraticCurveTo(26, hy - 34, 24, hy - 18 + (RM ? 0 : Math.sin(t * 6) * 3));
      ctx.quadraticCurveTo(14, hy - 24, 12, hy - 8);
      ctx.closePath();
      ctx.fillStyle = gradL(0, hy - 36, 0, hy - 8, ['#ff4d4d', '#c1121f']); ctx.fill();
      ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
    }
    circ(-1, hy, 13.5, F('#6b3f1f'), CONT, 3);
    if (!forte) for (var c = 0; c < 5; c++) circ(-9 + c * 4.5, hy - 12, 3.2, F('#1a0d05'));
    olho(-7, hy - 2, 5, -1, 0);
    olho(3, hy - 2, 5, -1, 0);
    ctx.beginPath(); ctx.arc(-4, hy + 5, 5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
    // cachimbo
    linha(-9, hy + 7, -20, hy + 8, CONT, 3);
    caixa(-27, hy + 2, 8, 9, 2, F('#7a4b2a'), CONT, 1.8);
    if (!RM && !pulando) {
      var fm = (t * 0.9 + e.id * 0.3) % 1;
      circ(-24 - fm * 6, hy - 4 - fm * 18, 3 + fm * 4, 'rgba(220,220,220,' + (0.6 * (1 - fm)) + ')');
    }
    ctx.restore();
  }

  function desenharMula(e, t) {
    var anda = e.estado === 'andando' && !RM ? Math.sin(e.idade * 5) : 0;
    var come = e.estado === 'comendo' && !RM ? Math.sin(e.idade * 10) : 0;
    var forte = e.vida > e.vidaMax * 0.5;
    sombra(0, 0, 46, 8);
    var pernas = [[-28, 1], [-16, -1], [18, -1], [30, 1]];
    for (var i = 0; i < pernas.length; i++) {
      var bx = pernas[i][0], sw = anda * pernas[i][1] * 8;
      linha(bx, -40, bx + sw, -6, CONT, 11);
      linha(bx, -40, bx + sw, -6, F('#6b3d1e'), 7);
      caixa(bx + sw - 6, -8, 12, 7, 2, F('#2b2b2b'), CONT, 1.5);
    }
    // rabo
    ctx.beginPath(); ctx.moveTo(40, -58);
    ctx.quadraticCurveTo(58, -52 + (RM ? 0 : Math.sin(t * 4) * 4), 54, -30);
    ctx.strokeStyle = CONT; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = F('#3b2210'); ctx.lineWidth = 3; ctx.stroke();
    elip(54, -28, 5, 9, 0.2, F('#2b1a0e'));
    ctx.save(); ctx.translate(0, come * 2);
    elip(0, -52, 44, 22, 0, gradR(-10, -62, 5, 48, ['#9a6234', '#7a4a26', '#53301a']), CONT, 3);
    if (BRANCO) elip(0, -52, 44, 22, 0, '#fff');
    if (forte) {
      caixa(-14, -76, 32, 22, 4, F('#c0392b'), CONT, 2.5);
      linha(-12, -60, 16, -60, F('#f4d03f'), 3);
      linha(-12, -70, 16, -70, F('#27ae60'), 3);
    }
    // pescoço cortado
    ctx.beginPath(); ctx.moveTo(-28, -66); ctx.lineTo(-48, -88); ctx.lineTo(-32, -96); ctx.lineTo(-18, -70); ctx.closePath();
    ctx.fillStyle = F('#7a4a26'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
    for (var m = 0; m < 4; m++) elip(-22 - m * 5, -80 - m * 4, 3, 6, -0.7, F('#2b1a0e'));
    elip(-40, -92, 9, 5, -0.55, F('#8e1b10'), CONT, 2);
    chama(-41, -94, forte ? 52 : 28, forte ? 26 : 18, t, false);
    if (!forte) chama(-35, -92, 18, 12, t + 2, false);
    ctx.restore();
  }

  function desenharBebado(e, t) {
    var sobrio = e.sobrio;
    var anda = e.estado === 'andando' && !RM ? Math.sin(e.idade * (sobrio ? 3 : 5)) : 0;
    var forte = e.vida > e.vidaMax * 0.5;
    var bal = RM ? 0 : (sobrio ? Math.sin(t * 1.5) * 0.02 : Math.sin(e.idade * 2.3) * 0.17);
    sombra(0, 0, 24, 6);
    ctx.save(); ctx.rotate(bal);
    for (var s = -1; s <= 1; s += 2) {
      var px = s * 6 + anda * s * 6;
      linha(s * 6, -34, px, -6, CONT, 11);
      linha(s * 6, -34, px, -6, F('#6c757d'), 7.5);
      elip(px - 4, -4, 9, 4.5, 0, F('#5b3a1e'), CONT, 2);
    }
    // barriga e camisa florida aberta
    elip(0, -50, 19, 22, 0, F('#e5a97c'), CONT, 3);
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
    // braço com a garrafa (ou com a xícara de boldo, se sóbrio)
    var mx = -24, my = sobrio ? -48 : -58 + (RM ? 0 : Math.sin(e.idade * 2.3) * 3);
    linha(-12, -60, mx, my, CONT, 8);
    linha(-12, -60, mx, my, F('#e5a97c'), 4.5);
    if (sobrio) {
      caixa(mx - 7, my - 8, 12, 10, 3, '#fff', CONT, 2);
      elip(mx - 1, my - 8, 5, 1.8, 0, '#6b8e23');
    } else if (forte) {
      ctx.save(); ctx.translate(mx, my); ctx.rotate(-0.35);
      caixa(-6, -30, 12, 28, 4, BRANCO ? '#fff' : 'rgba(200,230,215,0.85)', CONT, 2);
      caixa(-3, -40, 6, 12, 2, BRANCO ? '#fff' : 'rgba(200,230,215,0.9)', CONT, 2);
      caixa(-3, -43, 6, 4, 1, F('#c0392b'), CONT, 1.2);
      caixa(-6, -22, 12, 12, 1, F('#ffffff'), CONT, 1.2);
      ctx.font = '900 9px ' + FONTE; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = F('#c0392b'); ctx.fillText('51', 0, -15.5);
      caixa(-6, -8, 12, 5, 1, BRANCO ? '#fff' : 'rgba(230,240,230,0.9)');
      ctx.restore();
    }
    linha(12, -60, 20, -42 + anda * 3, CONT, 8);
    linha(12, -60, 20, -42 + anda * 3, F('#e5a97c'), 4.5);
    // cabeça
    var hy = -82;
    circ(-2, hy, 14, F('#e5a97c'), CONT, 3);
    for (var c = 0; c < 4; c++) elip(-8 + c * 5, hy - 13, 4, 2.5, c * 0.4, F('#3b2a1a'));
    for (var b = 0; b < 9; b++) circ(-10 + (b % 5) * 4, hy + 6 + Math.floor(b / 5) * 3, 0.9, 'rgba(60,40,30,0.7)');
    if (sobrio) { olho(-8, hy - 2, 4.5, -1, 0); olho(2, hy - 2, 4.5, -1, 0); }
    else {
      olho(-8, hy - 1, 4.5, -1, 0.4); olho(2, hy - 1, 4.5, -1, 0.4);
      // pálpebras caídas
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
    if (!sobrio && !RM && (e.idade % 3.2) < 0.7) {
      texto('hic!', 16, -104, 15, '#fff', { fonte: FONTE, peso: '900', contorno: CONT, lw: 4 });
    }
  }

  function desenharInimigo(e, t) {
    if (e.tipo === 'curupira') desenharCurupira(e, t);
    else if (e.tipo === 'saci') desenharSaci(e, t);
    else if (e.tipo === 'mula') desenharMula(e, t);
    else if (e.tipo === 'bebado') desenharBebado(e, t);
  }

  /* ---- SamuLouco ---- */
  var BARBA = [];
  for (var bi = 0; bi < 26; bi++) {
    var ang = 0.15 * Math.PI + pseudo(bi) * 0.7 * Math.PI;
    var rr = 18 + pseudo(bi + 50) * 18;
    BARBA.push([Math.cos(ang) * rr, 4 + Math.sin(ang) * rr, 5 + pseudo(bi + 99) * 5]);
  }
  function desenharSamuLouco(t, falando) {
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
  function desenharCarrinho(t, correndo) {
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
  function desenharSol(x, y, r, t, alfa) {
    ctx.save();
    ctx.globalAlpha = alfa == null ? 1 : alfa;
    ctx.translate(x, y);
    circ(0, 0, r * 1.7, gradR(0, 0, r * 0.4, r * 1.7, ['rgba(255,230,120,0.55)', 'rgba(255,230,120,0)']));
    ctx.save(); ctx.rotate(RM ? 0 : t * 0.8);
    ctx.beginPath();
    for (var i = 0; i < 12; i++) {
      var a = i / 12 * TAU;
      ctx.moveTo(Math.cos(a - 0.14) * r * 0.9, Math.sin(a - 0.14) * r * 0.9);
      ctx.lineTo(Math.cos(a) * r * 1.42, Math.sin(a) * r * 1.42);
      ctx.lineTo(Math.cos(a + 0.14) * r * 0.9, Math.sin(a + 0.14) * r * 0.9);
    }
    ctx.fillStyle = '#ffb703'; ctx.fill();
    ctx.restore();
    circ(0, 0, r, gradR(-r * 0.3, -r * 0.3, r * 0.1, r, ['#fff6b0', '#ffd60a', '#ff9f00']), '#d97706', 2.5);
    circ(-r * 0.3, -r * 0.1, r * 0.09, CONT);
    circ(r * 0.3, -r * 0.1, r * 0.09, CONT);
    ctx.beginPath(); ctx.arc(0, r * 0.12, r * 0.32, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
    circ(-r * 0.55, r * 0.2, r * 0.13, 'rgba(255,100,60,0.45)');
    circ(r * 0.55, r * 0.2, r * 0.13, 'rgba(255,100,60,0.45)');
    ctx.restore();
  }

  function desenharTrofeu(t) {
    sombra(0, 0, 50, 10);
    caixa(-44, -30, 88, 30, 6, '#6b3f1f', CONT, 3);
    caixa(-30, -46, 60, 18, 4, '#8a5a2b', CONT, 3);
    var ouro = gradL(-50, 0, 50, 0, ['#b8860b', '#ffe066', '#ffd23f', '#fff3b0', '#c9971a']);
    caixa(-8, -80, 16, 36, 3, ouro, CONT, 3);
    ctx.beginPath();
    ctx.moveTo(-50, -170); ctx.lineTo(50, -170); ctx.quadraticCurveTo(48, -92, 0, -82); ctx.quadraticCurveTo(-48, -92, -50, -170);
    ctx.closePath(); ctx.fillStyle = ouro; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(-50, -140, 20, Math.PI * 0.5, Math.PI * 1.5); ctx.strokeStyle = CONT; ctx.lineWidth = 9; ctx.stroke();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(50, -140, 20, -Math.PI * 0.5, Math.PI * 0.5); ctx.strokeStyle = CONT; ctx.lineWidth = 9; ctx.stroke();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 5; ctx.stroke();
    elip(0, -170, 50, 9, 0, '#e0b400', CONT, 3);
    // faixa verde-amarela
    caixa(-38, -134, 76, 16, 3, '#1e9b4b', CONT, 2);
    linha(-36, -126, 36, -126, '#ffd23f', 4);
    // estrela
    ctx.save(); ctx.translate(0, -104); ctx.rotate(RM ? 0 : Math.sin(t * 2) * 0.1);
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 6 : 13;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    texto('DEFENSOR DO BRASIL', 0, -15, 11, '#ffe14d', { fonte: FONTE, peso: '900' });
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

  /* ================= CENÁRIOS ================= */
  function ceu(h) {
    ctx.fillStyle = gradL(0, 0, 0, h, ['#1e88e5', '#4fb3ff', '#a8dcff']);
    ctx.fillRect(0, 0, W, h);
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

  /* fundo da fase (desenhado uma vez numa tela fora da vista) */
  function montarFundo(estado) {
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var real = ctx;
    ctx = c.getContext('2d');
    ceu(110);
    nuvem(250, 30, 0.6); nuvem(700, 20, 0.5);
    muro(40, 72, '#f4c95d');
    // casa: parede e piso de ladrilho hidráulico
    ctx.fillStyle = '#f1a7a7'; ctx.fillRect(0, GY - 2, 46, H);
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
    // gramado
    for (var l = 0; l < L.LINHAS; l++) {
      var y = GY + l * CH;
      if (estado.linhas[l]) {
        for (var col = 0; col < L.COLUNAS; col++) {
          ctx.fillStyle = (col + l) % 2 ? '#5dbb3f' : '#4fab33';
          ctx.fillRect(GX + col * CW, y, CW, CH);
        }
        for (var g = 0; g < 70; g++) {
          var gx = GX + pseudo(l * 100 + g) * CW * 9, gy = y + 6 + pseudo(l * 100 + g + 50) * (CH - 10);
          linha(gx, gy, gx + 2, gy - 7, 'rgba(25,90,15,0.35)', 2);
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
    // borda do quintal embaixo do gramado
    var yb = GY + CH * L.LINHAS;
    ctx.fillStyle = '#6b4a2a'; ctx.fillRect(GX, yb, CW * 9, H - yb);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(GX, yb, CW * 9, 3);
    // calçada portuguesa
    ctx.fillStyle = '#f3efe6'; ctx.fillRect(GX + CW * 9, GY, W - GX - CW * 9, H - GY);
    ctx.fillStyle = '#222';
    for (var yy = GY; yy < H; yy += 4) {
      var off = Math.sin(yy / 22) * 14;
      ctx.fillRect(GX + CW * 9 + 18 + off, yy, 16, 4);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(GX + CW * 9, GY, 4, H - GY);
    ctx = real;
    return c;
  }

  /* ================= CONVERSÃO DE COORDENADAS ================= */
  function px(x) { return GX + x * CW; }
  function pyPe(linhaV) { return GY + linhaV * CH + CH * 0.84; }
  function casaDoPonto(x, y) {
    if (x < GX || x >= GX + CW * L.COLUNAS || y < GY || y >= GY + CH * L.LINHAS) return null;
    return { col: Math.floor((x - GX) / CW), linha: Math.floor((y - GY) / CH) };
  }
  function posSol(s) { return { x: px(s.x), y: GY + s.y * CH }; }

  /* ================= FALAS DO SAMULOUCO ================= */
  var FALAS = {
    1: [
      { texto: 'Ô vizinho! Eu sou o SamuLouco! Louco porque comi cuscuz com açaí e vi o Curupira andando de ré!' },
      { texto: 'Planta esse Açaí Atirador aí que eles tão vindo!', mostrar: 'acai' },
      { texto: 'Clica na semente lá em cima e depois na grama. E cata os solzinhos que caem do céu, que planta não cresce de graça não!' }
    ],
    2: [
      { texto: 'Toma esse Ipê-Amarelo! Ele faz solzinho.', mostrar: 'ipe' },
      { texto: 'E fica esperto que o Saci pula planta igual eu pulo cerca do vizinho!' },
      { texto: 'Agora são três caminhos, viu? Planta uns Ipês lá atrás primeiro pra fazer um pé-de-meia de solzinho.' }
    ],
    3: [
      { texto: 'Vixe, olha a turma da cachaça chegando!' },
      { texto: 'Toma esse Boldo: cura até ressaca de Réveillon!', mostrar: 'boldo' },
      { texto: 'Bêbado que passa perto dele fica sóbrio na hora e para de ziguezaguear.' },
      { texto: 'E se a coisa apertar, joga a Jaca-Bomba!', mostrar: 'jaca' }
    ],
    final: [
      { texto: 'VOCÊ SALVOU O JARDIM!' },
      { texto: 'Agora me dá licença que vou fazer um cuscuz de comemoração!' }
    ]
  };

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
      if (Math.floor(depois / 3) > Math.floor(antes / 3) && atual[depois - 1] !== ' ') Som.tocar('bla');
    }
  }

  /* ================= FLUXO ================= */
  function irPara(tela) {
    ui.tela = tela;
    ui.pausado = false;
    ui.selecao = null;
    ui.dialogo = null;
  }

  function iniciarFase(n) {
    irPara('jogo');
    ui.estado = L.criarEstado(n, { semente: (Date.now() & 0x7fffffff) || 1 });
    ui.fundo = montarFundo(ui.estado);
    ui.particulas = []; ui.baloes = []; ui.pegadas = []; ui.aneis = []; ui.voos = [];
    ui.pacote = null; ui.premio = null; ui.derrota = 0; ui.aviso = 0; ui.tremor = 0; ui.textoInicio = 0;
    abrirDialogo(FALAS[n], function () { ui.textoInicio = 2; Som.tocar('comecar'); });
  }

  function abrirPacote() {
    var e = ui.estado;
    Som.tocar('pacote');
    var premio = L.FASES[e.fase - 1].premio;
    ui.pacote = null;
    if (premio === 'trofeu') {
      abrirDialogo(FALAS.final, function () { irPara('premio'); ui.premio = { tipo: 'trofeu', fase: e.fase, t: 0 }; });
    } else {
      irPara('premio');
      ui.premio = { tipo: premio, fase: e.fase, t: 0 };
    }
  }

  /* ================= EVENTOS DA LÓGICA ================= */
  var ultimaMordida = 0;
  function particula(x, y, vx, vy, vida, cor, r, g) {
    if (RM && ui.particulas.length > 40) return;
    ui.particulas.push({ x: x, y: y, vx: vx, vy: vy, vida: vida, max: vida, cor: cor, r: r, g: g == null ? 600 : g });
  }
  function explosaoDeParticulas(x, y, n, cores, vel, r) {
    n = RM ? Math.ceil(n / 3) : n;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * TAU, v = vel * (0.3 + Math.random() * 0.7);
      particula(x, y, Math.cos(a) * v, Math.sin(a) * v - vel * 0.3, 0.5 + Math.random() * 0.5, cores[i % cores.length], r * (0.5 + Math.random() * 0.7));
    }
  }

  function processarEventos() {
    var e = ui.estado;
    if (!e) return;
    var evs = e.eventos;
    e.eventos = [];
    for (var i = 0; i < evs.length; i++) {
      var ev = evs[i];
      switch (ev.tipo) {
        case 'tiro': Som.tocar('tiro'); break;
        case 'acerto':
          Som.tocar('acerto');
          explosaoDeParticulas(px(ev.x), pyPe(ev.inimigo.linhaVisual) - 55, 5, ['#6a1b80', '#9b4dca', '#3b0d4a'], 140, 4);
          break;
        case 'plantou':
          Som.tocar('plantar');
          explosaoDeParticulas(px(ev.planta.col + 0.5), pyPe(ev.planta.linha), 8, ['#7a4b22', '#5a3415', '#9c6a3a'], 160, 4);
          break;
        case 'removeu': Som.tocar('pa'); break;
        case 'explosao':
          Som.tocar('explosao');
          ui.tremor = RM ? 0 : 0.45;
          ui.aneis.push({ x: px(ev.col + 0.5), y: GY + (ev.linha + 0.5) * CH, r: 0, max: CW * 1.7, cor: '255,200,60', vida: 0.5 });
          explosaoDeParticulas(px(ev.col + 0.5), GY + (ev.linha + 0.5) * CH, 34, ['#ffe066', '#ffd23f', '#8fb431', '#fff3b0', '#5d8519'], 520, 9);
          break;
        case 'cura': {
          Som.tocar('cura');
          var cx = px(ev.col + 0.5), cy = GY + (ev.linha + 0.5) * CH;
          ui.aneis.push({ x: cx, y: cy, r: 0, max: CW * 1.5, cor: '120,255,140', vida: 0.8 });
          for (var k = 0; k < (RM ? 2 : 6); k++) {
            ui.particulas.push({ x: cx + (Math.random() - 0.5) * CW * 2.6, y: cy + (Math.random() - 0.3) * CH * 2, vx: 0, vy: -40, vida: 1, max: 1, cor: '#3ddc84', r: 7, g: 0, mais: true });
          }
          break;
        }
        case 'morreu':
          Som.tocar('morreu');
          explosaoDeParticulas(px(ev.inimigo.x), pyPe(ev.inimigo.linhaVisual) - 40, 10, ['#ffffff', '#dddddd', '#bbbbbb'], 180, 8);
          break;
        case 'mordeu':
          if (ui.tempo - ultimaMordida > 0.25) { Som.tocar('mordida'); ultimaMordida = ui.tempo; }
          break;
        case 'plantaMorreu': Som.tocar('engoliu'); break;
        case 'redemoinho': Som.tocar('redemoinho'); break;
        case 'sobrio':
          Som.tocar('sobrio');
          ui.baloes.push({ alvo: ev.inimigo, texto: ev.fala, t: 3.2 });
          break;
        case 'cambaleou': Som.tocar('hic'); break;
        case 'carrinho':
          Som.tocar('pamonha');
          ui.baloes.push({ carrinho: ev.linha, texto: ev.fala, t: 2.8 });
          break;
        case 'turma': Som.tocar('turma'); ui.aviso = 3.6; break;
        case 'vitoria': {
          Som.tocar('vitoria');
          ui.progresso = L.registrarVitoria(ui.progresso, e.fase);
          salvar();
          var onde = ev.onde || { linha: 2, x: 5 };
          var x = Math.max(GX + 60, Math.min(GX + CW * 9 - 60, px(onde.x)));
          ui.pacote = { x: x, y: pyPe(onde.linha) - 120, chao: pyPe(onde.linha) - 40, vy: -320, t: 0, premio: ev.premio };
          ui.selecao = null;
          ui.aviso = 0;
          break;
        }
        case 'derrota': Som.tocar('derrota'); ui.derrota = 0.001; ui.selecao = null; ui.aviso = 0; break;
      }
    }
  }

  /* ================= ATUALIZAÇÃO VISUAL ================= */
  function atualizarVisual(dt) {
    var i;
    for (i = ui.particulas.length - 1; i >= 0; i--) {
      var p = ui.particulas[i];
      p.vida -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt;
      if (p.vida <= 0) ui.particulas.splice(i, 1);
    }
    for (i = ui.aneis.length - 1; i >= 0; i--) {
      var a = ui.aneis[i];
      a.vida -= dt; a.r += (a.max - a.r) * Math.min(1, dt * 9);
      if (a.vida <= 0) ui.aneis.splice(i, 1);
    }
    for (i = ui.baloes.length - 1; i >= 0; i--) { ui.baloes[i].t -= dt; if (ui.baloes[i].t <= 0) ui.baloes.splice(i, 1); }
    for (i = ui.voos.length - 1; i >= 0; i--) {
      var v = ui.voos[i];
      v.t += dt * 2.2;
      if (v.t >= 1) ui.voos.splice(i, 1);
    }
    for (i = ui.pegadas.length - 1; i >= 0; i--) { ui.pegadas[i].t -= dt; if (ui.pegadas[i].t <= 0) ui.pegadas.splice(i, 1); }
    if (ui.tremor > 0) ui.tremor = Math.max(0, ui.tremor - dt);
    if (ui.aviso > 0) ui.aviso = Math.max(0, ui.aviso - dt);
    if (ui.textoInicio > 0) ui.textoInicio = Math.max(0, ui.textoInicio - dt);
    if (ui.derrota > 0) ui.derrota += dt;
    if (ui.pacote) {
      var pk = ui.pacote;
      pk.t += dt;
      pk.vy += 900 * dt; pk.y += pk.vy * dt;
      if (pk.y > pk.chao) { pk.y = pk.chao; pk.vy = Math.abs(pk.vy) > 120 ? -Math.abs(pk.vy) * 0.4 : 0; }
    }
    if (ui.premio) ui.premio.t += dt;
    // pegadas do Curupira (apontando ao contrário)
    var e = ui.estado;
    if (e && ui.tela === 'jogo') {
      for (i = 0; i < e.inimigos.length; i++) {
        var inim = e.inimigos[i];
        if (inim.tipo !== 'curupira' || inim.estado !== 'andando') continue;
        if (inim._pegadaX == null || inim._pegadaX - inim.x > 0.28) {
          inim._pegadaX = inim.x;
          inim._pe = !inim._pe;
          ui.pegadas.push({ x: px(inim.x), y: pyPe(inim.linhaVisual) - (inim._pe ? 2 : -4), t: 4 });
        }
      }
    }
  }

  /* ================= DESENHO DAS TELAS ================= */
  function desenharTitulo(t) {
    ceu(H);
    if (!RM) { nuvem((t * 12) % (W + 300) - 200, 90, 1); nuvem((t * 8 + 600) % (W + 300) - 200, 50, 0.7); }
    else { nuvem(150, 90, 1); nuvem(800, 50, 0.7); }
    circ(1060, 110, 60, gradR(1060, 110, 10, 90, ['#fff7c2', '#ffd60a', 'rgba(255,214,10,0)']));
    circ(1060, 110, 46, '#ffe14d');
    muro(390, 160, '#f7a8b8');
    varal(60, 420, 250, t);
    coqueiro(1040, 600, 1, t);
    grama(540);
    // personagens no quintal
    ctx.save(); ctx.translate(250, 640); ctx.scale(1.3, 1.3); desenharAcai(t, 0); ctx.restore();
    ctx.save(); ctx.translate(380, 650); ctx.scale(1.2, 1.2); desenharIpe(t, 0); ctx.restore();
    ctx.save(); ctx.translate(820, 650); ctx.scale(1.25, 1.25);
    desenharCurupira({ estado: 'parado', idade: t, vida: 200, vidaMax: 200, id: 1 }, t); ctx.restore();
    ctx.save(); ctx.translate(940, 655); ctx.scale(1.2, 1.2);
    desenharSaci({ estado: 'andando', idade: t, vida: 120, vidaMax: 120, id: 2 }, t); ctx.restore();
    // título
    ctx.save();
    ctx.translate(W / 2, 150);
    var pulso = RM ? 1 : 1 + Math.sin(t * 2) * 0.02;
    ctx.scale(pulso, pulso);
    ctx.rotate(-0.03);
    texto('Plantas', 0, -40, 92, '#ffe14d', { contorno: '#0f5a2a', lw: 16 });
    texto('Plantas', 0, -40, 92, '#ffe14d', { contorno: '#1e9b4b', lw: 7 });
    texto('versus', 0, 22, 44, '#ffffff', { contorno: '#0f5a2a', lw: 10 });
    texto('Brasil', 0, 90, 104, '#3ddc84', { contorno: '#0b3d91', lw: 18 });
    texto('Brasil', 0, 90, 104, '#3ddc84', { contorno: '#ffd23f', lw: 7 });
    ctx.restore();
    botao(W / 2 - 130, 330, 260, 78, 'Jogar', function () { irPara('mapa'); }, { tam: 42 });
    botaoRedondo(W - 60, H - 60, 30, function () { iconeSom(ui.progresso.mudo); }, alternarMudo);
    texto(ui.progresso.mudo ? 'Som desligado' : 'Som ligado', W - 110, H - 60, 18, '#fff', { fonte: FONTE, peso: '900', alinhar: 'right', contorno: 'rgba(0,0,0,0.5)', lw: 4 });
  }

  var NOS_MAPA = [{ x: 260, y: 470 }, { x: 600, y: 330 }, { x: 940, y: 450 }];
  function desenharMapa(t) {
    ceu(180);
    nuvem(200, 60, 0.7); nuvem(820, 40, 0.6);
    grama(170);
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(0, 170, W, 8);
    // caminho de terra
    ctx.beginPath();
    ctx.moveTo(60, 560);
    ctx.bezierCurveTo(160, 470, 200, 470, NOS_MAPA[0].x, NOS_MAPA[0].y);
    ctx.bezierCurveTo(400, 470, 440, 330, NOS_MAPA[1].x, NOS_MAPA[1].y);
    ctx.bezierCurveTo(760, 330, 800, 450, NOS_MAPA[2].x, NOS_MAPA[2].y);
    ctx.bezierCurveTo(1040, 450, 1100, 560, 1180, 600);
    ctx.strokeStyle = '#7a4b22'; ctx.lineWidth = 54; ctx.lineCap = 'round'; ctx.stroke();
    ctx.strokeStyle = '#c8955a'; ctx.lineWidth = 44; ctx.stroke();
    ctx.setLineDash([14, 18]); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4; ctx.stroke(); ctx.setLineDash([]);
    coqueiro(80, 330, 0.45, t);
    coqueiro(1120, 330, 0.5, t);
    texto('Escolha a fase', W / 2, 90, 58, '#ffe14d', { contorno: '#0f5a2a', lw: 12 });
    for (var i = 0; i < 3; i++) {
      var n = NOS_MAPA[i], f = L.FASES[i];
      var liberada = i + 1 <= ui.progresso.liberadas;
      var vencida = (i + 1 < ui.progresso.liberadas) || (i === 2 && ui.progresso.completo);
      var hov = liberada && sobre(n.x - 75, n.y - 75, 150, 150);
      ctx.save(); ctx.translate(n.x, n.y);
      var s = hov ? 1.07 : 1;
      if (liberada && !vencida && !RM) s *= 1 + Math.sin(t * 3) * 0.03;
      ctx.scale(s, s);
      circ(0, 8, 72, 'rgba(0,0,0,0.25)');
      circ(0, 0, 72, liberada ? gradL(0, -72, 0, 72, ['#ffe680', '#f2b705']) : gradL(0, -72, 0, 72, ['#c9c9c9', '#8a8a8a']), CONT, 4);
      circ(0, 0, 58, liberada ? '#3fae4a' : '#6d6d6d', CONT, 3);
      if (liberada) {
        ctx.save(); ctx.translate(0, 34); ctx.scale(0.62, 0.62);
        desenharPlantaIcone(['acai', 'ipe', 'boldo'][i], t);
        ctx.restore();
      } else {
        cadeado(0, 4, 1.1);
      }
      ctx.restore();
      texto('Fase ' + (i + 1), n.x, n.y + 100, 34, liberada ? '#fff' : '#ddd', { contorno: CONT, lw: 7 });
      texto(f.nome, n.x, n.y + 132, 20, liberada ? '#ffe14d' : '#cfcfcf', { fonte: FONTE, peso: '900', contorno: CONT, lw: 5 });
      if (vencida) {
        circ(n.x + 55, n.y - 55, 22, '#1e9b4b', CONT, 3);
        ctx.beginPath(); ctx.moveTo(n.x + 44, n.y - 55); ctx.lineTo(n.x + 52, n.y - 46); ctx.lineTo(n.x + 67, n.y - 64);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.stroke();
      }
      (function (num, lib) {
        registrar(n.x - 75, n.y - 75, 150, 150, function () {
          if (lib) iniciarFase(num); else { Som.tocar('erro'); ui.avisoCadeado = { fase: num, t: 1.5 }; }
        }, { semSom: !lib });
      })(i + 1, liberada);
    }
    if (ui.avisoCadeado && ui.avisoCadeado.t > 0) {
      var ac = NOS_MAPA[ui.avisoCadeado.fase - 1];
      texto('Vença a fase ' + (ui.avisoCadeado.fase - 1) + ' primeiro!', ac.x, ac.y - 100, 22, '#fff', { fonte: FONTE, peso: '900', contorno: '#c0392b', lw: 6 });
    }
    if (ui.progresso.completo) {
      ctx.save(); ctx.translate(1080, 690); ctx.scale(0.55, 0.55); desenharTrofeu(t); ctx.restore();
    }
    botao(24, 610, 170, 60, 'Voltar', function () { irPara('titulo'); }, { cor: '#e07a1f', escura: '#94500f', tam: 28 });
    botaoRedondo(W - 50, 50, 28, function () { iconeSom(ui.progresso.mudo); }, alternarMudo);
  }

  function desenharBarra(e, t) {
    var sementes = e.sementes;
    var larg = 108 + sementes.length * 86 + 92;
    caixa(6, 6, larg, 100, 14, gradL(0, 6, 0, 106, ['#9b6a3c', '#6e4523']), CONT, 3);
    // solzinho
    caixa(14, 14, 86, 84, 10, '#f6e7c1', CONT, 2.5);
    desenharSol(57, 44, 20, t);
    texto(String(e.sol), 57, 82, 24, '#3b2416', { fonte: FONTE, peso: '900' });
    for (var i = 0; i < sementes.length; i++) {
      var tipo = sementes[i], def = L.PLANTAS[tipo];
      var x = 108 + i * 86, y = 12;
      var sel = ui.selecao === tipo;
      var rec = e.recargas[tipo] || 0;
      var barato = e.sol >= def.custo;
      ctx.save();
      if (sel) { ctx.translate(0, -4); }
      caixa(x, y, 78, 88, 9, sel ? '#fff7cf' : '#f6e7c1', sel ? '#e67e22' : CONT, sel ? 4 : 2.5);
      caixa(x + 5, y + 5, 68, 58, 6, '#a8d8ff');
      ctx.save();
      ctx.beginPath(); rret(x + 5, y + 5, 68, 58, 6); ctx.clip();
      ctx.translate(x + 39, y + 61);
      var s = { acai: 0.5, ipe: 0.47, jaca: 0.6, boldo: 0.72 }[tipo] || 0.5;
      ctx.scale(s, s);
      if (tipo === 'acai') ctx.translate(-8, 0);
      desenharPlantaIcone(tipo, RM ? 0 : t * 0.5);
      ctx.restore();
      texto(String(def.custo), x + 39, y + 76, 19, '#3b2416', { fonte: FONTE, peso: '900' });
      if (!barato || rec > 0) caixa(x, y, 78, 88, 9, 'rgba(0,0,0,0.38)');
      if (rec > 0) {
        var fr = rec / def.recarga;
        ctx.save(); ctx.beginPath(); rret(x, y, 78, 88, 9); ctx.clip();
        ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fillRect(x, y, 78, 88 * fr);
        ctx.restore();
      }
      ctx.restore();
      (function (tp) {
        registrar(x, y, 78, 88, function () { selecionar(tp); }, { semSom: true });
      })(tipo);
    }
    // pá
    var xp = 108 + sementes.length * 86 + 4;
    var selPa = ui.selecao === 'pa';
    caixa(xp, 14, 78, 84, 10, selPa ? '#fff7cf' : '#c8b48a', selPa ? '#e67e22' : CONT, selPa ? 4 : 2.5);
    ctx.save(); ctx.translate(xp + 39, 54); ctx.rotate(-0.6); desenharPa(); ctx.restore();
    texto('Pá', xp + 39, 88, 16, '#3b2416', { fonte: FONTE, peso: '900' });
    registrar(xp, 14, 78, 84, function () { selecionar('pa'); }, { semSom: true });

    // barra de ondas
    var bx = 830, by = 54, bw = 220, bh = 22;
    texto('Fase ' + e.fase + ' · ' + L.FASES[e.fase - 1].nome, bx + bw / 2, 30, 20, '#fff', { fonte: FONTE, peso: '900', contorno: CONT, lw: 5 });
    caixa(bx - 4, by - 4, bw + 8, bh + 8, 12, '#3b2416');
    caixa(bx, by, bw, bh, 9, '#5b4a2e');
    var prog = L.progressoOndas(e);
    if (prog > 0) caixa(bx + bw - bw * prog, by, bw * prog, bh, 9, gradL(0, by, 0, by + bh, ['#7ee06a', '#2fa84f']));
    var marcos = L.marcosOndas(e);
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

    botaoRedondo(1095, 54, 24, function () { iconeSom(ui.progresso.mudo); }, alternarMudo);
    botaoRedondo(1155, 54, 28, iconePausa, function () { ui.pausado = true; ui.selecao = null; });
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
      ui.baloes.push({ x: 108 + e.sementes.indexOf(tipo) * 86 + 39, y: 122, texto: e.sol < def.custo ? 'Falta solzinho!' : 'Recarregando...', t: 1.2, fixo: true });
      return;
    }
    ui.selecao = tipo;
    Som.tocar('clique');
  }

  function desenharJogo(t) {
    var e = ui.estado;
    ctx.save();
    if (ui.tremor > 0) ctx.translate((Math.random() - 0.5) * 14 * ui.tremor, (Math.random() - 0.5) * 14 * ui.tremor);
    if (ui.fundo) ctx.drawImage(ui.fundo, 0, 0, W, H);

    // pegadas do Curupira: dedos apontando para trás (direita)
    for (var pg = 0; pg < ui.pegadas.length; pg++) {
      var pe = ui.pegadas[pg];
      ctx.globalAlpha = Math.min(1, pe.t / 2) * 0.55;
      elip(pe.x, pe.y, 7, 3.5, 0, '#2d5a1b');
      for (var d = 0; d < 3; d++) circ(pe.x + 9, pe.y - 3 + d * 3, 1.6, '#2d5a1b');
      ctx.globalAlpha = 1;
    }

    // destaque da casa sob o cursor
    var casa = ui.mouse.dentro ? casaDoPonto(ui.mouse.x, ui.mouse.y) : null;
    if (casa && ui.selecao && e.status === 'jogando' && !ui.pausado && !ui.dialogo) {
      var ok = ui.selecao === 'pa' ? !!L.plantaEm(e, casa.linha, casa.col) : L.podePlantar(e, ui.selecao, casa.linha, casa.col).ok;
      if (ui.selecao !== 'pa') {
        ctx.fillStyle = ok ? 'rgba(255,255,255,0.22)' : 'rgba(200,0,0,0.18)';
        ctx.fillRect(GX, GY + casa.linha * CH, CW * 9, CH);
        ctx.fillRect(GX + casa.col * CW, GY, CW, CH * 5);
      }
      if (ok && ui.selecao !== 'pa') {
        ctx.save(); ctx.globalAlpha = 0.5;
        ctx.translate(px(casa.col + 0.5), pyPe(casa.linha));
        desenharPlantaIcone(ui.selecao, t);
        ctx.restore();
      }
    }

    // carrinhos
    for (var c = 0; c < e.carrinhos.length; c++) {
      var car = e.carrinhos[c];
      if (car.estado === 'usado') continue;
      ctx.save(); ctx.translate(px(car.x), pyPe(car.linha)); desenharCarrinho(t, car.estado === 'correndo'); ctx.restore();
      if (car.estado === 'correndo' && !RM) {
        for (var sl = 0; sl < 3; sl++) linha(px(car.x) - 50 - sl * 12, pyPe(car.linha) - 30 - sl * 14, px(car.x) - 80 - sl * 12, pyPe(car.linha) - 30 - sl * 14, 'rgba(255,255,255,0.7)', 3);
      }
    }

    // plantas e inimigos, de cima para baixo
    var itens = [];
    var i;
    for (i = 0; i < e.plantas.length; i++) itens.push({ y: e.plantas[i].linha, z: 0, p: e.plantas[i] });
    for (i = 0; i < e.inimigos.length; i++) itens.push({ y: e.inimigos[i].linhaVisual, z: 1, e: e.inimigos[i] });
    itens.sort(function (a, b) { return (a.y - b.y) || (a.z - b.z); });
    for (i = 0; i < itens.length; i++) {
      var it = itens[i];
      if (it.p) desenharPlanta(e, it.p, t);
      else desenharInimigoNoJogo(it.e, t);
    }

    // caroços de açaí
    for (i = 0; i < e.projeteis.length; i++) {
      var pr = e.projeteis[i];
      var prx = px(pr.x), pry = pyPe(pr.linha) - 60;
      elip(prx, pyPe(pr.linha) - 2, 7, 2.5, 0, 'rgba(0,0,0,0.2)');
      circ(prx, pry, 8, gradR(prx - 2, pry - 3, 1, 9, ['#b56ccc', '#5b1a6e', '#2e0839']), CONT, 2);
      circ(prx - 2.5, pry - 2.5, 2, 'rgba(255,255,255,0.7)');
    }

    // anéis (explosão e cura)
    for (i = 0; i < ui.aneis.length; i++) {
      var an = ui.aneis[i];
      ctx.globalAlpha = Math.max(0, an.vida * 1.6);
      circ(an.x, an.y, an.r, 'rgba(' + an.cor + ',0.25)', 'rgba(' + an.cor + ',0.9)', 5);
      ctx.globalAlpha = 1;
    }

    // partículas
    for (i = 0; i < ui.particulas.length; i++) {
      var p = ui.particulas[i];
      ctx.globalAlpha = Math.max(0, Math.min(1, p.vida / p.max * 1.5));
      if (p.mais) texto('+', p.x, p.y, 26, p.cor, { fonte: FONTE, peso: '900', contorno: '#0d4a22', lw: 4 });
      else circ(p.x, p.y, p.r, p.cor);
      ctx.globalAlpha = 1;
    }

    // balões de fala
    for (i = 0; i < ui.baloes.length; i++) desenharBalao(e, ui.baloes[i]);

    // solzinhos
    for (i = 0; i < e.sois.length; i++) {
      var s = e.sois[i], ps = posSol(s);
      var alfa = s.noChao > 9 ? (Math.sin(s.noChao * 12) > 0 ? 1 : 0.35) : 1;
      desenharSol(ps.x, ps.y, 24, t + s.id, alfa);
    }
    for (i = 0; i < ui.voos.length; i++) {
      var v = ui.voos[i], k = 1 - Math.pow(1 - v.t, 3);
      desenharSol(v.x0 + (57 - v.x0) * k, v.y0 + (44 - v.y0) * k, 24 - 6 * k, t, 1 - v.t * 0.3);
    }

    // pacote de semente (vitória)
    if (ui.pacote) desenharPacote(ui.pacote, t);

    ctx.restore();

    desenharBarra(e, t);

    // avisos grandes
    if (ui.aviso > 0) {
      var ka = ui.aviso;
      var sc = 1 + (RM ? 0 : Math.max(0, ka - 3.1) * 1.5);
      ctx.save(); ctx.translate(W / 2 + (RM ? 0 : Math.sin(t * 40) * 3), H / 2);
      ctx.scale(sc, sc);
      ctx.globalAlpha = Math.min(1, ka);
      texto('Lá vem a turma!', 0, 0, 86, '#e63946', { contorno: '#ffe14d', lw: 14 });
      texto('Lá vem a turma!', 0, 0, 86, '#e63946', { contorno: '#5a0a0a', lw: 5 });
      ctx.restore();
    }
    if (ui.textoInicio > 0) {
      ctx.save(); ctx.globalAlpha = Math.min(1, ui.textoInicio * 1.5);
      texto('Vamo que vamo!', W / 2, H / 2, 72, '#ffe14d', { contorno: '#0f5a2a', lw: 12 });
      ctx.restore();
    }
    if (e.status === 'jogando' && ui.selecao && !ui.dialogo && !ui.pausado) {
      texto(ui.selecao === 'pa' ? 'Toque numa planta para arrancar' : 'Toque na grama para plantar', W / 2, H - 16, 18, '#fff', { fonte: FONTE, peso: '900', contorno: 'rgba(0,0,0,0.6)', lw: 4 });
    }
  }

  function desenharPlanta(e, p, t) {
    var x = px(p.col + 0.5), y = pyPe(p.linha);
    ctx.save(); ctx.translate(x, y);
    var tt = t + p.id * 0.7;
    if (p.tipo === 'acai') {
      var desde = e.tempo - p.ultimaAcao;
      desenharAcai(tt, desde < 0.18 ? 1 - desde / 0.18 : 0);
    } else if (p.tipo === 'ipe') {
      desenharIpe(tt, p.timer < 1.2 ? (1.2 - p.timer) / 1.2 : 0);
    } else if (p.tipo === 'jaca') {
      desenharJaca(tt, p.timer, p.idade);
    } else if (p.tipo === 'boldo') {
      var dc = e.tempo - p.ultimaAcao;
      desenharBoldo(tt, dc < 0.8 ? 1 - dc / 0.8 : 0);
    }
    ctx.restore();
    // vida da planta quando machucada
    if (p.tipo !== 'jaca' && p.vida < p.vidaMax) {
      var f = Math.max(0, p.vida / p.vidaMax);
      caixa(x - 26, y + 6, 52, 7, 3, 'rgba(0,0,0,0.45)');
      caixa(x - 26, y + 6, 52 * f, 7, 3, f > 0.5 ? '#3ddc84' : (f > 0.25 ? '#ffd23f' : '#e63946'));
    }
    if (ui.selecao === 'pa' && p.tipo !== 'jaca') {
      var c = ui.mouse.dentro ? casaDoPonto(ui.mouse.x, ui.mouse.y) : null;
      if (c && c.linha === p.linha && c.col === p.col) {
        caixa(x - CW / 2 + 4, GY + p.linha * CH + 4, CW - 8, CH - 8, 10, 'rgba(255,80,60,0.25)', '#e63946', 3);
      }
    }
  }

  function desenharInimigoNoJogo(inim, t) {
    var x = px(inim.x), y = pyPe(inim.linhaVisual);
    ctx.save(); ctx.translate(x, y);
    if (inim.estado === 'morrendo') {
      var k = Math.max(0, inim.morteT / 0.6);
      ctx.globalAlpha = k;
      ctx.rotate((1 - k) * (RM ? 0 : 0.9));
      ctx.scale(1, 0.4 + 0.6 * k);
    } else if (!RM) {
      var resp = 1 + Math.sin(t * 3 + inim.id) * 0.02;
      ctx.scale(1 / resp, resp);
    }
    BRANCO = inim.flash > 0;
    desenharInimigo(inim, t);
    BRANCO = false;
    ctx.restore();
  }

  function desenharBalao(e, b) {
    var x, y;
    if (b.alvo) {
      if (e.inimigos.indexOf(b.alvo) < 0) return;
      x = px(b.alvo.x); y = pyPe(b.alvo.linhaVisual) - 120;
    } else if (b.carrinho != null) {
      var car = null;
      for (var i = 0; i < e.carrinhos.length; i++) if (e.carrinhos[i].linha === b.carrinho) car = e.carrinhos[i];
      if (!car) return;
      x = Math.min(W - 200, Math.max(200, px(car.x))); y = pyPe(car.linha) - 130;
    } else { x = b.x; y = b.y; }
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
    if (pk.premio === 'trofeu') {
      ctx.scale(0.6, 0.6); ctx.translate(0, 90); desenharTrofeu(t);
    } else {
      caixa(-42, -54, 84, 108, 10, '#f6e7c1', CONT, 3);
      caixa(-34, -46, 68, 60, 6, '#a8d8ff');
      ctx.save(); ctx.beginPath(); rret(-34, -46, 68, 60, 6); ctx.clip();
      ctx.translate(0, 12); ctx.scale(0.55, 0.55); desenharPlantaIcone(pk.premio, t); ctx.restore();
      texto(L.PLANTAS[pk.premio].nome, 0, 32, 12, '#3b2416', { fonte: FONTE, peso: '900' });
    }
    ctx.restore();
    if (pk.vy === 0) texto('Toque no prêmio!', pk.x, pk.y - 84, 20, '#fff', { fonte: FONTE, peso: '900', contorno: CONT, lw: 5 });
  }

  function desenharDialogo(t) {
    var d = ui.dialogo;
    var fala = d.falas[d.i];
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 0, W, H);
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
      ctx.translate(0, 22); ctx.scale(0.8, 0.8); desenharPlantaIcone(fala.mostrar, t); ctx.restore();
      texto(L.PLANTAS[fala.mostrar].nome, 0, 46, 15, '#3b2416', { fonte: FONTE, peso: '900' });
      ctx.restore();
    }
    if (!falando) {
      var pisca = RM || Math.sin(t * 6) > -0.3;
      if (pisca) texto(d.i < d.falas.length - 1 ? 'Toque para continuar ▶' : 'Toque para começar ▶', bx + bw - (fala.mostrar ? 170 : 24), by + bh - 26, 18, '#1e9b4b', { fonte: FONTE, peso: '900', alinhar: 'right' });
    }
  }

  function desenharPausa() {
    ctx.fillStyle = 'rgba(10,30,15,0.6)'; ctx.fillRect(0, 0, W, H);
    caixa(W / 2 - 220, 130, 440, 450, 26, '#f6e7c1', CONT, 4);
    texto('Pausado', W / 2, 190, 56, '#1e9b4b', { contorno: CONT, lw: 6 });
    botao(W / 2 - 160, 240, 320, 66, 'Continuar', function () { ui.pausado = false; });
    botao(W / 2 - 160, 322, 320, 66, 'Recomeçar fase', function () { iniciarFase(ui.estado.fase); }, { cor: '#f2a007', escura: '#a36c00', tam: 26 });
    botao(W / 2 - 160, 404, 320, 66, ui.progresso.mudo ? 'Ligar som' : 'Desligar som', alternarMudo, { cor: '#2d7dd2', escura: '#1a4f8a', tam: 26 });
    botao(W / 2 - 160, 486, 320, 66, 'Mapa de fases', function () { irPara('mapa'); }, { cor: '#e07a1f', escura: '#94500f', tam: 26 });
  }

  function desenharDerrota(t) {
    var k = Math.min(1, ui.derrota * 1.5);
    ctx.fillStyle = 'rgba(70,0,0,' + (0.65 * k) + ')'; ctx.fillRect(0, 0, W, H);
    if (ui.derrota < 0.4) return;
    ctx.save(); ctx.translate(W / 2, 220);
    var s = RM ? 1 : 1 + Math.sin(t * 5) * 0.03;
    ctx.scale(s, s);
    texto('As lendas invadiram', 0, -40, 70, '#ffe14d', { contorno: '#5a0a0a', lw: 12 });
    texto('sua casa!', 0, 40, 70, '#ffe14d', { contorno: '#5a0a0a', lw: 12 });
    ctx.restore();
    ctx.save(); ctx.translate(W / 2 - 120, 470); ctx.scale(1.4, 1.4);
    desenharCurupira({ estado: RM ? 'parado' : 'andando', idade: t * 2, vida: 200, vidaMax: 200, id: 3 }, t); ctx.restore();
    ctx.save(); ctx.translate(W / 2 + 120, 470); ctx.scale(1.4, 1.4);
    desenharSaci({ estado: RM ? 'parado' : 'andando', idade: t * 1.5, vida: 120, vidaMax: 120, id: 4 }, t); ctx.restore();
    botao(W / 2 - 300, 520, 280, 72, 'Tentar de novo', function () { iniciarFase(ui.estado.fase); }, { tam: 30 });
    botao(W / 2 + 20, 520, 280, 72, 'Mapa de fases', function () { irPara('mapa'); }, { cor: '#e07a1f', escura: '#94500f', tam: 30 });
  }

  function desenharPremio(t) {
    var pr = ui.premio;
    ctx.fillStyle = gradR(W / 2, H / 2, 40, 700, ['#2fa84f', '#0f5a2a', '#072d14']);
    ctx.fillRect(0, 0, W, H);
    if (!RM) {
      ctx.save(); ctx.translate(W / 2, 300); ctx.rotate(t * 0.25);
      for (var r = 0; r < 16; r++) {
        ctx.rotate(TAU / 16);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-40, -800); ctx.lineTo(40, -800); ctx.closePath();
        ctx.fillStyle = r % 2 ? 'rgba(255,225,77,0.12)' : 'rgba(255,255,255,0.06)'; ctx.fill();
      }
      ctx.restore();
    }
    var trofeu = pr.tipo === 'trofeu';
    texto(trofeu ? 'Você venceu o jogo!' : 'Você ganhou uma planta nova!', W / 2, 62, 46, '#ffe14d', { contorno: '#072d14', lw: 10 });
    var entrada = RM ? 1 : Math.min(1, pr.t * 2.2);
    var esc = entrada < 1 ? 0.6 + 0.4 * (1 - Math.pow(1 - entrada, 3)) + Math.sin(entrada * Math.PI) * 0.1 : 1;
    ctx.save(); ctx.translate(W / 2, 310); ctx.scale(esc, esc);
    caixa(-300, -200, 600, 360, 26, '#f6e7c1', CONT, 5);
    caixa(-130, -180, 260, 200, 16, '#a8d8ff', CONT, 3);
    ctx.save(); ctx.beginPath(); rret(-130, -180, 260, 200, 16); ctx.clip();
    if (trofeu) { ctx.translate(0, 12); ctx.scale(0.95, 0.95); desenharTrofeu(t); }
    else { ctx.translate(0, 0); ctx.scale(1.7, 1.7); desenharPlantaIcone(pr.tipo, t); }
    ctx.restore();
    var nome = trofeu ? 'Troféu Defensor do Brasil' : L.PLANTAS[pr.tipo].nome;
    var desc = trofeu
      ? 'Você segurou Curupira, Saci, Mula sem Cabeça e até a turma da cachaça. O jardim (e o SamuLouco) agradecem!'
      : L.PLANTAS[pr.tipo].descricao;
    if (!trofeu) desc += ' Custa ' + L.PLANTAS[pr.tipo].custo + ' de solzinho.';
    texto(nome, 0, 52, 36, '#1e9b4b', { contorno: CONT, lw: 3 });
    var fonte = '800 21px ' + FONTE;
    var linhas = quebrarTexto(desc, 540, fonte);
    for (var i = 0; i < linhas.length; i++) texto(linhas[i], 0, 92 + i * 27, 21, '#3b2416', { fonte: FONTE, peso: '800' });
    ctx.restore();
    if (trofeu) {
      botao(W / 2 - 150, 600, 300, 72, 'Mapa de fases', function () { irPara('mapa'); }, { tam: 30 });
    } else {
      botao(W / 2 - 320, 600, 300, 72, 'Próxima fase', function () { iniciarFase(pr.fase + 1); }, { tam: 32 });
      botao(W / 2 + 20, 600, 300, 72, 'Mapa de fases', function () { irPara('mapa'); }, { cor: '#e07a1f', escura: '#94500f', tam: 30 });
    }
  }

  /* ================= ENTRADA (mouse e toque) ================= */
  function coordenadas(ev) {
    var r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left - offX) / escala, y: (ev.clientY - r.top - offY) / escala };
  }

  function clicar(x, y) {
    ui.mouse.x = x; ui.mouse.y = y;
    if (ui.dialogo) { avancarDialogo(); return; }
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
    for (var s = e.sois.length - 1; s >= 0; s--) {
      var ps = posSol(e.sois[s]);
      if (Math.hypot(ps.x - x, ps.y - y) < 42) {
        ui.voos.push({ x0: ps.x, y0: ps.y, t: 0 });
        L.coletarSol(e, e.sois[s].id);
        Som.tocar('sol');
        return;
      }
    }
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

  canvas.addEventListener('pointerdown', function (ev) {
    ev.preventDefault();
    Som.iniciar();
    try { canvas.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    var p = coordenadas(ev);
    ui.mouse.dentro = ev.pointerType === 'mouse';
    if (ev.button === 2) { ui.selecao = null; return; }
    clicar(p.x, p.y);
  });
  canvas.addEventListener('pointermove', function (ev) {
    var p = coordenadas(ev);
    ui.mouse.x = p.x; ui.mouse.y = p.y;
    ui.mouse.dentro = ev.pointerType === 'mouse';
  });
  canvas.addEventListener('pointerleave', function () { ui.mouse.dentro = false; });
  canvas.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
  window.addEventListener('keydown', function (ev) {
    Som.iniciar();
    var k = ev.key;
    if (ui.dialogo && (k === ' ' || k === 'Enter')) { ev.preventDefault(); avancarDialogo(); return; }
    if (k === 'Escape') {
      if (ui.selecao) ui.selecao = null;
      else if (ui.tela === 'jogo' && ui.estado && ui.estado.status === 'jogando' && !ui.dialogo) ui.pausado = !ui.pausado;
    } else if (k === 'p' || k === 'P') {
      if (ui.tela === 'jogo' && ui.estado && ui.estado.status === 'jogando' && !ui.dialogo) ui.pausado = !ui.pausado;
    } else if (k === 'm' || k === 'M') {
      alternarMudo();
    } else if (ui.tela === 'jogo' && ui.estado && /^[1-4]$/.test(k)) {
      var tipo = ui.estado.sementes[Number(k) - 1];
      if (tipo) selecionar(tipo);
    } else if ((k === 'Enter' || k === ' ') && ui.tela === 'titulo') {
      irPara('mapa');
    }
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && ui.tela === 'jogo' && ui.estado && ui.estado.status === 'jogando' && !ui.dialogo) ui.pausado = true;
  });

  /* ================= LAÇO PRINCIPAL ================= */
  var ultimo = 0;
  function quadro(agora) {
    var dt = ultimo ? Math.min(0.05, (agora - ultimo) / 1000) : 0;
    ultimo = agora;
    ui.tempo += dt;
    if (ui.avisoCadeado) ui.avisoCadeado.t -= dt;

    var e = ui.estado;
    if (ui.tela === 'jogo' && e) {
      if (ui.dialogo) atualizarDialogo(dt);
      else if (!ui.pausado) {
        var passos = Math.max(1, Math.round(ui.velocidade));
        for (var s = 0; s < passos; s++) L.atualizar(e, dt);
        processarEventos();
        atualizarVisual(dt);
      }
    } else if (ui.dialogo) {
      atualizarDialogo(dt);
    } else {
      atualizarVisual(dt);
    }

    botoes = [];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#14361d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr * escala, 0, 0, dpr * escala, dpr * offX, dpr * offY);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    var t = ui.tempo;
    if (ui.tela === 'titulo') desenharTitulo(t);
    else if (ui.tela === 'mapa') desenharMapa(t);
    else if (ui.tela === 'jogo' && e) {
      desenharJogo(t);
      if (ui.dialogo) { botoes = []; desenharDialogo(t); }
      else if (ui.pausado) { botoes = []; desenharPausa(); }
      else if (e.status === 'derrota') { botoes = []; desenharDerrota(t); }
    } else if (ui.tela === 'premio' && ui.premio) desenharPremio(t);
    ctx.restore();
    window.requestAnimationFrame(quadro);
  }
  window.requestAnimationFrame(quadro);

  // botão "voltar" do Android: devolve 'sair' quando não há mais para onde voltar
  function voltar() {
    if (ui.tela === 'titulo') return 'sair';
    if (ui.tela === 'mapa') { irPara('titulo'); return 'ok'; }
    if (ui.tela === 'premio') { irPara('mapa'); return 'ok'; }
    var e = ui.estado;
    if (ui.tela === 'jogo' && e) {
      if (ui.dialogo) return 'ok';
      if (ui.selecao) { ui.selecao = null; return 'ok'; }
      if (e.status === 'jogando') { ui.pausado = !ui.pausado; return 'ok'; }
      irPara('mapa');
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
    desenharAcai(0.6, 0);
    ctx.restore();
    ctx = real;
  }

  try {
    if (document.fonts && document.fonts.load) {
      document.fonts.load('40px "Lilita One"');
      document.fonts.load('800 20px Nunito');
    }
  } catch (e) { /* sem API de fontes */ }

  // gancho para o Android e para testes automáticos no navegador
  window.PVB = {
    voltar: voltar, desenharIcone: desenharIcone,
    ui: ui, iniciarFase: iniciarFase, clicar: clicar, avancarDialogo: avancarDialogo,
    abrirPacote: abrirPacote, coordenadas: function () { return { escala: escala, offX: offX, offY: offY }; },
    casaParaTela: function (linha, col) { return { x: px(col + 0.5), y: GY + (linha + 0.5) * CH }; }
  };
})();
