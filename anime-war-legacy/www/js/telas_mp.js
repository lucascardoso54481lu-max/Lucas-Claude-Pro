/* =====================================================================
 * telas_mp.js — telas do MULTIPLAYER: amigos, sala (co-op e trocas) e a partida em dupla.
 * ===================================================================== */
(function (AWL) {
  const U = AWL.util, el = U.el, UI = AWL.ui, T = AWL.telas, P = AWL.prog, R = AWL.rede;
  const S = () => AWL.save.dados;
  const COR = { on: '#69f0ae', sala: '#4dd0ff', ocupado: '#ffd54f', off: '#666', '?': '#999' };
  const TXT = { on: 'online', sala: 'na sala com você', ocupado: 'jogando com outra pessoa', off: 'offline', '?': 'procurando...' };

  /** tela que se redesenha quando a rede muda (enquanto estiver aberta) */
  function viva(nome, montar) {
    const f = () => { const r = document.querySelector('#ui > .tela-' + nome); if (!r || !r.isConnected) { R.ouvintes.delete(f); return; } if (!document.querySelector('#ui .fundo-modal')) montar(); };
    R.ouvintes.add(f);
  }
  const descModo = (m) => {
    if (!m) return 'nenhuma fase escolhida';
    if (m.raid != null) return '👁️ RAID — Ato ' + (m.raid + 1) + ': ' + AWL.RAID.atos[m.raid].nome;
    const f = AWL.FASES[m.fi];
    return f.nome + ' — ' + (m.legend ? 'Legend Ato ' + (m.ai + 1) : 'Ato ' + (m.ai + 1));
  };

  Object.assign(T, {
    /* =================== AMIGOS =================== */
    multi() {
      if (R.sala) { T.sala(); return; }
      AWL.cena = T.cenaFundo();
      R.ligar();
      const codigo = R.meuCodigo();
      const campoNome = el('input', { type: 'text', class: 'campo', maxlength: '16', value: R.dados().nome || '', placeholder: R.nome(), autocomplete: 'off', spellcheck: 'false' });
      const salvarNome = () => { R.dados().nome = campoNome.value.trim().slice(0, 16); AWL.save.salvar(); UI.aviso('Nome salvo', '#69f0ae'); };
      const campoAmigo = el('input', { type: 'text', class: 'campo', maxlength: '8', placeholder: 'Código do amigo', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', style: 'text-transform:uppercase' });
      const add = () => { const r = R.adicionarAmigo(campoAmigo.value); if (r !== 'ok') { AWL.som('erro'); UI.aviso(r, '#ff5252'); return; } AWL.som('clique'); UI.aviso('Amigo adicionado!', '#69f0ae'); campoAmigo.value = ''; lista(); };
      campoAmigo.addEventListener('keydown', (e) => { if (e.key === 'Enter') add(); });
      const copiar = () => {
        const ok = () => UI.aviso('Código copiado!', '#69f0ae');
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(codigo).then(ok, () => UI.aviso('Seu código: ' + codigo));
        else UI.aviso('Seu código: ' + codigo);
      };
      const status = el('div', { style: 'font-size:7px;text-align:center' });
      const caixaLista = el('div', { class: 'col', style: 'gap:6px' });
      function lista() {
        status.textContent = R.estado === 'on' ? '🟢 Online — seus amigos já podem te ver' : R.estado === 'conectando' ? '⏳ Conectando...' : R.estado === 'erro' ? '⚠ ' + R.erro : '';
        status.style.color = R.estado === 'on' ? '#69f0ae' : R.estado === 'erro' ? '#ff5252' : '#ffd54f';
        caixaLista.innerHTML = '';
        const am = R.amigos();
        if (!am.length) caixaLista.append(el('p', { class: 'fraco', style: 'font-size:7px;line-height:1.8;text-align:center' }, 'Nenhum amigo ainda. Mande seu código para ele adicionar você (ou adicione o código dele aqui). Basta UM adicionar: quando vocês jogarem juntos, os dois ficam na lista.'));
        for (const a of am) {
          const st = R.online[a.codigo] || '?';
          caixaLista.append(el('div', { class: 'painel linha', style: 'flex-wrap:nowrap;gap:8px;padding:6px 8px' },
            el('span', { style: 'color:' + COR[st] + ';font-size:14px' }, '●'),
            el('div', { style: 'flex:1;min-width:0' }, el('div', { style: 'font-size:9px' }, a.nome), el('div', { class: 'fraco', style: 'font-size:6px' }, a.codigo + ' • ' + TXT[st])),
            UI.btn('👤', () => { AWL.som('clique'); T.perfilAmigo(a.codigo); }, 'peq azul'),
            UI.btn(R.entrando === a.codigo ? '...' : 'Entrar', () => { AWL.som('clique'); R.entrar(a.codigo); lista(); }, st === 'on' ? 'peq prim' : 'peq'),
            UI.btn('✖', () => UI.confirmar('Remover amigo', 'Tirar ' + a.nome + ' da lista?', () => { R.removerAmigo(a.codigo); lista(); }), 'peq perigo')));
        }
      }
      const tela = UI.tela('Multiplayer', () => T.menu(), el('div', { class: 'conteudo' }, el('div', { class: 'col', style: 'max-width:560px;margin:0 auto' },
        el('div', { class: 'painel col', style: 'align-items:center' },
          el('span', { class: 'fraco', style: 'font-size:7px' }, 'SEU CÓDIGO DE AMIGO'),
          el('b', { class: 'ouro-t', style: 'font-size:22px;letter-spacing:4px' }, codigo),
          el('div', { class: 'linha' }, UI.btn('📋 Copiar', copiar, 'peq azul'), UI.btn('↻ Atualizar', () => { R.ligar(); R.sondarTodos(); lista(); }, 'peq')),
          status),
        el('div', { class: 'painel col' }, el('b', { style: 'font-size:9px' }, 'Seu nome'),
          el('div', { class: 'linha', style: 'flex-wrap:nowrap' }, campoNome, UI.btn('Salvar', salvarNome, 'peq'))),
        el('div', { class: 'painel col' }, el('b', { style: 'font-size:9px' }, 'Adicionar amigo'),
          el('div', { class: 'linha', style: 'flex-wrap:nowrap' }, campoAmigo, UI.btn('Adicionar', add, 'prim'))),
        el('div', { class: 'painel col' }, el('b', { class: 'ouro-t', style: 'font-size:9px' }, 'AMIGOS'), caixaLista),
        el('p', { class: 'fraco', style: 'font-size:6px;line-height:1.9;text-align:center' }, 'Co-op: vocês jogam no MESMO mapa, cada um com a própria equipe e o próprio ¥. A sala continua aberta entre as fases. Precisa de internet e da mesma versão do jogo nos dois.'))));
      tela.classList.add('tela-multi');
      lista();
      UI.mostrar('multi', tela, () => T.menu());
      viva('multi', lista);
      const iv = setInterval(() => { if (!tela.isConnected) { clearInterval(iv); return; } R.sondarTodos(); }, 20000);
    },

    /* =================== SALA =================== */
    /** PERFIL de um amigo: o último que chegou (atualiza sozinho quando ele está online) */
    perfilAmigo(codigo) {
      const a = R.amigos().find((x) => x.codigo === codigo); if (!a) return;
      R.ligar(); R.sondar(codigo);
      const corpo = el('div', { class: 'col', style: 'min-width:300px' });
      const montar = () => {
        corpo.innerHTML = '';
        if (!a.perfil) { corpo.append(el('p', { class: 'fraco', style: 'font-size:8px;line-height:1.8;text-align:center' }, R.online[codigo] === 'off' ? a.nome + ' está offline e o perfil dele ainda não chegou. Ele aparece aqui quando vocês dois estiverem online (os dois precisam estar na versão nova).' : 'Buscando o perfil de ' + a.nome + '...')); return; }
        corpo.append(T.cartaoPerfil(Object.assign({ nome: a.nome }, a.perfil), false),
          el('span', { class: 'fraco', style: 'font-size:6px;text-align:center' }, (R.online[codigo] === 'on' || R.online[codigo] === 'sala' ? '🟢 online' : '⚪ visto por último') + ' • atualizado ' + new Date(a.perfilEm || Date.now()).toLocaleString()));
      };
      montar();
      const cx = UI.caixa('Perfil — ' + a.nome, corpo, [{ txt: 'Fechar' }]);
      const ouv = () => { if (!corpo.isConnected) { R.ouvintes.delete(ouv); return; } montar(); };
      R.ouvintes.add(ouv);
      return cx;
    },
    sala(aba) {
      const s = R.sala; if (!s) { T.multi(); return; }
      AWL.cena = T.cenaFundo();
      T._abaSala = aba || T._abaSala || 'partida';
      R.enviarEu();
      const corpo = el('div', { class: 'col', style: 'max-width:640px;margin:0 auto' });
      const tela = UI.tela('Sala', () => UI.confirmar('Sair da sala?', 'Vocês deixam de jogar juntos.', () => { R.sairDaSala(); T.multi(); }), el('div', { class: 'conteudo' }, corpo));
      tela.classList.add('tela-sala');
      const sel = new Set(R.troca ? R.troca.minha : []);
      function montar() {
        const s = R.sala; if (!s) { T.multi(); return; }
        corpo.innerHTML = '';
        const eu = { nome: R.nome(), equipe: P.equipe() }, ele = s.amigo;
        const pessoa = (p, dono, equipe) => el('div', { class: 'painel col', style: 'flex:1;min-width:0;align-items:center;gap:4px' },
          el('b', { style: 'font-size:9px' + (p === ele ? ';color:#4dd0ff' : '') }, (dono ? '👑 ' : '') + p.nome),
          el('div', { class: 'linha', style: 'gap:2px;justify-content:center' }, (equipe || []).map((i) => { const c = UI.carta(i, { classe: 'mini' }); c.style.width = '40px'; return c; })));
        corpo.append(el('div', { class: 'linha', style: 'flex-wrap:nowrap;align-items:stretch' }, pessoa(eu, s.eu === 0, eu.equipe), pessoa(ele, s.eu === 1, ele.equipe)));
        const abas = el('div', { class: 'linha', style: 'justify-content:center' },
          UI.btn('⚔ Co-op', () => { T._abaSala = 'partida'; montar(); }, 'peq' + (T._abaSala === 'partida' ? ' prim' : '')),
          UI.btn('🔄 Trocar', () => { T._abaSala = 'trocar'; montar(); }, 'peq' + (T._abaSala === 'trocar' ? ' prim' : '')),
          UI.btn('Minha equipe', () => T.equipe(), 'peq'));
        corpo.append(abas);
        if (T._abaSala === 'trocar') corpo.append(...abaTroca()); else corpo.append(...abaPartida(s));
      }
      function abaPartida(s) {
        const out = [];
        if (R.souDono()) {
          const m = s.modo || { fi: 0, ai: 0, legend: false };
          const mundos = AWL.FASES.map((f, fi) => fi).filter((fi) => P.faseLiberada(fi));
          const fsel = el('select', { class: 'campo', onchange: () => R.escolherModo({ fi: +fsel.value, ai: 0, legend: false }) }, mundos.map((fi) => el('option', { value: fi }, AWL.FASES[fi].nome))); fsel.value = String(m.fi);
          const atos = el('div', { class: 'linha', style: 'gap:4px;justify-content:center' });
          for (let ai = 0; ai < 5; ai++) if (P.atoLiberado(m.fi, ai)) atos.append(UI.btn('Ato ' + (ai + 1), () => R.escolherModo({ fi: m.fi, ai, legend: false }), 'peq' + (m.raid == null && !m.legend && m.ai === ai ? ' prim' : '')));
          for (let ai = 0; ai < AWL.LEGEND_ATOS; ai++) if (P.legendAtoLiberado(m.fi, ai)) atos.append(UI.btn('🏆 Legend ' + (ai + 1), () => R.escolherModo({ fi: m.fi, ai, legend: true }), 'peq roxo' + (m.raid == null && m.legend && m.ai === ai ? ' prim' : '')));
          if (!s.modo) R.escolherModo(m);
          const raids = el('div', { class: 'linha', style: 'gap:4px;justify-content:center' });
          if (P.raidLiberada()) AWL.RAID.atos.forEach((A, i) => { if (P.raidAtoLiberado(i)) raids.append(UI.btn('👁️ Raid ' + (i + 1), () => R.escolherModo({ fi: m.fi, ai: 4, legend: false, raid: i }), 'peq roxo' + (m.raid === i ? ' prim' : ''))); });
          out.push(el('div', { class: 'painel col' }, el('b', { class: 'ouro-t', style: 'font-size:9px' }, 'ESCOLHA A FASE'), fsel, atos,
            raids.childNodes.length ? el('div', { class: 'col', style: 'gap:3px;align-items:center' }, el('b', { class: 't-mitico', style: 'font-size:7px' }, 'RAID EM DUPLA'), raids) : null,
            el('div', { style: 'font-size:8px;text-align:center' }, descModo(s.modo)),
            UI.btn('▶ COMEÇAR CO-OP', () => R.comecar(), 'prim')));
        } else {
          out.push(el('div', { class: 'painel col', style: 'align-items:center' }, el('b', { class: 'ouro-t', style: 'font-size:9px' }, 'FASE'),
            el('div', { style: 'font-size:9px' }, descModo(s.modo)),
            el('p', { class: 'fraco', style: 'font-size:7px' }, '👑 ' + s.amigo.nome + ' escolhe a fase e começa. Monte sua equipe enquanto isso!')));
        }
        out.push(el('p', { class: 'fraco', style: 'font-size:6px;line-height:1.9;text-align:center' }, 'Cada um coloca a própria equipe e usa o próprio ¥ (os abates dão ¥ para os dois). As unidades do amigo têm um anel azul. As recompensas vão para os dois.'));
        return out;
      }
      function abaTroca() {
        const t = R.troca || { minha: [], dele: [] };
        const cartas = (insts, cls) => el('div', { class: 'linha', style: 'gap:3px;justify-content:center;min-height:56px' }, insts.length ? insts.map((i) => { const c = UI.carta(i, { classe: 'mini ' + (cls || '') }); c.style.width = '48px'; return c; }) : el('span', { class: 'fraco', style: 'font-size:7px' }, 'nada ainda'));
        const minha = t.minha.map(P.inst).filter(Boolean);
        const out = [
          el('div', { class: 'linha', style: 'flex-wrap:nowrap;align-items:stretch' },
            el('div', { class: 'painel col', style: 'flex:1;min-width:0' }, el('b', { style: 'font-size:8px' }, 'VOCÊ DÁ' + (t.okMeu ? ' ✔' : '')), cartas(minha)),
            el('div', { class: 'painel col', style: 'flex:1;min-width:0' }, el('b', { style: 'font-size:8px;color:#4dd0ff' }, R.sala.amigo.nome.toUpperCase() + ' DÁ' + (t.okDele ? ' ✔' : '')), cartas(t.dele))),
          el('div', { class: 'linha', style: 'justify-content:center' },
            t.okMeu ? UI.btn('Cancelar aceite', () => R.aceitarTroca(false), 'peq') : UI.btn('✔ Aceitar troca', () => { if (!minha.length && !t.dele.length) { UI.aviso('Escolha o que trocar', '#ff5252'); return; } R.aceitarTroca(true); }, 'prim'),
            el('span', { class: 'fraco', style: 'font-size:6px' }, t.okDele ? 'O amigo aceitou!' : 'Esperando o amigo aceitar')),
          el('p', { class: 'fraco', style: 'font-size:6px;text-align:center' }, 'Toque nos seus personagens para oferecer (até 6). A troca só acontece quando os dois aceitam; mudou a oferta, precisa aceitar de novo.'),
        ];
        const ordem = (i) => -(AWL.RARIDADES[P.dados(i).raridade].ordem * 1000 + i.nivel);
        const grade = el('div', { class: 'linha', style: 'gap:3px;justify-content:center;max-height:260px;overflow:auto' },
          S().colecao.slice().sort((a, b) => ordem(a) - ordem(b)).map((i) => {
            const c = UI.carta(i, { classe: 'mini', aoClicar: () => {
              if (sel.has(i.uid)) sel.delete(i.uid); else { if (sel.size >= 6) { UI.aviso('Até 6 por troca', '#ff5252'); return; } sel.add(i.uid); }
              R.oferecer([...sel]); montar();
            } });
            c.style.width = '48px'; if (sel.has(i.uid)) c.style.outline = '3px solid #69f0ae';
            return c;
          }));
        out.push(el('div', { class: 'painel col' }, el('b', { style: 'font-size:8px' }, 'SUA COLEÇÃO'), grade));
        return out;
      }
      montar();
      UI.mostrar('sala', tela, () => UI.confirmar('Sair da sala?', 'Vocês deixam de jogar juntos.', () => { R.sairDaSala(); T.multi(); }));
      viva('sala', montar);
    },

    /* =================== PARTIDA EM DUPLA =================== */
    jogarCoop(ini, eu) {
      document.querySelectorAll('#ui .fundo-modal').forEach((x) => x.remove());
      const td = AWL.td, m = ini.modo;
      const modo = { fi: m.fi, ai: m.ai, legend: !!m.legend, coop: true };
      let extra = {};
      if (m.raid != null && AWL.RAID.atos[m.raid]) { // RAID em dupla: mesmo mapa, mods e chefes da Raid solo
        const A = AWL.RAID.atos[m.raid];
        Object.assign(modo, { raid: m.raid, fi: AWL.FASES.findIndex((x) => x.id === AWL.RAID.fase), ai: 4, legend: A.legend });
        extra = { mods: A.mods, fase: P.faseRaid(), mapa: A.mapa };
      }
      T._modo = modo;
      td.iniciar({ fi: modo.fi, ai: modo.ai, legend: modo.legend, ...extra, equipe: [], coop: { eu, equipes: ini.equipes, titulos: ini.titulos, nomes: ini.nomes, semente: ini.semente }, aoTerminar: (r) => T.fimPartida(modo, r) });
      td.vel = 1; td.autoSkip = false;
      td.aviso = { txt: (modo.raid != null ? 'RAID ' : 'CO-OP ') + 'com ' + ini.nomes[1 - eu], t: 0, cor: modo.raid != null ? '#b45cff' : '#4dd0ff' };
      const hud = T.montarHUD(td);
      AWL.cena = {
        passo() { if (AWL.entrada.apertou('pausa')) T.pausar(); td.passo(); hud.atualizar(); },
        desenhar(c) { td.desenhar(c); },
      };
      UI.mostrar('partida', hud.raiz, () => T.pausar());
    },
    fimCoop(modo, r) {
      const rec = modo.raid != null ? P.fimRaid(modo.raid, r) : P.fimPartida(modo.fi, modo.ai, r);
      const lista = el('div', { class: 'recompensas' });
      const it = (ico, txt) => lista.append(el('div', { class: 'item' }, ico, el('div', { class: 'info' }, txt)));
      if (rec.sung) it(UI.carta(rec.sung), el('span', { class: 't-mitico', style: 'font-size:11px' }, 'SUNG JIN-WOO se juntou a você!'));
      if (rec.raidNovo) it(el('span', { style: 'font-size:22px;font-family:system-ui' }, '👁️'), el('span', { class: 't-mitico' }, 'Raid: Ato ' + (rec.raidNovo + 1) + ' liberado!'));
      if (rec.estrelas) it(UI.estrela('amarela', 16), el('span', null, Object.keys(rec.estrelas).filter((k) => rec.estrelas[k]).map((k) => rec.estrelas[k] + ' ' + k).join(' • ') + ' (estrelas)'));
      if (rec.secreto) it(UI.carta(rec.secreto), el('span', { class: 't-secreto' }, 'SECRETO: ' + P.dados(rec.secreto).nome + '!'));
      if (rec.titulo) it(el('span', { style: 'font-size:22px;font-family:system-ui' }, '🏅'), el('span', { class: 'ouro-t' }, 'TÍTULO: ' + AWL.TITULOS[rec.titulo].nome + '!'));
      AWL.telas.linhasXP(rec, it);
      if (rec.gemas) it(el('i', { class: 'ico-gema' }), el('span', { class: 'gema-t' }, '+' + rec.gemas + ' gemas'));
      if (rec.ouro) it(el('i', { class: 'ico-ouro' }), el('span', { class: 'ouro-t' }, '+' + U.fmt(rec.ouro) + ' ouro'));
      for (const x of rec.flechasEv || []) if (x.q) it(el('span', { style: 'font-size:22px;font-family:system-ui' }, x.ev.icone), el('span', { style: 'color:' + x.ev.cor }, '+' + x.q + ' ' + x.ev.moeda));
      if (rec.tokens) it(UI.iconeItem('token'), '+' + rec.tokens + ' trait token' + (rec.tokens > 1 ? 's' : ''));
      for (const k in rec.comidas || {}) it(UI.iconeItem('comida', k), rec.comidas[k] + 'x ' + AWL.COMIDAS[k].nome);
      const voltar = () => { document.querySelectorAll('#ui .fundo-modal').forEach((x) => x.remove()); if (R.sala) T.sala('partida'); else T.menu(); };
      const box = el('div', { class: 'fundo-modal' }, el('div', { class: 'modal' },
        el('h3', { class: r.venceu ? 'ouro-t' : 'verm-t', style: 'font-size:20px' }, r.venceu ? 'VITÓRIA EM DUPLA!' : 'DERROTA'),
        el('p', { class: 'fraco' }, 'Waves ' + r.ondas + ' • Inimigos ' + r.mortos),
        lista,
        el('div', { class: 'linha', style: 'justify-content:center' }, UI.btn(R.sala ? '👥 Voltar à sala' : 'Menu', voltar, 'prim'))));
      UI.sobrepor(box);
    },
  });
})(window.AWL);
