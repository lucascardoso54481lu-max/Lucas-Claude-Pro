'use strict';
// Testes da atualização 2: 10 fases, plantas e lendas novas, Modo Arraial, escolha de sementes.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');

const HTML = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
function script(id) {
  const m = HTML.match(new RegExp('<script id="' + id + '">([\\s\\S]*?)<\\/script>'));
  assert.ok(m, 'index.html precisa ter <script id="' + id + '">');
  return m[1];
}
function carregar(id) {
  const modulo = { exports: {} };
  new vm.Script('(function (module) {' + script(id) + '\n})', { filename: 'index.html#' + id }).runInThisContext()(modulo);
  return modulo.exports;
}
const L = carregar('logica');
const FALAS = carregar('falas');

const TODAS = [true, true, true, true, true];
function rodar(estado, segundos, passo = 0.05) {
  for (let t = 0; t < segundos && estado.status === 'jogando'; t += passo) L.atualizar(estado, passo);
}
function semOndas(fase, extra = {}) {
  return L.criarEstado(fase, Object.assign({ ondas: [{ t: 9999, inimigos: [], final: false }], primeiroSolCeu: 9999 }, extra));
}
function laboratorio(extra = {}) {
  // fase 10 vazia, com todas as plantas e muito solzinho
  // (só no laboratório: no jogo o time tem no máximo 7 plantas)
  const e = semOndas(10, Object.assign({ sol: 100000 }, extra));
  e.sementes = L.ORDEM_PLANTAS.slice();
  return e;
}
function plantarJa(e, tipo, linha, col) {
  e.recargas[tipo] = 0;
  const p = L.plantar(e, tipo, linha, col);
  assert.ok(p, `plantar ${tipo} em ${linha},${col}`);
  return p;
}

test('o index.html usa as mesmas falas de src/falas.js', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'falas.js'), 'utf8');
  assert.ok(HTML.includes(src.trim()), 'rode "node build.js" para atualizar o index.html');
});

test('1. solzinhos do céu e do Ipê valem 50; na fase 9 o céu solta com metade da frequência', () => {
  const e = L.criarEstado(2, { primeiroSolCeu: 10, ondas: [{ t: 999, inimigos: [] }], sol: 1000 });
  L.plantar(e, 'ipe', 2, 0);
  rodar(e, 41);
  const sois = e.eventos.filter((x) => x.tipo === 'solApareceu').map((x) => x.sol);
  assert.ok(sois.some((s) => s.origem === 'ceu') && sois.some((s) => s.origem === 'ipe'));
  assert.ok(sois.every((s) => s.valor === 50));
  const antes = e.sol;
  assert.equal(L.coletarSol(e, e.sois[0].id), 50);
  assert.equal(e.sol, antes + 50);

  const contar = (fase) => {
    const x = L.criarEstado(fase, { primeiroSolCeu: 10, ondas: [{ t: 999, inimigos: [] }] });
    rodar(x, 100.5);
    return x.eventos.filter((ev) => ev.tipo === 'solApareceu' && ev.sol.origem === 'ceu').length;
  };
  assert.equal(contar(8), 10);
  assert.equal(contar(9), 5);
});

test('2. caminhos ativos: 1 na fase 1, 3 nas fases 2–3 e 5 nas fases 4–10', () => {
  assert.equal(L.FASES.length, 10);
  for (const f of L.FASES) {
    const n = f.linhas.filter(Boolean).length;
    const esperado = f.numero === 1 ? 1 : (f.numero <= 3 ? 3 : 5);
    assert.equal(n, esperado, `fase ${f.numero}`);
    const e = L.criarEstado(f.numero);
    assert.equal(e.carrinhos.length, esperado, `um carrinho por caminho na fase ${f.numero}`);
  }
  assert.deepEqual(L.FASES[0].linhas, [false, false, true, false, false]);
});

test('3. o Bêbado nunca troca para caminho inativo (fases de 3 caminhos)', () => {
  for (const fase of [2, 3]) {
    for (let semente = 1; semente <= 25; semente++) {
      const e = semOndas(fase, { semente });
      const bs = [1, 2, 3].map((l) => L.criarInimigo(e, 'bebado', l, 9));
      for (let i = 0; i < 1000; i++) {
        L.atualizar(e, 0.05);
        for (const b of bs) assert.ok(e.linhas[b.linha], `bêbado foi para o caminho ${b.linha}`);
      }
    }
  }
});

test('4. Inhame só explode depois de armado (15 s) e atinge só a própria casa', () => {
  const e = laboratorio();
  const inhame = plantarJa(e, 'inhame', 2, 4);
  assert.equal(inhame.armado, false);
  // antes de armar, a lenda come o inhame como qualquer planta
  const comilao = L.criarInimigo(e, 'curupira', 2, 5.0);
  rodar(e, 0.5);
  assert.equal(comilao.estado, 'comendo');
  rodar(e, 1);
  assert.equal(e.eventos.some((x) => x.tipo === 'inhame'), false, 'desarmado não explode');
  assert.equal(e.plantas.includes(inhame), false, 'foi comido');
  assert.equal(comilao.vida, 200);

  const e2 = laboratorio();
  const p = plantarJa(e2, 'inhame', 2, 4);
  rodar(e2, 14.9);
  assert.equal(p.armado, false, 'não arma antes de 15 s');
  rodar(e2, 0.2);
  assert.equal(p.armado, true);
  const pisou = L.criarInimigo(e2, 'mula', 2, 5.1);
  const vizinhoAtras = L.criarInimigo(e2, 'curupira', 2, 6.3);
  const outraLinha = L.criarInimigo(e2, 'curupira', 3, 4.6);
  const frente = L.criarInimigo(e2, 'curupira', 2, 3.4);
  frente.vel = 0; outraLinha.vel = 0; vizinhoAtras.vel = 0;
  rodar(e2, 1);
  assert.equal(pisou.estado, 'morrendo');
  assert.equal(vizinhoAtras.vida, 200);
  assert.equal(outraLinha.vida, 200);
  assert.equal(frente.vida, 200);
  assert.equal(e2.plantas.includes(p), false);
});

test('5. Abóbora Moranga troca de estágio visual em 2/3 e 1/3 da vida', () => {
  const e = laboratorio();
  const ab = plantarJa(e, 'abobora', 2, 3);
  assert.equal(ab.vidaMax, 4000);
  assert.equal(L.estagioAbobora(ab), 0);
  ab.vida = 4000 * 2 / 3 + 1;
  assert.equal(L.estagioAbobora(ab), 0);
  ab.vida = 4000 * 2 / 3 - 1;
  assert.equal(L.estagioAbobora(ab), 1);
  ab.vida = 4000 / 3 + 1;
  assert.equal(L.estagioAbobora(ab), 1);
  ab.vida = 4000 / 3 - 1;
  assert.equal(L.estagioAbobora(ab), 2);
  // sendo comida de verdade: avisa ("ai, ai") nas duas rachaduras
  const e2 = laboratorio();
  const ab2 = plantarJa(e2, 'abobora', 2, 3);
  const m = L.criarInimigo(e2, 'mula', 2, 4.0);
  m.vida = 1e9; m.vidaMax = 1e9;
  rodar(e2, 30);
  const rachou = e2.eventos.filter((x) => x.tipo === 'rachou').map((x) => x.estagio);
  assert.deepEqual(rachou, [1, 2]);
  assert.equal(ab2.estagio, 2);
});

test('6. Homem do Saco devolve a planta se for derrotado antes de sair', () => {
  const e = laboratorio();
  const caju = plantarJa(e, 'caju', 2, 3);
  const h = L.criarInimigo(e, 'homemDoSaco', 2, 4.0);
  rodar(e, 0.2);
  assert.equal(h.saco, caju);
  assert.equal(e.plantas.includes(caju), false, 'a planta sumiu no saco');
  assert.equal(h.fugindo, true);
  const x0 = h.x;
  rodar(e, 1);
  assert.ok(h.x > x0, 'sai correndo para a direita');
  h.vida = 1;
  e.projeteis.push({ id: 999, linha: 2, x: h.x - 0.2, dano: 20 });
  rodar(e, 0.2);
  assert.equal(h.estado, 'morrendo');
  assert.ok(e.plantas.includes(caju), 'a planta voltou');
  assert.equal(caju.col, 3);
  assert.ok(e.eventos.some((x) => x.tipo === 'devolveu'));

  // se ele escapa, a planta vai embora com ele
  const e2 = laboratorio();
  const ipe = plantarJa(e2, 'ipe', 1, 7);
  const h2 = L.criarInimigo(e2, 'homemDoSaco', 1, 8.0);
  rodar(e2, 10);
  assert.equal(e2.inimigos.includes(h2), false);
  assert.equal(e2.plantas.includes(ipe), false);
  assert.ok(e2.eventos.some((x) => x.tipo === 'fugiu'));
});

test('7. Mandacaru não sofre dano de ninguém, exceto do Mapinguari', () => {
  const e = laboratorio();
  const m = plantarJa(e, 'mandacaru', 2, 3);
  const vidaInicial = m.vida;
  for (const tipo of ['curupira', 'saci', 'mula', 'bebado', 'boitata', 'iara', 'lobisomem', 'homemDoSaco', 'cuca']) {
    const i = L.criarInimigo(e, tipo, 2, 4.0);
    i.vida = 1e9; i.vidaMax = 1e9;
  }
  plantarJa(e, 'jaca', 1, 3);
  rodar(e, 20);
  assert.ok(e.plantas.includes(m), 'continua no lugar');
  assert.equal(m.vida, vidaInicial);
  assert.equal(m.queimando, 0);
  // e espeta quem passa por cima (20 de dano por segundo)
  const e3 = laboratorio();
  plantarJa(e3, 'mandacaru', 2, 3);
  const c = L.criarInimigo(e3, 'curupira', 2, 3.9);
  c.vel = 0;
  rodar(e3, 2);
  assert.ok(Math.abs(c.vida - 160) < 3, `vida ${c.vida}`);

  const e2 = laboratorio();
  const m2 = plantarJa(e2, 'mandacaru', 2, 3);
  const mapa = L.criarInimigo(e2, 'mapinguari', 2, 4.0);
  mapa.vida = 1e9;
  rodar(e2, 3);
  assert.equal(e2.plantas.includes(m2), false, 'o Mapinguari destrói');
});

test('8. Lobisomem acelera ao ficar abaixo de 50% da vida', () => {
  const e = laboratorio();
  const lobo = L.criarInimigo(e, 'lobisomem', 2, 8);
  assert.equal(lobo.vel, L.VEL_NORMAL);
  lobo.vida = 201;
  L.atualizar(e, 0.05);
  assert.equal(lobo.lobo, false);
  lobo.vida = 199;
  L.atualizar(e, 0.05);
  assert.equal(lobo.lobo, true);
  assert.ok(Math.abs(lobo.vel - L.VEL_NORMAL * 1.8) < 1e-9);
  assert.ok(e.eventos.some((x) => x.tipo === 'uivo'));
});

test('9. Iara cantando: plantas no alcance não atiram durante o canto', () => {
  const e = laboratorio();
  const perto = plantarJa(e, 'acai', 2, 5);
  const longe = plantarJa(e, 'acai', 1, 2);
  const iara = L.criarInimigo(e, 'iara', 2, 7.0);
  iara.vel = 0;
  const alvoLonge = L.criarInimigo(e, 'curupira', 1, 8.8);
  alvoLonge.vel = 0; alvoLonge.vida = 1e9;
  iara.vida = 1e9;
  const tirosDe = (p, de, ate) => e.eventos.filter((x) => x.tipo === 'tiro' && x.planta === p).length;
  // 0–3 s: cantando
  rodar(e, 2.9);
  assert.equal(iara.cantando, true);
  assert.ok(L.encantada(e, perto));
  assert.equal(tirosDe(perto), 0, 'encantada, não atira');
  assert.ok(tirosDe(longe) >= 1, 'fora do alcance continua atirando');
  // 3–7 s: descansando, volta a atirar
  rodar(e, 2);
  assert.equal(iara.cantando, false);
  assert.ok(tirosDe(perto) >= 1);
  // planta 3 casas à frente dela não é encantada
  const e2 = laboratorio();
  const fora = plantarJa(e2, 'acai', 2, 3);
  const i2 = L.criarInimigo(e2, 'iara', 2, 7.0);
  i2.vel = 0;
  L.atualizar(e2, 0.05);
  assert.equal(L.encantada(e2, fora), false);
});

test('10. a fase 10 não termina enquanto a Cuca estiver viva', () => {
  const e = L.criarEstado(10, { ondas: [{ t: 0, inimigos: ['cuca'], final: true }], primeiroSolCeu: 9999 });
  rodar(e, 0.1);
  const cuca = e.inimigos.find((i) => i.tipo === 'cuca');
  assert.ok(cuca);
  assert.equal(e.chefe, cuca);
  cuca.vel = 0;
  cuca.x = 7;
  rodar(e, 30);
  assert.equal(e.status, 'jogando');
  // os Curupiras chamados por ela morrem; ela não
  for (const i of e.inimigos) if (i.tipo !== 'cuca') i.vida = 0.001, e.projeteis.push({ id: 1e6 + i.id, linha: i.linha, x: i.x - 0.1, dano: 1 });
  rodar(e, 0.5);
  assert.equal(e.status, 'jogando');
  cuca.vida = 1;
  e.projeteis.push({ id: 5e6, linha: cuca.linha, x: cuca.x - 0.1, dano: 20 });
  for (const i of e.inimigos) if (i.tipo !== 'cuca') i.vida = 0.001, e.projeteis.push({ id: 1e7 + i.id, linha: i.linha, x: i.x - 0.1, dano: 1 });
  rodar(e, 3);
  assert.equal(e.status, 'vitoria');
  assert.ok(e.eventos.some((x) => x.tipo === 'vitoria' && x.premio === 'trofeu'));
});

test('10b. Cuca: caldeirão faz planta dormir, chama Curupiras e fica furiosa', () => {
  const e = laboratorio({ semente: 4 });
  const acai = plantarJa(e, 'acai', 2, 2);
  const cuca = L.criarInimigo(e, 'cuca', 2, 8);
  cuca.vel = 0;
  rodar(e, 8.9);
  assert.ok(acai.dormindo > 0 && acai.dormindo <= 5, `dormindo ${acai.dormindo}`);
  const tiros = e.eventos.filter((x) => x.tipo === 'tiro').length;
  rodar(e, 3);
  assert.equal(e.eventos.filter((x) => x.tipo === 'tiro').length, tiros, 'dormindo não atira');
  rodar(e, 3.2);
  const curupiras = e.inimigos.filter((i) => i.tipo === 'curupira');
  assert.equal(curupiras.length, 2);
  for (const c of curupiras) assert.ok(e.linhas[c.linha]);
  assert.equal(cuca.furiosa, false);
  cuca.vida = 2999;
  cuca.vel = L.INIMIGOS.cuca.vel;
  L.atualizar(e, 0.05);
  assert.equal(cuca.furiosa, true);
  assert.ok(Math.abs(cuca.vel - L.VEL_NORMAL * 0.6) < 1e-9);
});

test('11. escolha de sementes: capítulo 1 tem 6 espaços em todas as fases (máximo absoluto 7)', () => {
  let p = L.progressoPadrao();
  for (let f = 1; f <= 6; f++) p = L.registrarVitoria(p, f);
  assert.equal(p.liberadas, 7);
  assert.equal(L.limiteSementes(p), 6);
  const disp = L.plantasDisponiveis(p);
  assert.ok(disp.length >= 7);
  assert.equal(L.validarEscolha(p, disp.slice(0, 6)).ok, true);
  assert.equal(L.validarEscolha(p, disp.slice(0, 7)).ok, false);
  assert.equal(L.validarEscolha(p, []).ok, false);
  assert.equal(L.validarEscolha(p, ['acai', 'acai']).ok, false);
  assert.equal(L.validarEscolha(p, ['acai', 'maracuja']).ok, true);
  assert.equal(L.validarEscolha(p, ['pimenta']).ok, true);
  // vencer a fase 7 (e até zerar o capítulo) não dá espaço extra
  for (let f = 7; f <= 10; f++) p = L.registrarVitoria(p, f);
  assert.equal(p.completo, true);
  assert.equal(L.limiteSementes(p), 6);
  assert.equal(L.validarEscolha(p, L.ORDEM_PLANTAS.slice(0, 7)).ok, false);
  assert.equal(L.capituloAtual(p).espacos, 6);
  // planta que ainda não ganhou não pode
  const novato = L.registrarVitoria(L.registrarVitoria(L.registrarVitoria(L.progressoPadrao(), 1), 2), 3);
  assert.equal(L.validarEscolha(novato, ['maracuja']).ok, false);
  // Modo Arraial do capítulo 1: 6 espaços
  assert.equal(L.limiteSementes(novato, 'arraial'), 6);
  // a tela de escolha só aparece quando há mais plantas do que espaços no time
  let prog = L.progressoPadrao();
  const comEscolha = [];
  for (let f = 1; f <= 10; f++) {
    comEscolha.push(L.temEscolha(f, prog));
    if (!L.temEscolha(f, prog)) {
      // sem escolha: o time é tudo o que o jogador tem
      assert.deepEqual(L.timeAutomatico(f, prog), L.plantasDisponiveis(prog));
    }
    prog = L.registrarVitoria(prog, f);
  }
  assert.deepEqual(comEscolha, [false, false, false, true, true, true, true, true, true, true]);
  assert.equal(L.temEscolha('arraial', prog), true);
  assert.equal(L.temEscolha(11, prog), false);
  // nunca mais de 7 plantas no time, nem se pedirem mais
  assert.equal(L.MAX_SEMENTES, 7);
  for (const n of [1, 5, 10, 'arraial']) {
    const est = L.criarEstado(n, { semente: 3, sementes: L.ORDEM_PLANTAS.slice() });
    assert.ok(est.sementes.length <= 7, 'fase ' + n + ' com ' + est.sementes.length + ' plantas');
  }
  for (let f = 1; f <= 10; f++) assert.ok(L.criarEstado(f, { semente: 1 }).sementes.length <= 7);
});

test('12. os prêmios liberam a planta certa em cada fase', () => {
  const premios = L.FASES.map((f) => f.premio);
  assert.deepEqual(premios, ['ipe', 'jaca', 'caju', 'maracuja', 'mandacaru', 'pimenta', 'medalha', 'prata', 'placa', 'trofeu']);
  assert.deepEqual(L.FASES[1].entregues, ['inhame']);
  assert.deepEqual(L.FASES[2].entregues, ['boldo', 'abobora']);
  assert.deepEqual(L.plantasNaFase(1), ['acai']);
  assert.deepEqual(L.plantasNaFase(2), ['acai', 'ipe', 'inhame']);
  assert.deepEqual(L.plantasNaFase(3), ['acai', 'ipe', 'inhame', 'jaca', 'boldo', 'abobora']);
  let p = L.progressoPadrao();
  const novas = { 1: 'ipe', 2: 'jaca', 3: 'caju', 4: 'maracuja', 5: 'mandacaru', 6: 'pimenta' };
  for (let f = 1; f <= 10; f++) {
    const antes = L.plantasDisponiveis(p);
    p = L.registrarVitoria(p, f);
    const depois = L.plantasDisponiveis(p);
    if (novas[f]) {
      assert.equal(antes.includes(novas[f]), false, `fase ${f}: ${novas[f]} ainda não era liberada`);
      assert.ok(depois.includes(novas[f]), `fase ${f} libera ${novas[f]}`);
    }
  }
  assert.equal(p.completo, true, 'vencer a fase 10 libera o Modo Arraial');
  assert.deepEqual(L.plantasDisponiveis(p), L.ORDEM_PLANTAS);
  // a lenda nova de cada fase aparece nela
  const novasLendas = { 1: 'curupira', 2: 'saci', 3: 'mula', 4: 'boitata', 5: 'iara', 6: 'lobisomem', 7: 'homemDoSaco', 8: 'mapinguari', 10: 'cuca' };
  for (const [f, tipo] of Object.entries(novasLendas)) assert.ok(L.lendasDaFase(Number(f)).includes(tipo), `fase ${f} tem ${tipo}`);
  assert.ok(L.lendasDaFase(3).includes('bebado'));
  assert.equal(L.lendasDaFase(9).length, 9, 'fase 9: todas juntas (menos a Cuca)');
});

test('13. as falas antigas do SamuLouco continuam idênticas', () => {
  // Texto copiado da versão 1.0, letra por letra.
  const ANTIGAS = {
    1: [
      'Ô vizinho! Eu sou o SamuLouco! Louco porque comi cuscuz com açaí e vi o Curupira andando de ré!',
      'Planta esse Açaí Atirador aí que eles tão vindo!',
      'Clica na semente lá em cima e depois na grama. E cata os solzinhos que caem do céu, que planta não cresce de graça não!'
    ],
    2: [
      'Toma esse Ipê-Amarelo! Ele faz solzinho.',
      'E fica esperto que o Saci pula planta igual eu pulo cerca do vizinho!',
      'Agora são três caminhos, viu? Planta uns Ipês lá atrás primeiro pra fazer um pé-de-meia de solzinho.'
    ],
    3: [
      'Vixe, olha a turma da cachaça chegando!',
      'Toma esse Boldo: cura até ressaca de Réveillon!',
      'Bêbado que passa perto dele fica sóbrio na hora e para de ziguezaguear.',
      'E se a coisa apertar, joga a Jaca-Bomba!'
    ],
    final: [
      'VOCÊ SALVOU O JARDIM!',
      'Agora me dá licença que vou fazer um cuscuz de comemoração!'
    ]
  };
  const MOSTRAR = { 1: [undefined, 'acai', undefined], 2: ['ipe', undefined, undefined], 3: [undefined, 'boldo', undefined, 'jaca'], final: [undefined, undefined] };
  for (const [chave, linhas] of Object.entries(ANTIGAS)) {
    // as antigas vêm primeiro, na mesma ordem; as novas só podem vir depois
    assert.deepEqual(FALAS[chave].slice(0, linhas.length).map((f) => f.texto), linhas, `falas de ${chave}`);
    assert.deepEqual(FALAS[chave].slice(0, linhas.length).map((f) => f.mostrar), MOSTRAR[chave]);
  }
  assert.equal(FALAS.final.length, 2, 'a fala final não ganhou linha no meio');
  for (let f = 4; f <= 10; f++) assert.ok(FALAS[f] && FALAS[f].length >= 1, `fala da fase ${f}`);
  for (const k of ['cuca', 'arraial', 'arraialLiberado']) assert.ok(FALAS[k].length >= 1);
});

test('13b. o desenho do SamuLouco é o mesmo da versão 1.0', () => {
  // SHA-256 do código que desenha o SamuLouco (e dos ajudantes que ele usa) na versão 1.0
  const src = script('jogo');
  function fn(nome) {
    const i = src.indexOf('  function ' + nome + '(');
    if (i < 0) return '<faltou ' + nome + '>';
    const linha = src.slice(i, src.indexOf('\n', i));
    if (/\}\s*$/.test(linha)) return linha + '\n';
    return src.slice(i, src.indexOf('\n  }\n', i) + 4);
  }
  const barba = src.slice(src.indexOf('  var BARBA = [];'), src.indexOf('  function desenharSamuLouco('));
  const codigo = barba + ['desenharSamuLouco', 'circ', 'elip', 'rret', 'caixa', 'linha', 'gradL', 'sombra', 'olho', 'pseudo'].map(fn).join('');
  const hash = crypto.createHash('sha256').update(codigo).digest('hex');
  assert.equal(hash, '62a8d479c533a4e3a05d8ade548fcd88ac508249fe31cc334c0fefa9e3e55700');
});

test('11 (seção 11). lendas chegam mais rápido: a primeira aos 12 s e grupos apertados', () => {
  for (const f of L.FASES) assert.equal(f.ondas[0].t, 12, `fase ${f.numero}`);
  // as lendas de uma onda grande chegam com 0,5–1 s entre cada uma
  const e = L.criarEstado(8, { primeiroSolCeu: 9999 });
  const grande = e.ondas.find((o) => o.grande);
  const chegadas = [];
  for (let t = 0; t < grande.t + 15; t += 0.01) {
    const n = e.inimigos.length;
    L.atualizar(e, 0.01);
    for (const i of e.inimigos.slice(n)) if (e.tempo >= grande.t - 0.001) chegadas.push(e.tempo);
    for (const i of e.inimigos) i.vel = 0, i.vida = 1e9;
    if (chegadas.length >= grande.inimigos.length) break;
  }
  assert.equal(chegadas.length, grande.inimigos.length);
  for (let i = 1; i < chegadas.length; i++) {
    const d = chegadas[i] - chegadas[i - 1];
    assert.ok(d >= 0.49 && d <= 1.02, `intervalo ${d.toFixed(2)} s`);
  }
  // o intervalo médio entre grupos da fase 1 ficou 35% menor que na versão 1.0 (~16,9 s)
  const t1 = L.FASES[0].ondas.map((o) => o.t);
  const medio = (t1[t1.length - 2] - t1[0]) / (t1.length - 2);
  assert.ok(medio <= 16.9 * 0.65 + 0.5, `médio ${medio}`);
  // a velocidade de caminhada não mudou
  assert.equal(L.INIMIGOS.curupira.vel, 0.2);
  assert.equal(L.INIMIGOS.saci.vel, 0.4);
});

test('plantas novas: Caju atira 2, Maracujá deixa lento, Pimenta queima a linha, Boitatá incendeia', () => {
  const e = laboratorio();
  const caju = plantarJa(e, 'caju', 2, 1);
  const alvo = L.criarInimigo(e, 'mula', 2, 8);
  alvo.vel = 0;
  rodar(e, 1.0);
  assert.equal(e.eventos.filter((x) => x.tipo === 'tiro' && x.planta === caju).length, 2);

  const e2 = laboratorio();
  plantarJa(e2, 'maracuja', 2, 1);
  const c = L.criarInimigo(e2, 'curupira', 2, 4);
  rodar(e2, 1.2);
  assert.ok(c.lento > 3, 'calminho por 4 s');
  assert.ok(Math.abs(L.velocidadeDe(c) - 0.1) < 1e-9, '50% mais lento');

  const e3 = laboratorio();
  const vitimas = [0.5, 4, 8.9].map((x) => L.criarInimigo(e3, 'mula', 3, x));
  const vizinha = L.criarInimigo(e3, 'mula', 2, 4);
  for (const v of [...vitimas, vizinha]) v.vel = 0;
  const pim = plantarJa(e3, 'pimenta', 3, 6);
  rodar(e3, 0.9);
  assert.ok(e3.plantas.includes(pim));
  rodar(e3, 0.2);
  assert.ok(vitimas.every((v) => v.estado === 'morrendo'));
  assert.equal(vizinha.vida, 800);
  assert.equal(e3.plantas.includes(pim), false);

  const e4 = laboratorio();
  const ab = plantarJa(e4, 'abobora', 2, 3);
  const boi = L.criarInimigo(e4, 'boitata', 2, 4);
  assert.equal(boi.vel, L.VEL_NORMAL * 1.5);
  rodar(e4, 1);
  assert.ok(ab.queimando > 2.9);
  boi.vida = 0.001;
  e4.projeteis.push({ id: 77, linha: 2, x: boi.x - 0.1, dano: 1 });
  rodar(e4, 0.1);
  const v = ab.vida;
  rodar(e4, 2);
  assert.ok(v - ab.vida > 50, 'continua queimando depois que o Boitatá parou');
  rodar(e4, 2);
  const v2 = ab.vida;
  rodar(e4, 1);
  assert.equal(ab.vida, v2, 'o fogo apaga em 3 s');

  // Mapinguari: um golpe de 400 a cada 2 s
  const e5 = laboratorio();
  const ab5 = plantarJa(e5, 'abobora', 2, 3);
  L.criarInimigo(e5, 'mapinguari', 2, 4.0);
  rodar(e5, 4.8);
  assert.equal(e5.eventos.filter((x) => x.tipo === 'golpe').length, 3);
  assert.equal(ab5.vida, 4000 - 1200);
});

test('save da versão 1.0 continua valendo (quem zerou ganha a fase 4)', () => {
  const mapa = new Map();
  const mem = { getItem: (k) => (mapa.has(k) ? mapa.get(k) : null), setItem: (k, v) => mapa.set(k, String(v)) };
  mapa.set(L.CHAVE_PROGRESSO, JSON.stringify({ liberadas: 3, completo: true, mudo: true }));
  let p = L.carregarProgresso(mem);
  assert.equal(p.liberadas, 4);
  assert.equal(p.completo, false);
  assert.equal(p.mudo, true);
  mapa.set(L.CHAVE_PROGRESSO, JSON.stringify({ liberadas: 2, completo: false, mudo: false }));
  assert.equal(L.carregarProgresso(mem).liberadas, 2);
  // a versão nova salva e lê tudo
  p = L.registrarRecorde(L.registrarVitoria(L.carregarProgresso(mem), 2), 17);
  p.velocidade = 1.5;
  p = L.registrarVisto(p, 'boitata');
  L.salvarProgresso(mem, p);
  const lido = L.carregarProgresso(mem);
  assert.equal(lido.liberadas, 3);
  assert.equal(lido.recordeArraial, 17);
  assert.equal(lido.velocidade, 1.5);
  assert.deepEqual(lido.vistos, ['boitata']);
  assert.equal(L.registrarRecorde(lido, 5).recordeArraial, 17);
});

/* ---------- robô jogador ---------- */
const ATIRADORES = ['caju', 'maracuja', 'acai'];
function escolherSementes(disponiveis, limite) {
  const pref = ['ipe', 'acai', 'caju', 'abobora', 'pimenta', 'maracuja', 'jaca', 'inhame', 'boldo', 'mandacaru'];
  return pref.filter((p) => disponiveis.includes(p)).slice(0, limite);
}
function robo(e) {
  for (const s of e.sois.slice()) if (s.y >= s.yAlvo) L.coletarSol(e, s.id);
  const ativas = [0, 1, 2, 3, 4].filter((l) => e.linhas[l]);
  const tenta = (tipo, linha, col) => {
    if (!e.sementes.includes(tipo) || L.plantaEm(e, linha, col)) return false;
    if (!L.podePlantar(e, tipo, linha, col).ok) return false;
    return !!L.plantar(e, tipo, linha, col);
  };
  // atirador: o melhor que der para pagar (Caju só sobrando solzinho)
  const atirador = (linha, col, barato) => {
    const ordem = barato ? ['acai', 'maracuja', 'caju'] : (e.sol >= 300 ? ['caju', 'maracuja', 'acai'] : ['acai']);
    return ordem.some((t) => tenta(t, linha, col));
  };
  const vivos = e.inimigos.filter((i) => i.estado !== 'morrendo' && i.estado !== 'fugiu');
  const tiros = (l) => e.plantas.filter((p) => ATIRADORES.includes(p.tipo) && p.linha === l).length;
  // emergência: lenda perto da casa ou chefona/Mapinguari chegando
  for (const i of vivos) {
    const perigo = i.x < 2.6 || (['mapinguari', 'cuca', 'iara'].includes(i.tipo) && i.x < 5);
    if (!perigo || i.x < 0.3) continue;
    if (tenta('pimenta', i.linha, 8)) return;
    const col = Math.max(0, Math.min(8, Math.round(i.x - 0.5)));
    if (tenta('jaca', i.linha, col)) return;
  }
  // caminho atacado sem atirador (ou com lenda forte e só um) ganha um; guarda solzinho para isso
  for (const i of vivos) {
    if (i.x > 8.5) continue;
    const forte = i.vidaMax >= 400;
    if (tiros(i.linha) >= (forte ? 2 : 1)) continue;
    for (let col = 1; col < Math.min(8, Math.floor(i.x)); col++) {
      if (L.plantaEm(e, i.linha, col)) continue;
      atirador(i.linha, col, true);
      return;
    }
  }
  // economia: Ipê na coluna 0 de cada caminho; com 5 caminhos, também na coluna 1
  for (const l of ativas) if (tenta('ipe', l, 0)) return;
  if (ativas.length >= 3) for (const l of ativas) if (!L.plantaEm(e, l, 1) && tenta('ipe', l, 1)) return;
  // defesa em camadas e uma abóbora na frente
  const base = ativas.length >= 3 ? 2 : 1;
  for (const l of ativas) if (atirador(l, base)) return;
  for (const l of ativas) if (atirador(l, base + 1)) return;
  for (const l of ativas) if (tenta('abobora', l, 6)) return;
  for (const col of [base + 2, base + 3]) for (const l of ativas) if (atirador(l, col)) return;
  for (const l of ativas) if (tenta('inhame', l, 7)) return;
}
function jogarFase(fase, semente, progresso) {
  const sementes = L.temEscolha(fase, progresso) ? escolherSementes(L.plantasDisponiveis(progresso), L.limiteSementes(progresso)) : L.timeAutomatico(fase, progresso);
  const e = L.criarEstado(fase, { semente, sementes });
  let passos = 0;
  while (e.status === 'jogando' && passos < 20 * 60 * 15) {
    if (passos % 4 === 0) robo(e);
    L.atualizar(e, 0.05);
    passos++;
  }
  return e;
}

test('um robô consegue vencer as dez fases em sequência (balanceamento)', () => {
  // Como um jogador de verdade, o robô pode tentar de novo (até 3 tentativas por fase);
  // as três primeiras fases têm que sair de primeira.
  for (const semente of [1, 2, 3]) {
    let progresso = L.progressoPadrao();
    for (let fase = 1; fase <= 10; fase++) {
      const tentativas = fase <= 3 ? 1 : 3;
      let e;
      for (let k = 0; k < tentativas; k++) {
        e = jogarFase(fase, semente * 100 + fase + 1000 * k, progresso);
        if (e.status === 'vitoria') break;
      }
      assert.equal(e.status, 'vitoria', `fase ${fase}, semente ${semente}: ${e.status} em ${e.tempo.toFixed(0)} s`);
      progresso = L.registrarVitoria(progresso, fase);
    }
    assert.equal(progresso.completo, true);
  }
});

test('sem plantar nada, as lendas invadem a casa nas fases novas também', () => {
  for (const fase of [4, 7, 10]) {
    const e = L.criarEstado(fase, { semente: 9 });
    rodar(e, 600);
    assert.equal(e.status, 'derrota', `fase ${fase}`);
  }
});

test('Modo Arraial: ondas sem fim até a onda 15, Cuca na 10, sem erros', () => {
  const e = L.criarEstado('arraial', { semente: 5, sementes: escolherSementes(L.ORDEM_PLANTAS, 7) });
  assert.equal(e.linhas.filter(Boolean).length, 5);
  assert.equal(e.noite, true);
  let cucas = 0;
  let passos = 0;
  while (e.arraial.onda < 15 && passos < 20 * 60 * 40) {
    if (passos % 4 === 0) { robo(e); e.sol += 3; } // um empurrãozinho: aqui o teste é das ondas, não do robô
    for (const c of e.carrinhos) if (c.estado === 'usado') c.estado = 'pronto', c.x = L.X_CARRINHO;
    L.atualizar(e, 0.05);
    for (const ev of e.eventos) if (ev.tipo === 'chefe') cucas++;
    e.eventos.length = 0;
    passos++;
    assert.equal(e.status, 'jogando');
  }
  assert.equal(e.arraial.onda, 15);
  assert.equal(cucas, 1, 'a Cuca volta a cada 10 ondas');
  assert.equal(L.ondaArraial(20, () => 0.5).inimigos.filter((x) => x === 'cuca').length, 1);
  assert.equal(L.ondaArraial(11, () => 0.5).inimigos.includes('cuca'), false);
  assert.ok(L.ondaArraial(14, () => 0.5).inimigos.length > L.ondaArraial(2, () => 0.5).inimigos.length, 'fica mais difícil');
});
