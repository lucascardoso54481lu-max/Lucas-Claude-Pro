'use strict';
/* =====================================================================
 * especiais.js — habilidades especiais.
 *
 * Raros e Épicos usam especiais GENÉRICOS (rajada, shuriken, investida,
 * golpe de arma). Lendários e Míticos têm especial ÚNICO e animado.
 * O "tipo" vem do personagem.json ("especial": { "tipo": "kamehameha" }).
 *
 * Cada tipo tem:
 *   iniciar(L, eu, op, s)       — opcional, quando o especial começa
 *   atualizar(L, eu, op, s)     — a cada quadro; devolve true quando acaba
 *   desenhar(ctx, L, eu, s)     — efeitos na frente do personagem (opcional)
 *   desenharAtras(ctx, L, eu, s)— efeitos atrás do personagem (opcional)
 * ===================================================================== */
(function (AWL) {
  const U = AWL.util;
  const esc = (l) => (l.d.aparencia && l.d.aparencia.escala) || 1;
  const mao = (l, dx = 14, dy = 31) => [l.x + l.face * dx * esc(l), l.y - dy * esc(l)];
  const r = (c, x, y, w, h, cor) => { c.fillStyle = cor; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  // dano de cada acerto quando o especial bate várias vezes
  const parte = (s, n, extra = {}) => Object.assign({ dano: s.def.dano / n, hitstop: 3, tremor: 1.5, empurrao: 0.6, hitstun: 22, som: 'soco', chip: 0.2 }, extra);
  const finalDe = (s, extra = {}) => Object.assign({ hitstop: 12, tremor: 6, empurrao: 5, lancar: 4.5, som: 'especial' }, extra);

  function bola(c, x, y, raio, cor, cor2) {
    c.fillStyle = cor; c.beginPath(); c.arc(Math.round(x), Math.round(y), raio, 0, 7); c.fill();
    c.fillStyle = cor2 || '#fff'; c.beginPath(); c.arc(Math.round(x), Math.round(y), raio * 0.55, 0, 7); c.fill();
  }
  // raio de energia (Kamehameha, Final Flash)
  function criarRaio(L, l, s, op) {
    const [hx, hy] = mao(l, 16, 28);
    return L.entidade({
      dono: l, x: hx, y: hy, vx: 0, w: 0, h: op.esp, atravessa: true,
      vida: op.dur, comp: 0, maxAcertos: op.hits, intervalo: Math.floor(op.dur / op.hits),
      dano: parte(s, op.hits, { empurrao: 1.4, cores: [s.def.cor, s.def.cor2 || '#fff', '#fff'] }),
      danoFinal: finalDe(s, { empurrao: 6 }),
      caixa: (e) => (l.face > 0 ? [e.x, e.y - e.h / 2, e.comp, e.h] : [e.x - e.comp, e.y - e.h / 2, e.comp, e.h]),
      atualizar(L2, e) { e.comp = Math.min(AWL.LARG + 40, e.comp + 22); if (e.t % 3 === 0) L2.tremer(op.tremor); },
      desenhar(c, e, L2) {
        const fim = e.t > op.dur - 10 ? (op.dur - e.t) / 10 : 1;
        const h = e.h * fim * (1 + Math.sin(e.t * 0.9) * 0.12);
        const x0 = l.face > 0 ? e.x : e.x - e.comp;
        r(c, x0, e.y - h / 2, e.comp, h, s.def.cor);
        r(c, x0, e.y - h * 0.3, e.comp, h * 0.6, U.tom(s.def.cor, 1.5));
        r(c, x0, e.y - h * 0.15, e.comp, h * 0.3, s.def.cor2 || '#fff');
        bola(c, e.x, e.y, h * 0.75, s.def.cor, s.def.cor2);
        const px = l.face > 0 ? e.x + e.comp : e.x - e.comp;
        bola(c, px, e.y, h * 0.65, s.def.cor, s.def.cor2);
        if (L2.relogio % 2) L2.particulas(px, e.y, 2, [s.def.cor, '#fff'], 2, 2, 10, 0);
      },
    });
  }
  // investida genérica com rastro (usado por investida, rasengan, chidori, espada de ki)
  function correr(L, l, op, vel, aoBater) {
    l.vx = l.face * vel;
    if (L.relogio % 2 === 0) L.entidade({ dono: l, x: l.x, y: l.y, vida: 10, d: l.d, anim: l.anim, f: l.f, face: l.face, atras: true,
      desenhar(c, e) { c.globalAlpha = 0.35 * (1 - e.t / 10); AWL.sprites.desenhar(c, e.d, e.anim, e.f, e.x, e.y, e.face); c.globalAlpha = 1; } });
    const hb = l.caixa([4, -36 * esc(l), 22, 30]);
    if (!op.ko && U.colide(hb, op.hurtbox)) { l.vx = 0; aoBater(); return true; }
    return false;
  }

  const ESP = AWL.especiais = {
    /* ================= GENÉRICOS ================= */
    rajada: { // bola de energia
      atualizar(L, l, op, s) {
        s.t++;
        l.anim = s.t < 14 ? 'carga' : 'solta'; l.f = (s.t >> 2) % 2;
        if (s.t < 14 && s.t % 2) { const [x, y] = mao(l, -4, 24); L.particulas(x, y, 1, [s.def.cor, '#fff'], 1, 1, 8, 0); }
        if (s.t === 14) {
          const [x, y] = mao(l, 16, 28);
          AWL.som('especial');
          L.entidade({ dono: l, x, y, vx: l.face * 4.6, w: 12, h: 12, vida: 120,
            dano: { dano: s.def.dano, hitstop: 10, tremor: 4, empurrao: 4, lancar: 3, som: 'especial', cores: [s.def.cor, '#fff'] },
            desenhar(c, e, L2) { bola(c, e.x, e.y, 6 + Math.sin(e.t) * 1, s.def.cor, s.def.cor2 || '#fff'); if (e.t % 2) L2.particulas(e.x - l.face * 5, e.y, 1, [s.def.cor], 0.6, 2, 10, 0); },
            aoAcertar(L2, e) { L2.anel(e.x, e.y, s.def.cor, 26); L2.particulas(e.x, e.y, 18, [s.def.cor, '#fff'], 3); } });
        }
        return s.t > 30;
      },
    },
    shuriken: {
      atualizar(L, l, op, s) {
        s.t++;
        l.anim = 'solta'; l.f = 0;
        if (s.t === 6 || s.t === 12 || s.t === 18) {
          const [x, y] = mao(l, 14, 30 - (s.t / 6 - 2) * 6);
          AWL.som('vento');
          L.entidade({ dono: l, x, y, vx: l.face * 6, w: 8, h: 8, vida: 90,
            dano: { dano: s.def.dano / 3, hitstop: 5, tremor: 2, empurrao: 1.5, som: 'soco', cores: ['#cfd8dc', '#fff'] },
            desenhar(c, e) {
              c.save(); c.translate(Math.round(e.x), Math.round(e.y)); c.rotate(e.t * 0.6);
              r(c, -4, -1, 8, 2, s.def.cor); r(c, -1, -4, 2, 8, s.def.cor); r(c, -1, -1, 2, 2, '#333'); c.restore();
            } });
        }
        return s.t > 28;
      },
    },
    investida: { // corrida com soco forte
      atualizar(L, l, op, s) {
        s.t++;
        if (s.t < 8) { l.anim = 'carga'; l.f = 0; return false; }
        l.anim = 'soco'; l.f = 1;
        if (!s.bateu && s.t < 34) {
          if (correr(L, l, op, 6.5 * Math.max(0.9, l.vel), () => {
            s.bateu = true;
            L.golpear(l, op, { dano: s.def.dano, hitstop: 14, tremor: 5, empurrao: 6, lancar: 4, som: 'especial', cores: [s.def.cor, '#fff', '#ffd54f'] }, op.x, op.y - 26);
            L.anel(op.x, op.y - 26, s.def.cor, 30);
          })) return false;
        }
        l.vx *= 0.8;
        return s.t > 44;
      },
    },
    golpe_arma: { // corte forte + onda curta
      atualizar(L, l, op, s) {
        s.t++;
        l.anim = 'soco'; l.f = s.t < 10 ? 0 : s.t < 22 ? 1 : 2;
        if (s.t === 10) {
          l.vx = l.face * 3;
          AWL.som('especial');
          const [x, y] = mao(l, 22, 26);
          L.entidade({ dono: l, x, y, vx: l.face * 3.5, w: 26, h: 40, vida: 34, atravessa: true, maxAcertos: 2, intervalo: 8,
            dano: { dano: s.def.dano / 2, hitstop: 9, tremor: 4, empurrao: 3, som: 'chute', cores: [s.def.cor, '#fff'] },
            danoFinal: { lancar: 3.5, empurrao: 5 },
            desenhar(c, e) {
              c.strokeStyle = s.def.cor; c.globalAlpha = 1 - e.t / 34;
              for (let i = 0; i < 3; i++) { c.lineWidth = 3 - i; c.beginPath(); c.arc(Math.round(e.x - l.face * (8 + i * 3)), Math.round(e.y), 18 - i * 3, -1.2, 1.2, l.face < 0); c.stroke(); }
              c.globalAlpha = 1;
            } });
        }
        l.vx *= 0.85;
        return s.t > 36;
      },
    },

    /* ================= ÚNICOS ================= */
    kamehameha: { // Goku: carrega a energia nas mãos e solta o raio azul
      atualizar(L, l, op, s) {
        s.t++;
        if (s.t < 40) {
          l.anim = 'carga'; l.f = (s.t >> 3) % 2;
          const [x, y] = mao(l, -6, 22);
          if (s.t % 2) L.particulas(x + U.alea(-14, 14), y + U.alea(-14, 14), 1, [s.def.cor, '#fff'], 0.3, 1, 10, 0);
          if (s.t === 1) AWL.som('carga');
          return false;
        }
        l.anim = 'solta'; l.f = 0;
        if (s.t === 40) { AWL.som('raio'); L.flash(s.def.cor, 8, 0.5); s.raio = criarRaio(L, l, s, { esp: 18, dur: 60, hits: 10, tremor: 2.5 }); }
        return s.t > 104;
      },
      desenhar(c, L, l, s) {
        if (s.t < 40) { const [x, y] = mao(l, -6, 22); const k = s.t / 40; bola(c, x, y, 2 + k * 6 + Math.sin(s.t) * 1, s.def.cor, s.def.cor2); }
      },
    },
    final_flash: { // Vegeta: braços abertos, junta energia amarela e dispara um raio enorme
      atualizar(L, l, op, s) {
        s.t++;
        if (s.t < 50) {
          l.anim = s.t < 30 ? 'vitoria' : 'carga'; l.f = 0;
          if (s.t % 2) { const [x, y] = mao(l, 4, 30); L.particulas(x + U.alea(-20, 20), y + U.alea(-20, 20), 2, [s.def.cor, '#fff'], 0.4, 1, 10, 0); }
          if (s.t === 30) AWL.som('carga');
          return false;
        }
        l.anim = 'solta'; l.f = 0;
        if (s.t === 50) { AWL.som('raio'); L.flash('#fff9c4', 12, 0.8); criarRaio(L, l, s, { esp: 30, dur: 70, hits: 8, tremor: 4 }); }
        return s.t > 124;
      },
      desenhar(c, L, l, s) {
        if (s.t >= 30 && s.t < 50) { const [x, y] = mao(l, 16, 28); bola(c, x, y, 4 + (s.t - 30) * 0.4, s.def.cor, s.def.cor2); }
      },
    },
    espada_ki: { // Vegetto: cria a espada de ki, avança atravessando e dá cortes em X
      atualizar(L, l, op, s) {
        s.t++;
        if (s.t < 16) { l.anim = 'solta'; l.f = 0; return false; }
        if (!s.bateu && s.t < 46) {
          l.anim = 'solta';
          if (correr(L, l, op, 9, () => {
            s.bateu = s.t; L.flash('#e1f5fe', 6, 0.6);
          })) return false;
          return false;
        }
        if (s.bateu) {
          const k = s.t - s.bateu;
          l.anim = k % 8 < 4 ? 'soco' : 'soco2'; l.f = 1;
          if (k % 8 === 0 && k <= 32) {
            const ultimo = k === 32;
            op.invul = 0;
            L.golpear(l, op, ultimo ? { dano: s.def.dano * 0.4, hitstop: 18, tremor: 8, empurrao: 7, lancar: 5, som: 'especial', chip: 0.3, cores: [s.def.cor, '#fff'] }
              : { dano: s.def.dano * 0.15, hitstop: 5, tremor: 3, empurrao: 0.3, hitstun: 30, som: 'chute', chip: 0.3, cores: [s.def.cor, '#fff'] }, op.x, op.y - 26);
            s.cortes = s.cortes || []; s.cortes.push({ x: op.x, y: op.y - 26, t: 0, d: (k / 8) % 2 });
          }
          return k > 50;
        }
        l.vx *= 0.8;
        return s.t > 56;
      },
      desenhar(c, L, l, s) {
        if (s.t >= 8) { // lâmina de energia
          const [x, y] = mao(l, 14, 30);
          const comp = Math.min(30, (s.t - 8) * 4);
          c.fillStyle = s.def.cor; c.fillRect(Math.round(l.face > 0 ? x : x - comp), Math.round(y - 3), comp, 5);
          c.fillStyle = '#fff'; c.fillRect(Math.round(l.face > 0 ? x : x - comp), Math.round(y - 1), comp, 2);
        }
        for (const ct of s.cortes || []) {
          ct.t++; if (ct.t > 14) continue;
          c.strokeStyle = '#fff'; c.lineWidth = 3; c.globalAlpha = 1 - ct.t / 14;
          c.beginPath(); const d = ct.d ? 1 : -1; c.moveTo(ct.x - 20, ct.y - 20 * d); c.lineTo(ct.x + 20, ct.y + 20 * d); c.stroke();
          c.strokeStyle = s.def.cor; c.lineWidth = 1; c.stroke(); c.globalAlpha = 1;
        }
      },
    },
    rasengan: { // Naruto: forma a esfera girando na mão, corre e a esfera tritura o oponente
      atualizar(L, l, op, s) {
        s.t++;
        if (s.t < 22) { l.anim = 'carga'; l.f = 0; if (s.t === 1) AWL.som('carga'); return false; }
        if (!s.bateu && s.t < 60) {
          l.anim = 'soco'; l.f = 1;
          correr(L, l, op, 7, () => { s.bateu = s.t; op.invul = 0; });
          return false;
        }
        if (s.bateu) {
          const k = s.t - s.bateu;
          l.anim = 'soco'; l.f = 1;
          op.x = l.x + l.face * 18; op.vx = 0;
          if (k % 6 === 0 && k < 36) L.golpear(l, op, parte(s, 7, { empurrao: 0, hitstun: 30, cores: [s.def.cor, '#fff'] }), op.x, op.y - 26);
          if (k === 36) {
            L.golpear(l, op, finalDe(s, { dano: s.def.dano / 7, empurrao: 7, lancar: 4, cores: [s.def.cor, '#fff'] }), op.x, op.y - 26);
            L.anel(op.x, op.y - 26, s.def.cor, 50, 20, 4); L.anel(op.x, op.y - 26, '#fff', 34, 14, 2);
          }
          return k > 50;
        }
        l.vx *= 0.8;
        return s.t > 70;
      },
      desenhar(c, L, l, s) {
        if (s.bateu && s.t - s.bateu > 36) return;
        const [x, y] = s.t < 22 ? mao(l, 8, 22) : mao(l, 18, 30);
        const rr = s.t < 22 ? 2 + s.t * 0.3 : 8 + Math.sin(s.t * 0.8);
        bola(c, x, y, rr, s.def.cor, s.def.cor2);
        c.strokeStyle = '#fff'; c.lineWidth = 1;
        for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(Math.round(x), Math.round(y), rr * 0.8, s.t * 0.5 + i * 2, s.t * 0.5 + i * 2 + 1.2); c.stroke(); }
      },
    },
    chidori: { // Sasuke: raios na mão e investida relâmpago
      atualizar(L, l, op, s) {
        s.t++;
        if (s.t < 20) { l.anim = 'carga'; l.f = 0; if (s.t % 4 === 0) AWL.som('defesa'); return false; }
        if (!s.bateu && s.t < 44) {
          l.anim = 'soco'; l.f = 1;
          correr(L, l, op, 11, () => {
            s.bateu = true; op.invul = 0;
            L.golpear(l, op, finalDe(s, { dano: s.def.dano, hitstop: 20, tremor: 7, empurrao: 7, lancar: 4, chip: 0.25, cores: [s.def.cor, '#fff', '#e1f5fe'] }), op.x, op.y - 26);
            L.flash('#e1f5fe', 8, 0.7);
            for (let i = 0; i < 8; i++) L.anel(op.x, op.y - 26, s.def.cor, 20 + i * 6, 10 + i, 1);
          });
          return false;
        }
        l.vx *= 0.75;
        return s.t > 56;
      },
      desenhar(c, L, l, s) {
        if (s.bateu && s.t > 46) return;
        const [x, y] = s.t < 20 ? mao(l, 6, 20) : mao(l, 18, 30);
        c.strokeStyle = s.def.cor; c.lineWidth = 1;
        for (let i = 0; i < 6; i++) {
          c.beginPath(); c.moveTo(x, y); let px = x, py = y;
          for (let k = 0; k < 4; k++) { px += U.alea(-6, 6) - l.face * 2; py += U.alea(-6, 6); c.lineTo(Math.round(px), Math.round(py)); }
          c.stroke();
        }
        bola(c, x, y, 4, s.def.cor, '#fff');
      },
    },
    susanoo: { // Madara: o guerreiro espectral roxo surge e desce a espada gigante
      atualizar(L, l, op, s) {
        s.t++;
        l.anim = s.t < 50 ? 'carga' : 'solta'; l.f = 0;
        if (s.t === 1) AWL.som('carga');
        if (s.t === 50 || s.t === 64 || s.t === 78) {
          AWL.som('especial'); L.tremer(6);
          const alcance = 150;
          const hb = l.caixa([0, -110, alcance, 110]);
          if (U.colide(hb, op.hurtbox)) {
            op.invul = 0;
            const ultimo = s.t === 78;
            L.golpear(l, op, ultimo ? finalDe(s, { dano: s.def.dano * 0.45, empurrao: 8, lancar: 5, chip: 0.25, cores: [s.def.cor, s.def.cor2, '#fff'] })
              : { dano: s.def.dano * 0.275, hitstop: 10, tremor: 6, empurrao: 2, hitstun: 30, som: 'chute', chip: 0.25, cores: [s.def.cor, s.def.cor2] }, op.x, op.y - 24);
          }
        }
        return s.t > 100;
      },
      desenharAtras(c, L, l, s) {
        const k = Math.min(1, s.t / 40), sai = s.t > 90 ? (100 - s.t) / 10 : 1;
        c.save(); c.globalAlpha = 0.55 * k * sai;
        const x = l.x - l.face * 6, base = l.y;
        const h = 120 * k;
        // corpo do guerreiro (pixel art grande)
        r(c, x - 26, base - h, 52, h * 0.7, s.def.cor);
        r(c, x - 18, base - h - 20, 36, 26, s.def.cor);
        r(c, x - 18 + (l.face > 0 ? 22 : 4), base - h - 10, 6, 3, '#fff');
        r(c, x - 34, base - h + 2, 68, 10, s.def.cor2);
        // braço com a espada
        const fase = s.t < 50 ? -1.4 : s.t < 64 ? 0.4 : s.t < 78 ? -0.6 : 0.6;
        c.translate(x + l.face * 20, base - h + 14);
        c.rotate(l.face * fase);
        r(c, 0, -6, l.face * 30, 10, s.def.cor);
        c.fillStyle = s.def.cor2; c.fillRect(l.face > 0 ? 26 : -146, -4, 120, 6);
        c.restore();
      },
    },
    jet_gatling: { // Luffy: chuva de socos de borracha
      atualizar(L, l, op, s) {
        s.t++;
        if (s.t < 12) { l.anim = 'soco'; l.f = 0; return false; }
        l.anim = s.t % 4 < 2 ? 'soco' : 'soco2'; l.f = 1;
        if (s.t < 60 && s.t % 3 === 0) {
          const hb = l.caixa([4, -42, 64, 36]);
          if (U.colide(hb, op.hurtbox)) { op.invul = 0; L.golpear(l, op, parte(s, 16, { empurrao: 0.5, hitstop: 2, tremor: 2, hitstun: 20, som: s.t % 2 ? 'soco' : 'chute' }), op.x - l.face * 4, op.y - 30 + U.alea(-8, 8)); }
        }
        if (s.t === 62) {
          const hb = l.caixa([4, -42, 66, 36]);
          if (U.colide(hb, op.hurtbox)) L.golpear(l, op, finalDe(s, { dano: s.def.dano * 0.2, empurrao: 7, lancar: 4.5 }), op.x, op.y - 28);
        }
        return s.t > 76;
      },
      desenhar(c, L, l, s) {
        if (s.t < 12 || s.t > 64) return;
        for (let i = 0; i < 7; i++) {
          const comp = 20 + ((s.t * 7 + i * 13) % 44), y = l.y - 42 + ((i * 11 + s.t * 5) % 30);
          const x0 = l.x + l.face * 8;
          r(c, l.face > 0 ? x0 : x0 - comp, y, comp, 3, U.tom(s.def.cor, 0.95));
          r(c, l.face > 0 ? x0 + comp - 2 : x0 - comp - 2, y - 2, 6, 7, s.def.cor);
          r(c, l.face > 0 ? x0 + comp - 1 : x0 - comp - 1, y - 1, 2, 2, '#fff');
        }
      },
    },
    hiken: { // Ace: punho de fogo gigante
      atualizar(L, l, op, s) {
        s.t++;
        if (s.t < 24) {
          l.anim = 'soco'; l.f = 0;
          if (s.t % 2) { const [x, y] = mao(l, -10, 26); L.particulas(x, y, 2, ['#ff6d00', '#ffab00', '#ffe082'], 0.8, 2, 14, -0.05); }
          if (s.t === 1) AWL.som('carga');
          return false;
        }
        l.anim = 'soco'; l.f = 1;
        if (s.t === 24) {
          AWL.som('especial'); L.tremer(4);
          const [x, y] = mao(l, 20, 30);
          L.entidade({ dono: l, x, y, vx: l.face * 5, w: 40, h: 34, vida: 120, atravessa: true, maxAcertos: 3, intervalo: 6,
            dano: parte(s, 3, { hitstop: 8, tremor: 4, empurrao: 2.5, som: 'especial', cores: ['#ff6d00', '#ffe082', '#fff'] }),
            danoFinal: { lancar: 4.5, empurrao: 6, hitstop: 14 },
            desenhar(c2, e, L2) {
              const k = 1 + Math.sin(e.t * 0.7) * 0.08;
              r(c2, e.x - 18 * k, e.y - 14 * k, 36 * k, 28 * k, '#ff6d00');
              r(c2, e.x - 12 * k + l.face * 4, e.y - 10 * k, 26 * k, 20 * k, '#ffab00');
              r(c2, e.x - 6 * k + l.face * 8, e.y - 6 * k, 14 * k, 12 * k, '#ffe082');
              for (let i = 0; i < 4; i++) r(c2, e.x + l.face * 18, e.y - 12 + i * 7, l.face * 4, 4, '#fff3e0');
              L2.particulas(e.x - l.face * 16, e.y + U.alea(-12, 12), 3, ['#ff6d00', '#ffab00', '#ff3d00'], 1, 3, 16, -0.08);
            },
            aoAcertar(L2, e) { L2.anel(e.x, e.y, '#ff6d00', 36, 14, 4); } });
        }
        return s.t > 40;
      },
    },
    gura_gura: { // Barba Branca: soco que racha o ar e onda de choque que treme tudo
      atualizar(L, l, op, s) {
        s.t++;
        l.anim = s.t < 26 ? 'carga' : 'soco'; l.f = s.t < 26 ? 0 : 1;
        if (s.t === 1) AWL.som('carga');
        if (s.t === 26) {
          AWL.som('ko'); AWL.vibrar(200);
          L.tremer(9); L.flash('#e0f7fa', 10, 0.7);
          const [x, y] = mao(l, 22, 30);
          s.racha = { x, y };
          L.anel(x, y, '#e0f7fa', 60, 22, 4); L.anel(x, y, s.def.cor2, 110, 30, 2);
        }
        if (s.t > 26 && s.t < 70) {
          L.tremer(5);
          const alc = (s.t - 26) * 6;
          const hb = l.caixa([0, -80, alc, 80]);
          if (!s.bateu && U.colide(hb, op.hurtbox)) {
            s.bateu = true; op.invul = 0;
            L.golpear(l, op, finalDe(s, { dano: s.def.dano, hitstop: 20, tremor: 9, empurrao: 8, lancar: 5.5, imbloqueavel: false, chip: 0.35, cores: ['#e0f7fa', '#80deea', '#fff'] }), op.x, op.y - 30);
          }
        }
        return s.t > 80;
      },
      desenhar(c, L, l, s) {
        if (!s.racha || s.t > 75) return;
        const { x, y } = s.racha;
        c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.globalAlpha = s.t > 60 ? (75 - s.t) / 15 : 1;
        for (let i = 0; i < 8; i++) { // rachaduras no ar
          const a = i / 8 * Math.PI * 2;
          c.beginPath(); c.moveTo(x, y);
          let px = x, py = y;
          for (let k = 1; k <= 4; k++) { px += Math.cos(a + (k % 2 ? 0.3 : -0.3)) * 9; py += Math.sin(a + (k % 2 ? 0.3 : -0.3)) * 9; c.lineTo(Math.round(px), Math.round(py)); }
          c.stroke();
        }
        c.globalAlpha = 1;
        // onda de choque correndo pelo chão
        const alc = Math.max(0, (s.t - 26) * 6);
        c.fillStyle = 'rgba(224,247,250,0.5)';
        c.fillRect(Math.round(l.face > 0 ? l.x : l.x - alc), AWL.CHAO - 6, alc, 6);
      },
    },
    getsuga: { // Ichigo: onda negra em meia-lua com contorno vermelho
      atualizar(L, l, op, s) {
        s.t++;
        l.anim = 'soco'; l.f = s.t < 20 ? 0 : 1;
        if (s.t < 20 && s.t % 2) L.particulas(l.x + U.alea(-12, 12), l.y - U.alea(0, 50), 1, ['#1a1a1a', '#ff1744'], 0.6, 2, 14, -0.1);
        if (s.t === 1) AWL.som('carga');
        if (s.t === 20) {
          AWL.som('especial'); L.tremer(5);
          const [x, y] = mao(l, 22, 26);
          L.entidade({ dono: l, x, y, vx: l.face * 6, w: 24, h: 64, vida: 100, atravessa: true, maxAcertos: 1,
            dano: finalDe(s, { dano: s.def.dano, hitstop: 16, tremor: 7, empurrao: 6, lancar: 4.5, chip: 0.25, cores: ['#ff1744', '#1a1a1a', '#fff'] }),
            desenhar(c2, e) {
              c2.save(); c2.translate(Math.round(e.x), Math.round(e.y));
              c2.fillStyle = '#ff1744'; c2.beginPath(); c2.ellipse(0, 0, 14, 34, 0, l.face > 0 ? -1.6 : 1.5, l.face > 0 ? 1.6 : 4.7); c2.fill();
              c2.fillStyle = '#111'; c2.beginPath(); c2.ellipse(-l.face * 3, 0, 11, 31, 0, l.face > 0 ? -1.6 : 1.5, l.face > 0 ? 1.6 : 4.7); c2.fill();
              c2.fillStyle = '#ff1744'; c2.fillRect(l.face > 0 ? 2 : -4, -2, 2, 4);
              c2.restore();
            },
            aoAcertar(L2, e) { L2.anel(e.x, e.y, '#ff1744', 40, 16, 4); } });
        }
        return s.t > 38;
      },
    },
    senbonzakura: { // Byakuya: a lâmina vira mil pétalas que perseguem o oponente
      atualizar(L, l, op, s) {
        s.t++;
        l.anim = s.t < 20 ? 'defesa' : 'vitoria'; l.f = 0;
        if (s.t === 1) { AWL.som('carga'); s.petalas = []; }
        if (s.t >= 16 && s.t < 50) for (let i = 0; i < 4; i++) s.petalas.push({ x: l.x + l.face * 10, y: l.y - 30, vx: l.face * U.alea(1, 4), vy: U.alea(-3, 1), cor: U.escolher([s.def.cor, s.def.cor2, '#fff']) });
        for (const p of s.petalas) { // vão atrás do alvo
          const dx = op.x - p.x, dy = op.y - 26 - p.y, d = Math.hypot(dx, dy) || 1;
          p.vx = (p.vx + dx / d * 0.5) * 0.95; p.vy = (p.vy + dy / d * 0.5) * 0.95;
          p.x += p.vx + U.alea(-1, 1); p.y += p.vy + U.alea(-1, 1);
        }
        if (s.t > 24 && s.t < 84 && s.t % 5 === 0) {
          const perto = s.petalas.filter((p) => Math.abs(p.x - op.x) < 14 && Math.abs(p.y - op.y + 26) < 26).length;
          if (perto > 6) { op.invul = 0; L.golpear(l, op, parte(s, 12, { hitstop: 2, tremor: 1.5, empurrao: 0.4, hitstun: 24, chip: 0.4, som: 'defesa', cores: [s.def.cor, '#fff'] }), op.x, op.y - 26); s.acertos = (s.acertos || 0) + 1; }
        }
        if (s.t === 86 && s.acertos) L.golpear(l, op, finalDe(s, { dano: s.def.dano * 0.15, empurrao: 4, lancar: 3.5, cores: [s.def.cor, '#fff'] }), op.x, op.y - 26);
        return s.t > 96;
      },
      desenhar(c, L, l, s) {
        for (const p of s.petalas || []) { if (s.t > 86) { p.y += 2; } c.fillStyle = p.cor; c.fillRect(Math.round(p.x), Math.round(p.y), 2, 1); }
      },
    },
    kurohitsugi: { // Aizen: caixão negro se fecha ao redor do oponente e lanças o atravessam
      atualizar(L, l, op, s) {
        s.t++;
        l.anim = s.t < 70 ? 'vitoria' : 'parado'; l.f = 0;
        if (s.t === 1) { AWL.som('carga'); s.alvo = { x: op.x, y: op.y }; }
        if (s.t < 24) { s.alvo.x += (op.x - s.alvo.x) * 0.3; s.alvo.y = op.y; }
        if (s.t >= 24 && s.t < 76) {
          const pres = Math.abs(op.x - s.alvo.x) < 26;
          if (pres) { op.vx = 0; op.x += (s.alvo.x - op.x) * 0.3; }
          if (s.t >= 40 && s.t % 6 === 0 && pres) { op.invul = 0; L.golpear(l, op, parte(s, 7, { hitstop: 4, tremor: 3, empurrao: 0, hitstun: 30, imbloqueavel: true, som: 'chute', cores: ['#9c27b0', '#120018', '#fff'] }), op.x, op.y - 26); }
        }
        if (s.t === 76 && Math.abs(op.x - s.alvo.x) < 30) { op.invul = 0; L.golpear(l, op, finalDe(s, { dano: s.def.dano * 0.15, imbloqueavel: true, empurrao: 5, lancar: 4, cores: ['#9c27b0', '#fff'] }), op.x, op.y - 26); L.flash('#120018', 10, 0.6); }
        return s.t > 92;
      },
      desenhar(c, L, l, s) {
        if (!s.alvo || s.t < 8 || s.t > 84) return;
        const k = Math.min(1, (s.t - 8) / 18), x = s.alvo.x, y = s.alvo.y;
        const w = 44, h = 64;
        c.globalAlpha = s.t > 76 ? (84 - s.t) / 8 : 1;
        c.fillStyle = '#120018';
        c.fillRect(Math.round(x - w / 2), Math.round(y - h), w, Math.round(h * k * 0.18));
        c.fillRect(Math.round(x - w / 2), Math.round(y - h * k * 0.18), w, Math.round(h * k * 0.18));
        c.fillRect(Math.round(x - w / 2), Math.round(y - h), Math.round(w * k * 0.2), h);
        c.fillRect(Math.round(x + w / 2 - w * k * 0.2), Math.round(y - h), Math.round(w * k * 0.2), h);
        if (s.t > 30) { c.globalAlpha *= 0.85; c.fillRect(Math.round(x - w / 2), Math.round(y - h), w, h); }
        if (s.t >= 40) { // lanças roxas
          c.strokeStyle = '#ce93d8'; c.lineWidth = 2;
          for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI + s.t * 0.05; c.beginPath(); c.moveTo(x + Math.cos(a) * 34, y - 32 + Math.sin(a) * 34); c.lineTo(x - Math.cos(a) * 34, y - 32 - Math.sin(a) * 34); c.stroke(); }
        }
        c.globalAlpha = 1;
      },
    },
  };
  // garante que todo tipo desconhecido use a rajada
  for (const k of Object.keys(ESP)) if (!ESP[k].atualizar) ESP[k] = ESP.rajada;
})(window.AWL);
