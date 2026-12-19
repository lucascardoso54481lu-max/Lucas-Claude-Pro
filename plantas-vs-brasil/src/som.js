  /* ======================= SOM 3.2: trilha sonora e efeitos =======================
     Tudo é sintetizado na hora com Web Audio (nenhum arquivo de áudio): o jogo continua
     pequeno e funciona sem internet.

     Mixagem: saida (volume geral) ← musica (trilha) + efeitos. A trilha e os efeitos podem
     ser desligados separadamente no menu de pausa; o "som" geral continua sendo o mesmo de
     antes (placa SOM do quintal, botão do mapa, tecla M).

     Trilha: composições originais, uma por lugar (quintal/menus, escolha do time, cada um dos
     4 capítulos, chefão e Arraial). Cada tema é uma grade de compassos com melodia, baixo,
     acordes, arpejos e percussão leve, tocada por um agendador que olha 0,35 s à frente
     (setInterval), então o laço do jogo não faz nada pela música. A troca de tema espera
     o fim do compasso e cruza os volumes.

     Efeitos: cada nome tem seu desenho sonoro. Para não embolar quando muita coisa acontece
     junto: cada som tem um intervalo mínimo entre repetições e um teto de vozes; os sons
     muito repetidos (tiro, acerto) variam um pouco de altura a cada vez. */
  var NOTA = (function () {
    var nomes = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, memo = {};
    return function (n) {
      if (memo[n] != null) return memo[n];
      var m = /^([A-G])(#|b)?(-?\d)$/.exec(n);
      if (!m) return 0;
      var semi = nomes[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12;
      return (memo[n] = 440 * Math.pow(2, (semi - 69) / 12));
    };
  })();
  // acordes: tônica + intervalos (o nome segue a cifra de sempre)
  var ACORDE = {
    '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], dim: [0, 3, 6], m6: [0, 3, 7, 9], sus: [0, 5, 7], maj7: [0, 4, 7, 11]
  };
  function notasDoAcorde(cifra, oitava) {
    var m = /^([A-G](?:#|b)?)(.*)$/.exec(cifra);
    var base = NOTA(m[1] + (oitava || 4)), tipo = ACORDE[m[2]] || ACORDE[''];
    return tipo.map(function (i) { return base * Math.pow(2, i / 12); });
  }
  function raizDoAcorde(cifra, oitava) { return NOTA(/^([A-G](?:#|b)?)/.exec(cifra)[1] + oitava); }
  // "D4 . F4 -" → passos: nota, pausa (.) ou ligadura (-); compassos separados por |
  function grade(txt) { return txt.replace(/\|/g, ' ').trim().split(/\s+/); }

  /* ---- os temas ----
     passo: passos por tempo (2 = colcheias). acordes: um por compasso (ou dois, separados por
     espaço dentro do compasso). Instrumentos: marimba, celesta, flauta, kalimba, cravo
     (acordes picados), pad (acordes longos), baixo, harpa (arpejo), e a percussão. */
  var TEMAS = {
    // quintal e menus: curioso, saltitante e um pouco misterioso (ré dórico, balanço)
    quintal: {
      bpm: 104, balanco: 0.16, passo: 2, compasso: 8,
      acordes: 'Dm | F | C | Gm C | Dm | Bb | Gm A7 | Dm | Bb | F | Gm | A7 | Bb | C | Gm A7 | A7',
      melodia: { inst: 'marimba', vol: 0.5, notas:
        'A4 . . G#4 A4 . D5 . | C5 . A4 . F4 G4 A4 . | G4 . . F#4 G4 . C5 . | Bb4 . G4 . E4 F4 G4 . |' +
        'F4 . A4 . D5 . C#5 . | D5 . E5 F5 E5 D5 C5 A4 | Bb4 . G4 . E4 . C#4 . | D4 . . . A3 . C#4 . |' +
        'D5 . C5 . Bb4 . F4 . | A4 . . . C5 . A4 . | G4 . Bb4 . D5 . C5 Bb4 | A4 . . . C#5 . E5 . |' +
        'F5 . D5 . Bb4 . D5 . | E5 . C5 . G4 . C5 . | Bb4 . A4 . G4 . E4 . | A4 . . . . . . .' },
      contra: { inst: 'celesta', vol: 0.22, notas:
        '. . . . . . . . | . . . . . . F5 . | . . . . . . . . | . . . . . . E5 F5 |' +
        '. . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . F5 E5 D5 C#5 |' +
        '. . F5 . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |' +
        '. . . . . . . . | . . . . . . G5 . | . . . . . . . . | C#5 . E5 . G5 . A5 .' },
      baixo: { inst: 'baixo', vol: 0.55, padrao: [0, null, 7, null, 12, null, 7, null] },
      cravo: { vol: 0.13, ritmo: [null, null, 1, null, null, null, 1, null] },
      perc: { chocalho: [0.25, 0.6, 0.25, 0.6, 0.25, 0.6, 0.25, 0.6], bloco: [0, 0, 1, 0, 0, 0, 1, 0] }
    },
    // escolha do time: só a base, quietinha, com um relógio de madeira (expectativa)
    escolha: {
      bpm: 96, balanco: 0.1, passo: 2, compasso: 8,
      acordes: 'Am | F | Dm | E7 | Am | F | Dm | E7',
      contra: { inst: 'celesta', vol: 0.18, notas:
        'E5 . . . . . . . | . . . . . . . . | F5 . . . . . . . | G#5 . . . . . . . |' +
        'A5 . . . . . . . | . . . . C6 . . . | B5 . . . A5 . . . | G#5 . . . E5 . . .' },
      baixo: { inst: 'baixo', vol: 0.5, padrao: [0, null, null, 7, null, null, 12, null] },
      pad: { vol: 0.1 },
      perc: { bloco: [1, 0, 0.5, 0, 1, 0, 0.5, 0] }
    },
    // Capítulo 1, Jardim de Dia: bem-humorado, de marcha torta (lá menor ↔ dó)
    dia: {
      bpm: 116, balanco: 0.08, passo: 2, compasso: 8,
      acordes: 'Am | Am | Dm | E7 | Am | F | Dm E7 | Am | C | G | Am | E7 | F | C | Dm E7 | Am',
      melodia: { inst: 'marimba', vol: 0.5, notas:
        'E5 . . C5 . A4 B4 C5 | D5 . C5 B4 . A4 . . | F5 . . D5 . A4 B4 C5 | B4 . G#4 . E4 . . . |' +
        'E5 . . A5 . G5 F5 E5 | F5 . . C5 . A4 . . | D5 . F5 . E5 . G#4 . | A4 . . . E4 . A4 . |' +
        'G5 . E5 . C5 . E5 . | D5 . B4 . G4 . B4 . | C5 . A4 . E4 . A4 . | G#4 . B4 . E5 . D5 . |' +
        'C5 . A4 . F4 . A4 . | G4 . C5 . E5 . G5 . | F5 . D5 . E5 . G#4 . | A4 . . . . . . .' },
      contra: { inst: 'celesta', vol: 0.16, notas:
        '. . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |' +
        '. . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . |' +
        'C6 . . . . . . . | B5 . . . . . . . | A5 . . . . . . . | B5 . . . . . . . |' +
        'A5 . . . . . . . | G5 . . . . . . . | A5 . . . G#5 . . . | A5 . . . . . . .' },
      baixo: { inst: 'baixo', vol: 0.6, padrao: [0, null, 7, null, 0, null, 7, 5] },
      cravo: { vol: 0.12, ritmo: [null, 1, null, 1, null, 1, null, 1] },
      perc: { bumbo: [1, 0, 0, 0, 1, 0, 0, 0], chocalho: [0, 0.5, 0, 0.5, 0, 0.5, 0, 0.5], bloco: [0, 0, 1, 0, 0, 0, 1, 0.4] }
    },
    // Capítulo 2, Jardim de Noite: lento, de caixinha de música assombrada (mi menor, cromático)
    noite: {
      bpm: 88, balanco: 0.12, passo: 2, compasso: 8,
      acordes: 'Em | C | Am | B7 | Em | G | C | B7 | Am | Em | F | B7 | Am | Em | C B7 | Em',
      melodia: { inst: 'celesta', vol: 0.42, notas:
        'B4 . . . G4 . E4 . | E5 . . D#5 E5 . G4 . | A4 . C5 . E5 . D5 C5 | B4 . . . D#4 . F#4 . |' +
        'B4 . . . G4 . B4 . | D5 . . C#5 D5 . B4 . | C5 . E5 . G5 . F#5 E5 | D#5 . . . . . B4 . |' +
        'C5 . . . A4 . E4 . | G4 . . F#4 G4 . B4 . | A4 . C5 . F5 . E5 . | D#5 . . . B4 . A4 . |' +
        'C5 . E5 . A5 . G5 . | G5 . F#5 . E5 . B4 . | C5 . . . B4 . A4 . | G4 . F#4 . E4 . . .' },
      baixo: { inst: 'baixo', vol: 0.5, padrao: [0, null, null, null, 7, null, null, null] },
      pad: { vol: 0.12 },
      perc: { bloco: [0.6, 0, 0.3, 0, 0.6, 0, 0.3, 0] }
    },
    // Capítulo 3, Beira do Rio: correnteza de arpejos com flauta por cima (sol dórico)
    rio: {
      bpm: 100, balanco: 0, passo: 2, compasso: 8,
      acordes: 'Gm | C | Gm | F | Eb | Bb | Cm | D7 | Eb | F | Dm | Gm | Cm | F | Eb D7 | Gm',
      melodia: { inst: 'flauta', vol: 0.34, notas:
        'D5 - - . Bb4 . G4 . | E5 - - . C5 . G4 . | F5 . E5 . D5 . Bb4 . | C5 - - . A4 . F4 . |' +
        'G4 . Bb4 . Eb5 . D5 . | D5 - - . F5 . D5 . | C5 . Eb5 . G5 . F5 Eb5 | D5 - - . F#4 . A4 . |' +
        'G5 - - . Eb5 . Bb4 . | A4 . C5 . F5 - - . | F5 - - . D5 . A4 . | Bb4 . D5 . G5 - - . |' +
        'G5 . F5 . Eb5 . C5 . | A4 - - . C5 . F5 . | Eb5 . D5 . C5 . A4 . | G4 - - - - . . .' },
      harpa: { vol: 0.16, desenho: [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 1] },
      baixo: { inst: 'baixo', vol: 0.5, padrao: [0, null, null, 7, null, null, 0, null] },
      perc: { chocalho: [0.3, 0.15, 0.3, 0.15, 0.3, 0.15, 0.3, 0.15] }
    },
    // Capítulo 4, Floresta Amazônica: escura e curiosa, kalimba e tambores graves (ré frígio)
    floresta: {
      bpm: 96, balanco: 0.06, passo: 2, compasso: 8,
      acordes: 'Dm | Eb | Dm | C | Bb | C | Eb | D | Gm | Eb | F | Dm | Gm | Bb | A7 | A7',
      melodia: { inst: 'kalimba', vol: 0.5, notas:
        'D5 . . F5 . E5 . D5 | Eb5 . . . Bb4 . G4 . | A4 . . D5 . C5 . A4 | G4 . . . E4 . C4 . |' +
        'D4 . F4 . Bb4 . A4 . | G4 . . . E5 . C5 . | Eb5 . D5 . C5 . Bb4 . | A4 . . . F#4 . A4 . |' +
        'G4 . Bb4 . D5 . G5 . | F5 . Eb5 . . . Bb4 . | C5 . . . A4 . F4 . | D5 . . . . . A4 . |' +
        'Bb4 . D5 . G5 . F5 . | F5 . D5 . Bb4 . D5 . | C#5 . E5 . A5 . G5 . | E5 . C#5 . A4 . . .' },
      baixo: { inst: 'baixo', vol: 0.55, padrao: [0, null, null, 0, null, null, 7, null] },
      pad: { vol: 0.1 },
      perc: { tambor: [1, 0, 0, 0.5, 0, 0, 0.8, 0], chocalho: [0, 0.3, 0, 0.3, 0, 0.3, 0, 0.3] }
    },
    // chefão: rápido e tenso, ostinato no grave (dó menor)
    chefe: {
      bpm: 132, balanco: 0, passo: 2, compasso: 8,
      acordes: 'Cm | Cm | Ab | G | Cm | Bb | Ab | G7',
      melodia: { inst: 'marimba', vol: 0.5, notas:
        'C5 . . G4 . C5 . D5 | Eb5 . D5 . C5 . G4 . | Ab4 . C5 . Eb5 . F5 . | G5 . . . F5 . D5 . |' +
        'Eb5 . . C5 . G4 . C5 | D5 . Bb4 . F4 . Bb4 . | C5 . Eb5 . Ab5 . G5 . | F5 . Eb5 . D5 . B4 .' },
      baixo: { inst: 'baixo', vol: 0.6, padrao: [0, 12, 0, 7, 0, 12, 10, 7] },
      cravo: { vol: 0.12, ritmo: [1, null, null, 1, null, null, 1, null] },
      perc: { bumbo: [1, 0, 0, 0, 1, 0, 0, 0], tambor: [0, 0, 0.7, 0, 0, 0.7, 0, 0.5], chocalho: [0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4] }
    }
  };
  // o Arraial usa o tema do dia, mais ligeiro
  TEMAS.arraial = Object.create(TEMAS.dia); TEMAS.arraial.bpm = 126;
  (function () {
    for (var k in TEMAS) {
      var tm = TEMAS[k];
      if (!tm.hasOwnProperty('acordes')) continue;
      tm.cifras = tm.acordes.split('|').map(function (c) { return c.trim().split(/\s+/); });
      ['melodia', 'contra'].forEach(function (f) { if (tm[f]) tm[f].passos = grade(tm[f].notas); });
    }
  })();

  var Som = {
    ac: null, saida: null, musica: null, efeitos: null,
    ultimo: {}, vozes: [], bufRuido: null,
    iniciar: function () {
      if (this.ac) {
        if (this.ac.state === 'suspended' && !document.hidden) { try { this.ac.resume(); } catch (e) { /* ignore */ } }
        return;
      }
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ac = new AC();
        this.saida = this.ac.createGain(); this.saida.gain.value = 0.45;
        // compressor leve: segura os picos quando muita coisa toca junto
        var comp = this.ac.createDynamicsCompressor();
        comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
        this.saida.connect(comp); comp.connect(this.ac.destination);
        this.musica = this.ac.createGain(); this.musica.gain.value = 0; this.musica.connect(this.saida);
        this.efeitos = this.ac.createGain(); this.efeitos.gain.value = 1; this.efeitos.connect(this.saida);
        Musica.ligar();
      } catch (e) { this.ac = null; }
    },
    pronto: function () { return this.ac && !ui.progresso.mudo && this.ac.state === 'running'; },
    efeitosLigados: function () { return this.pronto() && !ui.progresso.semEfeitos; },
    // ---- blocos de construção ----
    tom: function (freq, dur, tipo, vol, freqFim, atraso, destino) {
      if (!this.ac) return;
      try {
        var t0 = this.ac.currentTime + (atraso || 0);
        var o = this.ac.createOscillator(), g = this.ac.createGain();
        o.type = tipo || 'sine';
        o.frequency.setValueAtTime(freq, t0);
        if (freqFim) o.frequency.exponentialRampToValueAtTime(Math.max(20, freqFim), t0 + dur);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g); g.connect(destino || this.efeitos);
        o.start(t0); o.stop(t0 + dur + 0.05);
      } catch (e) { /* ignore */ }
    },
    // ruído filtrado: tipo do filtro ('lowpass', 'highpass', 'bandpass'), frequência e, se quiser, varredura
    ruido: function (dur, vol, filtro, atraso, tipoFiltro, filtroFim, destino) {
      if (!this.ac) return;
      try {
        var t0 = this.ac.currentTime + (atraso || 0);
        if (!this.bufRuido) {
          var n = this.ac.sampleRate;
          this.bufRuido = this.ac.createBuffer(1, n, n);
          var d = this.bufRuido.getChannelData(0);
          for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        }
        var src = this.ac.createBufferSource(); src.buffer = this.bufRuido;
        var f = this.ac.createBiquadFilter(); f.type = tipoFiltro || 'lowpass'; f.frequency.setValueAtTime(filtro || 1200, t0);
        if (filtroFim) f.frequency.exponentialRampToValueAtTime(Math.max(30, filtroFim), t0 + Math.min(1, dur));
        var g = this.ac.createGain();
        g.gain.setValueAtTime(vol || 0.3, t0);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.min(1, dur));
        src.connect(f); f.connect(g); g.connect(destino || this.efeitos);
        src.start(t0, Math.random() * 0.3, Math.min(1, dur));
      } catch (e) { /* ignore */ }
    },
    // nota de instrumento (usada pela trilha e por alguns efeitos)
    nota: function (inst, f, t0, dur, vol, destino) {
      var ac = this.ac, g, o, o2, g2, fl;
      destino = destino || this.musica;
      try {
        if (inst === 'marimba' || inst === 'kalimba') {
          // madeira/metal percutido: fundamental + parcial agudo que some rápido
          o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f;
          o2 = ac.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * (inst === 'kalimba' ? 5.4 : 4);
          g = ac.createGain(); g2 = ac.createGain();
          var dec = inst === 'kalimba' ? 0.9 : 0.55;
          g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dec);
          g2.gain.setValueAtTime(vol * (inst === 'kalimba' ? 0.35 : 0.5), t0); g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.07);
          o.connect(g); o2.connect(g2); g.connect(destino); g2.connect(destino);
          o.start(t0); o2.start(t0); o.stop(t0 + dec + 0.05); o2.stop(t0 + 0.1);
        } else if (inst === 'celesta') {
          // sino: parcial inarmônico (2,76×) dá o ar de caixinha de música
          o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f;
          o2 = ac.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2.76;
          g = ac.createGain(); g2 = ac.createGain();
          g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.4);
          g2.gain.setValueAtTime(vol * 0.4, t0); g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35);
          o.connect(g); o2.connect(g2); g.connect(destino); g2.connect(destino);
          o.start(t0); o2.start(t0); o.stop(t0 + 1.45); o2.stop(t0 + 0.4);
        } else if (inst === 'flauta') {
          // sopro: senoide com vibrato atrasado e um fiozinho de ar
          o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f;
          var lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, t0); lg.gain.linearRampToValueAtTime(f * 0.012, t0 + Math.min(0.4, dur));
          lfo.connect(lg); lg.connect(o.frequency);
          g = ac.createGain(); var fim = t0 + Math.max(0.15, dur);
          g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.06); g.gain.setValueAtTime(vol * 0.85, fim - 0.05); g.gain.exponentialRampToValueAtTime(0.0001, fim + 0.12);
          o.connect(g); g.connect(destino);
          o.start(t0); lfo.start(t0); o.stop(fim + 0.15); lfo.stop(fim + 0.15);
        } else if (inst === 'baixo') {
          o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
          g = ac.createGain();
          g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008); g.gain.exponentialRampToValueAtTime(vol * 0.4, t0 + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.min(0.6, dur + 0.1));
          o.connect(g); g.connect(destino);
          o.start(t0); o.stop(t0 + 0.7);
        } else if (inst === 'cravo' || inst === 'harpa') {
          // corda beliscada: dente de serra num filtro que fecha
          o = ac.createOscillator(); o.type = inst === 'cravo' ? 'sawtooth' : 'triangle'; o.frequency.value = f;
          fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(inst === 'cravo' ? 3200 : 2400, t0); fl.frequency.exponentialRampToValueAtTime(500, t0 + 0.25);
          g = ac.createGain(); var dh = inst === 'cravo' ? 0.28 : 0.6;
          g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dh);
          o.connect(fl); fl.connect(g); g.connect(destino);
          o.start(t0); o.stop(t0 + dh + 0.05);
        } else if (inst === 'pad') {
          o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = -7;
          o2 = ac.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = f; o2.detune.value = 7;
          fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 800;
          g = ac.createGain();
          g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + dur * 0.35); g.gain.linearRampToValueAtTime(0.0001, t0 + dur + 0.25);
          o.connect(fl); o2.connect(fl); fl.connect(g); g.connect(destino);
          o.start(t0); o2.start(t0); o.stop(t0 + dur + 0.3); o2.stop(t0 + dur + 0.3);
        }
      } catch (e) { /* ignore */ }
    },
    perc: function (tipo, t0, vol, destino) {
      var ac = this.ac, at = t0 - ac.currentTime;
      destino = destino || this.musica;
      if (tipo === 'chocalho') this.ruido(0.05, 0.16 * vol, 7000, at, 'highpass', null, destino);
      else if (tipo === 'bloco') this.tom(880, 0.05, 'sine', 0.22 * vol, 620, at, destino);
      else if (tipo === 'bumbo') this.tom(120, 0.18, 'sine', 0.55 * vol, 42, at, destino);
      else if (tipo === 'tambor') { this.tom(170, 0.26, 'sine', 0.42 * vol, 85, at, destino); this.ruido(0.06, 0.08 * vol, 900, at, 'lowpass', null, destino); }
    },
    // ---- efeitos ----
    // intervalo mínimo entre repetições (s) e se pode variar a altura
    REGRA: {
      tiro: [0.045, 1], tiroCaju: [0.05, 1], tiroCalmo: [0.06, 1], tiroJabuticaba: [0.05, 1], tiroDormideira: [0.05, 1], tiroTaboa: [0.06, 1],
      tiroCastanha: [0.07, 1], tiroPauBrasil: [0.06, 1], baforada: [0.08, 1],
      acerto: [0.035, 1], acertoCaju: [0.04, 1], acertoGelo: [0.05, 1], acertoJabuticaba: [0.04, 1], acertoEspinho: [0.04, 1], acertoCastanha: [0.06, 1], acertoPauBrasil: [0.05, 1], acertoArruda: [0.05, 1],
      mordida: [0.22, 1], morreu: [0.07, 1], plantar: [0.05, 0], sol: [0.06, 1], clique: [0.04, 0], hover: [0.08, 0],
      bla: [0.03, 0], blaCoronel: [0.03, 0], rachou: [0.08, 1], golpe: [0.1, 1], chuva: [1, 0]
    },
    MAX_VOZES: 28,
    tocar: function (nome) {
      if (!this.efeitosLigados()) return;
      var agora = this.ac.currentTime, r = this.REGRA[nome];
      if (r && this.ultimo[nome] != null && agora - this.ultimo[nome] < r[0]) return;
      // teto de vozes: os sons miúdos e repetidos são os primeiros a ficar de fora
      while (this.vozes.length && this.vozes[0] < agora) this.vozes.shift();
      if (this.vozes.length >= this.MAX_VOZES && r) return;
      this.ultimo[nome] = agora;
      var ins = this.vozes, pos = ins.length; ins.push(agora + 0.25);
      var v = r && r[1] ? 0.94 + Math.random() * 0.12 : 1; // variação de altura
      var s = this;
      switch (nome) {
        /* -- interface -- */
        case 'clique': s.tom(760, 0.045, 'triangle', 0.11); s.tom(1140, 0.03, 'sine', 0.05, null, 0.02); break;
        case 'hover': s.tom(1320, 0.03, 'sine', 0.025); break;
        case 'carta': s.ruido(0.05, 0.12, 3500, 0, 'bandpass'); s.tom(990, 0.06, 'triangle', 0.08, 1320); break;
        case 'cartaVolta': s.ruido(0.05, 0.1, 2500, 0, 'bandpass'); s.tom(880, 0.06, 'triangle', 0.07, 620); break;
        case 'confirma': [523, 659, 784].forEach(function (f, i) { s.tom(f, 0.12, 'triangle', 0.1, null, i * 0.06); }); break;
        case 'pagina': s.ruido(0.18, 0.18, 2600, 0, 'bandpass', 900); s.tom(300, 0.08, 'sine', 0.04, 220, 0.05); break;
        case 'ficha': s.nota('kalimba', 1047, s.ac.currentTime, 0.4, 0.1, s.efeitos); s.nota('kalimba', 1568, s.ac.currentTime + 0.06, 0.4, 0.07, s.efeitos); break;
        case 'abrir': s.ruido(0.25, 0.14, 1800, 0, 'bandpass', 600); [392, 523, 659].forEach(function (f, i) { s.nota('celesta', f * 2, s.ac.currentTime + i * 0.07, 0.6, 0.06, s.efeitos); }); break;
        case 'fumaca': s.ruido(0.9, 0.22, 400, 0, 'bandpass', 2400); s.ruido(0.6, 0.1, 5000, 0.25, 'highpass'); break;
        case 'desbloqueou': [523, 659, 784, 1047, 1319].forEach(function (f, i) { s.nota('celesta', f, s.ac.currentTime + i * 0.08, 1, 0.08, s.efeitos); }); s.ruido(0.5, 0.06, 6000, 0.3, 'highpass'); break;
        case 'erro': s.tom(196, 0.09, 'square', 0.06, 180); s.tom(147, 0.14, 'square', 0.06, 140, 0.09); break;
        case 'comecar': s.tom(392, 0.1, 'triangle', 0.12); s.tom(587, 0.1, 'triangle', 0.12, null, 0.1); s.tom(784, 0.22, 'triangle', 0.12, null, 0.2); break;
        case 'pacote': s.tom(660, 0.1, 'sine', 0.12); s.tom(990, 0.25, 'sine', 0.12, null, 0.1); s.ruido(0.4, 0.05, 7000, 0.1, 'highpass'); break;
        case 'preparaPlanta': s.tom(330, 0.14, 'triangle', 0.13, 340); break;
        case 'apontaPlanta': s.tom(392, 0.14, 'triangle', 0.13, 400); break;
        case 'plantaGrito': s.tom(523, 0.08, 'square', 0.08); s.tom(784, 0.3, 'triangle', 0.14, 820, 0.06); s.ruido(0.25, 0.1, 3000, 0.06, 'highpass'); break;
        /* -- plantas: cada atiradora tem o seu tiro -- */
        case 'tiro': s.tom(430 * v, 0.06, 'triangle', 0.12, 230 * v); s.ruido(0.04, 0.06, 1800 * v, 0, 'bandpass'); break; // Açaí: "pop" de caroço
        case 'tiroCaju': s.tom(360 * v, 0.05, 'square', 0.06, 200 * v); s.ruido(0.03, 0.07, 1400, 0, 'bandpass'); break; // castanha seca, rajada
        case 'tiroCalmo': s.tom(700 * v, 0.1, 'sine', 0.09, 470 * v); s.tom(1050 * v, 0.08, 'sine', 0.03, 700, 0.02); break; // Maracujá: bolha mansa
        case 'tiroJabuticaba': s.tom(520 * v, 0.045, 'sine', 0.12, 300 * v); break; // estalinho de jabuticaba
        case 'tiroDormideira': s.ruido(0.07, 0.08, 4500 * v, 0, 'highpass'); s.tom(900 * v, 0.04, 'sine', 0.04, 700); break; // folhinha assobiando
        case 'tiroTaboa': s.ruido(0.12, 0.1, 2200 * v, 0, 'bandpass', 5000); s.tom(600 * v, 0.1, 'triangle', 0.05, 1100); break; // espinho que sai zunindo
        case 'tiroCastanha': s.tom(160 * v, 0.12, 'triangle', 0.14, 90); s.ruido(0.08, 0.12, 900, 0, 'lowpass'); s.tom(520, 0.25, 'sine', 0.03, 300, 0.05); break; // catapulta: "tchunc" + assobio
        case 'tiroPauBrasil': s.tom(300 * v, 0.07, 'sawtooth', 0.07, 160); s.ruido(0.06, 0.1, 1200, 0, 'bandpass'); break; // lasca vermelha, mais encorpada
        case 'baforada': s.ruido(0.18, 0.1, 1400 * v, 0, 'bandpass', 500); break; // sopro da Arruda
        case 'acerto': s.ruido(0.04, 0.12, 1300 * v, 0, 'bandpass'); s.tom(210 * v, 0.05, 'square', 0.035, 110); break; // "splat" de açaí
        case 'acertoCaju': s.ruido(0.035, 0.1, 2200 * v, 0, 'bandpass'); s.tom(300 * v, 0.03, 'square', 0.03, 180); break;
        case 'acertoGelo': s.tom(1400 * v, 0.12, 'sine', 0.05, 900); s.ruido(0.05, 0.06, 5000, 0, 'highpass'); break; // maracujá: tilintar calmante
        case 'acertoJabuticaba': s.ruido(0.035, 0.11, 1000 * v, 0, 'bandpass'); break;
        case 'acertoEspinho': s.tom(1800 * v, 0.03, 'triangle', 0.05, 1200); s.ruido(0.03, 0.06, 4000, 0, 'highpass'); break;
        case 'acertoCastanha': s.tom(140 * v, 0.12, 'sine', 0.22, 70); s.ruido(0.1, 0.18, 700, 0, 'lowpass'); break; // pancada pesada
        case 'acertoPauBrasil': s.ruido(0.06, 0.14, 1600 * v, 0, 'bandpass'); s.tom(180 * v, 0.07, 'square', 0.04, 90); break;
        case 'acertoArruda': s.ruido(0.08, 0.07, 3000 * v, 0, 'bandpass', 1200); break;
        case 'plantar': s.ruido(0.1, 0.22, 650, 0, 'lowpass'); s.tom(280, 0.09, 'sine', 0.14, 460, 0.02); s.nota('marimba', 784, s.ac.currentTime + 0.07, 0.3, 0.06, s.efeitos); break;
        case 'rolou': s.ruido(0.35, 0.12, 500, 0, 'lowpass', 250); s.tom(150, 0.3, 'sine', 0.08, 110); break; // abóbora começando a rolar
        case 'quicou': s.tom(170 * v, 0.12, 'sine', 0.2, 90); s.ruido(0.07, 0.14, 900, 0, 'lowpass'); s.tom(520 * v, 0.06, 'triangle', 0.04, 760, 0.04); break; // "TOC" oco de abóbora
        case 'pa': s.ruido(0.16, 0.22, 1700, 0, 'bandpass', 700); s.tom(210, 0.1, 'triangle', 0.09, 120); break;
        case 'sol': s.nota('celesta', 1047 * v, s.ac.currentTime, 0.4, 0.045, s.efeitos); s.nota('celesta', 1568 * v, s.ac.currentTime + 0.06, 0.4, 0.03, s.efeitos); break; // 3.9: mais baixo e menos agudo
        case 'solNasceu': s.tom(1568, 0.25, 'sine', 0.03, 2093); break;
        case 'semSol': s.tom(220, 0.08, 'square', 0.05, 200); s.tom(220, 0.08, 'square', 0.05, 200, 0.11); break;
        case 'plantaMorreu': s.tom(330, 0.22, 'triangle', 0.1, 110); s.ruido(0.15, 0.12, 900, 0.05, 'lowpass'); break;
        case 'mordida': s.ruido(0.05, 0.12, 2600 * v, 0, 'bandpass'); s.tom(140 * v, 0.04, 'square', 0.025, 100); break;
        case 'armou': s.tom(220, 0.05, 'square', 0.05); s.tom(330, 0.05, 'square', 0.05, null, 0.06); s.tom(880, 0.12, 'triangle', 0.07, null, 0.12); break;
        case 'cura': s.nota('celesta', 784, s.ac.currentTime, 0.8, 0.07, s.efeitos); s.nota('celesta', 1175, s.ac.currentTime + 0.1, 0.8, 0.06, s.efeitos); break;
        /* -- explosões e especiais: cada uma com a sua cara -- */
        case 'jacaArmando': s.tom(120, 0.6, 'sawtooth', 0.05, 300); s.ruido(0.5, 0.06, 800, 0, 'bandpass', 3000); break;
        case 'explosao': // Jaca-Bomba: estalo seco, estrondo grave e respingo de fruta
          s.ruido(0.06, 0.6, 6000, 0, 'highpass'); s.tom(110, 0.7, 'sine', 0.55, 32); s.ruido(0.8, 0.55, 900, 0.02, 'lowpass', 120);
          s.ruido(0.35, 0.18, 2500, 0.12, 'bandpass', 900); break;
        case 'inhame': // Inhame: "TUM" de terra que sobe
          s.tom(90, 0.4, 'sine', 0.5, 40); s.ruido(0.45, 0.4, 500, 0, 'lowpass', 150); s.ruido(0.3, 0.12, 1800, 0.08, 'bandpass', 700); break;
        case 'pimenta': // Pimenta: chiado que acende e corre pela linha, com um "fuuum" de chama
          s.ruido(0.12, 0.25, 3000, 0, 'highpass'); s.ruido(1, 0.45, 600, 0.05, 'bandpass', 2600); s.tom(80, 0.9, 'sawtooth', 0.09, 160, 0.05); s.ruido(0.6, 0.15, 5000, 0.4, 'highpass'); break;
        case 'jambu': s.tom(1200, 0.5, 'square', 0.04, 300); s.ruido(0.5, 0.25, 4000, 0, 'bandpass', 800); s.tom(70, 0.5, 'sine', 0.35, 40, 0.02); break; // choque elétrico do jambu
        case 'aguape': s.ruido(0.5, 0.35, 900, 0, 'lowpass', 200); s.tom(300, 0.4, 'sine', 0.12, 80, 0.05); s.tom(600, 0.1, 'sine', 0.05, 900, 0.35); break; // puxão d'água e "glub"
        case 'leque': s.ruido(0.9, 0.35, 700, 0, 'bandpass', 2200); s.ruido(0.7, 0.12, 5000, 0.15, 'highpass'); break; // ventania
        case 'asfaltoQuebrou': s.ruido(0.15, 0.35, 3500, 0, 'highpass'); s.tom(140, 0.2, 'square', 0.08, 70); s.ruido(0.3, 0.15, 900, 0.05, 'lowpass'); break;
        case 'grudou': s.ruido(0.2, 0.15, 500, 0, 'lowpass'); s.tom(180, 0.25, 'sine', 0.08, 120); break; // "plóft" de látex
        case 'desabrochou': [784, 988, 1175, 1568].forEach(function (f, i) { s.nota('celesta', f, s.ac.currentTime + i * 0.05, 0.7, 0.05, s.efeitos); }); break;
        case 'abraco': s.ruido(0.6, 0.2, 400, 0, 'lowpass', 200); s.tom(110, 0.5, 'sine', 0.12, 70); break; // raízes
        /* -- Guaraná: o feitiço, a volta de costas e o fim -- */
        case 'guarana': // "uóóóim" que gira e sobe
          s.tom(300, 0.55, 'triangle', 0.1, 900); s.tom(450, 0.55, 'sine', 0.06, 1350, 0.06);
          s.nota('celesta', 1568, s.ac.currentTime + 0.4, 0.6, 0.07, s.efeitos); s.nota('celesta', 1976, s.ac.currentTime + 0.5, 0.6, 0.06, s.efeitos); break;
        case 'guaranaFim': s.tom(900, 0.3, 'sine', 0.06, 300); s.ruido(0.25, 0.08, 3000, 0.05, 'highpass'); break;
        /* -- lendas -- */
        case 'morreu': s.tom(420 * v, 0.2, 'triangle', 0.1, 140); s.ruido(0.25, 0.1, 1500, 0.05, 'bandpass', 500); s.tom(880 * v, 0.12, 'sine', 0.03, 1300, 0.12); break; // "puff" e some
        case 'morreuChefe': s.tom(220, 1.2, 'sawtooth', 0.08, 55); s.ruido(1, 0.3, 800, 0.1, 'lowpass', 100); [523, 659, 784].forEach(function (f, i) { s.tom(f, 0.3, 'triangle', 0.08, null, 0.6 + i * 0.12); }); break;
        case 'engoliu': s.tom(220, 0.18, 'sine', 0.15, 80); s.ruido(0.12, 0.1, 600, 0.05, 'lowpass'); break;
        case 'redemoinho': s.ruido(0.5, 0.2, 800, 0, 'bandpass', 4000); s.tom(300, 0.5, 'sawtooth', 0.04, 900); break;
        case 'sobrio': s.tom(392, 0.12, 'triangle', 0.1); s.tom(523, 0.18, 'triangle', 0.1, null, 0.12); break;
        case 'hic': s.tom(700, 0.08, 'square', 0.04, 1200); break;
        case 'blaCoronel': s.tom(90 + Math.random() * 60, 0.09, 'sawtooth', 0.04, 70 + Math.random() * 120); break;
        case 'bla': s.tom(150 + Math.random() * 160, 0.07, 'square', 0.045, 100 + Math.random() * 300); break;
        case 'grito': s.tom(900, 0.4, 'sawtooth', 0.06, 400); s.ruido(0.3, 0.2, 2500, 0, 'bandpass'); break;
        case 'chuva': s.ruido(1, 0.16, 3500, 0, 'highpass'); s.ruido(1, 0.1, 2000, 0.8, 'bandpass'); break;
        case 'maquina': for (var mq = 0; mq < 5; mq++) s.tom(55 + (mq % 2) * 8, 0.16, 'sawtooth', 0.08, 50, mq * 0.14); s.ruido(0.7, 0.2, 300); break;
        case 'buzina': s.tom(330, 0.16, 'square', 0.05); s.tom(330, 0.22, 'square', 0.05, null, 0.22); break;
        case 'jingle': [523, 523, 659, 523, 784, 659].forEach(function (f, i) { s.tom(f, 0.15, 'square', 0.05, null, i * 0.17); }); break;
        case 'berrante': s.tom(196, 0.5, 'sawtooth', 0.09, 180); s.tom(147, 0.6, 'sawtooth', 0.07, 100, 0.45); s.ruido(0.3, 0.4, 4000, 0.9); break;
        case 'festa': [523, 659, 784, 659, 784, 1047, 784, 1047].forEach(function (f, i) { s.nota('marimba', f, s.ac.currentTime + i * 0.14, 0.4, 0.16, s.efeitos); }); break;
        case 'canto': [784, 988, 1175, 988].forEach(function (f, i) { s.tom(f, 0.3, 'sine', 0.05, null, i * 0.22); }); break;
        // Lobisomem: o rosnado cresce, o corpo estala e vem o uivo (sincronizado com a transformação)
        case 'lobisomemVira': s.tom(70, 0.9, 'sawtooth', 0.07, 110); s.ruido(0.9, 0.14, 300, 0, 'lowpass', 900);
          [0.25, 0.45, 0.6].forEach(function (a) { s.ruido(0.04, 0.22, 3000, a, 'bandpass'); }); break;
        case 'uivo': s.tom(330, 0.45, 'sawtooth', 0.06, 720); s.tom(720, 1, 'sawtooth', 0.06, 400, 0.45); s.tom(360, 1.3, 'sine', 0.05, 760, 0.02); break;
        case 'saco': s.ruido(0.25, 0.3, 900); s.tom(330, 0.15, 'triangle', 0.08, 500); break;
        case 'golpe': s.ruido(0.3, 0.45 * v, 300, 0, 'lowpass'); s.tom(70 * v, 0.35, 'sine', 0.35, 40); break;
        case 'caldeirao': s.tom(200, 0.15, 'sine', 0.08, 500); s.tom(260, 0.15, 'sine', 0.08, 620, 0.12); s.tom(320, 0.2, 'sine', 0.08, 760, 0.24); break;
        case 'dormiu': [660, 523, 392].forEach(function (f, i) { s.nota('celesta', f, s.ac.currentTime + i * 0.18, 0.6, 0.06, s.efeitos); }); break;
        case 'chamado': s.tom(440, 0.2, 'square', 0.05, 660); s.tom(440, 0.2, 'square', 0.05, 660, 0.25); break;
        case 'furiosa': s.tom(110, 0.8, 'sawtooth', 0.12, 70); s.ruido(0.6, 0.3, 600); break;
        case 'tambor': [0, 0.18, 0.36, 0.5].forEach(function (a, i) { s.tom(i === 3 ? 110 : 80, 0.18, 'sine', 0.35, 45, a); s.ruido(0.08, 0.2, 400, a); }); break;
        case 'disco': s.tom(300, 1.6, 'sine', 0.06, 1400); s.tom(900, 1.6, 'triangle', 0.03, 200); break;
        case 'pedra': s.tom(500, 0.15, 'triangle', 0.06, 900); break;
        case 'pedrada': s.ruido(0.08, 0.25, 2000, 0, 'bandpass'); s.tom(260, 0.08, 'square', 0.05, 140); break;
        case 'pesada': s.tom(60, 0.3, 'sine', 0.4, 35); s.ruido(0.2, 0.2, 300, 0, 'lowpass'); break;
        case 'rachou': s.ruido(0.12, 0.3, 4000 * v, 0, 'highpass'); s.tom(240, 0.1, 'square', 0.05, 140); break;
        case 'pamonha':
          [392, 392, 523, 392, 392, 523, 392, 392, 587].forEach(function (f, i) { s.tom(f, 0.16, 'square', 0.06, null, i * 0.18); });
          s.ruido(0.3, 0.12, 300, 0, 'lowpass'); // o carrinho arranca (sem voz falando "pamonha")
          break;
        /* -- ondas, vitória e derrota -- */
        case 'onda': s.tom(196, 0.35, 'triangle', 0.08, 200); s.tom(262, 0.45, 'triangle', 0.08, null, 0.18); break;
        case 'turma': for (var i = 0; i < 3; i++) { s.tom(440, 0.22, 'sawtooth', 0.08, 660, i * 0.3); s.perc('tambor', s.ac.currentTime + i * 0.3, 0.8, s.efeitos); } break;
        case 'chefe':
          [220, 262, 247, 208, 196, 147].forEach(function (f, i) { s.tom(f, 0.45, 'sawtooth', 0.08, null, i * 0.32); });
          s.tom(55, 2.2, 'sine', 0.3, 45);
          break;
        case 'vitoria':
          [523, 659, 784, 1047].forEach(function (f, i) { s.nota('marimba', f, s.ac.currentTime + i * 0.12, 0.5, 0.2, s.efeitos); });
          [784, 988, 1175, 1568].forEach(function (f, i) { s.nota('celesta', f, s.ac.currentTime + 0.5 + i * 0.09, 1, 0.08, s.efeitos); });
          s.tom(262, 1.2, 'triangle', 0.08, null, 0.5);
          break;
        case 'derrota':
          [392, 370, 349, 330].forEach(function (f, i) { s.nota('marimba', f, s.ac.currentTime + i * 0.3, 0.5, 0.18, s.efeitos); });
          s.tom(165, 1.6, 'sawtooth', 0.05, 82, 1.2);
          break;
      }
      ins[pos] = agora + 0.6;
    }
  };

  /* ---- agendador da trilha ---- */
  var Musica = {
    tema: null, proximo: null, passo: 0, hora: 0, relogio: null, mudandoAte: 0,
    ligar: function () {
      if (this.relogio) return;
      var m = this;
      this.relogio = setInterval(function () { m.agendar(); }, 110);
    },
    volumeAlvo: function () {
      if (!Som.ac || ui.progresso.mudo || ui.progresso.semMusica) return 0;
      var v = 0.5;
      if (ui.pausado) v *= 0.35;
      if (ui.dialogo) v *= 0.7;
      return v;
    },
    agendar: function () {
      var ac = Som.ac;
      if (!ac || ac.state !== 'running') return;
      var alvo = this.volumeAlvo();
      var g = Som.musica.gain;
      if (Math.abs(g.value - alvo) > 0.01) { g.cancelScheduledValues(ac.currentTime); g.setTargetAtTime(alvo, ac.currentTime, 0.25); }
      var quer = alvo > 0 ? temaDesejado() : null;
      if (quer !== this.tema && quer !== this.proximo) this.proximo = quer;
      if (!this.tema && !this.proximo) return;
      if (!this.tema) { this.tema = this.proximo; this.proximo = null; this.passo = 0; this.hora = ac.currentTime + 0.08; }
      var fim = ac.currentTime + 0.35;
      while (this.hora < fim) {
        var tm = TEMAS[this.tema];
        var porCompasso = tm.compasso, idx = this.passo % porCompasso;
        // troca de tema só no começo do compasso (ou já, se a música nova for de chefão)
        if (this.proximo !== null && (idx === 0 || this.proximo === 'chefe' || this.tema === 'chefe')) {
          this.tema = this.proximo; this.proximo = null; this.passo = 0; idx = 0;
          if (!this.tema) return;
          tm = TEMAS[this.tema];
        }
        var dur = 60 / tm.bpm / tm.passo;
        var t0 = this.hora + (this.passo % 2 ? dur * tm.balanco : 0);
        tocarPasso(tm, this.passo, t0, dur);
        this.hora += dur;
        this.passo++;
      }
    },
    // parar já (troca de tela com silêncio, como a vitória)
    calar: function () { this.tema = null; this.proximo = null; }
  };
  function tocarPasso(tm, passo, t0, dur) {
    var nc = tm.cifras.length, comp = Math.floor(passo / tm.compasso) % nc, idx = passo % tm.compasso;
    var cifrasComp = tm.cifras[comp], cifra = cifrasComp[cifrasComp.length > 1 && idx >= tm.compasso / 2 ? 1 : 0];
    var total = nc * tm.compasso, p = passo % total;
    // melodia e contracanto (a ligadura "-" estica a nota anterior)
    ['melodia', 'contra'].forEach(function (f) {
      var tr = tm[f];
      if (!tr || !tr.passos) return;
      var n = tr.passos[p % tr.passos.length];
      if (n === '.' || n === '-' || !n) return;
      var len = 1;
      while (tr.passos[(p + len) % tr.passos.length] === '-') len++;
      Som.nota(tr.inst, NOTA(n), t0, dur * len * 0.9, tr.vol * 0.32);
    });
    if (tm.baixo) {
      var iv = tm.baixo.padrao[idx % tm.baixo.padrao.length];
      if (iv != null) Som.nota('baixo', raizDoAcorde(cifra, 2) * Math.pow(2, iv / 12), t0, dur * 1.6, tm.baixo.vol * 0.32);
    }
    if (tm.cravo && tm.cravo.ritmo[idx]) notasDoAcorde(cifra, 4).slice(0, 3).forEach(function (f, i) { Som.nota('cravo', f, t0 + i * 0.008, dur, tm.cravo.vol * 0.3); });
    if (tm.pad && idx === 0) notasDoAcorde(cifra, 3).slice(0, 3).forEach(function (f) { Som.nota('pad', f, t0, dur * tm.compasso * 0.95, tm.pad.vol * 0.3); });
    if (tm.harpa) {
      // arpejo em semicolcheias: dois por passo
      var ac2 = notasDoAcorde(cifra, 4), d = tm.harpa.desenho;
      for (var h = 0; h < 2; h++) {
        var k = d[(idx * 2 + h) % d.length];
        var f2 = ac2[k % ac2.length] * (k >= ac2.length ? 2 : 1) / (h ? 1 : 2);
        Som.nota('harpa', f2, t0 + h * dur / 2, dur, tm.harpa.vol * 0.3);
      }
    }
    if (tm.perc) for (var tipo in tm.perc) {
      var vp = tm.perc[tipo][idx % tm.perc[tipo].length];
      if (vp) Som.perc(tipo, t0, vp * 0.6);
    }
  }
  // qual música combina com o que está na tela
  function temaDesejado() {
    var tela = ui.tela, e = ui.estado;
    if (tela === 'jogo' && e) {
      if (e.status && e.status !== 'jogando') return null; // vitória/derrota: só o efeito
      if (e.chefe && e.chefe.vida > 0 && e.chefe.estado !== 'morrendo') return 'chefe';
      if (e.modo === 'arraial') return 'arraial';
      return ['dia', 'noite', 'rio', 'floresta'][(e.capitulo || 1) - 1] || 'dia';
    }
    if (tela === 'escolha') return ui.escolha && ui.escolha.comMenu ? 'escolha' : (['dia', 'noite', 'rio', 'floresta'][(ui.cap || 1) - 1] || 'dia');
    if (tela === 'premio') return null;
    if (tela === 'final') return null;
    return 'quintal';
  }
  // sai do jogo (aba escondida, app em segundo plano): a música para junto
  document.addEventListener('visibilitychange', function () {
    if (!Som.ac) return;
    try { if (document.hidden) Som.ac.suspend(); else Som.ac.resume(); } catch (e) { /* ignore */ }
  });
