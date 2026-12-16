/* =====================================================================
 * UNIT MANAGER — painel da partida com todas as unidades em campo.
 * PC: painel na direita (pode ficar aberto, tecla Tab). Celular: gaveta de baixo (meia tela).
 * Cada unidade colocada aparece separada, na ordem de colocação (a 1ª em cima): Upg, dano causado,
 * próximo upgrade e recarga do especial; ações por unidade; Auto Upgrade (segue a ordem da lista) e Auto Habilidade.
 * ===================================================================== */
(function () {
  const AWL = window.AWL, U = AWL.util, el = U.el, UI = AWL.ui;
  const S = () => AWL.save.dados;
  const fmt = (v) => U.fmt(Math.round(v || 0));

  /** td: a partida; op.agir(tipo, u, extra) é chamado ANTES de cada ação do jogador (macro grava / pausa) */
  AWL.unitManager = function (td, op = {}) {
    const raiz = el('div', { class: 'um' });
    let aberto = false, modo = 'grupos', chave = '', refs = [], arrastando = false;
    const agir = (tipo, u, extra) => { if (op.agir) op.agir(tipo, u, extra); };
    const depois = () => { if (op.depois) op.depois(); };

    /* ---------------- ações ---------------- */
    const upgrade = (u) => {
      agir('upgrade', u);
      if (!td.evoluir(u)) { AWL.som('erro'); UI.aviso(td.custoEvo(u) == null ? 'Upgrade máximo' : '¥ insuficiente', '#ff5252'); }
      depois();
    };
    const especial = (u) => { agir('especial', u); td.usarEspecial(u); depois(); };
    const alvo = (u) => { agir('alvo', u); td.trocarAlvo(u); depois(); };
    const vender = (u) => { agir('vender', u); td.vender(u); depois(); chave = ''; };
    /* ---------------- montagem ---------------- */
    const retrato = (d, cls = '') => el('img', { src: AWL.sprites.retratoURL(d, 32), class: 'px um-ret r-' + d.raridade + ' ' + cls });
    const chip = (txt, on, fn, titulo) => { const b = el('button', { class: 'um-chip' + (on ? ' on' : ''), title: titulo || '', onclick: (e) => { e.stopPropagation(); AWL.som('clique'); fn(b); } }, txt); return b; };
    const mini = (txt, fn, cls = '', titulo = '') => el('button', { class: 'btn peq um-b ' + cls, title: titulo, onclick: (e) => { e.stopPropagation(); AWL.som('clique'); fn(); } }, txt);

    /** CELULAR: um botão "⚙ Auto" que abre as automações enfileiradas na vertical */
    const menusAbertos = new Set();
    function menuAuto(chaveMenu, itens, titulo) {
      const ligado = () => itens.some((it) => it.on());
      const lista = el('div', { class: 'um-auto-lista' });
      const bt = el('button', { class: 'btn peq um-b um-auto-bt', onclick: (e) => { e.stopPropagation(); AWL.som('clique'); menusAbertos.has(chaveMenu) ? menusAbertos.delete(chaveMenu) : menusAbertos.add(chaveMenu); sinc(); } });
      const linhas = itens.map((it) => { const b = el('button', { class: 'um-chip um-auto-op', onclick: (e) => { e.stopPropagation(); AWL.som('clique'); it.fn(); sinc(); } }); b._it = it; return b; });
      lista.append(...linhas);
      function sinc() {
        const ab = menusAbertos.has(chaveMenu);
        bt.textContent = '⚙ ' + titulo + (ligado() ? ' ●' : '') + (ab ? ' ▴' : ' ▾');
        bt.classList.toggle('verde', ligado());
        lista.style.display = ab ? '' : 'none';
        for (const b of linhas) { const on = b._it.on(); b.textContent = b._it.txt + ': ' + (on ? 'SIM' : 'NÃO'); b.classList.toggle('on', on); }
      }
      sinc();
      return { bt, lista, sinc };
    }
    const cel = () => AWL.modoUI !== 'pc';

    /** um card por unidade colocada (na ordem em que foram colocadas: a 1ª fica em cima) */
    function linhaUnidade(u, i) {
      const d = u.d, farm = u.a.farm;
      const r = { u };
      r.upg = el('span'); r.dano = el('span', { class: farm ? 'ouro-t' : '' }); r.esp = el('span');
      r.bUp = mini('▲', () => upgrade(u), 'verde', 'Upgrade');
      r.bEsp = mini(el('span', { class: 'um-ic' }, '★'), () => especial(u), 'azul', 'Usar especial');
      r.bAlvo = farm ? null : mini('', () => alvo(u), '', 'Mudar alvo');
      r.tUp = chip('Auto ▲', u.autoUp, (b) => { u.autoUp = !u.autoUp; b.classList.toggle('on', u.autoUp); }, 'Auto Upgrade: evolui sozinha quando tiver ¥');
      r.tEsp = chip('Auto ★', u.autoEsp, (b) => { u.autoEsp = !u.autoEsp; b.classList.toggle('on', u.autoEsp); }, 'Auto Habilidade: usa o especial sozinha quando estiver pronto');
      const linha = el('div', { class: 'um-uni' },
        el('div', { class: 'um-l1' }, el('b', { class: 'um-num' }, (i + 1) + '.'), retrato(d),
          el('div', { class: 'um-info' }, el('b', { class: 't-' + d.raridade }, d.nome), r.upg, r.dano, r.esp)),
        el('div', { class: 'um-l2' }, r.bUp, r.bEsp, r.bAlvo,
          mini(el('span', { class: 'um-ic' }, '⌖'), () => { td.focar(u); td.sel = u; depois(); if (AWL.modoUI !== 'pc') fechar(); }, '', 'Mostrar no mapa'),
          mini('Vender', () => vender(u), 'perigo', 'Vender +¥')),
        cel() ? null : el('div', { class: 'um-l2' }, r.tUp, r.tEsp));
      if (cel()) {
        const m = menuAuto(u.uid, [
          { txt: 'Auto Upgrade', on: () => !!u.autoUp, fn: () => { u.autoUp = !u.autoUp; } },
          { txt: 'Auto Habilidade', on: () => !!u.autoEsp, fn: () => { u.autoEsp = !u.autoEsp; } }], 'Auto');
        linha.children[1].append(m.bt); linha.append(m.lista);
      }
      refs.push(r);
      // Sung Warlord: as 4 sombras (Igris, Tank, Tusk, Beru) e o dano de cada uma
      if (d.id === AWL.ORBE.warlord) {
        const sbs = el('div', { class: 'um-sombras' });
        AWL.ORDEM_SOMBRAS.forEach((k, j) => {
          const v = td.sombrasDe(u).find((x) => x.sombra === k), sd = AWL.personagens.porId('sombra_' + k);
          const t = el('small');
          refs.push({ sombra: v, txt: t, k, j });
          sbs.append(el('div', { class: 'um-sb' + (v ? ' on' : '') }, el('img', { src: AWL.sprites.retratoURL(sd, 32), class: 'px' }), el('span', null, AWL.SOMBRAS_SUNG[k].nome), t));
        });
        linha.append(sbs);
      }
      if (AWL.SUNGS.includes(d.id)) { const t = el('small', { class: 'um-exercito' }); refs.push({ exercito: t }); linha.append(t); }
      return linha;
    }
    /** liga/desliga em todas as unidades em campo */
    const todas = (campo) => {
      const l = td.unidades.filter((u) => !u.sombra); if (!l.length) return;
      const liga = !l.every((u) => u[campo]);
      for (const u of l) u[campo] = liga;
      UI.aviso((campo === 'autoUp' ? 'Auto Upgrade' : 'Auto Habilidade') + (liga ? ' ligado' : ' desligado') + ' em todas', liga ? '#69f0ae' : '#ffd54f');
      chave = '';
    };

    const lista = el('div', { class: 'um-lista' });
    const bModo = el('button', { class: 'btn peq', onclick: () => { AWL.som('clique'); modo = modo === 'grupos' ? 'ranking' : 'grupos'; bModo.textContent = modo === 'grupos' ? 'Ranking' : 'Unidades'; chave = ''; } }, 'Ranking');
    const txtVazio = el('p', { class: 'fraco um-vazio' }, 'Nenhuma unidade em campo. Coloque personagens pela barra de baixo.');
    const rodape = el('div', { class: 'fraco um-dica' });
    raiz.append(
      el('div', { class: 'um-topo' }, el('b', null, 'UNIT MANAGER'), bModo, el('button', { class: 'btn peq fechar', title: 'Fechar (Tab)', onclick: () => { AWL.som('clique'); fechar(); } }, '✖')),
      lista, rodape);

    function montar() {
      refs = []; lista.innerHTML = '';
      if (modo === 'ranking') { lista.append(ranking()); rodape.textContent = 'Toque numa unidade para vê-la no mapa'; return; }
      const us = td.unidades.filter((u) => !u.sombra); // já estão na ordem de colocação
      if (!us.length) { lista.append(txtVazio); rodape.textContent = ''; return; }
      if (cel()) {
        const m = menuAuto('todas', [
          { txt: 'Auto Upgrade em todas', on: () => us.every((u) => u.autoUp), fn: () => todas('autoUp') },
          { txt: 'Auto Habilidade em todas', on: () => us.every((u) => u.autoEsp), fn: () => todas('autoEsp') }], 'Automação (todas)');
        lista.append(el('div', { class: 'um-todas col', style: 'gap:3px' }, m.bt, m.lista));
      } else lista.append(el('div', { class: 'um-l2 um-todas' },
        chip('Auto ▲ todas', us.every((u) => u.autoUp), () => todas('autoUp'), 'Auto Upgrade em todas as unidades'),
        chip('Auto ★ todas', us.every((u) => u.autoEsp), () => todas('autoEsp'), 'Auto Habilidade em todas as unidades')));
      us.forEach((u, i) => lista.append(linhaUnidade(u, i)));
      rodape.textContent = 'Auto Upgrade segue a ordem da lista (de cima para baixo)';
      atualizarTextos();
    }
    function atualizarTextos() {
      const set = (n, t) => { if (n && n.textContent !== t) n.textContent = t; };
      for (const r of refs) {
        if (r.u) {
          const u = r.u, c = td.custoEvo(u);
          set(r.upg, 'Upg ' + u.evo + '/' + u.d.evolucoes.length + (c == null ? ' MÁX' : ' • ¥' + fmt(c)));
          set(r.dano, u.a.farm ? '+' + fmt(u.renda) + '¥ gerado' : 'Dano ' + fmt(u.danoTot));
          set(r.esp, u.espCd <= 0 ? '★ ' + u.d.especial.nome + ' pronto' : '★ ' + Math.ceil(u.espCd) + 's');
          r.esp.className = u.espCd <= 0 ? 'azul-t' : 'fraco';
          set(r.bUp, c == null ? 'MÁX' : '▲ ¥' + fmt(c));
          r.bUp.disabled = c == null || td.yen < c;
          r.bEsp.disabled = u.espCd > 0;
          if (r.bAlvo) set(r.bAlvo, AWL.td.NOME_ALVO[u.alvo]);
        } else if (r.txt) {
          set(r.txt, r.sombra ? fmt(r.sombra.danoTot) : 'Upg ' + (r.j + 1));
        } else if (r.exercito) set(r.exercito, '◆ Soldados das sombras: ' + td.aliados.length + '/' + AWL.EXERCITO.max);
      }
    }
    function chaveAtual() {
      let k = modo + '|' + td.unidades.length;
      for (const u of td.unidades) k += '|' + u.uid;
      if (modo === 'ranking') k += '|' + Math.floor(td.t / 60);
      return k;
    }

    function abrir() { aberto = true; raiz.classList.add('on'); chave = ''; if (AWL.modoUI === 'pc') { S().opcoes.umAberto = true; } if (op.mudou) op.mudou(true); atualizar(); }
    function fechar() { aberto = false; raiz.classList.remove('on'); if (AWL.modoUI === 'pc') S().opcoes.umAberto = false; if (op.mudou) op.mudou(false); }
    function atualizar() {
      if (!aberto || arrastando) return;
      const k = chaveAtual();
      if (k !== chave) { chave = k; montar(); } else atualizarTextos();
    }
    if (AWL.modoUI === 'pc' && S().opcoes.umAberto) setTimeout(abrir, 0);
    return { raiz, abrir, fechar, alternar: () => (aberto ? fechar() : abrir()), atualizar, aberto: () => aberto };
  };
})();
