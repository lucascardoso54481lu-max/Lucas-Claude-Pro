  /* ================= PERSONAGENS DO CAPÍTULO 3 (Beira do Rio) =================
     Mesmo estilo: cores chapadas, contorno em duas passadas, sombra só como elipse suave no chão.
     A Taboa é a única atiradora nova: o cano em cima da espiga é a boca (uma boca só). */

  // ondinha em volta de quem está dentro d'água (anel claro + reflexo)
  function aneisAgua(rx, t) {
    var k = RM ? 0 : Math.sin(t * 3) * 0.06;
    elip(0, -2, rx * (1 + k), rx * 0.22, 0, 'rgba(160,225,255,0.35)', 'rgba(230,250,255,0.85)', 2);
    elip(0, -2, rx * 0.66 * (1 - k), rx * 0.14, 0, null, 'rgba(230,250,255,0.6)', 1.5);
  }

  /* ---------------- plantas do rio ---------------- */
  // Vitória-régia: folhona redonda com a borda virada; não tem rosto (é o "chão" das outras)
  function drawVitoria(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0;
      if (m) { ctx.translate(0, m * 10); ctx.globalAlpha *= 1 - m; }
      var bob = RM ? 0 : Math.sin(t * 1.6) * 1.5;
      ctx.translate(0, bob);
      elip(0, -6, 48, 15, 0, F('#3e9a3a'), escurecer('#3e9a3a'), 3);
      elip(0, -9, 41, 11, 0, F('#5cbf4a'));
      // nervuras saindo do centro
      for (var i = 0; i < 10; i++) {
        var a = i / 10 * TAU;
        linha(0, -9, Math.cos(a) * 36, -9 + Math.sin(a) * 9, 'rgba(40,110,40,0.35)', 1.5);
      }
      // cortinho da folha
      ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(40, -14); ctx.lineTo(40, -4); ctx.closePath();
      ctx.fillStyle = F('#3e9a3a'); ctx.fill();
      // borda virada para cima (aba vermelhinha)
      ctx.beginPath(); ctx.ellipse(0, -6, 48, 15, 0, Math.PI * 1.05, Math.PI * 1.95);
      ctx.strokeStyle = F('#c0504a'); ctx.lineWidth = 3; ctx.stroke();
      // florzinha
      for (var p = 0; p < 6; p++) {
        var pa = p / 6 * TAU;
        elip(-26 + Math.cos(pa) * 5, -14 + Math.sin(pa) * 2.5, 5, 2.6, pa, F('#ffd1e0'), escurecer('#ffd1e0'), 1.5);
      }
      circ(-26, -15, 2.6, F('#ffd84d'));
    });
  }

  // Aguapé Agarrador: rosetinha de folhas boiando, flor lilás e raízes compridas; cara de quem não quer conversa
  function drawAguape(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0;
      if (m) { ctx.translate(0, m * 14); ctx.globalAlpha *= 1 - m; }
      var bob = RM ? 0 : Math.sin(t * 1.9) * 1.6;
      ctx.translate(0, bob);
      // raízes debaixo d'água
      for (var r = -2; r <= 2; r++) {
        var bal = RM ? 0 : Math.sin(t * 2 + r) * 3;
        ctx.beginPath(); ctx.moveTo(r * 6, -4); ctx.quadraticCurveTo(r * 9 + bal, 6, r * 7 - bal, 14);
        ctx.strokeStyle = 'rgba(60,40,70,0.55)'; ctx.lineWidth = 2; ctx.stroke();
      }
      // folhas redondinhas com pecíolo inchado
      var cores = ['#4fae44', '#3f9c3a'];
      for (var i = 0; i < 5; i++) {
        var a = Math.PI + (i + 0.5) / 5 * Math.PI, lx = Math.cos(a) * 24, ly = -10 + Math.sin(a) * 14;
        elip(lx * 0.6, ly * 0.6 - 4, 6, 9, a + Math.PI / 2, F('#7ccf5a'), escurecer('#7ccf5a'), 2.5);
        elip(lx, ly - 10, 13, 11, 0, F(cores[i % 2]), escurecer(cores[i % 2]), 2.5);
        brilho(lx - 4, ly - 14, 4, 2.5, -0.4, 0.3);
      }
      // corpo (bulbo) com o rosto
      elip(0, -18, 18, 15, 0, F('#6cc650'), escurecer('#6cc650'), 3);
      olho.iris = '#4a7a2a';
      olho(-7, -21, 5.5, -0.6, 0, !!m); olho(6, -21, 5, -0.6, 0, !!m);
      olho.iris = null;
      palpebra(-7, -21, 5.5, '#6cc650', 0.45, 0.25); palpebra(6, -21, 5, '#6cc650', 0.45, -0.25);
      bocaBrava(0, -11, 5, 1);
      // flor lilás em espiga
      linha(4, -30, 6, -52, F('#4f9a3a'), 3);
      for (var f = 0; f < 4; f++) {
        var fy = -48 - f * 7, fx = 6 + (f % 2 ? 4 : -4);
        elip(fx, fy, 7, 5, f % 2 ? 0.3 : -0.3, F('#b48ce0'), escurecer('#b48ce0'), 2);
        circ(fx, fy - 1, 1.8, F('#ffd84d'));
      }
    });
  }

  // Taboa: espiga marrom (a cabeça) num talo alto; o cano em cima da espiga é a boca
  function drawTaboa(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0, coice = st.acao || 0;
      sombra(0, 0, 22, 5);
      morrePlanta(m);
      respirar(t, 0.02);
      // folhas compridas da base
      folha(-4, -2, -30, -70, F('#5aa84a'), 0.12);
      folha(4, -2, 26, -62, F('#4c9a40'), 0.13);
      folha(0, -2, -12, -50, F('#68b852'), 0.14);
      // talo
      caixa(-3, -96, 6, 96, 3, F('#7fb24a'), escurecer('#7fb24a'), 2.5);
      ctx.save(); ctx.translate(0, -116 + coice * 3); ctx.scale(1 - coice * 0.06, 1 + coice * 0.06);
      if (!m && !st.dormindo) tremer(t, 0.3);
      // espiga (cabeça) marrom aveludada
      caixa(-15, -30, 30, 62, 15, F('#7a4a26'), escurecer('#7a4a26'), 3);
      caixa(-11, -24, 8, 48, 4, F('#8f5a30'));
      brilho(-8, -20, 4, 10, 0, 0.25);
      // cano em cima, apontando para a frente: a boca
      ctx.save(); ctx.translate(0, -30); ctx.rotate(-0.75);
      bocaCano(0, 0, 18, 12, '#9a6a3a', coice);
      ctx.restore();
      // pontinha do talo saindo de cima
      linha(-6, -32, -10, -44, F('#7fb24a'), 3);
      // rosto rabugento
      var fechado = m || st.dormindo;
      olho.iris = '#c08a3a';
      olho(-6, -6, 6, 0.8, 0, fechado); olho(7, -6, 5.5, 0.8, 0, fechado);
      olho.iris = null;
      if (!fechado) { sobrancelha(-12, -15, -2, -12); sobrancelha(12, -15, 3, -12); }
      ctx.restore();
    });
  }

  // Cana-Facão: touceira de cana com gomos e uma folha afiada que parece facão; brava
  function drawCanaFacao(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0;
      sombra(0, 0, 24, 6);
      morrePlanta(m);
      respirar(t, 0.02);
      var bal = RM ? 0 : Math.sin(t * 2.2) * 0.06;
      // canas de trás
      for (var k = -1; k <= 1; k += 2) {
        ctx.save(); ctx.translate(k * 14, 0); ctx.rotate(k * 0.12 + bal);
        caixa(-4, -70, 8, 70, 4, F('#a8b84a'), escurecer('#a8b84a'), 2.5);
        for (var g = 1; g < 4; g++) linha(-4, -g * 17, 4, -g * 17, F('#7f8f2a'), 2);
        folha(0, -66, k * 22, -96, F('#5aa84a'), 0.14);
        ctx.restore();
      }
      // cana da frente (o corpo, com rosto)
      ctx.save(); ctx.rotate(bal * 0.5);
      caixa(-12, -86, 24, 86, 10, F('#c8c45a'), escurecer('#c8c45a'), 3);
      for (var g2 = 1; g2 < 4; g2++) linha(-12, -g2 * 21, 12, -g2 * 21, F('#9a9a3a'), 2.5);
      brilho(-6, -60, 3, 14, 0, 0.3);
      // a folha-facão erguida
      ctx.save(); ctx.translate(10, -64); ctx.rotate(-0.9 + (RM ? 0 : Math.sin(t * 3) * 0.06));
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(26, -8, 52, -2); ctx.quadraticCurveTo(28, 6, 0, 6); ctx.closePath();
      ctx.fillStyle = F('#4fae44'); ctx.fill(); ctx.strokeStyle = escurecer('#4fae44'); ctx.lineWidth = 2.5; ctx.stroke();
      linha(4, 2, 44, -1, 'rgba(255,255,255,0.45)', 1.5);
      ctx.restore();
      folha(-6, -84, -26, -108, F('#5aa84a'), 0.16);
      var fechado = m || st.dormindo;
      olho.iris = '#6a7a1a';
      olho(-5, -50, 5.5, 0.7, 0, fechado); olho(6, -50, 5, 0.7, 0, fechado);
      olho.iris = null;
      if (!fechado) { sobrancelha(-11, -59, -1, -55); sobrancelha(11, -59, 2, -55); }
      bocaBrava(0, -38, 5, 0);
      ctx.restore();
    });
  }

  // Leque de Buriti: folha em leque de palmeira num tronquinho; medrosa (vai abanar e sair correndo)
  function drawLeque(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0;
      var abre = st.pavio != null ? Math.max(0, Math.min(1, 1 - st.pavio)) : 0;
      sombra(0, 0, 20, 5);
      morrePlanta(m);
      caixa(-6, -40, 12, 40, 5, F('#9a6a3a'), escurecer('#9a6a3a'), 2.5);
      for (var a = 1; a < 4; a++) linha(-6, -a * 10, 6, -a * 10 - 3, F('#7a4a26'), 2);
      // leque: fatias em semicírculo
      var abano = RM ? 0 : Math.sin(t * (2 + abre * 14)) * (0.04 + abre * 0.25);
      ctx.save(); ctx.translate(0, -42); ctx.rotate(abano);
      var n = 9, raio = 46 + abre * 8;
      for (var i = 0; i < n; i++) {
        var ang = Math.PI + 0.15 + i / (n - 1) * (Math.PI - 0.3);
        var cx = Math.cos(ang) * raio, cy = Math.sin(ang) * raio;
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang - 0.15) * raio * 0.9, Math.sin(ang - 0.15) * raio * 0.9);
        ctx.lineTo(cx, cy);
        ctx.lineTo(Math.cos(ang + 0.15) * raio * 0.9, Math.sin(ang + 0.15) * raio * 0.9);
        ctx.closePath();
        var cor = i % 2 ? '#5fb04a' : '#4c9e3e';
        ctx.fillStyle = F(cor); ctx.fill(); ctx.strokeStyle = escurecer(cor); ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.restore();
      // carinha medrosa no centro do leque
      circ(0, -44, 13, F('#e8c27a'), escurecer('#e8c27a'), 2.5);
      olho.medo = !m;
      olho(-5, -46, 4.5, 0, 0, !!m); olho(5, -46, 4.5, 0, 0, !!m);
      olho.medo = false;
      if (!m) { bocaMedo(0, -37, 4); gotaSuor(12, -52, 0.7); }
    });
  }

  // Mandioca Raizuda: ramas de folha em mão aberta num caule e a raiz grossa aparecendo na terra; brava
  function drawMandioca(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0, est = st.estagio || 0;
      sombra(0, 0, 26, 6);
      morrePlanta(m);
      // raízes saindo para os lados (por cima da terra)
      for (var s = -1; s <= 1; s += 2) {
        ctx.save(); ctx.translate(s * 10, -4); ctx.rotate(s * -0.25);
        caixa(s > 0 ? -6 : -24, -4, 30, 10, 5, F('#8a5a2e'), escurecer('#8a5a2e'), 2.5);
        ctx.restore();
      }
      respirar(t, 0.018);
      // raiz principal (corpo) com o rosto
      ctx.beginPath(); ctx.moveTo(-18, -6); ctx.quadraticCurveTo(-22, -40, -6, -58); ctx.lineTo(6, -58); ctx.quadraticCurveTo(22, -40, 18, -6); ctx.closePath();
      ctx.fillStyle = F('#9a6634'); ctx.fill(); ctx.strokeStyle = escurecer('#9a6634'); ctx.lineWidth = 3; ctx.stroke();
      for (var r = 0; r < 3; r++) linha(-12 + r * 2, -46 + r * 14, -4 + r * 2, -44 + r * 14, F('#7a4a22'), 1.8);
      if (est >= 1) { ctx.beginPath(); ctx.moveTo(10, -40); ctx.lineTo(6, -30); ctx.lineTo(12, -22); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke(); }
      // caule e folhas em mão aberta
      linha(0, -58, -2, -78, F('#b0503a'), 4);
      for (var f = 0; f < 2; f++) {
        ctx.save(); ctx.translate(f ? 6 : -6, -78 - f * 6); ctx.rotate(f ? 0.4 : -0.4);
        for (var d = -2; d <= 2; d++) folha(0, 0, d * 9, -24 + Math.abs(d) * 4, F(d % 2 ? '#4c9e3e' : '#5fb04a'), 0.22);
        ctx.restore();
      }
      var fechado = m || st.dormindo;
      olho.iris = '#6a3a1a';
      olho(-7, -36, 6, 0.6, 0, fechado); olho(7, -36, 5.5, 0.6, 0, fechado);
      olho.iris = null;
      if (!fechado) { palpebra(-7, -36, 6, '#9a6634', 0.4, 0.2); palpebra(7, -36, 5.5, '#9a6634', 0.4, -0.2); }
      bocaBrava(0, -22, 6, 1);
    });
  }

  /* ---------------- lendas do rio ---------------- */
  // Caboclo-d'Água: baixinho, peludo, esverdeado, cabeçona e cabelo de alga
  function drawCaboclo(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0, anda = andarDe(st, 6);
      sombra(0, 0, 22, 5);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 5);
      var pele = '#6aa58a', pelo = '#4a7a5a';
      perna(-6, -26, -7 + anda * 6, -3, pele, 7);
      perna(6, -26, 7 - anda * 6, -3, pele, 7);
      elip(-10 + anda * 6, -2, 8, 3.5, 0, F('#3f7a5a'), CONT, 2);
      elip(3 - anda * 6, -2, 8, 3.5, 0, F('#3f7a5a'), CONT, 2);
      // corpo peludo
      ctx.beginPath();
      for (var i = 0; i <= 18; i++) {
        var a = i / 18 * TAU, r = i % 2 ? 19 : 22;
        var bx = Math.cos(a) * r, by = -44 + Math.sin(a) * r * 0.95;
        if (i === 0) ctx.moveTo(bx, by); else ctx.lineTo(bx, by);
      }
      ctx.closePath(); ctx.fillStyle = F(pelo); ctx.fill(); ctx.strokeStyle = escurecer(pelo); ctx.lineWidth = 3; ctx.stroke();
      elip(0, -40, 12, 12, 0, F('#8cc0a2'));
      perna(-16, -48, -28 - Math.abs(come) * 6, -40, pele, 6);
      circ(-29 - Math.abs(come) * 6, -40, 5, F(pele), CONT, 2);
      perna(16, -48, 24, -34 + anda * 3, pele, 6);
      // cabeçona
      var hy = -84;
      elip(0, hy, 26, 24, 0, F(pele), CONT, 3);
      brilho(-12, hy - 12, 7, 4, -0.5, 0.3);
      // cabelo de alga escorrendo
      for (var h = -3; h <= 3; h++) {
        ctx.beginPath(); ctx.moveTo(h * 7, hy - 20); ctx.quadraticCurveTo(h * 9 + 3, hy - 34, h * 8 + 6, hy - 26);
        ctx.strokeStyle = F('#2f6a3a'); ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke();
      }
      // orelhas pontudas
      for (var s = -1; s <= 1; s += 2) { ctx.beginPath(); ctx.moveTo(s * 22, hy - 4); ctx.lineTo(s * 34, hy - 12); ctx.lineTo(s * 24, hy + 6); ctx.closePath(); ctx.fillStyle = F(pele); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke(); }
      olho.iris = '#d0a020';
      olho(-9, hy - 2, 8, -0.8, 0, !!m); olho(8, hy - 3, 7.5, -0.8, 0, !!m);
      olho.iris = null;
      sobrancelha(-16, hy - 13, -4, hy - 10); sobrancelha(15, hy - 13, 3, hy - 10);
      if (est >= 1) elip(14, hy + 10, 4, 2.5, 0, 'rgba(40,80,60,0.35)');
      if (st.estado === 'comendo') elip(-4, hy + 12, 5, 3 + Math.abs(come) * 3, 0, '#2a3a2a', CONT, 2);
      else { ctx.beginPath(); ctx.moveTo(-9, hy + 12); ctx.quadraticCurveTo(-2, hy + 16, 5, hy + 11); ctx.strokeStyle = '#2a3a2a'; ctx.lineWidth = 2.5; ctx.stroke(); }
      estrelinhasParalisado(st, hy - 24, t);
    });
  }

  // Cabeça de Cuia: rapaz magrinho com uma cabeçona em forma de cuia; mergulhado só aparecem bolhas
  function drawCabecaCuia(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0, anda = andarDe(st, 5);
      if (st.mergulhado) {
        // só o topo da cuia e umas bolhinhas
        aneisAgua(26, t);
        ctx.beginPath(); ctx.ellipse(0, -4, 22, 9, 0, Math.PI, TAU); ctx.closePath();
        ctx.fillStyle = F('#b07a3a'); ctx.fill(); ctx.strokeStyle = escurecer('#b07a3a'); ctx.lineWidth = 2.5; ctx.stroke();
        for (var b = 0; b < 3; b++) {
          var kb = RM ? 0.5 : ((t * 0.8 + b * 0.33) % 1);
          circ(-10 + b * 10, -14 - kb * 30, 3 + b, 'rgba(220,245,255,' + (0.8 - kb * 0.6) + ')', 'rgba(255,255,255,0.9)', 1.5);
        }
        return;
      }
      sombra(0, 0, 20, 5);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 4);
      var pele = '#c48a5a';
      perna(-5, -30, -6 + anda * 5, -3, '#3a5a8a', 6);
      perna(5, -30, 6 - anda * 5, -3, '#3a5a8a', 6);
      // corpo magrinho com camisa rasgada
      caixa(-11, -64, 22, 36, 8, F('#e8e0c8'), CONT, 3);
      if (est >= 1) { ctx.beginPath(); ctx.moveTo(-11, -40); ctx.lineTo(-5, -34); ctx.lineTo(-11, -30); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke(); }
      perna(-9, -58, -24 - Math.abs(come) * 6, -46, pele, 5);
      perna(9, -58, 18, -40 + anda * 3, pele, 5);
      // pescoço fino
      caixa(-4, -74, 8, 12, 3, F(pele), CONT, 2);
      // a cuia (cabeça): meia esfera enorme
      var hy = -104;
      ctx.beginPath(); ctx.ellipse(0, hy + 6, 34, 36, 0, Math.PI * 1.02, Math.PI * 1.98); ctx.quadraticCurveTo(0, hy + 26, -34, hy + 7);
      ctx.closePath(); ctx.fillStyle = F('#b07a3a'); ctx.fill(); ctx.strokeStyle = escurecer('#b07a3a'); ctx.lineWidth = 3.5; ctx.stroke();
      // rosto na frente da cuia
      elip(-4, hy + 8, 24, 18, 0, F(pele), CONT, 3);
      brilho(-18, hy - 16, 8, 4, -0.5, 0.35);
      linha(-26, hy - 8, 26, hy - 10, 'rgba(90,50,20,0.35)', 2);
      olho.iris = '#4a2a10';
      olho(-12, hy + 4, 7, -0.8, 0, !!m); olho(4, hy + 3, 6.5, -0.8, 0, !!m);
      olho.iris = null;
      sobrancelha(-18, hy - 5, -6, hy - 2); sobrancelha(10, hy - 5, -1, hy - 2);
      if (st.estado === 'comendo') elip(-6, hy + 18, 4, 2 + Math.abs(come) * 3, 0, '#4a1a10', CONT, 2);
      else bocaBrava(-5, hy + 19, 5, 1);
      estrelinhasParalisado(st, hy - 34, t);
    });
  }

  // Boto: no rio é o boto cor-de-rosa nadando; na margem é o moço de terno branco e chapéu
  function drawBoto(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var m = st.morte || 0, anda = andarDe(st, 6);
      if (!st.homem) {
        // golfinho rosa saindo da água
        aneisAgua(36, t);
        morteLenda(m);
        virarSePrecisa(st);
        var pul = RM ? 0 : Math.sin((st.idade || 0) * 4) * 4;
        ctx.translate(0, pul);
        ctx.beginPath();
        ctx.moveTo(-40, -30); ctx.quadraticCurveTo(-20, -58, 14, -52); ctx.quadraticCurveTo(38, -44, 40, -12);
        ctx.quadraticCurveTo(10, -4, -26, -18); ctx.closePath();
        ctx.fillStyle = F('#f19ab4'); ctx.fill(); ctx.strokeStyle = escurecer('#f19ab4'); ctx.lineWidth = 3; ctx.stroke();
        elip(-6, -24, 22, 6, -0.1, F('#ffd0de'));
        // focinho comprido
        ctx.beginPath(); ctx.moveTo(-38, -30); ctx.quadraticCurveTo(-56, -30, -60, -26); ctx.quadraticCurveTo(-52, -22, -32, -24); ctx.closePath();
        ctx.fillStyle = F('#f19ab4'); ctx.fill(); ctx.strokeStyle = escurecer('#f19ab4'); ctx.lineWidth = 2.5; ctx.stroke();
        // barbatana
        ctx.beginPath(); ctx.moveTo(4, -52); ctx.lineTo(14, -68); ctx.lineTo(20, -50); ctx.closePath();
        ctx.fillStyle = F('#e07a9a'); ctx.fill(); ctx.strokeStyle = escurecer('#e07a9a'); ctx.lineWidth = 2.5; ctx.stroke();
        brilho(-14, -44, 10, 3, -0.3, 0.4);
        olho.iris = '#3a1a2a';
        olho(-24, -36, 6, -0.6, 0, !!m);
        olho.iris = null;
        ctx.beginPath(); ctx.moveTo(-48, -25); ctx.quadraticCurveTo(-40, -21, -32, -25); ctx.strokeStyle = '#7a2a4a'; ctx.lineWidth = 2; ctx.stroke();
        estrelinhasParalisado(st, -70, t);
        return;
      }
      sombra(0, 0, 20, 5);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 5);
      perna(-5, -34, -6 + anda * 6, -3, '#f4f1ea', 7);
      perna(5, -34, 6 - anda * 6, -3, '#f4f1ea', 7);
      elip(-8 + anda * 6, -2, 8, 3.5, 0, F('#f4f1ea'), CONT, 2);
      elip(4 - anda * 6, -2, 8, 3.5, 0, F('#f4f1ea'), CONT, 2);
      // terno branco
      caixa(-15, -76, 30, 46, 10, F('#f4f1ea'), CONT, 3);
      ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(-7, -60); ctx.lineTo(0, -46); ctx.lineTo(7, -60); ctx.closePath(); ctx.fillStyle = F('#ff8fb0'); ctx.fill();
      perna(-13, -70, -26 - Math.abs(come) * 6, -54, '#f4f1ea', 7);
      circ(-27 - Math.abs(come) * 6, -53, 5, F('#f2a2b8'), CONT, 2);
      perna(13, -70, 20, -50 + anda * 3, '#f4f1ea', 7);
      // cabeça rosada com focinho
      var hy = -98;
      elip(0, hy, 19, 19, 0, F('#f2a2b8'), CONT, 3);
      ctx.beginPath(); ctx.moveTo(-15, hy + 4); ctx.quadraticCurveTo(-32, hy + 6, -34, hy + 10); ctx.quadraticCurveTo(-24, hy + 14, -12, hy + 11); ctx.closePath();
      ctx.fillStyle = F('#f2a2b8'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
      olho.iris = '#3a1a2a';
      olho(-6, hy - 3, 6.5, -0.7, 0, !!m); olho(7, hy - 3, 6, -0.7, 0, !!m);
      olho.iris = null;
      ctx.beginPath(); ctx.moveTo(-26, hy + 11); ctx.quadraticCurveTo(-20, hy + 14, -14, hy + 11); ctx.strokeStyle = '#7a2a4a'; ctx.lineWidth = 2; ctx.stroke();
      // chapéu branco (esconde o furinho da cabeça)
      if (st.chapeu > 0) {
        elip(0, hy - 14, 28, 6, 0, F('#fbf8f0'), CONT, 2.5);
        caixa(-14, hy - 34, 28, 21, 6, F('#fbf8f0'), CONT, 2.5);
        caixa(-14, hy - 20, 28, 5, 2, F('#2a2a2a'));
      } else circ(4, hy - 16, 3, '#7a2a4a');
      estrelinhasParalisado(st, hy - 40, t);
    });
  }

  // Minhocão: cavando só aparece a trilha de terra; fora da terra é uma minhoca gigante em arco
  function drawMinhocao(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      var ond = RM ? 0 : Math.sin((st.idade || 0) * 5);
      if (st.cavando) {
        // montinhos de terra se mexendo
        for (var k = 0; k < 4; k++) {
          var h = 8 + (k === 0 ? 4 : 0) + (RM ? 0 : Math.sin((st.idade || 0) * 6 - k) * 2.5);
          elip(-6 + k * 22, -h * 0.4, 16 - k * 1.5, h, 0, F(k % 2 ? '#8a5a2e' : '#9a6a3a'), escurecer('#8a5a2e'), 2.5);
          circ(-12 + k * 22, -h * 0.7, 2.2, 'rgba(60,30,10,0.5)');
        }
        return;
      }
      sombra(10, 0, 44, 7);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 6);
      // corpo em arco feito de gomos (um contorno só por gomo, do fundo para a frente)
      var segs = 9;
      for (var i = segs - 1; i >= 0; i--) {
        var k2 = i / (segs - 1);
        var sx = -20 + k2 * 76, sy = -18 - Math.sin(k2 * Math.PI) * 34 * (1 - k2 * 0.4) - (i === 0 ? 20 : 0) + ond * 2 * k2;
        var r = 22 - k2 * 8;
        elip(sx, sy, r, r * 0.92, 0, F(i % 2 ? '#d9886a' : '#e39a7a'), escurecer('#d9886a'), 3);
      }
      // cinturinha clara
      elip(14, -48, 10, 12, 0.2, F('#f0b49a'));
      // cabeça
      var hx = -24, hy = -44;
      elip(hx, hy, 26, 24, 0, F('#e39a7a'), CONT, 3);
      brilho(hx - 10, hy - 12, 8, 4, -0.5, 0.35);
      olho.iris = '#5a2a1a';
      olho(hx - 9, hy - 6, 7.5, -0.8, 0, !!m); olho(hx + 7, hy - 7, 7, -0.8, 0, !!m);
      olho.iris = null;
      sobrancelha(hx - 16, hy - 17, hx - 4, hy - 13); sobrancelha(hx + 14, hy - 17, hx + 2, hy - 13);
      var abre = st.estado === 'comendo' ? 4 + Math.abs(come) * 5 : 3;
      elip(hx - 8, hy + 11, 7, abre, 0, '#5a1a14', CONT, 2);
      if (est >= 1) linha(30, -40, 36, -30, CONT, 2);
      // terra caindo do corpo
      circ(4, -60, 3, '#8a5a2e'); circ(30, -46, 2.5, '#8a5a2e');
      estrelinhasParalisado(st, hy - 30, t);
    });
  }

  // Barba Ruiva: criança, moço ou velho (st.etapa); a barba ruiva cresce a cada fase (st.fase)
  function drawBarbaRuiva(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0, etapa = st.etapa || 0;
      var anda = andarDe(st, etapa === 0 ? 9 : (etapa === 2 ? 4 : 6));
      var k = etapa === 0 ? 0.72 : 1;
      sombra(0, 0, 20 * k, 5);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 5);
      ctx.scale(k, k);
      if (etapa === 2) ctx.rotate(-0.08);
      var pele = '#e8b48a', roupa = etapa === 0 ? '#4a8ad0' : '#6a8a3a';
      perna(-5, -32, -6 + anda * 6, -3, '#5a4a3a', 6);
      perna(5, -32, 6 - anda * 6, -3, '#5a4a3a', 6);
      caixa(-14, -72, 28, 42, 10, F(roupa), CONT, 3);
      perna(-12, -66, -24 - Math.abs(come) * 6, -50, roupa, 6);
      circ(-25 - Math.abs(come) * 6, -49, 5, F(pele), CONT, 2);
      perna(12, -66, 20, -46 + anda * 3, roupa, 6);
      if (etapa === 2) { linha(-30, -50, -36, -2, F('#8a5a2e'), 4); }
      var hy = -94;
      elip(0, hy, 21, 21, 0, F(pele), CONT, 3);
      // cabelo: ruivo na criança e no moço, branco no velho
      var cab = etapa === 2 ? '#e8e8e8' : '#d0502a';
      ctx.beginPath(); ctx.ellipse(0, hy - 6, 22, 16, 0, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = F(cab); ctx.fill(); ctx.strokeStyle = escurecer(cab); ctx.lineWidth = 2.5; ctx.stroke();
      // barba ruiva: maior a cada fase, só no moço e no velho
      if (etapa > 0) {
        var bl = 10 + Math.min(10, st.fase || 1) * 2.4 + (etapa === 2 ? 6 : 0);
        ctx.beginPath(); ctx.moveTo(-18, hy + 4); ctx.quadraticCurveTo(-16, hy + 12 + bl, -4, hy + 14 + bl); ctx.quadraticCurveTo(10, hy + 10 + bl, 16, hy + 4);
        ctx.quadraticCurveTo(0, hy + 12, -18, hy + 4); ctx.closePath();
        ctx.fillStyle = F('#d0502a'); ctx.fill(); ctx.strokeStyle = escurecer('#d0502a'); ctx.lineWidth = 2.5; ctx.stroke();
        if (etapa === 2) for (var w = 0; w < 3; w++) linha(-8 + w * 6, hy + 10, -10 + w * 6, hy + 8 + bl, 'rgba(255,255,255,0.45)', 1.5);
      }
      olho.iris = '#3a6aa0';
      olho(-8, hy - 3, etapa === 0 ? 7.5 : 6.5, -0.8, 0, !!m); olho(7, hy - 3, etapa === 0 ? 7 : 6, -0.8, 0, !!m);
      olho.iris = null;
      if (etapa === 2) { linha(-15, hy - 3, 14, hy - 3, 'rgba(60,40,30,0.6)', 1.5); }
      sobrancelha(-14, hy - 12, -3, hy - 9); sobrancelha(13, hy - 12, 2, hy - 9);
      if (etapa === 0) { ctx.beginPath(); ctx.arc(-2, hy + 7, 5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.strokeStyle = '#4a2f22'; ctx.lineWidth = 2.5; ctx.stroke(); }
      else if (st.estado === 'comendo') elip(-3, hy + 9, 4, 2 + Math.abs(come) * 3, 0, '#4a1a10', CONT, 2);
      estrelinhasParalisado(st, hy - 28, t);
    });
  }

  // Cobra Norato: cobra grande verde-escura nadando com a cabeça levantada (corpo de um contorno só)
  function corpoDeCobra(pts, larg0, larg1, cor, barriga) {
    var n = pts.length - 1, esq = [], dir = [];
    for (var i = 0; i <= n; i++) {
      var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)];
      var dx = b[0] - a[0], dy = b[1] - a[1], dl = Math.sqrt(dx * dx + dy * dy) || 1;
      var w = larg0 + (larg1 - larg0) * (i / n);
      esq.push([pts[i][0] - dy / dl * w, pts[i][1] + dx / dl * w]);
      dir.push([pts[i][0] + dy / dl * w, pts[i][1] - dx / dl * w]);
    }
    ctx.beginPath(); ctx.moveTo(esq[0][0], esq[0][1]);
    for (i = 1; i <= n; i++) ctx.lineTo(esq[i][0], esq[i][1]);
    for (i = n; i >= 0; i--) ctx.lineTo(dir[i][0], dir[i][1]);
    ctx.closePath(); ctx.fillStyle = F(cor); ctx.fill();
    ctx.strokeStyle = escurecer(cor); ctx.lineWidth = 3.5; ctx.lineJoin = 'round'; ctx.stroke();
    if (barriga) {
      ctx.beginPath();
      for (i = 0; i <= n; i++) { var p = [pts[i][0] * 0.5 + dir[i][0] * 0.5, pts[i][1] * 0.5 + dir[i][1] * 0.5]; if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
      ctx.strokeStyle = F(barriga); ctx.lineWidth = Math.max(2, (larg0 + larg1) * 0.35); ctx.lineCap = 'round'; ctx.stroke();
    }
  }
  function drawCobraNorato(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      var fase = RM ? 0 : (st.idade || 0) * 4;
      aneisAgua(50, t);
      morteLenda(m);
      virarSePrecisa(st);
      var rabada = st.atacando > 0 ? 1 : 0;
      var pts = [];
      for (var i = 0; i <= 16; i++) {
        var k = i / 16;
        var bx = -30 + k * 120, by = -10 + Math.sin(fase - k * 6) * 7 * k;
        if (i < 4) by = -10 - (4 - i) * 12; // pescoço levantado
        if (rabada && i > 12) by -= (i - 12) * 9;
        pts.push([bx, by]);
      }
      corpoDeCobra(pts, 13, 4, '#3f7a3a', '#c8d87a');
      // manchas
      for (var s = 4; s < 15; s += 3) circ(pts[s][0], pts[s][1] - 3, 3.5, 'rgba(20,50,20,0.5)');
      // cabeça
      var hx = pts[0][0] - 8, hy = pts[0][1] - 6;
      elip(hx, hy, 22, 15, -0.1, F('#4a8a42'), CONT, 3);
      brilho(hx - 6, hy - 9, 7, 3, -0.3, 0.35);
      olho.iris = '#d8b020';
      olho(hx - 4, hy - 5, 6.5, -0.8, 0, !!m);
      olho.iris = null;
      sobrancelha(hx - 11, hy - 14, hx + 2, hy - 11);
      linha(hx - 20, hy + 5, hx - 4, hy + 6, '#1e3a1a', 2);
      if (!m) { ctx.beginPath(); ctx.moveTo(hx - 21, hy + 5); ctx.lineTo(hx - 30, hy + 3); ctx.moveTo(hx - 30, hy + 3); ctx.lineTo(hx - 34, hy); ctx.moveTo(hx - 30, hy + 3); ctx.lineTo(hx - 34, hy + 7); ctx.strokeStyle = '#d0303a'; ctx.lineWidth = 2; ctx.stroke(); }
      if (est >= 2) linha(hx + 8, hy - 12, hx + 14, hy - 4, CONT, 2);
      estrelinhasParalisado(st, hy - 20, t);
    });
  }

  // Ipupiara: homem-peixe cheio de escama, barbatanas na cabeça e nos braços, bocão
  function drawIpupiara(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0, anda = andarDe(st, 3.5);
      aneisAgua(40, t);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 6);
      var esc = '#4a8a9a', barriga = '#bfe0d0';
      var mast = st.estado === 'mastigando' && !RM ? Math.abs(Math.sin((st.idade || 0) * 10)) : 0;
      // corpo grande (de um contorno só)
      ctx.beginPath(); ctx.moveTo(-34, -10); ctx.quadraticCurveTo(-44, -80, -10, -116); ctx.quadraticCurveTo(26, -124, 40, -96); ctx.quadraticCurveTo(48, -50, 34, -10); ctx.closePath();
      ctx.fillStyle = F(esc); ctx.fill(); ctx.strokeStyle = escurecer(esc); ctx.lineWidth = 3.5; ctx.stroke();
      elip(-2, -46, 24, 32, 0, F(barriga));
      // escamas
      for (var r = 0; r < 4; r++) for (var q = 0; q < 3; q++) {
        ctx.beginPath(); ctx.arc(-14 + q * 14 + (r % 2) * 7, -96 + r * 12 + 30, 6, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.strokeStyle = 'rgba(20,60,70,0.4)'; ctx.lineWidth = 1.6; ctx.stroke();
      }
      // barbatana nas costas e na cabeça
      ctx.beginPath(); ctx.moveTo(0, -118); ctx.lineTo(10, -142); ctx.lineTo(22, -128); ctx.lineTo(30, -140); ctx.lineTo(34, -110); ctx.closePath();
      ctx.fillStyle = F('#e0704a'); ctx.fill(); ctx.strokeStyle = escurecer('#e0704a'); ctx.lineWidth = 2.5; ctx.stroke();
      // braços com nadadeira
      perna(-30, -70, -46 - Math.abs(come) * 8, -50 + anda * 2, esc, 9);
      ctx.beginPath(); ctx.moveTo(-40, -64); ctx.lineTo(-54, -74); ctx.lineTo(-48, -56); ctx.closePath(); ctx.fillStyle = F('#e0704a'); ctx.fill(); ctx.strokeStyle = escurecer('#e0704a'); ctx.lineWidth = 2; ctx.stroke();
      circ(-48 - Math.abs(come) * 8, -48 + anda * 2, 8, F(esc), CONT, 2.5);
      perna(32, -70, 42, -44 - anda * 2, esc, 9);
      // cara de peixe
      var hy = -86;
      olho.iris = '#e8c020';
      olho(-18, hy - 6, 9, -0.7, 0, !!m); olho(4, hy - 8, 8.5, -0.7, 0, !!m);
      olho.iris = null;
      sobrancelha(-27, hy - 18, -11, hy - 14);
      // bocão (bochechas cheias quando mastiga)
      if (mast) { elip(-26, hy + 14, 10 + mast * 3, 8 + mast * 2, 0, F(esc), escurecer(esc), 2.5); }
      var abre = st.estado === 'comendo' ? 6 + Math.abs(come) * 6 : (mast ? 2 : 4);
      elip(-14, hy + 16, 15, abre, 0, '#3a1018', CONT, 2.5);
      for (var d = 0; d < 4; d++) { ctx.beginPath(); ctx.moveTo(-24 + d * 6, hy + 16 - abre); ctx.lineTo(-21 + d * 6, hy + 21 - abre); ctx.lineTo(-18 + d * 6, hy + 16 - abre); ctx.fillStyle = '#fff'; ctx.fill(); }
      // guelras
      for (var g = 0; g < 3; g++) { ctx.beginPath(); ctx.arc(18, hy + 4 + g * 6, 6, 0.6 * Math.PI, 1.4 * Math.PI); ctx.strokeStyle = 'rgba(20,60,70,0.5)'; ctx.lineWidth = 2; ctx.stroke(); }
      if (est >= 1) linha(26, -60, 20, -44, CONT, 2);
      estrelinhasParalisado(st, hy - 50, t);
    });
  }

  // Boiúna: a Cobra Grande, de corpo inteiro e contínuo, ocupando os dois caminhos do rio.
  // O ponto (0,0) é o pé no caminho de baixo; a cabeça fica no meio dos dois caminhos.
  function drawBoiuna(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0, ch = st.altLinha || 96;
      var fase = RM ? 0 : (st.idade || 0) * 2.2;
      morteLenda(m);
      virarSePrecisa(st);
      // ondas em volta
      for (var a = 0; a < 3; a++) elip(40 + a * 90, -ch * 0.5 + (a % 2 ? 20 : -20), 60, 10, 0, 'rgba(160,225,255,0.25)', 'rgba(230,250,255,0.7)', 2);
      // corpo serpenteando pelos dois caminhos (de um contorno só)
      var pts = [];
      for (var i = 0; i <= 26; i++) {
        var k = i / 26;
        var bx = -40 + k * 330, by = -ch * 0.55 + Math.sin(fase - k * 7) * ch * 0.42 * Math.min(1, k * 3);
        if (i < 3) by = -ch * 0.55 - (3 - i) * 22;
        pts.push([bx, by]);
      }
      corpoDeCobra(pts, 34, 8, '#26302e', '#5a6a58');
      // escamas claras nas costas
      for (var s = 3; s < 25; s += 2) circ(pts[s][0], pts[s][1] - 12 * (1 - s / 30), 4, 'rgba(120,150,130,0.45)');
      // cabeçona
      var hx = pts[0][0] - 20, hy = pts[0][1] - 4;
      ctx.beginPath(); ctx.moveTo(hx + 50, hy - 26); ctx.quadraticCurveTo(hx - 10, hy - 50, hx - 54, hy - 8); ctx.quadraticCurveTo(hx - 40, hy + 22, hx + 48, hy + 24); ctx.closePath();
      ctx.fillStyle = F('#2e3a36'); ctx.fill(); ctx.strokeStyle = escurecer('#2e3a36'); ctx.lineWidth = 4; ctx.stroke();
      brilho(hx - 14, hy - 26, 16, 5, -0.2, 0.25);
      // olhos que parecem faróis (vermelhos quando está furiosa)
      var cor = st.furiosa ? '#ff3a2a' : '#ffe27a';
      var brilhoOlho = RM ? 0.5 : 0.5 + 0.5 * Math.sin(t * 5);
      for (var e = 0; e < 2; e++) {
        var ox = hx - 16 + e * 26, oy = hy - 20 + e * 2;
        circ(ox, oy, 16, 'rgba(' + (st.furiosa ? '255,60,40' : '255,230,120') + ',' + (0.25 + brilhoOlho * 0.2) + ')');
        circ(ox, oy, 10, F(cor), CONT, 2.5);
        elip(ox, oy, 2.5, 7, 0, '#1a0a0a');
        circ(ox - 3, oy - 3, 2.5, '#fff');
      }
      if (st.furiosa) { sobrancelha(hx - 30, hy - 36, hx - 6, hy - 30); sobrancelha(hx + 22, hy - 36, hx + 2, hy - 30); }
      // boca (abre para engolir)
      var abre = st.atacando > 0 ? 20 : (st.estado === 'comendo' ? 10 : 4);
      ctx.beginPath(); ctx.moveTo(hx - 52, hy + 2); ctx.quadraticCurveTo(hx - 10, hy + 6 + abre, hx + 36, hy + 8); ctx.quadraticCurveTo(hx - 10, hy + 2, hx - 52, hy + 2);
      ctx.fillStyle = '#5a1018'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
      for (var d = 0; d < 2; d++) { ctx.beginPath(); ctx.moveTo(hx - 40 + d * 18, hy + 3); ctx.lineTo(hx - 37 + d * 18, hy + 12); ctx.lineTo(hx - 34 + d * 18, hy + 3); ctx.fillStyle = '#fff'; ctx.fill(); }
      if (!m) { ctx.beginPath(); ctx.moveTo(hx - 52, hy + 3); ctx.lineTo(hx - 66, hy); ctx.lineTo(hx - 72, hy - 5); ctx.moveTo(hx - 66, hy); ctx.lineTo(hx - 72, hy + 5); ctx.strokeStyle = '#d0303a'; ctx.lineWidth = 3; ctx.stroke(); }
      if (est >= 1) { linha(hx + 30, hy - 20, hx + 40, hy - 6, CONT, 2.5); }
      estrelinhasParalisado(st, hy - 50, t);
    });
  }

  /* ---------------- cenário do rio ---------------- */
  // 4 quadros pré-desenhados da água do rio (faixa de 9 colunas × n caminhos)
  var quadrosRio = null;
  function quadrosDaAgua(w, h, k) {
    var chave = w + 'x' + h + '@' + k;
    if (quadrosRio && quadrosRio.chave === chave) return quadrosRio;
    quadrosRio = [];
    for (var q = 0; q < 4; q++) {
      quadrosRio.push(telaFora(w, h, k, (function (q) {
        return function () {
          ctx.fillStyle = gradL(0, 0, 0, h, ['#3f9a8a', '#2f8a86', '#3a9a8e']);
          ctx.fillRect(0, 0, w, h);
          // faixas de correnteza e reflexos que andam um pouquinho a cada quadro
          for (var i = 0; i < 46; i++) {
            var rx = ((pseudo(i * 7) * w + q * 14) % (w + 60)) - 30, ry = 8 + pseudo(i * 7 + 3) * (h - 16);
            var rl = 18 + pseudo(i + 11) * 34;
            ctx.beginPath(); ctx.moveTo(rx, ry); ctx.quadraticCurveTo(rx + rl / 2, ry - 3, rx + rl, ry);
            ctx.strokeStyle = i % 3 ? 'rgba(220,250,240,0.35)' : 'rgba(20,80,70,0.25)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke();
          }
          // reflexo das árvores do fundo
          for (var a = 0; a < 6; a++) elip(80 + a * 170 + q * 2, 10, 50, 7, 0, 'rgba(30,90,60,0.25)');
        };
      })(q)));
    }
    quadrosRio.chave = chave;
    return quadrosRio;
  }
  // tufo de capim alto: 3 quadros (inclinado para a esquerda, reto, para a direita)
  var telasCapim = null;
  function tufosDeCapim(k) {
    if (telasCapim && telasCapim.k === k) return telasCapim;
    telasCapim = [];
    for (var q = 0; q < 3; q++) {
      telasCapim.push(telaFora(120, 110, k, (function (q) {
        return function () {
          ctx.translate(60, 104);
          var inc = (q - 1) * 0.16;
          elip(0, 0, 50, 8, 0, 'rgba(20,40,10,0.16)');
          for (var i = 0; i < 15; i++) {
            var bx = -46 + i * 6.6, alt = 70 + pseudo(i + 3) * 30, cur = (pseudo(i + 9) - 0.5) * 14 + inc * alt;
            var cor = i % 3 === 0 ? '#9ab84a' : (i % 3 === 1 ? '#7fa83a' : '#b0c860');
            ctx.beginPath(); ctx.moveTo(bx - 4, 0); ctx.quadraticCurveTo(bx + cur * 0.4, -alt * 0.5, bx + cur, -alt); ctx.quadraticCurveTo(bx + cur * 0.4 + 2, -alt * 0.5, bx + 4, 0); ctx.closePath();
            ctx.fillStyle = cor; ctx.fill(); ctx.strokeStyle = escurecer(cor); ctx.lineWidth = 1.5; ctx.stroke();
          }
        };
      })(q)));
    }
    telasCapim.k = k;
    return telasCapim;
  }
  // faixa de água da cheia (5 colunas × 1 caminho), já pronta
  var telaCheia = null;
  function aguaDaCheia(w, h, k) {
    var chave = w + 'x' + h + '@' + k;
    if (telaCheia && telaCheia.chave === chave) return telaCheia;
    telaCheia = telaFora(w, h, k, function () {
      caixa(0, 0, w, h, 18, 'rgba(60,160,150,0.78)');
      for (var i = 0; i < 22; i++) {
        var rx = pseudo(i * 5) * (w - 40) + 10, ry = 10 + pseudo(i * 5 + 2) * (h - 20);
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.quadraticCurveTo(rx + 14, ry - 3, rx + 28, ry);
        ctx.strokeStyle = 'rgba(230,250,245,0.5)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke();
      }
    });
    telaCheia.chave = chave;
    return telaCheia;
  }
  // canoa (no lugar do carrinho de pamonha nos caminhos do rio)
  function desenharCanoa(t, correndo) {
    var bal = RM ? 0 : Math.sin(t * 2.4) * 1.5;
    ctx.save(); ctx.translate(0, bal);
    elip(0, -2, 52, 7, 0, 'rgba(230,250,255,0.5)');
    ctx.beginPath(); ctx.moveTo(-48, -24); ctx.quadraticCurveTo(-30, 0, 0, 0); ctx.quadraticCurveTo(34, 0, 50, -24); ctx.lineTo(-48, -24); ctx.closePath();
    ctx.fillStyle = '#9a5a2a'; ctx.fill(); ctx.strokeStyle = escurecer('#9a5a2a'); ctx.lineWidth = 3; ctx.stroke();
    linha(-40, -18, 42, -18, '#c48a4a', 3);
    // carranca na proa (espanta o Caboclo-d'Água)
    circ(46, -30, 8, '#e0b060', escurecer('#e0b060'), 2.5);
    circ(48, -32, 2, '#3a2010');
    // remo
    ctx.save(); ctx.translate(-6, -26); ctx.rotate(correndo && !RM ? Math.sin(t * 16) * 0.5 : -0.3);
    linha(0, 0, -6, 34, '#7a4a22', 4); elip(-6, 36, 5, 10, 0, '#b07a3a', escurecer('#b07a3a'), 2);
    ctx.restore();
    ctx.restore();
  }
  // casinha de palafita no lugar da casa (desenhada no fundo)
  function casinhaPalafita(x0, y0, larg, alt) {
    // estacas
    for (var e = 0; e < 4; e++) caixa(x0 + 6 + e * (larg - 18) / 3, y0 + alt * 0.55, 8, alt * 0.45, 2, '#6a4a2a', escurecer('#6a4a2a'), 2);
    // assoalho e paredes de tábua
    caixa(x0, y0 + alt * 0.5, larg, 12, 3, '#8a5a2e', escurecer('#8a5a2e'), 2.5);
    caixa(x0 + 4, y0 + alt * 0.12, larg - 8, alt * 0.4, 3, '#c48a4a', escurecer('#c48a4a'), 2.5);
    for (var tb = 1; tb < 5; tb++) linha(x0 + 4 + tb * (larg - 8) / 5, y0 + alt * 0.12, x0 + 4 + tb * (larg - 8) / 5, y0 + alt * 0.52, 'rgba(90,50,20,0.4)', 1.5);
    // telhado de palha
    ctx.beginPath(); ctx.moveTo(x0 - 10, y0 + alt * 0.14); ctx.lineTo(x0 + larg / 2, y0 - alt * 0.12); ctx.lineTo(x0 + larg + 10, y0 + alt * 0.14); ctx.closePath();
    ctx.fillStyle = '#d8b45a'; ctx.fill(); ctx.strokeStyle = escurecer('#d8b45a'); ctx.lineWidth = 2.5; ctx.stroke();
    for (var p = 0; p < 6; p++) linha(x0 + p * larg / 5, y0 + alt * 0.1, x0 + larg / 2, y0 - alt * 0.08, 'rgba(140,100,30,0.35)', 1.2);
    // janelinha
    caixa(x0 + larg / 2 - 9, y0 + alt * 0.22, 18, 16, 2, '#5a3a1a', escurecer('#5a3a1a'), 2);
  }
  function arvoreDoRio(x, y, k) {
    caixa(x - 5 * k, y - 30 * k, 10 * k, 30 * k, 3, '#7a5434');
    circ(x, y - 40 * k, 24 * k, '#3f8a3a', escurecer('#3f8a3a'), 2);
    circ(x - 16 * k, y - 30 * k, 16 * k, '#4c9a40', escurecer('#4c9a40'), 2);
    circ(x + 16 * k, y - 30 * k, 16 * k, '#468f3c', escurecer('#468f3c'), 2);
  }
  // fundo do Capítulo 3: céu, mata e ponte de madeira lá atrás
  function fundoDoRio() {
    ceu(110); nuvem(260, 26, 0.55); nuvem(760, 18, 0.5);
    for (var a = 0; a < 12; a++) arvoreDoRio(40 + a * 105 + pseudo(a) * 30, 106, 0.9 + pseudo(a + 4) * 0.4);
    // ponte de madeira
    var py0 = 64;
    caixa(560, py0, 380, 10, 3, '#9a6a3a', escurecer('#9a6a3a'), 2.5);
    for (var e = 0; e < 7; e++) caixa(566 + e * 60, py0 + 8, 8, 40, 2, '#7a4a22', escurecer('#7a4a22'), 2);
    linha(560, py0 - 14, 940, py0 - 14, '#7a4a22', 3);
    for (var r = 0; r < 13; r++) linha(566 + r * 30, py0 - 14, 566 + r * 30, py0, '#7a4a22', 2.5);
  }
