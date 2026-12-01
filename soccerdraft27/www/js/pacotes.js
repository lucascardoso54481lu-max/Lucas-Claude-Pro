/* ===== Beta 7.2: modo Draft com coleção, pacotes comprados com moedas e descarte de jogadores =====
   Os jogadores agora vêm de pacotes. Tudo o que você abre fica na coleção (salva no aparelho),
   e de lá você escala o time. Jogador que não serve pode ser apagado em troca de moedas. */
const DR_KEY = 'sd27_draft';
let colecao = [];               // ids (em P) dos jogadores que você tem
let colFiltro = 'TODOS', pacPos = 'any', drCarregado = false, drSalvaRq = 0, drWO = null;
const RAR = ['', 'Bronze', 'Prata', 'Ouro', 'Diamante', 'Preta', 'Lenda'];
const DESCARTE = { 1: 15, 2: 40, 3: 100, 4: 250, 5: 600, 6: 25000 };
const PACOTES = [
  // 14.0: pacotes mais caros e a Lenda quase impossível: 0,02% por carta só no Ouro (~1 a cada 1.000 pacotes Ouro)
  { id: 'bronze', nome: 'Bronze', preco: 300, n: 3, cor: 't1', odds: [62, 30, 7.5, .5, 0, 0] },
  { id: 'prata', nome: 'Prata', preco: 900, n: 4, cor: 't2', odds: [28, 46, 22, 3.6, .4, 0] },
  { id: 'ouro', nome: 'Ouro', preco: 2400, n: 5, cor: 't3', odds: [0, 34, 46, 17, 2.98, .02], garante: 3 }
];
const POS_PESO = [['GOL', 12], ['DEF', 30], ['MEI', 30], ['ATA', 28]];
const precoPac = pk => Math.round(pk.preco * (pacPos === 'any' ? 1 : 1.25));
const naColecao = new Set();
const temLenda = () => colecao.some(id => byId(id) && byId(id).s >= 6);

function sorteiaEstrela(odds) { let r = Math.random() * 100; for (let i = 0; i < odds.length; i++) { r -= odds[i]; if (r <= 0) return i + 1 } return 1 }
function sorteiaPos() { if (pacPos !== 'any') return pacPos; let r = Math.random() * 100; for (const [p, w] of POS_PESO) { r -= w; if (r <= 0) return p } return 'ATA' }
function novoDraft(role, s) {
  if (s >= 6) { if (temLenda()) s = 5; else role = 'ATA' }
  const p = { id: P.length, fid: Math.random() * 1e6 | 0, name: s >= 6 ? LEGEND : uname(), role, s, stam: 100, jogosFora: 0, xpTreino: 0 };
  P.push(p); prepararProgressao(p); colecao.push(p.id); naColecao.add(p.id);
  return p;
}

/* ----- salvar e carregar (a coleção, o time e o uniforme ficam no aparelho) ----- */
function draftSalvar() {
  if (mgST || !drCarregado) return;
  const idx = new Map(colecao.map((id, i) => [id, i]));
  const col = colecao.map(id => { const p = prepararProgressao(byId(id)); return { n: p.name, r: p.role, s: p.s, f: p.fid != null ? p.fid : p.id, t: p.tier, x: p.xpTreino || 0, o: p.jogosFora || 0, e: stVal(p) } });
  const mp = o => { const r = {}; Object.entries(o).forEach(([k, v]) => { if (idx.has(v)) r[k] = idx.get(v) }); return r };
  try { localStorage.setItem(DR_KEY, JSON.stringify({ v: 1, col, lineup: mp(lineup), bench: mp(bench), form, kit, teamName, crest: draftCrest, diff, cartas: cartinhasTreino, ko: KO ? { ...KO, teams: KO.teams.map((t, i) => i ? t : { ...t, players: [] }) } : null,
    // 10.2: a Liga + Copa também fica salva (antes só o mata-mata) e a partida de torneio em andamento
    lg: league ? { ...league, teams: league.teams.map((t, i) => i ? t : { ...t, players: [] }) } : null, jogo: jogoTorneio })) } catch (e) { }
}
const draftSalvaLogo = () => { if (drSalvaRq) return; drSalvaRq = setTimeout(() => { drSalvaRq = 0; draftSalvar() }, 250) };
function draftCarregar() {
  drCarregado = true;
  let d = null; try { d = JSON.parse(localStorage.getItem(DR_KEY) || 'null') } catch (e) { }
  if (!d || !Array.isArray(d.col)) return false;
  colecao = []; naColecao.clear();
  // 10.2: sem cansaço nem lesão no Draft: saves antigos voltam com energia cheia e ninguém lesionado
  const ids = d.col.map(x => { const p = { id: P.length, fid: x.f, name: x.n, role: x.r, s: x.s, stam: 100, tier: x.t, xpTreino: x.x || 0, jogosFora: 0 }; P.push(p); seen.add(x.n); colecao.push(p.id); naColecao.add(p.id); return p.id });
  lineup = {}; bench = {}; pend = {}; sel = null;
  Object.entries(d.lineup || {}).forEach(([k, i]) => { if (ids[i] != null) lineup[k] = ids[i] });
  Object.entries(d.bench || {}).forEach(([k, i]) => { if (ids[i] != null) bench[k] = ids[i] });
  if (d.form && FORM[d.form]) form = d.form;
  if (d.kit) kit = { a: d.kit.a, b: d.kit.b, pattern: d.kit.pattern || 'liso' };
  if (d.teamName) teamName = d.teamName;
  if (d.crest) draftCrest = d.crest;
  if (d.diff) diff = d.diff;
  // 10.3: as cartinhas de treino saíram do Draft (foram para o Manager, ver modos.js); nada é carregado aqui
  cartinhasTreino = [];
  // mata-mata que estava em andamento continua de onde parou
  if (d.ko && d.ko.teams) { KO = d.ko; KO.teams[0].players = []; KO.teams[0].crest = draftCrest }
  if (d.lg && d.lg.teams) { league = d.lg; league.teams[0].players = [] }
  drWO = d.jogo || null;
  $('#k1').value = kit.a; $('#k2').value = kit.b; $('#kitPattern').value = kit.pattern || 'liso'; $('#tn').value = teamName === 'Meu time' ? '' : teamName;
  return true;
}
// primeira vez no Draft: um pacote inicial grátis para montar o time
function pacoteInicial() {
  const base = [['GOL', 2], ['GOL', 1], ['DEF', 2], ['DEF', 2], ['DEF', 1], ['DEF', 1], ['DEF', 2], ['DEF', 3], ['MEI', 2], ['MEI', 2], ['MEI', 1], ['MEI', 3], ['MEI', 1], ['ATA', 2], ['ATA', 1], ['ATA', 2], ['ATA', 3], ['ATA', 1]];
  base.forEach(([r, s]) => novoDraft(r, s));
  moedas += 300; salvarMoedas();
  escalarMelhores();
  render(); draftSalvar();
  msg('🎁 Pacote inicial', 'Você ganhou <b>18 jogadores</b> e <b>🪙 300 moedas</b> para começar.<br>Os próximos jogadores vêm dos <b>🛒 Pacotes</b>. Quem não servir pode ser apagado na <b>🗂️ Coleção</b> em troca de moedas.');
}

/* ----- escalação a partir da coleção ----- */
const ocupado = () => new Set([...Object.values(lineup), ...Object.values(bench)]);
function escalarMelhores() {
  lineup = {}; bench = {}; sel = null;
  const pool = colecao.map(byId).filter(p => p && !(p.jogosFora > 0)).sort((a, b) => b.s - a.s || stVal(b) - stVal(a)), usado = new Set();
  const sl = slots(form);
  sl.forEach(s => { const p = pool.find(q => !usado.has(q.id) && q.role === s.role); if (p) { lineup[s.k] = p.id; usado.add(p.id) } });
  sl.forEach(s => { if (lineup[s.k] != null) return; const p = pool.filter(q => !usado.has(q.id)).sort((a, b) => effStars(b, s.role) - effStars(a, s.role))[0]; if (p) { lineup[s.k] = p.id; usado.add(p.id) } });
  BSL.forEach((role, i) => { const p = pool.find(q => !usado.has(q.id) && q.role === role) || pool.find(q => !usado.has(q.id)); if (p) { bench['B' + i] = p.id; usado.add(p.id) } });
}
const statusDe = id => Object.values(lineup).includes(id) ? 'Titular' : Object.values(bench).includes(id) ? 'Reserva' : '';
function linhaJog(p, extra, attrs) {
  const st = statusDe(p.id);
  return `<div class='item2 colrow ${attrs ? 'pickb' : ''}' ${attrs || ''}><span class='mgfc'>${face(p, kit)}</span><span class='nm'><b>${esc(p.name)}</b><small>${ROLE[p.role]} · ${stars(p.s)}${p.xpTreino ? ' · XP ' + p.xpTreino : ''}${p.jogosFora > 0 ? ' · 🚑 ' + p.jogosFora + ' jogo(s)' : ''}${st ? ' · <b>' + st + '</b>' : ''}</small></span><span class='rar t${Math.min(6, p.s)}'>${RAR[Math.min(6, p.s)]}</span>${extra || ''}</div>`;
}
// ctx = {slot, role}: escolhendo quem entra numa posição; sem ctx: coleção completa com opção de apagar
function abrirColecao(ctx) {
  const fil = ctx ? (colFiltro === 'TODOS' ? 'TODOS' : ctx.role) : colFiltro;
  const oc = ocupado();
  let ps = colecao.map(byId).filter(Boolean);
  if (ctx) ps = ps.filter(p => !oc.has(p.id));
  if (fil !== 'TODOS') ps = ps.filter(p => p.role === fil);
  const ord = { GOL: 0, DEF: 1, MEI: 2, ATA: 3 };
  ps.sort((a, b) => ctx ? effStars(b, ctx.role) - effStars(a, ctx.role) || b.s - a.s : b.s - a.s || ord[a.role] - ord[b.role]);
  const chips = ctx ? `<div class='tac'><button class='chip ${fil !== 'TODOS' ? 'on' : ''}' data-colf='${ctx.role}'>${ROLE[ctx.role]}</button><button class='chip ${fil === 'TODOS' ? 'on' : ''}' data-colf='TODOS'>Todas as posições</button></div>`
    : `<div class='tac'>${['TODOS', 'GOL', 'DEF', 'MEI', 'ATA'].map(r => `<button class='chip ${colFiltro === r ? 'on' : ''}' data-colf='${r}'>${r === 'TODOS' ? 'Todos' : r}</button>`).join('')}</div>`;
  const topo = ctx ? `<div class='coltop'><button class='chip on' data-pac='abrir'>🛒 Comprar pacotes</button>${admin ? `<button class='chip' data-coladm='1'>🛠️ Admin</button>` : ''}</div>`
    : `<div class='coltop'><button class='chip on' data-colac='melhores'>⭐ Escalar os melhores</button><button class='chip' data-colac='tirar'>↩️ Tirar todos do time</button><button class='chip' data-pac='abrir'>🛒 Pacotes</button></div><div class='lbl' style='margin:0 0 6px'>Apagar dá moedas: ${[1, 2, 3, 4, 5, 6].map(s => `${RAR[s]} ${DESCARTE[s]}`).join(' · ')}</div>`;
  const lista = ps.length ? ps.map(p => ctx ? linhaJog(p, effStars(p, ctx.role) < p.s ? `<span class='pen' style='position:static'>−${p.s - effStars(p, ctx.role)}★</span>` : '', `data-colpick='${p.id}'`) : linhaJog(p, `<button class='chip apagar' data-apagar='${p.id}'>🗑️ +${DESCARTE[Math.min(6, p.s)]}</button>`)).join('')
    : `<p class='lbl' style='margin:14px 0'>${ctx ? `Nenhum ${ROLE[ctx.role].toLowerCase()} livre na coleção. Abra um pacote${ctx ? ' (dá para escolher a posição)' : ''}.` : 'Nenhum jogador aqui.'}</p>`;
  $('#sheet').innerHTML = `<h2>${ctx ? `Escalar · ${ROLE[ctx.role]}` : `🗂️ Coleção (${colecao.length})`} <button class='chip' id='x'>Fechar</button></h2>${topo}${chips}<div style='margin-top:8px'>${lista}</div>`;
  $('#sheet').dataset.colctx = ctx ? ctx.slot + '|' + ctx.role : '';
  $('#modal').classList.add('open');
}
function ctxAtual() { const v = $('#sheet').dataset.colctx; if (!v) return null; const [slot, role] = v.split('|'); return { slot, role } }

/* ----- pacotes ----- */
function abrirLojaPacotes() {
  const pos = [['any', 'Qualquer'], ['GOL', 'GOL'], ['DEF', 'DEF'], ['MEI', 'MEI'], ['ATA', 'ATA']];
  const pct = o => [1, 2, 3, 4, 5, 6].filter(s => o[s - 1] > 0).map(s => `${RAR[s]} ${o[s - 1]}%`).join(' · ');
  $('#sheet').innerHTML = `<h2>🛒 Pacotes <button class='chip' id='x'>Fechar</button></h2><p class='lbl' style='margin:0 0 8px'>Saldo: <b>🪙 ${moedas}</b> · jogadores na coleção: ${colecao.length}</p>
   <div class='oprow' style='margin-bottom:10px'><span class='opl'>Posição dos jogadores <small>escolher uma posição custa 25% a mais</small></span><div class='tac'>${pos.map(([v, t]) => `<button class='chip ${pacPos === v ? 'on' : ''}' data-pacpos='${v}'>${t}</button>`).join('')}</div></div>
   <div class='packs'>${PACOTES.map(pk => `<div class='packc ${pk.cor}'><h3>Pacote ${pk.nome}</h3><div class='odds'><b>${pk.n} jogadores</b>${pk.garante ? ' · 1 Ouro ou melhor garantido' : ''}<br>${pct(pk.odds)}</div><button class='chip on' data-pac='${pk.id}' ${moedas < precoPac(pk) ? 'disabled' : ''}>🪙 ${precoPac(pk)}</button></div>`).join('')}</div>
   <div class='lbl' style='margin-top:10px'>Moedas vêm das partidas do mata-mata (50 por jogo + bônus de 50, 100 e 300 por fase) e de jogadores apagados na Coleção.</div>`;
  $('#modal').classList.add('open');
}
function comprarPacote(id) {
  const pk = PACOTES.find(x => x.id === id), preco = precoPac(pk);
  if (!pk || moedas < preco) { SFX.post(); return abrirLojaPacotes() }
  moedas -= preco; salvarMoedas();
  const novos = [];
  for (let i = 0; i < pk.n; i++) novos.push([sorteiaPos(), sorteiaEstrela(pk.odds)]);
  if (pk.garante && !novos.some(x => x[1] >= pk.garante)) novos[novos.length - 1][1] = pk.garante;
  const ps = novos.sort((a, b) => a[1] - b[1]).map(([r, s]) => novoDraft(r, s));
  draftSalvar(); render();
  SFX.card(); if (ps.some(p => p.s >= 4)) setTimeout(() => SFX.crowd(), 450);
  $('#sheet').innerHTML = `<h2>🎉 Pacote ${pk.nome} <button class='chip' id='x'>Fechar</button></h2>
   <div class='pick pack n${ps.length}'>${ps.map(p => `<div class='pc pkc novo t${p.s}'><i class='cback'><svg viewBox="0 0 240 280"><use href="#sdlogo"/></svg></i><span class='r'>${p.role}</span><span class='ic'>${face(p, kit)}</span><span class='n'>${esc(p.name)}</span><span class='st'>${stars(p.s)}</span></div>`).join('')}</div>
   <p class='lbl'>Todos foram para a sua coleção. Saldo: <b>🪙 ${moedas}</b></p>
   <div class='acts' style='flex-wrap:wrap'><button class='chip on' data-pac='${pk.id}' ${moedas < preco ? 'disabled' : ''}>🔁 Abrir outro (🪙 ${preco})</button><button class='chip' data-pac='abrir'>🛒 Outros pacotes</button><button class='chip' data-colac='ver'>🗂️ Ver coleção</button></div>`;
  $('#modal').classList.add('open');
}
function apagarJogador(id, btn) {
  const p = byId(id); if (!p || !colecao.includes(id)) return;
  if (!btn.classList.contains('conf')) { btn.classList.add('conf'); btn.textContent = 'Apagar?'; SFX.click(); return }
  if (koAtivo() && statusDe(id)) { msg('Mata-mata em andamento', 'Não dá para apagar quem está no time durante o mata-mata.'); return }
  const ganho = DESCARTE[Math.min(6, p.s)];
  colecao = colecao.filter(x => x !== id); naColecao.delete(id);
  Object.keys(lineup).forEach(k => { if (lineup[k] === id) delete lineup[k] });
  Object.keys(bench).forEach(k => { if (bench[k] === id) delete bench[k] });
  moedas += ganho; salvarMoedas(); draftSalvar(); render();
  SFX.coin();
  const sc = $('#sheet').scrollTop; abrirColecao(); $('#sheet').scrollTop = sc;
  const h = $('#sheet h2'); if (h) h.insertAdjacentHTML('afterend', `<div class='lbl' style='color:#fde047;margin:-4px 0 8px'><span class='coinpop'>🪙 +${ganho}</span> por ${esc(p.name)} (${RAR[Math.min(6, p.s)]})</div>`);
}

/* ----- ligações com a tela de escalação ----- */
{
  const _op = openPick;
  // posição vazia: escolhe da coleção (o modo administrador continua com a lista completa)
  openPick = function (k, role, all, rand) {
    if (lineup[k] != null || bench[k] != null) return;
    if (admin || rand) return _op(k, role, all, rand);
    cur = k; colFiltro = role; abrirColecao({ slot: k, role });
  };
  const _r = render;
  render = function () {
    _r();
    if (mgST || !drCarregado) return;
    // quem entrou pelo modo administrador também vai para a coleção
    [...Object.values(lineup), ...Object.values(bench)].forEach(id => { if (!naColecao.has(id)) { colecao.push(id); naColecao.add(id) } });
    draftSalvaLogo();
  };
  const _lock = lockUI;
  lockUI = function () {
    _lock();
    // 11.1: Nível do Torneio trava durante o mata-mata e a liga (a recompensa depende dele)
    const trava = koAtivo() || (league && ['league', 'semi', 'final'].includes(league.phase));
    document.querySelectorAll('#dif .chip').forEach(b => { b.disabled = trava && b.dataset.d !== diff });
    $('#lockhint').style.display = trava ? 'block' : 'none';
  };
  const _ed = entrarDraft;
  entrarDraft = function () {
    if (!drCarregado) { const ok = draftCarregar(); _ed(); if (!ok) pacoteInicial(); else { render(); aplicaWO() } return }
    _ed();
  };
  $('#modeDraft').onclick = entrarDraft;
  /* 10.3: carregar um time salvo no Draft DUPLICAVA cartas. O carregamento criava uma cópia nova de cada jogador
     do time salvo, e a escalação puxava essas cópias para a coleção. Carregando o mesmo time várias vezes, a
     coleção ganhava 11 a 20 cartas repetidas por vez (que ainda podiam ser apagadas por moedas). Agora o time
     salvo é montado com as cartas que você JÁ TEM na coleção (mesmo jogador: nome, posição e rosto); quem não
     está mais na coleção (apagado, por exemplo) fica de fora e a vaga é completada pela coleção. */
  const _lt = loadTeam;
  loadTeam = function (i) {
    if (MODO !== 'draft' || !drCarregado || mgST) return _lt(i);
    if (league) return _lt(i);   // a função original mostra o aviso de liga em andamento
    if (koAtivo()) return msg('Mata-mata em andamento', 'Não dá para trocar de time no meio do mata-mata.');
    const t = getSaved()[i]; if (!t) return;
    const usados = new Set();
    const acha = x => {
      const ps = colecao.map(byId).filter(p => p && !usados.has(p.id));
      const p = ps.find(q => q.name === x.name && q.role === x.role && (q.fid != null ? q.fid : q.id) === x.f) || ps.find(q => q.name === x.name && q.role === x.role) || ps.find(q => q.name === x.name);
      if (p) usados.add(p.id);
      return p;
    };
    lineup = {}; bench = {}; pend = {}; pickLock = false; sel = null;
    if (FORM[t.form]) form = t.form;
    kit = { a: t.kit.a, b: t.kit.b, pattern: t.kit.pattern || 'liso' }; teamName = t.name;
    let falta = [];
    t.slots.forEach(x => { const p = acha(x); if (p) lineup[x.k] = p.id; else falta.push(x.name) });
    (t.bench || []).forEach(x => { const p = acha(x); if (p) bench[x.k] = p.id; else falta.push(x.name) });
    $('#k1').value = kit.a; $('#k2').value = kit.b; $('#kitPattern').value = kit.pattern || 'liso'; $('#tn').value = teamName === 'Meu time' ? '' : teamName;
    KO = null;
    if (t.crest) draftCrest = t.crest; else draftCrestSync(true);
    enterGame(); close(); render(); renderDraftExtras(); draftSalvar();
    if (falta.length) msg('Time carregado', `${falta.length} jogador(es) do time salvo não estão mais na sua coleção e ficaram de fora: <b>${falta.map(esc).join(', ')}</b>.<br>As vagas foram completadas com jogadores da coleção.`);
  };
}
/* 10.2: o jogo foi fechado no meio de uma partida de torneio: ela conta como derrota por W.O. (0 x 3),
   sem as 50 moedas. O torneio continua salvo de onde estava. */
// placar de partida que já tinha terminado; empate em mata-mata sem pênaltis cobrados: pênaltis sorteados
function resPronto(r, mataMata) {
  const x = { gm: r.gm, go: r.go, ev: r.ev || [], usedIds: r.usedIds || [], pen: r.pen || null };
  if (mataMata && x.gm === x.go && !x.pen) { const w = Math.random() < .5 ? 1 : 0, n = 3 + (Math.random() * 3 | 0); x.pen = { me: w ? n + 1 : n, op: w ? n : n + 1, w } }
  return x;
}
function aplicaWO() {
  const J = drWO; drWO = null; if (!J) return;
  jogoTorneio = null;
  const n = Object.keys(lineup).length;
  if (J.kind === 'ko') {
    if (!koAtivo() || n < 11) return draftSalvar();
    const f = koFixture(); if (!f || f.oi !== J.oi) return draftSalvar();
    KO.teams[0].players = starters(); KO.teams[0].avg = avgOf(KO.teams[0].players.map(p => p.s));
    lgCtx = { kind: 'ko', label: f.label, oi: f.oi }; opp = KO.teams[f.oi];
    if (J.res) opp.res = resPronto(J.res, true); else { opp.res = { gm: 0, go: 3, ev: [], usedIds: [] }; semPremio = true }
    try { lgAfterMatch() } finally { semPremio = false }
  } else if (league && ['league', 'semi', 'final'].includes(league.phase)) {
    syncLeagueTeam();
    const fx = lgFixture(); if (!fx || fx.oi !== J.oi || fx.kind !== J.kind) return draftSalvar();
    lgCtx = fx; opp = league.teams[fx.oi];
    if (J.res) opp.res = resPronto(J.res, fx.kind !== 'league'); else { opp.res = { gm: 0, go: 3, ev: [], usedIds: [] }; semPremio = true }
    try { lgAfterMatch() } finally { semPremio = false }
  } else return draftSalvar();
  draftSalvar();
  if (J.res) return msg('Resultado registrado', `O jogo foi fechado depois do apito final de <b>${esc(J.label || '')}</b>. O placar de ${J.res.gm} x ${J.res.go}${opp.res.pen ? ` (${opp.res.pen.me}–${opp.res.pen.op} nos pênaltis)` : ''} foi registrado normalmente.`);
  msg('Derrota por W.O.', `O jogo foi fechado no meio da partida <b>${esc(J.label || '')}</b>, então ela conta como derrota por 0 x 3, sem moedas.<br>O torneio continua de onde estava.`);
}
{
  // terminou a partida de torneio (jogada, assistida, simulada ou por W.O.): tira o aviso de "partida em andamento"
  const _am = lgAfterMatch;
  lgAfterMatch = function () { jogoTorneio = null; const r = _am.apply(this, arguments); draftSalvar(); return r };
}
$('#packBtn').onclick = () => { SFX.click(); abrirLojaPacotes() };
$('#colBtn').onclick = () => { SFX.click(); colFiltro = 'TODOS'; abrirColecao() };
$('#modal').addEventListener('click', e => {
  const t = e.target;
  const pp = t.closest('[data-pacpos]'); if (pp) { SFX.click(); pacPos = pp.dataset.pacpos; return abrirLojaPacotes() }
  const pc = t.closest('[data-pac]'); if (pc) { if (pc.disabled) return; SFX.click(); return pc.dataset.pac === 'abrir' ? abrirLojaPacotes() : comprarPacote(pc.dataset.pac) }
  const cf = t.closest('[data-colf]'); if (cf) { SFX.click(); const ctx = ctxAtual(); colFiltro = cf.dataset.colf; if (ctx && colFiltro !== 'TODOS') colFiltro = ctx.role; return abrirColecao(ctx) }
  const ap = t.closest('[data-apagar]'); if (ap) { e.stopPropagation(); return apagarJogador(+ap.dataset.apagar, ap) }
  const cp = t.closest('[data-colpick]'); if (cp) {
    const ctx = ctxAtual(); if (!ctx) return;
    SFX.card(); (ctx.slot[0] === 'B' ? bench : lineup)[ctx.slot] = +cp.dataset.colpick; justPlaced = ctx.slot; colFiltro = 'TODOS'; close(); render(); return;
  }
  const ca = t.closest('[data-colac]'); if (ca) {
    SFX.click();
    const a = ca.dataset.colac;
    if (a === 'ver') { colFiltro = 'TODOS'; return abrirColecao() }
    if (koAtivo()) return msg('Mata-mata em andamento', 'Durante o mata-mata, troque os jogadores tocando nas cartas.');
    if (a === 'melhores') { escalarMelhores(); render(); return abrirColecao() }
    if (a === 'tirar') { lineup = {}; bench = {}; sel = null; render(); return abrirColecao() }
  }
  if (t.closest('[data-coladm]')) { const ctx = ctxAtual(); if (ctx) { SFX.click(); adminPick(ctx.slot, ctx.role, false) } }
});

/* ----- tudo da 6.2 continua no Draft: Liga + Copa, salvar e carregar times ----- */
{
  const _lock2 = lockUI;
  lockUI = function () {
    _lock2();
    const lg = !!league;
    // 10.2: liga encerrada (campeão ou eliminado) não é mais anunciada como "em andamento"
    const lgAtiva = lg && ['league', 'semi', 'final'].includes(league.phase);
    if (lg) {
      $('#lgret').style.display = 'flex';
      $('#lgret span').innerHTML = lgAtiva ? '🏆 <b>Liga em andamento!</b> Ajuste sua escalação ou formação e volte.' : '🏆 <b>Liga encerrada.</b> Veja o resultado ou comece uma nova temporada.';
      $('#backLg').textContent = lgAtiva ? 'Voltar à Liga' : 'Ver a liga';
    }
    $('#lgOld').textContent = lgAtiva ? '🏆 Voltar para a Liga' : lg ? '🏆 Ver a liga encerrada' : '🏆 Liga + Copa';
  };
  $('#lgOld').onclick = () => {
    SFX.click();
    if (league) { syncLeagueTeam(); $('#lg').classList.add('open'); renderLeague(); return }
    if (koAtivo()) return msg('Mata-mata em andamento', 'Termine ou abandone o mata-mata antes de começar a liga.');
    if (!tecnico.nome.trim()) { aguardandoInicioLiga = true; return abrirPerfil() }
    const n = Object.keys(lineup).length;
    if (n < 11) return msg('Escalação incompleta', `Você precisa de 11 jogadores (tem ${n}) para disputar a liga.`);
    KO = null; lgStart();
  };
  const _lgb = $('#lgbtn').onclick;
  $('#lgbtn').onclick = () => { if (league) return msg('Liga em andamento', 'Termine ou abandone a liga antes de começar um mata-mata.'); _lgb() };
  $('#backLg').onclick = () => {
    SFX.click();
    if (league) { const n = Object.keys(lineup).length; if (n < 11) return msg('Escalação incompleta', `Você precisa manter 11 titulares escalados (tem ${n}) para voltar à Liga.`); syncLeagueTeam(); $('#lg').classList.add('open'); renderLeague(); return }
    if (KO) { $('#lg').classList.add('open'); renderKO() }
  };
  // carregar um time salvo: entra no Draft antes, e os jogadores do time vão para a coleção
  $('#homeLoad').onclick = () => { SFX.unlock(); if (MODO !== 'draft') entrarDraft(); showSaved() };
}

/* =====================================================================
   14.0 · COLEÇÃO AO LADO DO CAMPO (estilo eFootball)
   O botão Coleção abre um painel no lugar da coluna da direita, com todas as cartas que NÃO estão no time
   (titulares e banco não aparecem). Arraste uma carta para uma posição do campo ou do banco; se a posição
   estiver ocupada, quem estava lá volta para a coleção. Também dá para tocar na carta e depois na posição
   (é assim com o controle e com o celular em pé). Filtros por posição, ordem e modo de apagar por moedas.
   ===================================================================== */
let colSel = null, colOrd = 'estrelas', colApagar = false, colConfirma = null;
const colAberta = () => document.body.classList.contains('colaberta');
function abrirColPainel() {
  document.body.classList.add('colaberta'); const c = $('#colside'); c.hidden = false; colSel = null; colApagar = false;
  renderColPainel(); c.scrollTop = 0;
}
function fecharColPainel() { document.body.classList.remove('colaberta'); $('#colside').hidden = true; colSel = null; colApagar = false; render() }
function renderColPainel() {
  const c = $('#colside'); if (!c || c.hidden) return;
  const oc = ocupado(), ord = { GOL: 0, DEF: 1, MEI: 2, ATA: 3 };
  let ps = colecao.map(byId).filter(p => p && !oc.has(p.id));
  const livres = ps.length;
  if (colFiltro !== 'TODOS') ps = ps.filter(p => p.role === colFiltro);
  ps.sort(colOrd === 'posicao' ? (a, b) => ord[a.role] - ord[b.role] || b.s - a.s : colOrd === 'nome' ? (a, b) => a.name.localeCompare(b.name) : (a, b) => b.s - a.s || ord[a.role] - ord[b.role]);
  const fil = ['TODOS', 'GOL', 'DEF', 'MEI', 'ATA'].map(r => `<button class='chip ${colFiltro === r ? 'on' : ''}' data-cpf='${r}'>${r === 'TODOS' ? 'Todos' : r}</button>`).join('');
  const ords = [['estrelas', '★ Estrelas'], ['posicao', 'Posição'], ['nome', 'Nome']].map(([k, t]) => `<button class='chip ${colOrd === k ? 'on' : ''}' data-cpo='${k}'>${t}</button>`).join('');
  const sel = colSel != null && byId(colSel);
  const dica = colApagar ? `<div class='coldica apagar'>🗑️ Modo apagar: toque numa carta para trocar por moedas (toque de novo para confirmar).</div>`
    : sel ? `<div class='coldica sel'>Agora toque na posição do campo ou do banco onde <b>${esc(sel.name)}</b> vai jogar. <button class='chip' data-cpa='cancela'>Cancelar</button></div>`
    : `<div class='coldica'>Arraste uma carta para o campo ou o banco, ou toque na carta e depois na posição.</div>`;
  const cartas = ps.map(p => `<div class='pc ${tier(p.s)} colcard ${colSel === p.id ? 'sel' : ''} ${colConfirma === p.id ? 'conf' : ''}' data-colcard='${p.id}' tabindex='0' role='button'>${colApagar ? `<span class='colmoeda'>${colConfirma === p.id ? 'Apagar?' : '🪙 +' + DESCARTE[Math.min(6, p.s)]}</span>` : ''}<span class='r'>${p.role}</span><span class='ic'>${face(p, kit)}</span><span class='n'>${esc(nomeCarta(p.name, 14))}</span><span class='st'>${stars(p.s)}</span></div>`).join('');
  c.innerHTML = `<div class='colhead'><b>🗂️ Coleção</b><small>${livres} fora do time · ${colecao.length} no total</small><button class='chip' data-cpa='fechar'>✕ Fechar</button></div>
   <div class='tac'>${fil}</div><div class='tac colord'>${ords}</div>
   <div class='tac colacts'><button class='chip on' data-cpa='melhores'>⭐ Escalar os melhores</button><button class='chip' data-cpa='tirar'>↩️ Tirar todos</button><button class='chip' data-pac='abrir'>🛒 Pacotes</button><button class='chip ${colApagar ? 'on' : ''}' data-cpa='apagar'>🗑️ ${colApagar ? 'Sair do modo apagar' : 'Apagar'}</button></div>
   ${dica}<div class='colgrid'>${cartas || `<p class='lbl' style='grid-column:1/-1;margin:14px 0'>Nenhuma carta livre aqui. Todas estão no time, ou abra um pacote.</p>`}</div>`;
}
// coloca a carta da coleção numa posição (campo ou banco); quem estava lá volta para a coleção
function colocarDaColecao(pid, k) {
  if (pid == null || !k || !byId(pid)) return;
  [lineup, bench].forEach(o => Object.keys(o).forEach(x => { if (o[x] === pid) delete o[x] }));
  (k[0] === 'B' && /^B\d$/.test(k) ? bench : lineup)[k] = pid;
  colSel = null; justPlaced = k; SFX.card();
  render(); renderColPainel(); draftSalvaLogo();
}
function colApaga(id) {
  const p = byId(id); if (!p) return;
  if (colConfirma !== id) { colConfirma = id; SFX.click(); return renderColPainel() }
  colConfirma = null;
  const ganho = DESCARTE[Math.min(6, p.s)];
  colecao = colecao.filter(x => x !== id); naColecao.delete(id);
  moedas += ganho; salvarMoedas(); draftSalvar(); render(); SFX.coin(); renderColPainel();
}
$('#colBtn').onclick = () => { SFX.click(); colFiltro = 'TODOS'; colAberta() ? fecharColPainel() : abrirColPainel() };
{
  const _ct = cardTap;
  cardTap = function (el) { if (colAberta() && colSel != null) return colocarDaColecao(colSel, el.dataset.k); return _ct(el) };
  const _r = render;
  render = function () { const r = _r.apply(this, arguments); if (colAberta()) renderColPainel(); return r };
}
// cliques e arrastar
$('#colside').addEventListener('click', e => {
  const t = e.target, f = t.closest('[data-cpf]'), o = t.closest('[data-cpo]'), a = t.closest('[data-cpa]');
  if (f) { SFX.click(); colFiltro = f.dataset.cpf; return renderColPainel() }
  if (o) { SFX.click(); colOrd = o.dataset.cpo; return renderColPainel() }
  if (a) {
    SFX.click(); const v = a.dataset.cpa;
    if (v === 'fechar') return fecharColPainel();
    if (v === 'cancela') { colSel = null; return renderColPainel() }
    if (v === 'apagar') { colApagar = !colApagar; colSel = null; colConfirma = null; return renderColPainel() }
    if (koAtivo()) return msg('Mata-mata em andamento', 'Durante o mata-mata, troque os jogadores arrastando ou tocando nas cartas.');
    if (v === 'melhores') { escalarMelhores(); render(); return }
    if (v === 'tirar') { lineup = {}; bench = {}; sel = null; render(); return }
  }
  if (t.closest('[data-pac]')) { SFX.click(); return abrirLojaPacotes() }
  const cc = t.closest('[data-colcard]'); if (!cc || colDrag.moveu) return;
  const id = +cc.dataset.colcard;
  if (colApagar) return colApaga(id);
  SFX.click(); colSel = colSel === id ? null : id; renderColPainel();
});
const colDrag = { id: null, x0: 0, y0: 0, ghost: null, moveu: false, pid: null };
$('#colside').addEventListener('pointerdown', e => {
  const cc = e.target.closest('[data-colcard]'); if (!cc || colApagar) return;
  colDrag.id = +cc.dataset.colcard; colDrag.x0 = e.clientX; colDrag.y0 = e.clientY; colDrag.moveu = false; colDrag.pid = e.pointerId; colDrag.el = cc;
});
window.addEventListener('pointermove', e => {
  if (colDrag.id == null || e.pointerId !== colDrag.pid) return;
  const dx = e.clientX - colDrag.x0, dy = e.clientY - colDrag.y0;
  if (!colDrag.moveu) {
    if (Math.hypot(dx, dy) < 9) return;
    colDrag.moveu = true;
    const r = colDrag.el.getBoundingClientRect(), g = colDrag.el.cloneNode(true);
    g.classList.add('colghost'); g.style.width = r.width + 'px'; g.style.height = r.height + 'px'; document.body.appendChild(g); colDrag.ghost = g; colDrag.w = r.width; colDrag.h = r.height;
    colDrag.el.classList.add('arrastando'); SFX.click();
  }
  e.preventDefault();
  colDrag.ghost.style.transform = `translate(${e.clientX - colDrag.w / 2}px,${e.clientY - colDrag.h * .6}px) rotate(-4deg) scale(1.06)`;
  document.querySelectorAll('.colalvo').forEach(x => x.classList.remove('colalvo'));
  colDrag.ghost.style.display = 'none'; const alvo = document.elementFromPoint(e.clientX, e.clientY); colDrag.ghost.style.display = '';
  const sl = alvo && alvo.closest('#pitch [data-k],#bench [data-k]'); if (sl) sl.classList.add('colalvo');
}, { passive: false });
const colFimDrag = e => {
  if (colDrag.id == null || (e && e.pointerId !== colDrag.pid)) return;
  const id = colDrag.id, moveu = colDrag.moveu;
  document.querySelectorAll('.colalvo').forEach(x => x.classList.remove('colalvo'));
  if (colDrag.ghost) colDrag.ghost.remove(); if (colDrag.el) colDrag.el.classList.remove('arrastando');
  colDrag.id = null; colDrag.ghost = null;
  if (moveu && e && e.type === 'pointerup') {
    const alvo = document.elementFromPoint(e.clientX, e.clientY), sl = alvo && alvo.closest('#pitch [data-k],#bench [data-k]');
    if (sl) colocarDaColecao(id, sl.dataset.k);
  }
  setTimeout(() => { colDrag.moveu = false }, 0);
};
window.addEventListener('pointerup', colFimDrag); window.addEventListener('pointercancel', colFimDrag);
