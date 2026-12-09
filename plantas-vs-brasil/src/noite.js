  /* ================= PERSONAGENS DO CAPÍTULO 2 (Jardim de Noite) =================
     Mesmo estilo limpo dos outros: cores chapadas, um tom de sombra, contorno na cor escura
     da própria parte, olhos grandes com íris e brilho. Atiradoras: o cano é a boca. */

  // boca-cano das atiradoras: tubo curto que termina num "O" (a única boca)
  function bocaCano(x, y, comp, alt, cor, coice) {
    var k = 1 + (coice || 0) * 0.25;
    ctx.save(); ctx.translate(x - (coice || 0) * 4, y); ctx.scale(1, k);
    caixa(0, -alt / 2, comp, alt, alt * 0.45, cor, CONT, 2.5);
    brilho(comp * 0.45, -alt * 0.22, comp * 0.28, alt * 0.12, 0, 0.35);
    elip(comp, 0, alt * 0.24, alt * 0.48, 0, escurecer(cor), CONT, 2.5);
    ctx.restore();
  }
  function caule(x0, y0, x1, y1, cor, w) {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 - 6, (y0 + y1) / 2, x1, y1);
    ctx.lineCap = 'round';
    ctx.strokeStyle = escurecer(cor); ctx.lineWidth = w + 5; ctx.stroke();
    ctx.strokeStyle = cor; ctx.lineWidth = w; ctx.stroke();
  }
  function sorriso(x, y, r, cor) {
    ctx.beginPath(); ctx.arc(x, y, r, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = cor || '#4a2f22'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.stroke();
  }
  function bochecha(x, y, r) { elip(x, y, r, r * 0.6, 0, 'rgba(255,120,140,0.45)'); }
  function morrePlanta(m) {
    if (!m) return;
    ctx.translate(m * 8, m * m * 10); ctx.rotate(m * 0.9); ctx.globalAlpha *= 1 - m * 0.75;
  }

  /* ---------------- plantas da noite ---------------- */
  // Jabuticabinha: frutinha roxo-escura num toquinho, atira de graça e de perto
  function drawJabuticaba(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0, coice = st.acao || 0;
      sombra(0, 0, 20, 5);
      morrePlanta(m);
      respirar(t, 0.025);
      caixa(-6, -22, 12, 22, 5, '#a8784a', CONT, 2.5);
      folha(-3, -12, -22, -20, '#4fb048', 0.38);
      folha(3, -14, 20, -24, '#43a03e', 0.38);
      ctx.save(); ctx.translate(-coice * 3, -40); ctx.scale(1 + coice * 0.08, 1 - coice * 0.08);
      if (!m && !st.dormindo) tremer(t, 0.5);
      bocaCano(10, 4, 16, 13, '#7a3fa8', 0);
      circ(0, 0, 19, '#6c34a0', CONT, 3);
      elip(-2, 6, 15, 9, 0, 'rgba(60,20,100,0.3)');
      brilho(-8, -9, 6, 4, -0.6, 0.5);
      caixa(-4, -23, 8, 6, 2, '#5a8a2e', CONT, 2);
      var fechado = m || st.dormindo;
      // medrosa: pupilas pequeninas, sobrancelhas de preocupação e uma gotinha de suor
      olho.iris = '#8a4fd0'; olho.medo = !fechado;
      olho(-6, -3, 7, 1, 0, fechado); olho(6, -4, 6, 1, 0, fechado);
      olho.iris = null; olho.medo = false;
      if (!fechado) { sobrancelha(-12, -10, -3, -14); sobrancelha(2, -15, 10, -12); gotaSuor(-17, -8, 0.8); }
      bochecha(-11, 6, 3.5);
      ctx.restore();
    });
  }

  // Dama-da-Noite: arbusto com florzinhas brancas que se abrem e brilham depois de 60 s
  var FLORES_DAMA = [[-24, -40], [22, -46], [-14, -66], [14, -70], [-30, -58], [30, -62], [0, -84], [-6, -48], [10, -54]];
  function drawDamaDaNoite(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0, aberta = !!st.aberta, br = st.brilho || 0;
      sombra(0, 0, 32, 7);
      morrePlanta(m);
      respirar(t, 0.018);
      caixa(-5, -26, 10, 26, 4, '#7a5a34', CONT, 2.5);
      var verdes = ['#3e9a4a', '#4aac52', '#358a42'];
      for (var i = 0; i < 9; i++) {
        var a = -Math.PI / 2 + (i - 4) * 0.36;
        elip(Math.cos(a) * 26, -58 + Math.sin(a) * 18 + 16, 20, 17, 0, verdes[i % 3], CONT, 2.5);
      }
      elip(0, -56, 30, 27, 0, '#46a650', CONT, 3);
      for (var f = 0; f < FLORES_DAMA.length; f++) {
        var fx = FLORES_DAMA[f][0], fy = FLORES_DAMA[f][1];
        var r = aberta ? 6.5 : 3.6, pulso = RM ? 0 : Math.sin(t * 2 + f) * 0.6;
        if (aberta) circ(fx, fy, r + 5 + pulso + br * 4, 'rgba(255,250,200,0.35)');
        for (var p = 0; p < 5; p++) {
          var ang = p * TAU / 5 + f;
          elip(fx + Math.cos(ang) * r * 0.7, fy + Math.sin(ang) * r * 0.7, r * 0.62, r * 0.38, ang, '#fffdf0', '#c9c2a0', 1.2);
        }
        circ(fx, fy, r * 0.32, '#ffe066');
      }
      var fechado = m || st.dormindo;
      olho.iris = '#3f8f4a';
      olho(-9, -54, 7.5, 0.5, 0, fechado); olho(9, -55, 7, 0.5, 0, fechado);
      olho.iris = null;
      sorriso(0, -46, 6);
      bochecha(-16, -45, 4); bochecha(16, -46, 4);
    });
  }

  // Arruda Siamesa: duas cabeças de arruda num caule só. A da frente benze para a direita,
  // a de trás vigia as costas. Cada uma tem um biquinho (a única boca): estufa a bochecha e recua ao soprar.
  function cabecaArruda(lado, sopro, fechado, brava) {
    ctx.save();
    ctx.scale(lado, 1);
    ctx.translate(-sopro * 4, 0); // recua ao soprar
    ctx.scale(1 + sopro * 0.08, 1 - sopro * 0.05);
    // tufo de folhinhas atrás da cabeça
    for (var j = 0; j < 6; j++) {
      var aa = j * TAU / 6 + 0.3;
      elip(Math.cos(aa) * 18, Math.sin(aa) * 15, 8, 5.5, aa, '#8cc6ad', '#4f8a72', 2.5);
    }
    elip(0, 0, 21, 19, 0, '#86c2a8', '#4f8a72', 3);
    brilho(-8, -9, 5, 3, -0.5, 0.35);
    olho.iris = '#3c7a8a';
    olho(-2, -4, 6.2, 1, 0.2, fechado); olho(10, -5, 5.6, 1, 0.2, fechado);
    olho.iris = null;
    if (!fechado) {
      if (brava) { palpebra(-2, -4, 6.2, '#86c2a8', 0.45, 0.28); palpebra(10, -5, 5.6, '#86c2a8', 0.45, -0.28); sobrancelha(-9, -14, 2, -10); sobrancelha(6, -11, 16, -15); }
      else { sobrancelha(-8, -11, 2, -14); sobrancelha(6, -15, 15, -12); }
    }
    // bochecha estufada + biquinho (a boca)
    elip(13, 7, 5 + sopro * 4, 4 + sopro * 3.5, 0, '#94ccb4');
    elip(19 + sopro * 2, 7, 3.4 + sopro * 1.4, 3.4 + sopro * 1.4, 0, '#3e5c4f', '#2e4a3e', 2);
    bochecha(-11, 7, 3.2);
    ctx.restore();
  }
  function drawArrudaSiamesa(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0, sf = st.soproF || 0, sb = st.soproT || 0;
      var fechado = m || st.dormindo;
      sombra(0, 0, 34, 7);
      morrePlanta(m);
      respirar(t, 0.018);
      // um caule só, que se divide em dois pescoços (Path2D: o contorno passa por baixo de tudo)
      var caulePath = new Path2D();
      caulePath.moveTo(-6, 0); caulePath.bezierCurveTo(-6, -22, -8, -38, -30, -58);
      caulePath.lineTo(-22, -64); caulePath.bezierCurveTo(-6, -48, -2, -40, 0, -34);
      caulePath.bezierCurveTo(2, -40, 6, -48, 22, -64); caulePath.lineTo(30, -58);
      caulePath.bezierCurveTo(8, -38, 6, -22, 6, 0); caulePath.closePath();
      ctx.lineJoin = 'round';
      ctx.fillStyle = '#5c8f5a'; ctx.strokeStyle = escurecer('#5c8f5a'); ctx.lineWidth = 3;
      ctx.fill(caulePath); ctx.stroke(caulePath);
      folha(-4, -14, -26, -22, '#6aa892', 0.4);
      folha(4, -18, 26, -28, '#7fb8a0', 0.4);
      // cabeça de trás (olha para a esquerda) e da frente (para a direita)
      ctx.save(); ctx.translate(-30, -76); cabecaArruda(-1, sb, fechado, false); ctx.restore();
      ctx.save(); ctx.translate(30, -76); cabecaArruda(1, sf, fechado, true); ctx.restore();
    });
  }

  // Cabaça-Lamparina: cabaça furadinha com uma vela acesa dentro. Não ataca; segura a lenda.
  // 3 estágios de dano: a luz treme cada vez mais e o rosto passa de sonolento a assustado.
  // O brilho é um gradiente pintado dentro do próprio sprite (nada de shadowBlur) e a chama tem 3 quadros.
  function drawCabaca(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0, est = st.estagio || 0;
      var fechado = m || st.dormindo;
      var quadro = RM ? 0 : Math.floor(t * 6) % 3;
      var luz = fechado ? 0.25 : [1, 0.8, 0.55][est] * [1, 0.85, 0.93][quadro * (est ? 1 : 0)];
      sombra(0, 0, 32, 7);
      morrePlanta(m);
      if (est === 2 && !m) tremer(t, 0.7);
      // brilho de lamparina em volta
      var g = ctx.createRadialGradient(0, -52, 8, 0, -52, 56);
      g.addColorStop(0, 'rgba(255,214,110,' + (0.5 * luz).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,214,110,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -52, 56, 0, TAU); ctx.fill();
      // corpo: dois gomos numa silhueta só
      var corpo = new Path2D();
      corpo.moveTo(-6, -92); corpo.bezierCurveTo(-8, -82, -22, -80, -22, -66);
      corpo.bezierCurveTo(-22, -58, -14, -56, -14, -52);
      corpo.bezierCurveTo(-34, -48, -38, -26, -32, -12);
      corpo.bezierCurveTo(-24, 4, 24, 4, 32, -12);
      corpo.bezierCurveTo(38, -26, 34, -48, 14, -52);
      corpo.bezierCurveTo(14, -56, 22, -58, 22, -66);
      corpo.bezierCurveTo(22, -80, 8, -82, 6, -92); corpo.closePath();
      ctx.lineJoin = 'round';
      ctx.fillStyle = '#d99a4e'; ctx.strokeStyle = '#8a5a26'; ctx.lineWidth = 3;
      ctx.fill(corpo); ctx.stroke(corpo);
      // tom de sombra num lado só
      ctx.save(); ctx.clip(corpo); elip(14, -20, 22, 26, 0, 'rgba(150,90,30,0.25)'); ctx.restore();
      brilho(-16, -34, 6, 10, 0.3, 0.3);
      // tampinha e alça
      caixa(-7, -98, 14, 8, 3, '#7a5a34', '#4a3418', 2);
      ctx.beginPath(); ctx.arc(0, -100, 7, Math.PI, 0); ctx.strokeStyle = '#4a3418'; ctx.lineWidth = 2.5; ctx.stroke();
      // furinhos acesos (a luz da vela por dentro)
      var furos = [[-24, -26], [24, -24], [-10, -68], [11, -70], [0, -6]];
      for (var f = 0; f < furos.length; f++) {
        circ(furos[f][0], furos[f][1], 3.6, 'rgba(255,236,150,' + (0.35 + 0.65 * luz).toFixed(3) + ')', '#8a5a26', 1.5);
      }
      // janelinha da vela: a chama aparece por um furo maior em cima do rosto
      elip(0, -60, 7, 8, 0, '#4a2a10', '#8a5a26', 2);
      if (!fechado) {
        var alt = [11, 13, 10][quadro] * (0.7 + 0.3 * luz), inc = [0, 1.5, -1.2][quadro] * (1 + est);
        ctx.beginPath(); ctx.moveTo(-4, -56); ctx.quadraticCurveTo(-5, -60 - alt * 0.4, inc, -56 - alt);
        ctx.quadraticCurveTo(5, -60 - alt * 0.4, 4, -56); ctx.closePath();
        ctx.fillStyle = '#ffd23f'; ctx.fill();
        elip(0, -58, 2, 3, 0, '#fff6cc');
      }
      // rachaduras por estágio
      if (est >= 1) { linha(26, -40, 18, -30, '#8a5a26', 2); linha(18, -30, 22, -22, '#8a5a26', 2); }
      if (est >= 2) { linha(-28, -16, -18, -10, '#8a5a26', 2); linha(-18, -10, -20, -2, '#8a5a26', 2); linha(8, -82, 14, -74, '#8a5a26', 2); }
      // rosto: sonolento → preocupado → assustado
      olho.iris = '#7a4a1a'; olho.medo = est === 2 && !fechado;
      olho(-11, -30, 6.5, 0.5, 0, fechado); olho(11, -31, 6, 0.5, 0, fechado);
      olho.iris = null; olho.medo = false;
      if (!fechado) {
        if (est === 0) { palpebra(-11, -30, 6.5, '#d99a4e', 0.35, 0); palpebra(11, -31, 6, '#d99a4e', 0.35, 0); sorriso(0, -20, 5); }
        else if (est === 1) { sobrancelha(-17, -40, -6, -38); sobrancelha(6, -38, 17, -41); bocaMedo(0, -16, 6); }
        else { sobrancelha(-17, -38, -6, -42); sobrancelha(6, -42, 17, -38); elip(0, -15, 4, 5, 0, '#4a2f22'); gotaSuor(-24, -40, 0.8); }
      }
      bochecha(-19, -20, 3.5); bochecha(19, -21, 3.5);
    });
  }

  // Gameleira: raízes que abraçam o toco seco, com folhinhas e um rostinho
  function drawGameleira(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0;
      sombra(0, 0, 36, 8);
      morrePlanta(m);
      var aperto = RM ? 0 : Math.sin(t * 2.2) * 2;
      // raízes em arco abraçando
      for (var i = 0; i < 5; i++) {
        var lado = i % 2 ? 1 : -1, off = (i - 2) * 9;
        ctx.beginPath();
        ctx.moveTo(off, 0);
        ctx.bezierCurveTo(off + lado * (34 + aperto), -14, off + lado * (30 + aperto), -48, off * 0.3, -60 - i * 3);
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 11; ctx.stroke();
        ctx.strokeStyle = '#b08455'; ctx.lineWidth = 7; ctx.stroke();
      }
      elip(0, -52, 24, 26, 0, '#b08455', CONT, 3);
      brilho(-8, -64, 6, 4, -0.5, 0.35);
      folha(-4, -76, -30, -92, '#4aa64e', 0.4);
      folha(4, -76, 28, -96, '#3e9a46', 0.4);
      folha(0, -78, 2, -104, '#56b45a', 0.35);
      var fechado = m || st.dormindo;
      olho.iris = '#7a5a2a';
      olho(-8, -56, 7, 0.4, 0.3, fechado); olho(8, -57, 6.5, 0.4, 0.3, fechado);
      olho.iris = null;
      // sonolenta e resmungona: olho meio fechado e boca de quem acordou de mau humor
      if (!fechado) { palpebra(-8, -56, 7, '#b08455', 0.6, 0.12); palpebra(8, -57, 6.5, '#b08455', 0.6, -0.12); }
      bocaBrava(0, -43, 5, 1.5);
    });
  }

  // Guaraná: cacho de frutinhas vermelhas; a grande se abre mostrando o "olho" branco e preto
  function drawGuarana(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0;
      sombra(0, 0, 26, 6);
      morrePlanta(m);
      respirar(t, 0.02);
      caule(0, 0, 0, -40, '#4c8f3a', 5);
      folha(0, -18, -28, -26, '#4fae48', 0.4);
      folha(0, -24, 26, -34, '#45a040', 0.4);
      var peq = [[-20, -58], [20, -60], [-12, -82], [14, -84]];
      for (var i = 0; i < peq.length; i++) {
        var px = peq[i][0], py = peq[i][1];
        elip(px, py, 9, 10, 0, '#e0332b', CONT, 2.5);
        elip(px - 1, py, 4.5, 6, 0, '#fffaf0');
        circ(px - 1, py, 2.6, '#1d1410');
      }
      // fruta principal: casca vermelha aberta + polpa branca + semente preta (os olhos dela)
      var gira = RM ? 0 : t * 3;
      elip(0, -62, 22, 25, 0, '#e8392f', CONT, 3);
      brilho(-12, -74, 5, 7, -0.4, 0.4);
      elip(0, -62, 15, 18, 0, '#fffaf0', '#c9bfa8', 2);
      circ(0, -62, 10, '#1d1410');
      if (st.hipnotizando) {
        ctx.beginPath();
        for (var a = 0; a < 12; a += 0.25) ctx.lineTo(Math.cos(a + gira) * a * 0.8, -62 + Math.sin(a + gira) * a * 0.8);
        ctx.strokeStyle = '#ff5db1'; ctx.lineWidth = 2; ctx.stroke();
      }
      circ(-3, -66, 3.2, '#ffffff');
      circ(3, -58, 1.4, 'rgba(255,255,255,0.85)');
      if (m || st.dormindo) { linha(-13, -62, 13, -62, '#7a1a14', 3); }
      // sorrisinho na casca
      sorriso(0, -44, 5, '#7a1a14');
    });
  }

  // Dormideira: penacho cor-de-rosa e folhinhas em pena; fecha as folhas quando a lenda chega
  function drawDormideira(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0, fech = st.fechada ? 1 : 0, coice = st.acao || 0;
      sombra(0, 0, 24, 6);
      morrePlanta(m);
      respirar(t, 0.02);
      caule(0, 0, 0, -38, '#4c8f3a', 5);
      // folhas em pena: abertas (horizontais) ou fechadas (dobradas para baixo)
      for (var s = -1; s <= 1; s += 2) {
        for (var k = 0; k < 2; k++) {
          var bx = 0, by = -14 - k * 14;
          var ang = s > 0 ? (fech ? 1.2 : 0.15) : Math.PI - (fech ? 1.2 : 0.15);
          for (var f = 1; f <= 5; f++) {
            var fx = bx + Math.cos(ang) * f * 5, fy = by + Math.sin(ang) * f * 5;
            elip(fx, fy - 3, 2.6, 4.5, ang, '#5ab552', null);
            elip(fx, fy + 3, 2.6, 4.5, ang, '#4ea648', null);
          }
          linha(bx, by, bx + Math.cos(ang) * 27, by + Math.sin(ang) * 27, '#3d7a32', 2);
        }
      }
      ctx.save(); ctx.translate(-coice * 4, -56);
      if (fech) { ctx.scale(0.9, 0.86); if (!m) tremer(t, 1.1); }
      // penacho de fiozinhos rosa
      for (var p = 0; p < 18; p++) {
        var a = p * TAU / 18;
        linha(Math.cos(a) * 12, Math.sin(a) * 12, Math.cos(a) * 27, Math.sin(a) * 27, p % 2 ? '#ff7fc0' : '#ff9bd0', 3);
        circ(Math.cos(a) * 27, Math.sin(a) * 27, 2.6, '#ffe066');
      }
      if (!fech) bocaCano(8, 4, 16, 12, '#e9609f', coice);
      circ(0, 0, 16, '#f06aa8', CONT, 3);
      brilho(-6, -7, 5, 3, -0.5, 0.45);
      var fechado = m || st.dormindo || fech;
      olho.iris = '#b0306e'; olho.medo = !fechado;
      olho(-6, -3, 6.5, 1, 0, fechado); olho(5, -4, 6, 1, 0, fechado);
      olho.iris = null; olho.medo = false;
      if (!fechado) { sobrancelha(-11, -10, -3, -13); sobrancelha(1, -14, 9, -11); }
      else gotaSuor(-14, -6, 0.8);
      ctx.restore();
    });
  }

  // Jambu: botão amarelo com pontinha vermelha; treme e dá um choque que paralisa
  function drawJambu(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0, pav = st.pavio != null ? st.pavio : 1;
      var treme = pav < 1 && !RM ? Math.sin(t * 60) * (1 - pav) * 3 : 0;
      sombra(0, 0, 26, 6);
      ctx.globalAlpha *= 1 - m;
      ctx.translate(treme, 0);
      // caule: sai do meio do tufo de folhas e entra por baixo da cabeça (mesmo verde e contorno das folhas)
      var topoCaule = -44 - (1 - pav) * 4;
      ctx.beginPath();
      ctx.moveTo(-5, -6); ctx.quadraticCurveTo(-8, (topoCaule - 6) / 2, -5, topoCaule);
      ctx.lineTo(5, topoCaule); ctx.quadraticCurveTo(2, (topoCaule - 6) / 2, 5, -6); ctx.closePath();
      ctx.fillStyle = '#4fae48'; ctx.fill(); ctx.strokeStyle = contornoDe('#4fae48', CONT); ctx.lineWidth = 2.5; ctx.stroke();
      linha(-2, -10, -3.5, topoCaule + 4, 'rgba(255,255,255,0.3)', 1.5);
      for (var i = 0; i < 4; i++) {
        var a = -Math.PI + 0.35 + i * 0.8;
        elip(Math.cos(a) * 22, -8 + Math.sin(a) * 8, 14, 9, a, i % 2 ? '#4fae48' : '#5cbc52', CONT, 2.5);
      }
      ctx.save(); ctx.translate(0, -52 - (1 - pav) * 4); ctx.scale(1 + m * 0.6, 1 + m * 0.6);
      // botão: cone arredondado amarelo com pontinha vermelha
      ctx.beginPath();
      ctx.moveTo(-22, 8); ctx.bezierCurveTo(-24, -18, -8, -30, 0, -32); ctx.bezierCurveTo(8, -30, 24, -18, 22, 8);
      ctx.quadraticCurveTo(0, 20, -22, 8); ctx.closePath();
      ctx.fillStyle = BRANCO ? '#fff' : '#ffd23f'; ctx.fill(); ctx.strokeStyle = escurecer('#ffd23f'); ctx.lineWidth = 3; ctx.stroke();
      for (var d = 0; d < 10; d++) circ(-14 + (d % 4) * 9 + (d > 3 ? 4 : 0), -6 + Math.floor(d / 4) * -9, 1.8, '#f0a800');
      ctx.beginPath(); ctx.moveTo(-8, -26); ctx.quadraticCurveTo(0, -40, 8, -26); ctx.quadraticCurveTo(0, -22, -8, -26);
      ctx.fillStyle = '#e8392f'; ctx.fill(); ctx.strokeStyle = escurecer('#e8392f'); ctx.lineWidth = 2; ctx.stroke();
      brilho(-10, -12, 5, 3, -0.5, 0.45);
      var fechado = st.dormindo;
      olho.iris = '#c07a00';
      olho(-8, -2, 7, 0.4, 0, fechado); olho(8, -3, 6.5, 0.4, 0, fechado);
      olho.iris = null;
      if (pav < 1) { elip(0, 9, 4, 3, 0, '#7a3a10'); }
      else sorriso(0, 7, 5);
      ctx.restore();
      if (pav < 1 && !RM) {
        // faisquinhas do choque
        for (var z = 0; z < 4; z++) {
          var za = z * 1.6 + t * 9;
          var zx = Math.cos(za) * 34, zy = -56 + Math.sin(za) * 26;
          ctx.beginPath(); ctx.moveTo(zx, zy); ctx.lineTo(zx + 5, zy + 4); ctx.lineTo(zx + 1, zy + 7); ctx.lineTo(zx + 7, zy + 12);
          ctx.strokeStyle = '#fff36b'; ctx.lineWidth = 2.5; ctx.stroke();
        }
      }
    });
  }

  // Pequi: fruta verde grandona que aguenta muita mordida; espinhos aparecem quando racha
  function drawPequi(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      sombra(0, 0, 40, 9);
      morrePlanta(m);
      respirar(t, 0.012);
      // casca verde
      elip(0, -42, 38, 40, 0, '#6aa83a', CONT, 3);
      elip(4, -36, 30, 30, 0, '#79b746');
      brilho(-18, -62, 7, 11, -0.4, 0.4);
      caixa(-4, -88, 8, 10, 3, '#7a5a34', CONT, 2);
      folha(2, -84, 26, -96, '#4fae48', 0.4);
      // gomo aberto mostrando a polpa amarela com espinhos
      var aberto = [0.18, 0.45, 0.7][est];
      ctx.save(); ctx.translate(20, -26);
      elip(0, 0, 14 * aberto + 6, 18 * aberto + 6, 0.2, '#ffcf33', escurecer('#ffcf33'), 2.5);
      for (var e = 0; e < 3 + est * 2; e++) {
        var ea = e * 1.3;
        linha(Math.cos(ea) * 4, Math.sin(ea) * 4, Math.cos(ea) * (9 + est * 3), Math.sin(ea) * (9 + est * 3), '#a8842a', 1.6);
      }
      ctx.restore();
      if (est >= 1) {
        ctx.beginPath(); ctx.moveTo(-24, -70); ctx.lineTo(-18, -60); ctx.lineTo(-26, -52);
        ctx.strokeStyle = escurecer('#6aa83a'); ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke();
      }
      if (est >= 2) {
        ctx.beginPath(); ctx.moveTo(-34, -30); ctx.lineTo(-26, -24); ctx.lineTo(-32, -14);
        ctx.moveTo(6, -76); ctx.lineTo(0, -68); ctx.lineTo(6, -60);
        ctx.strokeStyle = escurecer('#6aa83a'); ctx.lineWidth = 3; ctx.stroke();
      }
      var fechado = m || st.dormindo;
      olho.iris = '#4a7a20';
      olho(-14, -48, 8, 0.4, 0.2, fechado); olho(4, -49, 7.5, 0.4, 0.2, fechado);
      olho.iris = null;
      // rabugento de nascença: pálpebra caída; bravo de verdade quando apanha
      if (!fechado) { palpebra(-14, -48, 8, '#79b746', 0.45, 0.25); palpebra(4, -49, 7.5, '#79b746', 0.45, -0.25); }
      if (est === 0) bocaBrava(-5, -34, 6, 1.5);
      else {
        sobrancelha(-21, -59, -8, -61); sobrancelha(10, -60, -1, -61);
        ctx.beginPath(); ctx.moveTo(-12, -32); ctx.lineTo(2, -32); ctx.strokeStyle = '#4a2f22'; ctx.lineWidth = 3; ctx.stroke();
      }
    });
  }

  /* ---------------- lendas da noite ---------------- */
  function andarDe(st, vel) { return st.estado === 'andando' && !RM ? Math.sin((st.idade || 0) * (vel || 6)) : 0; }
  function perna(x0, y0, x1, y1, cor, w) {
    linha(x0, y0, x1, y1, escurecer(F(cor)), w + 4);
    linha(x0, y0, x1, y1, F(cor), w);
  }
  function morteLenda(m) {
    if (!m) return;
    ctx.translate(0, m * m * 24); ctx.rotate(-m * 0.6); ctx.globalAlpha *= 1 - m;
  }
  // lenda hipnotizada ou com o encanto: anda para a direita (vira o desenho)
  function virarSePrecisa(st) { if (st.dir > 0) ctx.scale(-1, 1); }
  function estrelinhasParalisado(st, hy, t) {
    if (!st.paralisado) return;
    for (var i = 0; i < 3; i++) {
      var a = (RM ? 0 : t * 4) + i * TAU / 3;
      estrela(Math.cos(a) * 18, hy - 24 + Math.sin(a) * 6, 5, '#fff36b');
    }
  }

  // Corpo-Seco: homenzinho de galho seco, com casca rachada e duas folhinhas secas
  function drawCorpoSeco(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0, anda = andarDe(st, 5.5);
      sombra(0, 0, 20, 5);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 5);
      var madeira = '#9a7048', clara = '#b88a5c';
      perna(-5, -30, -6 + anda * 6, -3, madeira, 6);
      perna(5, -30, 6 - anda * 6, -3, madeira, 6);
      elip(-8 + anda * 6, -2, 7, 3.5, 0, F('#7a5434'), CONT, 2);
      elip(4 - anda * 6, -2, 7, 3.5, 0, F('#7a5434'), CONT, 2);
      // corpo-tronco
      caixa(-12, -62, 24, 36, 10, F(madeira), CONT, 3);
      linha(-4, -58, -2, -34, F('#7a5434'), 2);
      linha(5, -54, 3, -38, F('#7a5434'), 2);
      // braços-galho
      perna(-10, -54, -26 - Math.abs(come) * 6, -44, madeira, 5);
      linha(-24, -45, -30, -52, F('#7a5434'), 3);
      perna(10, -54, 22, -40 + anda * 3, madeira, 5);
      if (est < 2) folha(22, -40, 30, -30, F('#c9a24a'), 0.4);
      // cabeça: toco arredondado
      var hy = -84;
      elip(0, hy, 19, 20, 0, F(clara), CONT, 3);
      elip(0, hy - 18, 13, 5, 0, F('#d7b382'), CONT, 2.5);
      ctx.beginPath(); ctx.arc(0, hy - 18, 6, 0, TAU); ctx.strokeStyle = F('#a8805a'); ctx.lineWidth = 1.5; ctx.stroke();
      if (est === 0) folha(4, hy - 20, 14, hy - 36, F('#c9a24a'), 0.4);
      if (est >= 1) { ctx.beginPath(); ctx.moveTo(10, hy - 10); ctx.lineTo(6, hy - 2); ctx.lineTo(12, hy + 4); ctx.strokeStyle = F('#7a5434'); ctx.lineWidth = 2.5; ctx.stroke(); }
      brilho(-9, hy - 8, 5, 3, -0.5, 0.3);
      olho.iris = '#9a5a20';
      olho(-8, hy - 1, 7, -1, 0, !!m); olho(5, hy - 1, 6.5, -1, 0, !!m);
      olho.iris = null;
      sobrancelha(-14, hy - 10, -3, hy - 7); sobrancelha(10, hy - 10, 1, hy - 7);
      if (st.estado === 'comendo') elip(-4, hy + 11, 4, 2.5 + Math.abs(come) * 3, 0, '#5a2a10', CONT, 2);
      else { ctx.beginPath(); ctx.moveTo(-8, hy + 11); ctx.quadraticCurveTo(-3, hy + 8, 2, hy + 11); ctx.strokeStyle = '#4a2f22'; ctx.lineWidth = 2.5; ctx.stroke(); }
      estrelinhasParalisado(st, hy - 20, t);
    });
  }

  // Bicho-Papão: bolota de pelo roxo-escuro com chifrinhos e olhões amarelos
  function drawBichoPapao(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var m = st.morte || 0, anda = andarDe(st, 4);
      if (st.estado === 'sombra') {
        // escondido: só uma sombra no chão com dois olhinhos
        elip(0, -3, 34, 9, 0, 'rgba(30,10,50,0.75)');
        var pis = RM ? 1 : (Math.sin(t * 3) > -0.8 ? 1 : 0.1);
        elip(-8, -6, 4, 3 * pis, 0, '#ffe066'); elip(6, -6, 4, 3 * pis, 0, '#ffe066');
        return;
      }
      sombra(0, 0, 28, 7);
      morteLenda(m);
      virarSePrecisa(st);
      var pulo = Math.abs(anda) * 4;
      ctx.translate(0, -pulo);
      perna(-10, -16, -12 + anda * 4, -2, '#4a2a6a', 7);
      perna(10, -16, 12 - anda * 4, -2, '#4a2a6a', 7);
      // corpo-cabeça peludo
      ctx.beginPath();
      for (var i = 0; i <= 24; i++) {
        var a = i * TAU / 24, r = (i % 2 ? 36 : 40);
        var px = Math.cos(a) * r, py = -48 + Math.sin(a) * r * 0.95;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = F('#5b3486'); ctx.fill(); ctx.strokeStyle = escurecer('#5b3486'); ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
      elip(0, -36, 24, 20, 0, F('#7a52a8'));
      // chifrinhos
      for (var s = -1; s <= 1; s += 2) {
        ctx.beginPath(); ctx.moveTo(s * 14, -82); ctx.quadraticCurveTo(s * 24, -100, s * 18, -104); ctx.quadraticCurveTo(s * 14, -94, s * 6, -84); ctx.closePath();
        ctx.fillStyle = F('#f2e2c0'); ctx.fill(); ctx.strokeStyle = escurecer('#f2e2c0'); ctx.lineWidth = 2.5; ctx.stroke();
      }
      // olhões amarelos
      olho.iris = '#e0a800';
      olho(-13, -56, 11, -0.8, 0, !!m); olho(11, -57, 10, -0.8, 0, !!m);
      olho.iris = null;
      sobrancelha(-22, -70, -6, -66); sobrancelha(19, -70, 4, -66);
      // bocão com dentinhos
      var abre = st.estado === 'comendo' ? 6 + Math.abs(Math.sin((st.idade || 0) * 9)) * 6 : 6;
      ctx.beginPath(); ctx.moveTo(-16, -34); ctx.quadraticCurveTo(-2, -34 + abre * 2, 12, -34); ctx.quadraticCurveTo(-2, -30, -16, -34);
      ctx.fillStyle = '#3a1030'; ctx.fill();
      for (var d = 0; d < 3; d++) { ctx.beginPath(); ctx.moveTo(-10 + d * 8, -33.5); ctx.lineTo(-7 + d * 8, -28); ctx.lineTo(-4 + d * 8, -33.5); ctx.fillStyle = '#fff'; ctx.fill(); }
      // bracinhos
      perna(-30, -46, -40, -36 + anda * 3, '#4a2a6a', 6);
      perna(30, -46, 38, -34 - anda * 3, '#4a2a6a', 6);
      estrelinhasParalisado(st, -92, t);
    });
  }

  // Pisadeira: velhinha magrela de camisola, cabelo desgrenhado, unhas compridas e pés grandes
  function drawPisadeira(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0, anda = andarDe(st, 4.5);
      var pisa = st.estado === 'pisando' ? Math.sin(Math.min(1, (0.6 - (st.pisandoT || 0)) / 0.6) * Math.PI) : 0;
      sombra(0, 0, 22 * (1 - pisa * 0.4), 6);
      morteLenda(m);
      virarSePrecisa(st);
      ctx.translate(0, -pisa * 40);
      if (pisa) ctx.scale(1 - pisa * 0.1, 1 + pisa * 0.12);
      var pele = '#d9b48a', peleEsc = '#b8916a', unha = '#efe6c8';
      var come = inclinarAtaque(st, 6), garra = Math.abs(come);
      // cabelão branco: uma massa só, volumosa, que desce pelas costas (desenhada antes de tudo)
      var hy = -116, cab = est >= 2 ? '#cfcfd4' : '#ececf0', ond = RM ? 0 : Math.sin(t * 2) * 1.5;
      ctx.beginPath();
      ctx.moveTo(-16, hy + 2);
      ctx.quadraticCurveTo(-24, hy - 8, -20, hy - 20);
      ctx.quadraticCurveTo(-22, hy - 30, -10, hy - 32);
      ctx.quadraticCurveTo(-4, hy - 42, 8, hy - 36);
      ctx.quadraticCurveTo(20, hy - 40, 24, hy - 28);
      ctx.quadraticCurveTo(36, hy - 24, 32, hy - 10);
      ctx.quadraticCurveTo(42, hy, 34, hy + 12 + ond);
      ctx.quadraticCurveTo(40, hy + 26, 30, hy + 34 + ond);
      ctx.quadraticCurveTo(32, hy + 46, 20, hy + 50);
      ctx.lineTo(18, hy + 40); ctx.lineTo(12, hy + 48); ctx.lineTo(10, hy + 30);
      ctx.quadraticCurveTo(4, hy + 18, 6, hy + 8);
      ctx.closePath();
      ctx.fillStyle = F(cab); ctx.fill(); ctx.strokeStyle = escurecer(cab); ctx.lineWidth = 3; ctx.stroke();
      // mechas por dentro (mesma massa, só riscos)
      var mecha = 'rgba(120,120,140,0.45)';
      ctx.lineWidth = 1.6; ctx.strokeStyle = mecha; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(14, hy - 30); ctx.quadraticCurveTo(28, hy - 14, 24, hy + 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(22, hy - 4); ctx.quadraticCurveTo(32, hy + 14, 24, hy + 38); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-6, hy - 34); ctx.quadraticCurveTo(4, hy - 30, 10, hy - 22); ctx.stroke();
      // pernas finas e compridas com joelho ossudo, tornozelo marcado e pé magro de dedos compridos
      for (var lp = 0; lp < 2; lp++) {
        var sx = lp ? 5 : -5, sw = (lp ? -1 : 1) * anda * 7, cor = lp ? peleEsc : pele;
        var jx = sx - 3 + sw * 0.5, jy = -26, tx = sx + sw, ty = -9;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(sx, -50); ctx.lineTo(jx, jy); ctx.lineTo(tx, ty);
        ctx.strokeStyle = escurecer(F(cor)); ctx.lineWidth = 9; ctx.stroke();
        ctx.strokeStyle = F(cor); ctx.lineWidth = 5; ctx.stroke();
        circ(jx, jy, 3.6, F(cor), CONT, 1.8);
        // pé: calcanhar, peito do pé e três dedos com unha
        ctx.beginPath(); ctx.moveTo(tx + 4, ty - 2); ctx.quadraticCurveTo(tx + 6, ty + 6, tx + 2, ty + 7);
        ctx.lineTo(tx - 13, ty + 7); ctx.quadraticCurveTo(tx - 16, ty + 3, tx - 8, ty + 1); ctx.quadraticCurveTo(tx - 3, ty - 4, tx + 4, ty - 2); ctx.closePath();
        ctx.fillStyle = F(cor); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
        circ(tx + 2, ty - 1, 3, F(cor), CONT, 1.5);
        for (var dd = 0; dd < 3; dd++) {
          var dx0 = tx - 9 - dd * 2.5;
          linha(dx0 + 4, ty + 3 + dd * 0.4, dx0, ty + 5 + dd * 0.6, escurecer(F(cor)), 1.2);
          ctx.beginPath(); ctx.moveTo(dx0 - 3, ty + 4 + dd * 0.6); ctx.quadraticCurveTo(dx0 - 7, ty + 5, dx0 - 7.5, ty + 8); ctx.lineTo(dx0 - 3, ty + 7 + dd * 0.4); ctx.closePath();
          if (dd === 2) { ctx.fillStyle = F(unha); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1; ctx.stroke(); }
        }
      }
      // camisola comprida, larga embaixo e com a barra esfarrapada
      ctx.beginPath(); ctx.moveTo(-9, -98); ctx.quadraticCurveTo(-20, -70, -20, -46);
      ctx.lineTo(-15, -41); ctx.lineTo(-10, -46); ctx.lineTo(-4, -40); ctx.lineTo(2, -46); ctx.lineTo(8, -40); ctx.lineTo(14, -46); ctx.lineTo(20, -42);
      ctx.quadraticCurveTo(22, -70, 10, -98); ctx.closePath();
      ctx.fillStyle = F('#c6d4f0'); ctx.fill(); ctx.strokeStyle = escurecer('#c6d4f0'); ctx.lineWidth = 3; ctx.stroke();
      linha(-4, -92, -8, -50, 'rgba(90,110,160,0.35)', 1.6); linha(6, -92, 10, -52, 'rgba(90,110,160,0.35)', 1.6);
      if (est >= 1) { ctx.beginPath(); ctx.moveTo(14, -52); ctx.lineTo(10, -62); ctx.lineTo(16, -68); ctx.strokeStyle = escurecer('#c6d4f0'); ctx.lineWidth = 2; ctx.stroke(); }
      // braços magros esticados para a frente, mãos ossudas com unhas compridas, pontudas e curvas
      function maoUnhas(sx, sy, ex, ey, wx, wy, cor, k) {
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(wx, wy);
        ctx.strokeStyle = escurecer(F(cor)); ctx.lineWidth = 8; ctx.stroke();
        ctx.strokeStyle = F(cor); ctx.lineWidth = 4.5; ctx.stroke();
        var ang = Math.atan2(wy - ey, wx - ex);
        ctx.save(); ctx.translate(wx, wy); ctx.rotate(ang);
        // dedos finos e, na ponta de cada um, a unha que nasce do dedo e se curva para baixo
        for (var f = 0; f < 4; f++) {
          var fy = -4.5 + f * 3, fl = [9, 11, 10, 7][f];
          linha(1, fy * 0.6, fl, fy, escurecer(F(cor)), 4.4);
          linha(1, fy * 0.6, fl, fy, F(cor), 2.4);
          ctx.beginPath();
          ctx.moveTo(fl - 1, fy - 1.6);
          ctx.quadraticCurveTo(fl + 11 * k, fy - 1.5, fl + 16 * k, fy + 5 * k);
          ctx.quadraticCurveTo(fl + 8 * k, fy + 1.4, fl - 1, fy + 1.4);
          ctx.closePath();
          ctx.fillStyle = F(unha); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.3; ctx.stroke();
        }
        elip(0, 0, 5, 4.5, 0, F(cor), CONT, 1.8);
        ctx.restore();
      }
      maoUnhas(8, -92, 2 - garra * 4, -74, -16 - garra * 6, -76 - garra * 2, peleEsc, 0.9);
      ctx.save(); ctx.rotate(-0.02);
      linha(-2, -100, -3, -108, escurecer(pele), 9); linha(-2, -100, -3, -108, F(pele), 5);
      ctx.restore();
      maoUnhas(-7, -94, -18 - garra * 6, -78, -30 - garra * 12, -66 - garra * 4, pele, 1.1);
      // cabeça magra, queixo comprido e nariz adunco
      ctx.beginPath();
      ctx.moveTo(-14, hy - 10); ctx.quadraticCurveTo(-12, hy - 22, 2, hy - 22); ctx.quadraticCurveTo(14, hy - 20, 14, hy - 6);
      ctx.quadraticCurveTo(14, hy + 8, 4, hy + 16); ctx.quadraticCurveTo(-4, hy + 21, -10, hy + 17);
      ctx.quadraticCurveTo(-16, hy + 6, -14, hy - 10); ctx.closePath();
      ctx.fillStyle = F(pele); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-12, hy - 2); ctx.quadraticCurveTo(-23, hy + 3, -19, hy + 8); ctx.quadraticCurveTo(-15, hy + 7, -12, hy + 6); ctx.closePath();
      ctx.fillStyle = F(pele); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
      // franja: a frente da mesma massa de cabelo, caindo na testa
      ctx.beginPath(); ctx.moveTo(-17, hy - 6); ctx.quadraticCurveTo(-18, hy - 24, -2, hy - 25); ctx.quadraticCurveTo(14, hy - 25, 18, hy - 8);
      ctx.lineTo(12, hy - 13); ctx.lineTo(8, hy - 9); ctx.lineTo(3, hy - 15); ctx.lineTo(-3, hy - 11); ctx.lineTo(-8, hy - 16); ctx.lineTo(-12, hy - 10); ctx.closePath();
      ctx.fillStyle = F(cab); ctx.fill(); ctx.strokeStyle = escurecer(cab); ctx.lineWidth = 2.5; ctx.stroke();
      // olhos fundos com olheiras roxas, um maior que o outro, íris vermelha acesa e pupila miudinha
      var fecha = !!m || pisa > 0.6;
      elip(-7, hy - 2, 7, 6.2, 0, 'rgba(70,30,70,0.45)'); elip(6, hy - 2.5, 5.8, 5.2, 0, 'rgba(70,30,70,0.45)');
      olho.iris = '#e8392f'; olho.medo = true;
      olho(-7, hy - 2, 5.6, -0.6, 0, fecha); olho(6, hy - 2.5, 4.4, -0.6, 0, fecha);
      olho.iris = null; olho.medo = false;
      sobrancelha(-14, hy - 9, -3, hy - 6); sobrancelha(10, hy - 9, 2, hy - 6);
      // risinho torto com um dente
      ctx.beginPath(); ctx.moveTo(-11, hy + 10); ctx.quadraticCurveTo(-4, hy + 14, 3, hy + 8);
      ctx.strokeStyle = '#4a2f22'; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-5, hy + 11.5); ctx.lineTo(-3.5, hy + 15); ctx.lineTo(-2, hy + 11); ctx.closePath(); ctx.fillStyle = '#f3ecd0'; ctx.fill();
      linha(-1, hy + 3, 1, hy + 5, 'rgba(120,70,40,0.4)', 1.2);
      estrelinhasParalisado(st, hy - 34, t);
    });
  }

  // Cabra-Cabriola: cabrita preta de olhos vermelhos que solta fogo pelas ventas
  function drawCabraCabriola(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0, anda = andarDe(st, 7);
      sombra(0, 0, 36, 7);
      morteLenda(m);
      virarSePrecisa(st);
      var pelo = '#3d3550';
      // patas (4)
      var pts = [[-22, 1], [-10, -1], [14, 1], [26, -1]];
      for (var i = 0; i < 4; i++) {
        var fase = i % 2 ? anda : -anda;
        perna(pts[i][0], -34, pts[i][0] + fase * 6, -6, pelo, 5);
        elip(pts[i][0] + fase * 6, -4, 4.5, 3.5, 0, F('#1d1a24'));
      }
      // corpo
      elip(2, -44, 32, 18, 0, F(pelo), CONT, 3);
      elip(4, -38, 22, 9, 0, F('#544a6a'));
      // rabinho
      elip(34, -54, 5, 9, 0.8, F(pelo), CONT, 2);
      // pescoço e cabeça
      var come = inclinarAtaque(st, 5);
      ctx.save(); ctx.translate(-26 - Math.abs(come) * 3, -62);
      elip(4, 8, 10, 16, 0.5, F(pelo), CONT, 3);
      // chifres curvados
      for (var s = 0; s < 2; s++) {
        ctx.beginPath(); ctx.moveTo(2 + s * 9, -18); ctx.bezierCurveTo(14 + s * 9, -40, 30 + s * 6, -32, 26 + s * 6, -18);
        ctx.strokeStyle = escurecer('#e0c890'); ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke();
        ctx.strokeStyle = F('#e0c890'); ctx.lineWidth = 5; ctx.stroke();
      }
      elip(0, -6, 20, 18, -0.2, F(pelo), CONT, 3);
      // focinho
      elip(-16, 2, 11, 9, 0, F('#5a5070'), CONT, 2.5);
      circ(-21, 0, 2.2, '#1d1a24'); circ(-14, -1, 2.2, '#1d1a24');
      // barbicha
      ctx.beginPath(); ctx.moveTo(-14, 10); ctx.lineTo(-18, 24); ctx.lineTo(-10, 12); ctx.fillStyle = F('#5a5070'); ctx.fill();
      // orelha
      elip(12, -6, 10, 4, 0.5, F('#5a5070'), CONT, 2);
      olho.iris = '#e8392f';
      olho(-6, -10, 7.5, -1, 0, !!m); olho(6, -11, 6.5, -1, 0, !!m);
      olho.iris = null;
      sobrancelha(-12, -19, -1, -16);
      // fogo pelas ventas
      if ((st.atacando > 0 || st.estado === 'comendo') && !m) {
        ctx.save(); ctx.translate(-26, 0); ctx.rotate(-Math.PI / 2);
        chama(0, 0, 26 + (RM ? 0 : Math.sin(t * 20) * 4), 12, t, false);
        ctx.restore();
      } else if (!RM && est < 2) {
        var fumo = (t * 0.8) % 1;
        circ(-26 - fumo * 10, -2 - fumo * 8, 3 + fumo * 4, 'rgba(160,160,170,' + (0.5 * (1 - fumo)) + ')');
      }
      ctx.restore();
      estrelinhasParalisado(st, -88, t);
    });
  }

  // Labatut: o gigante do sertão — peludo, um olho só na testa, braços compridos e pés redondos
  function drawLabatut(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0, anda = andarDe(st, 2.6);
      sombra(0, 0, 56, 12);
      morteLenda(m);
      virarSePrecisa(st);
      var pelo = '#8a5a3a', pele = '#c98a5a';
      // golpe: ergue o braço e bate
      var golpe = st.estado === 'comendo' && st.golpeT != null ? Math.max(0, 1 - st.golpeT / 3) : 0;
      // gigante parrudo: pernas grossas e pés largos
      perna(-24, -70, -26 + anda * 10, -14, pelo, 26);
      perna(24, -70, 26 - anda * 10, -14, pelo, 26);
      elip(-27 + anda * 10, -10, 19, 13, 0, F('#6e4a2e'), CONT, 3);
      elip(27 - anda * 10, -10, 19, 13, 0, F('#6e4a2e'), CONT, 3);
      // corpão peludo
      ctx.beginPath();
      for (var i = 0; i <= 20; i++) {
        var a = i * TAU / 20, r = i % 2 ? 46 : 50;
        var px = Math.cos(a) * r * 1.22, py = -110 + Math.sin(a) * r * 1.05;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fillStyle = F(pelo); ctx.fill(); ctx.strokeStyle = escurecer(pelo); ctx.lineWidth = 3.5; ctx.stroke();
      elip(0, -100, 38, 31, 0, F('#a87050'));
      if (est >= 1) { linha(14, -128, 22, -112, escurecer(pelo), 3); linha(22, -112, 16, -100, escurecer(pelo), 3); }
      // braço de trás
      perna(44, -132, 62, -80 + anda * 4, pelo, 20);
      circ(62, -76 + anda * 4, 14, F(pele), CONT, 3);
      // cabeça (grande, quase metade do corpo)
      var hy = -178;
      for (var h = 0; h < 11; h++) {
        var ha = Math.PI * 0.95 + h * Math.PI * 1.1 / 10;
        elip(Math.cos(ha) * 40, hy + Math.sin(ha) * 36, 16, 11, ha, F(est >= 2 ? '#6a4228' : '#5a3a22'), CONT, 2.5);
      }
      elip(0, hy, 38, 36, 0, F(pele), CONT, 3.5);
      brilho(-18, hy - 16, 8, 5, -0.5, 0.3);
      // olho único na testa
      olho.iris = '#2f8fd8';
      olho(-4, hy - 10, 16, -0.8, 0, !!m);
      olho.iris = null;
      sobrancelha(-22, hy - 30, 12, hy - 30);
      elip(-24, hy + 6, 6, 8, 0, F('#b07048'), CONT, 2);
      // boca com dentes de cachorro
      ctx.beginPath(); ctx.moveTo(-26, hy + 16); ctx.quadraticCurveTo(-6, hy + 28 + golpe * 4, 14, hy + 16); ctx.closePath();
      ctx.fillStyle = '#5a1a14'; ctx.fill(); ctx.strokeStyle = '#3a1410'; ctx.lineWidth = 2.5; ctx.stroke();
      for (var d = 0; d < 2; d++) { ctx.beginPath(); ctx.moveTo(-18 + d * 20, hy + 17); ctx.lineTo(-15 + d * 20, hy + 25); ctx.lineTo(-12 + d * 20, hy + 17); ctx.fillStyle = '#fff'; ctx.fill(); }
      bochecha(-30, hy + 8, 6);
      // braço da frente com a mão aberta (golpe)
      ctx.save(); ctx.translate(-46, -132); ctx.rotate(-0.4 - golpe * 1.8 + (golpe > 0.9 ? 2.2 : 0));
      perna(0, 0, -6, 52, pelo, 21);
      circ(-6, 58, 16, F(pele), CONT, 3);
      ctx.restore();
      estrelinhasParalisado(st, hy - 40, t);
    });
  }
