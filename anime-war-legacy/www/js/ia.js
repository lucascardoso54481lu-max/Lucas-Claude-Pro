'use strict';
/* =====================================================================
 * ia.js — inteligência dos inimigos.
 * dificuldade 0 (fácil) a 1 (muito difícil): muda o tempo de reação,
 * a frequência de ataques, a chance de defender e de fazer combos.
 * A IA "aperta" os mesmos botões que o jogador (seg/apertou).
 * ===================================================================== */
(function (AWL) {
  const U = AWL.util;
  AWL.ia = {
    criar(dif) {
      const atual = {}, antes = {};
      const ia = {
        dif,
        plano: 'aproximar', tPlano: 0, reacao: 0, defendeAte: 0,
        seg: (a) => !!atual[a],
        apertou: (a) => !!atual[a] && !antes[a],
        pensar(L, eu, alvo) {
          for (const k in atual) { antes[k] = atual[k]; atual[k] = false; }
          eu.defendendo = false;
          if (eu.ko || alvo.ko || L.fase !== 'luta') return;
          const dx = alvo.x - eu.x, dist = Math.abs(dx);
          const frente = dx >= 0 ? 'dir' : 'esq', tras = dx >= 0 ? 'esq' : 'dir';
          const t = L.relogio;
          const ameaca = alvo.estado === 'ataque' || alvo.estado === 'especial' || L.entidades.some((e) => e.dono === alvo && e.dano && Math.abs(e.x - eu.x) < 90);

          // defender (segurar para trás)
          if (t < this.defendeAte) { atual[tras] = true; eu.defendendo = true; return; }
          if (ameaca && dist < 80 && Math.random() < 0.05 + dif * 0.3) { this.defendeAte = t + 14 + Math.random() * 16; atual[tras] = true; eu.defendendo = true; return; }

          // continua o combo se acertou
          if (eu.estado === 'ataque' && eu.acertou && Math.random() < 0.25 + dif * 0.6) { atual[Math.random() < 0.75 ? 'soco' : 'chute'] = true; return; }
          if (eu.estado !== 'parado' && eu.estado !== 'andando' && eu.estado !== 'pulo') return;
          if (this.reacao > 0) { this.reacao--; return; }

          // especial
          const longe = ['kamehameha', 'final_flash', 'rajada', 'shuriken', 'hiken', 'getsuga', 'senbonzakura', 'kurohitsugi', 'gura_gura'].includes(eu.d.especial.tipo);
          if (eu.energia >= 100 && Math.random() < 0.01 + dif * 0.04 && (longe ? dist > 50 || dist < 120 : dist < 90) && alvo.noChao) { atual.especial = true; return; }

          if (--this.tPlano <= 0) {
            const r = Math.random();
            this.plano = dist > 46 ? (r < 0.8 ? 'aproximar' : 'pular') : r < 0.12 + (1 - dif) * 0.15 ? 'recuar' : 'atacar';
            this.tPlano = U.aleaInt(10, 40) - dif * 8;
          }
          switch (this.plano) {
            case 'aproximar': atual[frente] = true; if (dist < 36) this.plano = 'atacar'; break;
            case 'recuar': atual[tras] = true; break;
            case 'pular': atual.cima = true; atual[frente] = true; this.plano = 'aproximar'; break;
            case 'atacar':
              if (dist > 40) { atual[frente] = true; break; }
              if (Math.random() < 0.05 + dif * 0.16) {
                atual[!alvo.noChao || Math.random() < 0.35 ? 'chute' : 'soco'] = true;
                this.reacao = Math.round((1 - dif) * 18);
              }
              break;
          }
          // anti-aéreo
          if (!alvo.noChao && dist < 40 && Math.random() < dif * 0.2) atual.chute = true;
        },
      };
      return ia;
    },
  };
})(window.AWL);
