'use strict';
/* =====================================================================
 * luta.js — ENGINE DE LUTA.
 *
 * - Movimento (frente, trás, pulo), soco (até 3 em sequência), chute,
 *   golpes aéreos e defesa segurando para trás (não tem agachar).
 * - IMPACTO: hitstop (congela no impacto), tremor de tela proporcional,
 *   faíscas em pixel art, knockback, flash branco no atingido, som
 *   diferente para soco/chute/especial e câmera lenta no golpe final.
 * - Barra de energia (enche ao bater e ao apanhar) e especial.
 * - Equipes de 3 no estilo King of Fighters: quando um cai, entra o próximo.
 *
 * Uso: AWL.luta.iniciar({ equipeA, equipeB, cenario, ia, aoTerminar })
 *   equipeA/B: [{ id, nivel, trait }]
 * ===================================================================== */
(function (AWL) {
  const U = AWL.util;
  const G = 0.34;              // gravidade
  const TEMPO_LUTA = 99;       // segundos por personagem
  const QUADRO_FPS = 60;

  /* ---------------- controles (jogador ou IA) ---------------- */
  const controleJogador = {
    seg: (a) => AWL.entrada.seg(a),
    apertou: (a) => AWL.entrada.apertou(a),
    pensar() {},
  };

  /* ---------------- lutador ---------------- */
  class Lutador {
    constructor(info, time) {
      this.info = info;
      this.d = AWL.personagens.porId(info.id);
      this.at = AWL.personagens.atributos(info.id, info.nivel || 1, info.trait);
      if (info.multVida) this.at.vida = Math.round(this.at.vida * info.multVida);
      this.time = time;
      this.vidaMax = this.at.vida; this.vida = this.vidaMax; this.vidaRastro = this.vidaMax;
      this.energia = info.energia || 0;
      this.retrato = AWL.sprites.retrato(this.d, 28);
      this.especiaisUsados = 0;
      this.resetar(time === 0 ? 150 : AWL.MUNDO - 150);
    }
    resetar(x) {
      this.x = x; this.y = AWL.CHAO; this.vx = 0; this.vy = 0;
      this.face = this.time === 0 ? 1 : -1;
      this.estado = 'parado'; this.t = 0; this.anim = 'parado'; this.f = 0; this.ft = 0;
      this.flash = 0; this.hitstun = 0; this.ko = false; this.combo = 0; this.cadeia = 0;
      this.golpe = null; this.esp = null; this.buffer = {}; this.invul = 0; this.defendendo = false;
    }
    get noChao() { return this.y >= AWL.CHAO; }
    get vel() { return this.at.velocidade / 100; }
    caixa(rel) { // [x,y,w,h] relativo aos pés → mundo
      return this.face > 0 ? [this.x + rel[0], this.y + rel[1], rel[2], rel[3]] : [this.x - rel[0] - rel[2], this.y + rel[1], rel[2], rel[3]];
    }
    get hurtbox() { return this.caixa(this.d.hurtbox); }
    mudar(estado) { this.estado = estado; this.t = 0; }
    animar(nome, velQuadro = 8) { // troca de animação mantendo a contagem quando é a mesma
      if (this.anim !== nome) { this.anim = nome; this.f = 0; this.ft = 0; }
      if (++this.ft >= velQuadro) { this.ft = 0; this.f = (this.f + 1) % AWL.sprites.quadros(this.d, nome); }
    }
    ganharEnergia(v) { this.energia = U.lim(this.energia + v * this.at.energia, 0, 100); }
  }

  /* ---------------- a luta ---------------- */
  const L = AWL.luta = {
    ativa: false,
    iniciar(op) {
      this.op = op;
      this.cenario = op.cenario || 'treino';
      this.times = [op.equipeA.map((i) => new Lutador(i, 0)), op.equipeB.map((i) => new Lutador(i, 1))];
      this.ativo = [0, 0];
      this.ctrl = [op.controleA || controleJogador, op.ia ? AWL.ia.criar(op.ia) : controleJogador];
      this.entidades = []; this.parts = []; this.textos = []; this.aneis = [];
      this.hitstop = 0; this.tremor = 0; this.lento = 0; this.acLento = 0; this.flashTela = null; this.super = null;
      this.relogio = 0; this.tempo = TEMPO_LUTA * QUADRO_FPS;
      this.camX = (AWL.MUNDO - AWL.LARG) / 2;
      this.estatisticas = { especiais: 0, perdidos: 0, golpes: 0, maiorCombo: 0 };
      this.fase = 'inicio'; this.tf = 0; this.pausado = false; this.resultado = null;
      this.texto('LUTE!', 70, '#ffd54f');
      this.ativa = true;
      AWL.cenarios.preparar(this.cenario);
    },
    encerrar() { this.ativa = false; },
    lut(time) { return this.times[time][this.ativo[time]]; },
    oponente(l) { return this.lut(1 - l.time); },

    /* ---------- efeitos ---------- */
    texto(txt, dur, cor = '#fff', tam = 16, y = 80) { this.textos.push({ txt, dur, t: 0, cor, tam, y }); },
    tremer(v) { this.tremor = Math.max(this.tremor, v); },
    congelar(n) { this.hitstop = Math.max(this.hitstop, n); },
    flash(cor, dur, alfa = 0.8) { this.flashTela = { cor, dur, t: 0, alfa }; },
    particulas(x, y, n, cores, forca = 2.5, tam = 2, vida = 18, grav = 0.12) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, v = forca * (0.4 + Math.random() * 0.8);
        this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - forca * 0.3, vida: vida * (0.6 + Math.random() * 0.6), t: 0, cor: U.escolher(cores), tam, grav });
      }
    },
    faiscas(x, y, forca, cores) { // faíscas de impacto em forma de estrela/linhas
      this.particulas(x, y, 6 + forca * 4, cores, 1.6 + forca * 0.6, 2, 14 + forca * 2);
      this.aneis.push({ x, y, r: 2, rmax: 8 + forca * 5, t: 0, dur: 9, cor: cores[0], esp: 2 });
      for (let i = 0; i < 4 + forca; i++) {
        const a = Math.random() * Math.PI * 2;
        this.parts.push({ x, y, vx: Math.cos(a) * 5, vy: Math.sin(a) * 5, vida: 5, t: 0, cor: '#ffffff', tam: 1, grav: 0, raio: true });
      }
    },
    anel(x, y, cor, rmax, dur = 16, esp = 3) { this.aneis.push({ x, y, r: 2, rmax, t: 0, dur, cor, esp }); },
    entidade(e) { e.t = 0; e.cd = 0; e.acertos = 0; this.entidades.push(e); return e; },
    superFlash(l, nome, dur = 50) {
      this.super = { l, nome, t: 0, dur };
      AWL.som('carga');
    },

    /* ---------- dano ----------
     * g: { dano, hitstop, tremor, empurrao, lancar, hitstun, som, imbloqueavel, cores, chip } */
    golpear(atk, alvo, g, px, py) {
      if (alvo.ko || alvo.invul > 0) return false;
      const defendeu = !g.imbloqueavel && this.podeDefender(alvo, atk);
      const base = g.dano * 2 * (atk.at.ataque / 100) * (100 / (100 + alvo.at.defesa));
      const forca = U.lim(Math.round((g.tremor || 2)), 1, 8);
      if (defendeu) {
        const dano = Math.max(1, base * (g.chip || 0.12));
        alvo.vida = Math.max(1, alvo.vida - dano);
        alvo.mudar('defesa'); alvo.hitstun = 10 + (g.hitstop || 4);
        alvo.vx = atk.face * (g.empurrao || 2) * 0.8;
        atk.vx = -atk.face * 1.2;
        this.congelar(Math.ceil((g.hitstop || 4) * 0.6));
        this.faiscas(px, py, 1, ['#90caf9', '#e3f2fd', '#ffffff']);
        alvo.ganharEnergia(4);
        AWL.som('defesa');
        return true;
      }
      const dano = Math.max(1, Math.round(base * U.alea(0.92, 1.08)));
      alvo.vida -= dano;
      if (atk.at.roubo) atk.vida = Math.min(atk.vidaMax, atk.vida + dano * atk.at.roubo);
      alvo.combo = (alvo.hitstun > 0 || alvo.estado === 'caindo') ? alvo.combo + 1 : 1;
      if (alvo.combo > 1 && atk.time === 0) this.estatisticas.maiorCombo = Math.max(this.estatisticas.maiorCombo, alvo.combo);
      alvo.flash = 6;
      alvo.hitstun = (g.hitstun || 16) + (g.hitstop || 4);
      alvo.vx = atk.face * (g.empurrao || 2);
      alvo.face = -atk.face;
      if (g.lancar || !alvo.noChao) {
        alvo.vy = -(g.lancar || 2.5); alvo.y = Math.min(alvo.y, AWL.CHAO - 1);
        alvo.mudar('caindo');
      } else alvo.mudar('dano');
      alvo.golpe = null; alvo.esp = null;
      this.congelar(g.hitstop || 5);
      this.tremer(g.tremor || 1);
      this.faiscas(px, py, forca, g.cores || ['#fff59d', '#ffb300', '#ffffff']);
      atk.ganharEnergia(7); alvo.ganharEnergia(5);
      AWL.som(g.som || 'soco');
      if (g.tremor >= 4) AWL.vibrar(30 + g.tremor * 6);
      if (atk.time === 0) this.estatisticas.golpes++;
      if (alvo.vida <= 0) this.nocaute(alvo, atk);
      return true;
    },
    podeDefender(alvo, atk) {
      if (!alvo.noChao || alvo.ko) return false;
      if (!['parado', 'andando', 'defesa'].includes(alvo.estado)) return false;
      const c = this.ctrl[alvo.time];
      const tras = atk.x > alvo.x ? 'esq' : 'dir';
      return c.seg(tras) || alvo.defendendo;
    },
    nocaute(alvo, atk) {
      alvo.vida = 0; alvo.ko = true; alvo.mudar('caindo');
      alvo.vy = -4.5; alvo.vx = atk.face * 3.5;
      const ultimo = this.ativo[alvo.time] >= this.times[alvo.time].length - 1;
      if (alvo.time === 0) this.estatisticas.perdidos++;
      AWL.som('ko');
      AWL.vibrar(120);
      this.fase = 'ko'; this.tf = 0;
      if (ultimo) { this.lento = 100; this.flash('#ffffff', 10, 0.9); this.tremer(8); this.congelar(14); }
      this.texto('K.O.', 90, '#ff5252', 24, 84);
    },

    /* ---------- laço ---------- */
    passo() { // um quadro de lógica (60 por segundo)
      if (!this.ativa || this.pausado) return;
      if (this.lento > 0) { // câmera lenta: só anda 1 a cada ~4 quadros
        this.lento--; this.acLento += 0.28;
        this.atualizarEfeitos(0.28);
        if (this.acLento < 1) return;
        this.acLento -= 1;
      }
      this.relogio++;
      if (this.tremor > 0) this.tremor = this.tremor < 0.3 ? 0 : this.tremor * 0.86;
      if (this.flashTela && ++this.flashTela.t >= this.flashTela.dur) this.flashTela = null;
      if (this.super) { // congela tudo durante a apresentação do especial
        if (++this.super.t >= this.super.dur) this.super = null;
        return;
      }
      if (this.hitstop > 0) { this.hitstop--; return; }
      for (const t of this.textos) t.t++;
      this.textos = this.textos.filter((t) => t.t < t.dur);

      const a = this.lut(0), b = this.lut(1);
      this.tf++;
      if (this.fase === 'inicio' && this.tf > 60) { this.fase = 'luta'; this.tf = 0; }
      const lutando = this.fase === 'luta';
      if (lutando) {
        if (this.tempo > 0 && --this.tempo === 0) this.acabouTempo();
        this.ctrl[0].pensar(this, a, b); this.ctrl[1].pensar(this, b, a);
      }
      for (const l of [a, b]) this.atualizarLutador(l, lutando);
      this.separar(a, b);
      this.atualizarEntidades();
      this.atualizarEfeitos(1);
      this.camera(a, b);
      this.fluxo();
    },
    acabouTempo() {
      const a = this.lut(0), b = this.lut(1);
      this.texto('TEMPO!', 70, '#ffd54f', 20, 70);
      const perdedor = a.vida / a.vidaMax <= b.vida / b.vidaMax ? a : b;
      this.nocaute(perdedor, this.oponente(perdedor));
    },
    fluxo() {
      if (this.fase === 'ko') {
        const caidos = [0, 1].filter((t) => this.lut(t).ko);
        if (this.tf < 80 || caidos.some((t) => !this.lut(t).noChao)) return;
        // quem caiu tem reserva?
        for (const t of caidos) {
          if (this.ativo[t] < this.times[t].length - 1) {
            const sai = this.lut(t);
            this.ativo[t]++;
            const n = this.lut(t);
            n.resetar(t === 0 ? this.camX - 20 : this.camX + AWL.LARG + 20);
            n.vx = t === 0 ? 2.2 : -2.2; n.vy = -5.5; n.y = AWL.CHAO - 1; n.mudar('entrando');
            n.energia = Math.max(n.energia, Math.round(sai.energia * 0.5));
          } else {
            this.fase = 'fim'; this.tf = 0;
            const venceu = t === 1;
            this.resultado = { venceu, ...this.estatisticas };
            this.texto(venceu ? 'VITÓRIA!' : 'DERROTA', 150, venceu ? '#ffd54f' : '#ff5252', 24, 84);
            AWL.som(venceu ? 'vitoria' : 'derrota');
            return;
          }
        }
        this.fase = 'troca'; this.tf = 0;
        this.tempo = TEMPO_LUTA * QUADRO_FPS;
        this.texto('PRÓXIMO!', 60, '#80d8ff', 16, 84);
      } else if (this.fase === 'troca' && this.tf > 50) {
        this.fase = 'luta'; this.tf = 0;
      } else if (this.fase === 'fim' && this.tf > 170) {
        this.ativa = false;
        if (this.op.aoTerminar) this.op.aoTerminar(this.resultado, this);
      }
    },

    atualizarLutador(l, lutando) {
      const op = this.oponente(l), c = this.ctrl[l.time];
      const d = l.d;
      l.t++;
      if (l.flash > 0) l.flash--;
      if (l.invul > 0) l.invul--;
      if (l.vidaRastro > l.vida) l.vidaRastro = Math.max(l.vida, l.vidaRastro - l.vidaMax * 0.006);
      for (const k in l.buffer) if (--l.buffer[k] <= 0) delete l.buffer[k];
      if (lutando && !l.ko) for (const k of ['soco', 'chute', 'especial', 'cima']) if (c.apertou(k)) l.buffer[k] = 8;
      const livre = lutando && !l.ko && ['parado', 'andando', 'pulo'].includes(l.estado);
      const frente = op.x >= l.x ? 'dir' : 'esq', tras = frente === 'dir' ? 'esq' : 'dir';

      // virar para o oponente
      if (l.noChao && ['parado', 'andando', 'defesa'].includes(l.estado)) l.face = op.x >= l.x ? 1 : -1;

      // ---- ações ----
      if (livre) {
        if (l.buffer.especial && l.energia >= 100 && l.noChao) { delete l.buffer.especial; this.usarEspecial(l); }
        else if (l.buffer.soco) { delete l.buffer.soco; this.atacar(l, l.noChao ? 'soco' : 'socoAereo'); }
        else if (l.buffer.chute) { delete l.buffer.chute; this.atacar(l, l.noChao ? 'chute' : 'chuteAereo'); }
        else if (l.noChao && l.buffer.cima) {
          delete l.buffer.cima;
          l.vy = -6.4 - l.vel * 0.4; l.y = AWL.CHAO - 1;
          l.vx = c.seg(frente) ? 2.2 * l.vel * (frente === 'dir' ? 1 : -1) : c.seg(tras) ? 1.8 * l.vel * (tras === 'dir' ? 1 : -1) : 0;
          l.mudar('pulo'); AWL.som('pulo');
        } else if (l.noChao) {
          const anda = c.seg(frente) ? 1 : c.seg(tras) ? -0.75 : 0;
          if (anda) { l.vx = anda * 1.45 * l.vel * l.face; if (l.estado !== 'andando') l.mudar('andando'); }
          else { l.vx *= 0.5; if (l.estado !== 'parado') l.mudar('parado'); }
        }
      }

      // ---- estados ----
      switch (l.estado) {
        case 'parado': l.animar('parado', 20); break;
        case 'andando': l.animar('andar', 7); break;
        case 'pulo': l.animar('pulo'); break;
        case 'entrando': l.animar('pulo'); if (l.noChao && l.t > 5) { l.vx = 0; l.mudar('parado'); } break;
        case 'ataque': this.atualizarAtaque(l, op); break;
        case 'especial': {
          const h = AWL.especiais[l.esp.tipo] || AWL.especiais.rajada;
          if (h.atualizar(this, l, op, l.esp)) { l.esp = null; l.mudar(l.noChao ? 'parado' : 'pulo'); }
          break;
        }
        case 'dano': l.anim = 'dano'; l.f = 0; l.vx *= 0.82; if (--l.hitstun <= 0) { l.combo = 0; l.mudar('parado'); } break;
        case 'defesa': l.anim = 'defesa'; l.f = 0; l.vx *= 0.8; if (--l.hitstun <= 0) l.mudar('parado'); break;
        case 'caindo':
          l.anim = 'dano'; l.f = 0;
          if (l.noChao && l.t > 2) {
            l.vx *= 0.5;
            if (l.ko) { l.mudar('nocauteado'); this.tremer(2); this.particulas(l.x, l.y, 8, ['#d7ccc8', '#bcaaa4'], 1.5); }
            else { l.mudar('caido'); this.tremer(2); this.particulas(l.x, l.y, 6, ['#d7ccc8', '#bcaaa4'], 1.2); }
          }
          break;
        case 'caido': l.anim = 'caido'; l.f = 0; l.vx *= 0.7; if (l.t > 34) { l.mudar('parado'); l.invul = 16; l.combo = 0; } break;
        case 'nocauteado': l.anim = 'caido'; l.f = 0; l.vx *= 0.8; break;
        case 'vitoria': l.animar('vitoria', 18); break;
      }
      if (this.fase === 'fim' && !l.ko && l.noChao && l.estado !== 'vitoria') { l.mudar('vitoria'); l.vx = 0; }

      // ---- física ----
      if (!l.noChao || l.vy < 0) { l.vy += G; }
      l.x += l.vx; l.y += l.vy;
      if (l.y >= AWL.CHAO) {
        l.y = AWL.CHAO;
        if (l.vy > 0) {
          l.vy = 0;
          if (l.estado === 'pulo') { l.vx = 0; l.mudar('parado'); this.particulas(l.x, l.y, 3, ['#ffffff'], 0.8, 1, 8); }
          if (l.estado === 'ataque' && l.golpeNome.endsWith('Aereo')) { l.vx = 0; l.golpe = null; l.mudar('parado'); }
        }
      }
      // limites da arena e da tela
      const minX = Math.max(14, this.camX + 8), maxX = Math.min(AWL.MUNDO - 14, this.camX + AWL.LARG - 8);
      if (this.fase !== 'troca' || l.estado !== 'entrando') l.x = U.lim(l.x, minX, maxX);
    },

    atacar(l, nome) {
      const g = l.d.golpes[nome];
      if (!g) return;
      l.golpeNome = nome; l.golpe = g; l.acertou = false;
      if (nome === 'soco') l.cadeia = 1;
      l.mudar('ataque');
      if (l.noChao) l.vx = 0;
      AWL.som('vento');
    },
    atualizarAtaque(l, op) {
      const g = l.golpe;
      if (!g) { l.mudar('parado'); return; }
      const tot = g.inicio + g.ativo + g.recuperacao;
      const nomeAnim = l.golpeNome === 'soco' ? (['soco', 'soco', 'soco2', 'soco3'][l.cadeia] || 'soco') : l.golpeNome;
      l.anim = nomeAnim;
      l.f = l.t < g.inicio ? 0 : l.t < g.inicio + g.ativo ? 1 : 2;
      if (l.noChao) { l.vx *= 0.7; if (l.f === 1 && l.t === g.inicio) l.vx = l.face * 1.6; }
      // janela ativa: confere colisão
      if (l.f === 1 && !l.acertou) {
        const hb = l.caixa(g.hitbox);
        if (U.colide(hb, op.hurtbox) && !op.ko) {
          l.acertou = true;
          const final = l.golpeNome === 'soco' && l.cadeia === 3;
          const chute = l.golpeNome.startsWith('chute');
          const px = (Math.max(hb[0], op.hurtbox[0]) + Math.min(hb[0] + hb[2], op.hurtbox[0] + op.hurtbox[2])) / 2;
          const py = hb[1] + hb[3] / 2;
          this.golpear(l, op, {
            dano: g.dano * (final ? 1.35 : 1) * (l.cadeia === 2 ? 1.1 : 1),
            hitstop: final ? g.hitstop + 5 : g.hitstop, tremor: final ? g.tremor + 2 : g.tremor,
            empurrao: final ? g.empurrao * 2 : g.empurrao, lancar: final ? 3.8 : (l.golpeNome === 'chuteAereo' ? 2 : 0),
            som: final ? 'soco3' : chute ? 'chute' : 'soco',
            cores: chute ? ['#ffe082', '#ff8f00', '#ffffff'] : ['#fff59d', '#ffca28', '#ffffff'],
          }, px, py);
        }
      }
      // sequência: soco → soco → soco (e soco → chute) se acertou
      if (l.t >= g.inicio + g.ativo && l.acertou && l.noChao) {
        if (l.buffer.soco && l.golpeNome === 'soco' && l.cadeia < 3) {
          delete l.buffer.soco; l.cadeia++; l.t = 0; l.acertou = false; AWL.som('vento'); return;
        }
        if (l.buffer.chute && l.golpeNome === 'soco') { delete l.buffer.chute; this.atacar(l, 'chute'); return; }
        if (l.buffer.especial && l.energia >= 100) { delete l.buffer.especial; this.usarEspecial(l); return; }
      }
      if (l.t >= tot) {
        l.golpe = null;
        if (l.noChao) l.mudar('parado'); else l.estado = 'pulo';
      }
    },
    usarEspecial(l) {
      const e = l.d.especial;
      l.energia = 0;
      l.esp = { tipo: e.tipo, t: 0, def: e };
      l.mudar('especial'); l.vx = 0; l.golpe = null;
      l.especiaisUsados++;
      if (l.time === 0) this.estatisticas.especiais++;
      const h = AWL.especiais[e.tipo] || AWL.especiais.rajada;
      if (e.unico) this.superFlash(l, e.nome, 56); else { this.superFlash(l, e.nome, 18); }
      if (h.iniciar) h.iniciar(this, l, this.oponente(l), l.esp);
    },

    separar(a, b) { // os dois não se atravessam
      if (a.ko || b.ko) return;
      const dx = b.x - a.x, min = 15;
      if (Math.abs(dx) < min && Math.abs(a.y - b.y) < 36) {
        const em = (min - Math.abs(dx)) / 2 * (dx >= 0 ? 1 : -1);
        a.x -= em; b.x += em;
      }
    },
    atualizarEntidades() {
      for (const e of this.entidades) {
        e.t++;
        if (e.atualizar) e.atualizar(this, e);
        e.x += e.vx || 0; e.y += e.vy || 0;
        if (e.cd > 0) e.cd--;
        if (e.dano && e.cd <= 0 && (!e.maxAcertos || e.acertos < e.maxAcertos)) {
          const alvo = this.oponente(e.dono);
          const cx = e.caixa ? e.caixa(e) : [e.x - e.w / 2, e.y - e.h / 2, e.w, e.h];
          if (!alvo.ko && U.colide(cx, alvo.hurtbox)) {
            e.acertos++;
            e.cd = e.intervalo || 999;
            const ultimo = e.maxAcertos && e.acertos >= e.maxAcertos;
            this.golpear(e.dono, alvo, Object.assign({}, e.dano, ultimo && e.danoFinal ? e.danoFinal : {}), alvo.x, alvo.y - 24);
            if (e.aoAcertar) e.aoAcertar(this, e, alvo);
            if (!e.atravessa && (!e.maxAcertos || ultimo)) e.morta = true;
          }
        }
        if (e.vida && e.t >= e.vida) e.morta = true;
        if (e.x < -80 || e.x > AWL.MUNDO + 80) e.morta = true;
      }
      this.entidades = this.entidades.filter((e) => !e.morta);
    },
    atualizarEfeitos(k) {
      for (const p of this.parts) { p.t += k; p.x += p.vx * k; p.y += p.vy * k; p.vy += p.grav * k; }
      this.parts = this.parts.filter((p) => p.t < p.vida);
      for (const r of this.aneis) { r.t += k; r.r = r.rmax * Math.min(1, r.t / r.dur); }
      this.aneis = this.aneis.filter((r) => r.t < r.dur);
    },
    camera(a, b) {
      const alvo = U.lim((a.x + b.x) / 2 - AWL.LARG / 2, 0, AWL.MUNDO - AWL.LARG);
      this.camX += (alvo - this.camX) * 0.12;
    },

    /* ---------------- desenho ---------------- */
    desenhar(ctx) {
      const W = AWL.LARG, H = AWL.ALT;
      ctx.save();
      if (this.tremor > 0.3) ctx.translate(Math.round(U.alea(-this.tremor, this.tremor)), Math.round(U.alea(-this.tremor, this.tremor) * 0.7));
      const cam = Math.round(this.camX);
      AWL.cenarios.desenhar(ctx, this.cenario, cam, this.relogio);
      // escurece o cenário durante o especial
      if (this.super) { ctx.fillStyle = 'rgba(5,0,15,' + Math.min(0.7, this.super.t / 8) + ')'; ctx.fillRect(-10, -10, W + 20, H + 20); }
      ctx.translate(-cam, 0);
      const a = this.lut(0), b = this.lut(1);
      // sombras
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      for (const l of [a, b]) { const k = U.lim(1 - (AWL.CHAO - l.y) / 120, 0.3, 1); ctx.fillRect(Math.round(l.x - 9 * k), AWL.CHAO - 1, Math.round(18 * k), 2); }
      for (const e of this.entidades) if (e.atras && e.desenhar) e.desenhar(ctx, e, this);
      // quem ataca fica na frente
      const ordem = (a.estado === 'ataque' || a.estado === 'especial') ? [b, a] : [a, b];
      for (const l of ordem) this.desenharLutador(ctx, l);
      for (const e of this.entidades) if (!e.atras && e.desenhar) e.desenhar(ctx, e, this);
      for (const r of this.aneis) {
        ctx.strokeStyle = r.cor; ctx.globalAlpha = 1 - r.t / r.dur; ctx.lineWidth = r.esp;
        ctx.beginPath(); ctx.arc(Math.round(r.x), Math.round(r.y), r.r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      for (const p of this.parts) {
        ctx.fillStyle = p.cor;
        if (p.raio) { ctx.fillRect(Math.round(p.x - p.vx * 1.5), Math.round(p.y - p.vy * 1.5), 2, 2); ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
        else ctx.fillRect(Math.round(p.x), Math.round(p.y), p.tam, p.tam);
      }
      ctx.restore();
      AWL.cenarios.ambiente(ctx, this.cenario, this.relogio);
      if (this.flashTela) { ctx.globalAlpha = this.flashTela.alfa * (1 - this.flashTela.t / this.flashTela.dur); ctx.fillStyle = this.flashTela.cor; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
      if (this.super && this.super.dur > 30) this.desenharCutIn(ctx);
      this.desenharHUD(ctx);
      for (const t of this.textos) this.desenharTexto(ctx, t);
    },
    desenharLutador(ctx, l) {
      const op = { branco: l.flash > 2 };
      if (l.invul > 0 && l.relogioPisca !== undefined) op.alfa = 0.6;
      if (l.esp) { const h = AWL.especiais[l.esp.tipo]; if (h && h.desenharAtras) h.desenharAtras(ctx, this, l, l.esp); }
      // aura quando a barra de especial está cheia
      if (l.energia >= 100 && !l.ko && this.relogio % 4 < 2) {
        ctx.globalAlpha = 0.35; ctx.fillStyle = AWL.corRaridade(l.d.raridade);
        ctx.fillRect(Math.round(l.x - 11), Math.round(l.y - 50 * ((l.d.aparencia && l.d.aparencia.escala) || 1)), 22, 50 * ((l.d.aparencia && l.d.aparencia.escala) || 1));
        ctx.globalAlpha = 1;
      }
      AWL.sprites.desenhar(ctx, l.d, l.anim, l.f, l.x, l.y, l.face, op);
      if (l.esp) { const h = AWL.especiais[l.esp.tipo]; if (h && h.desenhar) h.desenhar(ctx, this, l, l.esp); }
    },
    desenharCutIn(ctx) { // faixa com o nome do especial único
      const s = this.super, W = AWL.LARG;
      const k = Math.min(1, s.t / 8), sai = s.t > s.dur - 8 ? (s.dur - s.t) / 8 : 1;
      const y = 120, h = 40 * k * sai;
      const cor = AWL.corRaridade(s.l.d.raridade);
      ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillRect(0, y - h / 2, W, h);
      ctx.fillStyle = cor; ctx.fillRect(0, y - h / 2, W, 2); ctx.fillRect(0, y + h / 2 - 2, W, 2);
      if (h > 20) {
        const ladoX = s.l.time === 0 ? 30 + (1 - k) * -60 : W - 30;
        ctx.save(); ctx.imageSmoothingEnabled = false;
        ctx.drawImage(s.l.retrato, s.l.time === 0 ? ladoX - 10 : ladoX - 46, y - 27, 54, 54);
        ctx.restore();
        ctx.font = '12px "Press Start 2P", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const tx = W / 2 + (s.l.time === 0 ? 20 : -20) + (1 - k) * 200;
        ctx.fillStyle = '#000'; ctx.fillText(s.nome.toUpperCase(), tx + 1, y + 1);
        ctx.fillStyle = cor; ctx.fillText(s.nome.toUpperCase(), tx, y);
      }
    },
    desenharTexto(ctx, t) {
      const W = AWL.LARG;
      const k = Math.min(1, t.t / 6);
      const tam = Math.round(t.tam * (2 - k));
      ctx.font = tam + 'px "Press Start 2P", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.globalAlpha = t.t > t.dur - 10 ? (t.dur - t.t) / 10 : 1;
      ctx.fillStyle = '#000';
      for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 2]]) ctx.fillText(t.txt, W / 2 + dx, t.y + dy);
      ctx.fillStyle = t.cor; ctx.fillText(t.txt, W / 2, t.y);
      ctx.globalAlpha = 1;
    },
    desenharHUD(ctx) {
      const W = AWL.LARG;
      ctx.font = '8px "Press Start 2P", monospace'; ctx.textBaseline = 'top';
      for (const time of [0, 1]) {
        const l = this.lut(time), esq = time === 0;
        const bw = 140, bx = esq ? 34 : W - 34 - bw, by = 8;
        // retrato
        ctx.fillStyle = '#000'; ctx.fillRect(esq ? 4 : W - 32, 4, 28, 28);
        ctx.drawImage(l.retrato, esq ? 4 : W - 32, 4);
        ctx.strokeStyle = AWL.corRaridade(l.d.raridade); ctx.lineWidth = 2; ctx.strokeRect(esq ? 4 : W - 32, 4, 28, 28);
        // barra de vida (esvazia na direção do centro)
        ctx.fillStyle = '#1a1a1a'; ctx.fillRect(bx - 1, by - 1, bw + 2, 10);
        const pv = U.lim(l.vida / l.vidaMax, 0, 1), pr = U.lim(l.vidaRastro / l.vidaMax, 0, 1);
        ctx.fillStyle = '#ff5252'; ctx.fillRect(esq ? bx + bw * (1 - pr) : bx, by, bw * pr, 8);
        ctx.fillStyle = pv > 0.3 ? '#ffd740' : '#ff9100';
        ctx.fillRect(esq ? bx + bw * (1 - pv) : bx, by, bw * pv, 8);
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(esq ? bx + bw * (1 - pv) : bx, by, bw * pv, 2);
        // nome
        ctx.textAlign = esq ? 'left' : 'right';
        ctx.fillStyle = '#000'; ctx.fillText(l.d.nome, (esq ? bx : bx + bw) + 1, by + 12);
        ctx.fillStyle = AWL.corRaridade(l.d.raridade); ctx.fillText(l.d.nome, esq ? bx : bx + bw, by + 11);
        // reservas da equipe (vida pequena)
        this.times[time].forEach((r, i) => {
          if (i === this.ativo[time]) return;
          const ox = esq ? 4 + i * 0 : W - 32;
          const yy = 36 + (i > this.ativo[time] ? i - 1 : i) * 20;
          void ox;
          const rx = esq ? 4 : W - 20;
          ctx.globalAlpha = r.ko ? 0.35 : 1;
          ctx.fillStyle = '#000'; ctx.fillRect(rx, yy, 16, 16); ctx.drawImage(r.retrato, rx, yy, 16, 16);
          ctx.fillStyle = '#333'; ctx.fillRect(rx, yy + 16, 16, 2);
          ctx.fillStyle = '#69f0ae'; ctx.fillRect(rx, yy + 16, 16 * U.lim(r.vida / r.vidaMax, 0, 1), 2);
          ctx.globalAlpha = 1;
        });
        // barra de especial (logo abaixo do nome, longe dos botões da tela)
        const ew = 70, ex = esq ? bx : bx + bw - ew, ey = by + 22;
        ctx.fillStyle = '#000'; ctx.fillRect(ex - 1, ey - 1, ew + 2, 6);
        const cheio = l.energia >= 100;
        ctx.fillStyle = cheio ? (this.relogio % 10 < 5 ? '#40c4ff' : '#ffffff') : '#2979ff';
        ctx.fillRect(esq ? ex : ex + ew * (1 - l.energia / 100), ey, ew * l.energia / 100, 4);
        ctx.textAlign = esq ? 'left' : 'right';
        ctx.fillStyle = '#000'; ctx.fillText(cheio ? 'ESPECIAL!' : 'ESP', esq ? ex + ew + 5 : ex - 3, ey - 2);
        ctx.fillStyle = cheio ? '#ffd740' : '#bbdefb';
        ctx.fillText(cheio ? 'ESPECIAL!' : 'ESP', esq ? ex + ew + 4 : ex - 4, ey - 3);
        // combo
        const op = this.lut(1 - time);
        if (op.combo >= 2 && (op.hitstun > 0 || op.estado === 'caindo')) {
          ctx.textAlign = esq ? 'left' : 'right'; ctx.fillStyle = '#000';
          ctx.fillText(op.combo + ' HITS', (esq ? 10 : W - 10) + 1, 91);
          ctx.fillStyle = '#ffab40'; ctx.fillText(op.combo + ' HITS', esq ? 10 : W - 10, 90);
        }
      }
      // relógio
      const seg = Math.ceil(this.tempo / QUADRO_FPS);
      ctx.fillStyle = '#000'; ctx.fillRect(W / 2 - 13, 4, 26, 18);
      ctx.strokeStyle = '#ffd740'; ctx.lineWidth = 1; ctx.strokeRect(W / 2 - 12.5, 4.5, 25, 17);
      ctx.textAlign = 'center'; ctx.fillStyle = seg <= 10 ? '#ff5252' : '#fff';
      ctx.fillText(String(seg).padStart(2, '0'), W / 2, 9);
    },
  };
})(window.AWL);
