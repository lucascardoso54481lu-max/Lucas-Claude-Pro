'use strict';
/* =====================================================================
 * progresso.js — regras da economia e da progressão:
 * coleção, equipe de 6, níveis, FEED, FUSE, Máquina de Traits, summon
 * (pity e poção de sorte), loja, bundle, missões, recompensas do modo
 * história e do Legend Stage (única fonte de personagens SECRETOS).
 * Tudo aqui mexe em AWL.save.dados e salva no fim.
 * ===================================================================== */
(function (AWL) {
  const U = AWL.util;
  const S = () => AWL.save.dados;
  const salvar = () => AWL.save.salvar();
  const ord = (r) => AWL.RARIDADES[r].ordem;

  const P = AWL.prog = {
    /* ---------------- coleção ---------------- */
    inst: (uid) => S().colecao.find((c) => c.uid === uid),
    dados: (inst) => AWL.personagens.deInst(inst),
    adicionar(id) {
      const inst = { uid: U.uid(), id, nivel: 1, xp: 0, trait: null, fav: false };
      S().colecao.push(inst);
      const d = AWL.personagens.porId(id);
      if (d.raridade === 'mitico') P.evento('mitico');
      if (d.raridade === 'secreto') { S().stats.secretos++; P.evento('secreto'); }
      return inst;
    },
    naEquipe: (uid) => S().equipe.includes(uid),
    poder: (inst) => AWL.personagens.poder(P.dados(inst).id, inst.nivel, inst.trait),
    equipe() { return S().equipe.map(P.inst).filter(Boolean); },
    /** remove da equipe quem não existe mais e completa com os mais fortes se faltar */
    arrumarEquipe(completar = true) {
      const s = S(), N = AWL.TAM_EQUIPE;
      const vistos = new Set();
      s.equipe = s.equipe.filter((u) => { const i = P.inst(u); if (!i || vistos.has(i.id)) return false; vistos.add(i.id); return true; }).slice(0, N);
      if (completar && s.equipe.length < N) {
        // a melhor farm entra primeiro (se tiver), depois os mais fortes
        const resto = s.colecao.filter((c) => !s.equipe.includes(c.uid)).sort((a, b) => P.poder(b) - P.poder(a));
        const temFarm = s.equipe.some((u) => P.dados(P.inst(u)).farm);
        const farm = !temFarm && resto.filter((c) => P.dados(c).farm).sort((a, b) => ord(P.dados(b).raridade) - ord(P.dados(a).raridade))[0];
        if (farm) { s.equipe.push(farm.uid); vistos.add(farm.id); }
        for (const c of resto) { if (s.equipe.length >= N) break; if (!vistos.has(c.id) && !P.dados(c).farm) { s.equipe.push(c.uid); vistos.add(c.id); } }
      }
    },
    melhorEquipe() {
      const s = S(); s.equipe = [];
      P.arrumarEquipe(true); salvar();
    },

    /* ---------------- níveis e FEED ---------------- */
    ganharXP(inst, xp) {
      const antes = inst.nivel;
      inst.xp += Math.round(xp);
      while (inst.nivel < AWL.NIVEL_MAX && inst.xp >= AWL.xpParaSubir(inst.nivel)) { inst.xp -= AWL.xpParaSubir(inst.nivel); inst.nivel++; }
      if (inst.nivel >= AWL.NIVEL_MAX) { inst.nivel = AWL.NIVEL_MAX; inst.xp = 0; if (antes < AWL.NIVEL_MAX) P.evento('lv60'); }
      return inst.nivel - antes;
    },
    /** simula o nível depois de ganhar xp (para a prévia) */
    preverNivel(inst, xp) {
      let nv = inst.nivel, x = inst.xp + xp;
      while (nv < AWL.NIVEL_MAX && x >= AWL.xpParaSubir(nv)) { x -= AWL.xpParaSubir(nv); nv++; }
      return nv;
    },
    /** XP que ainda falta para chegar ao nível máximo */
    xpFaltando(inst) {
      if (inst.nivel >= AWL.NIVEL_MAX) return 0;
      let t = -inst.xp;
      for (let n = inst.nivel; n < AWL.NIVEL_MAX; n++) t += AWL.xpParaSubir(n);
      return Math.max(0, t);
    },
    /** XP que um personagem dá no fuse para esse alvo */
    xpDeUm(alvo, c) { return P.xpFuse(alvo, [c.uid]); },
    /** escolhe só o necessário para o LV máx: primeiro quem dá MENOS XP; o último pode passar um pouco */
    escolherNecessario(alvo, lista) {
      const falta = P.xpFaltando(alvo), r = [];
      let soma = 0;
      for (const c of [...lista].sort((a, b) => P.xpDeUm(alvo, a) - P.xpDeUm(alvo, b))) {
        if (soma >= falta) break;
        r.push(c); soma += P.xpDeUm(alvo, c);
      }
      return r;
    },
    /** comida só o necessário para o LV máx (das que dão menos XP primeiro) */
    comidaNecessaria(inst) {
      const it = S().itens.comidas, q = {};
      let falta = P.xpFaltando(inst);
      const ks = Object.keys(AWL.COMIDAS).filter((k) => it[k] > 0).sort((a, b) => AWL.COMIDAS[a].xp - AWL.COMIDAS[b].xp);
      for (const k of ks) {
        if (falta <= 0) break;
        const xp = AWL.COMIDAS[k].xp;
        // usa as pequenas até onde não sobra; a última pode passar um pouco
        const n = Math.min(it[k], Math.ceil(falta / xp));
        q[k] = n; falta -= n * xp;
      }
      // troca o excesso: tira comidas pequenas que sobraram depois de uma grande
      for (const k of ks) while (q[k] > 0 && -falta >= AWL.COMIDAS[k].xp) { q[k]--; falta += AWL.COMIDAS[k].xp; }
      return q;
    },
    feed(uid, comidas) { // comidas: { onigiri: 2, ... }
      const inst = P.inst(uid), it = S().itens.comidas;
      if (!inst || inst.nivel >= AWL.NIVEL_MAX) return 0;
      let xp = 0;
      for (const k in comidas) {
        const q = Math.min(comidas[k] || 0, it[k] || 0);
        if (q <= 0) continue;
        it[k] -= q; xp += AWL.COMIDAS[k].xp * q;
      }
      if (xp <= 0) return 0;
      const subiu = P.ganharXP(inst, xp);
      P.evento('feed'); salvar();
      return subiu;
    },

    /* ---------------- FUSE ---------------- */
    podeSacrificar: (inst, alvoUid) => inst.uid !== alvoUid && !inst.fav && !P.naEquipe(inst.uid),
    xpFuse(alvo, uids) {
      let xp = 0;
      for (const u of uids) {
        const c = P.inst(u); if (!c) continue;
        const d = P.dados(c);
        let v = AWL.RARIDADES[d.raridade].xpFuse + c.nivel * 60;
        if (c.id === alvo.id) v *= 1.5; // cópia repetida dá bônus
        xp += v;
      }
      return Math.round(xp);
    },
    precisaConfirmar(uids) { // raridade alta ou nível alto
      return uids.map(P.inst).filter((c) => c && (ord(P.dados(c).raridade) >= 2 || c.nivel >= 10));
    },
    fuse(alvoUid, uids) {
      const alvo = P.inst(alvoUid);
      const validos = uids.map(P.inst).filter((c) => c && P.podeSacrificar(c, alvoUid));
      if (!alvo || !validos.length) return 0;
      const xp = P.xpFuse(alvo, validos.map((c) => c.uid));
      const tirar = new Set(validos.map((c) => c.uid));
      S().colecao = S().colecao.filter((c) => !tirar.has(c.uid));
      const subiu = P.ganharXP(alvo, xp);
      P.evento('fuse'); salvar();
      return subiu;
    },

    /* ---------------- Máquina de Traits ----------------
     * gasta 1 trait token e sorteia uma trait pelas chances de AWL.TRAITS.
     * Cada personagem tem 1 trait: sortear de novo substitui. */
    maquinaLiberada: () => P.faseInfo('naruto').atos >= 5,
    rolarTrait(uid, semSalvar = false) {
      const inst = P.inst(uid), it = S().itens;
      if (!inst || it.tokens < 1) return null;
      it.tokens--;
      const pesos = {}; for (const k in AWL.TRAITS) pesos[k] = AWL.TRAITS[k].chance;
      const s = S();
      s.pityTrait++;
      const t = s.pityTrait >= AWL.PITY_TRAIT ? 'heroi_tempo' : P.sortearPeso(pesos);
      if (t === 'heroi_tempo') s.pityTrait = 0;
      inst.trait = t;
      S().stats.traits++;
      P.evento('trait'); if (!semSalvar) salvar();
      return t;
    },
    sortearPeso(pesos) {
      let tot = 0; for (const k in pesos) tot += Math.max(0, pesos[k]);
      let x = Math.random() * tot;
      for (const k in pesos) { x -= Math.max(0, pesos[k]); if (x <= 0) return k; }
      return Object.keys(pesos)[0];
    },

    /* ---------------- poções e summon ---------------- */
    sorteAtiva() { const s = S().sorte; return s.summons > 0 || s.ate > Date.now(); },
    usarPocao(id) {
      const s = S();
      if (!s.itens.pocoes[id]) return false;
      s.itens.pocoes[id]--;
      const p = AWL.POCOES[id];
      if (p.summons) s.sorte.summons += p.summons;
      if (p.minutos) s.sorte.ate = Math.max(s.sorte.ate, Date.now()) + p.minutos * 60000;
      salvar(); return true;
    },
    chances() {
      const c = {}; for (const r of AWL.ORDEM_RARIDADE) c[r] = AWL.RARIDADES[r].chance;
      c.secreto = 0; // Secreto só no Legend Stage
      if (P.sorteAtiva()) { const extra = c.lendario + c.mitico; c.lendario *= 2; c.mitico *= 2; c.comum -= extra; }
      return c;
    },
    /* ---------------- banners: destaques que trocam a cada 15 min (iguais para todo mundo no mesmo horário) ---------------- */
    periodoBanner: () => Math.floor(Date.now() / AWL.BANNER_ROTACAO),
    fimRotacao: () => (P.periodoBanner() + 1) * AWL.BANNER_ROTACAO,
    destaques(banner) {
      const B = AWL.BANNERS[banner] || AWL.BANNERS.normal, per = P.periodoBanner(), out = {};
      let semente = (per * 2654435761 + banner.length * 97) >>> 0;
      const rnd = () => { semente = (semente * 1664525 + 1013904223) >>> 0; return semente / 4294967296; };
      for (const r in B.destaques || {}) {
        const pool = AWL.personagens.daRaridade(r).filter((x) => !x.banner && !x.exclusivo && !x.farm).sort((a, b) => (a.id < b.id ? -1 : 1));
        const esc = [];
        while (esc.length < Math.min(B.destaques[r], pool.length)) { const d = pool[Math.floor(rnd() * pool.length)]; if (!esc.includes(d)) esc.push(d); }
        out[r] = esc;
      }
      return out;
    },
    /** faz n summons; devolve [{ inst, d, novo }] ou null se faltar gema */
    summon(n, tutorial = false, banner = 'normal') {
      const s = S(), preco = n === 10 ? AWL.SUMMON.preco10 : AWL.SUMMON.preco1 * n;
      if (s.gemas < preco) return null;
      s.gemas -= preco;
      s.stats.gemasGastas += preco;
      s.stats.summons += n;
      const B = AWL.BANNERS[banner] || AWL.BANNERS.normal;
      const res = [];
      for (let i = 0; i < n; i++) {
        if (B.secreto) { // banner do secreto: chance pequena + garantia escondida (por gemas gastas no banner)
          s.banner.gastas += preco / n;
          if (Math.random() < B.chance || s.banner.gastas >= B.garantia) {
            s.banner.gastas = 0;
            res.push({ d: AWL.personagens.porId(B.secreto), r: 'secreto' });
            continue;
          }
        }
        const ch = P.chances(), kp = B.pityMitico ? 'pityMitico' : 'pity'; // pity separado por banner
        let r = P.sortearPeso(ch);
        s[kp] = (s[kp] || 0) + 1;
        if (s[kp] >= AWL.SUMMON.pity && ord(r) < 3) r = P.sortearPeso({ lendario: 5, mitico: 1.9 });
        if (ord(r) >= 3) s[kp] = 0;
        if (B.pityMitico) { // Banner Mítico: Mítico em destaque garantido a cada 400 giros
          s.pityMitBanner = (s.pityMitBanner || 0) + 1;
          if (s.pityMitBanner >= B.pityMitico) r = 'mitico';
          if (r === 'mitico') s.pityMitBanner = 0;
        }
        if (r === 'mitico' && B.pityMitico) res.push({ d: U.escolher(P.destaques(banner).mitico), r }); // sempre um dos 3 em destaque
        else {
          const lista = AWL.personagens.daRaridade(r).filter((x) => !x.banner && !x.exclusivo);
          res.push({ d: U.escolher(lista), r });
        }
        if (s.sorte.summons > 0) s.sorte.summons--;
      }
      if (tutorial && !res.some((x) => ord(x.r) >= 2)) { // o primeiro x10 garante um épico
        const d = U.escolher(AWL.personagens.daRaridade('epico')); res[res.length - 1] = { d, r: 'epico' };
      }
      if (tutorial && !res.some((x) => !x.d.farm && AWL.acertaAr(x.d.tipo))) { // e alguém que acerta voadores
        const ar = AWL.personagens.daRaridade('comum').filter((x) => !x.farm && AWL.acertaAr(x.tipo));
        if (ar.length) { const i = res.findIndex((x) => x.r === 'comum'); if (i >= 0) res[i] = { d: U.escolher(ar), r: 'comum' }; }
      }
      const tinha = new Set(s.colecao.map((c) => c.id));
      const saida = res.map(({ d }) => { const novo = !tinha.has(d.id); tinha.add(d.id); return { inst: P.adicionar(d.id), d, novo }; });
      // revela os mais raros por último (suspense)
      saida.sort((a, b) => ord(a.d.raridade) - ord(b.d.raridade));
      s.totalSummons += n;
      P.evento('summon', n);
      if (!tutorial) saida.auto = P.autoProcessar(saida);
      P.arrumarEquipe(true);
      salvar();
      return saida;
    },

    /** Auto Fuse e Auto Sell depois do summon. A 1ª cópia de um personagem e os Secretos nunca entram. */
    autoProcessar(saida) {
      const s = S(), o = s.opcoes, venda = o.autoSell || {}, af = o.autoFuse || {};
      const alvo = af.alvo ? P.inst(af.alvo) : null, fr = (alvo && af.raridades) || {};
      const r = { ouro: 0, vendidos: 0, fundidos: 0, subiu: 0 }, fundir = [];
      let falta = alvo ? P.xpFaltando(alvo) : 0;
      for (const x of saida) {
        const rr = x.d.raridade;
        if (x.novo || !AWL.RARIDADES_AUTO.includes(rr)) continue;
        if (fr[rr] && falta > 0 && P.podeSacrificar(x.inst, alvo.uid)) { fundir.push(x); falta -= P.xpDeUm(alvo, x.inst); continue; }
        if (venda[rr]) {
          s.colecao = s.colecao.filter((c) => c.uid !== x.inst.uid);
          const v = AWL.VENDA_RARIDADE[rr] || 0;
          s.ouro += v; r.ouro += v; r.vendidos++; x.vendido = v;
        }
      }
      if (fundir.length) {
        r.subiu = P.fuse(alvo.uid, fundir.map((x) => x.inst.uid)) || 0;
        r.fundidos = fundir.length; r.alvo = P.dados(alvo).nome; r.nivel = alvo.nivel;
        for (const x of fundir) x.fundido = true;
      }
      return r;
    },

    /* ---------------- loja (só ouro) ---------------- */
    preco(tipo, id) { return tipo === 'token' ? AWL.PRECO_TOKEN : tipo === 'comida' ? AWL.PRECO_COMIDA[id] : AWL.PRECO_POCAO[id]; },
    comprar(tipo, id, q = 1) {
      const s = S(), preco = P.preco(tipo, id) * q;
      if (s.ouro < preco) return false;
      s.ouro -= preco;
      if (tipo === 'token') s.itens.tokens += q;
      else if (tipo === 'comida') s.itens.comidas[id] = (s.itens.comidas[id] || 0) + q;
      else s.itens.pocoes[id] = (s.itens.pocoes[id] || 0) + q;
      salvar(); return true;
    },
    bundle() {
      const s = S(), b = AWL.BUNDLE, c = b.conteudo;
      if (s.ouro < b.ouro) return false;
      s.ouro -= b.ouro;
      s.gemas += c.gemas; s.itens.tokens += c.tokens;
      for (const k in c.pocoes) s.itens.pocoes[k] = (s.itens.pocoes[k] || 0) + c.pocoes[k];
      salvar(); return true;
    },

    /* ---------------- códigos de presente (cada um só uma vez) ---------------- */
    resgatarCodigo(txt) {
      const s = S(), id = String(txt || '').trim().toLowerCase();
      const c = AWL.CODIGOS[id];
      if (!c) return { erro: 'Código inválido' };
      const darEstrelas = () => { for (const k in c.estrelas) s.estrelas[k] = (s.estrelas[k] || 0) + c.estrelas[k]; };
      if (s.codigos[id]) {
        // código já usado que ganhou partes novas depois (esmeraldas, estrelas): entrega só o que é novo, uma vez
        const novo = {};
        if (c.esmeraldas && !s.codigosExtra[id]) { s.codigosExtra[id] = Date.now(); s.esmeraldas += c.esmeraldas; novo.esmeraldas = c.esmeraldas; }
        if (c.estrelas && !s.codigosExtra[id + ':estrelas']) { s.codigosExtra[id + ':estrelas'] = Date.now(); darEstrelas(); novo.estrelas = c.estrelas; }
        if (Object.keys(novo).length) { salvar(); return { ok: true, c: novo }; }
        return { erro: 'Código já usado' };
      }
      if (c.esmeraldas) s.codigosExtra[id] = Date.now();
      if (c.estrelas) { s.codigosExtra[id + ':estrelas'] = Date.now(); darEstrelas(); }
      s.esmeraldas += c.esmeraldas || 0;
      s.codigos[id] = Date.now();
      s.gemas += c.gemas || 0; s.ouro += c.ouro || 0; s.itens.tokens += c.tokens || 0;
      salvar(); return { ok: true, c };
    },

    /* ---------------- estrelas, Máquina de Craft e evolução dos Míticos ---------------- */
    temEstrelas(custo) { const e = S().estrelas; return Object.keys(custo).every((k) => (e[k] || 0) >= custo[k]); },
    darEstrelas(q) { const e = S().estrelas; for (const k in q) e[k] = (e[k] || 0) + q[k]; },
    qtdItemEvo: (item) => S().itens.evo[item] || 0,
    /** quantos Míticos dá para evoluir agora (item na mão + personagem na coleção) */
    itensEvoProntos() { const s = S(); return Object.keys(AWL.EVO_MITICA).filter((id) => s.itens.evo[AWL.EVO_MITICA[id].item] && s.colecao.some((x) => x.id === id && !x.evoluido)).length; },
    craftar(idMitico) {
      const ev = AWL.EVO_MITICA[idMitico], s = S();
      if (!ev) return { erro: 'Item inválido' };
      if (!P.temEstrelas(ev.custo)) return { erro: 'Estrelas insuficientes' };
      for (const k in ev.custo) s.estrelas[k] -= ev.custo[k];
      s.itens.evo[ev.item] = (s.itens.evo[ev.item] || 0) + 1;
      P.evento('craft'); salvar(); return { ok: true };
    },
    /** converte estrelas: amarela → colorida (5:1) ou colorida → amarela (1:3); n = quantas de destino/origem */
    converter(de, para, n = 1) {
      const e = S().estrelas, C = AWL.CONVERSAO;
      if (de === para) return { erro: 'Escolha cores diferentes' };
      if (de === 'amarela') { const custo = n * C.amarelaPorColorida; if ((e.amarela || 0) < custo) return { erro: 'Faltam estrelas amarelas (' + (e.amarela || 0) + '/' + custo + ')' }; e.amarela -= custo; e[para] = (e[para] || 0) + n; }
      else if (para === 'amarela') { if ((e[de] || 0) < n) return { erro: 'Estrelas insuficientes' }; e[de] -= n; e.amarela = (e.amarela || 0) + n * C.amarelasDeColorida; }
      else return { erro: 'Colorida só vira amarela' };
      salvar(); return { ok: true };
    },
    /** Mítico que pode evoluir pelo Craft (e ainda não evoluiu) */
    podeEvoluirMitico: (inst) => !!(inst && AWL.EVO_MITICA[inst.id] && !inst.evoluido),
    evoluirMitico(uid) {
      const inst = P.inst(uid), s = S();
      if (!P.podeEvoluirMitico(inst)) return { erro: inst && inst.evoluido ? 'Já ascendeu' : 'Esse personagem não pode ascender' };
      const ev = AWL.EVO_MITICA[inst.id];
      if (!s.itens.evo[ev.item]) return { erro: 'Falta o item: ' + ev.nome };
      s.itens.evo[ev.item]--; inst.evoluido = true;
      P.evento('evoMitica'); salvar(); return { ok: true };
    },

    /* ---------------- gamepasses e battle pass ---------------- */
    temGamepass: (k) => !!S().gamepass[k],
    comprarGamepass(k) {
      const s = S(), g = AWL.GAMEPASSES[k];
      if (!g || s.gamepass[k]) return { erro: 'Já comprado' };
      if (s.esmeraldas < g.esmeraldas) return { erro: 'Esmeraldas insuficientes (' + s.esmeraldas + '/' + g.esmeraldas + ')' };
      s.esmeraldas -= g.esmeraldas; s.gamepass[k] = Date.now(); salvar(); return { ok: true };
    },
    trocarEsmeraldas(i) {
      const s = S(), t = AWL.TROCA_ESM[i];
      if (!t) return { erro: 'Pacote inválido' };
      if (s.esmeraldas < t.esmeraldas) return { erro: 'Esmeraldas insuficientes (' + s.esmeraldas + '/' + t.esmeraldas + ')' };
      s.esmeraldas -= t.esmeraldas; s[t.moeda] += t.qtd; salvar(); return { ok: true };
    },
    comprarPasse() {
      const s = S(), p = AWL.PASSE;
      if (s.passe.premium) return { erro: 'Já comprado' };
      if (s.esmeraldas < p.esmeraldas) return { erro: 'Esmeraldas insuficientes (' + s.esmeraldas + '/' + p.esmeraldas + ')' };
      s.esmeraldas -= p.esmeraldas; s.passe.premium = true; salvar(); return { ok: true };
    },
    nivelPasse() { return Math.min(AWL.PASSE.niveis, Math.floor(S().passe.xp / AWL.PASSE.xpNivel)); },
    /** soma XP no passe; devolve o novo nível se subiu (senão 0) */
    xpPasse(q) {
      const s = S(), antes = P.nivelPasse();
      s.passe.xp = Math.min(AWL.PASSE.niveis * AWL.PASSE.xpNivel, s.passe.xp + Math.round(q));
      const dep = P.nivelPasse();
      return dep > antes ? dep : 0;
    },
    passeProntos() {
      const s = S(), n = P.nivelPasse(); let k = 0;
      for (let i = 1; i <= n; i++) { if (!s.passe.pegos['g' + i]) k++; if (s.passe.premium && !s.passe.pegos['p' + i]) k++; }
      return k;
    },
    pegarPasse(n, premium) {
      const s = S(), chave = (premium ? 'p' : 'g') + n;
      if (n > P.nivelPasse() || s.passe.pegos[chave] || (premium && !s.passe.premium)) return null;
      const r = AWL.recompensaPasse(n)[premium ? 'premium' : 'gratis'];
      s.passe.pegos[chave] = Date.now();
      if (r.gemas) s.gemas += r.gemas;
      if (r.ouro) s.ouro += r.ouro;
      if (r.tokens) s.itens.tokens += r.tokens;
      if (r.comida) s.itens.comidas[r.comida] = (s.itens.comidas[r.comida] || 0) + r.qtd;
      if (r.pocao) s.itens.pocoes[r.pocao] = (s.itens.pocoes[r.pocao] || 0) + r.qtd;
      if (r.titulo && !s.titulos.includes(r.titulo)) s.titulos.push(r.titulo);
      salvar(); return r;
    },

    /* ---------------- missões ---------------- */
    renovarMissoes() {
      const m = S().missoes, hoje = U.hoje(), sem = U.semana();
      if (m.dia !== hoje) { m.dia = hoje; for (const x of AWL.MISSOES.diarias) { delete m.prog[x.id]; delete m.resgatadas[x.id]; } }
      if (m.semana !== sem) { m.semana = sem; for (const x of AWL.MISSOES.semanais) { delete m.prog[x.id]; delete m.resgatadas[x.id]; } }
    },
    evento(ev, q = 1) {
      P.renovarMissoes();
      const m = S().missoes;
      for (const grupo of Object.values(AWL.MISSOES)) for (const x of grupo) if (x.evento === ev) m.prog[x.id] = Math.min(x.alvo, (m.prog[x.id] || 0) + q);
      for (const EV of AWL.EVENTOS || []) { const E = S()[EV.chave]; if (E) for (const x of EV.missoes) if (x.evento === ev) E.prog[x.id] = Math.min(x.alvo, (E.prog[x.id] || 0) + q); }
    },
    missoesProntas() {
      P.renovarMissoes();
      const m = S().missoes; let n = 0;
      for (const grupo of Object.values(AWL.MISSOES)) for (const x of grupo) if ((m.prog[x.id] || 0) >= x.alvo && !m.resgatadas[x.id]) n++;
      return n;
    },
    resgatar(x) {
      const m = S().missoes;
      if ((m.prog[x.id] || 0) < x.alvo || m.resgatadas[x.id]) return false;
      m.resgatadas[x.id] = true; S().gemas += x.gemas; salvar(); return true;
    },

    /* ---------------- modo história ---------------- */
    faseLiberada(i) { return i === 0 || P.faseInfo(AWL.FASES[i - 1].id).atos >= 5; },
    faseInfo(id) { const h = S().historia; return h[id] || (h[id] = { atos: 0, vezes: 0 }); },
    /* ---------------- NÍVEL DO JOGADOR ---------------- */
    /** XP de JOGADOR e dos personagens do TIME numa partida (vitória vale tudo, derrota 30%) */
    xpDaPartida(rec, fi, ai, r) {
      const J = AWL.JOGADOR, mx = (r.legend ? 2 : r.hard ? 1.8 : 1) * (r.venceu ? 1 : J.derrota);
      rec.xpJog = Math.round(J.xpPartida(fi, ai) * mx); rec.nivelJog = P.ganharXPJogador(rec.xpJog);
      rec.xpTime = Math.round(J.xpTime(fi, ai) * mx); rec.subiuTime = [];
      for (const inst of P.equipe()) { const a = inst.nivel; P.ganharXP(inst, rec.xpTime); if (inst.nivel > a) rec.subiuTime.push({ nome: P.dados(inst).nome, nv: inst.nivel }); }
    },
    jogador() { const s = S(); if (!s.jogador) s.jogador = { nivel: 1, xp: 0 }; if (!s.jogador.pegos) s.jogador.pegos = []; return s.jogador; },
    /** LEVEL MILESTONES: a cada 5 níveis um prêmio para resgatar */
    milestones: () => { const r = []; for (let n = 5; n <= AWL.JOGADOR.max; n += 5) r.push(n); return r; },
    milestonePronto: (n) => P.jogador().nivel >= n && !P.jogador().pegos.includes(n),
    milestonesProntos: () => P.milestones().filter(P.milestonePronto).length,
    pegarMilestone(n) {
      if (!P.milestonePronto(n)) return null;
      const s = S(), pr = AWL.JOGADOR.premio(n); P.jogador().pegos.push(n);
      s.gemas += pr.gemas; s.itens.tokens += pr.tokens; s.ouro += pr.ouro; salvar(); return pr;
    },
    pegarTodosMilestones() { let q = 0; for (const n of P.milestones()) if (P.pegarMilestone(n)) q++; return q; },
    /** quem já jogava antes do nível de jogador existir: o TEMPO DE JOGO vira XP (uma vez só) */
    retroJogador() {
      const j = P.jogador(); if (j.retro) return 0;
      const s = S(), J = AWL.JOGADOR;
      // vitórias que o save já guarda: mundos concluídos (5 atos cada), Legend, Raid, Portais
      let v = s.portais ? s.portais.vencidos || 0 : 0;
      for (const f of AWL.FASES) { v += (P.faseInfo(f.id).vezes || 0) * 5; v += (s.legend && s.legend[f.id] ? s.legend[f.id].vezes || 0 : 0) * 2; }
      if (s.raid && s.raid.vezes) for (const k in s.raid.vezes) v += s.raid.vezes[k] || 0;
      const xp = Math.max(Math.floor((s.stats.tempo || 0) / 3600 * J.xpPorHora), v * J.xpPartida(3, 2)); // o que der mais
      j.retro = true; if (xp > 0) P.ganharXPJogador(xp); salvar(); return xp;
    },
    /** dá XP de jogador; devolve a lista de níveis ganhos com os prêmios (já entregues) */
    ganharXPJogador(xp) {
      const J = AWL.JOGADOR, j = P.jogador(), s = S(), ganhos = [];
      if (j.nivel >= J.max) return ganhos;
      j.xp += Math.max(0, Math.round(xp));
      while (j.nivel < J.max && j.xp >= J.xpPara(j.nivel)) {
        j.xp -= J.xpPara(j.nivel); j.nivel++;
        ganhos.push(j.nivel); // prêmios ficam nos LEVEL MILESTONES (resgatar)
      }
      if (j.nivel >= J.max) j.xp = 0;
      return ganhos;
    },
    /** o que os amigos veem no seu perfil */
    perfilPublico() {
      const s = S(), j = P.jogador(), st = s.stats;
      return { nome: AWL.rede ? AWL.rede.nome() : '', nivel: j.nivel, xp: j.xp, titulo: s.titulo || null, cursor: s.cursor || null,
        stats: { tempo: st.tempo, summons: st.summons || 0, traits: st.traits, secretos: st.secretos },
        indice: P.indiceQtd(), indiceTotal: AWL.personagens.colecionaveis().length, titulos: s.titulos.length,
        fases: AWL.FASES.filter((f) => P.faseInfo(f.id).atos >= 5).length, hard: AWL.FASES.reduce((t, f) => t + (P.faseInfo(f.id).hard || 0), 0),
        equipe: P.equipe().map((i) => ({ id: i.id, nivel: i.nivel, evoluido: !!i.evoluido, skin: i.skin || null, trait: i.trait || null })) };
    },
    /* ---------------- RECOMPENSAS DO ÍNDICE ---------------- */
    indiceQtd: () => new Set(S().colecao.map((c) => c.id)).size,
    indicePronto: (pr) => P.indiceQtd() >= pr.n && !(S().indicePremios || []).includes(pr.n),
    indiceProntos: () => AWL.INDICE_PREMIOS.filter(P.indicePronto).length,
    pegarIndice(n) {
      const s = S(), pr = AWL.INDICE_PREMIOS.find((x) => x.n === n);
      if (!pr || !P.indicePronto(pr)) return null;
      if (!s.indicePremios) s.indicePremios = [];
      s.indicePremios.push(n); s.gemas += pr.gemas || 0; s.itens.tokens += pr.tokens || 0; salvar(); return pr;
    },
    /** HARD: libera o ato depois de vencer ele no Normal, e na ordem (Hard Ato 2 depois do Hard Ato 1) */
    hardLiberado(fi, ai) { const i = P.faseInfo(AWL.FASES[fi].id); return P.faseLiberada(fi) && ai < i.atos && ai <= (i.hard || 0); },
    atoLiberado(fi, ai) { return P.faseLiberada(fi) && ai <= P.faseInfo(AWL.FASES[fi].id).atos; },
    /** Legend Stage: depois de concluir TODOS os atos */
    /** o Legend de cada mapa libera assim que o Ato 5 dele é concluído */
    legendDoMapa: (fi) => P.faseInfo(AWL.FASES[fi].id).atos >= 5,
    legendLiberado: () => AWL.FASES.some((f, fi) => P.legendDoMapa(fi)),
    legendInfo(id) { const h = S().legend, x = h[id] || (h[id] = { vezes: 0 }); if (x.atos == null) x.atos = 0; if (x.atos > AWL.LEGEND_ATOS) x.atos = AWL.LEGEND_ATOS; return x; }, // (saves com 5 atos: quem passou do ato 3 já conta o mapa como zerado) // atos: quantos atos do Legend já vencidos (em ordem)
    legendAtoLiberado: (fi, ai) => P.legendDoMapa(fi) && ai <= P.legendInfo(AWL.FASES[fi].id).atos,
    /** zerou todos os atos do Legend de todos os mapas? */
    legendCompleto: () => AWL.FASES.every((f) => P.legendInfo(f.id).atos >= AWL.LEGEND_ATOS),
    mapasLegendZerados: () => AWL.FASES.filter((f) => P.legendInfo(f.id).atos >= AWL.LEGEND_ATOS).length,
    /** a Sombra entra na coleção (só na primeira vez que zera todo o Legend) */
    revelarSombra() {
      const s = S();
      if (s.sombraRevelada || !P.legendCompleto()) return null;
      s.sombraRevelada = true;
      const inst = P.adicionar('sombra'); salvar();
      return inst;
    },
    secretoDoMapa: (fi) => AWL.personagens.porId(AWL.SECRETOS_LEGEND[AWL.FASES[fi].id]),

    /** comidas sorteadas (atos mais difíceis dão comida melhor) */
    sortearComidas(ai, extra = 0) {
      const tabela = [{ onigiri: 70, ramen: 30 }, { onigiri: 50, ramen: 45, carne: 5 }, { ramen: 60, carne: 35, senzu: 5 }, { ramen: 40, carne: 50, senzu: 10 }, { carne: 60, senzu: 40 }][Math.min(4, ai)];
      const qtd = 1 + Math.floor(Math.random() * 2) + extra, res = {};
      for (let i = 0; i < qtd; i++) { const k = P.sortearPeso(tabela); res[k] = (res[k] || 0) + 1; }
      return res;
    },
    /** entrega as recompensas de uma partida (vitória ou derrota) */
    /* ---------- CHALLENGE ---------- */
    /** número do período atual de cada Challenge (muda no reset) */
    periodo(tipo, agora = Date.now()) {
      if (tipo === 'comum') return Math.floor(agora / 900000);
      const dia = Math.floor((agora - new Date(agora).getTimezoneOffset() * 60000) / 86400000); // meia-noite local
      return tipo === 'diario' ? dia : Math.floor((dia + 3) / 7); // semana começa na segunda
    },
    /** quando (ms) o período atual acaba */
    fimPeriodo(tipo, agora = Date.now()) { let t = agora; const p0 = P.periodo(tipo, agora); let passo = tipo === 'comum' ? 60000 : 3600000;
      while (P.periodo(tipo, t) === p0) t += passo; // acha o fim aproximado e refina
      t -= passo; while (P.periodo(tipo, t) === p0) t += 1000; return t; },
    /** fases que podem cair no Challenge (já concluídas) */
    fasesDesafio: () => AWL.FASES.map((f, fi) => fi).filter((fi) => P.faseInfo(AWL.FASES[fi].id).vezes > 0),
    desafioLiberado: () => P.fasesDesafio().length > 0,
    /** monta o Challenge do período (igual para o período todo) */
    desafio(tipo) {
      const D = AWL.DESAFIOS[tipo], per = P.periodo(tipo), pool = P.fasesDesafio();
      let sd = (per * 2654435761 + tipo.length * 97) >>> 0;
      const rnd = () => { sd = (sd + 0x6D2B79F5) >>> 0; let t = sd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      const fi = pool.length ? pool[Math.floor(rnd() * pool.length)] : 0;
      const ai = D.ato != null ? D.ato : Math.floor(rnd() * 5);
      const ks = Object.keys(AWL.MODIFICADORES), mods = [];
      while (mods.length < D.mods) { const k = ks[Math.floor(rnd() * ks.length)]; if (!mods.includes(k)) mods.push(k); }
      const m = {}; for (const k of mods) for (const x in AWL.MODIFICADORES[k].mods) m[x] = (m[x] || 1) * AWL.MODIFICADORES[k].mods[x];
      return { tipo, periodo: per, fi, ai, lista: mods, mods: m, feito: S().desafios[tipo] === per, fim: P.fimPeriodo(tipo) };
    },
    desafiosAbertos: () => P.desafioLiberado() ? Object.keys(AWL.DESAFIOS).filter((t) => S().desafios[t] !== P.periodo(t)).length : 0,
    /** estrelas sorteadas da recompensa */
    estrelasDesafio(tipo) {
      const E = AWL.DESAFIOS[tipo].estrelas, r = { amarela: E.amarela, azul: 0, vermelha: 0, rosa: 0 }, cs = AWL.CORES_ESTRELA;
      for (const k of cs) r[k] += E.minCada;
      for (let i = E.minCada * cs.length; i < E.coloridas; i++) r[U.escolher(cs)]++;
      return r;
    },
    /** vitória num Challenge: dá as estrelas (1x por período em que a partida começou) */
    concluirDesafio(tipo, periodo) {
      const s = S();
      if (s.desafios[tipo] >= periodo || periodo < P.periodo(tipo) - 1) return null; // já pego (ou partida velha demais)
      s.desafios[tipo] = periodo;
      const e = P.estrelasDesafio(tipo); P.darEstrelas(e);
      P.evento('desafio'); salvar();
      return e;
    },
    /* ---------- ORBE DO MONARCA ---------- */
    temOrbe: () => S().raid.sung > 0 || S().colecao.some((c) => c.id === AWL.ORBE.sung || c.id === AWL.ORBE.warlord),
    /** pode sacrificar esta cópia na Orbe? (só a sombra certa, evoluída) */
    checarSombra(inst, slot) {
      if (!inst || inst.id !== slot) return { erro: 'Esse personagem não é ' + AWL.personagens.porId(slot).nome };
      if (!inst.evoluido) return { erro: AWL.ORBE.recusa };
      if (S().orbe[slot]) return { erro: 'Esse espaço já está aceso' };
      return { ok: true };
    },
    sacrificarSombra(uid, slot) {
      const s = S(), inst = P.inst(uid), c = P.checarSombra(inst, slot);
      if (c.erro) return c;
      s.colecao = s.colecao.filter((x) => x.uid !== uid); s.equipe = s.equipe.filter((u) => u !== uid);
      s.orbe[slot] = true;
      let adagas = false;
      if (AWL.ORBE.sombras.every((k) => s.orbe[k])) { // as 4 acesas: forja as Adagas
        for (const k of AWL.ORBE.sombras) s.orbe[k] = false;
        s.orbe.adagas++; s.orbe.forjadas++; adagas = true;
      }
      P.arrumarEquipe(false); salvar();
      return { ok: true, adagas };
    },
    /** usa as Adagas no Sung (Mítico): vira Warlord mantendo nível, XP e trait */
    despertarMonarca(uid) {
      const s = S(), inst = P.inst(uid);
      if (!inst || inst.id !== AWL.ORBE.sung) return { erro: 'As Adagas só funcionam no Sung Jin-Woo' };
      if (!s.orbe.adagas) return { erro: 'Você não tem as Adagas do Monarca' };
      s.orbe.adagas--; inst.id = AWL.ORBE.warlord;
      P.evento('warlord'); salvar(); return { ok: true };
    },

    /* ---------- RAID ---------- */
    raidLiberada: () => P.faseInfo(AWL.RAID.fase).vezes > 0,
    raidAtoLiberado: (i) => P.raidLiberada() && i <= S().raid.atos,
    /** fase "virtual" da Raid (inimigos do Gate, chefes das sombras, Sung no fim) */
    faseRaid() { const f = AWL.FASES.find((x) => x.id === AWL.RAID.fase);
      return Object.assign({}, f, { id: 'raid', nome: AWL.RAID.nome, inimigos: Object.assign({}, f.inimigos, { chefe: AWL.RAID.chefes, final: AWL.RAID.final }) }); },
    fimRaid(i, r) {
      const s = S(), A = AWL.RAID.atos[i], fi = AWL.FASES.findIndex((x) => x.id === AWL.RAID.fase);
      const rec = P.fimPartida(fi, 4, Object.assign({}, r, { legend: false, desafio: 'raid' }));
      if (r.venceu) {
        s.raid.vezes[i] = (s.raid.vezes[i] || 0) + 1;
        if (s.raid.atos <= i && i < AWL.RAID.atos.length - 1) { s.raid.atos = i + 1; rec.raidNovo = i + 1; }
        if (s.raid.atos < i + 1 && i === AWL.RAID.atos.length - 1) s.raid.atos = i;
        rec.ouro += A.ouro; rec.gemas += A.gemas; s.ouro += A.ouro; s.gemas += A.gemas;
        const E = A.estrelas, e = { amarela: E.amarela, azul: 0, vermelha: 0, rosa: 0 }, cs = AWL.CORES_ESTRELA;
        for (const k of cs) e[k] += E.minCada;
        for (let q = E.minCada * cs.length; q < E.coloridas; q++) e[U.escolher(cs)]++;
        P.darEstrelas(e); rec.estrelas = e;
        if (Math.random() < A.chance) { rec.sung = P.adicionar(AWL.RAID.drop); s.raid.sung++; }
        P.evento('raid');
        salvar();
      }
      return rec;
    },
    /* ---------- PORTAIS ---------- */
    portaisLiberados: () => P.faseInfo(AWL.PORTAIS.fase).vezes > 0 || S().portais.inv.length > 0 || S().portais.abertos > 0,
    /** cria um portal (mapa, maldições e bênção sorteados) e guarda no inventário; null se está cheio */
    novoPortal(tier) {
      const s = S(), PT = AWL.PORTAIS, T0 = PT.tiers[tier];
      if (!T0 || s.portais.inv.length >= PT.max) return null;
      const mapas = [].concat(...AWL.FASES.map((f) => f.mapas)), mal = Object.keys(AWL.MODIFICADORES), lista = [];
      while (lista.length < Math.min(T0.maldicoes, mal.length)) { const k = U.escolher(mal); if (!lista.includes(k)) lista.push(k); }
      const p = { id: U.uid(), tier, mapa: U.escolher(mapas), maldicoes: lista, bencao: U.escolher(Object.keys(PT.bencaos)) };
      s.portais.inv.push(p); return p;
    },
    portal: (id) => S().portais.inv.find((p) => p.id === id) || null,
    /** o próximo portal do mesmo tipo (para o Auto Retry) */
    proximoPortal: (tier) => S().portais.inv.find((p) => p.tier === tier) || null,
    modsPortal(p) {
      const m = { vida: 1, vel: 1, yen: 1, alcance: 1, espRecarga: 1 };
      const junta = (x) => { for (const k in x) m[k] *= x[k]; };
      for (const k of p.maldicoes) junta(AWL.MODIFICADORES[k].mods);
      junta(AWL.PORTAIS.bencaos[p.bencao].mods);
      return m;
    },
    fasePortal() { const PT = AWL.PORTAIS, f = AWL.FASES.find((x) => x.id === PT.fase);
      return Object.assign({}, f, { id: 'portal', nome: PT.nome, inimigos: Object.assign({}, f.inimigos, { chefe: PT.chefes, final: PT.final }) }); },
    comprarPortal() {
      const s = S(), c = AWL.PORTAIS.loja;
      if (s.gemas < c) return { ok: false, msg: 'Gemas insuficientes' };
      if (s.portais.inv.length >= AWL.PORTAIS.max) return { ok: false, msg: 'Inventário de portais cheio' };
      s.gemas -= c; P.novoPortal('comum'); salvar(); return { ok: true };
    },
    /** fim de um portal: o portal é gasto (vença ou perca) */
    fimPortal(id, r) {
      const s = S(), PT = AWL.PORTAIS, p = P.portal(id) || { tier: 'comum' }, T0 = PT.tiers[p.tier], fi = AWL.FASES.findIndex((x) => x.id === PT.fase);
      s.portais.inv = s.portais.inv.filter((x) => x.id !== id); s.portais.abertos++;
      const rec = P.fimPartida(fi, T0.ai, Object.assign({}, r, { legend: false, desafio: 'portal' }));
      rec.portalNovo = [];
      if (r.venceu) {
        s.portais.vencidos++; P.evento('portal');
        rec.ouro += T0.ouro; rec.gemas += T0.gemas; rec.tokens += T0.tokens; s.ouro += T0.ouro; s.gemas += T0.gemas; s.itens.tokens += T0.tokens;
        const E = T0.estrelas, e = { amarela: E.amarela, azul: 0, vermelha: 0, rosa: 0 }, cs = AWL.CORES_ESTRELA;
        for (const k of cs) e[k] += E.minCada;
        for (let q = E.minCada * cs.length; q < E.coloridas; q++) e[U.escolher(cs)]++;
        P.darEstrelas(e); rec.estrelas = e;
        const i = PT.ordem.indexOf(p.tier);
        if (i < PT.ordem.length - 1 && Math.random() < T0.sobe) { const n = P.novoPortal(PT.ordem[i + 1]); if (n) rec.portalNovo.push(n); }
        if (p.tier === 'lendario' || Math.random() < 0.5) { const n = P.novoPortal(p.tier); if (n) rec.portalNovo.push(n); } // devolve um do mesmo tipo (Lendário: sempre)
        if (T0.chance) { // ESTAROSSA: chance por vitória (raro/lendário) + garantia
          s.portais.pity++;
          if (Math.random() < T0.chance || s.portais.pity >= PT.pity) { rec.estarossa = P.adicionar(PT.drop); rec.pityPortal = s.portais.pity >= PT.pity; s.portais.pity = 0; s.portais.estarossa++; }
        }
      }
      salvar();
      return rec;
    },
    /** portais que caem numa vitória normal */
    quedaPortais(fase, r) {
      const PT = AWL.PORTAIS, Q = PT.queda, s = S(), novos = [];
      if (!P.portaisLiberados() || r.desafio) return novos;
      const aqui = fase && fase.id === PT.fase;
      const add = (t) => { const p = P.novoPortal(t); if (p) novos.push(p); };
      if (aqui) { if (Math.random() < (r.legend ? Q.legend : Q.historia)) add('comum'); if (r.legend && Math.random() < Q.legendRaro) add('raro'); }
      else if (Math.random() < Q.outros) add('comum');
      return novos;
    },
    /* =================== EVENTOS (A Flecha Estelar, O Exame Hunter...) ===================
     * cada evento guarda os dados em S()[ev.chave]; a moeda fica em [ev.campo] e a garantia do Secreto em [ev.campoPity] */
    ev: (ev) => ev || AWL.EVENTO,
    dadosEv(ev) { ev = P.ev(ev); return S()[ev.chave]; },
    moedaEv(ev) { ev = P.ev(ev); return P.dadosEv(ev)[ev.campo] || 0; },
    darMoeda(ev, q) { ev = P.ev(ev); const E = P.dadosEv(ev); E[ev.campo] = (E[ev.campo] || 0) + q; E.ganhas += q; },
    darFlechas(q) { P.darMoeda(AWL.EVENTO, q); },
    eventoProntas(ev) {
      if (!ev) return (AWL.EVENTOS || []).reduce((a, x) => a + P.eventoProntas(x), 0);
      const E = P.dadosEv(ev); return ev.missoes.filter((x) => (E.prog[x.id] || 0) >= x.alvo && !E.resgatadas[x.id]).length;
    },
    resgatarEvento(x, ev) {
      ev = P.ev(ev); const E = P.dadosEv(ev);
      if ((E.prog[x.id] || 0) < x.alvo || E.resgatadas[x.id]) return false;
      E.resgatadas[x.id] = true; P.darMoeda(ev, x.flechas); salvar(); return true;
    },
    temSkin: (sk) => S().skins.includes(sk),
    darSkin(sk) { if (!P.temSkin(sk)) S().skins.push(sk); },
    /** skin da loja comum (gemas) */
    comprarSkinLoja(sk) {
      const k = AWL.SKINS[sk]; if (!k || !k.loja) return { erro: 'Skin indisponível' };
      if (P.temSkin(sk)) return { erro: 'Você já tem essa skin' };
      if (S().gemas < k.loja) return { erro: 'Gemas insuficientes (' + S().gemas + '/' + k.loja + ')' };
      S().gemas -= k.loja; P.darSkin(sk); salvar(); return { ok: true };
    },
    skinsDe: (id) => Object.keys(AWL.SKINS || {}).filter((k) => AWL.SKINS[k].base === id),
    /** skins de um evento: as dos personagens do anime do evento */
    skinsEvento: (ev) => Object.keys(AWL.SKINS || {}).filter((k) => { const d = AWL.personagens.porId(AWL.SKINS[k].base); return d && d.anime === P.ev(ev).fase; }),
    equiparSkin(uid, sk) { const inst = P.inst(uid); if (!inst || (sk && !P.temSkin(sk))) return false; inst.skin = sk || null; salvar(); return true; },
    compradosEvento: (id, ev) => P.dadosEv(ev).compras[id] || 0,
    comprarEvento(id, ev) {
      ev = P.ev(ev); const E = P.dadosEv(ev), x = ev.loja.find((k) => k.id === id);
      if (!x) return { ok: false, msg: '?' };
      if (x.limite && P.compradosEvento(id, ev) >= x.limite) return { ok: false, msg: 'Esgotado' };
      if (x.tipo === 'skin' && P.temSkin(x.skin)) return { ok: false, msg: 'Você já tem essa skin' };
      if (P.moedaEv(ev) < x.preco) return { ok: false, msg: ev.moeda + ' insuficientes' };
      E[ev.campo] -= x.preco; E.compras[id] = (E.compras[id] || 0) + 1;
      let inst = null;
      if (x.tipo === 'personagem') inst = P.adicionar(x.pers);
      else if (x.tipo === 'skin') P.darSkin(x.skin);
      else if (x.tipo === 'gemas') S().gemas += x.q;
      else if (x.tipo === 'tokens') S().itens.tokens += x.q;
      else if (x.tipo === 'estrelas') P.darEstrelas(x.q);
      else if (x.tipo === 'pocao') S().itens.pocoes[x.pocao] = (S().itens.pocoes[x.pocao] || 0) + 1;
      else if (x.tipo === 'comida') S().itens.comidas[x.comida] = (S().itens.comidas[x.comida] || 0) + 1;
      salvar(); return { ok: true, inst };
    },
    /** abre n cápsulas: devolve a lista de prêmios (o Secreto do evento tem garantia na cápsula ev.pityDiavolo) */
    abrirCapsulas(n, ev) {
      ev = P.ev(ev); const E = P.dadosEv(ev), C = ev, preco = n >= 10 ? C.capsula.preco10 : C.capsula.preco * n;
      if (P.moedaEv(ev) < preco) return null;
      E[ev.campo] -= preco;
      const temSec = () => S().colecao.some((c) => c.id === ev.secreto);
      const saida = [];
      for (let i = 0; i < n; i++) {
        E.capsulas++; E[ev.campoPity] = (E[ev.campoPity] || 0) + 1;
        let pr = E[ev.campoPity] >= C.pityDiavolo && !temSec() ? C.premios.find((x) => x.tipo === 'secreto') : null;
        if (!pr) { const pool = C.premios.filter((x) => x.tipo !== 'secreto' || !temSec()); let r = Math.random() * pool.reduce((a, x) => a + x.peso, 0); pr = pool.find((x) => (r -= x.peso) < 0) || pool[0]; }
        const o = { tipo: pr.tipo, q: pr.q, id: pr.id };
        if (pr.tipo === 'secreto') { o.inst = P.adicionar(ev.secreto); E[ev.campoPity] = 0; }
        else if (pr.tipo === 'skin') {
          const falta = P.skinsEvento(ev).filter((k) => !P.temSkin(k) && !AWL.SKINS[k].marco);
          if (falta.length) { o.skin = U.escolher(falta); P.darSkin(o.skin); } else { o.tipo = 'gemas'; o.q = 300; S().gemas += 300; }
        }
        else if (pr.tipo === 'gemas') S().gemas += pr.q;
        else if (pr.tipo === 'ouro') S().ouro += pr.q;
        else if (pr.tipo === 'tokens') S().itens.tokens += pr.q;
        else if (pr.tipo === 'comida') S().itens.comidas[pr.id] = (S().itens.comidas[pr.id] || 0) + pr.q;
        else if (pr.tipo === 'estrela') P.darEstrelas({ [pr.id]: pr.q });
        else if (pr.tipo === 'pocao') S().itens.pocoes[pr.id] = (S().itens.pocoes[pr.id] || 0) + pr.q;
        else if (pr.tipo === 'flechas') E[ev.campo] += pr.q;
        saida.push(o);
      }
      P.evento(ev.id === 'jojo' ? 'capsula' : 'capsula_' + ev.id, n); salvar();
      return saida;
    },
    /** fim de uma subida na TORRE CELESTIAL (evento O Exame Hunter): sempre termina quando a base cai */
    fimTorre(r, ev) {
      ev = ev || AWL.evTorre(); const E = P.dadosEv(ev), TT = ev.torre, s = S();
      const andar = r.ondas || 0, rec = { gemas: 0, ouro: r.ouro || 0, comidas: {}, tokens: r.tokens || 0, andar, recorde: false, marcos: [], retornos: r.retornos || 0 };
      if (r.especiais) P.evento('especial', r.especiais);
      rec.flechasEv = [{ ev, q: andar * TT.porAndar + (andar >= 10 ? Math.floor(andar / 10) * 10 : 0) }];
      P.darMoeda(ev, rec.flechasEv[0].q);
      E.subidas = (E.subidas || 0) + 1;
      if (andar > (E.recorde || 0)) { E.recorde = andar; rec.recorde = true; }
      for (const m of TT.marcos) if (andar >= m.andar && !E.marcos[m.andar]) {
        E.marcos[m.andar] = true; rec.marcos.push(m);
        if (m.gemas) rec.gemas += m.gemas; if (m.tokens) rec.tokens += m.tokens; if (m.skin) P.darSkin(m.skin);
      }
      P.evento('andar', andar); if (andar >= 30) P.evento('andar30');
      s.gemas += rec.gemas; s.ouro += rec.ouro; s.itens.tokens += rec.tokens;
      P.xpDaPartida(rec, AWL.FASES.findIndex((f) => f.id === TT.fase), 4, { venceu: andar >= 5 });
      salvar();
      return rec;
    },
    fimPartida(fi, ai, r) {
      const s = S(), fase = AWL.FASES[fi], R = AWL.RECOMPENSA;
      const rec = { gemas: 0, ouro: r.ouro || 0, comidas: {}, tokens: r.tokens || 0, secreto: null, primeira: false, fase: false };
      if (r.especiais) P.evento('especial', r.especiais);
      if (r.venceu) {
        const mult = r.legend ? R.legend : r.hard ? R.hard : 1;
        P.evento('ato');
        if (r.perfeito) P.evento('atoPerfeito');
        rec.gemas = Math.round(R.gemas(fi, ai) * mult);
        rec.ouro += Math.round(R.ouro(fi, ai) * mult);
        rec.tokens += Math.round(R.tokens(fi, ai) * mult);
        rec.comidas = P.sortearComidas(ai, (fi >= 2 ? 1 : 0) + (r.legend ? 2 : r.hard ? 1 : 0));
        if (r.legend) {
          P.legendInfo(fase.id).vezes++;
          P.evento('legend');
          if (ai === AWL.LEGEND_ATOS - 1) rec.ouro += R.ouroFase;
          // cada mapa dropa o SEU secreto (Atos 1 e 2: 1% • Ato 3: 3%)
          const info = P.legendInfo(fase.id);
          if (ai >= info.atos && ai < AWL.LEGEND_ATOS) { info.atos = ai + 1; rec.legendAtoNovo = ai + 1; }
          const sec = P.secretoDoMapa(fi);
          // PITY: toda vitória no Legend deste mapa conta; na AWL.PITY_LEGEND-ésima sem o Secreto ele vem garantido
          info.pity = (info.pity || 0) + 1;
          if (sec && (Math.random() < AWL.CHANCE_SECRETO_LEGEND[ai] || info.pity >= AWL.PITY_LEGEND)) { rec.secreto = P.adicionar(sec.id); rec.pityLegend = info.pity >= AWL.PITY_LEGEND; info.pity = 0; }
          // título do mundo
          const tid = Object.keys(AWL.TITULOS).find((k) => AWL.TITULOS[k].fase === fase.id);
          if (tid && !s.titulos.includes(tid) && Math.random() < AWL.CHANCE_TITULO) { s.titulos.push(tid); rec.titulo = tid; if (!s.titulo) s.titulo = tid; }
        } else if (r.hard) { // HARD: não mexe no progresso do Normal
          const info = P.faseInfo(fase.id);
          rec.primeiraHard = ai >= (info.hard || 0);
          if (rec.primeiraHard) { rec.gemas += R.hardPrimeira; info.hard = ai + 1; }
          if (ai === 4) { rec.ouro += Math.round(R.ouroFase * R.hard); rec.tokens += R.tokensFase; info.hardVezes = (info.hardVezes || 0) + 1; P.evento('hard'); }
        } else if (r.desafio) {
          // Challenge: não mexe no progresso da história
        } else {
          const info = P.faseInfo(fase.id);
          rec.primeira = ai >= info.atos;
          if (rec.primeira) { rec.gemas += R.gemasPrimeira; info.atos = ai + 1; }
          if (ai === 4) { // concluiu a fase
            rec.fase = true;
            rec.cursor = AWL.cursor ? AWL.cursor.darFase(fase.id) : null; // CURSOR do mundo
            rec.legendNovo = info.vezes === 0; // primeira vez: libera o Legend deste mapa
            rec.ouro += R.ouroFase + U.aleaInt(0, 10) * 50;
            rec.tokens += R.tokensFase;
            info.vezes++;
            P.evento('fase_' + fase.id);
            if (fase.id === AWL.PORTAIS.fase && !s.portais.presente) { // PORTAIS liberados: presente de boas-vindas
              s.portais.presente = true; rec.portalNovo = [];
              for (const t in AWL.PORTAIS.primeira) for (let q = 0; q < AWL.PORTAIS.primeira[t]; q++) { const p = P.novoPortal(t); if (p) rec.portalNovo.push(p); }
              rec.portaisLiberados = true;
            }
          }
        }
      }
      if (r.venceu && AWL.EVENTOS) { // EVENTOS: moeda em toda vitória (o mapa do evento dá mais)
        rec.flechasEv = AWL.EVENTOS.map((ev) => {
          const G = ev.ganho, q = Math.round((G.vitoria + ai * G.ato + (fase && fase.id === ev.fase ? G.faseEvento : 0)) * (r.legend ? G.legend : 1));
          P.darMoeda(ev, q); return { ev, q };
        });
        rec.flechas = rec.flechasEv[0].q;
      }
      if (r.venceu && !rec.portaisLiberados) rec.portalNovo = P.quedaPortais(fase, r);
      if (r.venceu) rec.passeNivel = P.xpPasse(AWL.PASSE.xpVitoria * (r.legend ? AWL.PASSE.xpLegend : 1));
      rec.passeXp = r.venceu ? Math.round(AWL.PASSE.xpVitoria * (r.legend ? AWL.PASSE.xpLegend : 1)) : 0;
      for (const k in rec.comidas) s.itens.comidas[k] = (s.itens.comidas[k] || 0) + rec.comidas[k];
      s.gemas += rec.gemas; s.ouro += rec.ouro; s.itens.tokens += rec.tokens;
      P.xpDaPartida(rec, fi, ai, r);
      P.arrumarEquipe(false);
      salvar();
      return rec;
    },
  };
})(window.AWL);
