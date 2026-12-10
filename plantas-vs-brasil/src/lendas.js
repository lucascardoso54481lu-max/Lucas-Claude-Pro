  /* ================= LENDAS REDESENHADAS (3.6) =================
     Mãos com dedos, pés com calcanhar e dedos (ou cascos/patas), membros com cotovelo e joelho,
     tudo ligado numa estrutura só. Todas andam para a esquerda, com os pés em (0, 0).
     Só desenho: vida, velocidade, comportamento e área de acerto não mudam. */

  // membro de dois segmentos (ombro→cotovelo→punho, quadril→joelho→tornozelo), afinando no fim
  function membroL(x0, y0, x1, y1, x2, y2, cor, w0, w1) {
    var esc = escurecer(F(cor));
    w1 = w1 || w0;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // os dois segmentos num caminho só: o contorno passa por fora e o cotovelo fica liso
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = esc; ctx.lineWidth = (Math.abs(w0 - w1) > 1.5 ? w0 : Math.max(w0, w1)) + 4.5; ctx.stroke();
    if (Math.abs(w0 - w1) > 1.5) {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineWidth = w1 + 4.5; ctx.stroke();
      ctx.strokeStyle = F(cor);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineWidth = w0; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineWidth = w1; ctx.stroke();
    } else {
      ctx.strokeStyle = F(cor); ctx.lineWidth = Math.min(w0, w1); ctx.stroke();
    }
  }
  // mão: palma, quatro dedos com duas falanges e polegar. ang = para onde a mão aponta.
  // op: garra (cor da unha comprida), unha (cor da unha curta), membrana, fechada, compr, polegarBaixo, luva
  function maoL(x, y, ang, k, cor, op) {
    op = op || {};
    var esc = escurecer(F(cor)), curva = op.fechada ? 1 : (op.curva != null ? op.curva : 0.35), gr = op.grosso || 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(k, op.polegarBaixo ? -k : k);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    var pontas = [];
    for (var i = 0; i < 4; i++) {
      var dy = -3.4 + i * 2.4, comp = [7, 8, 7.6, 6][i] * (op.compr || 1);
      var bx = 4.6, by = dy * 0.85, mx = bx + comp * 0.55, my = dy + comp * 0.05 * curva;
      var ex = bx + comp * (1 - curva * 0.42), ey = dy + comp * curva * 0.62;
      pontas.push([ex, ey, Math.atan2(ey - my, ex - mx)]);
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(mx, my); ctx.lineTo(ex, ey);
      ctx.strokeStyle = esc; ctx.lineWidth = 4.3 * gr; ctx.stroke();
      ctx.strokeStyle = F(cor); ctx.lineWidth = 2.4 * gr; ctx.stroke();
    }
    if (op.membrana) {
      ctx.beginPath(); ctx.moveTo(5, -3);
      for (var p = 0; p < 4; p++) ctx.lineTo(pontas[p][0] * 0.78 + 1, pontas[p][1] * 0.8);
      ctx.lineTo(5, 3); ctx.closePath();
      ctx.fillStyle = F(op.membrana); ctx.globalAlpha *= 0.85; ctx.fill(); ctx.globalAlpha /= 0.85;
    }
    for (var u = 0; u < 4; u++) {
      var px = pontas[u][0], py = pontas[u][1], a = pontas[u][2];
      if (op.garra) {
        ctx.save(); ctx.translate(px, py); ctx.rotate(a);
        ctx.beginPath(); ctx.moveTo(0, -1.2); ctx.quadraticCurveTo(3.4, -0.8, 4.4 * (op.garraK || 1), 1.6); ctx.lineTo(0, 1.2); ctx.closePath();
        ctx.fillStyle = F(op.garra); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 0.9; ctx.stroke();
        ctx.restore();
      } else if (op.unha) circ(px + Math.cos(a) * 0.4, py + Math.sin(a) * 0.4, 0.95, F(op.unha));
    }
    // polegar
    ctx.beginPath(); ctx.moveTo(1.5, -3); ctx.quadraticCurveTo(3.5, -7, 7, -7.6);
    ctx.strokeStyle = esc; ctx.lineWidth = 4.6 * gr; ctx.stroke();
    ctx.strokeStyle = F(cor); ctx.lineWidth = 2.8 * gr; ctx.stroke();
    if (op.garra) { ctx.beginPath(); ctx.moveTo(6.6, -8.6); ctx.quadraticCurveTo(9.5, -9, 10.5, -6.8); ctx.lineTo(7, -6.6); ctx.closePath(); ctx.fillStyle = F(op.garra); ctx.fill(); }
    // palma (e punho de luva)
    elip(1.6, 0, 5.4, 4.8, 0, F(cor), CONT, 1.8);
    linha(3, -1.6, 4.6, 1.8, 'rgba(0,0,0,0.14)', 1);
    if (op.luva) caixa(-4.5, -5, 3.5, 10, 1.5, F(cor), CONT, 1.4);
    ctx.restore();
  }
  // pé descalço: calcanhar, tornozelo, peito do pé e dedos. dir 1 = dedos para a esquerda (para onde anda)
  function peL(x, y, dir, k, cor, op) {
    op = op || {};
    var esc = escurecer(F(cor));
    ctx.save(); ctx.translate(x, y); ctx.scale(-dir * k, k);
    ctx.beginPath();
    ctx.moveTo(-6.5, 0.4); ctx.quadraticCurveTo(-10, 0, -9, -4.6);
    ctx.quadraticCurveTo(-7.5, -9, -2, -9.4);
    ctx.quadraticCurveTo(3.5, -7.2, 8, -4.6);
    ctx.quadraticCurveTo(13.2, -3.6, 13.4, -0.8);
    ctx.quadraticCurveTo(13, 0.8, 10, 0.6); ctx.closePath();
    ctx.fillStyle = F(cor); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
    // dedos: dedão e os outros em degrau
    var dd = [[12, -2.4, 2.1], [9.6, -3.4, 1.6], [7.6, -3.9, 1.4], [5.8, -4.2, 1.2]];
    if (op.membrana) {
      ctx.beginPath(); ctx.moveTo(4, -5.4); ctx.lineTo(15.5, -4.4); ctx.lineTo(16, 0.6); ctx.lineTo(4, 0.6); ctx.closePath();
      ctx.fillStyle = F(op.membrana); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.3; ctx.stroke();
      dd = [[14, -1.6, 2], [11.4, -3, 1.7], [8.6, -3.9, 1.5], [6, -4.4, 1.3]];
    }
    if (op.garras) for (var gi = 0; gi < dd.length; gi++) {
      ctx.beginPath(); ctx.moveTo(dd[gi][0] + 0.6, dd[gi][1] - dd[gi][2] * 0.7); ctx.lineTo(dd[gi][0] + dd[gi][2] + 2.4, dd[gi][1] + 0.4); ctx.lineTo(dd[gi][0] + 0.6, dd[gi][1] + dd[gi][2] * 0.7); ctx.closePath();
      ctx.fillStyle = F(op.garras); ctx.fill();
    }
    for (var i = 0; i < dd.length; i++) {
      circ(dd[i][0], dd[i][1], dd[i][2], F(cor), CONT, 1.1);
      if (op.unhas !== false) circ(dd[i][0] + 0.6, dd[i][1] - 0.2, dd[i][2] * 0.45, op.unhaCor || 'rgba(255,240,225,0.75)');
    }
    circ(-3, -6, 1.6, 'rgba(0,0,0,0.15)');
    linha(-7, -1.4, 6, -1.4, 'rgba(0,0,0,0.12)', 1.2);
    if (op.lama) { elip(-2, -1.2, 7, 2.2, 0, 'rgba(90,60,30,0.6)'); circ(6, -2, 1.6, 'rgba(90,60,30,0.6)'); }
    ctx.restore();
  }
  // sapato com sola, bico e salto
  function sapatoL(x, y, dir, k, cor, sola) {
    ctx.save(); ctx.translate(x, y); ctx.scale(-dir * k, k);
    ctx.beginPath();
    ctx.moveTo(-8.5, -1.4); ctx.lineTo(-9, -6.5); ctx.quadraticCurveTo(-6.5, -10.4, -1.6, -10);
    ctx.quadraticCurveTo(4.5, -8.6, 9.5, -6.2); ctx.quadraticCurveTo(15, -4.6, 15, -1.6); ctx.closePath();
    ctx.fillStyle = F(cor); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
    caixa(-9.5, -2.2, 25.5, 3, 1.4, F(sola || '#2a1d16'), CONT, 1.2);
    caixa(-9.5, -2.2, 6, 3.4, 1, F(sola || '#2a1d16'));
    linha(-2, -9, 4, -7.6, 'rgba(0,0,0,0.25)', 1.2);
    brilho(9, -5.6, 3, 1.3, -0.3, 0.45);
    ctx.restore();
  }
  // casco: fendido (cabra) ou inteiro
  function cascoL(x, y, k, cor, fendido) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.beginPath(); ctx.moveTo(-5, 0.5); ctx.lineTo(-4, -5); ctx.lineTo(4, -5); ctx.lineTo(6, 0.5); ctx.closePath();
    ctx.fillStyle = F(cor); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.8; ctx.stroke();
    if (fendido) { linha(0.5, -4.6, -0.5, 0.6, CONT, 1.5); }
    linha(-4, -3.4, 4, -3.4, 'rgba(255,255,255,0.18)', 1);
    ctx.restore();
  }
  // olho de assombração: brilho em volta e pupila (redonda, fenda ou horizontal)
  function olhoBrilho(x, y, r, iris, pupila, fechado, ry) {
    if (fechado) { olho(x, y, r, 0, 0, true); return; }
    var fn = function () {
      elip(x, y, r, r * (ry || 0.85), 0, BRANCO ? '#fff' : iris, CONT, 1.6);
      if (pupila === 'h') elip(x - r * 0.1, y, r * 0.62, r * 0.2, 0, BRANCO ? '#fff' : '#120a08');
      else if (pupila === 'v') elip(x - r * 0.1, y, r * 0.2, r * 0.6, 0, BRANCO ? '#fff' : '#120a08');
      else circ(x - r * 0.2, y, r * 0.42, BRANCO ? '#fff' : '#120a08');
      circ(x - r * 0.42, y - r * 0.32, r * 0.22, '#fff');
    };
    if (PASSADA) manterTraco(fn); else fn();
  }
  function auraOlho(x, y, r, cor, a) { if (!BRANCO) circ(x, y, r, 'rgba(' + cor + ',' + a + ')'); }

  /* ---------------- Minhocão: minhoca gigante saindo da terra ---------------- */
  // corpo de minhoca por pontos {x, y, r}: volume, anéis, clitelo e brilho de pele molhada
  function corpoMinhoca(pts, pele, esc, claro, cli0, cli1) {
    var n = pts.length, i;
    for (i = 0; i < n; i++) circ(pts[i].x, pts[i].y, pts[i].r, F(pele), escurecer(pele), 3);
    // sombra do lado de baixo e luz do lado de cima (volume de cilindro)
    var nrm = [];
    for (i = 0; i < n; i++) {
      var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      var nx = -dy / d, ny = dx / d;
      if (ny < 0) { nx = -nx; ny = -ny; }
      nrm.push([nx, ny, dx / d, dy / d]);
    }
    if (!BRANCO) {
      ctx.lineCap = 'round';
      for (i = 1; i < n; i++) {
        linha(pts[i - 1].x + nrm[i - 1][0] * pts[i - 1].r * 0.5, pts[i - 1].y + nrm[i - 1][1] * pts[i - 1].r * 0.5, pts[i].x + nrm[i][0] * pts[i].r * 0.5, pts[i].y + nrm[i][1] * pts[i].r * 0.5, 'rgba(150,60,70,0.28)', pts[i].r * 0.75);
        linha(pts[i - 1].x - nrm[i - 1][0] * pts[i - 1].r * 0.42, pts[i - 1].y - nrm[i - 1][1] * pts[i - 1].r * 0.42, pts[i].x - nrm[i][0] * pts[i].r * 0.42, pts[i].y - nrm[i][1] * pts[i].r * 0.42, 'rgba(255,225,220,0.35)', pts[i].r * 0.38);
      }
    }
    // clitelo: a faixa mais grossa e clara perto da frente
    for (i = cli0; i <= cli1 && i < n; i++) circ(pts[i].x, pts[i].y, pts[i].r + 2.6, F(claro), escurecer(claro), 2.6);
    // anéis com dobrinhas (arco para o lado do rabo)
    for (i = 1; i < n - 1; i++) {
      var p = pts[i], q = nrm[i], r = p.r + (i >= cli0 && i <= cli1 ? 2.6 : 0);
      ctx.beginPath();
      ctx.moveTo(p.x + q[0] * r * 0.94, p.y + q[1] * r * 0.94);
      ctx.quadraticCurveTo(p.x - q[2] * r * 0.32, p.y - q[3] * r * 0.32, p.x - q[0] * r * 0.94, p.y - q[1] * r * 0.94);
      ctx.strokeStyle = i >= cli0 && i <= cli1 ? 'rgba(170,90,80,0.55)' : esc; ctx.lineWidth = 1.7; ctx.stroke();
    }
    // brilho molhado
    for (i = 2; i < n - 1; i += 3) brilho(pts[i].x - nrm[i][0] * pts[i].r * 0.5, pts[i].y - nrm[i][1] * pts[i].r * 0.5, pts[i].r * 0.28, pts[i].r * 0.14, Math.atan2(nrm[i][3], nrm[i][2]), 0.7);
  }
  function terraBorda(cx, rx, ry, frente, semente0) {
    // torrões em volta do buraco (só a metade da frente fica por cima do corpo)
    for (var i = 0; i < 9; i++) {
      var a = (frente ? 0.05 : 1.05) * Math.PI + i / 8 * Math.PI * 0.9;
      var tx = cx + Math.cos(a) * rx, ty = Math.sin(a) * ry - 1.5;
      var r = 5 + pseudo(i + semente0) * 4;
      elip(tx, ty, r * 1.3, r, 0, F(i % 2 ? '#7a4e2a' : '#8f6035'), escurecer('#7a4e2a'), 2);
      if (i % 3 === 0) circ(tx - 2, ty - 2, 1.4, 'rgba(255,230,190,0.35)');
    }
  }
  function drawMinhocao(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0, idade = st.idade || 0;
      if (st.cavando) {
        // debaixo da terra: montes que levantam e rachaduras andando
        for (var k = 0; k < 5; k++) {
          var h = 11 + (k === 0 ? 6 : 0) + (RM ? 0 : Math.sin(idade * 6 - k) * 3.5);
          elip(-10 + k * 24, -h * 0.4, 19 - k * 1.6, h, 0, F(k % 2 ? '#7a4e2a' : '#8f6035'), escurecer('#7a4e2a'), 2.5);
          circ(-15 + k * 24, -h * 0.8, 2.4, 'rgba(50,25,10,0.5)');
          linha(-18 + k * 24, -h * 0.2, -10 + k * 24, -h * 0.55, 'rgba(50,25,10,0.45)', 1.6);
        }
        return;
      }
      var ond = RM ? 0 : Math.sin(idade * 2.6);
      var come = st.estado === 'comendo' && !RM ? Math.abs(Math.sin(idade * 12)) : 0;
      sombra(20, 0, 66, 9);
      morteLenda(m);
      virarSePrecisa(st);
      var pele = est >= 2 ? '#dc8f8f' : '#eaa3a3', esc = 'rgba(160,70,80,0.6)', claro = est >= 2 ? '#f0b9ad' : '#f7c6b6';
      // buraco de onde ele sai e a corcova do rabo, que volta para a terra lá atrás
      elip(26, 1, 30, 8, 0, F('#2e1a0e'));
      elip(80, 1, 18, 5, 0, F('#2e1a0e'));
      terraBorda(80, 20, 6, false, 40);
      var cauda = [];
      for (var i = 0; i <= 10; i++) { var kc = i / 10; cauda.push({ x: 66 + kc * 28, y: 4 - Math.sin(kc * Math.PI) * (26 + ond * 2), r: 12 - kc * 2.5 }); }
      ctx.save(); ctx.beginPath(); ctx.rect(-200, -300, 400, 302); ctx.clip();
      corpoMinhoca(cauda, pele, esc, claro, 99, 99);
      ctx.restore();
      terraBorda(80, 20, 6, true, 50);
      terraBorda(26, 32, 8, false, 10);
      // corpo erguido: curva da terra até a cabeça, que se debruça sobre as plantas
      var P0 = [28, 10], P1 = [36, -72], P2 = [-6 + ond * 4, -136], P3 = [-40 - come * 12, -98 + come * 10];
      var pts = [], N = 26;
      for (var s = 0; s < N; s++) {
        var u = s / (N - 1), w = 1 - u;
        pts.push({
          x: w * w * w * P0[0] + 3 * w * w * u * P1[0] + 3 * w * u * u * P2[0] + u * u * u * P3[0],
          y: w * w * w * P0[1] + 3 * w * w * u * P1[1] + 3 * w * u * u * P2[1] + u * u * u * P3[1],
          r: 23 - u * 5
        });
      }
      ctx.save(); ctx.beginPath(); ctx.rect(-200, -300, 400, 302); ctx.clip();
      corpoMinhoca(pts, pele, esc, claro, 17, 20);
      ctx.restore();
      if (est >= 1) { linha(30, -54, 38, -44, 'rgba(120,40,40,0.6)', 2); linha(38, -44, 34, -36, 'rgba(120,40,40,0.6)', 2); }
      terraBorda(26, 32, 8, true, 20);
      // terra voando
      if (!RM && !m) for (var tv = 0; tv < 3; tv++) {
        var kt = (t * 0.7 + tv / 3) % 1;
        circ(10 + tv * 18 + kt * (tv - 1) * 18, -8 - Math.sin(kt * Math.PI) * 30, 3 - kt * 1.5, 'rgba(110,70,35,' + (1 - kt) + ')');
      }
      // cara na ponta: boca redonda que abre e sobrancelhas bravas
      var hx = P3[0], hy = P3[1];
      var abre = st.estado === 'comendo' ? 5 + come * 6 : 3.5;
      elip(hx - 12, hy + 10, 8, abre, -0.6, '#5a1520', CONT, 2);
      if (abre > 5) for (var d = 0; d < 3; d++) circ(hx - 17 + d * 4, hy + 6 + d * 2.6, 1.2, '#ffe6e0');
      olho.iris = '#5a2a1a';
      olho(hx - 10, hy - 7, 6.6, -0.8, 0.3, !!m); olho(hx + 5, hy - 10, 6, -0.8, 0.3, !!m);
      olho.iris = null;
      sobrancelha(hx - 18, hy - 17, hx - 5, hy - 12); sobrancelha(hx + 13, hy - 20, hx + 1, hy - 15);
      brilho(hx - 2, hy - 18, 5, 2, -0.4, 0.6);
      estrelinhasParalisado(st, hy - 34, t);
    });
  }

  /* ---------------- Boto: moço galã na terra, boto-cor-de-rosa na água ---------------- */
  var ROSA_BOTO = '#f0a3b8', ROSA_BOTO_ESC = '#d77e98', ROSA_BOTO_CL = '#ffd6e2';
  function olhoGala(x, y, r, fechado) {
    if (fechado) { olho(x, y, r, 0, 0, true); return; }
    var fn = function () {
      elip(x, y, r, r * 0.72, 0, '#ffffff', '#4a2f22', 0.8);
      circ(x - r * 0.3, y + r * 0.05, r * 0.58, BRANCO ? '#fff' : '#7a4a2a');
      circ(x - r * 0.3, y + r * 0.05, r * 0.3, BRANCO ? '#fff' : '#1d1410');
      circ(x - r * 0.45, y - r * 0.15, r * 0.16, '#fff');
      // pálpebra meio baixa: olhar de galã
      ctx.beginPath(); ctx.ellipse(x, y, r + 0.3, r * 0.72 + 0.3, 0, Math.PI * 1.06, Math.PI * 1.94); ctx.closePath();
      ctx.fillStyle = BRANCO ? '#fff' : '#e3a982'; ctx.fill();
      linha(x - r, y - r * 0.18, x + r, y - r * 0.24, '#4a2f22', 1);
    };
    if (PASSADA) manterTraco(fn); else fn();
  }
  function drawBoto(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var m = st.morte || 0, anda = andarDe(st, 6), est = st.estagio || 0;
      if (!st.homem) {
        // boto-cor-de-rosa saltando em arco: cabeça e dorso fora d'água, rabo batendo atrás
        var idd = st.idade || 0, bal = RM ? 0 : Math.sin(idd * 3.4), m2 = m;
        aneisAgua(42, t);
        morteLenda(m2);
        virarSePrecisa(st);
        ctx.translate(0, bal * 2.5);
        var corpo = ROSA_BOTO, claro = '#ffe3ec', escuro = '#c86a8a', cont = escurecer(ROSA_BOTO);
        // nadadeira do rabo saindo d'água lá atrás
        ctx.save(); ctx.translate(54, -4); ctx.rotate(-0.35 + bal * 0.2);
        ctx.beginPath(); ctx.moveTo(-4, 2); ctx.quadraticCurveTo(0, -8, 2, -14);
        ctx.quadraticCurveTo(-8, -24, -14, -30); ctx.quadraticCurveTo(0, -26, 6, -20);
        ctx.quadraticCurveTo(14, -28, 26, -28); ctx.quadraticCurveTo(16, -20, 9, -12); ctx.quadraticCurveTo(7, -4, 6, 2); ctx.closePath();
        ctx.fillStyle = gradL(0, -28, 0, 2, [corpo, escuro]); ctx.fill(); ctx.strokeStyle = cont; ctx.lineWidth = 2.6; ctx.stroke();
        ctx.restore();
        // corpo em arco: do mergulho até o pescoço, grosso no meio (as partes emendam num contorno só)
        var P0 = [42, 10], P1 = [38, -50], P2 = [4, -80], P3 = [-22, -70];
        var bz = function (k, i) { var u = 1 - k; return u * u * u * P0[i] + 3 * u * u * k * P1[i] + 3 * u * k * k * P2[i] + k * k * k * P3[i]; };
        var bzd = function (k, i) { var u = 1 - k; return 3 * u * u * (P1[i] - P0[i]) + 6 * u * k * (P2[i] - P1[i]) + 3 * k * k * (P3[i] - P2[i]); };
        var lg = function (k) { return 13 + Math.sin(k * Math.PI) * 8; };
        var N = 24, fora = [], dentro = [], q;
        for (q = 0; q <= N; q++) {
          var kq = q / N, px = bz(kq, 0), py = bz(kq, 1), tx = bzd(kq, 0), ty = bzd(kq, 1), tl = Math.hypot(tx, ty) || 1, w = lg(kq);
          fora.push([px + ty / tl * w, py - tx / tl * w]); dentro.push([px - ty / tl * w, py + tx / tl * w]);
        }
        // dentro = lado de baixo do arco (a barriga)
        if (dentro[N / 2][1] < fora[N / 2][1]) { var tmp = fora; fora = dentro; dentro = tmp; }
        ctx.save(); ctx.beginPath(); ctx.rect(-200, -300, 400, 302); ctx.clip();
        ctx.beginPath(); ctx.moveTo(fora[0][0], fora[0][1]);
        for (q = 1; q <= N; q++) ctx.lineTo(fora[q][0], fora[q][1]);
        for (q = N; q >= 0; q--) ctx.lineTo(dentro[q][0], dentro[q][1]);
        ctx.closePath();
        ctx.fillStyle = gradL(0, -96, 0, 4, [ROSA_BOTO_CL, corpo, escuro]); ctx.fill(); ctx.strokeStyle = cont; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
        // barriga clarinha
        ctx.beginPath(); ctx.moveTo(dentro[2][0], dentro[2][1]);
        for (q = 3; q <= N; q++) ctx.lineTo(dentro[q][0], dentro[q][1]);
        for (q = N; q >= 2; q--) ctx.lineTo(dentro[q][0] * 0.55 + bz(q / N, 0) * 0.45, dentro[q][1] * 0.55 + bz(q / N, 1) * 0.45);
        ctx.closePath(); ctx.fillStyle = F(claro); ctx.fill();
        if (!BRANCO) {
          elip(14, -72, 9, 4, -0.4, 'rgba(255,255,255,0.4)');
          elip(32, -40, 5, 3, 1.1, 'rgba(190,80,120,0.28)'); elip(20, -56, 4, 2.4, 0.7, 'rgba(190,80,120,0.25)'); elip(40, -16, 4, 2.6, 1.4, 'rgba(190,80,120,0.25)');
        }
        ctx.restore();
        // cabeça: testa redonda e alta (o melão do boto)
        var hx = -36, hy = -72;
        ctx.beginPath(); ctx.moveTo(hx + 26, hy - 14); ctx.quadraticCurveTo(hx + 4, hy - 31, hx - 14, hy - 16);
        ctx.quadraticCurveTo(hx - 22, hy - 6, hx - 18, hy + 4); ctx.quadraticCurveTo(hx - 6, hy + 16, hx + 22, hy + 10); ctx.closePath();
        ctx.fillStyle = gradL(0, -96, 0, 4, [ROSA_BOTO_CL, corpo, escuro]); ctx.fill(); ctx.strokeStyle = cont; ctx.lineWidth = 3; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(hx - 18, hy + 4); ctx.quadraticCurveTo(hx - 6, hy + 14, hx + 20, hy + 9); ctx.quadraticCurveTo(hx - 2, hy + 8, hx - 16, hy + 2); ctx.closePath();
        ctx.fillStyle = F(claro); ctx.fill();
        // crista baixa no dorso (o boto não tem barbatana alta)
        ctx.beginPath(); ctx.moveTo(14, -74); ctx.quadraticCurveTo(22, -78, 28, -66); ctx.quadraticCurveTo(22, -70, 14, -74);
        ctx.fillStyle = F(escuro); ctx.fill(); ctx.strokeStyle = cont; ctx.lineWidth = 2; ctx.stroke();
        // nadadeira do peito
        ctx.beginPath(); ctx.moveTo(-6, -50); ctx.quadraticCurveTo(4, -42, 4, -30); ctx.quadraticCurveTo(-6, -38, -12, -48); ctx.closePath();
        ctx.fillStyle = F(escuro); ctx.fill(); ctx.strokeStyle = cont; ctx.lineWidth = 2; ctx.stroke();
        // focinho comprido e fino, levemente curvo, com o sorrisinho de galã
        ctx.beginPath(); ctx.moveTo(hx - 15, hy - 6); ctx.quadraticCurveTo(hx - 32, hy - 6, hx - 46, hy); ctx.quadraticCurveTo(hx - 50, hy + 3, hx - 46, hy + 5);
        ctx.quadraticCurveTo(hx - 32, hy + 7, hx - 16, hy + 5); ctx.closePath();
        ctx.fillStyle = gradL(0, hy - 6, 0, hy + 6, [ROSA_BOTO_CL, corpo]); ctx.fill(); ctx.strokeStyle = cont; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(hx - 44, hy + 2.6); ctx.quadraticCurveTo(hx - 30, hy + 2.4, hx - 18, hy + 1.6); ctx.quadraticCurveTo(hx - 13, hy + 1.4, hx - 11, hy - 1.6);
        ctx.strokeStyle = cont; ctx.lineWidth = 1.5; ctx.stroke();
        brilho(hx - 32, hy - 3.6, 6, 1.2, 0.1, 0.55);
        // o mesmo olhar de galã do moço, com bochecha rosada e sobrancelha arqueada
        olhoGala(hx - 5, hy - 7, 5.4, !!m2);
        ctx.beginPath(); ctx.moveTo(hx - 12, hy - 16); ctx.quadraticCurveTo(hx - 5, hy - 20, hx + 2, hy - 15); ctx.strokeStyle = cont; ctx.lineWidth = 2; ctx.stroke();
        circ(hx - 7, hy + 3, 3.6, 'rgba(255,90,140,0.4)');
        brilho(hx - 2, hy - 22, 6, 2.4, -0.3, 0.55);
        // a fita rosa do chapéu do moço, amarrada num laço atrás da cabeça
        var lx = hx + 18, ly = hy - 14;
        ctx.beginPath(); ctx.moveTo(lx + 1, ly); ctx.quadraticCurveTo(lx + 8, ly + 8, lx + 6 + bal, ly + 18); ctx.moveTo(lx + 2, ly);
        ctx.quadraticCurveTo(lx + 12, ly + 4, lx + 15 + bal, ly + 13);
        ctx.strokeStyle = escurecer('#e0457b'); ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.stroke();
        ctx.strokeStyle = F('#e0457b'); ctx.lineWidth = 2.8; ctx.stroke();
        elip(lx - 4, ly - 3, 5.5, 3.4, 0.5, F('#e0457b'), CONT, 1.4);
        elip(lx + 5, ly - 4, 5.5, 3.4, -0.5, F('#e0457b'), CONT, 1.4);
        circ(lx + 0.5, ly - 2.5, 2.4, F('#c22f63'), CONT, 1.2);
        // água: linha onde ele mergulha, espuma e respingos
        elip(36, 0, 22, 4, 0, 'rgba(225,245,255,0.75)');
        elip(52, 0, 10, 3, 0, 'rgba(225,245,255,0.7)');
        if (!RM) for (var rp = 0; rp < 6; rp++) {
          var kr = (t * 1.3 + rp / 6) % 1, bx2 = rp < 3 ? 30 + rp * 8 : -30 + (rp - 3) * 10;
          circ(bx2 + (rp % 2 ? 1 : -1) * kr * 8, -4 - Math.sin(kr * Math.PI) * (rp < 3 ? 18 : 10), 2.4 * (1 - kr) + 0.6, 'rgba(225,245,255,' + (0.9 * (1 - kr)) + ')');
        }
        estrelinhasParalisado(st, -104, t);
        return;
      }
      // moço de terno branco: rosto humano, charmoso e de sorriso confiante
      var pele = '#e8b48e', terno = '#f6f3ec', ternoSomb = '#d9d3c4';
      sombra(0, 0, 22, 5);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 5), g = Math.abs(come);
      // pernas de calça branca e sapatos brancos de sola escura
      membroL(4, -42, 5 - anda * 4, -22, 5 - anda * 7, -9, ternoSomb, 8, 7);
      sapatoL(5 - anda * 7, -1, 1, 0.9, '#ece6da', '#3a2a22');
      membroL(-4, -42, -4 + anda * 4, -22, -5 + anda * 7, -9, terno, 8, 7);
      sapatoL(-5 + anda * 7, -1, 1, 0.9, '#fbf8f2', '#3a2a22');
      // braço de trás: mão na cintura
      membroL(12, -78, 20, -62, 12, -50, ternoSomb, 7, 6);
      maoL(11, -49, Math.PI * 0.85, 0.75, pele, { curva: 0.6, unha: '#f6d4c0' });
      // paletó: ombros, cintura marcada, lapelas e a gravata rosa
      ctx.beginPath();
      ctx.moveTo(-14, -82); ctx.quadraticCurveTo(0, -86, 14, -82);
      ctx.quadraticCurveTo(16, -64, 11, -50); ctx.lineTo(13, -38); ctx.lineTo(-13, -38); ctx.lineTo(-11, -50);
      ctx.quadraticCurveTo(-16, -64, -14, -82); ctx.closePath();
      ctx.fillStyle = gradL(-14, 0, 14, 0, [terno, terno, ternoSomb]); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-5, -84); ctx.lineTo(0, -66); ctx.lineTo(5, -84); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(-1.6, -80); ctx.lineTo(-3, -60); ctx.lineTo(0, -55); ctx.lineTo(3, -60); ctx.lineTo(1.6, -80); ctx.closePath();
      ctx.fillStyle = F('#e0457b'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.5; ctx.stroke();
      elip(0, -81, 2.4, 1.8, 0, F('#c22f63'));
      ctx.beginPath(); ctx.moveTo(-6, -84); ctx.lineTo(-10, -70); ctx.lineTo(-3, -62); ctx.moveTo(6, -84); ctx.lineTo(10, -70); ctx.lineTo(3, -62);
      ctx.strokeStyle = 'rgba(120,100,80,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
      circ(-1, -48, 1.3, '#bdb4a2'); circ(-1, -42, 1.3, '#bdb4a2');
      elip(-8, -70, 2.6, 2, 0, F('#ff8fb0'));
      // braço da frente: estende a mão (o convite para dançar)
      var wx = -28 - g * 8, wy = -58 - g * 4;
      membroL(-12, -78, -20, -64, wx + 3, wy, terno, 7, 6);
      caixa(wx + 1, wy - 3.5, 4, 7, 1.2, F('#ffffff'), CONT, 1.2);
      maoL(wx, wy, Math.PI + 0.25, 0.8, pele, { curva: 0.2, unha: '#f6d4c0', polegarBaixo: true });
      // pescoço e cabeça
      caixa(-4, -90, 8, 8, 2, F(pele), CONT, 2);
      var hy = -101;
      cabecaGrande(0, hy + 10, 1.3);
      // rosto oval, queixo marcado
      ctx.beginPath(); ctx.moveTo(-11, hy - 4); ctx.quadraticCurveTo(-13, hy + 9, -6, hy + 13); ctx.quadraticCurveTo(1, hy + 16, 7, hy + 10);
      ctx.quadraticCurveTo(11, hy + 3, 10, hy - 6); ctx.quadraticCurveTo(0, hy - 12, -11, hy - 4); ctx.closePath();
      ctx.fillStyle = gradR(-5, hy - 2, 2, 16, ['#f4c8a4', pele, '#cf9570']); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.7; ctx.stroke();
      elip(9.5, hy + 2, 3, 4.2, 0.2, F(pele), CONT, 1.6);
      // cabelo escuro curto, penteado para trás com topete
      ctx.beginPath(); ctx.moveTo(-12, hy - 3); ctx.quadraticCurveTo(-14, hy - 15, -1, hy - 16); ctx.quadraticCurveTo(12, hy - 16, 12, hy);
      ctx.lineTo(8.5, hy - 1); ctx.quadraticCurveTo(7, hy - 7, -3, hy - 7.5); ctx.quadraticCurveTo(-9, hy - 7, -12, hy - 3); ctx.closePath();
      ctx.fillStyle = gradL(0, hy - 16, 0, hy - 4, ['#7a4a30', '#5a3424']); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.8; ctx.stroke();
      linha(-6, hy - 13, 4, hy - 13.5, 'rgba(255,255,255,0.3)', 1.2); linha(-4, hy - 10, 5, hy - 11, 'rgba(255,255,255,0.18)', 1);
      // nariz reto e bochechas rosadas
      ctx.beginPath(); ctx.moveTo(-9, hy); ctx.quadraticCurveTo(-13, hy + 5, -9, hy + 6); ctx.strokeStyle = escurecer(pele); ctx.lineWidth = 1.3; ctx.stroke();
      circ(-8, hy + 8, 2.4, 'rgba(255,120,150,0.38)'); circ(4, hy + 7, 2.2, 'rgba(255,120,150,0.3)');
      olhoGala(-5.5, hy - 1.5, 3.2, !!m); olhoGala(3, hy - 2, 2.9, !!m);
      linha(-9.5, hy - 6, -3, hy - 7, CONT, 1.5); ctx.beginPath(); ctx.moveTo(0.5, hy - 7.5); ctx.quadraticCurveTo(3.5, hy - 9.5, 6.5, hy - 6.5); ctx.strokeStyle = CONT; ctx.lineWidth = 1.5; ctx.stroke();
      // sorriso de galã com os dentes
      ctx.beginPath(); ctx.moveTo(-8, hy + 8.5); ctx.quadraticCurveTo(-2, hy + 13, 3.5, hy + 7.5); ctx.quadraticCurveTo(-2, hy + 9.5, -8, hy + 8.5);
      ctx.fillStyle = '#fffdf8'; ctx.fill(); ctx.strokeStyle = '#6a3a2a'; ctx.lineWidth = 1.5; ctx.stroke();
      if (st.chapeu > 0) {
        // chapéu branco de aba (esconde o furinho), com fita rosa
        ctx.save(); ctx.translate(1, hy - 12); ctx.rotate(-0.08);
        elip(0, 0, 21, 4.5, 0, F('#fbf8f0'), CONT, 2.4);
        ctx.beginPath(); ctx.moveTo(-12, -1); ctx.quadraticCurveTo(-12, -16, -4, -17); ctx.lineTo(4, -15); ctx.quadraticCurveTo(12, -17, 12, -1); ctx.closePath();
        ctx.fillStyle = F('#fbf8f0'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.4; ctx.stroke();
        caixa(-12, -6, 24, 4.5, 1.5, F('#e0457b'));
        linha(-2, -16, 0, -11, 'rgba(0,0,0,0.18)', 1.4);
        brilho(-7, -11, 2.4, 4, 0, 0.5);
        ctx.restore();
      } else {
        // sem chapéu: o furinho do boto no alto da cabeça
        elip(1, hy - 13, 3.6, 2, 0, '#7a2a40', F('#e0457b'), 1.6);
      }
      ctx.restore();
      estrelinhasParalisado(st, hy - 34, t);
    });
  }

  /* ---------------- Iara: sereia sentada na água, corpo de uma peça só ---------------- */
  function drawIara(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      var anda = st.estado === 'andando' && !RM ? Math.sin(st.idade * 6) : 0;
      var pele = '#c8865a', peleCl = '#e0a47a', peleEsc = '#9a5f3a';
      var cauda = '#1fb5a0', caudaCl = '#7fe6d2', caudaEsc = '#11806f';
      elip(10, 0, 50 * (1 + m * 0.4), 8.5, 0, 'rgba(80,170,255,0.45)', 'rgba(40,110,200,0.6)', 1.5);
      if (m) {
        for (var gg = 0; gg < 6; gg++) { var ga = Math.PI + gg / 5 * Math.PI; circ(Math.cos(ga) * 30 * m + 6, -6 + Math.sin(ga) * 34 * m, 4 * (1 - m) + 1, 'rgba(120,200,255,' + (1 - m) + ')'); }
        ctx.beginPath(); ctx.rect(-90, -220, 220, 220); ctx.clip();
        ctx.translate(0, m * 120);
      }
      ctx.translate(0, Math.abs(anda) * -3);
      var come = inclinarAtaque(st, 6), g = Math.abs(come);
      var bal = RM ? 0 : Math.sin(t * 3) * 4;
      // cabelo comprido atrás de tudo, descendo pelas costas até a cauda
      var vento = RM ? 0 : Math.sin(t * 2.4) * 3;
      ctx.beginPath();
      ctx.moveTo(-14, -100); ctx.bezierCurveTo(4, -114, 22, -98, 20 + vento, -74);
      ctx.bezierCurveTo(26 + vento, -60, 22 + vento, -48, 28 + vento, -36);
      ctx.quadraticCurveTo(18, -36, 12 + vento * 0.5, -44);
      ctx.quadraticCurveTo(8, -60, 6, -74); ctx.quadraticCurveTo(-2, -88, -14, -84); ctx.closePath();
      ctx.fillStyle = F('#1a1a2c'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
      linha(10, -96, 16 + vento, -60, 'rgba(120,120,200,0.35)', 1.6);
      // braço de trás erguido, arrumando o cabelo
      membroL(6, -76, 14, -88, 6, -100, peleEsc, 5, 4.4);
      maoL(5, -101, -2.3, 0.72, peleEsc, { curva: 0.45, compr: 1.1, unha: '#ffc8d6' });
      // cauda: sai do quadril numa curva só, deita na água e sobe até a nadadeira
      var P0 = [0, -50], P1 = [2, -10], P2 = [44, 4], P3 = [70 + bal * 0.4, -26 - bal];
      var bz = function (k, i) { var u = 1 - k; return u * u * u * P0[i] + 3 * u * u * k * P1[i] + 3 * u * k * k * P2[i] + k * k * k * P3[i]; };
      var bzd = function (k, i) { var u = 1 - k; return 3 * u * u * (P1[i] - P0[i]) + 6 * u * k * (P2[i] - P1[i]) + 3 * k * k * (P3[i] - P2[i]); };
      var NC = 22, esq = [], dir = [], larg = function (k) { return 12.5 * (1 - k) + 3.2 + (k < 0.2 ? (0.2 - k) * 6 : 0); };
      for (var q = 0; q <= NC; q++) {
        var kq = q / NC, px = bz(kq, 0), py = bz(kq, 1), tx = bzd(kq, 0), ty = bzd(kq, 1), tl = Math.hypot(tx, ty) || 1;
        esq.push([px - ty / tl * larg(kq), py + tx / tl * larg(kq)]); dir.push([px + ty / tl * larg(kq), py - tx / tl * larg(kq)]);
      }
      // tronco e cauda numa silhueta só: o contorno do tronco desce e vira a cauda
      ctx.beginPath();
      ctx.moveTo(-11, -78); ctx.quadraticCurveTo(-13, -66, -8.5, -58); ctx.quadraticCurveTo(-12, -54, esq[0][0], esq[0][1]);
      for (q = 1; q <= NC; q++) ctx.lineTo(esq[q][0], esq[q][1]);
      for (q = NC; q >= 0; q--) ctx.lineTo(dir[q][0], dir[q][1]);
      ctx.quadraticCurveTo(11, -54, 7, -58); ctx.quadraticCurveTo(10, -68, 8, -78); ctx.quadraticCurveTo(-2, -82, -11, -78); ctx.closePath();
      ctx.fillStyle = gradL(0, -80, 0, -40, [peleCl, pele, pele]); ctx.fill();
      ctx.save(); ctx.clip();
      // escamas começando aos poucos no quadril: faixa que desce e escurece
      ctx.fillStyle = F(cauda);
      ctx.beginPath(); ctx.moveTo(-30, -50);
      for (var ec = 0; ec <= 8; ec++) ctx.quadraticCurveTo(-27 + ec * 5 - 2.5, -55, -27 + ec * 5, -51 + (ec % 2) * 1.5);
      ctx.lineTo(120, -51); ctx.lineTo(120, 20); ctx.lineTo(-30, 20); ctx.closePath(); ctx.fill();
      if (!BRANCO) {
        for (var sc = -2; sc <= 3; sc++) { ctx.beginPath(); ctx.arc(-6 + sc * 4, -54 - (sc % 2), 2.4, Math.PI * 0.1, Math.PI * 0.9); ctx.strokeStyle = 'rgba(31,181,160,0.6)'; ctx.lineWidth = 1.3; ctx.stroke(); }
        for (q = 1; q < NC; q++) {
          var kk = q / NC, ex = bz(kk, 0), ey = bz(kk, 1), dx0 = bzd(kk, 0), dy0 = bzd(kk, 1), ll = Math.hypot(dx0, dy0) || 1, ang = Math.atan2(dy0, dx0), lg = larg(kk);
          for (var sx = -1; sx <= 1; sx++) {
            var ox = ex - dy0 / ll * sx * lg * 0.55 + (q % 2) * dx0 / ll * 2, oy = ey + dx0 / ll * sx * lg * 0.55 + (q % 2) * dy0 / ll * 2;
            ctx.beginPath(); ctx.arc(ox, oy, Math.max(1.5, lg * 0.28), ang + Math.PI * 0.1, ang + Math.PI * 0.9);
            ctx.strokeStyle = 'rgba(8,90,78,0.55)'; ctx.lineWidth = 1.4; ctx.stroke();
          }
        }
        // barriga clara da cauda e sombra do lado de dentro
        ctx.beginPath(); ctx.moveTo(dir[2][0], dir[2][1]);
        for (q = 3; q <= NC; q++) ctx.lineTo(dir[q][0] * 0.78 + bz(q / NC, 0) * 0.22, dir[q][1] * 0.78 + bz(q / NC, 1) * 0.22);
        for (q = NC; q >= 2; q--) ctx.lineTo(dir[q][0], dir[q][1]);
        ctx.fillStyle = 'rgba(127,230,210,0.6)'; ctx.fill();
        elip(-6, -66, 5, 9, 0.2, 'rgba(255,220,190,0.3)');
      }
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(-11, -78); ctx.quadraticCurveTo(-13, -66, -8.5, -58); ctx.quadraticCurveTo(-12, -54, esq[0][0], esq[0][1]);
      for (q = 1; q <= NC; q++) ctx.lineTo(esq[q][0], esq[q][1]);
      for (q = NC; q >= 0; q--) ctx.lineTo(dir[q][0], dir[q][1]);
      ctx.quadraticCurveTo(11, -54, 7, -58); ctx.quadraticCurveTo(10, -68, 8, -78); ctx.quadraticCurveTo(-2, -82, -11, -78); ctx.closePath();
      ctx.strokeStyle = CONT; ctx.lineWidth = 2.8; ctx.lineJoin = 'round'; ctx.stroke();
      // nadadeira grande em leque na ponta
      var fimA = Math.atan2(bzd(1, 1), bzd(1, 0));
      ctx.save(); ctx.translate(P3[0], P3[1]); ctx.rotate(fimA + (RM ? 0 : Math.sin(t * 3 + 0.6) * 0.16));
      ctx.beginPath(); ctx.moveTo(-2, -3);
      ctx.bezierCurveTo(8, -12, 20, -28, 30, -30); ctx.bezierCurveTo(26, -18, 22, -8, 16, 0);
      ctx.bezierCurveTo(22, 8, 26, 18, 30, 30); ctx.bezierCurveTo(20, 28, 8, 12, -2, 3); ctx.closePath();
      ctx.fillStyle = gradL(0, 0, 30, 0, [cauda, caudaCl]); ctx.fill(); ctx.strokeStyle = escurecer(cauda); ctx.lineWidth = 2.6; ctx.stroke();
      for (var raio = -3; raio <= 3; raio++) linha(2, raio * 1, 22, raio * 8, 'rgba(10,110,95,0.45)', 1.3);
      if (est === 2) { ctx.beginPath(); ctx.moveTo(28, -22); ctx.lineTo(19, -15); ctx.lineTo(25, -8); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke(); }
      ctx.restore();
      // nadadeirinha do lado da cauda
      ctx.save(); ctx.translate(26, -6); ctx.rotate(0.6);
      elip(0, 0, 9, 3.6, 0, F(caudaCl), escurecer(cauda), 1.8);
      ctx.restore();
      // conchinhas
      elip(-6, -68, 4.4, 3.4, -0.2, F('#ffb3c6'), CONT, 1.4); elip(2, -68.5, 4.2, 3.3, 0.2, F('#ffb3c6'), CONT, 1.4);
      linha(-2, -69, 0, -77, 'rgba(160,60,90,0.8)', 1.2);
      // braço da frente comprido: estende a mão chamando (encanto)
      var wx = -30 - g * 6, wy = -60 - g * 3;
      membroL(-9, -75, -20, -66, wx + 3, wy, pele, 5, 4.4);
      maoL(wx, wy, Math.PI + 0.35, 0.74, pele, { curva: 0.25, compr: 1.15, unha: '#ffc8d6', polegarBaixo: true });
      // pescoço e cabeça
      caixa(-4, -88, 7, 9, 2.5, F(pele), CONT, 2);
      var hy = -97;
      cabecaGrande(-4, hy, 1.15);
      elip(-4, hy, 12, 13.5, 0, gradR(-8, hy - 5, 2, 14, [peleCl, pele, peleEsc]), CONT, 2.5);
      // franja e o cabelo que emoldura o rosto
      ctx.beginPath(); ctx.moveTo(-16, hy + 2); ctx.quadraticCurveTo(-18, hy - 16, -2, hy - 16); ctx.quadraticCurveTo(12, hy - 15, 10, hy + 6);
      ctx.lineTo(6, hy - 4); ctx.quadraticCurveTo(-4, hy - 9, -11, hy - 3); ctx.lineTo(-14, hy + 4); ctx.closePath();
      ctx.fillStyle = F('#1a1a2c'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.8; ctx.stroke();
      if (est >= 2) for (var fio = 0; fio < 4; fio++) linha(-12 + fio * 6, hy - 13, -15 + fio * 7, hy - 21 - fio % 2 * 3, '#1a1a2c', 2);
      if (est < 2) {
        for (var pf = 0; pf < 5; pf++) { var a = pf / 5 * TAU; circ(6 + Math.cos(a) * 4, hy - 11 + Math.sin(a) * 4, 3.2, F('#ff8fab'), CONT, 1); }
        circ(6, hy - 11, 2, F('#ffd23f'));
      }
      brilho(-9, hy - 4, 3.4, 2.2, -0.5, 0.3);
      if (st.cantando) {
        olho(-9, hy, 3.8, 0, 0, true); olho(0, hy, 3.6, 0, 0, true);
        elip(-6, hy + 7, 2.6, 3.6 + (RM ? 0 : Math.abs(Math.sin(t * 8)) * 1.8), 0, '#7a1a2a', CONT, 1.4);
      } else {
        olho(-9, hy, 4, -1, 0, !!m); olho(0, hy, 3.8, -1, 0, !!m);
        linha(-13, hy - 3.5, -14.5, hy - 5, CONT, 1.3); linha(-3.6, hy - 3.6, -4.6, hy - 5.4, CONT, 1.3);
        ctx.beginPath(); ctx.arc(-5.5, hy + 5, 3.2, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = '#8a2a3a'; ctx.lineWidth = 2; ctx.stroke();
      }
      circ(-13, hy + 4, 2.4, 'rgba(255,110,130,0.5)');
      ctx.restore();
      if (st.cantando && !RM) {
        for (var nn = 0; nn < 3; nn++) {
          var kn = (t * 0.7 + nn / 3) % 1;
          ctx.globalAlpha = 1 - kn;
          texto(nn % 2 ? '♫' : '♪', -26 - kn * 40 + Math.sin(kn * 8 + nn) * 6, hy - 12 - kn * 46, 18 + nn * 2, ['#ff5d8f', '#4cc9f0', '#ffd23f'][nn], { fonte: FONTE, peso: '900', contorno: CONT, lw: 3 });
        }
        ctx.globalAlpha = 1;
      }
      estrelinhasParalisado(st, hy - 30, t);
    });
  }

  /* ---------------- Cabeça de Cuia: rapaz magro com a cabeça em forma de cuia ---------------- */
  function cuiaForma(hx, hy) {
    // tigela de cabaça: topo largo e redondo, afinando para o queixo
    ctx.beginPath();
    ctx.moveTo(hx - 30, hy + 2);
    ctx.bezierCurveTo(hx - 34, hy - 30, hx + 34, hy - 30, hx + 30, hy + 2);
    ctx.bezierCurveTo(hx + 28, hy + 18, hx + 14, hy + 30, hx - 2, hy + 30);
    ctx.bezierCurveTo(hx - 18, hy + 30, hx - 30, hy + 18, hx - 30, hy + 2);
    ctx.closePath();
  }
  function drawCabecaCuia(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0, anda = andarDe(st, 5);
      var cuia = '#c27b36', cuiaEsc = '#8c5222', cuiaCl = '#e0a160', pele = '#b97a4c';
      if (st.mergulhado) {
        aneisAgua(28, t);
        ctx.beginPath(); ctx.ellipse(0, -4, 26, 11, 0, Math.PI, TAU); ctx.closePath();
        ctx.fillStyle = F(cuia); ctx.fill(); ctx.strokeStyle = escurecer(cuia); ctx.lineWidth = 2.5; ctx.stroke();
        for (var gm = -2; gm <= 2; gm++) linha(gm * 7, -13 + Math.abs(gm) * 1.5, gm * 8, -5, 'rgba(110,60,20,0.45)', 1.5);
        for (var b = 0; b < 3; b++) {
          var kb = RM ? 0.5 : ((t * 0.8 + b * 0.33) % 1);
          circ(-10 + b * 10, -18 - kb * 30, 3 + b, 'rgba(220,245,255,' + (0.8 - kb * 0.6) + ')', 'rgba(255,255,255,0.9)', 1.5);
        }
        return;
      }
      sombra(0, 0, 22, 5);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 4), g = Math.abs(come);
      var calca = '#4a6c9c', calcaEsc = '#35507a';
      // pernas: calça dobrada na canela e pé descalço
      for (var lp = 1; lp >= 0; lp--) {
        var sx = lp ? 5 : -5, sw = (lp ? -1 : 1) * anda * 6, cp = lp ? calcaEsc : calca, pp = lp ? '#9a6440' : pele;
        var kx = sx - 2 + sw * 0.5, ax = sx + sw;
        membroL(sx, -40, kx, -22, ax, -8, pp, 5.5, 5);
        membroL(sx, -42, kx, -22, kx + (ax - kx) * 0.35, -17, cp, 8, 8);
        caixa(kx + (ax - kx) * 0.35 - 6, -19.5, 12, 5, 2, F(cp), CONT, 1.6);
        linha(kx + (ax - kx) * 0.35 - 5, -17, kx + (ax - kx) * 0.35 + 5, -17, 'rgba(255,255,255,0.3)', 1.2);
        peL(ax, -0.5, 1, 0.82, pp, { lama: lp === 0 });
      }
      // tronco magro: ombros, peito e cintura, curvado pelo peso da cabeça
      ctx.save(); ctx.translate(0, -42); ctx.rotate(-0.08); ctx.translate(0, 42);
      membroL(9, -70, 14, -55, 10, -43, '#9a6440', 4.2, 3.8);
      maoL(10, -42, Math.PI * 0.55, 0.66, '#9a6440', { curva: 0.7, fechada: true });
      ctx.beginPath(); ctx.moveTo(-12, -72); ctx.quadraticCurveTo(0, -76, 12, -72); ctx.quadraticCurveTo(10, -58, 8, -44);
      ctx.lineTo(-8, -44); ctx.quadraticCurveTo(-11, -58, -12, -72); ctx.closePath();
      ctx.fillStyle = F(pele); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.6; ctx.stroke();
      // regata branca (cava larga mostra os ombros), com respingos de rio
      ctx.beginPath(); ctx.moveTo(-7, -74); ctx.quadraticCurveTo(-4, -64, -9, -58); ctx.quadraticCurveTo(-9, -50, -9, -43); ctx.lineTo(9, -43);
      ctx.quadraticCurveTo(9, -52, 8, -58); ctx.quadraticCurveTo(4, -64, 7, -74); ctx.quadraticCurveTo(0, -68, -7, -74); ctx.closePath();
      ctx.fillStyle = gradL(-9, 0, 9, 0, ['#ffffff', '#f2eee4', '#d8d2c2']); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
      if (!BRANCO) { elip(-3, -52, 3, 2, 0.3, 'rgba(120,170,210,0.4)'); elip(4, -60, 2, 1.4, 0, 'rgba(120,170,210,0.4)'); }
      if (est >= 1) { ctx.beginPath(); ctx.moveTo(-9, -48); ctx.lineTo(-4, -46); ctx.lineTo(-8, -43); ctx.strokeStyle = CONT; ctx.lineWidth = 1.6; ctx.stroke(); }
      caixa(-9, -46, 18, 4, 1.5, F(calca), CONT, 1.6);
      // braço da frente
      var wx = -24 - g * 7, wy = -50 - g * 3;
      membroL(-10, -70, -16, -56, wx + 2, wy, pele, 4.4, 4);
      maoL(wx, wy, Math.PI + 0.4, 0.68, pele, { curva: 0.45, polegarBaixo: true });
      // pescoço grosso que já entra na cuia
      ctx.beginPath(); ctx.moveTo(-6, -73); ctx.lineTo(-9, -86); ctx.lineTo(7, -86); ctx.lineTo(5, -73); ctx.closePath();
      ctx.fillStyle = F(pele); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.2; ctx.stroke();
      linha(-4, -80, 4, -78, 'rgba(0,0,0,0.15)', 1.4);
      // a cuia: topo de cabaça com gomos e o rosto encaixado na frente
      var hx = -2, hy = -110;
      cuiaForma(hx, hy);
      ctx.fillStyle = F(pele); ctx.fill(); ctx.strokeStyle = escurecer(cuia); ctx.lineWidth = 3.4; ctx.stroke();
      ctx.save(); cuiaForma(hx, hy); ctx.clip();
      // casca da cuia: a "tampa" até a testa, com a borda ondulada
      ctx.beginPath(); ctx.moveTo(hx - 40, hy - 40); ctx.lineTo(hx + 40, hy - 40); ctx.lineTo(hx + 40, hy + 4);
      ctx.quadraticCurveTo(hx + 26, hy + 2, hx + 18, hy - 2); ctx.quadraticCurveTo(hx + 4, hy - 8, hx - 12, hy - 6);
      ctx.quadraticCurveTo(hx - 26, hy - 4, hx - 40, hy - 2); ctx.closePath();
      ctx.fillStyle = gradL(hx, hy - 30, hx, hy, [cuiaCl, cuia, cuiaEsc]); ctx.fill();
      if (!BRANCO) {
        for (var gm2 = -3; gm2 <= 3; gm2++) { ctx.beginPath(); ctx.moveTo(hx + gm2 * 9, hy - 26); ctx.quadraticCurveTo(hx + gm2 * 11, hy - 14, hx + gm2 * 10, hy - 4); ctx.strokeStyle = 'rgba(110,60,20,0.35)'; ctx.lineWidth = 1.6; ctx.stroke(); }
        circ(hx + 14, hy - 18, 2, 'rgba(110,60,20,0.3)'); circ(hx - 18, hy - 12, 1.6, 'rgba(110,60,20,0.3)'); circ(hx + 2, hy - 22, 1.4, 'rgba(110,60,20,0.3)');
        elip(hx - 10, hy - 20, 9, 4, -0.3, 'rgba(255,240,200,0.35)');
        elip(hx + 6, hy + 14, 20, 12, 0, 'rgba(90,40,20,0.12)');
      }
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(hx - 31, hy - 2); ctx.quadraticCurveTo(hx - 12, hy - 7, hx + 4, hy - 8); ctx.quadraticCurveTo(hx + 18, hy - 3, hx + 31, hy + 3);
      ctx.strokeStyle = escurecer(cuia); ctx.lineWidth = 2.4; ctx.stroke();
      // orelha
      elip(hx + 24, hy + 8, 3.6, 5.4, 0.2, F(pele), CONT, 1.8);
      // rosto emburrado
      olho.iris = '#3a2010';
      olho(hx - 13, hy + 6, 6, -0.8, 0.2, !!m); olho(hx + 3, hy + 5, 5.6, -0.8, 0.2, !!m);
      olho.iris = null;
      if (!m) { palpebra(hx - 13, hy + 6, 6, pele, 0.38, 0.25); palpebra(hx + 3, hy + 5, 5.6, pele, 0.38, -0.25); }
      sobrancelha(hx - 21, hy - 1, hx - 7, hy + 2); sobrancelha(hx + 10, hy - 1, hx - 1, hy + 2);
      ctx.beginPath(); ctx.moveTo(hx - 6, hy + 8); ctx.quadraticCurveTo(hx - 14, hy + 15, hx - 7, hy + 16); ctx.strokeStyle = escurecer(pele); ctx.lineWidth = 1.8; ctx.stroke();
      if (st.estado === 'comendo') elip(hx - 6, hy + 22, 4, 2 + g * 3, 0, '#4a1a10', CONT, 2);
      else bocaBrava(hx - 5, hy + 22, 5.5, 1.2);
      ctx.restore();
      estrelinhasParalisado(st, hy - 34, t);
    });
  }

  /* ---------------- Quibungo: bicho grande e corcunda com a bocarra nas costas ---------------- */
  function bocaDasCostas(cx, cy, larg, abre, est, t) {
    // lábios grossos, dentes grandes e tortos, língua
    elip(cx, cy, larg + 6, abre + 8, 0, F('#9a3050'), escurecer('#9a3050'), 3);
    elip(cx, cy, larg, abre, 0, '#2a0410', CONT, 2);
    elip(cx + 2, cy + abre * 0.45, larg * 0.55, Math.max(2, abre * 0.4), 0, F('#e0566a'));
    linha(cx + 2, cy + abre * 0.25, cx + 2, cy + abre * 0.6, 'rgba(120,20,40,0.5)', 1.4);
    var nd = 7;
    for (var d = 0; d < nd; d++) {
      if (est >= 2 && d === 3) continue;
      var dx = cx - larg * 0.82 + d * (larg * 1.64 / (nd - 1)), tam = 4 + pseudo(d + 3) * 4, tort = (pseudo(d + 9) - 0.5) * 3;
      ctx.beginPath(); ctx.moveTo(dx - 3.2, cy - abre * 0.92 + Math.abs(d - 3) * 0.6); ctx.lineTo(dx + tort, cy - abre * 0.92 + tam + 3); ctx.lineTo(dx + 3.2, cy - abre * 0.92 + Math.abs(d - 3) * 0.6); ctx.closePath();
      ctx.fillStyle = '#fff6d8'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.2; ctx.stroke();
      if (d % 2 === 0 && d < nd - 1) {
        var tb = 3 + pseudo(d + 17) * 4;
        ctx.beginPath(); ctx.moveTo(dx + 1, cy + abre * 0.92); ctx.lineTo(dx + 4 - tort, cy + abre * 0.92 - tb - 2); ctx.lineTo(dx + 7, cy + abre * 0.92); ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
    }
  }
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
      var costas = vira < 0, sx = Math.max(0.15, Math.abs(vira));
      var pelo = '#5e3f70', peloEsc = '#3b2548', peloCl = '#7f5f92', pele = '#8d6a9c', peleEsc = '#6a4c7a', unha = '#1e1220';
      var come = st.estado === 'comendo' && st.atacando > 0 ? 1 : 0;
      // pernas curtas e grossas, pés largos e pesados
      for (var lp = 1; lp >= 0; lp--) {
        var s = lp ? 1 : -1, hx = s * 15 * sx, ax = hx + (lp ? -1 : 1) * anda * 6;
        membroL(hx, -40, hx + 2, -22, ax, -9, lp ? peleEsc : pele, 17, 15);
        peL(ax - (costas ? -2 : 2), 0, costas ? -1 : 1, 1.45, lp ? peleEsc : pele, { unhaCor: unha });
      }
      ctx.save(); ctx.scale(sx, 1);
      if (!costas) {
        // braço de trás, comprido, quase arrastando no chão
        membroL(22, -118, 36, -82, 32, -52 + anda * 3, peleEsc, 13, 11);
        maoL(32, -48 + anda * 3, Math.PI / 2 + 0.2, 1.25, peleEsc, { garra: unha, garraK: 0.6, curva: 0.55, grosso: 1.5 });
        // pelagem desgrenhada nos ombros e nas costas
        for (var p = 0; p < 13; p++) {
          var k = p / 12, bx = -24 + k * 72 - k * k * 4, by = -132 + k * k * 66 - Math.sin(k * Math.PI) * 10;
          var ang = -Math.PI / 2 + k * 1.6;
          ctx.beginPath(); ctx.moveTo(bx - 6, by + 4); ctx.lineTo(bx + Math.cos(ang) * 13, by + Math.sin(ang) * 13); ctx.lineTo(bx + 6, by + 3); ctx.closePath();
          ctx.fillStyle = F(p % 2 ? pelo : peloEsc); ctx.fill(); ctx.strokeStyle = escurecer(pelo); ctx.lineWidth = 2; ctx.stroke();
        }
        // corpo corcunda: peito caído para a frente, corcova alta atrás
        ctx.beginPath();
        ctx.moveTo(-30, -40); ctx.quadraticCurveTo(-48, -72, -34, -106);
        ctx.quadraticCurveTo(-20, -138, 10, -140); ctx.quadraticCurveTo(46, -138, 48, -98);
        ctx.quadraticCurveTo(50, -58, 26, -38); ctx.closePath();
        ctx.fillStyle = gradR(-6, -120, 6, 80, [peloCl, pelo, peloEsc]); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3.5; ctx.stroke();
        // barrigão pesado
        elip(-16, -66, 19, 24, -0.1, F(pele), 'rgba(0,0,0,0.25)', 2);
        linha(-24, -60, -12, -58, 'rgba(60,30,70,0.35)', 1.5); circ(-17, -58, 1.6, 'rgba(60,30,70,0.5)');
        if (est >= 1) { elip(-6, -118, 6, 4, 0.3, F('#b89cc2'), CONT, 1.5); elip(30, -78, 5, 4, -0.3, F('#b89cc2'), CONT, 1.5); }
        // a bocarra das costas aparecendo de lado: lábio grosso e dentes saindo pela corcova
        ctx.beginPath(); ctx.moveTo(44, -118); ctx.quadraticCurveTo(54, -96, 46, -70);
        ctx.strokeStyle = F('#9a3050'); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
        ctx.strokeStyle = '#2a0410'; ctx.lineWidth = 2.4; ctx.stroke();
        for (var dt = 0; dt < 4; dt++) {
          var ty = -110 + dt * 11, tx = 49 + Math.sin((ty + 118) / 48 * Math.PI) * 3, tam = 5 + pseudo(dt + 1) * 3;
          ctx.beginPath(); ctx.moveTo(tx - 1, ty - 3); ctx.lineTo(tx + tam, ty + (dt % 2 ? 2 : -1)); ctx.lineTo(tx - 1, ty + 3); ctx.closePath();
          ctx.fillStyle = '#fff6d8'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.2; ctx.stroke();
        }
        brilho(-2, -128, 12, 5, -0.3, 0.18);
        // cabecinha pequena, enfiada para a frente
        var hx = -30, hy = -122;
        elip(hx + 12, hy + 1, 4, 5, 0, F(pele), CONT, 1.8);
        circ(hx, hy, 14, gradR(hx - 5, hy - 6, 2, 16, [peloCl, pele, peleEsc]), CONT, 3);
        cabelinhos(hx + 2, hy - 11, 6, 22, 8, F(peloEsc));
        // olhinhos espertos, meio fechados de malandragem
        olho.iris = '#e8b020';
        olho(hx - 6, hy - 2, 4.4, -1, 0.1, !!m); olho(hx + 4, hy - 3, 4, -1, 0.1, !!m);
        olho.iris = null;
        if (!m) { palpebra(hx - 6, hy - 2, 4.4, pele, 0.42, 0.2); palpebra(hx + 4, hy - 3, 4, pele, 0.42, -0.1); }
        sobrancelha(hx - 12, hy - 9, hx - 2, hy - 7);
        elip(hx - 12, hy + 3, 3.4, 2.4, 0, F(peleEsc));
        // sorriso de bicho-papão, torto e com um dente
        ctx.beginPath(); ctx.moveTo(hx - 12, hy + 6); ctx.quadraticCurveTo(hx - 4, hy + 13, hx + 6, hy + 5);
        ctx.strokeStyle = CONT; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(hx - 6, hy + 9.5); ctx.lineTo(hx - 4.5, hy + 13); ctx.lineTo(hx - 3, hy + 9.8); ctx.fillStyle = '#fff6d8'; ctx.fill();
        // braço da frente, comprido e forte
        var wx = -48 - come * 12, wy = -44 - come * 8;
        membroL(-24, -112, -44, -82, wx, wy, pele, 14, 12);
        maoL(wx, wy + 4, Math.PI / 2 + 0.35 + come * 0.6, 1.3, pele, { garra: unha, garraK: 0.6, curva: 0.5, grosso: 1.5 });
      } else {
        // de costas: só a bocarra, enorme, com a cabecinha vista por trás em cima
        var by = -86;
        for (var bp = 0; bp < 2; bp++) {
          var bs = bp ? 1 : -1;
          membroL(bs * 36, by - 26, bs * 46, by + 6, bs * 42, by + 36, pele, 13, 11);
          maoL(bs * 42, by + 40, Math.PI / 2 - bs * 0.2, 1.25, pele, { garra: unha, garraK: 0.6, curva: 0.5, grosso: 1.5, polegarBaixo: bp === 1 });
        }
        for (var pp = 0; pp < 22; pp++) {
          var a = pp / 22 * TAU, rx = Math.cos(a) * 44, ry = Math.sin(a) * 50;
          ctx.beginPath(); ctx.moveTo(rx * 0.86, by + ry * 0.86);
          ctx.lineTo(rx * 1.12 + Math.cos(a + 1.4) * 4, by + ry * 1.12 + Math.sin(a + 1.4) * 4);
          ctx.lineTo(rx * 0.86 + Math.cos(a + 0.35) * 9, by + ry * 0.86 + Math.sin(a + 0.35) * 9);
          ctx.closePath(); ctx.fillStyle = F(pp % 2 ? pelo : peloEsc); ctx.fill();
        }
        elip(0, by, 44, 50, 0, gradR(-12, by - 20, 6, 56, [peloCl, pelo, peloEsc]), CONT, 3.5);
        var abre = st.estado === 'mastigando' ? (RM ? 8 : 6 + Math.abs(Math.sin((st.idade || t) * 7)) * 12) : 20 * Math.min(1, Math.abs(vira));
        bocaDasCostas(0, by + 6, 28, abre, est, t);
        circ(0, by - 58, 15, gradR(-4, by - 64, 2, 17, [peloCl, pelo, peloEsc]), CONT, 3);
        cabelinhos(0, by - 68, 9, 26, 10, F(peloEsc));
        elip(-14, by - 56, 3.5, 5, 0, F(pele), CONT, 1.6); elip(14, by - 56, 3.5, 5, 0, F(pele), CONT, 1.6);
        if (st.estado === 'mastigando' && !RM && ((st.idade || t) % 1) < 0.5) texto('nhac!', 0, by - 82, 16, '#fff', { fonte: FONTE, peso: '900', contorno: CONT, lw: 4 });
      }
      ctx.restore();
    });
  }

  /* ---------------- Boitatá: cobra de fogo com muitos olhos ---------------- */
  function drawBoitata(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      var andando = st.estado === 'andando' && !RM;
      var fase = RM ? 0 : t * 5;
      sombra(60, 0, 80, 8);
      var cores = [['#fff3b0', '#ffb703', '#e85d04'], ['#ffe8a0', '#f48c06', '#c2410c'], ['#ffd8a8', '#c76b2a', '#7a2f10']][est];
      var n = 24, pts = [], i;
      for (i = 0; i < n; i++) {
        var k = i / (n - 1), amp = (andando ? 15 : 10) * (0.3 + k * 0.8);
        var sy = -34 + k * 16 + Math.sin(k * TAU * 1.25 - fase) * amp, r = 15 * (1 - k) + 2.5;
        if (m) { sy -= m * 40 * (1 + (i % 3)); r *= 1 - m; }
        pts.push({ x: -10 + k * 186, y: sy, r: Math.max(0.5, r) });
      }
      if (m) {
        ctx.globalAlpha = Math.max(0, 1 - m);
        for (i = n - 1; i >= 0; i -= 2) circ(pts[i].x, pts[i].y, pts[i].r, gradR(pts[i].x, pts[i].y, 1, pts[i].r, cores));
        ctx.globalAlpha = 1;
        return;
      }
      // brilho do fogo em volta (aparece bem no escuro)
      for (i = 0; i < n; i += 3) circ(pts[i].x, pts[i].y, pts[i].r * 2.6 + 4, gradR(pts[i].x, pts[i].y, 1, pts[i].r * 2.6 + 4, ['rgba(255,170,40,0.34)', 'rgba(255,120,0,0)']));
      // crista de fogo nas costas
      for (i = n - 1; i >= 1; i -= 2) chama(pts[i].x + 2, pts[i].y - pts[i].r * 0.6, pts[i].r * (1.3 + (i % 4 ? 0 : 0.6)) + 4, pts[i].r * 1.1 + 3, t + i, est === 2);
      // corpo contínuo em S, afinando até o rabo; o meio mais claro
      for (i = n - 1; i >= 1; i--) linha(pts[i].x, pts[i].y, pts[i - 1].x, pts[i - 1].y, CONT, pts[i].r + pts[i - 1].r + 5);
      for (i = n - 1; i >= 1; i--) linha(pts[i].x, pts[i].y, pts[i - 1].x, pts[i - 1].y, cores[2], pts[i].r + pts[i - 1].r);
      for (i = n - 1; i >= 1; i--) linha(pts[i].x, pts[i].y - pts[i].r * 0.15, pts[i - 1].x, pts[i - 1].y - pts[i - 1].r * 0.15, cores[1], (pts[i].r + pts[i - 1].r) * 0.62);
      for (i = n - 1; i >= 1; i--) linha(pts[i].x, pts[i].y - pts[i].r * 0.3, pts[i - 1].x, pts[i - 1].y - pts[i - 1].r * 0.3, cores[0], (pts[i].r + pts[i - 1].r) * 0.24);
      // escamas de brasa na barriga
      for (i = 2; i < n - 2; i += 2) { ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y + pts[i].r * 0.2, pts[i].r * 0.55, 0.2 * Math.PI, 0.8 * Math.PI); ctx.strokeStyle = 'rgba(120,30,0,0.45)'; ctx.lineWidth = 1.4; ctx.stroke(); }
      // os muitos olhos ao longo do corpo, brilhando amarelo-laranja
      for (i = 4; i < n - 3; i += 3) {
        var ro = pts[i].r * 0.3 + 1.8, ox = pts[i].x, oy = pts[i].y - pts[i].r * 0.38;
        auraOlho(ox, oy, ro * 2.4, '255,210,80', 0.45);
        olhoBrilho(ox, oy, ro, '#ffe14d', 'v', !RM && ((t * 0.9 + i * 0.37) % 3) < 0.12, 0.75);
      }
      ctx.lineCap = 'round';
      chama(pts[n - 1].x + 6, pts[n - 1].y + 2, 16, 10, t + 7, est === 2);
      // faíscas
      if (!RM) for (var fa = 0; fa < 5; fa++) {
        var kf = (t * 0.8 + fa / 5) % 1, pi = 3 + fa * 4;
        circ(pts[pi].x + Math.sin(fa * 3 + kf * 6) * 6, pts[pi].y - 16 - kf * 36, 2.2 * (1 - kf) + 0.4, 'rgba(255,' + (200 + fa * 10) + ',80,' + (1 - kf) + ')');
      }
      // cabeça de serpente saindo direto do corpo
      var bote = st.estado === 'comendo' && !RM ? Math.abs(Math.sin((st.idade || 0) * 12)) * 9 : 0;
      var hx = pts[0].x - 16 - bote, hy = pts[0].y - 6;
      cabecaGrande(hx + 14, hy, 1.3);
      circ(hx - 4, hy - 8, 30, gradR(hx - 4, hy - 8, 2, 30, ['rgba(255,250,190,0.6)', 'rgba(255,200,80,0)']));
      chama(hx + 14, hy - 14, 24, 18, t + 3, est === 2);
      ctx.beginPath();
      ctx.moveTo(hx + 22, hy - 12); ctx.quadraticCurveTo(hx + 2, hy - 24, hx - 18, hy - 17);
      ctx.quadraticCurveTo(hx - 34, hy - 12, hx - 38, hy - 2); ctx.quadraticCurveTo(hx - 36, hy + 7, hx - 26, hy + 9);
      ctx.quadraticCurveTo(hx, hy + 18, hx + 22, hy + 12); ctx.closePath();
      ctx.fillStyle = gradR(hx - 10, hy - 10, 2, 34, cores); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
      elip(hx - 6, hy + 4, 18, 5, 0.05, 'rgba(255,245,190,0.55)');
      // boca de serpente e a língua bifurcada de fogo
      ctx.beginPath(); ctx.moveTo(hx - 36, hy + 1); ctx.quadraticCurveTo(hx - 14, hy + 6, hx + 4, hy + 2); ctx.strokeStyle = '#7a1a00'; ctx.lineWidth = 2; ctx.stroke();
      if (bote > 2 || (!RM && (t % 1.4) < 0.45)) {
        var lx = hx - 38 - bote * 0.4;
        linha(hx - 32, hy + 3, lx - 10, hy + 5, '#e85d04', 4.2); linha(hx - 32, hy + 3, lx - 10, hy + 5, '#ffd23f', 2.2);
        linha(lx - 10, hy + 5, lx - 16, hy + 1, '#ffb703', 2.6); linha(lx - 10, hy + 5, lx - 16, hy + 9, '#ffb703', 2.6);
      }
      circ(hx - 31, hy - 6, 1.7, '#7a1a00');
      // os dois olhos principais, grandes e acesos, com cenho de guardião bravo
      auraOlho(hx - 14, hy - 9, 16, '255,240,150', 0.55); auraOlho(hx + 4, hy - 11, 12, '255,240,150', 0.45);
      olhoBrilho(hx - 14, hy - 9, 7.5, '#fff3b0', 'v', false, 0.9);
      olhoBrilho(hx + 4, hy - 11, 5.8, '#fff3b0', 'v', false, 0.9);
      ctx.beginPath(); ctx.moveTo(hx - 25, hy - 20); ctx.lineTo(hx - 8, hy - 15); ctx.strokeStyle = '#7a1a00'; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx - 2, hy - 18); ctx.lineTo(hx + 12, hy - 21); ctx.stroke();
      ctx.restore();
      estrelinhasParalisado(st, hy - 30, t);
    });
  }

  /* ---------------- Caboclo-d'Água: baixinho peludo de alga, mãos e pés de membrana ---------------- */
  function drawCaboclo(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0, anda = andarDe(st, 6);
      sombra(0, 0, 24, 5);
      morteLenda(m);
      virarSePrecisa(st);
      var come = inclinarAtaque(st, 5), g = Math.abs(come);
      var pelo = '#4f7d4a', peloEsc = '#355a33', peloCl = '#7aa862', pele = '#7fae8c', peleEsc = '#5f8c6e', garra = '#2a2a22';
      // pernas curtas, pés de membrana com garrinhas e lama
      for (var lp = 1; lp >= 0; lp--) {
        var px = lp ? 7 : -7, sw = (lp ? -1 : 1) * anda * 6, cp = lp ? peleEsc : pele;
        membroL(px, -32, px - 2 + sw * 0.5, -18, px + sw, -8, cp, 8, 7);
        peL(px + sw, -0.5, 1, 0.95, cp, { membrana: lp ? '#4f7a5e' : '#6a9a7c', garras: garra, unhas: false, lama: true });
      }
      // remo quebrado na mão de trás
      ctx.save(); ctx.translate(18, -40); ctx.rotate(0.28);
      caixa(-2, -26, 4.5, 44, 1.5, F('#8a5a2e'), CONT, 1.8);
      ctx.beginPath(); ctx.moveTo(-2, -26); ctx.lineTo(0, -32); ctx.lineTo(1.4, -27); ctx.lineTo(3, -33); ctx.lineTo(2.5, -26); ctx.closePath(); ctx.fillStyle = F('#c89a60'); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-5, 16); ctx.quadraticCurveTo(0, 14, 7, 16); ctx.lineTo(6, 30); ctx.lineTo(1, 27); ctx.lineTo(-4, 30); ctx.closePath();
      ctx.fillStyle = F('#9a6a3a'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.restore();
      membroL(14, -62, 22, -50, 18, -38, peleEsc, 6.5, 6);
      maoL(17, -38, Math.PI * 0.5, 0.78, peleEsc, { fechada: true, membrana: '#4f7a5e', garra: garra, garraK: 0.5 });
      // corpo atarracado e peludo, ombros curvados; a pelagem pinga como alga de rio
      ctx.beginPath();
      var NP = 22;
      for (var i = 0; i <= NP; i++) {
        var a = Math.PI * 1.05 + i / NP * Math.PI * 1.9, rr = (i % 2 ? 21 : 25);
        var bx = 1 + Math.cos(a) * rr * 1.02, by = -50 + Math.sin(a) * rr * (Math.sin(a) > 0 ? 1.15 : 0.85);
        if (Math.sin(a) > 0.3) by += (i % 2 ? 2 : 7);
        if (i === 0) ctx.moveTo(bx, by); else ctx.lineTo(bx, by);
      }
      ctx.closePath();
      ctx.fillStyle = gradR(-6, -62, 4, 32, [peloCl, pelo, peloEsc]); ctx.fill(); ctx.strokeStyle = escurecer(pelo); ctx.lineWidth = 3; ctx.stroke();
      if (!BRANCO) for (var fi = 0; fi < 9; fi++) {
        var fx = -18 + fi * 4.6, fy = -64 + (fi % 3) * 6;
        ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo(fx + 2, fy + 10, fx - 1, fy + 20);
        ctx.strokeStyle = fi % 2 ? 'rgba(30,60,30,0.45)' : 'rgba(170,210,130,0.4)'; ctx.lineWidth = 1.6; ctx.stroke();
      }
      // corda amarrada na cintura
      ctx.beginPath(); ctx.moveTo(-20, -36); ctx.quadraticCurveTo(0, -31, 22, -36); ctx.strokeStyle = F('#c8a060'); ctx.lineWidth = 3; ctx.stroke();
      circ(-8, -33.5, 2.6, F('#c8a060'), CONT, 1.2); linha(-8, -32, -10, -24, F('#c8a060'), 2.2);
      if (est >= 1) { elip(10, -52, 5, 4, 0.2, F('#8fbf7a'), CONT, 1.4); linha(8, -55, 12, -49, 'rgba(30,60,30,0.6)', 1.2); }
      // cabeça baixa, enfiada nos ombros
      var hx = -6, hy = -76;
      elip(hx + 15, hy + 1, 4, 5, 0.3, F(pele), CONT, 1.8);
      elip(hx, hy, 17, 15, 0, gradR(hx - 5, hy - 5, 2, 18, ['#9cc8a6', pele, peleEsc]), CONT, 3);
      // cabelo molhado grudado na testa, com uma plantinha do rio
      ctx.beginPath(); ctx.moveTo(hx - 17, hy - 1); ctx.quadraticCurveTo(hx - 16, hy - 18, hx, hy - 17); ctx.quadraticCurveTo(hx + 16, hy - 16, hx + 17, hy);
      ctx.lineTo(hx + 12, hy - 3); ctx.lineTo(hx + 8, hy - 7); ctx.lineTo(hx + 3, hy - 3); ctx.lineTo(hx - 2, hy - 8); ctx.lineTo(hx - 7, hy - 3); ctx.lineTo(hx - 12, hy - 7); ctx.closePath();
      ctx.fillStyle = F(peloEsc); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
      linha(hx - 6, hy - 14, hx - 3, hy - 6, 'rgba(150,200,120,0.5)', 1.3); linha(hx + 6, hy - 14, hx + 8, hy - 7, 'rgba(150,200,120,0.5)', 1.3);
      linha(hx + 2, hy - 16, hx + 4, hy - 26, F('#3c8a3a'), 2.2);
      elip(hx - 1, hy - 25, 4.6, 2, -0.5, F('#5fb04a'), CONT, 1.2); elip(hx + 8, hy - 24, 4.6, 2, 0.5, F('#5fb04a'), CONT, 1.2);
      // olhinhos espertos que brilham
      auraOlho(hx - 7, hy + 1, 7, '240,220,80', 0.35); auraOlho(hx + 5, hy, 6, '240,220,80', 0.3);
      olhoBrilho(hx - 7, hy + 1, 3.6, '#f2d43a', 'r', !!m, 0.8);
      olhoBrilho(hx + 5, hy, 3.2, '#f2d43a', 'r', !!m, 0.8);
      sobrancelha(hx - 12, hy - 4, hx - 3, hy - 2);
      // nariz chato
      elip(hx - 2, hy + 6, 4.4, 2.6, 0, F(peleEsc), CONT, 1.4);
      circ(hx - 4, hy + 6.6, 0.9, CONT); circ(hx, hy + 6.6, 0.9, CONT);
      // sorriso traiçoeiro com dentinhos pontudos
      if (st.estado === 'comendo') elip(hx - 3, hy + 11, 5, 2.5 + g * 3, 0, '#1e2a1e', CONT, 2);
      else {
        ctx.beginPath(); ctx.moveTo(hx - 12, hy + 8); ctx.quadraticCurveTo(hx - 2, hy + 15, hx + 9, hy + 7); ctx.quadraticCurveTo(hx - 2, hy + 11, hx - 12, hy + 8);
        ctx.fillStyle = '#1e2a1e'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.6; ctx.stroke();
        for (var dz = 0; dz < 4; dz++) { ctx.beginPath(); ctx.moveTo(hx - 9 + dz * 4.5, hy + 9.2); ctx.lineTo(hx - 7.5 + dz * 4.5, hy + 11.8); ctx.lineTo(hx - 6 + dz * 4.5, hy + 9.6); ctx.fillStyle = '#f4f0dc'; ctx.fill(); }
      }
      // braço da frente comprido, mão de membrana com garras curtas
      var wx = -28 - g * 7, wy = -42 - g * 3;
      membroL(-14, -62, -24, -52, wx + 2, wy, pele, 6.5, 6);
      maoL(wx, wy, Math.PI * 0.72, 0.82, pele, { curva: 0.4, membrana: '#6a9a7c', garra: garra, garraK: 0.5, polegarBaixo: true });
      // pingos caindo
      if (!RM) for (var pg = 0; pg < 3; pg++) {
        var kp = (t * 0.9 + pg / 3) % 1;
        A_gota(-14 + pg * 14, -40 + kp * 36, 1 - kp);
      }
      estrelinhasParalisado(st, hy - 30, t);
    });
  }
  function A_gota(x, y, a) {
    ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.quadraticCurveTo(x + 2.6, y + 0.5, x, y + 2); ctx.quadraticCurveTo(x - 2.6, y + 0.5, x, y - 4);
    ctx.fillStyle = 'rgba(170,225,255,' + (0.85 * a) + ')'; ctx.fill();
  }

  /* ---------------- Cabra-Cabriola: cabra magra e assombrada de cascos fendidos ---------------- */
  function chifreCabra(x0, y0, cor, w) {
    var pts = [[x0, y0], [x0 + 6, y0 - 12], [x0 + 18, y0 - 18], [x0 + 30, y0 - 14], [x0 + 36, y0 - 4], [x0 + 34, y0 + 6]];
    for (var i = 1; i < pts.length; i++) {
      var lw = w * (1 - (i - 1) / pts.length * 0.75);
      linha(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], escurecer(F(cor)), lw + 3.5);
    }
    for (i = 1; i < pts.length; i++) {
      lw = w * (1 - (i - 1) / pts.length * 0.75);
      linha(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], F(cor), lw);
    }
    // gomos do chifre
    for (i = 1; i < 4; i++) {
      var p = pts[i], q = pts[i + 1], ang = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2;
      linha(p[0] - Math.cos(ang) * w * 0.4, p[1] - Math.sin(ang) * w * 0.4, p[0] + Math.cos(ang) * w * 0.4, p[1] + Math.sin(ang) * w * 0.4, 'rgba(90,70,40,0.5)', 1.3);
    }
  }
  function drawCabraCabriola(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0, anda = andarDe(st, 7);
      sombra(0, 0, 40, 7);
      morteLenda(m);
      virarSePrecisa(st);
      var pelo = '#2c3150', peloEsc = '#1b1f36', peloCl = '#4a5280', casco = '#16121a';
      // patas: dianteiras retas com joelho; traseiras dobradas de cabra (jarrete para trás)
      var dianteira = function (sx, fase, cor) {
        var kx = sx - 1 + fase * 4, fx = sx + fase * 7;
        membroL(sx, -46, kx, -24, fx, -7, cor, 6.5, 4.2);
        circ(kx, -24, 3.4, F(cor));
        linha(fx, -7, fx - 1.5, -3, escurecer(F(cor)), 5.6); linha(fx, -7, fx - 1.5, -3, F(cor), 3.4);
        cascoL(fx - 1.5, 0, 1.05, casco, true);
      };
      var traseira = function (sx, fase, cor) {
        var fx = sx + 2 + fase * 7;
        membroL(sx, -52, sx - 6, -32, sx + 6, -18, cor, 11, 5);
        membroL(sx + 6, -18, fx + 0.5, -7, fx, -3, cor, 4.2, 3.4);
        circ(sx + 6, -18, 3, F(cor));
        cascoL(fx, 0, 1.05, casco, true);
      };
      dianteira(-16, anda, peloEsc); traseira(32, -anda, peloEsc);
      // rabinho curto, triangular e arrebitado
      ctx.beginPath(); ctx.moveTo(38, -60); ctx.lineTo(50, -74); ctx.lineTo(45, -56); ctx.closePath();
      ctx.fillStyle = F(pelo); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
      // corpo magro e anguloso, costas retas, barriga encolhida
      ctx.beginPath();
      ctx.moveTo(-28, -58); ctx.lineTo(-18, -64); ctx.lineTo(30, -62); ctx.quadraticCurveTo(42, -60, 42, -50);
      ctx.lineTo(38, -38); ctx.quadraticCurveTo(24, -36, 12, -40); ctx.lineTo(-10, -40); ctx.quadraticCurveTo(-24, -40, -30, -46); ctx.closePath();
      ctx.fillStyle = gradL(0, -64, 0, -38, [peloCl, pelo, peloEsc]); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
      // costelas e o osso do quadril marcados
      for (var cs = 0; cs < 4; cs++) { ctx.beginPath(); ctx.moveTo(-6 + cs * 6, -58); ctx.quadraticCurveTo(-2 + cs * 6, -50, -6 + cs * 6, -43); ctx.strokeStyle = 'rgba(150,160,210,0.45)'; ctx.lineWidth = 1.6; ctx.stroke(); }
      ctx.beginPath(); ctx.arc(30, -56, 5, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = 'rgba(150,160,210,0.5)'; ctx.lineWidth = 1.8; ctx.stroke();
      // franjas de pelo desgrenhado na barriga e no peito
      for (var fr = 0; fr < 6; fr++) { ctx.beginPath(); ctx.moveTo(-20 + fr * 7, -41); ctx.lineTo(-17 + fr * 7, -34 - (fr % 2) * 2); ctx.lineTo(-14 + fr * 7, -41); ctx.fillStyle = F(peloEsc); ctx.fill(); }
      if (est >= 1) { linha(10, -60, 14, -52, 'rgba(10,10,20,0.6)', 1.8); linha(14, -52, 11, -46, 'rgba(10,10,20,0.6)', 1.8); }
      dianteira(-24, -anda, pelo); traseira(26, anda, pelo);
      // pescoço e cabeça comprida
      var come = inclinarAtaque(st, 5);
      ctx.save(); ctx.translate(-Math.abs(come) * 3, 0);
      ctx.beginPath(); ctx.moveTo(-30, -48); ctx.lineTo(-16, -62); ctx.lineTo(-26, -86); ctx.lineTo(-40, -80); ctx.closePath();
      ctx.fillStyle = F(pelo); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.8; ctx.stroke();
      for (var tf = 0; tf < 3; tf++) { ctx.beginPath(); ctx.moveTo(-36 + tf * 3, -60 + tf * 4); ctx.lineTo(-41 + tf * 3, -54 + tf * 4); ctx.lineTo(-33 + tf * 3, -56 + tf * 4); ctx.fillStyle = F(peloEsc); ctx.fill(); }
      // chifres grandes curvados para trás (o de longe mais escuro)
      chifreCabra(-30, -94, '#a8946a', 6);
      // cabeça longa de cabra
      ctx.beginPath();
      ctx.moveTo(-24, -86); ctx.quadraticCurveTo(-30, -98, -42, -96); ctx.lineTo(-58, -80);
      ctx.quadraticCurveTo(-64, -72, -59, -67); ctx.quadraticCurveTo(-52, -64, -44, -68); ctx.lineTo(-30, -76); ctx.closePath();
      ctx.fillStyle = gradL(-24, -96, -60, -66, [peloCl, pelo, peloEsc]); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3; ctx.stroke();
      elip(-57, -72, 5, 4, 0.5, F('#3c4266'));
      circ(-60, -74, 1.5, '#0a0a10');
      ctx.beginPath(); ctx.moveTo(-60, -68); ctx.quadraticCurveTo(-54, -67, -49, -69); ctx.strokeStyle = CONT; ctx.lineWidth = 1.6; ctx.stroke();
      // barbicha comprida
      ctx.beginPath(); ctx.moveTo(-54, -66); ctx.lineTo(-58, -50); ctx.lineTo(-52, -56); ctx.lineTo(-50, -48); ctx.lineTo(-46, -67); ctx.closePath();
      ctx.fillStyle = F(peloEsc); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.8; ctx.stroke();
      chifreCabra(-36, -96, '#c8b48a', 7);
      // orelha caída
      ctx.beginPath(); ctx.moveTo(-28, -88); ctx.quadraticCurveTo(-16, -84, -12, -72); ctx.quadraticCurveTo(-20, -74, -30, -82); ctx.closePath();
      ctx.fillStyle = F(peloCl); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
      // olho vermelho de pupila deitada
      auraOlho(-40, -86, 9, '255,60,40', 0.35);
      olhoBrilho(-40, -86, 5, '#e8392f', 'h', !!m, 0.8);
      linha(-48, -93, -35, -90, CONT, 3);
      // fogo e fumaça pelas ventas
      if ((st.atacando > 0 || st.estado === 'comendo') && !m) {
        ctx.save(); ctx.translate(-62, -73); ctx.rotate(-Math.PI / 2 - 0.25);
        chama(0, 0, 26 + (RM ? 0 : Math.sin(t * 20) * 4), 11, t, false);
        ctx.restore();
      } else if (!RM && est < 2) {
        for (var fu = 0; fu < 2; fu++) {
          var kf = (t * 0.8 + fu * 0.5) % 1;
          circ(-63 - kf * 12, -74 - kf * 10, 2.5 + kf * 4, 'rgba(160,160,175,' + (0.5 * (1 - kf)) + ')');
        }
        circ(-64, -73, 2.4, 'rgba(255,140,40,0.75)');
      }
      ctx.restore();
      estrelinhasParalisado(st, -110, t);
    });
  }

  /* ---------------- Papangu: mascarado do carnaval de Bezerros ---------------- */
  function florzinha(x, y, r, cor) {
    for (var p = 0; p < 5; p++) { var a = p / 5 * TAU; circ(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.8, F(cor), CONT, 0.9); }
    circ(x, y, r * 0.6, F('#ffd23f'));
  }
  function drawPapangu(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      var anda = st.estado === 'andando' && !RM ? Math.sin((st.idade || t) * 5) : 0;
      sombra(0, 0, 26, 6);
      corpoMorte(m, 1);
      var come = inclinarAtaque(st, 5), g = Math.abs(come);
      // pernas de calça de chita e sapatos de verdade (bico, sola e salto)
      for (var lp = 1; lp >= 0; lp--) {
        var s = lp ? 1 : -1, pl = s * 7 + anda * s * 6, cor = lp ? '#9a0e19' : '#c1121f';
        membroL(s * 6, -36, s * 6 + (pl - s * 6) * 0.5 - 1, -20, pl, -8, cor, 8.5, 7.5);
        sapatoL(pl, -0.5, 1, 0.92, lp ? '#1f1a18' : '#2e2622', '#0e0a08');
      }
      // braço de trás com luva branca
      membroL(16, -76, 24, -64, 26, -54 + anda * 3, '#9a0e19', 7, 6.5);
      maoL(26, -51 + anda * 3, Math.PI * 0.5, 0.72, '#f6f6f2', { luva: true, curva: 0.55 });
      // camisolão de chita com babado
      chita(-20, -84, 40, 52);
      if (est >= 1) { ctx.beginPath(); ctx.moveTo(14, -40); ctx.lineTo(20, -34); ctx.lineTo(12, -32); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke(); }
      for (var bb = 0; bb < 6; bb++) circ(-17 + bb * 7, -32, 4, F('#ffd23f'), CONT, 1.2);
      // braço da frente com luva branca de dedos
      var wx = -30 - g * 6, wy = -58 - g * 2;
      membroL(-16, -76, -25, -66, wx + 3, wy, '#c1121f', 7, 6.5);
      maoL(wx, wy + 1, Math.PI * 0.62, 0.74, '#ffffff', { luva: true, curva: 0.4, polegarBaixo: true });
      var hy = -100;
      cabecaGrande(-1, hy, 1.25);
      // capuz de chita
      ctx.beginPath(); ctx.arc(-1, hy + 2, 19, Math.PI * 0.85, Math.PI * 2.15); ctx.closePath();
      ctx.fillStyle = F('#c1121f'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
      for (var pc = 0; pc < 5; pc++) circ(-12 + pc * 6, hy - 10 + (pc % 2) * 5, 1.6, F('#ffd23f'));
      if (st.mascara !== false) {
        // máscara branca de narigão vermelho
        elip(-2, hy + 2, 15, 17, 0, gradR(-7, hy - 5, 2, 18, ['#ffffff', '#f7f3ea', '#ddd4c2']), CONT, 2.8);
        circ(-9, hy - 2, 5.5, F('#1a1a1a'), CONT, 1.5); circ(3, hy - 2, 5.5, F('#1a1a1a'), CONT, 1.5);
        circ(-9.5, hy - 2, 2.4, '#ffffff'); circ(2.5, hy - 2, 2.4, '#ffffff');
        circ(-10, hy - 2.4, 1.2, '#1a1a1a'); circ(2, hy - 2.4, 1.2, '#1a1a1a');
        linha(-15, hy - 10, -5, hy - 8, F('#2d6bd6'), 3); linha(-1, hy - 8, 9, hy - 10, F('#2d6bd6'), 3);
        ctx.beginPath(); ctx.moveTo(-3, hy - 1); ctx.lineTo(-17, hy + 7); ctx.lineTo(-4, hy + 8); ctx.closePath();
        ctx.fillStyle = F('#e63a2e'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
        brilho(-9, hy + 3, 3, 1.4, 0.5, 0.5);
        circ(-12, hy + 9, 3, 'rgba(230,57,70,0.55)'); circ(6, hy + 9, 3, 'rgba(230,57,70,0.55)');
        ctx.beginPath(); ctx.arc(-3, hy + 10, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = '#c1121f'; ctx.lineWidth = 3; ctx.stroke();
      } else {
        // sem máscara: um rosto comum, surpreso de ter sido descoberto
        olho.medo = true;
        rostoSimples(-2, hy + 2, 13, PELE_CLARA, m);
        olho.medo = false;
        elip(-4, hy + 10, 3, 4, 0, '#5a1010', CONT, 1.5);
        if (!m) {
          ctx.beginPath(); ctx.arc(-8, hy - 8, 4, 1.15 * Math.PI, 1.85 * Math.PI); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
          ctx.beginPath(); ctx.arc(2, hy - 8, 4, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
          A_gota(12, hy - 4, 1);
        }
      }
      if (est < 2) {
        // chapéu largo de palha trançada, com fitas coloridas, flores e franja
        var hb = hy - 15;
        var cores = ['#ffd23f', '#2fbf5f', '#2d6bd6', '#ff5d8f', '#f48c06'];
        for (var fi = 0; fi < 5; fi++) {
          var ond = RM ? 0 : Math.sin(t * 4 + fi) * 3;
          ctx.beginPath(); ctx.moveTo(16, hb + 1); ctx.quadraticCurveTo(24 + fi * 2, hb + 10 + fi * 3 + ond, 22 + fi * 3, hb + 24 + fi * 4 + ond);
          ctx.strokeStyle = escurecer(F(cores[fi])); ctx.lineWidth = 4.6; ctx.lineCap = 'round'; ctx.stroke();
          ctx.strokeStyle = F(cores[fi]); ctx.lineWidth = 3; ctx.stroke();
        }
        elip(-1, hb, 31, 6.5, 0, F('#e9c46a'), CONT, 2.2);
        if (!BRANCO) for (var tr = -5; tr <= 5; tr++) linha(-1 + tr * 5.4, hb - 4.8 + Math.abs(tr) * 0.25, -1 + tr * 5.6 + 2, hb + 4.8 - Math.abs(tr) * 0.25, 'rgba(150,110,40,0.45)', 1);
        for (var fr = 0; fr < 13; fr++) { var fx = -29 + fr * 4.7; linha(fx, hb + 5.5 - Math.abs(fr - 6) * 0.4, fx - 0.5, hb + 10 - Math.abs(fr - 6) * 0.4, F(cores[fr % 5]), 1.8); }
        ctx.beginPath(); ctx.moveTo(-14, hb - 1); ctx.quadraticCurveTo(-15, hb - 20, -1, hb - 21); ctx.quadraticCurveTo(13, hb - 20, 12, hb - 1); ctx.closePath();
        ctx.fillStyle = F('#e9c46a'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.2; ctx.stroke();
        if (!BRANCO) for (var tw = 0; tw < 4; tw++) { linha(-12, hb - 17 + tw * 4.5, 10, hb - 17 + tw * 4.5, 'rgba(150,110,40,0.4)', 1); }
        caixa(-14, hb - 7, 26, 5, 1.5, F('#2d6bd6'), CONT, 1.4);
        florzinha(-9, hb - 5, 2.4, '#ff5d8f'); florzinha(-1, hb - 6, 2.6, '#ffffff'); florzinha(7, hb - 5, 2.4, '#ffd23f');
      }
      ctx.restore();
    });
  }

  /* ---------------- Labatut: gigante do sertão de um olho só e presas de javali ---------------- */
  function drawLabatut(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0, anda = andarDe(st, 2.6);
      sombra(0, 0, 58, 12);
      morteLenda(m);
      virarSePrecisa(st);
      var pele = '#c48a5c', peleEsc = '#9a6640', pelo = '#7a4a2a', peloEsc = '#553018', peloCl = '#9e6a40', unha = '#2a1a10';
      var golpe = st.estado === 'comendo' && st.golpeT != null ? Math.max(0, 1 - st.golpeT / 3) : 0;
      // pernas como troncos e pés enormes com dedos
      for (var lp = 1; lp >= 0; lp--) {
        var s = lp ? 1 : -1, ax = s * 24 + (lp ? -1 : 1) * anda * 10, cor = lp ? peleEsc : pele;
        membroL(s * 22, -84, s * 24 + (ax - s * 24) * 0.5 - 2, -44, ax, -14, cor, 28, 24);
        for (var pl = 0; pl < 4; pl++) linha(ax - 10 + pl * 6, -70 + pl * 3, ax - 8 + pl * 6, -60 + pl * 3, 'rgba(80,40,20,0.45)', 1.6);
        peL(ax, 0, 1, 2.2, cor, { unhaCor: unha });
      }
      // tanga de couro
      ctx.beginPath(); ctx.moveTo(-40, -96); ctx.lineTo(40, -96); ctx.lineTo(36, -70); ctx.lineTo(22, -64); ctx.lineTo(8, -72); ctx.lineTo(-6, -62); ctx.lineTo(-20, -72); ctx.lineTo(-36, -66); ctx.closePath();
      ctx.fillStyle = gradL(0, -96, 0, -62, ['#8a6a44', '#6e5032']); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.6; ctx.stroke();
      for (var cz = 0; cz < 6; cz++) linha(-34 + cz * 13, -92, -32 + cz * 13, -88, 'rgba(40,20,10,0.6)', 1.6);
      // braço de trás, grosso
      membroL(40, -176, 64, -128, 62, -86 + anda * 4, peleEsc, 24, 20);
      maoL(62, -80 + anda * 4, Math.PI / 2, 2.1, peleEsc, { garra: unha, garraK: 0.55, curva: 0.55, grosso: 1.6 });
      // costas curvadas, ombros enormes e peito largo
      ctx.beginPath();
      ctx.moveTo(-36, -94); ctx.quadraticCurveTo(-58, -130, -56, -170);
      ctx.quadraticCurveTo(-48, -196, -14, -198); ctx.quadraticCurveTo(30, -204, 52, -184);
      ctx.quadraticCurveTo(66, -160, 48, -122); ctx.quadraticCurveTo(42, -104, 38, -94); ctx.closePath();
      ctx.fillStyle = gradR(-10, -170, 10, 100, ['#dca070', pele, peleEsc]); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3.5; ctx.stroke();
      // músculos do peito e barriga
      ctx.beginPath(); ctx.moveTo(-40, -160); ctx.quadraticCurveTo(-22, -146, -4, -158); ctx.moveTo(-4, -158); ctx.quadraticCurveTo(14, -146, 30, -160);
      ctx.strokeStyle = 'rgba(100,50,20,0.45)'; ctx.lineWidth = 2.2; ctx.stroke();
      linha(-6, -150, -6, -106, 'rgba(100,50,20,0.3)', 1.8);
      // pelos do corpo
      if (!BRANCO) for (var pc = 0; pc < 14; pc++) {
        var px = -36 + (pc % 7) * 11 + (pc > 6 ? 5 : 0), py = -150 + Math.floor(pc / 7) * 26 + (pc % 2) * 6;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 2, py + 4, px - 1, py + 8); ctx.strokeStyle = 'rgba(85,48,24,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
      }
      if (est >= 1) { linha(14, -140, 22, -124, escurecer(pele), 3); linha(22, -124, 16, -112, escurecer(pele), 3); }
      // cabelão comprido cor de barro, caindo pelas costas
      var hx = -12, hy = -206;
      var cab = est >= 2 ? '#6a4228' : pelo;
      for (var cb = 0; cb < 9; cb++) {
        var ca = -0.3 + cb * 0.2, comp = 46 + (cb % 3) * 10;
        ctx.beginPath(); ctx.moveTo(hx + Math.cos(ca - 1.6) * 24, hy - 18 + cb * 1.5);
        ctx.quadraticCurveTo(hx + 26 + cb * 4, hy + 4 + cb * 4, hx + 18 + cb * 5, hy + comp);
        ctx.lineTo(hx + 26 + cb * 5, hy + comp - 6); ctx.quadraticCurveTo(hx + 34 + cb * 4, hy + cb * 4, hx + 22, hy - 20);
        ctx.closePath(); ctx.fillStyle = F(cb % 2 ? cab : peloEsc); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2; ctx.stroke();
      }
      // cabeça, enterrada entre os ombros
      ctx.beginPath(); ctx.moveTo(hx - 30, hy - 2); ctx.quadraticCurveTo(hx - 30, hy - 34, hx, hy - 36); ctx.quadraticCurveTo(hx + 30, hy - 34, hx + 30, hy);
      ctx.quadraticCurveTo(hx + 28, hy + 26, hx, hy + 30); ctx.quadraticCurveTo(hx - 28, hy + 28, hx - 30, hy - 2); ctx.closePath();
      ctx.fillStyle = gradR(hx - 10, hy - 12, 4, 36, ['#e0a878', pele, peleEsc]); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 3.4; ctx.stroke();
      // franja desgrenhada
      ctx.beginPath(); ctx.moveTo(hx - 31, hy - 4);
      for (var fj = 0; fj <= 8; fj++) ctx.lineTo(hx - 30 + fj * 7.5, hy - 26 + (fj % 2) * 9 - Math.sin(fj / 8 * Math.PI) * 6);
      ctx.lineTo(hx + 31, hy - 4); ctx.quadraticCurveTo(hx + 30, hy - 42, hx, hy - 42); ctx.quadraticCurveTo(hx - 32, hy - 42, hx - 31, hy - 4); ctx.closePath();
      ctx.fillStyle = F(cab); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.6; ctx.stroke();
      // olho único e bravo na testa
      olho.iris = '#d84a20';
      olho(hx - 3, hy - 8, 12, -0.8, 0.1, !!m);
      olho.iris = null;
      if (!m) palpebra(hx - 3, hy - 8, 12, pele, 0.3, 0);
      ctx.beginPath(); ctx.moveTo(hx - 20, hy - 24); ctx.lineTo(hx - 3, hy - 17); ctx.lineTo(hx + 14, hy - 24); ctx.strokeStyle = CONT; ctx.lineWidth = 5; ctx.stroke();
      // narigão e boca com presas de javali curvadas para cima
      elip(hx - 8, hy + 8, 7, 5, 0, F(peleEsc), CONT, 2);
      circ(hx - 11, hy + 9, 1.4, CONT); circ(hx - 5, hy + 9, 1.4, CONT);
      ctx.beginPath(); ctx.moveTo(hx - 22, hy + 18); ctx.quadraticCurveTo(hx - 4, hy + 24 + golpe * 5, hx + 14, hy + 16);
      ctx.quadraticCurveTo(hx - 4, hy + 30 + golpe * 6, hx - 22, hy + 18); ctx.closePath();
      ctx.fillStyle = '#4a120c'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.4; ctx.stroke();
      for (var pr = 0; pr < 2; pr++) {
        var bx = hx - 18 + pr * 26, bsx = pr ? 1 : -1;
        ctx.beginPath(); ctx.moveTo(bx - 3, hy + 20); ctx.quadraticCurveTo(bx + bsx * 2, hy + 6, bx + bsx * 7, hy + 2);
        ctx.quadraticCurveTo(bx + bsx * 3, hy + 10, bx + 3, hy + 20); ctx.closePath();
        ctx.fillStyle = F('#fff4d8'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 1.8; ctx.stroke();
      }
      // braço da frente: ergue e desce o golpe, mão enorme de dedos grossos
      ctx.save(); ctx.translate(-48, -174); ctx.rotate(0.4 + golpe * 1.8 - (golpe > 0.9 ? 2.2 : 0));
      membroL(0, 0, -12, 40, -8, 72, pele, 26, 22);
      if (!BRANCO) for (var pb = 0; pb < 4; pb++) linha(-10 + pb * 5, 14 + pb * 4, -7 + pb * 5, 22 + pb * 4, 'rgba(85,48,24,0.5)', 1.5);
      maoL(-8, 78, Math.PI / 2 + 0.15, 2.2, pele, { garra: unha, garraK: 0.55, curva: 0.3, grosso: 1.6, polegarBaixo: true });
      ctx.restore();
      estrelinhasParalisado(st, hy - 50, t);
    });
  }

  /* ---------------- Romãozinho: menino travesso de cabelo cacheado ---------------- */
  function cachinhos(cx, cy, r, cor) {
    var pos = [[-0.95, 0.15], [-0.8, -0.45], [-0.4, -0.85], [0.1, -0.98], [0.55, -0.8], [0.9, -0.4], [0.98, 0.15], [-0.35, -0.4], [0.25, -0.45]];
    for (var i = 0; i < pos.length; i++) circ(cx + pos[i][0] * r, cy + pos[i][1] * r, r * 0.36, F(cor), CONT, 1.6);
    for (i = 0; i < pos.length; i++) {
      ctx.beginPath(); ctx.arc(cx + pos[i][0] * r + 0.6, cy + pos[i][1] * r + 0.4, r * 0.15, 0.2, 4.4);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.1; ctx.stroke();
    }
  }
  function drawRomaozinho(c, x, y, t, st) {
    pintar(c, x, y, function () {
      var est = st.estagio || 0, m = st.morte || 0;
      var jogando = st.estado === 'jogando';
      var anda = st.estado === 'andando' && !RM ? Math.sin((st.idade || t) * 7) : 0;
      var pele = PELE_MORENA, peleEsc = '#86502c';
      sombra(0, 0, 18, 5);
      corpoMorte(m, 1);
      inclinarAtaque(st, 4);
      // pernas finas de menino, descalço
      for (var lp = 1; lp >= 0; lp--) {
        var s = lp ? 1 : -1, pl = s * 5 + anda * s * 7, cor = lp ? peleEsc : pele;
        membroL(s * 4, -28, s * 4 + (pl - s * 4) * 0.5 - 1, -15, pl, -6, cor, 5, 4.4);
        peL(pl, -0.5, 1, 0.7, cor);
      }
      // bermuda e camiseta listrada
      caixa(-11, -36, 22, 12, 4, F('#2d6bd6'), CONT, 2);
      linha(0, -32, 0, -25, 'rgba(0,0,0,0.25)', 1.2);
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
      membroL(0, 0, 1.5, 9, 0, 17, pele, 4.4, 4);
      if (jogando && !(st.atacando > 0 && k > 0.4)) {
        circ(0, 23, 4.5, F('#8a8a8a'), CONT, 1.5); brilho(-1.4, 21.6, 1.4, 1, 0, 0.5);
        maoL(0, 19, Math.PI / 2, 0.62, pele, { fechada: true });
      } else maoL(0, 19, Math.PI / 2, 0.62, pele, { curva: 0.5 });
      ctx.restore();
      var wx = -19, wy = -40 + anda * 3;
      membroL(-9, -55, -15, -47, wx, wy, pele, 4.4, 4);
      maoL(wx, wy + 1, Math.PI * 0.6, 0.62, pele, { curva: 0.45, polegarBaixo: true });
      var hy = -74;
      cabecaGrande(0, hy, 1.3);
      // cabelo cacheado curto atrás da cabeça
      cachinhos(1, hy - 3, 12.5, '#1a0d05');
      elip(10, hy + 1, 3, 4, 0.2, F(pele), CONT, 1.6);
      circ(0, hy, 12, gradR(-4, hy - 5, 2, 13, ['#c47a4a', pele, '#7a4320']), CONT, 2.5);
      if (est === 0) {
        // boné virado para trás, com cachinhos escapando
        ctx.beginPath(); ctx.arc(1, hy - 4, 12.5, Math.PI, TAU); ctx.closePath();
        ctx.fillStyle = F('#e63946'); ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.2; ctx.stroke();
        caixa(10, hy - 7, 12, 4, 2, F('#c1121f'), CONT, 1.5);
        circ(-11, hy - 3, 3.4, F('#1a0d05'), CONT, 1.2); circ(-8, hy - 1, 2.6, F('#1a0d05'));
      } else {
        // franjinha de cachos na testa
        for (var fc = 0; fc < 4; fc++) circ(-8 + fc * 5, hy - 10 + (fc % 2) * 1.4, 3.8, F('#1a0d05'), CONT, 1.3);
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
