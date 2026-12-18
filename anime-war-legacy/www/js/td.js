'use strict';
/* =====================================================================
 * td.js — o motor do TOWER DEFENSE.
 *
 *  - inimigos andam pelo caminho (voadores também seguem o caminho, só que no ar)
 *  - unidades ficam nas vagas e atacam com AoE: círculo, cone ou reta
 *  - modo de alvo: primeiro / último / mais forte / mais fraco
 *  - evolução (4 níveis), venda, farms (¥ por wave), especiais com recarga
 *  - ¥ da partida, vida da base, 15 waves (História) / 20 (Raid) com chefes, 1x/2x, pausa
 *  - números de dano, tremor, flash e partículas
 *
 * A interface (barra de cima, barra de unidades, painel) fica em
 * telas.js; aqui só tem lógica e desenho no canvas.
 * ===================================================================== */
(function (AWL) {
  const U = AWL.util;
  const T = 16;
  const MODOS_ALVO = ['primeiro', 'ultimo', 'forte', 'fraco'];
  const NOME_ALVO = { primeiro: 'Primeiro', ultimo: 'Último', forte: 'Mais forte', fraco: 'Mais fraco' };

  const TD = AWL.td = {
    ativa: false, pausado: false, vel: 1,
    MODOS_ALVO, NOME_ALVO,

    /* =================================================================
     * iniciar({ fi, ai, legend, equipe: [inst], aoTerminar(resultado) })
     * ================================================================= */
    iniciar(op) {
      const fase = op.fase || AWL.FASES[op.fi]; // a Raid passa uma fase própria
      const mapaId = op.mapa || AWL.mapaDe(fase, op.ai, op.legend);
      this.op = op;
      this.fase = fase;
      this.indice = op.fi * 5 + (op.legend && !op.fase ? Math.min(4, op.ai * 2) : op.ai); // Legend: atos 1-3 valem como 1, 3 e 5
      this.legend = !!op.legend;
      this.mods = Object.assign({ vida: 1, vel: 1, yen: 1, alcance: 1, espRecarga: 1 }, op.mods); // modificadores do Challenge
      this.M = AWL.mapas.montar(mapaId);
      // CO-OP: op.coop = { eu, equipes: [[inst], [inst]], titulos, nomes, semente } (os dois rodam a mesma simulação)
      const co = op.coop || null;
      this.coop = co; this.eu = co ? co.eu : 0; this.ator = this.eu; this.emSim = false; this.esperando = 0;
      this.equipes = (co ? co.equipes : [op.equipe]).map((eq) => eq.map((inst) => ({ inst, d: AWL.personagens.deInst(inst) })));
      this.yens = this.equipes.map(() => AWL.PARTIDA.yenInicial);
      this.semente = (co ? co.semente : Math.floor(Math.random() * 4294967296)) >>> 0; this.nUid = 0;
      this.vidaMax = AWL.PARTIDA.vidaBase; this.vida = this.vidaMax;
      this.retornos = 0; this.subaruUsou = false; this.onda = 0; this.ondas = op.infinito ? 9999 : AWL.ondasDe(op.legend, op.ai, !!op.fase); // TORRE CELESTIAL: sem fim
      this.estado = 'espera';     // espera → onda → intervalo → ... → fim
      this.timer = 0;
      this.fila = [];
      this.inimigos = []; this.unidades = []; this.efeitos = []; this.numeros = []; this.parts = []; this.agendados = [];
      this.tremor = 0; this.flash = null; this.cutin = null; this.escuro = 0; this.despertar = null; this.corrupcao = null; this.tempoParado = 0; this.meioDia = 0; this.tempoMax = 0; this.tempoCor = null; this.monarca = 0; this.aliados = []; this.fonte = null; this.arrasto = null; this.movendo = null; this.buffsSujos = true;
      this.t = 0; this.tempo = 0; this.tOnda = 0;
      this.gravacao = null; this.macro = null; this.auto = false; // MACRO: gravação / reprodução (auto = ação automática, não grava)
      this.sel = null;            // unidade selecionada (painel)
      this.colocando = null;      // índice da equipe escolhido na barra
      this.fantasma = null;       // { c, l } prévia antes de confirmar
      this.mouse = null;
      this.cam = { z: 1, x: 0, y: 0 }; // zoom/arrasto do mapa (pinça no celular)
      { const z0 = AWL.zoomInicial(); this.cam.z = z0; this.cam.x = (this.M.W - 480 / z0) / 2; this.cam.y = (this.M.H - 272 / z0) / 2; this.limitarCam(); } // mapa maior que a tela: começa no centro
      this.stats = { especiais: 0, mortos: 0, ouro: 0, ondas: 0, perdeuVida: false, chefes: 0 };
      this.ativa = true; this.pausado = false; this.vel = 1;
      this.aviso = null;
    },
    /** sorteio com semente (o mesmo nos dois aparelhos no co-op): só para o que muda a partida */
    rnd() { let t = (this.semente = (this.semente + 0x6D2B79F5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; },
    ra(a, b) { return a + this.rnd() * (b - a); },
    /** ¥ de todos os jogadores (abates, bônus de wave) */
    darYen(v) { for (let i = 0; i < this.yens.length; i++) this.yens[i] += v; },
    /** ¥ do dono da unidade (farm, especial de farm) */
    yenDe(u, v) { this.yens[u.jog || 0] += v; },
    /** unidades do jogador deste aparelho */
    minhas() { return this.coop ? this.unidades.filter((u) => u.jog === this.eu) : this.unidades; },
    ehMinha(u) { return !this.coop || u.jog === this.eu; },
    /** tela (pixels internos) → mundo, considerando o zoom */
    paraMundo(x, y) { const k = this.cam; return { x: x / k.z + k.x, y: y / k.z + k.y }; },
    /** muda o zoom mantendo o ponto (sx, sy) da tela parado */
    zoom(z, sx, sy) {
      const k = this.cam, w = this.paraMundo(sx, sy);
      k.z = U.lim(z, AWL.ZOOM_MIN, 2.5);
      k.x = w.x - sx / k.z; k.y = w.y - sy / k.z;
      this.limitarCam();
      try { localStorage.setItem('anime-war-legacy:zoom2', String(Math.round(k.z * 100) / 100)); } catch (x) { /* ok */ }
    },
    arrastarCam(dx, dy) { const k = this.cam; k.x -= dx / k.z; k.y -= dy / k.z; this.limitarCam(); },
    limitarCam() { // o mapa pode passar um pouco das barras de cima/baixo da partida (pra ver as bordas); menor que a tela: fica no meio
      const k = this.cam, W = this.M ? this.M.W : 480, H = this.M ? this.M.H : 272, vw = 480 / k.z, vh = 272 / k.z, cima = 20 / k.z, baixo = 52 / k.z;
      k.x = vw >= W ? (W - vw) / 2 : U.lim(k.x, 0, W - vw);
      k.y = vh + cima + baixo >= H ? (H - vh) / 2 + (baixo - cima) / 2 : U.lim(k.y, -cima, H - vh + baixo);
    },
    encerrar() { this.ativa = false; this.estado = 'fim'; },

    /* ---------------- consultas ---------------- */
    copias(id) { return this.unidades.filter((u) => u.d.id === id && (u.jog || 0) === this.ator).length; },
    /** cópias permitidas em campo (Herói do Tempo: só uma) */
    limite(d, inst) { return inst && inst.trait === 'heroi_tempo' ? 1 : AWL.RARIDADES[d.raridade].limite; },
    custo(slot) { return AWL.personagens.atributos(slot.d.id, slot.inst.nivel, slot.inst.trait, 0).custo; },
    tipoColocando() { const s = this.colocando != null && this.equipe[this.colocando]; return s ? AWL.personagens.tipo(s.d) : 'terrestre'; },
    /* posicionamento LIVRE: qualquer ponto do mapa, menos em cima do caminho, de outra unidade,
     * fora dos limites, perto da base ou em obstáculos/água (aéreos voam: obstáculo e água não atrapalham). */
    ESPACO: 13, // distância mínima entre unidades (px)
    motivoPonto(x, y, tipo = this.tipoColocando(), ignorar = null) {
      const M = this.M, L = AWL.mapas.LIM;
      if (x < L.x0 || x > L.x1 || y < L.y0 || y > L.y1) return 'fora';
      const voa = tipo === 'aereo';
      for (const [dx, dy] of [[0, 2], [-5, -2], [5, -2], [-5, 6], [5, 6]]) {
        const k = Math.floor((x + dx) / T) + ',' + Math.floor((y + dy) / T);
        if (M.noCaminho.has(k)) return 'caminho';
        if (M.proibido.has(k)) return 'base';
        if (!voa && (M.bloqueio.has(k) || M.agua.has(k))) return 'obstaculo';
      }
      for (const u of this.unidades) if (u !== ignorar && (u.x - x) ** 2 + (u.y - y) ** 2 < this.ESPACO ** 2) return 'unidade';
      return 'ok';
    },
    pontoLivre(x, y, tipo) { return this.motivoPonto(x, y, tipo) === 'ok'; },
    TXT_MOTIVO: { fora: 'Fora da área do mapa', caminho: 'Não dá para colocar no caminho', base: 'Muito perto da base', obstaculo: 'Obstáculo (só aéreos ficam aí)', unidade: 'Já tem uma unidade aí' },
    unidadeNoPonto(x, y, raio = 9) {
      let m = null, md = raio * raio;
      for (const u of this.unidades) { const dd = (u.x - x) ** 2 + (u.y - y) ** 2; if (dd <= md) { md = dd; m = u; } }
      return m;
    },
    /** ponto livre mais perto (ajuda o dedo: se cair 1-2px no caminho, encosta no ponto bom) */
    pontoPerto(x, y, tipo = this.tipoColocando(), raio = 6) {
      if (this.pontoLivre(x, y, tipo)) return { x, y };
      let m = null, md = 1e9;
      for (let dy = -raio; dy <= raio; dy += 2) for (let dx = -raio; dx <= raio; dx += 2) {
        const dd = dx * dx + dy * dy;
        if (dd < md && dd <= raio * raio && this.pontoLivre(x + dx, y + dy, tipo)) { md = dd; m = { x: x + dx, y: y + dy }; }
      }
      return m;
    },

    /* =================================================================
     * waves: monta a fila de inimigos de uma onda
     * ================================================================= */
    montarOnda(n) {
      const f = this.fase, ini = f.inimigos, L = this.legend;
      const fila = [];
      const ncam = this.M.caminhos.length;
      let t = 0;
      const qtd = Math.round(5 + n * 0.85 + this.op.ai * 0.6 + (L ? 4 : 0));
      const passo = Math.max(0.45, 1.15 - n * 0.03) / (L ? 1.15 : 1);
      for (let i = 0; i < qtd; i++) {
        let tipo = 'normal';
        const x = this.rnd();
        if (n >= 3 && x < 0.25) tipo = 'rapido';
        if (n >= 5 && x > 0.8) tipo = 'tanque';
        if (n >= 7 && x > 0.55 && x < 0.68) tipo = 'voador';
        const lista = ini[tipo] || ini.normal;
        fila.push({ t, tipo, id: lista[Math.floor(this.rnd() * lista.length)], cam: i % ncam });
        t += passo * (tipo === 'rapido' ? 0.7 : tipo === 'tanque' ? 1.4 : 1);
      }
      // chefes
      const chefes = [];
      if (this.op.infinito) { // TORRE: chefe a cada 5 andares, chefe final a cada 25
        const TT = this.op.torre || AWL.EVENTO_HXH.torre;
        if (n % TT.chefeCada === 0) chefes.push(n % TT.finalCada === 0 ? 'final' : 'chefe');
        if (n >= 30 && n % TT.chefeCada === 0) chefes.push('chefe');
        chefes.forEach((tipo, k) => fila.push({ t: t + 1.5 + k * 2.5, tipo, id: tipo === 'final' ? ini.final : ini.chefe[(Math.floor(n / TT.chefeCada) + k) % ini.chefe.length], cam: k % ncam }));
        return fila;
      }
      if (L ? (n === 10 || n === 15) : this.ondas <= 15 ? (n === 5 || n === 10) : (n === 10 || n === 15)) chefes.push('chefe'); // chefes no meio do ato
      if (L && (n === 5 || n === 12 || n === 18 || n === 20 || n === 25)) chefes.push('chefe');
      if (n === this.ondas) chefes.push(AWL.atoFinal(this.legend, this.op.ai, !!this.op.fase) ? 'final' : 'chefe');
      if (n === this.ondas && L) chefes.push('chefe');
      chefes.forEach((tipo, k) => {
        const id = tipo === 'final' ? ini.final : ini.chefe[Math.min(ini.chefe.length - 1, this.op.ai % ini.chefe.length + k)];
        fila.push({ t: t + 1.5 + k * 2.5, tipo, id, cam: k % ncam });
      });
      return fila;
    },
    comecarOnda() {
      if (this.estado === 'onda' || this.estado === 'fim') return;
      this.onda++;
      if (this.onda === 1) { this.pagarFarms(); AWL.som('moeda'); } // farms colocados antes da wave 1 já rendem na largada
      this.fila = this.montarOnda(this.onda);
      this.timer = 0; this.tOnda = 0;
      this.estado = 'onda';
      const chefe = this.fila.find((x) => x.tipo === 'chefe' || x.tipo === 'final');
      this.aviso = { txt: chefe ? 'WAVE ' + this.onda + ' — CHEFE!' : 'WAVE ' + this.onda, t: 0, cor: chefe ? '#ff5252' : '#ffd54f' };
      AWL.som(chefe ? 'suspense' : 'carga');
    },
    criarInimigo(x) {
      const tp = AWL.TIPOS_INIMIGO[x.tipo], d = AWL.personagens.porId(x.id) || AWL.personagens.lista[0];
      const vida = AWL.vidaOnda(this.onda, this.indice, this.legend) * tp.vida * this.mods.vida;
      const cam = this.M.caminhos[x.cam % this.M.caminhos.length];
      const e = {
        d, tipo: x.tipo, tp, vida, vidaMax: vida, dist: 0, cam,
        vel: tp.vel * 1.15 * (this.legend ? 1.22 : 1) * this.mods.vel * this.ra(0.95, 1.05), // 1.15: caminho 33% mais longo no mapa maior
        voa: !!tp.voa, chefe: !!tp.chefe, x: 0, y: 0, faixa: tp.chefe ? 0 : this.ra(-6, 6), // desvio para os lados dentro do caminho largo
        lado: 1, f: U.aleaInt(0, 3), lento: 0, piscar: 0, morto: false,
      };
      this.posicionar(e);
      this.inimigos.push(e);
      if (e.chefe) { AWL.vibrar(80); this.tremor = Math.max(this.tremor, 3); }
    },
    posicionar(e) {
      const p = AWL.mapas.posicao(e.cam, e.dist);
      e.x = p.x - p.dy * e.faixa; e.y = p.y + p.dx * e.faixa; if (p.dx) e.lado = p.dx;
    },
    progresso(e) { return e.dist / e.cam.total; },

    /* =================================================================
     * colocar, evoluir, vender
     * ================================================================= */
    podeColocar(i) {
      const s = this.equipe[i];
      if (!s) return 'vazio';
      if (this.copias(s.d.id) >= this.limite(s.d, s.inst)) return 'limite';
      if (this.yen < this.custo(s)) return 'yen';
      return 'ok';
    },
    colocar(i, x, y) {
      const s = this.equipe[i];
      x = Math.round(x); y = Math.round(y);
      if (!s || !this.pontoLivre(x, y, AWL.personagens.tipo(s.d)) || this.podeColocar(i) !== 'ok') return null;
      const c = Math.floor(x / T), l = Math.floor(y / T);
      const custo = this.custo(s);
      this.yen -= custo;
      const u = {
        uid: 'u' + (++this.nUid), jog: this.ator, slot: i, inst: s.inst, d: s.d, c, l, x, y,
        evo: 0, gasto: custo, alvo: 'primeiro', cd: 0.3, lado: 1, anim: 'parado', animT: 0, f: 0,
        espCd: 0, renda: 0,
      };
      this.recalcular(u);
      u.espCd = u.a.espRecarga * 0.5;
      this.unidades.push(u);
      this.registrar('colocar', u);
      AWL.som('clique');
      for (let k = 0; k < 10; k++) this.particula(u.x, u.y + 4, U.alea(-30, 30), U.alea(-50, -10), AWL.corRaridade(u.d.raridade), 0.5, 2);
      // Sung Warlord entra SOZINHO: as sombras chegam com os upgrades dele
      return u;
    },
    /* ---------------- SOMBRAS DO SUNG (Warlord) ----------------
     * surgem em volta dele (regras normais de posicionamento; se não couber, o ponto livre mais perto) */
    invocarSombras(sung, ids = Object.keys(AWL.SOMBRAS_SUNG)) {
      this.numero(sung.x, sung.y - 34, 'ARISE!', '#8fd8ff', true);
      this.flash = { cor: '#1a0b3d', a: 0.35 }; this.tremor = Math.max(this.tremor, 4);
      AWL.som('especial'); AWL.vibrar(120);
      ids.forEach((k) => {
        const i = AWL.ORDEM_SOMBRAS.indexOf(k);
        const d = AWL.personagens.porId('sombra_' + k); if (!d) return;
        const p = this.lugarSombra(sung.x, sung.y, AWL.personagens.tipo(d), i);
        if (!p) return;
        const u = {
          uid: 'u' + (++this.nUid), jog: sung.jog || 0, slot: -1, inst: { id: d.id, nivel: sung.inst.nivel, trait: null }, d, c: Math.floor(p.x / T), l: Math.floor(p.y / T), x: p.x, y: p.y,
          evo: 0, gasto: 0, alvo: 'primeiro', cd: 1.2 + i * 0.15, lado: p.x >= sung.x ? 1 : -1, anim: 'parado', animT: 0, f: 0,
          espCd: 9999, renda: 0, sombra: k, dono: sung, surgir: 1.1, mortes: 0,
        };
        this.recalcular(u);
        this.unidades.push(u);
        for (let q = 0; q < 16; q++) this.particula(p.x + U.alea(-7, 7), p.y + U.alea(0, 7), U.alea(-12, 12), U.alea(-45, -15), U.escolher(['#05000a', '#120a24', '#1d1040', '#2a1a55']), 1.1, 3, -20);
      });
    },
    lugarSombra(x, y, tipo, i) {
      for (const r of [20, 28, 36, 46]) for (let k = 0; k < 12; k++) {
        const an = (i * 0.25 + k / 12) * Math.PI * 2 + Math.PI / 4, px = Math.round(x + Math.cos(an) * r), py = Math.round(y + Math.sin(an) * r * 0.75);
        if (this.pontoLivre(px, py, tipo)) return { x: px, y: py };
      }
      let m = null, md = 1e12; const L = AWL.mapas.LIM; // fallback: ponto livre mais perto no mapa todo
      for (let py = L.y0; py <= L.y1; py += 4) for (let px = L.x0; px <= L.x1; px += 4) {
        const dd = (px - x) ** 2 + (py - y) ** 2;
        if (dd < md && this.pontoLivre(px, py, tipo)) { md = dd; m = { x: px, y: py }; }
      }
      return m;
    },
    /* ---------------- EXÉRCITO DAS SOMBRAS (passiva do Sung) ----------------
     * o inimigo derrotado pelo Sung volta saindo da BASE, como sombra, e anda no sentido contrário */
    levantar(e, sung) {
      const X = AWL.EXERCITO;
      if (this.aliados.filter((a) => !a.morto).length >= X.max) return; // exército cheio: não invoca mais (antes trocava a mais antiga e a nova voltava do começo)
      const a = {
        d: e.d, tp: e.tp, cam: e.cam, dist: e.cam.total, vel: e.tp.vel * 0.9, voa: e.voa, faixa: this.ra(-5, 5),
        vida: e.vidaMax * X.vida, vidaMax: e.vidaMax * X.vida, dano: Math.max(1, sung.a.dano * X.dano), revide: e.vidaMax * X.revide,
        x: 0, y: 0, lado: -1, f: 0, alvo: null, cd: 0.4, surgir: 0.7, morto: false,
      };
      this.posAliado(a);
      this.aliados.push(a);
      this.numero(a.x, a.y - 22, 'ARISE!', '#b39dff', false);
      for (let q = 0; q < 14; q++) this.particula(a.x + U.alea(-6, 6), a.y + U.alea(0, 6), U.alea(-10, 10), U.alea(-40, -12), U.escolher(['#05000a', '#1d1040', '#2a1a55', '#7c4dff']), 0.9, 3, -15);
    },
    posAliado(a) { const p = AWL.mapas.posicao(a.cam, a.dist); a.x = p.x - p.dy * a.faixa; a.y = p.y + p.dx * a.faixa; if (p.dx) a.lado = -p.dx; },
    desfazer(a) {
      a.morto = true;
      if (a.alvo && a.alvo.bloq === a) a.alvo.bloq = null;
      for (let q = 0; q < 12; q++) this.particula(a.x + U.alea(-6, 6), a.y + U.alea(-12, 4), U.alea(-12, 12), U.alea(-35, -8), U.escolher(['#05000a', '#120a24', '#1d1040']), 0.9, 3, -20);
    },
    passoAliados(dt) {
      const X = AWL.EXERCITO;
      for (const a of this.aliados) {
        if (a.morto) continue;
        if (this.t % 9 === 0) a.f++;
        if (a.surgir > 0) { a.surgir -= dt; continue; }
        if (a.alvo && (a.alvo.morto || (a.alvo.x - a.x) ** 2 + (a.alvo.y - a.y) ** 2 > 16 * 16)) { if (a.alvo.bloq === a) a.alvo.bloq = null; a.alvo = null; }
        if (!a.alvo) { // procura inimigo perto
          let m = null, md = 11 * 11;
          for (const e of this.inimigos) { if (e.morto || e.voa !== a.voa && !a.voa) continue; const dd = (e.x - a.x) ** 2 + (e.y - a.y) ** 2; if (dd < md) { md = dd; m = e; } }
          if (m) { a.alvo = m; if (!m.bloq || m.bloq.morto) m.bloq = a; }
        }
        if (a.alvo) { // luta até um dos dois cair
          a.lado = a.alvo.x >= a.x ? 1 : -1;
          a.cd -= dt;
          if (a.cd <= 0) {
            a.cd = X.cd;
            this.acertar(a.alvo, a.dano, '#b39dff'); // abates das sombras não viram sombras (fonte nula)
            a.vida -= a.revide * X.cd * (a.alvo.chefe ? 2 : 1); a.piscar = 0.08;
            this.particula(a.alvo.x, a.alvo.y - 8, U.alea(-20, 20), U.alea(-30, 0), '#7c4dff', 0.3, 2);
            if (a.vida <= 0) this.desfazer(a);
          }
        } else {
          a.dist -= a.vel * dt;
          if (a.dist <= 0) { this.desfazer(a); continue; } // chegou ao começo do caminho: some
          this.posAliado(a);
        }
        if (a.piscar > 0) a.piscar -= dt;
      }
      this.aliados = this.aliados.filter((a) => !a.morto);
    },
    desenharAliado(c, a) {
      const s = a.tp.escala, yy = a.y + 6 - (a.voa ? 14 : 0), k = a.surgir > 0 ? 1 - a.surgir / 0.7 : 1;
      c.globalAlpha = 0.45; c.fillStyle = '#2a1a55'; c.beginPath(); c.ellipse(a.x, a.y + 6, 7, 3, 0, 0, 7); c.fill(); c.globalAlpha = 1;
      AWL.sprites.desenhar(c, a.d, 'andar', a.alvo ? a.f : Math.floor((a.dist || 0) / 4), a.x, yy, a.lado, { escala: s, sombra: true, alfa: 0.4 + k * 0.6, branco: a.piscar > 0, inclina: a.alvo ? 0 : 0.14 });
      const w = 14, p = Math.max(0, a.vida / a.vidaMax);
      c.fillStyle = '#000'; c.fillRect(a.x - w / 2 - 1, yy - 30 * s - 1, w + 2, 3); c.fillStyle = '#b39dff'; c.fillRect(a.x - w / 2, yy - 30 * s, w * p, 1);
    },
    sombrasDe(sung) { return this.unidades.filter((v) => v.dono === sung); },
    /** arrastar/mover uma sombra (grátis): ponto livre ignorando ela mesma */
    lugarMover(u, x, y) {
      const tipo = AWL.personagens.tipo(u.d);
      x = Math.round(x); y = Math.round(y);
      if (this.motivoPonto(x, y, tipo, u) === 'ok') return { x, y };
      for (let r = 2; r <= 6; r += 2) for (let dy = -r; dy <= r; dy += 2) for (let dx = -r; dx <= r; dx += 2)
        if (this.motivoPonto(x + dx, y + dy, tipo, u) === 'ok') return { x: x + dx, y: y + dy };
      return null;
    },
    moverSombra(u, x, y) {
      const p = this.lugarMover(u, x, y);
      if (!p) { AWL.som('erro'); return this.motivoPonto(Math.round(x), Math.round(y), AWL.personagens.tipo(u.d), u); }
      u.x = p.x; u.y = p.y; u.c = Math.floor(p.x / T); u.l = Math.floor(p.y / T);
      this.buffsSujos = true; AWL.som('clique');
      for (let q = 0; q < 8; q++) this.particula(p.x + U.alea(-6, 6), p.y + U.alea(0, 6), U.alea(-8, 8), U.alea(-30, -10), U.escolher(['#05000a', '#2a1a55', '#4dd0ff']), 0.7, 2, -15);
      return 'ok';
    },
    recalcular(u) { const a0 = this.ator; this.ator = u.jog || 0; try { this.recalcular0(u); } finally { this.ator = a0; } },
    recalcular0(u) {
      u.base = AWL.personagens.atributos(u.d.id, u.inst.nivel, u.inst.trait, u.evo);
      if (u.sombra && u.dono) { // o poder da sombra cresce com o Monarca: % do dano atual dele, +alcance/vel. por upgrade
        const k = 1 + AWL.SOMBRA_POR_UPGRADE * u.dono.evo;
        u.base.dano = Math.round(u.dono.base.dano * AWL.SOMBRA_PCT[u.sombra]); u.base.alcance *= k; u.base.recarga /= k;
      }
      this.aplicarBuff(u); this.buffsSujos = true;
    },
    /* ---------------- buffers (Sakura, Orihime, Velho Kaioshin) ----------------
     * cada buffer dá +dano e +velocidade; cópias do mesmo buffer não somam (vale a maior),
     * buffers diferentes somam até o teto. Só o mítico (mapa: true) pega o mapa todo. */
    valorBuff(v) { const b = v.d.buff; return { dano: b.dano + (b.evoDano || 0) * v.evo, vel: b.vel + (b.evoVel || 0) * v.evo }; },
    aplicarBuff(u) {
      const b = u.buffB || { dano: 0, vel: 0 }, a = Object.assign({}, u.base), x = u.extraS;
      if (!a.farm) { a.dano = Math.round(a.dano * (1 + b.dano)); if (a.recarga) a.recarga = a.recarga / (1 + b.vel); }
      if (x && !a.farm) { a.dano = Math.round(a.dano * x.dano); a.alcance *= x.alcance; if (a.recarga) a.recarga /= x.vel; } // passivas das sombras
      const m = this.mods; if (m) { if (a.alcance) a.alcance *= m.alcance; if (a.espRecarga) a.espRecarga *= m.espRecarga; }
      u.a = a;
    },
    /** ciclo do SOL (Escanor): 0,7x de noite até 1,6x ao meio-dia (um dia dura 40 s); THE ONE trava no meio-dia */
    solK() { return this.meioDia > 0 ? 1 : Math.max(0, Math.sin(Math.PI * ((this.t / 60) % 40) / 40)); },
    solMult(u) { return this.meioDia > 0 ? (u.d.evoluido ? 2 : 1.8) : 0.7 + 0.9 * this.solK(); },
    atualizarBuffs() {
      this.buffsSujos = false;
      const buffers = this.unidades.filter((v) => v.d.buff);
      const desp = this.despertar && this.despertar.t > 0 ? this.despertar.poder : 0;
      for (const u of this.unidades) {
        if (u.d.farm) continue;
        const porId = {};
        for (const v of buffers) {
          if (v === u) continue;
          const r = v.base.alcance * T + 4;
          if (!v.d.buff.mapa && (v.x - u.x) ** 2 + (v.y - u.y) ** 2 > r * r) continue;
          const val = this.valorBuff(v), m = porId[v.d.id];
          if (!m || val.dano > m.dano) porId[v.d.id] = val;
        }
        let dano = 0, vel = 0;
        for (const k in porId) { dano += porId[k].dano; vel += porId[k].vel; }
        dano = Math.min(AWL.BUFF_MAX.dano, dano) + desp; vel = Math.min(AWL.BUFF_MAX.vel, vel);
        const ant = u.buffB || { dano: 0, vel: 0 };
        const ex = this.extraSombras(u), ea = u.extraS;
        const mudouEx = !ea || ea.dano !== ex.dano || ea.alcance !== ex.alcance || ea.vel !== ex.vel;
        if (mudouEx) u.extraS = ex;
        if (Math.abs(ant.dano - dano) > 1e-6 || Math.abs(ant.vel - vel) > 1e-6) { u.buffB = { dano, vel }; this.aplicarBuff(u); }
        else if (mudouEx) this.aplicarBuff(u);
      }
    },
    /** passivas das sombras sobre uma unidade (dobram no Domínio do Monarca) */
    extraSombras(u) {
      const P = AWL.SOMBRA_P, k = this.monarca > 0 ? 2 : 1, ex = { dano: 1, alcance: 1, vel: 1 };
      let tusk = false;
      for (const v of this.unidades) {
        if (!v.sombra || v.surgir > 0) continue;
        if (v.sombra === 'igris' && v.dono === u) ex.dano = 1 + P.igris * k;
        if (v.sombra === 'tusk' && v !== u && (v.x - u.x) ** 2 + (v.y - u.y) ** 2 <= (P.tuskRaio * T) ** 2) tusk = true;
      }
      if (tusk) ex.alcance = 1 + P.tusk * k;
      if (u.sombra === 'beru') ex.vel = 1 + Math.min(P.beruMax * k, P.beru * k * (u.mortes || 0));
      return ex;
    },
    /** aura de energia atrás da unidade: silhueta pulsando + chamas subindo (+ raios/vapor/fogo conforme o tipo) */
    aura(c, u, cores, tipo, k = 1) {
      const t = this.t, pul = Math.sin(t / 6 + u.x) * 1.2, x = u.x, y = u.y;
      c.globalAlpha = (tipo === 'vapor' ? 0.12 : 0.26) * k; c.fillStyle = cores[0];
      c.beginPath(); c.ellipse(x, y - 7, (11 + pul) * k, (18 + pul) * k, 0, 0, 7); c.fill();
      if (tipo !== 'vapor') {
        c.globalAlpha = 0.18 * k; c.fillStyle = cores[1];
        c.beginPath(); c.moveTo(x - 10 * k, y + 6); c.quadraticCurveTo(x - 14 * k, y - 14, x, y - 30 * k - pul * 2); c.quadraticCurveTo(x + 14 * k, y - 14, x + 10 * k, y + 6); c.fill();
        // labaredas subindo pelas laterais e pelo topo
        for (let q = 0; q < 10; q++) {
          const ph = ((t * (tipo === 'fogo' ? 1.3 : 1) + q * 7.3) % 22) / 22, lado = q % 2 ? 1 : -1;
          const lx = lado * (8 + (q % 3) * 2) * (1 - ph * 0.6) * k;
          c.globalAlpha = (1 - ph) * 0.85; c.fillStyle = cores[q % cores.length];
          c.fillRect(Math.round(x + lx), Math.round(y + 2 - ph * 30 * k), 2, 3 + (q % 2));
        }
      }
      if (tipo === 'raio' && t % 9 < 3) { // faíscas elétricas
        c.globalAlpha = 0.95; c.strokeStyle = t % 2 ? '#ffffff' : cores[1]; c.lineWidth = 1; c.beginPath();
        let px = x + U.alea(-9, 9), py = y - U.alea(4, 24); c.moveTo(px, py);
        for (let q = 0; q < 3; q++) { px += U.alea(-4, 4); py += U.alea(2, 5); c.lineTo(px, py); }
        c.stroke();
      }
      if (tipo === 'vapor' && t % 4 === 0) this.particula(x + U.alea(-8, 8), y + U.alea(-14, 2), U.alea(-4, 4), U.alea(-26, -12), U.escolher(['#ffffff', '#f1e6e6', '#ffd0d0']), 1, 3, -6);
      if (tipo === 'escura') { c.globalAlpha = 0.3 * k; c.fillStyle = '#05000a'; c.beginPath(); c.ellipse(x, y + 5, 12 * k, 4, 0, 0, 7); c.fill(); }
      c.globalAlpha = 0.7; c.strokeStyle = cores[1]; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y + 6, (10 + pul) * k, 3.8, 0, 0, 7); c.stroke();
      c.globalAlpha = 1;
      if (t % 5 === 0) this.particula(x + U.alea(-9, 9), y + U.alea(-10, 6), U.alea(-4, 4), U.alea(-40, -18), U.escolher(cores), 0.7, 2, -8);
    },
    /** aura de cada trait (comum/rara: só um brilho no chão; épica pra cima: efeito próprio) */
    auraTrait(c, u, tr) {
      const t = this.t, x = u.x, y = u.y, pul = Math.sin(t / 9 + u.x);
      const anel = (cor, a = 0.6, r = 10) => { c.globalAlpha = a; c.strokeStyle = cor; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y + 6, r + pul, 3.6, 0, 0, 7); c.stroke(); c.globalAlpha = 1; };
      if (tr === 'treinado') { if (t % 40 < 20) anel('#cfd8dc', 0.35); return; }
      if (tr === 'forca_bruta') { anel('#ff7043', 0.45 + pul * 0.15); return; }
      if (tr === 'alcance') { anel('#4dd0ff', 0.5); c.globalAlpha = 0.6; c.fillStyle = '#4dd0ff'; for (let q = 0; q < 4; q++) { const an = t / 25 + q * 1.5708; c.fillRect(Math.round(x + Math.cos(an) * 13) - 1, Math.round(y + 6 + Math.sin(an) * 4.5), 2, 1); } c.globalAlpha = 1; return; }
      if (tr === 'relampago') { // faíscas amarelas estalando
        anel('#ffe14d', 0.6);
        if (t % 12 < 3) { c.globalAlpha = 1; c.strokeStyle = t % 2 ? '#fff' : '#ffe14d'; c.lineWidth = 1; c.beginPath(); let px = x + U.alea(-10, 10), py = y - U.alea(0, 18); c.moveTo(px, py); for (let q = 0; q < 3; q++) { px += U.alea(-4, 4); py += U.alea(2, 4); c.lineTo(px, py); } c.stroke(); c.globalAlpha = 1; }
        return;
      }
      if (tr === 'investidor') { // moedinhas douradas subindo
        anel('#ffc93c', 0.55);
        if (t % 14 === 0) this.particula(x + U.alea(-8, 8), y + 2, 0, U.alea(-28, -16), U.escolher(['#ffc93c', '#fff1a8']), 0.9, 2, 10);
        return;
      }
      if (tr === 'ki_infinito') { // chama azul de ki em volta
        this.aura(c, u, ['#40c4ff', '#b3ecff', '#1e88e5'], 'chama', 0.85); return;
      }
      if (tr === 'olho_aguia') { // mira dourada girando
        anel('#ffc93c', 0.6);
        c.globalAlpha = 0.8; c.strokeStyle = '#40c4ff'; c.lineWidth = 1;
        for (let q = 0; q < 4; q++) { const an = t / 30 + q * 1.571; c.beginPath(); c.moveTo(x + Math.cos(an) * 9, y + 6 + Math.sin(an) * 3.5); c.lineTo(x + Math.cos(an) * 13, y + 6 + Math.sin(an) * 5); c.stroke(); }
        c.globalAlpha = 1; return;
      }
      if (tr === 'berserker') { this.aura(c, u, ['#ff1744', '#ff8a80', '#8a0010'], 'chama', 0.9); return; }
      if (tr === 'midas') {
        this.aura(c, u, ['#ffc93c', '#fff5b0', '#ff9100'], 'vapor', 0.85);
        if (t % 9 === 0) this.particula(x + U.alea(-9, 9), y + 2, 0, U.alea(-32, -18), U.escolher(['#ffc93c', '#fff5b0']), 1, 2, 10);
        return;
      }
      if (tr === 'tempestade') {
        this.aura(c, u, ['#40c4ff', '#e0f7ff', '#ffe14d'], 'raio', 0.95);
        if (t % 6 === 0) this.particula(x + U.alea(-10, 10), y + U.alea(-12, 4), U.alea(-20, 20), U.alea(-20, 0), U.escolher(['#ffe14d', '#ffffff']), 0.35, 2, 0);
        return;
      }
      if (tr === 'lenda_viva' || tr === 'heroi_tempo' || tr === 'imperador') {
        const ht = tr === 'heroi_tempo', imp = tr === 'imperador';
        // Herói do Tempo: as cores giram pelo arco-íris (o mesmo gradiente dos míticos)
        const h0 = (t * 3) % 360, hsl = (h, l) => 'hsl(' + Math.round(h % 360) + ',100%,' + l + '%)';
        this.aura(c, u, ht ? [hsl(h0, 60), hsl(h0 + 120, 75), hsl(h0 + 240, 55)] : imp ? ['#ffd54f', '#fff5b0', '#9c4dff'] : ['#ff3b3b', '#ffd54f', '#ff8a80'], 'chama', ht ? 1.15 : 1.05);
        // anel de runas girando
        const cs = ht ? [hsl(h0, 62), hsl(h0 + 60, 62), hsl(h0 + 120, 62), hsl(h0 + 180, 62), hsl(h0 + 240, 62), hsl(h0 + 300, 62)] : imp ? ['#ffd54f', '#9c4dff'] : ['#ffd54f', '#ff3b3b'];
        for (let q = 0; q < 8; q++) { const an = (ht ? -t : t) / 18 + q * 0.785; c.globalAlpha = 0.9; c.fillStyle = cs[q % cs.length]; c.fillRect(Math.round(x + Math.cos(an) * 14) - 1, Math.round(y + 6 + Math.sin(an) * 5) - 1, 2, 2); }
        if (ht) { // relógio: ponteiros girando sobre a cabeça
          const cy = y - 30; c.globalAlpha = 0.85; c.strokeStyle = '#ffd54f'; c.lineWidth = 1; c.beginPath(); c.arc(x, cy, 4, 0, 7); c.stroke();
          c.beginPath(); c.moveTo(x, cy); c.lineTo(x + Math.cos(t / 10) * 3.5, cy + Math.sin(t / 10) * 3.5); c.moveTo(x, cy); c.lineTo(x + Math.cos(t / 60) * 2.2, cy + Math.sin(t / 60) * 2.2); c.stroke();
        }
        c.globalAlpha = 1;
        if (t % (ht ? 3 : 5) === 0) this.particula(x + U.alea(-9, 9), y + U.alea(-8, 6), U.alea(-5, 5), U.alea(-45, -20), U.escolher(cs), 0.7, 2, -10);
      }
    },
    custoEvo(u) { return AWL.personagens.custoEvolucao(u.d.id, u.evo, u.inst.trait); },
    evoluir(u) {
      if (u.sombra) return false; // Sombra do Monarca: não evolui
      const c = this.custoEvo(u);
      if (c == null || this.yen < c) return false;
      this.registrar('upgrade', u, { yen: c });
      this.yen -= c; u.gasto += c; u.evo++;
      this.recalcular(u);
      if (u.d.id === AWL.ORBE.warlord) {
        for (const v of this.sombrasDe(u)) this.recalcular(v);
        const k = AWL.ORDEM_SOMBRAS[u.evo - 1];
        if (k && !this.sombrasDe(u).some((v) => v.sombra === k)) this.invocarSombras(u, [k]);
      }
      AWL.som('revelar', Math.min(4, u.evo));
      for (let k = 0; k < 18; k++) this.particula(u.x + U.alea(-6, 6), u.y + 6, U.alea(-10, 10), U.alea(-70, -30), u.evo >= 4 ? '#ffd54f' : '#69f0ae', 0.7, 2);
      this.numero(u.x, u.y - 22, 'EVO ' + u.evo + '!', '#69f0ae');
      return true;
    },
    valorVenda(u) { return Math.floor(u.gasto * AWL.PARTIDA.venda); },
    vender(u) {
      if (u.sombra) return false; // Sombra do Monarca: não vende
      this.registrar('vender', u);
      this.yen += this.valorVenda(u);
      const somem = this.sombrasDe(u); // vendeu o Sung → as sombras somem
      for (const v of somem) for (let q = 0; q < 12; q++) this.particula(v.x + U.alea(-6, 6), v.y + U.alea(-10, 6), U.alea(-10, 10), U.alea(-40, -10), U.escolher(['#05000a', '#1d1040', '#4dd0ff']), 0.8, 2, -15);
      this.unidades = this.unidades.filter((x) => x !== u && x.dono !== u);
      if (this.sel === u || somem.includes(this.sel)) this.sel = null;
      if (somem.includes(this.movendo)) this.movendo = null;
      this.buffsSujos = true;
      AWL.som('moeda');
      this.numero(u.x, u.y - 14, '+' + this.valorVenda(u) + '¥', '#ffd54f');
    },
    trocarAlvo(u) { u.alvo = MODOS_ALVO[(MODOS_ALVO.indexOf(u.alvo) + 1) % MODOS_ALVO.length]; this.registrar('alvo', u); },
    /** MACRO: toda ação do jogador passa aqui (grava; e se uma macro estiver rodando, ela pausa: o jogador assumiu) */
    registrar(tipo, u, extra) {
      if (this.auto) return;
      if (this.macro && !this.macro.pausado && !this.macro.fim) { this.macro.pausado = true; this.aviso = { txt: 'MACRO PAUSADA — você assumiu', t: 0, cor: '#ffd54f', curto: true }; }
      if (this.gravacao) AWL.macro.gravarPasso(this, tipo, u, extra);
    },

    /* =================================================================
     * combate
     * ================================================================= */
    noAlcance(u, extra = 1) {
      const r = u.a.alcance * T * extra + 4, ar = AWL.acertaAr(u.a.tipo);
      return this.inimigos.filter((e) => !e.morto && (ar || !e.voa) && (e.x - u.x) ** 2 + (e.y - u.y) ** 2 <= r * r);
    },
    escolherAlvo(u, lista) {
      if (!lista.length) return null;
      let m = lista[0];
      for (const e of lista) {
        if (u.alvo === 'primeiro' ? this.progresso(e) > this.progresso(m)
          : u.alvo === 'ultimo' ? this.progresso(e) < this.progresso(m)
          : u.alvo === 'forte' ? e.vida > m.vida : e.vida < m.vida) m = e;
      }
      return m;
    },
    /** dá dano num inimigo e cuida de morte/recompensa */
    acertar(e, dano, cor = '#fff', grande = false) {
      if (e.morto) return;
      if (this.corrupcao) dano *= 1 + this.corrupcao.vuln; // Corrupção Temporal: inimigos levam mais dano
      if (e.juros) dano *= 1 + e.juros.k;                   // JUROS (Hakoware): o dano cresce com o tempo
      const fr = this.fonte; if (fr && fr.rei) dano *= 1 + fr.rei * AWL.REI.porAbate; // FORÇA DO REI (Meruem)
      if (fr && fr.d && fr.d.sol) dano *= this.solMult(fr);  // ORGULHO DO SOL (Escanor): mais forte ao meio-dia
      dano = Math.max(1, Math.round(dano * this.ra(0.92, 1.08)));
      if (this.fonte) this.fonte.danoTot = (this.fonte.danoTot || 0) + Math.min(dano, Math.max(0, e.vida)); // Unit Manager: dano por unidade
      e.vida -= dano; e.piscar = 0.08;
      this.numero(e.x + U.alea(-4, 4), e.y - 16 - (e.chefe ? 10 : 0), U.fmt(dano), grande ? '#ffeb3b' : cor, grande);
      if (e.vida <= 0) this.matar(e);
    },
    matar(e) {
      e.morto = true;
      const f = this.fonte; // EXÉRCITO DAS SOMBRAS: golpe final do Sung (as 4 sombras e os soldados não contam)
      if (f && !f.sombra && AWL.SUNGS.includes(f.d.id) && !e.chefe && this.unidades.includes(f)) this.levantar(e, f);
      if (f && f.d && f.d.rei && this.unidades.includes(f)) f.rei = Math.min(AWL.REI.max, (f.rei || 0) + (e.chefe ? 10 : 1)); // FORÇA DO REI: cada abate
      if (e.queima && e.queima.espalha > 0) { // QUEIMADURA que espalha: o fogo pula pros vizinhos
        const q = e.queima; let n = 0;
        for (const v of this.inimigos) if (!v.morto && v !== e && !v.queima && n < q.espalha && (v.x - e.x) ** 2 + (v.y - e.y) ** 2 < (T * 1.6) ** 2) { v.queima = { t: Math.max(2, q.t), dps: q.dps * 0.8, acc: 0, fonte: q.fonte, espalha: q.espalha - 1, veneno: q.veneno }; n++; }
      }
      this.stats.mortos++;
      if (e.chefe) this.stats.chefes++;
      const yen = Math.round((4 + this.onda * 0.7) * e.tp.yen * this.mods.yen);
      this.darYen(yen);
      // ouro dropado
      const chance = e.chefe ? 1 : 0.22;
      if (Math.random() < chance) {
        const ouro = Math.round((e.chefe ? U.aleaInt(60, 140) : U.aleaInt(2, 7)) * (this.legend ? AWL.RECOMPENSA.legend : 1) * (1 + this.op.fi * 0.3));
        this.stats.ouro += ouro;
        this.efeitos.push({ tipo: 'moeda', x: e.x, y: e.y - 6, t: 0, dur: 0.9, valor: ouro });
      }
      for (let k = 0; k < (e.chefe ? 40 : 10); k++) this.particula(e.x, e.y - 6, U.alea(-60, 60), U.alea(-80, 0), k % 2 ? '#7c4dff' : '#ff3df0', 0.6, e.chefe ? 3 : 2);
      if (e.chefe) { this.stats.tokens = (this.stats.tokens || 0) + 1; this.numero(e.x, e.y - 30, '+1 TOKEN', '#d59bff', true); }
      if (e.chefe) { this.tremor = 6; AWL.som('ko'); AWL.vibrar(120); this.flash = { cor: '#fff', a: 0.5 }; }
      else AWL.som('soco');
    },
    /** inimigos dentro de uma forma de AoE */
    naArea(forma) {
      const ar = !forma.u || AWL.acertaAr(forma.u.a.tipo); // do chão não acerta voador
      const vivos = this.inimigos.filter((e) => !e.morto && (ar || !e.voa));
      if (forma.tipo === 'full') return forma.r == null ? vivos : vivos.filter((e) => (e.x - forma.x) ** 2 + (e.y - forma.y) ** 2 <= (forma.r + 4) ** 2); // full: todos dentro do alcance
      if (forma.tipo === 'circulo') return vivos.filter((e) => (e.x - forma.x) ** 2 + (e.y - forma.y) ** 2 <= (forma.r + 4) ** 2);
      if (forma.tipo === 'cone') return vivos.filter((e) => {
        const dx = e.x - forma.x, dy = e.y - forma.y, dd = Math.hypot(dx, dy);
        if (dd > forma.r + 4) return false; if (dd < 6) return true;
        let da = Math.atan2(dy, dx) - forma.ang; da = Math.atan2(Math.sin(da), Math.cos(da));
        return Math.abs(da) <= forma.meia;
      });
      if (forma.tipo === 'reta') return vivos.filter((e) => {
        const dx = e.x - forma.x, dy = e.y - forma.y;
        const ao = dx * Math.cos(forma.ang) + dy * Math.sin(forma.ang);
        const lado = -dx * Math.sin(forma.ang) + dy * Math.cos(forma.ang);
        return ao >= -6 && ao <= forma.len + 4 && Math.abs(lado) <= forma.larg / 2 + 4;
      });
      return [];
    },
    /** forma do ataque normal de uma unidade mirando num alvo */
    formaAtaque(u, alvo) {
      const ao = u.a.aoe || { tipo: 'circulo', raio: 0.8 };
      const ang = Math.atan2(alvo.y - u.y, alvo.x - u.x);
      const alc = u.a.alcance * T;
      if (ao.tipo === 'full') return { tipo: 'full', x: u.x, y: u.y, r: alc, u };
      if (ao.tipo === 'cone') return { tipo: 'cone', x: u.x, y: u.y, ang, meia: (ao.angulo || 75) * Math.PI / 360, r: alc + 6 };
      if (ao.tipo === 'reta') return { tipo: 'reta', x: u.x, y: u.y, ang, len: alc * 1.15, larg: ao.largura || 10 };
      return { tipo: 'circulo', x: alvo.x, y: alvo.y, r: (ao.raio || 1) * T };
    },
    atacar(u, alvo) {
      const forma = this.formaAtaque(u, alvo);
      forma.u = u;
      const alvos = this.naArea(forma);
      if (!alvos.includes(alvo)) alvos.push(alvo);
      u.lado = alvo.x >= u.x ? 1 : -1;
      u.anim = 'ataque'; u.animT = 0.28;
      const cor = (u.d.especial && u.d.especial.cor) || '#fff';
      const f0 = this.fonte; this.fonte = u;
      for (const e of alvos) {
        const vivo = !e.morto;
        this.acertar(e, u.a.dano, u.sombra ? '#8fd8ff' : '#ffffff');
        if (u.sombra === 'tank' && !e.morto) { e.lentoS = AWL.SOMBRA_P.tankSeg; e.lentoK = AWL.SOMBRA_P.tank * (this.monarca > 0 ? 2 : 1); }
        if (u.sombra === 'beru' && vivo && e.morto) { u.mortes = (u.mortes || 0) + 1; this.buffsSujos = true; }
      }
      this.fonte = f0;
      const full = forma.tipo === 'full';
      this.efeitos.push({ tipo: 'golpe', estilo: u.d.estilo, forma, x: u.x, y: u.y - 8, ax: alvo.x, ay: alvo.y - 6, cor, t: 0, dur: full ? 0.5 : 0.22, alvos: full ? alvos.map((e) => ({ x: e.x, y: e.y })) : null });
      if (full) this.tremor = Math.max(this.tremor, 2);
      const som = { ki: 'raio', tiro: 'chute', espada: 'vento', ninja: 'vento' }[u.d.estilo] || 'soco';
      if (Math.random() < 0.5) AWL.som(som);
    },

    /* ---------------- especial ---------------- */
    especialPronto(u) { return u.espCd <= 0; },
    usarEspecial(u) {
      if (!this.ativa || this.estado === 'fim' || this.cutin) return false;
      if (u.espCd > 0 || u.sombra) return false;
      const esp = u.d.especial;
      let alvo = null;
      if (esp.tipo !== 'bonus' && esp.tipo !== 'despertar' && esp.aoe !== 'full') {
        alvo = this.escolherAlvo(u, this.noAlcance(u, 1.7));
        if (!alvo) {
          if (!this.inimigos.some((e) => !e.morto && (AWL.acertaAr(u.a.tipo) || !e.voa))) { this.aviso = { txt: 'Sem inimigos!', t: 0, cor: '#ff5252', curto: true }; return false; }
          alvo = this.escolherAlvo({ alvo: 'primeiro' }, this.inimigos.filter((e) => !e.morto && (AWL.acertaAr(u.a.tipo) || !e.voa)));
        }
      } else if (esp.aoe === 'full' && !esp.mapaTodo && !this.noAlcance(u, 1.7).length) { this.aviso = { txt: 'Nenhum inimigo no alcance!', t: 0, cor: '#ff5252', curto: true }; return false; }
      this.registrar('especial', u);
      u.espCd = u.a.espRecarga;
      this.stats.especiais++;
      u.anim = 'especial'; u.animT = 1.0;
      if (alvo) u.lado = alvo.x >= u.x ? 1 : -1;
      const fazer = () => { const f0 = this.fonte; this.fonte = u; AWL.especiais.executar(this, u, alvo); this.fonte = f0; };
      if (esp.unico && AWL.RARIDADES[u.d.raridade].ordem >= 3) {
        this.cutin = { u, t: 0, dur: 1.0, depois: fazer };
        AWL.som('especial');
      } else { AWL.som('carga'); fazer(); }
      return true;
    },

    /* ---------------- efeitos visuais ---------------- */
    particula(x, y, vx, vy, cor, vida = 0.5, tam = 2, grav = 120) { if (this.parts.length < 400) this.parts.push({ x, y, vx, vy, cor, vida, max: vida, tam, grav }); },
    numero(x, y, txt, cor = '#fff', grande = false) {
      if (this.numeros.length > 60) this.numeros.shift();
      this.numeros.push({ x, y, txt: String(txt), cor, t: 0, grande, tela: x === 240 }); // x 240 = avisos no meio da TELA (não do mapa)
    },
    /** ponto do mundo que está no meio da tela agora (só para efeitos visuais) */
    centroVista() { const k = this.cam; return { x: k.x + 240 / k.z, y: k.y + 136 / k.z };
    },
    agendar(seg, fn) { this.agendados.push({ t: seg, fn, fonte: this.fonte }); },

    /* =================================================================
     * passo (60x por segundo) — 2x roda dois passos
     * ================================================================= */
    passo() {
      if (!this.ativa) return;
      const rede = this.coop && !this.coop.offline ? AWL.rede : null;
      if (this.pausado && !this.coop) return; // no co-op a pausa não para a partida
      if (rede) rede.enviarFila(this);
      const n = this.vel;
      for (let i = 0; i < n; i++) {
        if (rede && !rede.podeTick(this.t + 1)) { this.esperando++; return; } // esperando o amigo
        this.esperando = 0;
        this.emSim = true;
        if (this.coop) AWL.rede.executar(this, this.t + 1);
        this.passo1(1 / 60);
        this.emSim = false;
        if (rede && this.t % 120 === 0) rede.conferir(this);
      }
    },
    /** resumo do estado (o co-op compara para ver se os dois estão iguais) */
    assinatura() {
      let h = Math.round(this.vida) * 7 + this.onda * 131 + this.unidades.length * 17 + this.inimigos.length * 3;
      for (const y of this.yens) h = (h * 31 + Math.round(y)) % 1000000007;
      for (const e of this.inimigos) h = (h * 31 + Math.round(e.vida) + Math.round(e.dist * 10)) % 1000000007;
      return h;
    },
    passo1(dt) {
      this.t++;
      // efeitos de tela continuam até no cut-in
      this.tremor = Math.max(0, this.tremor - dt * 18);
      if (this.flash) { this.flash.a -= dt * 2.5; if (this.flash.a <= 0) this.flash = null; }
      if (this.corrupcao && (this.corrupcao.t -= dt) <= 0) this.corrupcao = null;
      if (this.meioDia > 0) this.meioDia -= dt;
      if (this.tempoParado > 0) this.tempoParado = Math.max(0, this.tempoParado - dt); // TIME STOP: inimigos e spawns congelados
      if (this.aviso) { this.aviso.t += dt; if (this.aviso.t > (this.aviso.curto ? 1.2 : 2)) this.aviso = null; }
      if (this.cutin) {
        this.cutin.t += dt;
        if (this.cutin.t >= this.cutin.dur) { const f = this.cutin.depois; this.cutin = null; f(); }
        return;
      }
      if (this.estado === 'fim') { this.passoEfeitos(dt); return; }
      this.tempo += dt; this.tOnda += dt;
      if (this.macro) AWL.macro.passo(this);

      // agendados (danos dos especiais em etapas)
      for (const a of this.agendados) a.t -= dt;
      const prontos = this.agendados.filter((a) => a.t <= 0);
      this.agendados = this.agendados.filter((a) => a.t > 0);
      for (const a of prontos) { this.fonte = a.fonte || null; a.fn(); this.fonte = null; }

      // fila de spawn
      if (this.estado === 'onda') {
        if (!(this.tempoParado > 0)) this.timer += dt;
        while (this.fila.length && this.fila[0].t <= this.timer) this.criarInimigo(this.fila.shift());
        this.fila.sort((a, b) => a.t - b.t);
        if (!this.fila.length && !this.inimigos.some((e) => !e.morto)) this.fimOnda();
      } else if (this.estado === 'intervalo') {
        this.timer -= dt;
        if (this.autoSkip && this.timer <= AWL.PARTIDA.pausaEntreOndas - 0.8) this.pularEspera(); // auto skip (ganha o bônus do tempo pulado)
        else if (this.timer <= 0) this.comecarOnda();
      } else if (this.estado === 'espera' && this.autoSkip && this.unidades.length) this.comecarOnda();

      // inimigos
      for (const e of this.inimigos) {
        if (e.morto) continue;
        if (e.piscar > 0) e.piscar -= dt;
        if (e.sangra) { // BLEED: dano por segundo (pulsos de 0,5 s) enquanto sangra
          const b = e.sangra; b.t -= dt; b.acc += dt;
          if (b.acc >= 0.5) { b.acc -= 0.5; this.fonte = b.fonte || null; this.acertar(e, b.dps * 0.5, '#ff1744'); this.fonte = null; if (Math.random() < 0.5) this.particula(e.x, e.y - 8, U.alea(-15, 15), U.alea(-10, 20), '#c4001d', 0.5, 2, 80); }
          if (b.t <= 0) e.sangra = null;
          if (e.morto) continue;
        }
        if (e.queima) { // QUEIMADURA / VENENO: dano por segundo (pulsos de 0,5 s)
          const b = e.queima; b.t -= dt; b.acc += dt;
          if (b.acc >= 0.5) { b.acc -= 0.5; this.fonte = b.fonte || null; this.acertar(e, b.dps * 0.5, b.veneno ? '#c06cff' : '#ff8a1f'); this.fonte = null; if (Math.random() < 0.5) this.particula(e.x + U.alea(-4, 4), e.y - 8, U.alea(-8, 8), U.alea(-40, -15), b.veneno ? '#9c27b0' : '#ffab00', 0.5, 2, -20); }
          if (b.t <= 0 && !e.morto) e.queima = null;
          if (e.morto) continue;
        }
        if (e.juros) { e.juros.k = Math.min(e.juros.max, e.juros.k + e.juros.taxa * dt); if ((e.juros.t -= dt) <= 0) e.juros = null; }
        if (e.preso > 0) e.preso -= dt;
        const parado = this.tempoParado > 0 || e.atordoado > 0; // TIME STOP / atordoado (stun): não anda
        if (e.atordoado > 0) e.atordoado -= dt;
        let lento = e.lento > 0 ? 0.5 : 1; if (e.lento > 0 && !parado) e.lento -= dt;
        if (e.lentoS > 0) { lento *= 1 - e.lentoK; e.lentoS -= dt; }
        let dir = 1; if (e.pesadelo > 0) { e.pesadelo -= dt; if (!parado) dir = -0.6; } // NIGHTMARE TELLER: anda pra trás
        if (!parado && !(e.bloq && !e.bloq.morto)) e.dist = Math.max(0, e.dist + e.vel * lento * dt * dir); // lutando com uma sombra aliada: fica parado
        this.posicionar(e);
        if (this.t % 9 === 0 && !parado) e.f++;
        if (this.progresso(e) >= 1) this.chegou(e);
      }
      this.inimigos = this.inimigos.filter((e) => !e.morto);
      this.passoAliados(dt);

      // buffs (recalcula de vez em quando ou quando algo mudou)
      if (this.despertar && this.despertar.t > 0) { this.despertar.t -= dt; if (this.despertar.t <= 0) this.buffsSujos = true; }
      if (this.monarca > 0 && (this.monarca -= dt) <= 0) this.buffsSujos = true;
      if (this.buffsSujos || this.t % 20 === 0) this.atualizarBuffs();
      // unidades
      for (const u of this.unidades) {
        if (u.espCd > 0) u.espCd -= dt;
        if (u.destaque > 0) u.destaque -= dt;
        if (u.autoEsp && u.espCd <= 0 && !this.cutin && this.podeEspecialAuto(u)) { this.auto = true; const a0 = this.ator; this.ator = u.jog || 0; this.usarEspecial(u); this.ator = a0; this.auto = false; }
        if (u.animT > 0) { u.animT -= dt; if (u.animT <= 0) u.anim = 'parado'; }
        if (this.t % 24 === 0) u.f++;
        if (u.surgir > 0) { u.surgir -= dt; if (u.surgir <= 0) this.buffsSujos = true; continue; } // ainda saindo do chão
        if (u.a.farm) continue;
        let vr = 1; if (u.rouboT > 0) { u.rouboT -= dt; vr = 1 + (u.roubo || 0) * 0.02; if (u.rouboT <= 0) u.roubo = 0; } // SNATCH (Ban)
        if (u.oniT > 0) { u.oniT -= dt; vr *= 1.6; } // ONI (Rem ★): fúria
        u.cd -= dt * vr;
        if (u.cd <= 0) {
          const alvo = this.escolherAlvo(u, this.noAlcance(u));
          if (alvo) { this.atacar(u, alvo); u.cd = u.a.recarga; } else u.cd = 0.1;
        }
      }
      if (this.t % 15 === 0) this.autoUpgrade();
      this.passoEfeitos(dt);
    },
    /* ---------------- Unit Manager: auto upgrade / auto especial ---------------- */
    /** compra upgrades na ordem de colocação (a 1ª unidade colocada primeiro): se a da vez não dá, espera juntar ¥ (não pula) */
    autoUpgrade() {
      if (this.estado === 'fim' || !this.ativa) return;
      const a0 = this.ator;
      for (let p = 0; p < this.yens.length; p++) { this.ator = p; this.autoUpgrade1(p); }
      this.ator = a0;
    },
    autoUpgrade1(p) {
      for (const u of this.unidades) {
        if (!u.autoUp || u.sombra || (u.jog || 0) !== p) continue;
        const c = this.custoEvo(u);
        if (c == null) continue;
        if (this.yen < c) return;
        this.auto = true; this.evoluir(u); this.auto = false;
        return; // um upgrade por vez
      }
    },
    /** só solta o especial automático se ele tiver em quem acertar (não fica avisando "sem inimigos") */
    podeEspecialAuto(u) {
      if (u.sombra || this.estado === 'fim') return false;
      const esp = u.d.especial;
      if (esp.tipo === 'bonus' || esp.tipo === 'despertar') return this.inimigos.some((e) => !e.morto) || esp.tipo === 'bonus';
      if (esp.aoe === 'full' && esp.mapaTodo) return this.inimigos.some((e) => !e.morto);
      return this.noAlcance(u, 1.7).length > 0;
    },
    /** câmera vai até a unidade e ela pisca */
    focar(u) {
      const k = this.cam; k.z = Math.max(k.z, 1.8);
      k.x = u.x - 240 / k.z; k.y = u.y - 136 / k.z; this.limitarCam();
      u.destaque = 1.6;
    },
    passoEfeitos(dt) {
      for (const p of this.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.grav * dt; p.vida -= dt; }
      this.parts = this.parts.filter((p) => p.vida > 0);
      for (const nn of this.numeros) nn.t += dt;
      this.numeros = this.numeros.filter((nn) => nn.t < 0.8);
      for (const e of this.efeitos) { e.t += dt; if (e.passo) e.passo(e, dt, this); }
      this.efeitos = this.efeitos.filter((e) => e.t < e.dur);
      if (this.escuro > 0 && !this.efeitos.some((e) => e.escurece)) this.escuro = Math.max(0, this.escuro - dt * 2);
    },
    chegou(e) {
      e.morto = true;
      const dano = e.tp.dano;
      this.vida = Math.max(0, this.vida - dano);
      this.stats.perdeuVida = true;
      this.tremor = Math.max(this.tremor, e.chefe ? 8 : 3);
      this.flash = { cor: '#ff1744', a: 0.35 };
      this.numero(this.M.base.x, this.M.base.y - 26, '-' + dano, '#ff5252', true);
      AWL.som('defesa'); AWL.vibrar(60);
      if (this.vida <= 0) { if (!this.retornarPelaMorte()) this.terminar(false); }
    },
    /** RETORNO PELA MORTE: no Ciclo do Retorno (volta ao último marco de 5 waves) ou com o Subaru em campo (1x: a wave recomeça).
     * As unidades e o ¥ ficam; os inimigos somem e a base volta cheia. Devolve true se voltou. */
    retornarPelaMorte() {
      if (this.estado === 'fim') return false;
      const TT = this.op.torre, ciclo = !!(TT && TT.retornos && this.retornos < TT.retornos);
      const subaru = !ciclo && !this.subaruUsou && this.unidades.some((u) => u.d.retorno && !u.sombra);
      if (!ciclo && !subaru) return false;
      if (ciclo) this.retornos++; else this.subaruUsou = true;
      const volta = ciclo ? Math.floor((this.onda - 1) / 5) * 5 : this.onda - 1;
      for (const e of this.inimigos) e.morto = true;
      this.inimigos = []; this.fila = [];
      this.onda = Math.max(0, volta); this.stats.ondas = Math.min(this.stats.ondas, this.onda);
      this.vida = this.vidaMax; this.estado = 'intervalo'; this.timer = 3;
      this.flash = { cor: '#4a148c', a: 0.8 }; this.tremor = 10; this.escuro = 0.6;
      { const cv = this.centroVista(); this.efeitos.push({ tipo: 'retorno', t: 0, dur: 2.2, x: cv.x, y: cv.y }); }
      this.aviso = { txt: 'RETORNO PELA MORTE — VOLTOU À WAVE ' + (this.onda + 1), t: 0, cor: '#b39ddb' };
      AWL.som('suspense'); AWL.vibrar(300);
      if (ciclo) AWL.prog.evento('retorno');
      return true;
    },
    pagarFarms() {
      for (const u of this.unidades) if (u.a.farm) {
        this.yenDe(u, u.a.renda); u.renda += u.a.renda;
        this.numero(u.x, u.y - 22, '+' + u.a.renda + '¥', '#ffd54f', true);
        for (let k = 0; k < 6; k++) this.particula(u.x, u.y - 10, U.alea(-30, 30), U.alea(-70, -30), '#ffd54f', 0.7, 2);
      }
    },
    fimOnda() {
      this.stats.ondas++;
      AWL.prog.evento('onda');
      this.pagarFarms(); // farms pagam no fim de cada wave
      for (const u of this.unidades) if (u.sombra === 'beru' && u.mortes) { u.mortes = 0; this.buffsSujos = true; } // Beru zera a cada wave
      const bonus = Math.round(60 + this.onda * 9);
      this.darYen(bonus);
      this.numero(240, 70, 'WAVE ' + this.onda + ' OK  +' + bonus + '¥', '#69f0ae', true);
      // battle pass evolui durante a partida
      const xp = AWL.PASSE.xpOnda * (this.legend ? AWL.PASSE.xpLegend : 1);
      const nv = AWL.prog.xpPasse(xp);
      this.numero(240, 84, '+' + Math.round(xp) + ' XP do Passe', '#7dff3a');
      if (nv) { this.numero(240, 100, 'BATTLE PASS NÍVEL ' + nv + '!', '#7dff3a', true); AWL.som('revelar', 3); }
      AWL.som('moeda');
      if (this.onda >= this.ondas) { this.terminar(true); return; }
      this.estado = 'intervalo';
      this.timer = AWL.PARTIDA.pausaEntreOndas;
    },
    /** pular a espera entre waves (ganha um bônus pequeno) */
    pularEspera() {
      if (this.estado === 'espera') { this.comecarOnda(); return; }
      if (this.estado === 'intervalo') { const b = Math.round(this.timer * 6); this.darYen(b); this.comecarOnda(); }
    },
    terminar(venceu) {
      if (this.estado === 'fim') return;
      this.estado = 'fim';
      this.sel = null; this.colocando = null; this.fantasma = null;
      const r = {
        venceu, ondas: this.stats.ondas, especiais: this.stats.especiais, mortos: this.stats.mortos,
        ouro: venceu ? this.stats.ouro : Math.floor(this.stats.ouro / 2), perfeito: venceu && !this.stats.perdeuVida,
        vida: this.vida, legend: this.legend, tempo: this.tempo, tokens: this.stats.tokens || 0, retornos: this.retornos || 0,
      };
      AWL.som(venceu ? 'vitoria' : 'derrota');
      setTimeout(() => { this.ativa = false; if (this.op.aoTerminar) this.op.aoTerminar(r); }, 1300);
    },

    /* =================================================================
     * toque / clique no canvas (x, y em pixels internos)
     * ================================================================= */
    tocar(x, y, mouse) {
      if (!this.ativa || this.estado === 'fim' || this.cutin) return;
      const { c, l } = AWL.mapas.tileEm(x, y);
      // 1) botão de especial em cima de uma unidade
      if (this.movendo) { // botão "Mover" do painel: o toque escolhe o novo lugar da sombra
        const u = this.movendo; this.movendo = null;
        const r = this.moverSombra(u, x, y); this.sel = u;
        return r === 'ok' ? 'moveu' : 'mover:' + r;
      }
      for (const u of this.unidades) {
        if (u.sombra || !this.ehMinha(u)) continue;
        const b = this.botaoEsp(u);
        if ((x - b.x) ** 2 + (y - b.y) ** 2 <= 81 && u.espCd <= 0) { this.usarEspecial(u); return 'especial'; }
      }
      // 2) colocando uma unidade (posição livre)
      if (this.colocando != null) {
        const tipo = this.tipoColocando(), f = this.fantasma;
        // toque numa unidade já em campo (e longe da prévia) → seleciona ela
        const u = this.unidadeNoPonto(x, y, 7);
        const pertoPrevia = f && (f.x - x) ** 2 + (f.y - y) ** 2 <= 12 * 12;
        if (u && !pertoPrevia) { this.colocando = null; this.fantasma = null; this.sel = u; AWL.som('clique'); return 'sel'; }
        // mouse coloca direto; no toque, o 2º toque perto da prévia verde confirma
        const alvo = mouse ? this.pontoPerto(x, y, tipo, 3) : pertoPrevia && this.pontoLivre(f.x, f.y, tipo) ? f : null;
        if (alvo) {
          const st = this.podeColocar(this.colocando);
          if (st === 'ok') { this.colocar(this.colocando, alvo.x, alvo.y); this.fantasma = null; if (this.podeColocar(this.colocando) !== 'ok') this.colocando = null; return 'colocou'; }
          AWL.som('erro'); return st;
        }
        if (mouse) { AWL.som('erro'); this.fantasma = this.previa(x, y); return 'invalido:' + this.motivoPonto(Math.round(x), Math.round(y), tipo); }
        this.fantasma = this.previa(x, y); AWL.som('clique');
        return this.fantasma.ok ? 'fantasma' : 'invalido:' + this.fantasma.motivo;
      }
      // 3) selecionar unidade (toque perto já serve)
      let u = this.unidadeNoPonto(x, y);
      if (!u) { let md = 16 * 16; for (const w of this.unidades) { const dd = (w.x - x) ** 2 + (w.y - y) ** 2; if (dd < md) { md = dd; u = w; } } }
      this.sel = u || null;
      if (u) AWL.som('clique');
      return u ? 'sel' : 'nada';
    },
    /** prévia no ponto do cursor/dedo: verde se pode, vermelho se não */
    previa(x, y) {
      const tipo = this.tipoColocando(), p = this.pontoPerto(Math.round(x), Math.round(y), tipo, 3);
      if (p) return { x: p.x, y: p.y, ok: true, motivo: 'ok' };
      x = Math.round(x); y = Math.round(y);
      return { x, y, ok: false, motivo: this.motivoPonto(x, y, tipo) };
    },
    mover(x, y) { this.mouse = { x, y }; if (this.colocando != null) this.fantasma = this.previa(x, y); },
    botaoEsp(u) { return { x: u.x + 9, y: u.y - 26 }; },

    /* =================================================================
     * desenho
     * ================================================================= */
    desenhar(c) {
      if (!this.M) return;
      const tr = this.tremor;
      c.save();
      if (tr > 0.3) c.translate(Math.round(U.alea(-tr, tr)), Math.round(U.alea(-tr, tr)));
      const cam = this.cam;
      c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y);
      AWL.mapas.desenhar(c, this.M, this.t);
      // colocando: escurece de leve onde NÃO dá (caminho, obstáculos, base) e marca o espaço das unidades
      if (this.colocando != null) {
        const voa = this.tipoColocando() === 'aereo', M = this.M, L = AWL.mapas.LIM;
        const cel = (set) => [...set].map((k) => k.split(',').map(Number));
        if (!M._proib) M._proib = { cam: cel(M.noCaminho).concat(cel(M.proibido)), bloq: cel(M.bloqueio) }; // lê uma vez só
        c.fillStyle = 'rgba(255,40,40,0.16)'; c.beginPath();
        for (const [a, b] of M._proib.cam) c.rect(a * T, b * T, T, T);
        c.fill();
        if (!voa) { c.fillStyle = 'rgba(255,40,40,0.22)'; c.beginPath(); for (const [a, b] of M._proib.bloq) c.rect(a * T + 1, b * T + 1, T - 2, T - 2); c.fill(); }
        c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, 0, M.W, L.y0 - 4); c.fillRect(0, L.y1 + 8, M.W, M.H - L.y1 - 8);
        c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 1;
        for (const u of this.unidades) { c.beginPath(); c.arc(u.x, u.y + 2, this.ESPACO / 2 + 1, 0, 7); c.stroke(); }
      }
      // alcance da unidade selecionada / prévia
      if (this.sel) this.desenharAlcance(c, this.sel.x, this.sel.y, this.sel.a, this.sel.d);
      if (this.colocando != null && this.fantasma) {
        const s = this.equipe[this.colocando], a = AWL.personagens.atributos(s.d.id, s.inst.nivel, s.inst.trait, 0);
        const f = this.fantasma, fx = f.x, fy = f.y;
        f.ok = this.pontoLivre(fx, fy, AWL.personagens.tipo(s.d)); // reavalia (alguém pode ter ocupado)
        if (f.ok) this.desenharAlcance(c, fx, fy, a, s.d);
        const cor = f.ok ? '105,240,174' : '255,82,82';
        c.fillStyle = 'rgba(' + cor + ',0.45)'; c.strokeStyle = 'rgb(' + cor + ')'; c.lineWidth = 1;
        c.beginPath(); c.ellipse(fx, fy + 6, 8, 4, 0, 0, 7); c.fill(); c.stroke();
        AWL.sprites.desenhar(c, s.d, 'parado', 0, fx, fy + 6, 1, { alfa: f.ok ? 0.7 : 0.4 });
        if (!f.ok) { c.strokeStyle = '#ff5252'; c.lineWidth = 2; c.beginPath(); c.moveTo(fx - 5, fy - 9); c.lineTo(fx + 5, fy + 1); c.moveTo(fx + 5, fy - 9); c.lineTo(fx - 5, fy + 1); c.stroke(); }
      }
      // base: barra de vida
      // personagens ordenados por profundidade
      const lista = [];
      for (const u of this.unidades) lista.push({ y: u.y, u });
      for (const e of this.inimigos) lista.push({ y: e.y + (e.voa ? 20 : 0), e });
      for (const a of this.aliados) lista.push({ y: a.y + (a.voa ? 20 : 0), a });
      lista.sort((a, b) => a.y - b.y);
      for (const o of lista) o.u ? this.desenharUnidade(c, o.u) : o.a ? this.desenharAliado(c, o.a) : this.desenharInimigo(c, o.e);
      // efeitos
      for (const e of this.efeitos) AWL.especiais.desenhar(c, e, this);
      { // partículas agrupadas por cor e transparência: poucas trocas de estado (bem mais leve no celular)
        const g = new Map();
        for (const p of this.parts) {
          const a = Math.min(1, p.vida / p.max * 1.5), q = a > 0.8 ? 1 : a > 0.55 ? 0.7 : a > 0.3 ? 0.45 : 0.2, k = p.cor + q;
          let l = g.get(k); if (!l) { l = { q, cor: p.cor, ps: [] }; g.set(k, l); } l.ps.push(p);
        }
        for (const l of g.values()) { c.globalAlpha = l.q; c.fillStyle = l.cor; c.beginPath(); for (const p of l.ps) c.rect(Math.round(p.x), Math.round(p.y), p.tam, p.tam); c.fill(); }
      }
      c.globalAlpha = 1;
      // botões de especial
      for (const u of this.unidades) if (!u.sombra && this.ehMinha(u)) this.desenharBotaoEsp(c, u);
      if (this.arrasto) this.desenharArrasto(c);
      // números de dano
      c.textAlign = 'center';
      const numeros = (tela) => {
        for (const grande of [false, true]) { // troca a fonte só 2 vezes por quadro
          c.font = (grande ? 8 : 6) + 'px "Press Start 2P", monospace';
          for (const nn of this.numeros) {
            if (!!nn.grande !== grande || !!nn.tela !== tela) continue;
            const k = nn.t / 0.8, yy = nn.y - k * 14;
            c.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
            c.fillStyle = '#000'; c.fillText(nn.txt, nn.x + 1, yy + 1); c.fillStyle = nn.cor; c.fillText(nn.txt, nn.x, yy);
          }
        }
        c.globalAlpha = 1;
      };
      numeros(false);
      c.restore();
      c.textAlign = 'center'; numeros(true); // avisos grandes: no meio da tela
      if (this.tempoParado > 0) this.desenharTempoParado(c);
      if (this.escuro > 0) { c.fillStyle = 'rgba(8,0,18,' + Math.min(0.75, this.escuro) + ')'; c.fillRect(0, 0, 480, 272); c.save(); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y); for (const e of this.efeitos) if (e.escurece) AWL.especiais.desenhar(c, e, this, true); c.restore(); }
      if (this.flash) { c.globalAlpha = Math.max(0, this.flash.a); c.fillStyle = this.flash.cor; c.fillRect(0, 0, 480, 272); c.globalAlpha = 1; }
      this.desenharChefe(c);
      if (this.aviso) this.desenharAviso(c);
      if (this.cutin) AWL.especiais.desenharCutin(c, this.cutin, this);
      if (this.coop && this.esperando > 20) { // co-op: o amigo ficou para trás (internet lenta)
        c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(140, 120, 200, 26); c.font = '8px "Press Start 2P"'; c.textAlign = 'center';
        c.fillStyle = '#4dd0ff'; c.fillText('Esperando ' + (this.coop.nomes[1 - this.eu] || 'o amigo') + '...', 240, 137); c.textAlign = 'left';
      }
    },
    /** TIME STOP: o mundo perde a cor (flash invertido no começo) e um relógio conta o tempo */
    desenharTempoParado(c) {
      const passou = this.tempoMax - this.tempoParado, fim = Math.min(1, this.tempoParado / 0.35);
      c.save();
      if (passou < 0.3) { c.globalCompositeOperation = 'difference'; c.globalAlpha = 1 - passou / 0.3; c.fillStyle = '#ffffff'; c.fillRect(0, 0, 480, 272); }
      c.globalCompositeOperation = 'saturation'; c.globalAlpha = 0.9 * fim; c.fillStyle = '#808080'; c.fillRect(0, 0, 480, 272);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 0.14 * fim; c.fillStyle = this.tempoCor || '#ffd54f'; c.fillRect(0, 0, 480, 272);
      c.globalAlpha = fim; c.fillStyle = '#000'; c.beginPath(); c.arc(240, 28, 13, 0, 7); c.fill();
      c.strokeStyle = this.tempoCor || '#ffd54f'; c.lineWidth = 2; c.beginPath(); c.arc(240, 28, 11, 0, 7); c.stroke();
      c.fillStyle = this.tempoCor || '#ffd54f'; c.beginPath(); c.moveTo(240, 28); c.arc(240, 28, 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (this.tempoParado / (this.tempoMax || 1))); c.fill();
      c.font = '6px "Press Start 2P", monospace'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(this.tempoParado.toFixed(1) + 's', 240, 50);
      c.restore();
    },
    /** para o tempo (DIO / Jotaro): congela inimigos e spawns */
    pararTempo(seg, cor) { this.tempoParado = Math.max(this.tempoParado, seg); this.tempoMax = this.tempoParado; this.tempoCor = cor; },
    desenharAlcance(c, x, y, a, d) {
      if (a.farm) { c.strokeStyle = '#ffd54f'; c.lineWidth = 1; c.strokeRect(x - 8, y - 8, 16, 16); return; }
      const r = a.alcance * T;
      if (d && d.buff) { // área do buff
        c.fillStyle = 'rgba(105,240,174,0.10)';
        if (d.buff.mapa) c.fillRect(0, 0, 480, 272); else { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
      }
      if (a.aoe && a.aoe.tipo === 'full') { // full: todo o alcance
        c.fillStyle = 'rgba(255,82,82,0.22)'; c.strokeStyle = 'rgba(255,138,128,0.9)'; c.lineWidth = 1;
        c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke();
        return;
      }
      c.fillStyle = 'rgba(77,208,255,0.13)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      c.strokeStyle = 'rgba(77,208,255,0.75)'; c.lineWidth = 1; c.setLineDash([3, 2]); c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.setLineDash([]);
      // forma do AoE apontando para o ponto do caminho mais perto dentro do alcance
      const alvo = this.pontoCaminhoPerto(x, y, r) || { x: x + r * 0.7, y };
      const f = this.formaAtaque({ x, y, a }, { x: alvo.x, y: alvo.y });
      c.fillStyle = 'rgba(255,82,82,0.28)'; c.strokeStyle = 'rgba(255,138,128,0.9)';
      c.beginPath();
      if (f.tipo === 'circulo') c.arc(f.x, f.y, f.r, 0, 7);
      else if (f.tipo === 'cone') { c.moveTo(x, y); c.arc(x, y, f.r, f.ang - f.meia, f.ang + f.meia); c.closePath(); }
      else { c.save(); c.translate(x, y); c.rotate(f.ang); c.rect(0, -f.larg / 2, f.len, f.larg); c.restore(); }
      c.fill(); c.stroke();
      void d;
    },
    pontoCaminhoPerto(x, y, r) {
      let m = null, md = 1e9;
      for (const k of this.M.noCaminho) {
        const [pc, pl] = k.split(',').map(Number), px = pc * T + 8, py = pl * T + 8, dd = (px - x) ** 2 + (py - y) ** 2;
        if (dd < md && dd <= r * r) { md = dd; m = { x: px, y: py }; }
      }
      return m;
    },
    desenharUnidade(c, u) {
      const cor = AWL.corRaridade(u.d.raridade, performance.now());
      // sombra e anel da evolução (o visual muda ao evoluir)
      c.globalAlpha = 0.35; c.fillStyle = '#000'; c.beginPath(); c.ellipse(u.x, u.y + 6, 7, 3, 0, 0, 7); c.fill(); c.globalAlpha = 1;
      if (this.coop && !this.ehMinha(u)) { c.strokeStyle = '#4dd0ff'; c.lineWidth = 1; c.beginPath(); c.ellipse(u.x, u.y + 6, 9, 4, 0, 0, 7); c.stroke(); } // unidade do amigo: anel azul
      if (u.evo >= 2) {
        c.strokeStyle = u.evo >= 4 ? '#ffd54f' : u.evo >= 3 ? '#ff8a1f' : '#69f0ae'; c.lineWidth = 1;
        c.globalAlpha = 0.6 + Math.sin(this.t / 10) * 0.3; c.beginPath(); c.ellipse(u.x, u.y + 6, 8, 3.5, 0, 0, 7); c.stroke(); c.globalAlpha = 1;
      }
      if (u.evo >= 3 && this.t % 6 === 0) this.particula(u.x + U.alea(-6, 6), u.y + 4, 0, U.alea(-30, -15), u.evo >= 4 ? '#ffd54f' : '#ff8a1f', 0.5, 1, 0);
      // WARLORD: aura sombria violeta com partículas azuis subindo
      if (u.d.raridade === 'warlord') {
        const pul = Math.sin(this.t / 9) * 1.5;
        c.globalAlpha = 0.3; c.fillStyle = '#1a0b3d'; c.beginPath(); c.ellipse(u.x, u.y - 6, 15 + pul, 21 + pul, 0, 0, 7); c.fill();
        c.globalAlpha = 0.35; c.fillStyle = '#5b3df0'; c.beginPath(); c.ellipse(u.x, u.y - 6, 11 + pul, 17 + pul, 0, 0, 7); c.fill();
        for (let q = 0; q < 10; q++) {
          const ph = ((this.t * 0.8 + q * 9) % 30) / 30, lx = (q % 2 ? 1 : -1) * (8 + (q % 4) * 2 - ph * 4);
          c.globalAlpha = (1 - ph) * 0.85; c.fillStyle = q % 3 ? '#4dd0ff' : '#7c4dff';
          c.fillRect(Math.round(u.x + lx), Math.round(u.y + 4 - ph * 34), 2, 2);
        }
        c.globalAlpha = 0.9; c.strokeStyle = '#8fd8ff'; c.lineWidth = 1; c.beginPath(); c.ellipse(u.x, u.y + 6, 12 + pul, 4.5, 0, 0, 7); c.stroke(); c.globalAlpha = 1;
        if (this.t % 3 === 0) this.particula(u.x + U.alea(-10, 10), u.y + U.alea(-10, 6), U.alea(-6, 6), U.alea(-50, -20), U.escolher(['#4dd0ff', '#7c4dff', '#b39dff']), 0.8, 2, -10);
      }
      // A SOMBRA: fumaça preta subindo e olhos brilhando
      if (u.d.id === 'sombra') {
        c.globalAlpha = 0.35; c.fillStyle = '#05000a'; c.beginPath(); c.ellipse(u.x, u.y + 4, 12, 5, 0, 0, 7); c.fill(); c.globalAlpha = 1;
        if (this.t % 3 === 0) this.particula(u.x + U.alea(-8, 8), u.y + U.alea(-4, 6), U.alea(-5, 5), U.alea(-30, -12), U.escolher(['#0a0612', '#1d1030', '#2a0040']), 0.9, 3, -15);
        if (this.t % 12 === 0) this.particula(u.x + U.alea(-6, 6), u.y - 14, 0, -10, '#ff3df0', 0.4, 1, 0);
      }
      // MÍTICO EVOLUÍDO (★): anel arco-íris girando e brilhos
      if (u.d.evoluido) {
        const cs = ['#ff5252', '#ffd54f', '#69f0ae', '#4dd0ff', '#b45cff'];
        for (let q = 0; q < 5; q++) { const an = this.t / 14 + q * 1.2566; c.fillStyle = cs[q]; c.globalAlpha = 0.85; c.fillRect(Math.round(u.x + Math.cos(an) * 10) - 1, Math.round(u.y + 6 + Math.sin(an) * 4) - 1, 2, 2); }
        c.globalAlpha = 1;
        if (this.t % 10 === 0) this.particula(u.x + U.alea(-7, 7), u.y + U.alea(-14, 4), 0, U.alea(-25, -10), U.escolher(cs), 0.6, 1, 0);
      }
      // AURA NATURAL: só quem emana aura no anime (Broly, Super Saiyajins, Kurama, Bankai...) — ver AWL.AURAS
      if (u.d.sol) { // o SOL acima do Escanor: cresce até o meio-dia
        const k = this.solK(), r = 2 + k * 3, sx = u.x, sy = u.y - 30 - k * 4;
        c.globalAlpha = 0.25 + k * 0.3; c.fillStyle = '#ffb300'; c.beginPath(); c.arc(sx, sy, r + 2, 0, 7); c.fill();
        c.globalAlpha = 0.6 + k * 0.4; c.fillStyle = k > 0.85 ? '#fff3b0' : '#ffca28'; c.beginPath(); c.arc(sx, sy, r, 0, 7); c.fill(); c.globalAlpha = 1;
      }
      const au = AWL.AURAS[u.d.base || u.d.id];
      if (au && (u.d.evoluido || u.evo >= au.desde) && (!au.soEvo || u.d.evoluido)) this.aura(c, u, au.cores, au.tipo, u.d.evoluido ? 1.25 : 1);
      // AURA DAS TRAITS (épica pra cima): cada uma com o seu jeito
      const tr = u.inst.trait;
      if (tr) this.auraTrait(c, u, tr);
      // SOMBRA DO MONARCA: aura roxa/azul, fumaça preta, olhos azuis brilhando; surge do chão ("ARISE!")
      if (u.sombra) {
        const pul = Math.sin(this.t / 8 + u.x) * 1.2, k = u.surgir > 0 ? U.lim(1 - u.surgir / 1.1, 0, 1) : 1, forte = this.monarca > 0;
        c.globalAlpha = 0.55; c.fillStyle = '#05000a'; c.beginPath(); c.ellipse(u.x, u.y + 6, 9 + (1 - k) * 4, 3.5, 0, 0, 7); c.fill();
        c.globalAlpha = (forte ? 0.4 : 0.22) * k; c.fillStyle = '#5b3df0'; c.beginPath(); c.ellipse(u.x, u.y - 4, 9 + pul, 14 + pul, 0, 0, 7); c.fill();
        c.globalAlpha = 0.8 * k; c.strokeStyle = forte ? '#8fd8ff' : '#4dd0ff'; c.lineWidth = 1; c.beginPath(); c.ellipse(u.x, u.y + 6, 9 + pul, 3.5, 0, 0, 7); c.stroke(); c.globalAlpha = 1;
        if (this.t % 5 === 0) this.particula(u.x + U.alea(-7, 7), u.y + U.alea(-6, 6), U.alea(-4, 4), U.alea(-30, -12), U.escolher(['#0a0612', '#1d1040', '#4dd0ff', '#7c4dff']), 0.8, k < 1 ? 3 : 2, -15);
        if (k < 1) { // subindo do chão
          c.save(); c.beginPath(); c.rect(u.x - 24, u.y - 50, 48, 57); c.clip();
          AWL.sprites.desenhar(c, u.d, 'parado', u.f, u.x, u.y + 6 + (1 - k) * 30, u.lado, { alfa: 0.3 + k * 0.7 });
          c.restore();
          if (this.t % 2 === 0) this.particula(u.x + U.alea(-8, 8), u.y + 6, U.alea(-10, 10), U.alea(-40, -15), U.escolher(['#05000a', '#120a24', '#2a1a55']), 0.9, 3, -20);
          return;
        }
        AWL.sprites.desenhar(c, u.d, u.anim, u.f, u.x, u.y + 6, u.lado);
        if (u.destaque > 0 && Math.floor(u.destaque * 8) % 2 === 0) { c.strokeStyle = '#ffeb3b'; c.lineWidth = 2; c.beginPath(); c.ellipse(u.x, u.y + 7, 13, 5, 0, 0, 7); c.stroke(); }
        if (u === this.sel) { c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath(); c.ellipse(u.x, u.y + 7, 10, 4, 0, 0, 7); c.stroke(); }
        if (u.extraS && u.extraS.alcance > 1) { const yy = u.y - 2 + Math.sin(this.t / 12) * 1.5; c.fillStyle = '#4dd0ff'; c.fillRect(u.x - 9, yy, 3, 1); c.fillRect(u.x - 8, yy - 1, 1, 3); }
        return;
      }
      const escala = 1 + (u.d.evolucoes ? u.d.evolucoes.length : 0) * 0.04; // tamanho fixo (o final) a partida toda
      AWL.sprites.desenhar(c, u.d, u.anim, u.f, u.x, u.y + 6, u.lado, { escala });
      if (u === this.sel) { c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath(); c.ellipse(u.x, u.y + 7, 10, 4, 0, 0, 7); c.stroke(); }
      if (u.buffB && u.buffB.dano > 0) { // setinha verde: está recebendo buff
        const yy = u.y - 2 + Math.sin(this.t / 12) * 1.5;
        c.fillStyle = '#69f0ae'; c.fillRect(u.x - 9, yy, 3, 1); c.fillRect(u.x - 8, yy - 1, 1, 1); c.fillRect(u.x - 8, yy + 1, 1, 2);
      }
      if (u.d.buff && this.t % 10 === 0) this.particula(u.x + U.alea(-6, 6), u.y + 4, 0, U.alea(-25, -10), '#69f0ae', 0.6, 1, 0);
      // estrelas da evolução
      for (let i = 0; i < u.evo; i++) { c.fillStyle = '#000'; c.fillRect(u.x - 8 + i * 4, u.y + 9, 3, 3); c.fillStyle = u.evo >= 4 ? '#ffd54f' : '#69f0ae'; c.fillRect(u.x - 8 + i * 4, u.y + 9, 2, 2); }
      // farm: saquinho de ¥
      if (u.a.farm) { c.fillStyle = '#000'; c.fillRect(u.x + 4, u.y - 2, 7, 7); c.fillStyle = '#ffd54f'; c.fillRect(u.x + 5, u.y - 1, 5, 5); c.fillStyle = '#8d6e00'; c.fillRect(u.x + 7, u.y, 1, 3); }
      void cor;
    },
    /** prévia ao arrastar uma sombra */
    desenharArrasto(c) {
      const g = this.arrasto, u = g.u, p = this.lugarMover(u, g.x, g.y), ok = !!p, x = ok ? p.x : Math.round(g.x), y = ok ? p.y : Math.round(g.y);
      c.setLineDash([2, 2]); c.strokeStyle = 'rgba(143,216,255,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(u.x, u.y + 4); c.lineTo(x, y + 4); c.stroke(); c.setLineDash([]);
      const cor = ok ? '105,240,174' : '255,82,82';
      c.fillStyle = 'rgba(' + cor + ',0.45)'; c.strokeStyle = 'rgb(' + cor + ')';
      c.beginPath(); c.ellipse(x, y + 6, 8, 4, 0, 0, 7); c.fill(); c.stroke();
      AWL.sprites.desenhar(c, u.d, 'parado', 0, x, y + 6, u.lado, { alfa: ok ? 0.7 : 0.4 });
    },
    desenharBotaoEsp(c, u) {
      const b = this.botaoEsp(u), pronto = u.espCd <= 0;
      const k = pronto ? 1 : 1 - u.espCd / u.a.espRecarga;
      c.fillStyle = '#000'; c.beginPath(); c.arc(b.x, b.y, 5.5, 0, 7); c.fill();
      c.fillStyle = pronto ? (u.d.especial.cor || '#ffd54f') : '#3a3350';
      c.beginPath(); c.arc(b.x, b.y, 4.5, 0, 7); c.fill();
      if (!pronto) { c.strokeStyle = '#ffd54f'; c.lineWidth = 1.5; c.beginPath(); c.arc(b.x, b.y, 4, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); c.stroke(); }
      else {
        const pul = 6 + Math.sin(this.t / 6) * 1.5;
        c.strokeStyle = '#fff'; c.lineWidth = 1; c.globalAlpha = 0.8; c.beginPath(); c.arc(b.x, b.y, pul, 0, 7); c.stroke(); c.globalAlpha = 1;
        c.fillStyle = '#fff'; c.fillRect(b.x - 0.5, b.y - 2.5, 1, 5); c.fillRect(b.x - 2.5, b.y - 0.5, 5, 1);
      }
    },
    desenharInimigo(c, e) {
      const s = e.tp.escala;
      const yy = e.y + 6 - (e.voa ? 14 + Math.sin(this.t / 8 + e.x) * 2 : 0);
      // aura corrompida
      c.globalAlpha = 0.45; c.fillStyle = e.chefe ? '#ff1744' : '#4a148c'; c.beginPath(); c.ellipse(e.x, e.y + 6, 7 * s, 3 * s, 0, 0, 7); c.fill(); c.globalAlpha = 1;
      if (e.voa) { c.globalAlpha = 0.25; c.fillStyle = '#000'; c.beginPath(); c.ellipse(e.x, e.y + 6, 5, 2, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
      // passada pela distância andada: rápidos trocam o passo mais rápido e correm inclinados; parado = sem passo
      const corre = e.vel > 34, fp = Math.floor(e.dist / (corre ? 4 : 5));
      AWL.sprites.desenhar(c, e.d, 'andar', e.voa ? e.f : fp, e.x, yy, e.lado, { escala: s, branco: e.piscar > 0, inclina: e.voa ? 0 : corre ? 0.18 : 0.06 });
      if (e.voa) { // asinhas de energia
        c.fillStyle = 'rgba(179,136,255,0.8)'; const ab = Math.sin(this.t / 3) * 2;
        c.fillRect(e.x - 10, yy - 18 + ab, 5, 2); c.fillRect(e.x + 5, yy - 18 + ab, 5, 2);
      }
      // olhos vermelhos dos corrompidos
      if (!e.chefe && this.t % 40 < 30) { c.fillStyle = 'rgba(255,23,68,0.55)'; c.fillRect(e.x - 5, yy - 20 * s, 10, 1); }
      if (e.chefe) { // coroa
        const cy = yy - 37 * s;
        c.fillStyle = '#000'; c.fillRect(e.x - 5, cy - 1, 11, 5); c.fillStyle = '#ffd54f';
        c.fillRect(e.x - 4, cy + 1, 9, 2); c.fillRect(e.x - 4, cy - 1, 1, 2); c.fillRect(e.x, cy - 2, 1, 3); c.fillRect(e.x + 4, cy - 1, 1, 2);
      }
      if (!e.chefe) { // barra de vida
        const w = 14, k = Math.max(0, e.vida / e.vidaMax);
        const by = yy - 34 * s;
        c.fillStyle = '#000'; c.fillRect(e.x - w / 2 - 1, by - 1, w + 2, 4);
        c.fillStyle = '#5a1010'; c.fillRect(e.x - w / 2, by, w, 2);
        c.fillStyle = k > 0.5 ? '#69f0ae' : k > 0.25 ? '#ffd54f' : '#ff5252'; c.fillRect(e.x - w / 2, by, Math.ceil(w * k), 2);
      }
      if (e.tipo === 'tanque') { c.fillStyle = '#90a4ae'; c.fillRect(e.x - 9, yy - 12, 2, 6); }
      if (e.sangra) { c.fillStyle = '#c4001d'; for (let i = 0; i < 3; i++) c.fillRect(e.x - 4 + i * 4, yy - 10 + ((this.t / 4 + i * 5) % 8), 1, 2); }
      if (e.queima) { c.fillStyle = e.queima.veneno ? '#c06cff' : '#ff8a1f'; for (let i = 0; i < 3; i++) c.fillRect(e.x - 4 + i * 4, yy - 12 - ((this.t / 3 + i * 4) % 7), 1, 2); }
      if (e.juros) { c.fillStyle = '#ffd54f'; c.font = '5px "Press Start 2P", monospace'; c.textAlign = 'center'; c.fillText('$' + Math.round(e.juros.k * 100), e.x, yy - 32 * s); }
      if (e.preso > 0) { c.strokeStyle = '#90caf9'; c.lineWidth = 1; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(e.x, yy - 8 - i * 6 * s, 8 * s, 3, 0, 0, 7); c.stroke(); } }
      if (e.pesadelo > 0) { c.fillStyle = '#ff6ec7'; for (let i = 0; i < 2; i++) c.fillRect(Math.round(e.x - 3 + i * 5), Math.round(yy - 28 * s - ((this.t / 4 + i * 5) % 6)), 2, 2); }
      if (e.atordoado > 0) { c.fillStyle = '#ffeb3b'; for (let i = 0; i < 3; i++) { const a = this.t / 10 + i * 2.1; c.fillRect(Math.round(e.x + Math.cos(a) * 7), Math.round(yy - 30 * s + Math.sin(a) * 2), 2, 2); } }
      if (e.bomba) { c.fillStyle = this.t % 20 < 10 ? '#ff4081' : '#ffd54f'; c.fillRect(e.x - 1, yy - 26 * s, 3, 3); }
      if (e.tipo === 'rapido') { c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(e.x - e.lado * 12, yy - 10, 5, 1); c.fillRect(e.x - e.lado * 14, yy - 6, 6, 1); }
    },
    desenharChefe(c) {
      const ch = this.inimigos.filter((e) => e.chefe && !e.morto);
      ch.forEach((e, i) => {
        const w = 200, x = 140, y = 26 + i * 14, k = Math.max(0, e.vida / e.vidaMax);
        c.fillStyle = '#000'; c.fillRect(x - 2, y - 2, w + 4, 9);
        c.fillStyle = '#3b0a0a'; c.fillRect(x, y, w, 5);
        c.fillStyle = e.tipo === 'final' ? '#d500f9' : '#ff1744'; c.fillRect(x, y, Math.ceil(w * k), 5);
        c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x, y, Math.ceil(w * k), 1);
        c.font = '6px "Press Start 2P", monospace'; c.textAlign = 'center';
        c.fillStyle = '#000'; c.fillText((e.tipo === 'final' ? '★ ' : '') + e.d.nome.toUpperCase(), 241, y + 13); c.fillStyle = '#fff'; c.fillText((e.tipo === 'final' ? '★ ' : '') + e.d.nome.toUpperCase(), 240, y + 12);
      });
    },
    desenharAviso(c) {
      const a = this.aviso, k = a.t;
      const x = 240, y = 120;
      const al = k < 0.2 ? k / 0.2 : k > (a.curto ? 0.9 : 1.6) ? Math.max(0, 1 - (k - (a.curto ? 0.9 : 1.6)) / 0.3) : 1;
      c.globalAlpha = al * 0.6; c.fillStyle = '#000'; c.fillRect(0, y - 14, 480, 22); c.globalAlpha = al;
      c.font = '12px "Press Start 2P", monospace'; c.textAlign = 'center';
      const dx = k < 0.2 ? (1 - k / 0.2) * -80 : 0;
      c.fillStyle = '#000'; c.fillText(a.txt, x + dx + 1, y + 2); c.fillStyle = a.cor; c.fillText(a.txt, x + dx, y + 1);
      c.globalAlpha = 1;
    },
  };

  /* ---------------- CO-OP ----------------
   * ¥ e equipe são do jogador "da vez" (ator): no aparelho é quem joga nele; ao rodar um comando do amigo, é o amigo. */
  Object.defineProperty(TD, 'yen', { get() { return this.yens ? this.yens[this.ator] : 0; }, set(v) { this.yens[this.ator] = v; } });
  Object.defineProperty(TD, 'equipe', { get() { return this.equipes ? this.equipes[this.ator] : []; }, set(v) { this.equipes[this.ator] = v; } });
  /* As ações do jogador viram comandos: os dois aparelhos rodam o mesmo comando no mesmo passo da partida.
   * (dentro da simulação — auto upgrade, auto especial, fim da partida — a ação roda direto) */
  const ACOES = {
    colocar: [(i, x, y) => ({ i, x: Math.round(x), y: Math.round(y) }), {}],
    evoluir: [(u) => ({ u: u.uid }), true],
    vender: [(u) => ({ u: u.uid }), true],
    usarEspecial: [(u) => ({ u: u.uid }), true],
    trocarAlvo: [(u) => ({ u: u.uid }), true],
    moverSombra: [(u, x, y) => ({ u: u.uid, x: Math.round(x), y: Math.round(y) }), 'ok'],
    pularEspera: [() => ({}), true],
    terminar: [() => ({}), true],
  };
  for (const nome in ACOES) {
    const orig = TD[nome], [ser, ret] = ACOES[nome];
    TD[nome] = function (...a) {
      if (this.coop && !this.emSim && !this.coop.offline) {
        if (nome !== 'colocar' && nome !== 'pularEspera' && nome !== 'terminar' && a[0] && !this.ehMinha(a[0])) return false; // só mexe nas próprias unidades
        AWL.rede.acao(Object.assign({ a: nome }, ser(...a)));
        if (nome === 'trocarAlvo') { const u = a[0]; u.alvoLocal = MODOS_ALVO[(MODOS_ALVO.indexOf(u.alvo) + 1) % MODOS_ALVO.length]; }
        return ret;
      }
      return orig.apply(this, a);
    };
  }
  /** opções que mudam a partida (velocidade, auto skip, auto upgrade/especial de uma unidade) */
  TD.definir = function (campo, valor, u) {
    if (u && (campo === 'autoUp' || campo === 'autoEsp')) this.registrar('auto', u, { campo, v: !!valor }); // MACRO: ligar/desligar Auto ▲ / Auto ★ vira passo
    if (this.coop && !this.coop.offline) { AWL.rede.acao({ a: 'definir', f: campo, v: valor, u: u ? u.uid : null }); return; } // vale nos dois aparelhos no mesmo passo
    if (u) u[campo] = valor; else this[campo] = valor;
  };
  /** roda um comando (dos dois jogadores) no passo certo */
  TD.rodarComando = function (c) {
    const u = c.u != null ? this.unidades.find((x) => x.uid === c.u) : null;
    const a0 = this.ator; this.ator = c.p;
    try {
      switch (c.a) {
        case 'colocar': this.colocar(c.i, c.x, c.y); break;
        case 'pularEspera': this.pularEspera(); break;
        case 'terminar': this.terminar(false); break;
        case 'definir':
          if (c.u == null) { if (c.f === 'vel' || c.f === 'autoSkip') this[c.f] = c.v; }
          else if (u && u.jog === c.p && (c.f === 'autoUp' || c.f === 'autoEsp')) u[c.f] = c.v;
          break;
        default:
          if (u && u.jog === c.p && ['evoluir', 'vender', 'usarEspecial', 'trocarAlvo', 'moverSombra'].includes(c.a)) {
            if (c.a === 'moverSombra') this.moverSombra(u, c.x, c.y); else this[c.a](u);
          }
      }
    } finally { this.ator = a0; }
  };
})(window.AWL);
