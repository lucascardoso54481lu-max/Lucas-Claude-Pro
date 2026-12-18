'use strict';
/* =====================================================================
 * telas.js — todas as telas do jogo:
 * lobby, modo história, Legend Stage, partida (HUD, pausa, resultado),
 * equipe (6), inventário (personagens e itens), detalhe, FEED, FUSE,
 * Máquina de Traits, loja, missões e opções.
 * O summon e a introdução ficam em cenas.js (são animadas no canvas).
 * ===================================================================== */
(function (AWL) {
  const U = AWL.util, el = U.el, UI = AWL.ui, P = AWL.prog;
  const S = () => AWL.save.dados;
  const ord = (r) => AWL.RARIDADES[r].ordem;
  const TD = () => AWL.td;
const TXT_EXERCITO = 'Exército das Sombras: todo inimigo que o Sung derrotar (golpe final dele, exceto chefes) volta saindo da base como SOMBRA aliada, com 50% da vida que tinha e 25% do dano do Sung, e luta contra os inimigos pelo caminho (máx. 10).';
  const num = (v) => String(Math.round(v * 100) / 100).replace('.', ',');

  // fundo animado dos menus: o mapa da primeira fase com inimigos passeando
  let fundoMenu = null;
  function cenaFundo() {
    if (!fundoMenu) fundoMenu = AWL.mapas.montar('folha_a');
    let t = 0;
    return {
      passo() { t++; },
      desenhar(c) { c.save(); c.scale(480 / fundoMenu.W, 272 / fundoMenu.H); AWL.mapas.desenhar(c, fundoMenu, t); c.restore(); c.fillStyle = 'rgba(13,8,24,0.55)'; c.fillRect(0, 0, 480, 272); },
    };
  }

  const T = AWL.telas = {
    cenaFundo: () => cenaFundo(),
    /* =================== LOBBY =================== */
    menu() {
      AWL.cena = cenaFundo();
      P.arrumarEquipe(true);
      const s = S();
      const prontas = P.missoesProntas();
      const eq = P.equipe();
      const maq = P.maquinaLiberada(), leg = P.legendLiberado();  // algum mapa já liberou o Legend
      const item = (ic, txt, acao, classe = '', selo) => {
        const b = UI.btn('', acao, classe);
        b.append(el('span', { class: 'ic' }, ic), el('span', null, txt));
        if (selo) b.append(el('span', { class: 'selo' }, selo));
        return b;
      };
      const tela = el('div', { class: 'tela menu transparente' },
        el('div', { class: 'topo' }, UI.btn('⚙', () => T.opcoes(), 'peq engrenagem'), UI.btn('🎁 Códigos', () => T.codigos(), 'peq'), (() => { const R = AWL.rede, b = UI.btn('👥 Multi', () => T.multi(), 'peq'); if (R && R.sala) b.append(el('i', { class: 'ponto-verm' })); return b; })(), (() => { const q = P.milestonesProntos() + P.indiceProntos(); return UI.btn('👤 Perfil' + (q ? ' (' + q + ')' : ''), () => T.perfil(), q ? 'peq verde' : 'peq'); })(), UI.btn('🎫 Passe' + (P.passeProntos() ? ' (' + P.passeProntos() + ')' : ''), () => T.passe(), P.passeProntos() ? 'peq verde' : 'peq'), UI.btn('📜 Missões' + (prontas ? ' (' + prontas + ')' : ''), () => T.missoes(), prontas ? 'peq verde' : 'peq'),
          (() => { const b = UI.btn('📰 Atualizações', () => T.atualizacoes(), 'peq btn-upd'); if (T.updateNova()) b.append(el('i', { class: 'ponto-verm' })); return b; })(), el('h2', null, ''), UI.moedas()),
        el('div', { class: 'conteudo' },
          el('div', { class: 'logo' }, el('h1', null, 'ANIME WAR'), el('h3', null, 'LEGACY'), el('div', { class: 'sub' }, 'TOWER DEFENSE')),
          (AWL.EVENTOS || []).slice().reverse().map((EV) => { const n = P.eventoProntas(EV), b = UI.btn('', () => T.evento('loja', EV.id), 'evento-faixa ev-' + EV.id); b.append(el('span', { class: 'ic' }, EV.icone), el('span', null, 'EVENTO: ' + EV.nome.toUpperCase()), el('b', null, U.fmt(P.moedaEv(EV)) + ' ' + EV.icone)); if (n) b.append(el('span', { class: 'selo' }, String(n))); return b; }),
          el('div', { class: 'grade-menu' },
            item('⚔️', 'Modo História', () => T.historia(), 'grande'),
            item('✨', 'Summon', () => AWL.cenas.telaSummon(), 'grande'),
            item('🏆', leg ? 'Legend Stage' : 'Legend 🔒', () => (leg ? T.legend() : UI.aviso('Conclua o Ato 5 de um mapa para liberar o Legend dele')), leg ? 'roxo' : 'trancado'),
            item('🎰', maq ? 'Máq. de Traits' : 'Traits 🔒', () => (maq ? T.maquina() : UI.aviso('Conclua a Vila da Folha para liberar')), maq ? '' : 'trancado', maq && s.itens.tokens ? String(s.itens.tokens) : null),
            item('⚒️', 'Máq. de Craft', () => T.craft(), '', P.itensEvoProntos() ? String(P.itensEvoProntos()) : null),
            item('🏁', P.desafioLiberado() ? 'Challenge' : 'Challenge 🔒', () => (P.desafioLiberado() ? T.desafio() : UI.aviso('Conclua uma fase do Modo História para liberar')), P.desafioLiberado() ? 'azul' : 'trancado', P.desafiosAbertos() ? String(P.desafiosAbertos()) : null),
            item('🛡️', 'Equipe', () => T.equipe()),
            item('🎒', 'Inventário', () => T.inventario()),
            item('🛒', 'Loja', () => T.loja()),
            item('🌀', P.portaisLiberados() ? 'Portais' : 'Portais 🔒', () => (P.portaisLiberados() ? T.portais() : UI.aviso('Conclua o Reino de Britannia (fase 9) para liberar')), P.portaisLiberados() ? 'azul portal-btn' : 'trancado', P.portaisLiberados() && s.portais.inv.length ? String(s.portais.inv.length) : null),
            item('👁️', P.raidLiberada() ? 'Raid' : 'Raid 🔒', () => (P.raidLiberada() ? T.raid() : UI.aviso('Conclua o Gate de Jeju (fase 5) para liberar')), P.raidLiberada() ? 'roxo raid-btn' : 'trancado')),
          el('div', { class: 'equipe-mini' }, el('span', { class: 'fraco' }, 'Equipe:'),
            eq.length ? eq.map((i) => { const c = UI.carta(i, { aoClicar: () => T.equipe() }); c.style.width = '52px'; return c; }) : el('span', { class: 'fraco' }, 'vazia — faça um summon!')),
          el('div', { class: 'rodape' }, 'versão ' + AWL.VERSAO)));
      UI.mostrar('menu', tela, null);
      if (s.avisoFimEvento) { // o evento antigo acabou: avisa uma vez
        const a = s.avisoFimEvento; delete s.avisoFimEvento; AWL.save.salvar();
        UI.caixa('Evento encerrado: ' + a.nome, el('div', { class: 'col', style: 'font-size:8px;line-height:1.9' },
          el('p', null, 'Obrigado por jogar o evento!'),
          a.q ? el('p', { class: 'gema-t' }, 'Suas ' + U.fmt(a.q) + ' ' + a.moeda + ' viraram ' + U.fmt(a.q) + ' gemas.') : null,
          (a.presente ? el('p', { class: 't-secreto' }, 'Presente: ' + a.presente) : null)),
          [{ txt: 'Valeu!', classe: 'prim' }]);
      }
      // avisos que aparecem uma vez
      if (T.updateNova()) T.novidades();
      else if (s.migrado != null && !s.avisos.migracao) {
        s.avisos.migracao = true; AWL.save.salvar();
        UI.caixa('Atualização 0.3!', el('div', { class: 'col' },
          el('p', null, 'Anime War Legacy agora é um TOWER DEFENSE!'),
          el('p', { class: 'fraco' }, 'Sua coleção, níveis, gemas, ouro e progresso foram mantidos.' + (s.migrado ? ' Suas traits antigas viraram ' + s.migrado + ' trait token(s).' : ''))), [{ txt: 'Bora!', classe: 'prim' }]);
      } else if (maq && !s.avisos.maquina) {
        s.avisos.maquina = true; AWL.save.salvar();
        UI.caixa('Máquina de Traits liberada!', 'Use trait tokens para sortear uma trait para cada personagem. Ganhe tokens nas fases ou compre na Loja.', [{ txt: 'Ver agora', classe: 'prim', acao: () => T.maquina() }, { txt: 'Depois' }]);
      } else if (leg && !s.avisos.legend) {
        s.avisos.legend = true; AWL.save.salvar();
        UI.caixa('LEGEND STAGE liberado!', 'Cada mapa libera o seu Legend ao concluir o Ato 5. Inimigos mais fortes, mais rápidos e mais chefes. É a única forma de conseguir personagens SECRETOS!', [{ txt: 'Entrar', classe: 'prim', acao: () => T.legend() }, { txt: 'Depois' }]);
      }
    },

    /* =================== MODO HISTÓRIA =================== */
    historia() {
      AWL.cena = cenaFundo();
      const fases = el('div', { class: 'fases' }), hard = !!T._hard;
      const alterna = el('div', { class: 'linha', style: 'justify-content:center;gap:6px;margin-bottom:8px' },
        UI.btn('Normal', () => { T._hard = false; T.historia(); }, 'peq' + (hard ? '' : ' verde')),
        UI.btn('🔥 Hard', () => { T._hard = true; T.historia(); }, 'peq' + (hard ? ' perigo' : '')),
        el('span', { class: 'fraco', style: 'font-size:7px;max-width:260px' }, hard ? AWL.HARD.desc + ' • recompensas ×' + AWL.RECOMPENSA.hard + ' • +' + AWL.RECOMPENSA.hardPrimeira + ' gemas na 1ª vitória de cada ato' : 'Vença um ato para liberar ele no Hard'));
      AWL.FASES.forEach((f, fi) => {
        const lib = P.faseLiberada(fi), info = P.faseInfo(f.id);
        const mini = AWL.mapas.miniatura(f.mapas[0], 160, 54); mini.className = 'cen';
        const box = el('div', { class: 'fase' + (lib ? '' : ' bloq'), style: 'border-color:' + AWL.ANIMES[f.anime].cor },
          el('h4', null, (fi + 1) + '. ' + f.nome), el('div', { class: 'fraco', style: 'font-size:7px' }, AWL.ANIMES[f.anime].nome + (info.vezes ? ' • concluída ' + info.vezes + 'x' : '')), mini);
        for (let ai = 0; ai < 5; ai++) {
          const ok = hard ? P.hardLiberado(fi, ai) : P.atoLiberado(fi, ai), feito = ai < (hard ? info.hard || 0 : info.atos);
          const chefe = AWL.personagens.porId(ai === 4 ? f.inimigos.final : f.inimigos.chefe[ai % f.inimigos.chefe.length]);
          box.append(el('div', {
            class: 'ato' + (feito ? ' feito' : '') + (ok ? '' : ' trava') + (ai === 4 ? ' chefe' : '') + (hard ? ' hard' : ''),
            onclick: () => { if (!ok) { AWL.som('erro'); if (hard) UI.aviso(ai < info.atos ? 'Vença o Hard do ato anterior primeiro' : 'Vença este ato no Normal primeiro'); return; } AWL.som('clique'); T.preJogo(hard ? { fi, ai, hard: true, mods: AWL.HARD.mods } : { fi, ai }); },
          }, el('img', { src: AWL.sprites.retratoURL(chefe, 32) }),
          el('div', null, el('div', null, (hard ? '🔥 ' : '') + 'Ato ' + (ai + 1) + (ai === 4 ? ' — FINAL' : '')), el('div', { class: 't-' + chefe.raridade }, ok ? 'Chefe: ' + chefe.nome : '???'))));
        }
        fases.append(box);
      });
      UI.mostrar('historia', UI.tela('Modo História', () => T.menu(), el('div', { class: 'conteudo' }, alterna, fases)), () => T.menu());
    },
    /** caixa antes de jogar: mapa, chefe, equipe e recompensas */
    preJogo(modo) {
      const f = AWL.FASES[modo.fi], eq = P.equipe();
      if (!eq.length) { UI.aviso('Monte sua equipe primeiro!'); return; }
      const final = AWL.atoFinal(modo.legend, modo.ai), mapaId = AWL.mapaDe(f, modo.ai, modo.legend);
      const mapa = AWL.MAPAS[mapaId];
      const chefe = AWL.personagens.porId(final ? f.inimigos.final : f.inimigos.chefe[modo.ai % f.inimigos.chefe.length]);
      const mini = AWL.mapas.miniatura(mapaId, 240, 120); mini.className = 'px'; mini.style.cssText = 'width:240px;border:2px solid #000';
      const R = AWL.RECOMPENSA, mult = modo.legend ? R.legend : modo.hard ? R.hard : 1;
      const cxPre = UI.caixa((modo.legend ? 'LEGEND — ' : modo.hard ? '🔥 HARD — ' : '') + 'Ato ' + (modo.ai + 1) + ' — ' + f.nome,
        el('div', { class: 'col' },
          el('div', { class: 'linha', style: 'justify-content:center;align-items:flex-start' }, mini,
            el('div', { class: 'col', style: 'text-align:left;font-size:8px;max-width:180px' },
              el('b', null, mapa.nome), el('span', { class: 'fraco' }, AWL.ondasDe(modo.legend, modo.ai, modo.raid != null) + ' waves • ' + mapa.caminhos.length + (mapa.caminhos.length > 1 ? ' caminhos' : ' caminho')),
              el('span', null, 'Chefe final: ', el('span', { class: 't-' + chefe.raridade }, chefe.nome)),
              modo.legend ? el('span', { class: 'verm-t' }, 'Inimigos mais fortes e rápidos, mais chefes!') : null,
              modo.hard ? el('span', { class: 'verm-t' }, AWL.HARD.desc + (modo.ai >= (P.faseInfo(f.id).hard || 0) ? ' • 1ª vitória: +' + R.hardPrimeira + ' gemas' : '')) : null,
              el('span', { class: 'ouro-t' }, '≈' + U.fmt(R.ouro(modo.fi, modo.ai) * mult + (final ? R.ouroFase : 0)) + ' ouro + drops'),
              el('span', { class: 'gema-t' }, '+' + Math.round(R.gemas(modo.fi, modo.ai) * mult) + ' gemas'),
              el('span', null, '+' + Math.round(R.tokens(modo.fi, modo.ai) * mult + (modo.ai === 4 && !modo.legend ? R.tokensFase : 0)) + ' trait tokens • comida'),
              !modo.hard && !modo.legend && modo.ai === 4 && AWL.cursor.daFase(f.id) ? el('span', { class: 'ouro-t' }, '🖱️ Cursor ' + AWL.cursor.LISTA[AWL.cursor.daFase(f.id)].nome + (AWL.cursor.tem(AWL.cursor.daFase(f.id)) ? ' ✔' : '')) : null,
              modo.legend && P.secretoDoMapa(modo.fi) ? el('span', { class: 't-secreto' }, 'Chance de SECRETO (' + (S().colecao.some((c) => c.id === P.secretoDoMapa(modo.fi).id) ? P.secretoDoMapa(modo.fi).nome : '???') + '): ' + Math.round(AWL.CHANCE_SECRETO_LEGEND[modo.ai] * 100) + '% • garantido em ' + Math.max(1, AWL.PITY_LEGEND - (P.legendInfo(f.id).pity || 0)) + ' vitória(s)') : null,
              modo.legend ? el('span', { class: 'ouro-t' }, 'Chance de TÍTULO: ' + Math.round(AWL.CHANCE_TITULO * 100) + '%') : null)),
          el('div', { class: 'linha', style: 'justify-content:center' }, eq.map((i) => { const c = UI.carta(i, { classe: 'mini' }); c.style.width = '56px'; return c; }))),
        [{ txt: 'Equipe', acao: () => T.equipe() }, { txt: 'Voltar' }, { txt: 'Jogar!', classe: 'prim', acao: () => T.jogar(modo) }]);
      const bts = cxPre.modal.querySelector('.botoes');
      if (bts) bts.before(el('div', { class: 'linha', style: 'justify-content:center;margin-top:4px' }, T.botaoMacro(modo)));
    },
    /* =================== MACRO: escolher / salvar =================== */
    /** macro que vai rodar neste mapa: a escolhida na pré-partida ou a padrão do mapa */
    macroEscolhida(modo) {
      const k = AWL.macro.chave(modo), sel = T._macroSel || (T._macroSel = {});
      const id = k in sel ? sel[k] : AWL.macro.dados().padrao[k];
      return id ? AWL.macro.porId(id) : null;
    },
    /** botão "Macro: nome" que abre a escolha das macros deste mapa */
    botaoMacro(modo) {
      const k = AWL.macro.chave(modo);
      const b = UI.btn('', () => {
        const lista = AWL.macro.doMapa(k), atual = T.macroEscolhida(modo), pad = AWL.macro.dados().padrao[k];
        let cx = null;
        const escolher = (id) => { (T._macroSel || (T._macroSel = {}))[k] = id; txt(); cx.fechar(); };
        const item = (m) => el('button', { class: 'btn macro-op' + (atual === m ? ' verde' : ''), onclick: () => { AWL.som('clique'); escolher(m ? m.id : null); } },
          m ? el('div', { class: 'col', style: 'gap:2px;text-align:left' }, el('b', null, m.nome + (m.id === pad ? ' ★' : '')), el('span', { class: 'fraco', style: 'font-size:6px' }, m.passos.length + ' passos • ' + new Date(m.criado).toLocaleDateString('pt-BR')))
            : el('b', null, 'Nenhuma (jogar normal)'));
        cx = UI.caixa('Macro — ' + AWL.macro.nomeMapa(modo), el('div', { class: 'col macro-escolha' },
          lista.length ? null : el('p', { class: 'fraco', style: 'font-size:8px' }, 'Nenhuma macro para este mapa. Grave uma na partida com o botão ● (Gravar Macro).'),
          item(null), ...lista.map(item),
          el('p', { class: 'fraco', style: 'font-size:6px' }, '★ = padrão do mapa • Gerencie em Menu → Macros')), [{ txt: 'Fechar' }]);
      }, 'peq macro-btn');
      const txt = () => { const m = T.macroEscolhida(modo); b.textContent = '▶ Macro: ' + (m ? m.nome : 'Nenhuma'); b.classList.toggle('verde', !!m); };
      txt();
      return b;
    },
    /** pergunta o nome e salva a gravação */
    salvarGravacao(g) {
      const campo = el('input', { type: 'text', class: 'campo', maxlength: '40', autocomplete: 'off', spellcheck: 'false' });
      campo.value = AWL.macro.nomeSugerido(g.modo);
      const cx = UI.caixa('Salvar macro?', el('div', { class: 'col', style: 'font-size:8px' },
        el('p', null, g.passos.length + ' passos gravados em ' + AWL.macro.nomeMapa(g.modo) + ' (' + AWL.macro.modoNome(g.modo) + ')'), campo),
        [{ txt: 'Descartar', classe: 'perigo' }, { txt: 'Salvar', classe: 'prim', acao: () => { const m = AWL.macro.salvar(g, campo.value); UI.aviso('Macro "' + m.nome + '" salva!', '#69f0ae'); } }], false);
      T._perguntaMacro = cx.modal;
      setTimeout(() => { try { campo.focus(); campo.select(); } catch (e) { /* ok */ } }, 50);
    },

    /* =================== LEGEND STAGE =================== */
    legend() {
      if (P.legendCompleto() && !S().sombraRevelada && !T._revelandoSombra) { // save antigo (5 atos) que já conta como zerado: a Sombra aparece agora
        T._revelandoSombra = true; AWL.cenas.falaLegend(AWL.FASES.length, () => { T._revelandoSombra = false; T.legend(); }); return;
      }
      AWL.cena = cenaFundo();
      const lista = el('div', { class: 'fases' });
      AWL.FASES.forEach((f, fi) => {
        const info = P.legendInfo(f.id), lib = P.legendDoMapa(fi), sec = P.secretoDoMapa(fi);
        const mini = AWL.mapas.miniatura(f.mapas[f.mapas.length - 1], 160, 54); mini.className = 'cen';
        const tid = Object.keys(AWL.TITULOS).find((k) => AWL.TITULOS[k].fase === f.id), tem = tid && S().titulos.includes(tid);
        const temSec = sec && S().colecao.some((c) => c.id === sec.id);
        const box = el('div', { class: 'fase legend' + (lib ? '' : ' bloq'), style: 'border-color:#c03cff' },
          el('h4', { class: 't-secreto' }, 'LEGEND ' + (fi + 1)), el('div', { class: 'fraco', style: 'font-size:7px' }, f.nome + ' • ' + info.atos + '/' + AWL.LEGEND_ATOS + ' atos' + (info.vezes ? ' • ' + info.vezes + ' vitórias' : '')), mini,
          sec ? el('div', { class: 'linha sec-drop', style: 'gap:4px;align-items:center' }, el('img', { src: AWL.sprites.retratoURL(sec, 32), class: 'px' + (temSec ? '' : ' silhueta'), style: 'width:22px;height:22px' }),
            el('div', { style: 'font-size:6px;line-height:1.6' }, el('div', { class: 't-secreto' }, 'SECRETO: ' + (temSec ? sec.nome : '???')), el('div', { class: 'fraco' }, 'Atos 1 e 2: 1% • Ato 3: 3%'), el('div', { class: 'ouro-t' }, 'Garantia: ' + (info.pity || 0) + '/' + AWL.PITY_LEGEND + ' vitórias'))) : null);
        for (let ai = 0; ai < AWL.LEGEND_ATOS; ai++) {
          const ok = P.legendAtoLiberado(fi, ai), feito = ai < info.atos, fim = AWL.atoFinal(true, ai);
          const chefe = AWL.personagens.porId(fim ? f.inimigos.final : f.inimigos.chefe[ai % f.inimigos.chefe.length]);
          box.append(el('div', {
            class: 'ato' + (feito ? ' feito' : '') + (ok ? '' : ' trava') + (fim ? ' chefe' : ''),
            onclick: () => { if (!lib) { AWL.som('erro'); UI.aviso('Conclua o Ato 5 de ' + f.nome + ' no Modo História'); return; } if (!ok) { AWL.som('erro'); UI.aviso('Vença o Ato ' + ai + ' do Legend primeiro'); return; } AWL.som('clique'); T.preJogo({ fi, ai, legend: true }); },
          }, el('img', { src: AWL.sprites.retratoURL(chefe, 32) }),
          el('div', null, el('div', null, 'Ato ' + (ai + 1) + ' • ' + AWL.ondasDe(true, ai) + 'w'), el('div', { class: 't-secreto', style: 'font-size:6px' }, 'Secreto ' + Math.round(AWL.CHANCE_SECRETO_LEGEND[ai] * 100) + '%'))));
        }
        if (tid) box.append(el('div', { class: tem ? 'verde-t' : 'ouro-t', style: 'font-size:6px;margin-top:4px' }, (tem ? '✔ ' : '🏅 ') + 'Título: ' + AWL.TITULOS[tid].nome));
        lista.append(box);
      });
      UI.mostrar('legend', UI.tela('Legend Stage', () => T.menu(), el('div', { class: 'conteudo' },
        el('div', { class: 'painel', style: 'margin-bottom:10px;font-size:8px;line-height:2;text-align:center' },
          'Mais difícil: inimigos com mais vida e velocidade e chefes extras. Recompensas ×' + num(AWL.RECOMPENSA.legend) + '. ' + AWL.LEGEND_ATOS + ' atos por mapa (' + AWL.LEGEND_ONDAS.join(', ') + ' waves).', el('br'),
          el('span', { class: 't-secreto' }, 'Cada mapa dropa o seu personagem SECRETO (Atos 1 e 2: 1% • Ato 3: 3%). GARANTIA: na ' + AWL.PITY_LEGEND + 'ª vitória no Legend de um mapa sem o Secreto, ele vem. Secretos NÃO saem no Summon.'), el('br'),
          el('span', { class: 'ouro-t' }, 'TÍTULOS: cada mundo dá um título com buff (' + Math.round(AWL.CHANCE_TITULO * 100) + '% por vitória) — equipe no Perfil')),
        lista)), () => T.menu());
    },

    /* =================== ATUALIZAÇÕES (Update Log) =================== */
    updateNova: () => !!(AWL.UPDATES && AWL.UPDATES.length && S().updateVista !== AWL.UPDATES[0].versao),
    marcarUpdateLida() { if (AWL.UPDATES && AWL.UPDATES.length) { S().updateVista = AWL.UPDATES[0].versao; AWL.save.salvar(); } },
    dataBR: (iso) => iso.split('-').reverse().join('/'),
    /** um bloco de atualização (aberto ou fechado) */
    blocoUpdate(u, aberto, atual) {
      const lista = el('ul', { class: 'upd-lista' }, u.novidades.map((n) => el('li', null, n)));
      const box = el('div', { class: 'upd' + (aberto ? ' aberto' : '') + (atual ? ' atual' : '') },
        el('div', { class: 'upd-cab', onclick: () => { AWL.som('clique'); box.classList.toggle('aberto'); } },
          el('b', { class: 'upd-ver' }, 'v' + u.versao), el('span', { class: 'upd-nome' }, u.nome), atual ? el('span', { class: 'upd-selo' }, 'ATUAL') : null,
          el('span', { class: 'fraco upd-data' }, T.dataBR(u.data)), el('span', { class: 'upd-seta' }, '▼')),
        lista);
      return box;
    },
    atualizacoes() {
      AWL.cena = cenaFundo();
      T.marcarUpdateLida();
      const lista = el('div', { class: 'col', style: 'gap:6px;max-width:720px;margin:0 auto' }, AWL.UPDATES.map((u, i) => T.blocoUpdate(u, i === 0, i === 0)));
      UI.mostrar('atualizacoes', UI.tela('Atualizações', () => T.menu(), el('div', { class: 'conteudo' }, lista)), () => T.menu());
    },
    /** pop-up "Novidades" com a atualização mais recente (1x por update) */
    novidades() {
      const u = AWL.UPDATES[0];
      T.marcarUpdateLida();
      UI.caixa('NOVIDADES!', el('div', { class: 'col', style: 'text-align:left;max-width:520px' },
        el('div', { class: 'linha', style: 'gap:8px;align-items:baseline' }, el('b', { class: 'ouro-t', style: 'font-size:13px' }, 'v' + u.versao + ' — ' + u.nome), el('span', { class: 'fraco', style: 'font-size:8px' }, T.dataBR(u.data))),
        el('ul', { class: 'upd-lista' }, u.novidades.map((n) => el('li', null, n)))),
        [{ txt: 'Ver todas', acao: () => T.atualizacoes() }, { txt: 'Jogar!', classe: 'prim', acao: () => T.menu() }]);
    },

    /** revelação de SECRETO (diferente do Summon): tela escurece, aura preta, silhueta e o nome */
    revelarSecreto(inst, depois) {
      const d = P.dados(inst), esp = d.especial || {}, idCena = (d.base || d.id).replace(/_evo$/, '');
      let fechado = false, tFecha = null;
      const fechar = () => { if (fechado) return; fechado = true; clearTimeout(tFecha); camada.remove(); if (depois) depois(); };
      const camada = el('div', { class: 'revela-sec' });
      const mostrar = () => {
        camada.append(el('div', { class: 'rs-aura' }),
          el('img', { src: (() => { const cv = document.createElement('canvas'); cv.width = 48; cv.height = 48; AWL.sprites.desenhar(cv.getContext('2d'), d, 'parado', 0, 24, 44); return cv.toDataURL(); })(), class: 'px rs-silhueta' }),
          el('div', { class: 'rs-titulo' }, 'PERSONAGEM SECRETO'),
          el('div', { class: 'rs-info' }, UI.carta(inst), el('b', { class: 't-secreto', style: 'font-size:14px' }, d.nome.toUpperCase()),
            el('span', { class: 'fraco', style: 'font-size:8px' }, AWL.ANIMES[d.anime].nome + ' • Especial: ' + (esp.nome || '-')),
            UI.btn('Incrível!', fechar, 'prim'), el('div', { class: 'rs-barra' })));
        setTimeout(() => { AWL.som('ko'); AWL.vibrar(300); }, 1500);
        setTimeout(() => AWL.som('revelar', 6), 2300);
        tFecha = setTimeout(fechar, 7000); // some sozinho (o Auto Retry/Next continua depois)
      };
      document.getElementById('ui').append(camada);
      T._revelando = camada;
      AWL.vibrar(150);
      AWL.animSecreto(idCena, camada, mostrar);
    },

    /* =================== ORBE DO MONARCA =================== */
    orbe() {
      AWL.cena = cenaFundo();
      const s = S(), o = s.orbe, O = AWL.ORBE;
      const centro = el('div', { class: 'orbe-centro' + (O.sombras.every((k) => o[k]) ? ' cheia' : '') }, el('div', { class: 'orbe-bola' }));
      const slots = O.sombras.map((k, i) => {
        const dEvo = AWL.personagens.porId(k + '_evo') || AWL.personagens.porId(k), d0 = AWL.personagens.porId(k);
        return el('div', { class: 'orbe-slot s' + i + (o[k] ? ' aceso' : ''), onclick: () => { if (o[k]) { UI.aviso(d0.nome + ' já está na Orbe', '#b39dff'); return; } AWL.som('clique'); T.escolherSombra(k); } },
          el('img', { src: AWL.sprites.retratoURL(dEvo, 48), class: 'px' }), el('b', null, dEvo.nome), el('small', null, o[k] ? '✔ ACESO' : 'vazio — toque'));
      });
      const sungs = s.colecao.filter((c) => c.id === O.sung).sort((a, b) => b.nivel - a.nivel);
      const adagas = el('div', { class: 'painel adagas' },
        el('div', { class: 'linha', style: 'gap:8px;align-items:center' }, el('span', { style: 'font-size:26px;font-family:system-ui' }, '🗡️'),
          el('div', { class: 'col', style: 'gap:3px;text-align:left;flex:1' }, el('b', { class: 't-warlord', style: 'font-size:11px' }, 'ADAGAS DO MONARCA x' + o.adagas),
            el('span', { class: 'fraco', style: 'font-size:7px;line-height:1.7' }, 'Acenda as 4 sombras para forjar as Adagas. Use no Sung Jin-Woo (Mítico) para ele virar o Monarca das Sombras (WARLORD), mantendo nível, XP e trait.')),
          o.adagas ? (sungs.length ? UI.btn('Usar no Sung', () => T.usarAdagas(sungs[0].uid, () => T.orbe()), 'prim') : el('span', { class: 'fraco', style: 'font-size:7px' }, 'Você não tem o Sung (Mítico)')) : null));
      UI.mostrar('orbe', UI.tela('Orbe do Monarca', () => T.inventario(), el('div', { class: 'conteudo' },
        el('div', { class: 'orbe-arena' }, centro, slots), adagas)), () => T.inventario());
    },
    /** lista as cópias da sombra para sacrificar (só evoluídas são aceitas) */
    escolherSombra(k) {
      const s = S(), d0 = AWL.personagens.porId(k), copias = s.colecao.filter((c) => c.id === k).sort((a, b) => (b.evoluido ? 1 : 0) - (a.evoluido ? 1 : 0) || b.nivel - a.nivel);
      if (!copias.length) { AWL.som('erro'); UI.aviso('Você não tem o ' + d0.nome, '#ff5252'); return; }
      const grade = el('div', { class: 'grade', style: 'max-height:50vh;overflow:auto' });
      let caixa;
      copias.forEach((c) => grade.append(UI.carta(c, { aoClicar: () => {
        const ch = P.checarSombra(c, k);
        if (ch.erro) { AWL.som('erro'); UI.aviso(ch.erro, '#ff5252'); return; }
        caixa.fechar();
        UI.confirmar('Sacrificar ' + P.dados(c).nome + '?', P.dados(c).nome + ' LV' + c.nivel + ' será consumido pela Orbe para sempre. Não dá para desfazer.', () => {
          const r = P.sacrificarSombra(c.uid, k);
          if (r.erro) { UI.aviso(r.erro, '#ff5252'); return; }
          AWL.som('revelar', 4); AWL.vibrar(120);
          T.orbe();
          if (r.adagas) UI.caixa('ADAGAS DO MONARCA!', el('div', { class: 'col', style: 'align-items:center' }, el('span', { style: 'font-size:46px;font-family:system-ui' }, '🗡️🗡️'),
            el('p', null, 'As 4 sombras se uniram na Orbe e forjaram as Adagas do Monarca. Use no Sung Jin-Woo!')), [{ txt: 'Incrível!', classe: 'prim' }]);
        }, 'Sacrificar', 'perigo');
      } })));
      caixa = UI.caixa('Escolha o ' + d0.nome + ' (precisa estar ASCENDIDO ★)', grade, [{ txt: 'Fechar' }]);
    },
    usarAdagas(uid, depois) {
      const inst = P.inst(uid);
      UI.confirmar('Despertar o Monarca?', 'Usa 1 Adagas do Monarca. Sung Jin-Woo LV' + inst.nivel + ' vira Sung Jin-Woo (Monarca) — raridade WARLORD. Mantém nível, XP e trait.', () => {
        const r = P.despertarMonarca(uid);
        if (r.erro) { AWL.som('erro'); UI.aviso(r.erro, '#ff5252'); return; }
        T.arise(inst, depois);
      }, 'ARISE!', 'roxo');
    },
    /** animação: tela escurece, sombras sobem do chão, ARISE, revela o Warlord */
    arise(inst, depois) {
      const d = P.dados(inst), O = AWL.ORBE;
      const camada = el('div', { class: 'arise' });
      for (let i = 0; i < 18; i++) {
        const sd = AWL.personagens.porId(O.sombras[i % 4] + (i % 3 ? '' : '_evo')) || AWL.personagens.porId(O.sombras[i % 4]);
        camada.append(el('img', { src: AWL.sprites.retratoURL(sd, 48), class: 'px arise-sombra', style: 'left:' + (4 + (i * 53) % 92) + '%;animation-delay:' + (0.5 + (i % 6) * 0.18 + Math.floor(i / 6) * 0.12).toFixed(2) + 's;--esc:' + (0.8 + (i % 3) * 0.25) }));
      }
      camada.append(el('div', { class: 'arise-txt' }, 'ARISE'));
      const rev = el('div', { class: 'arise-rev' }, UI.carta(inst), el('b', { class: 't-warlord', style: 'font-size:14px' }, d.nome.toUpperCase()), el('div', { class: 't-warlord', style: 'font-size:10px' }, 'WARLORD'),
        el('p', { class: 'fraco', style: 'font-size:8px' }, 'LV' + inst.nivel + ' • nível, XP e trait mantidos'), UI.btn('Continuar', () => { camada.remove(); (depois || T.menu)(); }, 'prim'));
      camada.append(rev);
      document.getElementById('ui').append(camada);
      AWL.som('suspense');
      setTimeout(() => { AWL.som('ko'); AWL.vibrar(200); }, 1700);
      setTimeout(() => { AWL.som('revelar', 6); AWL.vibrar(300); }, 3300);
    },

    /* =================== RAID: GATE DO MONARCA =================== */
    raid() {
      AWL.cena = cenaFundo();
      const s = S(), R = AWL.RAID, sung = AWL.personagens.porId(R.drop), lista = el('div', { class: 'desafios' });
      R.atos.forEach((A, i) => {
        const lib = P.raidAtoLiberado(i), mini = AWL.mapas.miniatura(A.mapa, 200, 70); mini.className = 'cen';
        const E = A.estrelas;
        lista.append(el('div', { class: 'desafio raid-ato' + (lib ? '' : ' bloq'), style: 'border-color:' + ['#7c4dff', '#b45cff', '#ff3df0'][i] },
          el('h4', { style: 'margin:0;color:' + ['#b39dff', '#d39bff', '#ff8af5'][i] }, 'Ato ' + (i + 1) + ' — ' + A.nome),
          mini,
          el('div', { style: 'font-size:7px', class: 'fraco' }, (A.legend ? AWL.PARTIDA.ondasLegend + ' waves (Legend)' : AWL.PARTIDA.ondas + ' waves') + (A.mods.vida ? ' • inimigos +' + Math.round((A.mods.vida - 1) * 100) + '% vida' : '') + (A.mods.vel ? ' • +' + Math.round((A.mods.vel - 1) * 100) + '% velocidade' : '')),
          el('div', { class: 'linha', style: 'gap:6px;align-items:center' }, el('img', { src: AWL.sprites.retratoURL(sung, 32), class: 'px', style: 'width:32px;height:32px' }),
            el('div', { class: 'col', style: 'gap:2px' }, el('b', { class: 't-mitico', style: 'font-size:10px' }, 'Sung: ' + Math.round(A.chance * 100) + '%'), el('span', { class: 'fraco', style: 'font-size:6px' }, 'chance por vitória'))),
          el('div', { class: 'linha', style: 'gap:4px;flex-wrap:wrap' },
            el('span', { class: 'estrela-qtd' }, el('i', { class: 'ico-ouro' }), ' ' + U.fmt(A.ouro)), el('span', { class: 'estrela-qtd' }, el('i', { class: 'ico-gema' }), ' ' + A.gemas),
            el('span', { class: 'estrela-qtd' }, UI.estrela('amarela', 11), ' ' + E.amarela), el('span', { class: 'estrela-qtd' }, UI.estrela('azul', 11), UI.estrela('vermelha', 11), UI.estrela('rosa', 11), ' ' + E.coloridas)),
          el('div', { class: 'fraco', style: 'font-size:7px' }, s.raid.vezes[i] ? 'Vencido ' + s.raid.vezes[i] + 'x' : 'Nunca vencido'),
          lib ? T.botaoMacro({ raid: i }) : null,
          lib ? UI.btn('Entrar no Gate', () => { if (!P.equipe().length) { UI.aviso('Monte sua equipe primeiro!'); return; } T.jogar({ raid: i }); }, 'prim')
            : el('div', { class: 'fraco', style: 'text-align:center;font-size:8px' }, '🔒 Vença o Ato ' + i)));
      });
      UI.mostrar('raid', UI.tela('Raid — ' + R.nome, () => T.menu(), el('div', { class: 'conteudo' },
        el('div', { class: 'painel raid-topo', style: 'margin-bottom:10px' },
          el('img', { src: AWL.sprites.retratoURL(sung, 48), class: 'px', style: 'width:56px;height:56px' }),
          el('div', { class: 'col', style: 'gap:4px;text-align:left' }, el('b', { class: 't-mitico', style: 'font-size:12px' }, 'SUNG JIN-WOO — o Monarca das Sombras'),
            el('span', { style: 'font-size:8px;line-height:1.8' }, 'Derrote-o no fim do Gate e ele pode se juntar a você. Quanto mais difícil o ato, maior a chance. A Raid é a ÚNICA forma de conseguir o Sung.'),
            s.raid.sung ? el('span', { class: 'verde-t', style: 'font-size:8px' }, '✔ Você já conseguiu o Sung ' + s.raid.sung + 'x') : null)),
        lista)), () => T.menu());
    },

    /* =================== PORTAIS =================== */
    cartaoPortal(p, acao) {
      const PT = AWL.PORTAIS, T0 = PT.tiers[p.tier], B = PT.bencaos[p.bencao], def = AWL.mapas.def(p.mapa);
      const mini = AWL.mapas.miniatura(p.mapa, 200, 64); mini.className = 'cen';
      return el('div', { class: 'desafio portal-card portal-' + p.tier, style: 'border-color:' + T0.cor },
        el('div', { class: 'linha', style: 'justify-content:space-between;align-items:center' }, el('h4', { style: 'margin:0;color:' + T0.cor }, '🌀 ' + T0.nome), el('span', { class: 'fraco', style: 'font-size:7px' }, def ? def.nome : p.mapa)),
        mini,
        el('div', { class: 'col', style: 'gap:3px' },
          p.maldicoes.map((k) => { const m = AWL.MODIFICADORES[k]; return el('div', { class: 'modif' }, el('span', { style: 'font-family:system-ui' }, m.ic), ' ', el('b', { class: 'verm-t' }, m.nome), el('span', { class: 'fraco' }, ' — ' + m.desc)); }),
          el('div', { class: 'modif' }, el('span', { style: 'font-family:system-ui' }, B.ic), ' ', el('b', { class: 'verde-t' }, 'Bênção: ' + B.nome), el('span', { class: 'fraco' }, ' — ' + B.desc))),
        acao);
    },
    portais() {
      AWL.cena = cenaFundo();
      const s = S(), PT = AWL.PORTAIS, inv = s.portais.inv.slice().sort((a, b) => PT.ordem.indexOf(b.tier) - PT.ordem.indexOf(a.tier)), esta = AWL.personagens.porId(PT.drop);
      const lista = el('div', { class: 'desafios' });
      for (const p of inv) {
        const modo = { portal: p.id, tier: p.tier, mapaP: p.mapa };
        lista.append(T.cartaoPortal(p, el('div', { class: 'col', style: 'gap:4px' }, T.botaoMacro(modo),
          UI.btn('Abrir portal', () => { if (!P.equipe().length) { UI.aviso('Monte sua equipe primeiro!'); return; } T.jogar(modo); }, 'prim'))));
      }
      const T0 = (t) => PT.tiers[t];
      UI.mostrar('portais', UI.tela('Portais (' + inv.length + '/' + PT.max + ')', () => T.menu(), el('div', { class: 'conteudo' },
        el('div', { class: 'painel raid-topo', style: 'margin-bottom:10px' },
          el('img', { src: AWL.sprites.retratoURL(esta, 48), class: 'px', style: 'width:56px;height:56px' }),
          el('div', { class: 'col', style: 'gap:4px;text-align:left' },
            el('b', { class: 't-secreto', style: 'font-size:11px' }, 'ESTAROSSA — o Mandamento do Amor'),
            el('span', { style: 'font-size:7px;line-height:1.9' }, 'Cada portal leva a um mapa aleatório, com maldições e uma bênção. O portal é gasto ao abrir. No fim, o Estarossa pode se juntar a você: ',
              el('b', null, Math.round(T0('raro').chance * 100) + '% no Raro, ' + Math.round(T0('lendario').chance * 100) + '% no Lendário'), ' (garantido em ' + PT.pity + ' vitórias desses portais: faltam ' + Math.max(0, PT.pity - s.portais.pity) + ').'),
            el('span', { class: 'fraco', style: 'font-size:6px;line-height:1.8' }, 'Vencer pode dar um portal do tipo de cima. Portais caem nas vitórias (mais no Reino de Britannia e no Legend dele).'),
            s.portais.estarossa ? el('span', { class: 'verde-t', style: 'font-size:7px' }, '✔ Você já conseguiu o Estarossa ' + s.portais.estarossa + 'x') : null)),
        el('div', { class: 'linha', style: 'justify-content:center;gap:6px;margin-bottom:8px' },
          UI.btn('Comprar Portal Comum (' + PT.loja + ' gemas)', () => { const r = P.comprarPortal(); if (!r.ok) UI.aviso(r.msg); else { AWL.som('moeda'); T.portais(); } }, 'peq')),
        inv.length ? lista : el('p', { class: 'fraco', style: 'text-align:center;font-size:8px' }, 'Nenhum portal. Vença atos para conseguir!'))), () => T.menu());
    },

    /* =================== CHALLENGE =================== */
    desafio() {
      AWL.cena = cenaFundo();
      const lista = el('div', { class: 'desafios' }), relogios = [];
      const tempo = (ms) => { ms = Math.max(0, ms); const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60, ss = s % 60;
        const p2 = (n) => String(n).padStart(2, '0'); return (d ? d + 'd ' : '') + (d || h ? p2(h) + ':' : '') + p2(m) + ':' + p2(ss); };
      for (const tipo in AWL.DESAFIOS) {
        const D = AWL.DESAFIOS[tipo], c = P.desafio(tipo), f = AWL.FASES[c.fi], E = D.estrelas;
        const chefe = AWL.personagens.porId(c.ai === 4 ? f.inimigos.final : f.inimigos.chefe[c.ai % f.inimigos.chefe.length]);
        const mini = AWL.mapas.miniatura(AWL.mapaDe(f, c.ai, false), 200, 70); mini.className = 'cen';
        const rel = el('b', { class: 'relogio' }, tempo(c.fim - Date.now())); relogios.push([rel, c.fim]);
        const modo = { fi: c.fi, ai: c.ai, desafio: tipo, periodo: c.periodo, mods: c.mods, lista: c.lista };
        lista.append(el('div', { class: 'desafio' + (c.feito ? ' feito' : ''), style: 'border-color:' + D.cor },
          el('div', { class: 'linha', style: 'justify-content:space-between' }, el('h4', { style: 'color:' + D.cor + ';margin:0' }, D.nome), el('span', { class: 'fraco', style: 'font-size:7px' }, 'reseta em ', rel)),
          mini,
          el('div', { style: 'font-size:8px' }, f.nome + ' • Ato ' + (c.ai + 1) + ' • Chefe: ', el('span', { class: 't-' + chefe.raridade }, chefe.nome)),
          el('div', { class: 'col', style: 'gap:3px' }, c.lista.map((k) => { const m = AWL.MODIFICADORES[k]; return el('div', { class: 'modif' }, el('span', { style: 'font-family:system-ui' }, m.ic), ' ', el('b', null, m.nome), el('span', { class: 'fraco' }, ' — ' + m.desc)); })),
          el('div', { class: 'linha', style: 'gap:4px;flex-wrap:wrap' }, el('span', { class: 'estrela-qtd' }, UI.estrela('amarela', 11), ' ' + E.amarela),
            el('span', { class: 'estrela-qtd' }, UI.estrela('azul', 11), UI.estrela('vermelha', 11), UI.estrela('rosa', 11), ' ' + E.coloridas + (E.minCada ? ' (mín. ' + E.minCada + ' de cada)' : ' aleatórias')),
            el('span', { class: 'fraco', style: 'font-size:7px' }, '+ recompensas do ato')),
          c.feito ? el('div', { class: 'verde-t', style: 'text-align:center;font-size:9px' }, '✔ CONCLUÍDO — volte no próximo reset')
            : el('div', { class: 'col', style: 'gap:4px' }, T.botaoMacro(modo), UI.btn('Jogar!', () => { if (!P.equipe().length) { UI.aviso('Monte sua equipe primeiro!'); return; } T.jogar(modo); }, 'prim'))));
      }
      const raiz = UI.tela('Challenge', () => T.menu(), el('div', { class: 'conteudo' },
        el('div', { class: 'painel', style: 'margin-bottom:10px;font-size:8px;line-height:2;text-align:center' },
          'Fases que você já concluiu, com modificadores. Cada Challenge dá estrelas UMA vez por reset.', el('br'),
          el('span', { class: 'ouro-t' }, 'Estrelas servem na Máquina de Craft para ascender Míticos.')), lista));
      UI.mostrar('desafio', raiz, () => T.menu());
      const iv = setInterval(() => {
        if (!raiz.isConnected) { clearInterval(iv); return; }
        for (const [r, fim] of relogios) { r.textContent = tempo(fim - Date.now()); if (fim <= Date.now()) { clearInterval(iv); T.desafio(); return; } }
      }, 1000);
    },

    /* =================== PARTIDA =================== */
    jogar(modo) {
      const eq = P.equipe();
      if (!eq.length) { UI.aviso('Monte sua equipe primeiro!'); return; }
      const macro = T.macroEscolhida(modo);
      if (macro) {
        const falta = AWL.macro.faltando(macro, eq);
        if (falta.length && !S().opcoes.macroPular) {
          UI.caixa('Falta unidade', el('div', { class: 'col', style: 'font-size:8px;line-height:1.8' },
            el('p', null, 'A macro "' + macro.nome + '" usa: ', el('b', { class: 'verm-t' }, falta.map(AWL.macro.nomeDe).join(', ')), ' — que não está na sua equipe.'),
            el('p', { class: 'fraco' }, 'Coloque na equipe, escolha outra macro, ou ligue "Pular passos de unidades que faltam" nas Opções.')),
            [{ txt: 'OK' }, { txt: 'Equipe', acao: () => T.equipe() }]);
          return false;
        }
      }
      T._modo = modo;
      const td = TD();
      if (modo.portal) {
        const p = P.portal(modo.portal); if (!p) { UI.aviso('Esse portal já foi aberto'); T.portais(); return false; }
        const T0 = AWL.PORTAIS.tiers[p.tier];
        Object.assign(modo, { fi: AWL.FASES.findIndex((x) => x.id === AWL.PORTAIS.fase), ai: T0.ai, legend: T0.legend, mods: P.modsPortal(p), mapaRaid: p.mapa, tier: p.tier, mapaP: p.mapa });
      }
      if (modo.raid != null) { const A = AWL.RAID.atos[modo.raid]; Object.assign(modo, { fi: AWL.FASES.findIndex((x) => x.id === AWL.RAID.fase), ai: 4, legend: A.legend, mods: A.mods, mapaRaid: A.mapa }); }
      td.iniciar({ fi: modo.fi, ai: modo.ai, legend: modo.legend, mods: modo.mods, fase: modo.raid != null ? P.faseRaid() : modo.portal ? P.fasePortal() : null, mapa: modo.torre ? AWL.evTorre(modo.torre).torre.mapa : modo.mapaRaid || null, infinito: !!modo.torre, torre: modo.torre ? AWL.evTorre(modo.torre).torre : null, equipe: eq, aoTerminar: (r) => T.fimPartida(modo, r) });
      if (modo.torre) { const EVt = AWL.evTorre(modo.torre); td.aviso = { txt: EVt.torre.aviso, t: 0, cor: EVt.cor }; }
      if (modo.portal) td.aviso = { txt: AWL.PORTAIS.tiers[modo.tier].nome.toUpperCase() + ': ' + P.portal(modo.portal).maldicoes.map((k) => AWL.MODIFICADORES[k].nome).join(' + '), t: 0, cor: AWL.PORTAIS.tiers[modo.tier].cor };
      if (modo.raid != null) td.aviso = { txt: 'RAID — ' + AWL.RAID.atos[modo.raid].nome.toUpperCase(), t: 0, cor: '#b45cff' };
      if (modo.desafio) td.aviso = { txt: AWL.DESAFIOS[modo.desafio].nome.toUpperCase() + ': ' + modo.lista.map((k) => AWL.MODIFICADORES[k].nome).join(' + '), t: 0, cor: AWL.DESAFIOS[modo.desafio].cor };
      td.vel = S().opcoes.vel || 1;
      if (td.vel === 3 && !P.temGamepass('vel3')) td.vel = 2;
      if (macro) { AWL.macro.iniciar(td, macro, S().opcoes.macroPular); td.aviso = { txt: '▶ MACRO: ' + macro.nome, t: 0, cor: '#69f0ae' }; }
      const hud = T.montarHUD(td);
      AWL.cena = {
        passo() { if (AWL.entrada.apertou('pausa')) T.pausar(); td.passo(); hud.atualizar(); },
        desenhar(c) { td.desenhar(c); },
      };
      UI.mostrar('partida', hud.raiz, () => T.pausar());
    },
    /** monta a interface da partida (barra de cima, unidades, painel) */
    montarHUD(td) {
      const raiz = el('div', { class: 'sobre-canvas partida' });
      // coordenadas do toque → pixels internos do canvas
      const pos = (e) => {
        const r = document.getElementById('tela').getBoundingClientRect();
        return { x: (e.clientX - r.left) / r.width * AWL.LARG, y: (e.clientY - r.top) / r.height * AWL.ALT };
      };
      const mundo = (e) => { const p = pos(e); return td.paraMundo(p.x, p.y); };
      const tocar = (w, mouse) => {
        const r = td.tocar(w.x, w.y, mouse);
        if (r === 'yen') UI.aviso('¥ insuficiente', '#ff5252');
        else if (r === 'limite') UI.aviso('Limite de cópias em campo', '#ff5252');
        else if (mouse && r && r.startsWith('invalido:')) UI.aviso(td.TXT_MOTIVO[r.slice(9)] || 'Não dá para colocar aí', '#ff5252');
        else if (r && r.startsWith('mover:')) UI.aviso(td.TXT_MOTIVO[r.slice(6)] || 'Não dá para colocar aí', '#ff5252');
        redesenharPainel(); barra();
      };
      /* mouse: clica e age na hora. Dedo: age ao SOLTAR (se não arrastou). Arrastar com 1 dedo move a prévia
       * (colocando) ou o mapa (com zoom); 2 dedos = pinça (zoom) + arrastar. */
      const dedos = new Map();
      let gesto = null; // { tipo: 'toque'|'arrasto'|'pinca', ... }
      const distDedos = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
      const meioDedos = () => { const [a, b] = [...dedos.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
      raiz.addEventListener('pointerdown', (e) => {
        if (e.target !== raiz) return;
        const somb = td.colocando == null && !td.movendo && td.estado !== 'fim' && !td.cutin ? td.unidadeNoPonto(mundo(e).x, mundo(e).y, 8) : null;
        if (somb && somb.sombra && (e.pointerType === 'mouse' ? e.button === 0 : dedos.size === 0)) { // arrastar uma sombra (grátis)
          try { raiz.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
          if (e.pointerType !== 'mouse') dedos.set(e.pointerId, pos(e));
          gesto = { tipo: 'sombra', u: somb, ini: pos(e), moveu: false, mouse: e.pointerType === 'mouse' };
          return;
        }
        if (e.pointerType === 'mouse') {
          if (e.button === 0) tocar(mundo(e), true);
          else { gesto = { tipo: 'mouse-arrasto', ult: pos(e) }; try { raiz.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } } // botão direito/meio arrasta o mapa
          return;
        }
        try { raiz.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
        dedos.set(e.pointerId, pos(e));
        if (dedos.size === 2) gesto = { tipo: 'pinca', d0: distDedos(), z0: td.cam.z, m: meioDedos() };
        else if (dedos.size === 1) gesto = { tipo: 'toque', ini: pos(e), ult: pos(e) };
      });
      raiz.addEventListener('pointermove', (e) => {
        if (gesto && gesto.tipo === 'sombra') {
          const p = pos(e);
          if (!gesto.moveu && Math.hypot(p.x - gesto.ini.x, p.y - gesto.ini.y) > 4) gesto.moveu = true;
          if (gesto.moveu) { const w = td.paraMundo(p.x, p.y); td.arrasto = { u: gesto.u, x: w.x, y: w.y }; }
          return;
        }
        if (e.pointerType === 'mouse') {
          if (gesto && gesto.tipo === 'mouse-arrasto') { const p = pos(e); td.arrastarCam(p.x - gesto.ult.x, p.y - gesto.ult.y); gesto.ult = p; return; }
          if (e.target === raiz) { const w = mundo(e); td.mover(w.x, w.y); } return;
        }
        if (!dedos.has(e.pointerId) || !gesto) return;
        const p = pos(e); dedos.set(e.pointerId, p);
        if (gesto.tipo === 'pinca' && dedos.size >= 2) {
          const m = meioDedos();
          td.zoom(gesto.z0 * distDedos() / Math.max(1, gesto.d0), m.x, m.y);
          td.arrastarCam(m.x - gesto.m.x, m.y - gesto.m.y); gesto.m = m;
          return;
        }
        if (gesto.tipo === 'toque' && Math.hypot(p.x - gesto.ini.x, p.y - gesto.ini.y) > 6) gesto.tipo = 'arrasto';
        if (gesto.tipo === 'arrasto') {
          if (td.colocando != null) { const w = td.paraMundo(p.x, p.y); td.mover(w.x, w.y); barra(); } // prévia segue o dedo
          else td.arrastarCam(p.x - gesto.ult.x, p.y - gesto.ult.y);
        }
        gesto.ult = p;
      });
      const soltar = (e) => {
        if (gesto && gesto.tipo === 'sombra') {
          const g = gesto; gesto = null; dedos.delete(e.pointerId); td.arrasto = null;
          const w = td.paraMundo(pos(e).x, pos(e).y);
          if (e.type !== 'pointerup') return;
          if (!g.moveu) { tocar(w, g.mouse); return; }
          if (!td.unidades.includes(g.u)) return;
          const r = td.moverSombra(g.u, w.x, w.y);
          if (r !== 'ok') UI.aviso(td.TXT_MOTIVO[r] || 'Não dá para colocar aí', '#ff5252');
          td.sel = g.u; redesenharPainel();
          return;
        }
        if (e.pointerType === 'mouse') { if (gesto && gesto.tipo === 'mouse-arrasto') gesto = null; return; }
        if (!dedos.has(e.pointerId)) return;
        const p = dedos.get(e.pointerId); dedos.delete(e.pointerId);
        if (gesto && gesto.tipo === 'toque' && dedos.size === 0 && e.type === 'pointerup') tocar(td.paraMundo(p.x, p.y), false);
        if (dedos.size === 0) gesto = null; else if (gesto && gesto.tipo === 'pinca') gesto = { tipo: 'arrasto-fim', ult: [...dedos.values()][0] };
      };
      raiz.addEventListener('pointerup', soltar);
      raiz.addEventListener('pointercancel', soltar);
      raiz.addEventListener('contextmenu', (e) => e.preventDefault());
      raiz.addEventListener('wheel', (e) => { // PC: roda do mouse dá zoom no ponto do cursor
        if (e.target !== raiz) return;
        e.preventDefault(); const p = pos(e); td.zoom(td.cam.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15), p.x, p.y);
      }, { passive: false });

      // ----- barra de cima -----
      const txtOnda = el('b'), txtVida = el('b'), txtYen = el('b', { class: 'ouro-t' }), txtYenAmigo = el('b', { style: 'color:#4dd0ff' }), vidaBarra = el('i');
      // 1x → 2x → 3x (gamepass) → 1x
      const bVel = UI.btn('1x', () => {
        let nv = 1;
        if (td.vel === 1) nv = 2;
        else if (td.vel === 2 && P.temGamepass('vel3')) nv = 3;
        else if (td.vel === 2) UI.aviso('3x é gamepass — compre na Loja com esmeraldas', '#2ee87a');
        td.definir('vel', nv);
        if (!td.coop) S().opcoes.vel = td.vel; AWL.save.salvar(); td.registrar('vel', null, { vel: td.vel }); bVel.textContent = td.vel + 'x'; bVel.classList.toggle('on', td.vel > 1);
      }, 'peq');
      bVel.textContent = td.vel + 'x'; bVel.classList.toggle('on', td.vel > 1);
      const bOnda = UI.btn('▶ Começar', () => td.pularEspera(), 'peq prim');
      if (!td.coop) td.autoSkip = !!S().opcoes.autoSkip;
      const bAuto = UI.btn('AUTO', () => { td.definir('autoSkip', !td.autoSkip); if (!td.coop) S().opcoes.autoSkip = td.autoSkip; AWL.save.salvar(); bAuto.classList.toggle('on', td.autoSkip); UI.aviso('Auto skip ' + (td.autoSkip ? 'ligado' : 'desligado'), td.autoSkip ? '#69f0ae' : '#ffd54f'); }, 'peq');
      bAuto.title = 'Auto skip: começa a próxima wave sozinho'; bAuto.classList.toggle('on', td.autoSkip);
      const autos = T.botoesAuto();
      // Unit Manager (Tab no PC): painel com todas as unidades em campo
      const um = AWL.unitManager(td, { depois: () => { redesenharPainel(); barra(); }, mudou: (on) => { raiz.classList.toggle('um-on', on); bUM.classList.toggle('on', on); } });
      const bUM = UI.btn('UNIDADES', () => um.alternar(), 'peq um-abrir');
      bUM.title = 'Unit Manager (F ou Tab)';
      // MACRO: gravar (círculo vermelho) e indicador da reprodução
      const MC = AWL.macro;
      const bRec = UI.btn('', () => {
        if (td.estado === 'fim') return;
        if (td.macro && !td.macro.fim) { UI.aviso('Pare a macro antes de gravar', '#ff5252'); return; }
        if (!td.gravacao) {
          MC.comecarGravacao(td, T._modo);
          UI.aviso(td.gravacao.depois ? 'Gravando! (unidades já colocadas não entram na macro)' : 'Gravando macro...', '#ff5252');
        } else {
          const g = td.gravacao;
          UI.confirmar('Parar gravação', g.passos.length + ' passos gravados. Parar agora?', () => { td.gravacao = null; if (g.passos.length) T.salvarGravacao(g); });
        }
      }, 'peq rec-btn');
      bRec.title = 'Gravar Macro'; bRec.append(el('i', { class: 'rec-bola' }));
      const recInd = el('div', { class: 'rec-ind' });
      const mTxt = el('div', { class: 'macro-prox' }), mNome = el('b');
      const bMPausa = UI.btn('Pausar', () => { const R = td.macro; if (!R) return; R.pausado = !R.pausado; UI.aviso(R.pausado ? 'Macro pausada — jogue à vontade' : 'Macro continuando', '#ffd54f'); }, 'peq');
      const macroInd = el('div', { class: 'macro-ind' }, el('div', { class: 'linha', style: 'gap:4px;flex-wrap:nowrap' }, el('span', { class: 'macro-play' }, '▶ MACRO'), mNome), mTxt,
        el('div', { class: 'linha', style: 'gap:3px' }, bMPausa, UI.btn('Parar', () => { td.macro = null; UI.aviso('Macro parada', '#ff5252'); }, 'peq perigo')));
      const topo = el('div', { class: 'hud-topo' },
        UI.btn('II', () => T.pausar(), 'peq'),
        el('div', { class: 'hud-box' }, 'WAVE ', txtOnda),
        el('div', { class: 'hud-box vida' }, el('span', { class: 'verm-t' }, '♥'), el('div', { class: 'barra' }, vidaBarra), txtVida),
        el('div', { class: 'hud-box' }, el('span', { class: 'ouro-t' }, '¥'), txtYen),
        td.coop ? el('div', { class: 'hud-box', title: 'Dinheiro do amigo' }, el('span', { style: 'color:#4dd0ff' }, '👥'), txtYenAmigo) : null,
        bVel, bAuto, ...(td.coop ? [] : autos), bUM, td.coop ? null : bRec, bOnda);

      // ----- barra de unidades -----
      const slots = el('div', { class: 'hud-unidades' });
      const slotEls = td.equipe.map((s, i) => {
        const custo = td.custo(s);
        const cont = el('span', { class: 'cont' });
        const b = el('div', { class: 'hud-slot r-' + s.d.raridade, onclick: () => {
          AWL.som('clique');
          td.sel = null;
          if (td.colocando === i) { td.colocando = null; td.fantasma = null; }
          else {
            const st = td.podeColocar(i);
            if (st === 'limite') { UI.aviso('Limite: ' + td.limite(s.d, s.inst) + ' em campo (' + (s.inst.trait === 'heroi_tempo' ? 'Herói do Tempo' : AWL.RARIDADES[s.d.raridade].nome) + ')', '#ff5252'); return; }
            td.colocando = i; td.fantasma = null;
          }
          redesenharPainel(); barra();
        } },
        el('img', { src: AWL.sprites.retratoURL(s.d, 48) }),
        el('span', { class: 'num-slot' }, String(i + 1)),
        T.dicaSlot(s, i),
        el('span', { class: 'custo' }, '¥' + custo), cont,
        s.inst && s.inst.trait && AWL.TRAITS[s.inst.trait] ? AWL.imgTrait(s.inst.trait, 15, 'trait-ico hud-trait') : null,
        el('span', { class: 'aoe-mini' }, s.d.farm ? '¥' : AWL.AOE[s.d.aoe.tipo].icone),
        s.d.tipo && s.d.tipo !== 'terrestre' ? el('span', { class: 'tipo-mini' }, AWL.TIPOS_UNIDADE[s.d.tipo].icone) : null);
        b._cont = cont; b._custo = custo;
        slots.append(b);
        return b;
      });
      AWL._slotsPartida = slotEls; // teclas 1..6 escolhem a unidade (principal.js)
      // atalhos do PC (principal.js): Q evolui, E especial, X vende, F Unit Manager, V velocidade, Esc cancela
      AWL._hud = {
        evo: () => { if (td.sel) bEvo.click(); },
        esp: () => { if (td.sel && !bEsp.disabled) bEsp.click(); },
        vender: () => { if (td.sel && bVend) bVend.click(); },
        vel: () => bVel.click(),
        um: () => um.alternar(),
        cancelar() {
          if (td.colocando != null) { td.colocando = null; td.fantasma = null; barra(); return true; }
          if (td.sel) { td.sel = null; redesenharPainel(); return true; }
          return false;
        },
      };
      for (let i = td.equipe.length; i < AWL.TAM_EQUIPE; i++) slots.append(el('div', { class: 'hud-slot vazio' }));
      const dica = el('div', { class: 'hud-dica' });

      // ----- painel da unidade selecionada -----
      const painel = el('div', { class: 'hud-painel' });
      let painelDe = null, painelEvo = -1, bVend = null;
      const bEsp = el('button', { class: 'btn peq azul' });
      const bEvo = el('button', { class: 'btn peq verde' });
      function redesenharPainel() {
        const u = td.sel;
        painelDe = u; painelEvo = u ? u.evo : -1;
        painel.innerHTML = '';
        painel.style.display = u ? '' : 'none';
        if (!u) return;
        painel.classList.toggle('esq', u.x > 300); // não cobre a unidade
        const a = u.a, d = u.d, prox = td.custoEvo(u);
        if (!td.ehMinha(u)) { // co-op: unidade do amigo (só olha)
          bVend = null;
          painel.append(el('div', { class: 'linha', style: 'flex-wrap:nowrap' }, el('img', { src: AWL.sprites.retratoURL(d, 32), class: 'px', style: 'width:28px;height:28px' }),
            el('div', { style: 'flex:1;min-width:0' }, el('div', { class: 't-' + d.raridade, style: 'font-size:8px' }, d.nome), el('div', { style: 'font-size:6px;color:#4dd0ff' }, 'De ' + (td.coop.nomes[u.jog] || 'amigo') + ' • EVO ' + u.evo)),
            el('button', { class: 'btn peq fechar', onclick: () => { td.sel = null; redesenharPainel(); } }, '✖')),
            a.farm ? null : el('div', { class: 'atrib mini' }, el('span', { class: 'fraco' }, 'Dano'), el('span', null, U.fmt(a.dano)), el('span', { class: 'fraco' }, 'Alcance'), el('span', null, num(a.alcance))));
          return;
        }
        if (u.sombra) { bVend = null; painel.append(...T.painelSombra(td, u, redesenharPainel)); return; }
        const t = u.inst.trait && AWL.TRAITS[u.inst.trait];
        painel.append(...[
          el('div', { class: 'linha', style: 'flex-wrap:nowrap' }, el('img', { src: AWL.sprites.retratoURL(d, 32), class: 'px', style: 'width:28px;height:28px' }),
            el('div', { style: 'flex:1;min-width:0' }, el('div', { class: 't-' + d.raridade, style: 'font-size:8px' }, d.nome), el('div', { class: 'fraco', style: 'font-size:6px' }, 'LV' + u.inst.nivel + ' • EVO ' + u.evo + '/' + d.evolucoes.length + (a.farm ? '' : ' • ' + AWL.TIPOS_UNIDADE[a.tipo].icone + ' ' + AWL.TIPOS_UNIDADE[a.tipo].nome))),
            el('button', { class: 'btn peq fechar', onclick: () => { td.sel = null; redesenharPainel(); } }, '✖')),
          a.farm
            ? el('div', { class: 'atrib mini' }, el('span', { class: 'fraco' }, 'Renda'), el('span', { class: 'ouro-t' }, '+' + a.renda + '¥/wave'), el('span', { class: 'fraco' }, 'Já rendeu'), el('span', null, u.renda + '¥'))
            : el('div', { class: 'atrib mini' },
              el('span', { class: 'fraco' }, 'Dano'), el('span', null, U.fmt(a.dano)),
              el('span', { class: 'fraco' }, 'Alcance'), el('span', null, num(a.alcance)),
              el('span', { class: 'fraco' }, 'Vel.'), el('span', null, num(1 / a.recarga) + '/s'),
              el('span', { class: 'fraco' }, 'AoE'), el('span', null, UI.textoAoe(d))),
          t ? el('div', { class: AWL.clsTrait(t), style: 'font-size:6px;display:flex;align-items:center;gap:3px' }, AWL.imgTrait(u.inst.trait, 12), t.nome) : null,
          AWL.SUNGS.includes(d.id) ? el('div', { style: 'font-size:6px;color:#b39dff' }, '◆ Exército das Sombras: inimigos que ele derrota voltam como sombras (' + td.aliados.length + '/' + AWL.EXERCITO.max + ')') : null,
          d.id === AWL.ORBE.warlord ? el('div', { class: 'linha sung-sombras', style: 'gap:3px;flex-wrap:nowrap' }, AWL.ORDEM_SOMBRAS.map((k, i) => {
            const on = td.sombrasDe(u).some((v) => v.sombra === k);
            return el('span', { class: 'sung-sb' + (on ? ' on' : ''), title: AWL.SOMBRAS_SUNG[k].nome + ' — upgrade ' + (i + 1) }, el('img', { src: AWL.sprites.retratoURL(AWL.personagens.porId('sombra_' + k), 32), class: 'px' }), el('small', null, 'UP' + (i + 1)));
          })) : null,
          d.buff ? el('div', { class: 'verde-t', style: 'font-size:6px' }, '✚ Buff: +' + Math.round(td.valorBuff(u).dano * 100) + '% dano, +' + Math.round(td.valorBuff(u).vel * 100) + '% vel. ' + (d.buff.mapa ? '(mapa todo)' : '(no alcance)')) : null,
          u.buffB && u.buffB.dano > 0 ? el('div', { class: 'verde-t', style: 'font-size:6px' }, '▲ Recebendo +' + Math.round(u.buffB.dano * 100) + '% dano') : null,
          a.farm ? null : UI.btn('Alvo: ' + AWL.td.NOME_ALVO[u.alvo], () => { td.trocarAlvo(u); redesenharPainel(); }, 'peq'),
          bEsp, bEvo,
          (() => { const b = UI.btn('Auto ▲: ' + (u.autoUp ? 'SIM' : 'NÃO'), () => { const v = !u.autoUp; td.definir('autoUp', v, u); b.textContent = 'Auto ▲: ' + (v ? 'SIM' : 'NÃO'); b.classList.toggle('verde', v); }, 'peq' + (u.autoUp ? ' verde' : '')); b.title = 'Auto Upgrade: evolui sozinha quando tiver ¥'; return b; })(),
          (() => { const b = UI.btn('Auto ★: ' + (u.autoEsp ? 'SIM' : 'NÃO'), () => { const v = !u.autoEsp; td.definir('autoEsp', v, u); b.textContent = 'Auto ★: ' + (v ? 'SIM' : 'NÃO'); b.classList.toggle('verde', v); }, 'peq' + (u.autoEsp ? ' verde' : '')); b.title = 'Auto Habilidade: usa o especial sozinha'; return b; })(),
          bVend = UI.btn('Vender +' + td.valorVenda(u) + '¥', () => { td.vender(u); redesenharPainel(); }, 'peq perigo')].filter(Boolean));
        bEvo.onclick = () => { AWL.som('clique'); if (!td.evoluir(u)) { AWL.som('erro'); UI.aviso(prox == null ? 'Evolução máxima' : '¥ insuficiente', '#ff5252'); } redesenharPainel(); };
        bEsp.onclick = () => { AWL.som('clique'); td.usarEspecial(u); };
        atualizarPainel();
      }
      function atualizarPainel() {
        const u = td.sel; if (!u || u.sombra || !td.ehMinha(u)) return;
        const prox = td.custoEvo(u);
        const pronto = u.espCd <= 0;
        const tEsp = (pronto ? '★ ' : '') + u.d.especial.nome + (pronto ? '' : ' (' + Math.ceil(u.espCd) + 's)');
        if (bEsp.textContent !== tEsp) bEsp.textContent = tEsp;
        bEsp.disabled = !pronto;
        const tEvo = prox == null ? 'EVO MÁX' : 'Evoluir ¥' + prox;
        if (bEvo.textContent !== tEvo) bEvo.textContent = tEvo;
        bEvo.disabled = prox == null || td.yen < prox;
      }
      function barra() {
        slotEls.forEach((b, i) => {
          const s = td.equipe[i], n = td.copias(s.d.id), lim = td.limite(s.d, s.inst);
          const txt = n + '/' + lim;
          if (b._cont.textContent !== txt) b._cont.textContent = txt;
          b.classList.toggle('sem', td.yen < b._custo || n >= lim);
          b.classList.toggle('on', td.colocando === i);
        });
        const tp = td.tipoColocando();
        const f = td.fantasma, pc = AWL.modoUI === 'pc';
        const onde = tp === 'aereo' ? 'onde quiser (aéreo voa sobre obstáculos)' : 'fora do caminho e dos obstáculos';
        const d = td.colocando != null ? (f && !f.ok ? '✖ ' + td.TXT_MOTIVO[f.motivo] : pc ? 'Clique ' + onde + ' • Esc cancela' : f ? 'Toque na prévia verde para confirmar' : 'Toque ou arraste no mapa') : '';
        if (dica.textContent !== d) { dica.textContent = d; dica.style.color = d[0] === '✖' ? '#ff8a80' : ''; }
      }
      painel.style.display = 'none';
      raiz.append(topo, slots, dica, painel, um.raiz, recInd, macroInd);
      let ultimo = '';
      return {
        raiz,
        atualizar() {
          const est = td.estado;
          const chave = td.onda + '|' + td.vida + '|' + td.yen + '|' + est + '|' + Math.ceil(td.timer) + '|' + (td.coop ? td.yens[1 - td.eu] + '|' + td.vel + '|' + td.autoSkip : '');
          if (chave !== ultimo) {
            ultimo = chave;
            txtOnda.textContent = td.op.infinito ? Math.max(1, td.onda) + '/∞' : Math.max(1, td.onda) + '/' + td.ondas;
            txtVida.textContent = td.vida;
            vidaBarra.style.width = (td.vida / td.vidaMax * 100) + '%';
            vidaBarra.style.background = td.vida > 50 ? '#69f0ae' : td.vida > 25 ? '#ffd54f' : '#ff5252';
            txtYen.textContent = U.fmt(td.yen);
            if (td.coop) { txtYenAmigo.textContent = U.fmt(td.yens[1 - td.eu]); bVel.textContent = td.vel + 'x'; bVel.classList.toggle('on', td.vel > 1); bAuto.classList.toggle('on', !!td.autoSkip); }
            bOnda.style.visibility = est === 'espera' || est === 'intervalo' ? 'visible' : 'hidden';
            bOnda.textContent = est === 'espera' ? '▶ Começar' : '▶▶ ' + Math.ceil(td.timer) + 's';
            barra();
          }
          if (td.sel !== painelDe || (td.sel && td.sel.evo !== painelEvo)) redesenharPainel();
          else atualizarPainel();
          if (td.colocando != null) barra();
          um.atualizar();
          // macro / gravação
          const g = td.gravacao;
          recInd.style.display = g ? '' : 'none'; bRec.classList.toggle('on', !!g);
          if (g) { const t = '● REC ' + g.passos.length; if (recInd.textContent !== t) recInd.textContent = t; }
          const R = td.macro;
          macroInd.style.display = R ? '' : 'none';
          if (R) {
            if (mNome.textContent !== R.m.nome) mNome.textContent = R.m.nome;
            const t = (R.pausado ? '⏸ PAUSADA • ' : '') + MC.textoProximo(td);
            if (mTxt.textContent !== t) mTxt.textContent = t;
            const tb = R.pausado ? 'Continuar' : 'Pausar';
            if (bMPausa.textContent !== tb) bMPausa.textContent = tb;
            bMPausa.style.display = R.fim ? 'none' : '';
          }
        },
      };
    },
    /** painel de uma Sombra do Monarca: atributos, passiva e aviso (sem evoluir/vender) */
    painelSombra(td, u, redesenhar) {
      const a = u.a, d = u.d, c = AWL.SOMBRAS_SUNG[u.sombra], forte = td.monarca > 0;
      const extra = u.sombra === 'beru' ? ' (agora +' + Math.round((a.recarga ? u.base.recarga / a.recarga - 1 : 0) * 100) + '%)' : '';
      return [
        el('div', { class: 'linha', style: 'flex-wrap:nowrap' }, el('img', { src: AWL.sprites.retratoURL(d, 32), class: 'px', style: 'width:28px;height:28px' }),
          el('div', { style: 'flex:1;min-width:0' }, el('div', { style: 'font-size:8px;color:#8fd8ff' }, d.nome), el('div', { class: 'fraco', style: 'font-size:6px' }, 'LV' + u.inst.nivel + ' (do Sung) • ' + AWL.TIPOS_UNIDADE[a.tipo].icone + ' ' + AWL.TIPOS_UNIDADE[a.tipo].nome)),
          el('button', { class: 'btn peq fechar', onclick: () => { td.sel = null; redesenhar(); } }, '✖')),
        el('div', { class: 'atrib mini' },
          el('span', { class: 'fraco' }, 'Dano'), el('span', null, U.fmt(a.dano)),
          el('span', { class: 'fraco' }, 'Alcance'), el('span', null, num(a.alcance)),
          el('span', { class: 'fraco' }, 'Vel.'), el('span', null, num(1 / a.recarga) + '/s'),
          el('span', { class: 'fraco' }, 'AoE'), el('span', null, UI.textoAoe(d))),
        el('div', { style: 'font-size:6px;color:#b39dff' }, '◆ Passiva: ' + c.passiva + extra + (forte ? ' — DOBRADA!' : '')),
        el('div', { style: 'font-size:6px;color:#8fd8ff' }, 'Dano = ' + Math.round(AWL.SOMBRA_PCT[u.sombra] * 100) + '% do dano do Sung • O poder desta sombra cresce com o Monarca'),
        el('div', { style: 'font-size:6px;color:#8fd8ff' }, 'Sombra do Monarca — não pode ser evoluída'),
        UI.btn('Alvo: ' + AWL.td.NOME_ALVO[u.alvo], () => { td.trocarAlvo(u); redesenhar(); }, 'peq'),
        UI.btn('✥ Mover', () => { td.movendo = u; UI.aviso(AWL.modoUI === 'pc' ? 'Clique onde a sombra vai ficar (ou arraste ela)' : 'Toque onde a sombra vai ficar (ou arraste ela)', '#8fd8ff'); }, 'peq azul'),
      ];
    },
    /** tooltip do PC (passar o mouse no slot): nome, nível, trait, dano, alcance, AoE */
    dicaSlot(s, i) {
      const a = AWL.personagens.atributos(s.d.id, s.inst.nivel, s.inst.trait, 0), t = s.inst.trait && AWL.TRAITS[s.inst.trait];
      const lin = (k, v) => el('div', { class: 'linha', style: 'justify-content:space-between;flex-wrap:nowrap' }, el('span', { class: 'fraco' }, k), el('span', null, v));
      return el('div', { class: 'dica-slot' },
        el('b', { class: 't-' + s.d.raridade }, '[' + (i + 1) + '] ' + s.d.nome),
        lin('Nível', 'LV ' + s.inst.nivel + ' • ' + AWL.RARIDADES[s.d.raridade].nome),
        lin('Trait', t ? el('span', { class: AWL.clsTrait(t), style: 'display:inline-flex;align-items:center;gap:3px' }, AWL.imgTrait(s.inst.trait, 12), t.nome) : '—'),
        a.farm ? lin('Renda', '+' + a.renda + '¥/wave') : null,
        a.farm ? null : lin('Dano', U.fmt(a.dano)),
        a.farm ? null : lin('Alcance', String(Math.round(a.alcance * 10) / 10)),
        a.farm ? null : lin('Vel.', (Math.round(10 / a.recarga) / 10) + '/s'),
        a.farm ? null : lin('AoE', UI.textoAoe(s.d)),
        a.farm ? null : lin('Tipo', AWL.TIPOS_UNIDADE[a.tipo].icone + ' ' + AWL.TIPOS_UNIDADE[a.tipo].nome),
        AWL.SUNGS.includes(s.d.id) ? el('div', { style: 'color:#b39dff;max-width:180px;white-space:normal' }, '◆ ' + TXT_EXERCITO) : null,
        s.d.id === AWL.ORBE.warlord ? el('div', { style: 'color:#8fd8ff;max-width:180px;white-space:normal' }, 'Upgrades 1-4: Igris, Tank, Tusk, Beru') : null,
        lin('Custo', '¥' + a.custo));
    },
    /** botões PC / Celular / Automático (Opções e pausa) */
    botoesModo(depois) {
      const atual = AWL.modoEscolhido();
      const op = (id, txt) => UI.btn(txt, () => { AWL.definirModo(id); UI.aviso('Interface: ' + (AWL.modoUI === 'pc' ? 'PC' : 'Celular'), '#69f0ae'); depois(); }, 'peq' + (atual === id ? ' verde' : ''));
      return el('div', { class: 'col', style: 'gap:4px' },
        el('div', { class: 'fraco', style: 'font-size:7px;text-align:center' }, 'Interface (agora: ' + (AWL.modoUI === 'pc' ? 'PC' : 'Celular') + ')'),
        el('div', { class: 'modo-ui' }, op('auto', 'Automático'), op('pc', '🖥 PC'), op('cel', '📱 Celular')));
    },
    pausar() {
      const td = TD();
      if (!td.ativa || td.pausado || td.estado === 'fim') return;
      td.pausado = true;
      const o = S().opcoes;
      const bSom = UI.btn('Som: ' + (o.som ? 'SIM' : 'NÃO'), () => { o.som = !o.som; AWL.save.salvar(); bSom.textContent = 'Som: ' + (o.som ? 'SIM' : 'NÃO'); }, 'peq');
      UI.caixa('PAUSA', el('div', { class: 'col' },
        el('p', { class: 'fraco' }, AWL.modoUI === 'pc' ? 'Teclas: 1-6 escolhem a unidade • clique no mapa para colocar • Q evolui • E especial • X vende • F/Tab Unit Manager • V velocidade • Esc cancela/pausa • setas/WASD ou botão direito movem o mapa • roda do mouse, + e - dão zoom.' : 'Toque num personagem da barra e depois no mapa (fora do caminho) para ver a prévia; toque nela de novo para colocar. Toque numa unidade para evoluir, vender ou trocar o alvo. Pinça dá zoom (afaste pra ver o mapa todo), arrastar move o mapa.'),
        el('div', { class: 'linha', style: 'justify-content:center' }, bSom),
        T.botoesModo(() => { document.querySelector('#ui .fundo-modal') && document.querySelector('#ui .fundo-modal').remove(); td.pausado = false; T.pausar(); })),
      [{ txt: 'Desistir', classe: 'perigo', acao: () => UI.confirmar('Desistir?', 'Você recebe só metade do ouro que caiu dos inimigos.', () => { td.pausado = false; td.terminar(false); }, 'Desistir', 'perigo') },
        { txt: 'Continuar', classe: 'prim', acao: () => { td.pausado = false; } }], false);
    },
    fimPartida(modo, r) {
      if (modo.coop) return T.fimCoop(modo, r);
      if (modo.torre) return T.fimTorre(modo, r);
      if (modo.desafio) r.desafio = modo.desafio;
      if (modo.hard) r.hard = true;
      const grav = TD().gravacao; TD().gravacao = null;
      if (grav && grav.passos.length) setTimeout(() => T.salvarGravacao(grav), 350);
      const rec = modo.portal ? P.fimPortal(modo.portal, r) : modo.raid != null ? P.fimRaid(modo.raid, r) : P.fimPartida(modo.fi, modo.ai, r);
      const est = modo.desafio && r.venceu ? P.concluirDesafio(modo.desafio, modo.periodo) : rec.estrelas || null;
      const lista = el('div', { class: 'recompensas' });
      const it = (ico, txt) => lista.append(el('div', { class: 'item' }, ico, el('div', { class: 'info' }, txt)));
      if (rec.sung) it(UI.carta(rec.sung), el('span', { class: 't-mitico', style: 'font-size:11px' }, 'SUNG JIN-WOO se juntou a você! (' + Math.round(AWL.RAID.atos[modo.raid].chance * 100) + '% de chance)'));
      if (rec.estarossa) it(UI.carta(rec.estarossa), el('span', { class: 't-secreto', style: 'font-size:11px' }, 'ESTAROSSA se juntou a você!' + (rec.pityPortal ? ' (garantia)' : '')));
      for (const p of rec.portalNovo || []) it(el('span', { style: 'font-size:22px;font-family:system-ui' }, '🌀'), el('span', { style: 'color:' + AWL.PORTAIS.tiers[p.tier].cor }, '+1 ' + AWL.PORTAIS.tiers[p.tier].nome));
      if (rec.portaisLiberados) it(el('span', { style: 'font-size:22px;font-family:system-ui' }, '🌀'), el('span', { class: 't-secreto' }, 'MODO PORTAIS LIBERADO! (Menu → Portais)'));
      if (rec.secreto) it(UI.carta(rec.secreto), el('span', { class: 't-secreto' }, 'SECRETO: ' + P.dados(rec.secreto).nome + '!' + (rec.pityLegend ? ' (garantia)' : '')));
      if (rec.cursor) it(el('img', { src: AWL.cursor.url(rec.cursor), class: 'px', style: 'width:32px;height:32px;object-fit:contain;image-rendering:pixelated' }), el('span', { class: 'ouro-t' }, 'CURSOR: ' + AWL.cursor.LISTA[rec.cursor].nome + '! (use na Loja → Cursores)'));
      if (rec.titulo) it(el('span', { style: 'font-size:22px;font-family:system-ui' }, '🏅'), el('span', { class: 'ouro-t' }, 'TÍTULO: ' + AWL.TITULOS[rec.titulo].nome + '! (' + AWL.TITULOS[rec.titulo].desc + ')'));
      if (est) for (const k in est) if (est[k]) it(UI.estrela(k, 22), el('span', { style: 'color:' + AWL.ESTRELAS[k].cor }, '+' + est[k] + ' ' + AWL.ESTRELAS[k].nome));
      if (modo.desafio && r.venceu && !est) it(el('span', { style: 'font-size:22px;font-family:system-ui' }, '⏳'), el('span', { class: 'fraco' }, 'Estrelas deste Challenge já foram pegas neste período'));
      T.linhasXP(rec, it);
      if (rec.gemas) it(el('i', { class: 'ico-gema' }), el('span', { class: 'gema-t' }, '+' + rec.gemas + ' gemas'));
      if (rec.ouro) it(el('i', { class: 'ico-ouro' }), el('span', { class: 'ouro-t' }, '+' + U.fmt(rec.ouro) + ' ouro'));
      if (rec.passeXp) it(el('span', { style: 'font-size:22px;font-family:system-ui' }, '🎫'), el('span', { class: 'esm-t' }, '+' + rec.passeXp + ' XP do Battle Pass' + (rec.passeNivel ? ' — NÍVEL ' + rec.passeNivel + '!' : '')));
      for (const x of rec.flechasEv || []) if (x.q) it(el('span', { style: 'font-size:22px;font-family:system-ui' }, x.ev.icone), el('span', { style: 'color:' + x.ev.cor }, '+' + x.q + ' ' + x.ev.moeda + ' (' + x.ev.nome + ')'));
      if (rec.tokens) it(UI.iconeItem('token'), '+' + rec.tokens + ' trait token' + (rec.tokens > 1 ? 's' : ''));
      for (const k in rec.comidas) it(UI.iconeItem('comida', k), rec.comidas[k] + 'x ' + AWL.COMIDAS[k].nome);
      const f = AWL.FASES[modo.fi];
      const botoes = [];
      if (rec.legendNovo) botoes.push(UI.btn('🏆 Legend', () => T.legend(), 'roxo'));
      if (modo.portal) { botoes.push(UI.btn('🌀 Portais', () => T.portais(), 'prim')); const prox = P.proximoPortal(modo.tier); if (prox) botoes.push(UI.btn('Abrir outro', () => T.jogar({ portal: prox.id, tier: prox.tier, mapaP: prox.mapa }))); }
      else if (modo.raid != null) { botoes.push(UI.btn('👁️ Raid', () => T.raid())); if (rec.raidNovo) botoes.push(UI.btn('Próximo ato ▶', () => T.jogar({ raid: rec.raidNovo }), 'prim')); }
      else if (modo.desafio) botoes.push(UI.btn('🏁 Challenge', () => T.desafio(), r.venceu ? 'prim' : ''));
      else if (modo.legend && rec.legendAtoNovo === AWL.LEGEND_ATOS) { // zerou um mapa do Legend: a Sombra tem algo a dizer
        const n = P.mapasLegendZerados(), rev = n >= AWL.FASES.length && !S().sombraRevelada;
        botoes.push(UI.btn(rev ? '👁 ...' : 'Continuar', () => AWL.cenas.falaLegend(rev ? AWL.FASES.length : Math.min(n, AWL.FASES.length - 1), () => T.legend()), 'prim'));
      } else if (modo.legend) { botoes.push(UI.btn('Legend', () => T.legend())); if (r.venceu && modo.ai < AWL.LEGEND_ATOS - 1) botoes.push(UI.btn('Próximo ato ▶', () => T.preJogo({ fi: modo.fi, ai: modo.ai + 1, legend: true }), 'prim')); }
      else botoes.push(UI.btn('Mapa', () => T.historia()));
      if (!(modo.desafio && r.venceu) && !modo.portal) botoes.push(UI.btn(r.venceu ? 'Repetir' : 'Tentar de novo', () => T.jogar(modo), r.venceu ? '' : 'prim'));
      if (modo.raid == null && !modo.desafio && !modo.legend && r.venceu && modo.ai < 4) botoes.push(UI.btn('Próximo ato ▶', () => T.jogar({ fi: modo.fi, ai: modo.ai + 1 }), 'prim'));
      if (modo.raid == null && !modo.desafio && !modo.legend && r.venceu && modo.ai === 4 && modo.fi < AWL.FASES.length - 1) botoes.push(UI.btn('Próxima fase ▶', () => T.preJogo({ fi: modo.fi + 1, ai: 0 }), 'prim'));
      if (!r.venceu) botoes.push(UI.btn('Equipe', () => T.equipe()));
      const box = el('div', { class: 'fundo-modal' }, el('div', { class: 'modal' },
        el('h3', { class: r.venceu ? 'ouro-t' : 'verm-t', style: 'font-size:20px' }, r.venceu ? 'VITÓRIA!' : 'DERROTA'),
        el('p', { class: 'fraco' }, 'Waves ' + r.ondas + '/' + AWL.ondasDe(modo.legend, modo.ai, modo.raid != null || !!modo.portal) + ' • Inimigos ' + r.mortos + ' • Especiais ' + r.especiais + (r.venceu ? ' • Base ' + r.vida + '♥' : '')),
        r.perfeito ? el('p', { class: 'verde-t' }, 'PERFEITO! A base não perdeu vida.') : null,
        rec.raidNovo ? el('p', { class: 't-mitico' }, 'Raid: Ato ' + (rec.raidNovo + 1) + ' liberado!') : null,
        rec.fase ? el('p', { class: 'verde-t' }, 'Linha do tempo de ' + f.nome + ' restaurada!') : null,
        rec.legendNovo ? el('p', { class: 't-secreto' }, '🏆 LEGEND STAGE de ' + f.nome + ' liberado!') : null,
        rec.primeira ? el('p', { class: 'verde-t' }, 'Primeira vitória: +' + AWL.RECOMPENSA.gemasPrimeira + ' gemas de bônus!') : null,
        lista, el('div', { class: 'botoes' }, botoes), T.blocoAuto(modo, r, rec)));
      if (rec.secreto && P.dados(rec.secreto).raridade === 'secreto') setTimeout(() => T.revelarSecreto(rec.secreto), 400);
      if (rec.estarossa) setTimeout(() => T.revelarSecreto(rec.estarossa), 400);
      UI.mostrar('resultado', box, () => (modo.portal ? T.portais() : modo.raid != null ? T.raid() : modo.desafio ? T.desafio() : modo.legend ? T.legend() : T.historia()));
    },

    /** resultado: XP de jogador (e níveis novos) e XP do time */
    linhasXP(rec, it) {
      if (rec.xpJog) { const j = P.jogador(), nv = rec.nivelJog || [], ms = nv.filter((n) => n % 5 === 0);
        it(el('span', { style: 'font-size:22px;font-family:system-ui' }, '⭐'), el('span', { class: 'ouro-t' }, '+' + rec.xpJog + ' XP de jogador' + (nv.length ? ' — NÍVEL ' + j.nivel + '!' : ' (Nv ' + j.nivel + ')') + (ms.length ? ' 🏆 Level Milestone liberado! (Perfil)' : ''))); }
      if (rec.xpTime) it(el('span', { style: 'font-size:22px;font-family:system-ui' }, '📈'), el('span', { class: 'verde-t' }, '+' + U.fmt(rec.xpTime) + ' XP para cada personagem do time' + (rec.subiuTime && rec.subiuTime.length ? ' • subiu: ' + rec.subiuTime.map((x) => x.nome + ' Lv' + x.nv).join(', ') : '')));
    },
    /** fim de uma subida da Torre Celestial */
    fimTorre(modo, r) {
      const grav = TD().gravacao; TD().gravacao = null;
      if (grav && grav.passos.length) setTimeout(() => T.salvarGravacao(grav), 350);
      const EV = AWL.evTorre(modo.torre), TT = EV.torre, rec = P.fimTorre(r, EV);
      const lista = el('div', { class: 'recompensas' });
      const it = (ico, txt) => lista.append(el('div', { class: 'item' }, ico, el('div', { class: 'info' }, txt)));
      for (const m of rec.marcos) it(el('span', { style: 'font-size:22px;font-family:system-ui' }, '🏁'), el('span', { class: 'ouro-t' }, 'MARCO: ' + TT.unidade + ' ' + m.andar + '!' + (m.skin ? ' SKIN: ' + AWL.SKINS[m.skin].nome + '!' : '')));
      for (const x of rec.flechasEv) it(el('span', { style: 'font-size:22px;font-family:system-ui' }, EV.icone), el('span', { style: 'color:' + EV.cor }, '+' + x.q + ' ' + EV.moeda));
      T.linhasXP(rec, it);
      if (rec.gemas) it(el('i', { class: 'ico-gema' }), el('span', { class: 'gema-t' }, '+' + rec.gemas + ' gemas'));
      if (rec.ouro) it(el('i', { class: 'ico-ouro' }), el('span', { class: 'ouro-t' }, '+' + U.fmt(rec.ouro) + ' ouro'));
      if (rec.tokens) it(UI.iconeItem('token'), '+' + rec.tokens + ' trait tokens');
      const box = el('div', { class: 'fundo-modal' }, el('div', { class: 'modal' },
        el('h3', { style: 'font-size:18px;color:' + EV.cor }, TT.icone + ' ' + TT.unidade.toUpperCase() + ' ' + rec.andar),
        rec.retornos ? el('p', { style: 'color:' + EV.cor }, 'Voltou pela Morte ' + rec.retornos + 'x') : null,
        el('p', { class: rec.recorde ? 'verde-t' : 'fraco' }, rec.recorde ? 'NOVO RECORDE!' : 'Recorde: ' + TT.unidade + ' ' + P.dadosEv(EV).recorde),
        el('p', { class: 'fraco' }, 'Inimigos ' + r.mortos + ' • Especiais ' + r.especiais),
        lista, el('div', { class: 'botoes' }, UI.btn(TT.icone + ' ' + TT.nome, () => T.evento('torre', EV.id)), UI.btn('Subir de novo', () => T.jogar(modo), 'prim'), UI.btn('Equipe', () => T.equipe())), T.blocoAuto(modo, r, {})));
      UI.mostrar('resultado', box, () => T.evento('torre', EV.id));
    },

    /* =================== AUTO RETRY / AUTO NEXT =================== */
    /** botões liga/desliga (só um ligado por vez; a escolha fica salva) */
    botoesAuto(mudou) {
      const o = S().opcoes;
      const b = [['autoRetry', '↻ Retry', 'Auto Retry: recomeça o mesmo ato ao terminar'], ['autoNext', '⏭ Next', 'Auto Next: vai para o próximo ato ao vencer']].map(([k, txt, dica]) => {
        const x = UI.btn(txt, () => {
          o[k] = !o[k]; if (o[k]) o[k === 'autoRetry' ? 'autoNext' : 'autoRetry'] = false;
          AWL.save.salvar(); sinc(); UI.aviso(dica.split(':')[0] + (o[k] ? ' ligado' : ' desligado'), o[k] ? '#69f0ae' : '#ffd54f'); if (mudou) mudou();
        }, 'peq'); x.title = dica; x._k = k; return x;
      });
      const sinc = () => b.forEach((x) => x.classList.toggle('on', !!o[x._k]));
      sinc();
      return b;
    },
    /** próximo ato liberado depois de vencer (null se não tem) */
    proximoAto(modo) {
      if (modo.raid != null) return modo.raid + 1 < AWL.RAID.atos.length && P.raidAtoLiberado(modo.raid + 1) ? { raid: modo.raid + 1 } : null;
      if (modo.desafio || modo.torre) return null;
      if (modo.legend) return modo.ai + 1 < AWL.LEGEND_ATOS && P.legendAtoLiberado(modo.fi, modo.ai + 1) ? { fi: modo.fi, ai: modo.ai + 1, legend: true } : null;
      if (modo.hard) {
        const n = modo.ai < 4 ? { fi: modo.fi, ai: modo.ai + 1 } : modo.fi + 1 < AWL.FASES.length ? { fi: modo.fi + 1, ai: 0 } : null;
        return n && P.hardLiberado(n.fi, n.ai) ? Object.assign(n, { hard: true, mods: AWL.HARD.mods }) : null;
      }
      if (modo.ai < 4) return { fi: modo.fi, ai: modo.ai + 1 };
      return modo.fi + 1 < AWL.FASES.length && P.faseLiberada(modo.fi + 1) ? { fi: modo.fi + 1, ai: 0 } : null;
    },
    /** contagem de 5s na tela de resultado + botão Cancelar */
    blocoAuto(modo, r, rec) {
      const caixa = el('div', { class: 'auto-res' });
      let timer = null;
      const montar = () => {
        clearInterval(timer); caixa.innerHTML = '';
        const o = S().opcoes, tipo = o.autoRetry ? 'retry' : o.autoNext ? 'next' : null;
        let alvo = null, motivo = '';
        if (modo.portal && tipo) { // Portais: Retry/Next abrem o próximo portal do mesmo tipo
          const p = P.proximoPortal(modo.tier); alvo = p ? { portal: p.id, tier: p.tier, mapaP: p.mapa } : null; if (!alvo) motivo = 'Acabaram os portais deste tipo';
        } else if (tipo === 'retry') {
          alvo = modo;
          if (modo.desafio && (r.venceu || S().desafios[modo.desafio] === modo.periodo || P.periodo(modo.desafio) !== modo.periodo)) { alvo = null; motivo = 'Challenge já concluído neste reset'; }
        } else if (tipo === 'next') {
          alvo = r.venceu ? T.proximoAto(modo) : null;
          if (!alvo) motivo = r.venceu ? 'Não há próximo ato liberado' : 'Derrota: Auto Next parado';
        }
        if (alvo && (rec.sung || rec.estarossa || rec.legendAtoNovo === AWL.LEGEND_ATOS && modo.legend)) { alvo = null; motivo = 'Parado: drop especial!'; }
        caixa.append(el('div', { class: 'linha', style: 'justify-content:center;gap:4px;margin-top:6px' }, ...T.botoesAuto(montar)));
        if (!tipo) return;
        if (!alvo) { caixa.append(el('div', { class: 'fraco', style: 'font-size:7px;margin-top:4px' }, motivo)); return; }
        let n = 5;
        const txt = el('b', { class: 'verde-t' });
        const conta = () => { txt.textContent = (tipo === 'retry' ? 'Auto Retry' : 'Auto Next') + ' em ' + n + 's...'; };
        conta();
        caixa.append(el('div', { class: 'linha', style: 'justify-content:center;gap:8px;margin-top:6px;align-items:center' }, txt, UI.btn('Cancelar', () => { clearInterval(timer); caixa.querySelector('.linha + .linha').remove(); }, 'peq perigo')));
        timer = setInterval(() => {
          if (!caixa.isConnected) { clearInterval(timer); return; } // saiu da tela
          if (T._perguntaMacro && T._perguntaMacro.isConnected) return; // esperando salvar a macro
          if (T._revelando && T._revelando.isConnected) return; // revelação de secreto na tela: espera ela sumir
          if (--n > 0) { conta(); return; }
          clearInterval(timer); T.jogar(Object.assign({}, alvo));
        }, 1000);
      };
      montar();
      return caixa;
    },

    /* =================== EQUIPE + PERSONAGENS (6) ===================
     * uma tela só: toca no card = coloca/tira da equipe; botão ⓘ = ficha do personagem.
     * Ordem: equipados (qualquer raridade) → favoritos → o resto. */
    equipe(filtro) {
      AWL.cena = cenaFundo();
      const s = S(), N = AWL.TAM_EQUIPE;
      filtro = filtro || T._filtroEq || { anime: null, raridade: null, ordem: 'raridade' };
      T._filtroEq = filtro;
      const voltarAqui = () => T.equipe(filtro);
      const slots = el('div', { class: 'linha eq-slots' });
      const info = el('span', { class: 'fraco', style: 'font-size:7px' });
      const desenhar = () => {
        slots.innerHTML = '';
        for (let i = 0; i < N; i++) {
          const inst = P.inst(s.equipe[i]);
          if (inst) { const c = UI.carta(inst, { classe: 'eq-on', aoClicar: () => { s.equipe.splice(i, 1); AWL.save.salvar(); desenhar(); grade(); } }); c.style.width = '70px'; slots.append(c); }
          else slots.append(el('div', { class: 'carta eq-vaga' }, el('span', { class: 'fraco' }, (i + 1) + 'º')));
        }
        info.textContent = 'Equipe ' + s.equipe.length + '/' + N + ' • Farms: ' + s.equipe.filter((u) => P.inst(u) && P.dados(P.inst(u)).farm).length;
      };
      const f = el('div', { class: 'filtros' });
      const opt = (txt, on, acao) => f.append(UI.btn(txt, acao, on ? 'on' : ''));
      opt('Todos', !filtro.anime, () => T.equipe({ ...filtro, anime: null }));
      for (const a in AWL.ANIMES) if (a !== 'tempo') opt(AWL.ANIMES[a].nome, filtro.anime === a, () => T.equipe({ ...filtro, anime: a }));
      f.append(el('span', { style: 'width:10px' }));
      opt('Toda raridade', !filtro.raridade, () => T.equipe({ ...filtro, raridade: null }));
      for (const r of AWL.ORDEM_RARIDADE) opt(AWL.RARIDADES[r].nome, filtro.raridade === r, () => T.equipe({ ...filtro, raridade: r }));
      opt('★ Ascendido', filtro.raridade === 'evo', () => T.equipe({ ...filtro, raridade: 'evo' }));
      f.append(el('span', { style: 'width:10px' }));
      opt('Ordem: ' + (filtro.ordem === 'raridade' ? 'raridade' : 'nível'), true, () => T.equipe({ ...filtro, ordem: filtro.ordem === 'raridade' ? 'nivel' : 'raridade' }));
      const lista = el('div', { class: 'grade' });
      const grade = () => {
        lista.innerHTML = '';
        const ordR = (c) => ord(P.dados(c).raridade);
        const grupo = (c) => (s.equipe.includes(c.uid) ? 0 : c.fav ? 1 : 2);
        const col = s.colecao.filter((c) => { if (s.equipe.includes(c.uid)) return true; const d = P.dados(c); return (!filtro.anime || d.anime === filtro.anime) && (!filtro.raridade || d.raridade === filtro.raridade || (filtro.raridade === 'evo' && c.evoluido)); });
        col.sort((a, b) => grupo(a) - grupo(b) || (grupo(a) === 0 ? s.equipe.indexOf(a.uid) - s.equipe.indexOf(b.uid) : 0)
          || (filtro.ordem === 'raridade' ? ordR(b) - ordR(a) || P.poder(b) - P.poder(a) : b.nivel - a.nivel || ordR(b) - ordR(a)));
        if (!col.length) lista.append(el('div', { class: 'vazio' }, s.colecao.length ? 'Nada com esse filtro.' : 'Sem personagens. Faça um summon!'));
        for (const inst of col) {
          const naEq = s.equipe.includes(inst.uid);
          const mesmo = !naEq && s.equipe.some((u) => P.inst(u) && P.inst(u).id === inst.id);
          const c = UI.carta(inst, { classe: naEq ? 'eq-on' : mesmo ? 'bloq' : '', aoClicar: () => {
            if (naEq) s.equipe = s.equipe.filter((u) => u !== inst.uid);
            else if (mesmo) { UI.aviso('Esse personagem já está na equipe'); return; }
            else if (s.equipe.length >= N) { UI.aviso('A equipe tem ' + N + ' vagas — toque num membro para tirar'); return; }
            else s.equipe.push(inst.uid);
            AWL.save.salvar(); desenhar(); grade();
          } });
          const bi = el('div', { class: 'btn-ficha', title: 'Ficha' }, 'i');
          bi.addEventListener('click', (ev) => { ev.stopPropagation(); AWL.som('clique'); T.personagem(inst.uid, voltarAqui); });
          c.append(bi);
          lista.append(c);
        }
      };
      desenhar(); grade();
      const tela = UI.tela('Equipe e Personagens (' + s.colecao.length + ')', () => { AWL.save.salvar(); T.menu(); },
        el('div', { class: 'conteudo' },
          el('p', { class: 'fraco', style: 'text-align:center;font-size:7px' }, 'Toque no card para COLOCAR ou TIRAR da equipe • toque no ⓘ para abrir a ficha (nível, trait, ascender, skin, favorito). Equipados primeiro, depois os favoritos.'),
          slots, el('div', { class: 'linha', style: 'justify-content:center;margin-bottom:8px' },
            UI.btn('Equipe automática', () => { s.equipe = []; P.arrumarEquipe(true); AWL.save.salvar(); desenhar(); grade(); }, 'azul'), info),
          el('div', { class: 'fraco', style: 'font-size:7px;margin-bottom:6px' }, 'AoE: ◯ círculo • ◥ cone • ━ reta • ✸ full • ¥ farm'), f, lista));
      UI.mostrar('equipe', tela, () => T.menu());
    },

    /* =================== INVENTÁRIO =================== */
    inventario() {
      AWL.cena = cenaFundo();
      const conteudo = el('div', { class: 'conteudo' },
        el('p', { class: 'fraco', style: 'text-align:center;font-size:7px' }, 'Seus personagens agora ficam em 🛡️ Equipe e Personagens.'),
        T.listaItens(() => T.inventario()));
      UI.mostrar('inventario', UI.tela('Inventário', () => T.menu(), conteudo), () => T.menu());
    },
    listaItens(redesenhar) {
      const s = S(), box = el('div', { class: 'col' });
      const grupo = (titulo, itens) => { box.append(el('h4', { style: 'margin:6px 0 0;font-size:10px' }, titulo)); const l = el('div', { class: 'lista-itens' }); itens.forEach((i) => l.append(i)); if (!itens.length) l.append(el('div', { class: 'fraco' }, 'nenhum')); box.append(l); };
      if (P.temOrbe()) {
        const o = s.orbe, acesos = AWL.ORBE.sombras.filter((k) => o[k]).length;
        grupo('Orbe do Monarca', [el('div', { class: 'item item-orbe' }, el('i', { class: 'mini-orbe' }), el('div', { class: 'info' }, el('span', { class: 't-warlord' }, 'Orbe do Monarca'), el('small', null, acesos + '/4 sombras • sacrifique Igris, Tank, Beru e Tusk ASCENDIDOS')),
            UI.btn('Abrir', () => T.orbe(), 'peq roxo'))].concat(o.adagas ? [el('div', { class: 'item item-orbe' }, el('div', { class: 'ico', style: 'border:2px solid #5b3df0' }, '🗡️'),
            el('div', { class: 'info' }, el('span', { class: 't-warlord' }, 'Adagas do Monarca'), el('small', null, 'Use no Sung Jin-Woo para despertar o Monarca (Warlord)')), el('b', null, 'x' + o.adagas), UI.btn('Usar', () => T.orbe(), 'peq roxo'))] : []));
      }
      grupo('Trait tokens', [el('div', { class: 'item' }, UI.iconeItem('token'), el('div', { class: 'info' }, el('span', { class: 't-epico' }, 'Trait Token'), el('small', null, P.maquinaLiberada() ? 'Use na Máquina de Traits (lobby)' : 'Máquina libera ao concluir a Vila da Folha')), el('b', null, 'x' + s.itens.tokens),
        P.maquinaLiberada() ? UI.btn('Máquina', () => T.maquina(), 'peq azul') : null)]);
      grupo('Comidas (para Feed)', Object.keys(AWL.COMIDAS).filter((k) => s.itens.comidas[k]).map((k) =>
        el('div', { class: 'item' }, UI.iconeItem('comida', k), el('div', { class: 'info' }, el('span', { class: 't-' + AWL.COMIDAS[k].raridade }, AWL.COMIDAS[k].nome), el('small', null, '+' + U.fmt(AWL.COMIDAS[k].xp) + ' XP cada')), el('b', null, 'x' + s.itens.comidas[k]))));
      const sorte = P.sorteAtiva() ? el('div', { class: 'verde-t', style: 'font-size:8px' }, 'Sorte ativa: ' + (s.sorte.summons ? s.sorte.summons + ' summons ' : '') + (s.sorte.ate > Date.now() ? Math.ceil((s.sorte.ate - Date.now()) / 60000) + ' min' : '')) : null;
      grupo('Poções de sorte', Object.keys(AWL.POCOES).filter((k) => s.itens.pocoes[k]).map((k) =>
        el('div', { class: 'item' }, UI.iconeItem('pocao', k), el('div', { class: 'info' }, el('span', { class: 't-' + AWL.POCOES[k].raridade }, AWL.POCOES[k].nome), el('small', null, AWL.POCOES[k].desc)), el('b', null, 'x' + s.itens.pocoes[k]),
          UI.btn('Usar', () => { if (P.usarPocao(k)) { UI.aviso('Sorte ativada!', '#69f0ae'); redesenhar(); } }, 'peq verde'))));
      if (sorte) box.append(sorte);
      grupo('Estrelas (Máquina de Craft)', Object.keys(AWL.ESTRELAS).map((k) => el('div', { class: 'item' }, UI.estrela(k, 18),
        el('div', { class: 'info' }, el('span', { style: 'color:' + AWL.ESTRELAS[k].cor }, AWL.ESTRELAS[k].nome), el('small', null, k === 'amarela' ? 'Básica • vira qualquer outra cor na Máquina de Craft' : 'Rara • para craftar itens de ascensão')), el('b', null, 'x' + (s.estrelas[k] || 0)))));
      grupo('Itens de ascensão', Object.keys(AWL.EVO_MITICA).filter((id) => s.itens.evo[AWL.EVO_MITICA[id].item]).map((id) => { const ev = AWL.EVO_MITICA[id];
        return el('div', { class: 'item' }, el('div', { class: 'ico r-mitico', style: 'border-width:2px;border-style:solid' }, ev.icone),
          el('div', { class: 'info' }, el('span', { class: 't-mitico' }, ev.nome), el('small', null, 'Ascende ' + AWL.personagens.porId(id).nome + ' (uma vez)')), el('b', null, 'x' + s.itens.evo[ev.item]),
          UI.btn('Craft', () => T.craft(), 'peq roxo')); }));
      return box;
    },

    /* ---------- detalhe de um personagem ---------- */
    personagem(uid, voltar) {
      const inst = P.inst(uid);
      if (!inst) { voltar(); return; }
      const d = P.dados(inst), at = AWL.personagens.atributos(d.id, inst.nivel, inst.trait), base = AWL.personagens.atributos(d.id, inst.nivel, null);
      const img = AWL.sprites.retrato(d, 150); img.className = 'grande px r-' + d.raridade;
      const max = inst.nivel >= AWL.NIVEL_MAX, prox = AWL.xpParaSubir(inst.nivel);
      const t = inst.trait && AWL.TRAITS[inst.trait];
      const diff = (a, b, fmt = U.fmt) => (a > b + 0.001 ? el('span', { class: 'verde-t' }, ' +' + fmt(a - b)) : '');
      const voltarAqui = () => T.personagem(uid, voltar);
      const esp = d.especial;
      const linhas = d.farm ? [
        ['Tipo', el('span', { class: 'ouro-t' }, 'FARM — não ataca')],
        ['Renda', el('span', null, '+' + at.renda + '¥ por wave', diff(at.renda, base.renda))],
        ['Custo', el('span', null, '¥' + at.custo)],
        ['Evoluções', el('span', null, d.evolucoes.length + ' (renda até +' + Math.round((d.evolucoes.reduce((a, v) => a * v.renda, 1) - 1) * 100) + '%)')],
      ] : [
        ['Dano', el('span', null, U.fmt(at.dano), diff(at.dano, base.dano))],
        ['Alcance', el('span', null, num(at.alcance) + ' tiles', diff(at.alcance, base.alcance, num))],
        ['Vel. ataque', el('span', null, num(1 / at.recarga) + '/s', diff(1 / at.recarga, 1 / base.recarga, num))],
        ['AoE', el('span', null, UI.textoAoe(d))],
        ['Custo', el('span', null, '¥' + at.custo, at.custo < base.custo ? el('span', { class: 'verde-t' }, ' -' + (base.custo - at.custo)) : '')],
        ['Limite', el('span', null, (inst.trait === 'heroi_tempo' ? 1 : AWL.RARIDADES[d.raridade].limite) + ' em campo' + (inst.trait === 'heroi_tempo' ? ' (Herói do Tempo)' : ''))],
      ];
      if (AWL.SUNGS.includes(d.id)) linhas.splice(1, 0, ['Passiva', el('span', { style: 'color:#b39dff' }, TXT_EXERCITO + (d.id === AWL.ORBE.warlord ? ' • Upgrades 1-4 invocam Igris, Tank, Tusk e Beru.' : ''))]);
      if (d.buff) linhas.splice(1, 0, ['Buff', el('span', { class: 'verde-t' }, 'BUFFER: +' + Math.round(d.buff.dano * 100) + '% dano e +' + Math.round(d.buff.vel * 100) + '% vel. ' + (d.buff.mapa ? 'para TODAS as unidades do mapa' : 'para quem estiver no alcance') + ' (até +' + Math.round((d.buff.dano + d.buff.evoDano * 4) * 100) + '% evoluído)')]);
      if (!d.farm) linhas.unshift(['Tipo', el('span', { class: 'tipo-t' }, AWL.TIPOS_UNIDADE[at.tipo].icone + ' ' + AWL.TIPOS_UNIDADE[at.tipo].nome + ' — ' + AWL.TIPOS_UNIDADE[at.tipo].desc)]);
      linhas.push(['Especial', el('span', { class: esp.unico ? 't-' + d.raridade : '' }, esp.nome + (esp.unico ? ' ★' : '') + (esp.aoe ? ' • ' + AWL.AOE[esp.aoe].nome : '') + ' • ' + Math.round(at.espRecarga) + 's')]);
      linhas.push(['Trait', t ? el('span', { class: AWL.clsTrait(t), style: 'display:inline-flex;align-items:center;gap:4px' }, AWL.imgTrait(inst.trait, 16), t.nome + ' (' + t.desc + ')') : el('span', { class: 'fraco' }, 'nenhuma')]);
      linhas.push(['Poder', el('span', { class: 'ouro-t' }, U.fmt(P.poder(inst)))]);
      const tela = UI.tela(d.nome, voltar, el('div', { class: 'conteudo' },
        el('div', { class: 'detalhe' },
          el('div', { class: 'col' }, img,
            UI.btn(inst.fav ? '🔒 Favorito' : '🔓 Favoritar', () => { inst.fav = !inst.fav; AWL.save.salvar(); voltarAqui(); }, inst.fav ? 'azul peq' : 'peq')),
          el('div', { class: 'col' },
            el('div', null, UI.nomeRaridade(d.raridade), ' • ' + AWL.ANIMES[d.anime].nome, P.naEquipe(uid) ? el('span', { class: 'ouro-t' }, ' • na equipe') : ''),
            el('div', null, el('b', { style: 'font-size:13px' }, 'LV ' + inst.nivel), el('span', { class: 'fraco' }, ' / ' + AWL.NIVEL_MAX)),
            el('div', { class: 'barra' }, el('i', { style: 'width:' + (max ? 100 : Math.round(inst.xp / prox * 100)) + '%' })),
            el('div', { class: 'fraco', style: 'font-size:7px' }, max ? 'NÍVEL MÁXIMO' : U.fmt(inst.xp) + ' / ' + U.fmt(prox) + ' XP'),
            el('div', { class: 'atrib' }, linhas.flatMap(([a, b]) => [el('span', { class: 'fraco' }, a), b])),
            el('div', { class: 'linha' },
              UI.btn('🍙 Feed', () => T.feed(uid, voltarAqui), 'verde'),
              UI.btn('🔥 Fuse', () => T.fuse(uid, voltarAqui), 'perigo'),
              P.maquinaLiberada() ? UI.btn('🎰 Trait', () => T.maquina(uid, voltarAqui), 'azul') : null,
              P.podeEvoluirMitico(inst) ? UI.btn('★ Ascender', () => T.evoluirMitico(uid, voltarAqui), 'roxo') : null,
              P.skinsDe(inst.id).length ? UI.btn('🎨 Skin', () => T.escolherSkin(uid, voltarAqui), 'peq') : null,
              inst.id === AWL.ORBE.sung && S().orbe.adagas ? UI.btn('🗡️ Adagas', () => T.usarAdagas(uid, voltarAqui), 'roxo') : null),
            inst.evoluido ? el('div', { class: 'selo-evo' }, '★ ASCENDIDO') : null))));
      UI.mostrar('personagem', tela, voltar);
    },

    /* =================== MÁQUINA DE CRAFT ===================
     * crafta os itens de evolução dos Míticos com estrelas e converte estrelas. */
    craft() {
      AWL.cena = cenaFundo();
      const s = S(), e = s.estrelas, c = el('div', { class: 'conteudo' });
      const barra = el('div', { class: 'linha estrelas-barra' }, Object.keys(AWL.ESTRELAS).map((k) => el('span', { class: 'estrela-qtd' }, UI.estrela(k, 14), ' ' + U.fmt(e[k] || 0))));
      c.append(el('div', { class: 'painel', style: 'margin-bottom:10px' }, el('div', { class: 'linha', style: 'justify-content:space-between' }, el('b', { class: 'ouro-t' }, 'SUAS ESTRELAS'), barra),
        el('p', { class: 'fraco', style: 'font-size:7px;margin:4px 0 0' }, 'Estrelas vêm do modo Challenge. Cada Mítico ascende UMA vez: continua Mítico, ganha forma nova, mais dano e +2 níveis de upgrade na partida.')));
      const lista = el('div', { class: 'craft-lista' });
      for (const id in AWL.EVO_MITICA) {
        const ev = AWL.EVO_MITICA[id], dEvo = AWL.personagens.porId(id + '_evo'), d0 = AWL.personagens.porId(id);
        if (!dEvo) continue;
        const tem = P.qtdItemEvo(ev.item), pode = P.temEstrelas(ev.custo);
        const copias = s.colecao.filter((x) => x.id === id && !x.evoluido).sort((a, b) => b.nivel - a.nivel);
        const custo = el('div', { class: 'linha', style: 'gap:6px;flex-wrap:wrap' }, Object.keys(ev.custo).map((k) => el('span', { class: 'estrela-qtd' + ((e[k] || 0) < ev.custo[k] ? ' falta' : '') }, UI.estrela(k, 11), ' ' + (e[k] || 0) + '/' + ev.custo[k])));
        const ganho = Math.round((ev.dano - 1) * 100);
        lista.append(el('div', { class: 'item craft-item' },
          el('div', { class: 'craft-formas', title: d0.nome + ' > ' + dEvo.nome }, // retrato da forma BASE + prévia pequena da forma evoluída
            el('img', { src: AWL.sprites.retratoURL(d0, 48), class: 'px' }),
            el('span', { class: 'seta' }, '>'),
            el('span', { class: 'evo' }, el('img', { src: AWL.sprites.retratoURL(dEvo, 48), class: 'px' }), el('small', null, '★ prévia'))),
          el('div', { class: 'info' }, el('span', { class: 't-mitico' }, ev.icone + ' ' + ev.nome), el('small', null, d0.nome + ' > ' + dEvo.nome + ' • +' + ganho + '% dano • +2 upgrades • tem ' + tem), JSON.stringify(dEvo.especial) !== JSON.stringify(d0.especial) ? el('small', { class: 't-secreto' }, '★ Especial novo: ' + AWL.textoEspecial(dEvo.especial)) : null, custo),
          el('div', { class: 'col', style: 'gap:4px' },
            UI.btn('Craftar', () => { const r = P.craftar(id); if (r.erro) { AWL.som('erro'); UI.aviso(r.erro, '#ff5252'); } else { AWL.som('revelar', 3); UI.aviso(ev.nome + ' criado!', '#69f0ae'); T.craft(); } }, 'peq' + (pode ? ' verde' : '')),
            tem && copias.length ? UI.btn('★ Ascender', () => T.evoluirMitico(copias[0].uid, () => T.craft()), 'peq roxo') : null)));
      }
      c.append(el('h4', { style: 'margin:8px 0 6px;font-size:10px' }, 'Itens de ascensão'), lista);
      // conversão de estrelas
      const C = AWL.CONVERSAO, conv = el('div', { class: 'lista-itens' });
      const fazer = (de, para, n) => { const r = P.converter(de, para, n); if (r.erro) { AWL.som('erro'); UI.aviso(r.erro, '#ff5252'); } else { AWL.som('moeda'); T.craft(); } };
      for (const k of AWL.CORES_ESTRELA) {
        conv.append(el('div', { class: 'item' }, UI.estrela('amarela', 16), el('span', null, '>'), UI.estrela(k, 16),
          el('div', { class: 'info' }, el('span', { style: 'color:' + AWL.ESTRELAS[k].cor }, C.amarelaPorColorida + ' amarelas → 1 ' + AWL.ESTRELAS[k].nome.split(' ')[1].toLowerCase())),
          UI.btn('x1', () => fazer('amarela', k, 1), 'peq'), UI.btn('x10', () => fazer('amarela', k, 10), 'peq')));
        conv.append(el('div', { class: 'item' }, UI.estrela(k, 16), el('span', null, '>'), UI.estrela('amarela', 16),
          el('div', { class: 'info' }, el('span', { class: 'ouro-t' }, '1 ' + AWL.ESTRELAS[k].nome.split(' ')[1].toLowerCase() + ' → ' + C.amarelasDeColorida + ' amarelas')),
          UI.btn('x1', () => fazer(k, 'amarela', 1), 'peq'), UI.btn('x10', () => fazer(k, 'amarela', 10), 'peq')));
      }
      c.append(el('h4', { style: 'margin:12px 0 6px;font-size:10px' }, 'Converter estrelas'), conv);
      UI.mostrar('craft', UI.tela('Máquina de Craft', () => T.menu(), c), () => T.menu());
    },
    /** evolui um Mítico (consome o item) com animação */
    evoluirMitico(uid, depois) {
      const inst = P.inst(uid), d0 = P.dados(inst), ev = AWL.EVO_MITICA[inst.id];
      if (!P.qtdItemEvo(ev.item)) { UI.aviso('Falta o item: ' + ev.nome + ' (crafte na Máquina de Craft)', '#ff5252'); T.craft(); return; }
      const dN = AWL.personagens.porId(inst.id + '_evo'), muda = dN && JSON.stringify(dN.especial) !== JSON.stringify(d0.especial);
      const previa = el('div', { class: 'col', style: 'font-size:7px;line-height:1.8;text-align:left;gap:6px' },
        el('p', null, 'Usa 1 ' + ev.nome + '. A ascensão é única: ' + d0.nome + ' vira ' + d0.nome + ' ★ (+' + Math.round((ev.dano - 1) * 100) + '% de dano, +2 upgrades na partida). Mantém nível, XP e trait.'),
        el('div', { class: 'painel', style: 'padding:6px' }, el('b', { class: 'fraco' }, 'ESPECIAL ATUAL'), el('div', null, AWL.textoEspecial(d0.especial))),
        el('div', { class: 'painel', style: 'padding:6px;border-color:' + (muda ? '#c03cff' : '#444') }, el('b', { class: muda ? 't-secreto' : 'fraco' }, muda ? '★ ESPECIAL DEPOIS DE ASCENDER (MUDA!)' : '★ ESPECIAL DEPOIS DE ASCENDER (igual)'), el('div', null, AWL.textoEspecial(dN ? dN.especial : d0.especial))));
      UI.confirmar('Ascender ' + d0.nome + '?', previa, () => {
        const r = P.evoluirMitico(uid);
        if (r.erro) { AWL.som('erro'); UI.aviso(r.erro, '#ff5252'); return; }
        AWL.som('revelar', 5); AWL.vibrar(200);
        UI.caixa('ASCENSÃO!', el('div', { class: 'col', style: 'align-items:center' }, UI.carta(inst), el('b', { class: 't-mitico' }, P.dados(inst).nome), el('p', { class: 'fraco' }, 'Visual novo, mais dano e 6 níveis de upgrade na partida.')), [{ txt: 'Incrível!', classe: 'prim', acao: depois }]);
      }, 'Ascender', 'roxo');
    },

    /* ---------- FEED ---------- */
    /** prévia: quantos, LV atual → final e barra de XP até o LV máx */
    previaXP(inst, xp, qtd, nome) {
      const falta = P.xpFaltando(inst), nv = P.preverNivel(inst, xp), cheio = xp >= falta;
      const barra = el('div', { class: 'barra barra-xp' }, el('i', { style: 'width:' + Math.min(100, falta ? xp / falta * 100 : 100) + '%;background:' + (cheio ? 'var(--ouro)' : 'var(--verde)') }));
      return el('div', { class: 'previa-xp' },
        el('div', { class: 'linha', style: 'justify-content:space-between' },
          el('span', null, qtd + ' ' + nome), el('b', { class: 'ouro-t' }, 'LV ' + inst.nivel + ' → LV ' + nv + (nv >= AWL.NIVEL_MAX ? ' (MÁX)' : ''))),
        barra,
        el('div', { class: 'fraco', style: 'font-size:7px' }, '+' + U.fmt(xp) + ' XP • faltam ' + U.fmt(falta) + ' XP para o LV ' + AWL.NIVEL_MAX + (xp > falta ? ' • sobra ' + U.fmt(xp - falta) : '')));
    },
    feed(uid, voltar) {
      const inst = P.inst(uid), s = S();
      if (inst.nivel >= AWL.NIVEL_MAX) { UI.aviso('Nível máximo'); return; }
      const qtd = {}, nums = {};
      const prev = el('div');
      const linhas = el('div', { class: 'col' });
      const xpTotal = () => Object.keys(qtd).reduce((a, k) => a + AWL.COMIDAS[k].xp * qtd[k], 0);
      const atualizar = () => {
        prev.innerHTML = '';
        prev.append(T.previaXP(inst, xpTotal(), Object.values(qtd).reduce((a, b) => a + b, 0), 'comida(s)'));
        for (const k in nums) nums[k].textContent = qtd[k];
      };
      const comidas = Object.keys(AWL.COMIDAS).filter((k) => s.itens.comidas[k]);
      if (!comidas.length) linhas.append(el('p', { class: 'fraco' }, 'Sem comida. Ganhe no Modo História ou compre na Loja.'));
      for (const k of comidas) {
        qtd[k] = 0;
        const n = nums[k] = el('b', { style: 'min-width:40px;text-align:center' }, '0');
        const xp = AWL.COMIDAS[k].xp;
        const muda = (v) => {
          if (v > 0 && xpTotal() >= P.xpFaltando(inst)) { UI.aviso('Já chega ao LV ' + AWL.NIVEL_MAX + ' — não precisa de mais'); return; }
          const sobra = Math.max(0, Math.ceil((P.xpFaltando(inst) - xpTotal()) / xp)); // Máx = só o que falta
          qtd[k] = U.lim(qtd[k] + Math.min(v, v > 0 ? sobra : v), 0, s.itens.comidas[k]); atualizar();
        };
        linhas.append(el('div', { class: 'item' }, UI.iconeItem('comida', k),
          el('div', { class: 'info' }, AWL.COMIDAS[k].nome, el('small', null, 'tem ' + s.itens.comidas[k] + ' • ' + U.fmt(xp) + ' XP')),
          UI.btn('-', () => muda(-1), 'peq'), n, UI.btn('+', () => muda(1), 'peq'), UI.btn('Máx', () => muda(999), 'peq')));
      }
      if (comidas.length) linhas.append(UI.btn('⚡ Auto: só o necessário para LV ' + AWL.NIVEL_MAX, () => { const q = P.comidaNecessaria(inst); for (const k in qtd) qtd[k] = q[k] || 0; atualizar(); }, 'peq verde'));
      atualizar();
      UI.caixa('Feed — ' + P.dados(inst).nome, el('div', { class: 'col' }, linhas, prev), !comidas.length ? [{ txt: 'Fechar' }, { txt: 'Ir à Loja', classe: 'prim', acao: () => T.loja() }] : [
        { txt: 'Cancelar' },
        { txt: 'Alimentar', classe: 'verde', acao: () => {
          if (!Object.values(qtd).some((v) => v > 0)) { AWL.som('erro'); UI.aviso('Escolha alguma comida', '#ffd54f'); return; }
          const subiu = P.feed(uid, qtd);
          if (subiu > 0) { AWL.som('revelar', 2); UI.aviso('Subiu ' + subiu + ' nível(is)! LV ' + inst.nivel, '#69f0ae'); } else AWL.som('moeda');
          voltar();
        } }]);
    },

    /* ---------- FUSE ---------- */
    fuse(uid, voltar) {
      const alvo = P.inst(uid), s = S();
      if (alvo.nivel >= AWL.NIVEL_MAX) { UI.aviso('Nível máximo'); return; }
      const sel = new Set();
      const prev = el('div', { style: 'max-width:520px;margin:0 auto' });
      const grade = el('div', { class: 'grade' });
      const atualizar = () => { prev.innerHTML = ''; prev.append(T.previaXP(alvo, P.xpFuse(alvo, [...sel]), sel.size, 'personagem(ns) serão usados')); };
      const ops = s.colecao.filter((c) => c.uid !== uid).sort((a, b) => (b.id === alvo.id) - (a.id === alvo.id) || ord(P.dados(a).raridade) - ord(P.dados(b).raridade) || a.nivel - b.nivel);
      let filtro = null; // raridade
      const visiveis = () => ops.filter((c) => !filtro || P.dados(c).raridade === filtro);
      function desenharGrade() {
        grade.innerHTML = '';
        for (const c of visiveis()) {
          const pode = P.podeSacrificar(c, uid);
          const carta = UI.carta(c, { classe: (pode ? '' : 'bloq') + (sel.has(c.uid) ? ' marcado' : ''), aoClicar: (e) => {
            if (!pode) { UI.aviso(c.fav ? 'Favorito (cadeado) não pode ser usado' : 'Personagem da equipe não pode ser usado'); return; }
            if (sel.has(c.uid)) sel.delete(c.uid);
            else if (P.xpFuse(alvo, [...sel]) >= P.xpFaltando(alvo)) { UI.aviso('Já chega ao LV ' + AWL.NIVEL_MAX + ' — não precisa de mais', '#ffd54f'); return; }
            else sel.add(c.uid);
            e.classList.toggle('marcado', sel.has(c.uid)); atualizar();
          } });
          if (c.id === alvo.id) carta.append(el('div', { class: 'nv', style: 'top:auto;bottom:32px;left:4px;color:#69f0ae' }, 'CÓPIA +50%'));
          grade.append(carta);
        }
        if (!grade.children.length) grade.append(el('div', { class: 'vazio' }, filtro ? 'Nenhum ' + AWL.RARIDADES[filtro].nome + ' para fundir.' : 'Nenhum outro personagem.'));
      }
      // filtro por raridade + "selecionar o necessário" (só o que falta para o LV máx, dos que dão menos XP primeiro)
      const chips = el('div', { class: 'filtros linha', style: 'justify-content:center;gap:4px' });
      const desenharChips = () => {
        chips.innerHTML = '';
        chips.append(UI.btn('Todas', () => { filtro = null; desenharChips(); desenharGrade(); }, 'peq' + (filtro ? '' : ' on')));
        for (const r of AWL.ORDEM_RARIDADE) {
          if (!ops.some((c) => P.dados(c).raridade === r)) continue;
          const b = UI.btn(AWL.RARIDADES[r].nome, () => { filtro = r; desenharChips(); desenharGrade(); }, 'peq' + (filtro === r ? ' on' : ''));
          b.classList.add('t-' + r); chips.append(b);
        }
        chips.append(UI.btn('✔ Selecionar o necessário' + (filtro ? ' (' + AWL.RARIDADES[filtro].nome + ')' : ''), () => {
          const lista = visiveis().filter((c) => P.podeSacrificar(c, uid));
          sel.clear();
          for (const c of P.escolherNecessario(alvo, lista)) sel.add(c.uid);
          if (!sel.size) UI.aviso('Ninguém disponível nesse filtro');
          desenharGrade(); atualizar();
        }, 'peq verde'), UI.btn('Limpar', () => { sel.clear(); desenharGrade(); atualizar(); }, 'peq'));
      };
      desenharChips(); desenharGrade();
      atualizar();
      const tela = UI.tela('Fuse → ' + P.dados(alvo).nome, voltar,
        el('div', { class: 'conteudo' },
          el('p', { class: 'fraco', style: 'text-align:center;font-size:8px' }, 'Os escolhidos SOMEM da coleção e viram XP. "Selecionar o necessário" pega só o que falta para o LV ' + AWL.NIVEL_MAX + ', começando por quem dá menos XP. Favoritos, equipe e o próprio alvo nunca entram.'),
          chips, prev, el('div', { class: 'linha', style: 'justify-content:center;margin:8px 0' },
            UI.btn('Fundir', () => {
              if (!sel.size) { UI.aviso('Escolha quem vai virar XP'); return; }
              const xp = P.xpFuse(alvo, [...sel]);
              const fazer = () => { const subiu = P.fuse(uid, [...sel]); AWL.som('especial'); UI.aviso(subiu ? 'Subiu ' + subiu + ' nível(is)! LV ' + alvo.nivel : 'XP recebido!', '#69f0ae'); voltar(); };
              const caros = P.precisaConfirmar([...sel]);
              UI.confirmar('Confirmar Fuse?', sel.size + ' personagem(ns) serão usados • LV ' + alvo.nivel + ' → LV ' + P.preverNivel(alvo, xp) + '.' + (caros.length ? ' Inclui: ' + caros.slice(0, 6).map((c) => P.dados(c).nome + ' LV' + c.nivel + ' (' + AWL.RARIDADES[P.dados(c).raridade].nome + ')').join(', ') + (caros.length > 6 ? ' e mais ' + (caros.length - 6) : '') + '.' : '') + ' Não dá para desfazer.', fazer, 'Fundir', 'perigo');
            }, 'perigo')),
          grade));
      UI.mostrar('fuse', tela, voltar);
    },

    /* =================== MÁQUINA DE TRAITS ===================
     * escolhe um personagem, gasta 1 token e a máquina gira os nomes
     * das traits até parar numa (pelas chances de AWL.TRAITS). */
    maquina(uidIni, voltar) {
      AWL.cena = cenaFundo();
      const s = S(), sair = voltar || (() => T.menu());
      let uid = uidIni && P.inst(uidIni) ? uidIni : null, girando = false;
      const visor = el('div', { class: 'maq-visor' }, '?');
      const info = el('div', { class: 'col', style: 'align-items:center' });
      const tokens = el('b', { class: 't-epico' });
      const pity = el('div', { class: 't-secreto', style: 'font-size:6px' });
      const bGirar = UI.btn('GIRAR  •  1 token', () => girar(), 'prim');
      let auto = null; // { alvos:Set, n } quando o AUTO está rodando
      const bAuto = UI.btn('⚡ AUTO', () => (auto ? pararAuto('Auto parado') : escolherAuto()), 'azul');
      const txtAuto = el('div', { class: 'fraco', style: 'font-size:6px;min-height:8px' });
      /* AUTO trait: gira sozinho, bem rápido, até cair uma das traits escolhidas (cada giro gasta 1 token) */
      function escolherAuto() {
        if (girando) return;
        const inst = uid && P.inst(uid);
        if (!inst) { UI.aviso('Escolha um personagem'); return; }
        const marc = new Set(s.opcoes.autoAlvos || ['lenda_viva', 'heroi_tempo']);
        const lista = el('div', { class: 'auto-lista' }, Object.keys(AWL.TRAITS).map((k) => {
          const cb = el('input', { type: 'checkbox' }); cb.checked = marc.has(k);
          cb.onchange = () => { if (cb.checked) marc.add(k); else marc.delete(k); };
          return el('label', null, cb, AWL.imgTrait(k, 12), el('span', { class: AWL.clsTrait(AWL.TRAITS[k]) }, AWL.TRAITS[k].nome));
        }));
        UI.caixa('Auto Trait', el('div', { class: 'col' }, el('p', { class: 'fraco', style: 'font-size:7px' }, 'Para quando cair uma destas (cada giro gasta 1 token):'), lista,
          el('b', { class: 't-epico', style: 'font-size:8px' }, 'Tokens: ' + s.itens.tokens)), [
          { txt: 'Cancelar' },
          { txt: 'Iniciar', classe: 'prim', acao: () => {
            if (!marc.size) { UI.aviso('Marque pelo menos uma trait'); return; }
            s.opcoes.autoAlvos = [...marc];
            if (inst.trait && marc.has(inst.trait)) { UI.aviso('Já tem ' + AWL.TRAITS[inst.trait].nome + '!', '#69f0ae'); return; }
            if (s.itens.tokens < 1) { AWL.som('erro'); UI.aviso('Sem trait tokens', '#ff5252'); return; }
            auto = { alvos: marc, n: 0 }; girando = true; bGirar.disabled = true; bAuto.textContent = '■ PARAR';
            passoAuto();
          } }]);
      }
      function passoAuto() {
        if (!auto) return;
        if (!document.contains(visor)) { pararAuto(null); return; } // saiu da tela
        if (s.itens.tokens < 1) { pararAuto('Tokens acabaram (' + auto.n + ' giros)'); return; }
        const res = P.rolarTrait(uid, true);
        auto.n++;
        const t = AWL.TRAITS[res];
        visor.textContent = t.nome; visor.className = 'maq-visor girando r-' + t.raridade + ' ' + AWL.clsTrait(t);
        tokens.textContent = 'Tokens: ' + s.itens.tokens;
        pity.textContent = 'Herói do Tempo garantido em ' + (AWL.PITY_TRAIT - s.pityTrait) + ' giros';
        txtAuto.textContent = 'AUTO: ' + auto.n + ' giros';
        if (auto.n % 4 === 0) AWL.som('letra');
        if (!auto.alvos.has(res) && auto.n % 5 !== 0) { passoAuto(); return; } // 5 giros por quadro: bem rápido
        if (auto.alvos.has(res)) {
          const o = ord(t.raridade);
          pararAuto(null);
          visor.className = 'maq-visor ganhou r-' + t.raridade + ' ' + AWL.clsTrait(t);
          AWL.som('revelar', o + 1); if (o >= 3) AWL.vibrar(200);
          UI.aviso(t.nome + '! (' + txtAuto.textContent.replace('AUTO: ', '') + ')', AWL.corRaridade(t.raridade));
          return;
        }
        setTimeout(passoAuto, 16);
      }
      function pararAuto(msg) {
        auto = null; girando = false; bGirar.disabled = false; bAuto.textContent = '⚡ AUTO';
        AWL.save.salvar();
        if (!document.contains(visor)) return;
        if (msg) UI.aviso(msg, '#ffd54f');
        listar(); mostrarInfo();
        const m = document.querySelector('#ui .topo .moedas'); if (m) m.replaceWith(UI.moedas());
      }
      const chances = el('div', { class: 'maq-chances' }, Object.keys(AWL.TRAITS).map((k) => {
        const t = AWL.TRAITS[k];
        return el('div', null, el('span', { class: AWL.clsTrait(t), style: 'display:inline-flex;align-items:center;gap:3px' }, AWL.imgTrait(k, 14), t.nome), el('small', null, t.desc), el('b', null, num(t.chance) + '%'));
      }));
      const grade = el('div', { class: 'grade' });
      function mostrarInfo() {
        info.innerHTML = '';
        tokens.textContent = 'Tokens: ' + s.itens.tokens;
        pity.textContent = 'Herói do Tempo garantido em ' + (AWL.PITY_TRAIT - s.pityTrait) + ' giros';
        const inst = uid && P.inst(uid);
        if (!inst) { info.append(el('p', { class: 'fraco' }, 'Escolha um personagem abaixo')); visor.textContent = '?'; visor.className = 'maq-visor'; return; }
        const d = P.dados(inst), t = inst.trait && AWL.TRAITS[inst.trait];
        const img = AWL.sprites.retrato(d, 56); img.className = 'px r-' + d.raridade; img.style.cssText = 'border:3px solid;width:56px;height:56px';
        info.append(img, el('div', { class: 't-' + d.raridade }, d.nome + ' LV' + inst.nivel),
          el('div', { style: 'font-size:7px' }, 'Atual: ', t ? el('span', { class: AWL.clsTrait(t) }, t.nome) : el('span', { class: 'fraco' }, 'nenhuma')));
        if (!girando) { visor.textContent = t ? t.nome : '?'; visor.className = 'maq-visor' + (t ? ' r-' + t.raridade + ' ' + AWL.clsTrait(t) : ''); }
      }
      function listar() {
        grade.innerHTML = '';
        const col = s.colecao.slice().sort((a, b) => ord(P.dados(b).raridade) - ord(P.dados(a).raridade) || b.nivel - a.nivel);
        for (const c of col) {
          const carta = UI.carta(c, { classe: c.uid === uid ? 'sel' : '', aoClicar: () => { if (girando) return; uid = c.uid; listar(); mostrarInfo(); } });
          if (c.trait) carta.append(el('div', { class: 'nv', style: 'top:auto;bottom:32px;left:4px;font-size:6px', 'data-t': 1 }, el('span', { class: AWL.clsTrait(AWL.TRAITS[c.trait]) }, AWL.TRAITS[c.trait].nome)));
          grade.append(carta);
        }
      }
      function girar() {
        if (girando) return;
        const inst = uid && P.inst(uid);
        if (!inst) { UI.aviso('Escolha um personagem'); return; }
        if (s.itens.tokens < 1) { AWL.som('erro'); UI.aviso('Sem trait tokens — ganhe nas fases ou compre na Loja', '#ff5252'); return; }
        const fazer = () => {
          const res = P.rolarTrait(uid);
          if (!res) return;
          girando = true; bGirar.disabled = true;
          const nomes = Object.keys(AWL.TRAITS);
          let n = 0; const total = 26 + AWL.RARIDADES[AWL.TRAITS[res].raridade].ordem * 6;
          const passo = () => {
            n++;
            const k = n >= total ? res : nomes[n % nomes.length];
            visor.textContent = AWL.TRAITS[k].nome; visor.className = 'maq-visor girando r-' + AWL.TRAITS[k].raridade + ' ' + AWL.clsTrait(AWL.TRAITS[k]);
            AWL.som('letra');
            if (n < total) setTimeout(passo, 40 + Math.pow(n / total, 3) * 260);
            else {
              girando = false; bGirar.disabled = false;
              const t = AWL.TRAITS[res], o = ord(t.raridade);
              visor.className = 'maq-visor ganhou r-' + t.raridade + ' ' + AWL.clsTrait(t);
              AWL.som('revelar', o + 1); if (o >= 3) AWL.vibrar(150);
              UI.aviso(t.nome + '! ' + t.desc, AWL.corRaridade(t.raridade));
              listar(); mostrarInfo();
              const m = document.querySelector('#ui .topo .moedas'); if (m) m.replaceWith(UI.moedas());
            }
          };
          passo(); mostrarInfo();
        };
        if (inst.trait && ord(AWL.TRAITS[inst.trait].raridade) >= 3) UI.confirmar('Substituir trait?', 'A trait atual (' + AWL.TRAITS[inst.trait].nome + ') será trocada pelo novo sorteio.', fazer, 'Girar');
        else fazer();
      }
      listar(); mostrarInfo();
      const sairMaq = () => { if (auto) pararAuto(null); sair(); };
      const tela = UI.tela('Máquina de Traits', sairMaq, el('div', { class: 'conteudo' },
        el('div', { class: 'maq' },
          el('div', { class: 'painel col maq-caixa' }, info, visor, tokens, pity, el('div', { class: 'linha', style: 'justify-content:center;flex-wrap:nowrap' }, bGirar, bAuto), txtAuto,
            el('div', { class: 'fraco', style: 'font-size:6px' }, '1 trait por personagem • girar de novo substitui')),
          el('div', { class: 'painel' }, el('b', { style: 'font-size:8px' }, 'Chances'), chances)),
        el('h4', { style: 'font-size:9px;margin:10px 0 6px' }, 'Escolha o personagem'), grade));
      UI.mostrar('maquina', tela, sairMaq);
    },

    /* =================== LOJA (só ouro) =================== */
    loja() {
      AWL.cena = cenaFundo();
      const s = S(), c = el('div', { class: 'conteudo' });
      const comprar = (tipo, id, nome) => {
        if (P.comprar(tipo, id)) { AWL.som('moeda'); UI.aviso('Comprou ' + nome + '!', '#ffd54f'); T.loja(); } else { AWL.som('erro'); UI.aviso('Ouro insuficiente', '#ff5252'); }
      };
      const b = AWL.BUNDLE, bc = b.conteudo;
      c.append(el('div', { class: 'painel r-lendario', style: 'border-width:3px;margin-bottom:12px' },
        el('div', { class: 'linha' },
          el('div', { style: 'font-size:30px;font-family:system-ui' }, '🎁'),
          el('div', { style: 'flex:1' }, el('b', { class: 'ouro-t', style: 'font-size:11px' }, b.nome.toUpperCase()),
            el('div', { class: 'fraco', style: 'font-size:8px;margin-top:4px;line-height:1.8' }, U.fmt(bc.gemas) + ' gemas + ' + bc.tokens + ' trait tokens + ' + bc.pocoes.sorte + ' Poções de Sorte + ' + bc.pocoes.sorte_grande + ' Poções de Sorte Grande')),
          UI.btn(U.fmt(b.ouro) + ' ouro', () => {
            if (s.ouro < b.ouro) { AWL.som('erro'); UI.aviso('Ouro insuficiente (' + U.fmt(s.ouro) + '/' + U.fmt(b.ouro) + ')', '#ff5252'); return; }
            UI.confirmar('Comprar o bundle?', 'Trocar ' + U.fmt(b.ouro) + ' de ouro pelo ' + b.nome + '?', () => { P.bundle(); AWL.som('revelar', 4); UI.aviso('Bundle recebido!', '#ffd54f'); T.loja(); });
          }, 'prim'))));
      const esm = (v) => el('span', { class: 'esm-t' }, el('i', { class: 'ico-esm' }), ' ' + v);
      const gp = el('div', { class: 'painel', style: 'border-color:#2ee87a;margin-bottom:12px' },
        el('div', { class: 'linha', style: 'justify-content:space-between' }, el('b', { class: 'esm-t', style: 'font-size:10px' }, 'GAMEPASSES'), el('span', { class: 'fraco', style: 'font-size:7px' }, '1 real = ' + AWL.ESMERALDAS_POR_REAL + ' esmeraldas')));
      const linhaGp = (ic, nome, desc, preco, reais, tem, comprar) => el('div', { class: 'item' },
        el('span', { style: 'font-size:22px;font-family:system-ui' }, ic),
        el('div', { class: 'info' }, el('span', { class: 'esm-t' }, nome), el('small', null, desc + ' • R$' + reais)),
        tem ? el('span', { class: 'verde-t' }, '✔ COMPRADO') : UI.btn('', comprar, 'peq verde'));
      for (const k in AWL.GAMEPASSES) {
        const g = AWL.GAMEPASSES[k];
        const l = linhaGp(g.icone, g.nome, g.desc, g.esmeraldas, g.reais, P.temGamepass(k), () => UI.confirmar('Comprar ' + g.nome + '?', 'Custa ' + g.esmeraldas + ' esmeraldas (R$' + g.reais + ').', () => { const r = P.comprarGamepass(k); if (r.erro) { AWL.som('erro'); UI.aviso(r.erro, '#ff5252'); } else { AWL.som('revelar', 4); UI.aviso(g.nome + ' liberado!', '#2ee87a'); T.loja(); } }));
        const b = l.querySelector('button'); if (b) b.append(esm(g.esmeraldas));
        gp.append(l);
      }
      const lp = linhaGp('🎫', AWL.PASSE.nome, 'Libera a trilha PREMIUM do Battle Pass', AWL.PASSE.esmeraldas, AWL.PASSE.reais, s.passe.premium, () => T.comprarPasse(() => T.loja()));
      const bp = lp.querySelector('button'); if (bp) bp.append(esm(AWL.PASSE.esmeraldas));
      gp.append(lp, el('p', { class: 'fraco', style: 'font-size:6px;margin:4px 0 0' }, 'Esmeraldas vêm de códigos (aba 🎁 Códigos).'));
      c.append(gp);
      // trocar esmeraldas por gemas / ouro
      const tr = el('div', { class: 'painel', style: 'border-color:#2ee87a;margin-bottom:12px' },
        el('b', { class: 'esm-t', style: 'font-size:10px' }, 'TROCAR ESMERALDAS'));
      AWL.TROCA_ESM.forEach((t, i) => {
        const nome = U.fmt(t.qtd) + (t.moeda === 'gemas' ? ' gemas' : ' de ouro');
        const bt = UI.btn('', () => UI.confirmar('Comprar ' + nome + '?', 'Custa ' + t.esmeraldas + ' esmeraldas.', () => { const r = P.trocarEsmeraldas(i); if (r.erro) { AWL.som('erro'); UI.aviso(r.erro, '#ff5252'); } else { AWL.som('moeda'); UI.aviso('+' + nome + '!', t.moeda === 'gemas' ? '#7fd3ff' : '#ffd54f'); T.loja(); } }), 'peq verde');
        bt.append(esm(t.esmeraldas));
        tr.append(el('div', { class: 'item' },
          el('span', { style: 'font-size:22px;font-family:system-ui' }, t.moeda === 'gemas' ? '💎' : '🪙'),
          el('div', { class: 'info' }, el('span', { class: t.moeda === 'gemas' ? 't-raro' : 'ouro-t' }, nome), el('small', null, 'Pacote de ' + (t.moeda === 'gemas' ? 'gemas' : 'ouro'))), bt));
      });
      c.append(tr);
      const secao = (titulo, itens) => { c.append(el('h4', { style: 'margin:10px 0 6px;font-size:10px' }, titulo)); const l = el('div', { class: 'lista-itens' }); itens.forEach((i) => l.append(i)); c.append(l); };
      secao('🎨 Skins (gemas)', Object.keys(AWL.SKINS).filter((k) => AWL.SKINS[k].loja).map((k) => {
        const sk = AWL.SKINS[k], dB = AWL.personagens.porId(sk.base), tem = P.temSkin(k);
        const dS = AWL.personagens.deInst({ id: sk.base, nivel: 1, skin: k });
        return el('div', { class: 'item' }, el('img', { src: AWL.sprites.retratoURL(dS, 48), class: 'px', style: 'width:36px;height:36px' }),
          el('div', { class: 'info' }, el('span', { class: 't-' + dB.raridade }, dB.nome + ' — ' + sk.nome), el('small', null, tem ? 'Sua! Equipe na ficha do personagem (🎨 Skin)' : 'Troca as cores do personagem (vale na forma ★ também)')),
          tem ? el('span', { class: 'verde-t' }, '✔') : UI.btn(U.fmt(sk.loja) + ' 💎', () => UI.confirmar('Comprar a skin?', dB.nome + ' — ' + sk.nome + ' por ' + U.fmt(sk.loja) + ' gemas?', () => { const r = P.comprarSkinLoja(k); if (r.erro) { AWL.som('erro'); UI.aviso(r.erro, '#ff5252'); return; } AWL.som('revelar', 3); UI.aviso('Skin ' + sk.nome + '!', '#69f0ae'); T.loja(); }), 'peq'));
      }));
      const CU = AWL.cursor, emUso = s.cursor && CU.tem(s.cursor) ? s.cursor : null;
      secao('🖱️ Cursores do mouse (PC)', [el('div', { class: 'item' }, el('span', { style: 'font-size:22px;font-family:system-ui;width:36px;text-align:center' }, '🖱️'),
        el('div', { class: 'info' }, el('span', null, 'Cursor normal'), el('small', null, 'O cursor padrão do sistema')),
        !emUso ? el('span', { class: 'verde-t' }, '✔ EM USO') : UI.btn('Usar', () => { CU.usar(null); AWL.som('clique'); T.loja(); }, 'peq'))].concat(Object.keys(CU.LISTA).map((k) => {
        const q = CU.LISTA[k], tem = CU.tem(k);
        return el('div', { class: 'item' }, el('img', { src: CU.url(k), class: 'px', style: 'width:36px;height:36px;object-fit:contain;image-rendering:pixelated' }),
          el('div', { class: 'info' }, el('span', { class: 'ouro-t' }, q.nome), el('small', null, q.desc)),
          emUso === k ? el('span', { class: 'verde-t' }, '✔ EM USO') : tem ? UI.btn('Usar', () => { CU.usar(k); AWL.som('clique'); T.loja(); }, 'peq verde')
            : q.fase ? el('span', { class: 'fraco', style: 'font-size:7px;max-width:110px;text-align:right' }, '🔒 Vença o Ato 5 de ' + AWL.FASES.find((f) => f.id === q.fase).nome)
            : UI.btn(U.fmt(CU.PRECO) + ' 🪙', () => UI.confirmar('Comprar o cursor?', q.nome + ' por ' + U.fmt(CU.PRECO) + ' de ouro?', () => { const r = CU.comprar(k); if (r.erro) { AWL.som('erro'); UI.aviso(r.erro, '#ff5252'); return; } AWL.som('revelar', 3); UI.aviso('Cursor ' + q.nome + '!', '#ffd54f'); T.loja(); }), 'peq'));
      })));
      secao('Trait tokens', [el('div', { class: 'item' }, UI.iconeItem('token'), el('div', { class: 'info' }, el('span', { class: 't-epico' }, 'Trait Token'), el('small', null, 'Gira a Máquina de Traits 1 vez • tem ' + s.itens.tokens)),
        UI.btn(U.fmt(AWL.PRECO_TOKEN), () => comprar('token', null, 'Trait Token'), 'peq'))]);
      secao('Comidas', Object.keys(AWL.COMIDAS).map((k) => el('div', { class: 'item' }, UI.iconeItem('comida', k),
        el('div', { class: 'info' }, el('span', { class: 't-' + AWL.COMIDAS[k].raridade }, AWL.COMIDAS[k].nome), el('small', null, '+' + U.fmt(AWL.COMIDAS[k].xp) + ' XP • tem ' + (s.itens.comidas[k] || 0))),
        UI.btn(U.fmt(AWL.PRECO_COMIDA[k]), () => comprar('comida', k, AWL.COMIDAS[k].nome), 'peq'))));
      secao('Poções de sorte', Object.keys(AWL.POCOES).map((k) => el('div', { class: 'item' }, UI.iconeItem('pocao', k),
        el('div', { class: 'info' }, el('span', { class: 't-' + AWL.POCOES[k].raridade }, AWL.POCOES[k].nome), el('small', null, AWL.POCOES[k].desc + ' • tem ' + (s.itens.pocoes[k] || 0))),
        UI.btn(U.fmt(AWL.PRECO_POCAO[k]), () => comprar('pocao', k, AWL.POCOES[k].nome), 'peq'))));
      c.append(el('p', { class: 'fraco', style: 'font-size:7px;text-align:center' }, 'Itens em ouro; gamepasses, gemas e ouro extra em esmeraldas. Os inimigos derrubam ouro e cada fase concluída dá ~5.000 (dá para repetir).'));
      UI.mostrar('loja', UI.tela('Loja', () => T.menu(), c), () => T.menu());
    },

    /* =================== BATTLE PASS =================== */
    comprarPasse(depois) {
      const p = AWL.PASSE;
      UI.confirmar('Comprar o Battle Pass?', 'Custa ' + p.esmeraldas + ' esmeraldas (R$' + p.reais + '). Libera todas as recompensas PREMIUM, inclusive as dos níveis que você já passou.', () => {
        const r = P.comprarPasse();
        if (r.erro) { AWL.som('erro'); UI.aviso(r.erro, '#ff5252'); return; }
        AWL.som('revelar', 4); AWL.vibrar(150); UI.aviso('Battle Pass PREMIUM liberado!', '#2ee87a'); depois();
      });
    },
    passe() {
      AWL.cena = cenaFundo();
      const s = S(), p = AWL.PASSE, nv = P.nivelPasse(), max = nv >= p.niveis;
      const dentro = s.passe.xp - nv * p.xpNivel;
      const txt = (r) => {
        const l = [];
        if (r.titulo) l.push(el('span', { class: 'ouro-t' }, '🏅 ' + AWL.TITULOS[r.titulo].nome));
        if (r.gemas) l.push(el('span', { class: 'gema-t' }, '💎 ' + U.fmt(r.gemas)));
        if (r.ouro) l.push(el('span', { class: 'ouro-t' }, '🪙 ' + U.fmt(r.ouro)));
        if (r.tokens) l.push(el('span', { class: 't-epico' }, '🎟️ ' + r.tokens + ' tokens'));
        if (r.comida) l.push(el('span', null, r.qtd + 'x ' + AWL.COMIDAS[r.comida].nome));
        if (r.pocao) l.push(el('span', { class: 'verde-t' }, '🧪 ' + r.qtd + 'x ' + AWL.POCOES[r.pocao].nome));
        return l.map((x) => el('div', null, x));
      };
      const pegar = (n, prem) => { const r = P.pegarPasse(n, prem); if (r) { AWL.som('moeda'); UI.aviso('Recompensa do nível ' + n + '!', '#2ee87a'); T.passe(); } };
      const trilha = el('div', { class: 'passe-trilha' });
      let primeiro = null;
      for (let n = 1; n <= p.niveis; n++) {
        const rec = AWL.recompensaPasse(n), ok = n <= nv;
        const bloco = (prem) => {
          const r = prem ? rec.premium : rec.gratis, pego = s.passe.pegos[(prem ? 'p' : 'g') + n];
          const pode = ok && !pego && (!prem || s.passe.premium);
          const b = el('div', { class: 'passe-rec' + (prem ? ' premium' : '') + (pego ? ' pego' : '') + (ok ? '' : ' trava') }, el('div', null, txt(r)),
            pego ? el('span', { class: 'verde-t' }, '✔') : pode ? UI.btn('Pegar', () => pegar(n, prem), 'peq prim') : el('span', { class: 'fraco' }, prem && !s.passe.premium ? '🔒 premium' : ok ? '' : '🔒'));
          return b;
        };
        const col = el('div', { class: 'passe-nivel' + (ok ? ' ok' : '') }, el('div', { class: 'num' }, 'NV ' + n), bloco(false), bloco(true));
        if (!primeiro && (n > nv || (ok && (!s.passe.pegos['g' + n] || (s.passe.premium && !s.passe.pegos['p' + n]))))) primeiro = col;
        trilha.append(col);
      }
      const prontos = P.passeProntos();
      const topo = el('div', { class: 'painel col', style: 'gap:6px' },
        el('div', { class: 'linha', style: 'justify-content:space-between' },
          el('b', { class: 'esm-t', style: 'font-size:10px' }, p.nome),
          s.passe.premium ? el('span', { class: 'verde-t', style: 'font-size:8px' }, '★ PREMIUM') : UI.btn('Comprar premium • ' + p.esmeraldas + ' esmeraldas (R$' + p.reais + ')', () => T.comprarPasse(() => T.passe()), 'peq verde')),
        el('div', { style: 'font-size:8px' }, 'Nível ' + nv + ' / ' + p.niveis + (max ? ' • MÁXIMO' : ' • ' + dentro + ' / ' + p.xpNivel + ' XP')),
        el('div', { class: 'barra' }, el('i', { style: 'width:' + (max ? 100 : Math.round(dentro / p.xpNivel * 100)) + '%;background:#2ee87a' })),
        el('span', { class: 'fraco', style: 'font-size:6px' }, 'O passe evolui DURANTE a partida: +' + p.xpOnda + ' XP por wave vencida (Legend ×' + num(p.xpLegend) + ') e +' + p.xpVitoria + ' XP por vitória.'),
        prontos ? UI.btn('Pegar tudo (' + prontos + ')', () => {
          for (let n = 1; n <= nv; n++) { P.pegarPasse(n, false); if (s.passe.premium) P.pegarPasse(n, true); }
          AWL.som('revelar', 3); UI.aviso('Recompensas recebidas!', '#2ee87a'); T.passe();
        }, 'peq prim') : null);
      UI.mostrar('passe', UI.tela('Battle Pass', () => T.menu(), el('div', { class: 'conteudo' }, topo,
        el('div', { class: 'fraco', style: 'font-size:6px;margin:6px 0 2px' }, 'em cima: grátis • embaixo: premium'), trilha)), () => T.menu());
      if (primeiro) setTimeout(() => { trilha.scrollLeft = Math.max(0, primeiro.offsetLeft - trilha.offsetLeft - 10); }, 30);
    },

    /* =================== PERFIL =================== */
    perfil() {
      AWL.cena = cenaFundo();
      const s = S(), st = s.stats;
      const h = Math.floor(st.tempo / 3600), m = Math.floor((st.tempo % 3600) / 60);
      const stat = (ic, v, txt, cls = '') => el('div', { class: 'painel stat' }, el('span', { style: 'font-size:16px;font-family:system-ui' }, ic), el('b', { class: cls }, v), txt);
      const titulos = el('div', { class: 'col' });
      for (const k in AWL.TITULOS) {
        const t = AWL.TITULOS[k], tem = s.titulos.includes(k), on = s.titulo === k;
        titulos.append(el('div', { class: 'item titulo-item' + (on ? ' on' : ''), style: tem ? '' : 'opacity:0.45' },
          el('span', { style: 'font-size:20px;font-family:system-ui' }, tem ? '🏅' : '🔒'),
          el('div', { class: 'info' }, el('span', { class: tem ? 'ouro-t' : 'fraco' }, t.nome), el('small', null, tem ? t.desc : t.fase ? 'Vença o Legend Stage de ' + AWL.ANIMES[t.fase].nome + ' (' + Math.round(AWL.CHANCE_TITULO * 100) + '% por vitória)' : 'Nível ' + AWL.PASSE.niveis + ' do Battle Pass premium')),
          tem ? UI.btn(on ? 'Tirar' : 'Equipar', () => { s.titulo = on ? null : k; AWL.save.salvar(); AWL.som('clique'); T.perfil(); }, on ? 'peq' : 'peq prim') : null));
      }
      const eq = s.titulo && AWL.TITULOS[s.titulo], mp = P.milestonesProntos();
      const tela = UI.tela('Perfil', () => T.menu(), el('div', { class: 'conteudo' }, el('div', { class: 'col', style: 'max-width:620px;margin:0 auto' },
        T.cartaoPerfil(P.perfilPublico(), true),
        el('div', { class: 'linha', style: 'justify-content:center' }, UI.btn('🏆 Level Milestones' + (mp ? ' (' + mp + ')' : ''), () => T.milestones(), mp ? 'prim' : '')),
        el('div', { class: 'painel', style: 'text-align:center;font-size:9px' }, 'Título: ', eq ? el('b', { class: 'ouro-t' }, eq.nome) : el('span', { class: 'fraco' }, 'nenhum')),
        el('div', { class: 'perfil-grade' },
          stat('⏱', h + 'h ' + String(m).padStart(2, '0') + 'm', 'de jogo'),
          stat('✨', U.fmt(st.summons || 0), 'summons feitos', 'gema-t'),
          stat('🎰', U.fmt(st.traits), 'traits roletadas', 't-epico'),
          stat('💎', U.fmt(st.gemasGastas), 'gemas gastas', 'gema-t'),
          stat('🌟', U.fmt(st.secretos), 'secretos obtidos', 't-secreto'),
          stat('📚', s.colecao.length, 'personagens')),
        T.indice(),
        el('h4', { style: 'font-size:10px;margin:6px 0 0' }, 'Títulos'),
        el('p', { class: 'fraco', style: 'font-size:7px;margin:0' }, 'Só um fica equipado. O buff vale para todas as unidades em todas as partidas.'),
        titulos)));
      UI.mostrar('perfil', tela, () => T.menu());
    },

    /** índice de personagens: os que você tem aparecem; os outros, em silhueta; os escondidos, "???" */
    /** cartão do perfil (o seu ou o de um amigo) */
    cartaoPerfil(d, meu) {
      const J = AWL.JOGADOR, pct = d.nivel >= J.max ? 100 : Math.min(100, (d.xp || 0) / J.xpPara(d.nivel) * 100), tt = d.titulo && AWL.TITULOS[d.titulo];
      const h = Math.floor((d.stats.tempo || 0) / 3600);
      const mini = (ic, v, txt) => el('div', { class: 'painel stat', style: 'padding:4px' }, el('span', { style: 'font-size:13px;font-family:system-ui' }, ic), el('b', null, v), txt);
      const eqs = el('div', { class: 'linha', style: 'justify-content:center;gap:4px' }, (d.equipe || []).map((i) => {
        const dd = AWL.personagens.porId(i.id); if (!dd) return null;
        const c = UI.carta(Object.assign({ uid: 'x' + i.id, xp: 0 }, i), { classe: 'mini' }); c.style.width = '52px'; return c;
      }));
      return el('div', { class: 'painel col perfil-cartao', style: 'align-items:center;gap:6px' },
        el('div', { class: 'linha', style: 'gap:10px;align-items:center;justify-content:center' },
          el('div', { class: 'nivel-jog' }, el('small', null, 'NÍVEL'), el('b', null, d.nivel)),
          el('div', { class: 'col', style: 'gap:3px;min-width:200px' },
            el('b', { style: 'font-size:12px' }, d.nome || 'Jogador'),
            tt ? el('span', { class: 'ouro-t', style: 'font-size:8px' }, '🏅 ' + tt.nome) : el('span', { class: 'fraco', style: 'font-size:7px' }, 'sem título'),
            el('div', { class: 'barra barra-xp', style: 'width:200px' }, el('i', { style: 'width:' + pct + '%;background:var(--ouro)' })),
            el('span', { class: 'fraco', style: 'font-size:6px' }, d.nivel >= J.max ? 'NÍVEL MÁXIMO' : U.fmt(d.xp || 0) + ' / ' + U.fmt(J.xpPara(d.nivel)) + ' XP'))),
        el('div', { class: 'perfil-grade', style: 'width:100%' },
          mini('📚', d.indice + '/' + d.indiceTotal, 'índice'), mini('🗺', d.fases + '/' + AWL.FASES.length, 'mundos concluídos'),
          mini('🔥', d.hard + '/' + AWL.FASES.length * 5, 'atos no Hard'), mini('🌟', U.fmt(d.stats.secretos || 0), 'secretos'),
          mini('✨', U.fmt(d.stats.summons || 0), 'summons'), mini('⏱', h + 'h', 'de jogo')),
        el('span', { class: 'fraco', style: 'font-size:7px' }, meu ? 'Sua equipe (é o que seus amigos veem)' : 'Equipe'), eqs);
    },
    /** LEVEL MILESTONES: prêmio a cada 5 níveis do jogador até o 500 */
    milestones() {
      AWL.cena = cenaFundo();
      const j = P.jogador(), q = P.milestonesProntos(), grade = el('div', { class: 'milestones' });
      let primeiro = null;
      for (const n of P.milestones()) {
        const pr = AWL.JOGADOR.premio(n), pego = j.pegos.includes(n), pronto = P.milestonePronto(n), grande = n % 50 === 0;
        const b = el('div', { class: 'ms' + (pego ? ' pego' : pronto ? ' pronto' : ' trava') + (grande ? ' grande' : '') },
          el('b', null, 'Nv ' + n),
          el('span', { class: 'gema-t' }, '💎 ' + U.fmt(pr.gemas)), el('span', { class: 't-epico' }, '🎟 ' + pr.tokens), el('span', { class: 'ouro-t' }, '🪙 ' + U.fmt(pr.ouro)),
          pego ? el('span', { class: 'verde-t' }, '✔') : pronto ? UI.btn('Pegar', () => { P.pegarMilestone(n); AWL.som('moeda'); UI.aviso('Prêmio do nível ' + n + '!', '#ffd54f'); T.milestones(); }, 'peq prim') : el('span', { class: 'fraco' }, '🔒'));
        if (!primeiro && !pego) primeiro = b;
        grade.append(b);
      }
      const topo = el('div', { class: 'linha', style: 'justify-content:center;margin-bottom:8px' },
        el('span', { style: 'font-size:9px' }, 'Seu nível: ', el('b', { class: 'ouro-t' }, j.nivel)),
        q ? UI.btn('Pegar todos (' + q + ')', () => { P.pegarTodosMilestones(); AWL.som('revelar', 3); T.milestones(); }, 'peq prim') : null);
      UI.mostrar('milestones', UI.tela('Level Milestones', () => T.perfil(), el('div', { class: 'conteudo' }, topo,
        el('p', { class: 'fraco', style: 'font-size:7px;text-align:center' }, 'Toda partida dá XP de jogador (vitória vale mais; Legend e Hard dão bônus). A cada 5 níveis um prêmio, e a cada 50 um prêmio GRANDE — até o nível ' + AWL.JOGADOR.max + '.'), grade)), () => T.perfil());
      if (primeiro) setTimeout(() => primeiro.scrollIntoView({ block: 'center' }), 30);
    },
    indice() {
      const s = S(), tem = new Set(s.colecao.map((c) => c.id));
      const todos = AWL.personagens.colecionaveis()
        .sort((a, b) => AWL.RARIDADES[a.raridade].ordem - AWL.RARIDADES[b.raridade].ordem || a.nome.localeCompare(b.nome));
      const grade = el('div', { class: 'indice' });
      let n = 0;
      for (const d of todos) {
        const vis = AWL.personagens.visivel(d), ok = tem.has(d.id); if (ok) n++;
        grade.append(el('div', { class: 'ind r-' + d.raridade + (ok ? '' : ' falta'), title: vis ? d.nome : '???' },
          vis ? el('img', { src: AWL.sprites.retratoURL(d, 32), class: 'px' + (ok ? '' : ' silhueta') }) : el('b', null, '???'),
          el('small', null, ok ? d.nome : vis ? '—' : '???')));
      }
      const prs = el('div', { class: 'linha', style: 'gap:4px;flex-wrap:wrap;justify-content:center' }, AWL.INDICE_PREMIOS.map((pr) => {
        const pego = (s.indicePremios || []).includes(pr.n), pronto = P.indicePronto(pr);
        return el('div', { class: 'ms ms-ind' + (pego ? ' pego' : pronto ? ' pronto' : ' trava') }, el('b', null, pr.n + ' 📚'),
          el('span', { class: 'gema-t' }, '💎 ' + U.fmt(pr.gemas)), pr.tokens ? el('span', { class: 't-epico' }, '🎟 ' + pr.tokens) : null,
          pego ? el('span', { class: 'verde-t' }, '✔') : pronto ? UI.btn('Pegar', () => { P.pegarIndice(pr.n); AWL.som('moeda'); UI.aviso('Recompensa do índice!', '#7fd3ff'); T.perfil(); }, 'peq prim') : el('span', { class: 'fraco' }, n + '/' + pr.n));
      }));
      return el('div', { class: 'col' }, el('h4', { style: 'font-size:10px;margin:6px 0 0' }, 'Índice de personagens (' + n + '/' + todos.length + ')'),
        el('span', { class: 'fraco', style: 'font-size:7px' }, 'Recompensas do índice: junte personagens diferentes'), prs, grade);
    },

    /* =================== CÓDIGOS =================== */
    codigos() {
      AWL.cena = cenaFundo();
      const s = S();
      const campo = el('input', { type: 'text', class: 'campo', placeholder: 'Digite o código', maxlength: '30', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
      const usar = () => {
        const r = P.resgatarCodigo(campo.value);
        if (r.erro) { AWL.som('erro'); UI.aviso(r.erro, '#ff5252'); return; }
        AWL.som('revelar', 4); AWL.vibrar(150);
        const c = r.c, partes = [];
        if (c.esmeraldas) partes.push(U.fmt(c.esmeraldas) + ' esmeraldas');
        if (c.gemas) partes.push(U.fmt(c.gemas) + ' gemas'); if (c.ouro) partes.push(U.fmt(c.ouro) + ' ouro'); if (c.tokens) partes.push(U.fmt(c.tokens) + ' trait tokens');
        UI.caixa('Código resgatado!', 'Você recebeu ' + partes.join(' + ') + '.', [{ txt: 'Oba!', classe: 'prim', acao: () => T.codigos() }]);
      };
      campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') usar(); });
      const usados = Object.keys(s.codigos);
      const tela = UI.tela('Códigos', () => T.menu(), el('div', { class: 'conteudo' }, el('div', { class: 'col', style: 'max-width:520px;margin:0 auto' },
        el('div', { class: 'painel col' }, el('b', { class: 'ouro-t' }, 'Resgatar código'),
          el('div', { class: 'linha', style: 'flex-wrap:nowrap' }, campo, UI.btn('Resgatar', usar, 'prim')),
          el('span', { class: 'fraco', style: 'font-size:7px' }, 'Cada código só pode ser usado uma vez.')),
        el('div', { class: 'painel col' }, el('b', null, 'Códigos usados'),
          usados.length ? usados.map((k) => el('div', { class: 'verde-t', style: 'font-size:8px' }, '✔ ' + (AWL.CODIGOS[k] ? AWL.CODIGOS[k].nome : k))) : el('span', { class: 'fraco', style: 'font-size:8px' }, 'nenhum')))));
      UI.mostrar('codigos', tela, () => T.menu());
      setTimeout(() => campo.focus(), 50);
    },

    /* =================== MISSÕES =================== */
    missoes(aba = 'diarias') {
      AWL.cena = cenaFundo();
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
        const b = pega ? el('span', { class: 'verde-t' }, '✔') : UI.btn('Pegar', () => { if (P.resgatar(x)) { AWL.som('moeda'); UI.aviso('+' + x.gemas + ' gemas!', '#4dd0ff'); T.missoes(aba); } }, ok ? 'peq prim' : 'peq');
        if (!ok && !pega) b.disabled = true;
        lista.append(el('div', { class: 'item', style: pega ? 'opacity:0.5' : '' },
          el('div', { class: 'info' }, x.nome, el('div', { class: 'barra', style: 'margin-top:6px' }, el('i', { style: 'width:' + Math.round(p / x.alvo * 100) + '%' })), el('small', null, U.fmt(p) + ' / ' + U.fmt(x.alvo))),
          el('span', { class: 'gema-t' }, '+' + x.gemas), el('i', { class: 'ico-gema' }), b));
      }
      const dica = aba === 'diarias' ? 'Renovam todo dia.' : aba === 'semanais' ? 'Renovam toda segunda-feira.' : 'Só podem ser pegas uma vez.';
      UI.mostrar('missoes', UI.tela('Missões', () => T.menu(), abas, el('div', { class: 'conteudo' }, el('p', { class: 'fraco', style: 'font-size:8px' }, dica), lista)), () => T.menu());
    },

    /* =================== EVENTOS (loja, cápsulas, missões, skins e — no Exame Hunter — a Torre Celestial) =================== */
    evento(aba = 'loja', evId) {
      AWL.cena = cenaFundo();
      const EV = (AWL.EVENTOS || []).find((x) => x.id === evId) || AWL.EVENTO, E = P.dadosEv(EV), moeda = P.moedaEv(EV), fl = (v) => el('b', { style: 'color:' + EV.cor }, U.fmt(v) + ' ' + EV.icone);
      const ir = (k) => T.evento(k, EV.id);
      const nomes = Object.assign({ loja: '🛒 Loja', capsulas: EV.capsulaIcone + ' ' + (EV.id === 'jojo' ? 'Cápsulas' : 'Sorteio') }, EV.torre ? { torre: EV.torre.icone + ' ' + EV.torre.nome.split(' ')[0] } : {}, { missoes: '📜 Missões', skins: '🎨 Skins' });
      const abas = el('div', { class: 'abas' }, Object.keys(nomes).map((k) => el('div', { class: 'aba' + (aba === k ? ' on' : ''), onclick: () => ir(k) }, nomes[k] + (k === 'missoes' && P.eventoProntas(EV) ? ' (' + P.eventoProntas(EV) + ')' : ''))));
      const c = el('div', { class: 'conteudo' });
      c.append(el('div', { class: 'painel evento-topo', style: 'border-color:' + EV.cor + ';box-shadow:0 0 10px ' + EV.cor + '55' },
        el('div', { class: 'linha', style: 'justify-content:space-between' }, el('b', { style: 'color:' + EV.cor + ';font-size:11px' }, EV.icone + ' ' + EV.nome.toUpperCase()), el('span', null, 'Você tem ', fl(moeda))),
        el('div', { class: 'fraco', style: 'font-size:7px;line-height:1.8;margin-top:4px' }, 'Ganhe ' + EV.moeda + ' em TODA vitória (' + EV.mapaNome + ' dá muito mais, e o Legend dá mais ainda). Troque na loja, abra ' + (EV.id === 'jojo' ? 'cápsulas' : 'sorteios') + ' e complete as missões do evento.' + (EV.torre ? ' Jogue o ' + EV.torre.nome.toUpperCase() + ': cada ' + EV.torre.unidade + ' vale ' + EV.moeda + '.' : ''))));
      const lista = el('div', { class: 'col' });
      if (aba === 'loja') {
        for (const x of EV.loja) {
          const comp = P.compradosEvento(x.id, EV), esg = (x.limite && comp >= x.limite) || (x.tipo === 'skin' && P.temSkin(x.skin));
          const sk = x.tipo === 'skin' && AWL.SKINS[x.skin], pd = x.tipo === 'personagem' && AWL.personagens.porId(x.pers);
          const ic = pd ? el('img', { src: AWL.sprites.retratoURL(pd, 48), class: 'px', style: 'width:40px;height:40px' })
            : sk ? el('img', { src: AWL.sprites.retratoURL(AWL.personagens.comSkin(AWL.personagens.porId(sk.base), x.skin), 48), class: 'px', style: 'width:40px;height:40px' })
              : el('span', { style: 'font-size:22px;font-family:system-ui' }, { gemas: '💎', tokens: '🎟️', estrelas: '⭐', pocao: '🧪', comida: '🫘' }[x.tipo] || '🎁');
          const nome = pd ? el('span', { class: 't-' + pd.raridade }, pd.nome + ' (' + AWL.RARIDADES[pd.raridade].nome + ')') : sk ? el('span', null, 'Skin: ' + AWL.personagens.porId(sk.base).nome + ' — ' + sk.nome) : el('span', null, x.desc);
          const b = esg ? el('span', { class: 'verde-t' }, '✔') : UI.btn(U.fmt(x.preco) + ' ' + EV.icone, () => {
            const r = P.comprarEvento(x.id, EV);
            if (!r.ok) { AWL.som('erro'); UI.aviso(r.msg, '#ff5252'); return; }
            AWL.som('moeda'); UI.aviso('Comprado!', EV.cor);
            if (r.inst && P.dados(r.inst).raridade === 'secreto') T.revelarSecreto(r.inst, () => ir('loja')); else ir('loja');
          }, moeda >= x.preco ? 'peq prim' : 'peq');
          lista.append(el('div', { class: 'item' }, ic, el('div', { class: 'info' }, nome, el('small', null, (x.desc && (pd || sk) ? x.desc + ' • ' : '') + (x.limite ? 'limite ' + comp + '/' + x.limite : 'sem limite'))), b));
        }
      } else if (aba === 'capsulas') {
        const C = EV.capsula, total = EV.premios.reduce((a, x) => a + x.peso, 0);
        const nomeP = (x) => ({ gemas: x.q + ' gemas', ouro: U.fmt(x.q) + ' ouro', tokens: x.q + ' trait tokens', comida: x.q + 'x ' + (AWL.COMIDAS[x.id] || {}).nome, estrela: x.q + ' estrelas ' + x.id + 's', flechas: x.q + ' ' + EV.moeda, pocao: 'Poção de Sorte', skin: 'Skin aleatória', secreto: '??? (Secreto)' }[x.tipo]);
        lista.append(el('div', { class: 'painel', style: 'text-align:center' },
          el('div', { style: 'font-size:40px;font-family:system-ui' }, EV.capsulaIcone),
          el('p', { style: 'font-size:9px' }, EV.capsulaNome),
          el('div', { class: 'linha', style: 'justify-content:center' },
            UI.btn('Abrir 1 • ' + C.preco + ' ' + EV.icone, () => T.abrirCapsulas(1, EV), moeda >= C.preco ? 'prim' : ''),
            UI.btn('Abrir 10 • ' + C.preco10 + ' ' + EV.icone, () => T.abrirCapsulas(10, EV), moeda >= C.preco10 ? 'prim' : '')),
          el('p', { class: 'fraco', style: 'font-size:7px;margin-top:6px' }, 'Abertas: ' + E.capsulas)));
        for (const x of EV.premios) lista.append(el('div', { class: 'item' }, el('div', { class: 'info' }, nomeP(x)), el('span', { class: 'fraco' }, (Math.round(x.peso / total * 1000) / 10).toString().replace('.', ',') + '%')));
      } else if (aba === 'torre') {
        const TT = EV.torre, un = TT.unidade, rz = !!TT.retornos;
        lista.append(el('div', { class: 'painel', style: 'text-align:center;line-height:2;font-size:8px' },
          el('div', { style: 'font-size:40px;font-family:system-ui' }, TT.icone),
          el('b', { style: 'color:' + EV.cor + ';font-size:11px' }, TT.nome.toUpperCase()),
          rz ? el('p', null, 'Waves SEM FIM na Mansão: os inimigos ficam mais fortes a cada wave, chefe a cada ' + TT.chefeCada + ' waves.')
            : el('p', null, 'Waves SEM FIM: cada wave é um andar, os inimigos ficam mais fortes a cada andar, chefe a cada ' + TT.chefeCada + ' andares. A subida acaba quando a base cai.'),
          rz ? el('p', { style: 'color:' + EV.cor }, 'RETORNO PELA MORTE: quando a base cai, você VOLTA para o último marco de 5 waves com a base cheia e as unidades no lugar (' + TT.retornos + 'x por tentativa). Na ' + (TT.retornos + 1) + 'ª queda, acabou.') : null,
          el('p', null, 'Cada ' + un + ' vale ', fl(TT.porAndar), ' (+10 a cada 10) • o ouro que cair é todo seu.'),
          el('p', { class: 'ouro-t' }, 'Seu recorde: ' + un + ' ' + (E.recorde || 0) + ' • tentativas: ' + (E.subidas || 0)),
          UI.btn('▶ ' + (rz ? 'COMEÇAR O CICLO' : 'SUBIR A TORRE'), () => T.jogarTorre(EV), 'prim')));
        for (const m of TT.marcos) {
          const ok = E.marcos[m.andar];
          lista.append(el('div', { class: 'item', style: ok ? 'opacity:0.55' : '' }, el('span', { style: 'font-size:20px;font-family:system-ui' }, ok ? '✅' : '🏁'),
            el('div', { class: 'info' }, 'Chegue ' + (TT.unidade === 'andar' ? 'ao andar ' : 'à wave ') + m.andar, el('small', null, [m.gemas ? m.gemas + ' gemas' : '', m.tokens ? m.tokens + ' trait tokens' : '', m.skin ? 'SKIN: ' + AWL.personagens.porId(AWL.SKINS[m.skin].base).nome + ' — ' + AWL.SKINS[m.skin].nome : ''].filter(Boolean).join(' + ')))));
        }
      } else if (aba === 'missoes') {
        for (const x of EV.missoes) {
          const p = E.prog[x.id] || 0, ok = p >= x.alvo, pega = E.resgatadas[x.id];
          const b = pega ? el('span', { class: 'verde-t' }, '✔') : UI.btn('Pegar', () => { if (P.resgatarEvento(x, EV)) { AWL.som('moeda'); UI.aviso('+' + x.flechas + ' ' + EV.moeda + '!', EV.cor); ir('missoes'); } }, ok ? 'peq prim' : 'peq');
          if (!ok && !pega) b.disabled = true;
          lista.append(el('div', { class: 'item', style: pega ? 'opacity:0.5' : '' },
            el('div', { class: 'info' }, x.nome, el('div', { class: 'barra', style: 'margin-top:6px' }, el('i', { style: 'width:' + Math.round(p / x.alvo * 100) + '%' })), el('small', null, U.fmt(p) + ' / ' + U.fmt(x.alvo))),
            fl(x.flechas), b));
        }
      } else {
        for (const k of P.skinsEvento(EV)) {
          const sk = AWL.SKINS[k], d = AWL.personagens.porId(sk.base), tem = P.temSkin(k);
          lista.append(el('div', { class: 'item', style: tem ? '' : 'opacity:0.55' },
            el('img', { src: AWL.sprites.retratoURL(AWL.personagens.comSkin(d, k), 48), class: 'px', style: 'width:40px;height:40px' }),
            el('div', { class: 'info' }, d.nome + ' — ' + sk.nome, el('small', null, tem ? 'Sua! Equipe na ficha do personagem (🎨 Skin)' : sk.marco ? 'Prêmio da Torre Celestial' : 'Loja do evento ou ' + (EV.id === 'jojo' ? 'cápsulas' : 'sorteios'))),
            tem ? el('span', { class: 'verde-t' }, '✔') : el('span', { class: 'fraco' }, '🔒')));
        }
      }
      c.append(lista);
      UI.mostrar('evento', UI.tela('Evento', () => T.menu(), abas, c), () => T.menu());
    },
    abrirCapsulas(n, EV = AWL.EVENTO) {
      const saida = P.abrirCapsulas(n, EV);
      if (!saida) { AWL.som('erro'); UI.aviso(EV.moeda + ' insuficientes', '#ff5252'); return; }
      const raro = saida.some((x) => x.tipo === 'secreto' || x.tipo === 'skin');
      AWL.som('revelar', raro ? 5 : 2);
      const box = el('div', { class: 'recompensas' });
      for (const x of saida) {
        let ic, txt;
        if (x.tipo === 'secreto') { ic = UI.carta(x.inst); txt = el('span', { class: 't-secreto' }, 'SECRETO: ' + P.dados(x.inst).nome.toUpperCase() + '!'); }
        else if (x.tipo === 'skin') { const sk = AWL.SKINS[x.skin]; ic = el('img', { src: AWL.sprites.retratoURL(AWL.personagens.comSkin(AWL.personagens.porId(sk.base), x.skin), 48), class: 'px', style: 'width:36px;height:36px' }); txt = el('span', { class: 't-mitico' }, 'SKIN: ' + AWL.personagens.porId(sk.base).nome + ' — ' + sk.nome); }
        else { ic = el('span', { style: 'font-size:20px;font-family:system-ui' }, { gemas: '💎', ouro: '🪙', tokens: '🎟️', comida: '🍖', estrela: '⭐', pocao: '🧪', flechas: EV.icone }[x.tipo]); txt = '+' + (x.tipo === 'ouro' ? U.fmt(x.q) : x.q) + ' ' + { gemas: 'gemas', ouro: 'ouro', tokens: 'trait tokens', comida: (AWL.COMIDAS[x.id] || {}).nome, estrela: 'estrelas ' + x.id + 's', pocao: 'Poção de Sorte', flechas: EV.moeda }[x.tipo]; }
        box.append(el('div', { class: 'item' }, ic, el('div', { class: 'info' }, txt)));
      }
      const sec = saida.find((x) => x.tipo === 'secreto');
      UI.caixa(n > 1 ? n + ' aberturas' : 'Aberto!', box, [{ txt: 'OK', classe: 'prim', acao: () => (sec ? T.revelarSecreto(sec.inst, () => T.evento('capsulas', EV.id)) : T.evento('capsulas', EV.id)) }], false);
    },
    /** TORRE CELESTIAL (evento O Exame Hunter): waves sem fim */
    jogarTorre(EV) {
      EV = EV || AWL.evTorre(); const fi = AWL.FASES.findIndex((f) => f.id === EV.torre.fase);
      T.jogar({ torre: EV.id, fi, ai: 4, legend: false });
    },
    escolherSkin(uid, voltar) {
      const inst = P.inst(uid); if (!inst) return voltar();
      const base = AWL.personagens.deInst(Object.assign({}, inst, { skin: null }));
      const opcao = (sk) => {
        const d = sk ? AWL.personagens.comSkin(base, sk) : base, tem = !sk || P.temSkin(sk), eq = (inst.skin || null) === (sk || null);
        const c = el('div', { class: 'col', style: 'align-items:center;gap:4px;opacity:' + (tem ? 1 : 0.45) },
          el('img', { src: AWL.sprites.retratoURL(d, 64), class: 'px', style: 'width:56px;height:56px;border:2px solid ' + (eq ? '#69f0ae' : '#444') }),
          el('small', null, sk ? AWL.SKINS[sk].nome : 'Original'),
          eq ? el('span', { class: 'verde-t' }, 'EQUIPADA') : tem ? UI.btn('Usar', () => { P.equiparSkin(uid, sk); AWL.som('moeda'); fechar(); voltar(); }, 'peq prim') : el('span', { class: 'fraco' }, '🔒 evento'));
        return c;
      };
      const { fechar } = UI.caixa('Skins', el('div', { class: 'linha', style: 'justify-content:center;gap:14px;flex-wrap:wrap' }, opcao(null), P.skinsDe(inst.id).map(opcao)), [{ txt: 'Fechar' }]);
    },

    /* =================== TRANSFERIR SAVE =================== */
    async exportarSave() {
      AWL.save.salvar();
      const cod = await AWL.save.exportar();
      const area = el('textarea', { readonly: true, class: 'save-codigo' }); area.value = cod;
      const copiar = async () => {
        let ok = false;
        try { await navigator.clipboard.writeText(cod); ok = true; } catch (e) { try { area.focus(); area.select(); ok = document.execCommand('copy'); } catch (e2) { ok = false; } }
        UI.aviso(ok ? 'Código copiado!' : 'Selecione o texto e copie manualmente', ok ? '#69f0ae' : '#ffd54f');
      };
      const baixar = () => { const a = el('a', { href: URL.createObjectURL(new Blob([cod], { type: 'text/plain' })), download: 'AnimeWarLegacy_save.txt' }); document.body.append(a); a.click(); a.remove(); };
      UI.caixa('Exportar save', el('div', { class: 'col' },
        el('p', { class: 'fraco', style: 'font-size:7px;line-height:1.8' }, 'Copie este código e cole em "Importar save" no outro aparelho (mande pra você mesmo no WhatsApp, e-mail...). Não precisa de internet no jogo.'),
        area), [{ txt: '📋 Copiar', classe: 'prim', manter: true, acao: copiar }, { txt: '💾 Arquivo', manter: true, acao: baixar }, { txt: 'Fechar' }]);
      setTimeout(() => { try { area.focus(); area.select(); } catch (e) { /* */ } }, 50);
    },
    importarSave() {
      const area = el('textarea', { class: 'save-codigo', placeholder: 'Cole aqui o código (começa com AWL)' });
      const arq = el('input', { type: 'file', accept: '.txt,text/plain', style: 'display:none', onchange: () => { const f = arq.files[0]; if (f) f.text().then((t) => { area.value = t.trim(); }); } });
      const aplicar = async (fechar) => {
        let d;
        try { d = await AWL.save.lerCodigo(area.value); } catch (e) { AWL.som('erro'); UI.aviso(e.message, '#ff5252'); return; }
        const n = d.colecao.length;
        UI.confirmar('Importar este save?', 'O progresso DESTE aparelho será substituído pelo do código (' + n + ' personagens, ' + U.fmt(d.gemas || 0) + ' gemas). Não dá para desfazer.', () => {
          AWL.save.importar(d); fechar(); AWL.som('revelar', 3); UI.aviso('Save importado!', '#69f0ae'); T.menu();
        }, 'Importar', 'perigo');
      };
      UI.caixa('Importar save', el('div', { class: 'col' }, area, arq), [{ txt: '📂 Arquivo', manter: true, acao: () => arq.click() }, { txt: 'Importar', classe: 'prim', manter: true, acao: aplicar }, { txt: 'Cancelar' }]);
    },

    /* =================== OPÇÕES =================== */
    opcoes() {
      AWL.cena = cenaFundo();
      const o = S().opcoes;
      const alterna = (txt, chave) => UI.btn(txt + ': ' + (o[chave] ? 'SIM' : 'NÃO'), () => { o[chave] = !o[chave]; AWL.save.salvar(); T.opcoes(); }, o[chave] ? 'verde' : '');
      const c = el('div', { class: 'conteudo' }, el('div', { class: 'col', style: 'max-width:540px;margin:0 auto' },
        alterna('Som', 'som'), alterna('Vibração', 'vibrar'),
        alterna('Macro: pular passos de unidades que faltam', 'macroPular'),
        alterna('Rodar em segundo plano (minimizado)', 'segundoPlano'),
        el('p', { class: 'fraco', style: 'font-size:7px;line-height:1.8;margin:-4px 0 0;text-align:center' }, 'Com SIM, a partida continua andando enquanto você joga outra coisa (o som fica mudo até você voltar).'),
        el('div', { class: 'painel' }, T.botoesModo(() => T.opcoes())),
        el('div', { class: 'painel fraco', style: 'font-size:8px;line-height:2' },
          el('b', { class: 'ouro-t' }, 'COMO JOGAR'), el('br'),
          '1. Escolha um personagem da barra de baixo e coloque ONDE QUISER no mapa — menos no caminho, em obstáculos ou em cima de outra unidade. A prévia fica verde (pode) ou vermelha (não pode). No celular toque 2x (ou arraste e toque na prévia); no PC, clique direto.', el('br'),
          '2. Toque numa unidade para EVOLUIR, VENDER ou trocar o ALVO (primeiro, último, mais forte, mais fraco).', el('br'),
          '3. O botão redondo em cima da unidade é o ESPECIAL — brilha quando está pronto.', el('br'),
          '4. FARMS não atacam, mas dão ¥ no fim de cada wave.', el('br'),
          '5. ▲ TERRESTRES ficam no chão e só acertam inimigos do chão. ✈ AÉREOS podem ficar até sobre árvores, pedras e água, e acertam voadores e chão. ◆ HÍBRIDOS ficam no chão e acertam tudo. Curvas do caminho são ótimas para círculos; retas longas, para cones e retas (a mira é automática).', el('br'),
          '6. Inimigos VOADORES só morrem para aéreos e híbridos!', el('br'),
          '7. AUTO (barra de cima) pula a espera entre as waves sozinho, e você ainda ganha o bônus de ¥ por pular.', el('br'),
          '8. MACRO: na partida, ● grava suas ações; na pré-partida, escolha a macro para repetir sozinho. UNIDADES (Tab) abre o Unit Manager.', el('br'),
          'Teclado (PC): 1-6 escolhem a unidade • Q evolui • E especial • X vende • F ou Tab Unit Manager • V velocidade • Esc cancela/pausa • F11 tela cheia.'),
        el('div', { class: 'painel' }, el('b', { class: 'ouro-t', style: 'font-size:9px' }, 'TRANSFERIR SAVE'),
          el('p', { class: 'fraco', style: 'font-size:7px;line-height:1.8;margin:6px 0' }, 'Passe seu progresso para outro aparelho (celular ↔ PC): exporte aqui, copie o código e importe no outro.'),
          el('div', { class: 'linha' }, UI.btn('📤 Exportar save', () => T.exportarSave(), 'azul'), UI.btn('📥 Importar save', () => T.importarSave(), 'roxo'))),
        UI.btn('Rever a introdução', () => AWL.cenas.intro(true)),
        UI.btn('Apagar todo o progresso', () => UI.confirmar('Apagar tudo?', 'Coleção, itens, gemas, ouro e história serão apagados. Não dá para desfazer.', () => UI.confirmar('Última chance', 'Apagar mesmo?', () => { AWL.save.apagar(); AWL.save.salvar(); AWL.iniciarJogo(); }, 'Apagar', 'perigo'), 'Apagar', 'perigo'), 'perigo'),
        el('p', { class: 'fraco', style: 'text-align:center;font-size:7px' }, 'Anime War Legacy versão ' + AWL.VERSAO + ' • jogo de fã, sem fins lucrativos')));
      UI.mostrar('opcoes', UI.tela('Opções', () => T.menu(), c), () => T.menu());
    },
  };
})(window.AWL);
