/* =====================================================================
 * rede.js — MULTIPLAYER (co-op, amigos e trocas), direto entre os dois aparelhos (WebRTC via PeerJS).
 *  - cada jogador tem um CÓDIGO DE AMIGO fixo; quem tem o código do outro vê se ele está online e entra;
 *  - a SALA fica aberta até alguém sair: depois de cada partida os dois voltam juntos para ela;
 *  - CO-OP: os dois rodam a MESMA partida (mesma semente). Cada toque vira um comando com o número do
 *    passo em que vai rodar; nenhum aparelho passa do ponto que o outro já confirmou (lockstep);
 *  - TROCAS: cada um oferece personagens; quando os dois aceitam, eles trocam de dono.
 * ===================================================================== */
(function (AWL) {
  const S = () => AWL.save.dados;
  const PREFIXO = 'awl-lcp-';
  const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const ATRASO = 8; // passos de atraso dos comandos (× velocidade): dá tempo de chegar no outro aparelho

  const R = AWL.rede = {
    peer: null, estado: 'off', erro: '', sala: null, online: {}, ouvintes: new Set(),

    dados() { const s = S(); if (!s.mp) s.mp = {}; const m = s.mp; if (!m.amigos) m.amigos = []; if (m.nome == null) m.nome = ''; return m; },
    meuCodigo() {
      const m = R.dados();
      if (!m.codigo) { m.codigo = Array.from({ length: 6 }, () => LETRAS[Math.floor(Math.random() * LETRAS.length)]).join(''); AWL.save.salvar(); }
      return m.codigo;
    },
    nome() { return R.dados().nome || 'Jogador ' + R.meuCodigo().slice(0, 3); },
    disponivel: () => typeof window.Peer === 'function',
    avisar() { for (const f of R.ouvintes) { try { f(); } catch (e) { /* tela fechada */ } } },
    cfg() { try { const c = localStorage.getItem('awl:peercfg'); if (c) return JSON.parse(c); } catch (e) { /* */ } return { debug: 0 }; },

    /* ---------------- conexão com o servidor de encontro ---------------- */
    ligar() {
      if (!R.disponivel()) { R.estado = 'erro'; R.erro = 'Multiplayer indisponível neste aparelho.'; R.avisar(); return; }
      if (R.peer && !R.peer.destroyed) { if (R.peer.disconnected) try { R.peer.reconnect(); } catch (e) { /* */ } return; }
      R.estado = 'conectando'; R.avisar();
      const p = R.peer = new window.Peer(PREFIXO + R.meuCodigo(), R.cfg());
      p.on('open', () => { R.estado = 'on'; R.erro = ''; R.avisar(); R.sondarTodos(); });
      p.on('connection', receber);
      p.on('disconnected', () => { R.estado = 'conectando'; R.avisar(); setTimeout(() => { if (R.peer === p && !p.destroyed) try { p.reconnect(); } catch (e) { /* */ } }, 3000); });
      p.on('error', (e) => {
        if (e.type === 'peer-unavailable') { // o amigo não está online
          const m = /awl-lcp-([A-Z0-9]+)/.exec(e.message || ''); if (m) { R.online[m[1]] = 'off'; if (R.entrando === m[1]) { R.entrando = null; AWL.ui.aviso('Seu amigo não está online', '#ff5252'); } }
        } else if (e.type === 'unavailable-id') { R.estado = 'erro'; R.erro = 'Seu código já está aberto em outra janela do jogo.'; p.destroy(); R.peer = null; }
        else if (['network', 'server-error', 'socket-error', 'socket-closed', 'browser-incompatible'].includes(e.type)) { R.estado = 'erro'; R.erro = 'Sem conexão com a internet (ou o servidor não respondeu).'; }
        R.avisar();
      });
    },

    /* ---------------- amigos ---------------- */
    amigos: () => R.dados().amigos,
    adicionarAmigo(codigo, nome) {
      codigo = String(codigo || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (codigo.length !== 6) return 'Código inválido (são 6 letras/números).';
      if (codigo === R.meuCodigo()) return 'Esse é o seu próprio código!';
      const l = R.amigos(), x = l.find((a) => a.codigo === codigo);
      if (x) { if (nome && x.nome !== nome) { x.nome = nome; AWL.save.salvar(); } return 'ok'; }
      l.push({ codigo, nome: nome || 'Amigo ' + codigo.slice(0, 3) }); AWL.save.salvar();
      R.sondar(codigo); R.avisar();
      return 'ok';
    },
    removerAmigo(codigo) { const m = R.dados(); m.amigos = m.amigos.filter((a) => a.codigo !== codigo); AWL.save.salvar(); R.avisar(); },
    /** vê se o amigo está online (abre e fecha uma conexão rapidinho) */
    sondar(codigo) {
      if (!R.peer || R.peer.destroyed || R.estado !== 'on') return;
      if (R.sala && R.sala.amigo.codigo === codigo) { R.online[codigo] = 'sala'; return; }
      const c = R.peer.connect(PREFIXO + codigo, { metadata: { tipo: 'ping', codigo: R.meuCodigo(), nome: R.nome() }, reliable: true });
      if (!R.online[codigo]) R.online[codigo] = '?';
      const t = setTimeout(() => { if (R.online[codigo] === '?') { R.online[codigo] = 'off'; R.avisar(); } try { c.close(); } catch (e) { /* */ } }, 9000);
      c.on('data', (m) => {
        if (m && m.t === 'info') { R.online[codigo] = m.ocupado ? 'ocupado' : 'on'; const a = R.amigos().find((x) => x.codigo === codigo); if (a && m.nome && a.nome !== m.nome) { a.nome = m.nome; AWL.save.salvar(); }
          if (a && m.perfil && typeof m.perfil === 'object') { a.perfil = m.perfil; a.perfilEm = Date.now(); AWL.save.salvar(); } /* PERFIL do amigo (guarda o último) */ R.avisar(); clearTimeout(t); setTimeout(() => { try { c.close(); } catch (e) { /* */ } }, 300); }
      });
      c.on('error', () => { R.online[codigo] = 'off'; R.avisar(); });
    },
    sondarTodos() { for (const a of R.amigos()) R.sondar(a.codigo); },

    /* ---------------- sala ---------------- */
    entrar(codigo) {
      if (R.estado !== 'on') { AWL.ui.aviso('Ainda conectando...', '#ffd54f'); return; }
      if (R.sala) return;
      R.entrando = codigo;
      const c = R.peer.connect(PREFIXO + codigo, { metadata: { tipo: 'sala', codigo: R.meuCodigo(), nome: R.nome(), versao: AWL.VERSAO }, reliable: true });
      c.on('open', () => { if (R.entrando !== codigo) { c.close(); return; } R.entrando = null; abrirSala(c, 1, { codigo, nome: (R.amigos().find((a) => a.codigo === codigo) || {}).nome || codigo }); });
      setTimeout(() => { if (R.entrando === codigo) { R.entrando = null; AWL.ui.aviso('Não consegui entrar. Tente de novo.', '#ff5252'); } }, 15000);
    },
    sairDaSala() {
      const s = R.sala; if (!s) return;
      R.enviar({ t: 'sair' }); R.sala = null;
      setTimeout(() => { try { s.conn.close(); } catch (e) { /* */ } }, 200);
      R.avisar();
    },
    enviar(m) { const s = R.sala; if (s && s.conn.open) try { s.conn.send(m); } catch (e) { /* */ } },
    /** time e título deste jogador (o amigo precisa para montar a partida) */
    enviarEu() {
      const eq = AWL.prog.equipe().map((i) => ({ uid: i.uid, id: i.id, nivel: i.nivel, trait: i.trait || null, evoluido: !!i.evoluido, skin: i.skin || null }));
      R.enviar({ t: 'eu', nome: R.nome(), codigo: R.meuCodigo(), equipe: eq, titulo: S().titulo || null, perfil: AWL.prog.perfilPublico() });
    },
    souDono: () => !!(R.sala && R.sala.eu === 0),
    escolherModo(modo) { if (!R.souDono()) return; R.sala.modo = modo; R.enviar({ t: 'modo', modo }); R.avisar(); },

    /* ---------------- co-op ---------------- */
    comecar() {
      const s = R.sala; if (!s || !R.souDono() || !s.modo) return;
      if (!s.amigo.equipe || !s.amigo.equipe.length) { AWL.ui.aviso('A equipe do amigo ainda não chegou', '#ff5252'); return; }
      if (!AWL.prog.equipe().length) { AWL.ui.aviso('Monte sua equipe primeiro!'); return; }
      const ini = {
        modo: s.modo, semente: Math.floor(Math.random() * 4294967296),
        equipes: [AWL.prog.equipe().map((i) => Object.assign({}, i)), s.amigo.equipe], titulos: [S().titulo || null, s.amigo.titulo || null], nomes: [R.nome(), s.amigo.nome],
      };
      R.enviar({ t: 'iniciar', ini });
      iniciarPartida(ini, 0);
    },
    acao(c) {
      const L = R.ls, td = AWL.td; if (!L) return;
      c.p = td.eu; c.s = ++L.seq; c.k = L.enviado + 1;
      L.pend.push(c); guardar(L, c);
    },
    enviarFila(td) {
      const L = R.ls; if (!L) return;
      let H = Math.max(L.enviado, td.t + ATRASO * Math.max(1, td.vel));
      for (const c of L.pend) H = Math.max(H, c.k);
      if (H > L.enviado || L.pend.length) { R.enviar({ t: 'q', ate: H, c: L.pend }); L.enviado = H; L.pend = []; }
    },
    podeTick(k) { const L = R.ls; return !!L && k <= L.remoto && k <= L.enviado; },
    executar(td, k) {
      const L = R.ls; if (!L) return;
      const l = L.fila.get(k); if (!l) return;
      L.fila.delete(k);
      l.sort((a, b) => a.p - b.p || a.s - b.s);
      for (const c of l) td.rodarComando(c);
    },
    conferir(td) {
      const L = R.ls; if (!L) return;
      const h = td.assinatura(); L.meus.set(td.t, h);
      R.enviar({ t: 'h', k: td.t, h });
      comparar(td.t);
    },

    /* ---------------- trocas ---------------- */
    troca: null,
    oferecer(uids) {
      const t = R.troca; if (!t) return;
      t.minha = uids.filter((u) => AWL.prog.inst(u)); t.okMeu = false; t.okDele = false;
      R.enviar({ t: 'troca', oferta: t.minha.map((u) => copiaInst(AWL.prog.inst(u))), ok: false });
      R.avisar();
    },
    aceitarTroca(ok) {
      const t = R.troca; if (!t) return;
      t.okMeu = ok; if (!ok) t.enviada = false;
      R.enviar({ t: 'troca', oferta: t.minha.map((u) => copiaInst(AWL.prog.inst(u))), ok });
      executarSePronto();
      R.avisar();
    },
  };

  const copiaInst = (i) => ({ uid: i.uid, id: i.id, nivel: i.nivel, xp: i.xp || 0, trait: i.trait || null, evoluido: !!i.evoluido, skin: i.skin || null });

  function executarSePronto() {
    const t = R.troca;
    if (t && t.okMeu && t.okDele && R.souDono() && !t.enviada && (t.minha.length || t.dele.length)) { t.enviada = true; R.enviar({ t: 'troca_exec', d0: t.minha.slice(), d1: t.dele.map((i) => i.uid) }); }
  }
  function guardar(L, c) { if (!L.fila.has(c.k)) L.fila.set(c.k, []); L.fila.get(c.k).push(c); }
  function comparar(k) {
    const L = R.ls; if (!L || L.dessinc) return;
    const a = L.meus.get(k), b = L.deles.get(k);
    if (a == null || b == null) return;
    L.meus.delete(k); L.deles.delete(k);
    if (a !== b) { L.dessinc = true; console.warn('co-op: dessincronizou no passo', k); const td = AWL.td; if (td.ativa) td.aviso = { txt: '⚠ Partidas diferentes nos dois aparelhos', t: 0, cor: '#ff5252' }; }
  }

  function iniciarPartida(ini, eu) {
    R.ls = { seq: 0, enviado: 0, remoto: 0, pend: [], fila: new Map(), meus: new Map(), deles: new Map(), dessinc: false };
    R.troca = { minha: [], dele: [], okMeu: false, okDele: false };
    AWL.telas.jogarCoop(ini, eu);
  }

  /** alguém abriu conexão comigo */
  function receber(c) {
    const md = c.metadata || {};
    if (md.tipo === 'ping') {
      c.on('open', () => { try { c.send({ t: 'info', nome: R.nome(), ocupado: !!R.sala, perfil: AWL.prog.perfilPublico() }); } catch (e) { /* */ } setTimeout(() => { try { c.close(); } catch (e) { /* */ } }, 1500); });
      if (md.codigo && R.amigos().some((a) => a.codigo === md.codigo)) { R.online[md.codigo] = R.online[md.codigo] === 'sala' ? 'sala' : 'on'; R.avisar(); }
      return;
    }
    if (md.tipo !== 'sala') { c.close(); return; }
    c.on('open', () => {
      if (R.sala) { c.send({ t: 'ocupado' }); setTimeout(() => c.close(), 500); return; }
      if (md.versao !== AWL.VERSAO) { c.send({ t: 'versao', v: AWL.VERSAO }); setTimeout(() => c.close(), 500); AWL.ui.aviso((md.nome || 'Um amigo') + ' tentou entrar, mas está na versão ' + md.versao + ' (você: ' + AWL.VERSAO + ')', '#ff5252'); return; }
      abrirSala(c, 0, { codigo: md.codigo, nome: md.nome });
      AWL.som('revelar', 2);
      AWL.ui.aviso((md.nome || 'Seu amigo') + ' entrou na sua sala!', '#4dd0ff');
      if (AWL.ui.atual && AWL.ui.atual.nome !== 'partida' && AWL.ui.atual.nome !== 'sala') AWL.telas.sala();
    });
  }

  function abrirSala(c, eu, amigo) {
    if (amigo.codigo) R.adicionarAmigo(amigo.codigo, amigo.nome);
    R.sala = { conn: c, eu, amigo: Object.assign({ equipe: null, titulo: null }, amigo), modo: null };
    R.troca = { minha: [], dele: [], okMeu: false, okDele: false };
    R.online[amigo.codigo] = 'sala';
    R.sala.ultima = Date.now();
    c.on('data', (m) => { if (R.sala && R.sala.conn === c) R.sala.ultima = Date.now(); try { mensagem(m); } catch (e) { console.error(e); } });
    // batimento: o amigo que some (fechou o jogo, caiu a internet) sai da sala depois de 10 s
    const bat = setInterval(() => {
      if (!R.sala || R.sala.conn !== c) { clearInterval(bat); return; }
      R.enviar({ t: 'oi' });
      if (Date.now() - R.sala.ultima > 10000) { clearInterval(bat); fechou(c); try { c.close(); } catch (e) { /* */ } }
    }, 1000);
    c.on('close', () => fechou(c));
    c.on('error', () => fechou(c));
    R.enviarEu();
    if (eu === 1) AWL.telas.sala();
    R.avisar();
  }

  function fechou(c) {
    if (!R.sala || R.sala.conn !== c) return;
    const nome = R.sala.amigo.nome;
    R.sala = null; R.troca = null;
    const td = AWL.td;
    if (td.ativa && td.coop) { td.coop.offline = true; td.aviso = { txt: nome + ' saiu — continue sozinho', t: 0, cor: '#ffd54f' }; }
    else AWL.ui.aviso(nome + ' saiu da sala', '#ffd54f');
    R.avisar();
  }

  function mensagem(m) {
    const s = R.sala; if (!s || !m || typeof m !== 'object') return;
    const L = R.ls;
    switch (m.t) {
      case 'q':
        if (!L) return;
        for (const c of m.c || []) if (c.p === 1 - AWL.td.eu) guardar(L, c);
        L.remoto = Math.max(L.remoto, m.ate | 0);
        break;
      case 'h': if (L) { L.deles.set(m.k, m.h); comparar(m.k); } break;
      case 'eu':
        Object.assign(s.amigo, { nome: m.nome, codigo: m.codigo, equipe: m.equipe, titulo: m.titulo });
        R.adicionarAmigo(m.codigo, m.nome);
        if (m.perfil && typeof m.perfil === 'object') { const a = R.amigos().find((x) => x.codigo === m.codigo); if (a) { a.perfil = m.perfil; a.perfilEm = Date.now(); AWL.save.salvar(); } }
        R.avisar(); break;
      case 'modo': s.modo = m.modo; R.avisar(); break;
      case 'iniciar': if (s.eu === 1) iniciarPartida(m.ini, 1); break;
      case 'sair': fechou(s.conn); try { s.conn.close(); } catch (e) { /* */ } break;
      case 'ocupado': AWL.ui.aviso('Seu amigo já está numa sala com outra pessoa', '#ff5252'); fechou(s.conn); break;
      case 'versao': AWL.ui.aviso('Versões diferentes: atualizem os dois o jogo (a dele é ' + m.v + ')', '#ff5252'); fechou(s.conn); break;
      case 'troca': {
        const t = R.troca; if (!t) return;
        const mudou = JSON.stringify(t.dele.map((i) => i.uid)) !== JSON.stringify((m.oferta || []).map((i) => i.uid));
        t.dele = (m.oferta || []).filter((i) => AWL.personagens.porId(i.id)).slice(0, 6);
        t.okDele = !!m.ok && !mudou;
        if (mudou) { t.okMeu = false; t.enviada = false; }
        executarSePronto();
        R.avisar(); break;
      }
      case 'troca_exec': { // o dono confirmou: o convidado troca primeiro e avisa
        const t = R.troca; if (!t || s.eu !== 1) return;
        if (!aplicarTroca(m.d1, m.d0)) { R.enviar({ t: 'troca_falhou' }); return; }
        R.enviar({ t: 'troca_feito', d0: m.d0, d1: m.d1 }); break;
      }
      case 'troca_feito': { if (s.eu !== 0) return; aplicarTroca(m.d0, m.d1); break; }
      case 'troca_falhou': AWL.ui.aviso('A troca não deu certo (algum personagem mudou)', '#ff5252'); if (R.troca) { R.troca.okMeu = R.troca.okDele = false; R.troca.enviada = false; } R.avisar(); break;
    }
  }

  /** dou os meus (uids) e recebo os do amigo (a oferta dele que veio por último) */
  function aplicarTroca(meus, deles) {
    const t = R.troca, P = AWL.prog, s = S();
    if (!t) return false;
    if (meus.length !== t.minha.length || meus.some((u) => !t.minha.includes(u) || !P.inst(u))) return false;
    const chegam = t.dele.filter((i) => deles.includes(i.uid));
    if (chegam.length !== deles.length) return false;
    s.colecao = s.colecao.filter((i) => !meus.includes(i.uid));
    s.equipe = s.equipe.filter((u) => !meus.includes(u));
    const novos = [];
    for (const i of chegam) {
      const n = P.adicionar(i.id);
      n.nivel = i.nivel || 1; n.xp = i.xp || 0; n.trait = i.trait || null;
      if (i.evoluido) n.evoluido = true;
      if (i.skin && (s.skins || []).includes(i.skin)) n.skin = i.skin;
      novos.push(n);
    }
    P.arrumarEquipe(false);
    AWL.save.salvar();
    R.troca = { minha: [], dele: [], okMeu: false, okDele: false };
    AWL.som('revelar', 4);
    AWL.ui.aviso('Troca feita! Recebeu: ' + (novos.map((n) => P.dados(n).nome).join(', ') || 'nada'), '#69f0ae');
    R.enviarEu();
    R.avisar();
    return true;
  }

  // quem tem amigos já fica online ao abrir o jogo (o amigo vê e pode entrar direto)
  AWL.rede.iniciar = function () { if (R.disponivel() && R.dados().amigos.length && R.dados().auto !== false) R.ligar(); };
})(window.AWL);
