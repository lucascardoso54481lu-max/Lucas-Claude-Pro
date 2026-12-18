'use strict';
/* =====================================================================
 * especiais.js — os ESPECIAIS do Tower Defense (vistos de cima) e os
 * efeitos visuais dos ataques normais.
 *
 * Genéricos (Raro/Épico): rajada (reta), explosao (círculo), corte (cone)
 * Únicos (Lendário+), com cut-in:
 *   reta:    final_kamehameha, kamehameha, final_flash, getsuga, hiken, espada_ki
 *   círculo: rasengan, gura_gura, senbonzakura
 *   cone:    chidori, jet_gatling
 *   full:    kurohitsugi, susanoo   (o mapa inteiro, recarga longa)
 * Farms: bonus (dinheiro na hora)
 *
 * executar(td, u, alvo) cria efeitos em td.efeitos e agenda o dano.
 * Cada efeito: { tipo, t, dur, ... , passo?(e, dt, td) }.
 * ===================================================================== */
(function (AWL) {
  const U = AWL.util;
  const T = 16;
  const retratos = new Map();
  const retrato = (d) => { if (!retratos.has(d.id)) retratos.set(d.id, AWL.sprites.retrato(d, 64)); return retratos.get(d.id); };

  /* ---------------- pequenos ajudantes de desenho ---------------- */
  const circ = (c, x, y, r, cor, alfa = 1) => { c.globalAlpha = alfa; c.fillStyle = cor; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); c.globalAlpha = 1; };
  const anel = (c, x, y, r, cor, larg = 2, alfa = 1) => { c.globalAlpha = alfa; c.strokeStyle = cor; c.lineWidth = larg; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.stroke(); c.globalAlpha = 1; };
  function raio(c, x1, y1, x2, y2, cor, segs = 7, desvio = 6) { // relâmpago em zigue-zague
    c.strokeStyle = cor; c.beginPath(); c.moveTo(x1, y1);
    for (let i = 1; i < segs; i++) { const k = i / segs; c.lineTo(x1 + (x2 - x1) * k + U.alea(-desvio, desvio), y1 + (y2 - y1) * k + U.alea(-desvio, desvio)); }
    c.lineTo(x2, y2); c.stroke();
  }
  function feixe(c, x, y, ang, len, larg, cor, cor2, k) { // raio grosso (kamehameha etc.)
    c.save(); c.translate(x, y); c.rotate(ang);
    const w = larg * k;
    c.globalAlpha = 0.35; c.fillStyle = cor; c.fillRect(0, -w * 0.8, len, w * 1.6);
    c.globalAlpha = 1; c.fillStyle = cor; c.fillRect(0, -w / 2, len, w);
    c.fillStyle = cor2; c.fillRect(0, -w / 4, len, w / 2);
    for (let i = 0; i < 8; i++) { c.fillStyle = cor2; c.fillRect((Math.random() * len) | 0, (U.alea(-w / 2, w / 2)) | 0, 6, 1); }
    c.restore();
    circ(c, x, y, w * 0.9, cor); circ(c, x, y, w * 0.5, cor2);
  }

  /** dano numa forma agora */
  function danoForma(td, u, forma, dano, cor, extra) {
    forma.u = u; // unidades do chão não acertam voadores
    const alvos = td.naArea(forma);
    let i = 0;
    for (const e of alvos) { td.acertar(e, dano, cor, true); if (extra) extra(e); if (i++ < 6) for (let q = 0; q < 3; q++) td.particula(e.x, e.y - 6, U.alea(-45, 45), U.alea(-55, 5), q ? cor : '#ffffff', 0.3, 2); }
    return alvos.length;
  }
  const angulo = (u, alvo) => Math.atan2(alvo.y - 6 - (u.y - 8), alvo.x - u.x);


  /* =================================================================
   * 3 FASES (carga -> disparo -> impacto): ajudantes
   * ================================================================= */
  function hex(c) { c = String(c).replace('#', ''); if (c.length === 3) c = c.split('').map((x) => x + x).join(''); const n = parseInt(c, 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mistura(a, b, k) { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); }
  /** paleta de raio: [borda escura, cor, meio, claro] (o núcleo é sempre branco) */
  const paleta = (cor, meio) => [mistura(cor, '#000', 0.55), cor, meio || mistura(cor, '#fff', 0.45), mistura(cor, '#fff', 0.8)];
  const ordemDe = (u) => (AWL.RARIDADES[u.d.raridade] || { ordem: 0 }).ordem;
  /** elemento do especial: muda as partículas da carga e do impacto */
  function elemento(u) {
    const esp = u.d.especial, n = (esp.nome || '').toLowerCase();
    if (esp.tipo === 'godspeed') return 'raio';
    if (['shamak', 'preguica'].includes(esp.tipo)) return 'sombra';
    if (['icicle', 'puck', 'minya'].includes(esp.tipo)) return 'gelo';
    if (['sol_cruel', 'the_one'].includes(esp.tipo)) return 'fogo';
    if (['piedade', 'misericordia', 'assalto'].includes(esp.tipo)) return 'sombra';
    if (['hiken', 'bolo_breath', 'zanka', 'sol_nascente'].includes(esp.tipo) || /fogo|chama|jambe|meteoros|ardente/.test(n)) return 'fogo';
    if (esp.tipo === 'chidori' || /raikiri|raio/.test(n)) return 'raio';
    if (/hyorinmaru|some no mai|gelo/.test(n)) return 'gelo';
    if (['arise', 'monarca', 'corrupcao', 'kurohitsugi'].includes(esp.tipo) || /sombra/.test(n)) return 'sombra';
    if (esp.tipo === 'senbonzakura') return 'petala';
    if (u.d.estilo === 'espada' || u.d.estilo === 'perna') return 'lamina';
    if (u.d.estilo === 'ki') return 'ki';
    return 'forca';
  }
  /** IMPACTO: clarão, anéis, faíscas, fumaça, tremor (nivel 1 pequeno .. 3 enorme) */
  function impacto(td, x, y, r, cor, cor2, nivel = 1, el) {
    cor2 = cor2 || '#ffffff';
    td.efeitos.push({ tipo: 'impacto', x, y, r, cor, cor2, cor3: mistura(cor, '#000', 0.5), grande: nivel >= 3, t: 0, dur: 0.35 + nivel * 0.2 });
    const n = 4 + nivel * 6;
    for (let q = 0; q < n; q++) { const a = Math.random() * 6.28, v = U.alea(30, 50 + nivel * 35); td.particula(x, y, Math.cos(a) * v, Math.sin(a) * v - 20, U.escolher([cor, cor2, '#ffffff']), U.alea(0.25, 0.45 + nivel * 0.1), nivel >= 3 ? U.escolher([2, 3]) : 2, 80); }
    const fum = el === 'fogo' ? ['#ff6d00', '#ffab00', '#5d4037'] : el === 'gelo' ? ['#e1f5fe', '#b3e5fc', '#ffffff'] : el === 'sombra' ? ['#12072a', '#2a1a55', '#05000a'] : el === 'petala' ? ['#ff9ad5', '#ffe0f0', '#f48fb1'] : ['#546e7a', '#78909c', '#37474f'];
    for (let q = 0; q < nivel * 3; q++) td.particula(x + U.alea(-r * 0.4, r * 0.4), y + U.alea(-r * 0.3, r * 0.3), U.alea(-12, 12), U.alea(-30, -8), U.escolher(fum), U.alea(0.6, 1.1), nivel >= 2 ? 4 : 3, -12);
    td.tremor = Math.max(td.tremor, 2 + nivel * 4);
    if (nivel >= 2) td.flash = { cor: nivel >= 3 ? '#ffffff' : cor2, a: 0.12 + nivel * 0.12 };
  }
  /** CARGA: partículas puxadas pra dentro + do elemento */
  function passoCarga(e, dt, td) {
    const k = e.t / e.carga, hx = e.x + Math.cos(e.ang) * 6, hy = e.y + Math.sin(e.ang) * 6;
    if (Math.random() > 0.55 + k * 0.45) return;
    if (e.el === 'fogo') td.particula(e.x + U.alea(-7, 7), e.y + 12, U.alea(-6, 6), U.alea(-60, -30), U.escolher(['#ff6d00', '#ffab00', '#fff59d']), 0.4, 2, -20);
    else if (e.el === 'gelo') td.particula(e.x + U.alea(-14, 14), e.y - 12, U.alea(-5, 5), U.alea(10, 30), U.escolher(['#ffffff', '#b3e5fc']), 0.5, 1, 0);
    else if (e.el === 'sombra') td.particula(e.x + U.alea(-9, 9), e.y + 12, U.alea(-8, 8), U.alea(-45, -15), U.escolher(['#12072a', '#2a1a55', e.cor]), 0.55, 3, -15);
    else if (e.el === 'petala') td.particula(e.x + U.alea(-12, 12), e.y + U.alea(-10, 10), U.alea(-20, 20), U.alea(-20, 5), U.escolher(['#ff9ad5', '#ffe0f0']), 0.5, 1, 10);
    else if (e.el === 'forca' || e.el === 'lamina') td.particula(e.x + U.alea(-10, 10), e.y + 13, U.alea(-25, 25), U.alea(-25, -5), U.escolher(['#a1887f', '#d7ccc8', e.cor]), 0.35, 2, 60);
    const a = Math.random() * 6.28, d = U.alea(14, 26), ox = e.esfera ? hx : e.x, oy = e.esfera ? hy : e.y;
    td.particula(ox + Math.cos(a) * d, oy + Math.sin(a) * d, -Math.cos(a) * d * 3.2, -Math.sin(a) * d * 3.2, Math.random() < 0.5 ? e.cor : e.cor2, 0.28, 2, 0);
  }
  /** raio carregado (Kamehameha, Final Flash, Final Kamehameha): carga -> raio até o último inimigo da linha -> explosão no fim */
  function raioGrande(td, u, alvo, dano, o) {
    const ang = alvo ? angulo(u, alvo) : (u.lado < 0 ? Math.PI : 0), P = o.pal, larg = o.larg, CARGA = o.carga, FIM = o.fim;
    const mx = u.x + Math.cos(ang) * 7, my = u.y - 8 + Math.sin(ang) * 7, cx = Math.cos(ang), cy = Math.sin(ang);
    // comprimento: pelo menos 3x o alcance e até o último inimigo na linha, sem passar da borda do mapa
    let fundo = 0;
    for (const e of td.inimigos) { if (e.morto) continue; const dx = e.x - mx, dy = e.y - 6 - my, p = dx * cx + dy * cy; if (p > 0 && p < 560 && Math.abs(dx * cy - dy * cx) <= larg / 2 + 6) fundo = Math.max(fundo, p); }
    let len = Math.max(u.a.alcance * T * 3, fundo + 16);
    if (cx > 0.01) len = Math.min(len, (td.M.W - mx) / cx); else if (cx < -0.01) len = Math.min(len, -mx / cx);
    if (cy > 0.01) len = Math.min(len, (td.M.H - my) / cy); else if (cy < -0.01) len = Math.min(len, -my / cy);
    len = Math.max(40, len - 4);
    const ex = mx + cx * len, ey = my + cy * len;
    u.anim = 'especial'; u.animT = FIM + 0.1;
    td.escuro = 0.45;
    td.efeitos.push({ tipo: 'finalKame', t: 0, x: mx, y: my, ang, len, larg, ex, ey, pal: P, carga: CARGA, dur: FIM + 0.7, fimRaio: FIM, escurece: true,
      passo(e, dt, td2) {
        if (e.t < e.carga) { for (let i = 0; i < 2; i++) { const a = Math.random() * 7, d = U.alea(18, 30); td2.particula(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, -Math.cos(a) * d * 2.6, -Math.sin(a) * d * 2.6, Math.random() < 0.5 ? P[2] : P[1], 0.32, 2, 0); } }
        else if (e.t < e.fimRaio) { const p = Math.random() * e.len; td2.particula(e.x + Math.cos(e.ang) * p, e.y + Math.sin(e.ang) * p + U.alea(-e.larg / 2, e.larg / 2), U.alea(-30, 30), U.alea(-40, 10), U.escolher(['#ffffff', P[3], P[2]]), 0.3, 1, 30); }
      } });
    td.agendar(0.3, () => AWL.som('vento'));
    td.agendar(CARGA, () => { AWL.som('especial'); AWL.vibrar(250); td.flash = { cor: P[3], a: 0.55 }; td.tremor = 10; });
    for (let i = 0; i < 4; i++) td.agendar(CARGA + 0.1 + i * ((FIM - CARGA - 0.2) / 4), () => { danoForma(td, u, { tipo: 'reta', x: mx, y: my, ang, len, larg }, dano * 0.7 / 4, P[1]); td.tremor = Math.max(td.tremor, 7); });
    td.agendar(CARGA + 0.12, () => td.efeitos.push({ tipo: 'impacto', t: 0, x: ex, y: ey, r: larg * 1.1, cor: P[1], cor2: P[2], cor3: P[0], dur: 0.6 }));
    td.agendar(FIM - 0.05, () => { // explosão final grande
      td.efeitos.push({ tipo: 'impacto', t: 0, x: ex, y: ey, r: o.rExp, cor: P[1], cor2: P[2], cor3: P[0], dur: 1.0, grande: true });
      danoForma(td, u, { tipo: 'reta', x: mx, y: my, ang, len, larg }, dano * 0.1, P[2]);
      danoForma(td, u, { tipo: 'circulo', x: ex, y: ey, r: o.rExp * 0.9 }, dano * 0.2, P[2]);
      for (let q = 0; q < 26; q++) { const a = Math.random() * 7, v = U.alea(40, 130); td.particula(ex, ey, Math.cos(a) * v, Math.sin(a) * v - 30, U.escolher(['#ffffff', P[2], P[1], P[0]]), U.alea(0.4, 0.8), U.escolher([2, 3]), 60); }
      for (let q = 0; q < 14; q++) td.particula(ex + U.alea(-20, 20), ey + U.alea(-10, 10), U.alea(-15, 15), U.alea(-35, -10), U.escolher(['#546e7a', '#78909c', '#37474f']), U.alea(0.8, 1.3), 4, -15);
      td.tremor = 20; td.flash = { cor: '#ffffff', a: 0.7 }; AWL.som('ko'); AWL.vibrar(450);
      td.numero(u.x, u.y - 34, o.grito, P[2], true);
    });
  }
  const PROPRIA = ['final_kamehameha', 'kamehameha', 'final_flash', 'meteoro', 'bonus', 'joias']; // já têm a própria carga

  const E = AWL.especiais = {
    /* =================================================================
     * executar
     * ================================================================= */
    /* =================================================================
     * executar: CARGA (pose + energia se juntando) e depois o disparo
     * ================================================================= */
    executar(td, u, alvo) {
      const esp = u.d.especial;
      if (PROPRIA.includes(esp.tipo)) return E.disparar(td, u, alvo);
      const ordem = ordemDe(u), C = [0.35, 0.4, 0.5, 0.65, 0.8, 0.85, 0.9][ordem] || 0.6;
      const el = elemento(u), cor = esp.cor || '#fff', cor2 = esp.cor2 || mistura(cor, '#fff', 0.6);
      const esfera = esp.tipo === 'rasengan' ? 'espiral' : esp.tipo === 'chidori' ? 'raio' : (u.d.estilo === 'ki' || u.d.estilo === 'tiro') ? 'bola' : null;
      td.efeitos.push({ tipo: 'carga', u, x: u.x, y: u.y - 8, cor, cor2, el, esfera, carga: C, dur: C, t: 0, escurece: ordem >= 3, ang: alvo ? angulo(u, alvo) : (u.lado < 0 ? Math.PI : 0), passo: passoCarga });
      if (ordem >= 3) td.escuro = Math.max(td.escuro, 0.3);
      u.anim = 'especial'; u.animT = C + 0.5;
      AWL.som('vento');
      td.agendar(C, () => {
        if (!td.unidades.includes(u)) return; // vendida durante a carga
        let a = alvo;
        if (a && a.morto) { const vivos = td.noAlcance(u, 1.7).filter((e) => !e.morto); a = (vivos.length && (td.escolherAlvo(u, vivos) || vivos[0])) || { x: a.x, y: a.y, morto: true }; }
        E.disparar(td, u, a);
      });
    },

    /* =================================================================
     * disparar (depois da carga)
     * ================================================================= */
    disparar(td, u, alvo) {
      const esp = u.d.especial, dano = u.a.dano * esp.poder, cor = esp.cor || '#fff', cor2 = esp.cor2 || '#fff';
      const ox = u.x, oy = u.y - 8;
      const ang = alvo ? angulo(u, alvo) : 0;
      const alc = u.a.alcance * T;
      const push = (ef) => { ef.t = 0; td.efeitos.push(ef); return ef; };
      const ar = AWL.acertaAr(u.a.tipo);
      switch (esp.tipo) {
        /* ---------- genéricos ---------- */
        case 'rajada': {
          const len = alc * 2.2, P = paleta(cor), ex = ox + Math.cos(ang) * len, ey = oy + Math.sin(ang) * len;
          push({ tipo: 'raioHD', x: ox + Math.cos(ang) * 6, y: oy + Math.sin(ang) * 6, ang, len, larg: 12, pal: P, ex, ey, carga: 0, fimRaio: 0.6, dur: 0.6, espiral: u.d.id === 'piccolo' });
          AWL.som('raio');
          td.agendar(0.06, () => { danoForma(td, u, { tipo: 'reta', x: ox, y: oy, ang, len, larg: 14 }, dano, cor); td.tremor = Math.max(td.tremor, 4); });
          td.agendar(0.1, () => impacto(td, ex, ey, 16, cor, P[3], ordemDe(u) >= 3 ? 2 : 1, elemento(u)));
          break;
        }
        case 'explosao': {
          const r = (esp.raio || 2) * T, ax = alvo.x, ay = alvo.y - 4, el = elemento(u), nv = ordemDe(u) >= 3 ? 2 : 1;
          const forma = u.d.estilo === 'ninja' ? 'shuriken' : u.d.estilo === 'briga' ? 'punho' : 'bola';
          const chuva = /chuva/i.test(esp.nome || '');
          if (chuva) { // vários projéteis caem do céu na área
            for (let i = 0; i < 6; i++) { const px = ax + U.alea(-r * 0.7, r * 0.7), py = ay + U.alea(-r * 0.5, r * 0.5), d = i * 0.06; td.agendar(d, () => push({ tipo: 'projetil', x: px + 30, y: py - 110, ax: px, ay: py, cor, cor2, dur: 0.3, tam: forma === 'shuriken' ? 4 : 5, rastro: true, forma })); td.agendar(d + 0.3, () => { push({ tipo: 'explosao', x: px, y: py, r: r * 0.45, cor, dur: 0.4 }); for (let k = 0; k < 5; k++) td.particula(px, py, U.alea(-60, 60), U.alea(-70, 10), k % 2 ? cor : '#fff', 0.35, 2); }); }
          } else push({ tipo: 'projetil', x: ox, y: oy, ax, ay, cor, cor2, dur: 0.25, tam: 4 + nv, rastro: true, forma });
          td.agendar(chuva ? 0.45 : 0.25, () => {
            push({ tipo: 'explosao', x: ax, y: ay, r, cor, dur: 0.5 });
            impacto(td, ax, ay, r * 0.8, cor, esp.cor2, nv, el);
            danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor);
            AWL.som('soco3');
          });
          break;
        }
        case 'corte': {
          const meia = (esp.angulo || 110) * Math.PI / 360, r = alc * 1.6;
          const forte = ordemDe(u) >= 3;
          push({ tipo: 'corte', x: ox, y: oy, ang, meia, r, cor, cor2: esp.cor2 || '#ffffff', dur: forte ? 0.5 : 0.4 });
          if (forte) td.agendar(0.12, () => push({ tipo: 'corte', x: ox, y: oy, ang: ang + 0.15, meia, r: r * 0.9, cor: esp.cor2 || '#ffffff', cor2: cor, dur: 0.4, volta: true }));
          td.agendar(0.08, () => {
            let n = 0;
            danoForma(td, u, { tipo: 'cone', x: ox, y: oy, ang, meia, r }, dano, cor, (e) => { if (n++ < 5) push({ tipo: 'talho', x: e.x, y: e.y - 7, cor, dur: 0.35, duplo: forte, a: U.alea(-0.4, 0.4) }); });
            td.tremor = Math.max(td.tremor, forte ? 6 : 3); AWL.som('vento');
            if (forte && alvo) impacto(td, alvo.x, alvo.y - 6, 18, cor, esp.cor2, 2, elemento(u));
          });
          break;
        }
        /* ---------- reta ---------- */
        case 'kamehameha':
          raioGrande(td, u, alvo, dano, { pal: ['#0d47a1', '#29b6f6', '#81d4fa', '#e1f5fe'], larg: 22, carga: 0.8, fim: 2.0, rExp: 50, grito: 'KAMEHAMEHA!' });
          break;
        case 'final_flash':
          raioGrande(td, u, alvo, dano, { pal: ['#e65100', '#ffca28', '#fff176', '#fffde7'], larg: 40, carga: 0.9, fim: 2.1, rExp: 62, grito: 'FINAL FLASH!' });
          break;
        case 'final_kamehameha': // Vegetto: energia azul e dourada, raio enorme e explosão grande no fim
          raioGrande(td, u, alvo, dano, { pal: ['#0d47a1', '#29b6f6', '#ffd54f', '#e1f5fe'], larg: 30, carga: 0.9, fim: 2.3, rExp: 70, grito: 'FINAL KAMEHAMEHA!' });
          break;
        case 'espada_ki': {
          const len = 300;
          push({ tipo: 'espadaKi', x: ox, y: oy, ang, len, cor, cor2, dur: 1.1 });
          for (let i = 0; i < 2; i++) td.agendar(0.35 + i * 0.35, () => { danoForma(td, u, { tipo: 'reta', x: ox, y: oy, ang, len, larg: 26 }, dano / 2, cor); td.tremor = 8; AWL.som('vento'); });
          td.agendar(0.35, () => { td.flash = { cor: '#bbdefb', a: 0.35 }; AWL.vibrar(150); });
          break;
        }
        case 'getsuga': case 'hiken': {
          const vel = esp.tipo === 'getsuga' ? 420 : 340, larg = esp.tipo === 'getsuga' ? 24 : 20;
          push({ tipo: esp.tipo, x: ox, y: oy, ang, vel, larg, cor, cor2, dur: 1.4, acertou: new Set(),
            passo(e, dt, td2) {
              const d = e.t * e.vel, px = e.x + Math.cos(e.ang) * d, py = e.y + Math.sin(e.ang) * d;
              e.px = px; e.py = py;
              for (const x of td2.inimigos) if (!x.morto && (ar || !x.voa) && !e.acertou.has(x) && (x.x - px) ** 2 + (x.y - 6 - py) ** 2 <= (e.larg / 2 + 6) ** 2) {
                e.acertou.add(x); td2.acertar(x, dano, cor, true); td2.tremor = Math.max(td2.tremor, 4);
                if (e.acertou.size <= 4) impacto(td2, x.x, x.y - 6, 14, esp.tipo === 'getsuga' ? cor2 : '#ff6d00', esp.tipo === 'getsuga' ? '#ffffff' : '#ffe082', 1, esp.tipo === 'hiken' ? 'fogo' : null);
              }
              if (esp.tipo === 'hiken' && td2.t % 2 === 0) td2.particula(px + U.alea(-6, 6), py + U.alea(-6, 6), U.alea(-20, 20), U.alea(-50, -10), U.escolher(['#ff6d00', '#ffab00', '#ffd54f']), 0.4, 2, -20);
            } });
          AWL.som('especial');
          break;
        }
        /* ---------- círculo ---------- */
        case 'rasengan': {
          const r = (esp.raio || 2.2) * T, ax = alvo.x, ay = alvo.y - 4;
          push({ tipo: 'esfera', x: ox, y: oy, ax, ay, cor, cor2, dur: 0.3, tam: 8, rastro: true });
          td.agendar(0.3, () => {
            push({ tipo: 'espiral', x: ax, y: ay, r, cor, cor2, dur: 0.9 });
            impacto(td, ax, ay, r * 0.7, cor, cor2, 2);
            danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor, (e) => { if (!e.chefe) e.dist = Math.max(0, e.dist - 12); });
            td.tremor = 8; td.flash = { cor: cor2, a: 0.3 }; AWL.som('soco3'); AWL.vibrar(150);
          });
          break;
        }
        case 'gura_gura': {
          const r = (esp.raio || 4) * T, ax = alvo.x, ay = alvo.y - 6;
          const vidro = u.d.id === 'barba_branca';
          push({ tipo: 'rachadura', x: ax, y: ay, r, cor, cor2, dur: 1.3, vidro, linhas: Array.from({ length: vidro ? 11 : 9 }, (_, i) => i * 0.57 + U.alea(0, 0.4)) });
          td.agendar(0.2, () => {
            impacto(td, ax, ay, r * 0.5, vidro ? '#ffffff' : cor, cor2, 3);
            danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor, (e) => { e.lento = 2; });
            td.tremor = 14; td.flash = { cor: '#ffffff', a: 0.35 }; AWL.som('ko'); AWL.vibrar(300);
          });
          break;
        }
        case 'senbonzakura': {
          const r = (esp.raio || 3) * T, ax = alvo.x, ay = alvo.y - 6;
          push({ tipo: 'petalas', x: ax, y: ay, r, cor, cor2, dur: 2.4, ps: Array.from({ length: 60 }, () => ({ a: U.alea(0, 7), d: U.alea(0.2, 1), v: U.alea(2, 5) })) });
          for (let i = 0; i < 6; i++) td.agendar(0.2 + i * 0.35, () => { danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano / 6, cor); AWL.som('vento'); });
          td.agendar(2.1, () => impacto(td, ax, ay, r * 0.8, cor, cor2, 2, 'petala'));
          break;
        }
        /* ---------- cone ---------- */
        case 'chidori': {
          const meia = (esp.angulo || 80) * Math.PI / 360, r = alc * 1.9;
          push({ tipo: 'chidori', x: ox, y: oy, ang, meia, r, cor, cor2, dur: 0.7 });
          td.agendar(0.15, () => { let n = 0; danoForma(td, u, { tipo: 'cone', x: ox, y: oy, ang, meia, r }, dano, cor, (e) => { e.lento = 1.5; if (n++ < 4) impacto(td, e.x, e.y - 6, 12, cor, '#ffffff', 1, 'raio'); }); td.tremor = 7; td.flash = { cor: '#b3e5fc', a: 0.45 }; AWL.som('raio'); AWL.vibrar(120); });
          break;
        }
        case 'jet_gatling': {
          const meia = (esp.angulo || 70) * Math.PI / 360, r = alc * 1.8;
          push({ tipo: 'gatling', x: ox, y: oy, ang, meia, r, cor, cor2, dur: 1.3 });
          for (let i = 0; i < 8; i++) td.agendar(0.1 + i * 0.13, () => { let n = 0; danoForma(td, u, { tipo: 'cone', x: ox, y: oy, ang, meia, r }, dano / 8, cor, (e) => { if (n++ < 2) push({ tipo: 'explosao', x: e.x + U.alea(-4, 4), y: e.y - 6 + U.alea(-4, 4), r: 7, cor: '#ffffff', dur: 0.2 }); }); td.tremor = Math.max(td.tremor, 3); AWL.som('soco'); });
          td.agendar(1.15, () => { if (alvo) impacto(td, alvo.x, alvo.y - 6, 18, '#f0bf96', '#ffffff', 2); });
          break;
        }
        /* ---------- full (mapa inteiro) ---------- */
        case 'kurohitsugi': {
          const alvos = td.noAlcance(u, 1.7); // full: todos dentro do alcance do especial
          push({ tipo: 'kurohitsugi', alvos, cor, cor2, dur: 1.6, escurece: true });
          td.escuro = 0.7;
          td.agendar(1.0, () => { let n = 0; for (const e of alvos) { td.acertar(e, dano, cor2, true); if (n++ < 6) impacto(td, e.x, e.y - 8, 14, cor2, '#12001f', 1, 'sombra'); } td.tremor = 10; td.flash = { cor: '#4a148c', a: 0.5 }; AWL.som('ko'); AWL.vibrar(250); });
          break;
        }
        case 'susanoo': {
          const alvos = td.noAlcance(u, 1.7); // full: todos dentro do alcance do especial
          push({ tipo: 'susanoo', x: ox, y: oy, alvos, cor, cor2, dur: 1.9, escurece: true });
          td.escuro = 0.55;
          td.agendar(1.15, () => { let n = 0; for (const e of alvos) { td.acertar(e, dano, cor2, true); if (n++ < 6) impacto(td, e.x, e.y - 8, 14, cor, cor2, 1); } td.tremor = 10; td.flash = { cor: cor, a: 0.45 }; AWL.som('especial'); AWL.vibrar(250); });
          break;
        }
        case 'meteoro': { // Broly: esfera verde gigante cai no meio do mapa e explode tudo
          const ax = u.x, ay = u.y - 8, raio = alc * 1.7; // cai em cima do Broly e explode todo o alcance
          push({ tipo: 'meteoro', x: ox, y: oy, ax, ay: ay - 40, raio, cor, cor2, dur: 2.4, escurece: true });
          td.escuro = 0.6; AWL.som('carga');
          td.agendar(0.5, () => { AWL.som('especial'); td.tremor = 6; });
          td.agendar(1.3, () => {
            for (const e of td.noAlcance(u, 1.7)) td.acertar(e, dano, cor, true);
            impacto(td, ax, ay, 60, cor, cor2, 3);
            td.tremor = 22; td.flash = { cor: cor2, a: 0.55 }; AWL.som('ko'); AWL.vibrar(500);
            for (let k = 0; k < 80; k++) td.particula(ax, ay, U.alea(-260, 260), U.alea(-220, 120), k % 3 ? cor : cor2, 1.0, 3);
          });
          break;
        }
        case 'arise': { // Sung Jin-Woo: sombras saem do chão perto dos inimigos e atacam por alguns segundos
          const r = (esp.raio || 1.4) * T, perto = td.noAlcance(u, 1.5).slice(0, 5);
          const pts = perto.map((e) => ({ x: e.x, y: e.y }));
          const b0 = alvo ? { x: alvo.x, y: alvo.y } : { x: ox + 20, y: oy };
          while (pts.length < 5) { const p = pts.length ? pts[pts.length % Math.max(1, perto.length)] : b0; pts.push({ x: p.x + td.ra(-22, 22), y: p.y + td.ra(-12, 12) }); }
          push({ tipo: 'sombras', pts, r, cor, cor2, dur: 2.6 });
          td.numero(u.x, u.y - 34, 'ARISE!', cor2, true); td.flash = { cor: '#1a0b3d', a: 0.35 }; AWL.som('especial'); AWL.vibrar(120);
          td.agendar(0.45, () => { for (const p of pts.slice(0, 5)) impacto(td, p.x, p.y, 12, cor, cor2, 1, 'sombra'); });
          for (let i = 0; i < 4; i++) td.agendar(0.5 + i * 0.5, () => { for (const p of pts) danoForma(td, u, { tipo: 'circulo', x: p.x, y: p.y, r }, dano / 10, cor); td.tremor = Math.max(td.tremor, 3); AWL.som('vento'); });
          break;
        }
        case 'monarca': { // Sung Jin-Woo WARLORD: o exército de sombras ataca o mapa inteiro
          push({ tipo: 'monarca', x: ox, y: oy, cor, cor2, dur: 2.8, escurece: true, soldados: Array.from({ length: 28 }, () => ({ x: U.alea(10, td.M.W - 10), y: U.alea(40, td.M.H - 40), d: U.alea(0, 0.7) })) });
          td.escuro = 0.78; AWL.som('suspense'); AWL.vibrar(200);
          td.numero(240, 64, 'DOMÍNIO DO MONARCA', cor2, true);
          for (let i = 0; i < 3; i++) td.agendar(1.0 + i * 0.45, () => { for (const e of td.inimigos) if (!e.morto) td.acertar(e, dano / 3, cor2, true); td.tremor = 12; td.flash = { cor: '#3d1a78', a: 0.4 }; AWL.som('ko'); });
          // as 4 sombras atacam juntas e as passivas dobram enquanto durar
          td.monarca = 2.8; td.buffsSujos = true;
          for (let i = 0; i < 3; i++) td.agendar(0.8 + i * 0.45, () => {
            for (const v of td.sombrasDe(u)) {
              if (v.surgir > 0) continue;
              const vivos = td.inimigos.filter((e) => !e.morto && (AWL.acertaAr(v.a.tipo) || !e.voa));
              const alvo = td.escolherAlvo(v, td.noAlcance(v, 1.5)) || td.escolherAlvo({ alvo: 'primeiro' }, vivos);
              if (alvo) td.atacar(v, alvo);
            }
          });
          break;
        }
        /* ---------- SECRETOS do Legend Stage ---------- */
        case 'ossos': { // Kaguya: ossos atravessam tudo em linha e deixam lento
          const vel = 380, larg = 18;
          push({ tipo: 'ossos', x: ox, y: oy, ang, vel, larg, cor, cor2, dur: 1.4, acertou: new Set(),
            passo(e, dt, td2) {
              const d = e.t * e.vel, px = e.x + Math.cos(e.ang) * d, py = e.y + Math.sin(e.ang) * d;
              e.px = px; e.py = py;
              for (const x of td2.inimigos) if (!x.morto && (ar || !x.voa) && !e.acertou.has(x) && (x.x - px) ** 2 + (x.y - 6 - py) ** 2 <= (e.larg / 2 + 6) ** 2) {
                e.acertou.add(x); td2.acertar(x, dano, cor2, true); x.lento = Math.max(x.lento, 4);
                for (let k = 0; k < 6; k++) td2.particula(x.x, x.y - 6, U.alea(-50, 50), U.alea(-50, 20), k % 2 ? cor : '#9e9e9e', 0.5, 2);
              }
            } });
          td.numero(u.x, u.y - 30, 'LENTO!', cor2, true); AWL.som('especial');
          break;
        }
        case 'bolo_breath': { // Kaido: sopro de fogo gigante em cone
          const meia = (esp.angulo || 80) * Math.PI / 360, r = alc * 2.0;
          push({ tipo: 'sopro', x: ox, y: oy, ang, meia, r, cor, cor2, dur: 1.5 });
          AWL.som('carga');
          for (let i = 0; i < 5; i++) td.agendar(0.25 + i * 0.22, () => { danoForma(td, u, { tipo: 'cone', x: ox, y: oy, ang, meia, r }, dano / 5, cor); td.tremor = Math.max(td.tremor, 6); AWL.som('soco3'); });
          td.agendar(0.3, () => { td.flash = { cor: '#ff6d00', a: 0.35 }; AWL.vibrar(200); });
          break;
        }
        case 'zanka': { // Yamamoto: Bankai que queima o mapa inteiro
          push({ tipo: 'zanka', x: ox, y: oy, cor, cor2, dur: 2.6, escurece: true, chamas: Array.from({ length: 70 }, () => ({ x: U.alea(0, td.M.W), y: U.alea(20, td.M.H), d: U.alea(0, 0.8), h: U.alea(6, 16) })) });
          td.escuro = 0.6; AWL.som('suspense');
          td.numero(240, 64, 'ZANKA NO TACHI', cor2, true);
          for (let i = 0; i < 4; i++) td.agendar(0.8 + i * 0.4, () => { for (const e of td.inimigos) if (!e.morto) td.acertar(e, dano / 4, cor, true); td.tremor = 9; td.flash = { cor: '#ff3d00', a: 0.35 }; AWL.som('soco3'); });
          AWL.vibrar(300);
          break;
        }
        case 'portal': { // Janemba: manda os inimigos da área de volta ao começo do caminho
          const r = (esp.raio || 2.6) * T, ax = alvo.x, ay = alvo.y - 4;
          push({ tipo: 'portal', x: ax, y: ay, r, cor, cor2, dur: 1.3 });
          AWL.som('carga');
          td.agendar(0.45, () => {
            danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor, (e) => {
              if (e.morto) return;
              for (let k = 0; k < 8; k++) td.particula(e.x, e.y - 6, U.alea(-40, 40), U.alea(-60, 10), k % 2 ? cor : cor2, 0.5, 2);
              e.dist = e.chefe ? e.dist * 0.4 : 0; td.posicionar(e); e.piscar = 0.3; // chefe volta boa parte do caminho
              push({ tipo: 'portal', x: e.x, y: e.y - 4, r: 10, cor, cor2, dur: 0.6 });
            });
            impacto(td, ax, ay, r * 0.5, cor, cor2, 2);
            td.flash = { cor: cor, a: 0.3 }; AWL.som('especial'); AWL.vibrar(150);
          });
          break;
        }
        case 'golias': { // Thomas Andre: soco no chão — dano e empurra os inimigos para trás
          const r = (esp.raio || 2.8) * T, ax = alvo.x, ay = alvo.y - 2;
          push({ tipo: 'esfera', x: ox, y: oy, ax, ay, cor, cor2, dur: 0.25, tam: 7 });
          td.agendar(0.25, () => {
            push({ tipo: 'rachadura', x: ax, y: ay, r, cor, cor2, dur: 0.9, linhas: Array.from({ length: 9 }, (_, i) => i * 0.7 + U.alea(-0.2, 0.2)) });
            danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor, (e) => { if (e.morto) return; e.dist = Math.max(0, e.dist - (e.chefe ? 2 : 4.5) * T); td.posicionar(e); e.lento = Math.max(e.lento, 1); });
            impacto(td, ax, ay, r * 0.6, cor, cor2, 3);
            td.tremor = 14; td.flash = { cor: cor2, a: 0.35 }; AWL.som('soco3'); AWL.vibrar(220);
          });
          break;
        }
        case 'corrupcao': { // A Sombra: o mapa escurece, todos levam dano e passam a levar MAIS dano por alguns segundos
          push({ tipo: 'corrupcao', x: ox, y: oy, cor, cor2, dur: esp.duracao || 7, rachas: Array.from({ length: 18 }, () => ({ x: U.alea(0, td.M.W), y: U.alea(20, td.M.H - 12), a: U.alea(0, 6.28), l: U.alea(10, 34) })) });
          td.escuro = 0.7; AWL.som('suspense'); AWL.vibrar(250);
          td.numero(240, 64, 'CORRUPÇÃO TEMPORAL', cor2, true);
          td.agendar(0.9, () => {
            td.corrupcao = { t: esp.duracao || 7, vuln: esp.vulneravel || 0.35 };
            for (const e of td.inimigos) if (!e.morto) td.acertar(e, dano, cor2, true);
            td.tremor = 14; td.flash = { cor: '#2a0040', a: 0.5 }; AWL.som('ko');
          });
          break;
        }
        case 'despertar': { // Velho Kaioshin: desperta o potencial de TODAS as unidades por alguns segundos
          td.despertar = { t: esp.duracao || 8, poder: esp.poder || 0.25 };
          td.buffsSujos = true;
          push({ tipo: 'despertar', x: ox, y: oy, cor, cor2, dur: 1.4 });
          for (const v of td.unidades) if (!v.d.farm) for (let k = 0; k < 6; k++) td.particula(v.x + U.alea(-5, 5), v.y, U.alea(-15, 15), U.alea(-80, -40), k % 2 ? cor : cor2, 0.8, 2, -30);
          td.flash = { cor: cor2, a: 0.35 }; AWL.som('especial'); AWL.vibrar(150);
          td.numero(240, 60, 'POTENCIAL DESPERTADO! +' + Math.round((esp.poder || 0.25) * 100) + '% DANO', cor, true);
          break;
        }
        /* ---------- JOJO: mecânicas novas (time stop, bleed, stun, backward, cura da base, bombas) ---------- */
        case 'freeze': { // Koichi: 3 Freeze — esmaga no chão (dano) e ATORDOA (stun)
          const r = (esp.raio || 1.8) * T, ax = alvo.x, ay = alvo.y - 2, dur = esp.duracao || 2;
          push({ tipo: 'esfera', x: ox, y: oy, ax, ay, cor, cor2, dur: 0.2, tam: 4 });
          td.agendar(0.2, () => {
            push({ tipo: 'rachadura', x: ax, y: ay, r, cor, cor2, dur: 0.7, linhas: Array.from({ length: 6 }, (_, i) => i * 1.05) });
            danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor, (e) => { if (!e.morto) e.atordoado = Math.max(e.atordoado || 0, e.chefe ? dur * 0.35 : dur); });
            td.numero(ax, ay - 22, 'S-H-A-A!', cor, true); td.tremor = Math.max(td.tremor, 5); AWL.som('soco3');
          });
          break;
        }
        case 'pistols': { // Mista: 6 balas, cada uma num inimigo diferente (desviadas pelos Sex Pistols)
          const vivos = td.noAlcance(u, 1.6).filter((e) => !e.morto).sort((a, b) => td.progresso(b) - td.progresso(a)).slice(0, 6);
          vivos.forEach((e, i) => {
            td.agendar(i * 0.08, () => { push({ tipo: 'projetil', x: ox, y: oy, ax: e.x, ay: e.y - 6, cor, cor2, dur: 0.14, tam: 2, rastro: true }); AWL.som('defesa'); });
            td.agendar(i * 0.08 + 0.14, () => { if (!e.morto) { td.acertar(e, dano, cor, true); for (let k = 0; k < 4; k++) td.particula(e.x, e.y - 6, U.alea(-40, 40), U.alea(-50, 0), k % 2 ? cor : '#fff', 0.3, 2); } });
          });
          td.numero(ox, oy - 24, 'NUMBER 5!', cor, true);
          break;
        }
        case 'sangria': { // Polnareff: estocadas em cone + BLEED (sangra por alguns segundos)
          const meia = (esp.angulo || 110) * Math.PI / 360, r = alc * 1.5, seg = esp.duracao || 5;
          push({ tipo: 'corte', x: ox, y: oy, ang, meia, r, cor, cor2, dur: 0.35 });
          td.agendar(0.1, () => push({ tipo: 'corte', x: ox, y: oy, ang: ang - 0.2, meia: meia * 0.8, r: r * 0.92, cor: cor2, cor2: cor, dur: 0.3, volta: true }));
          td.agendar(0.08, () => {
            let n = 0;
            danoForma(td, u, { tipo: 'cone', x: ox, y: oy, ang, meia, r }, dano * 0.6, cor, (e) => {
              if (e.morto) return;
              e.sangra = { t: seg, dps: u.a.dano * 0.9 * (e.chefe ? 1.5 : 1), acc: 0, fonte: u };
              if (n++ < 6) push({ tipo: 'talho', x: e.x, y: e.y - 7, cor: cor2, dur: 0.4, duplo: true, a: U.alea(-0.4, 0.4) });
            });
            AWL.som('vento');
          });
          break;
        }
        case 'the_hand': { // Okuyasu: apaga o espaço — dano em linha e PUXA os inimigos de volta pelo caminho (backward)
          const len = alc * 2, P = paleta(cor), ex = ox + Math.cos(ang) * len, ey = oy + Math.sin(ang) * len;
          push({ tipo: 'raioHD', x: ox, y: oy, ang, len, larg: 10, pal: P, ex, ey, carga: 0, fimRaio: 0.35, dur: 0.35 });
          td.agendar(0.05, () => {
            danoForma(td, u, { tipo: 'reta', x: ox, y: oy, ang, len, larg: 16 }, dano, cor, (e) => {
              if (e.morto) return;
              e.dist = Math.max(0, e.dist - (e.chefe ? 1.2 : 3) * T); td.posicionar(e); e.piscar = 0.2;
              push({ tipo: 'portal', x: e.x, y: e.y - 4, r: 7, cor, cor2, dur: 0.4 });
            });
            td.numero(ox, oy - 24, 'ZA HANDO!', cor, true); AWL.som('especial');
          });
          break;
        }
        case 'esmeralda': { // Kakyoin: chuva de esmeraldas sobre a área
          const r = (esp.raio || 2.4) * T, ax = alvo.x, ay = alvo.y - 4;
          for (let i = 0; i < 12; i++) {
            const px = ax + U.alea(-r * 0.8, r * 0.8), py = ay + U.alea(-r * 0.5, r * 0.5), d = i * 0.04;
            td.agendar(d, () => push({ tipo: 'projetil', x: ox, y: oy, ax: px, ay: py, cor, cor2, dur: 0.22, tam: 3, forma: 'gema' }));
            td.agendar(d + 0.22, () => { for (let k = 0; k < 3; k++) td.particula(px, py, U.alea(-40, 40), U.alea(-50, 0), k % 2 ? cor : cor2, 0.3, 2); });
          }
          td.agendar(0.3, () => { danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor); impacto(td, ax, ay, r * 0.5, cor, cor2, 1); td.numero(ax, ay - 26, 'EMERALD SPLASH!', cor, true); AWL.som('soco3'); });
          break;
        }
        case 'hamon': { // Joseph: overdrive — explosão de energia do sol que ATORDOA
          const r = (esp.raio || 2) * T, ax = alvo.x, ay = alvo.y - 4;
          push({ tipo: 'projetil', x: ox, y: oy, ax, ay, cor, cor2, dur: 0.2, tam: 5, rastro: true, forma: 'punho' });
          td.agendar(0.2, () => {
            push({ tipo: 'explosao', x: ax, y: ay, r, cor, dur: 0.5 }); impacto(td, ax, ay, r * 0.7, cor, cor2, 2, 'raio');
            danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor, (e) => { if (!e.morto) e.atordoado = Math.max(e.atordoado || 0, e.chefe ? 0.5 : (esp.duracao || 1.4)); });
            td.numero(ax, ay - 24, 'OVERDRIVE!', cor, true); AWL.som('raio');
          });
          break;
        }
        case 'diamante': { // Josuke: soco que conserta — dano em área e RESTAURA vida da base
          const r = (esp.raio || 2.2) * T, ax = alvo.x, ay = alvo.y - 4;
          push({ tipo: 'projetil', x: ox, y: oy, ax, ay, cor, cor2, dur: 0.18, tam: 5, rastro: true, forma: 'punho' });
          td.agendar(0.18, () => {
            push({ tipo: 'explosao', x: ax, y: ay, r, cor, dur: 0.45 }); impacto(td, ax, ay, r * 0.6, cor, cor2, 2);
            danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor);
            const cura = Math.min(td.vidaMax - td.vida, esp.cura || 4);
            if (cura > 0) { td.vida += cura; td.numero(td.M.base.x, td.M.base.y - 26, '+' + cura + ' ♥', '#ff7ad0', true); for (let k = 0; k < 14; k++) td.particula(td.M.base.x, td.M.base.y - 8, U.alea(-30, 30), U.alea(-70, -20), k % 2 ? cor : cor2, 0.8, 2, -20); }
            td.numero(ax, ay - 24, 'DORARARA!', cor, true); AWL.som('soco3');
          });
          break;
        }
        case 'za_warudo': { // DIO / Jotaro: PARA O TEMPO e ataca à vontade enquanto ninguém se mexe
          const seg = esp.duracao || 2.5, dio = /^dio/.test(u.d.id), r = (esp.raio || 3) * T;
          td.pararTempo(seg + 0.3, dio ? '#ffd23a' : '#b890ff');
          td.numero(240, 70, dio ? 'ZA WARUDO! TOKI WO TOMARE!' : 'STAR PLATINUM: THE WORLD!', dio ? '#ffd23a' : '#b890ff', true);
          td.flash = { cor: '#ffffff', a: 0.6 }; AWL.som('suspense'); AWL.vibrar(200);
          const n = dio ? 16 : 12;
          for (let i = 0; i < n; i++) td.agendar(0.35 + i * (seg * 0.6 / n), () => {
            const vivos = td.inimigos.filter((e) => !e.morto && Math.hypot(e.x - ox, e.y - oy) < alc * 1.9);
            const e = vivos.length ? (td.escolherAlvo(u, vivos) || vivos[0]) : null; if (!e) return;
            const fx = e.x + U.alea(-r * 0.25, r * 0.25), fy = e.y - 6 + U.alea(-6, 6);
            if (dio) { const sx = e.x + U.alea(-40, 40), sy = e.y - 60; push({ tipo: 'projetil', x: sx, y: sy, ax: fx, ay: fy, cor: '#e0e6f0', cor2: '#ffffff', dur: 0.12, tam: 3, forma: 'faca' }); }
            else push({ tipo: 'projetil', x: e.x + U.alea(-14, 14), y: e.y - 6 + U.alea(-10, 10), ax: fx, ay: fy, cor, cor2, dur: 0.06, tam: 4, forma: 'punho' });
            td.agendar(dio ? 0.12 : 0.06, () => { danoForma(td, u, { tipo: 'circulo', x: fx, y: fy + 4, r: r * 0.35 }, dano / n * 2.2, cor); AWL.som(dio ? 'vento' : 'soco'); });
          });
          td.agendar(0.35 + seg * 0.6, () => td.numero(ox, oy - 30, dio ? 'MUDA MUDA MUDA!' : 'ORA ORA ORA!', cor, true));
          td.agendar(seg + 0.3, () => { td.flash = { cor: '#ffffff', a: 0.4 }; td.numero(240, 70, 'O TEMPO VOLTA A ANDAR', '#ffffff', true); td.tremor = 10; AWL.som('ko'); });
          break;
        }
        case 'gold_exp': { // Giorno: dá vida demais — dano, lento e BLEED de energia vital
          const r = (esp.raio || 2.6) * T, ax = alvo.x, ay = alvo.y - 4, seg = esp.duracao || 5;
          push({ tipo: 'projetil', x: ox, y: oy, ax, ay, cor, cor2, dur: 0.2, tam: 5, rastro: true, forma: 'punho' });
          td.agendar(0.2, () => {
            push({ tipo: 'explosao', x: ax, y: ay, r, cor, dur: 0.6 }); impacto(td, ax, ay, r * 0.6, cor, cor2, 2);
            danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor, (e) => { if (e.morto) return; e.lento = Math.max(e.lento, 2.5); e.sangra = { t: seg, dps: u.a.dano * 0.7, acc: 0, fonte: u }; });
            for (let k = 0; k < 18; k++) td.particula(ax + U.alea(-r, r), ay + U.alea(-r * 0.5, r * 0.5), 0, U.alea(-40, -15), k % 3 ? '#7ee07e' : cor2, 0.9, 2, -10);
            td.numero(ax, ay - 24, 'MUDA MUDA!', cor, true); AWL.som('soco3');
          });
          break;
        }
        case 'requiem': { // Giorno ★: RETORNO AO ZERO — todos na área voltam ao começo (chefes voltam metade) e levam dano
          const r = (esp.raio || 3.6) * T, ax = alvo.x, ay = alvo.y - 4;
          td.escuro = 0.5; td.numero(240, 70, 'RETORNO AO ZERO', cor, true); AWL.som('suspense');
          push({ tipo: 'portal', x: ax, y: ay, r, cor, cor2, dur: 1.5 });
          td.agendar(0.6, () => {
            danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor, (e) => {
              if (e.morto) return;
              for (let k = 0; k < 6; k++) td.particula(e.x, e.y - 6, U.alea(-40, 40), U.alea(-60, 10), k % 2 ? cor : cor2, 0.5, 2);
              e.dist = e.chefe ? e.dist * 0.5 : 0; td.posicionar(e); e.piscar = 0.3; e.sangra = { t: 4, dps: u.a.dano * 0.8, acc: 0, fonte: u };
            });
            impacto(td, ax, ay, r * 0.5, cor, cor2, 3); td.flash = { cor: cor, a: 0.35 }; td.tremor = 12; AWL.vibrar(220); AWL.som('especial');
          });
          break;
        }
        case 'bomba': case 'bites_dust': { // Kira: transforma inimigos em BOMBAS que explodem depois de um instante
          const bites = esp.tipo === 'bites_dust', qt = esp.alvos || 6, r = (esp.raio || 1.6) * T;
          const alvos = td.noAlcance(u, bites ? 2.2 : 1.6).filter((e) => !e.morto).sort((a, b) => b.vida - a.vida).slice(0, qt);
          alvos.forEach((e) => { e.bomba = true; push({ tipo: 'esfera', x: ox, y: oy, ax: e.x, ay: e.y - 6, cor, cor2, dur: 0.25, tam: 2 }); });
          td.numero(ox, oy - 26, bites ? 'BITES THE DUST' : 'KILLER QUEEN!', cor, true); AWL.som('carga');
          td.agendar(1.1, () => {
            for (const e of alvos) {
              e.bomba = false; const x = e.x, y = e.y - 4;
              push({ tipo: 'explosao', x, y, r, cor: cor2, dur: 0.5 }); impacto(td, x, y, r * 0.6, cor2, '#ffffff', 2, 'fogo');
              danoForma(td, u, { tipo: 'circulo', x, y, r }, dano, cor2, (k) => { if (bites && !k.morto) { k.dist = Math.max(0, k.dist - (k.chefe ? 1 : 2.5) * T); td.posicionar(k); } });
            }
            td.numero(ox, oy - 26, 'KATCHI!', '#ffffff', true); td.tremor = 12; AWL.som('ko'); AWL.vibrar(200);
          });
          break;
        }
        case 'epitafio': { // Diavolo: APAGA O TEMPO — o mapa todo fica ATORDOADO e leva MAIS dano; o que vem é cortado
          const seg = esp.duracao || 4;
          td.numero(240, 70, 'KING CRIMSON!', cor, true); td.escuro = 0.55; AWL.som('suspense'); AWL.vibrar(250);
          push({ tipo: 'corrupcao', x: ox, y: oy, cor, cor2, dur: seg, rachas: Array.from({ length: 22 }, () => ({ x: U.alea(0, td.M.W), y: U.alea(20, td.M.H - 12), a: U.alea(0, 6.28), l: U.alea(10, 30) })) });
          td.agendar(0.5, () => {
            td.corrupcao = { t: seg, vuln: esp.vulneravel || 0.5 };
            for (const e of td.inimigos) if (!e.morto) { e.atordoado = Math.max(e.atordoado || 0, e.chefe ? seg * 0.4 : seg); td.acertar(e, dano * 0.5, cor, true); }
            td.flash = { cor: '#c0283a', a: 0.45 }; td.tremor = 12; AWL.som('ko');
          });
          for (let i = 0; i < 3; i++) td.agendar(1 + i * 0.8, () => { const vivos = td.inimigos.filter((e) => !e.morto); const e = vivos.length && (td.escolherAlvo(u, vivos) || vivos[0]); if (!e) return; push({ tipo: 'corte', x: e.x - 10, y: e.y - 8, ang: 0.3, meia: 0.6, r: 26, cor, cor2, dur: 0.35 }); danoForma(td, u, { tipo: 'circulo', x: e.x, y: e.y - 4, r: T * 1.4 }, dano * 0.6, cor); AWL.som('vento'); });
          break;
        }
        /* ---------- CAÇADORES: mecânicas novas (corrente elétrica, chiclete, juros, queimadura que espalha,
         *            corrente que prende chefe, soco remoto, força do Rei, mãos do Bodhisattva) ---------- */
        case 'jajanken': case 'gon_adulto': { // Gon: JAJANKEN — PEDRA! um soco enorme no inimigo mais forte; ★ adulto: o soco abre uma cratera e atordoa
          const adulto = esp.tipo === 'gon_adulto', r = (esp.raio || (adulto ? 2.6 : 1.2)) * T;
          const vivos = td.noAlcance(u, adulto ? 1.6 : 1.3).filter((e) => !e.morto);
          const a = vivos.length ? vivos.sort((x, y) => y.vida - x.vida)[0] : alvo; const ax = a.x, ay = a.y - 4;
          td.numero(ox, oy - 26, adulto ? 'JA... KEN...' : 'SAISHO WA GU!', cor, true);
          push({ tipo: 'projetil', x: ox, y: oy, ax, ay, cor, cor2, dur: 0.18, tam: adulto ? 8 : 6, rastro: true, forma: 'punho' });
          td.agendar(0.18, () => {
            if (!a.morto) td.acertar(a, dano * (adulto ? 0.6 : 0.75), cor, true);
            danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano * (adulto ? 0.55 : 0.35), cor, (e) => { if (adulto && !e.morto) e.atordoado = Math.max(e.atordoado || 0, e.chefe ? 0.8 : 2.2); });
            push({ tipo: 'rachadura', x: ax, y: ay, r, cor, cor2, dur: 0.8, linhas: Array.from({ length: adulto ? 9 : 5 }, (_, i) => i * (6.28 / (adulto ? 9 : 5))) });
            impacto(td, ax, ay, r * 0.7, cor, cor2, adulto ? 3 : 2); td.numero(ax, ay - 26, adulto ? 'GU!!!' : 'JAN KEN GU!', cor, true); AWL.som('ko'); AWL.vibrar(adulto ? 300 : 150);
          });
          break;
        }
        case 'godspeed': { // Killua: CORRENTE ELÉTRICA — o raio pula de inimigo em inimigo (cada salto atordoa um instante)
          const max = esp.alvos || 8, salto = (esp.salto || 2.4) * T, usados = new Set(), pts = [{ x: ox, y: oy }];
          let at = alvo && !alvo.morto ? alvo : null;
          for (let i = 0; i < max && at; i++) {
            usados.add(at); pts.push({ x: at.x, y: at.y - 6, e: at });
            let prox = null, md = salto * salto;
            for (const e of td.inimigos) if (!e.morto && !usados.has(e) && (AWL.acertaAr(u.a.tipo) || !e.voa)) { const dd = (e.x - at.x) ** 2 + (e.y - at.y) ** 2; if (dd < md) { md = dd; prox = e; } }
            at = prox;
          }
          push({ tipo: 'corrente', pts, cor, cor2, dur: 0.5 });
          pts.slice(1).forEach((p, i) => td.agendar(i * 0.04, () => { const e = p.e; if (e.morto) return; td.acertar(e, dano * Math.max(0.45, 1 - i * 0.06), cor, true); e.atordoado = Math.max(e.atordoado || 0, e.chefe ? 0.3 : (esp.duracao || 0.9)); for (let k = 0; k < 4; k++) td.particula(e.x, e.y - 6, U.alea(-40, 40), U.alea(-50, 0), k % 2 ? cor : '#ffffff', 0.25, 1); }));
          td.numero(ox, oy - 26, esp.grito || (esp.alvos > 8 ? 'GODSPEED!' : 'NARUKAMI!'), cor, true); td.flash = { cor: cor2, a: 0.25 }; AWL.som('raio');
          break;
        }
        case 'bungee': { // Hisoka: BUNGEE GUM — gruda e PUXA todo mundo da área até o alvo (amontoa), deixa lento e manda cartas
          const r = (esp.raio || 2.6) * T, ax = alvo.x, ay = alvo.y - 4, alvos = td.naArea({ tipo: 'circulo', x: ax, y: ay, r, u });
          push({ tipo: 'chiclete', x: ax, y: ay, pts: alvos.slice(0, 14).map((e) => ({ x: e.x, y: e.y - 6 })), cor, cor2, dur: 0.6 });
          td.numero(ax, ay - 28, 'BUNGEE GUM!', cor, true); AWL.som('vento');
          td.agendar(0.25, () => {
            for (const e of alvos) { if (e.morto) continue; if (e.cam === alvo.cam && !e.chefe) { e.dist = e.dist + (alvo.dist - e.dist) * 0.85; td.posicionar(e); } e.lento = Math.max(e.lento, esp.duracao || 3); }
            for (let i = 0; i < 8; i++) td.agendar(i * 0.05, () => push({ tipo: 'projetil', x: ox, y: oy, ax: ax + U.alea(-12, 12), ay: ay + U.alea(-8, 8), cor: '#ffffff', cor2: cor, dur: 0.15, tam: 3, forma: 'carta' }));
          });
          td.agendar(0.6, () => { danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r: r * 0.6 }, dano, cor); impacto(td, ax, ay, r * 0.4, cor, cor2, 2); AWL.som('soco3'); });
          break;
        }
        case 'corrente_juiz': { // Kurapika: CHAIN JAIL — prende o inimigo MAIS FORTE (até chefe!) por vários segundos e ele leva mais dano
          const vivos = td.inimigos.filter((e) => !e.morto && Math.hypot(e.x - ox, e.y - oy) < alc * 1.6);
          const presos = vivos.sort((a, b) => b.vida - a.vida).slice(0, esp.alvos || 1), seg = esp.duracao || 4;
          td.numero(ox, oy - 26, esp.alvos > 1 ? 'EMPEROR TIME!' : 'CHAIN JAIL!', cor, true); AWL.som('carga');
          presos.forEach((e, i) => {
            push({ tipo: 'projetil', x: ox, y: oy, ax: e.x, ay: e.y - 6, cor, cor2, dur: 0.2, tam: 2, rastro: true });
            td.agendar(0.2 + i * 0.1, () => { if (e.morto) return; e.atordoado = Math.max(e.atordoado || 0, seg); e.preso = seg; e.juros = { t: seg, k: Math.max(e.juros ? e.juros.k : 0, 0.3), taxa: 0, max: 0.3 }; td.acertar(e, dano, cor, true); impacto(td, e.x, e.y - 6, 10, cor, cor2, 1); });
          });
          break;
        }
        case 'hakoware': { // Knuckle: HAKOWARE — põe JUROS nos inimigos da área: o dano que levam cresce a cada segundo
          const r = (esp.raio || 2.2) * T, ax = alvo.x, ay = alvo.y - 4, seg = esp.duracao || 8;
          push({ tipo: 'projetil', x: ox, y: oy, ax, ay, cor, cor2, dur: 0.18, tam: 5, rastro: true, forma: 'punho' });
          td.agendar(0.18, () => {
            push({ tipo: 'explosao', x: ax, y: ay, r, cor, dur: 0.45 });
            danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor, (e) => { if (!e.morto) e.juros = { t: seg, k: e.juros ? e.juros.k : 0, taxa: esp.taxa || 0.05, max: esp.max || 0.6 }; });
            td.numero(ax, ay - 26, 'HAKOWARE! JUROS!', cor, true); AWL.som('soco3');
          });
          break;
        }
        case 'sol_nascente': { // Feitan: RISING SUN — um sol em miniatura QUEIMA a área; quem morre queimando passa o fogo pro vizinho
          const r = (esp.raio || 2.8) * T, ax = alvo.x, ay = alvo.y - 10, seg = esp.duracao || 6;
          td.numero(ax, ay - 30, 'PAIN PACKER: RISING SUN!', cor, true); td.escuro = Math.max(td.escuro, 0.3); AWL.som('carga');
          push({ tipo: 'sol', x: ax, y: ay - 20, r, cor, cor2, dur: 1.2, escurece: true });
          td.agendar(0.6, () => {
            danoForma(td, u, { tipo: 'circulo', x: ax, y: ay + 10, r }, dano, cor, (e) => { if (!e.morto) e.queima = { t: seg, dps: u.a.dano * 0.8, acc: 0, fonte: u, espalha: 2 }; });
            impacto(td, ax, ay + 10, r * 0.7, cor, cor2, 3, 'fogo'); AWL.som('ko');
          });
          break;
        }
        case 'soco_remoto': { // Leorio: soco pelo PORTAL — acerta quem estiver MAIS PERTO DA BASE, em qualquer lugar do mapa
          const vivos = td.inimigos.filter((e) => !e.morto && (AWL.acertaAr(u.a.tipo) || !e.voa)).sort((a, b) => td.progresso(b) - td.progresso(a));
          const e = vivos[0]; if (!e) break;
          push({ tipo: 'portal', x: ox + u.lado * 8, y: oy + 6, r: 7, cor, cor2, dur: 0.5 }); push({ tipo: 'portal', x: e.x, y: e.y - 14, r: 7, cor, cor2, dur: 0.5 });
          td.agendar(0.2, () => { if (e.morto) return; push({ tipo: 'projetil', x: e.x, y: e.y - 18, ax: e.x, ay: e.y - 6, cor, cor2, dur: 0.08, tam: 5, forma: 'punho' }); td.acertar(e, dano, cor, true); e.atordoado = Math.max(e.atordoado || 0, e.chefe ? 0.3 : 1); impacto(td, e.x, e.y - 6, 12, cor, cor2, 1); td.numero(e.x, e.y - 26, 'LEORIO PUNCH!', cor, true); AWL.som('soco3'); });
          break;
        }
        case 'rei_formiga': { // Meruem: O REI — golpe de cauda em toda a área; ganha FORÇA DO REI (+dano) por inimigo abatido; ★ o golpe ENVENENA
          const r = (esp.raio || 3.2) * T, seg = esp.duracao || 5;
          td.numero(ox, oy - 30, esp.veneno ? 'EU SOU O REI!' : 'AJOELHEM-SE.', cor, true); td.escuro = Math.max(td.escuro, 0.35); AWL.som('suspense');
          push({ tipo: 'corte', x: ox, y: oy, ang: 0, meia: Math.PI, r, cor, cor2, dur: 0.5 });
          td.agendar(0.15, () => {
            danoForma(td, u, { tipo: 'circulo', x: ox, y: oy, r }, dano, cor, (e) => { if (esp.veneno && !e.morto) e.queima = { t: seg, dps: u.a.dano * 0.9, acc: 0, fonte: u, espalha: 1, veneno: true }; });
            u.rei = Math.min(AWL.REI.max, (u.rei || 0) + (esp.forca || 10)); td.numero(ox, oy - 40, 'FORÇA DO REI ' + Math.round(u.rei * AWL.REI.porAbate * 100) + '%', cor2, true);
            impacto(td, ox, oy, r * 0.5, cor, cor2, 3, esp.veneno ? 'sombra' : null); AWL.vibrar(200);
          });
          break;
        }
        case 'guanyin': case 'rosa': { // Netero: BODHISATTVA DE MIL MÃOS — mãos gigantes caem no mapa todo várias vezes; ★ MINIATURE ROSE: explosão no mapa todo + veneno
          const rosa = esp.tipo === 'rosa', n = esp.golpes || 10;
          td.numero(240, 60, rosa ? 'ZERO HAND... MINIATURE ROSE' : 'BODHISATTVA DE MIL MÃOS!', cor, true); td.escuro = 0.5; AWL.som('suspense'); AWL.vibrar(200);
          push({ tipo: 'maos', x: ox, y: oy, cor, cor2, dur: 0.6 + n * 0.12, pts: [], escurece: true });
          for (let i = 0; i < n; i++) td.agendar(0.5 + i * 0.12, () => {
            const vivos = td.inimigos.filter((e) => !e.morto); if (!vivos.length) return;
            const e = vivos[Math.floor(td.rnd() * vivos.length)], x = e.x, y = e.y - 4;
            const ef = td.efeitos.find((f) => f.tipo === 'maos'); if (ef) ef.pts.push({ x, y, t0: ef.t });
            danoForma(td, Object.assign({}, u, { a: Object.assign({}, u.a, { tipo: 'hibrido' }) }), { tipo: 'circulo', x, y, r: 1.6 * T }, dano / n * 2.4, cor); td.tremor = Math.max(td.tremor, 6); AWL.som('soco3');
          });
          if (rosa) td.agendar(0.7 + n * 0.12, () => {
            td.flash = { cor: '#ffffff', a: 0.9 }; td.tremor = 22; AWL.som('ko'); AWL.vibrar(500);
            push({ tipo: 'explosao', x: td.centroVista().x, y: td.centroVista().y, r: 260, cor: cor2, dur: 1.2 });
            for (const e of td.inimigos) if (!e.morto) { td.acertar(e, dano * 0.8, cor2, true); if (!e.morto) e.queima = { t: 8, dps: u.a.dano * 1.2, acc: 0, fonte: u, espalha: 0, veneno: true }; }
          });
          break;
        }
        case 'joias': { // Biscuit: farm — dinheiro e ainda CURA a base (massagem da Cookie-chan)
          E.disparar(td, Object.assign({}, u, { d: Object.assign({}, u.d, { especial: Object.assign({}, esp, { tipo: 'bonus' }) }) }), alvo);
          const cura = Math.min(td.vidaMax - td.vida, esp.cura || 3);
          if (cura > 0) { td.vida += cura; td.numero(td.M.base.x, td.M.base.y - 26, '+' + cura + ' ♥', '#ff9ad5', true); }
          break;
        }
        /* ---------- PECADOS & MANDAMENTOS: mecânicas novas (barreira, tornado que empurra, terra que atordoa,
         *            pesadelo que faz andar pra trás, lanças múltiplas, roubo de velocidade, graça que cura,
         *            Full Counter por % da vida, ciclo do SOL, cubo que prende + recarrega aliados, Piedade, Misericórdia) ---------- */
        case 'barreira': { // Griamore: BARREIRA — uma cúpula prende e atordoa quem está dentro
          const r = (esp.raio || 1.6) * T, ax = alvo.x, ay = alvo.y - 4, seg = esp.duracao || 1.6;
          push({ tipo: 'cupula', x: ax, y: ay, r, cor, cor2, dur: seg + 0.3 });
          danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor, (e) => { if (!e.morto) e.atordoado = Math.max(e.atordoado || 0, e.chefe ? seg * 0.3 : seg); });
          td.numero(ax, ay - 28, 'BARREIRA!', cor, true); AWL.som('carga');
          break;
        }
        case 'tornado': { // Howzer: TORNADO — leque de vento que EMPURRA os inimigos pra trás e deixa lento
          const r = alc * 1.3, meia = 0.7;
          push({ tipo: 'tornado', x: ox, y: oy + 6, ang, len: r, cor, cor2, dur: 0.7 });
          td.numero(ox, oy - 26, esp.grito || 'TORNADO!', cor, true); AWL.som('vento');
          td.agendar(0.15, () => danoForma(td, u, { tipo: 'cone', x: ox, y: oy, ang, meia, r }, dano, cor, (e) => {
            if (e.morto) return; e.dist = Math.max(0, e.dist - (e.chefe ? 0.4 : esp.empurra || 1.6) * T); td.posicionar(e); e.lento = Math.max(e.lento || 0, esp.duracao || 2);
          }));
          break;
        }
        case 'terra': { // Diane: o chão se levanta — dano em área e ATORDOA (mais forte que uma explosão comum)
          const r = (esp.raio || 2.4) * T, ax = alvo.x, ay = alvo.y - 4, seg = esp.duracao || 2;
          td.numero(ax, ay - 30, esp.grito || 'HEAVY METAL!', cor, true); AWL.som('carga');
          push({ tipo: 'rachadura', x: ax, y: ay, r, cor, cor2, dur: 0.9, linhas: Array.from({ length: 8 }, (_, i) => i * 0.785) });
          td.agendar(0.2, () => {
            danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor, (e) => { if (!e.morto) e.atordoado = Math.max(e.atordoado || 0, e.chefe ? seg * 0.3 : seg); });
            impacto(td, ax, ay, r * 0.6, cor, cor2, 2); td.tremor = Math.max(td.tremor, 10); AWL.som('ko'); AWL.vibrar(150);
          });
          break;
        }
        case 'pesadelo': { // Gowther: NIGHTMARE TELLER — quem está na área ANDA PRA TRÁS por alguns segundos
          const r = (esp.raio || 2.4) * T, ax = alvo.x, ay = alvo.y - 4, seg = esp.duracao || 3;
          push({ tipo: 'portal', x: ax, y: ay, r, cor, cor2, dur: 0.9 });
          td.numero(ax, ay - 30, 'NIGHTMARE TELLER', cor, true); AWL.som('suspense');
          td.agendar(0.3, () => danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor, (e) => { if (!e.morto) e.pesadelo = Math.max(e.pesadelo || 0, e.chefe ? seg * 0.35 : seg); }));
          break;
        }
        case 'chastiefol': { // King: CHASTIEFOL — lanças voam nos inimigos MAIS FORTES (várias de uma vez)
          const vivos = td.inimigos.filter((e) => !e.morto && (ar || !e.voa) && Math.hypot(e.x - ox, e.y - oy) < alc * 1.6).sort((a, b) => b.vida - a.vida);
          const n = esp.alvos || 6;
          td.numero(ox, oy - 28, esp.grito || 'CHASTIEFOL!', cor, true); AWL.som('vento');
          for (let i = 0; i < n && vivos.length; i++) {
            const e = vivos[i % vivos.length];
            td.agendar(i * 0.07, () => {
              push({ tipo: 'projetil', x: ox + U.alea(-10, 10), y: oy - 14, ax: e.x, ay: e.y - 6, cor, cor2, dur: 0.16, tam: 3, rastro: true });
              td.agendar(0.16, () => { if (e.morto) return; td.acertar(e, dano * (i < vivos.length ? 1 : 0.6), cor, true); impacto(td, e.x, e.y - 6, 8, cor, cor2, 1); });
            });
          }
          break;
        }
        case 'snatch': { // Ban: SNATCH — rouba a força da área: deixa lento e Ban fica MAIS RÁPIDO por inimigo roubado
          const r = (esp.raio || 2.2) * T, ax = alvo.x, ay = alvo.y - 4;
          push({ tipo: 'chiclete', x: ox, y: oy, pts: td.naArea({ tipo: 'circulo', x: ax, y: ay, r, u }).slice(0, 12).map((e) => ({ x: e.x, y: e.y - 6 })), cor, cor2, dur: 0.5 });
          td.agendar(0.2, () => {
            const n = danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor, (e) => { if (!e.morto) e.lento = Math.max(e.lento || 0, esp.duracao || 3); });
            u.roubo = Math.min(esp.max || 30, (u.rouboT > 0 ? u.roubo || 0 : 0) + n); u.rouboT = 10;
            td.numero(ox, oy - 28, 'SNATCH! +' + Math.round(u.roubo * 2) + '% VEL', cor, true); AWL.som('soco3');
          });
          break;
        }
        case 'graca': { // Elizabeth: GRAÇA DA DEUSA — cura a base e dá +dano a TODAS as unidades por alguns segundos
          const cura = Math.min(td.vidaMax - td.vida, esp.cura || 6);
          if (cura > 0) { td.vida += cura; td.numero(td.M.base.x, td.M.base.y - 26, '+' + cura + ' ♥', '#ff9ad5', true); }
          const p = esp.buff || 0.15;
          if (!td.despertar || td.despertar.t <= 0 || td.despertar.poder <= p) { td.despertar = { t: esp.duracao || 8, poder: p }; td.buffsSujos = true; }
          push({ tipo: 'despertar', x: ox, y: oy, cor, cor2, dur: 1.4 });
          for (const v of td.unidades) if (!v.d.farm) for (let k = 0; k < 4; k++) td.particula(v.x + U.alea(-5, 5), v.y, U.alea(-15, 15), U.alea(-70, -40), k % 2 ? cor : cor2, 0.8, 2, -30);
          td.flash = { cor: cor2, a: 0.3 }; AWL.som('especial');
          td.numero(240, 60, 'BÊNÇÃO DA DEUSA! +' + Math.round(p * 100) + '% DANO', cor, true);
          break;
        }
        case 'full_counter': case 'assalto': { // Meliodas: FULL COUNTER — devolve um golpe que tira % da VIDA MÁXIMA; ★ Modo Assalto: em todos do alcance
          const todos = esp.tipo === 'assalto', pct = esp.pct || 0.1;
          const vivos = td.inimigos.filter((e) => !e.morto && (ar || !e.voa) && Math.hypot(e.x - ox, e.y - oy) < alc * (todos ? 1.8 : 1.5)).sort((a, b) => b.vida - a.vida);
          const alvos = todos ? vivos.slice(0, 20) : vivos.slice(0, 1);
          td.numero(ox, oy - 30, todos ? 'MODO ASSALTO!' : 'FULL COUNTER!', cor, true); if (todos) td.escuro = Math.max(td.escuro, 0.45); AWL.som(todos ? 'suspense' : 'carga');
          alvos.forEach((e, i) => td.agendar(0.12 + i * 0.05, () => {
            if (e.morto) return;
            push({ tipo: 'corte', x: e.x - 8, y: e.y - 8, ang: 0.4, meia: 0.7, r: 24, cor, cor2, dur: 0.35 });
            td.acertar(e, dano * (todos ? 0.7 : 1) + e.vidaMax * pct * (e.chefe ? 0.5 : 1), cor, true);
            if (todos && !e.morto) e.atordoado = Math.max(e.atordoado || 0, e.chefe ? 0.4 : 1.2);
            impacto(td, e.x, e.y - 6, todos ? 12 : 16, cor, cor2, todos ? 1 : 2, todos ? 'sombra' : null);
          }));
          if (!todos && alvos[0]) { const e = alvos[0]; td.agendar(0.2, () => danoForma(td, u, { tipo: 'circulo', x: e.x, y: e.y - 4, r: 1.2 * T }, dano * 0.4, cor)); }
          td.agendar(0.15, () => { td.tremor = Math.max(td.tremor, todos ? 14 : 8); AWL.som('ko'); AWL.vibrar(todos ? 250 : 120); });
          break;
        }
        case 'sol_cruel': case 'the_one': { // Escanor: CRUEL SUN — um sol que queima a área (mais forte ao meio-dia); ★ THE ONE: é sempre meio-dia por alguns segundos
          const one = esp.tipo === 'the_one', r = (esp.raio || 2.6) * T, ax = one ? td.M.W / 2 : alvo.x, ay = one ? td.M.H / 2 - 16 : alvo.y - 10, seg = esp.duracao || 5;
          if (one) { td.meioDia = Math.max(td.meioDia || 0, esp.meioDia || 10); td.flash = { cor: '#fff3b0', a: 0.6 }; }
          td.numero(ax, ay - 34, one ? 'THE ONE!' : 'CRUEL SUN!', cor, true); AWL.som('carga'); td.escuro = Math.max(td.escuro, 0.25);
          push({ tipo: 'sol', x: ax, y: ay - 20, r: one ? r * 2.2 : r, cor, cor2, dur: one ? 1.6 : 1.1, escurece: true });
          td.agendar(one ? 0.8 : 0.55, () => {
            const f = { tipo: 'circulo', x: ax, y: ay + 10, r: one ? 999 : r };
            danoForma(td, Object.assign({}, u, { a: Object.assign({}, u.a, { tipo: 'hibrido' }) }), f, dano, cor, (e) => { if (!e.morto) e.queima = { t: seg, dps: u.a.dano * 0.6, acc: 0, fonte: u, espalha: one ? 0 : 1 }; });
            impacto(td, ax, ay + 10, (one ? r * 1.4 : r * 0.7), cor, cor2, 3, 'fogo'); td.tremor = Math.max(td.tremor, one ? 18 : 10); AWL.som('ko'); AWL.vibrar(one ? 400 : 180);
          });
          break;
        }
        case 'cubo': { // Merlin: CUBO PERFEITO — prende os inimigos MAIS FORTES (até chefe) e RECARREGA o especial dos aliados
          const seg = esp.duracao || 4, presos = td.inimigos.filter((e) => !e.morto).sort((a, b) => b.vida - a.vida).slice(0, esp.alvos || 2);
          td.numero(ox, oy - 28, esp.alvos > 2 ? 'INFINITY!' : 'CUBO PERFEITO!', cor, true); AWL.som('carga');
          presos.forEach((e, i) => td.agendar(0.15 + i * 0.08, () => {
            if (e.morto) return; e.atordoado = Math.max(e.atordoado || 0, seg); e.preso = seg; td.acertar(e, dano, cor, true);
            push({ tipo: 'cubo', alvoE: e, x: e.x, y: e.y - 8, cor, cor2, dur: seg });
          }));
          let n = 0; for (const v of td.unidades) if (v !== u && v.espCd > 0) { v.espCd = Math.max(0, v.espCd - (esp.carga || 5)); n++; }
          if (n) td.numero(ox, oy - 40, 'ESPECIAIS −' + (esp.carga || 5) + 's', cor2, true);
          break;
        }
        case 'piedade': { // Zeldris: PIEDADE — quem der as costas é puxado: o mapa todo ATORDOADO e cortado; ★ ira: deixa as trevas queimando
          const seg = esp.duracao || 3;
          td.numero(240, 64, esp.trevas ? 'IRA DO REI DEMÔNIO' : 'PIEDADE', cor, true); td.escuro = 0.55; AWL.som('suspense'); AWL.vibrar(220);
          push({ tipo: 'corrupcao', x: ox, y: oy, cor, cor2, dur: seg, rachas: Array.from({ length: 16 }, () => ({ x: U.alea(0, td.M.W), y: U.alea(20, td.M.H - 12), a: U.alea(0, 6.28), l: U.alea(10, 26) })) });
          td.agendar(0.45, () => {
            for (const e of td.inimigos) if (!e.morto) {
              e.atordoado = Math.max(e.atordoado || 0, e.chefe ? seg * 0.35 : seg); td.acertar(e, dano * 0.6, cor, true);
              if (esp.trevas && !e.morto) e.queima = { t: 6, dps: u.a.dano * 0.7, acc: 0, fonte: u, espalha: 0, veneno: true };
            }
            td.flash = { cor: '#2a0010', a: 0.5 }; td.tremor = 12; AWL.som('ko');
          });
          for (let i = 0; i < 4; i++) td.agendar(0.8 + i * 0.25, () => { const vivos = td.inimigos.filter((e) => !e.morto); if (!vivos.length) return; const e = vivos.sort((a, b) => b.vida - a.vida)[0]; push({ tipo: 'corte', x: e.x - 10, y: e.y - 8, ang: -0.4 + i * 0.3, meia: 0.6, r: 28, cor, cor2, dur: 0.3 }); td.acertar(e, dano * 0.5, cor, true); AWL.som('vento'); });
          break;
        }
        case 'misericordia': case 'mael': { // Estarossa: MISERICÓRDIA — cortes das trevas: quem é cortado fica VULNERÁVEL; ★ Mael: lanças de luz no mapa todo
          const mael = esp.tipo === 'mael', n = esp.golpes || 8, seg = esp.duracao || 6;
          td.numero(240, 64, mael ? 'SUNSHINE!' : 'MISERICÓRDIA', cor, true); td.escuro = mael ? 0.2 : 0.5; AWL.som('suspense'); AWL.vibrar(200);
          if (mael) { td.flash = { cor: '#fff8d0', a: 0.55 }; push({ tipo: 'sol', x: ox, y: oy - 40, r: 60, cor, cor2, dur: 1.4, escurece: true }); }
          for (let i = 0; i < n; i++) td.agendar(0.4 + i * 0.1, () => {
            const vivos = td.inimigos.filter((e) => !e.morto); if (!vivos.length) return;
            const e = vivos[Math.floor(td.rnd() * vivos.length)];
            if (mael) push({ tipo: 'projetil', x: e.x + 30, y: e.y - 80, ax: e.x, ay: e.y - 6, cor: cor2, cor2: '#ffffff', dur: 0.12, tam: 3, rastro: true });
            else push({ tipo: 'corte', x: e.x - 10, y: e.y - 8, ang: U.alea(-1, 1), meia: 0.6, r: 26, cor, cor2, dur: 0.3 });
            td.agendar(mael ? 0.12 : 0, () => {
              if (e.morto) return; td.acertar(e, dano * (mael ? 0.55 : 0.5), cor, true);
              if (!e.morto) e.juros = { t: seg, k: Math.max(e.juros ? e.juros.k : 0, esp.vulneravel || 0.35), taxa: 0, max: esp.vulneravel || 0.35 };
              impacto(td, e.x, e.y - 6, 9, cor, cor2, 1, mael ? null : 'sombra');
            });
            AWL.som('vento');
          });
          break;
        }
        /* ---------- SELEÇÃO REAL: mecânicas novas (Shamak que cega, gelo que congela, Puck no mapa todo, Morningstar que gira,
         *            fúria de Oni, Al Goa dos 4 elementos, Mãos Invisíveis, cristais de El Minya, o corte do Reid) ---------- */
        case 'shamak': { // Subaru: SHAMAK — nuvem de trevas: quem está dentro fica atordoado e cego
          const r = (esp.raio || 2.4) * T, ax = alvo.x, ay = alvo.y - 4, seg = esp.duracao || 2.4;
          push({ tipo: 'nevoa', x: ax, y: ay, r, cor, cor2, dur: seg + 0.4, bolas: Array.from({ length: 9 }, (_, i) => ({ a: i * 0.7, d: (i % 3 + 1) / 3.4 })) });
          td.numero(ax, ay - 30, 'SHAMAK!', cor2, true); AWL.som('suspense');
          td.agendar(0.2, () => danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor2, (e) => { if (!e.morto) e.atordoado = Math.max(e.atordoado || 0, e.chefe ? seg * 0.3 : seg); }));
          break;
        }
        case 'icicle': { // Emilia: ICICLE LINE — estacas de gelo caem na área: dano e CONGELA
          const r = (esp.raio || 2.6) * T, ax = alvo.x, ay = alvo.y - 4, seg = esp.duracao || 2.2;
          const pts = Array.from({ length: 8 }, () => ({ x: ax + td.ra(-r * 0.75, r * 0.75), y: ay + td.ra(-r * 0.45, r * 0.45) }));
          td.numero(ax, ay - 32, 'ICICLE LINE!', cor, true); AWL.som('vento');
          pts.forEach((p, i) => td.agendar(i * 0.04, () => push({ tipo: 'projetil', x: p.x + 18, y: p.y - 90, ax: p.x, ay: p.y, cor, cor2, dur: 0.22, tam: 3, rastro: true })));
          td.agendar(0.4, () => {
            push({ tipo: 'gelo', x: ax, y: ay, pts, cor, cor2, dur: seg + 0.4 });
            danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor, (e) => { if (!e.morto) { e.atordoado = Math.max(e.atordoado || 0, e.chefe ? seg * 0.35 : seg); e.lento = Math.max(e.lento || 0, seg + 2); } });
            impacto(td, ax, ay, r * 0.6, cor, cor2, 2, 'gelo'); td.tremor = Math.max(td.tremor, 6); AWL.som('ko');
          });
          break;
        }
        case 'puck': { // Emilia ★: PUCK, A BESTA DO FIM — o mapa todo congela
          const seg = esp.duracao || 3;
          td.numero(240, 64, 'PUCK: BESTA DO FIM', cor2, true); td.escuro = 0.45; td.flash = { cor: '#e1f5fe', a: 0.6 }; AWL.som('suspense'); AWL.vibrar(220);
          push({ tipo: 'nevasca', x: ox, y: oy, cor, cor2, dur: seg + 1, escurece: true, flocos: Array.from({ length: 60 }, () => ({ x: U.alea(0, td.M.W), y: U.alea(0, td.M.H), v: U.alea(20, 50) })) });
          td.agendar(0.6, () => {
            for (const e of td.inimigos) if (!e.morto) { td.acertar(e, dano * 0.8, cor, true); if (!e.morto) { e.atordoado = Math.max(e.atordoado || 0, e.chefe ? seg * 0.4 : seg); e.lento = Math.max(e.lento || 0, seg + 3); } }
            td.tremor = 12; AWL.som('ko');
          });
          break;
        }
        case 'morningstar': case 'oni': { // Rem: MORNINGSTAR — a bola de ferro gira em volta; ★ ONI: maior e ela entra em FÚRIA (mais rápida)
          const oni = esp.tipo === 'oni', r = (esp.raio || 2.4) * T * (oni ? 1.25 : 1), seg = esp.duracao || 1;
          push({ tipo: 'mangual', x: ox, y: oy + 6, r, cor, cor2, dur: 0.95, oni });
          td.numero(ox, oy - 30, oni ? 'ONI!' : 'MORNINGSTAR!', oni ? '#80d8ff' : cor2, true); AWL.som('vento');
          for (let i = 0; i < 2; i++) td.agendar(0.2 + i * 0.35, () => {
            danoForma(td, u, { tipo: 'circulo', x: ox, y: oy + 6, r }, dano * 0.6, cor, (e) => { if (!e.morto && !oni) e.atordoado = Math.max(e.atordoado || 0, e.chefe ? seg * 0.3 : seg); });
            td.tremor = Math.max(td.tremor, oni ? 9 : 6); AWL.som('soco3');
          });
          if (oni) { u.oniT = esp.duracao || 8; td.buffsSujos = true; for (let k = 0; k < 16; k++) td.particula(u.x + U.alea(-6, 6), u.y, U.alea(-20, 20), U.alea(-80, -40), k % 2 ? '#80d8ff' : '#ffffff', 0.8, 2, -20); }
          break;
        }
        case 'al_goa': { // Roswaal: AL GOA — meteoros dos 4 elementos caem em vários inimigos
          const vivos = td.inimigos.filter((e) => !e.morto && (ar || !e.voa) && Math.hypot(e.x - ox, e.y - oy) < alc * 1.8);
          const n = esp.alvos || 4, els = [['#ff5722', '#ffccbc'], ['#4fc3f7', '#e1f5fe'], ['#aed581', '#f1f8e9'], ['#a1887f', '#efebe9']];
          td.numero(ox, oy - 30, n > 4 ? 'OS QUATRO ELEMENTOS!' : 'AL GOA!', cor, true); AWL.som('carga');
          for (let i = 0; i < n && vivos.length; i++) {
            const e = vivos[Math.floor(td.rnd() * vivos.length)], q = i % 4, [c1, c2] = els[q];
            td.agendar(i * 0.12, () => {
              push({ tipo: 'projetil', x: e.x + 30, y: e.y - 100, ax: e.x, ay: e.y - 6, cor: c1, cor2: c2, dur: 0.25, tam: 5, rastro: true });
              td.agendar(0.25, () => {
                impacto(td, e.x, e.y - 6, 14, c1, c2, 2, q === 0 ? 'fogo' : q === 1 ? 'gelo' : null);
                danoForma(td, u, { tipo: 'circulo', x: e.x, y: e.y - 4, r: (esp.raio || 1.8) * T * 0.7 }, dano * 0.55, c1, (x) => {
                  if (x.morto) return;
                  if (q === 0) x.queima = { t: 4, dps: u.a.dano * 0.6, acc: 0, fonte: u, espalha: 1 };
                  else if (q === 1) x.atordoado = Math.max(x.atordoado || 0, x.chefe ? 0.4 : 1.4);
                  else if (q === 2) { x.dist = Math.max(0, x.dist - (x.chefe ? 0.4 : 1.3) * T); td.posicionar(x); }
                  else td.acertar(x, dano * 0.25, c1, true);
                });
                td.tremor = Math.max(td.tremor, 5); AWL.som('soco3');
              });
            });
          }
          break;
        }
        case 'preguica': { // Petelgeuse: MÃOS INVISÍVEIS — agarram os inimigos mais fortes, seguram e esmagam
          const n = esp.alvos || 6, seg = esp.duracao || 3;
          const vivos = td.inimigos.filter((e) => !e.morto && Math.hypot(e.x - ox, e.y - oy) < alc * 2).sort((a, b) => b.vida - a.vida).slice(0, n);
          td.numero(ox, oy - 32, n > 6 ? 'AUTORIDADE DA PREGUIÇA!' : 'MÃOS INVISÍVEIS!', cor2, true); td.escuro = Math.max(td.escuro, 0.35); AWL.som('suspense'); AWL.vibrar(150);
          push({ tipo: 'maos_inv', x: ox, y: oy, alvos: vivos, cor, cor2, dur: seg + 0.2 });
          for (const e of vivos) e.atordoado = Math.max(e.atordoado || 0, e.chefe ? seg * 0.4 : seg);
          for (let i = 0; i < 3; i++) td.agendar(0.4 + i * (seg / 3), () => {
            for (const e of vivos) if (!e.morto) { td.acertar(e, dano * (i === 2 ? 0.6 : 0.3), cor2, true); for (let q = 0; q < 3; q++) td.particula(e.x, e.y - 8, U.alea(-30, 30), U.alea(-40, 0), cor2, 0.4, 2); }
            td.tremor = Math.max(td.tremor, i === 2 ? 10 : 4); AWL.som(i === 2 ? 'ko' : 'soco3');
          });
          break;
        }
        case 'minya': { // Beatrice: EL MINYA — cristais roxos atravessam os inimigos e CRISTALIZAM (atordoam)
          const vivos = td.inimigos.filter((e) => !e.morto && (ar || !e.voa) && Math.hypot(e.x - ox, e.y - oy) < alc * 1.7);
          const n = esp.alvos || 6, seg = esp.duracao || 1.2;
          td.numero(ox, oy - 30, 'EL MINYA!', cor, true); AWL.som('vento');
          for (let i = 0; i < n && vivos.length; i++) {
            const e = vivos[i % vivos.length];
            td.agendar(i * 0.06, () => {
              const a = Math.atan2(e.y - 6 - oy, e.x - ox);
              push({ tipo: 'projetil', x: ox, y: oy - 6, ax: e.x, ay: e.y - 6, cor, cor2, dur: 0.14, tam: 3, rastro: true });
              td.agendar(0.14, () => {
                danoForma(td, u, { tipo: 'reta', x: e.x - Math.cos(a) * 8, y: e.y - 6 - Math.sin(a) * 8, ang: a, len: 2.2 * T, larg: 8 }, dano * (i < vivos.length ? 0.7 : 0.4), cor, (x) => { if (!x.morto) x.atordoado = Math.max(x.atordoado || 0, x.chefe ? seg * 0.3 : seg); });
                impacto(td, e.x, e.y - 6, 9, cor, cor2, 1, 'gelo');
              });
            });
          }
          break;
        }
        case 'reid': { // Reinhard: ESPADA DO SANTO — um corte que atravessa o mapa todo; ★ Reid: ainda cura a base (Proteção da Fênix)
          const y0 = alvo && !alvo.morto ? alvo.y - 6 : oy;
          td.numero(240, 60, esp.cura ? 'REID: PROTEÇÃO DA FÊNIX' : 'ESPADA DO DRAGÃO REID!', cor, true); td.escuro = 0.6; AWL.som('carga'); AWL.vibrar(250);
          push({ tipo: 'reid', x: ox, y: y0, cor, cor2, dur: 1.4, escurece: true });
          td.agendar(0.55, () => {
            for (const e of td.inimigos) if (!e.morto) td.acertar(e, dano * (Math.abs(e.y - 6 - y0) < 26 ? 1.3 : 0.8), cor, true);
            td.flash = { cor: '#fff8e1', a: 0.7 }; td.tremor = 18; AWL.som('ko');
            if (esp.cura) { const cura = Math.min(td.vidaMax - td.vida, esp.cura); if (cura > 0) { td.vida += cura; td.numero(td.M.base.x, td.M.base.y - 26, '+' + cura + ' ♥', '#ffab91', true); } }
          });
          break;
        }
        /* ---------- farm ---------- */
        case 'bonus': {
          const v = Math.round(esp.poder * (1 + u.evo * 0.25) * (1 + (AWL.personagens.efeitoTrait(u.inst.trait).renda || 0)));
          td.yenDe(u, v);
          td.numero(u.x, u.y - 30, '+' + v + '¥', '#ffd54f', true);
          for (let k = 0; k < 30; k++) td.particula(u.x, u.y - 12, U.alea(-70, 70), U.alea(-120, -40), k % 3 ? '#ffd54f' : '#fff59d', 0.9, 2);
          AWL.som('moeda');
          break;
        }
        default: {
          E.disparar(td, Object.assign({}, u, { d: Object.assign({}, u.d, { especial: Object.assign({}, esp, { tipo: 'explosao' }) }) }), alvo);
        }
      }
    },

    /* =================================================================
     * desenhar um efeito
     * ================================================================= */
    desenhar(c, e, td, sobreEscuro) {
      if (e.escurece && !sobreEscuro && td.escuro > 0) return; // vai por cima do escurecimento
      const k = Math.min(1, e.t / e.dur);
      switch (e.tipo) {
        case 'golpe': return E.golpe(c, e, k);
        case 'carga': { // CARGA: aura crescendo, energia nas mãos conforme o estilo
          const kc = Math.min(1, e.t / e.carga), pis = (e.t * 20 | 0) % 2, u = e.u;
          const x = u.x, y = u.y - 2;
          c.globalAlpha = 0.12 + kc * 0.18; c.fillStyle = e.cor; c.beginPath(); c.ellipse(x, y, 9 + kc * 4 + pis, 13 + kc * 5 + pis, 0, 0, 7); c.fill();
          c.globalAlpha = 0.25 + kc * 0.3; c.strokeStyle = e.cor2; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y, 10 + kc * 4, 14 + kc * 5, 0, 0, 7); c.stroke();
          for (let i = 0; i < 5; i++) { const h = 3 + ((e.t * 40 + i * 7) % 8); c.globalAlpha = 0.45 + kc * 0.4; c.fillStyle = i % 2 ? e.cor : e.cor2; c.fillRect(x - 8 + i * 4, y - 15 - kc * 5 - h | 0, 1, h | 0); }
          c.globalAlpha = 1;
          const hx = e.x + Math.cos(e.ang) * 6, hy = e.y + Math.sin(e.ang) * 6;
          if (e.esfera === 'bola') { const r = 1.5 + kc * 5; circ(c, hx, hy, r + 2 + pis, e.cor, 0.5); circ(c, hx, hy, r, e.cor); circ(c, hx, hy, r * 0.55, '#ffffff'); }
          else if (e.esfera === 'espiral') { const r = 2 + kc * 6; circ(c, hx, hy, r + 2, e.cor, 0.45); circ(c, hx, hy, r, e.cor); for (let i = 0; i < 7; i++) { const a = e.t * 22 + i * 0.9, d = r * (0.3 + (i % 3) * 0.25); c.fillStyle = '#ffffff'; c.fillRect(hx + Math.cos(a) * d | 0, hy + Math.sin(a) * d * 0.8 | 0, 1, 1); } circ(c, hx, hy, r * 0.35, '#ffffff'); }
          else if (e.esfera === 'raio') { circ(c, hx, hy, 3 + kc * 3 + pis, e.cor2, 0.85); c.lineWidth = 1; for (let i = 0; i < 3; i++) raio(c, hx, hy, hx + U.alea(-14, 14), hy + U.alea(-14, 14), i ? e.cor : '#ffffff', 3, 3); }
          else if (e.el === 'lamina') { const g = (e.t * 3) % 1; c.fillStyle = '#ffffff'; c.fillRect(x + 4 + g * 6 | 0, y - 12 + g * 4 | 0, 2, 1); if (kc > 0.7) { c.fillRect(x + 7, y - 14, 1, 5); c.fillRect(x + 5, y - 12, 5, 1); } }
          else if (kc > 0.5) anel(c, x, u.y + 6, 6 + (e.t * 30) % 12, e.cor2, 1, 0.6);
          return;
        }
        case 'talho': { // marca de corte no inimigo
          const s = 7 * Math.min(1, k * 4), ca = Math.cos(0.785 + e.a) * s, sa = Math.sin(0.785 + e.a) * s;
          c.globalAlpha = 1 - k; c.lineWidth = 3; c.strokeStyle = e.cor; c.beginPath(); c.moveTo(e.x - ca, e.y - sa); c.lineTo(e.x + ca, e.y + sa); if (e.duplo) { c.moveTo(e.x + sa, e.y - ca); c.lineTo(e.x - sa, e.y + ca); } c.stroke();
          c.lineWidth = 1; c.strokeStyle = '#ffffff'; c.beginPath(); c.moveTo(e.x - ca, e.y - sa); c.lineTo(e.x + ca, e.y + sa); if (e.duplo) { c.moveTo(e.x + sa, e.y - ca); c.lineTo(e.x - sa, e.y + ca); } c.stroke();
          c.globalAlpha = 1; return;
        }
        case 'moeda': {
          const y = e.y - k * 16; c.globalAlpha = 1 - k * 0.6;
          circ(c, e.x, y, 3, '#000'); circ(c, e.x, y, 2.4, '#ffd54f'); c.fillStyle = '#fff59d'; c.fillRect(e.x - 1, y - 2, 1, 1);
          c.font = '6px "Press Start 2P", monospace'; c.textAlign = 'left'; c.fillStyle = '#000'; c.fillText('+' + e.valor, e.x + 5, y + 3); c.fillStyle = '#ffd54f'; c.fillText('+' + e.valor, e.x + 4, y + 2);
          c.globalAlpha = 1; return;
        }
        case 'projetil': case 'esfera': {
          const kk = Math.min(1, e.t / e.dur), x = e.x + (e.ax - e.x) * kk, y = e.y + (e.ay - e.y) * kk;
          if (e.rastro) for (let i = 4; i >= 1; i--) { const q = Math.max(0, kk - i * 0.07); circ(c, e.x + (e.ax - e.x) * q, e.y + (e.ay - e.y) * q, e.tam * (1 - i * 0.18), e.cor, 0.45 - i * 0.09); }
          if (e.forma === 'shuriken') { c.save(); c.translate(x, y); c.rotate(e.t * 30); c.fillStyle = '#263238'; c.fillRect(-e.tam - 1, -1.5, e.tam * 2 + 2, 3); c.fillRect(-1.5, -e.tam - 1, 3, e.tam * 2 + 2); c.fillStyle = '#cfd8dc'; c.fillRect(-e.tam, -0.5, e.tam * 2, 1); c.fillRect(-0.5, -e.tam, 1, e.tam * 2); c.restore(); return; }
          if (e.forma === 'faca') { const a = Math.atan2(e.ay - e.y, e.ax - e.x); c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#000'; c.fillRect(-6, -1.5, 11, 3); c.fillStyle = '#e0e6f0'; c.fillRect(-1, -1, 6, 2); c.fillStyle = '#ffd23a'; c.fillRect(-5, -1, 3, 2); c.restore(); return; }
          if (e.forma === 'gema') { c.fillStyle = '#0a3a1a'; c.beginPath(); c.moveTo(x, y - e.tam - 1); c.lineTo(x + e.tam + 1, y); c.lineTo(x, y + e.tam + 1); c.lineTo(x - e.tam - 1, y); c.fill(); c.fillStyle = e.cor; c.beginPath(); c.moveTo(x, y - e.tam); c.lineTo(x + e.tam, y); c.lineTo(x, y + e.tam); c.lineTo(x - e.tam, y); c.fill(); c.fillStyle = '#fff'; c.fillRect(x - 1 | 0, y - 1 | 0, 1, 1); return; }
          if (e.forma === 'carta') { const a = e.t * 25; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#000'; c.fillRect(-3, -4, 6, 8); c.fillStyle = '#ffffff'; c.fillRect(-2, -3, 4, 6); c.fillStyle = e.cor2; c.fillRect(-1, -1, 2, 2); c.restore(); return; }
          if (e.forma === 'punho') { circ(c, x, y, e.tam + 3, e.cor, 0.35); c.fillStyle = '#000'; c.fillRect(x - 4 | 0, y - 3 | 0, 8, 7); c.fillStyle = e.cor; c.fillRect(x - 3 | 0, y - 2 | 0, 6, 5); c.fillStyle = '#ffffff'; c.fillRect(x - 2 | 0, y - 2 | 0, 2, 1); return; }
          circ(c, x, y, e.tam + 2, e.cor, 0.4); circ(c, x, y, e.tam, e.cor); circ(c, x, y, e.tam * 0.5, e.cor2 || '#fff');
          if (e.tipo === 'esfera') for (let i = 0; i < 4; i++) { const a = e.t * 30 + i * 1.6; c.fillStyle = '#fff'; c.fillRect(x + Math.cos(a) * e.tam, y + Math.sin(a) * e.tam, 1, 1); }
          return;
        }
        case 'explosao': {
          circ(c, e.x, e.y, e.r * (0.3 + k * 0.7), e.cor, 0.45 * (1 - k)); anel(c, e.x, e.y, e.r * k, '#fff', 2, 1 - k);
          circ(c, e.x, e.y, e.r * 0.4 * (1 - k), '#fff', 0.8); return;
        }
        case 'feixe': {
          if (e.t < e.carga) { // carregando
            const kc = e.t / e.carga, r = 3 + kc * (e.grande ? 9 : 5);
            circ(c, e.x + Math.cos(e.ang) * 6, e.y + Math.sin(e.ang) * 6, r + 2, e.cor, 0.4); circ(c, e.x + Math.cos(e.ang) * 6, e.y + Math.sin(e.ang) * 6, r, e.cor); circ(c, e.x + Math.cos(e.ang) * 6, e.y + Math.sin(e.ang) * 6, r * 0.5, e.cor2);
            for (let i = 0; i < 6; i++) { const a = i + e.t * 9, d = 24 * (1 - kc); c.fillStyle = e.cor2; c.fillRect(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, 2, 2); }
            return;
          }
          const kb = (e.t - e.carga) / (e.dur - e.carga);
          const larg = kb < 0.15 ? kb / 0.15 : kb > 0.75 ? Math.max(0, 1 - (kb - 0.75) / 0.25) : 1 + Math.sin(e.t * 40) * 0.08;
          feixe(c, e.x + Math.cos(e.ang) * 6, e.y + Math.sin(e.ang) * 6, e.ang, e.len * Math.min(1, kb * 5), e.larg, e.cor, e.cor2, larg);
          return;
        }
        case 'finalKame': case 'raioHD': {
          const P = e.pal || ['#0d47a1', '#29b6f6', '#ffd54f', '#e1f5fe'];
          const ca = Math.cos(e.ang), sa = Math.sin(e.ang);
          if (e.t < e.carga) { // CARGA: aura + esfera azul/dourada crescendo entre as mãos
            const kc = e.t / e.carga, pis = (e.t * 20 | 0) % 2;
            const ux = e.x - ca * 7, uy = e.y - sa * 7 + 6;
            circ(c, ux, uy - 4, 14 + kc * 6 + pis, P[1], 0.18 + kc * 0.15); circ(c, ux, uy - 4, 10 + kc * 4, P[2], 0.12 + kc * 0.12);
            for (let i = 0; i < 4; i++) { const ax = ux + U.alea(-10, 10) | 0, ay = uy + 4 - ((e.t * 60 + i * 9) % 26); c.fillStyle = i % 2 ? P[2] : P[3]; c.fillRect(ax, ay | 0, 1, 3); }
            const r = 2 + kc * 9;
            circ(c, e.x, e.y, r + 3 + pis, P[0], 0.5); circ(c, e.x, e.y, r + 1.5, P[1]); circ(c, e.x, e.y, r, P[2], 0.85); circ(c, e.x, e.y, r * 0.6, '#ffffff');
            for (let i = 0; i < 6; i++) { const a = i * 1.047 + e.t * 7, d = (r + 10) * (1 - ((e.t * 3 + i / 6) % 1)); c.fillStyle = i % 2 ? P[2] : P[3]; c.fillRect(e.x + Math.cos(a) * d | 0, e.y + Math.sin(a) * d | 0, 2, 2); }
            if (kc > 0.6) for (let i = 0; i < 2; i++) { c.lineWidth = 1; raio(c, e.x, e.y, e.x + U.alea(-18, 18), e.y + U.alea(-18, 18), i ? P[2] : P[3], 3, 3); }
            return;
          }
          if (e.t >= e.fimRaio) return; // o raio acabou (só a explosão continua)
          // DISPARO: raio largo — borda escura, azul, faixas douradas, núcleo branco, com tremida
          const kb = (e.t - e.carga) / (e.fimRaio - e.carga);
          const abre = Math.min(1, kb / 0.08), fecha = kb > 0.82 ? Math.max(0, 1 - (kb - 0.82) / 0.18) : 1;
          const w = e.larg * abre * fecha * (1 + Math.sin(e.t * 45) * 0.07), L = e.len * Math.min(1, kb / 0.1);
          c.save(); c.translate(e.x, e.y); c.rotate(e.ang);
          const seg = 8, CAM = [[P[0], 0.62], [P[1], 0.5], [P[2], 0.34], [P[3], 0.24], ['#ffffff', 0.14]];
          for (const [cc, f] of CAM) { // ondula por segmento; uma pintura por camada (mais leve)
            c.fillStyle = cc; c.beginPath();
            for (let x = 0; x < L; x += seg) {
              const ww = w * (1 + Math.sin(x * 0.09 - e.t * 30) * 0.08) * Math.min(1, 0.55 + x / 40);
              c.rect(x, -ww * f | 0, Math.min(seg, L - x) + 1, (ww * f * 2) | 0);
            }
            c.fill();
          }
          c.globalAlpha = 0.22; c.fillStyle = P[1]; c.fillRect(0, -w * 0.95, L, w * 1.9); c.globalAlpha = 1;
          for (let i = 0; i < 14; i++) { const px = (Math.random() * L) | 0, py = U.alea(-w * 0.45, w * 0.45) | 0; c.fillStyle = i % 3 ? '#ffffff' : P[2]; c.fillRect(px, py, U.escolher([4, 7, 10]), 1); }
          for (let i = 0; i < 2; i++) { c.lineWidth = 1; raio(c, (Math.random() * L) | 0, -w * 0.6, (Math.random() * L) | 0, w * 0.6, P[3], 4, 6); }
          if (e.espiral) { c.fillStyle = P[3]; for (let x = 0; x < L; x += 2) { const yy = Math.sin(x * 0.18 - e.t * 25) * w * 0.9; c.fillRect(x, yy | 0, 2, 2); } }
          c.restore();
          // boca do raio nas mãos
          const pb = (e.t * 30 | 0) % 2;
          circ(c, e.x, e.y, w * 0.45 + pb, P[0], 0.8); circ(c, e.x, e.y, w * 0.38, P[1]); circ(c, e.x, e.y, w * 0.28, P[2]); circ(c, e.x, e.y, w * 0.18, '#ffffff');
          if (L >= e.len) { circ(c, e.ex, e.ey, w * 0.9 + pb * 2, P[1], 0.6); circ(c, e.ex, e.ey, w * 0.6, '#ffffff', 0.9); }
          return;
        }
        case 'impacto': case 'impactoKame': {
          const C1 = e.cor3 || '#1565c0', C2 = e.cor || '#4dd0ff', C3 = e.cor2 || '#ffd54f'; // IMPACTO: clarão, anéis de choque, bola de fogo azul/dourada
          const r = e.r;
          if (k < 0.15) circ(c, e.x, e.y, r * 1.1 * (k / 0.15), '#ffffff', 0.9);
          circ(c, e.x, e.y, r * (0.35 + k * 0.65), C1, 0.55 * (1 - k));
          circ(c, e.x, e.y, r * (0.25 + k * 0.5), C2, 0.7 * (1 - k));
          circ(c, e.x, e.y, r * (0.2 + k * 0.3) * (1 - k * 0.5), C3, 0.85 * (1 - k));
          circ(c, e.x, e.y, r * 0.25 * (1 - k), '#ffffff');
          anel(c, e.x, e.y, r * (0.4 + k), '#ffffff', 3, 1 - k);
          if (e.grande) { anel(c, e.x, e.y, r * k * 1.6, C3, 2, (1 - k) * 0.8); anel(c, e.x, e.y, r * Math.max(0, k - 0.2) * 2, C2, 1, (1 - k) * 0.6); }
          for (let i = 0; i < 10; i++) { const a = i * 0.628 + e.x, d = r * (0.3 + k * 1.1); c.globalAlpha = 1 - k; c.fillStyle = i % 2 ? C3 : '#fff'; c.fillRect(e.x + Math.cos(a) * d | 0, e.y + Math.sin(a) * d | 0, 2, 2); }
          c.globalAlpha = 1; return;
        }
        case 'espadaKi': {
          const kb = k;
          c.save(); c.translate(e.x, e.y); c.rotate(e.ang + Math.sin(kb * Math.PI) * 0.12);
          const w = 10 * (kb < 0.2 ? kb / 0.2 : kb > 0.8 ? (1 - kb) / 0.2 : 1);
          c.globalAlpha = 0.4; c.fillStyle = e.cor; c.fillRect(0, -w, e.len, w * 2);
          c.globalAlpha = 1; c.fillStyle = e.cor; c.beginPath(); c.moveTo(0, -w / 2); c.lineTo(e.len, 0); c.lineTo(0, w / 2); c.fill();
          c.fillStyle = e.cor2; c.beginPath(); c.moveTo(0, -w / 4); c.lineTo(e.len * 0.95, 0); c.lineTo(0, w / 4); c.fill();
          c.restore(); return;
        }
        case 'getsuga': case 'hiken': {
          if (e.px == null) return;
          for (let j = 3; j >= 1; j--) { // imagens residuais (rastro)
            c.save(); c.globalAlpha = 0.18 * (4 - j); c.translate(e.px - Math.cos(e.ang) * j * 10, e.py - Math.sin(e.ang) * j * 10); c.rotate(e.ang);
            c.fillStyle = e.tipo === 'getsuga' ? e.cor2 : '#ff6d00'; c.beginPath(); c.arc(0, 0, e.larg / 2, -1.3, 1.3); c.arc(-5, 0, e.larg / 2 - 1, 1.2, -1.2, true); c.fill(); c.restore();
          }
          c.globalAlpha = 1;
          c.save(); c.translate(e.px, e.py); c.rotate(e.ang);
          if (e.tipo === 'getsuga') { // meia-lua negra com borda vermelha
            c.fillStyle = e.cor2; c.beginPath(); c.arc(0, 0, e.larg / 2 + 2, -1.4, 1.4); c.arc(-6, 0, e.larg / 2, 1.3, -1.3, true); c.fill();
            c.fillStyle = e.cor; c.beginPath(); c.arc(0, 0, e.larg / 2, -1.35, 1.35); c.arc(-5, 0, e.larg / 2 - 1, 1.25, -1.25, true); c.fill();
            c.globalAlpha = 0.35; c.fillStyle = e.cor; c.fillRect(-40, -e.larg / 3, 34, e.larg / 1.5); c.globalAlpha = 1;
          } else { // punho de fogo
            c.globalAlpha = 0.5; c.fillStyle = '#ff6d00'; c.fillRect(-36, -e.larg / 2, 36, e.larg); c.globalAlpha = 1;
            circ(c, 0, 0, e.larg / 2 + 2, '#ff6d00'); circ(c, 0, 0, e.larg / 2 - 2, '#ffab00'); circ(c, 2, 0, e.larg / 4, '#fff59d');
            c.fillStyle = '#5d2c0f'; c.fillRect(2, -3, 5, 6);
          }
          c.restore(); return;
        }
        case 'espiral': {
          for (let i = 0; i < 3; i++) anel(c, e.x, e.y, e.r * (0.3 + k * 0.7) - i * 4, i ? e.cor2 : e.cor, 2, 1 - k);
          for (let i = 0; i < 10; i++) { const a = e.t * 14 + i * 0.63, d = e.r * k * (0.4 + (i % 3) * 0.25); c.fillStyle = i % 2 ? e.cor : '#fff'; c.fillRect(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d * 0.7, 2, 2); }
          circ(c, e.x, e.y, 6 * (1 - k), '#fff'); return;
        }
        case 'rachadura': { // Gura Gura no Mi: o ar racha como vidro e as ondas de choque espalham
          const vx = e.x, vy = e.y - (e.vidro ? 16 : 0);
          c.strokeStyle = '#ffffff'; c.lineWidth = e.vidro ? 1 : 1.5; c.globalAlpha = 1 - k;
          for (const a of e.linhas) { let x = vx, y = vy; c.beginPath(); c.moveTo(x, y); for (let s2 = 1; s2 <= (e.vidro ? 5 : 4); s2++) { const aa = a + (s2 % 2 ? 0.25 : -0.25); x += Math.cos(aa) * 8; y += Math.sin(aa) * 8; c.lineTo(x, y); if (e.vidro && s2 === 2) { c.lineTo(x + Math.cos(a + 1.1) * 6, y + Math.sin(a + 1.1) * 6); c.moveTo(x, y); } } c.stroke(); }
          if (e.vidro) { // anéis de trinca + cacos caindo
            c.beginPath(); for (let q = 0; q < e.linhas.length; q++) { const a = e.linhas[q], b2 = e.linhas[(q + 1) % e.linhas.length], d = 15 + (q % 2) * 3; if (q === 0) c.moveTo(vx + Math.cos(a) * d, vy + Math.sin(a) * d); c.lineTo(vx + Math.cos(b2) * d, vy + Math.sin(b2) * d); } c.stroke();
            for (let q = 0; q < e.linhas.length; q++) { const a = e.linhas[q] + 0.3, d = 10 + k * 26, sx = vx + Math.cos(a) * d, sy = vy + Math.sin(a) * d + k * k * 22; c.globalAlpha = 0.6 * (1 - k); c.fillStyle = q % 2 ? '#e0f7fa' : '#ffffff'; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + 4, sy + 1); c.lineTo(sx + 1, sy + 5); c.fill(); }
          }
          c.globalAlpha = 1;
          for (let q = 0; q < 3; q++) { const kk = U.lim((e.t - q * 0.15) / 0.6, 0, 1); if (kk > 0 && kk < 1) { anel(c, e.x, e.y, e.r * kk, '#fff', 3 - q, 1 - kk); anel(c, e.x, e.y, e.r * kk * 0.75, e.cor, 2, (1 - kk) * 0.8); } }
          circ(c, vx, vy, 10 * (1 - k), '#fff', 0.9); return;
        }
        case 'petalas': {
          for (const p of e.ps) {
            const a = p.a + e.t * p.v, d = e.r * p.d * Math.min(1, e.t * 3);
            c.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 1;
            c.fillStyle = (p.v > 3.5 ? e.cor2 : e.cor); c.fillRect(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d * 0.75, 2, 1);
          }
          circ(c, e.x, e.y, e.r, e.cor, 0.12); return;
        }
        case 'corte': {
          let a0 = e.ang - e.meia, a1 = e.ang + e.meia; if (e.volta) { const t0 = a0; a0 = a1; a1 = t0; }
          const ks = Math.min(1, k * 2.5), aa = a0 + (a1 - a0) * ks, fade = k < 0.4 ? 1 : 1 - (k - 0.4) / 0.6, R = e.r * 0.72, ccw = a1 < a0;
          c.globalAlpha = 0.16 * fade; c.fillStyle = e.cor; c.beginPath(); c.moveTo(e.x, e.y); c.arc(e.x, e.y, e.r, a0, aa, ccw); c.fill();
          c.globalAlpha = 0.5 * fade; c.strokeStyle = e.cor; c.lineWidth = 3; c.beginPath(); c.arc(e.x, e.y, R, a0, aa, ccw); c.stroke();
          for (let i = 0; i < 3; i++) { const ai = aa - (a1 - a0) * (0.12 + i * 0.12); c.globalAlpha = fade * (0.95 - i * 0.25); c.strokeStyle = i ? e.cor : (e.cor2 || '#ffffff'); c.lineWidth = 7 - i * 2; c.beginPath(); c.arc(e.x, e.y, R - i, ccw ? Math.min(a0, ai) : Math.max(a0, ai), aa, ccw); c.stroke(); }
          c.globalAlpha = fade; c.strokeStyle = '#ffffff'; c.lineWidth = 1; c.beginPath(); c.arc(e.x, e.y, R, a0, aa, ccw); c.stroke();
          if (ks < 1) circ(c, e.x + Math.cos(aa) * R, e.y + Math.sin(aa) * R, 3, '#ffffff', fade);
          c.globalAlpha = 1; return;
        }
        case 'chidori': {
          c.lineWidth = 1.5; c.globalAlpha = 1 - k * 0.7;
          for (let i = 0; i < 7; i++) { const a = e.ang - e.meia + (e.meia * 2) * (i / 6); raio(c, e.x, e.y, e.x + Math.cos(a) * e.r, e.y + Math.sin(a) * e.r, i % 2 ? e.cor : e.cor2, 8, 5); }
          c.globalAlpha = 1; circ(c, e.x, e.y, 6 + Math.random() * 3, e.cor2); return;
        }
        case 'gatling': {
          for (let i = 0; i < 9; i++) {
            const a = e.ang + U.alea(-e.meia, e.meia), d = (e.t * 600 + i * 40) % e.r;
            const x = e.x + Math.cos(a) * d, y = e.y + Math.sin(a) * d;
            c.fillStyle = '#000'; c.fillRect(x - 3, y - 3, 7, 7); c.fillStyle = '#f6c9a0'; c.fillRect(x - 2, y - 2, 5, 5);
            c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(x - Math.cos(a) * 10, y - Math.sin(a) * 10, 6, 1);
          }
          return;
        }
        case 'despertar': {
          for (let q = 0; q < 3; q++) anel(c, e.x, e.y, 8 + (k + q * 0.25) % 1 * 120, e.cor, 2, 1 - ((k + q * 0.25) % 1));
          return;
        }
        case 'meteoro': {
          // 0-0.5: Broly ergue a esfera • 0.5-1.3: cai no centro • 1.3+: explosão enorme
          const t = e.t;
          if (t < 1.3) {
            const sobe = Math.min(1, t / 0.5), cai = Math.max(0, (t - 0.5) / 0.8);
            const sx = e.x + (e.ax - e.x) * cai, sy = (e.y - 30 - 50 * sobe) + (e.ay - (e.y - 80)) * cai * cai;
            const r = 8 + 26 * sobe + 8 * cai;
            circ(c, sx, sy, r * 1.5, e.cor, 0.3);
            circ(c, sx, sy, r + 2, '#1b5e20'); circ(c, sx, sy, r, e.cor); circ(c, sx - r * 0.2, sy - r * 0.2, r * 0.55, e.cor2); circ(c, sx - r * 0.25, sy - r * 0.25, r * 0.2, '#ffffff');
            for (let i = 0; i < 10; i++) { const a = t * 9 + i * 0.63, d = r * (0.35 + (i % 3) * 0.22); c.fillStyle = i % 2 ? '#ffffff' : '#1b5e20'; c.fillRect(sx + Math.cos(a) * d | 0, sy + Math.sin(a) * d | 0, 2, 2); }
            for (let i = 0; i < 6; i++) { const a = td.t / 5 + i; c.fillStyle = e.cor2; c.fillRect(sx + Math.cos(a) * r * 1.2, sy + Math.sin(a) * r * 1.2, 2, 2); }
          } else {
            const kk = (t - 1.3) / (e.dur - 1.3);
            const R = e.raio || 200;
            circ(c, e.ax, e.ay + 40, R * (0.3 + kk * 0.7), e.cor, Math.max(0, 0.5 * (1 - kk)));
            anel(c, e.ax, e.ay + 40, R * (0.2 + kk * 0.8), e.cor2, 4, 1 - kk);
            anel(c, e.ax, e.ay + 40, R * kk * 0.6, e.cor, 3, 1 - kk);
          }
          return;
        }
        case 'kurohitsugi': {
          for (const x of e.alvos) {
            if (x.morto && e.t > 1.05) continue;
            const kk = Math.min(1, e.t / 0.8), w = 14, h = 20, xx = x.x - w / 2, yy = x.y - h + 4;
            c.fillStyle = '#000'; c.globalAlpha = 0.9;
            c.fillRect(xx, yy, w * kk, 2); c.fillRect(xx, yy + h - 2, w * kk, 2); c.fillRect(xx, yy, 2, h * kk); c.fillRect(xx + w - 2, yy, 2, h * kk);
            if (kk >= 1) { c.fillStyle = '#12001f'; c.fillRect(xx, yy, w, h); c.fillStyle = e.cor; for (let s = 0; s < 4; s++) c.fillRect(xx + 2 + s * 3, yy - 3 + (s % 2) * 2, 1, 5); c.fillStyle = e.cor2; c.fillRect(xx + 2, yy + 3, w - 4, 1); c.fillRect(xx + w / 2 - 0.5, yy + 2, 1, h - 4); }
            if (e.t > 0.85 && e.t < 1.3) { const ks = Math.min(1, (e.t - 0.85) / 0.12); c.fillStyle = '#000'; for (let s = 0; s < 6; s++) { const a = s * 1.05 + 0.3, l = 12 * ks; c.save(); c.translate(x.x, yy + h / 2); c.rotate(a); c.fillRect(0, -1, l, 2); c.restore(); } }
            c.globalAlpha = 1;
          }
          return;
        }
        case 'ossos': {
          if (e.px == null) return;
          c.save(); c.translate(e.px, e.py); c.rotate(e.ang);
          for (let i = 0; i < 4; i++) { const yy = (i - 1.5) * 4; c.fillStyle = '#9e9e9e'; c.fillRect(-14 + i * 2, yy - 1, 16, 3); c.fillStyle = e.cor; c.fillRect(-13 + i * 2, yy - 1, 14, 2); c.fillRect(1 + i * 2, yy - 2, 2, 4); }
          c.globalAlpha = 0.3; c.fillStyle = e.cor2; c.fillRect(-40, -8, 30, 16); c.globalAlpha = 1;
          c.restore(); return;
        }
        case 'sopro': {
          const al = e.t > e.dur - 0.4 ? (e.dur - e.t) / 0.4 : 1, rr = e.r * Math.min(1, e.t / 0.35);
          c.globalAlpha = 0.45 * al; c.fillStyle = e.cor; c.beginPath(); c.moveTo(e.x, e.y); c.arc(e.x, e.y, rr, e.ang - e.meia, e.ang + e.meia); c.fill();
          c.globalAlpha = 0.6 * al; c.fillStyle = e.cor2; c.beginPath(); c.moveTo(e.x, e.y); c.arc(e.x, e.y, rr * 0.6, e.ang - e.meia * 0.6, e.ang + e.meia * 0.6); c.fill();
          for (let i = 0; i < 14; i++) { const a = e.ang + U.alea(-e.meia, e.meia), d = U.alea(0, rr); c.globalAlpha = al; c.fillStyle = i % 3 ? '#ff6d00' : '#fff59d'; c.fillRect(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, 3, 3); }
          c.globalAlpha = 1; return;
        }
        case 'zanka': {
          const al = e.t > e.dur - 0.5 ? (e.dur - e.t) / 0.5 : Math.min(1, e.t / 0.3);
          c.globalAlpha = 0.28 * al; c.fillStyle = '#ff3d00'; c.fillRect(-80, -80, td.M.W + 160, td.M.H + 160);
          c.globalAlpha = 0.9 * al;
          for (const [cor, dx, lw, fh] of [['#ff3d00', -2, 5, 1], ['#ffab00', -1, 3, 0.7], ['#fff59d', 0, 1, 0.35]]) { // uma pintura por cor
            c.fillStyle = cor; c.beginPath();
            for (const f of e.chamas) {
              const kk = U.lim((e.t - f.d) / 0.4, 0, 1); if (kk <= 0) continue;
              const h = f.h * kk * (0.8 + Math.sin(e.t * 20 + f.x) * 0.2);
              c.rect(f.x + dx, f.y - h * fh, lw, h * fh);
            }
            c.fill();
          }
          c.globalAlpha = 1; return;
        }
        case 'corrente': { // relâmpago pulando de alvo em alvo (Killua)
          const al = 1 - k; c.lineWidth = 2;
          for (let i = 1; i < e.pts.length; i++) { const a = e.pts[i - 1], b = e.pts[i]; c.globalAlpha = al; raio(c, a.x, a.y, b.x, b.y, i % 2 ? e.cor : e.cor2, 5, 4); c.globalAlpha = al * 0.5; circ(c, b.x, b.y, 5, e.cor2); }
          c.lineWidth = 1; c.globalAlpha = al; raio(c, e.pts[0].x, e.pts[0].y, e.pts[Math.min(1, e.pts.length - 1)].x, e.pts[Math.min(1, e.pts.length - 1)].y, '#ffffff', 4, 2); c.globalAlpha = 1; return;
        }
        case 'chiclete': { // Bungee Gum: fios cor-de-rosa grudando todos no alvo
          const al = 1 - k, puxa = Math.min(1, e.t / 0.35); c.lineWidth = 2; c.globalAlpha = al;
          for (const p of e.pts) { c.strokeStyle = e.cor; c.beginPath(); c.moveTo(e.x, e.y); c.quadraticCurveTo((e.x + p.x) / 2, (e.y + p.y) / 2 + 8, e.x + (p.x - e.x) * (1 - puxa * 0.85), e.y + (p.y - e.y) * (1 - puxa * 0.85)); c.stroke(); }
          circ(c, e.x, e.y, 5, e.cor2, al); c.lineWidth = 1; c.globalAlpha = 1; return;
        }
        case 'nevoa': { // Shamak: nuvem de trevas
          const al = e.t > e.dur - 0.4 ? (e.dur - e.t) / 0.4 : Math.min(1, e.t / 0.2);
          for (const b of e.bolas) { const x = e.x + Math.cos(b.a + e.t * 0.6) * e.r * b.d, y = e.y + Math.sin(b.a + e.t * 0.6) * e.r * b.d * 0.55; circ(c, x, y, e.r * 0.42, '#0c0614', 0.55 * al); circ(c, x, y - 2, e.r * 0.26, e.cor, 0.5 * al); }
          for (let i = 0; i < 6; i++) { c.globalAlpha = al; c.fillStyle = e.cor2; c.fillRect(e.x + Math.cos(i + e.t * 3) * e.r * 0.6 | 0, e.y + Math.sin(i * 2 + e.t * 2) * e.r * 0.3 | 0, 1, 1); }
          c.globalAlpha = 1; return;
        }
        case 'gelo': { // Icicle: estacas de gelo cravadas no chão
          const al = e.t > e.dur - 0.4 ? (e.dur - e.t) / 0.4 : 1, kk = Math.min(1, e.t / 0.12);
          for (const p of e.pts) {
            const h = 12 * kk; c.globalAlpha = 0.9 * al;
            c.fillStyle = e.cor; c.beginPath(); c.moveTo(p.x - 4, p.y + 3); c.lineTo(p.x, p.y - h); c.lineTo(p.x + 4, p.y + 3); c.closePath(); c.fill();
            c.fillStyle = e.cor2; c.beginPath(); c.moveTo(p.x - 1, p.y + 2); c.lineTo(p.x, p.y - h + 2); c.lineTo(p.x + 1, p.y + 2); c.closePath(); c.fill();
          }
          c.globalAlpha = 0.18 * al; c.fillStyle = e.cor2; c.beginPath(); c.ellipse(e.x, e.y + 2, 30, 12, 0, 0, 7); c.fill(); c.globalAlpha = 1; return;
        }
        case 'nevasca': { // Puck: o mapa todo congela
          const al = e.t > e.dur - 0.5 ? (e.dur - e.t) / 0.5 : Math.min(1, e.t / 0.4);
          c.globalAlpha = 0.22 * al; c.fillStyle = '#b3e5fc'; c.fillRect(-80, -80, td.M.W + 160, td.M.H + 160);
          for (const f of e.flocos) { const y = (f.y + e.t * f.v) % td.M.H, x = f.x + Math.sin(e.t * 2 + f.y) * 6; c.globalAlpha = 0.9 * al; c.fillStyle = '#ffffff'; c.fillRect(x | 0, y | 0, 2, 2); }
          if (e.t < 1.6) { // o gato gigante
            const k2 = Math.min(1, e.t / 0.5), x = td.centroVista().x, y = td.centroVista().y - 16;
            c.globalAlpha = 0.75 * al * k2; c.fillStyle = '#cfd8dc'; c.beginPath(); c.ellipse(x, y, 40 * k2, 30 * k2, 0, 0, 7); c.fill();
            c.beginPath(); c.moveTo(x - 34 * k2, y - 14 * k2); c.lineTo(x - 26 * k2, y - 44 * k2); c.lineTo(x - 12 * k2, y - 24 * k2); c.fill();
            c.beginPath(); c.moveTo(x + 34 * k2, y - 14 * k2); c.lineTo(x + 26 * k2, y - 44 * k2); c.lineTo(x + 12 * k2, y - 24 * k2); c.fill();
            c.fillStyle = '#ffd54f'; c.fillRect(x - 16 * k2, y - 6 * k2, 7 * k2, 6 * k2); c.fillRect(x + 9 * k2, y - 6 * k2, 7 * k2, 6 * k2);
            c.fillStyle = '#000'; c.fillRect(x - 13 * k2, y - 6 * k2, 2 * k2, 6 * k2); c.fillRect(x + 12 * k2, y - 6 * k2, 2 * k2, 6 * k2);
          }
          c.globalAlpha = 1; return;
        }
        case 'mangual': { // Morningstar: bola de ferro com espinhos girando presa na corrente
          const a = e.t * 13, x = e.x + Math.cos(a) * e.r, y = e.y + Math.sin(a) * e.r * 0.5, al = 1 - Math.max(0, (e.t - e.dur + 0.2) / 0.2);
          c.globalAlpha = 0.25 * al; c.strokeStyle = e.oni ? '#80d8ff' : e.cor2; c.lineWidth = 3; c.beginPath(); c.ellipse(e.x, e.y, e.r, e.r * 0.5, 0, a - 1.2, a); c.stroke();
          c.globalAlpha = al; c.strokeStyle = '#78909c'; c.lineWidth = 1; c.setLineDash([2, 1]); c.beginPath(); c.moveTo(e.x, e.y - 8); c.lineTo(x, y); c.stroke(); c.setLineDash([]);
          circ(c, x, y, 5, '#263238', al); circ(c, x, y, 4, e.cor, al); circ(c, x - 1, y - 1, 1.5, '#ffffff', al);
          c.fillStyle = '#263238'; for (let i = 0; i < 6; i++) { const b = i * 1.047 + e.t * 4; c.fillRect(x + Math.cos(b) * 6 - 1 | 0, y + Math.sin(b) * 6 - 1 | 0, 2, 2); }
          c.globalAlpha = 1; c.lineWidth = 1; return;
        }
        case 'maos_inv': { // Mãos Invisíveis: mãos de sombra saem do chão e apertam
          const al = e.t > e.dur - 0.3 ? (e.dur - e.t) / 0.3 : Math.min(1, e.t / 0.2);
          for (const a of e.alvos) {
            if (a.morto) continue;
            for (let i = 0; i < 2; i++) {
              const s = i ? 1 : -1, x0 = a.x + s * 10, y0 = a.y + 6, aperta = Math.sin(e.t * 9) * 1.5;
              c.globalAlpha = 0.75 * al; c.strokeStyle = e.cor; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + s * 4, a.y - 6, a.x + s * (5 - aperta), a.y - 10); c.stroke();
              c.strokeStyle = e.cor2; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + s * 4, a.y - 6, a.x + s * (5 - aperta), a.y - 10); c.stroke();
              c.fillStyle = e.cor; for (let d = 0; d < 3; d++) c.fillRect(a.x + s * (4 - aperta) - 1, a.y - 13 + d * 2, 2, 1);
            }
          }
          c.globalAlpha = 1; c.lineWidth = 1; return;
        }
        case 'reid': { // Reinhard: um corte dourado atravessa o mapa
          const k2 = U.lim((e.t - 0.35) / 0.25, 0, 1), al = e.t > e.dur - 0.4 ? (e.dur - e.t) / 0.4 : 1, y = e.y;
          if (e.t < 0.45) { anel(c, e.x, e.y - 4, 6 + e.t * 30, e.cor, 2, 0.8); circ(c, e.x, e.y - 4, 4, e.cor2, 0.9); }
          if (k2 > 0) {
            const w = td.M.W * k2;
            c.globalAlpha = 0.35 * al; c.fillStyle = e.cor; c.fillRect(0, y - 14, w, 28);
            c.globalAlpha = 0.9 * al; c.fillStyle = e.cor; c.fillRect(0, y - 5, w, 10); c.fillStyle = e.cor2; c.fillRect(0, y - 2, w, 4);
            for (let i = 0; i < 14; i++) { c.fillStyle = '#ffffff'; c.fillRect((i * 37 + e.t * 400) % w | 0, y - 10 + (i * 7) % 20, 6, 1); }
          }
          c.globalAlpha = 1; return;
        }
        case 'retorno': { // RETORNO PELA MORTE: o relógio gira pra trás
          const al = e.t > e.dur - 0.5 ? (e.dur - e.t) / 0.5 : Math.min(1, e.t / 0.2), x = e.x, y = e.y;
          c.globalAlpha = 0.45 * al; c.fillStyle = '#12002a'; c.fillRect(-80, -80, td.M.W + 160, td.M.H + 160);
          anel(c, x, y, 40, '#b39ddb', 3, al); anel(c, x, y, 34, '#4a148c', 1, al);
          for (let i = 0; i < 12; i++) { const a = i * 0.5236; c.globalAlpha = al; c.fillStyle = '#e1bee7'; c.fillRect(x + Math.cos(a) * 36 - 1 | 0, y + Math.sin(a) * 36 - 1 | 0, 2, 2); }
          const h = -e.t * 9, m = -e.t * 2.5;
          c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(h) * 28, y + Math.sin(h) * 28); c.stroke();
          c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(m) * 18, y + Math.sin(m) * 18); c.stroke();
          c.globalAlpha = 1; c.lineWidth = 1; return;
        }
        case 'cupula': { // Barreira do Griamore: cúpula translúcida
          const al = e.t > e.dur - 0.3 ? (e.dur - e.t) / 0.3 : Math.min(1, e.t / 0.15);
          c.globalAlpha = 0.22 * al; c.fillStyle = e.cor; c.beginPath(); c.arc(e.x, e.y, e.r, Math.PI, 0); c.fill();
          c.globalAlpha = 0.8 * al; c.strokeStyle = e.cor2; c.lineWidth = 1; c.beginPath(); c.arc(e.x, e.y, e.r, Math.PI, 0); c.stroke();
          for (let i = 0; i < 5; i++) { const a = Math.PI + (i + 0.5) * Math.PI / 5; c.fillStyle = '#ffffff'; c.fillRect(e.x + Math.cos(a) * e.r * 0.8 | 0, e.y + Math.sin(a) * e.r * 0.8 | 0, 1, 1); }
          c.globalAlpha = 1; return;
        }
        case 'tornado': { // Howzer: redemoinho de vento que avança
          const d = e.len * k, x = e.x + Math.cos(e.ang) * d, y = e.y + Math.sin(e.ang) * d, al = 1 - k * 0.6;
          for (let i = 0; i < 6; i++) { const w = 4 + i * 2.2, yy = y - i * 4, s = Math.sin(e.t * 30 + i) * 2; c.globalAlpha = al * (0.5 + i * 0.07); c.strokeStyle = i % 2 ? e.cor : e.cor2; c.lineWidth = 2; c.beginPath(); c.ellipse(x + s, yy, w, 1.8, 0, 0, 7); c.stroke(); }
          c.globalAlpha = 1; c.lineWidth = 1; return;
        }
        case 'cubo': { // Merlin: cubo de luz em volta do inimigo preso
          const a = e.alvoE, x = a && !a.morto ? a.x : e.x, y = a && !a.morto ? a.y - 8 : e.y, al = e.t > e.dur - 0.3 ? (e.dur - e.t) / 0.3 : 1;
          if (a && a.morto && e.t < e.dur - 0.3) e.t = e.dur - 0.3;
          const s = 10 + Math.sin(e.t * 6) * 0.6;
          c.globalAlpha = 0.25 * al; c.fillStyle = e.cor; c.fillRect(x - s, y - s, s * 2, s * 2);
          c.globalAlpha = 0.9 * al; c.strokeStyle = e.cor2; c.lineWidth = 1; c.strokeRect(x - s + 0.5, y - s + 0.5, s * 2 - 1, s * 2 - 1);
          c.strokeStyle = e.cor; c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x - s + 4, y - s - 4); c.lineTo(x + s + 4, y - s - 4); c.lineTo(x + s, y - s); c.moveTo(x + s + 4, y - s - 4); c.lineTo(x + s + 4, y + s - 4); c.lineTo(x + s, y + s); c.stroke();
          c.globalAlpha = 1; return;
        }
        case 'sol': { // Rising Sun: um sol vermelho em miniatura sobe e explode
          const kk = Math.min(1, e.t / 0.6), al = e.t > e.dur - 0.3 ? (e.dur - e.t) / 0.3 : 1, rr = e.r * 0.35 * kk;
          circ(c, e.x, e.y, rr * 1.6, e.cor, 0.25 * al); circ(c, e.x, e.y, rr, e.cor, al); circ(c, e.x, e.y, rr * 0.6, e.cor2, al); circ(c, e.x, e.y, rr * 0.25, '#ffffff', al);
          for (let i = 0; i < 10; i++) { const a = i * 0.628 + e.t * 2; c.globalAlpha = al * 0.8; c.fillStyle = e.cor2; c.fillRect(e.x + Math.cos(a) * rr * 1.3 - 1, e.y + Math.sin(a) * rr * 1.3 - 1, 2, 2); }
          c.globalAlpha = 1; return;
        }
        case 'maos': { // Bodhisattva: palmas douradas gigantes descendo sobre os inimigos
          for (const p of e.pts) {
            const kk = U.lim((e.t - p.t0) / 0.18, 0, 1), sai = U.lim((e.t - p.t0 - 0.3) / 0.3, 0, 1), al = 1 - sai;
            const y = p.y - 50 * (1 - kk);
            c.globalAlpha = 0.35 * al; c.fillStyle = e.cor; c.beginPath(); c.ellipse(p.x, p.y + 4, 16, 5, 0, 0, 7); c.fill();
            c.globalAlpha = al; c.fillStyle = '#5a3a00'; c.fillRect(p.x - 11, y - 18, 22, 22); c.fillStyle = e.cor; c.fillRect(p.x - 10, y - 17, 20, 20);
            c.fillStyle = e.cor2; for (let i = 0; i < 4; i++) c.fillRect(p.x - 9 + i * 5, y - 26, 4, 10); c.fillRect(p.x + 10, y - 12, 6, 4);
            c.fillStyle = '#5a3a00'; c.fillRect(p.x - 2, y - 10, 4, 4);
          }
          c.globalAlpha = 1; return;
        }
        case 'portal': {
          const al = e.t > e.dur - 0.3 ? (e.dur - e.t) / 0.3 : 1, rr = e.r * Math.min(1, e.t / 0.3);
          c.globalAlpha = 0.5 * al; c.fillStyle = '#12001f'; c.beginPath(); c.ellipse(e.x, e.y, rr, rr * 0.6, 0, 0, 7); c.fill();
          for (let i = 0; i < 3; i++) { c.globalAlpha = al; c.strokeStyle = i % 2 ? e.cor2 : e.cor; c.lineWidth = 2; c.beginPath(); c.ellipse(e.x, e.y, rr * (1 - i * 0.25), rr * 0.6 * (1 - i * 0.25), e.t * (3 + i), 0.3, 5.6); c.stroke(); }
          c.globalAlpha = 1; return;
        }
        case 'corrupcao': { // rachaduras roxas no tempo enquanto dura
          const al = e.t > e.dur - 0.6 ? (e.dur - e.t) / 0.6 : Math.min(1, e.t / 0.4);
          c.globalAlpha = 0.22 * al; c.fillStyle = '#12001f'; c.fillRect(-80, -80, td.M.W + 160, td.M.H + 160);
          c.lineWidth = 1;
          for (const r of e.rachas) { c.globalAlpha = al * (0.5 + 0.5 * Math.sin(e.t * 6 + r.x)); raio(c, r.x, r.y, r.x + Math.cos(r.a) * r.l, r.y + Math.sin(r.a) * r.l, Math.floor(r.x) % 2 ? e.cor2 : e.cor, 4, 3); }
          c.globalAlpha = 1; return;
        }
        case 'sombras': { // soldados de sombra subindo do chão (Arise)
          for (const p of e.pts) {
            const sub = Math.min(1, e.t / 0.45), al = e.t > e.dur - 0.4 ? (e.dur - e.t) / 0.4 : 1;
            c.globalAlpha = 0.5 * al; c.fillStyle = '#0d0618'; c.beginPath(); c.ellipse(p.x, p.y + 6, 9, 3.5, 0, 0, 7); c.fill();
            c.globalAlpha = 0.9 * al; c.fillStyle = '#1a0b3d';
            const h = 18 * sub, y0 = p.y + 6 - h;
            c.fillRect(p.x - 4, y0 + 5, 8, h - 5); c.beginPath(); c.arc(p.x, y0 + 3, 4, 0, 7); c.fill();
            c.fillStyle = e.cor; c.fillRect(p.x - 5, y0 + 6, 1, Math.max(0, h - 7)); c.fillRect(p.x + 4, y0 + 6, 1, Math.max(0, h - 7));
            c.fillStyle = e.cor2; c.fillRect(p.x + 1, y0 + 2, 2, 1); c.fillRect(p.x - 2, y0 + 2, 1, 1);
            if (e.t > 0.5 && Math.floor(e.t * 4) % 2) { c.globalAlpha = 0.6 * al; c.strokeStyle = e.cor2; c.lineWidth = 1; c.beginPath(); c.arc(p.x, p.y, e.r * 0.8, -0.8, 0.8); c.stroke(); }
          }
          c.globalAlpha = 1; return;
        }
        case 'monarca': { // névoa roxa + exército de sombras no mapa todo
          const al = e.t > e.dur - 0.5 ? (e.dur - e.t) / 0.5 : Math.min(1, e.t / 0.4);
          for (const s of e.soldados) {
            const kk = U.lim((e.t - s.d) / 0.5, 0, 1); if (kk <= 0) continue;
            const h = 16 * kk, y0 = s.y - h;
            c.globalAlpha = 0.85 * al; c.fillStyle = '#12072a'; c.fillRect(s.x - 3, y0 + 4, 6, h - 4); c.beginPath(); c.arc(s.x, y0 + 2, 3.5, 0, 7); c.fill();
            c.fillStyle = e.cor2; c.fillRect(s.x, y0 + 1, 2, 1);
            if (e.t > 1.0 && Math.floor(e.t * 8 + s.x) % 3 === 0) { c.fillStyle = e.cor; c.fillRect(s.x + 3, y0 + 5, 6, 1); }
          }
          c.globalAlpha = 0.25 * al; c.fillStyle = e.cor; c.fillRect(0, td.M.H - 72, td.M.W, 72);
          c.globalAlpha = al; c.font = '10px "Press Start 2P", monospace'; c.textAlign = 'center';
          if (e.t < 1.2) { c.fillStyle = '#000'; const cv = td.centroVista(); c.fillText('ARISE', cv.x + 1, cv.y + 5); c.fillStyle = e.cor2; c.fillText('ARISE', cv.x, cv.y + 4); }
          c.globalAlpha = 1; return;
        }
        case 'susanoo': { // o guerreiro de chakra roxo aparece atrás e atira flechas em todos
          const kk = Math.min(1, e.t / 0.5), al = e.t > e.dur - 0.4 ? (e.dur - e.t) / 0.4 : kk;
          c.globalAlpha = 0.55 * al; c.fillStyle = e.cor;
          const x = e.x, y = e.y + 8;
          c.beginPath(); c.ellipse(x, y - 38, 16, 18, 0, 0, 7); c.fill(); // cabeça
          c.fillRect(x - 26, y - 22, 52, 30); // tronco
          c.fillStyle = e.cor2; for (let i = 0; i < 4; i++) c.fillRect(x - 18, y - 16 + i * 6, 36, 2); // costelas
          c.fillRect(x - 8, y - 42, 5, 3); c.fillRect(x + 3, y - 42, 5, 3); // olhos
          c.fillStyle = e.cor; c.fillRect(x - 40, y - 30, 12, 34); c.fillRect(x + 28, y - 30, 12, 34); // braços
          c.fillStyle = e.cor2; for (let i = 0; i < 9; i++) { const fx = x - 32 + i * 8, h = 4 + ((e.t * 30 + i * 5) % 6); c.fillRect(fx, y - 56 - h + Math.abs(i - 4) * 3, 2, h); } // chamas de chakra
          c.globalAlpha = 1;
          if (e.t > 0.7) for (const a of e.alvos) { // flechas
            const kf = Math.min(1, (e.t - 0.7) / 0.45);
            const fx = x + (a.x - x) * kf, fy = (y - 30) + (a.y - 8 - (y - 30)) * kf;
            c.strokeStyle = e.cor2; c.lineWidth = 2; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx - (a.x - x) * 0.08, fy - (a.y - y) * 0.08); c.stroke();
          }
          return;
        }
      }
    },

    /** visual dos ataques normais (rápidos) */
    golpe(c, e, k) {
      E.golpeBase(c, e, k);
      const f = e.forma;
      if (f.tipo === 'reta' || f.tipo === 'cone') { // impacto pequeno no alvo
        if (k < 0.3) return;
        const ki = (k - 0.3) / 0.7, s = 5 * (1 - ki) + 1;
        c.globalAlpha = 1 - ki; c.fillStyle = e.cor; c.fillRect(e.ax - s - 1 | 0, e.ay - 1 | 0, (s + 1) * 2, 3); c.fillRect(e.ax - 1 | 0, e.ay - s - 1 | 0, 3, (s + 1) * 2);
        c.fillStyle = '#ffffff'; c.fillRect(e.ax - s | 0, e.ay | 0, s * 2, 1); c.fillRect(e.ax | 0, e.ay - s | 0, 1, s * 2); c.globalAlpha = 1;
      }
    },
    golpeBase(c, e, k) {
      const f = e.forma, est = e.estilo;
      if (f.tipo === 'full') { // onda que cobre o mapa todo (Broly)
        const R = f.r || 200;
        anel(c, e.x, e.y + 4, 6 + k * R, e.cor, 3, (1 - k) * 0.8);
        anel(c, e.x, e.y + 4, 3 + k * R * 0.6, '#ffffff', 1, (1 - k) * 0.6);
        if (e.alvos) for (const a of e.alvos) { circ(c, a.x, a.y - 6, 4 * (1 - k) + 1, e.cor, 1 - k); }
        return;
      }
      if (f.tipo === 'reta') {
        const len = f.len;
        c.globalAlpha = 1 - k;
        c.save(); c.translate(e.x, e.y); c.rotate(f.ang);
        if (est === 'tiro') { c.fillStyle = '#fff59d'; c.fillRect(len * k * 0.8, -1, 10, 2); circ(c, 4, 0, 3 * (1 - k), '#ffeb3b'); }
        else { c.fillStyle = e.cor; c.fillRect(0, -f.larg / 4, len * Math.min(1, k * 3), f.larg / 2); c.fillStyle = '#fff'; c.fillRect(0, -1, len * Math.min(1, k * 3), 2); }
        c.restore(); c.globalAlpha = 1; return;
      }
      if (f.tipo === 'cone') {
        const a0 = f.ang - f.meia, a1 = f.ang + f.meia;
        if (est === 'espada' || est === 'perna' || est === 'arma') {
          const aa = a0 + (a1 - a0) * Math.min(1, k * 2);
          c.globalAlpha = 1 - k; c.strokeStyle = est === 'perna' ? '#ffab40' : '#ffffff'; c.lineWidth = 2;
          c.beginPath(); c.arc(f.x, f.y, f.r * 0.75, a0, aa); c.stroke();
          c.strokeStyle = e.cor; c.lineWidth = 1; c.beginPath(); c.arc(f.x, f.y, f.r * 0.6, a0, aa); c.stroke(); c.globalAlpha = 1;
        } else { c.globalAlpha = 0.25 * (1 - k); c.fillStyle = e.cor; c.beginPath(); c.moveTo(f.x, f.y); c.arc(f.x, f.y, f.r, a0, a1); c.fill(); c.globalAlpha = 1; }
        return;
      }
      // círculo: projétil até o alvo + impacto
      const kv = Math.min(1, k * 2.2), x = e.x + (e.ax - e.x) * kv, y = e.y + (e.ay - e.y) * kv;
      if (kv < 1) {
        for (let i = 1; i <= 3; i++) { const q = Math.max(0, kv - i * 0.12); c.globalAlpha = 0.5 - i * 0.13; c.fillStyle = est === 'ki' ? e.cor : '#ffffff'; c.fillRect(e.x + (e.ax - e.x) * q - 1 | 0, e.y + (e.ay - e.y) * q - 1 | 0, 2, 2); } // rastro
        c.globalAlpha = 1;
        if (est === 'ki') { circ(c, x, y, 3, e.cor); circ(c, x, y, 1.5, '#fff'); }
        else if (est === 'ninja') { c.save(); c.translate(x, y); c.rotate(k * 20); c.fillStyle = '#cfd8dc'; c.fillRect(-3, -0.5, 6, 1); c.fillRect(-0.5, -3, 1, 6); c.restore(); }
        else if (est === 'tiro') { c.fillStyle = '#fff59d'; c.fillRect(x - 1, y - 1, 3, 2); }
        else { c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(x - 1, y - 1, 2, 2); }
      } else {
        const ki = (k - 0.45) / 0.55;
        anel(c, e.ax, e.ay + 4, f.r * (0.4 + ki * 0.6), e.cor, 1, 1 - ki);
        c.fillStyle = '#fff'; c.globalAlpha = 1 - ki;
        c.fillRect(e.ax - 4 * (1 - ki), e.ay - 0.5, 8 * (1 - ki), 1); c.fillRect(e.ax - 0.5, e.ay - 4 * (1 - ki), 1, 8 * (1 - ki));
        c.globalAlpha = 1;
      }
    },

    /** cut-in dos especiais únicos (Lendário, Mítico, Secreto) */
    desenharCutin(c, ci, td) {
      const u = ci.u, d = u.d, k = ci.t / ci.dur;
      const entra = Math.min(1, k / 0.18), sai = k > 0.82 ? (k - 0.82) / 0.18 : 0;
      const cor = d.especial.cor || '#fff';
      c.globalAlpha = 0.55 * (1 - sai); c.fillStyle = '#000'; c.fillRect(0, 0, 480, 272); c.globalAlpha = 1;
      const y = 84, h = 86, x = (-480 + 480 * entra) + sai * 480;
      c.save(); c.translate(x, 0);
      c.fillStyle = '#000'; c.beginPath(); c.moveTo(0, y - 4); c.lineTo(480, y - 16); c.lineTo(480, y + h + 4); c.lineTo(0, y + h + 16); c.fill();
      c.fillStyle = cor; c.beginPath(); c.moveTo(0, y); c.lineTo(480, y - 12); c.lineTo(480, y + h); c.lineTo(0, y + h + 12); c.fill();
      // linhas de velocidade
      c.fillStyle = 'rgba(255,255,255,0.5)';
      for (let i = 0; i < 14; i++) { const yy = y + ((i * 37 + td.t * 3) % h); c.fillRect(((i * 91 + td.t * 18) % 520) - 40, yy, 40 + (i % 3) * 20, 1); }
      c.imageSmoothingEnabled = false;
      const r = retrato(d);
      c.fillStyle = '#000'; c.fillRect(48, y - 4, 92, 92);
      c.drawImage(r, 50, y - 2, 88, 88);
      c.font = '14px "Press Start 2P", monospace'; c.textAlign = 'left';
      const nome = d.especial.nome.toUpperCase();
      c.fillStyle = '#000'; c.fillText(nome, 162, y + 44); c.fillStyle = '#fff'; c.fillText(nome, 160, y + 42);
      c.font = '8px "Press Start 2P", monospace';
      c.fillStyle = '#000'; c.fillText(d.nome, 161, y + 62); c.fillStyle = '#fff'; c.fillText(d.nome, 160, y + 61);
      c.restore();
    },
  };
})(window.AWL);
