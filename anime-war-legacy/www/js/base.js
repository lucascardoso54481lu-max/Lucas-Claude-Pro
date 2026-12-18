'use strict';
/* =====================================================================
 * base.js — núcleo: namespace AWL, utilidades, entrada (teclado,
 * gamepad e toque) e sons sintetizados (WebAudio, sem arquivos).
 * ===================================================================== */
window.AWL = window.AWL || {};
(function (AWL) {
  // Resolução interna (pixel art): 30 x 17 tiles de 16 px; o canvas é ampliado sem suavizar.
  AWL.LARG = 480;
  AWL.ALT = 272;
  /** zoom com que a partida começa: o mapa fica maior que a tela (arrasta pra ver o resto); lembra o último zoom do jogador */
  AWL.ZOOM_PADRAO = 1.25; AWL.ZOOM_MIN = 0.74; // 0.74 = o mapa todo (40x23 tiles) cabe na tela
  AWL.zoomInicial = () => { try { const z = parseFloat(localStorage.getItem('anime-war-legacy:zoom2')); if (z >= AWL.ZOOM_MIN && z <= 2.5) return z; } catch (x) { /* ok */ } return AWL.ZOOM_PADRAO; };
  AWL.RES = 4; // pixels internos do canvas por pixel lógico (sprites 16/32-bit: 1 pixel do desenho = 2 pixels internos)
  AWL.VERSAO = '0.0';

  /* ---------------- utilidades ---------------- */
  const U = AWL.util = {
    lim: (v, a, b) => (v < a ? a : v > b ? b : v),
    alea: (a, b) => a + Math.random() * (b - a),
    aleaInt: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
    escolher: (lista) => lista[Math.floor(Math.random() * lista.length)],
    embaralhar(l) { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; },
    // retângulos [x, y, w, h]
    colide: (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1],
    fmt: (n) => Math.floor(n).toLocaleString('pt-BR'),
    uid: () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    // escurece/clareia uma cor #rrggbb (f < 1 escurece, > 1 clareia)
    tom(hex, f) {
      const n = parseInt(hex.slice(1), 16);
      let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
      if (f < 1) { r *= f; g *= f; b *= f; } else { const k = f - 1; r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
      return '#' + [r, g, b].map((v) => Math.round(U.lim(v, 0, 255)).toString(16).padStart(2, '0')).join('');
    },
    hoje() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); },
    semana() { // número da semana (segunda a domingo)
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
      return d.getFullYear() + '-s' + Math.floor(d.getTime() / 6048e5);
    },
    el(tag, attrs, ...filhos) { // cria elemento DOM rapidinho
      const e = document.createElement(tag);
      if (attrs) for (const k in attrs) {
        if (k === 'class') e.className = attrs[k];
        else if (k === 'style') e.style.cssText = attrs[k];
        else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]);
        else if (k === 'html') e.innerHTML = attrs[k];
        else e.setAttribute(k, attrs[k]);
      }
      for (const f of filhos.flat(Infinity)) if (f != null && f !== false) e.append(f.nodeType ? f : document.createTextNode(f));
      return e;
    },
  };

  /* ---------------- entrada ----------------
   * Ações: esq, dir, cima, soco, chute, especial, pausa, ok, voltar.
   * AWL.entrada.seg(acao) = segurando; AWL.entrada.apertou(acao) = apertou neste quadro. */
  const ACOES = ['esq', 'dir', 'cima', 'baixo', 'soco', 'chute', 'especial', 'pausa'];
  const TECLAS = {
    ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir', ArrowUp: 'cima', KeyW: 'cima', Space: 'cima',
    ArrowDown: 'baixo', KeyS: 'baixo',
    KeyJ: 'soco', KeyZ: 'soco', KeyK: 'chute', KeyX: 'chute', KeyL: 'especial', KeyC: 'especial',
    KeyP: 'pausa', Enter: 'pausa', // Esc é tratado em principal.js (cancela/pausa na partida, volta nos menus)
  };
  const fontes = { teclado: {}, toque: {}, pad: {}, pulso: {} }; // pulso: toques rápidos que soltaram antes do quadro
  const atual = {}, anterior = {};
  const E = AWL.entrada = {
    seg: (a) => !!atual[a],
    apertou: (a) => !!atual[a] && !anterior[a],
    // chamado uma vez por quadro de lógica
    atualizar() {
      for (const a of ACOES) anterior[a] = atual[a];
      lerPad();
      for (const a of ACOES) atual[a] = !!(fontes.teclado[a] || fontes.toque[a] || fontes.pad[a] || fontes.pulso[a]);
      fontes.pulso = {};
    },
    limpar() { for (const f in fontes) fontes[f] = {}; for (const a of ACOES) { atual[a] = anterior[a] = false; } },
    toque: (a, v) => { fontes.toque[a] = v; if (v) fontes.pulso[a] = true; },
    usouPad: false,
  };
  addEventListener('keydown', (e) => {
    const a = TECLAS[e.code];
    if (a) { if (!e.repeat) fontes.pulso[a] = true; fontes.teclado[a] = true; if (AWL.td && AWL.td.ativa) e.preventDefault(); }
  });
  addEventListener('keyup', (e) => { const a = TECLAS[e.code]; if (a) fontes.teclado[a] = false; });
  addEventListener('blur', () => { fontes.teclado = {}; fontes.toque = {}; });

  function lerPad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const p = Array.from(pads || []).find((x) => x && x.connected);
    fontes.pad = {};
    if (!p) return;
    const b = (i) => p.buttons[i] && p.buttons[i].pressed;
    const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
    const f = fontes.pad;
    f.esq = b(14) || ax < -0.45; f.dir = b(15) || ax > 0.45;
    f.cima = b(12) || ay < -0.55 || b(4); f.baixo = b(13) || ay > 0.55;
    f.soco = b(0) || b(2); f.chute = b(1); f.especial = b(3) || b(5) || b(7); f.pausa = b(9);
    if (Object.values(f).some(Boolean)) E.usouPad = true;
  }

  /* ---------------- sons sintetizados ---------------- */
  let ac = null, ruido = null, mestre = null;
  function audio() {
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        mestre = ac.createGain(); mestre.gain.value = 0.6; mestre.connect(ac.destination);
        const n = ac.sampleRate * 1.5; ruido = ac.createBuffer(1, n, ac.sampleRate);
        const d = ruido.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      } catch (e) { ac = null; }
    }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => addEventListener(ev, audio, { passive: true }));

  function tom(tipo, f0, f1, dur, vol, atraso = 0) {
    const t = ac.currentTime + atraso;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(f1, 20), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(mestre); o.start(t); o.stop(t + dur + 0.02);
  }
  function chiado(filtro, freq, dur, vol, atraso = 0, q = 1) {
    const t = ac.currentTime + atraso;
    const s = ac.createBufferSource(); s.buffer = ruido;
    const fl = ac.createBiquadFilter(); fl.type = filtro; fl.frequency.value = freq; fl.Q.value = q;
    const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(mestre); s.start(t, Math.random()); s.stop(t + dur + 0.02);
  }
  // Cada som de impacto é diferente: soco seco, chute pesado, especial explosivo.
  const SONS = {
    soco() { chiado('lowpass', 900, 0.07, 0.9); tom('sine', 190, 60, 0.09, 0.8); },
    soco3() { chiado('lowpass', 1200, 0.12, 1); tom('square', 160, 40, 0.14, 0.35); tom('sine', 140, 45, 0.16, 0.9); },
    chute() { chiado('bandpass', 380, 0.16, 1.2, 0, 0.8); tom('sine', 120, 38, 0.2, 1); tom('triangle', 300, 90, 0.08, 0.3); },
    especial() { chiado('lowpass', 2000, 0.5, 1.1); tom('sawtooth', 220, 30, 0.5, 0.35); tom('sine', 80, 25, 0.6, 1); },
    defesa() { tom('square', 1400, 900, 0.05, 0.2); chiado('highpass', 3000, 0.05, 0.4); },
    vento() { chiado('bandpass', 1500, 0.1, 0.25, 0, 2); },
    pulo() { tom('square', 220, 440, 0.08, 0.08); },
    carga() { tom('sawtooth', 100, 900, 0.6, 0.12); chiado('bandpass', 2400, 0.6, 0.25, 0, 3); },
    raio() { chiado('bandpass', 800, 0.9, 0.9, 0, 0.6); tom('sawtooth', 70, 50, 0.9, 0.3); },
    ko() { chiado('lowpass', 600, 1.2, 1.3); tom('sine', 90, 20, 1.3, 1.2); tom('square', 300, 50, 0.6, 0.2); },
    clique() { tom('square', 660, 660, 0.04, 0.12); },
    voltar() { tom('square', 440, 330, 0.06, 0.12); },
    erro() { tom('square', 160, 120, 0.15, 0.15); },
    moeda() { tom('square', 990, 990, 0.06, 0.12); tom('square', 1320, 1320, 0.12, 0.12, 0.06); },
    letra() { tom('square', 520 + Math.random() * 80, 500, 0.025, 0.05); },
    suspense() { tom('triangle', 200, 800, 0.9, 0.18); },
    revelar(nivel = 1) {
      const notas = [523, 659, 784, 1047, 1319, 1568];
      for (let i = 0; i < 2 + nivel; i++) tom('square', notas[i % 6], notas[i % 6], 0.12, 0.12, i * 0.07);
      if (nivel >= 3) chiado('lowpass', 1500, 0.6, 0.6);
    },
    vitoria() { [523, 659, 784, 1047].forEach((n, i) => tom('square', n, n, 0.18, 0.12, i * 0.12)); },
    derrota() { [392, 330, 262, 196].forEach((n, i) => tom('triangle', n, n, 0.25, 0.2, i * 0.18)); },
  };
  AWL.som = function (nome, ...args) {
    if (document.hidden || AWL.emFundo) return; // em segundo plano o jogo roda calado
    if (AWL.save && AWL.save.dados && AWL.save.dados.opcoes && !AWL.save.dados.opcoes.som) return;
    if (!audio() || !SONS[nome]) return;
    try { SONS[nome](...args); } catch (e) { /* sem som */ }
  };
  AWL.vibrar = function (ms) {
    if (AWL.save && AWL.save.dados && AWL.save.dados.opcoes && !AWL.save.dados.opcoes.vibrar) return;
    if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { /* */ }
  };
})(window.AWL);
