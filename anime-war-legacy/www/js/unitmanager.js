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


    /** um card por unidade colocada (na ordem em que foram colocadas: a 1ª fica em cima) */
    function linhaUnidade(u, i) {
      const d = u.d, farm = u.a.farm;
      const r = { u };
      r.upg = el('span'); r.dano = el('span', { class: farm ? 'ouro-t' : '' }); r.esp = el('span');
      r.bUp = mini('▲', () => upgrade(u), 'verde', 'Upgrade');
      r.bEsp = mini(el('span', { class: 'um-ic' }, '★'), () => especial(u), 'azul', 'Usar especial');
      r.bAlvo = farm ? null : mini('', () => alvo(u), '', 'Mudar alvo');
      r.tUp = chip('Auto ▲', u.autoUp, (b) => { const v = !u.autoUp; td.definir('autoUp', v, u); b.classList.toggle('on', v); }, 'Auto Upgrade: evolui sozinha quando tiver ¥');
      r.tEsp = chip('Auto ★', u.autoEsp, (b) => { const v = !u.autoEsp; td.definir('autoEsp', v, u); b.classList.toggle('on', v); }, 'Auto Habilidade: usa o especial sozinha quando estiver pronto');
      const linha = el('div', { class: 'um-uni', title: 'Abrir o painel de upgrade desta unidade', onclick: () => { AWL.som('clique'); td.focar(u); td.sel = u; depois(); if (AWL.modoUI !== 'pc') fechar(); } },
        el('div', { class: 'um-l1' }, el('b', { class: 'um-num' }, (i + 1) + '.'), retrato(d),
          el('div', { class: 'um-info' }, el('b', { class: 't-' + d.raridade }, d.nome), r.upg, r.dano, r.esp)),
        el('div', { class: 'um-l2' }, r.bUp, r.bEsp, r.bAlvo,
          mini(el('span', { class: 'um-ic' }, '⌖'), () => { td.focar(u); td.sel = u; depois(); if (AWL.modoUI !== 'pc') fechar(); }, '', 'Mostrar no mapa'),
          mini('Vender', () => vender(u), 'perigo', 'Vender +¥')),
        el('div', { class: 'um-l2' }, r.tUp, r.tEsp));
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
      const l = td.minhas().filter((u) => !u.sombra); if (!l.length) return;
      const liga = !l.every((u) => u[campo]);
      for (const u of l) td.definir(campo, liga, u);
      UI.aviso((campo === 'autoUp' ? 'Auto Upgrade' : 'Auto Habilidade') + (liga ? ' ligado' : ' desligado') + ' em todas', liga ? '#69f0ae' : '#ffd54f');
      chave = '';
    };

    /** RANKING: dano causado por unidade (e ¥ gerado pelos farms) */
    function ranking() {
      const box = el('div', { class: 'um-rank' });
      const lutam = td.minhas().filter((u) => !u.a.farm).sort((a, b) => (b.danoTot || 0) - (a.danoTot || 0));
      const max = Math.max(1, ...lutam.map((u) => u.danoTot || 0)), soma = lutam.reduce((s, u) => s + (u.danoTot || 0), 0) || 1;
      if (!lutam.length) box.append(el('p', { class: 'fraco' }, 'Nenhuma unidade de ataque em campo.'));
      lutam.forEach((u, i) => {
        const barra = el('i', { style: 'width:' + Math.round((u.danoTot || 0) / max * 100) + '%;background:' + AWL.corRaridade(u.d.raridade) });
        box.append(el('div', { class: 'um-rk', onclick: () => { td.focar(u); td.sel = u; depois(); } },
          el('b', null, (i + 1) + '.'), retrato(u.d),
          el('div', { class: 'um-info' }, el('span', { class: u.sombra ? '' : 't-' + u.d.raridade }, u.d.nome + (u.sombra ? '' : ' Upg ' + u.evo)),
            el('div', { class: 'um-barra' }, barra), el('small', null, fmt(u.danoTot) + ' (' + Math.round((u.danoTot || 0) / soma * 100) + '%)'))));
      });
      const farms = td.minhas().filter((u) => u.a.farm);
      if (farms.length) {
        box.append(el('div', { class: 'um-sub' }, 'Farms — ¥ gerado'));
        farms.sort((a, b) => b.renda - a.renda).forEach((u) => box.append(el('div', { class: 'um-rk', onclick: () => { td.focar(u); td.sel = u; depois(); } },
          retrato(u.d), el('div', { class: 'um-info' }, el('span', { class: 't-' + u.d.raridade }, u.d.nome + ' Upg ' + u.evo), el('small', { class: 'ouro-t' }, '+' + fmt(u.renda) + '¥ (+' + u.a.renda + '/wave)')))));
      }
      return box;
    }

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
      const us = td.minhas().filter((u) => !u.sombra); // já estão na ordem de colocação
      if (!us.length) { lista.append(txtVazio); rodape.textContent = ''; return; }
      lista.append(el('div', { class: 'um-l2 um-todas' },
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
      let k = modo + '|' + td.minhas().length;
      for (const u of td.minhas()) k += '|' + u.uid;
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
