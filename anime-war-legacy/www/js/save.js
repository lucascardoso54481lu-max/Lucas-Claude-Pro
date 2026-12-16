'use strict';
/* =====================================================================
 * save.js — salva tudo no próprio aparelho (localStorage):
 * progresso da história e do Legend Stage, coleção, níveis, itens,
 * gemas, ouro, trait tokens, missões e opções.
 * A chave nunca muda, para o progresso sobreviver às atualizações.
 * ===================================================================== */
(function (AWL) {
  const CHAVE = 'anime-war-legacy:progresso';
  const VERSAO = 2; // 1 = jogo de luta (0.1/0.2) • 2 = tower defense (0.3+)

  function novo() {
    return {
      versao: VERSAO,
      introVista: false,
      updateVista: '',
      sombraRevelada: false, // zerou todo o Legend Stage e a Sombra se revelou // última atualização lida no Update Log (pop-up "Novidades")
      tutorialSummon: false,
      gemas: 0,
      ouro: 0,
      colecao: [],           // [{ uid, id, nivel, xp, trait, fav }]
      equipe: [],            // uids (até 6, farms contam)
      itens: {
        comidas: { onigiri: 0, ramen: 0, carne: 0, senzu: 0 },
        pocoes: { sorte: 0, sorte_grande: 0 },
        tokens: 0,           // trait tokens (Máquina de Traits)
        evo: {},             // itens de evolução dos Míticos (Máquina de Craft) { potara: 1, ... }
      },
      estrelas: { amarela: 0, azul: 0, vermelha: 0, rosa: 0 },
      desafios: { comum: -1, diario: -1, semanal: -1 },
      raid: { atos: 0, vezes: [0, 0, 0], sung: 0 }, // Gate do Monarca
      orbe: { igris: false, tank: false, beru: false, tusk: false, adagas: 0, forjadas: 0 }, // Orbe do Monarca // período da última vitória em cada Challenge // moeda de evolução (Challenge)
      sorte: { summons: 0, ate: 0 }, // poção ativa
      pity: 0, pityMitico: 0, pityMitBanner: 0, // pity separado de cada banner
      totalSummons: 0,
      historia: {},          // faseId → { atos: n concluídos, vezes: n }
      legend: {},            // faseId → { vezes: n }
      missoes: { dia: '', semana: '', prog: {}, resgatadas: {} },
      opcoes: { som: true, vibrar: true, vel: 1, autoSell: {}, autoFuse: { alvo: null, raridades: {} }, umPrioridade: [], umAberto: false, macroPular: false },
      macros: { versao: 1, lista: [], padrao: {} }, // MACRO: partidas gravadas
      codigos: {},
      esmeraldas: 0,         // moeda premium (códigos)
      gamepass: {},          // gamepasses comprados { vel3: data }
      passe: { xp: 0, premium: false, pegos: {} }, // battle pass (pegos: 'g5' / 'p5')
      codigosExtra: {},
      pityTrait: 0,          // giros desde o último Herói do Tempo      // recompensas novas de códigos já usados
      titulos: [],           // títulos ganhos no Legend Stage
      titulo: null,          // título equipado
      stats: { tempo: 0, traits: 0, gemasGastas: 0, secretos: 0, summons: 0 }, // perfil (tempo em segundos)
      banner: { gastas: 0 }, // gemas no banner do secreto           // códigos já usados → quando
      evento: { flechas: 0, ganhas: 0, compras: {}, capsulas: 0, pityDiavolo: 0, prog: {}, resgatadas: {} }, // EVENTO: A Flecha Estelar
      skins: [],             // skins compradas/ganhas (AWL.SKINS); cada instância guarda inst.skin
      avisos: {},            // avisos que já apareceram (ex.: máquina liberada)
    };
  }

  // completa saves antigos com campos novos (sem apagar nada)
  function completar(d, base) {
    for (const k in base) {
      if (d[k] === undefined) d[k] = base[k];
      else if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) completar(d[k], base[k]);
    }
    return d;
  }

  /* migração do jogo de luta (save versão 1) para o tower defense:
   * - traits guardadas no inventário viram trait tokens
   * - traits que não existem mais saem do personagem e viram 1 token
   * - a coleção, os níveis, o ouro, as gemas e a história ficam */
  function migrar(d) {
    if ((d.versao || 1) >= VERSAO) return d;
    const it = d.itens || (d.itens = {});
    let tokens = 0;
    if (it.traits) { for (const k in it.traits) tokens += it.traits[k] || 0; delete it.traits; }
    const troca = { punhos: 'treinado' };
    for (const c of d.colecao || []) {
      if (!c.trait) continue;
      if (troca[c.trait]) c.trait = troca[c.trait];
      else if (!AWL.TRAITS[c.trait]) { c.trait = null; tokens++; }
    }
    it.tokens = (it.tokens || 0) + tokens;
    delete d.compras;
    if (d.opcoes) delete d.opcoes.botoes;
    d.versao = VERSAO;
    d.migrado = tokens;
    return d;
  }

  AWL.save = {
    dados: null,
    carregar() {
      let d = null;
      try { d = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { d = null; }
      d = d && typeof d === 'object' ? d : null;
      if (d) migrar(d);
      this.dados = completar(d || {}, novo());
      return this.dados;
    },
    salvar() {
      try { localStorage.setItem(CHAVE, JSON.stringify(this.dados)); } catch (e) { /* armazenamento cheio */ }
    },
    apagar() {
      try { localStorage.removeItem(CHAVE); } catch (e) { /* */ }
      this.dados = novo();
    },
  };
})(window.AWL);
