'use strict';
/* =====================================================================
 * pagamento.js — compras com dinheiro real.
 *
 * POR ENQUANTO É SIMULADO: o botão e a tela de confirmação funcionam,
 * mas nada é cobrado. Para integrar um pagamento de verdade (ex.: Google
 * Play Billing no APK), troque só a função `processar` abaixo: ela deve
 * devolver uma Promise que resolve { ok: true, recibo } quando o
 * pagamento for aprovado, ou { ok: false, erro } quando falhar.
 * O resto do jogo (entrega dos itens) já está pronto.
 * ===================================================================== */
(function (AWL) {
  const PRODUTOS = {
    bundle_heroi: { nome: 'Bundle do Herói do Tempo', preco: 50, moeda: 'BRL' },
  };

  AWL.pagamento = {
    simulado: true,
    produtos: PRODUTOS,
    precoTexto: (id) => 'R$ ' + PRODUTOS[id].preco.toFixed(2).replace('.', ','),

    /** pede o pagamento; devolve Promise<{ ok, recibo?, erro? }> */
    comprar(id) {
      if (!PRODUTOS[id]) return Promise.resolve({ ok: false, erro: 'Produto inexistente' });
      return this.processar(id);
    },

    // ---- troque aqui pela integração real ----
    processar(id) {
      // Ponte para o app Android, se um dia existir: window.AWLAndroid.comprar(id)
      if (window.AWLAndroid && window.AWLAndroid.comprar && !this.simulado) {
        return new Promise((ok) => { window.__awlPagamento = ok; window.AWLAndroid.comprar(id); });
      }
      return new Promise((ok) => setTimeout(() => ok({ ok: true, recibo: 'SIMULADO-' + Date.now(), simulado: true }), 900));
    },
  };
})(window.AWL);
