'use strict';
// 3.7: Loja no quintal, cartas, plantas liberadas em qualquer fase, Canhão de um olho,
// jugular da Turbinada e lendas da Floresta Amazônica redesenhadas.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function carregarDoIndex(id) {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const m = html.match(new RegExp('<script id="' + id + '">([\\s\\S]*?)<\\/script>'));
  const modulo = { exports: {} };
  new vm.Script('(function (module) {' + m[1] + '\n})', { filename: 'index.html#' + id }).runInThisContext()(modulo);
  return modulo.exports;
}
const L = carregarDoIndex('logica');
const src = n => fs.readFileSync(path.join(__dirname, '..', 'src', n), 'utf8');
function progressoAte(cap, fase) {
  let p = L.progressoPadrao();
  for (let c = 1; c <= cap; c++) {
    const ate = c < cap ? 10 : fase;
    for (let f = 1; f <= ate; f++) p = L.registrarVitoria(p, f, c);
  }
  return p;
}
function corpo(arquivo, nome) {
  const s = src(arquivo), i = s.indexOf('function ' + nome + '(');
  assert.ok(i >= 0, nome + ' existe em ' + arquivo);
  const j = s.indexOf('\n  function ', i + 10);
  return s.slice(i, j < 0 ? undefined : j);
}

test('1. Loja no quintal: longe do Almanaque, perto da trilha, sem encostar no ipê', () => {
  const loja = src('loja.js').match(/POS\.loja = \{ x: (\d+), base: (\d+), k: ([\d.]+) \}/);
  const livro = src('menu.js').match(/livro: \{ lomba: (\d+)/);
  const ipe = src('menu.js').match(/\{ tipo: 'ipe', x: (\d+)/);
  assert.ok(loja && livro && ipe);
  const x = +loja[1], k = +loja[3], dir = x + 95 * k, esq = x - 95 * k;
  // o cavalete do Almanaque começa uns 30 px antes da lombada
  assert.ok(+livro[1] - 30 - dir >= 25, 'folga visível entre a Loja e o Almanaque');
  assert.ok(esq - (+ipe[1] + 36) >= 10, 'não encosta no ipê do quintal');
  assert.ok(x < 900, 'mais perto da trilha e da porteira do que antes');
});

test('2. cartas: todas iguais; as especiais (Loja) só ganham a borda dourada', () => {
  const rc = corpo('jogo.js', 'retratoCarta');
  assert.match(rc, /if \(def\.loja\) bordaDourada\(w, h\)/);
  assert.equal((rc.match(/caixa\(0, 0, w, h, 10, '#fbf0d4', '#b48a52', 2\.5\)/g) || []).length, 1, 'um fundo e uma borda só para todas');
  const selo = corpo('jogo.js', 'seloDiaNoite');
  assert.match(selo, /circ\(x, y, 11, '#ffe9a8', '#c98a1a', 2\)/, 'selo da mesma cor para dia e noite');
  for (const t of L.ORDEM_LOJA) assert.ok(L.PLANTAS[t].loja, t + ' é especial');
  assert.ok(Object.keys(L.PLANTAS).filter(t => L.PLANTAS[t].loja).length === L.ORDEM_LOJA.length);
});

test('3. plantas liberadas valem em qualquer fase (comuns e especiais); trancadas continuam trancadas', () => {
  let p = progressoAte(4, 10);
  p.compras = L.ORDEM_LOJA.slice();
  // fase antiga do Capítulo 1 com plantas do rio, da floresta e da Loja
  const lista = ['vitoria', 'castanheira', 'canhaoPequi', 'cogumeloSol', 'arrudaTurbinada'];
  assert.deepEqual(L.validarEscolha(p, lista, 'fase', 1), { ok: true, motivo: '' });
  assert.ok(L.validarEscolha(p, ['jabuticaba', 'ipeSiames'], 'fase', 2).ok);
  const disp1 = L.plantasLiberadas(p, 1);
  assert.equal(disp1[0], L.ORDEM_PLANTAS[0], 'as do capítulo vêm primeiro');
  for (const t of Object.keys(L.PLANTAS)) assert.ok(disp1.includes(t), t + ' disponível no Cap. 1');
  // limite de espaços continua o da fase
  assert.equal(L.limiteSementes(p, 'fase', 1), L.MAX_SEMENTES_PREMIO);
  assert.equal(L.validarEscolha(p, disp1.slice(0, L.MAX_SEMENTES_PREMIO + 1), 'fase', 1).ok, false);
  // quem ainda não liberou não usa
  const novo = progressoAte(1, 6);
  assert.equal(L.validarEscolha(novo, ['jabuticaba'], 'fase', 1).motivo, 'planta não liberada');
  assert.equal(L.validarEscolha(novo, ['canhaoPequi'], 'fase', 1).motivo, 'planta não liberada');
  // Arraial (3.8): também aceita tudo o que foi liberado, inclusive as da Loja
  assert.ok(L.validarEscolha(p, ['castanheira', 'canhaoPequi', 'jabuticaba'], 'arraial').ok);
  assert.equal(L.validarEscolha(novo, ['castanheira'], 'arraial').ok, false);
  assert.equal(L.limiteSementes(p, 'arraial'), L.MAX_SEMENTES_PREMIO);
  // fases de tutorial do Capítulo 1 seguem com o time automático
  assert.equal(L.temEscolha(1, p, 1), false);
});

test('4. Canhão de Pequi: um olho só, de perfil, sem boca desenhada', () => {
  const c = corpo('loja.js', 'drawCanhaoPequi');
  assert.equal((c.match(/\bolho\(/g) || []).length, 1, 'um olho');
  assert.doesNotMatch(c, /quadraticCurveTo\(-16, pronto/, 'sem a curva da boca');
  assert.match(c, /palpebra\(/, 'carregando/atirando aperta o olho');
});

test('5. Turbinada: jugular dos dois lados, por baixo do queixo, com fivela', () => {
  const j = corpo('loja.js', 'jugularArruda');
  assert.match(j, /\[-19, -9, .*\], \[19, -9/, 'sai dos dois lados do capacete');
  assert.match(j, /caixa\(-3\.6, 16\.6/, 'fivela debaixo do queixo (cabeça tem raio 19)');
  assert.doesNotMatch(corpo('loja.js', 'capaceteArruda'), /quadraticCurveTo\(-4, 26/, 'a tira antiga, que cruzava o rosto, saiu');
  const s = corpo('loja.js', 'cabecaSoldado');
  assert.ok(s.indexOf('jugularArruda()') < s.indexOf('gatlingArruda('), 'a tira passa por trás dos canos');
});

test('6. lendas da Floresta Amazônica: desenhos novos com mãos, pés e olho() (espiral do Berrante)', () => {
  const am = src('amazonia.js');
  const lendas = ['drawCaipora', 'drawPeDeGarrafa', 'drawMatinta', 'drawAnhanga', 'drawFulozinha', 'drawCurupiraAnciao', 'drawMapinguari'];
  for (const n of lendas) {
    assert.ok(am.includes('function ' + n + '('), n + ' em amazonia.js');
    assert.ok(!src('floresta.js').includes('function ' + n + '('), n + ' antigo removido');
    assert.ok(!src('jogo.js').includes('function ' + n + '('), n + ' antigo removido');
  }
  const humanos = ['drawPeDeGarrafa', 'drawMatinta', 'drawFulozinha', 'drawCurupiraAnciao', 'drawMapinguari'];
  for (const n of humanos) assert.match(corpo('amazonia.js', n), /maoL\(/, n + ' tem mãos de dedos');
  assert.match(corpo('amazonia.js', 'corpoCaipora'), /maoL\(/);
  assert.match(corpo('amazonia.js', 'drawCurupiraAnciao'), /peL\([^)]*, -1, /, 'pés virados para trás');
  assert.match(corpo('amazonia.js', 'queixada'), /cascoL\(/);
  assert.match(corpo('amazonia.js', 'drawAnhanga'), /cascoL\(/);
  assert.match(corpo('amazonia.js', 'drawMatinta'), /ALTURA_VOO/, 'voa na mesma altura (broche e acerto)');
  assert.match(corpo('amazonia.js', 'drawFulozinha'), /'enrolando'/);
  assert.match(corpo('amazonia.js', 'drawMapinguari'), /olho\(-6, hy - 1, 9\.5/, 'um olho só, com espiral');
  var mp = corpo('amazonia.js', 'drawMapinguari');
  assert.doesNotMatch(mp, /peL\([^)]*-1/, 'Mapinguari com pés para a frente (só o Curupira tem pés virados)');
  assert.match(mp, /peMapinguari\(/);
  assert.match(mp, /st\.rugindo/, 'animação de rugido');
  assert.match(mp, /golpeT/, 'animação de preparar o golpe');
  assert.doesNotMatch(am, /olhoBrilho\(/, 'olhos compatíveis com a espiral');
  assert.match(fs.readFileSync(path.join(__dirname, '..', 'build.js'), 'utf8'), /ler\('amazonia\.js'\)/);
  // vida, velocidade e comportamento não mudaram
  assert.equal(L.INIMIGOS.mapinguari.vida, 4000);
  assert.equal(L.INIMIGOS.curupiraAnciao.vida, 600);
  assert.equal(L.INIMIGOS.caipora.porco, 300);
});
