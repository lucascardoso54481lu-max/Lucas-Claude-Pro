// 3.9: Boliche de Abóbora (fase 6 do Capítulo 1 e minigame), Esteira da Feira e fases difíceis
const test = require('node:test');
const assert = require('node:assert');
const L = require('../src/logic.js');

function passo(e, s) { for (let i = 0; i < Math.round(s * 60); i++) { L.atualizar(e, 1 / 60); e.eventos.length = 0; } }

// robô do boliche: mira a lenda mais perto da casa
function robo(e) {
  const it = e.esteira.itens[0];
  if (!it) return;
  let alvo = null;
  for (const z of e.inimigos) if (z.vida > 0 && z.x < 9 && (!alvo || z.x < alvo.x)) alvo = z;
  if (alvo) L.usarEsteira(e, it.id, alvo.linha, 1);
}
// espera até ter uma lenda já dentro do gramado
function esperarLenda(e) {
  for (let i = 0; i < 120 * 60; i++) {
    const z = e.inimigos.find(q => q.vida > 0 && q.x < 8 && q.x > 4 && L.INIMIGOS[q.tipo] && !q.voando);
    if (z) return z;
    L.atualizar(e, 1 / 60); e.eventos.length = 0;
  }
  return null;
}
function jogar(e, roboFn, max = 600) {
  for (let t = 0; t < max * 60 && e.status === 'jogando'; t++) {
    if (t % 45 === 0) roboFn(e);
    L.atualizar(e, 1 / 60); e.eventos.length = 0;
  }
  return e.status;
}

test('1. fase 6 do Capítulo 1 é o Boliche de Abóbora: sem sol, sem sementes, esteira ligada', () => {
  const f = L.faseDe(6, 1);
  assert.equal(f.esteira, 'boliche');
  const e = L.criarEstado(6, { capitulo: 1, semente: 7 });
  assert.equal(e.modo, 'fase');
  assert.equal(e.esteira.tipo, 'boliche');
  assert.deepEqual(e.sementes, []);
  assert.equal(e.sol, 0);
  passo(e, 30);
  assert.equal(e.sol, 0, 'não cai sol do céu');
  assert.ok(e.esteira.itens.length >= 2);
  assert.equal(e.esteira.itens[0].tipo, 'abobora');
  // as outras fases continuam iguais
  for (let n = 1; n <= 10; n++) if (n !== 6 && n !== 7) assert.ok(!L.faseDe(n, 1).esteira);
  // 3.9.1: a fase 7 (Festa do Boi) é de esteira com as plantas da fase
  assert.equal(L.faseDe(7, 1).esteira, 'plantas');
  const e7 = L.criarEstado(7, { capitulo: 1, semente: 2 });
  assert.equal(e7.modo, 'fase');
  assert.ok(e7.gratis && e7.sol === 0 && e7.esteira.pool.length >= 4);
  assert.ok(e7.esteira.pool.indexOf('ipe') < 0);
});

test('2. só se solta abóbora antes da linha vermelha, num caminho de grama', () => {
  const e = L.criarEstado(6, { capitulo: 1, semente: 3 });
  passo(e, 5);
  const it = e.esteira.itens[0];
  assert.equal(L.usarEsteira(e, it.id, 2, 3).ok, false);
  assert.equal(L.usarEsteira(e, it.id, 2, 3).motivo, 'passou da linha vermelha');
  assert.equal(L.usarEsteira(e, 999999, 2, 1).ok, false);
  const r = L.usarEsteira(e, it.id, 2, 2);
  assert.ok(r.ok);
  assert.equal(e.bolas.length, 1);
  assert.ok(!e.esteira.itens.some(x => x.id === it.id), 'saiu da esteira');
  passo(e, 6);
  assert.equal(e.bolas.length, 0, 'rolou para fora do gramado');
});

test('3. abóbora normal fere, quica para o caminho do lado; o abobrão passa por cima de todas', () => {
  const e = L.criarEstado(6, { capitulo: 1, semente: 11 });
  const z = esperarLenda(e);
  assert.ok(z);
  const vida0 = z.vida;
  e.esteira.itens.push({ id: 900001, tipo: 'abobora' });
  e.status = 'jogando';
  L.usarEsteira(e, 900001, z.linha, 0);
  const b = e.bolas[e.bolas.length - 1];
  let quicou = false;
  for (let i = 0; i < 600 && e.bolas.indexOf(b) >= 0; i++) {
    L.atualizar(e, 1 / 60);
    if (e.eventos.some(v => v.tipo === 'bolaQuicou' && v.bola === b)) quicou = true;
    e.eventos.length = 0;
    if (quicou) break;
  }
  assert.ok(quicou, 'acertou a lenda');
  assert.ok(z.vida < vida0 || z.vida <= 0);
  assert.notEqual(b.dy, 0, 'quicou na diagonal');
  assert.equal(L.BOLICHE.dano, 250);
  // abobrão: nunca muda de caminho
  e.esteira.itens.push({ id: 900002, tipo: 'abobrao' });
  L.usarEsteira(e, 900002, 0, 0);
  const g = e.bolas[e.bolas.length - 1];
  for (let i = 0; i < 300 && e.bolas.indexOf(g) >= 0; i++) { L.atualizar(e, 1 / 60); e.eventos.length = 0; assert.equal(g.dy, 0); assert.equal(g.ly, 0); }
});

test('4. abóbora-bomba explode em área 3x3 na primeira lenda', () => {
  const e = L.criarEstado(6, { capitulo: 1, semente: 5 });
  const z = esperarLenda(e);
  assert.ok(z);
  e.esteira.itens.push({ id: 900003, tipo: 'aboboraBomba' });
  L.usarEsteira(e, 900003, z.linha, 0);
  let exp = null;
  for (let i = 0; i < 600 && !exp; i++) { L.atualizar(e, 1 / 60); exp = e.eventos.find(v => v.tipo === 'explosao' && v.bola) || null; e.eventos.length = 0; }
  assert.ok(exp, 'explodiu');
  assert.equal(e.bolas.filter(b => b.tipo === 'aboboraBomba').length, 0);
  assert.ok(exp.area);
});

test('5. o robô vence o Boliche de Abóbora (história e minigame) na maioria das partidas', () => {
  let v = 0, vm = 0;
  for (let s = 1; s <= 10; s++) {
    if (jogar(L.criarEstado(6, { capitulo: 1, semente: s * 977 }), robo) === 'vitoria') v++;
    if (jogar(L.criarEstado(6, { capitulo: 1, semente: s * 131, minigame: 'boliche', esteira: 'boliche' }), robo) === 'vitoria') vm++;
  }
  assert.ok(v >= 7, 'história: ' + v + '/10');
  assert.ok(vm >= 7, 'minigame: ' + vm + '/10');
});

test('6. Esteira da Feira: plantas da fase de graça, sem sol e sem plantas de solzinho', () => {
  const e = L.criarEstado(8, { capitulo: 1, semente: 9, minigame: 'esteira', esteira: 'plantas' });
  assert.equal(e.modo, 'minigame');
  assert.equal(e.sol, 0);
  assert.ok(e.esteira.pool.length >= 4);
  for (const tp of e.esteira.pool) {
    assert.ok(L.plantasNaFase(8, 1).indexOf(tp) >= 0, tp + ' é da fase');
    assert.ok(['ipe', 'damaDaNoite', 'ipeSiames'].indexOf(tp) < 0, tp + ' não faz solzinho');
  }
  passo(e, 5);
  const it = e.esteira.itens[0];
  assert.ok(it);
  const r = L.usarEsteira(e, it.id, 2, 1);
  assert.ok(r.ok, r.motivo);
  assert.equal(e.sol, 0);
  assert.equal(e.plantas.length, 1);
  assert.equal(e.plantas[0].tipo, it.tipo);
  // a casa ocupada recusa
  passo(e, 4);
  const it2 = e.esteira.itens[0];
  if (it2 && !L.PLANTAS[it2.tipo].sobre) assert.equal(L.usarEsteira(e, it2.id, 2, 1).ok, false);
  passo(e, 40);
  assert.ok(e.esteira.itens.length <= L.ESTEIRA.max, 'esteira não passa do limite');
});

test('7. minigames não mexem na história e o save guarda as vitórias (saves antigos continuam valendo)', () => {
  const mem = { d: {}, getItem(k) { return this.d[k] || null; }, setItem(k, v) { this.d[k] = v; } };
  let p = L.carregarProgresso(mem);
  assert.equal(L.minigameLiberado(p, 'boliche'), false);
  p.liberadas = 7;
  assert.equal(L.minigameLiberado(p, 'boliche'), true);
  assert.equal(L.minigameLiberado(p, 'esteira'), false);
  p = L.registrarMinigame(p, 'boliche');
  p = L.registrarMinigame(p, 'boliche');
  assert.equal(p.liberadas, 7);
  L.salvarProgresso(mem, p);
  const q = L.carregarProgresso(mem);
  assert.equal(q.minigames.boliche, 2);
  assert.equal(q.liberadas, 7);
  // save antigo (sem minigames)
  const velho = JSON.parse(mem.d['plantas-vs-brasil:progresso']); delete velho.minigames; velho.minigames = 'lixo';
  mem.d['plantas-vs-brasil:progresso'] = JSON.stringify(velho);
  assert.deepEqual(L.carregarProgresso(mem).minigames, {});
});

test('8. três fases difíceis em cada capítulo (sem mexer na fase 1 nem no boliche)', () => {
  for (const cap of [1, 2, 3, 4]) {
    const lista = L.FASES_DIFICEIS[cap];
    assert.equal(lista.length, 3);
    assert.ok(lista.indexOf(1) < 0);
    for (let n = 1; n <= 10; n++) assert.equal(!!L.faseDe(n, cap).dificil, lista.indexOf(n) >= 0, cap + '-' + n);
  }
  assert.ok(L.FASES_DIFICEIS[1].indexOf(6) < 0);
});

test('9. 3.9.2: minigames ficam exponencialmente mais difíceis e pagam cada vez mais moedinhas', () => {
  const a = L.nivelMinigame(0), b = L.nivelMinigame(4), c = L.nivelMinigame(8);
  assert.equal(a.vida, 1);
  assert.ok(c.vida / b.vida > b.vida / a.vida - 1e-9, 'cresce em proporção (exponencial)');
  assert.ok(b.ritmo < a.ritmo && c.mais > b.mais);
  const e0 = L.criarEstado(6, { capitulo: 1, semente: 1, minigame: 'boliche', esteira: 'boliche' });
  const e5 = L.criarEstado(6, { capitulo: 1, semente: 1, minigame: 'boliche', esteira: 'boliche', nivel: 5 });
  assert.ok(e5.vidaMult > e0.vidaMult && e5.total > e0.total);
  assert.ok(e5.ondas[e5.ondas.length - 1].t < e0.ondas[e0.ondas.length - 1].t, 'as lendas chegam mais cedo');
  // a fase 6 da história não muda
  assert.equal(L.criarEstado(6, { capitulo: 1, semente: 1, nivel: 5 }).total, L.criarEstado(6, { capitulo: 1, semente: 1 }).total);
  const m = [1, 2, 3, 10].map(L.moedasMinigame);
  assert.deepEqual(m, [100, 150, 200, 550]);
  assert.ok(L.ESTEIRA.intervalo >= 4, 'esteira mais demorada');
});
