'use strict';
// Loja do Quintal: moedinhas, liberação, compras e as 5 plantas/itens novos.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function carregarDoIndex(id) {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const m = html.match(new RegExp('<script id="' + id + '">([\\s\\S]*?)<\\/script>'));
  assert.ok(m, 'index.html precisa ter <script id="' + id + '">');
  const modulo = { exports: {} };
  new vm.Script('(function (module) {' + m[1] + '\n})', { filename: 'index.html#' + id }).runInThisContext()(modulo);
  return modulo.exports;
}
const L = carregarDoIndex('logica');
const FALAS = carregarDoIndex('falas');

function memoria() { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; }
function progressoAte(cap, fase) {
  let p = L.progressoPadrao();
  for (let c = 1; c <= cap; c++) {
    const ate = c < cap ? 10 : fase;
    for (let f = 1; f <= ate; f++) p = L.registrarVitoria(p, f, c);
  }
  return p;
}
function fase(cap, n = 1, extra = {}) {
  return L.criarEstado(n, Object.assign({ capitulo: cap, ondas: [{ t: 9999, inimigos: [], final: false }], semOnda1: true, vidaMult: 1, primeiroSolCeu: 9999 }, extra));
}
function plantarJa(e, tipo, linha, col) {
  e.sol = 9999; e.recargas[tipo] = 0;
  if (!e.sementes.includes(tipo)) e.sementes.push(tipo);
  const p = L.plantar(e, tipo, linha, col);
  assert.ok(p, 'devia plantar ' + tipo + ' em ' + linha + ',' + col + ': ' + L.podePlantar(e, tipo, linha, col).motivo);
  return p;
}
function motivo(e, tipo, linha, col) { e.sol = 9999; e.recargas[tipo] = 0; if (!e.sementes.includes(tipo)) e.sementes.push(tipo); return L.podePlantar(e, tipo, linha, col).motivo; }
function rodar(e, s, passo = 1 / 60) { for (let t = 0; t < s - 1e-9 && e.status === 'jogando'; t += passo) { L.atualizar(e, passo); e.eventos.length = 0; } }

test('1. moedinhas: salvam, carregam e não aceitam lixo', () => {
  const arm = memoria();
  let p = L.ganharMoedinhas(L.progressoPadrao(), 1234);
  p.compras = ['canoa']; p.lojaAvisada = true; p.avisosLoja = ['canhaoPequi'];
  L.salvarProgresso(arm, p);
  const q = L.carregarProgresso(arm);
  assert.equal(q.moedinhas, 1234);
  assert.deepEqual(q.compras, ['canoa']);
  assert.equal(q.lojaAvisada, true);
  assert.deepEqual(q.avisosLoja, ['canhaoPequi']);
  // save antigo (sem moedinhas) e valores estragados
  const arm2 = memoria();
  arm2.setItem('plantas-vs-brasil:progresso', JSON.stringify({ v: 3, liberadas: 4, moedinhas: -50, compras: ['xyz', 'canoa', 'canoa'] }));
  const r = L.carregarProgresso(arm2);
  assert.equal(r.moedinhas, 0);
  assert.deepEqual(r.compras, ['canoa']);
  assert.equal(L.ganharMoedinhas(L.progressoPadrao(), 1e12).moedinhas, 9999999);
});

test('2. Loja trancada até vencer a 2-5; itens liberam no lugar certo', () => {
  assert.equal(L.lojaLiberada(progressoAte(2, 4)), false);
  const p = progressoAte(2, 5);
  assert.equal(L.lojaLiberada(p), true);
  assert.equal(L.itemLiberado(p, 'arrudaTurbinada'), true);
  for (const id of ['cafezinho', 'ipeSiames', 'canoa', 'canhaoPequi', 'cogumeloSol']) assert.equal(L.itemLiberado(p, id), false, id);
  const r1 = progressoAte(3, 0);
  for (const id of ['cafezinho', 'ipeSiames', 'canoa']) assert.equal(L.itemLiberado(r1, id), true, id);
  assert.equal(L.itemLiberado(r1, 'canhaoPequi'), false);
  assert.equal(L.itemLiberado(progressoAte(3, 4), 'canhaoPequi'), true);
  assert.equal(L.itemLiberado(progressoAte(3, 4), 'cogumeloSol'), false);
  assert.equal(L.itemLiberado(progressoAte(4, 0), 'cogumeloSol'), true);
});

test('3. comprar: uma vez só, desconta, avisa quanto falta e vira carta', () => {
  let p = L.ganharMoedinhas(progressoAte(2, 5), 3000);
  let r = L.comprar(p, 'arrudaTurbinada');
  assert.equal(r.ok, false); assert.equal(r.falta, 500);
  assert.equal(L.comprar(p, 'cafezinho').ok, false, 'item trancado');
  p = L.ganharMoedinhas(p, 500);
  r = L.comprar(p, 'arrudaTurbinada');
  assert.equal(r.ok, true); assert.equal(r.progresso.moedinhas, 0);
  assert.equal(p.moedinhas, 3500, 'não muda o original');
  assert.equal(L.comprar(r.progresso, 'arrudaTurbinada').ok, false, 'compra única');
  assert.ok(L.plantasDisponiveis(r.progresso, 2).includes('arrudaTurbinada'));
  assert.ok(!L.plantasDisponiveis(p, 2).includes('arrudaTurbinada'));
  assert.deepEqual(L.LOJA.map(i => i.preco), [3500, 2500, 4000, 1000, 5500, 6250]);
});

test('4. Turbinada só em cima da Arruda Siamesa e solta 4 bolinhas na frente', () => {
  const e = fase(2, 3);
  assert.equal(motivo(e, 'arrudaTurbinada', 2, 2), 'precisa de Arruda Siamesa');
  const base = plantarJa(e, 'arrudaSiamesa', 2, 2);
  const t = plantarJa(e, 'arrudaTurbinada', 2, 2);
  assert.equal(t, base, 'melhora a mesma planta');
  assert.equal(t.tipo, 'arrudaTurbinada');
  assert.equal(L.PLANTAS.arrudaTurbinada.frente, 4);
  assert.equal(L.PLANTAS.arrudaTurbinada.tras, L.PLANTAS.arrudaSiamesa.tras);
  const inim = L.criarInimigo(e, 'saci', 2, 6.5); e.inimigos.push(inim);
  let tiros = 0;
  for (let i = 0; i < 300; i++) { L.atualizar(e, 1 / 60); tiros += e.eventos.filter(v => v.tipo === 'tiro' || v.tipo === 'baforada').length; e.eventos.length = 0; }
  assert.ok(e.projeteis.length + tiros > 0);
});

test('5. Cafezinho acorda planta da noite dormindo de dia e some', () => {
  const e = fase(3, 2);
  assert.equal(motivo(e, 'cafezinho', 0, 2), 'precisa de planta da noite dormindo');
  const j = plantarJa(e, 'arrudaSiamesa', 0, 2);
  assert.ok(j.noiteDorme, 'de dia a planta da noite dorme');
  plantarJa(e, 'cafezinho', 0, 2);
  assert.equal(motivo(e, 'cafezinho', 0, 2), 'já tem cafezinho');
  rodar(e, 1.2);
  assert.equal(j.noiteDorme, false);
  assert.equal(e.cafes.length, 0);
  assert.equal(L.plantaEm(e, 0, 2), j);
});

test('6. Ipê Siamês dá o dobro de solzinho', () => {
  const e = fase(1, 2);
  plantarJa(e, 'ipeSiames', 1, 1);
  const n0 = e.sois.length;
  rodar(e, L.PLANTAS.ipeSiames.primeiro + 0.2);
  assert.equal(e.sois.length - n0, 2);
});

test('7. Canhão de Pequi: duas casas, recarga e área 3x3 com espinhos (beiradas)', () => {
  const e = fase(1, 2);
  assert.equal(motivo(e, 'canhaoPequi', 1, 8), 'precisa de duas casas livres', 'na última coluna não cabe');
  plantarJa(e, 'ipe', 2, 4);
  assert.equal(motivo(e, 'canhaoPequi', 2, 3), 'precisa de duas casas livres');
  const c = plantarJa(e, 'canhaoPequi', 1, 0);
  assert.equal(L.plantaEm(e, 1, 1), c, 'ocupa a casa da direita também');
  assert.equal(L.canhaoPronto(c), false);
  assert.equal(L.dispararCanhao(e, c, 1, 8), null);
  rodar(e, L.PLANTAS.canhaoPequi.carga + 0.1);
  assert.equal(L.canhaoPronto(c), true);
  const no = L.criarInimigo(e, 'saci', 1, 8.3), fora = L.criarInimigo(e, 'saci', 3, 8.3), lado = L.criarInimigo(e, 'saci', 2, 7.4);
  e.inimigos.push(no, fora, lado);
  for (const i of [no, fora, lado]) i.vel = 0;
  assert.ok(L.dispararCanhao(e, c, 1, 8));
  assert.equal(L.canhaoPronto(c), false);
  rodar(e, L.PLANTAS.canhaoPequi.voo + 0.05);
  assert.ok(no.vida <= 0 || no.estado === 'morrendo');
  assert.ok(lado.vida <= 0 || lado.estado === 'morrendo');
  assert.ok(fora.vida > 0 && fora.estado !== 'morrendo', 'linha 3 está fora da área de quem mirou na linha 1');
  assert.equal(L.area3x3(0, 8, 5).length, 4, 'no canto a área é cortada (2×2)');
  assert.ok(e.espinhosChao.length > 0);
});

test('8. Cogumelo-do-Sol: 5 caminhos × 2 casas, cortado nas beiradas, funciona de dia', () => {
  assert.equal(L.areaCogumelo(2, 4, 5).length, 10);
  assert.equal(L.areaCogumelo(0, 4, 5).length, 6);
  assert.equal(L.areaCogumelo(4, 7, 5).length, 6);
  assert.equal(L.areaCogumelo(0, 8, 5).length, 3, 'canto: 3 caminhos × 1 casa');
  const e = fase(1, 2);
  const cg = plantarJa(e, 'cogumeloSol', 2, 3);
  assert.ok(!cg.noiteDorme, 'não dorme de dia');
  const alvos = [[0, 3.5], [4, 4.6], [2, 4.9]].map(([l, x]) => { const i = L.criarInimigo(e, 'saci', l, x); i.vel = 0; e.inimigos.push(i); return i; });
  const longe = L.criarInimigo(e, 'saci', 2, 5.4); longe.vel = 0; e.inimigos.push(longe);
  rodar(e, L.PLANTAS.cogumeloSol.pavio + 0.1);
  for (const a of alvos) assert.ok(a.vida <= 0 || a.estado === 'morrendo');
  assert.ok(longe.vida > 0 && longe.estado !== 'morrendo');
  assert.equal(L.plantaEm(e, 2, 3), null, 'uso único');
});

test('9. Canoa: sem compra o rio não tem canoa; comprada, todos os caminhos de água têm', () => {
  const sem = fase(3, 1);
  const agua = sem.agua.map((a, i) => a ? i : -1).filter(i => i >= 0);
  assert.ok(agua.length > 0);
  for (const l of agua) assert.ok(!sem.carrinhos.some(c => c.linha === l));
  for (let f = 1; f <= 10; f++) {
    const com = fase(3, f, { canoa: true });
    for (const l of agua) assert.ok(com.carrinhos.some(c => c.linha === l && c.tipo === 'canoa'), 'fase ' + f + ' linha ' + l);
  }
});

test('10. moedinha que cai de lenda e o bônus de carrinhos no fim da fase', () => {
  const e = fase(1, 3, { semente: 42 });
  let caiu = 0;
  for (let i = 0; i < 400 && e.moedasDropadas < L.MOEDA_MAX; i++) {
    const s = L.criarInimigo(e, 'saci', i % 5, 5); e.inimigos.push(s);
    L.ferir(e, s, 99999);
  }
  caiu = e.sois.filter(s => s.moeda).length;
  assert.equal(caiu, L.MOEDA_MAX, 'no máximo 3 por fase');
  const m = e.sois.find(s => s.moeda);
  const solAntes = e.sol;
  assert.equal(L.coletarSol(e, m.id), L.MOEDA_VALOR);
  assert.equal(e.sol, solAntes, 'moedinha não vira solzinho');
  const g = L.moedasDaFase(e);
  assert.equal(g.carrinhos, e.carrinhos.length);
  assert.equal(g.bonus, 100 * e.carrinhos.length);
  assert.equal(g.coletadas, 50);
});

test('11. SamuLouco tem as falas da Loja', () => {
  assert.equal(FALAS.loja.rio1.length, 3);
  assert.ok(FALAS.loja.rio1.some(f => /1000 moedinhas/.test(f.texto)));
  assert.ok(FALAS.loja.rio1.some(f => /não têm carrinho/.test(f.texto)));
  assert.ok(FALAS.loja.canhao[0].texto && FALAS.loja.cogumelo[0].texto);
});

test('12. código de adm: libera tudo e moedinhas sem fim', () => {
  assert.equal(L.aplicarCodigoAdm(L.progressoPadrao(), '0000'), null);
  const p = L.aplicarCodigoAdm(L.progressoPadrao(), '1500');
  for (const c of [2, 3, 4]) assert.equal(L.capituloLiberado(p, c), true);
  assert.equal(p.capitulos[4].completo, true);
  assert.equal(L.lojaLiberada(p), true);
  for (const it of L.LOJA) assert.equal(L.itemLiberado(p, it.id), true, it.id);
  let q = p;
  for (const it of L.LOJA) { const r = L.comprar(q, it.id); assert.ok(r.ok, it.id); q = r.progresso; }
  assert.equal(q.moedinhas, p.moedinhas, 'não desconta');
  const arm = memoria(); L.salvarProgresso(arm, q);
  assert.equal(L.carregarProgresso(arm).admin, true);
});

test('13. adm: plantas grátis sem custo nem recarga, e 5x só com adm', () => {
  const e = fase(1, 4, { gratis: true });
  e.sol = 0;
  if (!e.sementes.includes('jaca')) e.sementes.push('jaca');
  assert.ok(L.plantar(e, 'jaca', 1, 1));
  assert.equal(e.sol, 0);
  assert.equal(e.recargas.jaca || 0, 0);
  assert.ok(L.plantar(e, 'jaca', 1, 2), 'planta de novo na hora');
  const arm = memoria();
  arm.setItem('plantas-vs-brasil:progresso', JSON.stringify({ v: 3, liberadas: 4, velocidade: 5, gratis: true }));
  const sem = L.carregarProgresso(arm);
  assert.equal(sem.velocidade, 1); assert.equal(sem.gratis, false);
  const p = L.aplicarCodigoAdm(L.progressoPadrao(), '1500'); p.velocidade = 5; p.gratis = true;
  L.salvarProgresso(arm, p);
  const com = L.carregarProgresso(arm);
  assert.equal(com.velocidade, 5); assert.equal(com.gratis, true);
});
