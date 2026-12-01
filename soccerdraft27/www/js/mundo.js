/* =====================================================================
   12.0 · O MUNDO: 10 países, 17 ligas com acesso e rebaixamento, 4 copas continentais e a Supertaça Global.
   Os dados (países, ligas, copas, clubes, prêmios) ficam em dados/mundo.json.
   O Manager e a Carreira usam o mesmo mundo (o mesmo formato de save, v: 2). As funções daqui trabalham
   sempre no MG da vez (a Carreira troca o MG pelo mundo dela com emCR, como já fazia).

   Calendário de uma temporada: as rodadas da liga do usuário, com 6 datas de copa no meio
   (3 rodadas de grupo, quartas, semifinal e final) e a Supertaça Global no fim.
   As outras ligas andam junto, na mesma proporção, e terminam junto.
   Só os clubes que importam têm elenco de verdade (a liga do usuário, os clubes de copa e quem já
   cruzou o caminho dele). Os outros jogam pela força do clube, sem gastar memória.
   ===================================================================== */
let DADOS = null;
(function () {
  try { const x = new XMLHttpRequest(); x.open('GET', 'dados/mundo.json', false); x.send(); if (x.responseText) DADOS = JSON.parse(x.responseText) } catch (e) { }
  if (!DADOS) try { fetch('dados/mundo.json').then(r => r.json()).then(d => { DADOS = d }).catch(() => { }) } catch (e) { }
})();
const MD = {
  liga: id => DADOS.ligas.find(l => l.id === id),
  pais: id => DADOS.paises.find(p => p.id === id),
  copa: id => DADOS.copas.find(c => c.id === id),
  prem: nivel => DADOS.premios[String(Math.min(4, nivel))]
};
const MD_ELENCO = ['GOL', 'GOL', 'GOL', 'DEF', 'DEF', 'DEF', 'DEF', 'DEF', 'DEF', 'DEF', 'DEF', 'MEI', 'MEI', 'MEI', 'MEI', 'MEI', 'MEI', 'MEI', 'MEI', 'ATA', 'ATA', 'ATA', 'ATA', 'ATA', 'ATA'];   // 25
const MD_FASES = ['1ª rodada dos grupos', '2ª rodada dos grupos', '3ª rodada dos grupos', 'Quartas de final', 'Semifinal', 'Final'];
const MD_GRUPO = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
const MD_LETRA = 'ABCD';
let mdVer = { pais: null, liga: null, copa: null, sub: 'tabela' };

/* ---------- clubes ---------- */
function mdClubeDados(d, id) {
  const pal = { p: d.cores[0], s: d.cores[1], a: d.cores[2] };
  return { id, did: d.id, name: d.nome, sigla: d.sigla, cidade: d.cidade, crest: { forma: d.escudo.forma, div: d.escudo.div, simb: d.escudo.simb, c1: pal.p, c2: d.escudo.div === 0 ? pal.p : pal.s, c3: pal.a, sig: d.sigla }, pal, kit: { a: pal.p, b: pal.s, pattern: d.padrao }, cash: R2(3 + (d.forca - 44) * .9), form: Object.keys(FORM)[id % 7], squad: null, base: d.forca, lg: d.liga };
}
// elenco de 25 (3 goleiros, 8 defensores, 8 meias, 6 atacantes) para quem ainda não tem
function mdGaranteElenco(c) {
  if (c.squad) return c;
  c.squad = [];
  MD_ELENCO.forEach((pos, i) => { const p = mgNovoJog(MG, pos, c.base + (i % 3 === 0 ? 3 : i % 3 === 1 ? 0 : -5), c.id); c.squad.push(p.id) });
  return c;
}
// todo elenco tem pelo menos 23: 11 titulares, 9 no banco e 3 não relacionados
function mdCompletaElenco(c, idade) {
  if (!c.squad) return 0;
  let n = 0;
  const falta = () => Object.keys(MIN_POS).find(pos => mgContaPos(c, pos) < MIN_POS[pos]) || ['GOL', 'DEF', 'DEF', 'MEI', 'MEI', 'ATA'][c.squad.length % 6];
  while (c.squad.length < MIN_ELENCO) {
    const p = mgNovoJog(MG, falta(), c.base - 6, c.id, idade || rint(17, 19)); c.squad.push(p.id); n++;
  }
  return n;
}
const mdTemElenco = c => !!(c && c.squad && c.squad.length >= 11);
// força para o simulador: com elenco, o melhor time; sem elenco, a força do clube
function mdForca(c) { return mdTemElenco(c) ? mgForca(c) : estr(c.base + 3) }
const mdLigaDe = id => MG.clubs[id] && MG.clubs[id].lg;
const mdUserLg = () => mdLigaDe(MG.user);

// coloca um clube numa liga: o mais fraco dela desce uma divisão (e assim por diante). Quem cai da última sai do mundo.
function mdInsere(c, lg) {
  c.lg = lg;
  let L = lg;
  while (L) {
    const ids = MG.clubs.filter(x => x.lg === L), tam = DADOS.clubes.filter(x => x.liga === L).length;
    if (ids.length <= tam) break;
    const fraco = ids.filter(x => x.id !== c.id && x.id !== MG.user).sort((a, b) => a.base - b.base)[0];
    const abaixo = MD.liga(L).abaixo;
    fraco.lg = abaixo || null;
    L = abaixo;
  }
}

/* ---------- mundo novo ---------- */
function mdNovoMundo(fmt) {
  const W = { v: 2, season: 1, fmt: fmt === 'completa' ? 'completa' : 'curta', round: 0, clubs: [], pl: {}, nid: 1, user: -1, form: '4-3-3', tac: { st: 'bal', linha: 1, press: 1, passe: 1, chute: 1 }, lineup: {}, banco: [], news: [], art: {}, oferta: null, neg: {}, done: false, last: [], livres: [], ligas: {}, copas: {}, mundial: null, cal: [], ci: 0, rep: 20, trofeus: [], hist: [], prox: null, conq: [] };
  DADOS.clubes.forEach(d => W.clubs.push(mdClubeDados(d, W.clubs.length)));
  return W;
}
// turno único (curta) ou turno e returno (completa), com ids de clube
function mdTabelaJogos(ids, fmt) {
  const R = mgTabelaJogos(ids.length), ida = R.slice(0, ids.length - 1);
  return (fmt === 'completa' ? R : ida).map(rd => rd.map(([a, b]) => [ids[a], ids[b]]));
}
const mdZero = ids => { const t = {}; ids.forEach(id => t[id] = { p: 0, j: 0, v: 0, e: 0, d: 0, gf: 0, ga: 0 }); return t };
function mdTabela(lg) {
  const L = MG.ligas[lg || mdUserLg()]; if (!L) return [];
  return L.ids.map(id => { const s = L.table[id]; return { c: MG.clubs[id], ...s, sg: s.gf - s.ga } }).sort((a, b) => b.p - a.p || b.sg - a.sg || b.gf - a.gf || a.c.name.localeCompare(b.c.name));
}
// vagas das copas: na temporada 1, pela força; depois, pela classificação (e o campeão da copa secundária sobe para a principal)
function mdVagas() {
  const out = {};
  DADOS.copas.forEach(cp => {
    const ids = [];
    Object.entries(cp.vagas).forEach(([lg, n]) => {
      const off = cp.tipo === 'secundaria' ? (DADOS.copas.find(x => x.cont === cp.cont && x.tipo === 'principal').vagas[lg] || 0) : 0;
      const ord = MG.prox && MG.prox.ord && MG.prox.ord[lg] ? MG.prox.ord[lg] : MG.clubs.filter(c => c.lg === lg).sort((a, b) => b.base - a.base).map(c => c.id);
      ids.push(...ord.slice(off, off + n));
    });
    out[cp.id] = ids;
  });
  // campeão da secundária vai para a principal no lugar do último classificado do país mais forte
  if (MG.prox && MG.prox.subir) Object.entries(MG.prox.subir).forEach(([cid, clube]) => {
    const cp = MD.copa(cid), pri = DADOS.copas.find(x => x.cont === cp.cont && x.tipo === 'principal');
    if (out[pri.id].includes(clube)) return;
    out[cp.id] = out[cp.id].filter(x => x !== clube);
    const sai = out[pri.id].pop(); out[pri.id].push(clube);
    if (sai != null && !out[cp.id].includes(sai)) out[cp.id].push(sai);
  });
  // ninguém joga duas copas: completa a secundária com o próximo da liga
  DADOS.copas.filter(c => c.tipo === 'secundaria').forEach(cp => {
    const pri = DADOS.copas.find(x => x.cont === cp.cont && x.tipo === 'principal');
    out[cp.id] = out[cp.id].filter(x => !out[pri.id].includes(x));
    const tem = new Set([...out[cp.id], ...out[pri.id]]);
    Object.keys(cp.vagas).forEach(lg => {
      const ord = MG.clubs.filter(c => c.lg === lg && !tem.has(c.id)).sort((a, b) => b.base - a.base);
      while (out[cp.id].length < 16 && ord.length) { const c = ord.shift(); out[cp.id].push(c.id); tem.add(c.id) }
    });
    out[cp.id] = out[cp.id].slice(0, 16);
  });
  return out;
}
function mdSorteiaGrupos(ids) {
  const pote = ids.slice().sort((a, b) => MG.clubs[b].base - MG.clubs[a].base), g = [[], [], [], []];
  for (let k = 0; k < 4; k++) {
    let melhor = null;
    for (let t = 0; t < 40; t++) {
      const x = shuf(pote.slice(k * 4, k * 4 + 4));
      const rep = x.reduce((s, id, i) => s + g[i].filter(o => MG.clubs[o].lg && MG.clubs[id].lg && MG.clubs[o].lg.slice(0, 3) === MG.clubs[id].lg.slice(0, 3)).length, 0);
      if (!melhor || rep < melhor.rep) melhor = { x, rep };
      if (!rep) break;
    }
    melhor.x.forEach((id, i) => g[i].push(id));
  }
  return g;
}
// monta a temporada: ligas, copas, calendário e elencos de quem precisa
function mdMontaTemporada() {
  MG.ligas = {}; MG.copas = {}; MG.mundial = null; MG.ci = 0; MG.round = 0; MG.done = false; MG.conq = []; MG.meus = {};
  DADOS.ligas.forEach(l => {
    const ids = shuf(MG.clubs.filter(c => c.lg === l.id).map(c => c.id));
    MG.ligas[l.id] = { ids, fx: mdTabelaJogos(ids, MG.fmt), table: mdZero(ids), r: 0, art: {}, last: [], camp: null };
  });
  const vg = mdVagas();
  DADOS.copas.forEach(cp => {
    const ids = vg[cp.id], g = mdSorteiaGrupos(ids);
    MG.copas[cp.id] = { id: cp.id, ids, g, gt: mdZero(ids), d: 0, res: [], qf: [], sf: [], f: [], camp: null, vice: null, art: {}, fora: [] };
  });
  // elencos de verdade: liga do usuário e clubes de copa
  const lu = mdUserLg();
  MG.clubs.forEach(c => { if (c.lg && (c.lg === lu || DADOS.copas.some(cp => MG.copas[cp.id].ids.includes(c.id)))) mdGaranteElenco(c) });
  MG.clubs.forEach(c => mdCompletaElenco(c));
  // calendário
  const Ru = MG.ligas[lu].fx.length, pos = [1, 2, 3, 4, 5, 6].map(k => Math.max(1, Math.min(Ru, Math.round(Ru * k / 7))));
  MG.cal = [];
  for (let i = 0; i < Ru; i++) { MG.cal.push({ t: 'L', i }); pos.forEach((p, d) => { if (p === i + 1) MG.cal.push({ t: 'C', d }) }) }
  MG.cal.push({ t: 'M' });
  MG.prox = null;
}

/* ---------- partidas ---------- */
// time titular de um clube com elenco (para artilharia e jogos disputados)
function mdXI(c) { return mdTemElenco(c) ? Object.values(mgMelhorXI(c, c.form)).map(mgPl).filter(Boolean) : [] }
function mdArt(c, gols, art) {
  const xi = mdXI(c); if (!xi.length) return;
  const w = xi.map(p => ({ GOL: 0, DEF: 1, MEI: 2, ATA: 4 }[p.pos] || 1) * estr(p.ovr)), tot = w.reduce((a, b) => a + b, 0) || 1;
  for (let g = 0; g < gols; g++) { let r = Math.random() * tot; for (let i = 0; i < xi.length; i++) { r -= w[i]; if (r <= 0) { mdGol(xi[i], art); break } } }
}
function mdGol(p, art, n) { n = n || 1; p.g = (p.g || 0) + n; if (art) art[p.id] = (art[p.id] || 0) + n }
function mdJogou(c) { mdXI(c).forEach(p => { p.j = (p.j || 0) + 1 }) }
// simula um jogo: [a, b, ga, gb, pen] (pen só em mata-mata empatado: prorrogação e pênaltis)
function mdSim(a, b, art, ko, neutro) {
  const A = MG.clubs[a], B = MG.clubs[b], d = mdForca(A) + (neutro ? 0 : .15) - mdForca(B);
  let ga = poisson(Math.max(.3, 1.35 + d * .6)), gb = poisson(Math.max(.3, 1.35 - d * .6)), pen = null;
  if (ko && ga === gb) {
    ga += poisson(Math.max(.1, .35 + d * .15)); gb += poisson(Math.max(.1, .35 - d * .15));
    if (ga === gb) { const x = 3 + (Math.random() * 3 | 0), pa = Math.random() < Math.min(.7, Math.max(.3, .5 + d * .06)); pen = pa ? [x + 1, x] : [x, x + 1] }
  }
  mdArt(A, ga, art); mdArt(B, gb, art); mdJogou(A); mdJogou(B);
  return [a, b, ga, gb, pen];
}
const mdVence = x => x[2] > x[3] ? x[0] : x[2] < x[3] ? x[1] : x[4] ? (x[4][0] > x[4][1] ? x[0] : x[1]) : null;
function mdAplicaTab(T, a, b, ga, gb) {
  const A = T[a], B = T[b]; A.j++; B.j++; A.gf += ga; A.ga += gb; B.gf += gb; B.ga += ga;
  if (ga > gb) { A.v++; A.p += 3; B.d++ } else if (ga < gb) { B.v++; B.p += 3; A.d++ } else { A.e++; B.e++; A.p++; B.p++ }
}
// rodada de uma liga (meu = resultado do usuário já jogado)
function mdRodadaLiga(lg, meu) {
  const L = MG.ligas[lg]; if (L.r >= L.fx.length) return;
  L.last = L.fx[L.r].map(([a, b]) => {
    const x = meu && (a === MG.user || b === MG.user) ? meu : mdSim(a, b, L.art);
    mdAplicaTab(L.table, x[0], x[1], x[2], x[3]); return x.slice(0, 4);
  });
  L.r++;
}
// classificação de um grupo de copa
function mdGrupoTab(C, gi) {
  return C.g[gi].map(id => ({ c: MG.clubs[id], ...C.gt[id], sg: C.gt[id].gf - C.gt[id].ga })).sort((a, b) => b.p - a.p || b.sg - a.sg || b.gf - a.gf || b.c.base - a.c.base);
}
// jogos de uma data de copa (para o usuário saber o adversário)
function mdJogosCopa(C, d) {
  if (C.camp != null) return [];
  if (d < 3) return C.g.map(g => MD_GRUPO[d].map(([i, j]) => [g[i], g[j]])).flat();
  if (d === 3) { if (!C.qf.length) { const p = [0, 1, 2, 3].map(gi => mdGrupoTab(C, gi).map(r => r.c.id)); C.qf = [[p[0][0], p[1][1]], [p[1][0], p[0][1]], [p[2][0], p[3][1]], [p[3][0], p[2][1]]] } return C.qf }
  if (d === 4) return C.sf;
  return C.f;
}
function mdDataCopa(cid, d, meu) {
  const C = MG.copas[cid], cp = MD.copa(cid), jogos = mdJogosCopa(C, d), out = [], ko = d >= 3;
  jogos.forEach(([a, b]) => {
    const x = meu && (a === MG.user || b === MG.user) ? meu : mdSim(a, b, C.art, ko, d === 5);
    out.push(x.slice(0, 5));
    if (!ko) mdAplicaTab(C.gt, x[0], x[1], x[2], x[3]);
    // prêmio por vitória (clubes da IA ganham também, para o mercado andar)
    const w = mdVence(x);
    if (w != null && (!ko ? x[2] !== x[3] : true)) { const c = MG.clubs[w]; c.cash = R2(c.cash + cp.premio.vit * (w === MG.user ? 1 : .6)) }
  });
  C.res[d] = out;
  if (d === 2) [0, 1, 2, 3].forEach(gi => mdGrupoTab(C, gi).slice(2).forEach(r => C.fora.push(r.c.id)));
  if (ko) {
    const ws = out.map(mdVence);
    out.forEach((x, i) => { const perde = x[0] === ws[i] ? x[1] : x[0]; C.fora.push(perde); if (d === 5) C.vice = perde });
    ws.forEach(w => { const c = MG.clubs[w]; c.cash = R2(c.cash + cp.premio.fase * (w === MG.user ? 1 : .6)) });
    if (d === 3) C.sf = [[ws[0], ws[2]], [ws[1], ws[3]]];
    else if (d === 4) C.f = [[ws[0], ws[1]]];
    else { C.camp = ws[0]; const c = MG.clubs[C.camp]; c.cash = R2(c.cash + cp.premio.camp * (C.camp === MG.user ? 1 : .5)); mdTitulo(C.camp, cp.nome, cp.icone, 'copa', cid) }
  } else if (d === 2) {
    // classificados para as quartas: prêmio de fase
    [0, 1, 2, 3].forEach(gi => mdGrupoTab(C, gi).slice(0, 2).forEach(r => { r.c.cash = R2(r.c.cash + cp.premio.fase * (r.c.id === MG.user ? 1 : .6)) }));
  }
  C.d = d + 1;
}
// título conquistado: notícias, troféus e a tela de campeão
function mdTitulo(cid, nome, icone, tipo, chave) {
  const c = MG.clubs[cid];
  mgNews(`${icone} ${c.name} é campeão: ${nome} ${MG.season}!`);
  if (cid === MG.user) {
    MG.trofeus = MG.trofeus || []; MG.trofeus.unshift({ s: MG.season, t: nome, ic: icone, tipo, chave, c: c.name });
    MG.conq = MG.conq || []; MG.conq.push({ t: nome, ic: icone, tipo, chave });
  }
}
// avança o calendário: um evento (com o resultado do usuário, se ele jogou)
function mdFechaEvento(meu) {
  const ev = MG.cal[MG.ci], lu = mdUserLg();
  if (!ev) return;
  if (meu) { MG.meus = MG.meus || {}; MG.meus[MG.ci] = meu.slice(0, 5) }
  if (ev.t === 'L') {
    const Ru = MG.ligas[lu].fx.length;
    DADOS.ligas.forEach(l => {
      const L = MG.ligas[l.id], alvo = l.id === lu ? ev.i + 1 : Math.round((ev.i + 1) * L.fx.length / Ru);
      while (L.r < alvo) mdRodadaLiga(l.id, l.id === lu ? meu : null);
    });
    MG.last = MG.ligas[lu].last;
    // receita da rodada: depende da divisão
    const u = MG.clubs[MG.user]; if (u) u.cash = R2(u.cash + MD.prem(MD.liga(lu).nivel).receita);
    MG.clubs.forEach(c => { if (c.id !== MG.user && c.lg) c.cash = R2(c.cash + .25 + Math.max(0, c.base - 50) * .006) });
    mgIAMercado();
  } else if (ev.t === 'C') {
    DADOS.copas.forEach(cp => { const C = MG.copas[cp.id]; if (C.d === ev.d) mdDataCopa(cp.id, ev.d, meu && meu.copa === cp.id ? meu : null) });
  } else if (ev.t === 'M') {
    const a = MG.copas.CAE.camp, b = MG.copas.CGA.camp;
    if (a != null && b != null) {
      const x = meu && meu.mundial ? meu : mdSim(a, b, null, true, true), w = mdVence(x), v = w === a ? b : a;
      MG.mundial = { a, b, x: x.slice(0, 5), camp: w };
      MG.clubs[w].cash = R2(MG.clubs[w].cash + DADOS.mundial.premio.camp * (w === MG.user ? 1 : .5));
      MG.clubs[v].cash = R2(MG.clubs[v].cash + DADOS.mundial.premio.vice * (v === MG.user ? 1 : .5));
      mdTitulo(w, DADOS.mundial.nome, DADOS.mundial.icone, 'mundial', 'SGL');
    }
  }
  MG.ci++; MG.round = MG.ci;
}
// o próximo jogo do usuário no calendário (ou null se a data não é dele)
function mdJogoDoUser(ev) {
  if (!ev || MG.user < 0) return null;
  const u = MG.user, lu = mdUserLg();
  if (ev.t === 'L') {
    const L = MG.ligas[lu], f = L.fx[ev.i] && L.fx[ev.i].find(p => p.includes(u)); if (!f) return null;
    return { oi: f[0] === u ? f[1] : f[0], casa: f[0] === u, label: `${MD.liga(lu).curto} · Rodada ${ev.i + 1}/${L.fx.length}`, comp: 'L' };
  }
  if (ev.t === 'C') {
    for (const cp of DADOS.copas) {
      const C = MG.copas[cp.id]; if (C.d !== ev.d || !C.ids.includes(u) || C.fora.includes(u)) continue;
      const f = mdJogosCopa(C, ev.d).find(p => p.includes(u)); if (!f) continue;
      return { oi: f[0] === u ? f[1] : f[0], casa: f[0] === u, label: `${cp.curto} · ${MD_FASES[ev.d]}`, comp: 'C', copa: cp.id, ko: ev.d >= 3, neutro: ev.d === 5 };
    }
    return null;
  }
  if (ev.t === 'M') {
    const a = MG.copas.CAE && MG.copas.CAE.camp, b = MG.copas.CGA && MG.copas.CGA.camp;
    if (a == null || b == null || (a !== u && b !== u)) return null;
    return { oi: a === u ? b : a, casa: true, label: `${DADOS.mundial.nome} · Final`, comp: 'M', mundial: true, ko: true, neutro: true };
  }
  return null;
}
// simula tudo até o próximo jogo do usuário (ou até o fim da temporada)
function mdAvanca() {
  while (!MG.done && MG.ci < MG.cal.length && !mdJogoDoUser(MG.cal[MG.ci])) mdFechaEvento(null);
  if (!MG.done && MG.ci >= MG.cal.length) mdFimTemporada();
}

/* ---------- fim de temporada ---------- */
function mdFimTemporada() {
  MG.done = true;
  const lu = mdUserLg(), mov = [], ord = {};
  MG.res = { lg: lu, prem: 0, cartas: 0, rep: 0, notas: [] };
  DADOS.ligas.forEach(l => {
    const tb = mdTabela(l.id), L = MG.ligas[l.id];
    L.camp = tb[0].c.id; ord[l.id] = tb.map(r => r.c.id);
    if (l.nivel === 1 || l.id !== lu) mgNews(`🏆 ${tb[0].c.name} é campeão da ${l.nome}!`);
    // prêmio por posição para a IA
    tb.forEach((r, i) => { if (r.c.id !== MG.user) r.c.cash = R2(r.c.cash + MD.prem(l.nivel).premio * .5 * (1 - i / tb.length)) });
    if (l.abaixo) {
      const n = l.trocas, sobe = mdTabela(l.abaixo).slice(0, n).map(r => r.c.id), desce = tb.slice(-n).map(r => r.c.id);
      sobe.forEach(id => mov.push({ id, de: l.abaixo, para: l.id }));
      desce.forEach(id => mov.push({ id, de: l.id, para: l.abaixo }));
    }
  });
  MG.mov = mov;
  // o usuário: posição, prêmio, título, acesso ou queda
  const u = MG.clubs[MG.user], tb = mdTabela(lu), pos = tb.findIndex(r => r.c.id === MG.user) + 1, lig = MD.liga(lu), pr = MD.prem(lig.nivel);
  MG.pos = pos; MG.campeao = tb[0].c.id;
  const premio = R2(pr.premio * (1 - (pos - 1) / tb.length));
  MG.res.prem += premio; MG.res.notas.push(`🏅 ${pos}º lugar na ${lig.nome}${MG.jog ? '' : ': +' + din(premio)}`);
  if (pos === 1) {
    MG.res.prem += pr.titulo; MG.res.cartas += pr.cTitulo; MG.res.rep += 15;
    MG.res.notas.push(`🏆 Título da ${lig.nome}${MG.jog ? '' : `: +${din(pr.titulo)} e ${pr.cTitulo} cartinhas de treino`}`);
    mdTitulo(MG.user, lig.nome, '🏆', 'liga', lu);
    if (typeof tecnico !== 'undefined' && !MG.jog) { tecnico.titulosLiga = (tecnico.titulosLiga || 0) + 1; salvarTecnico() }
  }
  const m = mov.find(x => x.id === MG.user);
  if (m && m.para === lig.acima) { const pa = MD.prem(lig.nivel); MG.res.prem += pa.acesso; MG.res.cartas += pa.cAcesso; MG.res.rep += 10; MG.res.sobe = m.para; MG.res.notas.push(`⬆️ Acesso para a ${MD.liga(m.para).nome}${MG.jog ? '' : `: +${din(pa.acesso)} e ${pa.cAcesso} cartinha${pa.cAcesso > 1 ? 's' : ''}`}`); mgNews(`⬆️ ${u.name} conquista o acesso para a ${MD.liga(m.para).nome}!`) }
  if (m && m.para === lig.abaixo) { MG.res.cai = m.para; MG.res.rep -= 10; MG.res.notas.push(`⬇️ Rebaixado para a ${MD.liga(m.para).nome}${MG.jog ? '' : ': o caixa para contratações cai 30%'}`); mgNews(`⬇️ ${u.name} é rebaixado para a ${MD.liga(m.para).nome}.`) }
  // copas e Supertaça entram na reputação
  (MG.conq || []).forEach(x => { if (x.tipo === 'copa') MG.res.rep += MD.copa(x.chave).tipo === 'principal' ? 20 : 10; if (x.tipo === 'mundial') MG.res.rep += 25 });
  if (!MG.jog) {
    u.cash = R2(u.cash + MG.res.prem);
    if (MG.res.cai) u.cash = R2(u.cash > 0 ? u.cash * .7 : u.cash);
    for (let i = 0; i < MG.res.cartas; i++) treino.cartas.push(novaCartaTreino('manager'));
    if (MG.res.cartas) treinoSalva();
    MG.rep = Math.max(0, Math.min(100, (MG.rep == null ? 20 : MG.rep) + MG.res.rep));
  }
  MG.premio = MG.res.prem;
  // vagas nas copas do ano que vem: classificação final; campeão da secundária sobe para a principal
  const subir = {};
  DADOS.copas.filter(c => c.tipo === 'secundaria').forEach(cp => { const C = MG.copas[cp.id]; if (C && C.camp != null) subir[cp.id] = C.camp });
  MG.prox = { ord, subir };
  MG.hist = MG.hist || [];
  MG.hist.unshift({ s: MG.season, lg: lu, pos, copas: DADOS.copas.filter(cp => MG.copas[cp.id].ids.includes(MG.user)).map(cp => ({ id: cp.id, r: mdCampanha(cp.id) })), camp: MG.campeao === MG.user, sobe: !!MG.res.sobe, cai: !!MG.res.cai });
  MG.hist = MG.hist.slice(0, 30);
  if (!MG.jog) mdOfertasTecnico();
  mgNews(`🏁 Fim da temporada ${MG.season}. ${u.name} terminou em ${pos}º na ${lig.nome}.`);
}
// até onde o usuário foi numa copa
function mdCampanha(cid, id) {
  id = id == null ? MG.user : id;
  const C = MG.copas[cid]; if (!C || !C.ids.includes(id)) return null;
  if (C.camp === id) return 'Campeão';
  if (C.vice === id) return 'Vice';
  if (C.sf.some(p => p.includes(id))) return 'Semifinal';
  if (C.qf.some(p => p.includes(id))) return 'Quartas';
  return 'Fase de grupos';
}
// propostas para o técnico: clubes de divisões acima, conforme a reputação
function mdOfertasTecnico() {
  const rep = MG.rep, u = MG.clubs[MG.user], m = (MG.mov || []).find(x => x.id === MG.user), lgNova = m ? m.para : u.lg;
  const nv = MD.liga(lgNova).nivel, out = [];
  const alvo = rep >= 85 ? 1 : rep >= 65 ? Math.max(1, nv - 2) : rep >= 40 ? Math.max(1, nv - 1) : null;
  if (alvo != null && alvo < nv) {
    const lgs = DADOS.ligas.filter(l => l.nivel === alvo && (alvo > 1 ? l.pais === 'ENG' : true)).map(l => l.id);
    const cand = MG.clubs.filter(c => c.id !== MG.user && lgs.includes(c.lg)).sort((a, b) => (rep >= 85 ? b.base - a.base : a.base - b.base));
    const n = rep >= 85 ? 3 : rep >= 65 ? 2 : 1;
    shuf(cand.slice(0, Math.max(n, 6))).slice(0, n).forEach(c => out.push(c.id));
  }
  MG.ofTec = out;
  out.forEach(id => mgNews(`📨 O ${MG.clubs[id].name} quer você como técnico na próxima temporada.`));
}
function mdNovaTemporada(novoClube) {
  (MG.mov || []).forEach(x => { MG.clubs[x.id].lg = x.para });
  MG.mov = null;
  if (novoClube != null && novoClube !== MG.user) {
    const de = MG.clubs[MG.user], para = MG.clubs[novoClube];
    mgNews(`✍️ Você deixa o ${de.name} e assume o ${para.name}!`);
    MG.user = novoClube; mdGaranteElenco(para); MG.lineup = {}; MG.banco = [];
  }
  MG.ofTec = null;
  MG.season++; MG.art = {}; MG.last = []; MG.neg = {}; MG.campeao = null; MG.res = null;
  Object.values(MG.pl).forEach(p => {
    if (p.car) return;
    p.idade++; p.g = 0; p.j = 0;
    const d = p.idade <= 21 ? rint(1, 4) : p.idade <= 24 ? rint(0, 3) : p.idade <= 29 ? rint(-1, 1) : p.idade <= 32 ? rint(-3, 0) : rint(-5, -1);
    p.ovr = Math.max(42, Math.min(94, p.ovr + d));
  });
  MG.clubs.forEach(c => {
    if (!c.squad) return;
    c.squad.slice().forEach(id => {
      const p = mgPl(id); if (!p || p.car || p.idade < 36) return;
      c.squad = c.squad.filter(i => i !== id); delete MG.pl[id];
      const j = mgNovoJog(MG, p.pos, c.base - 6, c.id, rint(17, 19)); c.squad.push(j.id);
      if (c.id === MG.user && !MG.jog) mgNews(`👴 ${p.nome} se aposentou. ${j.nome} (${j.ovr}) sobe da base.`);
    });
  });
  MG.livres.forEach(id => delete MG.pl[id]); MG.livres = [];
  for (let i = 0; i < 12; i++) MG.livres.push(mgNovoJog(MG, pick(['GOL', 'DEF', 'DEF', 'MEI', 'MEI', 'ATA', 'ATA']), 56, null, rint(19, 33)).id);
  mdMontaTemporada();
  if (!MG.jog) { mgConsertaXI(); mdConsertaBanco() }
  mgNews(`📅 Começa a temporada ${MG.season}. ${MG.clubs[MG.user].name} na ${MD.liga(mdUserLg()).nome}.`);
  mdAvanca();
}

/* ---------- banco de reservas do Manager (9, escolhidos pelo usuário) ---------- */
function mdConsertaBanco() {
  const u = mgUser(), sq = new Set(u.squad), xi = new Set(Object.values(MG.lineup));
  MG.banco = (MG.banco || []).filter(id => sq.has(id) && !xi.has(id)).slice(0, 9);
  const tem = new Set(MG.banco);
  u.squad.map(mgPl).filter(p => p && !xi.has(p.id) && !tem.has(p.id)).sort((a, b) => b.ovr - a.ovr).forEach(p => { if (MG.banco.length < 9) { MG.banco.push(p.id); tem.add(p.id) } });
}
function mdMelhorBanco() {
  const u = mgUser(), xi = new Set(Object.values(MG.lineup)), ps = u.squad.map(mgPl).filter(p => p && !xi.has(p.id)).sort((a, b) => b.ovr - a.ovr);
  // um goleiro reserva primeiro, depois os melhores
  const gk = ps.find(p => p.pos === 'GOL'), out = gk ? [gk.id] : [];
  ps.forEach(p => { if (out.length < 9 && !out.includes(p.id)) out.push(p.id) });
  MG.banco = out;
}

/* ---------- migração dos saves antigos (11.x) ---------- */
function mdSugereLiga(c) {
  const f = mgForca(c, mgMelhorXI(c, c.form), c.form) * 10 + 40;
  return f >= 76 ? 'ENG1' : f >= 66 ? 'ENG2' : f >= 56 ? 'ENG3' : 'ENG4';
}
// leva o clube do usuário (com elenco, caixa, escudo e uniforme) para o mundo novo
function mdMigraManager(velho, lg, fmt) {
  try { localStorage.setItem('sd27_mgr_bak11', JSON.stringify(velho)) } catch (e) { }
  const W = mdNovoMundo(fmt), ou = velho.clubs[velho.user], mapa = {};
  const antigo = MG; MG = W; mgNames = new Set();
  try {
    const c = { id: W.clubs.length, did: null, name: ou.name, sigla: ou.sigla || ou.crest.sig, cidade: '', crest: ou.crest, pal: ou.pal, kit: ou.kit, cash: ou.cash, form: ou.form || velho.form, squad: [], base: 55, lg: null, meu: true };
    W.clubs.push(c); W.user = c.id;
    ou.squad.forEach(id => { const p = velho.pl[id]; if (!p) return; const n = { ...p, id: W.nid++, clube: c.id }; W.pl[n.id] = n; mapa[id] = n.id; c.squad.push(n.id); mgNames.add(n.nome) });
    const xi = Object.values(mgMelhorXI(c, c.form)).map(mgPl).filter(Boolean);
    c.base = Math.round(xi.reduce((s, p) => s + p.ovr, 0) / Math.max(1, xi.length)) - 3;
    mdInsere(c, lg);
    W.form = velho.form || '4-3-3'; W.tac = velho.tac || W.tac;
    W.lineup = {}; Object.entries(velho.lineup || {}).forEach(([k, id]) => { if (mapa[id] != null) W.lineup[k] = mapa[id] });
    W.news = (velho.news || []).slice(0, 10);
    W.season = (velho.season || 1) + 1;
    W.rep = 20 + (lg === 'ENG1' ? 30 : lg === 'ENG2' ? 20 : lg === 'ENG3' ? 10 : 0);
    W.migrado = 11;
    const novos = mdCompletaElenco(c);
    mdMontaTemporada();
    mgConsertaXI(); mdConsertaBanco();
    mgNews(`🌍 O ${c.name} entra no novo mundo do SoccerDraft: ${MD.liga(lg).nome}.${novos ? ` ${novos} garotos da base completam o elenco.` : ''}`);
    mdAvanca();
  } finally { MG = antigo }
  return W;
}

/* ---------- telas compartilhadas (Manager e Carreira) ---------- */
const mdEsc = c => ID.escudoSVG(c.crest, 'escudo mini');
const mdNome = id => MG.clubs[id] ? esc(MG.clubs[id].name) : '?';
// tabela de classificação com as zonas (acesso, rebaixamento, copas)
function mdTabelaHTML(lg, compacta) {
  const l = MD.liga(lg), tb = mdTabela(lg), n = tb.length;
  const vPri = l.nivel === 1 ? (DADOS.copas.find(c => c.tipo === 'principal' && c.vagas[lg]) || { vagas: {} }).vagas[lg] || 0 : 0;
  const vSec = l.nivel === 1 ? (DADOS.copas.find(c => c.tipo === 'secundaria' && c.vagas[lg]) || { vagas: {} }).vagas[lg] || 0 : 0;
  const zona = i => {
    if (l.acima && i < MD.liga(l.acima).trocas) return 'zs';
    if (vPri && i < vPri) return 'zc';
    if (vSec && i < vPri + vSec) return 'zc2';
    if (l.abaixo && i >= n - l.trocas) return 'zr';
    return '';
  };
  const leg = [l.acima ? `<span class='zl zs'>Acesso</span>` : '', vPri ? `<span class='zl zc'>${esc(DADOS.copas.find(c => c.tipo === 'principal' && c.vagas[lg]).curto)}</span>` : '', vSec ? `<span class='zl zc2'>${esc(DADOS.copas.find(c => c.tipo === 'secundaria' && c.vagas[lg]).curto)}</span>` : '', l.abaixo ? `<span class='zl zr'>Rebaixamento</span>` : ''].join('');
  return `<div class='tw'><table class='lt mdlt'><tr><th>#</th><th style='text-align:left'>Clube</th><th>J</th>${compacta ? '' : '<th>V</th><th>E</th><th>D</th>'}<th>SG</th><th>Pts</th></tr>${tb.map((r, i) => `<tr class='${r.c.id === MG.user ? 'me' : ''} ${zona(i)}'><td>${i + 1}</td><td class='tn'>${mdEsc(r.c)}${esc(r.c.name)}</td><td>${r.j}</td>${compacta ? '' : `<td>${r.v}</td><td>${r.e}</td><td>${r.d}</td>`}<td>${r.sg > 0 ? '+' : ''}${r.sg}</td><td><b>${r.p}</b></td></tr>`).join('')}</table></div><div class='zleg'>${leg}</div>`;
}
function mdArtHTML(art, n) {
  const lista = Object.entries(art || {}).map(([id, g]) => ({ p: mgPl(+id), g })).filter(x => x.p).sort((a, b) => b.g - a.g).slice(0, n || 10);
  return lista.length ? `<table class='lt art'>${lista.map((x, i) => `<tr class='${x.p.clube === MG.user ? 'me' : ''}'><td>${i + 1}º</td><td class='tn'><b>${esc(x.p.nome)}</b><small>${x.p.clube == null ? 'sem clube' : mdNome(x.p.clube)}</small></td><td><b class='gls'>${x.g}</b></td></tr>`).join('')}</table>` : `<div class='ev'>Nenhum gol ainda.</div>`;
}
function mdLinhaJogo(x, destaque) {
  const [a, b, ga, gb, pen] = x, w = mdVence(x), nm = i => `<span class='kon ${i === MG.user ? 'me' : ''} ${w === i ? 'w' : ''}'>${mdEsc(MG.clubs[i])}<span class='kn'>${mdNome(i)}</span></span>`;
  return `<div class='kog ${destaque ? 'kme' : ''}'>${nm(a)}<b>${ga == null ? '×' : ga + ' x ' + gb}${pen ? `<small>(${pen[0]}–${pen[1]} pên.)</small>` : ''}</b>${nm(b)}</div>`;
}
// calendário da temporada do usuário
function mdCalendarioHTML() {
  const lu = mdUserLg(), L = MG.ligas[lu], u = MG.user;
  const linhas = MG.cal.map((ev, k) => {
    const feito = k < MG.ci, atual = k === MG.ci && !MG.done;
    let t = '', r = '';
    if (ev.t === 'L') {
      const f = L.fx[ev.i].find(p => p.includes(u)); if (!f) return '';
      const o = f[0] === u ? f[1] : f[0];
      t = `Rodada ${ev.i + 1} · ${f[0] === u ? 'em casa' : 'fora'} contra <b>${mdNome(o)}</b>`;
      if (feito && MG.meus && MG.meus[k]) r = mdLinhaJogo(MG.meus[k], true)
    } else if (ev.t === 'C') {
      const cp = DADOS.copas.find(c => MG.copas[c.id].ids.includes(u)); if (!cp) return '';
      const C = MG.copas[cp.id];
      if (feito) { const x = (C.res[ev.d] || []).find(p => p[0] === u || p[1] === u); if (!x) return ''; t = `${esc(cp.curto)} · ${MD_FASES[ev.d]}`; r = mdLinhaJogo(x, true) }
      else { if (C.fora.includes(u)) return ''; const f = mdJogosCopa(C, ev.d).find(p => p.includes(u)); t = `${esc(cp.curto)} · ${MD_FASES[ev.d]}${f ? ` contra <b>${mdNome(f[0] === u ? f[1] : f[0])}</b>` : ''}` }
    } else {
      const M = MG.mundial;
      if (feito) { if (!M || (M.a !== u && M.b !== u)) return ''; t = DADOS.mundial.nome; r = mdLinhaJogo(M.x, true) }
      else { const f = mdJogoDoUser(ev); if (!f && !(MG.copas.CAE && MG.copas.CAE.ids.includes(u)) && !(MG.copas.CGA && MG.copas.CGA.ids.includes(u))) return ''; t = `${DADOS.mundial.nome} (se for campeão continental)` }
    }
    return `<div class='mdcal ${feito ? 'ok' : ''} ${atual ? 'agora' : ''}'><span>${feito ? '✔' : atual ? '▶' : '·'}</span><div>${t}${r}</div></div>`;
  }).join('');
  return `<div class='card2'><div class='lbl' style='margin:0 0 6px'>📅 Calendário da temporada ${MG.season}</div>${linhas}</div>`;
}
// tela de uma copa: grupos, chaveamento e artilharia
function mdCopaHTML(cid) {
  const cp = MD.copa(cid), C = MG.copas[cid]; if (!C) return '';
  let h = `<div class='card2'><div class='lbl' style='margin:0 0 6px'>${cp.icone} ${esc(cp.nome)} · ${C.camp != null ? 'campeão: <b style="color:#fde047">' + mdNome(C.camp) + '</b>' : C.d < 3 ? MD_FASES[Math.min(2, C.d)] : MD_FASES[Math.min(5, C.d)]}</div>`;
  h += `<div class='mdgrupos'>${C.g.map((g, gi) => `<div class='mdgr'><div class='kof'>Grupo ${MD_LETRA[gi]}</div><table class='lt'>${mdGrupoTab(C, gi).map((r, i) => `<tr class='${r.c.id === MG.user ? 'me' : ''} ${i < 2 && C.d >= 3 ? 'zs' : ''}'><td>${i + 1}</td><td class='tn'>${mdEsc(r.c)}${esc(r.c.name)}</td><td>${r.j}</td><td>${r.sg > 0 ? '+' : ''}${r.sg}</td><td><b>${r.p}</b></td></tr>`).join('')}</table></div>`).join('')}</div></div>`;
  const fases = [[3, 'Quartas de final', C.qf], [4, 'Semifinal', C.sf], [5, 'Final', C.f]];
  if (C.d >= 3 || C.qf.length) {
    h += `<div class='card2'><div class='lbl' style='margin:0 0 6px'>Mata-mata · prorrogação e pênaltis se empatar</div>` + fases.map(([d, n, pares]) => !pares.length ? '' : `<div class='kof'>${n}</div>` + (C.res[d] ? C.res[d].map(x => mdLinhaJogo(x, x[0] === MG.user || x[1] === MG.user)).join('') : pares.map(([a, b]) => mdLinhaJogo([a, b, null, null], a === MG.user || b === MG.user)).join(''))).join('') + `</div>`;
  }
  h += `<div class='card2'><div class='lbl' style='margin:0 0 6px'>⚽ Artilharia da ${esc(cp.curto)}</div>${mdArtHTML(C.art, 8)}</div>`;
  return h;
}
// aba Mundo: escolha do país e da liga, tabelas, copas e campeões
function mdMundoHTML(A) {
  const lu = mdUserLg(), meuPais = lu ? lu.slice(0, 3) : 'ENG';
  if (!mdVer.pais) mdVer.pais = meuPais;
  const ligasP = DADOS.ligas.filter(l => l.pais === mdVer.pais);
  if (!mdVer.liga || !ligasP.some(l => l.id === mdVer.liga)) mdVer.liga = ligasP.some(l => l.id === lu) ? lu : ligasP[0].id;
  let h = `<div class='card2'><div class='lbl' style='margin:0 0 6px'>🌍 Países</div><div class='mdpaises'>${DADOS.paises.map(p => `<button class='chip ${mdVer.pais === p.id ? 'on' : ''}' data-md='pais' data-v='${p.id}'>${p.bandeira} ${p.nome}</button>`).join('')}</div>
   <div class='tac' style='margin-top:8px'>${ligasP.map(l => `<button class='chip ${mdVer.liga === l.id ? 'on' : ''}' data-md='liga' data-v='${l.id}'>${l.nivel}ª Divisão</button>`).join('')}</div></div>`;
  const L = MG.ligas[mdVer.liga], l = MD.liga(mdVer.liga);
  h += `<div class='lgcols'><div class='lgc'><div class='card2'><div class='lbl' style='margin:0 0 6px'>${esc(l.nome)} · rodada ${L.r}/${L.fx.length}${L.camp != null && MG.done ? ` · campeão <b style='color:#fde047'>${mdNome(L.camp)}</b>` : ''}</div>${mdTabelaHTML(mdVer.liga, true)}</div></div>
   <div class='lgc'>${L.last && L.last.length ? `<div class='card2'><div class='lbl' style='margin:0 0 6px'>Última rodada</div>${L.last.map(x => mdLinhaJogo(x, x[0] === MG.user || x[1] === MG.user)).join('')}</div>` : ''}<div class='card2'><div class='lbl' style='margin:0 0 6px'>⚽ Artilharia (clubes com elenco completo)</div>${mdArtHTML(L.art, 8)}</div></div></div>`;
  h += `<div class='card2'><div class='lbl' style='margin:0 0 6px'>🏆 Copas da temporada ${MG.season}</div><div class='tac'>${DADOS.copas.map(cp => `<button class='chip' data-md='copa' data-v='${cp.id}'>${cp.icone} ${esc(cp.nome)}</button>`).join('')}</div>${MG.mundial ? `<div class='kof'>${DADOS.mundial.icone} ${DADOS.mundial.nome}</div>${mdLinhaJogo(MG.mundial.x, MG.mundial.a === MG.user || MG.mundial.b === MG.user)}` : `<p class='lbl' style='text-align:left'>${DADOS.mundial.icone} ${DADOS.mundial.nome}: no fim da temporada, o campeão da Copa Áurea Europeia enfrenta o da Copa Glória da América.</p>`}</div>`;
  return h;
}
function mdTelaCopas(A) {
  const u = MG.user, minhas = DADOS.copas.filter(cp => MG.copas[cp.id].ids.includes(u));
  if (!mdVer.copa) mdVer.copa = minhas[0] ? minhas[0].id : DADOS.copas[0].id;
  let h = `<div class='card2'><div class='tac'>${DADOS.copas.map(cp => `<button class='chip ${mdVer.copa === cp.id ? 'on' : ''}' data-md='copa' data-v='${cp.id}'>${cp.icone} ${esc(cp.curto)}${MG.copas[cp.id].ids.includes(u) ? ' ⭐' : ''}</button>`).join('')}</div>${minhas.length ? '' : `<p class='lbl' style='text-align:left;margin:8px 0 0'>Seu clube não está em nenhuma copa nesta temporada. As vagas saem da 1ª divisão de cada país (veja as cores na tabela).</p>`}</div>`;
  return h + mdCopaHTML(mdVer.copa);
}
// tela de campeão: aparece no pós-jogo quando o usuário ganha um título
function mdConquistasHTML() {
  const c = MG.conq || []; if (!c.length) return '';
  const h = c.map(x => `<div class='mdcamp'><div class='trophy'>${x.ic}</div><div class='big2'>Campeão!</div><div class='lbl'>${esc(x.t)} · temporada ${MG.season}</div></div>`).join('');
  MG.conq = []; return h;
}
function mdTrofeusHTML(lista) {
  return lista && lista.length ? `<div class='crtrof'>${lista.map(x => `<div><b>${x.ic || '🏆'} ${esc(x.t)}</b><small>Temporada ${x.s}${x.c ? ' · ' + esc(x.c) : ''}</small></div>`).join('')}</div>` : `<div class='ev'>Nenhum troféu ainda.</div>`;
}
// resumo da temporada (aparece quando ela termina)
function mdResumoHTML() {
  const R = MG.res || { notas: [] }, lu = mdUserLg();
  const copas = DADOS.copas.filter(cp => MG.copas[cp.id].ids.includes(MG.user)).map(cp => `<div class='ev'>${cp.icone} ${esc(cp.nome)}: <b>${mdCampanha(cp.id)}</b></div>`).join('');
  return `<div class='card2 mdresumo'><div class='lbl' style='margin:0 0 6px'>🏁 Resumo da temporada ${MG.season}</div>
   ${MG.campeao === MG.user ? `<div class='trophy'>🏆</div><div class='big2'>Campeão da ${esc(MD.liga(lu).nome)}!</div>` : `<div class='big2'>${MG.pos}º lugar na ${esc(MD.liga(lu).nome)}</div>`}
   ${R.sobe ? `<div class='mdsobe'>⬆️ Acesso para a ${esc(MD.liga(R.sobe).nome)}!</div>` : ''}${R.cai ? `<div class='mdcai'>⬇️ Rebaixado para a ${esc(MD.liga(R.cai).nome)}</div>` : ''}
   ${R.notas.map(n => `<div class='ev'>${n}</div>`).join('')}${copas}
   ${MG.mundial ? `<div class='ev'>${DADOS.mundial.icone} ${DADOS.mundial.nome}: <b>${mdNome(MG.mundial.camp)}</b></div>` : ''}
   ${!MG.jog ? `<div class='ev'>⭐ Reputação do técnico: <b>${MG.rep}</b>/100 (${R.rep >= 0 ? '+' : ''}${R.rep})</div>` : ''}</div>`;
}
// ações de navegação das telas do mundo (servem para o Manager e a Carreira)
$('#mgr').addEventListener('click', e => {
  const b = e.target.closest('[data-md]'); if (!b) return;
  const a = b.dataset.md, v = b.dataset.v;
  SFX.click();
  if (a === 'pais') { mdVer.pais = v; mdVer.liga = null }
  else if (a === 'liga') mdVer.liga = v;
  else if (a === 'copa') { mdVer.copa = v; mdVer.tor = 'copas'; if (MODO === 'carreira') crTab = 'torneios'; else mgTab = 'torneios' }
  else if (a === 'sub') mdVer.sub = v;
  else if (a === 'admin') return mdAdmin();
  if (MODO === 'carreira') crRender(); else mgRender();
});

/* ---------- modo de teste escondido (modo administrador ligado) ---------- */
function mdAdmin() {
  $('#sheet').innerHTML = `<h2>🛠️ Teste do mundo <button class='chip' id='x'>Fechar</button></h2><p class='lbl' style='text-align:left'>Só aparece com o modo administrador ligado. Os seus jogos são simulados.</p>
   <div class='acts' style='flex-wrap:wrap'><button class='chip on' data-mda='prox' style='flex-basis:100%'>⏭️ Simular o próximo jogo</button><button class='chip on' data-mda='finais' style='flex-basis:100%'>🏆 Simular até as finais das copas</button><button class='chip on' data-mda='fim' style='flex-basis:100%'>🏁 Simular a temporada inteira</button>${MODO === 'manager' ? `<button class='chip' data-mda='din' style='flex-basis:100%'>💰 +R$ 50 mi</button><button class='chip' data-mda='rep' style='flex-basis:100%'>⭐ Reputação 90</button>` : ''}</div>`;
  $('#modal').classList.add('open');
}
function mdSimUser() {
  const f = mdJogoDoUser(MG.cal[MG.ci]); if (!f) return mdAvanca();
  const [a, b] = f.casa ? [MG.user, f.oi] : [f.oi, MG.user];
  const C = f.copa ? MG.copas[f.copa] : null, art = f.comp === 'L' ? MG.ligas[mdUserLg()].art : C ? C.art : null;
  const x = mdSim(a, b, art, f.ko, f.neutro);
  if (f.copa) x.copa = f.copa; if (f.mundial) x.mundial = true;
  mdFechaEvento(x); mdAvanca();
}
$('#modal').addEventListener('click', e => {
  const b = e.target.closest('[data-mda]'); if (!b) return;
  const a = b.dataset.mda, rodar = fn => (MODO === 'carreira' ? emCR(fn) : fn());
  SFX.click();
  rodar(() => {
    if (a === 'prox') mdSimUser();
    else if (a === 'finais') { while (!MG.done && !(MG.cal[MG.ci] && MG.cal[MG.ci].t === 'C' && MG.cal[MG.ci].d === 5)) mdSimUser() }
    else if (a === 'fim') { while (!MG.done) mdSimUser() }
    else if (a === 'din') mgUser().cash = R2(mgUser().cash + 50);
    else if (a === 'rep') MG.rep = 90;
  });
  if (MODO === 'carreira') { if (CR.done && !CR.propostas) crFimTemporada(); crSave(); close(); crRender() }
  else { mgSave(); close(); mgRender() }
});

/* =====================================================================
   12.1 · TORNEIOS (copas + ligas do mundo no mesmo lugar) e CALENDÁRIO no estilo FIFA/PES
   O calendário mostra o mês em grade (seg a dom) com os seus jogos: escudo do adversário, casa/fora,
   resultado dos que já foram. Tocando num dia: detalhes, jogar, ou simular até ali.
   A simulação pelo calendário usa o mesmo pós-jogo das partidas (prêmios, cartinhas, nota, XP).
   ===================================================================== */
const MD_MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const MD_DS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
function mdTorneiosHTML(A) {
  const t = mdVer.tor || 'copas';
  const topo = `<div class='card2'><div class='tac'><button class='chip ${t === 'copas' ? 'on' : ''}' data-md='tor' data-v='copas'>🌟 Copas continentais</button><button class='chip ${t === 'ligas' ? 'on' : ''}' data-md='tor' data-v='ligas'>🌍 Ligas do mundo</button></div></div>`;
  return topo + (t === 'ligas' ? mdMundoHTML(A) : mdTelaCopas(A));
}
// data de cada evento do calendário: liga aos sábados, copa às quartas, a partir de agosto
function mdDatas() {
  const Y = 2025 + MG.season;
  let d = new Date(Y, 7, 8);
  return MG.cal.map(ev => {
    const x = new Date(d); const wd = ev.t === 'C' ? 3 : 6;
    while (x.getDay() !== wd) x.setDate(x.getDate() + 1);
    d = new Date(x); d.setDate(d.getDate() + 1);
    return x;
  });
}
const mdChaveDia = x => x.getFullYear() * 10000 + (x.getMonth() + 1) * 100 + x.getDate();
// o que o usuário tem num evento do calendário (passado, atual ou futuro)
function mdInfo(k) {
  const ev = MG.cal[k], u = MG.user; if (!ev) return null;
  const feito = k < MG.ci, x = MG.meus && MG.meus[k];
  if (feito && !x) return null;
  const vs = id => ({ oi: id });
  if (ev.t === 'L') {
    const lu = mdUserLg(), L = MG.ligas[lu], p = L.fx[ev.i] && L.fx[ev.i].find(q => q.includes(u)); if (!p) return null;
    return { k, ev, comp: 'L', oi: p[0] === u ? p[1] : p[0], casa: p[0] === u, nome: `${MD.liga(lu).curto} · Rodada ${ev.i + 1}`, x, feito };
  }
  if (ev.t === 'C') {
    const cp = DADOS.copas.find(c => MG.copas[c.id].ids.includes(u)); if (!cp) return null;
    const C = MG.copas[cp.id], nome = `${cp.curto} · ${MD_FASES[ev.d]}`;
    if (feito) return { k, ev, comp: 'C', copa: cp.id, oi: x[0] === u ? x[1] : x[0], casa: x[0] === u, nome, x, feito };
    if (C.fora.includes(u)) return null;
    if (ev.d < 3 || C.d === ev.d) { const p = mdJogosCopa(C, ev.d).find(q => q.includes(u)); if (p) return { k, ev, comp: 'C', copa: cp.id, oi: p[0] === u ? p[1] : p[0], casa: p[0] === u, neutro: ev.d === 5, nome, feito } }
    return { k, ev, comp: 'C', copa: cp.id, oi: null, nome, feito };
  }
  if (feito) return { k, ev, comp: 'M', oi: x[0] === u ? x[1] : x[0], casa: true, neutro: true, nome: DADOS.mundial.nome, x, feito };
  const cont = DADOS.copas.find(c => c.tipo === 'principal' && MG.copas[c.id].ids.includes(u));
  if (!cont || MG.copas[cont.id].fora.includes(u)) return null;
  const f = mdJogoDoUser(ev);
  return { k, ev, comp: 'M', oi: f ? f.oi : null, casa: true, neutro: true, nome: `${DADOS.mundial.nome} · Final`, feito, cond: !f };
}
function mdResTxt(x) { const u = MG.user, eu = x[0] === u ? 0 : 1, a = x[2 + eu], b = x[3 - eu], w = mdVence(x); return { a, b, cls: w === u ? 'v' : w == null ? 'e' : 'd', pen: x[4] ? ` (${x[4][eu]}–${x[4][1 - eu]} pên.)` : '' } }
function mdCalTela() {
  if (MG.user < 0) return '';
  const dts = mdDatas(), infos = MG.cal.map((_, k) => mdInfo(k)), porDia = {};
  dts.forEach((d, k) => { (porDia[mdChaveDia(d)] = porDia[mdChaveDia(d)] || []).push(k) });
  const atual = Math.min(MG.ci, MG.cal.length - 1);
  if (mdVer.calS !== MG.season || mdVer.k == null) { mdVer.calS = MG.season; mdVer.k = atual; mdVer.mes = null }
  const dk = dts[mdVer.k] || dts[atual];
  if (mdVer.mes == null) mdVer.mes = dk.getFullYear() * 12 + dk.getMonth();
  const m0 = dts[0].getFullYear() * 12 + dts[0].getMonth(), m1 = dts[dts.length - 1].getFullYear() * 12 + dts[dts.length - 1].getMonth();
  mdVer.mes = Math.max(m0, Math.min(m1, mdVer.mes));
  const ano = Math.floor(mdVer.mes / 12), mes = mdVer.mes % 12, ini = new Date(ano, mes, 1), dias = new Date(ano, mes + 1, 0).getDate(), off = (ini.getDay() + 6) % 7;
  let cel = '';
  for (let i = 0; i < off; i++) cel += `<div class='mdcd vazio'></div>`;
  for (let dia = 1; dia <= dias; dia++) {
    const ks = porDia[ano * 10000 + (mes + 1) * 100 + dia] || [];
    let inner = `<span class='mdcn'>${dia}</span>`, cls = '', k = null;
    ks.forEach(kk => {
      const I = infos[kk];
      if (!I) { if (MG.cal[kk].t !== 'L') { inner += `<span class='mdcx'>🌟</span>`; cls += ' outros' } return }
      k = kk; cls += ' jogo c' + I.comp;
      if (kk === MG.ci && !MG.done) cls += ' agora';
      if (I.feito) { const r = mdResTxt(I.x); cls += ' r' + r.cls; inner += `${mdEsc(MG.clubs[I.oi])}<b class='mdcs'>${r.a}-${r.b}</b>` }
      else inner += (I.oi != null ? mdEsc(MG.clubs[I.oi]) : `<span class='mdcq'>?</span>`) + `<small>${I.neutro ? 'N' : I.casa ? 'C' : 'F'}</small>`;
    });
    if (k === mdVer.k) cls += ' sel';
    cel += `<div class='mdcd${cls}' ${k != null ? `data-md='dia' data-v='${k}'` : ''}>${inner}</div>`;
  }
  // detalhe do dia escolhido
  const I = infos[mdVer.k], dsel = dts[mdVer.k];
  let det = `<div class='lbl' style='margin:0 0 6px;text-align:left'>📅 ${MD_DS[(dsel.getDay() + 6) % 7]}, ${dsel.getDate()} de ${MD_MESES[dsel.getMonth()]} de ${dsel.getFullYear()}</div>`;
  if (!I) det += `<div class='ev'>Sem jogo seu neste dia${MG.cal[mdVer.k].t === 'C' ? ' (rodada das copas continentais)' : ''}.</div>`;
  else {
    const o = I.oi != null ? MG.clubs[I.oi] : null, u = MG.clubs[MG.user];
    det += `<div class='mdcomp c${I.comp}'>${I.comp === 'L' ? '🏆' : I.comp === 'C' ? MD.copa(I.copa).icone : DADOS.mundial.icone} ${esc(I.nome)}${I.neutro ? ' · campo neutro' : o ? (I.casa ? ' · em casa' : ' · fora') : ''}</div>`;
    if (I.feito) det += mdLinhaJogo(I.x, true);
    else if (o) det += `<div class='vs'><div class='tm'>${mgCrest(u, 'vsb')}<b>${esc(u.name)}</b></div><div class='vsx'>VS</div><div class='tm'>${mgCrest(o, 'vsb')}<b>${esc(o.name)}</b><span>${esc(MD.liga(o.lg) ? MD.liga(o.lg).curto : '')} · ${mdForca(o).toFixed(1)} ★</span></div></div>`;
    else det += `<div class='ev'>${I.cond ? `Só se o seu clube for campeão da copa continental principal.` : 'Adversário a definir pelos resultados das fases anteriores.'}</div>`;
    if (!I.feito && !MG.done) {
      if (mdVer.k === MG.ci) det += `<div class='modes'><button class='chip play wide' data-md='jogar' data-v='play'>${MODO === 'carreira' ? '🏃 Jogar com meu jogador' : '🎮 Jogar a partida'}</button>${MODO === 'carreira' ? '' : `<button class='chip on' data-md='jogar' data-v='live'>📺 Assistir</button>`}<button class='chip on' data-md='jogar' data-v='quick'>⚡ Simular</button></div>`;
      else det += `<div class='acts' style='flex-wrap:wrap'><button class='chip on' data-md='simate' data-v='${mdVer.k}' style='flex-basis:100%'>⏩ Simular até este jogo</button><button class='chip' data-md='simate' data-v='${mdVer.k + 1}' style='flex-basis:100%'>⏭️ Simular este jogo também</button></div>`;
    }
  }
  // agenda à direita: próximos e últimos (como no PES)
  const prox = infos.filter(I => I && !I.feito).slice(0, 5), ult = infos.filter(I => I && I.feito).slice(-5).reverse();
  const linhaAg = I => { const d = dts[I.k], o = I.oi != null ? MG.clubs[I.oi] : null; let r = ''; if (I.feito) { const t = mdResTxt(I.x); r = `<b class='mdag ${t.cls}'>${t.a}-${t.b}${t.pen}</b>` } return `<div class='mdagl ${I.k === MG.ci && !MG.done ? 'agora' : ''}' data-md='dia' data-v='${I.k}'><span class='mdagd'>${d.getDate()}/${d.getMonth() + 1}</span><span class='mdagc c${I.comp}'></span>${o ? mdEsc(o) : '<span class="mdcq">?</span>'}<span class='nm'>${o ? esc(o.name) : 'A definir'}<small>${esc(I.nome)}${o ? (I.neutro ? ' · neutro' : I.casa ? ' · casa' : ' · fora') : ''}</small></span>${r}</div>` };
  const fim = MG.done ? '' : `<div class='acts' style='flex-wrap:wrap'><button class='chip on' data-md='simprox' style='flex-basis:100%'>⏭️ Simular o próximo jogo</button><button class='chip' data-md='simfim' style='flex-basis:100%'>${mdVer.conf ? 'Toque de novo para simular a temporada' : '🏁 Simular até o fim da temporada'}</button></div>`;
  return `<div class='lgcols'><div class='lgc'><div class='card2 mdcal2'>
    <div class='mdmes'><button class='icbtn' data-md='mes' data-v='-1' ${mdVer.mes <= m0 ? 'disabled' : ''}>‹</button><b>${MD_MESES[mes]} ${ano}</b><button class='icbtn' data-md='mes' data-v='1' ${mdVer.mes >= m1 ? 'disabled' : ''}>›</button></div>
    <div class='mdgrid'>${MD_DS.map(d => `<div class='mdcw'>${d}</div>`).join('')}${cel}</div>
    <div class='zleg'><span class='zl zs'>Liga</span><span class='zl zc'>Copa</span><span class='zl zm'>Supertaça</span><span>C casa · F fora · N neutro</span></div></div>
    <div class='card2'>${det}</div></div>
   <div class='lgc'><div class='card2'><div class='lbl' style='margin:0 0 6px'>⏭️ Próximos jogos</div>${prox.length ? prox.map(linhaAg).join('') : `<div class='ev'>${MG.done ? 'Temporada encerrada.' : 'Nenhum jogo marcado.'}</div>`}${fim}</div>
    <div class='card2'><div class='lbl' style='margin:0 0 6px'>✅ Últimos resultados</div>${ult.length ? ult.map(linhaAg).join('') : `<div class='ev'>Nenhum jogo ainda.</div>`}</div></div></div>`;
}
// resultado simulado de um jogo do usuário, no mesmo formato do motor (gm, go, ev, pen)
function mdResUser(f, xi) {
  const o = MG.clubs[f.oi], ps = xi.map(mgPl).filter(Boolean);
  const fu = ps.length ? avgOf(ps.map(p => estr(p.ovr))) : 1;
  const d = fu - mdForca(o) + (f.neutro ? 0 : f.casa ? .15 : -.15);
  let gm = poisson(Math.max(.3, 1.35 + d * .6)), go = poisson(Math.max(.3, 1.35 - d * .6)), pen = null;
  if (f.ko && gm === go) {
    gm += poisson(Math.max(.1, .35 + d * .15)); go += poisson(Math.max(.1, .35 - d * .15));
    if (gm === go) { const x = 3 + rint(0, 2), w = Math.random() < Math.min(.7, Math.max(.3, .5 + d * .06)); pen = { me: w ? x + 1 : x, op: w ? x : x + 1, w: w ? 1 : 0 } }
  }
  const quem = lista => { const w = lista.map(p => ({ GOL: 0, DEF: 1, MEI: 2, ATA: 4 }[p.pos] || 1) * estr(p.ovr)), t = w.reduce((a, b) => a + b, 0) || 1; let r = Math.random() * t; for (let i = 0; i < lista.length; i++) { r -= w[i]; if (r <= 0) return lista[i] } return lista[lista.length - 1] };
  const ev = [], os = mdXI(o);
  for (let i = 0; i < gm; i++) if (ps.length) ev.push({ m: rint(1, 90), n: quem(ps).nome, me: true });
  for (let i = 0; i < go; i++) if (os.length) ev.push({ m: rint(1, 90), n: quem(os).nome, me: false });
  ev.sort((a, b) => a.m - b.m);
  return { gm, go, ev, pen };
}
// simula os seus jogos até o evento 'alvo' (não incluso) ou até o fim da temporada
function mdSimCal(alvo) {
  const car = MODO === 'carreira', W = () => (car ? CR : MG);
  const linhas = [], camp = [];
  let n = 0, caixa0 = car ? 0 : mgUser().cash, cart0 = treino.cartas.length, ovr0 = car ? CR.jog.ovr : 0, gols = 0;
  const nomeT = teamName;
  while (!W().done && W().ci < alvo && n < 80) {
    const f = car ? crFixture() : mgFixture(); if (!f) break;
    let x;
    if (car) {
      const r = emCR(() => mdResUser(f, Object.values(crXI())));
      x = crProcessa(r, f.oi, f); gols += x.g;
      linhas.push(`${esc(f.label)} · ${r.gm} x ${r.go} ${esc(CR.clubs[f.oi].name)}${r.pen ? ` (pên. ${r.pen.me}–${r.pen.op})` : ''} · nota ${crNota(x.nota)}${x.g ? ' · ⚽' + x.g : ''}`);
    } else {
      mgConsertaXI(); teamName = mgUser().name;
      const r = mdResUser(f, Object.values(MG.lineup));
      x = mgProcessa(r, f.oi, f);
      linhas.push(`${esc(f.label)} · ${r.gm} x ${r.go} ${esc(MG.clubs[f.oi].name)}${r.pen ? ` (pên. ${r.pen.me}–${r.pen.op})` : ''}`);
    }
    if (x.camp) camp.push(x.camp);
    n++;
  }
  teamName = nomeT;
  if (!n) return;
  const resumo = car ? `⚽ ${gols} gol${gols === 1 ? '' : 's'} · geral ${ovr0} → <b>${CR.jog.ovr}</b>` : `💰 Caixa: ${din(caixa0)} → <b>${din(mgUser().cash)}</b>${treino.cartas.length > cart0 ? ` · 🏋️ +${treino.cartas.length - cart0} cartinhas` : ''}`;
  if (camp.length) SFX.goal(true); else SFX.coin();
  mdVer.k = null;
  msg(camp.length ? '🏆 Campeão!' : `⏩ ${n} jogo${n > 1 ? 's' : ''} simulado${n > 1 ? 's' : ''}`, camp.join('') + `<div class='mdsimres'>${linhas.map(l => `<div class='ev'>${l}</div>`).join('')}</div>` + resumo + (W().done ? `<br>🏁 Fim da temporada! ${car ? 'Veja as propostas na aba Jogador.' : 'Veja o resumo na aba Liga.'}` : ''));
}
$('#mgr').addEventListener('click', e => {
  const b = e.target.closest('[data-md]'); if (!b) return;
  const a = b.dataset.md, v = b.dataset.v, car = MODO === 'carreira';
  if (!['tor', 'dia', 'mes', 'simate', 'simprox', 'simfim', 'jogar'].includes(a)) return;
  e.stopImmediatePropagation();
  SFX.click();
  const W = car ? CR : MG, run = fn => car ? emCR(fn) : fn();
  if (a !== 'simfim') mdVer.conf = 0;
  if (a === 'tor') mdVer.tor = v;
  else if (a === 'dia') { mdVer.k = +v; run(() => { const d = mdDatas()[+v]; mdVer.mes = d.getFullYear() * 12 + d.getMonth() }) }
  else if (a === 'mes') { mdVer.mes += +v }
  else if (a === 'jogar') return car ? crPlay(v) : mgPlay(v);
  else if (a === 'simate') { mdSimCal(+v) }
  else if (a === 'simprox') { mdSimCal(W.ci + 1) }
  else if (a === 'simfim') { if (!mdVer.conf) mdVer.conf = 1; else { mdVer.conf = 0; mdSimCal(1e9) } }
  if (car) crRender(); else mgRender();
}, true);

/* ---------- 12.1: os clubes do mundo como adversários do Draft (mata-mata, Liga + Copa e amistoso) ----------
   O elenco e a força continuam sorteados como antes; muda o nome, o escudo e o uniforme, que passam a ser
   de um clube do mundo com força parecida. */
function mdClubeDraft(alvo, tem) {
  if (!DADOS) return null;
  const cand = DADOS.clubes.filter(c => !tem(c.nome) && ID.normNome(c.nome) !== ID.normNome(teamName))
    .map(c => ({ c, d: Math.abs(Math.max(1, Math.min(5, estr(c.forca + 3))) - alvo) + Math.random() * .7 })).sort((a, b) => a.d - b.d);
  if (!cand.length) return null;
  const c = mdClubeDados(cand[0].c, cand[0].c.id);
  if (c.kit.a === kit.a) c.kit = { a: c.kit.b, b: c.kit.a, pattern: c.kit.pattern };
  return c;
}
{
  const _mkTeam = mkTeam;
  mkTeam = function (used) {
    const t = _mkTeam(used), c = mdClubeDraft(t.avg, n => used.has(n));
    if (c) { used.add(c.name); Object.assign(t, { name: c.name, kit: { ...c.kit }, crest: c.crest, pal: c.pal }) }
    return t;
  };
  const _koTime = koTime;
  koTime = function (t, reg) {
    const x = _koTime(t, reg), c = mdClubeDraft(x.avg, n => reg.temNome(n) && ID.normNome(n) !== ID.normNome(x.name));
    if (c) { reg.add({ name: c.name, crest: c.crest }); Object.assign(x, { name: c.name, crest: c.crest, pal: c.pal, kit: c.kit }) }
    return x;
  };
  const _mkOpp = mkOpp;
  mkOpp = function () {
    _mkOpp();
    const c = mdClubeDraft(opp.avg, () => false);
    if (c) Object.assign(opp, { name: c.name, crest: c.crest, pal: c.pal, kit: { ...c.kit } });
  };
}
