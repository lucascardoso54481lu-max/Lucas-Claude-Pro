'use strict';
/* ANIMAÇÕES DOS SECRETOS — uma cena curta (~2,8s) em canvas para CADA secreto, tocada antes da revelação.
 * AWL.animSecreto(id, pai, aoFim). Cada cena recebe (c, W, H, t 0..1, A) — A = ajudantes (partículas, anéis, flash, texto). */
window.AWL = window.AWL || {};
(function (AWL) {
  const DUR = 2.8;
  const ajudantes = (c, W, H) => {
    const ps = [];
    const A = {
      ps, cx: W / 2, cy: H / 2, R: Math.min(W, H),
      p(x, y, vx, vy, cor, vida = 1, tam = 4, g = 0) { ps.push({ x, y, vx, vy, cor, vida, v0: vida, tam, g }); },
      passo(dt) {
        for (let i = ps.length - 1; i >= 0; i--) { const q = ps[i]; q.vida -= dt; if (q.vida <= 0) { ps.splice(i, 1); continue; } q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
        for (const q of ps) { c.globalAlpha = Math.min(1, q.vida / q.v0 * 1.5); c.fillStyle = q.cor; c.fillRect(Math.round(q.x - q.tam / 2), Math.round(q.y - q.tam / 2), q.tam, q.tam); }
        c.globalAlpha = 1;
      },
      anel(x, y, r, cor, lw = 4, a = 1) { if (r <= 0) return; c.globalAlpha = a; c.strokeStyle = cor; c.lineWidth = lw; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.globalAlpha = 1; },
      bola(x, y, r, cor, a = 1) { if (r <= 0) return; c.globalAlpha = a; c.fillStyle = cor; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.globalAlpha = 1; },
      brilho(x, y, r, cor, a = 1) { if (r <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; },
      flash(cor, a) { if (a <= 0) return; c.globalAlpha = Math.min(1, a); c.fillStyle = cor; c.fillRect(0, 0, W, H); c.globalAlpha = 1; },
      texto(s, y, tam, cor, a = 1, sombra = '#000') { c.globalAlpha = a; c.font = tam + 'px "Press Start 2P", monospace'; c.textAlign = 'center'; c.fillStyle = sombra; c.fillText(s, W / 2 + 3, y + 3); c.fillStyle = cor; c.fillText(s, W / 2, y); c.globalAlpha = 1; },
      raio(x1, y1, x2, y2, cor, lw = 3, seg = 7, desvio = 18) {
        c.strokeStyle = cor; c.lineWidth = lw; c.beginPath(); c.moveTo(x1, y1);
        for (let i = 1; i < seg; i++) { const k = i / seg; c.lineTo(x1 + (x2 - x1) * k + (Math.random() - 0.5) * desvio, y1 + (y2 - y1) * k + (Math.random() - 0.5) * desvio); }
        c.lineTo(x2, y2); c.stroke();
      },
      ease: (k) => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3),
      fx: (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), // fração de t entre a e b
    };
    return A;
  };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const CENAS = {
    /* BROLY: orbe de ki verde cresce, raios verdes e a explosão do Lendário */
    broly(c, W, H, t, A) {
      const k = A.fx(t, 0, 0.6), x = A.cx, y = A.cy;
      A.brilho(x, y, A.R * (0.15 + k * 0.5), '#39ff6a', 0.6);
      A.bola(x, y, 8 + k * A.R * 0.12, '#b6ff9e'); A.bola(x, y, 4 + k * A.R * 0.07, '#ffffff');
      if (t < 0.7 && Math.random() < 0.6) A.raio(x, y, x + rnd(-1, 1) * A.R * 0.45, y + rnd(-1, 1) * A.R * 0.45, Math.random() < 0.5 ? '#39ff6a' : '#eaffd9', 3);
      if (t < 0.6) for (let i = 0; i < 4; i++) { const an = rnd(0, 7), r = A.R * 0.5; A.p(x + Math.cos(an) * r, y + Math.sin(an) * r, -Math.cos(an) * r * 1.6, -Math.sin(an) * r * 1.6, '#39ff6a', 0.6, 4); }
      const e = A.fx(t, 0.6, 1);
      if (e > 0) { A.anel(x, y, A.ease(e) * A.R * 0.9, '#39ff6a', 10 * (1 - e), 1 - e); A.anel(x, y, A.ease(e) * A.R * 0.6, '#eaffd9', 6, 1 - e); A.flash('#39ff6a', (1 - e) * 0.7); if (e < 0.08) for (let i = 0; i < 60; i++) { const an = rnd(0, 7), v = rnd(200, 700); A.p(x, y, Math.cos(an) * v, Math.sin(an) * v, i % 2 ? '#39ff6a' : '#ffffff', 1, 5); } }
      if (t > 0.65) A.texto('LENDÁRIO', H * 0.82, 22, '#b6ff9e', A.fx(t, 0.65, 0.75));
    },
    /* DIAVOLO: a rede de King Crimson cobre a tela e o tempo é apagado (quadros pulando) */
    diavolo(c, W, H, t, A) {
      const k = A.fx(t, 0, 0.45);
      c.globalAlpha = 0.85; c.strokeStyle = '#c0283a'; c.lineWidth = 3; const passo = 46, d = k * (W + H);
      c.beginPath(); for (let s = -H; s < W + H; s += passo) { if (s > d - H) break; c.moveTo(s, 0); c.lineTo(s + H, H); c.moveTo(s + H, 0); c.lineTo(s, H); } c.stroke(); c.globalAlpha = 1;
      if (t > 0.45 && t < 0.8) { // tempo apagado: tela "pula" e cacos vermelhos caem
        if (Math.random() < 0.35) A.flash(Math.random() < 0.5 ? '#2a0008' : '#ff3a5a', 0.5);
        for (let i = 0; i < 3; i++) A.p(rnd(0, W), rnd(-20, H * 0.4), rnd(-40, 40), rnd(80, 220), Math.random() < 0.5 ? '#ff3a5a' : '#ffffff', 1, rnd(4, 10), 300);
        const e = A.bola; e(A.cx, A.cy, 34, '#c0283a'); e(A.cx - 11, A.cy - 4, 5, '#4ad070'); e(A.cx + 11, A.cy - 4, 5, '#4ad070');
      }
      if (t > 0.5) A.texto('O TEMPO FOI APAGADO', H * 0.82, 16, '#ff8a9a', A.fx(t, 0.5, 0.6));
    },
    /* JANEMBA: fendas dimensionais rasgam a tela; peças de quebra-cabeça voam */
    janemba(c, W, H, t, A) {
      const fendas = [[0.2, 0.3], [0.75, 0.25], [0.5, 0.6], [0.15, 0.75], [0.85, 0.7]];
      fendas.forEach(([fx, fy], i) => {
        const k = A.fx(t, i * 0.1, i * 0.1 + 0.3); if (k <= 0) return;
        const x = fx * W, y = fy * H, h = 70 * A.ease(k), w = 18 * A.ease(k);
        c.fillStyle = '#ffd23a'; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + w, y - h * 0.3); c.lineTo(x + w * 0.4, y); c.lineTo(x + w, y + h * 0.4); c.lineTo(x, y + h); c.lineTo(x - w, y + h * 0.2); c.lineTo(x - w * 0.3, y); c.lineTo(x - w, y - h * 0.4); c.closePath(); c.fill();
        c.fillStyle = '#7a0a2a'; c.save(); c.translate(x, y); c.scale(0.6, 0.6); c.translate(-x, -y); c.fill(); c.restore();
        if (Math.random() < 0.3) A.p(x, y, rnd(-150, 150), rnd(-150, 150), Math.random() < 0.5 ? '#e0304a' : '#ffd23a', 0.8, 7);
      });
      if (t > 0.55) { const e = A.fx(t, 0.55, 0.9); A.brilho(A.cx, A.cy, A.R * 0.5 * e, '#e0304a', 0.7); A.texto('DIMENSÃO DISTORCIDA', H * 0.85, 15, '#ffd23a', e); }
    },
    /* KAGUYA: o Rinne-Sharingan abre no céu */
    kaguya(c, W, H, t, A) {
      const x = A.cx, y = A.cy * 0.9, k = A.ease(A.fx(t, 0.05, 0.55)), r = A.R * 0.28;
      A.brilho(x, y, r * 2.2, '#b48cff', 0.4 * k);
      c.save(); c.beginPath(); c.ellipse(x, y, r * 1.6, r * k + 0.1, 0, 0, 7); c.clip();
      c.fillStyle = '#e8e0ff'; c.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
      A.bola(x, y, r * 0.95, '#c8102e');
      for (let i = 1; i <= 4; i++) A.anel(x, y, r * 0.2 * i, '#3a0010', 3);
      for (let i = 0; i < 9; i++) { const an = i * 0.698 + t * 3, rr = r * (0.3 + (i % 3) * 0.2); A.bola(x + Math.cos(an) * rr, y + Math.sin(an) * rr, 5, '#1a0008'); }
      A.bola(x, y, r * 0.12, '#1a0008');
      c.restore();
      if (t > 0.5) { for (let i = 0; i < 2; i++) A.p(rnd(0, W), H + 10, rnd(-20, 20), rnd(-260, -120), '#f4f0ff', 1.4, rnd(3, 6)); A.texto('O OLHO DO CÉU SE ABRIU', H * 0.85, 14, '#e8e0ff', A.fx(t, 0.5, 0.6)); }
    },
    /* KAIDO: o Dragão Azul atravessa a tela e solta o Bolo Breath */
    kaido(c, W, H, t, A) {
      const k = A.fx(t, 0, 0.7), hx = -W * 0.3 + k * W * 1.3, hy = H * 0.42;
      for (let i = 24; i >= 0; i--) { const sx = hx - i * 26, sy = hy + Math.sin(i * 0.5 + t * 12) * 30; A.bola(sx, sy, 24 - i * 0.5, i % 2 ? '#3a7ad8' : '#2a5ab0'); if (i % 3 === 0) { c.fillStyle = '#ff8a2a'; c.fillRect(sx - 6, sy - 30 + i * 0.4, 10, 12); } }
      A.bola(hx + 20, hy, 30, '#3a7ad8'); c.fillStyle = '#f2eee2'; c.fillRect(hx + 22, hy - 44, 6, 24); c.fillRect(hx + 4, hy - 40, 6, 22);
      A.bola(hx + 30, hy - 8, 5, '#ffd23a');
      const fogo = A.fx(t, 0.35, 0.8);
      if (fogo > 0 && fogo < 1) { c.globalAlpha = 0.9; c.fillStyle = '#ff8a2a'; c.fillRect(hx + 46, hy - 14 * (1 - fogo * 0.3), W, 28); c.fillStyle = '#fff3c0'; c.fillRect(hx + 46, hy - 6, W, 12); c.globalAlpha = 1; A.p(hx + 60 + rnd(0, 200), hy + rnd(-16, 16), rnd(100, 400), rnd(-80, 80), '#ffb050', 0.5, 8); }
      if (t > 0.75) { A.flash('#ff8a2a', (1 - A.fx(t, 0.75, 0.95)) * 0.6); A.texto('BOLO BREATH', H * 0.82, 20, '#ffd23a', A.fx(t, 0.75, 0.85)); }
    },
    /* KIRA: Killer Queen aperta o botão — clique, explosão e o relógio volta */
    kira(c, W, H, t, A) {
      const x = A.cx, y = A.cy;
      if (t < 0.4) { const k = A.fx(t, 0, 0.3); A.bola(x, y, 40, '#f0a8d8'); A.bola(x, y - 6, 26 * (1 - k * 0.2), '#ffd23a'); c.fillStyle = '#2a1a2a'; c.fillRect(x - 10, y - 12, 7, 7); c.fillRect(x + 3, y - 12, 7, 7); c.fillRect(x - 6, y + 2, 12, 5); A.texto('*CLICK*', y + 80, 14, '#ffffff', k); }
      const e = A.fx(t, 0.4, 0.75);
      if (e > 0 && e < 1) { A.brilho(x, y, A.R * 0.7 * A.ease(e), '#ffb030', 1 - e); A.bola(x, y, A.R * 0.3 * A.ease(e), '#fff3c0', 1 - e); A.flash('#ffffff', (1 - e) * 0.6); if (e < 0.1) for (let i = 0; i < 50; i++) { const an = rnd(0, 7), v = rnd(150, 600); A.p(x, y, Math.cos(an) * v, Math.sin(an) * v, ['#ffb030', '#ff5030', '#fff3c0'][i % 3], 0.9, 6); } }
      if (t > 0.7) { const k = A.fx(t, 0.7, 1), r = A.R * 0.16; A.anel(x, y, r, '#f0a8d8', 5); for (let i = 0; i < 12; i++) { const an = i * 0.5236; c.fillStyle = '#f0a8d8'; c.fillRect(x + Math.cos(an) * r * 0.85 - 2, y + Math.sin(an) * r * 0.85 - 2, 4, 4); } c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(-k * 18) * r * 0.7, y + Math.sin(-k * 18) * r * 0.7); c.stroke(); A.texto('BITES THE DUST', H * 0.85, 16, '#f0a8d8', A.fx(t, 0.7, 0.8)); }
    },
    /* MERUEM: tabuleiro de Gungi, névoa venenosa roxa e a coroa do Rei */
    meruem(c, W, H, t, A) {
      const k = A.fx(t, 0, 0.4), n = 9, tam = A.R * 0.07, ox = A.cx - n * tam / 2, oy = A.cy - n * tam / 2;
      c.globalAlpha = 0.6 * (1 - A.fx(t, 0.6, 0.9)); c.strokeStyle = '#8aa86a'; c.lineWidth = 2;
      for (let i = 0; i <= n * k; i++) { c.beginPath(); c.moveTo(ox + i * tam, oy); c.lineTo(ox + i * tam, oy + n * tam); c.moveTo(ox, oy + i * tam); c.lineTo(ox + n * tam, oy + i * tam); c.stroke(); }
      c.globalAlpha = 1;
      for (let i = 0; i < 3; i++) A.p(rnd(0, W), H + 20, rnd(-30, 30), rnd(-200, -80), Math.random() < 0.5 ? '#9c4dff' : '#6a2a9a', 1.6, rnd(8, 16));
      if (t > 0.45) { const e = A.ease(A.fx(t, 0.45, 0.75)), y = A.cy - A.R * 0.2 + (1 - e) * -60; c.fillStyle = '#ffd23a'; c.beginPath(); c.moveTo(A.cx - 40, y + 30); c.lineTo(A.cx - 40, y); c.lineTo(A.cx - 20, y + 15); c.lineTo(A.cx, y - 8); c.lineTo(A.cx + 20, y + 15); c.lineTo(A.cx + 40, y); c.lineTo(A.cx + 40, y + 30); c.closePath(); c.globalAlpha = e; c.fill(); c.globalAlpha = 1; A.texto('O REI NASCEU', H * 0.84, 18, '#c6ff00', e); }
    },
    /* NETERO: mãos douradas surgem em círculo, a prece e o golpe */
    netero(c, W, H, t, A) {
      const x = A.cx, y = A.cy, n = 16;
      for (let i = 0; i < n; i++) {
        const k = A.fx(t, i * 0.025, i * 0.025 + 0.2); if (k <= 0) continue;
        const an = i / n * 6.283 - 1.57, r = A.R * 0.33;
        c.save(); c.translate(x + Math.cos(an) * r, y + Math.sin(an) * r); c.rotate(an + 1.57); c.scale(A.R / 260, A.R / 260); c.globalAlpha = k;
        c.fillStyle = '#f4c430'; c.fillRect(-9, -22, 18, 30); for (let d = 0; d < 4; d++) c.fillRect(-9 + d * 5, -32, 4, 12); c.fillStyle = '#b08410'; c.fillRect(-9, 4, 18, 4);
        c.restore();
      }
      c.globalAlpha = 1;
      const p = A.fx(t, 0.45, 0.6);
      if (p > 0) { A.brilho(x, y, A.R * 0.4, '#fff4c8', p); c.fillStyle = '#ffe8a0'; c.fillRect(x - 6, y - 30, 12, 50); }
      const e = A.fx(t, 0.62, 0.9);
      if (e > 0) { A.anel(x, y, A.ease(e) * A.R * 0.8, '#ffd23a', 8, 1 - e); A.flash('#fff4c8', (1 - e) * 0.7); A.texto('100 TIPOS DE GUANYIN', H * 0.86, 15, '#ffd23a', A.fx(t, 0.62, 0.72)); }
    },
    /* A SOMBRA: a ampulheta trinca e a linha do tempo se parte */
    sombra(c, W, H, t, A) {
      const x = A.cx, y = A.cy, k = A.fx(t, 0, 0.45), h = A.R * 0.22;
      if (t < 0.55) {
        c.fillStyle = '#ff3df0'; c.beginPath(); c.moveTo(x - h * 0.6, y - h); c.lineTo(x + h * 0.6, y - h); c.lineTo(x, y); c.lineTo(x + h * 0.6, y + h); c.lineTo(x - h * 0.6, y + h); c.lineTo(x, y); c.closePath(); c.globalAlpha = 0.25; c.fill(); c.globalAlpha = 1;
        c.strokeStyle = '#ffb0fa'; c.lineWidth = 4; c.stroke();
        c.fillStyle = '#ffd6fb'; c.fillRect(x - 2, y, 4, h * k);
        if (t > 0.35) { c.strokeStyle = '#ffffff'; c.lineWidth = 2; A.raio(x - h * 0.4, y - h * 0.7, x + h * 0.3, y + h * 0.6, '#ffffff', 2, 6, 14); }
      }
      if (t > 0.55) { const e = A.fx(t, 0.55, 0.9); if (e < 0.1) for (let i = 0; i < 40; i++) A.p(x, y, rnd(-500, 500), rnd(-500, 500), i % 2 ? '#ff3df0' : '#0a0612', 1.2, rnd(5, 12)); c.globalAlpha = 1 - e; c.strokeStyle = '#ff3df0'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, y); c.lineTo(x - 40 - e * 200, y); c.moveTo(x + 40 + e * 200, y + 10); c.lineTo(W, y + 10); c.stroke(); c.globalAlpha = 1; A.texto('A LINHA DO TEMPO SE PARTIU', H * 0.85, 14, '#ffb0fa', e); }
    },
    /* THOMAS ANDRE: o Golias — punho dourado gigante esmaga o chão e racha tudo */
    thomas_andre(c, W, H, t, A) {
      const k = A.ease(A.fx(t, 0.1, 0.45)), x = A.cx, yf = -A.R * 0.3 + k * (A.cy + A.R * 0.3);
      if (t < 0.5) { c.fillStyle = '#f0c040'; c.fillRect(x - 60, yf - 70, 120, 90); c.fillStyle = '#b08410'; for (let i = 0; i < 4; i++) c.fillRect(x - 56 + i * 29, yf + 6, 24, 14); }
      const e = A.fx(t, 0.45, 0.9);
      if (e > 0) {
        A.flash('#fff0a0', (1 - e) * 0.8);
        c.strokeStyle = '#ffd23a'; c.lineWidth = 4;
        for (let i = 0; i < 9; i++) { const an = i * 0.698 + 0.3, r = A.R * 0.6 * A.ease(e); c.beginPath(); c.moveTo(x, A.cy); c.lineTo(x + Math.cos(an) * r * 0.5 + 10, A.cy + Math.sin(an) * r * 0.5); c.lineTo(x + Math.cos(an) * r, A.cy + Math.sin(an) * r); c.stroke(); }
        if (e < 0.08) for (let i = 0; i < 40; i++) A.p(x + rnd(-60, 60), A.cy, rnd(-300, 300), rnd(-500, -150), i % 2 ? '#8a6a3a' : '#ffd23a', 1.2, rnd(6, 12), 900);
        A.texto('GOLIAS', H * 0.85, 22, '#ffd23a', e);
      }
    },
    /* YAMAMOTO: Ryujin Jakka — muralha de fogo sobe e consome tudo */
    yamamoto(c, W, H, t, A) {
      const k = A.ease(A.fx(t, 0, 0.6)), alt = k * H * 0.9;
      for (let x = 0; x < W; x += 16) { const h = alt * (0.7 + 0.3 * Math.sin(x * 0.05 + t * 30)); c.fillStyle = '#ff1744'; c.fillRect(x, H - h, 16, h); c.fillStyle = '#ff6d00'; c.fillRect(x + 2, H - h * 0.8, 12, h * 0.8); c.fillStyle = '#ffd180'; c.fillRect(x + 5, H - h * 0.45, 6, h * 0.45); }
      for (let i = 0; i < 4; i++) A.p(rnd(0, W), H - alt, rnd(-30, 30), rnd(-300, -120), Math.random() < 0.5 ? '#ffd180' : '#ff6d00', 0.8, rnd(4, 8));
      if (t > 0.6) { A.flash('#ff6d00', (1 - A.fx(t, 0.6, 0.9)) * 0.5); A.texto('RYUJIN JAKKA', H * 0.2, 20, '#fff3c0', A.fx(t, 0.6, 0.7), '#5a0000'); }
    },
    /* ZELDRIS: asas de trevas se abrem, a marca do demônio queima em vermelho e o mundo é puxado pra ele */
    zeldris(c, W, H, t, A) {
      const x = A.cx, y = A.cy, k = A.ease(A.fx(t, 0, 0.5));
      A.flash('#05000a', 0.55 * k);
      for (const l of [-1, 1]) {
        c.fillStyle = '#12020a'; c.strokeStyle = '#7a0a1e'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y);
        for (let i = 0; i <= 6; i++) { const an = 0.35 - i * 0.3, r = A.R * 0.5 * k * (i % 2 ? 0.7 : 1); c.lineTo(x + l * Math.cos(an) * r, y + Math.sin(an) * r * 0.9); }
        c.closePath(); c.fill(); c.stroke();
      }
      const m = A.fx(t, 0.35, 0.6);
      if (m > 0) { A.brilho(x, y, A.R * 0.25, '#ff1744', m * 0.8); c.strokeStyle = '#ff3040'; c.lineWidth = 5; c.globalAlpha = m; c.beginPath(); c.arc(x, y, 22, 0, 6.28 * m); c.stroke(); c.beginPath(); c.moveTo(x - 14, y); c.lineTo(x + 14, y); c.moveTo(x, y - 14); c.lineTo(x, y + 14); c.stroke(); c.globalAlpha = 1; }
      if (t < 0.7) for (let i = 0; i < 3; i++) { const an = rnd(0, 7), r = A.R * 0.6; A.p(x + Math.cos(an) * r, y + Math.sin(an) * r, -Math.cos(an) * r * 1.4, -Math.sin(an) * r * 1.4, i % 2 ? '#ff1744' : '#3a0a16', 0.7, 5); }
      const e = A.fx(t, 0.65, 0.92);
      if (e > 0) { A.anel(x, y, A.ease(e) * A.R * 0.8, '#ff1744', 8, 1 - e); A.flash('#2a0010', (1 - e) * 0.6); A.texto('PIEDADE', H * 0.86, 22, '#ff8a80', A.fx(t, 0.65, 0.75), '#14000a'); }
    },
    /* ESTAROSSA: cortes de trevas em X atravessam a tela... e por trás das trevas, uma luz */
    estarossa(c, W, H, t, A) {
      const x = A.cx, y = A.cy;
      A.flash('#08040e', 0.6 * (1 - A.fx(t, 0.6, 0.85)));
      for (let i = 0; i < 3; i++) {
        const k = A.ease(A.fx(t, 0.08 + i * 0.12, 0.25 + i * 0.12)); if (k <= 0) continue;
        const an = [0.6, -0.6, 0][i], L = A.R * 0.9 * k;
        c.save(); c.translate(x, y); c.rotate(an); c.globalAlpha = 1 - A.fx(t, 0.55, 0.7);
        c.fillStyle = '#3a1a6a'; c.fillRect(-L / 2, -7, L, 14); c.fillStyle = '#c8a0ff'; c.fillRect(-L / 2, -2, L, 4); c.restore(); c.globalAlpha = 1;
      }
      const l = A.fx(t, 0.55, 0.85);
      if (l > 0) {
        A.brilho(x, y, A.R * 0.55 * A.ease(l), '#fff8d0', l);
        for (const s of [-1, 1]) for (let j = 0; j < 2; j++) { c.globalAlpha = l; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * A.R * (0.42 - j * 0.1) * l, y - A.R * (0.25 - j * 0.18)); c.lineTo(x + s * A.R * (0.3 - j * 0.08) * l, y + A.R * (0.02 + j * 0.08)); c.closePath(); c.fill(); }
        c.globalAlpha = 1; A.bola(x, y, 14 * l, '#ffd54f');
        A.texto('MISERICÓRDIA', H * 0.86, 20, '#e8d8ff', A.fx(t, 0.6, 0.72), '#1a0a2a');
      }
    },
    /* genérica (secreto sem cena própria): vórtice roxo */
    /* PETELGEUSE: mãos invisíveis saem do chão e se fecham em volta, o mundo fica roxo... e ele se dobra pra trás rindo */
    petelgeuse(c, W, H, t, A) {
      const x = A.cx, y = A.cy, k = A.ease(A.fx(t, 0, 0.6));
      A.flash('#0a0412', 0.6 * k);
      for (let i = 0; i < 8; i++) {
        const an = i * 0.785 + t * 0.6, r0 = A.R * 0.62, r1 = A.R * (0.62 - 0.46 * k);
        const x0 = x + Math.cos(an) * r0, y0 = y + Math.sin(an) * r0, x1 = x + Math.cos(an) * r1, y1 = y + Math.sin(an) * r1;
        c.globalAlpha = 0.85; c.strokeStyle = '#4a148c'; c.lineWidth = 9; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + Math.cos(an + 1.2) * 40, y0 + Math.sin(an + 1.2) * 40, x1, y1); c.stroke();
        c.strokeStyle = '#ce93d8'; c.lineWidth = 2; c.stroke();
        for (let d = -1; d <= 1; d++) A.bola(x1 + Math.cos(an + d * 0.5) * 10, y1 + Math.sin(an + d * 0.5) * 10, 4, '#7b1fa2', 0.9);
      }
      c.globalAlpha = 1;
      const e = A.fx(t, 0.62, 0.9);
      if (e > 0) { A.anel(x, y, A.ease(e) * A.R * 0.7, '#ce93d8', 6, 1 - e); A.brilho(x, y, A.R * 0.3, '#9c27b0', (1 - e) * 0.8); A.texto('PREGUIÇA!', H * 0.86, 22, '#e1bee7', A.fx(t, 0.62, 0.72), '#12001e'); }
      if (t < 0.7 && Math.random() < 0.7) A.p(x + rnd(-1, 1) * A.R * 0.5, y + A.R * 0.4, rnd(-10, 10), rnd(-120, -60), Math.random() < 0.5 ? '#4a148c' : '#ce93d8', 0.8, 4);
    },
    /* REINHARD: a espada do dragão sai da bainha, um corte dourado atravessa a tela e a fênix abre as asas */
    reinhard(c, W, H, t, A) {
      const x = A.cx, y = A.cy;
      A.flash('#100a00', 0.5 * (1 - A.fx(t, 0.55, 0.8)));
      const k = A.ease(A.fx(t, 0.05, 0.4));
      c.save(); c.translate(x, y); c.rotate(-0.5);
      c.fillStyle = '#ffd54f'; c.fillRect(-4, -6, 8, 12); c.fillStyle = '#5d4037'; c.fillRect(-3, 6, 6, 18);
      c.fillStyle = '#eceff1'; c.fillRect(-3, -6 - A.R * 0.45 * k, 6, A.R * 0.45 * k); c.fillStyle = '#ffffff'; c.fillRect(-1, -6 - A.R * 0.45 * k, 2, A.R * 0.45 * k);
      c.restore();
      const s = A.fx(t, 0.4, 0.55);
      if (s > 0) { c.globalAlpha = 1 - A.fx(t, 0.7, 0.9); c.fillStyle = '#ffca28'; c.fillRect(0, y - 10, W * A.ease(s), 20); c.fillStyle = '#ffffff'; c.fillRect(0, y - 3, W * A.ease(s), 6); c.globalAlpha = 1; }
      const f = A.fx(t, 0.55, 0.9);
      if (f > 0) {
        A.brilho(x, y, A.R * 0.5 * A.ease(f), '#ff8a65', f);
        for (const l of [-1, 1]) { c.globalAlpha = f; c.fillStyle = '#ffab40'; c.beginPath(); c.moveTo(x, y); for (let i = 0; i <= 5; i++) { const an = -0.2 - i * 0.3, r = A.R * 0.45 * A.ease(f) * (i % 2 ? 0.75 : 1); c.lineTo(x + l * Math.cos(an) * r, y + Math.sin(an) * r); } c.closePath(); c.fill(); }
        c.globalAlpha = 1; A.texto('O SANTO DA ESPADA', H * 0.86, 18, '#fff3c4', A.fx(t, 0.6, 0.72), '#3a1a00');
      }
      if (t > 0.5 && t < 0.85) for (let i = 0; i < 3; i++) A.p(rnd(0, W), y + rnd(-8, 8), rnd(-40, 40), rnd(-60, 20), i % 2 ? '#ffd54f' : '#ffffff', 0.6, 4);
    },
    _padrao(c, W, H, t, A) {
      for (let i = 0; i < 6; i++) { const an = t * 8 + i * 1.047, r = A.R * 0.35 * (1 - t); A.p(A.cx + Math.cos(an) * r, A.cy + Math.sin(an) * r, 0, 0, i % 2 ? '#c03cff' : '#ffffff', 0.5, 6); }
      A.brilho(A.cx, A.cy, A.R * 0.4 * t, '#c03cff', 0.7);
    },
  };
  AWL.CENAS_SECRETO = CENAS;
  /** toca a cena do secreto num canvas por cima de `pai`; chama aoFim no fim (ou ao tocar na tela) */
  AWL.animSecreto = (id, pai, aoFim) => {
    const cv = document.createElement('canvas'), W = cv.width = Math.min(window.innerWidth, 1400), H = cv.height = Math.min(window.innerHeight, 900);
    cv.className = 'anim-secreto'; pai.append(cv);
    const c = cv.getContext('2d'), A = ajudantes(c, W, H), cena = CENAS[id] || CENAS._padrao;
    let t0 = null, ult = null, acabou = false;
    const fim = () => { if (acabou) return; acabou = true; cv.remove(); aoFim && aoFim(); };
    cv.addEventListener('click', fim);
    AWL.som('suspense');
    let somou = false;
    const quadro = (agora) => {
      if (acabou) return;
      if (t0 == null) t0 = ult = agora;
      const dt = Math.min(0.05, (agora - ult) / 1000); ult = agora;
      const t = (agora - t0) / 1000 / DUR;
      if (t >= 1) { fim(); return; }
      if (!somou && t > 0.5) { somou = true; AWL.som('ko'); AWL.vibrar && AWL.vibrar(250); }
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, 0, W, H);
      try { cena(c, W, H, t, A); } catch (e) { fim(); return; }
      A.passo(dt);
      requestAnimationFrame(quadro);
    };
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    requestAnimationFrame(quadro);
  };
})(window.AWL);
