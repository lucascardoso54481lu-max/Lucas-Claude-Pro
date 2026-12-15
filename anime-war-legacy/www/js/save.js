'use strict';
/* =====================================================================
 * save.js — salva tudo no próprio aparelho (localStorage):
 * progresso da história, coleção, níveis, itens, gemas, ouro, missões.
 * A chave nunca muda, para o progresso sobreviver às atualizações.
 * ===================================================================== */
(function (AWL) {
  const CHAVE = 'anime-war-legacy:progresso';

  function novo() {
    return {
      versao: 1,
      introVista: false,
      tutorialSummon: false,
      gemas: 0,
      ouro: 0,
      colecao: [],           // [{ uid, id, nivel, xp, trait, fav }]
      equipe: [],            // uids (até 3)
      itens: {
        comidas: { onigiri: 0, ramen: 0, carne: 0, senzu: 0 },
        traits: {},          // id → quantidade
        pocoes: { sorte: 0, sorte_grande: 0 },
      },
      sorte: { summons: 0, ate: 0 }, // poção ativa
      pity: 0,
      totalSummons: 0,
      historia: {},          // faseId → { atos: n concluídos, vezes: n }
      missoes: { dia: '', semana: '', prog: {}, resgatadas: {} },
      opcoes: { som: true, vibrar: true, botoes: 'auto' },
      compras: [],           // histórico de compras com dinheiro (simuladas)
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

  AWL.save = {
    dados: null,
    carregar() {
      let d = null;
      try { d = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { d = null; }
      this.dados = completar(d && typeof d === 'object' ? d : {}, novo());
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
