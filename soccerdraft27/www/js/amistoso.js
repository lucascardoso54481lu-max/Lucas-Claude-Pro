/* =====================================================================
   Beta 8.3 · MODO AMISTOSO
   Uma partida avulsa entre dois times pré-definidos. Os 12 times são sempre os mesmos
   (nome, escudo, uniforme, formação e elenco saem de um sorteio com semente fixa).
   ===================================================================== */
const AM_KEY = 'sd27_ami';
const AM_DEF = [
  ['Real Estrela FC', 4.6, '4-3-3'], ['Atlético Furacão', 4.4, '4-2-3-1'], ['Sporting Leões', 4.2, '4-4-2'],
  ['Inter Panteras', 4.0, '3-5-2'], ['Nacional Águias', 3.8, '4-3-3'], ['União Tigres SC', 3.6, '4-4-2'],
  ['Racing Dragões', 3.4, '4-2-4'], ['Olímpico Titãs', 3.1, '5-3-2'], ['Alvorada Falcões', 2.8, '4-3-3'],
  ['Ferroviário Trovão', 2.5, '3-4-3'], ['Santa Cruz Capivaras', 2.2, '4-4-2'], ['Vila Nova Pamonha EC', 1.8, '4-2-4']
];
let AM_T = null, AM = { a: 0, b: 1, rec: {} }, amMenu = null, amFiltro = null;
try { const v = JSON.parse(localStorage.getItem(AM_KEY) || 'null'); if (v && typeof v.a === 'number') AM = { rec: {}, ...v } } catch (e) { }
const amSave = () => { try { localStorage.setItem(AM_KEY, JSON.stringify(AM)) } catch (e) { } };

// sorteio com semente: os times saem iguais em todo aparelho e toda vez
function amSemente(seed, fn) {
  const orig = Math.random;
  let s = seed >>> 0;
  Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 };
  try { return fn() } finally { Math.random = orig }
}
function amTimes() {
  if (AM_T) return AM_T;
  AM_T = amSemente(2711, () => {
    const reg = ID.Registro([]);
    return AM_DEF.map(([nome, forca, f], i) => {
      const t = ID.novoTime(reg, () => nome);
      const players = slots(f).map((s, k) => ({ id: 90000 + i * 100 + k, fid: 9000 + i * 40 + k, name: uname(), role: s.role, s: Math.max(1, Math.min(5, Math.round(forca + (Math.random() * 1.6 - .8) + (s.role === 'ATA' ? .2 : 0)))) }));
      return { i, name: t.name, crest: t.crest, kit: t.kit, form: f, forca, players, avg: avgOf(players.map(p => p.s)), pais: 'CLA' };
    });
  });
  // 12.1: os 226 clubes do mundo também entram no amistoso (elenco sorteado com semente fixa por clube)
  if (typeof DADOS !== 'undefined' && DADOS) DADOS.clubes.forEach(d => {
    const c = mdClubeDados(d, d.id), f = c.form, forca = Math.round(Math.max(1, Math.min(5, estr(d.forca + 3))) * 10) / 10, i = AM_T.length;
    const players = amSemente(5000 + d.id, () => slots(f).map((s, k) => ({ id: 200000 + d.id * 20 + k, fid: 20000 + d.id * 20 + k, name: uname(), role: s.role, s: Math.max(1, Math.min(5, Math.round(forca + (Math.random() * 1.6 - .8) + (s.role === 'ATA' ? .2 : 0)))) })));
    AM_T.push({ i, name: c.name, crest: c.crest, kit: c.kit, form: f, forca, players, avg: avgOf(players.map(p => p.s)), pais: d.liga.slice(0, 3), liga: d.liga });
  });
  return AM_T;
}
const amEstrelas = f => '★'.repeat(Math.round(f)) + '☆'.repeat(5 - Math.round(f));

function amCartao(t, lado, rot) {
  const r = AM.rec[t.i] || { v: 0, e: 0, d: 0 };
  return `<div class='card2 amcard'><div class='lbl' style='margin:0 0 6px'>${rot}</div>
   <div class='amsel'><button class='icbtn' data-am='seta' data-l='${lado}' data-v='-1' aria-label='Anterior'>‹</button>
    <div class='amtm'>${ID.escudoSVG(t.crest, 'escudo amesc')}<b>${esc(t.name)}</b><span class='amst'>${amEstrelas(t.forca)}</span><small>${t.form} · <i class='sw2' style='background:${t.kit.a}'></i><i class='sw2' style='background:${t.kit.b}'></i></small>${lado === 'a' && (r.v + r.e + r.d) ? `<small>Seus amistosos com ele: ${r.v}V ${r.e}E ${r.d}D</small>` : ''}</div>
    <button class='icbtn' data-am='seta' data-l='${lado}' data-v='1' aria-label='Próximo'>›</button></div></div>`;
}
function amRender() {
  const M = $('#mgr'), T = amTimes();
  if (AM.a === AM.b) AM.b = (AM.a + 1) % T.length;
  const A = T[AM.a], B = T[AM.b];
  if (!amFiltro) amFiltro = B.pais || 'CLA';
  const grupos = [['CLA', '⭐ Clássicos SoccerDraft'], ...(typeof DADOS !== 'undefined' && DADOS ? DADOS.paises.map(p => [p.id, p.bandeira + ' ' + p.nome]) : [])];
  const lista = T.filter(t => (t.pais || 'CLA') === amFiltro).sort((a, b) => (a.liga || '').localeCompare(b.liga || '') || b.forca - a.forca);
  M.innerHTML = `<div class='lgw'><div class='mgtop'><button class='icbtn' data-am='home' title='Tela inicial'>🏠</button><div class='mgid'><div><b>Amistoso</b><small>Escolha os dois times e entre em campo. Não vale pontos.</small></div></div><button class='chip' data-am='sorteia'>🎲 Sortear</button></div>
  <div class='amvs'>${amCartao(A, 'a', 'Seu time')}<div class='amx'>VS</div>${amCartao(B, 'b', 'Adversário')}</div>
  <div class='modes amacts'><button class='chip play wide' data-am='jogar' data-v='play'>🎮 Jogar</button><button class='chip' data-am='jogar' data-v='live'>📺 Assistir</button><button class='chip on' data-am='jogar' data-v='quick'>⚡ Simular</button></div>
  <div class='card2'><div class='tac amfil'>${grupos.map(([k, n]) => `<button class='chip ${amFiltro === k ? 'on' : ''}' data-am='fil' data-v='${k}'>${n}</button>`).join('')}</div></div>
  <div class='amgrid'>${lista.map(t => `<button class='amchip ${t.i === AM.a ? 'ea' : t.i === AM.b ? 'eb' : ''}' data-am='pega' data-v='${t.i}' title='${esc(t.name)}'>${ID.escudoSVG(t.crest, 'escudo')}<span>${esc(t.name)}</span><small>${t.liga ? esc(MD.liga(t.liga).curto) + ' · ' : ''}${t.forca.toFixed(1)}★</small></button>`).join('')}</div>
  <p class='lbl' style='margin-top:8px'>Toque num escudo da lista: o primeiro toque troca o seu time, o seguinte troca o adversário.</p></div>`;
  M.classList.add('open');
}
function amPlay(mode) {
  const T = amTimes(), A = T[AM.a], B = T[AM.b];
  mgGuarda();
  lineup = {}; bench = {}; pend = {}; sel = null;
  form = A.form; kit = { ...A.kit }; teamName = A.name; tactic = 'bal'; tacExtra = null;
  slots(form).forEach((s, k) => { const p = A.players[k]; P.push({ id: P.length, fid: p.fid, name: p.name, role: p.role, s: p.s, stam: 100, jogosFora: 0, tier: 'OURO', xpTreino: 0 }); lineup[s.k] = P.length - 1 });
  opp = { name: B.name, crest: B.crest, kit: kitPartida(B.kit, kit), form: B.form, players: B.players.map(p => ({ ...p })), avg: B.avg, res: null };
  lgCtx = { kind: 'league', ami: true, label: 'Amistoso' };
  if (mode === 'play') showPlay();
  else if (mode === 'live') showLive();
  else { SFX.whistle(); const u = new Set(); play(u); opp.res.usedIds = [...u]; if (opp.res.gm > opp.res.go) SFX.goal(true); else SFX.whistleEnd(); lgQuick() }
}
function amAfterMatch() {
  const r = opp.res, T = amTimes(), A = T[AM.a], B = T[AM.b];
  const rec = AM.rec[B.i] = AM.rec[B.i] || { v: 0, e: 0, d: 0 };
  if (r.gm > r.go) rec.v++; else if (r.gm === r.go) rec.e++; else rec.d++;
  amSave();
  mgDevolve(); lgCtx = null; close(); amRender();
  const gols = (r.ev || []).map(e => `${e.m}' ${e.me ? '' : '<span style="color:var(--mut)">'}${esc(e.n)}${e.me ? '' : '</span>'}`).join(' · ');
  msg('Amistoso', `<b>${esc(A.name)} ${r.gm} x ${r.go} ${esc(B.name)}</b>${gols ? `<br><small>⚽ ${gols}</small>` : ''}`);
}
$('#mgr').addEventListener('click', e => {
  if (MODO !== 'amistoso') return;
  const b = e.target.closest('[data-am]'); if (!b) return;
  const T = amTimes(), n = T.length, a = b.dataset.am, v = b.dataset.v;
  SFX.click();
  if (a === 'home') return showHome();
  if (a === 'seta') { const k = b.dataset.l, o = k === 'a' ? 'b' : 'a'; let x = AM[k]; do { x = (x + +v + n) % n } while (x === AM[o]); AM[k] = x; amMenu = null }
  else if (a === 'pega') { const i = +v; if (i === AM.a || i === AM.b) { [AM.a, AM.b] = [AM.b, AM.a] } else if (amMenu !== 'b') { AM.a = i; amMenu = 'b' } else { AM.b = i; amMenu = null } }
  else if (a === 'fil') { amFiltro = v; return amRender() }
  else if (a === 'sorteia') { AM.a = rint(0, n - 1); do { AM.b = rint(0, n - 1) } while (AM.b === AM.a) }
  else if (a === 'jogar') { amSave(); return amPlay(v) }
  amSave(); amRender();
});
{
  const _am = lgAfterMatch;
  lgAfterMatch = function () { if (lgCtx && lgCtx.ami) return amAfterMatch(); return _am() };
  const _rl = renderLeague;
  renderLeague = function () { if (MODO === 'amistoso') { mgDevolve(); return amRender() } return _rl() };
  const _mc = meCrest;
  meCrest = function () { return MODO === 'amistoso' ? amTimes()[AM.a].crest : _mc() };
}
function entrarAmistoso() {
  SFX.unlock(); MODO = 'amistoso';
  $('#lg').classList.remove('open');
  stopDemo(); SFX.whistle(false);
  $('#home').classList.add('hide'); SFX.setHome(false);
  amMenu = null; amRender();
}
$('#modeAmi').onclick = entrarAmistoso;
// faz o :active dos botões responder na hora no toque (WebView/iOS)
document.addEventListener('touchstart', () => { }, { passive: true });
