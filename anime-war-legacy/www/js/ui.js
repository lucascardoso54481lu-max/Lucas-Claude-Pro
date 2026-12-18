'use strict';
/* =====================================================================
 * ui.js — peças comuns das telas: barra do topo com gemas e ouro,
 * cartas de personagem (com o tipo de AoE), caixas de confirmação,
 * avisos e ícones de itens.
 * ===================================================================== */
(function (AWL) {
  const U = AWL.util, el = U.el;
  const raiz = () => document.getElementById('ui');

  const UI = AWL.ui = {
    atual: null,        // { nome, voltar }
    /** troca a tela visível */
    mostrar(nome, elemento, voltar) {
      const r = raiz();
      // mesma tela redesenhada (comprar, equipar, abrir...): guarda a rolagem de cada área e devolve depois — não volta pro topo
      const chave = (x) => x.className + '|' + x.tagName, rol = [];
      const abaDe = (x) => { const a = x && x.querySelector && x.querySelector('.aba.on'); return a ? a.textContent.replace(/[\d()\s]/g, '') : ''; };
      const aba = abaDe(elemento);
      if (UI.atual && UI.atual.nome === nome && UI.atual.aba === aba) {
        const conta = {};
        r.querySelectorAll('*').forEach((x) => { const k = chave(x); conta[k] = (conta[k] || 0) + 1; if (x.scrollTop > 0 || x.scrollLeft > 0) rol.push([k, conta[k], x.scrollTop, x.scrollLeft]); });
      }
      r.innerHTML = '';
      if (elemento) r.append(elemento);
      UI.atual = { nome, voltar, aba };
      if (rol.length) {
        const conta = {}, mapa = {};
        r.querySelectorAll('*').forEach((x) => { const k = chave(x); conta[k] = (conta[k] || 0) + 1; mapa[k + '#' + conta[k]] = x; });
        const aplicar = () => rol.forEach(([k, i, t, l]) => { const x = mapa[k + '#' + i]; if (x) { x.scrollTop = t; x.scrollLeft = l; } });
        aplicar(); requestAnimationFrame(aplicar);
      }
    },
    sobrepor(elemento) { raiz().append(elemento); return elemento; },
    aviso(txt, cor) {
      const a = el('div', { class: 'aviso', style: cor ? 'border-color:' + cor : '' }, txt);
      raiz().append(a); setTimeout(() => a.remove(), 2500);
    },
    /** caixa com botões: [{ txt, classe, acao }] */
    caixa(titulo, conteudo, botoes, fecharFora = true) {
      const fundo = el('div', { class: 'fundo-modal' });
      const fechar = () => fundo.remove();
      const m = el('div', { class: 'modal' },
        titulo ? el('h3', null, titulo) : null,
        typeof conteudo === 'string' ? el('p', null, conteudo) : conteudo,
        el('div', { class: 'botoes' }, botoes.map((b) => el('button', { class: 'btn ' + (b.classe || ''), onclick: () => { AWL.som('clique'); if (b.manter !== true) fechar(); if (b.acao) b.acao(fechar); } }, b.txt))));
      fundo.append(m);
      if (fecharFora) fundo.addEventListener('click', (e) => { if (e.target === fundo) fechar(); });
      raiz().append(fundo);
      return { fechar, modal: m };
    },
    confirmar(titulo, texto, sim, txtSim = 'Confirmar', classe = 'prim') {
      return UI.caixa(titulo, texto, [{ txt: 'Cancelar' }, { txt: txtSim, classe, acao: sim }]);
    },
    btn(txt, acao, classe = '') {
      return el('button', { class: 'btn ' + classe, onclick: (e) => { AWL.som('clique'); acao(e); } }, txt);
    },
    moedas() {
      const s = AWL.save.dados;
      return el('div', { class: 'moedas' },
        el('div', { class: 'moeda gema' }, el('i', { class: 'ico-gema' }), el('b', null, U.fmt(s.gemas))),
        el('div', { class: 'moeda ouro' }, el('i', { class: 'ico-ouro' }), el('b', null, U.fmt(s.ouro))),
        el('div', { class: 'moeda token' }, el('i', { class: 'ico-token' }), el('b', null, U.fmt(s.itens.tokens))),
        el('div', { class: 'moeda esm' }, el('i', { class: 'ico-esm' }), el('b', null, U.fmt(s.esmeraldas || 0))));
    },
    /** barra do topo: voltar + título + moedas */
    topo(titulo, voltar) {
      return el('div', { class: 'topo' },
        voltar ? el('button', { class: 'btn voltar', onclick: () => { AWL.som('voltar'); voltar(); } }, '◀') : null,
        el('h2', null, titulo), UI.moedas());
    },
    tela(titulo, voltar, ...filhos) {
      return el('div', { class: 'tela' }, UI.topo(titulo, voltar), ...filhos);
    },
    nomeRaridade: (r) => el('span', { class: 't-' + r }, AWL.RARIDADES[r].nome),
    /** carta de personagem (instância da coleção ou dados puros) */
    carta(x, op = {}) {
      const inst = x.uid ? x : null;
      const d = inst ? AWL.personagens.deInst(inst) : x;
      const c = el('div', { class: 'carta r-' + d.raridade + (op.classe ? ' ' + op.classe : '') },
        el('img', { src: AWL.sprites.retratoURL(d, 64), alt: '' }),
        el('div', { class: 'nome t-' + d.raridade }, d.nome),
        inst ? el('div', { class: 'nv' }, 'LV' + inst.nivel) : null,
        inst ? el('div', { class: 'tags' }, inst.fav ? el('span', { class: 'selo-fav' }, 'FAV') : null, inst.evoluido ? el('span', { class: 'selo-evo-mini' }, '★') : null, AWL.prog.naEquipe(inst.uid) ? el('span', { class: 'selo-eq' }, 'EQ') : null) : null,
        inst && inst.trait && AWL.TRAITS[inst.trait] ? AWL.imgTrait(inst.trait, 16, 'trait-ico carta-trait') : null,
        inst ? el('div', { class: 'custo-selo' }, '¥' + AWL.personagens.atributos(d.id, inst.nivel, inst.trait).custo) : null,
        el('div', { class: 'aoe-selo' + (d.farm ? ' farm' : ''), title: d.farm ? 'Farm' : AWL.AOE[d.aoe.tipo].nome }, d.farm ? '¥' : AWL.AOE[d.aoe.tipo].icone + (d.tipo && d.tipo !== 'terrestre' ? AWL.TIPOS_UNIDADE[d.tipo].icone : '')));
      if (op.aoClicar) c.addEventListener('click', () => { AWL.som('clique'); op.aoClicar(c); });
      return c;
    },
    /** estrela colorida (amarela, azul, vermelha, rosa) */
    estrela(k, tam = 12) { const e = AWL.ESTRELAS[k]; return el('i', { class: 'ico-estrela', style: 'width:' + tam + 'px;height:' + tam + 'px;background:' + e.cor + ';box-shadow:inset -2px -2px 0 ' + e.escura }); },
    iconeItem(tipo, id) {
      const r = tipo === 'token' ? 'epico' : tipo === 'trait' ? AWL.TRAITS[id].raridade : tipo === 'comida' ? AWL.COMIDAS[id].raridade : AWL.POCOES[id].raridade;
      if (tipo === 'trait') { const i = AWL.imgTrait(id, 22); return el('div', { class: 'ico r-' + r, style: 'border-width:2px;border-style:solid;display:flex;align-items:center;justify-content:center' }, i); }
      const emoji = tipo === 'token' ? '🎟️' : tipo === 'pocao' ? '🧪' : { onigiri: '🍙', ramen: '🍜', carne: '🍖', senzu: '🫘' }[id];
      return el('div', { class: 'ico r-' + r, style: 'border-width:2px;border-style:solid' }, emoji);
    },
    /** texto curto do AoE de um personagem */
    textoAoe(d) {
      if (d.farm) return 'Farm (gera ¥ por wave)';
      const a = d.aoe, n = AWL.AOE[a.tipo].icone + ' ' + AWL.AOE[a.tipo].nome;
      return a.tipo === 'circulo' ? n + ' (raio ' + String(a.raio).replace('.', ',') + ')' : a.tipo === 'cone' ? n + ' (' + a.angulo + '°)' : n;
    },

  };
})(window.AWL);
