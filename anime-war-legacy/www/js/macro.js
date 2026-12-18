/* =====================================================================
 * MACRO — grava as ações do jogador numa partida e repete depois.
 * Passo: { tipo, onda, tempo, yen, id, n, x, y, dir, alvo, vel }
 *  - n = número da unidade na ordem em que foi colocada (upgrade/vender/etc. apontam para ela)
 *  - onda/tempo = wave e segundos desde o começo da wave; yen = ¥ necessário
 * Salvo no save em s.macros = { versao: 1, lista: [...], padrao: { chave: id } }
 * ===================================================================== */
(function () {
  const AWL = window.AWL, U = AWL.util;
  const S = () => AWL.save.dados;
  const NOMES = { colocar: 'Colocar', upgrade: 'Upgrade', vender: 'Vender', especial: 'Especial', alvo: 'Alvo', vel: 'Velocidade', auto: 'Auto' };
  const TIPOS = Object.keys(NOMES);

  const M = AWL.macro = {
    VERSAO: 1, NOMES, TIPOS,
    dados() {
      const s = S();
      if (!s.macros || !Array.isArray(s.macros.lista)) s.macros = { versao: M.VERSAO, lista: [], padrao: {} };
      if (!s.macros.padrao) s.macros.padrao = {};
      return s.macros;
    },
    /* ---------------- modo / mapa ---------------- */
    modoNome(modo) { return modo.torre ? AWL.evTorre(modo.torre).torre.nome : modo.raid != null ? 'Raid' : modo.desafio ? 'Challenge' : modo.legend ? 'Legend Stage' : modo.hard ? 'História Hard' : 'História'; },
    chave(modo) {
      if (modo.raid != null) return 'raid:' + modo.raid;
      if (modo.portal) return 'portal:' + modo.mapaP;
      if (modo.torre) return 'torre:' + AWL.evTorre(modo.torre).id;
      return (modo.desafio ? 'des' : modo.legend ? 'leg' : modo.hard ? 'hard' : 'his') + ':' + modo.fi + ':' + modo.ai;
    },
    nomeMapa(modo) {
      if (modo.torre) return AWL.evTorre(modo.torre).torre.nome;
      if (modo.portal) { const d = AWL.mapas.def ? AWL.mapas.def(modo.mapaP) : null; return 'Portal — ' + (d ? d.nome : modo.mapaP); }
      if (modo.raid != null) { const A = AWL.RAID.atos[modo.raid]; return 'Raid Ato ' + (modo.raid + 1) + (A ? ' — ' + A.nome : ''); }
      const f = AWL.FASES[modo.fi];
      return (f ? f.nome : '?') + ' Ato ' + (modo.ai + 1);
    },
    /** guarda só o que identifica o mapa (sem mods/listas do Challenge) */
    modoSalvo(modo) {
      if (modo.raid != null) return { raid: modo.raid };
      if (modo.torre) return { torre: AWL.evTorre(modo.torre).id, fi: modo.fi, ai: 4 };
      const m = { fi: modo.fi, ai: modo.ai };
      if (modo.legend) m.legend = true;
      if (modo.hard) { m.hard = true; m.mods = AWL.HARD.mods; }
      if (modo.desafio) m.desafio = modo.desafio;
      return m;
    },
    porId(id) { return M.dados().lista.find((m) => m.id === id) || null; },
    doMapa(chave) { return M.dados().lista.filter((m) => m.chave === chave); },
    padrao(chave) { const id = M.dados().padrao[chave]; return id ? M.porId(id) : null; },
    idsUsados(m) { return [...new Set(m.passos.filter((p) => p.tipo === 'colocar').map((p) => p.id))]; },
    faltando(m, equipe) { const tem = new Set(equipe.map((i) => i.id)); return M.idsUsados(m).filter((id) => !tem.has(id)); },
    nomeDe(id) { const d = AWL.personagens.porId(id); return d ? d.nome : id; },
    textoPasso(p) {
      const nome = p.id ? M.nomeDe(p.id) : '';
      if (p.tipo === 'vel') return 'Velocidade ' + p.vel + 'x';
      if (p.tipo === 'auto') return (p.campo === 'autoEsp' ? 'Auto ★ ' : 'Auto ▲ ') + nome + ' #' + p.n + (p.v ? ' ligado' : ' desligado');
      if (p.tipo === 'alvo') return 'Alvo ' + nome + ' → ' + (AWL.td.NOME_ALVO[p.alvo] || p.alvo);
      return NOMES[p.tipo] + ' ' + nome + (p.tipo === 'colocar' ? '' : ' #' + p.n);
    },

    /* ---------------- gravação ---------------- */
    comecarGravacao(td, modo) {
      td.gravacao = { modo: M.modoSalvo(modo), passos: [], n: 0, depois: td.unidades.length > 0 };
      for (const u of td.unidades) delete u.mN; // unidades de antes da gravação não entram
    },
    gravarPasso(td, tipo, u, extra = {}) {
      const g = td.gravacao;
      if (u && u.sombra) return;
      const p = { tipo, onda: td.onda, tempo: Math.round(td.tOnda * 10) / 10, yen: 0 };
      if (tipo === 'vel') p.vel = extra.vel;
      else {
        if (tipo === 'colocar') { u.mN = ++g.n; p.yen = td.custo(td.equipe[u.slot]); p.x = u.x; p.y = u.y; p.dir = u.lado; }
        else if (!u.mN) return; // unidade colocada antes de começar a gravar
        if (tipo === 'upgrade') p.yen = extra.yen || 0;
        if (tipo === 'alvo') p.alvo = u.alvo;
        if (tipo === 'auto') { p.campo = extra.campo; p.v = extra.v; }
        p.id = u.d.id; p.n = u.mN;
      }
      g.passos.push(p);
    },
    /** cria a macro salva a partir de uma gravação */
    salvar(g, nome) {
      const D = M.dados(), chave = M.chave(g.modo);
      const m = { id: U.uid(), nome: (nome || '').trim().slice(0, 40) || 'Macro', chave, modo: g.modo, criado: Date.now(), passos: g.passos, mapa: 2 };
      D.lista.push(m);
      if (!D.padrao[chave]) D.padrao[chave] = m.id; // a 1ª macro do mapa vira a padrão
      AWL.save.salvar();
      return m;
    },
    nomeSugerido(modo) { return 'Farm ' + M.nomeMapa(modo); },

    /* ---------------- reprodução ---------------- */
    iniciar(td, m, pularFaltando) {
      const tem = new Set(td.equipe.map((s) => s.d.id));
      td.macro = { m, i: 0, unid: {}, pausado: false, fim: false, pular: pularFaltando ? new Set(M.idsUsados(m).filter((id) => !tem.has(id))) : new Set(), espera: 0, msg: '' };
    },
    /** chamado a cada passo da partida */
    passo(td) {
      const R = td.macro;
      if (!R || R.pausado || R.fim || td.estado === 'fim') return;
      if (td.t % 6) return; // 10x por segundo basta
      for (let seguranca = 0; seguranca < 8; seguranca++) {
        const p = R.m.passos[R.i];
        if (!p) { R.fim = true; R.msg = 'Macro concluída'; if (td.estado === 'espera') td.comecarOnda(); return; }
        // espera chegar a wave/tempo gravados
        if (td.onda < p.onda || (td.onda === p.onda && td.tOnda < p.tempo && td.estado === 'onda')) {
          R.msg = 'aguardando wave ' + Math.max(1, p.onda);
          if (td.estado === 'espera' && p.onda >= 1) td.comecarOnda();
          return;
        }
        const r = M.executar(td, R, p);
        if (r === 'esperar') return;
        R.i++;
      }
    },
    /** 'ok' | 'pulou' | 'esperar' */
    executar(td, R, p) {
      if (p.id && R.pular.has(p.id)) return 'pulou';
      const u = p.n ? R.unid[p.n] : null;
      const vivo = u && td.unidades.includes(u);
      td.auto = true;
      try {
        switch (p.tipo) {
          case 'colocar': {
            const i = td.equipe.findIndex((s) => s.d.id === p.id);
            if (i < 0) return 'pulou';
            const st = td.podeColocar(i);
            if (st === 'yen') { R.falta = td.custo(td.equipe[i]) - td.yen; return 'esperar'; }
            if (st !== 'ok') return 'pulou'; // limite de cópias
            const tipo = AWL.personagens.tipo(td.equipe[i].d);
            const em = R.m.mapa === 2 ? 1 : AWL.mapas.ESC_MAPA, px = p.x * em, py = p.y * em; // macro gravada antes do mapa maior: posição esticada junto com o mapa
            const pt = td.pontoLivre(px, py, tipo) ? { x: px, y: py } : M.pontoMaisPerto(td, px, py, tipo);
            if (!pt) return 'pulou';
            const nu = td.colocar(i, pt.x, pt.y);
            if (!nu) return 'pulou';
            if (p.dir) nu.lado = p.dir;
            R.unid[p.n] = nu;
            return 'ok';
          }
          case 'upgrade': {
            if (!vivo) return 'pulou';
            const c = td.custoEvo(u);
            if (c == null) return 'pulou';
            if (td.yen < c) { R.falta = c - td.yen; return 'esperar'; }
            td.evoluir(u); return 'ok';
          }
          case 'vender': if (vivo) td.vender(u); return 'ok';
          case 'especial': {
            if (!vivo) return 'pulou';
            if (td.cutin || u.espCd > 0) { R.falta = 0; return 'esperar'; }
            if (!td.podeEspecialAuto(u)) return 'esperar';
            td.usarEspecial(u); return 'ok';
          }
          case 'auto': if (vivo && (p.campo === 'autoUp' || p.campo === 'autoEsp')) u[p.campo] = !!p.v; return 'ok';
          case 'alvo': if (vivo && AWL.td.MODOS_ALVO.includes(p.alvo)) u.alvo = p.alvo; return 'ok';
          case 'vel': {
            let v = p.vel === 3 && !AWL.prog.temGamepass('vel3') ? 2 : p.vel;
            if (v >= 1 && v <= 3) td.vel = v;
            return 'ok';
          }
          default: return 'pulou';
        }
      } finally { td.auto = false; }
    },
    /** ponto livre mais perto do gravado (até ~80px) */
    pontoMaisPerto(td, x, y, tipo) {
      for (let r = 2; r <= 80; r += 2) {
        let m = null, md = 1e9;
        for (let a = 0; a < 24; a++) {
          const px = Math.round(x + Math.cos(a / 24 * Math.PI * 2) * r), py = Math.round(y + Math.sin(a / 24 * Math.PI * 2) * r);
          const dd = (px - x) ** 2 + (py - y) ** 2;
          if (dd < md && td.pontoLivre(px, py, tipo)) { md = dd; m = { x: px, y: py }; }
        }
        if (m) return m;
      }
      return null;
    },
    /** texto do indicador: "Próximo: Upgrade Goku — falta ¥120" */
    textoProximo(td) {
      const R = td.macro; if (!R) return '';
      if (R.fim) return 'Macro concluída';
      const p = R.m.passos[R.i]; if (!p) return '';
      let t = 'Próximo: ' + M.textoPasso(p);
      if (td.onda < p.onda) t += ' — wave ' + p.onda;
      else {
        let falta = 0;
        if (p.tipo === 'colocar') { const i = td.equipe.findIndex((s) => s.d.id === p.id); if (i >= 0) falta = td.custo(td.equipe[i]) - td.yen; }
        else if (p.tipo === 'upgrade') { const u = R.unid[p.n], c = u && td.custoEvo(u); if (c != null) falta = c - td.yen; }
        if (falta > 0) t += ' — falta ¥' + U.fmt(Math.ceil(falta));
      }
      return t;
    },

    /* ---------------- exportar / importar ---------------- */
    exportar(m) {
      const o = { v: M.VERSAO, nome: m.nome, modo: m.modo, passos: m.passos, mapa: m.mapa };
      return 'AWLM1:' + btoa(unescape(encodeURIComponent(JSON.stringify(o))));
    },
    /** { ok: true, macro } ou { ok: false, erro } */
    importar(txt) {
      const erro = (e) => ({ ok: false, erro: e });
      txt = String(txt || '').replace(/\s+/g, '');
      if (!txt) return erro('Cole o código da macro.');
      if (!txt.startsWith('AWLM1:')) return erro('Esse código não é uma macro do Anime War Legacy.');
      let o;
      try { o = JSON.parse(decodeURIComponent(escape(atob(txt.slice(6))))); } catch (e) { return erro('Código incompleto ou corrompido. Copie de novo, inteiro.'); }
      if (!o || typeof o !== 'object' || !Array.isArray(o.passos) || !o.modo) return erro('Código inválido: faltam dados da macro.');
      if (o.v > M.VERSAO) return erro('Essa macro é de uma versão mais nova do jogo. Atualize o jogo.');
      const md = o.modo;
      if (md.raid != null) { if (!AWL.RAID.atos[md.raid]) return erro('Mapa da macro não existe.'); }
      else if (!AWL.FASES[md.fi] || !(md.ai >= 0 && md.ai <= 4)) return erro('Mapa da macro não existe.');
      const passos = [];
      for (const p of o.passos) {
        if (!p || !TIPOS.includes(p.tipo) || !(p.onda >= 0) || !(p.tempo >= 0)) return erro('Código inválido: um dos passos está quebrado.');
        if (p.tipo !== 'vel' && (!p.id || !AWL.personagens.porId(p.id) || !(p.n >= 1))) return erro('A macro usa um personagem que não existe.');
        if (p.tipo === 'colocar' && !(Number.isFinite(p.x) && Number.isFinite(p.y))) return erro('Código inválido: posição quebrada.');
        const q = { tipo: p.tipo, onda: +p.onda, tempo: +p.tempo, yen: +p.yen || 0 };
        for (const k of ['id', 'n', 'x', 'y', 'dir', 'alvo', 'vel', 'campo', 'v']) if (p[k] != null) q[k] = p[k];
        passos.push(q);
      }
      if (!passos.length) return erro('Essa macro não tem nenhum passo.');
      const modo = M.modoSalvo(md);
      const m = { id: U.uid(), nome: String(o.nome || 'Macro importada').slice(0, 40), chave: M.chave(modo), modo, criado: Date.now(), passos, mapa: o.mapa === 2 ? 2 : undefined };
      return { ok: true, macro: m };
    },
    adicionar(m) { const D = M.dados(); D.lista.push(m); if (!D.padrao[m.chave]) D.padrao[m.chave] = m.id; AWL.save.salvar(); return m; },
  };
})();
