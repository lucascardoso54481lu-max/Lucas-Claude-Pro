  /* ================= LENDAS DA FLORESTA AMAZÔNICA (3.7) =================
     Caipora (montada e a pé), Pé de Garrafa, Matinta Perera (andando e voando), Anhangá,
     Comadre Fulozinha, Curupira Ancião e Mapinguari, no mesmo padrão das lendas redesenhadas:
     membros com cotovelo e joelho, mãos com dedos, pés com dedos (ou cascos), volume com luz e sombra.
     Todas andam para a esquerda com os pés em (0, 0). Os olhos usam olho() para a espiral do Berrante.
     Só desenho: vida, velocidade, comportamento e área de acerto não mudam. */

  // forma fechada por pontos (x, y, x, y, ...) com curvas suaves entre os pontos médios
  function formaLisa(pts, fill, stroke, lw) {
    var n = pts.length / 2;
    ctx.beginPath();
    var mx = (pts[(n - 1) * 2] + pts[0]) / 2, my = (pts[(n - 1) * 2 + 1] + pts[1]) / 2;
    ctx.moveTo(mx, my);
    for (var i = 0; i < n; i++) {
      var x = pts[i * 2], y = pts[i * 2 + 1], j = (i + 1) % n;
      ctx.quadraticCurveTo(x, y, (x + pts[j * 2]) / 2, (y + pts[j * 2 + 1]) / 2);
    }
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2.5; ctx.lineJoin = 'round'; ctx.stroke(); }
  }
  // contorno peludo: elipse com tufos pontudos
  function peloTufos(cx, cy, rx, ry, n, fundo, fill, stroke, lw, sem) {
    ctx.beginPath();
    for (var i = 0; i <= n * 2; i++) {
      var a = i / (n * 2) * TAU, r = i % 2 ? 1 : 1.13 + pseudo(i + (sem || 0)) * 0.08;
      var x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.lineJoin = 'round'; ctx.stroke(); }
  }
  // risquinhos de pelo
  function riscosPelo(cx, cy, rx, ry, n, cor, sem) {
    if (BRANCO) return;
    for (var i = 0; i < n; i++) {
      var a = pseudo(i + sem) * TAU, r = Math.sqrt(pseudo(i + sem + 40));
      var x = cx + Math.cos(a) * rx * r * 0.85, y = cy + Math.sin(a) * ry * r * 0.85;
      linha(x, y, x + 2, y + 6, cor, 1.5);
    }
  }
  // folha de mata (com nervura), para saias, cipós e galhos
  function folhaMata(x, y, comp, larg, ang, cor) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(comp * 0.45, -larg, comp, 0); ctx.quadraticCurveTo(comp * 0.45, larg, 0, 0); ctx.closePath();
    ctx.fillStyle = F(cor); ctx.fill(); ctx.strokeStyle = escurecer(F(cor)); ctx.lineWidth = 1.5; ctx.stroke();
    linha(1, 0, comp * 0.8, 0, 'rgba(0,0,0,0.2)', 1);
    ctx.restore();
  }
  // saia de folhas em camadas (cintura em y, de x0 a x1)
  function saiaFolhas(x0, x1, y, comp, t, anda, camadas) {
    var verdes = ['#2f7a2c', '#4a9a3a', '#6cb64a', '#3d8f4f', '#8cc65a'];
    for (var cam = 0; cam < (camadas || 2); cam++) {
      var nf = 7 - cam;
      for (var i = 0; i < nf; i++) {
        var ax = x0 + i * ((x1 - x0) / (nf - 1)) + cam * 1.5, sw = (RM ? 0 : Math.sin(t * 3 + i + cam) * 0.08) + anda * 0.1;
        folhaMata(ax, y + cam * 3, comp - cam * 3 + (i % 3) * 2, 4.2 - cam * 0.6, Math.PI / 2 + 0.28 - i * (0.56 / nf) + sw, verdes[(i * 2 + cam * 3) % verdes.length]);
      }
    }
    linha(x0 - 1, y, x1 + 1, y - 1, F('#3f7a2a'), 2.6);
  }
  // cipó com folhinhas, por pontos
  function cipo(pts, folhas) {
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length - 2; i += 2) ctx.quadraticCurveTo(pts[i], pts[i + 1], (pts[i] + pts[i + 2]) / 2, (pts[i + 1] + pts[i + 3]) / 2);
    ctx.lineTo(pts[pts.length - 2], pts[pts.length - 1]);
    ctx.lineCap = 'round';
    ctx.strokeStyle = CONT; ctx.lineWidth = 4.4; ctx.stroke();
    ctx.strokeStyle = F('#4f8a2e'); ctx.lineWidth = 2.4; ctx.stroke();
    if (folhas) for (var f = 2; f < pts.length - 2; f += 4) folhaMata(pts[f], pts[f + 1], 7, 3.2, (f % 8 ? -0.9 : 2.3), '#5aa344');
  }
  // chama virada para baixo (barba de fogo)
  function chamaBaixo(x, y, h, w, t, fraca) { ctx.save(); ctx.translate(x, y); ctx.scale(1, -1); chama(0, 0, h, w, t, fraca); ctx.restore(); }

  /* ---------------- Caipora ---------------- */
  // queixada (porco-do-mato): focinho de disco, queixo branco, crina eriçada, cascos fendidos
  function queixada(anda, t, come) {
    var pelo = '#4a3a30', esc = '#2e231d', cl = '#6a5646';
    // pernas do lado de lá (mais escuras)
    var pern = [[-20, 1], [20, -1]];
    for (var i = 0; i < 2; i++) {
      var px = pern[i][0], sw = anda * 6 * pern[i][1];
      membroL(px + 2, -30, px - 1 - sw * 0.4, -16, px - sw, -6, esc, 7, 5);
      cascoL(px - sw, 0, 1.1, '#1e1612', true);
    }
    // rabinho
    linha(30, -36, 36, -32 + (RM ? 0 : Math.sin(t * 8) * 2), F(esc), 3);
    // corpo com corcova no ombro
    formaLisa([-26, -44, -6, -50, 18, -46, 33, -38, 34, -24, 24, -16, -8, -15, -26, -20, -32, -32], gradR(-6, -44, 4, 40, [cl, pelo, esc]), CONT, 3);
    // crina eriçada no lombo
    ctx.beginPath(); ctx.moveTo(-24, -42);
    for (var c = 0; c < 10; c++) { var cx = -22 + c * 5; ctx.lineTo(cx + 1, -50 - (c % 2 ? 2 : 7) + Math.abs(c - 3) * 0.6); ctx.lineTo(cx + 3.5, -46 + Math.abs(c - 3) * 0.4); }
    ctx.lineTo(28, -40); ctx.closePath(); ctx.fillStyle = F('#1e1612'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.6; ctx.stroke();
    riscosPelo(4, -30, 24, 10, 10, 'rgba(20,12,8,0.45)', 31);
    // cabeça em cunha, focinho para a esquerda
    ctx.save(); ctx.translate(-26, -34); ctx.rotate(come * 0.08);
    formaLisa([4, -10, -8, -9, -20, -4, -25, 2, -22, 8, -10, 10, 4, 10, 8, 0], gradR(-6, -6, 2, 18, [cl, pelo, esc]), CONT, 2.8);
    // queixo branco (é por ele que se chama queixada)
    formaLisa([-21, 5, -12, 9, 2, 9, -2, 5, -14, 4], F('#ece4d0'), escurecer('#ece4d0'), 1.4);
    // disco do focinho e narinas
    elip(-25.5, 1, 3, 5, 0.1, F('#8a6a5e'), CONT, 1.8);
    circ(-26, -0.5, 0.9, CONT); circ(-26, 2.6, 0.9, CONT);
    // presinha
    ctx.beginPath(); ctx.moveTo(-17, 6); ctx.quadraticCurveTo(-20, 3, -18, 0.5); ctx.lineTo(-16.5, 5); ctx.closePath(); ctx.fillStyle = '#fffbe6'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1; ctx.stroke();
    // orelha e olhinho
    ctx.beginPath(); ctx.moveTo(-1, -9); ctx.lineTo(3, -18); ctx.lineTo(6, -7); ctx.closePath(); ctx.fillStyle = F(pelo); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.8; ctx.stroke();
    circ(-9, -3, 2.3, '#1a1010'); circ(-9.7, -3.7, 0.8, '#fff');
    linha(-13, -6.5, -6, -6, CONT, 1.6);
    ctx.restore();
    // pernas do lado de cá
    var pn = [[-16, -1], [24, 1]];
    for (var j = 0; j < 2; j++) {
      var qx = pn[j][0], sw2 = anda * 6 * pn[j][1];
      membroL(qx + 2, -28, qx - 1 - sw2 * 0.4, -15, qx - sw2, -6, pelo, 8, 5.5);
      cascoL(qx - sw2, 0, 1.15, '#241a14', true);
    }
  }
  // a menina: cabelão vermelho com pontas de fogo, saia de folhas, colar de sementes e varinha de cipó
  function corpoCaipora(hx0, hy0, montada, anda, t, st, est, come) {
    var pele = '#b5733f', peleEsc = '#8a5230', m = st.morte || 0;
    ctx.save(); ctx.translate(hx0, hy0);
    if (!montada) {
      // pernas de criança, pés com dedos
      for (var lp = 1; lp >= 0; lp--) {
        var sw = (lp ? -1 : 1) * anda * 7, cp = lp ? peleEsc : pele;
        membroL(lp ? 4 : -3, 0, (lp ? 4 : -3) + sw * 0.4 - 2, 14, (lp ? 4 : -3) + sw, 24, cp, 6.5, 5);
        peL((lp ? 4 : -3) + sw - 1.6, 31, 1, 0.78, cp, {});
      }
    } else {
      // sentada: a coxa por cima do lombo e a perna descendo pelo flanco
      membroL(2, -2, -9, 3, -7, 17, pele, 7, 5.5);
      peL(-9, 23, 1, 0.74, pele, {});
    }
    // braço de trás: segura a varinha de cipó
    var vara = come ? Math.abs(come) : 0;
    membroL(6, -24, 13, -16 - vara * 4, 9 - vara * 8, -30 - vara * 6, peleEsc, 5, 4.5);
    ctx.save(); ctx.translate(9 - vara * 8, -30 - vara * 6); ctx.rotate(-0.7 - vara * 0.8);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-4, -14, 2, -28); ctx.strokeStyle = CONT; ctx.lineWidth = 3.6; ctx.lineCap = 'round'; ctx.stroke();
    ctx.strokeStyle = F('#6a8a2e'); ctx.lineWidth = 1.8; ctx.stroke();
    folhaMata(1, -26, 7, 3, -1.9, '#6cb64a'); folhaMata(-2, -15, 6, 2.6, 2.6, '#4a9a3a');
    ctx.restore();
    maoL(9 - vara * 8, -30 - vara * 6, -Math.PI * 0.5, 0.62, peleEsc, { fechada: true });
    // saia de folhas
    saiaFolhas(-9, 9, -3, 13, t, anda, 2);
    // tronco
    elip(0, -15, 9, 12, 0, gradR(-3, -20, 2, 14, ['#d08a52', pele, peleEsc]), CONT, 2.6);
    // colar de sementes de açaí
    for (var s = 0; s < 6; s++) circ(-6 + s * 2.4, -22 + Math.abs(s - 2.5) * -0.8 + 3, 1.5, F(s % 2 ? '#5a2a52' : '#c43a2a'), CONT, 0.8);
    // braço da frente: segura a crina (montada) ou balança andando
    var wx = montada ? -16 : -14 - anda * 3, wy = montada ? -2 : -6;
    membroL(-5, -24, -12, -16, wx, wy, pele, 5, 4.5);
    maoL(wx, wy, montada ? Math.PI * 0.7 : Math.PI * 0.62, 0.62, pele, { fechada: montada, curva: 0.4 });
    // cabeça grande de criança
    var hy = -38;
    // cabelão vermelho atrás, com pontas de fogo (menos fogo quando apanha)
    formaLisa([6, hy - 18, 18, hy - 10, 20, hy + 4, 16, hy + 16, 6, hy + 14, -4, hy + 6, -6, hy - 12], gradR(6, hy - 6, 3, 22, ['#ff6a3a', '#d2452a', '#8a2010']), CONT, 2.6);
    var nf = [4, 3, 2][est] || 2;
    for (var h = 0; h < nf; h++) chama(-6 + h * (20 / Math.max(1, nf - 1)), hy - 13 + Math.abs(h - 1.5) * 1.5, 12 + (h % 2) * 5, 7, t + h, est >= 2 || !!m);
    // rosto
    elip(-2, hy, 11.5, 12.5, 0, gradR(-6, hy - 5, 2, 14, ['#d89a62', pele, peleEsc]), CONT, 2.6);
    // franja vermelha
    formaLisa([-13, hy - 3, -12, hy - 12, -2, hy - 15, 8, hy - 11, 10, hy - 4, 4, hy - 8, -2, hy - 5, -8, hy - 8], F('#d2452a'), CONT, 2);
    // orelha com brinco de semente
    elip(8, hy + 1, 2.6, 3.8, 0, F(pele), CONT, 1.6); circ(8.5, hy + 6, 1.6, F('#ffd23f'), CONT, 0.9);
    brilho(-7, hy - 6, 3, 2, -0.5, 0.28);
    olho(-7.5, hy, 4.6, -1, 0, !!m); olho(1.5, hy - 0.5, 4.2, -1, 0, !!m);
    if (!m) { linha(-11, hy - 6, -5, hy - 7, CONT, 2); linha(-1, hy - 7, 4, hy - 6.5, CONT, 2); }
    bochecha(-9, hy + 5, 2.6);
    // narizinho e boca (de criança marota)
    linha(-11.5, hy + 2, -12.5, hy + 5, 'rgba(60,30,15,0.5)', 1.4);
    if (st.estado === 'comendo') elip(-7, hy + 8, 3, 2 + Math.abs(come) * 2, 0, '#5a1010', CONT, 1.8);
    else { ctx.beginPath(); ctx.moveTo(-10, hy + 7); ctx.quadraticCurveTo(-6, hy + 10, -2, hy + 7); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke(); }
    ctx.restore();
  }
  function drawCaipora(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var m = st.morte || 0, est = st.estagio || 0, montada = st.porco > 0 || (st.porco == null && !st.aPe);
      var anda = andarDe(st, montada ? 11 : 6);
      sombra(0, 0, montada ? 36 : 18, 6);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 5);
      if (montada) {
        var sac = RM ? 0 : Math.abs(anda) * -2;
        ctx.translate(0, sac);
        queixada(anda, t, come);
        corpoCaipora(2, -54, true, anda, t, st, est, come);
      } else corpoCaipora(0, -32, false, anda, t, st, est, come);
      estrelinhasParalisado(st, montada ? -116 : -94, t);
    });
  }

  /* ---------------- Pé de Garrafa ---------------- */
  // bicho peludo de uma perna só; o pé é um fundo de garrafa verde que deixa pegada redonda
  function drawPeDeGarrafa(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var m = st.morte || 0, est = st.estagio || 0;
      var fase = st.estado === 'andando' && !RM ? Math.abs(Math.sin((st.idade || 0) * 5)) : 0;
      var pulo = fase * 9, grita = st.atacando > 0;
      sombra(0, 0, 22 - pulo * 0.6, 6);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 5), g = Math.abs(come);
      ctx.translate(0, -pulo);
      var pelo = '#6a4a2a', peloCl = '#9a7048', peloEsc = '#45301a';
      // a perna única (dobra o joelho para pular) e o pé de garrafa
      var dob = 4 + (1 - fase) * 4;
      membroL(2, -40, 6 + dob, -27, 1, -15, pelo, 11, 8.5);
      caixa(-11, -16, 23, 15, 6, gradL(-11, 0, 12, 0, ['#1f5a36', '#3f9a5e', '#1f5a36']), CONT, 2.5);
      ctx.beginPath(); ctx.moveTo(-8, -15); ctx.quadraticCurveTo(0.5, -19, 9, -15); ctx.strokeStyle = F('#2a6a42'); ctx.lineWidth = 2; ctx.stroke(); // gargalo virado
      elip(0.5, -1, 9.5, 2.8, 0, F('#4fae72'), CONT, 1.6); // fundo da garrafa
      elip(0.5, -1, 4, 1.2, 0, 'rgba(220,255,230,0.75)');
      linha(-7, -12, -7, -5, 'rgba(230,255,240,0.65)', 2.2);
      // braço de lá, comprido e com garras
      var ab = grita ? 1 : 0;
      membroL(16, -72, 27 + ab * 4, -58 - ab * 18, 26 + ab * 6, -44 - ab * 36, peloEsc, 8, 6.5);
      maoL(26 + ab * 6, -44 - ab * 36, ab ? -Math.PI * 0.4 : Math.PI * 0.45, 0.85, peloEsc, { garra: '#e8dcc0', curva: 0.45 });
      // corpão de pelo desgrenhado (bem mais largo embaixo)
      peloTufos(0, -66, 24, 28, 16, 0, gradR(-8, -78, 4, 34, [peloCl, pelo, peloEsc]), CONT, 3, 3);
      riscosPelo(0, -66, 20, 24, 16, 'rgba(40,24,10,0.5)', 11);
      elip(-2, -56, 12, 14, 0, F('#a87c52'), null); // barriga mais clara
      riscosPelo(-2, -56, 10, 12, 6, 'rgba(255,230,190,0.35)', 71);
      // topete
      for (var tp = 0; tp < 4; tp++) { ctx.save(); ctx.translate(-6 + tp * 4, -92); ctx.rotate(-0.5 + tp * 0.3); formaLisa([0, 0, -2, -10, 2, -14, 3, -2], F(tp % 2 ? peloEsc : pelo), CONT, 1.6); ctx.restore(); }
      // falhas no pelo com o dano
      if (est >= 1) elip(16, -76, 5, 4, 0.4, F('#c89a72'), CONT, 1.3);
      if (est >= 2) elip(-18, -58, 5, 4, -0.3, F('#c89a72'), CONT, 1.3);
      // cara no alto do pelo
      var hy = -80;
      olho(-9, hy, 6.4, -1, 0, !!m); olho(5, hy - 1, 5.8, -1, 0, !!m);
      if (!m) { ctx.save(); ctx.lineCap = 'round'; linha(-17, hy - 10 - ab * 2, -4, hy - 6, CONT, 3.6); linha(0, hy - 7, 12, hy - 10 - ab * 2, CONT, 3.6); ctx.restore(); }
      // narigão
      elip(-3, hy + 7, 5, 3.6, 0, F('#7a5030'), CONT, 1.8); circ(-5, hy + 7.6, 0.9, CONT); circ(-1, hy + 7.6, 0.9, CONT);
      // o grito: boca escancarada e ondas de som
      if (grita) {
        formaLisa([-13, hy + 12, -3, hy + 10, 7, hy + 12, 5, hy + 26, -2, hy + 29, -11, hy + 25], F('#4a0a10'), CONT, 2.4);
        elip(-3, hy + 24, 5, 3, 0, F('#d0505a'));
        for (var d = 0; d < 3; d++) { ctx.beginPath(); ctx.moveTo(-10 + d * 5, hy + 12); ctx.lineTo(-8 + d * 5, hy + 16); ctx.lineTo(-6 + d * 5, hy + 12); ctx.fillStyle = '#fffbe6'; ctx.fill(); }
        if (!RM) for (var o = 0; o < 3; o++) {
          var k = ((t * 2.2) + o / 3) % 1;
          ctx.beginPath(); ctx.arc(-6, hy + 18, 18 + k * 30, Math.PI * 0.75, Math.PI * 1.25);
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.85 * (1 - k)) + ')'; ctx.lineWidth = 3; ctx.stroke();
        }
      } else if (st.estado === 'comendo') elip(-4, hy + 16, 5, 2.5 + g * 3, 0, '#4a0a10', CONT, 2);
      else bocaBrava(-3, hy + 16, 7, est >= 1 ? 2 : 0);
      // braço de cá (no grito sobe com as garras abertas)
      membroL(-18, -72, -28 - ab * 4, -58 - ab * 18 - g * 4, -30 - ab * 6 - g * 6, -42 - ab * 38, pelo, 8.5, 7);
      maoL(-30 - ab * 6 - g * 6, -42 - ab * 38, ab ? -Math.PI * 0.6 : Math.PI * 0.6, 0.9, pelo, { garra: '#f2e6c8', curva: 0.45 });
      estrelinhasParalisado(st, -110, t);
    });
  }

  /* ---------------- Matinta Perera ---------------- */
  // velhinha corcunda de xale preto, saia comprida, bengala e chapéu de palha; voando, o xale vira asas de penas
  function cabecaMatinta(hx, hy, t, st, voa) {
    var pele = '#c99a6a', peleEsc = '#9a6e48', m = st.morte || 0;
    // coque de cabelo branco atrás
    circ(hx + 12, hy - 2, 7, F('#e8e4ea'), CONT, 2);
    linha(hx + 9, hy - 6, hx + 15, hy + 1, 'rgba(120,110,130,0.45)', 1.3);
    // rosto comprido, queixo pontudo
    formaLisa([hx - 11, hy - 8, hx + 2, hy - 13, hx + 12, hy - 6, hx + 12, hy + 6, hx + 2, hy + 14, hx - 8, hy + 13, hx - 13, hy + 4], gradR(hx - 4, hy - 4, 2, 16, ['#e2b88a', pele, peleEsc]), CONT, 2.6);
    // nariz comprido e curvo
    formaLisa([hx - 9, hy - 2, hx - 19, hy + 4, hx - 17, hy + 7, hx - 10, hy + 5], F(pele), CONT, 2);
    circ(hx - 16, hy + 3, 1.1, 'rgba(150,80,50,0.6)'); // verruguinha
    // rugas
    linha(hx - 4, hy - 9, hx + 4, hy - 10, 'rgba(90,50,30,0.45)', 1.2);
    linha(hx - 3, hy - 7, hx + 3, hy - 8, 'rgba(90,50,30,0.35)', 1.1);
    linha(hx + 7, hy + 1, hx + 9, hy + 5, 'rgba(90,50,30,0.4)', 1.2);
    // olhinhos espertos com pé-de-galinha
    olho(hx - 7, hy - 1, 3.8, -1, 0, !!m); olho(hx + 2, hy - 1.5, 3.5, -1, 0, !!m);
    linha(hx + 6.5, hy - 3, hx + 8.5, hy - 4, 'rgba(90,50,30,0.5)', 1); linha(hx + 6.5, hy - 0.5, hx + 8.5, hy, 'rgba(90,50,30,0.5)', 1);
    linha(hx - 11, hy - 6, hx - 4, hy - 6.5, F('#e8e4ea'), 2.4); linha(hx - 1, hy - 6.5, hx + 5, hy - 6, F('#e8e4ea'), 2.4);
    // assobio: boquinha em "o"
    circ(hx - 7, hy + 9, 2.4, '#5a1010', CONT, 1.5);
    // chapéu de palha de aba larga, meio torto
    ctx.save(); ctx.translate(hx + 1, hy - 10); ctx.rotate(-0.12);
    elip(0, 0, 24, 5, 0, gradL(-24, 0, 24, 0, ['#c89a40', '#e8c46a', '#b8862e']), CONT, 2.4);
    formaLisa([-11, -1, -9, -13, 0, -17, 9, -13, 11, -1], gradL(0, -17, 0, 0, ['#f0d07a', '#d8b45a']), CONT, 2.4);
    linha(-11, -3, 11, -3, F('#8a3a2a'), 2.6); // fita
    if (!BRANCO) for (var p = 0; p < 6; p++) linha(-20 + p * 8, -1.5, -17 + p * 8, 1.5, 'rgba(120,80,20,0.35)', 1);
    ctx.restore();
    if (voa && !m && !RM) { var kk = (t * 0.8) % 1; texto('fiiiit!', hx - 30 - kk * 10, hy - 26 - kk * 12, 12, '#fff', { fonte: FONTE, peso: '900', contorno: CONT, lw: 3 }); }
  }
  // asa de xale: aponta para +x, com a borda de penas para +y (gire para posicionar)
  function asaXale() {
    ctx.beginPath(); ctx.moveTo(0, -5);
    ctx.quadraticCurveTo(22, -12, 46, -6);
    for (var p = 0; p < 6; p++) {
      var px = 46 - p * 7.5, py = -6 + p * 2.4;
      ctx.lineTo(px + 2, py + 10); ctx.lineTo(px - 4.5, py + 5);
    }
    ctx.lineTo(0, 9); ctx.closePath();
    ctx.fillStyle = gradL(0, -10, 44, 10, ['#3a3248', '#2a2430', '#1a1620']); ctx.fill();
    ctx.strokeStyle = CONT; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke();
    if (!BRANCO) for (var r = 0; r < 4; r++) linha(10 + r * 9, -4, 13 + r * 9, 6 + r * 1.5, 'rgba(150,130,180,0.3)', 1.3);
  }
  function drawMatinta(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var m = st.morte || 0, voa = !!st.voando, anda = andarDe(st, 5);
      sombra(0, 0, voa ? 16 : 22, voa ? 4 : 6);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 5), g = Math.abs(come);
      var pele = '#c99a6a', peleEsc = '#9a6e48', saia = '#3a3448';
      if (voa) {
        ctx.translate(0, -ALTURA_VOO + (RM ? 0 : Math.sin(t * 3) * 5));
        var bate = RM ? 0 : Math.sin(t * 9) * 0.35;
        // asa de lá
        ctx.save(); ctx.translate(8, -60); ctx.rotate(-0.75 + bate * 0.8); asaXale(); ctx.restore();
        // saia esvoaçando para trás e pés de pássaro encolhidos
        formaLisa([-6, -50, 12, -50, 26, -36, 34, -24, 18, -26, 4, -30, -8, -36], gradL(0, -50, 30, -24, ['#4a4458', saia, '#241f30']), CONT, 2.6);
        for (var pp = 0; pp < 2; pp++) {
          membroL(14 + pp * 6, -30, 20 + pp * 6, -22, 16 + pp * 6, -16, peleEsc, 3.5, 3);
          peL(14 + pp * 6, -12, 1, 0.55, '#8a6040', { garras: '#2a1e18', unhas: false });
        }
        // corpo inclinado para a frente, com o xale nas costas
        ctx.save(); ctx.translate(0, -56); ctx.rotate(-0.22);
        formaLisa([-12, -2, -6, -16, 8, -18, 16, -6, 12, 8, -8, 8], gradR(2, -10, 2, 20, ['#3a3248', '#2a2430', '#1a1620']), CONT, 2.6);
        ctx.restore();
        // mãozinhas para a frente
        membroL(-6, -62, -16, -56, -24 - g * 4, -58, pele, 4, 3.5);
        maoL(-24 - g * 4, -58, Math.PI * 0.92, 0.55, pele, { curva: 0.5 });
        cabecaMatinta(-14, -74, t, st, true);
        // asa de cá
        ctx.save(); ctx.translate(2, -58); ctx.rotate(-1.1 + bate); asaXale(); ctx.restore();
        estrelinhasParalisado(st, -100, t);
        return;
      }
      // a pé: pezinhos descalços de velha debaixo da saia
      for (var lp = 1; lp >= 0; lp--) {
        var sw = (lp ? -1 : 1) * anda * 4.5;
        peL((lp ? 6 : -3) + sw, 0, 1, 0.72, lp ? peleEsc : pele, {});
      }
      // saia comprida rodada
      formaLisa([-10, -46, 12, -46, 18, -24, 16, -3, -14, -3, -16, -22], gradL(-16, 0, 18, 0, ['#4a4458', saia, '#241f30']), CONT, 2.8);
      linha(-14, -6, 16, -6, F('#6a5a7a'), 2);
      // bengala torta
      ctx.save(); ctx.translate(-26 - g * 3, -50); ctx.rotate(-0.1 + (RM ? 0 : anda * 0.06));
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-3, 26, -2, 50); ctx.strokeStyle = CONT; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
      ctx.strokeStyle = F('#7a5030'); ctx.lineWidth = 3; ctx.stroke();
      ctx.restore();
      // xale preto com franja, por cima das costas curvas (a corcunda)
      formaLisa([-16, -58, -6, -74, 10, -76, 22, -62, 22, -44, 10, -40, -6, -44, -14, -48], gradR(4, -64, 2, 26, ['#3a3248', '#2a2430', '#1a1620']), CONT, 2.8);
      if (!BRANCO) for (var fr = 0; fr < 8; fr++) linha(-10 + fr * 4.2, -43 + Math.abs(fr - 4) * -0.4, -11 + fr * 4.2, -37, 'rgba(20,16,28,0.9)', 1.5);
      // mão de lá segura o xale fechado no peito
      maoL(-8, -58, Math.PI * 0.2, 0.55, peleEsc, { fechada: true });
      // braço de cá na bengala
      membroL(-6, -64, -16, -58, -24 - g * 3, -52, pele, 4.5, 4);
      maoL(-25 - g * 3, -52, -Math.PI * 0.5, 0.62, pele, { fechada: true });
      cabecaMatinta(-12, -80, t, st, false);
      estrelinhasParalisado(st, -104, t);
    });
  }

  /* ---------------- Anhangá ---------------- */
  // veado branco de chifres galhados e olhos de fogo, com um brilho de assombração em volta
  function galhada(x, y, s, cor) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, 1);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    var tr = function (pts, w) {
      ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
      for (var i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.strokeStyle = CONT; ctx.lineWidth = w + 3; ctx.stroke();
      ctx.strokeStyle = F(cor); ctx.lineWidth = w; ctx.stroke();
    };
    tr([0, 0, 4, -10, 12, -20, 22, -26], 3.6);   // haste principal, curva para trás
    tr([4, -10, -2, -20, -4, -28], 2.6);          // galho da frente
    tr([10, -18, 12, -30], 2.4);                  // galho do meio
    tr([17, -23, 23, -34], 2.2);                  // galho de trás
    tr([1, -5, -5, -8], 2);                       // galhinho baixo
    ctx.restore();
  }
  function drawAnhanga(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var m = st.morte || 0, anda = andarDe(st, 7);
      sombra(0, 0, 34, 7);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 4);
      var pelo = '#f4f1ea', sombraP = '#c9c4d6', esc = '#a8a2b8';
      // brilho de assombração
      if (!BRANCO && !m) { var aur = 0.07 + (RM ? 0 : Math.sin(t * 2.5) * 0.03); elip(-4, -62, 42, 40, 0, 'rgba(255,170,80,' + aur + ')'); }
      // pernas do lado de lá
      var pernaTras = function (hx, sw, cor) {
        membroL(hx, -48, hx - 6 - sw * 0.3, -32, hx + 4 - sw, -18, cor, 8, 4.5);
        membroL(hx + 4 - sw, -18, hx + 2 - sw, -10, hx + 1 - sw, -5, cor, 4, 3.5);
        cascoL(hx + 1 - sw, 0, 0.9, '#3a3038', true);
      };
      var pernaFrente = function (hx, sw, cor) {
        membroL(hx, -46, hx - 1 - sw * 0.4, -26, hx - sw, -6, cor, 6, 3.8);
        cascoL(hx - sw, 0, 0.9, '#3a3038', true);
      };
      pernaTras(26, -anda * 7, sombraP);
      pernaFrente(-12, anda * 7, sombraP);
      // rabinho branco levantado
      formaLisa([30, -58, 38, -66, 40, -58, 34, -52], F('#ffffff'), CONT, 2);
      // corpo esguio
      formaLisa([-20, -60, 0, -64, 24, -62, 34, -54, 32, -40, 16, -36, -6, -36, -20, -42], gradR(4, -58, 4, 34, ['#ffffff', pelo, sombraP]), CONT, 3);
      if (!BRANCO) linha(-8, -40, 20, -39, 'rgba(160,150,180,0.4)', 2.5);
      // pescoço comprido com tufo no peito
      formaLisa([-22, -46, -24, -62, -30, -84, -22, -90, -12, -82, -8, -60, -10, -46], gradR(-18, -72, 2, 22, ['#ffffff', pelo, sombraP]), CONT, 2.8);
      for (var tf = 0; tf < 3; tf++) { ctx.beginPath(); ctx.moveTo(-23, -58 + tf * 5); ctx.lineTo(-28, -55 + tf * 5); ctx.lineTo(-22, -53 + tf * 5); ctx.fillStyle = F(pelo); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.2; ctx.stroke(); }
      // pernas do lado de cá
      pernaTras(20, anda * 7, pelo);
      pernaFrente(-16, -anda * 7, pelo);
      // cabeça (mexe no ataque)
      ctx.save(); ctx.translate(come * -3, 0);
      var hx = -30, hy = -92;
      // galhada do lado de lá e orelha de lá
      galhada(hx + 6, hy - 8, 1, esc);
      formaLisa([hx + 10, hy - 4, hx + 22, hy - 12, hx + 16, hy - 1], F(sombraP), CONT, 1.8);
      // crânio e focinho comprido
      formaLisa([hx + 10, hy - 6, hx, hy - 10, hx - 12, hy - 6, hx - 22, hy + 2, hx - 22, hy + 6, hx - 14, hy + 8, hx - 2, hy + 8, hx + 10, hy + 4], gradR(hx - 2, hy - 4, 2, 18, ['#ffffff', pelo, sombraP]), CONT, 2.6);
      elip(hx - 21, hy + 2.5, 3.2, 2.6, 0, F('#2a2028'), CONT, 1.2); circ(hx - 22, hy + 1.5, 0.8, 'rgba(255,255,255,0.6)');
      linha(hx - 18, hy + 6.5, hx - 10, hy + 6.5, 'rgba(90,80,100,0.5)', 1.2);
      // orelha de cá
      formaLisa([hx + 6, hy - 6, hx + 20, hy - 16, hx + 14, hy - 2], F(pelo), CONT, 2);
      formaLisa([hx + 9, hy - 6, hx + 17, hy - 12, hx + 13, hy - 4], F('#e8b8c0'), null);
      // galhada de cá
      galhada(hx + 2, hy - 9, 1, '#c8a878');
      // olho de fogo: a chama sai do olho e corre para trás
      if (!m) { if (!BRANCO) circ(hx - 6, hy - 1, 8, 'rgba(255,120,30,0.35)'); ctx.save(); ctx.translate(hx - 4, hy - 3); ctx.rotate(1.25); chama(0, 0, 16, 7, t, false); ctx.restore(); }
      olho.iris = '#ff7b00';
      olho(hx - 6, hy - 1, 4.4, -1, 0, !!m);
      olho.iris = null;
      if (!m) linha(hx - 11, hy - 6, hx - 1, hy - 5, CONT, 2.4);
      ctx.restore();
      estrelinhasParalisado(st, -126, t);
    });
  }

  /* ---------------- Comadre Fulozinha ---------------- */
  // menina de cabelão preto até o chão, vestido de chita, florzinha no cabelo e cipó na mão
  function drawFulozinha(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var m = st.morte || 0, anda = andarDe(st, 6);
      sombra(0, 0, 22, 6);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 5), g = Math.abs(come);
      var pele = '#a8683a', peleEsc = '#7e4a26', cab = '#1e1a22';
      var balC = RM ? 0 : Math.sin(t * 2.4) * 3, enrola = st.estado === 'enrolando';
      // cabelão por trás, até o chão, em mechas
      formaLisa([-10, -82, 8, -84, 18, -66, 20, -36, 24 + balC, -4, 4 + balC * 0.5, -1, -8, -10, -14, -40, -16, -66], gradL(-16, 0, 24, 0, ['#2e2834', cab, '#141018']), CONT, 2.6);
      if (!BRANCO) for (var mc = 0; mc < 4; mc++) { ctx.beginPath(); ctx.moveTo(-6 + mc * 6, -70); ctx.quadraticCurveTo(-4 + mc * 7, -36, mc * 7 + balC * 0.6, -6); ctx.strokeStyle = 'rgba(120,110,150,0.35)'; ctx.lineWidth = 1.3; ctx.stroke(); }
      // pernas e pés descalços
      for (var lp = 1; lp >= 0; lp--) {
        var sw = (lp ? -1 : 1) * anda * 6, bx0 = lp ? 4 : -3;
        membroL(bx0, -28, bx0 + sw * 0.4 - 1.5, -15, bx0 + sw, -7, lp ? peleEsc : pele, 5.5, 4.5);
        peL(bx0 + sw - 1.6, 0, 1, 0.72, lp ? peleEsc : pele, {});
      }
      // braço de lá: mão na cintura
      membroL(6, -52, 14, -44, 9, -36, peleEsc, 4.2, 3.8);
      maoL(9, -36, Math.PI * 1.1, 0.55, peleEsc, { fechada: true });
      // vestido de chita: babado na barra e mangas bufantes
      formaLisa([-8, -54, 8, -54, 11, -40, 17, -24, 13, -20, 0, -22, -13, -20, -17, -24, -11, -40], gradL(-17, 0, 17, 0, ['#ff6a4a', '#e8553a', '#b83a24']), CONT, 2.6);
      ctx.save(); ctx.beginPath(); rret(-18, -56, 36, 36, 2); ctx.clip();
      if (!BRANCO) for (var fl = 0; fl < 9; fl++) {
        var fx = -12 + (fl % 3) * 9 + (fl > 2 && fl < 6 ? 4 : 0), fy = -48 + Math.floor(fl / 3) * 9;
        for (var pt = 0; pt < 5; pt++) circ(fx + Math.cos(pt * 1.26) * 1.8, fy + Math.sin(pt * 1.26) * 1.8, 1.3, fl % 2 ? '#ffffff' : '#ffd23f');
        circ(fx, fy, 0.9, '#2a7ac0');
        elip(fx + 3, fy + 2, 1.6, 0.8, 0.6, '#3fae4a');
      }
      ctx.restore();
      // babado
      ctx.beginPath(); ctx.moveTo(-17, -24);
      for (var bb = 0; bb < 7; bb++) ctx.quadraticCurveTo(-15 + bb * 5, -16, -12.5 + bb * 5, -21);
      ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
      elip(-7, -51, 5, 3.6, 0.2, F('#ff7a5a'), CONT, 1.8); // manga
      // braço de cá com o cipó (estica quando está enrolando a planta)
      var wx = enrola ? -34 : -20 - g * 6, wy = enrola ? -50 : -40;
      membroL(-6, -50, enrola ? -20 : -14, enrola ? -52 : -42, wx, wy, pele, 4.5, 4);
      var vy = wy, pts = [wx - 2, vy];
      for (var v = 1; v <= 7; v++) pts.push(wx - 2 - v * (enrola ? 8 : 3), vy + Math.sin(v * 1.6 + (RM ? 0 : t * 4)) * (enrola ? 4 : 5) + v * (enrola ? 1.4 : 4));
      cipo(pts, true);
      if (enrola) for (var vo = 0; vo < 2; vo++) { ctx.beginPath(); ctx.ellipse(pts[pts.length - 2] - 2, pts[pts.length - 1] + vo * 5, 6, 3, 0, 0, TAU); ctx.strokeStyle = F('#4f8a2e'); ctx.lineWidth = 2.4; ctx.stroke(); }
      maoL(wx, wy, Math.PI, 0.6, pele, { fechada: true });
      // cabeça
      var hy = -68;
      elip(0, hy, 12, 12.5, 0, gradR(-4, hy - 5, 2, 14, ['#c88a5a', pele, peleEsc]), CONT, 2.6);
      // franja reta e mechas dos lados
      formaLisa([-13, hy + 2, -12, hy - 10, 0, hy - 15, 12, hy - 10, 13, hy + 2, 8, hy - 4, 0, hy - 6, -8, hy - 4], F(cab), CONT, 2);
      // florzinha no cabelo
      for (var p = 0; p < 5; p++) circ(9 + Math.cos(p * 1.26) * 3.4, hy - 12 + Math.sin(p * 1.26) * 3.4, 2.5, F('#ffd1e0'), CONT, 0.8);
      circ(9, hy - 12, 1.8, F('#ffd23f'));
      olho(-6, hy, 4.4, -1, 0, !!m); olho(3, hy - 0.5, 4, -1, 0, !!m);
      if (!m) { linha(-9.5, hy - 6, -3, hy - 6.5, CONT, 1.8); linha(0, hy - 6.5, 5.5, hy - 6, CONT, 1.8); }
      bochecha(-8, hy + 5, 2.4); bochecha(5, hy + 5, 2);
      linha(-10, hy + 2, -11, hy + 4.5, 'rgba(60,30,15,0.45)', 1.3);
      // assobiando (com notinhas no ar)
      if (st.estado === 'comendo') elip(-4, hy + 8, 3, 2 + g * 2, 0, '#5a1010', CONT, 1.6);
      else circ(-5, hy + 8, 2.2, '#5a1010', CONT, 1.4);
      if (!m && !RM && !enrola) { var kn = (t * 0.6) % 1; texto('♪', -16 - kn * 10, hy - 4 - kn * 16, 12, 'rgba(255,255,255,' + (1 - kn) + ')', { fonte: FONTE, peso: '900', contorno: 'rgba(0,0,0,' + (0.5 * (1 - kn)) + ')', lw: 2.5 }); }
      estrelinhasParalisado(st, hy - 20, t);
    });
  }

  /* ---------------- Curupira Ancião ---------------- */
  // o avô dos Curupiras: mesma base (pés virados para trás, cabelo de fogo, saia de folhas em camadas,
  // mãos de dedos), só que mais velho e mais forte: barba de fogo comprida, rugas, corcunda e cajado de galho
  function drawCurupiraAnciao(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0, anda = andarDe(st, 4);
      sombra(0, 0, 26, 6);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 5), g = Math.abs(come);
      var pele = '#8b5634', peleEsc = '#5d3620', peleCl = '#bb8256';
      var fraca = est === 2 || !!m;
      // pernas finas de velho, joelho meio dobrado, pés virados para trás (calcanhar na frente)
      for (var lp = 1; lp >= 0; lp--) {
        var sw = (lp ? -1 : 1) * anda * 6, bx0 = lp ? 6 : -2, cp = lp ? peleEsc : pele;
        membroL(bx0, -40, bx0 - 6 + sw * 0.4, -22, bx0 + sw, -8, cp, 7, 5);
        peL(bx0 + sw + 2, 0, -1, 0.9, cp, {});
      }
      // braço de lá: mão nas costas
      membroL(10, -78, 18, -66, 14, -56, peleEsc, 5.5, 5);
      maoL(14, -56, Math.PI * 0.75, 0.68, peleEsc, { fechada: true });
      // saia de folhas em três camadas, com cipó
      saiaFolhas(-14, 14, -44, 18, t, anda, 3);
      // tronco curvado para a frente (corcunda), com costelinhas e cipós
      ctx.save(); ctx.translate(2, -46); ctx.rotate(-0.32);
      formaLisa([-11, 0, -14, -16, -10, -32, 2, -38, 13, -32, 14, -14, 11, 0], gradR(-2, -24, 2, 22, [peleCl, pele, peleEsc]), CONT, 2.8);
      if (!BRANCO) for (var cs = 0; cs < 3; cs++) { ctx.beginPath(); ctx.moveTo(-8, -10 - cs * 5); ctx.quadraticCurveTo(-2, -12 - cs * 5, 4, -10 - cs * 5); ctx.strokeStyle = 'rgba(60,30,15,0.35)'; ctx.lineWidth = 1.2; ctx.stroke(); }
      cipo([-12, -30, -4, -20, 6, -10, 12, -2], true);
      ctx.restore();
      // cajado de galho torto com folhas e um broto no alto
      var cx0 = -28 - g * 3;
      ctx.save(); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx0 - 2, 0); ctx.quadraticCurveTo(cx0 + 3, -40, cx0 - 1, -64); ctx.quadraticCurveTo(cx0 - 4, -80, cx0 + 4, -94);
      ctx.strokeStyle = CONT; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = F('#7a5030'); ctx.lineWidth = 4.6; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx0 - 1, -80); ctx.lineTo(cx0 - 10, -88); ctx.strokeStyle = CONT; ctx.lineWidth = 4.5; ctx.stroke(); ctx.strokeStyle = F('#7a5030'); ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
      folhaMata(cx0 + 4, -94, 10, 4, -1.2, '#6cb64a'); folhaMata(cx0 + 4, -94, 9, 3.6, -2.3, '#4a9a3a'); folhaMata(cx0 - 10, -88, 8, 3.4, -2.6, '#3d8f4f');
      cipo([cx0 + 1, -30, cx0 - 4, -38, cx0 + 3, -46, cx0 - 3, -54], true);
      // braço de cá segurando o cajado
      membroL(-6, -78, -18, -70, cx0 + 1, -64, pele, 6, 5.5);
      cipo([-8, -76, -13, -72, -18, -70], false);
      maoL(cx0 + 1, -64, -Math.PI * 0.5, 0.72, pele, { fechada: true });
      // cabeça baixa e para a frente
      var hx = -14, hy = -94;
      ctx.save(); ctx.translate(hx, hy);
      // cabelo de fogo comprido (mais chamas e mais altas que o neto); apaga com o dano
      var nch = [7, 4, 2][est] || 2, alt = [34, 22, 12][est] || 12;
      if (m) { nch = 2; alt = 8; }
      for (var cc = 0; cc < nch; cc++) {
        var a = nch === 1 ? 0 : -0.9 + cc * (1.8 / (nch - 1));
        ctx.save(); ctx.translate(4 + Math.sin(a) * 10, -6 - Math.cos(a) * 4); ctx.rotate(a * 0.6 + 0.35);
        chama(0, 0, alt + (cc % 2) * 8, 11, t + cc, fraca); ctx.restore();
      }
      // orelha pontuda
      formaLisa([7, -2, 20, -8, 11, 5], F(pele), CONT, 2);
      // rosto anguloso de velho
      formaLisa([-13, -8, -6, -15, 6, -14, 11, -4, 8, 6, -2, 11, -12, 8, -16, 1], gradR(-4, -6, 2, 16, [peleCl, pele, peleEsc]), CONT, 2.6);
      // rugas na testa e no canto dos olhos
      linha(-9, -11, -1, -12, 'rgba(50,25,10,0.55)', 1.2); linha(-8, -9, 0, -10, 'rgba(50,25,10,0.45)', 1.1);
      linha(5, -5, 8, -6.5, 'rgba(50,25,10,0.5)', 1); linha(5, -2.5, 8, -2, 'rgba(50,25,10,0.5)', 1);
      // olhos verdes de mata, com brilho
      if (!BRANCO && !m) circ(-4, -4, 12, 'rgba(157,255,154,0.18)');
      olho.iris = '#3fc85e';
      olho(-9, -3, 4.4, -1, 0, !!m); olho(1, -3.5, 4, -1, 0, !!m);
      olho.iris = null;
      // sobrancelhas grossas de brasa
      if (!m) { ctx.save(); ctx.lineCap = 'round'; linha(-15, -9, -5, -8, F('#ff9e1a'), 3.4); linha(-2, -8.5, 6, -10, F('#ff9e1a'), 3.4); ctx.restore(); }
      // narigão
      formaLisa([-12, -2, -18, 4, -12, 5], F(pele), CONT, 1.8);
      // boca escondida na barba (abre no ataque)
      if (st.estado === 'comendo') elip(-8, 7, 3.5, 2 + g * 2, 0, '#5a1010', CONT, 1.8);
      else linha(-11, 7, -4, 6.5, CONT, 2);
      // barba de fogo comprida, caindo até o peito
      var nb = est === 2 || m ? 3 : 5;
      for (var b = 0; b < nb; b++) chamaBaixo(-13 + b * (14 / Math.max(1, nb - 1)), 8, (fraca ? 12 : 22) - Math.abs(b - (nb - 1) / 2) * 3, 7, t * 1.1 + b * 2, fraca);
      ctx.restore();
      estrelinhasParalisado(st, -134, t);
    });
  }

  /* ---------------- Mapinguari ---------------- */
  // gigante peludo de um olho só no meio da testa e a boca na barriga; pés normais, virados para a frente,
  // com garras. Dizem que fede: sobe um cheirinho verde do pelo.
  // Animações: andar (passada pesada, joelho sobe, corpo balança, braços em contrapasso), preparar o tapão
  // (golpeT, braço sobe), tapão (atacando, braço desce e levanta poeira), mastigar (boca da barriga),
  // rugir (boca da barriga e da cara abertas, braços abertos), apanhar (pelo falhando) e morrer (cai de costas).
  function peMapinguari(x, y, k, cor) {
    // pé largo de pilão, dedos e garras para a esquerda (para onde anda)
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    formaLisa([12, -12, 2, -15, -10, -12, -17, -6, -18, 0, 8, 0, 14, -4], gradR(-2, -10, 1, 16, ['#5a3a22', cor, '#22140a']), CONT, 2.4);
    for (var u = 0; u < 3; u++) {
      var uy = -9 + u * 3.6;
      ctx.beginPath(); ctx.moveTo(-15, uy - 1.6); ctx.quadraticCurveTo(-22, uy - 1, -25, uy + 2.6); ctx.lineTo(-15.5, uy + 1.8); ctx.closePath();
      ctx.fillStyle = '#f4f1de'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.2; ctx.stroke();
    }
    linha(-8, -13, 6, -13, 'rgba(255,220,180,0.18)', 1.6);
    ctx.restore();
  }
  function drawMapinguari(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      var andando = st.estado === 'andando' && !RM && !m;
      var ph = (st.idade || 0) * 3, anda = andando ? Math.sin(ph) : 0;
      var ruge = !!st.rugindo && !m;
      var golpe = st.atacando > 0 && !ruge ? 1 : 0;
      var prep = st.estado === 'comendo' && st.golpeT != null && !golpe ? Math.max(0, 1 - st.golpeT / 2) : 0;
      sombra(0, 0, 56 * (1 - m * 0.3), 11);
      ctx.scale(1.3, 1.3);
      // morrer: cambaleia, cai de costas e some
      if (m) { ctx.translate(m * 26, -Math.sin(m * Math.PI) * 6); ctx.rotate(m * 1.45); ctx.globalAlpha *= 1 - m * 0.6; }
      var pelo = '#8a4b26', cl = '#b0683a', esc = '#5a2d14', pata = '#3b2414';
      // passada pesada: o corpo desce quando o pé bate no chão
      var bob = andando ? -Math.abs(Math.cos(ph)) * 3 + 1.5 : (golpe ? 3 : 0);
      ctx.translate(0, bob);
      // pernas: joelho para a frente, pé virado para a frente (esquerda), como gente
      for (var lp = 1; lp >= 0; lp--) {
        var s = lp ? 1 : -1, fase = s * anda;               // +1 = pé lá na frente
        var ergue = andando ? Math.max(0, Math.cos(ph) * s) * 8 : 0;  // a perna que avança sobe
        var hx = s * 16, fx = hx - fase * 9, fy = -6 - ergue - bob;
        var kx = (hx + fx) / 2 - 9 - ergue * 0.5, ky = -28 - ergue * 0.6 - bob * 0.5;
        membroL(hx, -48, kx, ky, fx + 2, fy - 4, lp ? esc : pelo, 20, 16);
        peMapinguari(fx, fy + 6, 1, lp ? '#2a1a0e' : pata);
      }
      // braço de lá: contrapasso ao andar; no rugido, abre
      var ab = ruge ? 1 : 0;
      ctx.save(); ctx.translate(36, -102); ctx.rotate(-0.2 + anda * 0.18 - ab * 0.9);
      membroL(0, 0, 8, 26, 4, 50, esc, 16, 13);
      maoL(4, 54, Math.PI * 0.5, 1.9, esc, { garra: '#f4f1de', garraK: 1.6, curva: ab ? 0.15 : 0.55 });
      ctx.restore();
      // corpão curvado de pelo comprido (mais largo nos ombros); estica no rugido
      var by = -86 - ab * 4;
      peloTufos(0, by, 46, 58 + ab * 3, 22, 0, gradR(-14, by - 26, 6, 62, [cl, pelo, esc]), CONT, 3.5, 9);
      riscosPelo(0, by, 42, 52, 26, 'rgba(50,20,5,0.45)', 5);
      // couro duro no peito, como casco (dizem que bala não fura)
      for (var pl = 0; pl < 4; pl++) {
        var px = -26 + pl * 15, py = by - 34 + Math.abs(pl - 1.5) * 3;
        formaLisa([px - 6, py, px, py - 5, px + 7, py - 1, px + 6, py + 7, px - 5, py + 7], gradR(px, py, 1, 9, ['#a07050', '#7a4a2a', '#4a2a14']), CONT, 1.6);
      }
      // falhas no pelo com o dano
      if (est >= 1) { elip(-30, by - 6, 8, 6, 0.3, F('#d9a07a'), CONT, 1.5); elip(30, by + 22, 7, 5, -0.3, F('#d9a07a'), CONT, 1.5); }
      if (est >= 2) { elip(22, by - 20, 6, 5, 0, F('#d9a07a'), CONT, 1.5); elip(-32, by + 28, 7, 5, 0, F('#d9a07a'), CONT, 1.5); }
      // boca na barriga, com dentes de serra: mastiga quando come, escancara no rugido e no tapão
      var mastiga = st.estado === 'comendo' && !RM ? Math.abs(Math.sin((st.idade || 0) * 6)) * 6 : 0;
      var abre = Math.max(mastiga, ruge ? 12 : 0, golpe ? 8 : 0);
      formaLisa([-28, by + 18, -12, by + 10, 10, by + 10, 26, by + 18, 12, by + 30 + abre, -12, by + 30 + abre], F('#4a0d0d'), CONT, 3);
      elip(-1, by + 25 + abre * 0.6, 12, 4, 0, F('#c0392b'));
      for (var d = 0; d < 7; d++) {
        var dx = -20 + d * 6.2;
        ctx.beginPath(); ctx.moveTo(dx, by + 12 - abre * 0.2); ctx.lineTo(dx + 3, by + 19); ctx.lineTo(dx + 6, by + 12 - abre * 0.2); ctx.fillStyle = '#fffbe6'; ctx.fill();
        if (d > 0 && d < 6) { ctx.beginPath(); ctx.moveTo(dx, by + 29 + abre); ctx.lineTo(dx + 3, by + 23 + abre * 0.7); ctx.lineTo(dx + 6, by + 29 + abre); ctx.fill(); }
      }
      // braço de cá (o do tapão): balança andando, sobe devagar preparando e desce no golpe
      var ang = golpe ? 0.55 : ruge ? 2.3 : prep > 0 ? 0.2 + prep * 2.3 : -0.15 - anda * 0.18;
      ctx.save(); ctx.translate(-34, by - 22); ctx.rotate(ang);
      membroL(0, 0, -10, 24, -6, 48, pelo, 17, 14);
      maoL(-6, 52, Math.PI * 0.5, 2, pelo, { garra: '#fffbe6', garraK: 1.7, curva: ruge || prep > 0.5 ? 0.15 : 0.55 });
      ctx.restore();
      if (golpe && !RM) for (var po = 0; po < 5; po++) circ(-60 + po * 10, -6 - (po % 2) * 5, 6 + (po % 3), 'rgba(160,130,90,0.55)');
      // cabeça pequena afundada nos ombros, com um olho só no meio da testa
      var hy = by - 60;
      peloTufos(-4, hy + 2, 20, 18, 10, 0, gradR(-10, hy - 6, 2, 22, [cl, pelo, esc]), CONT, 3, 19);
      elip(-6, hy + 2, 14, 12, 0, F('#a0603a'));
      olho.iris = '#d8a020';
      olho(-6, hy - 1, 9.5, -1, 0, !!m);
      olho.iris = null;
      if (est >= 2 && !m) { ctx.beginPath(); ctx.arc(-6, hy - 1, 12, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = '#6a2c91'; ctx.lineWidth = 3; ctx.stroke(); }
      // sobrancelha única, grossa e brava (desce no tapão e no rugido)
      if (!m) { var fr = golpe || ruge || prep > 0.4 ? 3 : 0; ctx.beginPath(); ctx.moveTo(-20, hy - 13 + fr); ctx.quadraticCurveTo(-6, hy - 7 + fr, 8, hy - 14 + fr * 0.5); ctx.strokeStyle = CONT; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke(); }
      // focinho e boquinha da cara (abre no rugido)
      circ(-10, hy + 10, 1.4, CONT); circ(-4, hy + 10, 1.4, CONT);
      if (ruge) { elip(-7, hy + 15, 4, 3, 0, '#4a0d0d', CONT, 1.6); if (!RM) for (var o = 0; o < 3; o++) { var ko = (t * 2 + o / 3) % 1; ctx.beginPath(); ctx.arc(-10, hy + 14, 14 + ko * 28, Math.PI * 0.8, Math.PI * 1.2); ctx.strokeStyle = 'rgba(255,255,255,' + (0.8 * (1 - ko)) + ')'; ctx.lineWidth = 3; ctx.stroke(); } }
      brilho(-18, by - 30, 10, 6, -0.6, 0.16);
      // o fedor: fiapos verdes subindo do pelo
      if (!RM && !BRANCO && !m) for (var f = 0; f < 3; f++) {
        var kf = (t * 0.5 + f / 3) % 1, fx2 = 24 + f * 8 + Math.sin(t * 3 + f) * 4;
        ctx.beginPath(); ctx.moveTo(fx2, by - 40 - kf * 40); ctx.quadraticCurveTo(fx2 + 6, by - 48 - kf * 40, fx2, by - 56 - kf * 40);
        ctx.strokeStyle = 'rgba(140,190,60,' + (0.5 * (1 - kf)) + ')'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke();
      }
    });
  }
