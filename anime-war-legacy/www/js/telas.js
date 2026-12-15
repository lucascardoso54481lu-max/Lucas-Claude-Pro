'use strict';
/* =====================================================================
 * telas.js — todas as telas do jogo:
 * menu, modo história, luta (pausa e resultado), equipe, inventário
 * (personagens e itens), FEED, FUSE, traits, loja, missões e opções.
 * O summon e a introdução ficam em cenas.js (são animadas no canvas).
 * ===================================================================== */
(function (AWL) {
  const U = AWL.util, el = U.el, UI = AWL.ui, P = AWL.prog;
  const S = () => AWL.save.dados;
  const ord = (r) => AWL.RARIDADES[r].ordem;

  const T = AWL.telas = {
    /* =================== MENU =================== */
    menu() {
      AWL.cena = null;
      P.arrumarEquipe(true);
      const prontas = P.missoesProntas();
      const eq = P.equipe();
      const item = (ic, txt, acao, classe = '', selo) => {
        const b = UI.btn('', acao, classe);
        b.append(el('span', { class: 'ic' }, ic), el('span', null, txt));
        if (selo) b.append(el('span', { class: 'selo' }, selo));
        return b;
      };
      const tela = el('div', { class: 'tela menu' },
        el('div', { class: 'topo' }, el('h2', null, ''), UI.moedas()),
        el('div', { class: 'conteudo' },
          el('div', { class: 'logo' }, el('h1', null, 'ANIME WAR'), el('h3', null, 'LEGACY')),
          el('div', { class: 'grade-menu' },
            item('⚔️', 'Modo História', () => T.historia(), 'grande'),
            item('✨', 'Summon', () => AWL.cenas.telaSummon(), 'grande'),
            item('🛡️', 'Equipe', () => T.equipe()),
            item('🎒', 'Inventário', () => T.inventario()),
            item('🛒', 'Loja', () => T.loja()),
            item('📜', 'Missões', () => T.missoes(), '', prontas ? String(prontas) : null),
            item('🥋', 'Treino', () => T.treino()),
            item('⚙️', 'Opções', () => T.opcoes())),
          el('div', { class: 'equipe-mini' }, el('span', { class: 'fraco' }, 'Equipe:'),
            eq.length ? eq.map((i) => { const c = UI.carta(i, { aoClicar: () => T.equipe() }); c.style.width = '58px'; return c; }) : el('span', { class: 'fraco' }, 'vazia — faça um summon!')),
          el('div', { class: 'rodape' }, 'versão ' + AWL.VERSAO)));
      UI.mostrar('menu', tela, null);
    },

    /* =================== MODO HISTÓRIA =================== */
    historia() {
      AWL.cena = null;
      const fases = el('div', { class: 'fases' });
      AWL.FASES.forEach((f, fi) => {
        const lib = P.faseLiberada(fi), info = P.faseInfo(f.id);
        const cen = document.createElement('canvas'); cen.width = 160; cen.height = 54; cen.className = 'cen';
        const cp = AWL.cenarios.preparar(f.cenario); const cx = cen.getContext('2d');
        cx.drawImage(cp.fundo, -40, -90); cx.drawImage(cp.chao, -120, -120);
        const box = el('div', { class: 'fase' + (lib ? '' : ' bloq'), style: 'border-color:' + AWL.ANIMES[f.anime].cor },
          el('h4', null, (fi + 1) + '. ' + f.nome), el('div', { class: 'fraco', style: 'font-size:7px' }, AWL.ANIMES[f.anime].nome + (info.vezes ? ' • concluída ' + info.vezes + 'x' : '')), cen);
        f.atos.forEach(([id, nv], ai) => {
          const d = AWL.personagens.porId(id), ok = P.atoLiberado(fi, ai), feito = ai < info.atos;
          box.append(el('div', {
            class: 'ato' + (feito ? ' feito' : '') + (ok ? '' : ' trava') + (ai === 4 ? ' chefe' : ''),
            onclick: () => { if (!ok) { AWL.som('erro'); return; } AWL.som('clique'); T.preLuta(fi, ai); },
          }, el('img', { src: AWL.sprites.retratoURL(d, 32) }),
          el('div', null, el('div', null, (ai === 4 ? 'CHEFE: ' : 'Ato ' + (ai + 1) + ': ')), el('div', { class: 't-' + d.raridade }, ok ? d.nome + ' LV' + nv : '???'))));
        });
        fases.append(box);
      });
      UI.mostrar('historia', UI.tela('Modo História', () => T.menu(), el('div', { class: 'conteudo' }, fases)), () => T.menu());
    },
    preLuta(fi, ai) {
      const f = AWL.FASES[fi], ini = P.inimigoDoAto(fi, ai), d = AWL.personagens.porId(ini.id);
      const eq = P.equipe();
      if (!eq.length) { UI.aviso('Monte sua equipe primeiro!'); return; }
      const at = AWL.personagens.atributos(ini.id, ini.nivel);
      UI.caixa((ai === 4 ? 'CHEFE — ' : 'Ato ' + (ai + 1) + ' — ') + f.nome,
        el('div', { class: 'col' },
          el('div', { class: 'linha', style: 'justify-content:center' }, eq.map((i) => { const c = UI.carta(i); c.style.width = '70px'; return c; }),
            el('b', { style: 'font-size:14px;margin:0 8px' }, 'VS'), (() => { const c = UI.carta(d); c.style.width = '80px'; return c; })()),
          el('p', null, el('span', { class: 't-' + d.raridade }, d.nome), ' LV' + ini.nivel + ' • Vida ' + U.fmt(at.vida * ini.multVida)),
          el('p', { class: 'fraco' }, 'Recompensa: comida e gemas' + (ai === 4 ? ' + ~5.000 de ouro e uma trait' : ''))),
        [{ txt: 'Voltar' }, { txt: 'Lutar!', classe: 'prim', acao: () => T.lutar({ fi, ai }) }]);
    },

    /* =================== LUTA =================== */
    /** começa uma luta. modo: { fi, ai } (história) ou { treino: [infos] } */
    lutar(modo) {
      const eq = P.equipe().map((i) => ({ id: i.id, nivel: i.nivel, trait: i.trait }));
      let inimigos, cenario, dif;
      if (modo.treino) { inimigos = modo.treino; cenario = modo.cenario || 'treino'; dif = modo.dif || 0.5; }
      else { const f = AWL.FASES[modo.fi]; inimigos = [P.inimigoDoAto(modo.fi, modo.ai)]; cenario = f.cenario; dif = AWL.dificuldade(modo.fi, modo.ai); }
      T._modo = modo;
      AWL.entrada.limpar();
      AWL.luta.iniciar({ equipeA: eq, equipeB: inimigos, cenario, ia: dif, aoTerminar: (r) => T.fimLuta(modo, r) });
      AWL.cena = AWL.luta;
      const controles = UI.controles();
      const pausa = el('button', { class: 'btn pausa-btn', onclick: () => T.pausar() }, 'II');
      const box = el('div', { class: 'sobre-canvas', style: 'pointer-events:none' }, controles);
      box.append(pausa); pausa.style.pointerEvents = 'auto';
      UI.mostrar('luta', box, () => T.pausar());
      // brilho no botão de especial quando a barra enche
      const espB = controles.querySelector('.esp');
      if (espB) AWL.luta.aoQuadro = () => espB.classList.toggle('cheio', AWL.luta.lut(0).energia >= 100);
      else AWL.luta.aoQuadro = null;
    },
    pausar() {
      const L = AWL.luta;
      if (!L.ativa || L.pausado) return;
      L.pausado = true; AWL.entrada.limpar();
      const caixa = UI.caixa('PAUSA', el('div', { class: 'col' },
        el('p', { class: 'fraco' }, 'Teclado: ←/→ andar (segure para trás para defender) • ↑ pular • J soco • K chute • L especial • Esc pausa'),
        el('p', { class: 'fraco' }, 'Controle: direcional • A soco • B chute • Y/RB especial • Start pausa')),
      [{ txt: 'Desistir', classe: 'perigo', acao: () => { L.encerrar(); AWL.cena = null; T.fimLuta(T._modo || {}, { venceu: false, desistiu: true, especiais: 0, perdidos: 3 }); } },
        { txt: 'Continuar', classe: 'prim', acao: () => { L.pausado = false; } }], false);
      T._pausa = caixa;
    },
    fimLuta(modo, r) {
      AWL.cena = AWL.luta; // a luta fica congelada no fundo
      if (r.especiais) P.evento('especial', r.especiais);
      let rec = null;
      if (r.venceu) {
        P.evento('vitoria');
        if (modo.fi != null) rec = P.vencerAto(modo.fi, modo.ai, r);
      }
      AWL.save.salvar();
      const lista = el('div', { class: 'recompensas' });
      if (rec) {
        if (rec.gemas) lista.append(el('div', { class: 'item' }, el('i', { class: 'ico-gema' }), el('div', { class: 'info gema-t' }, '+' + rec.gemas + ' gemas')));
        if (rec.ouro) lista.append(el('div', { class: 'item' }, el('i', { class: 'ico-ouro' }), el('div', { class: 'info ouro-t' }, '+' + U.fmt(rec.ouro) + ' ouro')));
        for (const k in rec.comidas) lista.append(el('div', { class: 'item' }, UI.iconeItem('comida', k), el('div', { class: 'info' }, rec.comidas[k] + 'x ' + AWL.COMIDAS[k].nome)));
        if (rec.trait) lista.append(el('div', { class: 'item' }, UI.iconeItem('trait', rec.trait), el('div', { class: 'info' }, 'Trait: ', el('span', { class: 't-' + AWL.TRAITS[rec.trait].raridade }, AWL.TRAITS[rec.trait].nome))));
      }
      const fim = modo.fi != null && modo.ai === 4 && r.venceu;
      const prox = modo.fi != null && r.venceu && modo.ai < 4 ? () => T.lutar({ fi: modo.fi, ai: modo.ai + 1 }) : null;
      const botoes = [];
      if (modo.fi != null) {
        botoes.push(UI.btn('Mapa', () => T.historia()));
        botoes.push(UI.btn(r.venceu ? 'Repetir' : 'Tentar de novo', () => T.lutar(modo), r.venceu ? '' : 'prim'));
        if (prox) botoes.push(UI.btn('Próximo ato ▶', prox, 'prim'));
        if (!r.venceu) botoes.push(UI.btn('Equipe', () => T.equipe()));
      } else {
        botoes.push(UI.btn('Menu', () => T.menu()));
        botoes.push(UI.btn('Lutar de novo', () => T.treino(), 'prim'));
      }
      const box = el('div', { class: 'fundo-modal' }, el('div', { class: 'modal' },
        el('h3', { class: r.venceu ? 'ouro-t' : 'verm-t', style: 'font-size:20px' }, r.desistiu ? 'DESISTIU' : r.venceu ? 'VITÓRIA!' : 'DERROTA'),
        fim ? el('p', { class: 'verde-t' }, 'Linha do tempo de ' + AWL.FASES[modo.fi].nome + ' restaurada!') : null,
        r.venceu && r.maiorCombo > 1 ? el('p', { class: 'fraco' }, 'Maior combo: ' + r.maiorCombo + ' hits • Especiais: ' + r.especiais) : null,
        rec && rec.primeira ? el('p', { class: 'verde-t' }, 'Primeira vitória: +50 gemas de bônus!') : null,
        lista, el('div', { class: 'botoes' }, botoes)));
      UI.mostrar('resultado', box, () => (modo.fi != null ? T.historia() : T.menu()));
    },
    treino() {
      const eq = P.equipe();
      if (!eq.length) { UI.aviso('Monte sua equipe primeiro!'); return; }
      const nv = Math.max(1, Math.round(eq.reduce((a, i) => a + i.nivel, 0) / eq.length));
      const ops = AWL.personagens.lista.filter((d) => d.raridade !== 'secreto');
      const inimigos = U.embaralhar(ops.slice()).slice(0, 3).map((d) => ({ id: d.id, nivel: nv }));
      const cen = U.escolher(['folha', 'grandline', 'soulsociety', 'namekusei', 'treino']);
      UI.caixa('Treino livre', el('div', { class: 'col' },
        el('p', { class: 'fraco' }, 'Luta 3 contra 3 contra uma equipe aleatória do seu nível. Conta para as missões, mas não dá itens.'),
        el('div', { class: 'linha', style: 'justify-content:center' }, inimigos.map((i) => { const c = UI.carta(AWL.personagens.porId(i.id)); c.style.width = '70px'; return c; }))),
      [{ txt: 'Voltar' }, { txt: 'Lutar!', classe: 'prim', acao: () => T.lutar({ treino: inimigos, cenario: cen, dif: 0.5 }) }]);
    },

    /* =================== EQUIPE =================== */
    equipe() {
      AWL.cena = null;
      const s = S();
      const slots = el('div', { class: 'linha', style: 'justify-content:center;margin-bottom:10px' });
      const desenhar = () => {
        slots.innerHTML = '';
        for (let i = 0; i < 3; i++) {
          const inst = P.inst(s.equipe[i]);
          if (inst) { const c = UI.carta(inst, { aoClicar: () => { s.equipe.splice(i, 1); AWL.save.salvar(); desenhar(); grade(); } }); c.style.width = '86px'; slots.append(c); }
          else slots.append(el('div', { class: 'carta', style: 'width:86px;height:112px;display:flex;align-items:center;justify-content:center;border-style:dashed' }, el('span', { class: 'fraco' }, (i + 1) + 'º')));
        }
      };
      const lista = el('div', { class: 'grade' });
      const grade = () => {
        lista.innerHTML = '';
        const col = s.colecao.slice().sort((a, b) => P.poder(b) - P.poder(a));
        if (!col.length) lista.append(el('div', { class: 'vazio' }, 'Sem personagens. Faça um summon!'));
        for (const inst of col) {
          const naEq = s.equipe.includes(inst.uid);
          const mesmo = !naEq && s.equipe.some((u) => P.inst(u) && P.inst(u).id === inst.id);
          lista.append(UI.carta(inst, { classe: naEq ? 'sel' : mesmo ? 'bloq' : '', aoClicar: () => {
            if (naEq) s.equipe = s.equipe.filter((u) => u !== inst.uid);
            else if (mesmo) { UI.aviso('Esse personagem já está na equipe'); return; }
            else if (s.equipe.length >= 3) { UI.aviso('A equipe tem 3 vagas — toque num membro para tirar'); return; }
            else s.equipe.push(inst.uid);
            AWL.save.salvar(); desenhar(); grade();
          } }));
        }
      };
      desenhar(); grade();
      const tela = UI.tela('Equipe', () => { P.arrumarEquipe(true); AWL.save.salvar(); T.menu(); },
        el('div', { class: 'conteudo' },
          el('p', { class: 'fraco', style: 'text-align:center;font-size:8px' }, 'A ordem é a ordem de entrada na luta. Toque para colocar ou tirar.'),
          slots, el('div', { class: 'linha', style: 'justify-content:center;margin-bottom:10px' }, UI.btn('Melhor equipe', () => { P.melhorEquipe(); desenhar(); grade(); }, 'azul')), lista));
      UI.mostrar('equipe', tela, () => T.menu());
    },

    /* =================== INVENTÁRIO =================== */
    inventario(aba = 'personagens', filtro = { anime: null, raridade: null, ordem: 'raridade' }) {
      AWL.cena = null;
      const conteudo = el('div', { class: 'conteudo' });
      const abas = el('div', { class: 'abas' },
        el('div', { class: 'aba' + (aba === 'personagens' ? ' on' : ''), onclick: () => T.inventario('personagens', filtro) }, 'Personagens (' + S().colecao.length + ')'),
        el('div', { class: 'aba' + (aba === 'itens' ? ' on' : ''), onclick: () => T.inventario('itens', filtro) }, 'Itens'));
      if (aba === 'personagens') {
        const f = el('div', { class: 'filtros' });
        const opt = (txt, on, acao) => f.append(UI.btn(txt, acao, on ? 'on' : ''));
        opt('Todos', !filtro.anime, () => T.inventario(aba, { ...filtro, anime: null }));
        for (const a in AWL.ANIMES) opt(AWL.ANIMES[a].nome, filtro.anime === a, () => T.inventario(aba, { ...filtro, anime: a }));
        f.append(el('span', { style: 'width:10px' }));
        opt('Toda raridade', !filtro.raridade, () => T.inventario(aba, { ...filtro, raridade: null }));
        for (const r of AWL.ORDEM_RARIDADE) opt(AWL.RARIDADES[r].nome, filtro.raridade === r, () => T.inventario(aba, { ...filtro, raridade: r }));
        f.append(el('span', { style: 'width:10px' }));
        opt('Ordem: ' + (filtro.ordem === 'raridade' ? 'raridade' : 'nível'), true, () => T.inventario(aba, { ...filtro, ordem: filtro.ordem === 'raridade' ? 'nivel' : 'raridade' }));
        const grade = el('div', { class: 'grade' });
        let col = S().colecao.filter((c) => { const d = P.dados(c); return (!filtro.anime || d.anime === filtro.anime) && (!filtro.raridade || d.raridade === filtro.raridade); });
        const ordR = (c) => ord(P.dados(c).raridade);
        col.sort(filtro.ordem === 'raridade' ? (a, b) => ordR(b) - ordR(a) || b.nivel - a.nivel : (a, b) => b.nivel - a.nivel || ordR(b) - ordR(a));
        if (!col.length) grade.append(el('div', { class: 'vazio' }, 'Nada por aqui.'));
        for (const c of col) grade.append(UI.carta(c, { aoClicar: () => T.personagem(c.uid, () => T.inventario(aba, filtro)) }));
        conteudo.append(f, grade);
      } else {
        conteudo.append(T.listaItens(() => T.inventario('itens', filtro)));
      }
      UI.mostrar('inventario', UI.tela('Inventário', () => T.menu(), abas, conteudo), () => T.menu());
    },
    listaItens(redesenhar) {
      const s = S(), box = el('div', { class: 'col' });
      const grupo = (titulo, itens) => { box.append(el('h4', { style: 'margin:6px 0 0;font-size:10px' }, titulo)); const l = el('div', { class: 'lista-itens' }); itens.forEach((i) => l.append(i)); if (!itens.length) l.append(el('div', { class: 'fraco' }, 'nenhum')); box.append(l); };
      grupo('Comidas (para Feed)', Object.keys(AWL.COMIDAS).filter((k) => s.itens.comidas[k]).map((k) =>
        el('div', { class: 'item' }, UI.iconeItem('comida', k), el('div', { class: 'info' }, el('span', { class: 't-' + AWL.COMIDAS[k].raridade }, AWL.COMIDAS[k].nome), el('small', null, '+' + U.fmt(AWL.COMIDAS[k].xp) + ' XP cada')), el('b', null, 'x' + s.itens.comidas[k]))));
      grupo('Traits', Object.keys(s.itens.traits).map((k) => {
        const t = AWL.TRAITS[k];
        return el('div', { class: 'item' }, UI.iconeItem('trait', k), el('div', { class: 'info' }, el('span', { class: 't-' + t.raridade }, t.nome), el('small', null, t.desc)), el('b', null, 'x' + s.itens.traits[k]));
      }));
      const sorte = P.sorteAtiva() ? el('div', { class: 'verde-t', style: 'font-size:8px' }, 'Sorte ativa: ' + (s.sorte.summons ? s.sorte.summons + ' summons ' : '') + (s.sorte.ate > Date.now() ? Math.ceil((s.sorte.ate - Date.now()) / 60000) + ' min' : '')) : null;
      grupo('Poções de sorte', Object.keys(AWL.POCOES).filter((k) => s.itens.pocoes[k]).map((k) =>
        el('div', { class: 'item' }, UI.iconeItem('pocao', k), el('div', { class: 'info' }, el('span', { class: 't-' + AWL.POCOES[k].raridade }, AWL.POCOES[k].nome), el('small', null, AWL.POCOES[k].desc)), el('b', null, 'x' + s.itens.pocoes[k]),
          UI.btn('Usar', () => { if (P.usarPocao(k)) { UI.aviso('Sorte ativada!', '#69f0ae'); redesenhar(); } }, 'peq verde'))));
      if (sorte) box.append(sorte);
      return box;
    },

    /* ---------- detalhe de um personagem ---------- */
    personagem(uid, voltar) {
      const inst = P.inst(uid);
      if (!inst) { voltar(); return; }
      const d = P.dados(inst), at = AWL.personagens.atributos(inst.id, inst.nivel, inst.trait), base = AWL.personagens.atributos(inst.id, inst.nivel, null);
      const img = AWL.sprites.retrato(d, 150); img.className = 'grande px'; img.style.borderColor = AWL.corRaridade(d.raridade);
      img.classList.add('r-' + d.raridade);
      const max = inst.nivel >= AWL.NIVEL_MAX, prox = AWL.xpParaSubir(inst.nivel);
      const t = inst.trait && AWL.TRAITS[inst.trait];
      const diff = (a, b) => (a > b ? el('span', { class: 'verde-t' }, ' +' + (a - b)) : '');
      const voltarAqui = () => T.personagem(uid, voltar);
      const tela = UI.tela(d.nome, voltar, el('div', { class: 'conteudo' },
        el('div', { class: 'detalhe' },
          el('div', { class: 'col' }, img,
            UI.btn(inst.fav ? '🔒 Favorito' : '🔓 Favoritar', () => { inst.fav = !inst.fav; AWL.save.salvar(); voltarAqui(); }, inst.fav ? 'azul peq' : 'peq')),
          el('div', { class: 'col' },
            el('div', null, UI.nomeRaridade(d.raridade), ' • ' + AWL.ANIMES[d.anime].nome, P.naEquipe(uid) ? el('span', { class: 'ouro-t' }, ' • na equipe') : ''),
            el('div', null, el('b', { style: 'font-size:13px' }, 'LV ' + inst.nivel), el('span', { class: 'fraco' }, ' / ' + AWL.NIVEL_MAX)),
            el('div', { class: 'barra' }, el('i', { style: 'width:' + (max ? 100 : Math.round(inst.xp / prox * 100)) + '%' })),
            el('div', { class: 'fraco', style: 'font-size:7px' }, max ? 'NÍVEL MÁXIMO' : U.fmt(inst.xp) + ' / ' + U.fmt(prox) + ' XP'),
            el('div', { class: 'atrib' },
              el('span', { class: 'fraco' }, 'Vida'), el('span', null, U.fmt(at.vida), diff(at.vida, base.vida)),
              el('span', { class: 'fraco' }, 'Ataque'), el('span', null, U.fmt(at.ataque), diff(at.ataque, base.ataque)),
              el('span', { class: 'fraco' }, 'Defesa'), el('span', null, U.fmt(at.defesa), diff(at.defesa, base.defesa)),
              el('span', { class: 'fraco' }, 'Velocidade'), el('span', null, U.fmt(at.velocidade), diff(at.velocidade, base.velocidade)),
              el('span', { class: 'fraco' }, 'Poder'), el('span', { class: 'ouro-t' }, U.fmt(P.poder(inst))),
              el('span', { class: 'fraco' }, 'Especial'), el('span', { class: d.especial.unico ? 't-' + d.raridade : '' }, d.especial.nome + (d.especial.unico ? ' ★' : '')),
              el('span', { class: 'fraco' }, 'Trait'), t ? el('span', { class: 't-' + t.raridade }, t.nome + ' (' + t.desc + ')') : el('span', { class: 'fraco' }, 'nenhuma')),
            el('div', { class: 'linha' },
              UI.btn('🍙 Feed', () => T.feed(uid, voltarAqui), 'verde'),
              UI.btn('🔥 Fuse', () => T.fuse(uid, voltarAqui), 'perigo'),
              UI.btn('✦ Trait', () => T.escolherTrait(uid, voltarAqui), 'azul'))))));
      UI.mostrar('personagem', tela, voltar);
    },

    /* ---------- FEED ---------- */
    feed(uid, voltar) {
      const inst = P.inst(uid), s = S();
      if (inst.nivel >= AWL.NIVEL_MAX) { UI.aviso('Já está no nível máximo'); return; }
      const qtd = {};
      const prev = el('div', { class: 'ouro-t' });
      const linhas = el('div', { class: 'col' });
      const atualizar = () => {
        const xp = Object.keys(qtd).reduce((a, k) => a + AWL.COMIDAS[k].xp * qtd[k], 0);
        const nv = P.preverNivel(inst, xp);
        prev.textContent = '+' + U.fmt(xp) + ' XP → LV ' + inst.nivel + (nv > inst.nivel ? ' ▶ ' + nv : '');
      };
      const comidas = Object.keys(AWL.COMIDAS).filter((k) => s.itens.comidas[k]);
      if (!comidas.length) linhas.append(el('p', { class: 'fraco' }, 'Sem comida. Ganhe no Modo História ou compre na Loja.'));
      for (const k of comidas) {
        qtd[k] = 0;
        const n = el('b', { style: 'min-width:40px;text-align:center' }, '0');
        const muda = (v) => { qtd[k] = U.lim(qtd[k] + v, 0, s.itens.comidas[k]); n.textContent = qtd[k]; atualizar(); };
        linhas.append(el('div', { class: 'item' }, UI.iconeItem('comida', k),
          el('div', { class: 'info' }, AWL.COMIDAS[k].nome, el('small', null, 'tem ' + s.itens.comidas[k] + ' • ' + U.fmt(AWL.COMIDAS[k].xp) + ' XP')),
          UI.btn('-', () => muda(-1), 'peq'), n, UI.btn('+', () => muda(1), 'peq'), UI.btn('Máx', () => muda(999), 'peq')));
      }
      atualizar();
      UI.caixa('Feed — ' + P.dados(inst).nome, el('div', { class: 'col' }, linhas, prev), [
        { txt: 'Cancelar' },
        { txt: 'Alimentar', classe: 'verde', acao: () => {
          const subiu = P.feed(uid, qtd);
          if (subiu > 0) { AWL.som('revelar', 2); UI.aviso('Subiu ' + subiu + ' nível(is)! LV ' + inst.nivel, '#69f0ae'); } else AWL.som('moeda');
          voltar();
        } }]);
    },

    /* ---------- FUSE ---------- */
    fuse(uid, voltar) {
      const alvo = P.inst(uid), s = S();
      if (alvo.nivel >= AWL.NIVEL_MAX) { UI.aviso('Já está no nível máximo'); return; }
      const sel = new Set();
      const prev = el('div', { class: 'ouro-t', style: 'text-align:center' });
      const grade = el('div', { class: 'grade' });
      const atualizar = () => {
        const xp = P.xpFuse(alvo, [...sel]);
        prev.textContent = sel.size + ' selecionado(s) • +' + U.fmt(xp) + ' XP → LV ' + P.preverNivel(alvo, xp);
      };
      const ops = s.colecao.filter((c) => c.uid !== uid).sort((a, b) => (b.id === alvo.id) - (a.id === alvo.id) || ord(P.dados(a).raridade) - ord(P.dados(b).raridade) || a.nivel - b.nivel);
      for (const c of ops) {
        const pode = P.podeSacrificar(c, uid);
        const carta = UI.carta(c, { classe: pode ? '' : 'bloq', aoClicar: (e) => {
          if (!pode) { UI.aviso(c.fav ? 'Favorito (cadeado) não pode ser usado' : 'Personagem da equipe não pode ser usado'); return; }
          if (sel.has(c.uid)) sel.delete(c.uid); else sel.add(c.uid);
          e.classList.toggle('marcado', sel.has(c.uid)); atualizar();
        } });
        if (c.id === alvo.id) carta.append(el('div', { class: 'nv', style: 'top:auto;bottom:22px;left:4px;color:#69f0ae' }, 'CÓPIA +50%'));
        grade.append(carta);
      }
      if (!ops.length) grade.append(el('div', { class: 'vazio' }, 'Nenhum outro personagem.'));
      atualizar();
      const tela = UI.tela('Fuse → ' + P.dados(alvo).nome, voltar,
        el('div', { class: 'conteudo' },
          el('p', { class: 'fraco', style: 'text-align:center;font-size:8px' }, 'Os personagens escolhidos SOMEM da coleção e viram XP. Cópias do mesmo personagem dão bônus. 🔒 e ⚔️ não podem ser usados.'),
          prev, el('div', { class: 'linha', style: 'justify-content:center;margin:8px 0' },
            UI.btn('Fundir', () => {
              if (!sel.size) { UI.aviso('Escolha quem vai virar XP'); return; }
              const fazer = () => { const subiu = P.fuse(uid, [...sel]); AWL.som('especial'); UI.aviso(subiu ? 'Subiu ' + subiu + ' nível(is)! LV ' + alvo.nivel : 'XP recebido!', '#69f0ae'); voltar(); };
              const caros = P.precisaConfirmar([...sel]);
              if (caros.length) UI.confirmar('Tem certeza?', 'Você vai sacrificar ' + caros.map((c) => P.dados(c).nome + ' LV' + c.nivel + ' (' + AWL.RARIDADES[P.dados(c).raridade].nome + ')').join(', ') + '. Não dá para desfazer.', fazer, 'Sacrificar', 'perigo');
              else fazer();
            }, 'perigo')),
          grade));
      UI.mostrar('fuse', tela, voltar);
    },

    /* ---------- aplicar trait ---------- */
    escolherTrait(uid, voltar) {
      const inst = P.inst(uid), s = S();
      const ids = Object.keys(s.itens.traits);
      const lista = el('div', { class: 'col' });
      if (!ids.length) lista.append(el('p', { class: 'fraco' }, 'Você não tem traits. Ganhe concluindo fases ou compre na Loja.'));
      for (const k of ids) {
        const t = AWL.TRAITS[k];
        lista.append(el('div', { class: 'item' }, UI.iconeItem('trait', k), el('div', { class: 'info', style: 'text-align:left' }, el('span', { class: 't-' + t.raridade }, t.nome + ' x' + s.itens.traits[k]), el('small', null, t.desc)),
          UI.btn('Aplicar', () => {
            const aplicar = () => { P.aplicarTrait(uid, k); AWL.som('revelar', 1); UI.aviso('Trait aplicada!', '#69f0ae'); caixa.fechar(); voltar(); };
            if (inst.trait) UI.confirmar('Substituir trait?', 'A trait atual (' + AWL.TRAITS[inst.trait].nome + ') será perdida.', aplicar, 'Substituir');
            else aplicar();
          }, 'peq azul')));
      }
      const caixa = UI.caixa('Traits — ' + P.dados(inst).nome, lista, [{ txt: 'Fechar' }]);
    },

    /* =================== LOJA =================== */
    loja() {
      AWL.cena = null;
      const s = S(), c = el('div', { class: 'conteudo' });
      const redesenhar = () => T.loja();
      const comprar = (tipo, id, nome) => {
        if (P.comprar(tipo, id)) { AWL.som('moeda'); UI.aviso('Comprou ' + nome + '!', '#ffd54f'); redesenhar(); } else { AWL.som('erro'); UI.aviso('Ouro insuficiente', '#ff5252'); }
      };
      // bundle
      const b = AWL.BUNDLE;
      c.append(el('div', { class: 'painel r-lendario', style: 'border-width:3px;margin-bottom:12px' },
        el('div', { class: 'linha' },
          el('div', { style: 'font-size:30px;font-family:system-ui' }, '🎁'),
          el('div', { style: 'flex:1' }, el('b', { class: 'ouro-t', style: 'font-size:11px' }, b.nome.toUpperCase()),
            el('div', { class: 'fraco', style: 'font-size:8px;margin-top:4px' }, U.fmt(b.conteudo.gemas) + ' gemas + ' + b.conteudo.pocoes.sorte + ' Poções de Sorte + ' + b.conteudo.pocoes.sorte_grande + ' Poções de Sorte Grande')),
          el('div', { class: 'col' },
            UI.btn(U.fmt(b.ouro) + ' ouro', () => {
              if (s.ouro < b.ouro) { AWL.som('erro'); UI.aviso('Ouro insuficiente', '#ff5252'); return; }
              UI.confirmar('Comprar com ouro?', 'Trocar ' + U.fmt(b.ouro) + ' de ouro pelo ' + b.nome + '?', () => { P.bundleComOuro(); AWL.som('revelar', 3); UI.aviso('Bundle recebido!', '#ffd54f'); redesenhar(); });
            }, ''),
            UI.btn(AWL.pagamento.precoTexto(b.id), () => T.comprarDinheiro(), 'prim')))));
      const secao = (titulo, itens) => { c.append(el('h4', { style: 'margin:10px 0 6px;font-size:10px' }, titulo)); const l = el('div', { class: 'lista-itens' }); itens.forEach((i) => l.append(i)); c.append(l); };
      secao('Traits', Object.keys(AWL.TRAITS).map((k) => {
        const t = AWL.TRAITS[k], preco = AWL.PRECO_TRAIT[t.raridade];
        return el('div', { class: 'item' }, UI.iconeItem('trait', k), el('div', { class: 'info' }, el('span', { class: 't-' + t.raridade }, t.nome), el('small', null, t.desc + (s.itens.traits[k] ? ' • tem ' + s.itens.traits[k] : ''))),
          UI.btn(U.fmt(preco), () => comprar('trait', k, t.nome), 'peq'));
      }));
      secao('Comidas', Object.keys(AWL.COMIDAS).map((k) => el('div', { class: 'item' }, UI.iconeItem('comida', k),
        el('div', { class: 'info' }, el('span', { class: 't-' + AWL.COMIDAS[k].raridade }, AWL.COMIDAS[k].nome), el('small', null, '+' + U.fmt(AWL.COMIDAS[k].xp) + ' XP • tem ' + (s.itens.comidas[k] || 0))),
        UI.btn(U.fmt(AWL.PRECO_COMIDA[k]), () => comprar('comida', k, AWL.COMIDAS[k].nome), 'peq'))));
      secao('Poções de sorte', Object.keys(AWL.POCOES).map((k) => el('div', { class: 'item' }, UI.iconeItem('pocao', k),
        el('div', { class: 'info' }, el('span', { class: 't-' + AWL.POCOES[k].raridade }, AWL.POCOES[k].nome), el('small', null, AWL.POCOES[k].desc + ' • tem ' + (s.itens.pocoes[k] || 0))),
        UI.btn(U.fmt(AWL.PRECO_POCAO[k]), () => comprar('pocao', k, AWL.POCOES[k].nome), 'peq'))));
      c.append(el('p', { class: 'fraco', style: 'font-size:7px;text-align:center' }, 'Preços em ouro. Ganhe ~5.000 de ouro concluindo cada fase do Modo História (dá para repetir).'));
      UI.mostrar('loja', UI.tela('Loja', () => T.menu(), c), () => T.menu());
    },
    comprarDinheiro() {
      const b = AWL.BUNDLE;
      UI.caixa('Confirmar compra', el('div', { class: 'col' },
        el('p', null, b.nome, el('br'), el('b', { class: 'ouro-t' }, AWL.pagamento.precoTexto(b.id))),
        AWL.pagamento.simulado ? el('p', { class: 'verde-t', style: 'font-size:8px' }, 'MODO DE TESTE: a compra é simulada e nada será cobrado.') : null),
      [{ txt: 'Cancelar' }, { txt: 'Pagar ' + AWL.pagamento.precoTexto(b.id), classe: 'prim', acao: async () => {
        const espera = UI.caixa('Processando...', el('p', { class: 'fraco' }, 'Aguarde'), [], false);
        const r = await P.bundleComDinheiro();
        espera.fechar();
        if (r.ok) { AWL.som('revelar', 4); UI.aviso('Compra concluída! Bundle recebido.', '#ffd54f'); T.loja(); }
        else { AWL.som('erro'); UI.aviso('Pagamento não concluído', '#ff5252'); }
      } }]);
    },

    /* =================== MISSÕES =================== */
    missoes(aba = 'diarias') {
      AWL.cena = null;
      P.renovarMissoes();
      const m = S().missoes;
      const nomes = { diarias: 'Diárias', semanais: 'Semanais', conquistas: 'Conquistas' };
      const abas = el('div', { class: 'abas' }, Object.keys(nomes).map((k) => {
        const n = AWL.MISSOES[k].filter((x) => (m.prog[x.id] || 0) >= x.alvo && !m.resgatadas[x.id]).length;
        return el('div', { class: 'aba' + (aba === k ? ' on' : ''), onclick: () => T.missoes(k) }, nomes[k] + (n ? ' (' + n + ')' : ''));
      }));
      const lista = el('div', { class: 'col' });
      for (const x of AWL.MISSOES[aba]) {
        const p = m.prog[x.id] || 0, ok = p >= x.alvo, pega = m.resgatadas[x.id];
        lista.append(el('div', { class: 'item', style: pega ? 'opacity:0.5' : '' },
          el('div', { class: 'info' }, x.nome, el('div', { class: 'barra', style: 'margin-top:6px' }, el('i', { style: 'width:' + Math.round(p / x.alvo * 100) + '%' })), el('small', null, p + ' / ' + x.alvo)),
          el('span', { class: 'gema-t' }, '+' + x.gemas), el('i', { class: 'ico-gema' }),
          pega ? el('span', { class: 'verde-t' }, '✔') : UI.btn('Pegar', () => { if (P.resgatar(x)) { AWL.som('moeda'); UI.aviso('+' + x.gemas + ' gemas!', '#4dd0ff'); T.missoes(aba); } }, ok ? 'peq prim' : 'peq')));
        if (!ok && !pega) lista.lastChild.querySelector('button').disabled = true;
      }
      const dica = aba === 'diarias' ? 'Renovam todo dia.' : aba === 'semanais' ? 'Renovam toda segunda-feira.' : 'Só podem ser pegas uma vez.';
      UI.mostrar('missoes', UI.tela('Missões', () => T.menu(), abas, el('div', { class: 'conteudo' }, el('p', { class: 'fraco', style: 'font-size:8px' }, dica), lista)), () => T.menu());
    },

    /* =================== OPÇÕES =================== */
    opcoes() {
      AWL.cena = null;
      const o = S().opcoes;
      const alterna = (txt, chave) => UI.btn(txt + ': ' + (o[chave] ? 'SIM' : 'NÃO'), () => { o[chave] = !o[chave]; AWL.save.salvar(); T.opcoes(); }, o[chave] ? 'verde' : '');
      const botoesTxt = { auto: 'automático', sempre: 'sempre', nunca: 'nunca' };
      const c = el('div', { class: 'conteudo' }, el('div', { class: 'col', style: 'max-width:520px;margin:0 auto' },
        alterna('Som', 'som'), alterna('Vibração', 'vibrar'),
        UI.btn('Botões na tela: ' + botoesTxt[o.botoes], () => { o.botoes = { auto: 'sempre', sempre: 'nunca', nunca: 'auto' }[o.botoes]; AWL.save.salvar(); T.opcoes(); }),
        el('div', { class: 'painel fraco', style: 'font-size:8px;line-height:2' },
          el('b', { class: 'ouro-t' }, 'CONTROLES'), el('br'),
          'Teclado: ←/→ ou A/D andar • segure para TRÁS para defender • ↑/W/Espaço pular • J/Z soco • K/X chute • L/C especial • Esc pausa', el('br'),
          'Controle: direcional/analógico • A soco • B chute • Y/RB especial • Start pausa', el('br'),
          'Combo: soco, soco, soco (o 3º derruba) ou soco → chute. A barra de especial enche batendo e apanhando.'),
        UI.btn('Rever a introdução', () => AWL.cenas.intro(true)),
        UI.btn('Apagar todo o progresso', () => UI.confirmar('Apagar tudo?', 'Coleção, itens, gemas, ouro e história serão apagados. Não dá para desfazer.', () => UI.confirmar('Última chance', 'Apagar mesmo?', () => { AWL.save.apagar(); AWL.save.salvar(); AWL.iniciarJogo(); }, 'Apagar', 'perigo'), 'Apagar', 'perigo'), 'perigo'),
        el('p', { class: 'fraco', style: 'text-align:center;font-size:7px' }, 'Anime War Legacy versão ' + AWL.VERSAO + ' • jogo de fã, sem fins lucrativos')));
      UI.mostrar('opcoes', UI.tela('Opções', () => T.menu(), c), () => T.menu());
    },
  };
})(window.AWL);
