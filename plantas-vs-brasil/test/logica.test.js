'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Carrega a lógica de dentro do index.html, que é o que roda no navegador.
function carregarLogica() {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const m = html.match(/<script id="logica">([\s\S]*?)<\/script>/);
  assert.ok(m, 'index.html precisa ter <script id="logica">');
  const modulo = { exports: {} };
  new vm.Script('(function (module) {' + m[1] + '\n})', { filename: 'index.html#logica' }).runInThisContext()(modulo);
  return modulo.exports;
}
const L = carregarLogica();

const TODAS = [true, true, true, true, true];

function rodar(estado, segundos, passo = 0.05) {
  for (let t = 0; t < segundos && estado.status === 'jogando'; t += passo) L.atualizar(estado, passo);
}

function semOndas(fase = 1, extra = {}) {
  // fase "vazia": uma onda vazia muito no futuro, para os testes controlarem os inimigos
  return L.criarEstado(fase, Object.assign({ ondas: [{ t: 9999, inimigos: [], final: false }], primeiroSolCeu: 9999 }, extra));
}

test('o index.html usa a mesma lógica de src/logica.js', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'logica.js'), 'utf8');
  assert.ok(html.includes(src.trim()), 'rode "node build.js" para atualizar o index.html');
});

test('1. não planta em caminho sem grama nem sem solzinho suficiente', () => {
  const e = semOndas(1); // fase 1: só o caminho do meio (linha 2)
  assert.equal(L.podePlantar(e, 'acai', 0, 3).motivo, 'caminho sem grama');
  assert.equal(L.plantar(e, 'acai', 0, 3), null);
  assert.equal(L.plantar(e, 'acai', 4, 0), null);
  assert.equal(e.sol, 150);

  assert.ok(L.plantar(e, 'acai', 2, 0));
  assert.equal(e.sol, 50);
  e.recargas.acai = 0;
  assert.equal(L.podePlantar(e, 'acai', 2, 1).motivo, 'solzinho insuficiente');
  assert.equal(L.plantar(e, 'acai', 2, 1), null);
  assert.equal(e.sol, 50);
  assert.equal(e.plantas.length, 1);

  // fora da grade, casa ocupada e recarga
  e.sol = 1000;
  assert.equal(L.podePlantar(e, 'acai', 2, 9).ok, false);
  assert.equal(L.podePlantar(e, 'acai', 2, 0).motivo, 'casa ocupada');
  L.plantar(e, 'acai', 2, 1);
  assert.equal(L.podePlantar(e, 'acai', 2, 2).motivo, 'semente recarregando');
  // semente que a fase não tem
  assert.equal(L.podePlantar(e, 'jaca', 2, 5).motivo, 'semente não liberada');
});

test('2. o Bêbado nunca troca para um caminho inativo', () => {
  for (let semente = 1; semente <= 40; semente++) {
    const e = semOndas(3, { semente }); // linhas 1, 2 e 3 ativas
    const b1 = L.criarInimigo(e, 'bebado', 1, 9);
    const b3 = L.criarInimigo(e, 'bebado', 3, 9);
    for (let i = 0; i < 1200; i++) {
      L.atualizar(e, 0.05);
      for (const b of [b1, b3]) assert.ok(e.linhas[b.linha], `bêbado foi para o caminho ${b.linha}`);
    }
  }
  // na fase 1 só há um caminho: ele não tem para onde ir
  const f1 = semOndas(1);
  const b = L.criarInimigo(f1, 'bebado', 2, 9);
  for (let i = 0; i < 20; i++) assert.equal(L.trocarLinhaBebado(f1, b), false);
  assert.equal(b.linha, 2);
});

test('2b. o Bêbado troca de caminho a cada ~4 s quando pode', () => {
  const e = semOndas(3, { semente: 7 });
  const b = L.criarInimigo(e, 'bebado', 2, 9);
  const linhas = new Set();
  for (let i = 0; i < 400; i++) { L.atualizar(e, 0.05); linhas.add(b.linha); }
  assert.ok(linhas.size >= 2, 'deveria ter cambaleado para outro caminho');
});

test('3. Jaca-Bomba no canto (0,0) não dá erro e atinge só a área 3×3 válida', () => {
  assert.deepEqual(L.area3x3(0, 0), [
    { linha: 0, col: 0 }, { linha: 0, col: 1 }, { linha: 1, col: 0 }, { linha: 1, col: 1 }
  ]);
  assert.equal(L.area3x3(4, 8).length, 4);
  assert.equal(L.area3x3(2, 4).length, 9);

  const e = semOndas(3, { linhas: TODAS, sol: 1000 });
  const dentro1 = L.criarInimigo(e, 'mula', 0, 0.5);
  const dentro2 = L.criarInimigo(e, 'curupira', 1, 1.6);
  const foraLinha = L.criarInimigo(e, 'curupira', 2, 0.5);
  const foraColuna = L.criarInimigo(e, 'curupira', 0, 2.5);
  const jaca = L.plantar(e, 'jaca', 0, 0);
  assert.ok(jaca);
  assert.doesNotThrow(() => rodar(e, 1.1));
  assert.equal(e.plantas.includes(jaca), false, 'a jaca some depois de explodir');
  assert.equal(dentro1.estado, 'morrendo');
  assert.equal(dentro2.estado, 'morrendo');
  assert.notEqual(foraLinha.estado, 'morrendo');
  assert.equal(foraLinha.vida, 200);
  assert.equal(foraColuna.vida, 200);
  const ev = e.eventos.find((x) => x.tipo === 'explosao');
  assert.equal(ev.area.length, 4);

  // canto oposto também não quebra
  const e2 = semOndas(3, { linhas: TODAS, sol: 1000 });
  L.plantar(e2, 'jaca', 4, 8);
  assert.doesNotThrow(() => rodar(e2, 1.1));
});

test('4. a cura do Boldo nunca passa da vida máxima', () => {
  const e = semOndas(3, { sol: 10000 });
  const machucada = L.plantar(e, 'acai', 2, 2);
  e.recargas.acai = 0;
  const quase = L.plantar(e, 'acai', 1, 3);
  e.recargas.acai = 0;
  const longe = L.plantar(e, 'acai', 2, 6);
  machucada.vida = 100;
  quase.vida = quase.vidaMax - 10;
  longe.vida = 50;
  const boldo = L.plantar(e, 'boldo', 2, 3);
  boldo.vida = boldo.vidaMax;

  rodar(e, 5.05);
  assert.equal(machucada.vida, 150);
  assert.equal(quase.vida, quase.vidaMax);
  assert.equal(boldo.vida, boldo.vidaMax);
  assert.equal(longe.vida, 50, 'fora da área 3×3 não cura');

  rodar(e, 60);
  for (const p of e.plantas) assert.ok(p.vida <= p.vidaMax);
  assert.equal(machucada.vida, machucada.vidaMax);
});

test('5. o carrinho de pamonha funciona uma vez só; depois o inimigo na casa causa derrota', () => {
  const e = semOndas(1);
  const a = L.criarInimigo(e, 'curupira', 2, 0.2);
  const b = L.criarInimigo(e, 'curupira', 2, 3.0);
  rodar(e, 4);
  assert.equal(e.status, 'jogando');
  assert.equal(a.estado, 'morrendo');
  assert.equal(b.estado, 'morrendo', 'o carrinho limpa o caminho inteiro');
  assert.ok(e.eventos.some((x) => x.tipo === 'carrinho' && /Pamonha, pamonha, pamonha!/.test(x.fala)));
  assert.equal(e.carrinhos[0].estado, 'usado');

  L.criarInimigo(e, 'curupira', 2, 0.2);
  rodar(e, 10);
  assert.equal(e.status, 'derrota');
  assert.equal(e.eventos.filter((x) => x.tipo === 'carrinho').length, 1);
});

test('5b. cada linha tem o próprio carrinho', () => {
  const e = semOndas(2);
  assert.deepEqual(e.carrinhos.map((c) => c.linha), [1, 2, 3]);
  L.criarInimigo(e, 'curupira', 1, 0);
  rodar(e, 3);
  assert.equal(e.carrinhos.find((c) => c.linha === 1).estado, 'usado');
  assert.equal(e.carrinhos.find((c) => c.linha === 2).estado, 'pronto');
});

test('6. quando as ondas acabam e não sobra inimigo, a fase é vencida', () => {
  const e = L.criarEstado(1, { ondas: [{ t: 1, inimigos: ['curupira'], final: true }], primeiroSolCeu: 9999 });
  rodar(e, 2);
  assert.equal(e.status, 'jogando', 'ainda tem inimigo vivo');
  for (const i of e.inimigos) { i.vida = 1; i.x = 5; }
  e.projeteis.push({ id: 999, linha: e.inimigos[0].linha, x: e.inimigos[0].x - 0.1, dano: 20 });
  rodar(e, 2);
  assert.equal(e.status, 'vitoria');
  assert.ok(e.eventos.some((x) => x.tipo === 'vitoria' && x.premio === 'ipe'));

  // antes da última onda, mesmo sem inimigos, não vence
  const e2 = L.criarEstado(1, { primeiroSolCeu: 9999 });
  rodar(e2, 5);
  assert.equal(e2.status, 'jogando');
});

test('7. o Bêbado sóbrio para de trocar de caminho', () => {
  const e = semOndas(3, { sol: 1000, semente: 3 });
  L.plantar(e, 'boldo', 2, 7);
  const b = L.criarInimigo(e, 'bebado', 2, 8.5);
  L.atualizar(e, 0.05);
  assert.equal(b.sobrio, true);
  assert.ok(Math.abs(b.vel - L.VEL_NORMAL * 0.6) < 1e-9);
  assert.ok(e.eventos.some((x) => x.tipo === 'sobrio' && x.fala === 'Opa... curei a ressaca!'));
  assert.equal(L.trocarLinhaBebado(e, b), false);
  e.plantas = []; // mesmo longe do boldo, segue sóbrio
  for (let i = 0; i < 600; i++) { L.atualizar(e, 0.05); assert.equal(b.linha, 2); }
});

test('Açaí só atira com inimigo à frente, no próprio caminho', () => {
  const e = semOndas(2, { sol: 1000 });
  L.plantar(e, 'acai', 2, 3);
  rodar(e, 5);
  assert.equal(e.eventos.filter((x) => x.tipo === 'tiro').length, 0);
  L.criarInimigo(e, 'curupira', 1, 8); // outro caminho
  rodar(e, 3);
  assert.equal(e.eventos.filter((x) => x.tipo === 'tiro').length, 0);
  L.criarInimigo(e, 'curupira', 2, 1); // atrás da planta
  e.inimigos[e.inimigos.length - 1].vel = 0;
  rodar(e, 3);
  assert.equal(e.eventos.filter((x) => x.tipo === 'tiro').length, 0);
  L.criarInimigo(e, 'curupira', 2, 8);
  rodar(e, 3);
  const tiros = e.eventos.filter((x) => x.tipo === 'tiro').length;
  assert.ok(tiros >= 2 && tiros <= 3, `tiros: ${tiros}`);
});

test('Ipê faz o primeiro solzinho em ~7 s e depois a cada 24 s', () => {
  const e = semOndas(2);
  L.plantar(e, 'ipe', 2, 0);
  rodar(e, 6.9);
  assert.equal(e.sois.length, 0);
  rodar(e, 0.2);
  assert.equal(e.sois.length, 1);
  assert.equal(L.coletarSol(e, e.sois[0].id), 25);
  assert.equal(e.sol, 25);
  rodar(e, 23.7);
  assert.equal(e.sois.length, 0);
  rodar(e, 0.4);
  assert.equal(e.sois.length, 1);
});

test('solzinho cai do céu a cada ~10 s e vale 25', () => {
  const e = L.criarEstado(1, { primeiroSolCeu: 10, ondas: [{ t: 999, inimigos: [] }] });
  rodar(e, 31);
  const doCeu = e.eventos.filter((x) => x.tipo === 'solApareceu' && x.sol.origem === 'ceu');
  assert.equal(doCeu.length, 3);
  assert.ok(doCeu.every((x) => x.sol.valor === 25 && e.linhas[Math.floor(x.sol.yAlvo)]));
});

test('Saci pula a primeira planta e depois anda na velocidade normal', () => {
  const e = semOndas(2, { sol: 1000 });
  L.plantar(e, 'ipe', 2, 4);
  const s = L.criarInimigo(e, 'saci', 2, 6);
  assert.equal(s.vel, L.VEL_NORMAL * 2);
  rodar(e, 8);
  assert.equal(s.pulou, true);
  assert.ok(s.x < 4.3, `deveria ter passado da planta (x=${s.x})`);
  assert.equal(s.vel, L.VEL_NORMAL);
  assert.equal(e.plantas.length, 1, 'não comeu a planta pulada');
  L.plantar(e, 'ipe', 2, 1);
  rodar(e, 7);
  assert.equal(s.estado, 'comendo', 'na segunda planta ele come');
});

test('inimigos comem plantas a 100 de dano por segundo', () => {
  const e = semOndas(1);
  const p = L.plantar(e, 'acai', 2, 0);
  e.plantas = [p];
  const c = L.criarInimigo(e, 'mula', 2, 1.0);
  rodar(e, 1);
  assert.equal(c.estado, 'comendo');
  assert.ok(p.vida > 190 && p.vida < 215, `vida ${p.vida}`);
  rodar(e, 2.5);
  assert.equal(e.plantas.length, 0);
});

test('pá remove plantas', () => {
  const e = semOndas(1);
  L.plantar(e, 'acai', 2, 4);
  assert.equal(L.remover(e, 2, 3), false);
  assert.equal(L.remover(e, 2, 4), true);
  assert.equal(e.plantas.length, 0);
});

test('fases: caminhos, solzinho inicial e quantidade de inimigos', () => {
  const [f1, f2, f3] = L.FASES;
  assert.deepEqual(f1.linhas, [false, false, true, false, false]);
  assert.equal(f2.linhas.filter(Boolean).length, 3);
  assert.equal(f3.linhas.filter(Boolean).length, 3);
  assert.equal(f1.solInicial, 150);
  assert.equal(f2.solInicial, 50);
  assert.equal(f3.solInicial, 50);
  assert.deepEqual(f1.sementes, ['acai']);
  assert.deepEqual(f2.sementes, ['acai', 'ipe']);
  assert.deepEqual(f3.sementes, ['acai', 'ipe', 'jaca', 'boldo']);
  assert.ok(L.totalInimigos(f1) >= 6 && L.totalInimigos(f1) <= 10);
  assert.ok(L.totalInimigos(f2) >= 10 && L.totalInimigos(f2) <= 14);
  assert.ok(L.totalInimigos(f3) >= 16 && L.totalInimigos(f3) <= 20);
  for (const f of L.FASES) {
    assert.ok(f.ondas[f.ondas.length - 1].final, 'termina com onda final');
    const ult = f.ondas[f.ondas.length - 1].inimigos.length;
    assert.ok(ult >= 3);
  }
  assert.deepEqual(new Set(L.FASES[2].ondas.flatMap((o) => o.inimigos)), new Set(['curupira', 'saci', 'mula', 'bebado']));
});

test('aviso "Lá vem a turma!" chega antes da onda final', () => {
  const e = L.criarEstado(1, { primeiroSolCeu: 9999 });
  const final = e.ondas[e.ondas.length - 1];
  e.ondaIdx = e.ondas.length - 1;
  e.tempo = final.t - 5;
  L.atualizar(e, 1.5);
  assert.ok(e.eventos.some((x) => x.tipo === 'turma'));
  assert.ok(!e.eventos.some((x) => x.tipo === 'onda'));
});

test('progresso salvo: funciona sem localStorage e com dado corrompido', () => {
  assert.deepEqual(L.carregarProgresso(null), L.progressoPadrao());
  const quebrado = { getItem() { throw new Error('SecurityError'); }, setItem() { throw new Error('QuotaExceeded'); } };
  assert.deepEqual(L.carregarProgresso(quebrado), L.progressoPadrao());
  assert.equal(L.salvarProgresso(quebrado, L.progressoPadrao()), false);

  const mapa = new Map();
  const mem = { getItem: (k) => (mapa.has(k) ? mapa.get(k) : null), setItem: (k, v) => mapa.set(k, String(v)) };
  mapa.set(L.CHAVE_PROGRESSO, '{isso não é json');
  assert.deepEqual(L.carregarProgresso(mem), L.progressoPadrao());
  mapa.set(L.CHAVE_PROGRESSO, JSON.stringify({ liberadas: 77 }));
  assert.equal(L.carregarProgresso(mem).liberadas, 1);

  let p = L.registrarVitoria(L.carregarProgresso(mem), 1);
  assert.equal(L.salvarProgresso(mem, p), true);
  assert.equal(L.carregarProgresso(mem).liberadas, 2);
  p = L.registrarVitoria(L.carregarProgresso(mem), 2);
  p = L.registrarVitoria(p, 3);
  L.salvarProgresso(mem, p);
  assert.deepEqual(L.carregarProgresso(mem), { liberadas: 3, completo: true, mudo: false });
  // ganhar a fase 1 de novo não tranca as outras
  assert.equal(L.registrarVitoria(p, 1).liberadas, 3);
});

/* ---------- um "jogador robô" simples joga as três fases ---------- */
function robo(e, plano) {
  // coleta todo solzinho no chão e planta seguindo o plano, na ordem
  for (const s of e.sois.slice()) if (s.y >= s.yAlvo) L.coletarSol(e, s.id);
  // como uma pessoa faria: caminho atacado sem nenhum Açaí ganha um
  for (const i of e.inimigos) {
    if (i.estado === 'morrendo' || i.x > 9) continue;
    if (e.plantas.some((p) => p.tipo === 'acai' && p.linha === i.linha && p.col < i.x)) continue;
    for (let col = 0; col < Math.min(9, Math.floor(i.x) - 1); col++) {
      if (L.plantaEm(e, i.linha, col)) continue;
      if (L.podePlantar(e, 'acai', i.linha, col).ok) L.plantar(e, 'acai', i.linha, col);
      return;
    }
  }
  for (const [tipo, linha, col] of plano) {
    if (L.plantaEm(e, linha, col)) continue;
    if (L.podePlantar(e, tipo, linha, col).ok) L.plantar(e, tipo, linha, col);
    break;
  }
  // jaca de emergência: inimigo perto da casa
  if (e.sementes.includes('jaca')) {
    const perto = e.inimigos.find((i) => i.estado !== 'morrendo' && i.x < 3 && i.x > 0.5);
    if (perto) {
      const col = Math.max(0, Math.min(8, Math.round(perto.x - 0.5)));
      if (!L.plantaEm(e, perto.linha, col) && L.podePlantar(e, 'jaca', perto.linha, col).ok) L.plantar(e, 'jaca', perto.linha, col);
    }
  }
}

function jogarComRobo(fase, plano, semente) {
  const e = L.criarEstado(fase, { semente });
  let passos = 0;
  while (e.status === 'jogando' && passos < 20 * 60 * 10) {
    if (passos % 4 === 0) robo(e, plano);
    L.atualizar(e, 0.05);
    passos++;
  }
  return e;
}

test('um robô consegue vencer as três fases (balanceamento)', () => {
  const plano1 = [['acai', 2, 0], ['acai', 2, 1], ['acai', 2, 2], ['acai', 2, 3]];
  const plano2 = [];
  for (const l of [2, 1, 3]) plano2.push(['ipe', l, 0]);
  for (const l of [2, 1, 3]) plano2.push(['acai', l, 1]);
  for (const l of [2, 1, 3]) plano2.push(['ipe', l, 2]);
  for (const l of [2, 1, 3]) plano2.push(['acai', l, 3]);
  for (const l of [2, 1, 3]) plano2.push(['acai', l, 4]);
  const plano3 = [];
  for (const l of [2, 1, 3]) plano3.push(['ipe', l, 0]);
  for (const l of [2, 1, 3]) plano3.push(['acai', l, 1]);
  plano3.push(['boldo', 2, 5]);
  for (const l of [2, 1, 3]) plano3.push(['ipe', l, 2]);
  for (const l of [2, 1, 3]) plano3.push(['acai', l, 3]);
  for (const l of [2, 1, 3]) plano3.push(['acai', l, 4]);
  for (const l of [2, 1, 3]) plano3.push(['acai', l, 6]);

  for (const semente of [1, 2, 3, 4, 5]) {
    for (const [fase, plano] of [[1, plano1], [2, plano2], [3, plano3]]) {
      const e = jogarComRobo(fase, plano, semente);
      assert.equal(e.status, 'vitoria', `fase ${fase}, semente ${semente}: ${e.status} em ${e.tempo.toFixed(0)} s`);
    }
  }
});

test('sem plantar nada, as lendas invadem a casa', () => {
  for (const fase of [1, 2, 3]) {
    const e = L.criarEstado(fase, { semente: 9 });
    rodar(e, 600);
    assert.equal(e.status, 'derrota', `fase ${fase}`);
  }
});
