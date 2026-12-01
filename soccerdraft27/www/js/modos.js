/* ===== Beta 7.0: modo Draft (cartas + mata-mata) e modo Manager (clube, táticas, transferências e liga) =====
   Este arquivo roda depois do script principal do index.html e usa as mesmas variáveis globais
   (lineup, bench, form, kit, teamName, tactic, opp, lgCtx...). */
let MODO = null;            // 'draft' | 'manager'
let tacExtra = null;        // ajustes táticos do Manager (linha, pressão, passes, chutes) usados pelo motor
const R2 = v => Math.round(v * 10) / 10;
const rint = (a, b) => a + (Math.random() * (b - a + 1) | 0);
const din = v => 'R$ ' + (Math.abs(v) >= 10 ? Math.round(v) : R2(v).toFixed(1)).toString().replace('.', ',') + ' mi';

/* ---------- escudos nas telas de partida ---------- */
let draftCrest = null;
function draftCrestSync(novo) {
  const pal = { p: kit.a, s: kit.b, a: ID.lum(kit.a) > .6 && ID.lum(kit.b) > .6 ? '#111111' : '#facc15' };
  if (novo || !draftCrest) draftCrest = ID.novoEscudo(pal, teamName);
  else Object.assign(draftCrest, { c1: pal.p, c2: draftCrest.c2 === draftCrest.c1 ? pal.p : pal.s, c3: draftCrest.c3, sig: ID.sigla(teamName) });
  draftCrest.c1 = pal.p; if (draftCrest.div !== 0) draftCrest.c2 = pal.s;
}
function meCrest() { return MODO === 'manager' && MG ? mgUser().crest : draftCrest }
function meBadge() { const c = meCrest(); return c ? ID.escudoSVG(c, 'escudo vsb') : jersey(kit) }
function oppBadge(o) { o = o || opp; return o && o.crest ? ID.escudoSVG(o.crest, 'escudo vsb') : jersey(o.kit) }
// uniforme reserva quando as camisas dos dois times são parecidas demais para distinguir em campo
function kitPartida(k, contra) {
  const dif = (a, b) => { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16); return Math.abs((x >> 16) - (y >> 16)) + Math.abs((x >> 8 & 255) - (y >> 8 & 255)) + Math.abs((x & 255) - (y & 255)) };
  if (dif(k.a, contra.a) > 150) return k;
  if (dif(k.b, contra.a) > 150) return { a: k.b, b: k.a, pattern: k.pattern };
  return { a: ID.lum(contra.a) > .5 ? '#111111' : '#ffffff', b: k.a, pattern: 'liso' };
}

/* ---------- amistoso: adversário também nasce com nome, escudo, paleta e uniforme ---------- */
{
  const _mk = mkOpp;
  mkOpp = function () {
    _mk();
    const reg = ID.Registro([{ name: teamName, crest: meCrest() }]);
    const t = ID.novoTime(reg, () => rndTeam(teamName));
    Object.assign(opp, { name: t.name, kit: t.kit, crest: t.crest, pal: t.pal });
  };
}
// força da tática no simulador rápido (estilo + ajustes do Manager)
function tacQ() {
  const b = TAC[tactic] || TAC.bal, x = tacExtra;
  if (!x) return b;
  return { a: b.a * (1 + (x.push || 0) * .012 + ((x.passFwd || 1) - 1) * .25 + (x.shootR || 0) * .01), o: b.o * (1 + (x.push || 0) * .015 - ((x.press || 1) - 1) * .35) };
}

/* =====================================================================
   MODO DRAFT: mata-mata de 8 times (quartas, semifinal e final)
   ===================================================================== */
let KO = null, koConf = false;
const KO_FASE = ['Quartas de final', 'Semifinal', 'Final'];
const KO_BONUS = [50, 100, 300];
function koTime(t, reg) {
  const id = ID.novoTime(reg, () => rndTeam(''));
  const ps = [];
  for (let i = 0; i < 11; i++) ps.push({ id: 1000 + (Math.random() * 1e5 | 0), name: uname(), s: Math.max(1, Math.min(5, Math.round(t + Math.random() * 2.2 - 1.1))) });
  return { name: id.name, crest: id.crest, pal: id.pal, kit: id.kit, form: pick(Object.keys(FORM)), players: ps, avg: avgOf(ps.map(p => p.s)), res: null };
}
function koStart() {
  P.forEach(p => { p.jogosFora = 0 }); resetAllStamina();
  const me = starters(), dOff = { xeasy: -.7, easy: -.4, normal: 0, hard: .45, astro: .8 }[diff] || 0;
  const reg = ID.Registro([{ name: teamName, crest: draftCrest }]);
  const teams = [{ name: teamName, me: 1, crest: draftCrest, kit: { ...kit }, form, players: me, avg: avgOf(me.map(p => p.s)) }];
  // força crescente: quem você pega nas quartas é o mais fraco; a final tende a ser contra um dos mais fortes
  [2.7, 3.1, 3.5, 3.6, 3.9, 4.1, 4.3].forEach(t => teams.push(koTime(t + dOff, reg)));
  KO = { teams, r: 0, pairs: [[0, 1], [2, 3], [4, 5], [6, 7]], hist: [[], [], []], alive: true, champ: null, coins: 0 };
  koConf = false;
  render(); $('#lg').classList.add('open'); renderKO();
}
function koSim(a, b) {
  const A = KO.teams[a], B = KO.teams[b], d = A.avg - B.avg;
  const ga = poisson(Math.max(.3, 1.35 + d * .6)), gb = poisson(Math.max(.3, 1.35 - d * .6));
  let pen = null, w = ga > gb ? a : b;
  if (ga === gb) { const pa = Math.random() < Math.min(.7, Math.max(.3, .5 + d * .06)), x = 3 + (Math.random() * 3 | 0); w = pa ? a : b; pen = pa ? [x + 1, x] : [x, x + 1] }
  return { a, b, ga, gb, pen, w };
}
// fecha a rodada: registra o jogo do usuário (se houver) e simula os outros
function koFecha(userRes) {
  const H = KO.hist[KO.r], ws = [];
  KO.pairs.forEach(([a, b]) => {
    let x;
    if (userRes && (a === 0 || b === 0)) x = userRes; else x = koSim(a, b);
    H.push(x); ws.push(x.w);
  });
  if (KO.r === 2) { KO.champ = ws[0]; return }
  KO.r++; KO.pairs = Array.from({ length: ws.length / 2 }, (_, i) => [ws[2 * i], ws[2 * i + 1]]);
}
function koFixture() { const f = KO.pairs.find(p => p.includes(0)); return f ? { oi: f[0] === 0 ? f[1] : f[0], label: 'Mata-mata · ' + KO_FASE[KO.r] } : null }
function koPlay(mode) {
  if (blockInjured()) return;
  const n = Object.keys(lineup).length;
  if (n < 11) return msg('Escalação incompleta', `Escale 11 titulares (tem ${n}).`);
  const f = koFixture(); if (!f) return;
  KO.teams[0].players = starters(); KO.teams[0].avg = avgOf(KO.teams[0].players.map(p => p.s));
  lgCtx = { kind: 'ko', label: f.label, oi: f.oi }; opp = KO.teams[f.oi]; opp.res = null;
  if (mode === 'live') showLive();
  else if (mode === 'play') showPlay();
  else { SFX.whistle(); const u = new Set(); play(u); opp.res.usedIds = [...u]; if (opp.res.gm > opp.res.go) SFX.goal(true); else SFX.whistleEnd(); lgQuick() }
}
function koAfterMatch() {
  const r = opp.res, oi = lgCtx.oi, pen = r.pen, won = r.gm > r.go || (r.gm === r.go && pen && pen.w === 1);
  const used = r.usedIds || starters().map(p => p.id);
  const ex = processarFimDePartida(won, used);
  registrarJogoTecnico(r, won, pen, opp.name, 'Mata-mata');
  const fase = KO.r;
  koFecha({ a: 0, b: oi, ga: r.gm, gb: r.go, pen: pen ? [pen.me, pen.op] : null, w: won ? 0 : oi });
  let bonus = 0;
  if (won) { bonus = Math.round(KO_BONUS[fase] * multDraft()); moedas += bonus; KO.coins += bonus; salvarMoedas() }
  else { KO.alive = false; KO.out = fase; while (KO.champ == null) koFecha(null) }
  if (KO.champ === 0) { tecnico.titulosDraft = (tecnico.titulosDraft || 0) + 1; salvarTecnico() }
  lgCtx = null; close(); render(); $('#lg').classList.add('open'); renderKO();
  SFX.coin();
  const linhas = [`<span class="coinpop">🪙 +${moedasJogo()} moedas pela partida</span>`];
  if (bonus) linhas.push(`🪙 +${bonus} moedas de bônus (${KO_FASE[fase]})`);
  ex.avisos.forEach(x => linhas.push('🚑 ' + x));
  if (ex.card) linhas.push('🏋️ Você ganhou uma cartinha de Treino Físico (+30 XP)');
  msg(KO.champ === 0 ? '🏆 Campeão do mata-mata!' : won ? 'Classificado!' : 'Eliminado', linhas.join('<br>'));
}
function koLinha(x) {
  const T = KO.teams, nm = i => `<span class='kon ${i === 0 ? 'me' : ''} ${x.w === i ? 'w' : ''}'>${ID.escudoSVG(T[i].crest, 'escudo mini')}<span class='kn'>${esc(T[i].name)}</span></span>`;
  return `<div class='kog'>${nm(x.a)}<b>${x.ga} x ${x.gb}${x.pen ? `<small> (${x.pen[0]}–${x.pen[1]} pên.)</small>` : ''}</b>${nm(x.b)}</div>`;
}
function renderKO() {
  koConf = false;
  const T = KO.teams, f = KO.alive && KO.champ == null ? koFixture() : null;
  let h = `<div class='lgw'><div class='lgt'>${ID.escudoSVG(draftCrest, 'escudo lgcrest')}Mata-mata Draft</div><div class='lgs'>8 times · ${KO_FASE.join(' · ')} · empate vai para os pênaltis</div><div class='lgcols'><div class='lgc'>`;
  if (f) {
    const o = T[f.oi], me = T[0], st = starters();
    h += `<div class='card2'><div class='lbl' style='margin:0 0 8px'>${KO_FASE[KO.r]} · vale ${KO_BONUS[KO.r]} moedas de bônus</div>
    <div class='vs'><div class='tm'>${ID.escudoSVG(draftCrest, 'escudo vsb')}<b>${esc(teamName)}</b><span>${form} · ${(st.length ? avgOf(st.map(p => p.s)) : 0).toFixed(1)} ★</span></div><div class='vsx'>VS</div><div class='tm'>${ID.escudoSVG(o.crest, 'escudo vsb')}<b>${esc(o.name)}</b><span>${o.form} · ${o.avg.toFixed(1)} ★</span></div></div>
    <div class='acts' style='margin:8px 0'><button class='chip' id='lgedit' style='flex-basis:100%'>📋 Alterar escalação</button></div>
    <div class='lbl' style='margin:6px 0 0'>Tática</div>${tacChips()}
    <div class='modes'><button class='chip play wide' data-ko='play'>🎮 Jogar a partida</button><button class='chip on' data-ko='live'>📺 Assistir</button><button class='chip on' data-ko='quick'>⚡ Simular</button></div></div>`;
  } else {
    const champ = KO.champ;
    h += `<div class='card2' style='text-align:center'>` + (champ === 0 ? `<div class='trophy'>🏆</div><div class='big2'>Você é campeão do mata-mata!</div>` : `<div class='big2'>Eliminado ${KO.out === 0 ? 'nas quartas' : KO.out === 1 ? 'na semifinal' : 'na final'}</div><p style='color:var(--mut)'>Campeão: <b style='color:#fde047'>${esc(T[champ].name)}</b></p>`) +
      `<p class='lbl'>Moedas de bônus nesta campanha: <b>🪙 ${KO.coins}</b></p><div class='acts' style='flex-wrap:wrap'><button class='chip on' data-ko='novo' style='flex-basis:100%'>🔁 Novo mata-mata</button><button class='chip' data-ko='sair' style='flex-basis:100%'>📋 Voltar à escalação</button></div></div>`;
  }
  h += `</div><div class='lgc'><div class='card2'><div class='lbl' style='margin:0 0 6px'>Chaveamento</div>`;
  KO_FASE.forEach((n, i) => {
    const H = KO.hist[i];
    if (!H.length && i !== KO.r) return;
    h += `<div class='kof'>${n}</div>` + (H.length ? H.map(koLinha).join('') : KO.pairs.map(([a, b]) => koLinha({ a, b, ga: '', gb: '', w: -1 }).replace('<b> x </b>', '<b>×</b>')).join(''));
  });
  h += `</div></div></div>`;
  if (f) h += `<div class='acts'><button class='chip' data-ko='ab'>✕ Abandonar mata-mata</button></div>`;
  $('#lg').innerHTML = h + `</div>`; $('#lg').scrollTop = 0;
}
$('#lg').addEventListener('click', e => {
  const b = e.target.closest('[data-ko]'); if (!b || !KO) return;
  const a = b.dataset.ko;
  if (a === 'play' || a === 'live' || a === 'quick') { SFX.click(); koPlay(a) }
  else if (a === 'novo') { SFX.click(); if (Object.keys(lineup).length < 11) { KO = null; $('#lg').classList.remove('open'); render(); return msg('Escalação incompleta', 'Escale 11 titulares para começar outro mata-mata.') } koStart() }
  else if (a === 'sair') { SFX.click(); KO = null; $('#lg').classList.remove('open'); render() }
  else if (a === 'ab') { SFX.click(); if (!koConf) { koConf = true; b.textContent = 'Tem certeza? Toque de novo' } else { KO = null; $('#lg').classList.remove('open'); render() } }
});
const koAtivo = () => KO && KO.alive && KO.champ == null;
$('#lgbtn').onclick = () => {
  SFX.click();
  if (KO) { $('#lg').classList.add('open'); renderKO(); return }
  const n = Object.keys(lineup).length;
  if (n < 11) return msg('Escalação incompleta', `Você precisa de 11 titulares (tem ${n}) para disputar o mata-mata.`);
  koStart();
};
{
  const _lt = loadTeam, _lock = lockUI, _sv = saveTeam;
  loadTeam = function (i) {
    if (koAtivo()) return msg('Mata-mata em andamento', 'Termine ou abandone o mata-mata antes de trocar de time.');
    const t = getSaved()[i]; KO = null; _lt(i);
    if (t && t.crest) draftCrest = t.crest; else draftCrestSync(true);
    renderDraftExtras();
  };
  saveTeam = function () { const r = _sv(); const a = getSaved(); if (a[0] && a[0].name === teamName) { a[0].crest = draftCrest; putSaved(a) } return r };
  lockUI = function () {
    _lock();
    $('#lgret').style.display = koAtivo() ? 'flex' : 'none';
    $('#lgret span').innerHTML = '🏆 <b>Mata-mata em andamento!</b> Ajuste a escalação e volte.';
    $('#backLg').textContent = 'Voltar ao mata-mata';
    $('#lgbtn').textContent = KO ? '🏆 Voltar ao mata-mata' : '🏆 Mata-mata (3 jogos)';
  };
}
// escudo do time do Draft: acompanha as cores do uniforme e a sigla do nome
function renderDraftExtras() { const b = $('#tcrest'); if (b) b.innerHTML = ID.escudoSVG(draftCrest, 'escudo') }
{
  const k1 = $('#k1').oninput, k2 = $('#k2').oninput, sw = $('#sw').onclick, tn = $('#tn').oninput, tr = $('#tnr').onclick;
  $('#k1').oninput = e => { k1(e); draftCrestSync(); renderDraftExtras() };
  $('#k2').oninput = e => { k2(e); draftCrestSync(); renderDraftExtras() };
  $('#sw').onclick = e => { sw(e); draftCrestSync(); renderDraftExtras() };
  $('#tn').oninput = e => { tn(e); draftCrestSync(); renderDraftExtras() };
  $('#tnr').onclick = e => { tr(e); draftCrestSync(); renderDraftExtras() };
  $('#tcrest').onclick = () => { SFX.card(); draftCrestSync(true); renderDraftExtras() };
}

/* =====================================================================
   MODO MANAGER
   ===================================================================== */
const MG_KEY = 'sd27_mgr';
let mgTacSub = 'tatica';
let MG = null, mgTab = 'clube', mgSub = 'comprar', mgPos = 'TODOS', mgST = null, mgConf = 0, mgSel = null, mgMigF = 'curta';
try { const v = JSON.parse(localStorage.getItem(MG_KEY) || 'null'); if (v && (v.v === 1 || v.v === 2) && v.clubs) MG = v } catch (e) { }
function mgSave() { try { localStorage.setItem(MG_KEY, JSON.stringify(MG)) } catch (e) { } }
/* ----- 10.3: cartinhas de treino no Manager -----
   Saíram do Draft e vieram para cá. Ficam num estoque próprio (sd27_treino), como as moedas: não somem ao começar
   uma nova carreira. As cartinhas que estavam no save do Draft são transferidas uma única vez, sem perder nenhuma.
   Uma vitória no Manager vale uma cartinha. No Manager o treino rende menos que no Draft (lá, uma cartinha fazia um
   jogador Bronze subir de nível inteiro) e depende da idade:
     até 20 anos: evolução muito alta · 21 a 26: moderada · 27 a 36: bem menor (nunca zero)
   A fração que sobra fica guardada no jogador (p.trn): um veterano sobe 1 de força a cada duas ou três cartinhas. */
const TR_KEY = 'sd27_treino', TR_BASE = 3;
let mgTrT = 0;
let treino = { v: 1, cartas: [] };
try { const v = JSON.parse(localStorage.getItem(TR_KEY) || 'null'); if (v && Array.isArray(v.cartas)) treino = v } catch (e) { }
const treinoSalva = () => { try { localStorage.setItem(TR_KEY, JSON.stringify(treino)) } catch (e) { } };
const novaCartaTreino = origem => ({ id: 'tr-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7), titulo: 'Treino Físico', icone: '🏋️', origem });
// transferência das cartinhas do Draft (uma vez): tira do save do Draft e põe no estoque do Manager
try {
  const d = JSON.parse(localStorage.getItem('sd27_draft') || 'null');
  if (d && Array.isArray(d.cartas) && d.cartas.length) {
    const vindas = d.cartas.filter(c => c && !c.usada);
    const ja = new Set(treino.cartas.map(c => c.id));
    vindas.forEach(c => { const id = 'dr-' + (c.id || Math.random().toString(36).slice(2)); if (!ja.has(id)) treino.cartas.push({ id, titulo: 'Treino Físico', icone: '🏋️', origem: 'draft' }) });
    treino.migrou = (treino.migrou || 0) + vindas.length;
    treinoSalva();
    d.cartas = []; localStorage.setItem('sd27_draft', JSON.stringify(d));
  }
} catch (e) { }
// eficácia pela idade: proporcional, contínua dentro de cada faixa
function fatorIdade(i) {
  if (i <= 16) return 1.15;
  if (i <= 20) return 1.15 - (i - 16) * .0375;        // 16 → 1,15 · 20 → 1,0
  if (i <= 26) return .62 - (i - 21) * .03;           // 21 → 0,62 · 26 → 0,47
  if (i <= 36) return .27 - (i - 27) * .015;          // 27 → 0,27 · 36 → 0,135
  return .12;
}
// quanto uma cartinha rende (em pontos de força), já com o teto: perto do máximo rende menos
function ganhoTreino(p) { return TR_BASE * fatorIdade(p.idade) * Math.max(.25, Math.min(1, (95 - p.ovr) / 25)) }
const fx1 = v => v.toFixed(1).replace('.', ',');
function aplicaTreinoMG(p) {
  if (!treino.cartas.length) return { ok: false, motivo: 'Você não tem cartinhas de treino.' };
  if (p.ovr >= 94) return { ok: false, motivo: `${p.nome} já está no nível máximo (94).` };
  const g = ganhoTreino(p);
  treino.cartas.shift();
  p.trn = (p.trn || 0) + g;
  const sobe = Math.floor(p.trn); p.trn = Math.round((p.trn - sobe) * 100) / 100;
  const antes = p.ovr; p.ovr = Math.min(94, p.ovr + sobe);
  treinoSalva(); mgSave();
  return { ok: true, g, antes, depois: p.ovr, resto: p.trn };
}
function mgTelaTreino(aviso) {
  const u = mgUser(), n = treino.cartas.length, ord = { GOL: 0, DEF: 1, MEI: 2, ATA: 3 };
  const lista = u.squad.map(mgPl).filter(Boolean).sort((a, b) => a.idade - b.idade || ord[a.pos] - ord[b.pos]).map(p => {
    const g = ganhoTreino(p), max = p.ovr >= 94;
    return `<button class='item2 pickb' data-ma='treino' data-p='${p.id}' ${n && !max ? '' : 'disabled style="opacity:.5"'}><span class='mgfc'>${face({ fid: p.fid }, u.kit)}</span><span class='nm'><b>${esc(p.nome)}</b><small>${p.pos} · ${p.idade} anos · força ${p.ovr}${p.trn ? ` · treino acumulado ${fx1(p.trn)}` : ''}</small></span><span class='mgtr-g ${g < 1 ? 'baixo' : ''}'>${max ? 'máx' : '+' + fx1(g)}</span></button>`;
  }).join('');
  $('#sheet').innerHTML = `<h2>🏋️ Treino (${n}) <button class='chip' id='x'>Fechar</button></h2>${aviso || ''}
   <p class='mgtr-info'>Cada vitória no Manager vale uma cartinha. O treino rende pela idade: <b>até 20 anos, muito</b>; <b>21 a 26, moderado</b>; <b>27 a 36, bem menos</b>. O número verde é quanto a cartinha soma na força (a fração fica guardada para a próxima).</p>
   ${n ? '' : `<p class='lbl' style='margin:0 0 8px'>Você não tem cartinhas agora. Vença uma partida para ganhar uma.</p>`}${lista}`;
  $('#modal').classList.add('open');
}
const mgUser = () => MG.clubs[MG.user];
const mgClub = id => MG.clubs[id];
const mgPl = id => MG.pl[id];
const estr = o => Math.max(1, Math.min(5.9, (o - 40) / 10));
const tierO = o => o < 60 ? 1 : o < 70 ? 2 : o < 78 ? 3 : o < 85 ? 4 : 5;
function valor(p) {
  const f = p.idade <= 21 ? 1.4 : p.idade <= 24 ? 1.2 : p.idade <= 28 ? 1 : p.idade <= 31 ? .75 : .5;
  return Math.max(.1, R2(.08 * Math.exp((p.ovr - 50) / 7) * f));
}
const MIN_POS = { GOL: 2, DEF: 5, MEI: 5, ATA: 3 }, MAX_ELENCO = 30, MIN_ELENCO = 23;   // 12.0: 11 titulares + 9 no banco + 3 não relacionados
const MG_TACS = {
  linha: [['Baixa', -6], ['Média', 0], ['Alta', 6]],
  press: [['Baixa', .85], ['Normal', 1], ['Alta', 1.2]],
  passe: [['Curtos', .85], ['Mistos', 1], ['Longos', 1.3]],
  chute: [['De perto', -4], ['Normal', 0], ['De longe', 5]]
};
function mgTacX(t) { return { push: MG_TACS.linha[t.linha][1], press: MG_TACS.press[t.press][1], passFwd: MG_TACS.passe[t.passe][1], shootR: MG_TACS.chute[t.chute][1] } }
let mgNames = null;
function mgNome() {
  if (!mgNames) mgNames = new Set(Object.values(MG ? MG.pl : {}).map(p => p.nome));
  let n, t = 0; do { n = pick(FN) + ' ' + pick(LN); t++ } while (mgNames.has(n) && t < 400);
  if (mgNames.has(n)) { const b = n; let k = 2; while (mgNames.has(n)) n = b + ' ' + (k++) }
  mgNames.add(n); return n;
}
function mgNovoJog(W, pos, base, clube, idade) {
  const id = W.nid++;
  const p = { id, nome: mgNome(), pos, ovr: Math.max(42, Math.min(92, Math.round(base + (Math.random() + Math.random() - 1) * 8))), idade: idade || rint(18, 34), clube, fid: Math.random() * 1e6 | 0, g: 0, j: 0 };
  W.pl[id] = p; return p;
}
const ELENCO_POS = ['GOL', 'GOL', 'DEF', 'DEF', 'DEF', 'DEF', 'DEF', 'DEF', 'MEI', 'MEI', 'MEI', 'MEI', 'MEI', 'MEI', 'ATA', 'ATA', 'ATA', 'ATA'];
function mgElenco(W, c, base) { ELENCO_POS.forEach((pos, i) => { const p = mgNovoJog(W, pos, base + (i % 2 ? -3 : 2), c.id); c.squad.push(p.id) }) }
// turno e returno pelo método do círculo
function mgTabelaJogos(n) {
  const idx = shuf([...Array(n).keys()]), R = [];
  for (let r = 0; r < n - 1; r++) { const rd = []; for (let i = 0; i < n / 2; i++) { const a = idx[i], b = idx[n - 1 - i]; rd.push(r % 2 ? [b, a] : [a, b]) } R.push(rd); idx.splice(1, 0, idx.pop()) }
  return R.concat(R.map(rd => rd.map(([a, b]) => [b, a])));
}
function mgTabelaZero() { const t = {}; MG.clubs.forEach(c => t[c.id] = { p: 0, j: 0, v: 0, e: 0, d: 0, gf: 0, ga: 0 }); return t }
// 12.0: o clube do usuário nasce na 4ª divisão inglesa, dentro do mundo inteiro (dados/mundo.json)
function mgCriarMundo(u, fmt) {
  mgNames = new Set();
  const W = mdNovoMundo(fmt); MG = W;
  const c = { id: W.clubs.length, did: null, name: u.name, sigla: u.crest.sig, cidade: '', crest: u.crest, pal: u.pal, kit: u.kit, cash: 10, form: '4-3-3', squad: null, base: 49, lg: null, meu: true };
  W.clubs.push(c); W.user = c.id;
  mdGaranteElenco(c);
  mdInsere(c, 'ENG4');
  W.livres = []; for (let i = 0; i < 12; i++) W.livres.push(mgNovoJog(W, pick(['GOL', 'DEF', 'DEF', 'MEI', 'MEI', 'ATA', 'ATA']), 52, null, rint(19, 33)).id);
  mdMontaTemporada();
  mgAutoEscalar(); mdMelhorBanco();
  mgNews(`🏟️ Nasce o ${u.name}! Começa na ${MD.liga('ENG4').nome}. Suba de divisão até a elite e conquiste o mundo.`);
  mdAvanca();
  mgSave();
}
function mgNews(t) { MG.news.unshift({ t, s: MG.season, r: MG.round }); if (MG.news.length > 60) MG.news.length = 60 }
// melhor time possível na formação (posição certa primeiro, depois o de maior força)
function mgMelhorXI(c, formacao) {
  const sl = slots(formacao || c.form), pool = c.squad.map(mgPl).filter(Boolean).sort((a, b) => b.ovr - a.ovr), usado = new Set(), out = {};
  sl.forEach(s => { const p = pool.find(q => !usado.has(q.id) && q.pos === s.role); if (p) { out[s.k] = p.id; usado.add(p.id) } });
  sl.forEach(s => { if (out[s.k] != null) return; const p = pool.filter(q => !usado.has(q.id) && (q.pos === 'GOL') === (s.role === 'GOL')).sort((a, b) => (b.ovr - posPen(b.pos, s.role) * 8) - (a.ovr - posPen(a.pos, s.role) * 8))[0] || pool.find(q => !usado.has(q.id)); if (p) { out[s.k] = p.id; usado.add(p.id) } });
  return out;
}
function mgAutoEscalar() { MG.lineup = mgMelhorXI(mgUser(), MG.form) }
// tira do time quem saiu do clube e completa as vagas
function mgConsertaXI() {
  const u = mgUser(), sq = new Set(u.squad), sl = slots(MG.form), keys = new Set(sl.map(s => s.k));
  Object.keys(MG.lineup).forEach(k => { if (!keys.has(k) || !sq.has(MG.lineup[k])) delete MG.lineup[k] });
  const usado = new Set(Object.values(MG.lineup));
  sl.forEach(s => {
    if (MG.lineup[s.k] != null) return;
    const p = u.squad.map(mgPl).filter(q => !usado.has(q.id)).sort((a, b) => (b.ovr - posPen(b.pos, s.role) * 8) - (a.ovr - posPen(a.pos, s.role) * 8))[0];
    if (p) { MG.lineup[s.k] = p.id; usado.add(p.id) }
  });
}
const ovrEf = (p, role) => p.ovr - posPen(p.pos, role) * 8;
function mgForca(c, xi, formacao) {
  const sl = slots(formacao || c.form), x = xi || mgMelhorXI(c, formacao);
  const v = sl.map(s => x[s.k] != null ? estr(ovrEf(mgPl(x[s.k]), s.role)) : 1);
  return avgOf(v);
}
function mgTimeJogo(c, xi, formacao) {
  const f = formacao || c.form, x = xi || mgMelhorXI(c, f);
  return slots(f).map(s => { const p = mgPl(x[s.k]); return p ? { id: 1e6 + p.id, mid: p.id, name: p.nome, s: estr(ovrEf(p, s.role)), fid: p.fid } : { id: 9e6, name: 'Reserva', s: 1 } });
}
function mgTabela() { return mdTabela() }
function mgArt(clubId, nome, n) {
  const c = mgClub(clubId), p = c.squad.map(mgPl).find(q => q && q.nome === nome);
  if (!p) return; p.g = (p.g || 0) + (n || 1); MG.art[p.id] = (MG.art[p.id] || 0) + (n || 1);
}
function mgArtSorteia(c, gols) {
  const xi = mgTimeJogo(c), w = xi.map((p, i) => i === 0 ? 0 : ({ DEF: 1, MEI: 2, ATA: 4 }[mgPl(p.mid) ? mgPl(p.mid).pos : 'MEI'] || 1) * p.s), tot = w.reduce((a, b) => a + b, 0) || 1;
  for (let g = 0; g < gols; g++) { let r = Math.random() * tot; for (let i = 0; i < xi.length; i++) { r -= w[i]; if (r <= 0) { if (xi[i].mid != null) mgArt(c.id, xi[i].name); break } } }
}
function mgAplica(a, b, ga, gb) {
  const A = MG.table[a], B = MG.table[b]; A.j++; B.j++; A.gf += ga; A.ga += gb; B.gf += gb; B.ga += ga;
  if (ga > gb) { A.v++; A.p += 3; B.d++ } else if (ga < gb) { B.v++; B.p += 3; A.d++ } else { A.e++; B.e++; A.p++; B.p++ }
}
function mgSimJogo(a, b) {
  const A = mgClub(a), B = mgClub(b), d = mgForca(A) + .15 - mgForca(B);
  const ga = poisson(Math.max(.3, 1.35 + d * .6)), gb = poisson(Math.max(.3, 1.35 - d * .6));
  mgAplica(a, b, ga, gb); mgArtSorteia(A, ga); mgArtSorteia(B, gb);
  return [a, b, ga, gb];
}
function mgFixture() {
  if (!MG || MG.done || MG.v !== 2) return null;
  return mdJogoDoUser(MG.cal[MG.ci]);
}
/* ----- mercado ----- */
const mgContaPos = (c, pos) => c.squad.filter(id => mgPl(id) && mgPl(id).pos === pos).length;
const podeSair = (c, p) => c.squad.length > MIN_ELENCO && mgContaPos(c, p.pos) > MIN_POS[p.pos];
function mgPedido(p) {
  if (p.clube == null) return R2(valor(p) * .5);
  const c = mgClub(p.clube), top = c.squad.map(mgPl).sort((a, b) => b.ovr - a.ovr).slice(0, 3).some(q => q.id === p.id);
  return R2(valor(p) * (1.15 + (top ? .35 : 0)));
}
function mgTransfere(p, para, preco) {
  const de = p.clube == null ? null : mgClub(p.clube);
  if (de) { de.squad = de.squad.filter(i => i !== p.id); de.cash = R2(de.cash + preco) } else MG.livres = MG.livres.filter(i => i !== p.id);
  const c = mgClub(para); c.squad.push(p.id); c.cash = R2(c.cash - preco); p.clube = para;
  if (MG.oferta && MG.oferta.pid === p.id) MG.oferta = null;
  const lu = MG.v === 2 ? mdUserLg() : null;
  if (!lu || para === MG.user || (de && de.id === MG.user) || c.lg === lu || (de && de.lg === lu)) mgNews(`💸 ${c.name} contrata ${p.nome} (${p.pos}, ${p.ovr}) ${de ? 'do ' + de.name : 'sem clube'} por ${din(preco)}.`);
}
function mgIAMercado() {
  const ias = MG.clubs.filter(c => c.id !== MG.user && c.squad && c.lg);
  const n = (Math.random() < .55 ? 1 : Math.random() < .3 ? 2 : 0) + (ias.length > 30 ? rint(0, 2) : 0);
  for (let k = 0; k < n; k++) {
    const buyer = pick(ias); if (buyer.squad.length >= MAX_ELENCO || buyer.cash < 2) continue;
    const xi = mgMelhorXI(buyer), roles = {};
    slots(buyer.form).forEach(s => { const p = mgPl(xi[s.k]); if (!p) return; (roles[s.role] = roles[s.role] || []).push(p.ovr) });
    const need = Object.entries(roles).sort((a, b) => avgOf(a[1]) - avgOf(b[1]))[0]; if (!need) continue;
    const pos = need[0], worst = Math.min(...need[1]);
    const alvos = Object.values(MG.pl).filter(p => p.pos === pos && p.ovr > worst + 2 && p.clube !== buyer.id && p.clube !== MG.user && (p.clube == null || podeSair(mgClub(p.clube), p))).map(p => ({ p, preco: R2(mgPedido(p) * (p.clube == null ? 1 : .95)) })).filter(x => x.preco <= buyer.cash * .8).sort((a, b) => b.p.ovr - a.p.ovr);
    if (alvos.length) { const x = alvos[Math.min(alvos.length - 1, rint(0, 2))]; mgTransfere(x.p, buyer.id, x.preco) }
  }
  // de vez em quando chega proposta por um jogador seu
  if (!MG.oferta && Math.random() < .22) {
    const u = mgUser(), cand = u.squad.map(mgPl).filter(p => podeSair(u, p)).sort((a, b) => b.ovr - a.ovr).slice(0, 7);
    if (cand.length) {
      const p = pick(cand), v = R2(valor(p) * (1.05 + Math.random() * .35)), cl = ias.filter(c => c.cash >= v && c.squad.length < MAX_ELENCO && Math.abs(c.base - p.ovr) < 12);
      if (cl.length) { const c = pick(cl); MG.oferta = { pid: p.id, cid: c.id, v }; mgNews(`📨 O ${c.name} fez uma proposta de ${din(v)} por ${p.nome}.`) }
    }
  }
}
/* ----- rodada e temporada (12.0: calendário do mundo, em mundo.js) ----- */
function mgFechaRodada(meu) { mdFechaEvento(meu); mdAvanca(); mgSave() }
const PREMIO = [15, 11, 9, 7.5, 6, 5, 4, 3.5, 3, 2.5];
function mgFimTemporada() { mdFimTemporada() }
function mgNovaTemporada(clube) { mdNovaTemporada(clube); mgSave() }
/* ----- partida do Manager usando as telas de partida que já existem ----- */
function mgGuarda() { mgST = { lineup, bench, form, kit, teamName, tactic, pend, sel, cur } }
function mgDevolve() { if (!mgST) return; ({ lineup, bench, form, kit, teamName, tactic, pend, sel, cur } = mgST); mgST = null; tacExtra = null }
function mgCarregaNoCampo() {
  const u = mgUser();
  mgGuarda();
  lineup = {}; bench = {}; pend = {}; sel = null;
  form = MG.form; kit = { ...u.kit }; teamName = u.name; tactic = MG.tac.st; tacExtra = mgTacX(MG.tac);
  const fn = MG.func || {};
  const mk = p => { const q = { id: P.length, fid: p.fid, mid: p.id, name: p.nome, role: p.pos, s: estr(p.ovr), stam: 100, jogosFora: 0, tier: 'PRETO', xpTreino: 0, cap: fn.cap === p.id || undefined, batFal: fn.fal === p.id || undefined, batPen: fn.pen === p.id || undefined }; P.push(q); return q.id };
  slots(MG.form).forEach(s => { const p = mgPl(MG.lineup[s.k]); if (p) lineup[s.k] = mk(p) });
  const no = new Set(Object.values(MG.lineup));
  // 12.0: o banco é o que o usuário escolheu (9 jogadores)
  if (MG.v === 2) { mdConsertaBanco(); MG.banco.forEach((id, i) => { const p = mgPl(id); if (p && !no.has(id)) bench['B' + i] = mk(p) }) }
  else u.squad.map(mgPl).filter(p => !no.has(p.id)).sort((a, b) => b.ovr - a.ovr).slice(0, 9).forEach((p, i) => { bench['B' + i] = mk(p) });
}
function mgPlay(mode) {
  const f = mgFixture(); if (!f) return;
  mgConsertaXI();
  if (Object.keys(MG.lineup).length < 11) return msg('Elenco curto', 'Você precisa de pelo menos 11 jogadores para entrar em campo.');
  const o = mgClub(f.oi);
  mgCarregaNoCampo();
  const ps = mgTimeJogo(o);
  opp = { name: o.name, crest: o.crest, kit: kitPartida(o.kit, kit), form: o.form, players: ps, avg: avgOf(ps.map(p => p.s)) + (f.casa || f.neutro ? 0 : .15), res: null, cid: o.id };
  // copa no mata-mata: empate vai para os pênaltis (o motor já faz isso quando kind não é 'league')
  lgCtx = { kind: f.ko ? 'copa' : 'league', mgr: true, label: f.label + (f.neutro ? ' · campo neutro' : f.casa ? ' · em casa' : ' · fora'), oi: f.oi };
  if (mode === 'live') showLive();
  else if (mode === 'play') showPlay();
  else { SFX.whistle(); const u = new Set(); play(u); opp.res.usedIds = [...u]; if (opp.res.gm > opp.res.go) SFX.goal(true); else SFX.whistleEnd(); lgQuick() }
}
// 12.1: processamento separado da tela (a simulação pelo calendário usa só esta parte)
function mgProcessa(r, oi, f) {
  const pen = r.pen, u = mgUser();
  const won = r.gm > r.go || (r.gm === r.go && !!pen && pen.w === 1);
  const comp = f.comp === 'L' ? 'Manager' : f.comp === 'M' ? DADOS.mundial.nome : MD.copa(f.copa).curto;
  registrarJogoTecnico(r, won, pen, mgClub(oi).name, comp);
  const art = f.comp === 'L' ? MG.ligas[mdUserLg()].art : f.copa ? MG.copas[f.copa].art : null;
  (r.ev || []).forEach(e => { const c = mgClub(e.me ? MG.user : oi), p = c.squad && c.squad.map(mgPl).find(q => q && q.nome === e.n); if (p) mdGol(p, art) });
  const [a, b] = f.casa ? [MG.user, oi] : [oi, MG.user], [ga, gb] = f.casa ? [r.gm, r.go] : [r.go, r.gm];
  const x = [a, b, ga, gb, pen ? (f.casa ? [pen.me, pen.op] : [pen.op, pen.me]) : null];
  if (f.copa) x.copa = f.copa; if (f.mundial) x.mundial = true;
  // 11.1: vitória em campo no nível Difícil (+25%) ou Astro mundial (+50%) dá prêmio maior
  const premio = won ? R2(.3 * multNivel(r.nv)) : 0; u.cash = R2(u.cash + premio);
  if (won) { treino.cartas.push(novaCartaTreino('manager')); treinoSalva() }
  u.squad.forEach(id => { if (Object.values(MG.lineup).includes(id)) mgPl(id).j++ });
  mdJogou(mgClub(oi));
  const caixa = u.cash, lu = mdUserLg();
  mdFechaEvento(x); mdAvanca(); mgSave();
  const entrou = R2(u.cash - caixa);
  const res = r.gm > r.go ? '🏆 Vitória' : r.gm < r.go ? '😕 Derrota' : pen ? (pen.w ? `🏆 Vitória nos pênaltis (${pen.me}–${pen.op})` : `😕 Derrota nos pênaltis (${pen.me}–${pen.op})`) : '🤝 Empate';
  const ln = [`${res} · ${r.gm} x ${r.go}`, `💰 ${f.comp === 'L' ? 'Receita da rodada' : 'Prêmio da copa'}: +${din(Math.max(0, entrou))}${premio ? ` · prêmio por vitória: +${din(premio)}` : ''}`];
  if (won) ln.push(`🏋️ Você ganhou uma cartinha de treino (agora tem ${treino.cartas.length}). Use em Elenco → Treino.`);
  if (f.copa && !won && (f.ko || MG.copas[f.copa].fora.includes(MG.user))) ln.push(`❌ Fim da linha na ${esc(MD.copa(f.copa).nome)}.`);
  if (MG.oferta) ln.push(`📨 Proposta recebida por ${esc(mgPl(MG.oferta.pid).nome)}. Veja no Clube.`);
  if (MG.done) ln.push(`🏁 Fim da temporada! Veja o resumo na aba Liga.`);
  const camp = mdConquistasHTML();
  return { ln, camp, won };
}
function mgAfterMatch() {
  const r = opp.res, oi = lgCtx.oi, f = mgFixture();
  const x = mgProcessa(r, oi, f);
  mgDevolve(); lgCtx = null; close(); mgTab = 'liga'; mgRender();
  SFX.coin();
  if (x.camp) SFX.goal(true);
  msg(x.camp ? '🏆 Campeão!' : 'Pós-jogo', x.camp + x.ln.join('<br>'));
}
{
  const _am = lgAfterMatch;
  lgAfterMatch = function () {
    if (lgCtx && lgCtx.mgr) return mgAfterMatch();
    if (lgCtx && lgCtx.kind === 'ko') return koAfterMatch();
    return _am();
  };
  const _rl = renderLeague;
  // "voltar" no modo jogável antes de começar a partida
  renderLeague = function () {
    if (MODO === 'manager' && MG) { mgDevolve(); return mgRender() }
    if (KO && !league) return renderKO();
    return _rl();
  };
}

/* ----- telas do Manager ----- */
const mgCrest = (c, cls) => ID.escudoSVG(c.crest, 'escudo ' + (cls || 'mini'));
function mgHeader() {
  const u = mgUser(), f = mgFixture();
  const tabs = [['clube', '🏟️ Clube'], ['elenco', '📋 Elenco'], ['taticas', '🧠 Táticas'], ['mercado', '💸 Transferências'], ['liga', '🏆 Liga'], ['torneios', '🌟 Torneios'], ['calendario', '📅 Calendário']];
  const lg = MD.liga(mdUserLg());
  return `<div class='mgtop'><button class='icbtn' data-a='home' title='Tela inicial'>🏠</button><div class='mgid'>${mgCrest(u, 'mgcrest')}<div><b>${esc(u.name)}</b><small>Temporada ${MG.season} · ${esc(lg.curto)}${MG.done ? ' · encerrada' : ''} · ${din(u.cash)}</small></div></div>${admin ? `<button class='icbtn' data-md='admin' title='Teste do mundo'>🛠️</button>` : ''}${f ? `<button class='chip on mgnext' data-a='irliga'>⚽ Próximo jogo</button>` : ''}</div>
  <div class='tac mgtabs'>${tabs.map(([k, t]) => `<button class='chip ${mgTab === k ? 'on' : ''}' data-a='tab' data-v='${k}'>${t}</button>`).join('')}</div>`;
}
function mgRender() {
  if (!MG) return mgWizard();
  if (MG.v !== 2) return mgTelaMigra();
  if (!DADOS) return msg('Carregando', 'Os dados do mundo ainda estão carregando. Tente de novo em um instante.');
  const M = $('#mgr'); M.classList.add('open');
  let h = `<div class='lgw'>` + mgHeader();
  h += ({ clube: mgTelaClube, elenco: mgTelaElenco, taticas: mgTelaTaticas, mercado: mgTelaMercado, liga: mgTelaLiga, torneios: () => mdTorneiosHTML('a'), copas: () => mdTorneiosHTML('a'), mundo: () => mdTorneiosHTML('a'), calendario: mdCalTela }[mgTab] || mgTelaClube)();
  const sc = M.dataset.tab === mgTab ? M.scrollTop : 0;
  M.innerHTML = h + `</div>`; M.dataset.tab = mgTab; M.scrollTop = sc;
}
function mgTelaClube() {
  const u = mgUser(), tb = mgTabela(), pos = tb.findIndex(r => r.c.id === MG.user) + 1, f = mgFixture(), of = MG.oferta;
  const sw = c => `<i class='sw2' style='background:${c}'></i>`;
  let h = `<div class='lgcols'><div class='lgc'><div class='card2'><div class='mgclube'>${mgCrest(u, 'bigcrest')}<div><div class='pnome'>${esc(u.name)}</div><div class='lbl' style='text-align:left'>${u.squad.length} jogadores · força ${mgForca(u, MG.lineup, MG.form).toFixed(1)} ★</div>
   <div class='mgpal'>${sw(u.pal.p)}${sw(u.pal.s)}${sw(u.pal.a)}<span class='mgkit'>${jersey(u.kit)}</span></div></div></div>
   <div class='lbl' style='text-align:left;margin:6px 0 0'>${esc(MD.liga(u.lg).nome)}</div>
   <div class='ptiles mgtiles'><div class='ptile'><b>${pos}º</b><small>na liga</small></div><div class='ptile'><b>${din(u.cash)}</b><small>em caixa</small></div><div class='ptile'><b>${MG.rep}</b><small>reputação</small></div><div class='ptile'><b>${MG.season}</b><small>temporada</small></div></div>
   <div class='acts' style='margin-top:8px'><button class='chip' data-a='uniforme'>👕 Uniforme</button><button class='chip' data-a='reset'>${mgConf ? 'Toque de novo para apagar' : '🗑️ Nova carreira'}</button></div></div>`;
  if (of) { const p = mgPl(of.pid), c = mgClub(of.cid); h += `<div class='card2 mgof'><div class='lbl' style='margin:0 0 6px;text-align:left'>📨 Proposta recebida</div><div class='item2' style='margin:0'>${mgCrest(c)}<span class='nm'><b>${esc(c.name)}</b><small>quer ${esc(p.nome)} (${p.pos}, ${p.ovr}) por <b>${din(of.v)}</b> · valor ${din(valor(p))}</small></span></div><div class='acts' style='margin-top:6px'><button class='chip on' data-a='ofsim'>✔ Aceitar</button><button class='chip' data-a='ofnao'>✕ Recusar</button></div></div>` }
  if (f) { const o = mgClub(f.oi); h += `<div class='card2'><div class='lbl' style='margin:0 0 6px'>Próximo jogo · ${f.label}${f.casa ? ' · em casa' : ' · fora'}</div><div class='vs'><div class='tm'>${mgCrest(u, 'vsb')}<b>${esc(u.name)}</b></div><div class='vsx'>VS</div><div class='tm'>${mgCrest(o, 'vsb')}<b>${esc(o.name)}</b><span>${mgForca(o).toFixed(1)} ★</span></div></div><button class='chip on' data-a='irliga' style='width:100%'>⚽ Ir para o jogo</button></div>` }
  h += `<div class='card2'><div class='lbl' style='margin:0 0 6px'>🏆 Sala de troféus</div>${mdTrofeusHTML(MG.trofeus)}</div>`;
  if (MG.hist && MG.hist.length) h += `<div class='card2'><div class='lbl' style='margin:0 0 6px'>📜 Histórico</div><div class='tw'><table class='lt'><tr><th>Temp.</th><th style='text-align:left'>Divisão</th><th>Pos.</th><th style='text-align:left'>Copas</th></tr>${MG.hist.map(x => `<tr><td>${x.s}</td><td class='tn'>${esc(MD.liga(x.lg).curto)}${x.sobe ? ' ⬆️' : ''}${x.cai ? ' ⬇️' : ''}</td><td>${x.pos}º${x.camp ? ' 🏆' : ''}</td><td class='tn'>${x.copas.map(c => esc(MD.copa(c.id).curto) + ': ' + c.r).join(' · ') || '–'}</td></tr>`).join('')}</table></div></div>`;
  h += `</div><div class='lgc'><div class='card2'><div class='lbl' style='margin:0 0 6px'>📰 Notícias</div>${MG.news.slice(0, 12).map(n => `<div class='ev'><small style='color:var(--mut)'>T${n.s} · R${n.r}</small> ${esc(n.t)}</div>`).join('')}</div></div></div>`;
  return h;
}
function mgCartaHTML(p, k, role, extra) {
  const u = mgUser(), pen = role ? posPen(p.pos, role) : 0;
  const fn = MG.func || {}, tag = [fn.cap === p.id ? '©' : '', fn.fal === p.id ? 'F' : '', fn.pen === p.id ? 'P' : ''].filter(Boolean).join(' ');
  return `<div class='pc t${tierO(p.ovr)}' data-mk='${k}' data-r='${role || ''}'>${tag ? `<span class='mgftag'>${tag}</span>` : ''}${pen ? `<span class='pen'>−${pen * 8}</span>` : ''}<span class='r'>${p.pos}${pen ? ' ➜ ' + role : ''}</span><span class='ic'>${face({ fid: p.fid }, u.kit)}</span><span class='n' title='${esc(p.nome)}'>${esc(nomeCarta(p.nome))}</span><span class='st ovr'>${pen ? ovrEf(p, role) : p.ovr}</span>${extra || ''}</div>`;
}
// 12.0: igual ao Draft: campo com as cartas, banco de 9 embaixo (escolhido por você) e, abaixo, os não relacionados.
// Toque num jogador e depois em outro (ou numa vaga) para trocar os dois de lugar.
function mgTelaElenco() {
  mgConsertaXI(); mdConsertaBanco();
  const u = mgUser(), sl = slots(MG.form), rows = {};
  sl.forEach(s => (rows[s.row] = rows[s.row] || []).push(s));
  const sel = k => mgSel === k ? ' sel' : '';
  const pitch = Object.keys(rows).map(Number).sort((a, b) => b - a).map(r => `<div class='row'>${rows[r].map(s => { const p = mgPl(MG.lineup[s.k]); return p ? mgCartaHTML(p, s.k, s.role).replace("<div class='pc", "<div class='pc" + sel(s.k)) : `<div class='slot${sel(s.k)}' data-mk='${s.k}' data-r='${s.role}'><b>+</b>${s.role}</div>` }).join('')}</div>`).join('');
  const banco = Array.from({ length: 9 }, (_, i) => { const p = mgPl(MG.banco[i]); return p ? mgCartaHTML(p, 'B' + i, null).replace("<div class='pc", "<div class='pc" + sel('B' + i)) : `<div class='slot${sel('B' + i)}' data-mk='B${i}' data-r=''><b>+</b>Banco</div>` }).join('');
  const usado = new Set([...Object.values(MG.lineup), ...MG.banco]), ord = { GOL: 0, DEF: 1, MEI: 2, ATA: 3 };
  const nr = u.squad.map(mgPl).filter(p => p && !usado.has(p.id)).sort((a, b) => ord[a.pos] - ord[b.pos] || b.ovr - a.ovr);
  const lista = nr.map(p => `<div class='item2 mgrow mgnr${sel('N' + p.id)}' data-mk='N${p.id}'><span class='mgfc'>${face({ fid: p.fid }, u.kit)}</span><span class='nm'><b>${esc(p.nome)}</b><small>${p.pos} · ${p.idade} anos · ${din(valor(p))}${p.g ? ' · ⚽ ' + p.g : ''}</small></span><span class='mgov t${tierO(p.ovr)}'>${p.ovr}</span></div>`).join('');
  const dica = mgSel ? `<div class='mgdica'>Agora toque em quem vai trocar de lugar com ele. <button class='chip' data-a='selx'>Cancelar</button></div>` : `<div class='mgdica'>Toque em dois jogadores para trocar de lugar (campo, banco ou não relacionados).</div>`;
  return `<div class='lgcols'><div class='lgc'><div class='card2'><div class='lbl' style='margin:0 0 6px'>Formação ${MG.form} · elenco ${u.squad.length}/${MAX_ELENCO}</div><div class='pitch mgpitch'>${pitch}</div>
   <div class='bhead'><span>🪑 Banco de reservas</span><span>${MG.banco.length}/9</span></div><div class='bench mgbench'>${banco}</div>${dica}
   <div class='acts' style='margin-top:8px;flex-wrap:wrap'><button class='chip on' data-a='auto'>⭐ Escalar os melhores</button><button class='chip' data-a='tab' data-v='taticas'>🧠 Formação e tática</button><button class='chip ${treino.cartas.length ? 'on' : ''}' data-a='treino'>🏋️ Treino (${treino.cartas.length})</button></div></div></div>
   <div class='lgc'><div class='card2'><div class='lbl' style='margin:0 0 6px'>🚫 Não relacionados (${nr.length}) · ficam fora do jogo</div>${lista || `<div class='ev'>Todo o elenco está relacionado.</div>`}</div></div></div>`;
}
// troca dois lugares: posição do campo (G, D1...), banco (B0..B8) ou não relacionado (N + id)
function mgIdEm(k) { return k[0] === 'N' ? +k.slice(1) : k[0] === 'B' && /^B\d$/.test(k) ? MG.banco[+k[1]] : MG.lineup[k] }
function mgPoeEm(k, id) {
  if (k[0] === 'N') return;
  if (/^B\d$/.test(k)) { MG.banco[+k[1]] = id; return }
  if (id == null) delete MG.lineup[k]; else MG.lineup[k] = id;
}
function mgTroca(k1, k2) {
  const a = mgIdEm(k1), b = mgIdEm(k2);
  if (a == null && b == null) return;
  mgPoeEm(k1, b); mgPoeEm(k2, a);
  MG.banco = MG.banco.filter(x => x != null);
}
function mgEscolhe(k, role) {
  const u = mgUser(), atual = MG.lineup[k];
  const ps = u.squad.map(mgPl).sort((a, b) => ovrEf(b, role) - ovrEf(a, role));
  const slotDe = id => Object.keys(MG.lineup).find(kk => MG.lineup[kk] === id);
  $('#sheet').innerHTML = `<h2>${ROLE[role]} <button class='chip' id='x'>Fechar</button></h2>` + ps.map(p => { const pen = posPen(p.pos, role), em = slotDe(p.id); return `<button class='item2 pickb' data-ma='pos' data-k='${k}' data-p='${p.id}' ${p.id === atual ? 'disabled style="opacity:.5"' : ''}><span class='mgfc'>${face({ fid: p.fid }, u.kit)}</span><span class='nm'><b>${esc(p.nome)}</b><small>${p.pos}${pen ? ` · fora de posição (−${pen * 8})` : ''}${em ? ' · já é titular' : ' · reserva'}</small></span><span class='mgov t${tierO(ovrEf(p, role))}'>${ovrEf(p, role)}</span></button>` }).join('');
  $('#modal').classList.add('open');
}
// 12.2: Táticas tem duas abas: Tática e Funções (capitão, batedor de faltas e de pênaltis)
const MG_FUNC = [['cap', '©️ Capitão', 'Usa a braçadeira. Se ele não começar jogando, ela passa para o mais forte em campo.'], ['fal', '🎯 Batedor de faltas', 'Cobra as faltas perigosas, perto da área (as de longe sai quem está mais perto).'], ['pen', '⚽ Batedor de pênaltis', 'Cobra os pênaltis no jogo e é o primeiro na disputa de pênaltis.']];
function mgFunc(k) { const f = MG.func || {}, id = f[k]; return id != null && mgUser().squad.includes(id) ? mgPl(id) : null }
function mgTelaFuncoes() {
  const u = mgUser();
  return `<div class='card2'>${MG_FUNC.map(([k, t, d]) => { const p = mgFunc(k); return `<div class='item2 mgfunc' data-a='func' data-v='${k}'><span class='mgfc'>${p ? face({ fid: p.fid }, u.kit) : '🤖'}</span><span class='nm'><b>${t}</b><small>${p ? `${esc(p.nome)} · ${p.pos} · ${p.ovr}` : 'Automático (o jogo escolhe)'}</small><small style='color:var(--mut)'>${d}</small></span><button class='chip on' data-a='func' data-v='${k}'>Escolher</button></div>` }).join('')}
   <div class='lbl' style='margin-top:8px'>As funções valem quando o jogador está em campo. Sem escolha (ou fora do jogo), o jogo escolhe o melhor perto da bola.</div></div>`;
}
function mgEscolheFunc(k) {
  const u = mgUser(), xi = new Set(Object.values(MG.lineup)), at = (MG.func || {})[k];
  const nota = p => k === 'cap' ? p.ovr + (p.idade >= 28 ? 3 : 0) : p.ovr + (p.pos === 'ATA' ? 3 : p.pos === 'MEI' ? 2 : p.pos === 'GOL' ? -30 : 0);
  const ps = u.squad.map(mgPl).filter(Boolean).sort((a, b) => (xi.has(b.id) - xi.has(a.id)) || nota(b) - nota(a));
  $('#sheet').innerHTML = `<h2>${MG_FUNC.find(f => f[0] === k)[1]} <button class='chip' id='x'>Fechar</button></h2><button class='item2 pickb' data-ma='funcp' data-k='${k}' data-p=''><span class='mgfc'>🤖</span><span class='nm'><b>Automático</b><small>O jogo escolhe</small></span></button>` + ps.map(p => `<button class='item2 pickb' data-ma='funcp' data-k='${k}' data-p='${p.id}' ${p.id === at ? 'style="outline:2px solid #fde047"' : ''}><span class='mgfc'>${face({ fid: p.fid }, u.kit)}</span><span class='nm'><b>${esc(p.nome)}</b><small>${p.pos} · ${p.idade} anos${xi.has(p.id) ? ' · titular' : ''}</small></span><span class='mgov t${tierO(p.ovr)}'>${p.ovr}</span></button>`).join('');
  $('#modal').classList.add('open');
}
function mgTelaTaticas() {
  const sub = `<div class='tac' style='margin-bottom:8px'><button class='chip ${mgTacSub === 'tatica' ? 'on' : ''}' data-a='tacsub' data-v='tatica'>🧠 Tática</button><button class='chip ${mgTacSub === 'funcoes' ? 'on' : ''}' data-a='tacsub' data-v='funcoes'>©️ Funções</button></div>`;
  if (mgTacSub === 'funcoes') return sub + mgTelaFuncoes();
  return sub + mgTelaTaticas0();
}
function mgTelaTaticas0() {
  const t = MG.tac, row = (lbl, key, ops, cur, note) => `<div class='oprow'><span class='opl'>${lbl}${note ? ` <small>${note}</small>` : ''}</span><div class='tac'>${ops.map(([n], i) => `<button class='chip ${i === cur ? 'on' : ''}' data-a='tac' data-k='${key}' data-v='${i}'>${n}</button>`).join('')}</div></div>`;
  return `<div class='card2'><div class='opgrid'>
   <div class='oprow'><span class='opl'>Formação</span><div class='tac mgforms'>${Object.keys(FORM).map(f => `<button class='chip ${f === MG.form ? 'on' : ''}' data-a='form' data-v='${f}'>${f}</button>`).join('')}</div></div>
   <div class='oprow'><span class='opl'>Estilo de jogo</span><div class='tac'>${Object.entries(TAC).map(([k, x]) => `<button class='chip ${k === t.st ? 'on' : ''}' data-a='estilo' data-v='${k}'>${x.n}</button>`).join('')}</div></div>
   ${row('Linha defensiva', 'linha', MG_TACS.linha, t.linha, 'alta aperta o rival, mas deixa espaço nas costas')}
   ${row('Pressão na bola', 'press', MG_TACS.press, t.press, 'alta rouba mais bolas')}
   ${row('Passes', 'passe', MG_TACS.passe, t.passe, 'longos buscam o ataque mais rápido')}
   ${row('Finalizações', 'chute', MG_TACS.chute, t.chute, 'de longe arrisca mais chutes')}
  </div><div class='lbl' style='margin-top:8px'>A tática vale nas partidas assistidas, simuladas e nos seus companheiros quando você joga.</div></div>`;
}
function mgTelaMercado() {
  const u = mgUser(), subs = [['comprar', '🛒 Comprar'], ['vender', '💰 Vender'], ['mov', '📰 Movimentações']];
  let h = `<div class='tac' style='margin-bottom:8px'>${subs.map(([k, t]) => `<button class='chip ${mgSub === k ? 'on' : ''}' data-a='sub' data-v='${k}'>${t}</button>`).join('')}</div>`;
  if (mgSub === 'comprar') {
    h += `<div class='tac' style='margin-bottom:8px'>${['TODOS', 'GOL', 'DEF', 'MEI', 'ATA'].map(p => `<button class='chip ${mgPos === p ? 'on' : ''}' data-a='fpos' data-v='${p}'>${p === 'TODOS' ? 'Todos' : p}</button>`).join('')}</div>`;
    // 12.0: com o mundo inteiro no mercado, primeiro quem cabe no caixa (os mais fortes entre eles)
    const todos = Object.values(MG.pl).filter(p => !p.car && p.clube !== MG.user && (mgPos === 'TODOS' || p.pos === mgPos)), cabe = todos.filter(p => mgPedido(p) <= Math.max(1, u.cash * 1.15));
    const ps = cabe.sort((a, b) => b.ovr - a.ovr).slice(0, 40);
    if (ps.length < 40) ps.push(...todos.filter(p => !cabe.includes(p)).sort((a, b) => mgPedido(a) - mgPedido(b)).slice(0, 40 - ps.length));
    h += `<div class='card2'><div class='lbl' style='margin:0 0 6px'>Caixa: <b>${din(u.cash)}</b> · elenco ${u.squad.length}/${MAX_ELENCO}</div>` + ps.map(p => { const c = p.clube == null ? null : mgClub(p.clube), pr = mgPedido(p); return `<div class='item2 mgrow'><span class='mgfc'>${face({ fid: p.fid }, c ? c.kit : { a: '#475569', b: '#e2e8f0' })}</span><span class='nm'><b>${esc(p.nome)}</b><small>${p.pos} · ${p.idade} anos · ${c ? esc(c.name) : 'sem clube'}</small></span><span class='mgov t${tierO(p.ovr)}'>${p.ovr}</span><button class='chip' data-a='neg' data-p='${p.id}'>${din(pr)}</button></div>` }).join('') + `</div>`;
  } else if (mgSub === 'vender') {
    h += `<div class='card2'><div class='lbl' style='margin:0 0 6px'>Ofereça um jogador ao mercado. Mínimo de ${MIN_ELENCO} no elenco e ${MIN_POS.GOL} goleiros.</div>` + u.squad.map(mgPl).sort((a, b) => b.ovr - a.ovr).map(p => `<div class='item2 mgrow'><span class='mgfc'>${face({ fid: p.fid }, u.kit)}</span><span class='nm'><b>${esc(p.nome)}</b><small>${p.pos} · ${p.idade} anos · valor ${din(valor(p))}</small></span><span class='mgov t${tierO(p.ovr)}'>${p.ovr}</span><button class='chip' data-a='vend' data-p='${p.id}' ${podeSair(u, p) ? '' : 'disabled'}>Vender</button></div>`).join('') + `</div>`;
  } else {
    const ms = MG.news.filter(n => /^💸|^📨/.test(n.t));
    h += `<div class='card2'>${ms.length ? ms.map(n => `<div class='ev'><small style='color:var(--mut)'>T${n.s} · R${n.r}</small> ${esc(n.t)}</div>`).join('') : `<div class='ev'>Nenhuma transferência ainda.</div>`}</div>`;
  }
  return h;
}
function mgNegocia(pid) {
  const p = mgPl(pid), u = mgUser(), c = p.clube == null ? null : mgClub(p.clube), pr = mgPedido(p);
  const bloq = MG.neg[pid] === MG.round + '|' + MG.season;
  const ofs = [['Oferecer 80%', R2(pr * .8)], ['Pagar o pedido', pr], ['Oferecer +15%', R2(pr * 1.15)]];
  let aviso = '';
  if (c && !podeSair(c, p)) aviso = `O ${esc(c.name)} não negocia: ficaria sem reposição na posição.`;
  else if (u.squad.length >= MAX_ELENCO) aviso = `Seu elenco está cheio (${MAX_ELENCO}). Venda alguém antes.`;
  else if (bloq) aviso = 'O clube recusou uma proposta nesta rodada. Tente de novo depois do próximo jogo.';
  $('#sheet').innerHTML = `<h2>💸 Negociação <button class='chip' id='x'>Fechar</button></h2><div class='item2'><span class='mgfc'>${face({ fid: p.fid }, c ? c.kit : { a: '#475569', b: '#e2e8f0' })}</span><span class='nm'><b>${esc(p.nome)}</b><small>${p.pos} · ${p.idade} anos · ${c ? esc(c.name) : 'sem clube'} · valor ${din(valor(p))}</small></span><span class='mgov t${tierO(p.ovr)}'>${p.ovr}</span></div><p class='lbl'>Pedido: <b>${din(pr)}</b> · seu caixa: <b>${din(u.cash)}</b></p>` +
    (aviso ? `<p style='color:#fca5a5'>${aviso}</p>` : `<div class='acts' style='flex-wrap:wrap'>${ofs.map(([t, v], i) => `<button class='chip ${i === 1 ? 'on' : ''}' data-ma='oferta' data-p='${pid}' data-v='${v}' ${v > u.cash ? 'disabled' : ''}>${t} · ${din(v)}</button>`).join('')}</div>`) + `<div id='negmsg' class='lbl' style='margin-top:8px'></div>`;
  $('#modal').classList.add('open');
}
function mgOferta(pid, v) {
  const p = mgPl(pid), pr = mgPedido(p), u = mgUser();
  if (v > u.cash) return;
  const ok = v >= pr || (v >= pr * .8 && Math.random() < .3);
  if (!ok) { MG.neg[pid] = MG.round + '|' + MG.season; mgSave(); SFX.post(); $('#negmsg').innerHTML = '❌ Proposta recusada.'; $('#sheet').querySelectorAll('[data-ma=oferta]').forEach(b => b.disabled = true); return }
  mgTransfere(p, MG.user, v); mgConsertaXI(); mgSave(); SFX.coin();
  msg('Contratado!', `${esc(p.nome)} (${p.pos}, ${p.ovr}) é do ${esc(u.name)} por ${din(v)}.`); mgRender();
}
function mgVende(pid) {
  const p = mgPl(pid), u = mgUser();
  if (!podeSair(u, p)) return;
  const v0 = valor(p), cl = MG.clubs.filter(c => c.id !== MG.user && c.squad && c.lg && c.squad.length < MAX_ELENCO).map(c => ({ c, v: R2(v0 * (.8 + Math.random() * .35)) })).filter(x => x.c.cash >= x.v).sort((a, b) => b.v - a.v);
  if (!cl.length) return msg('Sem interessados', `Nenhum clube tem caixa para ${esc(p.nome)} agora.`);
  const x = cl[0];
  $('#sheet').innerHTML = `<h2>💰 Proposta <button class='chip' id='x'>Fechar</button></h2><div class='item2'>${mgCrest(x.c)}<span class='nm'><b>${esc(x.c.name)}</b><small>oferece <b>${din(x.v)}</b> por ${esc(p.nome)} (valor ${din(v0)})</small></span></div><div class='acts'><button class='chip on' data-ma='vendok' data-p='${pid}' data-c='${x.c.id}' data-v='${x.v}'>✔ Aceitar</button><button class='chip' id='x'>✕ Recusar</button></div>`;
  $('#modal').classList.add('open');
}
function mgTelaLiga() {
  const u = mgUser(), f = mgFixture(), lu = mdUserLg(), L = MG.ligas[lu], lg = MD.liga(lu);
  let h = `<div class='lgcols'><div class='lgc'>`;
  if (f) {
    const o = mgClub(f.oi);
    h += `<div class='card2'><div class='lbl' style='margin:0 0 8px'>${esc(f.label)}${f.neutro ? ' · campo neutro' : f.casa ? ' · em casa' : ' · fora'}${f.ko ? ' · se empatar, pênaltis' : ''}</div><div class='vs'><div class='tm'>${mgCrest(u, 'vsb')}<b>${esc(u.name)}</b><span>${MG.form} · ${mgForca(u, MG.lineup, MG.form).toFixed(1)} ★</span></div><div class='vsx'>VS</div><div class='tm'>${mgCrest(o, 'vsb')}<b>${esc(o.name)}</b><span>${o.form} · ${mdForca(o).toFixed(1)} ★</span></div></div>
    <div class='modes'><button class='chip play wide' data-a='jogar' data-v='play'>🎮 Jogar a partida</button><button class='chip on' data-a='jogar' data-v='live'>📺 Assistir</button><button class='chip on' data-a='jogar' data-v='quick'>⚡ Simular</button></div></div>`;
  } else if (MG.done) {
    h += mdResumoHTML();
    if (MG.ofTec && MG.ofTec.length) h += `<div class='card2'><div class='lbl' style='margin:0 0 6px;text-align:left'>📨 Propostas para você treinar outro clube</div>${MG.ofTec.map(id => { const c = mgClub(id); return `<button class='item2 crof' data-a='tecof' data-v='${id}'>${mgCrest(c, 'vsb')}<span class='nm'><b>${esc(c.name)}</b><small>${esc(MD.liga(c.lg).nome)} · força ${mdForca(c).toFixed(1)} ★ · ${din(c.cash)} em caixa</small></span></button>` }).join('')}<p class='lbl' style='text-align:left;margin:6px 0 0'>Aceitar troca de clube: o elenco passa a ser o do novo clube. Suas cartinhas de treino vão junto.</p></div>`;
    h += `<div class='card2'><button class='chip on' data-a='novatemp' style='width:100%'>📅 Começar a temporada ${MG.season + 1}${MG.ofTec && MG.ofTec.length ? ' no ' + esc(u.name) : ''}</button></div>`;
  }
  if (MG.last.length) h += `<div class='card2'><div class='lbl' style='margin:0 0 6px'>Última rodada da liga</div>${MG.last.map(x => mdLinhaJogo(x, x[0] === MG.user || x[1] === MG.user)).join('')}</div>`;
  h += `<div class='card2'><div class='lbl' style='margin:0 0 6px'>⚽ Artilharia</div>${mdArtHTML(L.art, 10)}</div>`;
  h += `</div><div class='lgc'><div class='card2'><div class='lbl' style='margin:0 0 6px'>${esc(lg.nome)} · ${MG.fmt === 'completa' ? 'turno e returno' : 'turno único'} · rodada ${L.r}/${L.fx.length}</div>${mdTabelaHTML(lu)}<div class='lbl lgrule'>Vitória 3 · empate 1 · ${lg.acima ? `os ${MD.liga(lg.acima).trocas} primeiros sobem` : 'o primeiro é campeão'}${lg.abaixo ? ` · os ${lg.trocas} últimos caem` : ''}</div></div></div></div>`;
  return h;
}
// 12.0: save antigo (11.x) entra no mundo novo
function mgTelaMigra() {
  const M = $('#mgr'); M.classList.add('open');
  if (!DADOS) { M.innerHTML = `<div class='lgw'><div class='card2'>Carregando o mundo…</div></div>`; return setTimeout(mgRender, 300) }
  const u = MG.clubs[MG.user], sug = mdSugereLiga(u), f = (mgForca(u, mgMelhorXI(u, u.form), u.form)).toFixed(1);
  const op = (lg, t) => `<button class='item2 crof' data-mig='${lg}'>${mgCrest(u, 'vsb')}<span class='nm'><b>${esc(MD.liga(lg).nome)}</b><small>${t}</small></span></button>`;
  M.innerHTML = `<div class='lgw'><div class='mgtop'><button class='icbtn' data-a='home' title='Tela inicial'>🏠</button><div class='mgid'>${mgCrest(u, 'mgcrest')}<div><b>${esc(u.name)}</b><small>Atualização 12.0 · o mundo do SoccerDraft</small></div></div></div>
   <div class='card2'><div class='big2'>🌍 Chegou o mundo novo!</div><p>Agora são <b>10 países</b>, <b>17 ligas com acesso e rebaixamento</b>, quatro copas continentais e a ${DADOS.mundial.nome}.</p>
   <p>O <b>${esc(u.name)}</b> vai junto com tudo: elenco, caixa (${din(u.cash)}), escudo, uniforme, tática e cartinhas de treino. A temporada que estava em andamento fecha aqui. Os outros 9 clubes da liga antiga ficam para trás.</p>
   <p class='lbl' style='text-align:left'>Força do seu time: ${f} ★. Uma cópia do save antigo fica guardada no aparelho.</p>
   <span class='opl'>Formato da temporada</span><div class='tac wz'>${[['curta', 'Curta · turno único'], ['completa', 'Completa · turno e returno']].map(([k, t]) => `<button class='chip ${mgMigF === k ? 'on' : ''}' data-migf='${k}'>${t}</button>`).join('')}</div>
   <span class='opl' style='margin-top:10px'>Onde o seu clube começa</span>
   ${op(sug, 'Recomendado: divisão do tamanho da força do seu time')}${sug !== 'ENG4' ? op('ENG4', 'Começar de baixo: a 4ª divisão, para subir degrau por degrau') : ''}</div></div>`;
}
$('#mgr').addEventListener('click', e => {
  if (!MG || MG.v !== 1 || MODO !== 'manager') return;
  const f = e.target.closest('[data-migf]'), m = e.target.closest('[data-mig]');
  if (f) { SFX.click(); mgMigF = f.dataset.migf; return mgTelaMigra() }
  if (!m) return;
  SFX.goal(true);
  MG = mdMigraManager(MG, m.dataset.mig, mgMigF); mgNames = null; mgSave(); mgTab = 'liga'; mgRender();
});
function mgUniforme() {
  const u = mgUser(), k = u.kit;
  const cor = (id, v) => `<input type='color' id='${id}' value='${v}'>`;
  $('#sheet').innerHTML = `<h2>👕 Uniforme <button class='chip' id='x'>Fechar</button></h2><div class='kit' style='display:flex;flex-wrap:wrap'><label>Camisa ${cor('mgk1', k.a)}</label><label>Detalhes ${cor('mgk2', k.b)}</label><label>Estampa <select id='mgkp'>${ID.PADROES.map(p => `<option value='${p}' ${p === k.pattern ? 'selected' : ''}>${{ liso: 'Liso', listras: 'Listras', faixas: 'Faixas horizontais', diagonal: 'Diagonal', faixa: 'Faixa central' }[p]}</option>`).join('')}</select></label></div><div class='acts' style='margin-bottom:8px'><button class='chip' data-ma='kitpal'>🎨 Cores da paleta</button><button class='chip' data-ma='kitinv'>⇄ Inverter</button></div><div id='mgkprev' style='display:flex;justify-content:center;gap:16px;padding:10px'>${jersey(k)}${mgCrest(u, 'vsb')}</div><button class='chip on' data-ma='kitok' style='width:100%'>✔ Salvar uniforme</button>`;
  $('#modal').classList.add('open');
  const upd = () => { $('#mgkprev').innerHTML = jersey({ a: $('#mgk1').value, b: $('#mgk2').value, pattern: $('#mgkp').value }) + mgCrest(u, 'vsb') };
  $('#mgk1').oninput = upd; $('#mgk2').oninput = upd; $('#mgkp').onchange = upd;
}
$('#mgr').addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  const slotEl = e.target.closest('[data-mk]');
  if (slotEl && !b && MG && MG.v === 2) {
    SFX.click();
    const k = slotEl.dataset.mk;
    if (!mgSel) {
      // vaga vazia no campo sem ninguém selecionado: abre a lista
      if (!/^[BN]/.test(k) && MG.lineup[k] == null) return mgEscolhe(k, slotEl.dataset.r);
      mgSel = k; return mgRender();
    }
    if (mgSel !== k) { mgTroca(mgSel, k); mgSave() }
    mgSel = null; return mgRender();
  }
  if (slotEl && !b) { SFX.click(); return mgEscolhe(slotEl.dataset.mk, slotEl.dataset.r) }
  if (!b || !MG) return;
  const a = b.dataset.a, v = b.dataset.v;
  if (a !== 'reset') mgConf = 0;
  SFX.click();
  switch (a) {
    case 'home': showHome(); break;
    case 'tab': mgTab = v; mgSel = null; mgRender(); break;
    case 'selx': mgSel = null; mgRender(); break;
    case 'tacsub': mgTacSub = v; mgRender(); break;
    case 'func': mgEscolheFunc(v); break;
    case 'tecof': mgNovaTemporada(+v); mgTab = 'clube'; SFX.goal(true); mgRender(); break;
    case 'irliga': mgTab = 'liga'; mgRender(); break;
    case 'auto': mgAutoEscalar(); if (MG.v === 2) mdMelhorBanco(); mgSel = null; mgSave(); mgRender(); break;
    case 'treino': mgTelaTreino(); break;
    case 'form': MG.form = v; mgUser().form = v; mgAutoEscalar(); mgSave(); mgRender(); break;
    case 'estilo': MG.tac.st = v; mgSave(); mgRender(); break;
    case 'tac': MG.tac[b.dataset.k] = +v; mgSave(); mgRender(); break;
    case 'sub': mgSub = v; mgRender(); break;
    case 'fpos': mgPos = v; mgRender(); break;
    case 'neg': mgNegocia(+b.dataset.p); break;
    case 'vend': mgVende(+b.dataset.p); break;
    case 'jogar': mgPlay(v); break;
    case 'novatemp': mgNovaTemporada(); mgTab = 'liga'; mgRender(); break;
    case 'uniforme': mgUniforme(); break;
    case 'ofsim': { const o = MG.oferta, p = mgPl(o.pid), u = mgUser(); if (!podeSair(u, p)) { MG.oferta = null; msg('Venda bloqueada', 'Você ficaria sem reposição na posição.'); mgRender(); break } mgTransfere(p, o.cid, o.v); mgConsertaXI(); mgSave(); SFX.coin(); mgRender(); break }
    case 'ofnao': mgNews(`🚫 Você recusou a proposta por ${mgPl(MG.oferta.pid).nome}.`); MG.oferta = null; mgSave(); mgRender(); break;
    case 'reset': if (!mgConf) { mgConf = 1; mgRender() } else { mgConf = 0; MG = null; mgNames = null; try { localStorage.removeItem(MG_KEY) } catch (_) { } mgWizard() } break;
  }
});
$('#modal').addEventListener('click', e => {
  const b = e.target.closest('[data-ma]'); if (!b || !MG) return;
  const a = b.dataset.ma;
  if (a === 'pos') {
    SFX.click();
    const k = b.dataset.k, pid = +b.dataset.p, de = Object.keys(MG.lineup).find(kk => MG.lineup[kk] === pid), atual = MG.lineup[k];
    if (de) { if (atual != null) MG.lineup[de] = atual; else delete MG.lineup[de] }
    MG.lineup[k] = pid; mgSave(); close(); mgRender();
  } else if (a === 'treino') {
    if (b.disabled) return;
    // toque duplo sem querer não gasta duas cartinhas
    const agora = Date.now(); if (agora - (mgTrT || 0) < 400) return; mgTrT = agora;
    const p = mgPl(+b.dataset.p); if (!p || !mgUser().squad.includes(p.id)) return;
    const r = aplicaTreinoMG(p);
    if (!r.ok) { SFX.post(); return mgTelaTreino(`<p style='color:#fca5a5;margin:0 0 8px'>${esc(r.motivo)}</p>`) }
    SFX.coin();
    const txt = r.depois > r.antes ? `<b>${esc(p.nome)}</b> subiu de <b>${r.antes}</b> para <b>${r.depois}</b> de força.` : `<b>${esc(p.nome)}</b> treinou (+${fx1(r.g)}). Falta ${fx1(1 - r.resto)} para subir 1 de força.`;
    mgTelaTreino(`<p class='lbl' style='color:#4ade80;margin:0 0 8px;text-align:left'>✅ ${txt}</p>`); mgRender();
  } else if (a === 'oferta') { mgOferta(+b.dataset.p, +b.dataset.v) }
  else if (a === 'funcp') { SFX.click(); MG.func = MG.func || {}; if (b.dataset.p === '') delete MG.func[b.dataset.k]; else MG.func[b.dataset.k] = +b.dataset.p; mgSave(); close(); mgRender() }
  else if (a === 'vendok') { const p = mgPl(+b.dataset.p); mgTransfere(p, +b.dataset.c, +b.dataset.v); mgConsertaXI(); mgSave(); SFX.coin(); close(); mgRender() }
  else if (a === 'kitpal') { const u = mgUser(); $('#mgk1').value = u.pal.p; $('#mgk2').value = u.pal.s; $('#mgk1').oninput() }
  else if (a === 'kitinv') { const x = $('#mgk1').value; $('#mgk1').value = $('#mgk2').value; $('#mgk2').value = x; $('#mgk1').oninput() }
  else if (a === 'kitok') { const u = mgUser(); u.kit = { a: $('#mgk1').value, b: $('#mgk2').value, pattern: $('#mgkp').value }; mgSave(); SFX.click(); close(); mgRender() }
});

/* ----- criação do clube ----- */
let WZ = null;
function mgWizard() {
  const M = $('#mgr'); M.classList.add('open');
  if (!WZ) { const pal = ID.novaPaleta(); const nome = rndTeam(''); WZ = { nome, pal, crest: ID.novoEscudo(pal, nome), pattern: 'liso', inv: false, fmt: 'curta' } }
  const c = WZ.crest; c.c1 = WZ.pal.p; c.c2 = c.div === 0 ? WZ.pal.p : WZ.pal.s; c.c3 = WZ.pal.a; c.sig = ID.sigla(WZ.nome || 'SD');
  const kit = { a: WZ.inv ? WZ.pal.s : WZ.pal.p, b: WZ.inv ? WZ.pal.p : WZ.pal.s, pattern: WZ.pattern };
  const chips = (k, nomes, cur) => `<div class='tac wz'>${nomes.map((n, i) => `<button class='chip ${i === cur ? 'on' : ''}' data-w='${k}' data-v='${i}'>${n}</button>`).join('')}</div>`;
  const cores = k => `<div class='wzc'>${ID.CORES.map(([n, h]) => `<button class='sw3 ${WZ.pal[k] === h ? 'on' : ''}' data-w='cor' data-k='${k}' data-v='${h}' title='${n}' style='background:${h}'></button>`).join('')}</div>`;
  M.innerHTML = `<div class='lgw'><div class='mgtop'><button class='icbtn' data-wz='home'>🏠</button><div class='mgid'><div><b>Modo Manager · Novo clube</b><small>Crie seu clube. Ele começa na 4ª divisão inglesa, num mundo com 10 países e 17 ligas.</small></div></div></div>
  <div class='lgcols'><div class='lgc'><div class='card2 wzprev'>${ID.escudoSVG(c, 'escudo bigcrest')}<div>${jersey(kit)}<div class='pnome' id='wzname'>${esc(WZ.nome || 'Sem nome')}</div><div class='mgpal'><i class='sw2' style='background:${WZ.pal.p}'></i><i class='sw2' style='background:${WZ.pal.s}'></i><i class='sw2' style='background:${WZ.pal.a}'></i></div></div></div>
   <div class='card2'><span class='opl'>Nome do clube</span><div class='tname' style='margin:0'><input type='text' id='wzn' maxlength='24' value='${esc(WZ.nome)}' placeholder='Nome do clube'><button class='chip' data-wz='rndnome'>🎲</button></div><div id='wzerr' class='lbl' style='color:#fca5a5;text-align:left'></div></div>
   <div class='card2'><span class='opl'>Formato da temporada</span>${chips('fmt', ['Curta · turno único', 'Completa · turno e returno'], WZ.fmt === 'completa' ? 1 : 0)}<div class='lbl' style='text-align:left'>Curta: cada time enfrenta os outros uma vez. Completa: ida e volta (temporada com o dobro de rodadas).</div></div>
   <button class='btn-play' data-wz='criar'>⚽ Criar clube e começar</button></div>
  <div class='lgc'><div class='card2'><span class='opl'>Paleta de cores · principal</span>${cores('p')}<span class='opl'>Secundária</span>${cores('s')}<span class='opl'>Destaque</span>${cores('a')}</div>
   <div class='card2'><span class='opl'>Escudo · formato</span>${chips('forma', ID.FORMA_NOME, c.forma)}<span class='opl'>Divisão</span>${chips('div', ID.DIV_NOME, c.div)}<span class='opl'>Símbolo</span>${chips('simb', ID.SIMB_NOME, c.simb)}<button class='chip' data-wz='rndesc' style='width:100%;margin-top:6px'>🎲 Escudo aleatório</button></div>
   <div class='card2'><span class='opl'>Uniforme · estampa</span>${chips('pat', ['Liso', 'Listras', 'Faixas', 'Diagonal', 'Faixa central'], ID.PADROES.indexOf(WZ.pattern))}<button class='chip' data-wz='inv' style='width:100%;margin-top:6px'>⇄ Inverter cores da camisa</button></div></div></div></div>`;
  $('#wzn').oninput = e => { WZ.nome = e.target.value; $('#wzname').textContent = WZ.nome.trim() || 'Sem nome'; $('#wzerr').textContent = '' };
  $('#wzn').onchange = () => mgWizard();
}
$('#mgr').addEventListener('click', e => {
  if (MG) return;
  const w = e.target.closest('[data-w]'), z = e.target.closest('[data-wz]');
  if (w) {
    SFX.click(); const k = w.dataset.w, v = w.dataset.v;
    if (k === 'cor') WZ.pal[w.dataset.k] = v;
    else if (k === 'pat') WZ.pattern = ID.PADROES[+v];
    else if (k === 'fmt') WZ.fmt = +v ? 'completa' : 'curta';
    else WZ.crest[k] = +v;
    return mgWizard();
  }
  if (!z) return;
  SFX.click();
  const a = z.dataset.wz;
  if (a === 'home') showHome();
  else if (a === 'rndnome') { WZ.nome = rndTeam(''); mgWizard() }
  else if (a === 'rndesc') { const n = ID.novoEscudo(WZ.pal, WZ.nome); Object.assign(WZ.crest, { forma: n.forma, div: n.div, simb: n.simb }); mgWizard() }
  else if (a === 'inv') { WZ.inv = !WZ.inv; mgWizard() }
  else if (a === 'criar') {
    const nome = (WZ.nome || '').trim();
    if (nome.length < 3) { $('#wzerr').textContent = 'O nome precisa de pelo menos 3 letras.'; return }
    if (WZ.pal.p === WZ.pal.s) { $('#wzerr').textContent = 'A cor principal e a secundária precisam ser diferentes.'; return }
    if (!DADOS) { $('#wzerr').textContent = 'Carregando o mundo… toque de novo em um instante.'; return }
    if (DADOS.clubes.some(c => ID.normNome(c.nome) === ID.normNome(nome))) { $('#wzerr').textContent = 'Já existe um clube com esse nome no mundo. Escolha outro.'; return }
    const crest = { ...WZ.crest, sig: ID.sigla(nome) };
    const kit = { a: WZ.inv ? WZ.pal.s : WZ.pal.p, b: WZ.inv ? WZ.pal.p : WZ.pal.s, pattern: WZ.pattern };
    mgCriarMundo({ name: nome, crest, pal: { ...WZ.pal }, kit }, WZ.fmt);
    WZ = null; mgTab = 'clube'; SFX.goal(true); mgRender();
  }
});

/* =====================================================================
   TELA INICIAL: escolha do modo
   ===================================================================== */
function entrarDraft() {
  SFX.unlock(); MODO = 'draft'; mgDevolve();
  $('#mgr').classList.remove('open');
  if (!draftCrest) draftCrestSync(true);
  renderDraftExtras();
  enterGame();
}
function entrarManager() {
  SFX.unlock(); MODO = 'manager';
  $('#lg').classList.remove('open');
  stopDemo(); SFX.whistle(false);
  $('#home').classList.add('hide'); SFX.setHome(false);
  mgRender();
}
$('#modeDraft').onclick = entrarDraft;
$('#modeMgr').onclick = entrarManager;
$('#homeCoach').onclick = () => { SFX.unlock(); SFX.click(); abrirPerfilTecnico() };
draftCrestSync(true); renderDraftExtras();
