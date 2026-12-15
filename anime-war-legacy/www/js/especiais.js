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
    for (const e of alvos) { td.acertar(e, dano, cor, true); if (extra) extra(e); }
    return alvos.length;
  }
  const angulo = (u, alvo) => Math.atan2(alvo.y - 6 - (u.y - 8), alvo.x - u.x);

  const E = AWL.especiais = {
    /* =================================================================
     * executar
     * ================================================================= */
    executar(td, u, alvo) {
      const esp = u.d.especial, dano = u.a.dano * esp.poder, cor = esp.cor || '#fff', cor2 = esp.cor2 || '#fff';
      const ox = u.x, oy = u.y - 8;
      const ang = alvo ? angulo(u, alvo) : 0;
      const alc = u.a.alcance * T;
      const push = (ef) => { ef.t = 0; td.efeitos.push(ef); return ef; };
      const ar = AWL.acertaAr(u.a.tipo);
      switch (esp.tipo) {
        /* ---------- genéricos ---------- */
        case 'rajada': {
          push({ tipo: 'feixe', x: ox, y: oy, ang, len: alc * 2.2, larg: 12, cor, cor2: '#fff', carga: 0.25, dur: 0.7 });
          td.agendar(0.25, () => { danoForma(td, u, { tipo: 'reta', x: ox, y: oy, ang, len: alc * 2.2, larg: 14 }, dano, cor); td.tremor = 3; });
          break;
        }
        case 'explosao': {
          const r = (esp.raio || 2) * T, ax = alvo.x, ay = alvo.y;
          push({ tipo: 'projetil', x: ox, y: oy, ax, ay, cor, dur: 0.25, tam: 4 });
          td.agendar(0.25, () => {
            push({ tipo: 'explosao', x: ax, y: ay, r, cor, dur: 0.5 });
            danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor);
            td.tremor = 4; AWL.som('soco3');
            for (let k = 0; k < 20; k++) td.particula(ax, ay, U.alea(-90, 90), U.alea(-90, 40), k % 2 ? cor : '#fff', 0.5, 2);
          });
          break;
        }
        case 'corte': {
          const meia = (esp.angulo || 110) * Math.PI / 360, r = alc * 1.6;
          push({ tipo: 'corte', x: ox, y: oy, ang, meia, r, cor, dur: 0.35 });
          td.agendar(0.08, () => { danoForma(td, u, { tipo: 'cone', x: ox, y: oy, ang, meia, r }, dano, cor); td.tremor = 3; AWL.som('vento'); });
          break;
        }
        /* ---------- reta ---------- */
        case 'kamehameha': case 'final_flash': {
          const larg = esp.tipo === 'final_flash' ? 28 : 22, len = 560;
          push({ tipo: 'feixe', x: ox, y: oy, ang, len, larg, cor, cor2, carga: 0.6, dur: 1.6, grande: true });
          for (let i = 0; i < 3; i++) td.agendar(0.6 + i * 0.3, () => { danoForma(td, u, { tipo: 'reta', x: ox, y: oy, ang, len, larg }, dano / 3, cor); td.tremor = 7; });
          td.agendar(0.6, () => { AWL.som('especial'); AWL.vibrar(200); td.flash = { cor: cor2, a: 0.4 }; });
          break;
        }
        case 'final_kamehameha': { // Vegetto: carga azul+dourada -> raio enorme -> explosão no fim
          const CARGA = 0.9, FIM = 2.3, larg = 30;
          const mx = ox + Math.cos(ang) * 7, my = oy + Math.sin(ang) * 7; // entre as mãos
          // até onde o raio vai: 3x o alcance, sem passar da borda do mapa
          const cx = Math.cos(ang), cy = Math.sin(ang);
          let len = Math.max(150, alc * 3);
          if (cx > 0.01) len = Math.min(len, (480 - mx) / cx); else if (cx < -0.01) len = Math.min(len, -mx / cx);
          if (cy > 0.01) len = Math.min(len, (272 - my) / cy); else if (cy < -0.01) len = Math.min(len, -my / cy);
          len = Math.max(40, len - 6);
          const ex = mx + cx * len, ey = my + cy * len;
          u.anim = 'especial'; u.animT = FIM + 0.1;
          td.escuro = 0.45;
          push({ tipo: 'finalKame', x: mx, y: my, ang, len, larg, ex, ey, carga: CARGA, dur: FIM + 0.7, fimRaio: FIM, escurece: true,
            passo(e, dt, td2) { // partículas sendo puxadas pra dentro durante a carga
              if (e.t < e.carga) {
                for (let i = 0; i < 2; i++) { const a = Math.random() * 7, d = U.alea(18, 30); td2.particula(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, -Math.cos(a) * d * 2.6, -Math.sin(a) * d * 2.6, Math.random() < 0.5 ? '#ffd54f' : '#4dd0ff', 0.32, 2, 0); }
              } else if (e.t < e.fimRaio) { // faíscas soltas ao longo do raio
                const p = Math.random() * e.len; td2.particula(e.x + Math.cos(e.ang) * p, e.y + Math.sin(e.ang) * p + U.alea(-e.larg / 2, e.larg / 2), U.alea(-30, 30), U.alea(-40, 10), U.escolher(['#ffffff', '#ffe082', '#80deea']), 0.3, 1, 30);
              }
            } });
          td.agendar(0.3, () => AWL.som('vento'));
          td.agendar(CARGA, () => { AWL.som('especial'); AWL.vibrar(250); td.flash = { cor: '#e1f5fe', a: 0.55 }; td.tremor = 10; });
          const faisca = (x) => { for (let q = 0; q < 5; q++) td.particula(x.x, x.y - 6, U.alea(-50, 50), U.alea(-60, 10), q % 2 ? '#ffd54f' : '#ffffff', 0.35, 2); };
          for (let i = 0; i < 4; i++) td.agendar(CARGA + 0.1 + i * 0.3, () => { danoForma(td, u, { tipo: 'reta', x: mx, y: my, ang, len, larg }, dano * 0.7 / 4, cor, faisca); td.tremor = Math.max(td.tremor, 7); });
          td.agendar(CARGA + 0.12, () => { push({ tipo: 'impactoKame', x: ex, y: ey, r: 34, dur: 0.6 }); }); // o raio bate no fim
          td.agendar(FIM - 0.05, () => { // explosão final grande
            push({ tipo: 'impactoKame', x: ex, y: ey, r: 70, dur: 1.0, grande: true });
            danoForma(td, u, { tipo: 'reta', x: mx, y: my, ang, len, larg }, dano * 0.1, cor2, faisca);
            danoForma(td, u, { tipo: 'circulo', x: ex, y: ey, r: 62 }, dano * 0.2, cor2, faisca);
            for (let q = 0; q < 26; q++) { const a = Math.random() * 7, v = U.alea(40, 130); td.particula(ex, ey, Math.cos(a) * v, Math.sin(a) * v - 30, U.escolher(['#ffffff', '#ffd54f', '#4dd0ff', '#1e88e5']), U.alea(0.4, 0.8), U.escolher([2, 3]), 60); }
            for (let q = 0; q < 14; q++) td.particula(ex + U.alea(-20, 20), ey + U.alea(-10, 10), U.alea(-15, 15), U.alea(-35, -10), U.escolher(['#546e7a', '#78909c', '#37474f']), U.alea(0.8, 1.3), 4, -15);
            td.tremor = 20; td.flash = { cor: '#ffffff', a: 0.7 }; AWL.som('ko'); AWL.vibrar(450);
            td.numero(u.x, u.y - 34, 'FINAL KAMEHAMEHA!', '#ffd54f', true);
          });
          break;
        }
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
                for (let k = 0; k < 8; k++) td2.particula(x.x, x.y - 6, U.alea(-60, 60), U.alea(-60, 20), k % 2 ? cor : cor2, 0.4, 2);
              }
              if (esp.tipo === 'hiken' && td2.t % 2 === 0) td2.particula(px + U.alea(-6, 6), py + U.alea(-6, 6), U.alea(-20, 20), U.alea(-50, -10), U.escolher(['#ff6d00', '#ffab00', '#ffd54f']), 0.4, 2, -20);
            } });
          AWL.som('especial');
          break;
        }
        /* ---------- círculo ---------- */
        case 'rasengan': {
          const r = (esp.raio || 2.2) * T, ax = alvo.x, ay = alvo.y - 4;
          push({ tipo: 'esfera', x: ox, y: oy, ax, ay, cor, cor2, dur: 0.35, tam: 6 });
          td.agendar(0.35, () => {
            push({ tipo: 'espiral', x: ax, y: ay, r, cor, cor2, dur: 0.8 });
            danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor, (e) => { if (!e.chefe) e.dist = Math.max(0, e.dist - 12); });
            td.tremor = 8; td.flash = { cor: cor2, a: 0.3 }; AWL.som('soco3'); AWL.vibrar(150);
          });
          break;
        }
        case 'gura_gura': {
          const r = (esp.raio || 4) * T, ax = alvo.x, ay = alvo.y - 6;
          push({ tipo: 'rachadura', x: ax, y: ay, r, cor, cor2, dur: 1.1, linhas: Array.from({ length: 9 }, (_, i) => i * 0.7 + U.alea(0, 0.5)) });
          td.agendar(0.2, () => {
            danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano, cor, (e) => { e.lento = 2; });
            td.tremor = 14; td.flash = { cor: '#ffffff', a: 0.35 }; AWL.som('ko'); AWL.vibrar(300);
          });
          break;
        }
        case 'senbonzakura': {
          const r = (esp.raio || 3) * T, ax = alvo.x, ay = alvo.y - 6;
          push({ tipo: 'petalas', x: ax, y: ay, r, cor, cor2, dur: 2.4, ps: Array.from({ length: 60 }, () => ({ a: U.alea(0, 7), d: U.alea(0.2, 1), v: U.alea(2, 5) })) });
          for (let i = 0; i < 6; i++) td.agendar(0.2 + i * 0.35, () => { danoForma(td, u, { tipo: 'circulo', x: ax, y: ay, r }, dano / 6, cor); AWL.som('vento'); });
          break;
        }
        /* ---------- cone ---------- */
        case 'chidori': {
          const meia = (esp.angulo || 80) * Math.PI / 360, r = alc * 1.9;
          push({ tipo: 'chidori', x: ox, y: oy, ang, meia, r, cor, cor2, dur: 0.7 });
          td.agendar(0.15, () => { danoForma(td, u, { tipo: 'cone', x: ox, y: oy, ang, meia, r }, dano, cor, (e) => { e.lento = 1.5; }); td.tremor = 7; td.flash = { cor: '#b3e5fc', a: 0.45 }; AWL.som('raio'); AWL.vibrar(120); });
          break;
        }
        case 'jet_gatling': {
          const meia = (esp.angulo || 70) * Math.PI / 360, r = alc * 1.8;
          push({ tipo: 'gatling', x: ox, y: oy, ang, meia, r, cor, cor2, dur: 1.3 });
          for (let i = 0; i < 8; i++) td.agendar(0.1 + i * 0.13, () => { danoForma(td, u, { tipo: 'cone', x: ox, y: oy, ang, meia, r }, dano / 8, cor); td.tremor = Math.max(td.tremor, 3); AWL.som('soco'); });
          break;
        }
        /* ---------- full (mapa inteiro) ---------- */
        case 'kurohitsugi': {
          const alvos = td.noAlcance(u, 1.7); // full: todos dentro do alcance do especial
          push({ tipo: 'kurohitsugi', alvos, cor, cor2, dur: 1.6, escurece: true });
          td.escuro = 0.7;
          td.agendar(1.0, () => { for (const e of alvos) td.acertar(e, dano, cor2, true); td.tremor = 10; td.flash = { cor: '#4a148c', a: 0.5 }; AWL.som('ko'); AWL.vibrar(250); });
          break;
        }
        case 'susanoo': {
          const alvos = td.noAlcance(u, 1.7); // full: todos dentro do alcance do especial
          push({ tipo: 'susanoo', x: ox, y: oy, alvos, cor, cor2, dur: 1.9, escurece: true });
          td.escuro = 0.55;
          td.agendar(1.15, () => { for (const e of alvos) td.acertar(e, dano, cor2, true); td.tremor = 10; td.flash = { cor: cor, a: 0.45 }; AWL.som('especial'); AWL.vibrar(250); });
          break;
        }
        case 'meteoro': { // Broly: esfera verde gigante cai no meio do mapa e explode tudo
          const ax = u.x, ay = u.y - 8, raio = alc * 1.7; // cai em cima do Broly e explode todo o alcance
          push({ tipo: 'meteoro', x: ox, y: oy, ax, ay: ay - 40, raio, cor, cor2, dur: 2.4, escurece: true });
          td.escuro = 0.6; AWL.som('carga');
          td.agendar(0.5, () => { AWL.som('especial'); td.tremor = 6; });
          td.agendar(1.3, () => {
            for (const e of td.noAlcance(u, 1.7)) td.acertar(e, dano, cor, true);
            td.tremor = 22; td.flash = { cor: cor2, a: 0.55 }; AWL.som('ko'); AWL.vibrar(500);
            for (let k = 0; k < 80; k++) td.particula(ax, ay, U.alea(-260, 260), U.alea(-220, 120), k % 3 ? cor : cor2, 1.0, 3);
          });
          break;
        }
        case 'arise': { // Sung Jin-Woo: sombras saem do chão perto dos inimigos e atacam por alguns segundos
          const r = (esp.raio || 1.4) * T, perto = td.noAlcance(u, 1.5).slice(0, 5);
          const pts = perto.map((e) => ({ x: e.x, y: e.y }));
          const b0 = alvo ? { x: alvo.x, y: alvo.y } : { x: ox + 20, y: oy };
          while (pts.length < 5) { const p = pts.length ? pts[pts.length % Math.max(1, perto.length)] : b0; pts.push({ x: p.x + U.alea(-22, 22), y: p.y + U.alea(-12, 12) }); }
          push({ tipo: 'sombras', pts, r, cor, cor2, dur: 2.6 });
          td.numero(u.x, u.y - 34, 'ARISE!', cor2, true); td.flash = { cor: '#1a0b3d', a: 0.35 }; AWL.som('especial'); AWL.vibrar(120);
          for (let i = 0; i < 4; i++) td.agendar(0.5 + i * 0.5, () => { for (const p of pts) danoForma(td, u, { tipo: 'circulo', x: p.x, y: p.y, r }, dano / 10, cor); td.tremor = Math.max(td.tremor, 3); AWL.som('vento'); });
          break;
        }
        case 'monarca': { // Sung Jin-Woo WARLORD: o exército de sombras ataca o mapa inteiro
          push({ tipo: 'monarca', x: ox, y: oy, cor, cor2, dur: 2.8, escurece: true, soldados: Array.from({ length: 28 }, () => ({ x: U.alea(10, 470), y: U.alea(56, 226), d: U.alea(0, 0.7) })) });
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
          push({ tipo: 'zanka', x: ox, y: oy, cor, cor2, dur: 2.6, escurece: true, chamas: Array.from({ length: 70 }, () => ({ x: U.alea(0, 480), y: U.alea(40, 272), d: U.alea(0, 0.8), h: U.alea(6, 16) })) });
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
            td.tremor = 14; td.flash = { cor: cor2, a: 0.35 }; AWL.som('soco3'); AWL.vibrar(220);
          });
          break;
        }
        case 'corrupcao': { // A Sombra: o mapa escurece, todos levam dano e passam a levar MAIS dano por alguns segundos
          push({ tipo: 'corrupcao', x: ox, y: oy, cor, cor2, dur: esp.duracao || 7, rachas: Array.from({ length: 18 }, () => ({ x: U.alea(0, 480), y: U.alea(30, 260), a: U.alea(0, 6.28), l: U.alea(10, 34) })) });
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
        /* ---------- farm ---------- */
        case 'bonus': {
          const v = Math.round(esp.poder * (1 + u.evo * 0.25) * (1 + (AWL.personagens.efeitoTrait(u.inst.trait).renda || 0)));
          td.yen += v;
          td.numero(u.x, u.y - 30, '+' + v + '¥', '#ffd54f', true);
          for (let k = 0; k < 30; k++) td.particula(u.x, u.y - 12, U.alea(-70, 70), U.alea(-120, -40), k % 3 ? '#ffd54f' : '#fff59d', 0.9, 2);
          AWL.som('moeda');
          break;
        }
        default: {
          E.executar(td, Object.assign({}, u, { d: Object.assign({}, u.d, { especial: Object.assign({}, esp, { tipo: 'explosao' }) }) }), alvo);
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
        case 'moeda': {
          const y = e.y - k * 16; c.globalAlpha = 1 - k * 0.6;
          circ(c, e.x, y, 3, '#000'); circ(c, e.x, y, 2.4, '#ffd54f'); c.fillStyle = '#fff59d'; c.fillRect(e.x - 1, y - 2, 1, 1);
          c.font = '6px "Press Start 2P", monospace'; c.textAlign = 'left'; c.fillStyle = '#000'; c.fillText('+' + e.valor, e.x + 5, y + 3); c.fillStyle = '#ffd54f'; c.fillText('+' + e.valor, e.x + 4, y + 2);
          c.globalAlpha = 1; return;
        }
        case 'projetil': case 'esfera': {
          const kk = Math.min(1, e.t / e.dur), x = e.x + (e.ax - e.x) * kk, y = e.y + (e.ay - e.y) * kk;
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
        case 'finalKame': {
          const ca = Math.cos(e.ang), sa = Math.sin(e.ang);
          if (e.t < e.carga) { // CARGA: aura + esfera azul/dourada crescendo entre as mãos
            const kc = e.t / e.carga, pis = (e.t * 20 | 0) % 2;
            const ux = e.x - ca * 7, uy = e.y - sa * 7 + 6;
            circ(c, ux, uy - 4, 14 + kc * 6 + pis, '#4dd0ff', 0.18 + kc * 0.15); circ(c, ux, uy - 4, 10 + kc * 4, '#ffd54f', 0.12 + kc * 0.12);
            for (let i = 0; i < 4; i++) { const ax = ux + U.alea(-10, 10) | 0, ay = uy + 4 - ((e.t * 60 + i * 9) % 26); c.fillStyle = i % 2 ? '#ffd54f' : '#80deea'; c.fillRect(ax, ay | 0, 1, 3); }
            const r = 2 + kc * 9;
            circ(c, e.x, e.y, r + 3 + pis, '#1565c0', 0.5); circ(c, e.x, e.y, r + 1.5, '#4dd0ff'); circ(c, e.x, e.y, r, '#ffd54f', 0.85); circ(c, e.x, e.y, r * 0.6, '#ffffff');
            for (let i = 0; i < 6; i++) { const a = i * 1.047 + e.t * 7, d = (r + 10) * (1 - ((e.t * 3 + i / 6) % 1)); c.fillStyle = i % 2 ? '#ffd54f' : '#e1f5fe'; c.fillRect(e.x + Math.cos(a) * d | 0, e.y + Math.sin(a) * d | 0, 2, 2); }
            if (kc > 0.6) for (let i = 0; i < 2; i++) { c.lineWidth = 1; raio(c, e.x, e.y, e.x + U.alea(-18, 18), e.y + U.alea(-18, 18), i ? '#ffd54f' : '#e1f5fe', 3, 3); }
            return;
          }
          if (e.t >= e.fimRaio) return; // o raio acabou (só a explosão continua)
          // DISPARO: raio largo — borda escura, azul, faixas douradas, núcleo branco, com tremida
          const kb = (e.t - e.carga) / (e.fimRaio - e.carga);
          const abre = Math.min(1, kb / 0.08), fecha = kb > 0.82 ? Math.max(0, 1 - (kb - 0.82) / 0.18) : 1;
          const w = e.larg * abre * fecha * (1 + Math.sin(e.t * 45) * 0.07), L = e.len * Math.min(1, kb / 0.1);
          c.save(); c.translate(e.x, e.y); c.rotate(e.ang);
          const seg = 8;
          for (let x = 0; x < L; x += seg) { // ondula por segmento
            const ww = w * (1 + Math.sin(x * 0.09 - e.t * 30) * 0.08) * Math.min(1, 0.55 + x / 40);
            const sl = Math.min(seg, L - x) + 1;
            c.fillStyle = '#0d47a1'; c.fillRect(x, -ww * 0.62 | 0, sl, (ww * 1.24) | 0);
            c.fillStyle = '#29b6f6'; c.fillRect(x, -ww * 0.5 | 0, sl, ww | 0);
            c.fillStyle = '#ffd54f'; c.fillRect(x, -ww * 0.34 | 0, sl, (ww * 0.68) | 0);
            c.fillStyle = '#e1f5fe'; c.fillRect(x, -ww * 0.24 | 0, sl, (ww * 0.48) | 0);
            c.fillStyle = '#ffffff'; c.fillRect(x, -ww * 0.14 | 0, sl, (ww * 0.28) | 0);
          }
          c.globalAlpha = 0.22; c.fillStyle = '#4dd0ff'; c.fillRect(0, -w * 0.95, L, w * 1.9); c.globalAlpha = 1;
          for (let i = 0; i < 14; i++) { const px = (Math.random() * L) | 0, py = U.alea(-w * 0.45, w * 0.45) | 0; c.fillStyle = i % 3 ? '#ffffff' : '#ffd54f'; c.fillRect(px, py, U.escolher([4, 7, 10]), 1); }
          for (let i = 0; i < 2; i++) { c.lineWidth = 1; raio(c, (Math.random() * L) | 0, -w * 0.6, (Math.random() * L) | 0, w * 0.6, '#fff59d', 4, 6); }
          c.restore();
          // boca do raio nas mãos
          const pb = (e.t * 30 | 0) % 2;
          circ(c, e.x, e.y, w * 0.45 + pb, '#0d47a1', 0.8); circ(c, e.x, e.y, w * 0.38, '#29b6f6'); circ(c, e.x, e.y, w * 0.28, '#ffd54f'); circ(c, e.x, e.y, w * 0.18, '#ffffff');
          if (L >= e.len) { circ(c, e.ex, e.ey, w * 0.9 + pb * 2, '#4dd0ff', 0.6); circ(c, e.ex, e.ey, w * 0.6, '#ffffff', 0.9); }
          return;
        }
        case 'impactoKame': { // IMPACTO: clarão, anéis de choque, bola de fogo azul/dourada
          const r = e.r;
          if (k < 0.15) circ(c, e.x, e.y, r * 1.1 * (k / 0.15), '#ffffff', 0.9);
          circ(c, e.x, e.y, r * (0.35 + k * 0.65), '#1565c0', 0.55 * (1 - k));
          circ(c, e.x, e.y, r * (0.25 + k * 0.5), '#4dd0ff', 0.7 * (1 - k));
          circ(c, e.x, e.y, r * (0.2 + k * 0.3) * (1 - k * 0.5), '#ffd54f', 0.85 * (1 - k));
          circ(c, e.x, e.y, r * 0.25 * (1 - k), '#ffffff');
          anel(c, e.x, e.y, r * (0.4 + k), '#ffffff', 3, 1 - k);
          if (e.grande) { anel(c, e.x, e.y, r * k * 1.6, '#ffd54f', 2, (1 - k) * 0.8); anel(c, e.x, e.y, r * Math.max(0, k - 0.2) * 2, '#80deea', 1, (1 - k) * 0.6); }
          for (let i = 0; i < 10; i++) { const a = i * 0.628 + e.x, d = r * (0.3 + k * 1.1); c.globalAlpha = 1 - k; c.fillStyle = i % 2 ? '#ffd54f' : '#fff'; c.fillRect(e.x + Math.cos(a) * d | 0, e.y + Math.sin(a) * d | 0, 2, 2); }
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
        case 'rachadura': { // Gura Gura no Mi: o ar racha e a onda de choque espalha
          c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.globalAlpha = 1 - k;
          for (const a of e.linhas) { c.beginPath(); c.moveTo(e.x, e.y); let x = e.x, y = e.y; for (let s = 1; s <= 4; s++) { x += Math.cos(a + (s % 2 ? 0.25 : -0.25)) * 9; y += Math.sin(a + (s % 2 ? 0.25 : -0.25)) * 9; c.lineTo(x, y); } c.stroke(); }
          c.globalAlpha = 1;
          const kk = Math.min(1, e.t / 0.6);
          anel(c, e.x, e.y, e.r * kk, '#fff', 3, 1 - kk); anel(c, e.x, e.y, e.r * kk * 0.7, e.cor, 2, 1 - kk);
          circ(c, e.x, e.y, 10 * (1 - k), '#fff', 0.9); return;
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
          const a0 = e.ang - e.meia, a1 = e.ang + e.meia, aa = a0 + (a1 - a0) * Math.min(1, k * 2.5);
          c.globalAlpha = 1 - k; c.strokeStyle = e.cor; c.lineWidth = 4; c.beginPath(); c.arc(e.x, e.y, e.r * 0.7, a0, aa); c.stroke();
          c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(e.x, e.y, e.r * 0.7, a0, aa); c.stroke();
          c.globalAlpha = 0.15 * (1 - k); c.fillStyle = e.cor; c.beginPath(); c.moveTo(e.x, e.y); c.arc(e.x, e.y, e.r, a0, a1); c.fill(); c.globalAlpha = 1; return;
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
            circ(c, sx, sy, r, e.cor); circ(c, sx - r * 0.2, sy - r * 0.2, r * 0.55, e.cor2);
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
            if (kk >= 1) { c.fillStyle = '#12001f'; c.fillRect(xx, yy, w, h); c.fillStyle = e.cor; for (let s = 0; s < 4; s++) c.fillRect(xx + 2 + s * 3, yy - 3 + (s % 2) * 2, 1, 5); }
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
          c.globalAlpha = 0.28 * al; c.fillStyle = '#ff3d00'; c.fillRect(0, 0, 480, 272);
          for (const f of e.chamas) {
            const kk = U.lim((e.t - f.d) / 0.4, 0, 1); if (kk <= 0) continue;
            const h = f.h * kk * (0.8 + Math.sin(e.t * 20 + f.x) * 0.2);
            c.globalAlpha = 0.9 * al; c.fillStyle = '#ff3d00'; c.fillRect(f.x - 2, f.y - h, 5, h);
            c.fillStyle = '#ffab00'; c.fillRect(f.x - 1, f.y - h * 0.7, 3, h * 0.7); c.fillStyle = '#fff59d'; c.fillRect(f.x, f.y - h * 0.35, 1, h * 0.35);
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
          c.globalAlpha = 0.22 * al; c.fillStyle = '#12001f'; c.fillRect(0, 0, 480, 272);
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
          c.globalAlpha = 0.25 * al; c.fillStyle = e.cor; c.fillRect(0, 200, 480, 72);
          c.globalAlpha = al; c.font = '10px "Press Start 2P", monospace'; c.textAlign = 'center';
          if (e.t < 1.2) { c.fillStyle = '#000'; c.fillText('ARISE', 241, 141); c.fillStyle = e.cor2; c.fillText('ARISE', 240, 140); }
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
