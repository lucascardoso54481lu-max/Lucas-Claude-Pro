'use strict';
/* =====================================================================
 * personagens.js — sistema de personagens estilo MUGEN.
 * Cada personagem é uma pasta em www/personagens/<id>/ com um
 * personagem.json (e opcionalmente um spritesheet PNG). A lista é
 * montada por ferramentas/gerar_lista.js em js/lista_personagens.js.
 * Aqui ficam os atributos finais (raridade + nível + trait).
 * ===================================================================== */
(function (AWL) {
  const lista = AWL.LISTA_PERSONAGENS || [];
  const porId = Object.fromEntries(lista.map((d) => [d.id, d]));

  AWL.personagens = {
    lista,
    porId: (id) => porId[id],
    daRaridade: (r) => lista.filter((d) => d.raridade === r),
    doAnime: (a) => lista.filter((d) => d.anime === a),

    /** atributos de batalha de um personagem num nível, com a trait aplicada */
    atributos(id, nivel = 1, traitId = null) {
      const d = porId[id];
      const b = AWL.bonusNivel(nivel);
      const e = (traitId && AWL.TRAITS[traitId] && AWL.TRAITS[traitId].efeito) || {};
      return {
        vida: Math.round(d.atributos.vida * b * (1 + (e.vida || 0))),
        ataque: Math.round(d.atributos.ataque * b * (1 + (e.dano || 0))),
        defesa: Math.round(d.atributos.defesa * b * (1 + (e.defesa || 0))),
        velocidade: Math.round(d.atributos.velocidade * (1 + (e.vel || 0))),
        roubo: e.roubo || 0,
        energia: 1 + (e.energia || 0),
      };
    },
    /** número único que resume a força (para ordenar e mostrar) */
    poder(id, nivel, traitId) {
      const a = this.atributos(id, nivel, traitId);
      return Math.round(a.vida * 0.3 + a.ataque * 3 + a.defesa * 2 + a.velocidade);
    },
  };
})(window.AWL);
