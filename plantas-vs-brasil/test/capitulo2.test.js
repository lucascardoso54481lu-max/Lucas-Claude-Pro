'use strict';
// Os 16 testes da atualização 2.1 (Capítulo 2: Jardim de Noite), na ordem da especificação,
// ajustados às regras da 2.2 (plantas do dia dormem à noite, Arruda Siamesa no lugar da Arruda).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');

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

function rodar(estado, segundos, depois, passo = 1 / 60) {
  for (let t = 0; t < segundos - 1e-9 && estado.status === 'jogando'; t += passo) {
    L.atualizar(estado, passo);
    if (depois) depois(estado);
    estado.eventos.length = 0;
  }
}
// fase do Capítulo 2 sem lendas automáticas e sem tocos
function noite(fase = 1, extra = {}) {
  return L.criarEstado(fase, Object.assign({ capitulo: 2, ondas: [{ t: 9999, inimigos: [], final: false }], semOnda1: true, vidaMult: 1, tocos: [] }, extra));
}
function plantarJa(e, tipo, linha, col) {
  e.sol = 9999; e.recargas[tipo] = 0;
  if (!e.sementes.includes(tipo)) e.sementes.push(tipo);
  const p = L.plantar(e, tipo, linha, col);
  assert.ok(p, 'devia plantar ' + tipo + ' em ' + linha + ',' + col);
  return p;
}
function parada(e, tipo, linha, x) {
  const i = L.criarInimigo(e, tipo, linha, x);
  i.vel = 0;
  return i;
}

test('1. no Capítulo 2 não cai solzinho do céu', () => {
  const e = L.criarEstado(1, { capitulo: 2, semOnda1: true, ondas: [{ t: 9999, inimigos: [], final: false }] });
  let doCeu = 0;
  rodar(e, 120, (s) => { for (const ev of s.eventos) if (ev.tipo === 'solApareceu' && ev.sol.origem === 'ceu') doCeu++; });
  assert.equal(doCeu, 0);
  assert.equal(e.sol, 150, 'solzinho inicial da noite é 150 (2.2)');
  // no Capítulo 1 o céu continua soltando
  const dia = L.criarEstado(1, { semOnda1: true, ondas: [{ t: 9999, inimigos: [], final: false }] });
  let ceuDia = 0;
  rodar(dia, 30, (s) => { for (const ev of s.eventos) if (ev.tipo === 'solApareceu' && ev.sol.origem === 'ceu') ceuDia++; });
  assert.ok(ceuDia > 0);
});

test('2. a Dama-da-Noite gera 25 antes de 60 s e 50 depois', () => {
  const e = noite();
  plantarJa(e, 'damaDaNoite', 2, 1);
  const valores = [];
  rodar(e, 110, (s) => { for (const ev of s.eventos) if (ev.tipo === 'solApareceu') valores.push({ t: s.tempo, v: ev.sol.valor }); });
  const antes = valores.filter((x) => x.t < 60), depois = valores.filter((x) => x.t >= 60);
  assert.ok(antes.length >= 2 && depois.length >= 1, JSON.stringify(valores));
  assert.ok(antes.every((x) => x.v === 25));
  assert.ok(depois.every((x) => x.v === 50));
});

test('3. a Gameleira só nasce em toco seco, o toco some em 4 s, e não há cemitério no jogo', () => {
  const e = noite(3, { tocos: [{ linha: 2, col: 5 }] });
  e.sol = 9999;
  e.sementes.push('gameleira', 'acai');
  assert.equal(L.podePlantar(e, 'gameleira', 2, 4).ok, false, 'fora do toco não pode');
  assert.equal(L.podePlantar(e, 'acai', 2, 5).ok, false, 'outra planta no toco não pode');
  assert.ok(L.plantar(e, 'gameleira', 2, 5));
  rodar(e, 3.9);
  assert.ok(L.tocoEm(e, 2, 5), 'ainda abraçando o toco');
  rodar(e, 0.2);
  assert.equal(L.tocoEm(e, 2, 5), null, 'o toco sumiu');
  assert.equal(L.plantaEm(e, 2, 5), null, 'a casa ficou livre');
  e.recargas.acai = 0;
  assert.ok(L.podePlantar(e, 'acai', 2, 5).ok);
  // nenhuma lápide, túmulo, cruz de cemitério ou cova no código do jogo
  const proibido = new RegExp(['lápide', 'lapide', 'túmulo', 'tumulo', 'cemitério', 'cemiterio', 'tombstone', 'grave'].join('|'), 'i');
  for (const f of ['src/logic.js', 'src/jogo.js', 'src/falas.js', 'src/pagina.html']) {
    const txt = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    assert.ok(!proibido.test(txt), f + ' fala de cemitério: ' + (txt.match(proibido) || [])[0]);
  }
});

test('4. a baforada da Arruda Siamesa acerta uma lenda só (não atravessa mais)', () => {
  const e = noite();
  plantarJa(e, 'arrudaSiamesa', 2, 1);
  const a = parada(e, 'corpoSeco', 2, 3.6), b = parada(e, 'corpoSeco', 2, 3.65);
  rodar(e, 1);
  assert.equal((200 - a.vida) + (200 - b.vida), 40, 'duas baforadas de 20, cada uma em uma lenda');
});

test('5. o Guaraná faz a lenda trocar de lado e brigar com as outras, e não funciona em chefão', () => {
  const e = noite();
  plantarJa(e, 'guarana', 2, 3);
  const a = L.criarInimigo(e, 'corpoSeco', 2, 4.0);
  const b = parada(e, 'corpoSeco', 2, 6);
  let hipno = false;
  rodar(e, 1, (s) => { if (s.eventos.some((ev) => ev.tipo === 'hipnotizou')) hipno = true; });
  assert.ok(hipno && a.hipnotizado && a.dir === 1);
  assert.equal(L.plantaEm(e, 2, 3), null, 'o guaraná some');
  const x0 = a.x;
  rodar(e, 3);
  assert.ok(a.x > x0, 'anda para a direita');
  rodar(e, 12);
  assert.ok(b.vida < 200, 'ataca as outras lendas');
  // chefão só come o guaraná
  const e2 = noite(10);
  plantarJa(e2, 'guarana', 2, 3);
  const cuca = L.criarInimigo(e2, 'cuca', 2, 4.0);
  rodar(e2, 3);
  assert.equal(cuca.hipnotizado, false);
  assert.equal(cuca.dir, -1);
});

test('6. a Dormideira para de atirar com lenda a 2 casas e volta quando ela sai', () => {
  const e = noite();
  const d = plantarJa(e, 'dormideira', 2, 1);
  const longe = parada(e, 'corpoSeco', 2, 7);
  longe.vida = longe.vidaMax = 1e6;
  let tiros = 0;
  const conta = (s) => { for (const ev of s.eventos) if (ev.tipo === 'tiro' && ev.planta === d) tiros++; };
  rodar(e, 4, conta);
  assert.ok(tiros >= 2, 'atira de longe');
  const perto = parada(e, 'corpoSeco', 2, 2.8);
  perto.vida = perto.vidaMax = 1e6;
  tiros = 0;
  rodar(e, 4, conta);
  assert.equal(d.fechada, true);
  assert.equal(tiros, 0, 'fechada não atira');
  L.ferir(e, perto, 1e7);
  rodar(e, 4, conta);
  assert.equal(d.fechada, false);
  assert.ok(tiros >= 2, 'voltou a atirar');
});

test('7. o Jambu paralisa todas as lendas da tela por 4 s (e deixa lentas depois)', () => {
  const e = noite();
  const ls = [0, 1, 2, 3, 4].map((l) => L.criarInimigo(e, 'corpoSeco', l, 6 + l * 0.3));
  plantarJa(e, 'jambu', 2, 0);
  rodar(e, 1.05);
  const xs = ls.map((i) => i.x);
  assert.ok(ls.every((i) => i.paralisado > 0));
  rodar(e, 3.5);
  ls.forEach((i, k) => assert.equal(i.x, xs[k], 'parada'));
  rodar(e, 1);
  assert.ok(ls.every((i) => i.paralisado === 0 && i.lento > 0));
  assert.ok(ls.every((i, k) => i.x < xs[k]), 'voltou a andar');
  assert.equal(L.plantaEm(e, 2, 0), null, 'uso único');
});

test('8. o Pequi devolve 20 de dano por mordida', () => {
  const e = noite();
  plantarJa(e, 'pequi', 2, 3);
  const c = L.criarInimigo(e, 'corpoSeco', 2, 4.0);
  const mordidas = [];
  rodar(e, 3.5, (s) => { for (const ev of s.eventos) if (ev.tipo === 'espinho') mordidas.push(s.tempo); });
  assert.ok(mordidas.length >= 3);
  assert.equal(c.vida, 200 - 20 * mordidas.length);
});

test('9. o Bicho-Papão nasce na coluna 0, anda para a direita e os tiros não o alcançam', () => {
  const e = L.criarEstado(3, { capitulo: 2, semOnda1: true, vidaMult: 1, tocos: [], ondas: [{ t: 0, inimigos: ['bichoPapao'], final: false }] });
  const atirador = plantarJa(e, 'dormideira', 2, 4);
  plantarJa(e, 'dormideira', 1, 4);
  plantarJa(e, 'dormideira', 3, 4);
  let papao = null, tiros = 0;
  rodar(e, 0.1, (s) => { papao = papao || s.inimigos.find((i) => i.tipo === 'bichoPapao'); });
  assert.ok(papao);
  assert.ok(papao.x < 1, 'perto da casa: ' + papao.x);
  assert.equal(papao.estado, 'sombra');
  const x0 = papao.x;
  rodar(e, 6, (s) => { for (const ev of s.eventos) if (ev.tipo === 'tiro') tiros++; });
  assert.ok(papao.x > x0, 'anda para a direita');
  assert.equal(papao.vida, papao.vidaMax, 'tiro não acerta');
  assert.equal(tiros, 0, 'atiradores nem atiram nele');
  assert.equal(L.alvoDeTiro(e, papao), false);
  assert.ok(atirador.vida <= 200);
});

test('10. a Pisadeira faz a planta dormir 6 s e não morde', () => {
  const e = noite();
  const p = plantarJa(e, 'jabuticaba', 2, 3);
  const pis = L.criarInimigo(e, 'pisadeira', 2, 4.6);
  let pisou = null;
  rodar(e, 8, (s) => { for (const ev of s.eventos) if (ev.tipo === 'pisou' && !pisou) pisou = { t: s.tempo, dormindo: ev.planta.dormindo }; });
  assert.ok(pisou, 'pisou');
  assert.ok(Math.abs(pisou.dormindo - 6) < 1e-9);
  assert.equal(p.vida, 200, 'sem mordida');
  assert.ok(pis.x < 4.6, 'segue andando por cima');
});

test('11. a Cabra-Cabriola queima 2 plantas ao mesmo tempo', () => {
  const e = noite();
  const frente = plantarJa(e, 'cabaca', 2, 3);
  const tras = plantarJa(e, 'cabaca', 2, 2);
  const longe = plantarJa(e, 'cabaca', 2, 0);
  L.criarInimigo(e, 'cabraCabriola', 2, 3.95);
  rodar(e, 1);
  assert.ok(frente.vida < 6000 - 80 && frente.vida > 6000 - 120, 'frente: ' + frente.vida);
  assert.ok(tras.vida < 6000 - 80 && tras.vida > 6000 - 120, 'trás: ' + tras.vida);
  assert.equal(longe.vida, 6000, 'só duas');
});

test('12. o Labatut elimina na hora, menos a Cabaça e o Pequi (1000 de dano)', () => {
  for (const [tipo, sobra] of [['jabuticaba', null], ['cabaca', 5000], ['pequi', 2750]]) {
    const e = noite();
    const p = plantarJa(e, tipo, 2, 3);
    const lab = L.criarInimigo(e, 'labatut', 2, 3.95);
    let golpes = 0;
    rodar(e, 1.5, (s) => { for (const ev of s.eventos) if (ev.tipo === 'golpe') golpes++; });
    assert.equal(golpes, 1, tipo);
    if (sobra == null) assert.equal(L.plantaEm(e, 2, 3), null, tipo + ' eliminado');
    else assert.equal(p.vida, sobra, tipo);
    assert.ok(lab);
  }
});

test('13. a fase 10 do Capítulo 2 não termina com a Cuca viva', () => {
  const e = L.criarEstado(10, { capitulo: 2, tocos: [] });
  assert.ok(e.ondas.some((o) => o.chefe && o.inimigos.includes('cuca')), 'a Cuca está nas ondas');
  e.onda1.fim = true; e.base = -9999; e.ondaIdx = e.ondas.length; e.fila.length = 0;
  const cuca = L.criarInimigo(e, 'cuca', 2, 8);
  cuca.vel = 0;
  rodar(e, 1);
  assert.equal(e.status, 'jogando');
  assert.equal(L.verificarVitoria(e), false);
  L.ferir(e, cuca, 1e7);
  rodar(e, 3);
  assert.equal(e.status, 'vitoria');
});

test('14. o Capítulo 2 só abre depois de vencer a fase 10 do Capítulo 1', () => {
  let p = L.progressoPadrao();
  assert.equal(L.capituloLiberado(p, 1), true);
  assert.equal(L.capituloLiberado(p, 2), false);
  for (let n = 1; n <= 9; n++) p = L.registrarVitoria(p, n);
  assert.equal(L.capituloLiberado(p, 2), false, 'falta a fase 10');
  p = L.registrarVitoria(p, 10);
  assert.equal(L.capituloLiberado(p, 2), true);
  assert.equal(L.capituloLiberado(p, 3), false, 'o 3 continua "Em breve"');
  p = L.registrarVitoria(p, 4, 2);
  // salva e carrega sem perder o Capítulo 2
  const mem = { d: {}, getItem(k) { return this.d[k] || null; }, setItem(k, v) { this.d[k] = v; } };
  L.salvarProgresso(mem, p);
  const q = L.carregarProgresso(mem);
  assert.equal(q.completo, true);
  assert.deepEqual(q.capitulos[2], { liberadas: 5, completo: false });
});

test('15. as lendas da rua na abertura são os tipos da fase (no máximo 8) e não entram na partida', () => {
  for (const cap of [1, 2]) {
    for (let n = 1; n <= 10; n++) {
      const rua = L.lendasDaRua(n, cap);
      const tipos = L.lendasDaFase(n, cap);
      const unicos = [...new Set(rua)];
      assert.ok(rua.length <= 8 && rua.length >= 1, cap + '-' + n);
      assert.ok(unicos.every((t) => tipos.includes(t)), 'só tipos da fase');
      if (tipos.length <= 8) assert.deepEqual(unicos.sort(), tipos.slice().sort(), 'uma de cada tipo: ' + cap + '-' + n);
      else assert.equal(unicos.length, 8);
      const e = L.criarEstado(n, { capitulo: cap });
      assert.equal(e.inimigos.length, 0, 'a partida começa sem as lendas da rua');
    }
  }
});

test('16. as falas antigas do SamuLouco continuam idênticas', () => {
  const antigas = Object.assign({}, FALAS);
  delete antigas.noite;
  delete antigas.minigames; // 3.9 (só acrescentadas)
  delete antigas.pitacos; // falas novas da 2.2 (só acrescentadas)
  delete antigas.noite22;
  delete antigas.rio; // falas novas do Capítulo 3 (só acrescentadas)
  delete antigas.loja; // falas novas da Loja (só acrescentadas)
  delete antigas.floresta; // falas novas do Capítulo 4 (só acrescentadas)
  const hash = crypto.createHash('sha256').update(JSON.stringify(antigas)).digest('hex');
  assert.equal(hash, 'a49fc00ac300254a33d54c7ac1a608e7c7fd821b19a7c150daa2694062b75ea2');
  const n = FALAS.noite;
  assert.equal(n.inicio[0].texto, 'Ô vizinho... de noite o bicho pega! Não cai sol do céu não, viu? Mas eu trouxe uma Jabuticabinha que trabalha de graça, igual eu!');
  assert.equal(n[3][0].texto, 'Tá vendo esses tocos secos? É ali que o Corpo-Seco se esconde! Planta a Gameleira em cima que ela abraça o toco até ele sumir!');
  assert.equal(n[5][0].texto, 'Cuidado com a Pisadeira! Ela pisa no peito de quem dormiu de barriga cheia... e eu jantei três cuscuz!');
  assert.equal(n[6][0].texto, 'AUUUU! Ops, foi mal, era eu treinando. Mas o Lobisomem de verdade tá vindo!');
  assert.equal(n[10][0].texto, 'Dorme neném que a Cuca vem pegar... NÃO DORME NÃO, VIZINHO! ELA TÁ VINDO!');
  for (const k of [1, 2, 4, 7, 8, 9, 'final']) assert.ok(n[k] && n[k].length, 'fala ' + k);
});
