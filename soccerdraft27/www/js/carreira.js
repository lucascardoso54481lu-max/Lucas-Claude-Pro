/* =====================================================================
   Beta 8.2 · MODO CARREIRA DE JOGADOR
   Você cria um jogador (aparência, número, altura e peso), assina com um clube
   e em campo controla só ele. O botão TROCAR vira PEDIR (chama a bola).
   O mundo da carreira tem o mesmo formato do Manager (clubes, elencos, liga),
   então reaproveita as funções de lá trocando o MG por alguns instantes (emCR).
   ===================================================================== */
const CR_KEY = 'sd27_car';
const CR_BASES = [56, 59, 62, 65, 68, 71, 74, 77, 80, 83, 86, 89];
let CR = null, crTab = 'jogador', CRW = null, crConf = 0, crRaf = 0;
try { const v = JSON.parse(localStorage.getItem(CR_KEY) || 'null'); if (v && (v.v === 1 || v.v === 2) && v.clubs && v.jog) CR = v } catch (e) { }
let crMigF = 'curta', crMigP = 'BRA';
function crSave() { try { localStorage.setItem(CR_KEY, JSON.stringify(CR)) } catch (e) { } }
// roda uma função do Manager dentro do mundo da carreira
// 9.0: mgSave fica desligado enquanto o mundo da carreira está no lugar do MG.
// Antes, mgNovaTemporada() salvava o mundo da carreira por cima do save do Manager.
function emCR(fn) {
  const old = MG, sv = mgSave; MG = CR; mgNames = null; mgSave = () => { };
  try { return fn() } finally { MG = old; mgSave = sv; mgNames = null }
}
// conserto de saves misturados (8.2 e 8.3): se o save do Manager tem dados de carreira,
// eles viram a carreira (quando não há outra) e saem do Manager. Nada é apagado.
try {
  if (MG && MG.jog) {
    if (!CR) { CR = JSON.parse(JSON.stringify(MG)); crSave() }
    ['jog', 'me', 'propostas', 'treinoR', 'premios'].forEach(k => delete MG[k]);
    mgSave();
  }
} catch (e) { }

const CR_PELE = ['#fbe0c8', '#f5d0b0', '#e8b48a', '#d9a066', '#c68642', '#a86b3c', '#8d5524', '#5c3a21'];
const CR_CABELO = ['#1a1a1a', '#3b2314', '#5a3519', '#8a5a2b', '#a0522d', '#d94f1a', '#e6c34a', '#f1e3b5', '#9ca3af', '#f8fafc'];
const CR_OLHOS = ['#3b2314', '#6b4423', '#1f2937', '#2f6f3e', '#7c8b2e', '#2563eb', '#60a5fa', '#8b939c'];
const CR_ESTILO = ['Curto', 'Raspado', 'Comprido', 'Moicano', 'Black', 'Careca', 'Topete', 'Dreads', 'Rabo de cavalo', 'Coque', 'Cacheado', 'Degradê'];
// 10.0: penteados relacionados de cada corte (o primeiro é o desenho padrão do corte)
const CR_VAR = [['Clássico', 'Social', 'Franja', 'Arrepiado'], ['Máquina 2', 'Máquina 0', 'Militar', 'Com risquinho'], ['Solto', 'Repartido', 'Ondulado', 'Com franja'], ['Clássico', 'Falso moicano', 'Punk'], ['Clássico', 'Alto', 'Curto'], ['Lisa', 'Calvície', 'Sombra'], ['Clássico', 'Pompadour', 'Baixo'], ['Longos', 'Curtos', 'Presos no alto'], ['Baixo', 'Alto', 'Trança'], ['Alto', 'Baixo', 'Meio coque'], ['Volume', 'Curto', 'Na régua', 'Longo'], ['Mid fade', 'Low fade', 'High fade', 'Taper', 'Navalhado']];
const CR_POS = [['ATA', 'Atacante'], ['MEI', 'Meia'], ['DEF', 'Defensor']];
const CR_POSN = { ATA: 'Atacante', MEI: 'Meia', DEF: 'Defensor', GOL: 'Goleiro' };
// 8.3: acessórios
const CR_CHUT = ['#111111', '#f8fafc', '#dc2626', '#2563eb', '#e8ff2a', '#ec4899', '#22c55e', '#f97316'];
const CR_ACOR = ['#f8fafc', '#111111', '#dc2626', '#2563eb', '#facc15', '#22c55e', '#ec4899', '#f97316'];
// 8.3: atributos (0–99). O geral sai da média ponderada pela posição.
const CR_AT = [['vel', 'Velocidade', '🏃'], ['fin', 'Finalização', '⚽'], ['pas', 'Passe', '🎯'], ['dri', 'Drible', '✨'], ['def', 'Defesa', '🛡️'], ['fis', 'Físico', '🏋️']];
const CR_BASE = { ATA: { vel: 62, fin: 64, pas: 55, dri: 60, def: 35, fis: 58 }, MEI: { vel: 58, fin: 55, pas: 64, dri: 62, def: 48, fis: 56 }, DEF: { vel: 56, fin: 38, pas: 54, dri: 48, def: 64, fis: 63 } };
const CR_PESO = { ATA: { fin: .3, vel: .2, dri: .2, pas: .15, fis: .1, def: .05 }, MEI: { pas: .3, dri: .2, vel: .15, fin: .15, def: .1, fis: .1 }, DEF: { def: .35, fis: .2, vel: .15, pas: .15, dri: .1, fin: .05 } };
const CR_TREINO = { vel: 'Tiros de velocidade', fin: 'Finalização na área', pas: 'Rondo e lançamentos', dri: 'Circuito de drible', def: 'Marcação e desarme', fis: 'Academia' };
function crOvr(J) { const w = CR_PESO[J.pos] || CR_PESO.MEI; let s = 0; for (const k in w) s += J.at[k] * w[k]; return Math.round(s) }
// carreiras criadas na 8.2 não tinham atributos: monta a partir da posição, no nível do geral que já tinham
function crGarante(J) {
  if (!J.ac) J.ac = { chut: '#111111' };
  if (J.at) return;
  const b = CR_BASE[J.pos] || CR_BASE.MEI, d = (J.ovr || 60) - crOvr({ pos: J.pos, at: b });
  J.at = {}; for (const k in b) J.at[k] = Math.max(30, Math.min(99, b[k] + d));
  J.ovr = crOvr(J);
}
if (CR) { crGarante(CR.jog); if (CR.treinoR == null) CR.treinoR = -1 }

/* ----- corpo: altura e peso viram velocidade, força e o tamanho do boneco ----- */
function crFisico(j) {
  const alt = j.alt || 178, peso = j.peso || 74, imc = peso / Math.pow(alt / 100, 2);
  const spdMul = Math.max(.9, Math.min(1.07, 1 + (178 - alt) * .0016 - Math.max(0, imc - 23.5) * .014 + Math.max(0, 19 - imc) * -.01));
  const forca = Math.max(-.12, Math.min(.14, (alt - 178) * .004 + (peso - 74) * .004));
  return { spdMul, forca, hm: 1 + (alt - 178) / 178 * .9, wm: Math.max(.86, Math.min(1.25, 1 + (imc - 22.5) * .03)), imc };
}
const crPct = v => { const r = Math.round(v * 100); return (r > 0 ? '+' : r < 0 ? '−' : '') + Math.abs(r) + '%' };
function crLook(j) { const f = crFisico(j), ac = j.ac || {}; return { sk: j.sk, hc: j.hc, hs: j.hs, hv: j.hv || 0, bd: !!j.bd, ec: j.ec, hm: f.hm, wm: f.wm, imc: f.imc, num: j.num, chut: ac.chut || null, faixa: ac.faixa || null, munh: ac.munh || null, luva: ac.luva || null, manga: j.manga === 'sempre' || undefined } }
const crMe = () => CR.pl[CR.me];
const crClube = () => CR.clubs[CR.user];
const crNeed = ovr => 28 + Math.max(0, ovr - 55) * 1.6 | 0;   // XP para cada ponto de atributo
const crMedia = a => a && a.length ? (a.reduce((x, y) => x + y, 0) / a.length) : 0;
const crNota = n => n ? n.toFixed(1).replace('.', ',') : '–';
function crCarta(j, k, cls) { return `<span class='crface ${cls || ''}'>${face({ look: crLook(j) }, k || { a: '#2f7bff', b: '#fff' })}</span>` }

/* ----- boneco animado do criador (o mesmo desenho do campo) ----- */
function crBonecoLoop() {
  cancelAnimationFrame(crRaf);
  const t0 = performance.now();
  const tick = ts => {
    const cv = document.getElementById('crfig');
    if (!cv || !CRW) return;
    const g = cv.getContext('2d'), j = CRW, lk = crLook(j), W = cv.width, H = cv.height;
    const kit = CR && CR.user >= 0 ? crClube().kit : { a: '#2f7bff', b: '#ffffff', pattern: 'liso' };
    const t = (ts - t0) / 1000, c = t % 4.8, corre = c < 2.6;
    // 9.3: corre, respira parado, prepara e chuta (as mesmas poses do campo)
    const fr = corre ? 'r' + ((t * 2.3 * Campo.NR | 0) % Campo.NR) : c < 3.2 || c >= 4.2 ? 'i' + ((t * .6 * 8 | 0) % 8) : c < 3.55 ? 'Aprep@' + Math.round((c - 3.2) / .35 * 8) : 'Achute@' + Math.min(18, Math.round((c - 3.55) / .65 * 18));
    const R = 30, ck = JSON.stringify(lk) + kit.a + kit.b + (kit.pattern || '');
    if (crBonecoLoop.ck !== ck) { crBonecoLoop.ck = ck; crBonecoLoop.q = [] }
    const img = crBonecoLoop.q[fr] || (crBonecoLoop.q[fr] = Campo.figura(lk, kit, fr, R));
    g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(W / 2, H - 14, 34, 8, 0, 0, 6.2832); g.fill();
    g.save(); g.translate(W / 2, H - 14); g.rotate(corre ? .1 : 0); g.scale(lk.wm, lk.hm);
    const sc = 1.35; g.drawImage(img, -img.width * sc / 2, -(img.height - R / 10 * 1.6) * sc, img.width * sc, img.height * sc);
    g.restore();
    crRaf = requestAnimationFrame(tick);
  };
  crRaf = requestAnimationFrame(tick);
}

/* ----- criador / editor do jogador ----- */
function crNovoRascunho() {
  return { nome: pick(FN) + ' ' + pick(LN), pos: 'ATA', num: 9, sk: pick(CR_PELE), hs: 0, hc: CR_CABELO[0], ec: CR_OLHOS[0], bd: false, alt: 178, peso: 74, manga: 'auto', ac: { chut: '#111111' }, pais: 'BRA', fmt: 'curta' };
}
function crEditorHTML(editando) {
  const j = CRW, f = crFisico(j);
  const chips = (k, nomes, cur) => `<div class='tac wz'>${nomes.map((n, i) => `<button class='chip ${i === cur ? 'on' : ''}' data-cw='${k}' data-v='${i}'>${n}</button>`).join('')}</div>`;
  const cores = (k, lista) => `<div class='wzc'>${lista.map(h => `<button class='sw3 ${j[k] === h ? 'on' : ''}' data-cw='cor' data-k='${k}' data-v='${h}' style='background:${h}' aria-label='${h}'></button>`).join('')}<label class='crcor' title='Outra cor'><input type='color' data-cwc='${k}' value='${j[k]}'><span>+</span></label></div>`;
  const slider = (id, rot, min, max, v, uni) => `<label class='vrow crrow'><span>${rot}</span><input type='range' id='${id}' min='${min}' max='${max}' step='1' value='${v}' style='--p:${(v - min) / (max - min) * 100}%'><b id='${id}v'>${v} ${uni}</b></label>`;
  const kit = CR && CR.user >= 0 ? crClube().kit : { a: '#2f7bff', b: '#ffffff' };
  return `<div class='lgcols'><div class='lgc'>
   <div class='card2 crprev'><div class='crprevw'><canvas id='crfig' width='150' height='200'></canvas><span class='crnum' id='crnum'>${j.num}</span></div><div class='crprevd'>${crCarta(j, kit, 'big')}<div class='pnome' id='crnm'>${esc(j.nome || 'Sem nome')}</div><div class='lbl' id='crfis' style='text-align:left'>${crFisTxt(f)}</div></div></div>
   <div class='card2'><span class='opl'>Nome</span><div class='tname' style='margin:0'><input type='text' id='crn' maxlength='22' value='${esc(j.nome)}' placeholder='Nome do jogador'><button class='chip' data-cw='rndnome'>🎲</button></div>
    ${editando ? '' : `<span class='opl' style='margin-top:10px'>Posição</span>${chips('pos', CR_POS.map(p => p[1]), CR_POS.findIndex(p => p[0] === j.pos))}
    <span class='opl' style='margin-top:10px'>País onde começa <small>você estreia num clube pequeno da divisão mais baixa</small></span>${DADOS ? chips('pais', DADOS.paises.map(p => p.bandeira + ' ' + p.nome), DADOS.paises.findIndex(p => p.id === (j.pais || 'BRA'))) : ''}
    <span class='opl' style='margin-top:10px'>Formato da temporada</span>${chips('fmt', ['Curta · turno único', 'Completa · turno e returno'], j.fmt === 'completa' ? 1 : 0)}`}
    <span class='opl' style='margin-top:10px'>Número da camisa</span><div class='crnumw'><button class='chip' data-cw='num' data-v='-1'>−</button><input type='number' id='crnu' min='1' max='99' value='${j.num}'><button class='chip' data-cw='num' data-v='1'>+</button></div>
    <div id='crerr' class='lbl' style='color:#fca5a5;text-align:left'></div></div>
   <button class='btn-play' data-cw='ok'>${editando ? '✔ Salvar visual' : '⚽ Criar jogador'}</button></div>
  <div class='lgc'><div class='card2'><span class='opl'>Cor da pele</span>${cores('sk', CR_PELE)}
    <span class='opl'>Cabelo <small>toque no corte para ver os penteados dele</small></span>${chips('hs', CR_ESTILO.map((n, i) => i === j.hs && CR_VAR[i] ? n + ' ▾' : n), j.hs)}${crVarHTML(j, kit)}
    <span class='opl'>Cor do cabelo</span>${cores('hc', CR_CABELO)}
    <span class='opl'>👁️ Cor dos olhos</span>${cores('ec', CR_OLHOS)}
    <div class='tac wz' style='margin-top:6px'><button class='chip ${j.bd ? 'on' : ''}' data-cw='barba'>${j.bd ? '✔ Com barba' : 'Sem barba'}</button></div></div>
   <div class='card2'><span class='opl'>🧢 Acessórios</span>${crAcessHTML(j)}</div>
   <div class='card2'><span class='opl'>📏 Corpo <small>altura deixa mais forte e mais lento; peso alto pesa na corrida</small></span>${slider('cralt', 'Altura', 155, 205, j.alt, 'cm')}${slider('crpeso', 'Peso', 55, 110, j.peso, 'kg')}</div></div></div>`;
}
// penteados do corte escolhido, cada um com a miniatura do rosto
function crVarHTML(j, kit) {
  const L = CR_VAR[j.hs]; if (!L) return '';
  const lk = crLook(j), cur = j.hv || 0;
  return `<div class='crvar'><small>Penteados de ${CR_ESTILO[j.hs]}</small><div class='crvarl'>${L.map((n, i) => `<button class='crvb ${i === cur ? 'on' : ''}' data-cw='hv' data-v='${i}'><span class='crvf'>${face({ look: { ...lk, hv: i, faixa: null } }, kit)}</span><b>${n}</b></button>`).join('')}</div></div>`;
}
function crAcessHTML(j) {
  const ac = j.ac || {};
  const linha = (k, rot, lista, nenhum) => `<div class='craclin'><small>${rot}</small><div class='wzc'>${nenhum ? `<button class='chip crnone ${!ac[k] ? 'on' : ''}' data-cw='ac' data-k='${k}' data-v=''>Sem</button>` : ''}${lista.map(h => `<button class='sw3 ${ac[k] === h ? 'on' : ''}' data-cw='ac' data-k='${k}' data-v='${h}' style='background:${h}' aria-label='${h}'></button>`).join('')}</div></div>`;
  const mg = j.manga || 'auto';
  return `<div class='craclin'><small>Manga</small><div class='tac wz'>${[['auto', 'Conforme o clima'], ['sempre', 'Sempre comprida'], ['nunca', 'Sempre curta']].map(([v, t]) => `<button class='chip ${mg === v ? 'on' : ''}' data-cw='manga' data-v='${v}'>${t}</button>`).join('')}</div></div>` + linha('chut', 'Chuteira', CR_CHUT, false) + linha('faixa', 'Faixa no cabelo', CR_ACOR, true) + linha('munh', 'Munhequeira', CR_ACOR, true) + linha('luva', 'Luvas', CR_ACOR.slice(0, 4), true);
}
function crFisTxt(f) { return `Velocidade ${crPct(f.spdMul - 1)} · Força ${crPct(f.forca)}` }
function crLigaEditor(editando) {
  const n = $('#crn'), nu = $('#crnu');
  if (n) n.oninput = e => { CRW.nome = e.target.value; $('#crnm').textContent = CRW.nome.trim() || 'Sem nome'; $('#crerr').textContent = '' };
  if (nu) nu.oninput = e => { const v = Math.max(1, Math.min(99, +e.target.value || 1)); CRW.num = v; $('#crnum').textContent = v; crAtualizaFace() };
  const sl = (id, k, uni) => { const r = $('#' + id); if (!r) return; r.oninput = () => { CRW[k] = +r.value; r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min) * 100 + '%'); $('#' + id + 'v').textContent = r.value + ' ' + uni; $('#crfis').textContent = crFisTxt(crFisico(CRW)) } };
  sl('cralt', 'alt', 'cm'); sl('crpeso', 'peso', 'kg');
  document.querySelectorAll('[data-cwc]').forEach(inp => { inp.oninput = () => { CRW[inp.dataset.cwc] = inp.value; crAtualizaFace() }; inp.onchange = () => crRedesenhaEditor(editando) });
  crBonecoLoop();
}
function crAtualizaFace() { const el = document.querySelector('.crprev .crface'); if (el) el.outerHTML = crCarta(CRW, CR && CR.user >= 0 ? crClube().kit : null, 'big') }
function crRedesenhaEditor(editando) {
  const M = $('#mgr'), sc = M.scrollTop;
  if (editando) crRender(); else crWizard();
  M.scrollTop = sc;
}
function crWizard() {
  const M = $('#mgr'); M.classList.add('open');
  if (!CRW) CRW = crNovoRascunho();
  M.innerHTML = `<div class='lgw'><div class='mgtop'><button class='icbtn' data-c='home' title='Tela inicial'>🏠</button><div class='mgid'><div><b>Modo Carreira · Novo jogador</b><small>Monte o seu jogador. Em campo você controla só ele.</small></div></div></div>${crEditorHTML(false)}</div>`;
  crLigaEditor(false);
}

/* ----- mundo da carreira ----- */
function crCriarMundo(j) {
  const W = mdNovoMundo(j.fmt), old = MG; MG = W; mgNames = new Set();
  try {
    const id = W.nid++;
    const at = { ...(CR_BASE[j.pos] || CR_BASE.MEI) }, ovr0 = crOvr({ pos: j.pos, at });
    W.pl[id] = { id, nome: j.nome.trim(), pos: j.pos, ovr: ovr0, idade: 18, clube: null, fid: 0, g: 0, j: 0, car: true };
    W.me = id; W.treinoR = -1; W.contaJ = 1; W.premios = [];
    W.jog = { manga: j.manga || 'auto', nome: j.nome.trim(), pos: j.pos, num: j.num, sk: j.sk, hs: j.hs, hv: j.hv || 0, hc: j.hc, ec: j.ec, bd: j.bd, alt: j.alt, peso: j.peso, ac: { ...(j.ac || { chut: '#111111' }) }, at, ovr: ovr0, xp: 0, idade: 18, tot: { j: 0, g: 0, a: 0 }, temp: { j: 0, g: 0, a: 0, notas: [] }, hist: [], ultimo: null, trofeus: [], pais: j.pais || 'BRA' };
    // 12.0: propostas iniciais: os três clubes mais modestos da divisão mais baixa do país escolhido
    const ligas = DADOS.ligas.filter(l => l.pais === (j.pais || 'BRA')), baixa = ligas.sort((a, b) => b.nivel - a.nivel)[0].id;
    W.propostas = W.clubs.filter(c => c.lg === baixa).sort((a, b) => a.base - b.base).slice(0, 3).map(c => c.id);
    W.propostas.forEach(id => mdGaranteElenco(W.clubs[id]));
  } finally { MG = old; mgNames = null }
  CR = W; crSave();
}
function crAssina(cid, texto) {
  const p = crMe(), de = p.clube != null ? CR.clubs[p.clube] : null, para = CR.clubs[cid];
  emCR(() => mdGaranteElenco(para));
  if (de && de.squad) de.squad = de.squad.filter(i => i !== p.id);
  para.squad.push(p.id); p.clube = cid; CR.user = cid;
  emCR(() => mgNews(texto || `✍️ ${p.nome} assina com o ${para.name}!`));
  CR.propostas = null;
  // primeira assinatura: monta a temporada do mundo inteiro
  if (!CR.cal || !CR.cal.length) emCR(() => { mdMontaTemporada(); mdAvanca() });
}
// "Rumo ao topo": as etapas da carreira, do clube pequeno à Bola de Ouro
function crTopo() {
  const J = CR.jog, tr = J.trofeus || [], c = CR.user >= 0 ? crClube() : null, h = J.hist || [];
  const nv = id => id && MD.liga(id) ? MD.liga(id).nivel : 9;
  const emCopa = c && CR.copas && DADOS.copas.some(cp => CR.copas[cp.id] && CR.copas[cp.id].ids.includes(c.id));
  return [
    ['Estrear como profissional', CR.user >= 0 || h.length > 0],
    ['Jogar a 1ª divisão do país', (c && nv(c.lg) === 1) || h.some(x => nv(x.lg) === 1)],
    ['Disputar uma copa continental', emCopa || h.some(x => x.copa)],
    ['Ser campeão de uma 1ª divisão', tr.some(x => x.tipo === 'liga' && nv(x.chave) === 1)],
    ['Ganhar a copa continental principal', tr.some(x => x.tipo === 'copa' && MD.copa(x.chave).tipo === 'principal')],
    [`Ganhar a ${DADOS.mundial.nome}`, tr.some(x => x.tipo === 'mundial')],
    ['Ganhar a Bola de Ouro', tr.some(x => /Bola de Ouro/.test(x.t) && !/º/.test(x.t))]
  ];
}
function crTopoHTML() {
  const t = crTopo(), n = t.filter(x => x[1]).length;
  return `<div class='card2'><div class='lbl' style='margin:0 0 4px'>🚀 Rumo ao topo · ${n}/${t.length}</div><div class='crbar'><i style='width:${n / t.length * 100}%'></i></div><div class='crtopo'>${t.map(([txt, ok]) => `<div class='${ok ? 'ok' : ''}'><b>${ok ? '✅' : '⬜'}</b><span>${txt}</span></div>`).join('')}</div></div>`;
}
// títulos do clube do jogador viram troféus dele
function crConq() {
  const J = CR.jog; J.trofeus = J.trofeus || [];
  (CR.conq || []).forEach(x => { if (!J.trofeus.some(y => y.s === CR.season && y.t === x.t)) J.trofeus.unshift({ s: CR.season, t: x.t, ic: x.ic, tipo: x.tipo, chave: x.chave, c: crClube().name }) });
}
// 12.0: carreira antiga (11.x) entra no mundo novo com o jogador, a história e os troféus
function crMigra(pais, fmt) {
  try { localStorage.setItem('sd27_car_bak11', JSON.stringify(CR)) } catch (e) { }
  const velho = CR, J = velho.jog, me = velho.pl[velho.me], W = mdNovoMundo(fmt), old = MG; MG = W; mgNames = new Set();
  try {
    const id = W.nid++;
    W.pl[id] = { ...me, id, clube: null, g: 0, j: 0, car: true };
    W.me = id; W.jog = J; W.premios = velho.premios || []; W.treinoR = -1; W.season = (velho.season || 1) + 1; W.contaJ = W.season;
    W.news = (velho.news || []).slice(0, 8); W.migrado = 11;
    J.temp = { j: 0, g: 0, a: 0, notas: [] }; J.ultimo = null; J.trofeus = J.trofeus || []; J.pais = pais;
    W.propostas = W.clubs.filter(c => c.lg && c.lg.slice(0, 3) === pais).sort((a, b) => Math.abs(a.base + 3 - J.ovr) - Math.abs(b.base + 3 - J.ovr)).slice(0, 3).map(c => c.id);
    W.propostas.forEach(i => mdGaranteElenco(W.clubs[i]));
    mgNews(`🌍 ${J.nome} chega ao novo mundo do SoccerDraft.`);
  } finally { MG = old; mgNames = null }
  CR = W; crSave();
}
function crTelaMigra() {
  const M = $('#mgr'), J = CR.jog; M.classList.add('open');
  if (!DADOS) { M.innerHTML = `<div class='lgw'><div class='card2'>Carregando o mundo…</div></div>`; return setTimeout(crRender, 300) }
  M.innerHTML = `<div class='lgw'><div class='mgtop'><button class='icbtn' data-c='home' title='Tela inicial'>🏠</button><div class='mgid'>${crCarta(J, null, 'mini')}<div><b>${esc(J.nome)} · ${J.num}</b><small>Atualização 12.0 · o mundo do SoccerDraft</small></div></div></div>
   <div class='card2'><div class='big2'>🌍 Chegou o mundo novo!</div><p>Agora são <b>10 países</b>, <b>17 ligas com acesso e rebaixamento</b>, quatro copas continentais e a ${DADOS.mundial.nome}.</p>
   <p><b>${esc(J.nome)}</b> continua com tudo: geral ${J.ovr}, atributos, visual, história, prêmios e troféus. Os clubes da liga antiga ficam para trás e você escolhe em que país quer jogar agora: três clubes do seu nível vão fazer propostas.</p>
   <p class='lbl' style='text-align:left'>Uma cópia da carreira antiga fica guardada no aparelho.</p>
   <span class='opl'>País</span><div class='tac wz'>${DADOS.paises.map(p => `<button class='chip ${crMigP === p.id ? 'on' : ''}' data-crmp='${p.id}'>${p.bandeira} ${p.nome}</button>`).join('')}</div>
   <span class='opl' style='margin-top:10px'>Formato da temporada</span><div class='tac wz'>${[['curta', 'Curta · turno único'], ['completa', 'Completa · turno e returno']].map(([k, t]) => `<button class='chip ${crMigF === k ? 'on' : ''}' data-crmf='${k}'>${t}</button>`).join('')}</div>
   <button class='btn-play' data-crmig='1' style='margin-top:12px'>🌍 Ver as propostas</button></div></div>`;
}
$('#mgr').addEventListener('click', e => {
  if (MODO !== 'carreira' || !CR || CR.v !== 1) return;
  const p = e.target.closest('[data-crmp]'), f = e.target.closest('[data-crmf]'), ok = e.target.closest('[data-crmig]');
  if (p) { SFX.click(); crMigP = p.dataset.crmp; return crTelaMigra() }
  if (f) { SFX.click(); crMigF = f.dataset.crmf; return crTelaMigra() }
  if (ok) { SFX.goal(true); crMigra(crMigP, crMigF); crEscolheClube() }
});
function crXI() {
  return emCR(() => {
    const c = crClube(), sl = slots(c.form), xi = mgMelhorXI(c, c.form), me = crMe();
    if (Object.values(xi).includes(me.id)) return xi;
    // o jogador da carreira sempre começa jogando: entra no lugar do pior da posição dele
    const cand = sl.filter(s => s.role === me.pos).sort((a, b) => (mgPl(xi[a.k]) ? mgPl(xi[a.k]).ovr : 0) - (mgPl(xi[b.k]) ? mgPl(xi[b.k]).ovr : 0));
    const s = cand[0] || sl.filter(s => s.role !== 'GOL').slice(-1)[0];
    xi[s.k] = me.id;
    return xi;
  });
}
const crFixture = () => emCR(() => mgFixture());

/* ----- partida ----- */
function crPlay(mode) {
  const f = crFixture(); if (!f) return;
  const c = crClube(), o = CR.clubs[f.oi], J = CR.jog, fis = crFisico(J), xi = crXI();
  mgGuarda();
  lineup = {}; bench = {}; pend = {}; sel = null;
  form = c.form; kit = { ...c.kit }; teamName = c.name; tactic = 'bal'; tacExtra = null;
  const mk = p => {
    const q = { id: P.length, fid: p.fid, mid: p.id, name: p.nome, role: p.pos, s: estr(p.ovr), stam: 100, jogosFora: 0, tier: 'PRETO', xpTreino: 0 };
    if (p.car) Object.assign(q, { car: true, look: crLook(J), num: J.num, spdMul: fis.spdMul, forca: fis.forca, at: { ...J.at }, manga: J.manga || 'auto' });
    P.push(q); return q.id;
  };
  emCR(() => { slots(form).forEach(s => { const p = mgPl(xi[s.k]); if (p) lineup[s.k] = mk(p) }) });
  const ps = emCR(() => mgTimeJogo(o));
  opp = { name: o.name, crest: o.crest, kit: kitPartida(o.kit, kit), form: o.form, players: ps, avg: avgOf(ps.map(p => p.s)) + (f.casa || f.neutro ? 0 : .15), res: null, cid: o.id };
  lgCtx = { kind: f.ko ? 'copa' : 'league', car: true, label: f.label + (f.neutro ? ' · campo neutro' : f.casa ? ' · em casa' : ' · fora'), oi: f.oi };
  if (mode === 'play') showPlay();
  else if (mode === 'live') showLive();
  else { SFX.whistle(); const u = new Set(); play(u); opp.res.usedIds = [...u]; if (opp.res.gm > opp.res.go) SFX.goal(true); else SFX.whistleEnd(); lgQuick() }
}
// 12.1: o pós-jogo virou duas partes: crProcessa (tabela, nota, XP, calendário) e a tela.
// A simulação pelo calendário usa só a primeira.
function crProcessa(r, oi, f) {
  const J = CR.jog, me = crMe(), nome = me.nome, xiUser = Object.values(crXI());
  const pen = r.pen, won = r.gm > r.go || (r.gm === r.go && !!pen && pen.w === 1), emp = r.gm === r.go && !pen, cs = r.cs;
  let g = 0, a = 0, nota;
  if (cs) {
    g = cs.gols; a = cs.ast;
    nota = 6 + g * 1.2 + a * .8 + Math.min(.8, cs.desarmes * .25) + Math.min(.6, cs.passOk * .06) - Math.max(0, cs.passes - cs.passOk) * .05 + Math.min(.4, cs.chutes * .07) + (won ? .4 : emp ? 0 : -.3) - (cs.toques < 3 ? .6 : 0);
  } else {
    g = (r.ev || []).filter(e => e.me && e.n === nome).length;
    (r.ev || []).forEach(e => { if (e.me && e.n !== nome && Math.random() < ({ ATA: .22, MEI: .3, DEF: .08 }[J.pos] || .15)) a++ });
    nota = 6.2 + g * 1.2 + a * .8 + (won ? .4 : emp ? 0 : -.3) + (Math.random() - .5) * 1.2;
  }
  nota = Math.round(Math.max(3, Math.min(10, nota)) * 10) / 10;
  J.temp.j++; J.temp.g += g; J.temp.a += a; J.temp.notas.push(nota);
  J.tot.j++; J.tot.g += g; J.tot.a += a;
  emCR(() => { mdJogou(mgClub(oi)); xiUser.forEach(id => { const p = mgPl(id); if (p) p.j = (p.j || 0) + 1 }) });
  // 12.0: tabela, artilharia e o resto do calendário do mundo
  emCR(() => {
    const art = f.comp === 'L' ? MG.ligas[mdUserLg()].art : f.copa ? MG.copas[f.copa].art : null;
    (r.ev || []).forEach(e => { const c = mgClub(e.me ? MG.user : oi), p = c.squad && c.squad.map(mgPl).find(q => q && q.nome === e.n); if (p) mdGol(p, art) });
    const [x, y, gx, gy] = f.casa ? [MG.user, oi, r.gm, r.go] : [oi, MG.user, r.go, r.gm];
    const res = [x, y, gx, gy, pen ? (f.casa ? [pen.me, pen.op] : [pen.op, pen.me]) : null];
    if (f.copa) res.copa = f.copa; if (f.mundial) res.mundial = true;
    mdFechaEvento(res); mdAvanca();
    if (MG.oferta) MG.oferta = null;   // proposta por companheiro não faz sentido na carreira
    if (g >= 3) mgNews(`🎩 Hat-trick de ${nome}!`);
    else if (nota >= 8.5) mgNews(`⭐ ${nome} é eleito o melhor em campo (nota ${crNota(nota)}).`);
  });
  // evolução
  const ganho = Math.round(nota * 8 + g * 12 + a * 8 + (won ? 10 : emp ? 4 : 0));
  J.xp += ganho; let subiu = 0;
  const ovrAntes = J.ovr, ganhos = {};
  while (J.xp >= crNeed(J.ovr)) {
    J.xp -= crNeed(J.ovr);
    const k = crSorteiaAt(J); if (!k) break;
    J.at[k]++; ganhos[k] = (ganhos[k] || 0) + 1; J.ovr = crOvr(J);
  }
  subiu = J.ovr - ovrAntes;
  me.ovr = J.ovr;
  J.ultimo = { nota, g, a, gm: r.gm, go: r.go, op: CR.clubs[oi].name };
  crConq();
  const camp = emCR(() => mdConquistasHTML());
  if (CR.done && CR.fimFeito !== CR.season) crFimTemporada();
  crSave();
  const ln = [`${won ? '🏆 Vitória' : emp ? '🤝 Empate' : '😕 Derrota'} · ${r.gm} x ${r.go}${pen ? ` (pênaltis ${pen.me}–${pen.op})` : ''}`, `⭐ Sua nota: <b>${crNota(nota)}</b>${g ? ` · ⚽ ${g} gol${g > 1 ? 's' : ''}` : ''}${a ? ` · 🎯 ${a} assistência${a > 1 ? 's' : ''}` : ''}`];
  if (cs) ln.push(`<small style='color:var(--mut)'>Passes certos ${cs.passOk}/${cs.passes} · chutes ${cs.chutes} · desarmes ${cs.desarmes}</small>`);
  const gtxt = Object.entries(ganhos).map(([k, n]) => `${CR_AT.find(a => a[0] === k)[1]} +${n}`).join(' · ');
  ln.push(`✨ +${ganho} XP${gtxt ? ` · ${gtxt}` : ''}${subiu > 0 ? ` · <b style='color:#4ade80'>Geral subiu para ${J.ovr}!</b>` : ''}`);
  if (f.copa && !won && (f.ko || CR.copas[f.copa].fora.includes(CR.user))) ln.push(`❌ Fim da linha na ${esc(MD.copa(f.copa).nome)}.`);
  if (CR.done) ln.push(`🏁 Fim da temporada! Veja as propostas na aba Jogador.<div class='lbl' style='margin:10px 0 4px;text-align:left'>🏅 Prêmios da temporada ${CR.premios[0].s}</div>${crPremiosHTML(CR.premios[0])}`);
  return { ln, camp, won, nota, g, a };
}
function crAfterMatch() {
  const r = opp.res, oi = lgCtx.oi, f = crFixture();
  const x = crProcessa(r, oi, f);
  mgDevolve(); lgCtx = null; close(); crTab = 'jogador'; crRender();
  SFX.coin();
  if (x.camp) SFX.goal(true);
  msg(x.camp ? '🏆 Campeão!' : 'Pós-jogo', x.camp + x.ln.join('<br>'));
}
// jogos de cada jogador: soma 1 para os 11 do time que entrou em campo
function crConta(cid) { const c = mgClub(cid), xi = mgMelhorXI(c, c.form); Object.values(xi).forEach(id => { const p = mgPl(id); if (p) p.j = (p.j || 0) + 1 }) }
const crRuido = (id, s) => { const v = Math.sin(id * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v) - .5 };
/* Prêmios da temporada. Bola de Ouro, pela ordem pedida:
   1º geral (overall), 2º nota média da temporada, 3º títulos, 4º gols, e, acima de tudo,
   jogar num time de elite (3,8 a 5,0★). Fora da elite a pontuação despenca, a não ser que
   a temporada seja absurda (nota 8,2+ com 1 gol ou mais por jogo, ou geral 90+). */
function crPremios() {
  return emCR(() => {
    const J = CR.jog, S = MG.season, est = {}, ppg = {}, tj = {}, camps = new Set();
    DADOS.ligas.forEach(l => { const tb = mdTabela(l.id); if (tb[0]) camps.add(tb[0].c.id); tb.forEach(x => { ppg[x.c.id] = x.j ? x.p / x.j : 1.3; tj[x.c.id] = x.j }) });
    MG.clubs.forEach(c => { if (c.squad && c.lg) est[c.id] = Math.min(5, mgForca(c)) });
    const cand = [];
    MG.clubs.forEach(c => {
      if (!c.squad || !c.lg) return;
      const xi = new Set(Object.values(mgMelhorXI(c, c.form)));
      c.squad.forEach(id => {
        const p = mgPl(id); if (!p) return;
        const eu = id === CR.me;
        // carreiras antigas não contavam os jogos de todo mundo: estima pelo time titular
        let j = p.j || 0; if (MG.contaJ !== S && !eu) j = Math.max(j, Math.round(tj[c.id] * (xi.has(id) ? .9 : .2)));
        if (j < 6) return;
        const g = p.g || 0, gpg = g / j, ovr = eu ? J.ovr : p.ovr;
        const nota = eu && J.temp.notas.length ? crMedia(J.temp.notas)
          : Math.max(4.5, Math.min(9.5, 6 + (ovr - 68) * .045 + gpg * ({ ATA: 1.4, MEI: 1.7, DEF: 2.2, GOL: 0 }[p.pos] || 1.5) + (ppg[c.id] - 1.4) * .45 + crRuido(id, S) * .5));
        const star = est[c.id], tit = p.tit || 0, campeao = camps.has(c.id);
        const absurdo = (nota >= 8.2 && gpg >= 1) || ovr >= 90;
        const elite = star >= 3.8 ? 8 + (star - 3.8) * 4 : -(3.8 - star) * 14 * (absurdo ? .25 : 1);
        const score = (ovr - 60) + (nota - 6) * 7 + tit * 1.5 + (campeao ? 4 : 0) + g * .25 + elite + crRuido(id * 3, S) * .3;
        cand.push({ id, nome: p.nome, clube: c.name, cid: c.id, pos: p.pos, idade: p.idade, ovr, nota, g, j, gpg, star, tit, score });
      });
    });
    const top = (arr, f) => arr.slice().sort(f)[0] || null;
    const bola = cand.slice().sort((a, b) => b.score - a.score).slice(0, 3);
    const art = top(cand, (a, b) => b.g - a.g || a.j - b.j);
    const med = top(cand.filter(x => x.j >= 8), (a, b) => b.gpg - a.gpg);
    const atr = top(cand, (a, b) => b.ovr - a.ovr || b.nota - a.nota);
    const rev = top(cand.filter(x => x.idade <= 21), (a, b) => b.score - a.score);
    const lim = x => x && { id: x.id, nome: x.nome, clube: x.clube, pos: x.pos, ovr: x.ovr, nota: +x.nota.toFixed(2), g: x.g, j: x.j, star: +x.star.toFixed(1), tit: x.tit };
    return { s: S, bola: bola.map(lim), art: lim(art), med: lim(med), atr: lim(atr), rev: lim(rev) };
  });
}
function crPremiosHTML(pr) {
  if (!pr) return '';
  const eu = x => x && x.id === CR.me ? ' crme' : '';
  const ln = (ic, t, x, v) => x ? `<div class='crpr${eu(x)}'><span>${ic} ${t}</span><b>${esc(x.nome)}</b><small>${esc(x.clube)} · ${v}</small></div>` : '';
  const b = pr.bola;
  return `<div class='crprs'>${ln('🥇', 'Bola de Ouro', b[0], `geral ${b[0].ovr} · nota ${crNota(b[0].nota)} · ${b[0].g} gols · ${b[0].star}★`)}${ln('🥈', '2º lugar', b[1], `geral ${b[1] && b[1].ovr} · nota ${b[1] && crNota(b[1].nota)} · ${b[1] && b[1].star}★`)}${ln('🥉', '3º lugar', b[2], `geral ${b[2] && b[2].ovr} · nota ${b[2] && crNota(b[2].nota)} · ${b[2] && b[2].star}★`)}
  ${ln('👟', 'Artilheiro', pr.art, `${pr.art && pr.art.g} gols em ${pr.art && pr.art.j} jogos`)}${ln('📈', 'Melhor média de gols', pr.med, pr.med ? (pr.med.g / pr.med.j).toFixed(2).replace('.', ',') + ' por jogo' : '')}${ln('⭐', 'Melhor média de atributos', pr.atr, `geral ${pr.atr && pr.atr.ovr}`)}${ln('🌱', 'Revelação (até 21 anos)', pr.rev, `geral ${pr.rev && pr.rev.ovr} · nota ${pr.rev && crNota(pr.rev.nota)}`)}</div>`;
}
// ponto de atributo vindo dos jogos: sorteado pelo peso da posição (atacante melhora mais a finalização etc.)
function crSorteiaAt(J) {
  const w = CR_PESO[J.pos] || CR_PESO.MEI, ks = Object.keys(w).filter(k => J.at[k] < 99);
  if (!ks.length) return null;
  let r = Math.random() * ks.reduce((s, k) => s + w[k], 0);
  for (const k of ks) { r -= w[k]; if (r <= 0) return k }
  return ks[ks.length - 1];
}
// treino da semana: um por rodada, resultado simulado
function crTreinar(k) {
  const J = CR.jog, v0 = J.at[k];
  if (CR.treinoR === CR.round) return;
  CR.treinoR = CR.round;
  const r = Math.random(), p = Math.max(.12, Math.min(.95, (92 - v0) / 35)), nome = CR_AT.find(a => a[0] === k)[1];
  let q, g;
  if (r < .25) { q = 'Ótimo'; g = Math.random() < p ? 2 : 1 }
  else if (r < .8) { q = 'Bom'; g = Math.random() < p ? 1 : 0 }
  else { q = 'Fraco'; g = 0 }
  J.at[k] = Math.min(99, v0 + g);
  const xp = q === 'Fraco' ? 5 : 10; J.xp += xp;
  const ovrAntes = J.ovr; J.ovr = crOvr(J); crMe().ovr = J.ovr;
  crSave(); crRender(); if (g) SFX.coin(); else SFX.click();
  msg('🏋️ ' + CR_TREINO[k], `Treino <b>${q.toLowerCase()}</b>.<br>${g ? `${nome}: ${v0} → <b style='color:#4ade80'>${J.at[k]}</b>` : `${nome} ficou em ${v0}, mas você ganhou ritmo`} · +${xp} XP${J.ovr > ovrAntes ? `<br><b style='color:#4ade80'>Geral subiu para ${J.ovr}!</b>` : ''}`);
}
function crAtribHTML(J) {
  const treinou = CR.treinoR === CR.round, w = CR_PESO[J.pos] || CR_PESO.MEI;
  return `<div class='card2'><div class='lbl' style='margin:0 0 8px;text-align:left'>📊 Atributos <small>(os que mais pesam no seu geral estão em destaque)</small></div><div class='cratr'>${CR_AT.map(([k, n, ic]) => `<div class='cratl ${w[k] >= .2 ? 'imp' : ''}'><span>${ic} ${n}</span><b>${J.at[k]}</b><i><u style='width:${J.at[k]}%;background:${J.at[k] >= 80 ? 'var(--acc)' : J.at[k] >= 65 ? 'color-mix(in srgb,var(--acc) 60%,#facc15)' : J.at[k] >= 50 ? '#facc15' : '#f97316'}'></u></i></div>`).join('')}</div></div>
  <div class='card2'><div class='lbl' style='margin:0 0 8px;text-align:left'>🏋️ Treino da semana ${treinou ? `<small>· feito. O próximo libera depois do jogo.</small>` : `<small>· escolha um (1 por rodada)</small>`}</div><div class='crtre'>${CR_AT.map(([k, n, ic]) => `<button class='chip crtb' data-c='treino' data-v='${k}' ${treinou ? 'disabled' : ''}><span>${ic} ${CR_TREINO[k]}</span><small>${n} ${J.at[k]}</small></button>`).join('')}</div></div>`;
}
function crFimTemporada() {
  CR.fimFeito = CR.season;
  const J = CR.jog, c = crClube();
  // título para todo o elenco campeão (de cada liga e de cada copa), inclusive você
  emCR(() => {
    const ids = [...DADOS.ligas.map(l => MG.ligas[l.id].camp), ...DADOS.copas.map(cp => MG.copas[cp.id].camp)].filter(x => x != null);
    ids.forEach(cid => (mgClub(cid).squad || []).forEach(id => { const p = mgPl(id); if (p) p.tit = (p.tit || 0) + 1 }));
  });
  crConq();
  const pr = crPremios(); CR.premios = CR.premios || []; CR.premios.unshift(pr); CR.premios = CR.premios.slice(0, 12);
  [['bola', '🥇 Bola de Ouro'], ['art', '👟 Artilheiro'], ['med', '📈 Melhor média de gols'], ['atr', '⭐ Melhor média de atributos'], ['rev', '🌱 Revelação']].forEach(([k, t]) => {
    const w = k === 'bola' ? pr.bola[0] : pr[k];
    if (w && w.id === CR.me) J.trofeus.unshift({ s: CR.season, t, c: c.name });
  });
  if (pr.bola[1] && pr.bola[1].id === CR.me) J.trofeus.unshift({ s: CR.season, t: '🥈 2º na Bola de Ouro', c: c.name });
  else if (pr.bola[2] && pr.bola[2].id === CR.me) J.trofeus.unshift({ s: CR.season, t: '🥉 3º na Bola de Ouro', c: c.name });
  emCR(() => mgNews(`🥇 ${pr.bola[0].nome} (${pr.bola[0].clube}) ganha a Bola de Ouro da temporada ${CR.season}!`));
  const copa = DADOS.copas.find(cp => CR.copas[cp.id].ids.includes(c.id));
  J.hist.unshift({ s: CR.season, clube: c.name, cid: c.id, lg: c.lg, copa: copa ? copa.id : null, j: J.temp.j, g: J.temp.g, a: J.temp.a, n: crMedia(J.temp.notas), pos: CR.pos, camp: CR.campeao === CR.user });
  // propostas do mundo inteiro, do nível do jogador (um pouco acima, para subir)
  const ok = CR.clubs.filter(x => x.lg && x.id !== CR.user && x.base >= J.ovr - 9 && x.base <= J.ovr + 3);
  const cand = (ok.length >= 3 ? ok : CR.clubs.filter(x => x.lg && x.id !== CR.user).sort((a, b) => Math.abs(a.base + 3 - J.ovr) - Math.abs(b.base + 3 - J.ovr)).slice(0, 8)).sort((a, b) => b.base - a.base).slice(0, 8);
  CR.propostas = shuf(cand).slice(0, J.ovr >= 64 ? 3 : 2).sort((a, b) => b.base - a.base).map(x => x.id);
}
function crNovaTemporada(destino) {
  const J = CR.jog, me = crMe();
  if (destino != null && destino !== CR.user) crAssina(destino, `✍️ ${me.nome} troca o ${crClube().name} pelo ${CR.clubs[destino].name}!`);
  CR.propostas = null;
  const ov = me.ovr;
  emCR(() => mgNovaTemporada());
  CR.contaJ = CR.season;
  J.idade++; me.idade = J.idade; me.ovr = ov; me.g = 0; me.j = 0;
  if (J.idade > 30) { let n = rint(1, Math.min(4, J.idade - 30)) * 3; while (n-- > 0) { const k = pick(['vel', 'vel', 'fis', 'fis', 'dri', 'fin', 'def']); J.at[k] = Math.max(35, J.at[k] - 1) } J.ovr = crOvr(J); me.ovr = J.ovr }
  J.temp = { j: 0, g: 0, a: 0, notas: [] }; J.ultimo = null; CR.campeao = null; CR.treinoR = -1;
  crSave();
}

/* ----- telas ----- */
function crHeader() {
  const c = crClube(), J = CR.jog, f = CR.user >= 0 ? crFixture() : null;
  const tabs = [['jogador', '👤 Jogador'], ['temporada', '🏆 Temporada'], ['torneios', '🌟 Torneios'], ['calendario', '📅 Calendário'], ['visual', '🎨 Visual']];
  return `<div class='mgtop'><button class='icbtn' data-c='home' title='Tela inicial'>🏠</button><div class='mgid'>${crCarta(J, c ? c.kit : null, 'mini')}<div><b>${esc(J.nome)} · ${J.num}</b><small>${CR_POSN[J.pos]} · ${J.idade} anos · ${c ? esc(c.name) + ' · ' + esc(MD.liga(c.lg).curto) : 'sem clube'} · temporada ${CR.season}</small></div></div>${admin ? `<button class='icbtn' data-md='admin' title='Teste do mundo'>🛠️</button>` : ''}${f ? `<button class='chip on mgnext' data-c='tab' data-v='temporada'>⚽ Próximo jogo</button>` : ''}</div>
  <div class='tac mgtabs'>${tabs.map(([k, t]) => `<button class='chip ${crTab === k ? 'on' : ''}' data-c='tab' data-v='${k}'>${t}</button>`).join('')}</div>`;
}
function crRender() {
  const M = $('#mgr'); M.classList.add('open');
  cancelAnimationFrame(crRaf);
  if (!CR) return crWizard();
  if (CR.v !== 2) return crTelaMigra();
  if (CR.user < 0) return crEscolheClube();
  if (crTab === 'visual' && !CRW) CRW = { ...CR.jog };
  if (crTab !== 'visual') CRW = null;
  let h = `<div class='lgw'>` + crHeader();
  h += ({ jogador: crTelaJogador, temporada: crTelaTemporada, torneios: () => emCR(() => mdTorneiosHTML('c')), copas: () => emCR(() => mdTorneiosHTML('c')), mundo: () => emCR(() => mdTorneiosHTML('c')), calendario: () => emCR(() => mdCalTela()), visual: () => crEditorHTML(true) }[crTab] || crTelaJogador)();
  const sc = M.dataset.tab === 'c' + crTab ? M.scrollTop : 0;
  M.innerHTML = h + `</div>`; M.dataset.tab = 'c' + crTab; M.scrollTop = sc;
  if (crTab === 'visual') crLigaEditor(true);
}
function crEscolheClube() {
  const M = $('#mgr'), J = CR.jog;
  M.innerHTML = `<div class='lgw'><div class='mgtop'><button class='icbtn' data-c='home' title='Tela inicial'>🏠</button><div class='mgid'>${crCarta(J, null, 'mini')}<div><b>${esc(J.nome)} · ${J.num}</b><small>${CR_POSN[J.pos]} · ${J.idade} anos · geral ${J.ovr}</small></div></div></div>
  <div class='card2'><div class='lbl' style='margin:0 0 8px'>📨 Três clubes querem você. Escolha onde começar.</div><div class='crofs'>${CR.propostas.map(id => { const c = CR.clubs[id]; return `<button class='item2 crof' data-c='assina' data-v='${id}'>${ID.escudoSVG(c.crest, 'escudo vsb')}<span class='nm'><b>${esc(c.name)}</b><small>${esc(MD.liga(c.lg).nome)} · força ${emCR(() => mdForca(c)).toFixed(1)} ★ <i class='sw2' style='background:${c.kit.a}'></i><i class='sw2' style='background:${c.kit.b}'></i></small></span></button>` }).join('')}</div>
  <div class='acts' style='margin-top:10px'><button class='chip' data-c='reset'>${crConf ? 'Toque de novo para apagar' : '🗑️ Recomeçar'}</button></div></div></div>`;
  M.classList.add('open');
}
function crTelaJogador() {
  const J = CR.jog, c = crClube(), f = crFixture(), fis = crFisico(J), need = crNeed(J.ovr), med = crMedia(J.temp.notas);
  const t = (v, l, cls) => `<div class='ptile ${cls || ''}'><b>${v}</b><small>${l}</small></div>`;
  let h = `<div class='lgcols'><div class='lgc'><div class='card2 crhero'>${crCarta(J, c.kit, 'big')}<div class='crherod'><div class='crovr'><b>${J.ovr}</b><small>geral</small></div><div class='pnome'>${esc(J.nome)}</div><div class='lbl' style='text-align:left;margin:2px 0 6px'>Camisa ${J.num} · ${CR_POSN[J.pos]} · ${J.alt} cm · ${J.peso} kg</div>
    <div class='crxp'><i style='width:${Math.min(100, J.xp / need * 100)}%'></i></div><div class='lbl' style='text-align:left;margin:4px 0 0'>${J.xp}/${need} XP para o próximo ponto de atributo · corpo: veloc. ${crPct(fis.spdMul - 1)}, força ${crPct(fis.forca)}</div></div></div>
    <div class='ptiles crtiles'>${t(J.temp.j, 'jogos')}${t(J.temp.g, 'gols')}${t(J.temp.a, 'assist.')}${t(crNota(med), 'nota média', med >= 7 ? 'v' : med && med < 6 ? 'd' : '')}</div>`;
  if (J.ultimo) { const u = J.ultimo; h += `<div class='card2'><div class='lbl' style='margin:0 0 4px;text-align:left'>Último jogo · ${u.gm} x ${u.go} contra ${esc(u.op)}</div><div class='ev'>⭐ Nota ${crNota(u.nota)}${u.g ? ` · ⚽ ${u.g}` : ''}${u.a ? ` · 🎯 ${u.a}` : ''}</div></div>` }
  if (f) {
    const o = CR.clubs[f.oi];
    h += `<div class='card2'><div class='lbl' style='margin:0 0 8px'>${esc(f.label)}${f.neutro ? ' · campo neutro' : f.casa ? ' · em casa' : ' · fora'}${f.ko ? ' · se empatar, pênaltis' : ''}</div><div class='vs'><div class='tm'>${mgCrest(c, 'vsb')}<b>${esc(c.name)}</b></div><div class='vsx'>VS</div><div class='tm'>${mgCrest(o, 'vsb')}<b>${esc(o.name)}</b><span>${emCR(() => mdForca(o)).toFixed(1)} ★</span></div></div>
    <div class='modes'><button class='chip play wide' data-c='jogar' data-v='play'>🏃 Jogar com meu jogador</button><button class='chip on' data-c='jogar' data-v='quick'>⚡ Simular</button></div>
    <div class='tac crcam'><span class='lbl' style='margin:0'>📷 Câmera</span><button class='chip ${(opts.camCar || 'bola') === 'bola' ? 'on' : ''}' data-c='cam' data-v='bola'>Na bola</button><button class='chip ${opts.camCar === 'jogador' ? 'on' : ''}' data-c='cam' data-v='jogador'>No meu jogador</button></div></div>`;
  } else if (CR.done) {
    if (CR.premios && CR.premios[0] && CR.premios[0].s === CR.season) h += `<div class='card2'><div class='lbl' style='margin:0 0 6px;text-align:left'>🏅 Prêmios da temporada ${CR.season}</div>${crPremiosHTML(CR.premios[0])}</div>`;
    h += emCR(() => mdResumoHTML());
    h += `<div class='card2'><div class='lbl' style='margin:0 0 6px;text-align:left'>🏁 Temporada ${CR.season} encerrada · ${esc(c.name)} em ${CR.pos}º${CR.campeao === CR.user ? ' · CAMPEÃO! 🏆' : ''}</div><div class='lbl' style='margin:0 0 8px;text-align:left'>📨 Propostas para a próxima temporada</div>
    <button class='item2 crof' data-c='fica'>${mgCrest(c, 'vsb')}<span class='nm'><b>Ficar no ${esc(c.name)}</b><small>Renovar contrato</small></span></button>
    ${(CR.propostas || []).map(id => { const x = CR.clubs[id]; return `<button class='item2 crof' data-c='muda' data-v='${id}'>${mgCrest(x, 'vsb')}<span class='nm'><b>${esc(x.name)}</b><small>${esc(MD.liga(x.lg).nome)} · força ${emCR(() => mdForca(x)).toFixed(1)} ★</small></span></button>` }).join('')}</div>`;
  }
  h += crTopoHTML();
  h += `</div><div class='lgc'>` + crAtribHTML(J);
  h += `<div class='card2'><div class='lbl' style='margin:0 0 6px'>📜 Carreira · ${J.tot.j} jogos · ${J.tot.g} gols · ${J.tot.a} assistências</div>${J.hist.length ? `<div class='tw'><table class='lt'><tr><th>Temp.</th><th style='text-align:left'>Clube</th><th>J</th><th>G</th><th>A</th><th>Nota</th><th>Pos.</th></tr>${J.hist.map(x => `<tr><td>${x.s}</td><td class='tn'>${esc(x.clube)}${x.lg ? ' <small>' + esc(MD.liga(x.lg).curto) + '</small>' : ''}${x.camp ? ' 🏆' : ''}</td><td>${x.j}</td><td>${x.g}</td><td>${x.a}</td><td>${crNota(x.n)}</td><td>${x.pos}º</td></tr>`).join('')}</table></div>` : `<div class='ev'>Primeira temporada. A história começa agora.</div>`}</div>`;
  const tr = J.trofeus || [], nt = crMe().tit || 0;
  h += `<div class='card2'><div class='lbl' style='margin:0 0 6px'>🏆 Sala de troféus · ${nt} título${nt === 1 ? '' : 's'} de liga</div>${tr.length ? `<div class='crtrof'>${tr.map(x => `<div><b>${x.ic ? x.ic + ' ' : ''}${esc(x.t)}</b><small>Temporada ${x.s} · ${esc(x.c)}</small></div>`).join('')}</div>` : `<div class='ev'>Nenhum troféu ainda. A Bola de Ouro olha primeiro o geral, depois a nota da temporada, os títulos e os gols, e quase sempre vai para quem joga num time de elite (3,8★ ou mais).</div>`}</div>`;
  h += `<div class='card2'><div class='lbl' style='margin:0 0 6px'>📰 Notícias</div>${CR.news.slice(0, 8).map(n => `<div class='ev'><small style='color:var(--mut)'>T${n.s} · R${n.r}</small> ${esc(n.t)}</div>`).join('')}</div>`;
  h += `<div class='acts'><button class='chip' data-c='reset'>${crConf ? 'Toque de novo para apagar' : '🗑️ Nova carreira'}</button>${J.idade >= 34 ? `<button class='chip' data-c='aposenta'>👴 Pendurar as chuteiras</button>` : ''}</div></div></div>`;
  return h;
}
function crTelaTemporada() {
  const h = emCR(() => {
    const lu = mdUserLg(), L = MG.ligas[lu], lg = MD.liga(lu), f = mgFixture(), u = mgClub(MG.user);
    let h = `<div class='lgcols'><div class='lgc'>`;
    if (f) {
      const o = mgClub(f.oi);
      h += `<div class='card2'><div class='lbl' style='margin:0 0 8px'>${esc(f.label)}${f.neutro ? ' · campo neutro' : f.casa ? ' · em casa' : ' · fora'}</div><div class='vs'><div class='tm'>${mgCrest(u, 'vsb')}<b>${esc(u.name)}</b></div><div class='vsx'>VS</div><div class='tm'>${mgCrest(o, 'vsb')}<b>${esc(o.name)}</b><span>${mdForca(o).toFixed(1)} ★</span></div></div>
      <div class='modes'><button class='chip play wide' data-c='jogar' data-v='play'>🏃 Jogar com meu jogador</button><button class='chip on' data-c='jogar' data-v='quick'>⚡ Simular</button></div></div>`;
    } else if (MG.done) h += mdResumoHTML() + `<div class='card2'><button class='chip on' data-c='tab' data-v='jogador' style='width:100%'>📨 Ver propostas e seguir carreira</button></div>`;
    if (MG.last.length) h += `<div class='card2'><div class='lbl' style='margin:0 0 6px'>Última rodada da liga</div>${MG.last.map(x => mdLinhaJogo(x, x[0] === MG.user || x[1] === MG.user)).join('')}</div>`;
    h += `<div class='card2'><div class='lbl' style='margin:0 0 6px'>⚽ Artilharia</div>${mdArtHTML(L.art, 10)}</div>`;
    h += `</div><div class='lgc'><div class='card2'><div class='lbl' style='margin:0 0 6px'>${esc(lg.nome)} · ${MG.fmt === 'completa' ? 'turno e returno' : 'turno único'} · rodada ${L.r}/${L.fx.length}</div>${mdTabelaHTML(lu)}</div></div></div>`;
    return h;
  });
  return h + (CR.premios && CR.premios.length ? `<div class='card2'><div class='lbl' style='margin:0 0 6px'>🏅 Prêmios individuais</div>${CR.premios.slice(0, 5).map(p => `<div class='lbl' style='margin:8px 0 4px;text-align:left'>Temporada ${p.s}</div>${crPremiosHTML(p)}`).join('')}</div>` : '');
}

/* ----- cliques ----- */
$('#mgr').addEventListener('click', e => {
  if (MODO !== 'carreira') return;
  const w = e.target.closest('[data-cw]'), b = e.target.closest('[data-c]');
  if (w && CRW) {
    const k = w.dataset.cw, v = w.dataset.v, editando = !!CR && CR.user >= 0;
    SFX.click();
    if (k === 'cor') CRW[w.dataset.k] = v;
    else if (k === 'pos') CRW.pos = CR_POS[+v][0];
    else if (k === 'pais') CRW.pais = DADOS.paises[+v].id;
    else if (k === 'fmt') CRW.fmt = +v ? 'completa' : 'curta';
    else if (k === 'hs') { if (CRW.hs !== +v) CRW.hv = 0; CRW.hs = +v }
    else if (k === 'hv') CRW.hv = +v;
    else if (k === 'barba') CRW.bd = !CRW.bd;
    else if (k === 'manga') CRW.manga = v;
    else if (k === 'ac') { CRW.ac = { ...(CRW.ac || {}) }; CRW.ac[w.dataset.k] = v || null }
    else if (k === 'num') CRW.num = Math.max(1, Math.min(99, (CRW.num || 1) + +v));
    else if (k === 'rndnome') CRW.nome = pick(FN) + ' ' + pick(LN);
    else if (k === 'ok') {
      const nome = (CRW.nome || '').trim();
      if (nome.length < 3) { $('#crerr').textContent = 'O nome precisa de pelo menos 3 letras.'; return }
      CRW.nome = nome;
      if (editando) {
        const J = CR.jog, nomeAntigo = J.nome;
        ['nome', 'num', 'sk', 'hs', 'hv', 'hc', 'ec', 'bd', 'alt', 'peso', 'manga'].forEach(x => J[x] = CRW[x]);
        J.ac = { ...(CRW.ac || {}) };
        crMe().nome = J.nome;
        if (nomeAntigo !== J.nome) emCR(() => mgNews(`📝 ${nomeAntigo} agora é ${J.nome}.`));
        crSave(); CRW = null; crTab = 'jogador'; SFX.coin(); crRender();
      } else { if (!DADOS) { $('#crerr').textContent = 'Carregando o mundo… toque de novo.'; return } crCriarMundo(CRW); CRW = null; SFX.goal(true); crEscolheClube() }
      return;
    }
    return crRedesenhaEditor(editando);
  }
  if (!b || !CR && b.dataset.c !== 'home') return;
  const a = b.dataset.c, v = b.dataset.v;
  if (a !== 'reset') crConf = 0;
  SFX.click();
  switch (a) {
    case 'home': cancelAnimationFrame(crRaf); showHome(); break;
    case 'tab': crTab = v; crRender(); break;
    case 'jogar': crPlay(v); break;
    case 'treino': crTreinar(v); break;
    case 'cam': opts.camCar = v; saveOpts(); crRender(); break;
    case 'assina': crAssina(+v); crTab = 'jogador'; crSave(); SFX.goal(true); crRender(); break;
    case 'fica': crNovaTemporada(null); crRender(); break;
    case 'muda': crNovaTemporada(+v); SFX.coin(); crRender(); break;
    case 'aposenta': {
      const J = CR.jog;
      msg('Fim de carreira', `${esc(J.nome)} pendura as chuteiras aos ${J.idade} anos.<br>${J.tot.j} jogos · ${J.tot.g} gols · ${J.tot.a} assistências.<br>Obrigado pelo futebol!`);
      CR = null; try { localStorage.removeItem(CR_KEY) } catch (_) { }
      crRender(); break;
    }
    case 'reset': if (!crConf) { crConf = 1; CR.user < 0 ? crEscolheClube() : crRender() } else { crConf = 0; CR = null; CRW = null; try { localStorage.removeItem(CR_KEY) } catch (_) { } crWizard() } break;
  }
});

/* ----- ligações com o resto do jogo ----- */
{
  const _am = lgAfterMatch;
  lgAfterMatch = function () { if (lgCtx && lgCtx.car) return crAfterMatch(); return _am() };
  const _rl = renderLeague;
  renderLeague = function () { if (MODO === 'carreira') { mgDevolve(); return crRender() } return _rl() };
  const _mc = meCrest;
  meCrest = function () { return MODO === 'carreira' && CR && CR.user >= 0 ? crClube().crest : _mc() };
}
function entrarCarreira() {
  SFX.unlock(); MODO = 'carreira';
  $('#lg').classList.remove('open');
  stopDemo(); SFX.whistle(false);
  $('#home').classList.add('hide'); SFX.setHome(false);
  crTab = 'jogador'; crRender();
}
$('#modeCar').onclick = entrarCarreira;
