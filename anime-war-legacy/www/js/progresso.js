'use strict';
/* =====================================================================
 * progresso.js — regras da economia e da progressão:
 * coleção, níveis, FEED, FUSE, traits, summon (com pity e poção de
 * sorte), loja, bundle, missões e recompensas do modo história.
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
    dados: (inst) => AWL.personagens.porId(inst.id),
    adicionar(id) {
      const inst = { uid: U.uid(), id, nivel: 1, xp: 0, trait: null, fav: false };
      S().colecao.push(inst);
      const d = AWL.personagens.porId(id);
      if (d.raridade === 'mitico') P.evento('mitico');
      return inst;
    },
    naEquipe: (uid) => S().equipe.includes(uid),
    poder: (inst) => AWL.personagens.poder(inst.id, inst.nivel, inst.trait),
    equipe() { return S().equipe.map(P.inst).filter(Boolean); },
    /** remove da equipe quem não existe mais e completa com os mais fortes se faltar */
    arrumarEquipe(completar = true) {
      const s = S();
      s.equipe = s.equipe.filter((u) => P.inst(u)).slice(0, 3);
      if (completar && s.equipe.length < 3) {
        const resto = s.colecao.filter((c) => !s.equipe.includes(c.uid)).sort((a, b) => P.poder(b) - P.poder(a));
        for (const c of resto) { if (s.equipe.length >= 3) break; if (!s.equipe.some((u) => P.inst(u).id === c.id)) s.equipe.push(c.uid); }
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

    /* ---------------- traits ---------------- */
    aplicarTrait(uid, traitId) {
      const inst = P.inst(uid), it = S().itens.traits;
      if (!inst || !it[traitId]) return false;
      it[traitId]--; if (!it[traitId]) delete it[traitId];
      inst.trait = traitId; // a antiga é substituída
      P.evento('trait'); salvar();
      return true;
    },
    darTrait(id, q = 1) { const it = S().itens.traits; it[id] = (it[id] || 0) + q; },
    traitAleatoria(nivelFase) { // fases mais avançadas dão traits melhores
      const pesos = { comum: 40 - nivelFase * 8, raro: 34, epico: 16 + nivelFase * 5, lendario: 4 + nivelFase * 3, mitico: 0.5 + nivelFase * 1.2 };
      const r = P.sortearPeso(pesos);
      const ops = Object.keys(AWL.TRAITS).filter((k) => AWL.TRAITS[k].raridade === r);
      return U.escolher(ops.length ? ops : Object.keys(AWL.TRAITS));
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
      if (P.sorteAtiva()) { const extra = c.lendario + c.mitico + c.secreto; c.lendario *= 2; c.mitico *= 2; c.secreto *= 2; c.comum -= extra; }
      return c;
    },
    /** faz n summons; devolve [{ inst, d, novo }] ou null se faltar gema */
    summon(n, tutorial = false) {
      const s = S(), preco = n === 10 ? AWL.SUMMON.preco10 : AWL.SUMMON.preco1 * n;
      if (s.gemas < preco) return null;
      s.gemas -= preco;
      const res = [];
      for (let i = 0; i < n; i++) {
        const ch = P.chances();
        let r = P.sortearPeso(ch);
        s.pity++;
        if (s.pity >= AWL.SUMMON.pity && ord(r) < 3) r = P.sortearPeso({ lendario: 5, mitico: 1.9 });
        if (ord(r) >= 3) s.pity = 0;
        let lista = AWL.personagens.daRaridade(r);
        if (!lista.length) { // Secreto ainda sem personagens → vira Mítico
          r = 'mitico'; lista = AWL.personagens.daRaridade(r);
        }
        const d = U.escolher(lista);
        res.push({ d, r });
        if (s.sorte.summons > 0) s.sorte.summons--;
      }
      if (tutorial && !res.some((x) => ord(x.r) >= 2)) { // o primeiro x10 garante um épico
        const d = U.escolher(AWL.personagens.daRaridade('epico')); res[res.length - 1] = { d, r: 'epico' };
      }
      const tinha = new Set(s.colecao.map((c) => c.id));
      const saida = res.map(({ d }) => { const novo = !tinha.has(d.id); tinha.add(d.id); return { inst: P.adicionar(d.id), d, novo }; });
      s.totalSummons += n;
      P.evento('summon', n);
      P.arrumarEquipe(true);
      salvar();
      return saida;
    },

    /* ---------------- loja ---------------- */
    comprar(tipo, id, q = 1) {
      const s = S();
      const preco = (tipo === 'trait' ? AWL.PRECO_TRAIT[AWL.TRAITS[id].raridade] : tipo === 'comida' ? AWL.PRECO_COMIDA[id] : AWL.PRECO_POCAO[id]) * q;
      if (s.ouro < preco) return false;
      s.ouro -= preco;
      if (tipo === 'trait') P.darTrait(id, q);
      else if (tipo === 'comida') s.itens.comidas[id] = (s.itens.comidas[id] || 0) + q;
      else s.itens.pocoes[id] = (s.itens.pocoes[id] || 0) + q;
      salvar(); return true;
    },
    entregarBundle() {
      const s = S(), c = AWL.BUNDLE.conteudo;
      s.gemas += c.gemas;
      for (const k in c.pocoes) s.itens.pocoes[k] = (s.itens.pocoes[k] || 0) + c.pocoes[k];
      salvar();
    },
    bundleComOuro() {
      const s = S();
      if (s.ouro < AWL.BUNDLE.ouro) return false;
      s.ouro -= AWL.BUNDLE.ouro; P.entregarBundle(); return true;
    },
    async bundleComDinheiro() {
      const r = await AWL.pagamento.comprar(AWL.BUNDLE.id);
      if (r.ok) { S().compras.push({ id: AWL.BUNDLE.id, recibo: r.recibo, quando: Date.now(), simulado: !!r.simulado }); P.entregarBundle(); }
      return r;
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
    atoLiberado(fi, ai) { return P.faseLiberada(fi) && ai <= P.faseInfo(AWL.FASES[fi].id).atos; },
    /** montagem do inimigo de um ato */
    inimigoDoAto(fi, ai) {
      const [id, nivel] = AWL.FASES[fi].atos[ai];
      return { id, nivel, multVida: ai === 4 ? 1.6 : 1 + ai * 0.08 };
    },
    /** recompensas de vencer um ato (e da fase, no ato 5) */
    vencerAto(fi, ai, resultado) {
      const s = S(), fase = AWL.FASES[fi], info = P.faseInfo(fase.id);
      const prim = ai >= info.atos;
      const rec = { gemas: 0, ouro: 0, comidas: {}, trait: null, primeira: prim };
      // comida: atos mais difíceis dão comida melhor
      const tabela = [{ onigiri: 70, ramen: 30 }, { onigiri: 50, ramen: 45, carne: 5 }, { ramen: 60, carne: 35, senzu: 5 }, { ramen: 40, carne: 50, senzu: 10 }, { carne: 60, senzu: 40 }][ai];
      const qtd = 1 + Math.floor(Math.random() * 2) + (fi >= 2 ? 1 : 0);
      for (let i = 0; i < qtd; i++) { const k = P.sortearPeso(tabela); rec.comidas[k] = (rec.comidas[k] || 0) + 1; s.itens.comidas[k] = (s.itens.comidas[k] || 0) + 1; }
      rec.gemas = 15 + fi * 5 + ai * 3 + (prim ? 50 : 0);
      if (ai === 4) { // concluiu a fase
        rec.ouro = AWL.OURO_FASE + U.aleaInt(0, 10) * 50;
        rec.trait = P.traitAleatoria(fi);
        P.darTrait(rec.trait);
        info.vezes++;
        P.evento('fase'); P.evento('fase_' + fase.id);
      }
      s.gemas += rec.gemas; s.ouro += rec.ouro;
      if (prim) info.atos = ai + 1;
      if (resultado && resultado.perdidos === 0) P.evento('atoPerfeito');
      salvar();
      return rec;
    },
  };
})(window.AWL);
