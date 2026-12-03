/* =====================================================================
   Beta 9.2 · ARENA LIVRE
   Escolha qualquer jogador do jogo para enfrentar qualquer goleiro. Em campo ficam só
   os dois, a bola e o gol. Dois modos: treino de chutes (de pontos sorteados perto da
   área) e pênalti (mira com a setinha, força decide a altura).
   ===================================================================== */
const AR_KEY = 'sd27_arena';
let AR = { jog: null, gk: null, modo: 'chute', aba: 'jog', q: '', pos: 'TODOS' }, arLista = null;
try { const v = JSON.parse(localStorage.getItem(AR_KEY) || 'null'); if (v) AR = { ...AR, ...v, q: '' } } catch (e) { }
const arSave = () => { try { localStorage.setItem(AR_KEY, JSON.stringify({ jog: AR.jog, gk: AR.gk, modo: AR.modo })) } catch (e) { } };

// todos os jogadores que existem no jogo: elenco base, O Rei, sua coleção do Draft,
// os 12 times do Amistoso e o seu jogador da carreira
function arTodos() {
  const L = [], vistos = new Set();
  const add = (p, origem, extra) => {
    if (!p || !p.name || !p.role) return;
    const k = p.name + '|' + p.role; if (vistos.has(k)) return; vistos.add(k);
    L.push(Object.assign({ k, name: p.name, role: p.role, s: p.s || 3, id: p.id, fid: p.fid, origem }, extra || {}));
  };
  P.slice(0, NBASE).forEach(p => add(p, 'Elenco do jogo'));
  add({ name: LEGEND, role: 'ATA', s: 6, id: -1 }, 'Lenda');
  try { colecao.forEach(id => add(byId(id), 'Sua coleção')) } catch (e) { }
  try { amTimes().forEach(t => t.players.forEach(p => add(p, t.name, { kit: t.kit }))) } catch (e) { }
  try { if (CR && CR.jog) { const J = CR.jog, f = crFisico(J); add({ name: J.nome, role: J.pos, s: estr(J.ovr), id: -2 }, 'Sua carreira', { look: crLook(J), at: { ...J.at }, spdMul: f.spdMul, forca: f.forca, num: J.num, kit: CR.user >= 0 ? crClube().kit : null }) } } catch (e) { }
  return L;
}
const arAcha = (k, gk) => arLista.find(p => p.k === k && (gk ? p.role === 'GOL' : p.role !== 'GOL'));
function arPadrao() {
  arLista = arTodos();
  if (!AR.jog || !arAcha(AR.jog)) AR.jog = (arLista.filter(p => p.role === 'ATA').sort((a, b) => b.s - a.s)[0] || {}).k;
  if (!AR.gk || !arAcha(AR.gk, true)) AR.gk = (arLista.filter(p => p.role === 'GOL').sort((a, b) => b.s - a.s)[0] || {}).k;
}
// 10.1: rosto guardado depois de desenhado (antes os 80 rostos eram refeitos a cada toque e a cada letra da busca)
const arFaces = new Map();
const arRosto = (p, kit) => { const kk = (p.k || p.name) + '|' + (kit ? kit.a + kit.b : '') + (p.look ? JSON.stringify(p.look) : ''); let f = arFaces.get(kk); if (!f) { f = `<span class='arface'>${face(p.look ? { look: p.look } : p, kit || { a: '#2f7bff', b: '#fff' })}</span>`; arFaces.set(kk, f) } return f };
const arLinha = (p, gk) => `<button class='arrow ${p.k === (gk ? AR.gk : AR.jog) ? 'on' : ''}' data-ar='pega' data-v='${esc(p.k)}'>${arRosto(p, p.kit)}<span class='nm'><b>${esc(p.name)}</b><small>${ROLE[p.role]} · ${esc(p.origem)}</small></span><span class='amst'>${stars(Math.min(6, p.s))}</span></button>`;
let arLote = 0;
function arCartao(p, rot, gk) {
  if (!p) return `<div class='card2 arsel'><div class='lbl'>${rot}</div><div class='ev'>Escolha na lista abaixo.</div></div>`;
  return `<button class='card2 arsel ${AR.aba === (gk ? 'gk' : 'jog') ? 'on' : ''}' data-ar='aba' data-v='${gk ? 'gk' : 'jog'}'><div class='lbl' style='margin:0 0 6px'>${rot} <small>(toque para trocar)</small></div>
   <div class='arselc'>${arRosto(p, p.kit || (gk ? { a: '#facc15', b: '#111' } : null))}<div><b>${esc(p.name)}</b><span class='amst'>${stars(Math.min(6, p.s))}</span><small>${ROLE[p.role]} · ${esc(p.origem)}</small></div></div></button>`;
}
function arRender() {
  const M = $('#mgr');
  if (!arLista) arPadrao();
  const J = arAcha(AR.jog), G = arAcha(AR.gk, true), gk = AR.aba === 'gk';
  const q = AR.q.trim().toLowerCase();
  let lista = arLista.filter(p => gk ? p.role === 'GOL' : p.role !== 'GOL');
  if (!gk && AR.pos !== 'TODOS') lista = lista.filter(p => p.role === AR.pos);
  if (q) lista = lista.filter(p => p.name.toLowerCase().includes(q) || p.origem.toLowerCase().includes(q));
  lista.sort((a, b) => b.s - a.s || a.name.localeCompare(b.name));
  const tot = lista.length; lista = lista.slice(0, 80);
  M.innerHTML = `<div class='lgw'><div class='mgtop'><button class='icbtn' data-ar='home' title='Tela inicial'>🏠</button><div class='mgid'><div><b>Arena livre</b><small>Qualquer jogador contra qualquer goleiro. Só vocês dois, a bola e o gol.</small></div></div></div>
  <div class='amvs'>${arCartao(J, '⚽ Batedor', false)}<div class='amx'>VS</div>${arCartao(G, '🧤 Goleiro', true)}</div>
  <div class='card2 armodo'><div class='tac'><button class='chip ${AR.modo === 'chute' ? 'on' : ''}' data-ar='modo' data-v='chute'>🎯 Treino de chutes</button><button class='chip ${AR.modo === 'penalti' ? 'on' : ''}' data-ar='modo' data-v='penalti'>🥅 Pênalti</button></div>
   <p class='lbl' style='margin:6px 0 0;text-align:left'>${AR.modo === 'chute' ? 'A bola aparece com você em pontos diferentes perto da área. Conduza e chute; segure CHUTE para mais força. Arraste o CHUTE para a esquerda (ou U no teclado, R1 no controle) para o chute colocado, com curva.' : 'Mire com a setinha (analógico ou setas ◀ ▶) e segure CHUTE: força baixa vai rasteira, média a meia altura, forte sobe, e força demais vai por cima do gol.'}</p>
   <button class='btn-play' data-ar='jogar' style='margin-top:8px' ${J && G ? '' : 'disabled'}>▶ Entrar na arena</button></div>
  <div class='card2'><div class='tac mgtabs'><button class='chip ${!gk ? 'on' : ''}' data-ar='aba' data-v='jog'>⚽ Escolher batedor</button><button class='chip ${gk ? 'on' : ''}' data-ar='aba' data-v='gk'>🧤 Escolher goleiro</button></div>
   <div class='arbusca'><input type='search' id='arq' placeholder='Buscar por nome ou time' value='${esc(AR.q)}'>${gk ? '' : `<div class='tac'>${['TODOS', 'ATA', 'MEI', 'DEF'].map(p => `<button class='chip ${AR.pos === p ? 'on' : ''}' data-ar='pos' data-v='${p}'>${p === 'TODOS' ? 'Todos' : ROLE[p]}</button>`).join('')}</div>`}</div>
   <div class='arlist'>${lista.slice(0, 24).map(p => arLinha(p, gk)).join('') || `<div class='ev'>Ninguém com esse nome.</div>`}</div>
   ${tot > 80 ? `<p class='lbl'>Mostrando 80 de ${tot}. Use a busca para achar os outros.</p>` : ''}</div></div>`;
  M.classList.add('open');
  // 10.1: o resto da lista entra em lotes de 14 nos quadros seguintes, para a tela abrir sem travar
  const lote = ++arLote, box = M.querySelector('.arlist');
  let i = 24;
  const mais = () => { if (lote !== arLote || !box.isConnected || i >= lista.length) return; box.insertAdjacentHTML('beforeend', lista.slice(i, i + 14).map(p => arLinha(p, gk)).join('')); i += 14; requestAnimationFrame(mais) };
  if (lista.length > 24) requestAnimationFrame(() => requestAnimationFrame(mais));
  const inp = $('#arq');
  let espera = 0;
  if (inp) inp.oninput = () => { AR.q = inp.value; clearTimeout(espera); espera = setTimeout(() => { const pos = inp.selectionStart; arRender(); const n = $('#arq'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos) } catch (e) { } } }, 140) };
}
function arPlay() {
  const J = arAcha(AR.jog), G = arAcha(AR.gk, true); if (!J || !G) return;
  mgGuarda();
  lineup = {}; bench = {}; pend = {}; sel = null;
  form = '4-3-3'; kit = J.kit ? { ...J.kit } : { a: '#dc2626', b: '#ffffff', pattern: 'liso' }; teamName = J.name; tactic = 'bal'; tacExtra = null;
  const q = { id: P.length, name: J.name, role: J.role, s: J.s, fid: J.fid, stam: 100, jogosFora: 0, tier: 'OURO', xpTreino: 0, arenaJog: true };
  if (J.look) Object.assign(q, { look: J.look, at: J.at, spdMul: J.spdMul, forca: J.forca, num: J.num });
  P.push(q); lineup[slots(form).find(s => s.role !== 'GOL').k] = q.id;
  const gk = { id: 99900, name: G.name, role: 'GOL', s: G.s, fid: G.fid };
  opp = { name: G.name, crest: amTimes()[0].crest, kit: kitPartida({ a: '#111827', b: '#facc15', pattern: 'liso' }, kit), form: '4-4-2', players: [gk], avg: G.s, res: null };
  lgCtx = { kind: 'league', arena: true, modo: AR.modo, label: AR.modo === 'penalti' ? 'Arena · Pênalti' : 'Arena · Treino de chutes' };
  showPlay();
}
$('#mgr').addEventListener('click', e => {
  if (MODO !== 'arena') return;
  const b = e.target.closest('[data-ar]'); if (!b) return;
  const a = b.dataset.ar, v = b.dataset.v;
  SFX.click();
  if (a === 'home') return showHome();
  if (a === 'aba') { AR.aba = v; AR.q = '' }
  else if (a === 'modo') AR.modo = v;
  else if (a === 'pos') AR.pos = v;
  else if (a === 'pega') { if (AR.aba === 'gk') AR.gk = v; else AR.jog = v }
  else if (a === 'jogar') { arSave(); return arPlay() }
  arSave(); arRender();
});
{
  const _rl = renderLeague;
  renderLeague = function () { if (MODO === 'arena') { mgDevolve(); return arRender() } return _rl() };
  const _mc = meCrest;
  meCrest = function () { return MODO === 'arena' ? amTimes()[0].crest : _mc() };
}
function entrarArena() {
  SFX.unlock(); MODO = 'arena';
  $('#lg').classList.remove('open');
  stopDemo(); SFX.whistle(false);
  $('#home').classList.add('hide'); SFX.setHome(false);
  arLista = null; AR.q = ''; arRender();
}
$('#modeArena').onclick = entrarArena;
