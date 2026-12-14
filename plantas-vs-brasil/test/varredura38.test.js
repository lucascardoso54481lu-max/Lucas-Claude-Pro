'use strict';
// 3.8 (varredura geral): mãos e pés de verdade, textos, Loja sem reticências e saves.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../src/logic.js');
const src = n => fs.readFileSync(path.join(__dirname, '..', 'src', n), 'utf8');
function corpo(arquivo, nome) {
  const s = src(arquivo), i = s.indexOf('function ' + nome + '(');
  assert.ok(i >= 0, nome + ' existe em ' + arquivo);
  const j = s.indexOf('\n  function ', i + 10);
  return s.slice(i, j < 0 ? undefined : j);
}

test('1. lendas com braços e pernas têm mãos e pés de verdade (sem bolinha na ponta)', () => {
  const casos = [['jogo.js', 'drawPortaBandeira'], ['jogo.js', 'drawBebado'], ['jogo.js', 'drawHomemDoSaco'], ['jogo.js', 'drawChibamba'],
    ['jogo.js', 'drawEt'], ['noite.js', 'drawCorpoSeco'], ['noite.js', 'drawBichoPapao'], ['rio.js', 'drawBarbaRuiva'], ['rio.js', 'drawIpupiara']];
  for (const [arq, nome] of casos) assert.match(corpo(arq, nome), /maoL\(/, nome + ' tem mão');
  for (const [arq, nome] of casos.filter(c => c[1] !== 'drawIpupiara' && c[1] !== 'drawBebado'))
    assert.match(corpo(arq, nome), /peL\(|sapatoL\(/, nome + ' tem pé');
  assert.match(corpo('jogo.js', 'chinelo'), /peL\(/, 'o chinelo do Bêbado tem pé em cima');
  assert.match(corpo('jogo.js', 'drawBoiBumba'), /sapatoL\(/);
  const saci = corpo('personagens.js', 'saci');
  assert.match(saci, /maoArte\(/); assert.match(saci, /peArte\(/);
});

test('2. só o Curupira e o Curupira Ancião têm pés virados para trás', () => {
  const todos = ['jogo.js', 'noite.js', 'rio.js', 'floresta.js', 'lendas.js', 'amazonia.js'].map(src).join('\n');
  const re = /function (draw\w+)\(/g; let m; const viradas = [];
  while ((m = re.exec(todos))) {
    const i = m.index, j = todos.indexOf('\n  function ', i + 10);
    if (/peL\([^;]*,\s*-1\s*,/.test(todos.slice(i, j))) viradas.push(m[1]);
  }
  assert.deepEqual(viradas.filter(n => n !== 'drawCurupiraAnciao'), []);
});

test('3. textos: sem "enfeitiçadoa" e Loja sem cortar descrição com reticências', () => {
  for (const k in L.INIMIGOS) assert.doesNotMatch(L.INIMIGOS[k].descricao || '', /enfeitiçadoa/, k);
  assert.match(L.INIMIGOS.fulozinha.descricao, /enfeitiçada/);
  assert.doesNotMatch(src('loja.js'), /'…'/);
});

test('4. save: salvar e carregar devolve o mesmo progresso, com moedinhas e compras', () => {
  const mem = {}; const arm = { getItem: k => mem[k] || null, setItem: (k, v) => { mem[k] = v; } };
  let p = L.progressoPadrao();
  for (let c = 1; c <= 3; c++) for (let f = 1; f <= 10; f++) p = L.registrarVitoria(p, f, c);
  p.moedinhas = 4321; p.compras = ['cafezinho', 'canoaPamonha'].filter(x => L.itemDaLoja(x));
  assert.ok(L.salvarProgresso(arm, p));
  const q = L.carregarProgresso(arm);
  assert.equal(q.moedinhas, 4321); assert.deepEqual(q.compras, p.compras);
  assert.equal(q.capitulos[3].completo, true);
  assert.deepEqual(L.plantasLiberadas(q, 1), L.plantasLiberadas(p, 1));
});
