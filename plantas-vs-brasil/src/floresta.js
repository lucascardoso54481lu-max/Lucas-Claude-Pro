  /* ================= PERSONAGENS DO CAPÍTULO 4 (Floresta Amazônica) =================
     Mesmo estilo: cores chapadas, contorno em duas passadas, sombra só como elipse suave no chão.
     Atiradoras com uma boca só: o cano do Pau-Brasil é a boca; o braço-galho da Castanheira
     é quem lança (ela não tem boca). As lendas enfeitiçadas têm olho em espiral dourada e o
     broche "VOTE 00"; quando o Berrante quebra, as espirais somem. */

  /* ---------------- encanto do Berrante ---------------- */
  // broche de campanha (candidato 00): laranja de cone e cinza de asfalto, sem cor de partido nenhum
  function brocheVote(x, y, r) {
    r = r || 9;
    circ(x, y, r, '#ff8a1e', '#5a5f68', 2);
    circ(x, y, r * 0.72, null, '#fff3dc', 1.4);
    texto('VOTE', x, y - r * 0.28, r * 0.5, '#fff', { fonte: FONTE, peso: '900' });
    texto('00', x, y + r * 0.34, r * 0.72, '#3a3d44', { fonte: FONTE, peso: '900' });
  }
  // onde fica o broche no peito de cada lenda (coordenadas do desenho, virado para a esquerda)
  var BROCHE = {
    curupira: [4, -48, 7], caipora: [6, -66, 7], peDeGarrafa: [6, -58, 8], matinta: [8, -62, 7],
    anhanga: [-22, -64, 8], fulozinha: [6, -54, 7], curupiraAnciao: [6, -58, 8], mapinguari: [-30, -150, 12]
  };
  // embrulha o desenho de uma lenda: com o encanto, olho em espiral e broche no peito
  function encantar(tipo, fn) {
    return function (c, x, y, t, st) {
      st = st || {};
      var enc = !!st.encantada && !st.morte;
      if (enc) olho.espiral = true;
      try { fn(c, x, y, t, st); } finally { olho.espiral = false; }
      var b = BROCHE[tipo];
      if (enc && b) pintar(c, x, y, function () {
        if (st.voando) ctx.translate(0, -ALTURA_VOO);
        virarSePrecisa(st);
        brocheVote(b[0], b[1], b[2]);
      });
    };
  }
  var ALTURA_VOO = 64;

  /* ---------------- plantas da floresta ---------------- */
  // Samaúma-Broto: mudinha de raiz grossa que fura o asfalto; as rachaduras crescem até quebrar tudo
  function drawSamauma(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0, est = st.estagio || 0;
      sombra(0, 0, 24, 6);
      if (m) { ctx.translate(0, m * 10); ctx.globalAlpha *= 1 - m; }
      // rachaduras no asfalto em volta (crescem em 4 etapas)
      var rach = [[-6, 2, -26, -2, -38, 6], [6, 2, 24, 8, 40, 2], [-2, 3, -12, 10, -22, 14], [3, 3, 14, 12, 26, 14]];
      for (var r = 0; r < Math.min(rach.length, est + 1); r++) {
        var R = rach[r];
        ctx.beginPath(); ctx.moveTo(R[0], R[1]); ctx.lineTo(R[2], R[3]); ctx.lineTo(R[4], R[5]);
        ctx.strokeStyle = '#1f2126'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.stroke();
      }
      if (est >= 2) for (var cc = 0; cc < 4; cc++) caixa(-30 + cc * 18, 4 + (cc % 2) * 4, 9, 6, 2, '#6a6e76', '#3a3d44', 1.5);
      // raízes tabulares (as "sapopemas") empurrando o chão
      for (var s = -1; s <= 1; s += 2) {
        ctx.beginPath(); ctx.moveTo(s * 6, -30); ctx.quadraticCurveTo(s * 14, -8, s * 24, 2); ctx.lineTo(s * 6, 2); ctx.closePath();
        ctx.fillStyle = F('#a0703f'); ctx.fill(); ctx.strokeStyle = escurecer('#a0703f'); ctx.lineWidth = 2.5; ctx.stroke();
      }
      var treme = st.acao && !RM ? Math.sin(t * 40) * 1.5 : 0;
      ctx.translate(treme, 0);
      caixa(-11, -60, 22, 62, 8, F('#b07a46'), escurecer('#b07a46'), 3);
      linha(-4, -50, -5, -12, 'rgba(90,50,20,0.35)', 2);
      // folhinhas novas no topo
      folha(0, -58, -26, -80, '#4fae44', 0.35);
      folha(0, -58, 24, -84, '#5cbf4a', 0.35);
      folha(0, -60, 2, -92, '#3f9c3a', 0.3);
      // cara de força (dentes cerrados)
      olho(-5, -40, 5, 0, 0.2); olho(6, -40, 4.5, 0, 0.2);
      sobrancelha(-10, -48, -1, -45); sobrancelha(11, -48, 2, -45);
      caixa(-6, -31, 12, 5, 2, '#fff', CONT, 1.5);
      linha(0, -31, 0, -26, CONT, 1);
      if (est >= 1) gotaSuor(12, -50, 0.7);
    });
  }

  // Castanheira Catapulta: árvore robusta com um braço-galho que arremessa o ouriço (não tem boca)
  function drawCastanheira(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0, ac = st.acao || 0;
      sombra(0, 0, 30, 7);
      if (m) { ctx.translate(m * 8, 0); ctx.rotate(m * 0.9); ctx.globalAlpha *= 1 - m * 0.7; }
      respirar(t, 0.015);
      // tronco
      ctx.beginPath(); ctx.moveTo(-16, 0); ctx.quadraticCurveTo(-12, -40, -14, -70); ctx.lineTo(14, -70); ctx.quadraticCurveTo(12, -40, 18, 0); ctx.closePath();
      ctx.fillStyle = F('#7a5434'); ctx.fill(); ctx.strokeStyle = escurecer('#7a5434'); ctx.lineWidth = 3; ctx.stroke();
      linha(-6, -14, -4, -56, 'rgba(50,30,15,0.35)', 2); linha(6, -10, 7, -48, 'rgba(50,30,15,0.35)', 2);
      // copa
      circ(-14, -86, 22, F('#2f8a3b'), escurecer('#2f8a3b'), 3);
      circ(14, -88, 22, F('#3a9a45'), escurecer('#3a9a45'), 3);
      circ(0, -104, 22, F('#45a84e'), escurecer('#45a84e'), 3);
      brilho(-6, -112, 9, 4, -0.3, 0.3);
      // braço-galho que lança (gira para trás e arremessa)
      var giro = -0.4 - ac * 1.6 + (RM ? 0 : Math.sin(t * 2) * 0.05);
      ctx.save(); ctx.translate(12, -58); ctx.rotate(giro);
      linha(0, 0, 30, -6, F('#6a4a2a'), 7);
      // concha na ponta com o ouriço (some no instante do lançamento)
      elip(32, -10, 9, 5, 0.2, F('#6a4a2a'), escurecer('#6a4a2a'), 2);
      if (ac < 0.5) { circ(33, -16, 9, F('#8a5a2e'), escurecer('#8a5a2e'), 2.5); for (var p = 0; p < 4; p++) circ(29 + p * 3, -20 + (p % 2) * 4, 1.4, '#c9a06a'); }
      ctx.restore();
      // olhos no tronco, decidida (sem boca)
      if (m) { olho(-6, -44, 5, 0, 0, true); olho(6, -44, 5, 0, 0, true); }
      else { olho(-6, -44, 5.5, 1, -0.3); olho(7, -44, 5, 1, -0.3); }
      sobrancelha(-12, -53, -2, -50); sobrancelha(13, -53, 3, -50);
    });
  }

  // Seringueira: árvore fina com o corte em espiral pingando látex numa cuia; cara de rabugenta
  function drawSeringueira(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0;
      sombra(0, 0, 24, 6);
      if (m) { ctx.translate(0, m * 8); ctx.rotate(-m * 0.5); ctx.globalAlpha *= 1 - m * 0.7; }
      respirar(t, 0.018);
      caixa(-10, -84, 20, 86, 8, F('#9a8a6a'), escurecer('#9a8a6a'), 3);
      // corte em diagonal com o leite branco escorrendo
      for (var k = 0; k < 3; k++) linha(-10, -30 - k * 12, 10, -38 - k * 12, '#5a4a30', 2);
      linha(10, -38, 10, -26, '#fff', 3);
      // cuinha
      ctx.beginPath(); ctx.arc(14, -22, 7, 0, Math.PI); ctx.closePath(); ctx.fillStyle = F('#6a4a2a'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
      elip(14, -22, 6, 2, 0, '#fffdf2');
      var gota = RM ? 0.5 : (t * 0.8) % 1;
      circ(10, -26 + gota * 4, 2, '#fffdf2');
      // copa estreita
      for (var f = 0; f < 5; f++) {
        var a = -Math.PI / 2 + (f - 2) * 0.55;
        folha(0, -84, Math.cos(a) * 34, -84 + Math.sin(a) * 30, f % 2 ? '#2f8a3b' : '#3fa047', 0.35);
      }
      // rosto
      if (m) { olho(-4, -64, 4.5, 0, 0, true); olho(5, -64, 4.5, 0, 0, true); }
      else {
        olho(-4, -64, 5, 0.6, 0); olho(5, -64, 4.5, 0.6, 0);
        palpebra(-4, -64, 5, '#9a8a6a', 0.35, -0.2); palpebra(5, -64, 4.5, '#9a8a6a', 0.35, 0.2);
      }
      bocaBrava(0, -54, 8, true);
    });
  }

  // Jatobá Blindado: tronco largo e alto, casca em placas; racha em 3 etapas
  function drawJatoba(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      sombra(0, 0, 44, 9);
      if (m) { ctx.translate(0, m * 10); ctx.globalAlpha *= 1 - m; }
      ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(-32, -124); ctx.quadraticCurveTo(0, -136, 32, -124); ctx.lineTo(36, 0); ctx.closePath();
      ctx.fillStyle = F('#8a5a32'); ctx.fill(); ctx.strokeStyle = escurecer('#8a5a32'); ctx.lineWidth = 3.5; ctx.stroke();
      // placas da casca
      var placas = [[-24, -110, 18, 26], [4, -114, 20, 24], [-28, -76, 22, 22], [6, -78, 22, 24], [-24, -42, 20, 26], [6, -40, 22, 24]];
      for (var p = 0; p < placas.length; p++) { var P = placas[p]; caixa(P[0], P[1], P[2], P[3], 6, F(p % 2 ? '#9a6a3c' : '#a8743f'), 'rgba(70,40,15,0.5)', 1.5); }
      // tampa com folhas e duas vagens de jatobá
      folha(-10, -128, -40, -146, '#3f9c3a', 0.35); folha(10, -128, 42, -144, '#4fae44', 0.35); folha(0, -130, 4, -158, '#3a8f35', 0.3);
      elip(-20, -132, 10, 4, -0.3, F('#6a3a1a'), CONT, 2);
      // rachaduras
      if (est >= 1) { ctx.beginPath(); ctx.moveTo(-30, -96); ctx.lineTo(-18, -86); ctx.lineTo(-26, -74); ctx.lineTo(-16, -62); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke(); }
      if (est >= 2) { ctx.beginPath(); ctx.moveTo(30, -30); ctx.lineTo(18, -40); ctx.lineTo(28, -52); ctx.moveTo(-4, -8); ctx.lineTo(2, -22); ctx.lineTo(-6, -32); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke(); }
      // rosto firme
      var oy = -92;
      if (m) { olho(-11, oy, 6, 0, 0, true); olho(11, oy, 6, 0, 0, true); }
      else { olho(-11, oy, 7, 0.6, 0); olho(11, oy, 7, 0.6, 0); }
      sobrancelha(-19, oy - 11, -5, oy - 8); sobrancelha(19, oy - 11, 5, oy - 8);
      if (est === 0) { ctx.beginPath(); ctx.moveTo(-8, oy + 16); ctx.lineTo(8, oy + 16); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke(); }
      else { bocaBrava(0, oy + 17, 10, est >= 2); if (est >= 2) gotaSuor(22, oy - 4, 0.8); }
    });
  }

  // Pau-Brasil: tronco vermelho-alaranjado com flores amarelas; o cano de madeira é a boca
  function drawPauBrasil(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var ac = st.acao || 0, m = st.morte || 0;
      var bal = RM ? 0 : Math.sin(t * 2) * 1.5;
      sombra(0, 0, 26, 7);
      if (m) { ctx.translate(m * 10, 0); ctx.rotate(m * 1.1); ctx.globalAlpha *= 1 - m * 0.7; }
      respirar(t, 0.02);
      ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(-5, -26, bal - 6, -40); ctx.lineTo(bal + 8, -40); ctx.quadraticCurveTo(6, -22, 10, 0); ctx.closePath();
      ctx.fillStyle = F('#5a3a2a'); ctx.fill(); ctx.strokeStyle = escurecer('#5a3a2a'); ctx.lineWidth = 3; ctx.stroke();
      // espinhos do tronco
      for (var e = 0; e < 3; e++) { ctx.beginPath(); ctx.moveTo(-7, -10 - e * 10); ctx.lineTo(-13, -13 - e * 10); ctx.lineTo(-7, -15 - e * 10); ctx.fillStyle = '#3a2418'; ctx.fill(); }
      ctx.save(); ctx.translate(bal - ac * 6, -66);
      var esticar = 1 + ac * 0.12; ctx.scale(1 / esticar, esticar);
      // folhinhas miúdas e flores amarelas
      for (var i = 0; i < 6; i++) {
        var a = -2.8 + i * 0.5;
        folha(0, -8, Math.cos(a) * 42, -8 + Math.sin(a) * 30, i % 2 ? '#3a8f35' : '#4fa844', 0.22);
      }
      for (var fl = 0; fl < 4; fl++) circ(-22 + fl * 14, -30 - (fl % 2) * 8, 4, '#ffd23f', '#c98a1a', 1.5);
      // cabeça de madeira vermelha (cerne do pau-brasil)
      circ(0, 0, 24, F('#c0442a'), escurecer('#c0442a'), 3);
      for (var anel = 1; anel <= 2; anel++) { ctx.beginPath(); ctx.arc(-4, 2, anel * 7, 0.4, 2.6); ctx.strokeStyle = 'rgba(120,30,15,0.4)'; ctx.lineWidth = 1.5; ctx.stroke(); }
      brilho(-9, -12, 7, 4, -0.5, 0.3);
      // o cano é a boca
      caixa(14, -8, 28, 16, 5, F('#a8361f'), CONT, 3);
      elip(42, 0, 5, 9, 0, '#3a1208', CONT, 2.5);
      if (ac > 0.5) circ(50, 0, 8 * ac, 'rgba(255,140,80,0.7)');
      if (m) { olho(-7, -5, 6.5, 0, 0, true); olho(6, -6, 6, 0, 0, true); }
      else { olho(-7, -5, 7, 1, 0); olho(7, -6, 6.5, 1, 0); }
      sobrancelha(-14, -15, -3, -12); sobrancelha(13, -16, 3, -13);
      ctx.restore();
    });
  }

  /* ---------------- lendas da floresta ---------------- */
  // Caipora: menina baixinha de cabelo vermelho, montada no porco-do-mato (até ele fugir)
  function drawCaipora(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var m = st.morte || 0, est = st.estagio || 0, anda = andarDe(st, st.porco > 0 ? 11 : 6);
      var montada = st.porco > 0 || (st.porco == null && !st.aPe);
      sombra(0, 0, montada ? 34 : 20, 6);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 5);
      var pele = '#b5733f', y0 = 0;
      if (montada) {
        // porco-do-mato (queixada): corpo escuro, colar claro, focinho para a esquerda
        for (var s = -1; s <= 1; s += 2) {
          perna(-14 + s * 4, -16, -16 + s * 4 + anda * 6 * s, -2, '#3a2a22', 4);
          perna(16 + s * 4, -16, 14 + s * 4 - anda * 6 * s, -2, '#3a2a22', 4);
        }
        elip(0, -26, 30, 15, 0, F('#4a3a30'), CONT, 3);
        for (var cr = -3; cr <= 3; cr++) linha(cr * 7, -40, cr * 7 + 3, -34, '#2a1e18', 2.5);
        elip(-30, -26, 13, 10, 0.2, F('#4a3a30'), CONT, 2.5);
        linha(-24, -32, -20, -20, '#e8e0cc', 3); // colar branco da queixada
        elip(-42, -22, 5, 4, 0, F('#6a5048'), CONT, 2);
        circ(-44, -23, 1, CONT);
        ctx.beginPath(); ctx.moveTo(-38, -18); ctx.lineTo(-42, -13); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); // presinha
        circ(-32, -30, 2.4, '#1a1010');
        y0 = -34;
      } else {
        perna(-5, -26, -6 + anda * 6, -3, pele, 5);
        perna(5, -26, 6 - anda * 6, -3, pele, 5);
      }
      ctx.save(); ctx.translate(montada ? 2 : 0, y0);
      if (montada) { perna(-6, -20, -14, -2, pele, 5); perna(6, -20, 12, -4, pele, 5); }
      // saiote de folhas e corpo
      for (var fo = -2; fo <= 2; fo++) folha(fo * 5, -20, fo * 7, -6, fo % 2 ? '#3f9c3a' : '#4fae44', 0.5);
      elip(0, -34, 11, 14, 0, F(pele), CONT, 3);
      linha(-6, -40, -20 - Math.abs(come) * 6, -34, CONT, 7); linha(-6, -40, -20 - Math.abs(come) * 6, -34, F(pele), 4);
      linha(6, -40, 14, -30, CONT, 7); linha(6, -40, 14, -30, F(pele), 4);
      var hy = -62;
      // cabelão vermelho
      elip(4, hy - 2, 20, 20, 0, F('#d2452a'), escurecer('#d2452a'), 3);
      for (var h = 0; h < 4; h++) chama(-8 + h * 7, hy - 14, 10 + (h % 2) * 4, 7, t + h, est >= 2);
      circ(-2, hy, 14, F(pele), CONT, 3);
      brilho(-7, hy - 7, 4, 3, -0.5, 0.3);
      if (m) { olho(-8, hy - 1, 4.5, 0, 0, true); olho(2, hy - 1, 4.5, 0, 0, true); }
      else { olho(-8, hy - 1, 5, -1, 0); olho(2, hy - 1, 5, -1, 0); }
      if (st.estado === 'comendo') elip(-6, hy + 8, 3.5, 2.5 + Math.abs(come) * 2, 0, '#5a1010', CONT, 2);
      else { ctx.beginPath(); ctx.arc(-4, hy + 6, 4, 0.2 * Math.PI, 0.8 * Math.PI); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke(); }
      ctx.restore();
      estrelinhasParalisado(st, -100, t);
    });
  }

  // Pé de Garrafa: bicho peludo de um pé só; a sola é um fundo de garrafa
  function drawPeDeGarrafa(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var m = st.morte || 0, est = st.estagio || 0;
      var pulo = st.estado === 'andando' && !RM ? Math.abs(Math.sin((st.idade || 0) * 5)) * 8 : 0;
      sombra(0, 0, 22, 6);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 5);
      ctx.translate(0, -pulo);
      // a perna única e o pé de garrafa (verde-garrafa, com o fundo redondo)
      perna(0, -30, 0, -8, '#6a4a2a', 9);
      caixa(-11, -10, 22, 10, 5, F('#2f7a4a'), escurecer('#2f7a4a'), 2.5);
      elip(0, -1, 10, 3, 0, 'rgba(200,255,220,0.6)');
      // corpo peludo
      ctx.beginPath();
      for (var i = 0; i <= 20; i++) {
        var a = i / 20 * TAU, r = i % 2 ? 22 : 26;
        var bx = Math.cos(a) * r, by = -58 + Math.sin(a) * r * 1.1;
        if (i === 0) ctx.moveTo(bx, by); else ctx.lineTo(bx, by);
      }
      ctx.closePath(); ctx.fillStyle = F('#6a4a2a'); ctx.fill(); ctx.strokeStyle = escurecer('#6a4a2a'); ctx.lineWidth = 3; ctx.stroke();
      elip(0, -54, 13, 15, 0, F('#9a7048'));
      perna(-18, -64, -32 - Math.abs(come) * 6, -52, '#6a4a2a', 6);
      perna(18, -64, 28, -48, '#6a4a2a', 6);
      // cara no alto do pelo
      var hy = -76;
      if (m) { olho(-8, hy, 6, 0, 0, true); olho(8, hy, 6, 0, 0, true); }
      else { olho(-8, hy, 7, -0.8, 0); olho(8, hy, 6.5, -0.8, 0); }
      sobrancelha(-15, hy - 9, -3, hy - 6); sobrancelha(15, hy - 9, 3, hy - 6);
      // o grito: boca bem aberta
      if (st.atacando > 0) { elip(-2, hy + 14, 8, 9, 0, '#4a0a10', CONT, 2.5); elip(-2, hy + 18, 4, 3, 0, '#d0505a'); }
      else if (st.estado === 'comendo') elip(-4, hy + 13, 5, 3 + Math.abs(come) * 3, 0, '#4a0a10', CONT, 2);
      else bocaBrava(-2, hy + 13, 9, est >= 1);
      estrelinhasParalisado(st, -104, t);
    });
  }

  // Matinta Perera: velhinha de xale preto e chapéu de palha; voando, o xale abre como asa
  function drawMatinta(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var m = st.morte || 0, voa = !!st.voando, anda = andarDe(st, 5);
      sombra(0, 0, voa ? 16 : 20, voa ? 4 : 6);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 5);
      var pele = '#c99a6a';
      if (voa) ctx.translate(0, -ALTURA_VOO + (RM ? 0 : Math.sin(t * 3) * 5));
      if (!voa) { perna(-5, -24, -6 + anda * 5, -3, pele, 4.5); perna(5, -24, 6 - anda * 5, -3, pele, 4.5); }
      // xale (asas quando voa)
      var bate = voa && !RM ? Math.sin(t * 9) * 0.35 : 0;
      for (var s = -1; s <= 1; s += 2) {
        ctx.save(); ctx.translate(s * 6, -46); ctx.rotate(s * (voa ? 0.9 + bate : 0.25));
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 30, 6, s * (voa ? 40 : 16), 30); ctx.lineTo(0, 26); ctx.closePath();
        ctx.fillStyle = F('#2a2430'); ctx.fill(); ctx.strokeStyle = escurecer('#2a2430'); ctx.lineWidth = 2.5; ctx.stroke();
        ctx.restore();
      }
      // vestido e corpo
      ctx.beginPath(); ctx.moveTo(-14, -20); ctx.quadraticCurveTo(-16, -52, 0, -54); ctx.quadraticCurveTo(16, -52, 14, -20); ctx.closePath();
      ctx.fillStyle = F('#3a3448'); ctx.fill(); ctx.strokeStyle = escurecer('#3a3448'); ctx.lineWidth = 3; ctx.stroke();
      linha(-6, -46, -22 - Math.abs(come) * 6, -40, CONT, 6); linha(-6, -46, -22 - Math.abs(come) * 6, -40, F(pele), 3.5);
      var hy = -70;
      // rosto de velhinha, nariz comprido
      circ(0, hy, 14, F(pele), CONT, 3);
      ctx.beginPath(); ctx.moveTo(-10, hy); ctx.quadraticCurveTo(-22, hy + 4, -14, hy + 7); ctx.closePath(); ctx.fillStyle = F(pele); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
      // cabelo branco e chapéu de palha
      elip(6, hy - 6, 12, 8, 0, F('#e8e4ea'), escurecer('#e8e4ea'), 2);
      elip(0, hy - 12, 24, 5, 0, F('#d8b45a'), escurecer('#d8b45a'), 2.5);
      ctx.beginPath(); ctx.moveTo(-11, hy - 13); ctx.quadraticCurveTo(0, hy - 32, 11, hy - 13); ctx.closePath(); ctx.fillStyle = F('#d8b45a'); ctx.fill(); ctx.strokeStyle = escurecer('#d8b45a'); ctx.lineWidth = 2.5; ctx.stroke();
      if (m) { olho(-6, hy - 1, 4, 0, 0, true); olho(4, hy - 1, 4, 0, 0, true); }
      else { olho(-6, hy - 1, 4.5, -1, 0); olho(4, hy - 1, 4.5, -1, 0); }
      // assobio: boquinha em "o"
      circ(-4, hy + 9, 2.5, '#5a1010', CONT, 1.5);
      if (voa && !m && !RM) { var kk = (t * 0.8) % 1; texto('fiiiit!', -30 - kk * 10, hy - 26 - kk * 12, 12, '#fff', { fonte: FONTE, peso: '900', contorno: CONT, lw: 3 }); }
      estrelinhasParalisado(st, hy - 20, t);
    });
  }

  // Anhangá: veado branco de chifres galhados e olhos de fogo (com o encanto, a espiral fica no meio do fogo)
  function drawAnhanga(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var m = st.morte || 0, anda = andarDe(st, 7);
      sombra(0, 0, 34, 7);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 4);
      var pelo = '#f2efe6';
      for (var s = -1; s <= 1; s += 2) {
        perna(-18 + s * 3, -34, -20 + s * 3 + anda * 7 * s, -2, pelo, 4.5);
        perna(20 + s * 3, -34, 18 + s * 3 - anda * 7 * s, -2, pelo, 4.5);
      }
      elip(2, -44, 30, 15, 0, F(pelo), escurecer(pelo), 3);
      elip(30, -50, 6, 4, -0.5, F('#fff'), escurecer(pelo), 2); // rabinho
      // pescoço e cabeça
      ctx.beginPath(); ctx.moveTo(-18, -50); ctx.lineTo(-30, -78); ctx.lineTo(-18, -82); ctx.lineTo(-8, -54); ctx.closePath();
      ctx.fillStyle = F(pelo); ctx.fill(); ctx.strokeStyle = escurecer(pelo); ctx.lineWidth = 2.5; ctx.stroke();
      ctx.save(); ctx.translate(come * -3, 0);
      elip(-30, -84, 15, 10, -0.3, F(pelo), escurecer(pelo), 3);
      elip(-44, -80, 7, 5, -0.3, F('#e0d8cc'), escurecer(pelo), 2);
      circ(-49, -81, 1.6, CONT);
      // chifres galhados
      for (var cs = -1; cs <= 1; cs += 2) {
        ctx.beginPath(); ctx.moveTo(-26 + cs * 4, -92); ctx.lineTo(-22 + cs * 10, -114); ctx.moveTo(-24 + cs * 7, -103); ctx.lineTo(-16 + cs * 10, -106); ctx.moveTo(-23 + cs * 9, -110); ctx.lineTo(-30 + cs * 8, -120);
        ctx.strokeStyle = '#a07a4a'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.stroke();
      }
      // olhos de fogo
      for (var o = 0; o < 2; o++) {
        var ox = -34 + o * 9, oy = -87 + o;
        if (!m) chama(ox, oy - 3, 10, 6, t + o, false);
        olho(ox, oy, 4.2, -0.8, 0, !!m);
      }
      ctx.restore();
      estrelinhasParalisado(st, -126, t);
    });
  }

  // Comadre Fulozinha: menina de cabelão preto até o chão, vestidinho de chita e cipó na mão
  function drawFulozinha(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var m = st.morte || 0, anda = andarDe(st, 6);
      sombra(0, 0, 20, 6);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 5);
      var pele = '#a8683a';
      var balC = RM ? 0 : Math.sin(t * 2.4) * 3;
      // cabelão por trás (até o chão)
      ctx.beginPath(); ctx.moveTo(-14, -76); ctx.quadraticCurveTo(-22, -40, -18 + balC, -2); ctx.lineTo(18 + balC, -2); ctx.quadraticCurveTo(22, -40, 14, -76); ctx.closePath();
      ctx.fillStyle = F('#1e1a22'); ctx.fill(); ctx.strokeStyle = escurecer('#1e1a22'); ctx.lineWidth = 2.5; ctx.stroke();
      perna(-5, -24, -6 + anda * 5, -3, pele, 4.5); perna(5, -24, 6 - anda * 5, -3, pele, 4.5);
      // vestido de chita
      ctx.beginPath(); ctx.moveTo(-16, -20); ctx.lineTo(-9, -52); ctx.lineTo(9, -52); ctx.lineTo(16, -20); ctx.closePath();
      ctx.fillStyle = F('#e8553a'); ctx.fill(); ctx.strokeStyle = escurecer('#e8553a'); ctx.lineWidth = 3; ctx.stroke();
      for (var fl = 0; fl < 5; fl++) circ(-9 + fl * 4.5, -28 - (fl % 2) * 12, 2.4, fl % 2 ? '#ffd23f' : '#fff');
      // braço com o cipó (estica quando está enrolando)
      var est = st.estado === 'enrolando';
      var bx = est ? -36 : -20 - Math.abs(come) * 6;
      perna(-6, -46, bx, -38, pele, 4);
      ctx.beginPath(); ctx.moveTo(bx, -38);
      for (var v = 1; v <= 6; v++) ctx.lineTo(bx - v * (est ? 8 : 3), -38 + Math.sin(v * 1.6 + (RM ? 0 : t * 4)) * 5 + v * (est ? 1 : 4));
      ctx.strokeStyle = '#3f8a2e'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke();
      perna(6, -46, 12, -32, pele, 4);
      var hy = -66;
      circ(0, hy, 13, F(pele), CONT, 3);
      // franja e florzinha no cabelo
      ctx.beginPath(); ctx.arc(0, hy - 2, 14, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(10, hy - 6); ctx.quadraticCurveTo(0, hy - 10, -10, hy - 6); ctx.closePath();
      ctx.fillStyle = F('#1e1a22'); ctx.fill();
      for (var p = 0; p < 5; p++) circ(10 + Math.cos(p * 1.26) * 3.5, hy - 12 + Math.sin(p * 1.26) * 3.5, 2.5, '#ffd1e0');
      circ(10, hy - 12, 1.8, '#ffd23f');
      if (m) { olho(-6, hy, 4, 0, 0, true); olho(4, hy, 4, 0, 0, true); }
      else { olho(-6, hy, 4.5, -1, 0); olho(4, hy, 4.5, -1, 0); }
      // assobiando
      circ(-3, hy + 7, 2.2, '#5a1010', CONT, 1.5);
      estrelinhasParalisado(st, hy - 20, t);
    });
  }

  // Curupira Ancião: Curupira velho e mais alto, barba e cabelo de fogo, bengala e pés para trás
  function drawCurupiraAnciao(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0, anda = andarDe(st, 4);
      sombra(0, 0, 24, 6);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 5);
      var pele = '#b0683a';
      for (var s = -1; s <= 1; s += 2) {
        var px0 = s * 6 + anda * s * 5;
        perna(s * 5, -34, px0, -5, pele, 5);
        elip(px0 + 7, -3, 11, 5, 0, F('#7a3a15'), CONT, 2); // pé virado para trás
      }
      // bengala de galho
      linha(-26, -2, -22 - Math.abs(come) * 4, -62, '#6a4a2a', 4);
      perna(-6, -56, -22 - Math.abs(come) * 4, -50, pele, 4.5);
      perna(7, -56, 14, -40, pele, 4.5);
      elip(0, -50, 15, 19, 0, F(pele), CONT, 3);
      // tanga de folhas
      for (var i = -3; i <= 3; i++) folha(i * 4.5, -38, i * 5.5, -24, i % 2 ? '#2f8f3a' : '#3fae4a', 0.5);
      var hy = -86;
      // cabelo de fogo
      var n = [5, 3, 1][est] || 1;
      for (var cc = 0; cc < n; cc++) chama(n === 1 ? -2 : -12 + cc * (24 / (n - 1)), hy - 8, 26 + (cc % 2) * 6, 11, t + cc, est === 2 || !!m);
      circ(-2, hy, 15, F(pele), CONT, 3);
      // barba de fogo (cai do queixo)
      if (!m) for (var b = 0; b < 3; b++) { ctx.save(); ctx.translate(-10 + b * 7, hy + 22); ctx.scale(1, -1); chama(0, 0, 16 - b * 2, 7, t + b * 2, est >= 2); ctx.restore(); }
      // rugas e sobrancelhas grossas brancas
      linha(-12, hy - 10, -4, hy - 11, '#f2efe6', 3); linha(0, hy - 11, 8, hy - 10, '#f2efe6', 3);
      if (m) { olho(-9, hy - 2, 4.5, 0, 0, true); olho(1, hy - 2, 4.5, 0, 0, true); }
      else { olho(-9, hy - 2, 5, -1, 0); olho(1, hy - 2, 5, -1, 0); }
      if (st.estado === 'comendo') elip(-5, hy + 8, 4, 2.5 + Math.abs(come) * 2, 0, '#5a1010', CONT, 2);
      else linha(-9, hy + 8, -1, hy + 8, CONT, 2.5);
      estrelinhasParalisado(st, hy - 34, t);
    });
  }

  /* ---------------- Coronel Asfalto e o Rolo-Compressor ---------------- */
  // Personagem inventado: baixinho, redondo, terno cinza-asfalto amassado, faixa laranja de candidato,
  // capacete amarelo de obra, óculos escuros enormes e sorriso de propaganda. Sem barba, sem bigode.
  function figuraCoronel(t, fala, furioso, semBerrante) {
    var pele = '#e8b48a';
    var bal = RM ? 0 : Math.sin(t * 3) * 1.5;
    // perninhas e sapatos
    for (var s = -1; s <= 1; s += 2) { perna(s * 9, -26, s * 10, -6, '#5a5f68', 6); elip(s * 11 - 3, -3, 10, 4.5, 0, F('#2a2a2e'), CONT, 2); }
    ctx.save(); ctx.translate(0, bal);
    // corpo redondo de terno
    elip(0, -52, 30, 30, 0, F('#6b7079'), escurecer('#6b7079'), 3);
    // camisa e gravata
    ctx.beginPath(); ctx.moveTo(-9, -80); ctx.lineTo(0, -58); ctx.lineTo(9, -80); ctx.closePath(); ctx.fillStyle = F('#f4f1ea'); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-3, -78); ctx.lineTo(3, -78); ctx.lineTo(4, -60); ctx.lineTo(0, -55); ctx.lineTo(-4, -60); ctx.closePath(); ctx.fillStyle = F('#5a5f68'); ctx.fill();
    // amassados do terno
    linha(-20, -40, -12, -36, 'rgba(40,40,45,0.45)', 2); linha(14, -34, 22, -40, 'rgba(40,40,45,0.45)', 2); linha(-24, -58, -18, -52, 'rgba(40,40,45,0.45)', 2);
    // faixa laranja de candidato (diagonal)
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, -52, 29, 29, 0, 0, TAU); ctx.clip();
    ctx.translate(0, -52); ctx.rotate(-0.6);
    ctx.fillStyle = F('#ff8a1e'); ctx.fillRect(-40, -8, 80, 16);
    ctx.fillStyle = '#fff'; ctx.fillRect(-40, -8, 80, 2); ctx.fillRect(-40, 6, 80, 2);
    texto('PREFEITO DO BRASIL INTEIRO', 0, 1, 4.6, '#fff', { fonte: FONTE, peso: '900' });
    ctx.restore();
    // braços: um acenando, o outro segurando o Berrante dourado
    var aceno = fala && !RM ? Math.sin(t * 7) * 0.4 : 0;
    ctx.save(); ctx.translate(24, -64); ctx.rotate(-1.2 + aceno);
    perna(0, 0, 22, 0, '#6b7079', 6); circ(26, 0, 6, F(pele), CONT, 2);
    ctx.restore();
    perna(-24, -62, -34, -44, '#6b7079', 6);
    if (!semBerrante) {
      // Berrante: chifre dourado com espiral pintada
      ctx.save(); ctx.translate(-36, -44); ctx.rotate(-0.5);
      ctx.beginPath(); ctx.moveTo(0, -4); ctx.quadraticCurveTo(-18, -10, -30, -22); ctx.lineTo(-24, -30); ctx.quadraticCurveTo(-12, -14, 4, 4); ctx.closePath();
      ctx.fillStyle = F('#f2c230'); ctx.fill(); ctx.strokeStyle = escurecer('#f2c230'); ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(-24, -24, 6, 0, TAU * 0.8); ctx.strokeStyle = '#b8781a'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.arc(-24, -24, 3, 0.5, TAU * 0.9); ctx.stroke();
      ctx.restore();
    }
    circ(-34, -44, 6, F(pele), CONT, 2);
    // cabeça
    var hy = -98;
    circ(0, hy, 20, F(pele), CONT, 3);
    elip(-20, hy + 2, 4, 6, 0, F(pele), CONT, 2); elip(20, hy + 2, 4, 6, 0, F(pele), CONT, 2);
    // capacete amarelo de obra
    ctx.beginPath(); ctx.arc(0, hy - 6, 21, Math.PI, 0); ctx.closePath(); ctx.fillStyle = F('#ffd23f'); ctx.fill(); ctx.strokeStyle = escurecer('#ffd23f'); ctx.lineWidth = 2.5; ctx.stroke();
    caixa(-26, hy - 8, 52, 6, 3, F('#f2b705'), escurecer('#f2b705'), 2);
    linha(0, hy - 26, 0, hy - 8, 'rgba(160,110,0,0.5)', 3);
    // óculos escuros enormes
    caixa(-19, hy - 4, 17, 13, 5, '#1d1f24', CONT, 2); caixa(2, hy - 4, 17, 13, 5, '#1d1f24', CONT, 2);
    linha(-2, hy, 2, hy, CONT, 2.5);
    linha(-16, hy - 1, -10, hy + 5, 'rgba(255,255,255,0.45)', 2); linha(5, hy - 1, 11, hy + 5, 'rgba(255,255,255,0.45)', 2);
    if (furioso) { sobrancelha(-18, hy - 9, -4, hy - 5); sobrancelha(18, hy - 9, 4, hy - 5); }
    // sorriso de propaganda (a única boca): dentes à mostra e um brilho no dente
    var abre = fala ? (RM ? 1 : 0.6 + 0.4 * Math.abs(Math.sin(t * 12))) : 0.6;
    ctx.beginPath(); ctx.moveTo(-12, hy + 11); ctx.quadraticCurveTo(0, hy + 11 + 12 * abre, 12, hy + 11); ctx.closePath();
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.2; ctx.stroke();
    for (var d = -1; d <= 1; d++) linha(d * 4, hy + 11, d * 4, hy + 15, 'rgba(0,0,0,0.25)', 1);
    if (!furioso) estrela(7, hy + 13, 4.5, '#fffbe0');
    ctx.restore();
  }
  // a figura guardada em 4 quadros (falando ou não, furioso ou não): nada de vetor por quadro
  var telasCoronel = {};
  function telaCoronel(fala, furioso, semBerrante, k) {
    var q = fala && !RM ? Math.floor(ui.tempo * 8) % 2 : 0;
    var chave = (fala ? 'f' + q : 'p') + (furioso ? 'F' : '') + (semBerrante ? 'S' : '') + '@' + k;
    if (telasCoronel[chave]) return telasCoronel[chave];
    return (telasCoronel[chave] = telaFora(110, 150, k, function () {
      pintar(ctx, 55, 142, function () { figuraCoronel(q * 0.35, fala, furioso, semBerrante); });
    }));
  }
  function desenharFiguraCoronel(x, y, s, fala, furioso, semBerrante) {
    var k = Math.min(2, Math.max(1, escalaReal() * s));
    var tc = telaCoronel(fala, furioso, semBerrante, k);
    ctx.drawImage(tc, x - 55 * s, y - 142 * s, 110 * s, 150 * s);
  }
  // Rolo-Compressor gigante (cinza e laranja), virado para a esquerda; o tambor é o rolo da frente
  function desenhoDoRolo(alt) {
    var w = 230, h = alt;
    // chassi
    caixa(30, -h * 0.62, 190, h * 0.48, 16, F('#7d828b'), escurecer('#7d828b'), 4);
    caixa(30, -h * 0.62, 190, 18, 8, F('#ff8a1e'), escurecer('#ff8a1e'), 3);
    for (var f = 0; f < 6; f++) { ctx.beginPath(); ctx.moveTo(40 + f * 30, -h * 0.2); ctx.lineTo(56 + f * 30, -h * 0.2); ctx.lineTo(48 + f * 30, -h * 0.14); ctx.closePath(); ctx.fillStyle = f % 2 ? '#1d1f24' : '#ffd23f'; ctx.fill(); }
    // placa "OBRA DO CORONEL"
    caixa(70, -h * 0.5, 120, 34, 6, '#fff3dc', CONT, 3);
    texto('OBRA DO', 130, -h * 0.5 + 11, 11, '#3a3d44', { fonte: FONTE, peso: '900' });
    texto('CORONEL', 130, -h * 0.5 + 25, 15, '#e8661a', { fonte: FONTE, peso: '900' });
    // cabine
    caixa(110, -h * 0.98, 96, h * 0.38, 12, F('#8a8f98'), escurecer('#8a8f98'), 4);
    caixa(104, -h * 1.0, 108, 14, 6, F('#ff8a1e'), escurecer('#ff8a1e'), 3);
    caixa(120, -h * 0.92, 76, h * 0.24, 8, '#bfe3f2', 'rgba(40,60,70,0.6)', 2);
    // chaminé
    caixa(196, -h * 1.12, 14, h * 0.2, 4, F('#4a4d55'), escurecer('#4a4d55'), 2.5);
    // roda de trás
    circ(190, -h * 0.12, h * 0.12, F('#2a2c31'), CONT, 3); circ(190, -h * 0.12, h * 0.05, '#ffd23f', CONT, 2);
    // cones na lateral
    for (var cn = 0; cn < 2; cn++) cone(54 + cn * 28, -h * 0.16, 0.7);
  }
  function cone(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-2, -26); ctx.lineTo(2, -26); ctx.lineTo(8, 0); ctx.closePath();
    ctx.fillStyle = '#ff7a1a'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(-5, -14, 10, 4);
    caixa(-12, -2, 24, 4, 2, '#ff7a1a', CONT, 1.5);
    ctx.restore();
  }
  var telaRolo = null;
  function rolo(alt, k) {
    var chave = alt + '@' + k;
    if (telaRolo && telaRolo.chave === chave) return telaRolo;
    telaRolo = telaFora(260, alt * 1.25, k, function () { pintar(ctx, 10, alt * 1.25 - 4, function () { desenhoDoRolo(alt); }); });
    telaRolo.chave = chave;
    return telaRolo;
  }
  // desenho completo do chefão (no jogo, no almanaque e na galeria)
  function drawCoronel(c, x, y, t, st) {
    var antes = ctx; ctx = c;
    ctx.save(); ctx.translate(x, y);
    var alt = (st.altLinha || 115) * 2.2;
    var m = st.morte || 0;
    if (m) { ctx.translate(m * 260, m * 30); ctx.rotate(m * 0.1); ctx.globalAlpha *= Math.max(0, 1 - m * 0.4); }
    // avanço do Rolo para a frente (2 colunas e volta)
    var av = st.avancoT > 0 ? Math.sin((1 - st.avancoT / 1.6) * Math.PI) : 0;
    ctx.translate(-av * 220, 0);
    elip(110, -4, 130, 16, 0, 'rgba(20,30,10,0.22)');
    // fumaça preta quando está furioso (círculos simples, sem desfoque)
    if (st.furiosa && !RM) for (var fu = 0; fu < 4; fu++) {
      var kk = (t * 0.8 + fu / 4) % 1;
      circ(206 - kk * 20, -alt * 1.12 - kk * 70, 8 + kk * 14, 'rgba(30,30,34,' + (0.6 * (1 - kk)).toFixed(3) + ')');
    }
    var kf = escalaReal();
    var tr = rolo(alt, kf);
    ctx.drawImage(tr, -10, -alt * 1.25 + 4, 260, alt * 1.25);
    // tambor do rolo (gira)
    var rT = alt * 0.24;
    circ(10, -rT, rT, '#5a5f68', CONT, 4);
    var gir = RM ? 0 : (st.avancoT > 0 ? t * 9 : t * 0.6);
    for (var r = 0; r < 4; r++) { var a = gir + r * Math.PI / 4; linha(10 + Math.cos(a) * rT * 0.9, -rT + Math.sin(a) * rT * 0.9, 10 - Math.cos(a) * rT * 0.9, -rT - Math.sin(a) * rT * 0.9, 'rgba(255,255,255,0.18)', 3); }
    circ(10, -rT, rT * 0.28, '#ff8a1e', CONT, 2.5);
    linha(10, -rT, 40, -alt * 0.42, '#4a4d55', 7);
    // o Coronel: na cabine, ou no palanque durante o discurso (a cabine fica aberta)
    var disc = st.discursoT > 0;
    if (disc) {
      // palanque na frente do rolo
      caixa(-90, -86, 74, 86, 6, '#c48a4a', escurecer('#c48a4a'), 3);
      caixa(-96, -92, 86, 10, 4, '#ff8a1e', CONT, 2.5);
      texto('VOTE 00', -53, -50, 16, '#fff', { fonte: FONTE, peso: '900', contorno: '#3a3d44', lw: 4 });
      desenharFiguraCoronel(-53, -88, 0.9, true, st.furiosa, st.semBerrante);
      // microfone
      linha(-30, -92, -38, -112, '#3a3d44', 3); circ(-38, -114, 4, '#1d1f24');
    } else {
      desenharFiguraCoronel(166, -alt * 0.66, 0.78, st.atacando > 0 || st.falando, st.furiosa, st.semBerrante);
      // vidro da frente por cima dele
      caixa(118, -alt * 0.66 + 8, 80, 12, 4, '#8a8f98', escurecer('#8a8f98'), 2);
    }
    if (st.paralisado > 0) for (var p = 0; p < 3; p++) { var ap = (RM ? 0 : t * 4) + p * TAU / 3; estrela(160 + Math.cos(ap) * 24, -alt * 1.05 + Math.sin(ap) * 8, 7, '#fff36b'); }
    ctx.restore();
    ctx = antes;
  }

  /* ================= CENÁRIO DA FLORESTA (desenhado uma vez no fundo) ================= */
  function arvoreDoFundo(x, w, cor) {
    // tronco gigante que some na copa, com sapopemas (raízes-parede) na base
    ctx.fillStyle = cor; ctx.fillRect(x - w / 2, -10, w, GY + 14);
    linha(x - w * 0.18, 10, x - w * 0.12, GY - 6, 'rgba(0,0,0,0.12)', 3);
    for (var s = -1; s <= 1; s += 2) {
      ctx.beginPath(); ctx.moveTo(x + s * w * 0.3, GY - 40); ctx.quadraticCurveTo(x + s * w * 0.6, GY - 6, x + s * w * 1.3, GY + 4); ctx.lineTo(x + s * w * 0.3, GY + 4); ctx.closePath();
      ctx.fillStyle = cor; ctx.fill();
    }
  }
  function folhaGrande(x, y, s, rot, cor) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(30, -26, 70, 0); ctx.quadraticCurveTo(30, 26, 0, 0); ctx.closePath();
    ctx.fillStyle = cor; ctx.fill(); ctx.strokeStyle = escurecer(cor); ctx.lineWidth = 2; ctx.stroke();
    linha(4, 0, 64, 0, escurecer(cor), 1.5);
    ctx.restore();
  }
  function casaDeMadeira(x, y, w, h) {
    // casinha de madeira do vizinho na beira da mata (à esquerda, onde as lendas querem chegar)
    caixa(x, y, w, h, 4, '#a7713f', CONT, 3);
    for (var i = 1; i < 6; i++) linha(x + 3, y + i * h / 6, x + w - 3, y + i * h / 6, 'rgba(70,40,15,0.45)', 2);
    ctx.beginPath(); ctx.moveTo(x - 16, y + 6); ctx.lineTo(x + w / 2, y - h * 0.32); ctx.lineTo(x + w + 16, y + 6); ctx.closePath();
    ctx.fillStyle = '#d8b25a'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
    for (var p = 0; p < 7; p++) linha(x - 8 + p * (w + 16) / 7, y + 2, x + w / 2, y - h * 0.3, 'rgba(120,80,20,0.35)', 1.5);
    caixa(x + w * 0.3, y + h * 0.5, w * 0.4, h * 0.5, 3, '#6b3f1f', CONT, 2.5);
    circ(x + w * 0.62, y + h * 0.76, 2.5, '#ffd23f');
    caixa(x + w * 0.2, y + h * 0.14, w * 0.6, h * 0.22, 3, '#ffe9a8', CONT, 2.5);
    linha(x + w * 0.5, y + h * 0.14, x + w * 0.5, y + h * 0.36, CONT, 2);
  }
  // obras do Coronel à direita: crescem a cada fase (mais cones, placa, monte de asfalto)
  function obrasDoCoronel(fase) {
    var xf = GX + CW * L.COLUNAS;
    var n = Math.min(8, 2 + Math.ceil(fase / 1.5));
    for (var i = 0; i < n; i++) cone(W - 16 - i * 22, GY - 2, 0.8 - (i % 2) * 0.1);
    if (fase >= 2) {
      // monte de asfalto quente
      ctx.beginPath(); ctx.moveTo(xf - 340, GY + 2); ctx.quadraticCurveTo(xf - 280, GY - 40 - fase * 2, xf - 210, GY + 2); ctx.closePath();
      ctx.fillStyle = '#34373e'; ctx.fill(); ctx.strokeStyle = '#1d1f24'; ctx.lineWidth = 2.5; ctx.stroke();
      for (var f = 0; f < 3; f++) linha(xf - 296 + f * 16, GY - 30 - fase * 2, xf - 292 + f * 16, GY - 46 - fase * 2, 'rgba(255,255,255,0.35)', 2);
    }
    // placa da obra
    var py = GY - 70;
    linha(xf - 530, py + 10, xf - 530, GY, '#6b3f1f', 5); linha(xf - 420, py + 10, xf - 420, GY, '#6b3f1f', 5);
    caixa(xf - 560, py - 30, 170, 54, 6, '#fff3dc', CONT, 3);
    caixa(xf - 560, py - 30, 170, 14, 4, '#ff8a1e', CONT, 2);
    texto('OBRA DO CORONEL', xf - 475, py - 23, 10, '#fff', { fonte: FONTE, peso: '900' });
    texto(fase >= 9 ? 'SHOPPING DA MATA' : (fase >= 5 ? 'ESTACIONAMENTO' : 'ASFALTO PRA TODOS'), xf - 475, py + 2, 13, '#3a3d44', { fonte: FONTE, peso: '900' });
    texto('Prazo: nunca', xf - 475, py + 17, 10, '#e8661a', { fonte: FONTE, peso: '800' });
    if (fase >= 4) {
      // cavalete listrado
      caixa(xf - 190, GY - 30, 60, 12, 2, '#fff', CONT, 2);
      for (var c = 0; c < 4; c++) caixa(xf - 188 + c * 15, GY - 30, 7, 12, 0, '#ff8a1e');
      linha(xf - 184, GY - 18, xf - 190, GY, CONT, 3); linha(xf - 136, GY - 18, xf - 130, GY, CONT, 3);
    }
  }
  function fundoFloresta(estado) {
    var xFim = GX + CW * L.COLUNAS, fase = estado.fase || 1;
    // céu quase sumido debaixo da copa fechada
    ctx.fillStyle = gradL(0, 0, 0, GY, ['#2c6a38', '#3f8a46']); ctx.fillRect(0, 0, W, GY);
    var cores = ['#5a3d22', '#6b4a2a', '#4e3520'];
    for (var i = 0; i < 8; i++) arvoreDoFundo(70 + i * 150 + pseudo(i + 300) * 50, 30 + pseudo(i + 310) * 30, cores[i % 3]);
    // copa: folhas grandes e escuras
    for (var f = 0; f < 46; f++) {
      var fx = pseudo(f + 400) * (W + 80) - 40, fy = pseudo(f + 450) * 46 - 14;
      elip(fx, fy, 50 + pseudo(f + 470) * 40, 22 + pseudo(f + 480) * 14, pseudo(f + 490) - 0.5, f % 3 ? '#2f7a3a' : '#25632f');
    }
    // cipós pendurados
    for (var cp = 0; cp < 7; cp++) {
      var cx = 120 + cp * 160 + pseudo(cp + 520) * 60, ch = 40 + pseudo(cp + 530) * 50;
      ctx.beginPath(); ctx.moveTo(cx, 0); ctx.quadraticCurveTo(cx + 18, ch / 2, cx - 6, ch);
      ctx.strokeStyle = '#3d6b25'; ctx.lineWidth = 3; ctx.stroke();
      folhaGrande(cx - 6, ch, 0.2, 1.2, '#4c9a3a');
    }
    obrasDoCoronel(fase);
    // beira esquerda: chão de terra e a casa de madeira
    ctx.fillStyle = '#7a5530'; ctx.fillRect(0, GY - 2, GX, H);
    casaDeMadeira(14, GY + CH * 1.4, GX - 34, CH * 1.6);
    for (var l = 0; l < NLIN; l++) {
      var y = GY + l * CH;
      for (var col = 0; col < L.COLUNAS; col++) {
        ctx.fillStyle = (col + l) % 2 ? '#4f8f3c' : '#478434';
        ctx.fillRect(GX + col * CW, y, CW, CH);
      }
      // folhas secas e samambaias no chão
      for (var g = 0; g < 34; g++) {
        var gx = GX + pseudo(l * 100 + g) * CW * 9, gy = y + 8 + pseudo(l * 100 + g + 50) * (CH - 16);
        elip(gx, gy, 4 + pseudo(g + l * 7) * 3, 2, pseudo(g) * 3, g % 4 ? 'rgba(120,80,30,0.35)' : 'rgba(210,170,80,0.35)');
      }
      for (var sm = 0; sm < 4; sm++) {
        var sx = GX + 30 + pseudo(l * 31 + sm) * CW * 8.6, sy = y + 20 + pseudo(l * 13 + sm) * (CH - 36);
        for (var fo = -2; fo <= 2; fo++) linha(sx, sy, sx + fo * 7, sy - 14 + Math.abs(fo) * 3, '#2f6e2a', 2.5);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(GX, y + CH - 3, CW * 9, 3);
    }
    // a mata continua à direita
    ctx.fillStyle = '#3f7a34'; ctx.fillRect(xFim, GY, W - xFim, H - GY);
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(xFim, GY, 4, H - GY);
    var yb = GY + CH * NLIN;
    if (yb < H) { ctx.fillStyle = '#5a3d22'; ctx.fillRect(0, yb, W, H - yb); }
    // raios de sol furando a copa (já prontos no fundo; nada de luz recalculada por quadro)
    for (var r = 0; r < 5; r++) {
      var rx = 260 + r * 210 + pseudo(r + 600) * 60;
      ctx.beginPath(); ctx.moveTo(rx, 0); ctx.lineTo(rx + 40, 0); ctx.lineTo(rx - 60, H); ctx.lineTo(rx - 150, H); ctx.closePath();
      ctx.fillStyle = 'rgba(255,248,190,0.07)'; ctx.fill();
    }
    // folhas gigantes nos cantos
    folhaGrande(-10, GY + 4, 1.3, -0.3, '#3c8c3a');
    folhaGrande(W + 10, GY + 10, 1.2, Math.PI + 0.3, '#3c8c3a');
  }

  /* ================= CHÃO DO JOGO: asfalto, látex, avisos ================= */
  var telaAsfalto = null;
  function casaDeAsfalto(x, y, l, c) {
    caixa(x + 2, y + 3, CW - 4, CH - 6, 6, '#3c3f46', '#25272c', 2.5);
    for (var p = 0; p < 10; p++) circ(x + 8 + pseudo(l * 50 + c * 7 + p) * (CW - 16), y + 8 + pseudo(l * 60 + c * 3 + p) * (CH - 16), 1.4, p % 2 ? '#5a5e66' : '#2a2c31');
    for (var d = 0; d < 3; d++) caixa(x + 12 + d * 34, y + CH / 2 - 3, 20, 6, 2, '#f2c230');
    linha(x + 14, y + 14, x + 26, y + 22, 'rgba(0,0,0,0.3)', 1.5);
  }
  function desenharAsfalto(e) {
    var k = escalaReal();
    if (!telaAsfalto || telaAsfalto.versao !== e.asfaltoVersao || telaAsfalto.kf !== k || telaAsfalto.dono !== e) {
      telaAsfalto = telaFora(CW * L.COLUNAS, CH * NLIN, k, function () {
        for (var l = 0; l < NLIN; l++) for (var c = 0; c < L.COLUNAS; c++) if (L.asfaltoEm(e, l, c)) casaDeAsfalto(c * CW, l * CH, l, c);
      });
      telaAsfalto.versao = e.asfaltoVersao; telaAsfalto.dono = e;
    }
    ctx.drawImage(telaAsfalto, GX, GY, CW * L.COLUNAS, CH * NLIN);
  }
  function desenharChaoFloresta(e, t) {
    desenharAsfalto(e);
    var i;
    // poças de látex da Seringueira
    for (i = 0; i < e.pocas.length; i++) {
      var pc = e.pocas[i], cx = px(pc.col + 0.5), cy = pyPe(pc.linha) - 6, k = 1 - pc.usos / (L.LATEX_USOS + 1);
      elip(cx, cy, 38 * k, 12 * k, 0, '#f7f4e6', '#cfc8a8', 2);
      elip(cx - 10 * k, cy - 3, 10 * k, 3 * k, 0, '#ffffff');
    }
    // aviso do Rolo de obra: casas piscando com cone
    var ro = e.roloObra;
    if (ro && ro.aviso) {
      var pisca = RM ? 0.5 : 0.5 + 0.5 * Math.sin(t * 10);
      for (i = 0; i < ro.aviso.casas.length; i++) {
        var cs = ro.aviso.casas[i];
        caixa(GX + cs.col * CW + 4, GY + cs.linha * CH + 4, CW - 8, CH - 8, 8, 'rgba(255,138,30,' + (0.18 + 0.22 * pisca).toFixed(3) + ')', '#ff8a1e', 3);
        cone(px(cs.col + 0.5), GY + cs.linha * CH + CH * 0.6, 0.9);
      }
    }
    // Coronel avisando: a frente do Rolo pisca em vermelho antes de avançar
    for (i = 0; i < e.inimigos.length; i++) {
      var k2 = e.inimigos[i];
      if (k2.tipo !== 'coronel' || !k2.aviso || k2.aviso.tipo !== 'roloFrente') continue;
      var pz = RM ? 0.5 : 0.5 + 0.5 * Math.sin(t * 14);
      ctx.fillStyle = 'rgba(230,57,70,' + (0.15 + 0.25 * pz).toFixed(3) + ')';
      ctx.fillRect(GX + 5 * CW, GY + k2.linha * CH, CW * 2, CH * 3);
      for (var st = 0; st < 3; st++) texto('!', GX + 6 * CW, GY + (k2.linha + st + 0.5) * CH, 44, '#fff', { contorno: '#a01020', lw: 8 });
    }
  }

  /* ================= POR CIMA DO JOGO: chuva, Rolo de obra, balão do Coronel ================= */
  // chuva: 2 camadas de gotas em posições fixas que só deslizam (um traço só por camada,
  // sem imagem de tela cheia por cima: compor camadas inteiras era o que pesava)
  var GOTAS = 55;
  function desenharChuva(e, t) {
    var ch = e.chuva;
    if (!ch) return;
    var k = Math.min(1, (e.tempo - ch.mudou) / 1);
    var nivel = ch.ativa ? k : 1 - k;
    if (nivel <= 0) return;
    var tt = RM ? 0 : t;
    for (var n = 0; n < 2; n++) {
      var vel = n ? 900 : 600, c = n ? 30 : 20, alt = H + 60;
      ctx.beginPath();
      for (var i = 0; i < GOTAS; i++) {
        var y = (pseudo(i * 5 + n * 31) * alt + tt * vel) % alt - 30;
        var x = (pseudo(i * 3 + n * 97) * (W + 200) - (y + 30) * 0.25 + W + 200) % (W + 200) - 100;
        ctx.moveTo(x, y); ctx.lineTo(x - c * 0.25, y + c);
      }
      ctx.strokeStyle = n ? 'rgba(220,240,255,' + (0.55 * nivel).toFixed(3) + ')' : 'rgba(200,225,250,' + (0.4 * nivel).toFixed(3) + ')';
      ctx.lineWidth = n ? 2.2 : 1.5; ctx.lineCap = 'butt'; ctx.stroke();
    }
  }
  function desenharPorCimaFloresta(e, t) {
    desenharChuva(e, t);
    // Rolo de obra passando lá no fundo depois de asfaltar
    var ro = e.roloObra;
    if (ro && e.tempo - ro.passou < 2.2) {
      var kr = (e.tempo - ro.passou) / 2.2;
      var tr = rolo(90, 1);
      ctx.save(); ctx.globalAlpha = Math.min(1, (1 - kr) * 3);
      ctx.drawImage(tr, W + 40 - kr * (W + 380), GY - 112, 260 * 0.85, 112 * 0.85);
      ctx.restore();
    }
    // balão do Coronel antes de cada ataque
    for (var i = 0; i < e.inimigos.length; i++) {
      var k = e.inimigos[i];
      if (k.tipo !== 'coronel' || !k.aviso || k.estado === 'morrendo') continue;
      var rot = { santinhos: 'SANTINHOS!', carroDeSom: 'CARRO DE SOM!', roloFrente: 'LÁ VAI O ROLO!', asfaltoQuente: 'ASFALTO QUENTE!', discurso: 'DISCURSO!' }[k.aviso.tipo];
      var bx = px(k.x) + 60, by = pyPe(k.linha + 2) - CH * 2.6;
      var pulo = RM ? 1 : 1 + Math.sin(t * 12) * 0.05;
      ctx.save(); ctx.translate(bx, by); ctx.scale(pulo, pulo);
      caixa(-110, -26, 220, 48, 14, '#fff3dc', CONT, 3);
      ctx.beginPath(); ctx.moveTo(-10, 20); ctx.lineTo(0, 40); ctx.lineTo(12, 20); ctx.closePath(); ctx.fillStyle = '#fff3dc'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillRect(-11, 16, 24, 6);
      texto(rot, 0, -2, 24, '#e8661a', { fonte: FONTE, peso: '900' });
      // barrinha do tempo que falta
      caixa(-90, 12, 180, 5, 2, 'rgba(0,0,0,0.15)');
      caixa(-90, 12, 180 * Math.max(0, k.aviso.t / k.aviso.total), 5, 2, '#e8661a');
      ctx.restore();
    }
  }
  // ouriço da Castanheira em arco e lasca vermelha do Pau-Brasil
  function desenharOurico(pr, t) {
    var x = px(pr.x), chao = pyPe(pr.linha);
    var y = chao - 60 * ESC_G - pr.altura * 150;
    elip(x, chao - 2, 8, 3, 0, 'rgba(0,0,0,0.2)');
    ctx.save(); ctx.translate(x, y); ctx.rotate(RM ? 0 : t * 8);
    for (var e = 0; e < 10; e++) { var a = e * TAU / 10; linha(Math.cos(a) * 9, Math.sin(a) * 9, Math.cos(a) * 13, Math.sin(a) * 13, '#5a3415', 2); }
    circ(0, 0, 10, '#8a5a2e', CONT, 2);
    circ(-3, -3, 2.5, 'rgba(255,255,255,0.35)');
    ctx.restore();
  }
  function desenharLasca(x, y) {
    ctx.save(); ctx.translate(x, y);
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-4, -5); ctx.lineTo(-16, -3); ctx.lineTo(-12, 0); ctx.lineTo(-16, 4); ctx.lineTo(-4, 5); ctx.closePath();
    ctx.fillStyle = '#c8321e'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
    linha(-8, -1, 8, 0, '#ff8a6a', 1.5);
    ctx.restore();
  }
  // efeitos em cima das plantas: santinho colado, cipó da Fulozinha, susto do Pé de Garrafa
  function efeitosDaPlanta(p, x, y, t) {
    var alt = alturaDaPlanta(p.tipo);
    if (p.cipo > 0) {
      for (var v = 0; v < 3; v++) {
        var yy = y - 10 + alt * (0.2 + v * 0.22);
        ctx.beginPath(); ctx.moveTo(x - 30, yy + 8); ctx.quadraticCurveTo(x, yy - 10, x + 30, yy + 4);
        ctx.strokeStyle = '#2f6e2a'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
        ctx.strokeStyle = '#5aa63e'; ctx.lineWidth = 2; ctx.stroke();
        folhaGrande(x + 26, yy + 2, 0.16, -0.4, '#5aa63e');
      }
    }
    if (p.santinho > 0) {
      ctx.save(); ctx.translate(x + 4, y + alt * 0.55); ctx.rotate(-0.18 + (RM ? 0 : Math.sin(t * 3 + p.id) * 0.05));
      caixa(-22, -15, 44, 30, 3, '#fff3dc', CONT, 2);
      caixa(-22, -15, 44, 9, 2, '#ff8a1e');
      texto('VOTE 00', 0, 3, 11, '#3a3d44', { fonte: FONTE, peso: '900' });
      ctx.restore();
    }
    if (p.susto > 0) {
      var pul = RM ? 0 : Math.abs(Math.sin(t * 10)) * 4;
      texto('!', x + 26, y + alt - 4 - pul, 34, '#ffe14d', { contorno: '#a01020', lw: 6 });
      gotaSuor(x - 24, y + alt * 0.6, 1.2);
    }
  }

  /* ================= ÁUDIO DO CORONEL (balão de aplicativo de conversa) ================= */
  function fotoCoronel(x, y, r) {
    circ(x, y, r, '#ffe9a8', CONT, 3);
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 2, 0, TAU); ctx.clip();
    desenharFiguraCoronel(x, y + 100 * r / 26, r / 26, false, false, false);
    ctx.restore();
  }
  // fala = { texto, duracao }; progresso de 0 a 1 (quanto do áudio já "tocou")
  function desenharAudio(fala, progresso, t, dica) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, 0, W, H);
    var x0 = W / 2 - 330, y0 = 90, w = 660, h = 520;
    caixa(x0, y0 + 8, w, h, 26, 'rgba(0,0,0,0.3)');
    caixa(x0, y0, w, h, 26, '#e9e2d4', CONT, 4);
    // cabeçalho da conversa
    caixa(x0, y0, w, 86, 26, '#2e7d5b', CONT, 4);
    ctx.fillStyle = '#2e7d5b'; ctx.fillRect(x0 + 4, y0 + 50, w - 8, 34);
    fotoCoronel(x0 + 56, y0 + 43, 30);
    texto('Coronel Asfalto', x0 + 100, y0 + 32, 28, '#fff', { fonte: FONTE, peso: '900', alinhar: 'left' });
    texto(progresso < 1 ? 'gravando áudio...' : 'online', x0 + 100, y0 + 62, 18, '#cdeedd', { fonte: FONTE, peso: '700', alinhar: 'left' });
    // bolha do áudio
    var bx = x0 + 40, by = y0 + 120, bw = w - 80, bh = 104;
    caixa(bx, by, bw, bh, 18, '#ffffff', 'rgba(0,0,0,0.25)', 2);
    fotoCoronel(bx + 50, by + 52, 34);
    // botão de tocar
    circ(bx + 120, by + 52, 22, '#2e7d5b');
    ctx.beginPath(); ctx.moveTo(bx + 113, by + 40); ctx.lineTo(bx + 131, by + 52); ctx.lineTo(bx + 113, by + 64); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill();
    // ondinha do som (a parte já tocada fica verde)
    var n = 34, wx = bx + 156, ww = bw - 220;
    for (var i = 0; i < n; i++) {
      var hh = 8 + pseudo(i * 7 + 3) * 30 * (RM ? 1 : 0.7 + 0.3 * Math.abs(Math.sin(t * 6 + i)));
      var cx = wx + i * ww / n;
      caixa(cx, by + 52 - hh / 2, ww / n - 3, hh, 2, i / n < progresso ? '#2e7d5b' : '#b9c4bd');
    }
    texto(fala.duracao, bx + bw - 30, by + bh - 18, 18, '#6a7a70', { fonte: FONTE, peso: '800', alinhar: 'right' });
    // legenda (o que ele está dizendo)
    var fonte = '800 25px ' + FONTE;
    var linhas = quebrarTexto(fala.texto, w - 90, fonte);
    var vis = Math.floor(fala.texto.length * Math.min(1, progresso));
    var resto = vis;
    ctx.font = fonte; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = '#2b1a10';
    for (var li = 0; li < linhas.length && resto > 0; li++) {
      ctx.fillText(linhas[li].slice(0, resto), x0 + 45, by + bh + 30 + li * 34);
      resto -= linhas[li].length + 1;
    }
    if (dica && (RM || Math.sin(t * 6) > -0.3)) texto(dica, x0 + w - 30, y0 + h - 26, 18, '#2e7d5b', { fonte: FONTE, peso: '900', alinhar: 'right' });
  }

  /* ================= CENA FINAL E CRÉDITOS ================= */
  var AUTOR = 'lukixinin';
  var telaClareira = null;
  function clareira() {
    var k = escalaReal();
    if (telaClareira && telaClareira.kf === k) return telaClareira;
    telaClareira = telaFora(W, H, k, function () {
      ctx.fillStyle = gradL(0, 0, 0, H, ['#9fe0ff', '#d8f6c8']); ctx.fillRect(0, 0, W, H);
      for (var i = 0; i < 9; i++) arvoreDoFundo(40 + i * 140, 34 + pseudo(i + 700) * 26, ['#6b4a2a', '#5a3d22'][i % 2]);
      for (var f = 0; f < 40; f++) elip(pseudo(f + 720) * W, pseudo(f + 740) * 70 - 10, 60 + pseudo(f + 760) * 40, 28, 0, f % 2 ? '#3f8a46' : '#2f7a3a');
      ctx.fillStyle = '#5fae46'; ctx.fillRect(0, 430, W, H - 430);
      for (var g = 0; g < 120; g++) { var gx = pseudo(g + 800) * W, gy = 440 + pseudo(g + 900) * 250; linha(gx, gy, gx + 2, gy - 8, 'rgba(30,90,20,0.4)', 2); }
      for (var r = 0; r < 4; r++) { var rx = 200 + r * 280; ctx.beginPath(); ctx.moveTo(rx, 0); ctx.lineTo(rx + 60, 0); ctx.lineTo(rx - 40, H); ctx.lineTo(rx - 160, H); ctx.closePath(); ctx.fillStyle = 'rgba(255,250,200,0.12)'; ctx.fill(); }
    });
    return telaClareira;
  }
  function balaoFinal(x, y, w, txt, quem) {
    var fonte = '800 24px ' + FONTE;
    var linhas = quebrarTexto(txt, w - 40, fonte), h = linhas.length * 32 + 34;
    caixa(x, y + 6, w, h, 18, 'rgba(0,0,0,0.25)');
    caixa(x, y, w, h, 18, '#fffaf0', CONT, 4);
    caixa(x + 20, y - 20, 200, 36, 10, '#1e9b4b', CONT, 3);
    texto(quem, x + 120, y - 2, 22, '#ffe14d', { contorno: '#0d4a22', lw: 5 });
    for (var i = 0; i < linhas.length; i++) texto(linhas[i], x + 22, y + 32 + i * 32, 24, '#2b1a10', { fonte: FONTE, peso: '800', alinhar: 'left' });
  }
  function cuscuz(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    elip(0, 0, 34, 10, 0, '#c9c9cf', CONT, 3);
    ctx.beginPath(); ctx.arc(0, -2, 28, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
    for (var i = 0; i < 8; i++) circ(-18 + pseudo(i + 40) * 36, -8 - pseudo(i + 50) * 16, 2, '#f2b705');
    if (!RM) for (var v = 0; v < 3; v++) { var kv = (ui.tempo * 0.6 + v / 3) % 1; ctx.globalAlpha = 1 - kv; linha(-10 + v * 10, -34 - kv * 30, -6 + v * 10, -44 - kv * 30, '#ffffff', 3); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  // lendas de todos os capítulos na festa (sem feitiço)
  var FESTA_LENDAS = ['curupira', 'saci', 'boiBumba', 'mula', 'iara', 'boto', 'caipora', 'matinta', 'anhanga', 'fulozinha', 'curupiraAnciao', 'peDeGarrafa'];
  var FESTA_PLANTAS = ['samauma', 'castanheira', 'seringueira', 'jatoba', 'pauBrasil', 'acai', 'ipe', 'vitoria'];
  function abrirFinal() {
    irPara('final');
    ui.final = { etapa: 0, desde: ui.tempo };
    Som.tocar('vitoria');
  }
  function avancarFinal() {
    var f = ui.final;
    if (!f) return;
    if (f.etapa < 3) { f.etapa++; f.desde = ui.tempo; Som.tocar(f.etapa === 3 ? 'festa' : 'clique'); return; }
    var dur = ui.tempo - f.desde;
    if (dur < CREDITOS_FIM) { f.desde = ui.tempo - CREDITOS_FIM; return; }
    ui.final = null;
    ui.cap = 4;
    irPara('capitulos');
  }
  var CREDITOS_INICIO = 2.5, CREDITOS_DURA = 13, CREDITOS_FIM = CREDITOS_INICIO + CREDITOS_DURA;
  function desenharFinal(t) {
    var f = ui.final;
    if (!f) { irPara('capitulos'); return; }
    var dt = ui.tempo - f.desde;
    ctx.drawImage(clareira(), 0, 0, W, H);
    registrar(0, 0, W, H, avancarFinal, { semSom: true });
    var i;
    if (f.etapa < 3) {
      // plantinhas em volta
      for (i = 0; i < 5; i++) { ctx.save(); ctx.translate(720 + i * 100, 560 + (i % 2) * 40); ctx.scale(0.9, 0.9); desenharPlantaIcone(FESTA_PLANTAS[i], t + i); ctx.restore(); }
      // o Curupira, acordado
      ctx.save(); ctx.translate(f.etapa === 0 ? 360 : 560, 590); ctx.scale(1.5, 1.5); desenharLendaIcone('curupira', t, { estado: 'parado' }); ctx.restore();
    }
    if (f.etapa === 0) {
      balaoFinal(470, 130, 640, FALAS.floresta.final.curupira, 'Curupira');
    } else if (f.etapa === 1 || f.etapa === 2) {
      // SamuLouco chegando com o cuscuz
      var ent = RM ? 1 : Math.min(1, dt * 1.6);
      var sx = -200 + 360 * (f.etapa === 2 ? 1 : ent);
      ctx.save(); ctx.translate(sx, H - 10); ctx.scale(1.35, 1.35); desenharSamuLouco(t, f.etapa === 1 && dt < 3); ctx.restore();
      cuscuz(sx + 110, H - 230, 1.3);
      if (f.etapa === 1) balaoFinal(470, 130, 640, FALAS.floresta.final.samu, 'SamuLouco');
      else desenharAudio(FALAS.floresta.final.audio, Math.min(1, dt / 4), t, 'Toque para continuar ▶');
    } else {
      // FESTA NA FLORESTA: bandeirinhas, lendas de todos os capítulos e as plantas dançando
      bandeirinhas(-20, W / 2, 40, 22, t, 14);
      bandeirinhas(W / 2, W + 20, 40, 22, t, 14);
      bandeirinhas(-20, W + 20, 120, 30, t, 26);
      for (i = 0; i < FESTA_LENDAS.length; i++) {
        var lx = 70 + i * 96, ly = 470 + (i % 2) * 34, pulo = RM ? 0 : Math.abs(Math.sin(t * 4 + i)) * 18;
        var tp = FESTA_LENDAS[i], es = Math.min(1, ESCALA_LENDA[tp] || 1) * 0.85;
        ctx.save(); ctx.translate(lx, ly - pulo); ctx.scale(es, es); desenharLendaIcone(tp, t + i, { estado: 'parado' }); ctx.restore();
      }
      for (i = 0; i < FESTA_PLANTAS.length; i++) {
        var plx = 100 + i * 140, ply = 660, gir = RM ? 0 : Math.sin(t * 5 + i) * 0.12;
        ctx.save(); ctx.translate(plx, ply); ctx.rotate(gir); ctx.scale(0.75, 0.75); desenharPlantaIcone(FESTA_PLANTAS[i], t + i); ctx.restore();
      }
      ctx.save(); ctx.translate(W - 150, H - 10); ctx.scale(0.9, 0.9); desenharSamuLouco(t, false); ctx.restore();
      cuscuz(W - 90, H - 170, 0.9);
      var esc = RM ? 1 : 1 + Math.sin(t * 5) * 0.04;
      // o título some quando os créditos começam a subir
      ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, CREDITOS_INICIO - dt + 0.5));
      ctx.translate(W / 2, 220); ctx.scale(esc, esc);
      texto(FALAS.floresta.final.festa, 0, 0, 78, '#ffe14d', { contorno: '#7b0f3a', lw: 14 });
      ctx.restore();
      desenharCreditos(dt, t);
    }
    if (f.etapa < 2 && (RM || Math.sin(t * 6) > -0.3)) texto('Toque para continuar ▶', W - 30, H - 30, 20, '#fff', { contorno: '#0d4a22', lw: 5, alinhar: 'right' });
  }
  // créditos subindo da parte de baixo da tela até sumir lá em cima
  function desenharCreditos(dt, t) {
    if (dt < CREDITOS_INICIO) return;
    var k = Math.min(1, (dt - CREDITOS_INICIO) / CREDITOS_DURA);
    var linhas = [
      ['Plantas versus Brasil', 46, '#ffe14d'],
      ['', 30],
      ['Criado por', 30, '#ffffff'],
      [AUTOR, 64, '#ffd23f'],
      ['', 20],
      ['Com as lendas do folclore brasileiro', 26, '#ffffff'],
      ['e o SamuLouco e seu cuscuz', 26, '#ffffff'],
      ['', 20],
      ['Obrigado por jogar!', 40, '#7cf29a']
    ];
    var alturaTotal = 0;
    for (var i = 0; i < linhas.length; i++) alturaTotal += linhas[i][1] * 1.7;
    var topo = H + 20 - k * (H + alturaTotal + 40);
    ctx.save();
    var faixa = Math.min(1, (dt - CREDITOS_INICIO) * 2) * Math.min(1, (1 - k) * 12);
    ctx.fillStyle = 'rgba(10,30,15,' + (0.55 * faixa).toFixed(3) + ')'; ctx.fillRect(W / 2 - 330, 0, 660, H);
    var y = topo;
    for (i = 0; i < linhas.length; i++) {
      var L2 = linhas[i];
      y += L2[1] * 1.7;
      if (L2[0]) texto(L2[0], W / 2, y - L2[1] * 0.85, L2[1], L2[2], { contorno: '#0d2a14', lw: Math.max(5, L2[1] / 6) });
    }
    ctx.restore();
    if (k >= 1 && (RM || Math.sin(t * 6) > -0.3)) texto('Toque para voltar aos capítulos ▶', W / 2, H - 40, 24, '#fff', { contorno: '#0d4a22', lw: 6 });
  }
  // prêmio da fase 9: mapa do esconderijo do Coronel (pergaminho com um X vermelho)
  function desenharMapaCoronel(t) {
    ctx.save(); ctx.rotate(-0.04);
    caixa(-110, 0, 220, 160, 8, '#f3e2b4', CONT, 3);
    for (var r = 0; r < 4; r++) linha(-110 + r * 73, 2, -110 + r * 73, 158, 'rgba(150,110,50,0.25)', 2);
    ctx.beginPath(); ctx.moveTo(-100, 120); ctx.bezierCurveTo(-40, 90, -20, 150, 40, 110); ctx.bezierCurveTo(70, 90, 90, 120, 104, 100);
    ctx.strokeStyle = '#6fb6d8'; ctx.lineWidth = 7; ctx.stroke();
    for (var a = 0; a < 7; a++) { var ax = -86 + pseudo(a + 60) * 170, ay = 22 + pseudo(a + 70) * 70; circ(ax, ay, 9, '#5aa63e', '#2f6e2a', 2); linha(ax, ay + 9, ax, ay + 14, '#6b3f1f', 2); }
    // trilha tracejada até o X
    ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(-80, 140); ctx.quadraticCurveTo(-10, 60, 52, 48);
    ctx.strokeStyle = '#a0522d'; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]);
    var pul = RM ? 1 : 1 + Math.sin(t * 5) * 0.1;
    ctx.save(); ctx.translate(60, 44); ctx.scale(pul, pul);
    linha(-12, -12, 12, 12, '#e63946', 6); linha(12, -12, -12, 12, '#e63946', 6);
    ctx.restore();
    texto('Comitê de Campanha', 30, 76, 12, '#7a2b10', { fonte: FONTE, peso: '900' });
    texto('(e depósito de asfalto)', 30, 90, 10, '#7a2b10', { fonte: FONTE, peso: '800' });
    ctx.restore();
  }
  // estrada de terra na beira da mata (abertura com câmera do Capítulo 4)
  function ruaFloresta() {
    ctx.fillStyle = gradL(0, 0, 0, 112, ['#2c6a38', '#3f8a46']); ctx.fillRect(0, 0, RUA_W, 112);
    for (var i = 0; i < 4; i++) { ctx.fillStyle = ['#5a3d22', '#6b4a2a'][i % 2]; ctx.fillRect(20 + i * 140, 0, 30, 112); }
    for (var f = 0; f < 16; f++) elip(pseudo(f + 30) * RUA_W, pseudo(f + 40) * 40, 60, 26, 0, f % 2 ? '#2f7a3a' : '#25632f');
    ctx.fillStyle = '#3f7f34'; ctx.fillRect(0, 112, RUA_W, H - 112);
    // estrada de terra (o Coronel ainda não asfaltou essa)
    ctx.fillStyle = '#a0703f'; ctx.fillRect(50, 112, RUA_W - 120, H - 112);
    for (var p = 0; p < 50; p++) elip(60 + pseudo(p + 60) * (RUA_W - 140), 120 + pseudo(p + 90) * (H - 130), 6, 2.5, 0, 'rgba(80,45,15,0.3)');
    for (var m = 0; m < 30; m++) { var mx = pseudo(m + 120) * RUA_W, my = 130 + pseudo(m + 150) * (H - 140); if (mx > 50 && mx < RUA_W - 70) continue; for (var fo = -2; fo <= 2; fo++) linha(mx, my, mx + fo * 6, my - 12 + Math.abs(fo) * 3, '#2f6e2a', 2.5); }
    for (var c = 0; c < 4; c++) cone(RUA_W - 40, 200 + c * 110, 0.9);
  }
  // fase 10: o Coronel discursando no palanque, no meio da rua
  function palanqueDaRua(x, y, corpo, t) {
    var s = Math.min(1.1, corpo / 120);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    elip(0, 0, 60, 10, 0, 'rgba(20,30,10,0.25)');
    caixa(-44, -70, 88, 70, 6, '#c48a4a', escurecer('#c48a4a'), 3);
    caixa(-50, -76, 100, 10, 4, '#ff8a1e', CONT, 2.5);
    texto('VOTE 00', 0, -36, 18, '#fff', { fonte: FONTE, peso: '900', contorno: '#3a3d44', lw: 4 });
    ctx.restore();
    desenharFiguraCoronel(x, y - 72 * s, 0.85 * s, !RM && Math.sin(t * 1.3) > 0, false, false);
  }
