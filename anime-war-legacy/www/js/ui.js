'use strict';
/* =====================================================================
 * ui.js — peças comuns das telas: barra do topo com gemas e ouro,
 * cartas de personagem, caixas de confirmação, avisos e botões
 * virtuais da luta.
 * ===================================================================== */
(function (AWL) {
  const U = AWL.util, el = U.el;
  const raiz = () => document.getElementById('ui');

  const UI = AWL.ui = {
    atual: null,        // { nome, voltar }
    /** troca a tela visível */
    mostrar(nome, elemento, voltar) {
      const r = raiz(); r.innerHTML = '';
      if (elemento) r.append(elemento);
      UI.atual = { nome, voltar };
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
        el('div', { class: 'moeda ouro' }, el('i', { class: 'ico-ouro' }), el('b', null, U.fmt(s.ouro))));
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
      const d = inst ? AWL.personagens.porId(inst.id) : x;
      const c = el('div', { class: 'carta r-' + d.raridade + (op.classe ? ' ' + op.classe : '') },
        el('img', { src: AWL.sprites.retratoURL(d, 64), alt: '' }),
        el('div', { class: 'nome t-' + d.raridade }, d.nome),
        inst ? el('div', { class: 'nv' }, 'LV' + inst.nivel) : null,
        inst ? el('div', { class: 'tags' }, inst.fav ? el('span', { class: 'selo-fav' }, 'FAV') : null, AWL.prog.naEquipe(inst.uid) ? el('span', { class: 'selo-eq' }, 'EQ') : null) : null);
      if (op.aoClicar) c.addEventListener('click', () => { AWL.som('clique'); op.aoClicar(c); });
      return c;
    },
    iconeItem(tipo, id) {
      const r = tipo === 'trait' ? AWL.TRAITS[id].raridade : tipo === 'comida' ? AWL.COMIDAS[id].raridade : AWL.POCOES[id].raridade;
      const emoji = tipo === 'trait' ? '✦' : tipo === 'pocao' ? '🧪' : { onigiri: '🍙', ramen: '🍜', carne: '🍖', senzu: '🫘' }[id];
      return el('div', { class: 'ico r-' + r, style: 'border-width:2px;border-style:solid' }, emoji);
    },

    /* ---------------- botões virtuais da luta ---------------- */
    controles() {
      const op = AWL.save.dados.opcoes.botoes;
      const toque = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
      const mostrar = op === 'sempre' || (op === 'auto' && toque);
      const box = el('div', { id: 'controles' });
      if (!mostrar) return box;
      const B = [
        ['esq', '◀', 'left:14px;bottom:18px', 'dir'], ['dir', '▶', 'left:88px;bottom:18px', 'dir'], ['cima', '▲', 'left:51px;bottom:84px', 'dir'],
        ['soco', 'SOCO', 'right:94px;bottom:16px'], ['chute', 'CHUTE', 'right:18px;bottom:46px'], ['especial', 'ESP', 'right:92px;bottom:86px', 'esp'],
      ];
      for (const [acao, txt, pos, cl] of B) {
        const b = el('div', { class: 'vb ' + (cl || ''), style: pos, 'data-acao': acao }, txt);
        const on = (e) => { e.preventDefault(); b.classList.add('on'); AWL.entrada.toque(acao, true); };
        const off = (e) => { e.preventDefault(); b.classList.remove('on'); AWL.entrada.toque(acao, false); };
        b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off);
        b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
        box.append(b);
      }
      return box;
    },
  };
})(window.AWL);
