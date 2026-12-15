/* =====================================================================
 * UNIT MANAGER — painel da partida com todas as unidades em campo.
 * PC: painel na direita (pode ficar aberto, tecla Tab). Celular: gaveta de baixo (meia tela).
 * Agrupa por personagem (ex.: "Goku ×3"), mostra Upg, dano causado, próximo upgrade e recarga
 * do especial; ações por unidade e em grupo; Auto Upgrade (com prioridade arrastável) e Auto Especial.
 * ===================================================================== */
(function () {
  const AWL = window.AWL, U = AWL.util, el = U.el, UI = AWL.ui;
  const S = () => AWL.save.dados;
  const fmt = (v) => U.fmt(Math.round(v || 0));

  /** td: a partida; op.agir(tipo, u, extra) é chamado ANTES de cada ação do jogador (macro grava / pausa) */
  AWL.unitManager = function (td, op = {}) {
    const raiz = el('div', { class: 'um' });
    let aberto = false, modo = 'grupos', chave = '', refs = [], arrastando = false;
    const abertos = new Set();
    td.prioridade = (S().opcoes.umPrioridade || []).slice();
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
    const copias = (id) => td.unidades.filter((u) => !u.sombra && u.d.id === id);
    const upgradeTodos = (id) => {
      let n = 0;
      for (;;) {
        const fila = copias(id).filter((u) => td.custoEvo(u) != null).sort((a, b) => td.custoEvo(a) - td.custoEvo(b));
        if (!fila.length || td.yen < td.custoEvo(fila[0])) break;
        agir('upgrade', fila[0]); td.evoluir(fila[0]); n++;
      }
      if (!n) { AWL.som('erro'); UI.aviso(copias(id).every((u) => td.custoEvo(u) == null) ? 'Todas no upgrade máximo' : '¥ insuficiente', '#ff5252'); }
      depois();
    };
    const venderTodas = (id) => {
      const lista = copias(id); if (!lista.length) return;
      const total = lista.reduce((s, u) => s + td.valorVenda(u), 0);
      UI.confirmar('Vender todas', 'Vender as ' + lista.length + ' cópias de ' + lista[0].d.nome + ' por +' + fmt(total) + '¥?', () => {
        for (const u of copias(id)) { agir('vender', u); td.vender(u); }
        depois(); chave = '';
      }, 'Vender', 'perigo');
    };
    const alternarGrupo = (id, campo) => {
      const l = copias(id), liga = !l.every((u) => u[campo]);
      for (const u of l) u[campo] = liga;
      UI.aviso((campo === 'autoUp' ? 'Auto Upgrade ' : 'Auto Especial ') + (liga ? 'ligado' : 'desligado') + ' — ' + l[0].d.nome, liga ? '#69f0ae' : '#ffd54f');
    };

    /* ---------------- montagem ---------------- */
    const retrato = (d, cls = '') => el('img', { src: AWL.sprites.retratoURL(d, 32), class: 'px um-ret r-' + d.raridade + ' ' + cls });
    const chip = (txt, on, fn, titulo) => { const b = el('button', { class: 'um-chip' + (on ? ' on' : ''), title: titulo || '', onclick: (e) => { e.stopPropagation(); AWL.som('clique'); fn(b); } }, txt); return b; };
    const mini = (txt, fn, cls = '', titulo = '') => el('button', { class: 'btn peq um-b ' + cls, title: titulo, onclick: (e) => { e.stopPropagation(); AWL.som('clique'); fn(); } }, txt);

    function linhaUnidade(u, i) {
      const d = u.d, farm = u.a.farm;
      const r = { u };
      r.upg = el('span'); r.dano = el('span', { class: farm ? 'ouro-t' : '' }); r.esp = el('span');
      r.bUp = mini('▲', () => upgrade(u), 'verde', 'Upgrade');
      r.bEsp = mini(el('span', { class: 'um-ic' }, '★'), () => especial(u), 'azul', 'Usar especial');
      r.bAlvo = farm ? null : mini('', () => alvo(u), '', 'Mudar alvo');
      r.tUp = chip('Auto ▲', u.autoUp, (b) => { u.autoUp = !u.autoUp; b.classList.toggle('on', u.autoUp); }, 'Auto Upgrade: evolui sozinha quando tiver ¥');
      r.tEsp = farm ? null : chip('Auto ★', u.autoEsp, (b) => { u.autoEsp = !u.autoEsp; b.classList.toggle('on', u.autoEsp); }, 'Auto Especial: usa o especial quando estiver pronto');
      const linha = el('div', { class: 'um-uni' },
        el('div', { class: 'um-l1' }, retrato(d), el('b', { class: 'um-num' }, '#' + (i + 1)),
          el('div', { class: 'um-info' }, r.upg, r.dano, farm ? null : r.esp)),
        el('div', { class: 'um-l2' }, r.bUp, farm ? null : r.bEsp, r.bAlvo,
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

    function grupo(id, lista) {
      const d = lista[0].d, farm = lista[0].a.farm, exp = abertos.has(id);
      const r = { grupo: id, lista };
      r.total = el('span', { class: farm ? 'ouro-t' : '' });
      r.bTodos = mini('', () => upgradeTodos(id), 'verde', 'Upgrade em todas as cópias');
      const ligadoUp = lista.every((u) => u.autoUp), ligadoEsp = lista.every((u) => u.autoEsp);
      const alca = el('span', { class: 'um-alca', title: 'Arraste para mudar a prioridade do Auto Upgrade' }, '☰');
      const cab = el('div', { class: 'um-cab', onclick: () => { AWL.som('clique'); exp ? abertos.delete(id) : abertos.add(id); chave = ''; } },
        alca, retrato(d),
        el('div', { class: 'um-info' }, el('b', { class: 't-' + d.raridade }, d.nome + ' ×' + lista.length), r.total),
        el('span', { class: 'um-seta' }, exp ? '▾' : '▸'));
      const caixa = el('div', { class: 'um-grupo' + (exp ? ' aberto' : ''), 'data-id': id }, cab,
        el('div', { class: 'um-l2' }, r.bTodos,
          chip('Auto ▲', ligadoUp, (b) => { alternarGrupo(id, 'autoUp'); b.classList.toggle('on', lista.every((u) => u.autoUp)); chave = ''; }, 'Auto Upgrade em todas as cópias'),
          farm ? null : chip('Auto ★', ligadoEsp, (b) => { alternarGrupo(id, 'autoEsp'); b.classList.toggle('on', lista.every((u) => u.autoEsp)); chave = ''; }, 'Auto Especial em todas as cópias')));
      refs.push(r);
      if (exp) {
        lista.forEach((u, i) => caixa.append(linhaUnidade(u, i)));
        caixa.append(el('div', { class: 'um-l2' }, mini('Vender todas', () => venderTodas(id), 'perigo')));
      }
      arrastavel(alca, caixa);
      return caixa;
    }

    /** prioridade do Auto Upgrade: arrastar o ☰ do grupo para cima/baixo (mouse ou dedo) */
    function arrastavel(alca, caixa) {
      alca.addEventListener('click', (e) => e.stopPropagation());
      alca.addEventListener('pointerdown', (e) => {
        e.preventDefault(); e.stopPropagation(); arrastando = true;
        try { alca.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
        caixa.classList.add('arrastando');
        const mover = (ev) => {
          const irmaos = [...lista.querySelectorAll('.um-grupo')].filter((g) => g !== caixa);
          const alvoG = irmaos.find((g) => { const rr = g.getBoundingClientRect(); return ev.clientY < rr.top + rr.height / 2; });
          if (alvoG) { if (caixa.nextSibling !== alvoG) lista.insertBefore(caixa, alvoG); } else if (lista.lastChild !== caixa) lista.append(caixa);
        };
        const fim = () => {
          alca.removeEventListener('pointermove', mover); alca.removeEventListener('pointerup', fim); alca.removeEventListener('pointercancel', fim);
          caixa.classList.remove('arrastando'); arrastando = false;
          td.prioridade = [...lista.querySelectorAll('.um-grupo')].map((g) => g.dataset.id);
          S().opcoes.umPrioridade = td.prioridade.slice(); AWL.save.salvar();
          chave = '';
        };
        alca.addEventListener('pointermove', mover); alca.addEventListener('pointerup', fim); alca.addEventListener('pointercancel', fim);
      });
    }

    function ranking() {
      const box = el('div', { class: 'um-rank' });
      const lutam = td.unidades.filter((u) => !u.a.farm).sort((a, b) => (b.danoTot || 0) - (a.danoTot || 0));
      const max = Math.max(1, ...lutam.map((u) => u.danoTot || 0)), soma = lutam.reduce((s, u) => s + (u.danoTot || 0), 0) || 1;
      if (!lutam.length) box.append(el('p', { class: 'fraco' }, 'Nenhuma unidade de ataque em campo.'));
      lutam.forEach((u, i) => {
        const barra = el('i', { style: 'width:' + Math.round((u.danoTot || 0) / max * 100) + '%;background:' + AWL.corRaridade(u.d.raridade) });
        box.append(el('div', { class: 'um-rk', onclick: () => { td.focar(u); td.sel = u; depois(); } },
          el('b', null, (i + 1) + '.'), retrato(u.d),
          el('div', { class: 'um-info' }, el('span', { class: u.sombra ? '' : 't-' + u.d.raridade }, u.d.nome + (u.sombra ? '' : ' Upg ' + u.evo)),
            el('div', { class: 'um-barra' }, barra), el('small', null, fmt(u.danoTot) + ' (' + Math.round((u.danoTot || 0) / soma * 100) + '%)'))));
      });
      const farms = td.unidades.filter((u) => u.a.farm);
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
      const grupos = new Map();
      for (const u of td.unidades) if (!u.sombra) { if (!grupos.has(u.d.id)) grupos.set(u.d.id, []); grupos.get(u.d.id).push(u); }
      if (!grupos.size) lista.append(txtVazio);
      for (const id of td.ordemPrioridade()) if (grupos.has(id)) lista.append(grupo(id, grupos.get(id)));
      rodape.textContent = grupos.size > 1 ? 'Auto Upgrade segue a ordem da lista (arraste o ☰)' : '';
      atualizarTextos();
    }
    function atualizarTextos() {
      const set = (n, t) => { if (n && n.textContent !== t) n.textContent = t; };
      for (const r of refs) {
        if (r.grupo) {
          const farm = r.lista[0].a.farm;
          set(r.total, farm ? '+' + fmt(r.lista.reduce((s, u) => s + u.renda, 0)) + '¥ gerado' : 'Dano ' + fmt(r.lista.reduce((s, u) => s + (u.danoTot || 0), 0)));
          const custos = r.lista.map((u) => td.custoEvo(u)).filter((c) => c != null);
          set(r.bTodos, custos.length ? '▲ Todos ¥' + fmt(Math.min(...custos)) : 'Todos MÁX');
          r.bTodos.disabled = !custos.length || td.yen < Math.min(...custos);
        } else if (r.u) {
          const u = r.u, c = td.custoEvo(u);
          set(r.upg, 'Upg ' + u.evo + '/' + u.d.evolucoes.length + (c == null ? ' MÁX' : ' • ¥' + fmt(c)));
          set(r.dano, u.a.farm ? '+' + fmt(u.renda) + '¥ gerado' : 'Dano ' + fmt(u.danoTot));
          if (!u.a.farm) set(r.esp, u.espCd <= 0 ? '★ ' + u.d.especial.nome + ' pronto' : '★ ' + Math.ceil(u.espCd) + 's');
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
      let k = modo + '|' + td.unidades.length + '|' + [...abertos].join(',');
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
