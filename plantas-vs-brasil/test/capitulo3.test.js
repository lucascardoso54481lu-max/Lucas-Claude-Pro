'use strict';
// Os 18 testes do Capítulo 3: Beira do Rio, na ordem da especificação.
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
// fase do Capítulo 3 sem lendas automáticas
function rio(fase = 1, extra = {}) {
  return L.criarEstado(fase, Object.assign({ capitulo: 3, ondas: [{ t: 9999, inimigos: [], final: false }], semOnda1: true, vidaMult: 1, primeiroSolCeu: 9999 }, extra));
}
function plantarJa(e, tipo, linha, col) {
  e.sol = 9999; e.recargas[tipo] = 0;
  if (!e.sementes.includes(tipo)) e.sementes.push(tipo);
  const p = L.plantar(e, tipo, linha, col);
  assert.ok(p, 'devia plantar ' + tipo + ' em ' + linha + ',' + col + ': ' + L.podePlantar(e, tipo, linha, col).motivo);
  return p;
}
function tenta(e, tipo, linha, col) {
  e.sol = 9999; e.recargas[tipo] = 0;
  if (!e.sementes.includes(tipo)) e.sementes.push(tipo);
  return L.podePlantar(e, tipo, linha, col);
}
function parada(e, tipo, linha, x) {
  const i = L.criarInimigo(e, tipo, linha, x);
  i.vel = 0;
  return i;
}
const progressoAte = (cap2Completo) => ({
  v: 3, liberadas: 10, completo: true, mudo: false, velocidade: 1, recordeArraial: 0, vistos: [],
  capitulos: { 1: { liberadas: 10, completo: true }, 2: { liberadas: 10, completo: cap2Completo } }
});

test('1. o Capítulo 3 tem 6 linhas (2 e 3 são rio); os Capítulos 1 e 2 continuam com 5', () => {
  const e = rio();
  assert.equal(e.linhas.length, 6);
  assert.deepEqual(e.linhas, [true, true, true, true, true, true], 'as 6 linhas já ativas na fase 1');
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((l) => L.ehRio(e, l)), [false, false, true, true, false, false]);
  for (let f = 1; f <= 10; f++) assert.equal(L.faseDe(f, 3).linhas.length, 6);
  for (const cap of [1, 2]) for (let f = 1; f <= 10; f++) assert.equal(L.faseDe(f, cap).linhas.length, 5);
  assert.equal(L.criarEstado(4, {}).porLinha.length, 5);
  assert.equal(e.porLinha.length, 6);
  assert.equal(e.sol, 150, 'começa com 150 de solzinho');
});

test('2. planta de terra não vai na água sem vitória-régia; planta aquática não vai na terra', () => {
  const e = rio();
  assert.equal(tenta(e, 'acai', 2, 3).motivo, 'precisa de vitória-régia');
  assert.equal(tenta(e, 'vitoria', 1, 3).motivo, 'só na água');
  assert.equal(tenta(e, 'taboa', 5, 3).motivo, 'só na água');
  assert.equal(tenta(e, 'aguape', 0, 3).motivo, 'só na água');
  assert.equal(tenta(e, 'canaFacao', 2, 3).motivo, 'só na terra');
  plantarJa(e, 'vitoria', 2, 3);
  assert.equal(tenta(e, 'canaFacao', 2, 3).motivo, 'só na terra', 'Cana, Leque e Mandioca nem em cima da vitória-régia');
  const acai = plantarJa(e, 'acai', 2, 3);
  assert.ok(acai.sobreVitoria);
  assert.equal(L.plantaEm(e, 2, 3), acai, 'a planta de cima é a da casa');
  assert.equal(tenta(e, 'caju', 2, 3).motivo, 'casa ocupada');
  assert.ok(tenta(e, 'taboa', 3, 3).ok, 'a Taboa vai direto na água');
  assert.ok(tenta(e, 'acai', 1, 3).ok, 'planta de terra na margem');
});

test('3. no Capítulo 3 as plantas da noite dormem (menos o Jambu) e as do dia funcionam', () => {
  const e = rio();
  for (const t of L.ORDEM_NOITE) assert.equal(L.plantaDorme(e, t), t !== 'jambu', t);
  for (const t of L.ORDEM_PLANTAS) assert.equal(L.plantaDorme(e, t), false, t);
  for (const t of L.ORDEM_RIO) assert.equal(L.plantaDorme(e, t), false, t);
  // dormindo, a Dama-da-Noite não faz solzinho; o Açaí atira
  plantarJa(e, 'damaDaNoite', 0, 0);
  plantarJa(e, 'acai', 1, 0);
  parada(e, 'caboclo', 1, 6);
  let sol = 0, tiros = 0;
  rodar(e, 12, (s) => { for (const ev of s.eventos) { if (ev.tipo === 'solApareceu' && ev.sol.origem !== 'ceu') sol++; if (ev.tipo === 'tiro') tiros++; } });
  assert.equal(sol, 0);
  assert.ok(tiros > 3);
  // e cai sol do céu (é de dia)
  const d = L.criarEstado(1, { capitulo: 3, semOnda1: true, ondas: [{ t: 9999, inimigos: [], final: false }] });
  let ceu = 0;
  rodar(d, 30, (s) => { for (const ev of s.eventos) if (ev.tipo === 'solApareceu' && ev.sol.origem === 'ceu') ceu++; });
  assert.ok(ceu > 0);
});

test('4. canoas (compradas na Loja) só nos caminhos do rio, carrinhos só nas margens; os dois funcionam uma vez', () => {
  assert.equal(rio().carrinhos.length, 4, 'sem a compra, o rio não tem canoa');
  const e = rio(1, { canoa: true });
  assert.equal(e.carrinhos.length, 6);
  for (const c of e.carrinhos) assert.equal(c.tipo, L.ehRio(e, c.linha) ? 'canoa' : 'pamonha');
  for (const l of [1, 2]) {
    const a = L.criarInimigo(e, 'caboclo', l, -0.3);
    const b = L.criarInimigo(e, 'caboclo', l, 4);
    rodar(e, 2);
    assert.ok(!L.vivo(a) && !L.vivo(b), 'o carrinho/canoa leva todo mundo do caminho ' + l);
    assert.equal(e.carrinhos.find((c) => c.linha === l).estado, 'usado');
  }
  L.criarInimigo(e, 'caboclo', 2, -0.3);
  rodar(e, 5);
  assert.equal(e.status, 'derrota', 'sem canoa, a lenda chega na casa');
});

test('5. capim só a partir da fase 4, nas colunas 5–8 das margens, e não segura tiro', () => {
  for (let f = 1; f <= 10; f++) {
    const e = rio(f);
    assert.equal(e.capim, f >= 4, 'fase ' + f);
    for (let l = 0; l < 6; l++) for (let c = 0; c < 9; c++) {
      assert.equal(L.capimEm(e, l, c), f >= 4 && c >= 5 && !L.ehRio(e, l), 'fase ' + f + ' casa ' + l + ',' + c);
    }
  }
  const e = rio(4);
  plantarJa(e, 'acai', 1, 0);
  const c = parada(e, 'caboclo', 1, 6.5);
  assert.ok(L.escondida(e, c), 'a lenda no capim fica escondida');
  assert.ok(L.alvoDeTiro(e, c), 'mas ainda é alvo de tiro');
  rodar(e, 6);
  assert.ok(c.vida < c.vidaMax, 'o Açaí acertou a lenda escondida');
});

test('6. a Cana-Facão revela as linhas vizinhas, de 1 casa atrás até 2 à frente; o capim volta 10 s depois que ela sai', () => {
  const e = rio(4);
  const cana = plantarJa(e, 'canaFacao', 1, 5);
  for (let l = 0; l <= 2; l++) for (let c = 5; c <= 7; c++) assert.equal(L.capimEm(e, l, c), false, l + ',' + c);
  assert.equal(L.capimEm(e, 1, 8), true, '3 casas à frente o capim continua');
  L.remover(e, 1, 5);
  plantarJa(e, 'canaFacao', 1, 6);
  assert.equal(L.capimEm(e, 1, 8), false, '2 casas à frente já é roçado');
  assert.equal(L.capimEm(e, 4, 6), true);
  L.remover(e, 1, 6);
  assert.ok(!e.plantas.includes(cana));
  rodar(e, 9.5);
  assert.equal(L.capimEm(e, 1, 6), false, 'ainda crescendo');
  rodar(e, 1);
  assert.equal(L.capimEm(e, 1, 6), true, 'voltou 10 s depois');
  assert.equal(L.capimEm(e, 0, 5), true);
});

test('7. o Leque deita o capim por 10 s e empurra todas as lendas 1 casa para trás', () => {
  const e = rio(4);
  const a = parada(e, 'caboclo', 0, 3), b = parada(e, 'iara', 2, 5.2), c = parada(e, 'caboclo', 5, 7);
  plantarJa(e, 'leque', 4, 1);
  rodar(e, 0.6);
  assert.ok(Math.abs(a.x - 4) < 0.01 && Math.abs(b.x - 6.2) < 0.01 && Math.abs(c.x - 8) < 0.01);
  assert.equal(L.plantaEm(e, 4, 1), null, 'uso único');
  assert.equal(L.capimEm(e, 0, 6), false);
  rodar(e, 9);
  assert.equal(L.capimEm(e, 0, 6), false);
  rodar(e, 1);
  assert.equal(L.capimEm(e, 0, 6), true);
});

test('8. o Aguapé elimina a primeira lenda que chega, menos a chefona', () => {
  const e = rio();
  const ag = plantarJa(e, 'aguape', 2, 4);
  const ip = L.criarInimigo(e, 'ipupiara', 2, 5.0);
  const outra = L.criarInimigo(e, 'caboclo', 2, 6.5);
  rodar(e, 3);
  assert.ok(!L.vivo(ip), 'a primeira foi puxada pro fundo');
  assert.ok(L.vivo(outra) && !e.plantas.includes(ag), 'uso único');
  const f = rio(10);
  plantarJa(f, 'aguape', 2, 6);
  const boi = L.criarInimigo(f, 'boiuna', 2, 7.2);
  rodar(f, 1);
  assert.ok(L.vivo(boi) && boi.vida === boi.vidaMax, 'a Boiúna não é puxada');
});

test('9. os espinhos da Taboa acertam lendas em qualquer caminho', () => {
  const e = rio();
  plantarJa(e, 'taboa', 3, 0);
  const a = parada(e, 'caboclo', 0, 7);
  rodar(e, 4);
  assert.ok(a.vida < a.vidaMax, 'pegou a lenda 3 caminhos acima');
  const b = rio();
  plantarJa(b, 'taboa', 2, 0);
  const z = parada(b, 'caboclo', 5, 5);
  z.vida = z.vidaMax = 5000;
  let acertos = 0;
  rodar(b, 1.55 + 1.5, (s) => { for (const ev of s.eventos) if (ev.tipo === 'acerto' && ev.projetil === 'taboa') acertos++; });
  assert.ok(acertos >= 2, '2 espinhos por disparo (' + acertos + ')');
  assert.equal(z.vidaMax - z.vida, acertos * L.PLANTS.taboa.dano);
  assert.equal(L.PLANTS.taboa.dano, 50, 'espinho forte: 50 de dano');
});

test('10. o Cabeça de Cuia mergulhado não toma tiro, mas toma explosão', () => {
  const e = rio();
  const c = parada(e, 'cabecaCuia', 2, 6);
  c.idade = L.CUIA_CICLO - L.CUIA_MERGULHO - 0.2;
  rodar(e, 0.4);
  assert.ok(c.mergulhado);
  assert.equal(L.alvoDeTiro(e, c), false);
  plantarJa(e, 'vitoria', 2, 0);
  plantarJa(e, 'acai', 2, 0);
  rodar(e, 1.4);
  assert.equal(c.vida, c.vidaMax, 'tiro não pega mergulhado');
  L.ferir(e, c, 100, false, true);
  assert.equal(c.vida, c.vidaMax - 100, 'explosão pega');
  rodar(e, 0.5);
  assert.ok(!c.mergulhado && L.alvoDeTiro(e, c), 'voltou à tona');
});

test('11. o Boto passa do rio para a margem na coluna 7 e volta pro rio quando cai o chapéu', () => {
  const e = rio();
  const b = L.criarInimigo(e, 'boto', 2, 7.8);
  assert.equal(b.chapeu, 300);
  rodar(e, 2);
  assert.ok(b.homem, 'virou moço de terno branco');
  assert.equal(b.linha, 1, 'pulou na margem do lado');
  L.ferir(e, b, 299);
  rodar(e, 0.1);
  assert.equal(b.linha, 1);
  assert.equal(b.vida, b.vidaMax, 'o chapéu absorve primeiro');
  L.ferir(e, b, 1);
  rodar(e, 0.1);
  assert.ok(!b.homem);
  assert.equal(b.linha, 2, 'voltou pro rio');
  const c = L.criarInimigo(e, 'boto', 3, 7.8);
  rodar(e, 2);
  assert.equal(c.linha, 4, 'do caminho 3 pula para a margem de baixo');
});

test('12. o Minhocão é imune a tiro cavando, sai na frente da primeira planta e a Mandioca puxa ele antes', () => {
  const e = rio();
  const p = plantarJa(e, 'acai', 1, 2);
  const m = L.criarInimigo(e, 'minhocao', 1, 8);
  assert.ok(m.cavando);
  assert.equal(L.alvoDeTiro(e, m), false);
  rodar(e, 20);
  assert.equal(m.vida, m.vidaMax, 'tiro não chega debaixo da terra');
  let tremor = 0;
  rodar(e, 30, (s) => { for (const ev of s.eventos) if (ev.tipo === 'tremor') tremor++; if (!m.cavando) s.status = 'parar'; });
  assert.equal(tremor, 1);
  assert.ok(m.x <= p.col + 1.1 && m.x >= p.col + 0.3, 'saiu na frente da planta');
  assert.equal(p.vida, 300 - 100, 'tremor de 100');
  // com Mandioca
  const f = rio();
  plantarJa(f, 'acai', 0, 0);
  const md = plantarJa(f, 'mandioca', 0, 3);
  const m2 = L.criarInimigo(f, 'minhocao', 0, 7);
  rodar(f, 30, (s) => { if (!m2.cavando) s.status = 'parar'; });
  assert.ok(m2.x > md.col + 1.1, 'saiu antes de chegar na Mandioca');
  assert.equal(m2.vida, m2.vidaMax - 200);
  assert.equal(md.vida, 400, 'sem tremor');
});

test('13. o Barba Ruiva muda de idade aos 10 s e aos 20 s sem mudar a vida', () => {
  const e = rio();
  const b = L.criarInimigo(e, 'barbaRuiva', 0, 9.3);
  const v0 = L.VEL_NORMAL;
  assert.equal(b.etapa, 0); assert.equal(b.vel, v0 * 1.5); assert.equal(b.mordida, 60);
  rodar(e, 10.05);
  assert.equal(b.etapa, 1); assert.equal(b.vel, v0); assert.equal(b.mordida, 100);
  rodar(e, 10);
  assert.equal(b.etapa, 2); assert.equal(b.vel, v0 * 0.6); assert.equal(b.mordida, 150);
  assert.equal(b.vida, 500); assert.equal(b.vidaMax, 500);
});

test('14. o Ipupiara engole a vitória-régia junto com a planta de cima', () => {
  const e = rio();
  const v = plantarJa(e, 'vitoria', 3, 2);
  const a = plantarJa(e, 'acai', 3, 2);
  const ip = L.criarInimigo(e, 'ipupiara', 3, 3.2);
  let engoliu = 0;
  rodar(e, 3, (s) => { for (const ev of s.eventos) if (ev.tipo === 'engoliu') engoliu++; });
  assert.equal(engoliu, 1);
  assert.ok(!e.plantas.includes(v) && !e.plantas.includes(a));
  assert.equal(ip.estado, 'mastigando');
  assert.ok(L.alvoDeTiro(e, ip), 'vulnerável mastigando');
});

test('15. na cheia, as plantas sem vitória-régia nas casas alagadas desligam e voltam quando a água baixa', () => {
  const e = rio(9, { onda1: [], ondas: [{ t: 9999, inimigos: [], final: false }] });
  e.cheia.tempos = [10, 200];
  const alag = plantarJa(e, 'acai', 1, 5);
  const seca = plantarJa(e, 'acai', 0, 5);
  const fora = plantarJa(e, 'acai', 4, 2);
  let aviso = 0;
  rodar(e, 10.1, (s) => { for (const ev of s.eventos) if (ev.tipo === 'avisoCheia') aviso++; });
  assert.equal(aviso, 1, 'aviso antes');
  assert.ok(e.cheia.alagado);
  assert.ok(alag.boiando && !seca.boiando && !fora.boiando);
  assert.equal(tenta(e, 'vitoria', 1, 6).motivo, 'só na água', 'casa alagada continua sendo terra');
  assert.equal(L.capimEm(e, 1, 6), false, 'o capim some na cheia');
  // lenda da água entra na parte alagada
  assert.ok(L.linhasDaLenda(e, 'iara').includes(1) && L.linhasDaLenda(e, 'iara').includes(4));
  const x = parada(e, 'caboclo', 1, 6.5);
  rodar(e, 1.5);
  assert.equal(alag.vida, 300, 'boiando: a lenda passa e não come (está desligada)');
  x.vida = 0; L.ferir(e, x, 1);
  rodar(e, 29);
  assert.ok(!e.cheia.alagado && !alag.boiando, 'voltou ao normal');
  assert.equal(L.capimEm(e, 1, 6), true);
});

test('16. a fase 10 não termina com a Boiúna viva', () => {
  const e = L.criarEstado(10, { capitulo: 3, onda1: [], ondas: [{ t: 0, inimigos: ['boiuna'], final: true }] });
  rodar(e, 1);
  const boi = e.chefe;
  assert.ok(boi && boi.tipo === 'boiuna' && boi.duas);
  assert.equal(boi.linha, 2, 'ocupa os dois caminhos do rio');
  boi.vel = 0;
  rodar(e, 30);
  assert.equal(e.status, 'jogando');
  L.ferir(e, boi, 99999, false, true);
  rodar(e, 3);
  assert.equal(e.status, 'vitoria');
  // cada canoa só dá 1500 na Boiúna (ela ocupa os dois caminhos do rio: as duas canoas saem)
  const f = L.criarEstado(10, { capitulo: 3, canoa: true, onda1: [], ondas: [{ t: 9999, inimigos: [], final: true }] });
  const b2 = L.criarInimigo(f, 'boiuna', 2, -0.3);
  rodar(f, 1);
  assert.ok(L.vivo(b2));
  assert.equal(b2.vida, 6000 - 2 * 1500);
  assert.deepEqual(f.carrinhos.filter((c) => c.estado !== 'pronto').map((c) => c.linha), [2, 3]);
});

test('17. o Capítulo 3 só abre depois de vencer a fase 10 do Capítulo 2', () => {
  assert.equal(L.capituloLiberado(L.progressoPadrao(), 3), false);
  assert.equal(L.capituloLiberado(progressoAte(false), 3), false);
  assert.equal(L.capituloLiberado(progressoAte(true), 3), true);
  let p = progressoAte(false);
  p.capitulos[2].liberadas = 10;
  p = L.registrarVitoria(p, 10, 2);
  assert.equal(L.capituloLiberado(p, 3), true);
  assert.deepEqual(p.capitulos[3], { liberadas: 1, completo: false });
  p = L.registrarVitoria(p, 1, 3);
  assert.equal(L.progCap(p, 3).liberadas, 2);
  // salva e carrega
  const mem = { d: {}, getItem(k) { return this.d[k] || null; }, setItem(k, v) { this.d[k] = v; } };
  L.salvarProgresso(mem, p);
  assert.equal(L.carregarProgresso(mem).capitulos[3].liberadas, 2);
  assert.equal(L.capituloLiberado(p, 4), false, 'o Capítulo 4 só abre depois do Capítulo 3');
  // prêmios e lendas por fase
  const premios = ['aguape', 'taboa', 'canaFacao', 'leque', 'mandioca', 'espaco3', 'bronzeRio', 'prataRio', 'placaBoiuna', 'trofeuRio'];
  const qtd = [10, 12, 16, 18, 20, 22, 24, 26, 30, 32];
  for (let f = 1; f <= 10; f++) {
    const fase = L.faseDe(f, 3);
    assert.equal(fase.premio, premios[f - 1]);
    assert.equal(L.totalInimigos(fase), L.faseDificil(f, 3) ? Math.round(qtd[f - 1] * 1.2) : qtd[f - 1], 'fase ' + f); // 3.9: fases difíceis têm mais lendas
    assert.equal(fase.ondas.filter((o) => o.grande).length, f >= 8 ? 2 : 1, 'ondas grandes na fase ' + f);
  }
  assert.equal(L.limiteSementes(p, 'fase', 3), 8);
  const p7 = Object.assign({}, p, { capitulos: Object.assign({}, p.capitulos, { 3: { liberadas: 7, completo: false } }) });
  assert.equal(L.limiteSementes(p7, 'fase', 3), 9);
});

test('18. as falas antigas do SamuLouco continuam idênticas', () => {
  const antigas = Object.assign({}, FALAS);
  for (const k of ['noite', 'pitacos', 'noite22', 'rio', 'floresta', 'loja', 'minigames']) delete antigas[k];
  const hash = crypto.createHash('sha256').update(JSON.stringify(antigas)).digest('hex');
  assert.equal(hash, 'a49fc00ac300254a33d54c7ac1a608e7c7fd821b19a7c150daa2694062b75ea2');
  const r = FALAS.rio;
  assert.ok(r, 'falas novas do rio');
  assert.equal(r.inicio[0].texto, 'Ô vizinho, mudei pra beira do rio! Aqui tem peixe, tem sol e tem lenda saindo da água! Planta essa Vitória-régia que ela segura qualquer planta no rio!');
  assert.equal(r[3][0].texto, 'Ouviu essa cantoria? É a Iara! Não olha pra ela não, vizinho... nem as plantas!');
  assert.equal(r[4][0].texto, 'Esse capim tá alto demais! Tem coisa se mexendo lá dentro e não é minha cabra!');
  assert.equal(r[6][0].texto, 'O Barba Ruiva começa criança, vira homem e termina velho... igual eu esperando o cuscuz ficar pronto!');
  assert.equal(r[9][0].texto, 'O RIO TÁ SUBINDO! Levanta as plantas que a água vem aí!');
  assert.equal(r[10][0].texto, 'Olha o tamanho dessa cobra! É a Boiúna, a mãe da Cobra Norato! E ela tá brava porque a gente bateu no filho dela!');
  for (const k of [1, 2, 5, 7, 8]) assert.ok(r[k] && r[k].length, 'fala da fase ' + k);
  assert.ok(r.vitoria && r.vitoria.length, 'fala da vitória do capítulo');
});
