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
    const chip = (txt, on, fn, titulo, cls = '') => { const b = el('button', { class: 'um-chip ' + cls + (on ? ' on' : ''), title: titulo || '', onclick: (e) => { e.stopPropagation(); AWL.som('clique'); fn(b); } }, txt); return b; };
    const mini = (txt, fn, cls = '', titulo = '') => el('button', { class: 'btn peq um-b ' + cls, title: titulo, onclick: (e) => { e.stopPropagation(); AWL.som('clique'); fn(); } }, txt);
    const focar = (u) => { AWL.som('clique'); td.focar(u); td.sel = u; depois(); if (AWL.modoUI !== 'pc') fechar(); };
    const nAlvo = (u) => AWL.td.NOME_ALVO[u.alvo];

    /* dica (PC): passa o mouse no card e vê Dano / Alcance / SPA / Abates */
    const tip = el('div', { class: 'um-tip' });
    function mostrarTip(u, card) {
      if (AWL.modoUI !== 'pc') return;
      const r = card.getBoundingClientRect(), rr = raiz.getBoundingClientRect();
      tip.innerHTML = '';
      tip.append(el('b', { class: 't-' + u.d.raridade }, u.d.nome), el('small', { class: 'fraco' }, (AWL.RARIDADES[u.d.raridade] || {}).nome || ''),
        el('span', null, '⚔ ' + (u.a.farm ? '+' + fmt(u.a.renda) + '¥/wave' : fmt(u.a.dano) + ' Dano')),
        el('span', null, '◎ ' + (u.a.alcance || 0).toFixed(1) + ' Alcance'),
        el('span', null, '⏱ ' + (u.a.recarga || 0).toFixed(2) + ' SPA'),
        el('span', { class: 'fraco' }, (u.abates || 0) + ' abates • ' + fmt(u.danoTot) + ' dano'));
      tip.style.top = Math.max(0, r.top - rr.top) + 'px'; tip.classList.add('on');
    }
    const esconderTip = () => tip.classList.remove('on');

    /** card de retrato: borda da raridade, Upg no canto, nome embaixo */
    function cardRet(u) {
      const c = el('div', { class: 'um-card r-' + u.d.raridade, title: 'Mostrar no mapa', onclick: (e) => { e.stopPropagation(); focar(u); }, onmouseenter: () => mostrarTip(u, c), onmouseleave: esconderTip },
        el('img', { src: AWL.sprites.retratoURL(u.d, 48), class: 'px' }), el('i', { class: 'um-lv' }, 'Upg ' + u.evo), el('b', null, u.d.nome));
      return c;
    }
    /** barrinhas: um segmento por upgrade (verde = feito) */
    function pips(u) {
      const n = u.d.evolucoes.length, box = el('div', { class: 'um-pips' });
      for (let k = 0; k < n; k++) box.append(el('i', { class: k < u.evo ? 'on' : '' }));
      return box;
    }

    /** um card por unidade colocada (na ordem em que foram colocadas: a 1ª fica em cima) */
    function linhaUnidade(u, i) {
      const d = u.d, farm = u.a.farm, grade = layout === 'grade';
      const r = { u };
      r.card = cardRet(u);
      r.bUp = el('button', { class: 'um-up', title: 'Upgrade', onclick: (e) => { e.stopPropagation(); AWL.som('clique'); upgrade(u); } }, r.custo = el('b'), r.prox = el('small'));
      r.tUp = chip('⟳', u.autoUp, (b) => { const v = !u.autoUp; td.definir('autoUp', v, u); b.classList.toggle('on', v); }, 'Auto Upgrade: evolui sozinha quando tiver ¥', 'um-auto');
      r.bAlvo = farm ? el('span', { class: 'um-farm ouro-t' }, '¥') : mini('', () => alvo(u), 'azul um-alvo', 'Mudar alvo');
      r.bVfx = farm ? null : chip('VFX ✓', !u.semVfx, (b) => { u.semVfx = !u.semVfx; b.classList.toggle('on', !u.semVfx); b.textContent = u.semVfx ? 'VFX ✗' : 'VFX ✓'; }, 'Efeitos visuais dos ataques desta unidade', 'um-vfx');
      if (u.semVfx && r.bVfx) r.bVfx.textContent = 'VFX ✗';
      r.bVen = mini('🗑', () => vender(u), 'perigo um-ven', 'Vender +¥');
      r.bEsp = mini(el('span', { class: 'um-ic' }, '★'), () => especial(u), 'um-esp', 'Usar especial');
      r.tEsp = chip('Auto ★', u.autoEsp, (b) => { const v = !u.autoEsp; td.definir('autoEsp', v, u); b.classList.toggle('on', v); }, 'Auto Habilidade: usa o especial sozinha quando estiver pronto', 'um-autoesp');
      r.esp = el('span', { class: 'um-esptxt' });
      let linha;
      if (grade) {
        linha = el('div', { class: 'um-uni um-g' }, r.card,
          el('div', { class: 'um-gl' }, r.bUp, r.tUp), el('div', { class: 'um-gl' }, r.bAlvo, r.bVen));
      } else {
        linha = el('div', { class: 'um-uni um-l', onclick: () => focar(u) },
          el('div', { class: 'um-lin' }, r.card, r.bUp,
            el('div', { class: 'um-ac' }, r.tUp, r.bVfx || el('span'), r.bAlvo, r.bVen)),
          pips(u),
          el('div', { class: 'um-l2 um-espl' }, r.bEsp, r.esp, r.tEsp));
      }
      refs.push(r);
      // Sung Warlord: as 4 sombras (Igris, Tank, Tusk, Beru) e o dano de cada uma
      if (d.id === AWL.ORBE.warlord && !grade) {
        const sbs = el('div', { class: 'um-sombras' });
        AWL.ORDEM_SOMBRAS.forEach((k, j) => {
          const v = td.sombrasDe(u).find((x) => x.sombra === k), sd = AWL.personagens.porId('sombra_' + k);
          const t = el('small');
          refs.push({ sombra: v, txt: t, k, j });
          sbs.append(el('div', { class: 'um-sb' + (v ? ' on' : '') }, el('img', { src: AWL.sprites.retratoURL(sd, 32), class: 'px' }), el('span', null, AWL.SOMBRAS_SUNG[k].nome), t));
        });
        linha.append(sbs);
      }
      if (AWL.SUNGS.includes(d.id) && !grade) { const t = el('small', { class: 'um-exercito' }); refs.push({ exercito: t }); linha.append(t); }
      void i;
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
    /** muda o alvo de todas para o próximo modo (o da 1ª unidade decide) */
    const alvoTodas = () => {
      const l = td.minhas().filter((u) => !u.sombra && !u.a.farm); if (!l.length) return;
      const M = Object.keys(AWL.td.NOME_ALVO), novo = M[(M.indexOf(l[0].alvo) + 1) % M.length];
      for (const u of l) for (let k = 0; k < M.length && u.alvo !== novo; k++) alvo(u);
      UI.aviso('Alvo de todas: ' + AWL.td.NOME_ALVO[novo], '#4dd0ff'); chave = '';
    };
    const venderTodas = () => {
      const l = td.minhas().filter((u) => !u.sombra); if (!l.length) return;
      const tot = l.reduce((s, u) => s + td.valorVenda(u), 0);
      UI.confirmar('Vender todas?', 'Vende as ' + l.length + ' unidades em campo por +' + fmt(tot) + '¥.', () => { for (const u of l) if (td.unidades.includes(u)) vender(u); chave = ''; }, 'Vender todas', 'perigo');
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
    let layout = (S().opcoes && S().opcoes.umLayout) || 'lista';
    const bLista = el('button', { class: 'um-lay', title: 'Lista detalhada', onclick: () => trocarLayout('lista') }, '☰');
    const bGrade = el('button', { class: 'um-lay', title: 'Grade compacta', onclick: () => trocarLayout('grade') }, '▦');
    function trocarLayout(l) { AWL.som('clique'); layout = l; if (S().opcoes) S().opcoes.umLayout = l; bLista.classList.toggle('on', l === 'lista'); bGrade.classList.toggle('on', l === 'grade'); lista.classList.toggle('grade', l === 'grade'); chave = ''; }
    const bAutoT = el('button', { class: 'um-topb cinza', title: 'Auto Upgrade em todas as unidades', onclick: () => { AWL.som('clique'); todas('autoUp'); } }, 'Auto Upgrade');
    const bAlvoT = el('button', { class: 'um-topb azul', title: 'Muda o alvo de todas as unidades', onclick: () => { AWL.som('clique'); alvoTodas(); } }, 'Alvo de todas');
    const bEspT = chip('Auto ★ todas', false, () => todas('autoEsp'), 'Auto Habilidade em todas as unidades');
    const txtVazio = el('p', { class: 'fraco um-vazio' }, 'Nenhuma unidade em campo. Coloque personagens pela barra de baixo.');
    const rodape = el('div', { class: 'fraco um-dica' });
    raiz.append(
      el('div', { class: 'um-topo' }, el('div', { class: 'um-tit' }, el('b', null, 'UNIT MANAGER'), el('small', null, 'Toque para ver no mapa')), bModo, el('button', { class: 'btn peq fechar', title: 'Fechar (Tab)', onclick: () => { AWL.som('clique'); fechar(); } }, '✖')),
      el('div', { class: 'um-barra-top' }, bLista, bGrade, bAutoT, bAlvoT),
      el('div', { class: 'um-barra-top um-b2' }, bEspT),
      lista, rodape,
      el('div', { class: 'um-rodape' }, el('button', { class: 'um-topb cinza', onclick: () => { AWL.som('clique'); fechar(); } }, 'Fechar'), el('button', { class: 'um-topb vermelho', onclick: () => { AWL.som('clique'); venderTodas(); } }, 'Vender todas')),
      tip);
    trocarLayout(layout);

    function montar() {
      refs = []; lista.innerHTML = ''; esconderTip();
      if (modo === 'ranking') { lista.classList.remove('grade'); lista.append(ranking()); rodape.textContent = 'Toque numa unidade para vê-la no mapa'; return; }
      lista.classList.toggle('grade', layout === 'grade');
      const us = td.minhas().filter((u) => !u.sombra); // já estão na ordem de colocação
      bAutoT.classList.toggle('verde', us.length > 0 && us.every((u) => u.autoUp)); bAutoT.classList.toggle('cinza', !(us.length > 0 && us.every((u) => u.autoUp)));
      bEspT.classList.toggle('on', us.length > 0 && us.every((u) => u.autoEsp));
      if (!us.length) { lista.append(txtVazio); rodape.textContent = ''; return; }
      us.forEach((u, i) => lista.append(linhaUnidade(u, i)));
      rodape.textContent = 'Auto Upgrade segue a ordem da lista (de cima para baixo)';
      atualizarTextos();
    }
    function atualizarTextos() {
      const set = (n, t) => { if (n && n.textContent !== t) n.textContent = t; };
      for (const r of refs) {
        if (r.u) {
          const u = r.u, c = td.custoEvo(u), n = u.d.evolucoes.length;
          if (layout === 'grade') { set(r.custo, c == null ? 'MÁX' : '▲ ' + u.evo + '/' + n); set(r.prox, c == null ? '' : '¥' + fmt(c)); }
          else { set(r.custo, c == null ? 'MÁX' : '▲ ¥' + fmt(c)); set(r.prox, c == null ? 'Upgrade ' + n + '/' + n : 'Upgrade ' + (u.evo + 1)); }
          r.bUp.disabled = c == null || td.yen < c;
          r.bUp.classList.toggle('max', c == null);
          if (r.esp) { set(r.esp, u.espCd <= 0 ? '★ ' + u.d.especial.nome : '★ ' + Math.ceil(u.espCd) + 's'); r.esp.className = 'um-esptxt ' + (u.espCd <= 0 ? 'azul-t' : 'fraco'); }
          r.bEsp.disabled = u.espCd > 0;
          if (r.bAlvo && !u.a.farm) set(r.bAlvo, nAlvo(u));
          const lv = r.card.querySelector('.um-lv'); if (lv) set(lv, 'Upg ' + u.evo);
        } else if (r.txt) {
          set(r.txt, r.sombra ? fmt(r.sombra.danoTot) : 'Upg ' + (r.j + 1));
        } else if (r.exercito) set(r.exercito, '◆ Soldados das sombras: ' + td.aliados.length + '/' + AWL.EXERCITO.max);
      }
    }
    function chaveAtual() {
      let k = modo + '|' + layout + '|' + td.minhas().length;
      for (const u of td.minhas()) k += '|' + u.uid + ':' + u.evo + (u.autoUp ? 'a' : '') + (u.autoEsp ? 'e' : '');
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
