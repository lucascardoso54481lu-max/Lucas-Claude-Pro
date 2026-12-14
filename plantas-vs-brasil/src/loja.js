  /* ================= LOJA DO QUINTAL =================
     As 5 plantas novas da Loja, a moedinha, a barraquinha no quintal e a tela da Loja. */

  // ---- moedinha (desenhada; a do chão vem de uma tela guardada) ----
  function moedinha(x, y, r, giro) {
    var sx = giro == null ? 1 : Math.max(0.15, Math.abs(Math.cos(giro)));
    ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1);
    circ(0, 0, r, '#e8a81a', '#8a5a0a', Math.max(1.5, r * 0.14));
    circ(0, 0, r * 0.74, '#ffd23f', '#c88a12', Math.max(1, r * 0.08));
    // estrelinha de 5 pontas no meio (marca do quintal)
    ctx.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.2 : r * 0.46; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fillStyle = '#c88a12'; ctx.fill();
    elip(-r * 0.35, -r * 0.4, r * 0.22, r * 0.12, -0.6, 'rgba(255,255,255,0.7)');
    ctx.restore();
  }
  var telaMoeda = null;
  function moedaChao(x, y, r, giro) {
    var k = escalaReal();
    if (!telaMoeda || telaMoeda.kf !== k) telaMoeda = telaFora(64, 64, k, function () { moedinha(32, 32, 28); });
    var sx = giro == null ? 1 : Math.max(0.15, Math.abs(Math.cos(giro)));
    ctx.drawImage(telaMoeda, x - r * sx * 32 / 28, y - r * 32 / 28, r * sx * 64 / 28, r * 64 / 28);
  }
  // selo do saldo: moedinha + número numa plaquinha
  function saldoMoedinhas(x, y, n, tam, alinhar) {
    tam = tam || 22;
    ctx.save();
    ctx.font = '900 ' + tam + 'px ' + FONTE;
    var s = ui.progresso && ui.progresso.admin ? '∞' : formatarMoedas(n), w = ctx.measureText(s).width + tam * 2.2;
    var x0 = alinhar === 'right' ? x - w : (alinhar === 'center' ? x - w / 2 : x);
    caixa(x0 + 2, y - tam * 0.8 + 4, w, tam * 1.6, tam * 0.8, 'rgba(40,25,10,0.3)');
    caixa(x0, y - tam * 0.8, w, tam * 1.6, tam * 0.8, '#fff6dc', CONT, 2.5);
    moedinha(x0 + tam * 0.85, y, tam * 0.62);
    texto(s, x0 + tam * 1.6, y + 1, tam, '#5a3415', { fonte: FONTE, peso: '900', alinhar: 'left' });
    ctx.restore();
    return w;
  }
  function formatarMoedas(n) { return String(Math.floor(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  /* ---------------- Arruda Siamesa Turbinada ---------------- */
  // capacete verde-oliva com aba, jugular e uma folhinha de arruda presa
  function capaceteArruda() {
    ctx.beginPath(); ctx.moveTo(-25, -4); ctx.bezierCurveTo(-26, -34, 26, -34, 25, -4); ctx.closePath();
    ctx.fillStyle = '#6f7d3c'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.moveTo(-25, -4); ctx.bezierCurveTo(-26, -34, 26, -34, 25, -4); ctx.closePath(); ctx.clip();
    elip(10, -8, 16, 14, 0, 'rgba(40,50,20,0.25)');
    elip(-10, -22, 8, 4, -0.4, 'rgba(255,255,255,0.25)');
    ctx.restore();
    elip(2, -3, 30, 5.5, 0, '#5d6a30', CONT, 2.6); // aba
    // folhinha de arruda presa na faixa
    linha(-20, -12, 14, -14, '#4e5a28', 3.4);
    elip(-12, -20, 7, 3.5, -0.9, '#8cc6ad', '#4f8a72', 2);
    elip(-7, -22, 6, 3, -0.4, '#9fd6c0', '#4f8a72', 2);
  }
  // jugular do capacete: sai dos dois lados (por baixo da aba), desce rente às laterais da cabeça
  // e fecha debaixo do queixo com uma fivelinha (coordenadas da cabeça: elipse 21 x 19)
  function jugularArruda() {
    ctx.save(); ctx.lineCap = 'round';
    var lados = [[-19, -9, -20.5, 4, -13, 15.5], [19, -9, 20.5, 4, 13, 15.5]];
    for (var i = 0; i < 2; i++) {
      var l = lados[i];
      ctx.beginPath(); ctx.moveTo(l[0], l[1]); ctx.quadraticCurveTo(l[2], l[3], l[4], l[5]); ctx.quadraticCurveTo(l[4] * 0.45, 19.5, 0, 19.6);
      ctx.strokeStyle = CONT; ctx.lineWidth = 3.8; ctx.stroke();
      ctx.strokeStyle = '#7a5428'; ctx.lineWidth = 2.1; ctx.stroke();
      circ(l[0], l[1], 2.2, '#c9b27a', CONT, 1.2); // rebite onde a tira prende no capacete
    }
    // fivela quadradinha debaixo do queixo
    caixa(-3.6, 16.6, 7.2, 6, 1.6, '#d8c48a', CONT, 1.4);
    linha(0, 17.6, 0, 21.6, '#7a6a3a', 1.2);
    ctx.restore();
  }
  // 4 canos de metralhadora de brinquedo saindo do biquinho (giram ao atirar)
  function gatlingArruda(sopro, t) {
    var giro = RM ? 0 : (sopro > 0 ? t * 30 : 0);
    ctx.save(); ctx.translate(20, 6);
    caixa(-4, -9, 10, 18, 4, '#7d8a4a', CONT, 2.2);
    for (var i = 0; i < 4; i++) {
      var a = giro + i * Math.PI / 2, oy = Math.sin(a) * 5.5, fundo = Math.cos(a) < 0;
      if (!fundo) continue;
      caixa(4, oy - 2.4, 26, 4.8, 2, '#8a8f96', CONT, 1.6);
    }
    for (i = 0; i < 4; i++) {
      var a2 = giro + i * Math.PI / 2, oy2 = Math.sin(a2) * 5.5;
      if (Math.cos(a2) < 0) continue;
      caixa(4, oy2 - 2.6, 28, 5.2, 2, '#b8bec5', CONT, 1.8);
      circ(32, oy2, 2.4, '#3a3f45');
      if (sopro > 0.35) {
        // clarão na boca de cada cano
        ctx.save(); ctx.translate(36, oy2); ctx.rotate(a2 * 0.3);
        ctx.beginPath();
        for (var k = 0; k < 8; k++) { var aa = k * Math.PI / 4, rr = k % 2 ? 3 : 8 * sopro; ctx.lineTo(Math.cos(aa) * rr + 2, Math.sin(aa) * rr * 0.7); }
        ctx.closePath(); ctx.fillStyle = '#ffe14d'; ctx.fill();
        circ(2, 0, 2.4, '#fff6cc');
        ctx.restore();
      }
    }
    caixa(28, -9, 6, 18, 3, '#7d8a4a', CONT, 2);
    ctx.restore();
  }
  function cabecaSoldado(sopro, fechado, t) {
    ctx.save();
    ctx.translate(-sopro * 3, 0);
    for (var j = 0; j < 6; j++) { var aa = j * TAU / 6 + 0.3; elip(Math.cos(aa) * 18, Math.sin(aa) * 15 + 4, 8, 5.5, aa, '#8cc6ad', '#4f8a72', 2.5); }
    elip(0, 0, 21, 19, 0, '#86c2a8', '#4f8a72', 3);
    olho.iris = '#3c7a8a';
    olho(-2, -2, 5.6, 1, 0, fechado); olho(10, -3, 5, 1, 0, fechado);
    olho.iris = null;
    if (!fechado) {
      // cara séria de soldado: pálpebra baixa e sobrancelha reta franzida
      palpebra(-2, -2, 5.6, '#86c2a8', 0.55, 0.2); palpebra(10, -3, 5, '#86c2a8', 0.55, -0.2);
      sobrancelha(-9, -10, 3, -7); sobrancelha(5, -7, 16, -11);
    }
    jugularArruda();
    gatlingArruda(sopro, t);
    ctx.save(); ctx.translate(0, -9); capaceteArruda(); ctx.restore();
    ctx.restore();
  }
  function cabecaMedrosa(sopro, fechado) {
    // a de trás continua igual, só que morrendo de medo: olhos arregalados e uma gotinha de suor
    olho.medo = !fechado;
    ctx.save(); cabecaArruda(-1, sopro, fechado, false); ctx.restore();
    olho.medo = false;
    if (!fechado) {
      ctx.beginPath(); ctx.moveTo(14, -18); ctx.quadraticCurveTo(19, -10, 14, -7); ctx.quadraticCurveTo(9, -10, 14, -18); ctx.closePath();
      ctx.fillStyle = '#bfe6ff'; ctx.fill(); ctx.strokeStyle = '#4a7aa0'; ctx.lineWidth = 1.6; ctx.stroke();
    }
  }
  function drawArrudaTurbinada(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0, sf = st.soproF || 0, sb = st.soproT || 0;
      var fechado = m || st.dormindo;
      sombra(0, 0, 36, 7);
      morrePlanta(m);
      respirar(t, 0.018);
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
      // cartucheira atravessada no caule
      linha(-8, -26, 8, -12, '#6a4a22', 4);
      for (var b = 0; b < 3; b++) caixa(-6 + b * 5, -24 + b * 4.6, 3, 5, 1, '#e8b030', CONT, 1);
      ctx.save(); ctx.translate(-30, -76); cabecaMedrosa(sb, fechado); ctx.restore();
      ctx.save(); ctx.translate(30, -76); cabecaSoldado(sf, fechado, t); ctx.restore();
    });
  }

  /* ---------------- Cafezinho ---------------- */
  // caneca esmaltada com café fumegante e carinha animada
  function drawCafezinho(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0;
      sombra(0, 0, 26, 6);
      morrePlanta(m);
      var pula = RM ? 0 : Math.abs(Math.sin(t * 5)) * 3;
      ctx.translate(0, -pula);
      // fumaça (3 fiapos que sobem e ondulam)
      for (var f = 0; f < 3; f++) {
        var k = RM ? 0.4 : ((t * 0.7 + f / 3) % 1), xs = -10 + f * 10;
        ctx.save(); ctx.globalAlpha *= 0.75 * (1 - k);
        ctx.beginPath(); ctx.moveTo(xs, -50 - k * 30);
        ctx.bezierCurveTo(xs - 7, -58 - k * 30, xs + 7, -66 - k * 30, xs, -74 - k * 30);
        ctx.strokeStyle = '#f4efe6'; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.stroke();
        ctx.restore();
      }
      // asa
      ctx.beginPath(); ctx.arc(24, -26, 11, -1.3, 1.3); ctx.strokeStyle = CONT; ctx.lineWidth = 9; ctx.stroke();
      ctx.strokeStyle = '#f2f4f8'; ctx.lineWidth = 4.5; ctx.stroke();
      // caneca
      ctx.beginPath(); ctx.moveTo(-24, -48); ctx.lineTo(24, -48); ctx.lineTo(21, -4); ctx.quadraticCurveTo(0, 2, -21, -4); ctx.closePath();
      ctx.fillStyle = '#f2f4f8'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
      ctx.save(); ctx.clip(); elip(16, -24, 12, 26, 0, 'rgba(120,140,170,0.25)'); ctx.restore();
      // borda azul do esmalte e lascadinho
      elip(0, -48, 24, 6, 0, '#2d6bd6', CONT, 2.6);
      elip(0, -48, 19, 3.6, 0, '#5a3014');
      elip(-4, -49, 7, 1.4, 0, 'rgba(255,220,170,0.45)');
      elip(-14, -10, 3, 2, 0.3, '#3a4a5a');
      // florzinha pintada na caneca
      for (var p = 0; p < 5; p++) { var a = p / 5 * TAU; circ(13 + Math.cos(a) * 3.6, -16 + Math.sin(a) * 3.6, 2.6, '#e63946'); }
      circ(13, -16, 1.8, '#ffd23f');
      // carinha de quem acabou de tomar café
      olho(-11, -30, 5.2, 0, 0, m); olho(3, -30, 5.2, 0, 0, m);
      if (!m) { sobrancelha(-15, -39, -7, -41); sobrancelha(-1, -41, 7, -39); }
      ctx.beginPath(); ctx.arc(-4, -21, 5, 0.15, Math.PI - 0.15); ctx.fillStyle = '#6a1a1a'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
      bochecha(-18, -22, 3); bochecha(10, -22, 3);
    });
  }
  // cafezinho por cima de uma planta que está acordando
  function desenharCafes(e, t) {
    if (!e.cafes || !e.cafes.length) return;
    for (var i = 0; i < e.cafes.length; i++) {
      var cf = e.cafes[i], k = 1 - Math.max(0, cf.t) / (L.PLANTAS.cafezinho.pavio || 1);
      var x = px(cf.col + 0.5) + 20 * ESC_G, y = pyPe(cf.linha) - 70 * ESC_G - Math.sin(k * Math.PI) * 14;
      ctx.save(); ctx.translate(x, y); ctx.scale(0.55 * ESC_G, 0.55 * ESC_G); ctx.rotate(-k * 1.2);
      drawCafezinho(ctx, 0, 0, t, {});
      ctx.restore();
    }
  }

  /* ---------------- Ipê Amarelo Siamês ---------------- */
  function drawIpeSiames(c, x, y, t, st) {
    st = st || {};
    var ipe = DESENHO_PLANTA.ipe, m = st.morte || 0;
    c.save(); c.translate(x, y);
    // um tronco só que bifurca, com as duas copas encostadas
    var real = ctx; ctx = c;
    try {
      sombra(0, 0, 44, 8);
    } finally { ctx = real; }
    var b = st.brilho || 0;
    c.save(); c.translate(-20, 4); c.rotate(-0.12); c.scale(0.8, 0.8); ipe(c, 0, 0, t, { brilho: b, dormindo: st.dormindo, morte: m }); c.restore();
    c.save(); c.translate(20, 2); c.rotate(0.12); c.scale(-0.8, 0.8); ipe(c, 0, 0, t + 0.6, { brilho: b, dormindo: st.dormindo, morte: m }); c.restore();
    // laçinho onde as copas se juntam
    real = ctx; ctx = c;
    try {
      if (!m) {
        elip(-7, -86, 7, 5, -0.4, '#ff7aa8', CONT, 2); elip(7, -86, 7, 5, 0.4, '#ff7aa8', CONT, 2); circ(0, -86, 3.5, '#e0457a', CONT, 1.6);
      }
    } finally { ctx = real; }
    c.restore();
  }

  /* ---------------- Canhão de Pequi ---------------- */
  // ocupa duas casas: o desenho fica centrado entre elas
  function drawCanhaoPequi(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0, carga = st.carga == null ? 0 : st.carga, pronto = carga <= 0 && !m;
      var tiro = st.acao || 0;
      sombra(0, 0, 92, 12);
      morrePlanta(m);
      // carreta de madeira
      caixa(-70, -36, 116, 22, 6, '#9a6a3a', CONT, 3);
      linha(-62, -25, 38, -25, 'rgba(70,40,15,0.4)', 2);
      // cano: o caroço de pequi gigante, deitado e apontado para cima-direita
      ctx.save(); ctx.translate(-6, -56); ctx.rotate(-0.42 - tiro * 0.08); ctx.translate(-tiro * 10, 0);
      // casca verde (o "cano")
      ctx.beginPath(); ctx.moveTo(-56, -26); ctx.bezierCurveTo(-74, -10, -74, 14, -56, 28);
      ctx.bezierCurveTo(-10, 40, 50, 30, 76, 20); ctx.lineTo(76, -20); ctx.bezierCurveTo(50, -32, -10, -40, -56, -26); ctx.closePath();
      ctx.fillStyle = '#6aa83a'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3.2; ctx.stroke();
      ctx.save(); ctx.clip();
      elip(6, 18, 80, 14, 0, 'rgba(40,80,20,0.3)');
      elip(-10, -18, 50, 6, -0.05, 'rgba(255,255,255,0.25)');
      ctx.restore();
      // cintas de metal
      for (var cb = 0; cb < 2; cb++) { var cx2 = -20 + cb * 52; caixa(cx2 - 5, -32 + cb * 3, 10, 64 - cb * 6, 3, '#b8bec5', CONT, 2); circ(cx2, -22 + cb * 3, 2, '#6a7078'); }
      // boca: polpa amarela do pequi com os espinhos de dentro
      elip(78, 0, 12, 22, 0, '#ffcf33', CONT, 3);
      elip(80, 0, 7, 14, 0, pronto ? '#ff9e1a' : '#c8941a');
      for (var e = 0; e < 7; e++) { var ea = -1.2 + e * 0.4; linha(80 + Math.cos(ea) * 7, Math.sin(ea) * 14, 80 + Math.cos(ea) * 15, Math.sin(ea) * 24, '#a8842a', 1.8); }
      // cara de artilheiro, de perfil (como um peixe visto de lado): um olho só, perto da traseira do cano;
      // a boca é a própria abertura do cano
      olho.iris = '#4a7a2a';
      olho(-34, -6, 9.5, 1, -0.15, m);
      olho.iris = null;
      if (!m) {
        // mirando: pálpebra meio baixa enquanto carrega; no tiro aperta mais
        if (!pronto || tiro > 0.2) palpebra(-34, -6, 9.5, '#5a9430', tiro > 0.2 ? 0.55 : 0.32, -0.15);
        sobrancelha(-46, -20, -24, -15);
      }
      ctx.restore();
      // rodas
      for (var r = 0; r < 2; r++) {
        var rx = -48 + r * 76;
        circ(rx, -14, 20, '#7a4a22', CONT, 3);
        circ(rx, -14, 13, '#9a6a3a', CONT, 2);
        for (var rr = 0; rr < 6; rr++) { var ra = rr * Math.PI / 3; linha(rx, -14, rx + Math.cos(ra) * 13, -14 + Math.sin(ra) * 13, '#5a3418', 2.4); }
        circ(rx, -14, 4, '#e8b030', CONT, 1.6);
      }
      // pilha de pequis ao lado (munição)
      for (var pq = 0; pq < 3; pq++) elip(64 + (pq % 2) * 12, -8 - (pq === 2 ? 11 : 0), 9, 8, 0, '#79b746', CONT, 2);
    });
  }
  // indicador de recarga / pronto, por cima (fora do cache)
  function indicadorCanhao(p, x, y, t) {
    var def = L.PLANTAS.canhaoPequi, f = 1 - Math.max(0, p.carga) / def.carga;
    if (p.carga > 0) {
      caixa(x - 40, y + 8, 80, 9, 4, 'rgba(0,0,0,0.45)');
      caixa(x - 40, y + 8, 80 * f, 9, 4, '#ffcf33');
      return;
    }
    var pulo = RM ? 0 : Math.abs(Math.sin(t * 4)) * 8;
    var mira = ui.mirandoCanhao === p.id;
    ctx.save(); ctx.translate(x + 28 * ESC_G, y - 150 * ESC_G - pulo);
    caixa(-44, -16, 88, 30, 12, mira ? '#e63946' : '#2fa84f', CONT, 2.6);
    texto(mira ? 'MIRE!' : 'PRONTO!', 0, 0, 17, '#fff', { fonte: FONTE, peso: '900', contorno: 'rgba(0,0,0,0.4)', lw: 3 });
    ctx.beginPath(); ctx.moveTo(-7, 13); ctx.lineTo(0, 22); ctx.lineTo(7, 13); ctx.closePath(); ctx.fillStyle = mira ? '#e63946' : '#2fa84f'; ctx.fill();
    ctx.restore();
  }
  // pequi voando em arco e espinhos no chão
  function desenharPequisVoando(e, t) {
    for (var i = 0; i < e.pequis.length; i++) {
      var pq = e.pequis[i], k = 1 - pq.t / pq.tMax;
      var x0 = px(pq.x0), y0 = pyPe(pq.l0) - 90 * ESC_G, x1 = px(pq.col + 0.5), y1 = pyPe(pq.linha) - 20 * ESC_G;
      var x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 260;
      ctx.save(); ctx.translate(x, y); ctx.rotate(RM ? 0 : t * 9); ctx.scale(ESC_G * 1.3, ESC_G * 1.3);
      elip(0, 0, 16, 14, 0, '#79b746', CONT, 2.6);
      elip(5, 2, 7, 8, 0.2, '#ffcf33', CONT, 1.6);
      ctx.restore();
      // mira no chão
      ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * k;
      var ax = px(pq.col + 0.5), ay = pyPe(pq.linha) - CH * 0.35;
      elip(ax, ay, CW * 1.4 * (1.2 - k * 0.2), CH * 1.3 * (1.2 - k * 0.2), 0, null, '#e63946', 3);
      ctx.restore();
    }
  }
  var telaEspinhos = null;
  function desenharEspinhosChao(e) {
    if (!e.espinhosChao.length) return;
    var k = escalaReal();
    if (!telaEspinhos || telaEspinhos.kf !== k) telaEspinhos = telaFora(100, 40, k, function () {
      for (var i = 0; i < 9; i++) {
        var x = 8 + i * 10.5 + (i % 2) * 3, y = 30 - (i % 3) * 5;
        ctx.beginPath(); ctx.moveTo(x - 5, y + 6); ctx.lineTo(x, y - 12); ctx.lineTo(x + 5, y + 6); ctx.closePath();
        ctx.fillStyle = '#e8c25a'; ctx.fill(); ctx.strokeStyle = '#7a5a1a'; ctx.lineWidth = 1.6; ctx.stroke();
      }
    });
    for (var j = 0; j < e.espinhosChao.length; j++) {
      var es = e.espinhosChao[j];
      ctx.save(); ctx.globalAlpha = Math.min(1, es.t / 0.8);
      ctx.drawImage(telaEspinhos, px(es.col + 0.5) - CW * 0.45, pyPe(es.linha) - 30, CW * 0.9, 36);
      ctx.restore();
    }
  }

  /* ---------------- Cogumelo-do-Sol ---------------- */
  function drawCogumeloSol(c, x, y, t, st) {
    st = st || {};
    pintar(c, x, y, function () {
      var m = st.morte || 0, pv = st.pavio == null ? 1 : Math.max(0, Math.min(1, st.pavio));
      var aceso = st.pavio != null && pv < 1;
      // brilho de nascer do sol atrás do chapéu
      var g = ctx.createRadialGradient(0, -60, 6, 0, -60, 62);
      g.addColorStop(0, 'rgba(255,214,90,' + (aceso ? 0.7 : 0.45) + ')'); g.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -60, 62, 0, TAU); ctx.fill();
      for (var r = 0; r < 7; r++) {
        var a = Math.PI + 0.25 + r * (Math.PI - 0.5) / 6;
        ctx.save(); ctx.translate(Math.cos(a) * 46, -56 + Math.sin(a) * 46); ctx.rotate(a + Math.PI / 2);
        ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(0, -14); ctx.lineTo(5, 0); ctx.closePath(); ctx.fillStyle = 'rgba(255,200,60,0.75)'; ctx.fill();
        ctx.restore();
      }
      sombra(0, 0, 30, 7);
      morrePlanta(m);
      if (aceso && !RM) tremer(t, 0.6 + (1 - pv) * 1.6);
      // pé do cogumelo
      ctx.beginPath(); ctx.moveTo(-16, 0); ctx.bezierCurveTo(-20, -18, -16, -34, -14, -44); ctx.lineTo(14, -44); ctx.bezierCurveTo(16, -34, 20, -18, 16, 0); ctx.closePath();
      ctx.fillStyle = '#f6e7c4'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
      // carinha de pavio curto, no pé
      olho(-7, -26, 5.4, 0, 0, m); olho(7, -26, 5.4, 0, 0, m);
      if (!m) { palpebra(-7, -26, 5.4, '#f6e7c4', 0.4, 0.35); palpebra(7, -26, 5.4, '#f6e7c4', 0.4, -0.35); sobrancelha(-13, -35, -2, -31); sobrancelha(2, -31, 13, -35); }
      ctx.beginPath(); ctx.moveTo(-6, -13); ctx.lineTo(-2, -16); ctx.lineTo(2, -13); ctx.lineTo(6, -16);
      ctx.strokeStyle = CONT; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
      // chapéu marrom-dourado com bolinhas
      ctx.beginPath(); ctx.moveTo(-40, -42); ctx.bezierCurveTo(-42, -86, 42, -86, 40, -42); ctx.quadraticCurveTo(0, -34, -40, -42); ctx.closePath();
      ctx.fillStyle = '#c8862a'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3.2; ctx.stroke();
      ctx.save(); ctx.clip();
      elip(14, -48, 36, 18, 0, 'rgba(120,60,10,0.3)');
      elip(-14, -72, 14, 6, -0.4, 'rgba(255,240,180,0.45)');
      var pts = [[-22, -58, 6], [2, -70, 7], [22, -56, 5.5], [-6, -52, 4], [30, -46, 3.5]];
      for (var p = 0; p < pts.length; p++) circ(pts[p][0], pts[p][1], pts[p][2], '#ffd86b', '#a8701a', 1.6);
      ctx.restore();
      // pavio no topo
      ctx.beginPath(); ctx.moveTo(0, -78); ctx.quadraticCurveTo(8, -88, 4, -96); ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 3; ctx.stroke();
      if (aceso || !m) {
        var fl = RM ? 1 : 0.8 + Math.abs(Math.sin(t * 22)) * 0.4;
        elip(4, -99, 4 * fl, 6 * fl, 0, '#ff9e1a'); elip(4, -98, 2, 3, 0, '#fff6cc');
      }
    });
  }

  /* ---------------- cogumelo de fumaça e onda da explosão ---------------- */
  function desenharExplosaoCogumelo(ex, t) {
    var k = Math.min(1, ex.t / ex.dur), x = ex.x, y = ex.y;
    ctx.save();
    // clarão de área (as casas atingidas)
    if (ex.area && k < 0.6) {
      ctx.globalAlpha = (1 - k / 0.6) * 0.55;
      for (var i = 0; i < ex.area.length; i++) { var a = ex.area[i]; caixa(px(a.col) + 3, GY + a.linha * CH + 3, CW - 6, CH - 6, 10, '#ffd23f'); }
      ctx.globalAlpha = 1;
    }
    var sobe = ezOut(k) * 150, al = k < 0.75 ? 1 : 1 - (k - 0.75) / 0.25;
    ctx.globalAlpha = al;
    // tronco
    ctx.beginPath(); ctx.moveTo(x - 22, y); ctx.bezierCurveTo(x - 14, y - sobe * 0.5, x - 26, y - sobe * 0.8, x - 18, y - sobe);
    ctx.lineTo(x + 18, y - sobe); ctx.bezierCurveTo(x + 26, y - sobe * 0.8, x + 14, y - sobe * 0.5, x + 22, y); ctx.closePath();
    ctx.fillStyle = '#e8d2a8'; ctx.fill(); ctx.strokeStyle = 'rgba(90,50,20,0.6)'; ctx.lineWidth = 3; ctx.stroke();
    // chapéu de fumaça
    var R = 30 + ezOut(k) * 70;
    var bolas = [[0, 0, 1], [-0.7, 0.2, 0.7], [0.7, 0.2, 0.7], [-0.4, -0.35, 0.65], [0.4, -0.35, 0.65]];
    for (var b = 0; b < bolas.length; b++) circ(x + bolas[b][0] * R, y - sobe + bolas[b][1] * R, bolas[b][2] * R * 0.75, b ? '#ffcf7a' : '#ffb347', 'rgba(110,60,20,0.55)', 3);
    circ(x, y - sobe, R * 0.4, '#fff1b8');
    ctx.restore();
  }
  function ezOut(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return 1 - (1 - x) * (1 - x); }

  /* ================= TELA DA LOJA ================= */
  var LOJA_IMG = {};
  function imagemItemLoja(it) {
    var k = escalaReal(), ch = it.id + '|' + k;
    if (LOJA_IMG[ch]) return LOJA_IMG[ch];
    var c = telaFora(140, 150, k, function () {
      ctx.translate(70, 130);
      if (it.planta) {
        var cx = Sprites.caixa('P_' + it.planta) || [-60, -120, 120, 130];
        var es = Math.min(124 / cx[2], 128 / cx[3], 1.1);
        ctx.translate(-(cx[0] + cx[2] / 2) * es, -6);
        ctx.scale(es, es);
        desenharPlantaIcone(it.planta, 0, it.planta === 'canhaoPequi' ? { carga: 0 } : {});
      } else {
        // Canoa de Pamonha
        ctx.translate(0, -20); ctx.scale(1.2, 1.2); desenharCanoa(0, false);
      }
    });
    return (LOJA_IMG[ch] = c);
  }
  function nomeItem(it) { return it.nome || L.PLANTAS[it.planta].nome; }
  var DESC_LOJA = {}; // descrição já quebrada em linhas, por item e largura
  function descricaoItem(it) { return it.descricao || L.PLANTAS[it.planta].descricao; }
  function abrirLoja() { Som.tocar('abrir'); irPara('loja'); ui.loja = { t0: ui.tempo, msg: null }; }
  function compraLoja(it) {
    var r = L.comprar(ui.progresso, it.id);
    if (!r.ok) { Som.tocar('erro'); ui.loja.msg = { txt: r.falta ? 'Faltam ' + formatarMoedas(r.falta) + ' moedinhas' : r.motivo, t: ui.tempo, id: it.id }; return; }
    ui.progresso = r.progresso; salvar();
    Som.tocar('desbloqueou');
    ui.loja.msg = { txt: 'Comprado!', t: ui.tempo, id: it.id, ok: true };
    if (ui.almanaque) ui.almanaque.lista = null;
  }
  function desenharLoja(t) {
    var lj = ui.loja || (ui.loja = { t0: ui.tempo });
    ctx.fillStyle = gradL(0, 0, 0, H, ['#7a4b22', '#5a3415']);
    ctx.fillRect(VX0, 0, VW, H);
    for (var v = 0; v < 12; v++) linha(VX0, 40 + v * 60, VX0 + VW, 40 + v * 60, 'rgba(0,0,0,0.12)', 3);
    // toldo listrado no alto
    for (var s = 0; s < 22; s++) {
      var sx = VX0 + s * (VW / 21) - 10;
      ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx + VW / 21, 0); ctx.lineTo(sx + VW / 21, 18); ctx.arc(sx + VW / 42, 18, VW / 42, 0, Math.PI); ctx.closePath();
      ctx.fillStyle = s % 2 ? '#fff3d6' : '#d6452f'; ctx.fill();
    }
    texto('Loja do Quintal', W / 2, 62, 44, '#ffe14d', { contorno: '#3b2416', lw: 9 });
    saldoMoedinhas(VX0 + VW - 30, 62, ui.progresso.moedinhas || 0, 26, 'right');
    var it, cw = 384, chh = 248, gx = 32, x0 = W / 2 - (cw * 3 + gx * 2) / 2;
    for (var i = 0; i < L.LOJA.length; i++) {
      it = L.LOJA[i];
      var x = x0 + (i % 3) * (cw + gx), y = 108 + Math.floor(i / 3) * (chh + 14);
      cartaoLoja(it, x, y, cw, chh, t);
    }
    if (lj.msg && ui.tempo - lj.msg.t < 2.2) {
      var a = Math.min(1, (2.2 - (ui.tempo - lj.msg.t)) * 3);
      ctx.save(); ctx.globalAlpha = a;
      caixa(W / 2 - 220, 630, 440, 48, 16, lj.msg.ok ? '#2fa84f' : '#e07a1f', CONT, 3);
      texto(lj.msg.txt, W / 2, 654, 24, '#fff', { fonte: FONTE, peso: '900', contorno: 'rgba(0,0,0,0.35)', lw: 4 });
      ctx.restore();
    }
    botao(40, 624, 200, 62, 'Voltar', function () { voltarAoQuintal(140, 655); }, { cor: '#e07a1f', escura: '#94500f', tam: 28 });
  }
  function cartaoLoja(it, x, y, w, h, t) {
    var liberado = L.itemLiberado(ui.progresso, it.id), tem = L.temItem(ui.progresso, it.id);
    var saldo = ui.progresso.moedinhas || 0, falta = it.preco - saldo;
    caixa(x + 3, y + 5, w, h, 16, 'rgba(0,0,0,0.3)');
    caixa(x, y, w, h, 16, liberado ? '#fff3d6' : '#cfc6b4', CONT, 3);
    // imagem
    caixa(x + 12, y + 12, 128, 150, 12, liberado ? '#bfe6ff' : '#9a948a', CONT, 2.4);
    ctx.save();
    if (!liberado) ctx.globalAlpha = 0.35;
    var img = imagemItemLoja(it), pulo = liberado && !tem && !RM ? Math.sin(t * 3 + x) * 2 : 0;
    ctx.save(); ctx.beginPath(); rret(x + 13, y + 13, 126, 148, 11); ctx.clip();
    ctx.drawImage(img, x + 6, y + 12 + pulo, 140, 150);
    ctx.restore();
    ctx.restore();
    // textos
    var nome = liberado ? nomeItem(it) : nomeItem(it);
    var ln = quebrarTexto(nome, w - 166, '900 21px ' + FONTE);
    for (var n = 0; n < Math.min(2, ln.length); n++) texto(ln[n], x + 152, y + 26 + n * 24, 21, liberado ? '#1e6e35' : '#5a5450', { fonte: FONTE, peso: '900', alinhar: 'left' });
    var y0 = y + 30 + Math.min(2, ln.length) * 24;
    // texto inteiro: diminui a letra até caber no espaço de 6 linhas (nada de cortar com reticências)
    var chaveD = it.id + '|' + w, cd = DESC_LOJA[chaveD];
    if (!cd) {
      var tam0 = 14, d0 = quebrarTexto(descricaoItem(it), w - 166, '700 14px ' + FONTE);
      while (d0.length * Math.round(tam0 * 1.2) > 104 && tam0 > 11) { tam0 -= 0.5; d0 = quebrarTexto(descricaoItem(it), w - 166, '700 ' + tam0 + 'px ' + FONTE); }
      cd = DESC_LOJA[chaveD] = { tam: tam0, linhas: d0 };
    }
    var tam = cd.tam, desc = cd.linhas;
    var lh = Math.round(tam * 1.2);
    for (var d = 0; d < Math.min(Math.floor(104 / lh) + 1, desc.length); d++) texto(desc[d], x + 152, y0 + d * lh, tam, liberado ? '#4a3020' : '#6a6460', { fonte: FONTE, peso: '700', alinhar: 'left' });
    // preço
    moedinha(x + 30, y + 190, 13);
    texto(formatarMoedas(it.preco), x + 48, y + 191, 22, '#5a3415', { fonte: FONTE, peso: '900', alinhar: 'left' });
    var bx = x + 152, by = y + h - 64, bw = w - 166, bh = 50;
    if (!liberado) {
      cadeado(x + 76, y + 88, 1.1);
      caixa(bx, by, bw, bh, 14, '#8a847a', CONT, 2.4);
      texto(it.onde, bx + bw / 2, by + bh / 2, 17, '#fff', { fonte: FONTE, peso: '900' });
      registrar(bx, by, bw, bh, function () { Som.tocar('erro'); ui.loja.msg = { txt: it.onde, t: ui.tempo, id: it.id }; }, { semSom: true });
    } else if (tem) {
      caixa(bx, by, bw, bh, 14, '#3ddc84', CONT, 2.4);
      texto('Comprado ✓', bx + bw / 2, by + bh / 2, 22, '#fff', { fonte: FONTE, peso: '900', contorno: 'rgba(0,0,0,0.35)', lw: 4 });
    } else if (falta > 0) {
      caixa(bx, by, bw, bh, 14, '#a8a298', CONT, 2.4);
      texto('Faltam ' + formatarMoedas(falta), bx + bw / 2, by + bh / 2, 19, '#fff', { fonte: FONTE, peso: '900', contorno: 'rgba(0,0,0,0.3)', lw: 3 });
      registrar(bx, by, bw, bh, function () { compraLoja(it); }, { semSom: true });
    } else {
      botao(bx, by, bw, bh, 'Comprar', function () { compraLoja(it); }, { tam: 24 });
    }
  }

  /* ================= BARRAQUINHA DA LOJA NO QUINTAL ================= */
  POS.loja = { x: 880, base: 626, k: 0.76 };  // perto da trilha, longe do Almanaque
  function barracaLoja(aberta) {
    return telaMenu('barraca' + (aberta ? 1 : 0), 190, 230, function () {
      ctx.translate(95, 222);
      var mad = aberta ? '#a8743e' : '#8a8580', madE = aberta ? '#6e4520' : '#5a5650';
      var lista1 = aberta ? '#d6452f' : '#9a9590', lista2 = aberta ? '#fff3d6' : '#d8d4cc';
      // postes
      pint(retM(-62, -170, 10, 170), mad, madE, null, 700, 2.4);
      pint(retM(52, -170, 10, 170), mad, madE, null, 701, 2.4);
      // balcão de tábuas
      pint(retM(-70, -70, 140, 70), mad, madE, aberta ? '#c8945a' : null, 702, 2.8);
      for (var tb = 1; tb < 4; tb++) ARTE.risco(ctx, [-66, -70 + tb * 17, 66, -70 + tb * 17], 1.6, 'rgba(60,30,10,0.45)', 0.5, 703 + tb);
      pint(retM(-76, -78, 152, 12), aberta ? '#8a5a2e' : '#77726c', madE, null, 708, 2.4);
      // toldo listrado com babadinho
      for (var s = 0; s < 6; s++) {
        var sx = -80 + s * 160 / 6;
        pint([sx, -168, sx + 160 / 6, -168, sx + 160 / 6 + 4, -132, sx + 4, -132], s % 2 ? lista2 : lista1, null, null, 710 + s, 2.2);
        pint(bolhaM(sx + 160 / 12 + 4, -132, 160 / 12, 8, 720 + s, 0.02), s % 2 ? lista2 : lista1, null, null, 720 + s, 2);
      }
      // placa LOJA
      pint(retM(-46, -204, 92, 34), aberta ? '#ffe7a8' : '#c8c4bc', aberta ? '#d6a84a' : '#8a8680', null, 730, 2.6);
      ARTE.letreiro(ctx, 'LOJA', 0, -186, 24, aberta ? '#d6452f' : '#77726c', { s: 731, linha: 3, esp: 0.4 });
      // moedinhas e saquinho no balcão
      if (aberta) {
        pint(bolhaM(36, -92, 16, 14, 740, 0.08), '#c8a46a', '#8a6a3a', '#e8c48a', 740, 2.2);
        ARTE.risco(ctx, [28, -104, 36, -100, 44, -104], 2, '#6a4a22', 0.4, 741);
        for (var m = 0; m < 5; m++) moedinha(-40 + m * 9 - (m > 2 ? 18 : 0), -86 - (m > 2 ? 9 : 0), 8);
      } else {
        // correntes cruzadas
        ARTE.risco(ctx, [-66, -66, 66, -6], 4, '#6a6e74', 0.3, 750);
        ARTE.risco(ctx, [66, -66, -66, -6], 4, '#6a6e74', 0.3, 751);
      }
    });
  }
  function desenharBarracaLoja(t, dtm) {
    var P = POS.loja, aberta = L.lojaLiberada(ui.progresso);
    var K = P.k || 1, x0 = P.x - 95, top = P.base - 222 * K;
    var hov = alvoMenu('loja', P.x - 82 * K, top + 10 * K, 164 * K, 214 * K, function () {
      if (!aberta) { Som.tocar('erro'); tocou('lojaFechada'); return; }
      Som.tocar('pacote'); tocou('loja');
      if (!ui.progresso.lojaAvisada) { ui.progresso.lojaAvisada = true; salvar(); }
      transicao(P.x, P.base - 110, abrirLoja, { espera: 0.8, zoom: 1.5 });
    }, dtm);
    var dc = desdeToque('lojaFechada'), sac = dc >= 0 && dc < 0.5 ? Math.sin(dc * 40) * (0.5 - dc) * 0.12 : 0;
    var esc = K * (1 + hov * 0.04 + molaM(entrouHa('loja'), 14, 6) * 0.03);
    ctx.save(); ctx.translate(P.x, P.base); ctx.rotate(sac); ctx.scale(esc, esc); ctx.translate(-P.x, -P.base);
    por(barracaLoja(aberta), x0, P.base - 222);
    ctx.restore();
    if (!aberta) {
      ctx.save(); ctx.translate(P.x, P.base - 40); ctx.rotate(sac * 3); cadeado(0, 0, 0.9 * K); ctx.restore();
      etiqueta('Loja', P.x, top + 2, Math.max(hov, dc >= 0 && dc < 1.6 ? 1 : 0), 'Libera na fase 2-5');
    } else {
      etiqueta('Loja', P.x, top + 2, hov, 'plantas e canoa');
      // aviso de "Loja liberada!" na primeira volta ao quintal depois da 2-5
      if (!ui.progresso.lojaAvisada) {
        var pul = RM ? 0 : Math.abs(Math.sin(t * 3)) * 6;
        ctx.save(); ctx.translate(P.x, top - 20 - pul); ctx.rotate(-0.05);
        caixa(-92, -22, 184, 40, 14, '#ffd23f', CONT, 3);
        texto('Loja liberada!', 0, -2, 22, '#7a2a10', { fonte: FONTE, peso: '900' });
        ctx.restore();
      }
    }
    // saldo de moedinhas na frente da barraca
    saldoMoedinhas(P.x, P.base + 24, ui.progresso.moedinhas || 0, 17, 'center');
  }

  /* ================= CÓDIGO DE ADMINISTRADOR (testes) =================
     Toque 5 vezes em "versão" no canto do quintal: abre um tecladinho. O código certo vence
     todas as fases e deixa as moedinhas sem fim (comprar não desconta). */
  var toquesVersao = [];
  function tocarVersao() {
    var ag = ui.tempo;
    toquesVersao = toquesVersao.filter(function (x) { return ag - x < 3; });
    toquesVersao.push(ag);
    if (toquesVersao.length >= 5) { toquesVersao = []; ui.adm = { cod: '', msg: null }; Som.tocar('abrir'); }
  }
  function teclaAdm(k) {
    var a = ui.adm; if (!a) return;
    if (k === 'apagar') a.cod = a.cod.slice(0, -1);
    else if (k === 'ok') {
      var r = L.aplicarCodigoAdm(ui.progresso, a.cod);
      if (!r) { Som.tocar('erro'); a.msg = { txt: 'Código errado', t: ui.tempo }; a.cod = ''; return; }
      ui.progresso = r; salvar(); limparCacheMenu();
      Som.tocar('desbloqueou');
      a.msg = { txt: 'Modo adm ligado!', t: ui.tempo, ok: true };
    } else if (a.cod.length < 8) a.cod += k;
    Som.tocar('clique');
  }
  function opcoesAdm(a) {
    registrar(VX0, 0, VW, H, function () {}, { semSom: true });
    ctx.fillStyle = 'rgba(20,12,4,0.6)'; ctx.fillRect(VX0, 0, VW, H);
    var p = ui.progresso, w = 400, h = 330, x = W / 2 - w / 2, y = H / 2 - h / 2;
    caixa(x + 4, y + 6, w, h, 22, 'rgba(0,0,0,0.35)');
    caixa(x, y, w, h, 22, '#fff3d6', CONT, 4);
    texto('Modo adm', W / 2, y + 36, 30, '#5a3415', { fonte: FONTE, peso: '900' });
    texto('Fases liberadas · moedinhas ∞', W / 2, y + 70, 17, '#7a4b22', { fonte: FONTE, peso: '800' });
    var v5 = p.velocidade === 5, gr = !!p.gratis;
    botao(x + 30, y + 96, w - 60, 62, 'Fase em 5x: ' + (v5 ? 'SIM' : 'NÃO'), function () {
      ui.progresso.velocidade = v5 ? 1 : 5; salvar(); Som.tocar('clique');
    }, { tam: 24, cor: v5 ? '#2fa84f' : '#8a847a', escura: v5 ? '#1d6e33' : '#5a5650', semSom: true });
    botao(x + 30, y + 172, w - 60, 62, 'Plantas grátis: ' + (gr ? 'SIM' : 'NÃO'), function () {
      ui.progresso.gratis = !gr; salvar(); Som.tocar('clique');
    }, { tam: 24, cor: gr ? '#2fa84f' : '#8a847a', escura: gr ? '#1d6e33' : '#5a5650', semSom: true });
    texto('Plantas grátis: custo 0 e sem recarga', W / 2, y + 262, 15, '#7a4b22', { fonte: FONTE, peso: '800' });
    botao(x + 110, y + h - 56, w - 220, 44, 'Fechar', function () { ui.adm = null; }, { tam: 20, cor: '#e07a1f', escura: '#94500f' });
  }
  function desenharTecladoAdm() {
    var a = ui.adm; if (!a) return;
    if (ui.progresso.admin && !(a.msg && a.msg.ok && ui.tempo - a.msg.t < 1.2)) { opcoesAdm(a); return; }
    registrar(VX0, 0, VW, H, function () {}, { semSom: true });
    ctx.fillStyle = 'rgba(20,12,4,0.6)'; ctx.fillRect(VX0, 0, VW, H);
    var w = 340, h = 470, x = W / 2 - w / 2, y = H / 2 - h / 2;
    caixa(x + 4, y + 6, w, h, 22, 'rgba(0,0,0,0.35)');
    caixa(x, y, w, h, 22, '#fff3d6', CONT, 4);
    texto('Código de adm', W / 2, y + 36, 28, '#5a3415', { fonte: FONTE, peso: '900' });
    caixa(x + 30, y + 62, w - 60, 52, 12, '#fff', CONT, 3);
    texto(a.cod.replace(/./g, '●') || ' ', W / 2, y + 89, 28, '#3b2416', { fonte: FONTE, peso: '900' });
    var teclas = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'apagar', '0', 'ok'];
    for (var i = 0; i < teclas.length; i++) {
      var tk = teclas[i], bx = x + 30 + (i % 3) * 96, by = y + 132 + Math.floor(i / 3) * 70;
      (function (tk) {
        botao(bx, by, 88, 60, tk === 'apagar' ? '⌫' : (tk === 'ok' ? 'OK' : tk), function () { teclaAdm(tk); },
          { tam: 26, semSom: true, cor: tk === 'ok' ? '#2fa84f' : (tk === 'apagar' ? '#e07a1f' : '#8a5a2e'), escura: tk === 'ok' ? '#1d6e33' : (tk === 'apagar' ? '#94500f' : '#5a3418') });
      })(tk);
    }
    if (a.msg && ui.tempo - a.msg.t < 1.6) texto(a.msg.txt, W / 2, y + h - 22, 20, a.msg.ok ? '#1e9b4b' : '#c0392b', { fonte: FONTE, peso: '900' });
    // fechar
    botaoRedondo(x + w - 6, y + 6, 22, function () { linha(-7, -7, 7, 7, CONT, 4); linha(7, -7, -7, 7, CONT, 4); }, function () { ui.adm = null; });
  }
