'use strict';
// Os 17 testes do Capítulo 4: Floresta Amazônica, na ordem da especificação.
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
// fase do Capítulo 4 sem lendas automáticas e sem asfalto sorteado
function mata(fase = 1, extra = {}) {
  return L.criarEstado(fase, Object.assign({ capitulo: 4, ondas: [{ t: 9999, inimigos: [], final: false }], semOnda1: true, vidaMult: 1, primeiroSolCeu: 9999, asfalto: [], semChefe: true }, extra));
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
const progressoAte = (cap3Completo) => ({
  v: 3, liberadas: 10, completo: true, mudo: false, velocidade: 1, recordeArraial: 0, vistos: [],
  capitulos: { 1: { liberadas: 10, completo: true }, 2: { liberadas: 10, completo: true }, 3: { liberadas: 10, completo: cap3Completo } }
});
function coronel(e) {
  const k = L.criarInimigo(e, 'coronel', L.CORONEL_LINHA, L.CORONEL_X);
  k.ataqueT = 9999;
  return k;
}

test('1. o Capítulo 4 só abre depois de vencer a fase 10 do Capítulo 3', () => {
  assert.equal(L.CAPITULOS[3].bloqueado, false);
  assert.equal(L.capituloLiberado(L.progressoPadrao(), 4), false);
  let p = progressoAte(false);
  p.capitulos[3].liberadas = 10;
  assert.equal(L.capituloLiberado(p, 4), false);
  p = L.registrarVitoria(p, 9, 3);
  assert.equal(L.capituloLiberado(p, 4), false, 'a fase 9 ainda não abre');
  p = L.registrarVitoria(p, 10, 3);
  assert.equal(L.capituloLiberado(p, 4), true);
  assert.deepEqual(p.capitulos[4], { liberadas: 1, completo: false });
  p = L.registrarVitoria(p, 1, 4);
  assert.equal(L.progCap(p, 4).liberadas, 2);
  const mem = { d: {}, getItem(k) { return this.d[k] || null; }, setItem(k, v) { this.d[k] = v; } };
  L.salvarProgresso(mem, p);
  assert.equal(L.carregarProgresso(mem).capitulos[4].liberadas, 2);
  // a fase 10 completa o capítulo
  p.capitulos[4].liberadas = 10;
  p = L.registrarVitoria(p, 10, 4);
  assert.equal(p.capitulos[4].completo, true);
  // 5 caminhos e 9 colunas, solzinho inicial 150
  const e = mata();
  assert.equal(e.linhas.length, 5);
  assert.equal(L.COLUNAS, 9);
  for (let f = 1; f <= 10; f++) assert.equal(L.faseDe(f, 4).solInicial, 150);
});

test('2. em asfalto só a Samaúma, que o quebra em 4 s; lendas no asfalto andam 20% mais rápido', () => {
  const e = mata(1, { asfalto: [{ linha: 2, col: 6 }, { linha: 1, col: 5 }] });
  for (const t of ['ipe', 'acai', 'castanheira', 'jatoba', 'pauBrasil', 'seringueira']) {
    const r = tenta(e, t, 2, 6);
    assert.equal(r.ok, false, t + ' não planta em asfalto');
    assert.equal(r.motivo, 'asfalto');
  }
  assert.equal(tenta(e, 'samauma', 2, 5).ok, false, 'a Samaúma só vai em asfalto');
  const s = plantarJa(e, 'samauma', 2, 6);
  rodar(e, 3.9);
  assert.equal(L.asfaltoEm(e, 2, 6), true, 'ainda não quebrou');
  rodar(e, 0.2);
  assert.equal(L.asfaltoEm(e, 2, 6), false, 'quebrou em 4 s');
  assert.ok(!e.plantas.includes(s), 'a Samaúma some depois de quebrar');
  assert.equal(tenta(e, 'ipe', 2, 6).ok, true, 'a casa voltou a ser terra');
  // velocidade no asfalto
  const a = L.criarInimigo(e, 'curupira', 1, 5.5);
  const b = L.criarInimigo(e, 'curupira', 3, 5.5);
  rodar(e, 1 / 60);
  assert.ok(Math.abs(L.velocidadeDe(a) / L.velocidadeDe(b) - 1.2) < 1e-9);
});

test('3. o Rolo de obra no fundo nunca asfalta casa com planta', () => {
  for (let semente = 1; semente <= 12; semente++) {
    const e = mata(6, { semente });
    e.chuva = null;
    // planta em quase todas as casas livres das colunas 4–8
    for (let l = 0; l < 5; l++) for (let c = 4; c <= 8; c++) if ((l + c + semente) % 4 !== 0) plantarJa(e, 'ipe', l, c);
    const comPlanta = () => e.plantas.map((p) => [p.linha, p.col]);
    let asfaltou = 0;
    rodar(e, 200, (st) => {
      for (const ev of st.eventos) if (ev.tipo === 'rolo') asfaltou += ev.casas.length;
      for (const [l, c] of comPlanta()) assert.equal(L.asfaltoEm(st, l, c), false, 'asfalto debaixo de planta');
    });
    assert.ok(asfaltou > 0, 'o rolo trabalhou');
  }
});

test('4. na chuva as lendas ficam 20% mais lentas, não cai solzinho e não sai asfalto novo', () => {
  const e = mata(6, { primeiroSolCeu: 1 });
  e.chuva = { tempos: [3], idx: 0, avisado: false, ativa: false, ate: 0, mudou: -99 };
  let aviso = 0;
  rodar(e, 1.5, (st) => { for (const ev of st.eventos) if (ev.tipo === 'avisoChuva') aviso++; });
  assert.equal(aviso, 1, '"Lá vem chuva!" 2 s antes');
  rodar(e, 1.6);
  assert.equal(e.chovendo, true);
  const a = L.criarInimigo(e, 'curupira', 1, 3.5);
  const b = L.criarInimigo(e, 'curupira', 2, 6.5);
  e.asfalto[2 * L.COLUNAS + 6] = true;
  rodar(e, 1 / 60);
  assert.ok(Math.abs(L.velocidadeDe(a) / a.vel - 0.8) < 1e-9, 'lama: 20% mais lento');
  assert.ok(Math.abs(L.velocidadeDe(b) / b.vel - 0.8 * 1.2) < 1e-9, 'asfalto molhado');
  a.vel = 0; b.vel = 0;
  const sois = e.sois.length;
  rodar(e, 10);
  assert.equal(e.sois.filter((s) => !s.planta).length, sois, 'nenhum solzinho do céu na chuva');
  assert.equal(L.asfaltar(e, [{ linha: 4, col: 4 }]).length, 0, 'asfalto não pega na chuva');
  assert.equal(L.asfaltoEm(e, 4, 4), false);
  rodar(e, 5);
  assert.equal(e.chovendo, false, 'a chuva dura 15 s');
  assert.equal(L.asfaltar(e, [{ linha: 4, col: 4 }]).length, 1);
  // fases 6+ chovem 2 vezes; a 9, 3 vezes
  for (let f = 1; f <= 10; f++) {
    const ch = L.faseDe(f, 4).chuva;
    assert.equal(ch ? ch.length : 0, f < 6 ? 0 : f === 9 ? 3 : 2, 'chuvas da fase ' + f);
  }
});

test('5. no Capítulo 4 o céu solta solzinho com 60% da frequência', () => {
  const f3 = L.faseDe(1, 3), f4 = L.faseDe(1, 4);
  assert.ok(Math.abs(f3.intervaloSol / f4.intervaloSol - 0.6) < 1e-9);
  const e = mata(1, { primeiroSolCeu: 0.5 });
  let n = 0;
  rodar(e, 0.5 + f4.intervaloSol * 5 + 0.2, (st) => { for (const ev of st.eventos) if (ev.tipo === 'solApareceu' && ev.sol.origem === 'ceu') n++; });
  assert.equal(n, 6, 'seis solzinhos em 5 intervalos e meio');
  // nos outros capítulos, o mesmo tempo dá mais solzinho
  const r = L.criarEstado(1, { capitulo: 3, ondas: [{ t: 9999, inimigos: [], final: false }], semOnda1: true, primeiroSolCeu: 0.5 });
  let n3 = 0;
  rodar(r, 0.5 + f4.intervaloSol * 5 + 0.2, (st) => { for (const ev of st.eventos) if (ev.tipo === 'solApareceu' && ev.sol.origem === 'ceu') n3++; });
  assert.ok(n3 >= 9, 'Capítulo 3: ' + n3);
});

test('6. a Castanheira acerta a Matinta voando, e tiro reto não acerta', () => {
  const e = mata();
  plantarJa(e, 'acai', 1, 1);
  plantarJa(e, 'pauBrasil', 1, 2);
  const m = parada(e, 'matinta', 1, 6);
  assert.equal(m.voando, true);
  rodar(e, 6);
  assert.equal(m.vida, m.vidaMax, 'tiro reto passa por baixo');
  plantarJa(e, 'castanheira', 1, 0);
  rodar(e, 3.5);
  assert.ok(m.vida < m.vidaMax, 'o ouriço acertou');
  // voando, o ouriço dá dano em dobro (60 x 2)
  assert.equal(m.vidaMax - m.vida, 120 * Math.round((m.vidaMax - m.vida) / 120), 'dano 120 por ouriço na lenda voando');
  // e passa por cima do escudo/chapéu: acerta o corpo direto
  const e2 = mata();
  plantarJa(e2, 'castanheira', 3, 0);
  const alvo = parada(e2, 'curupira', 3, 5);
  rodar(e2, 3);
  assert.ok(alvo.vida < alvo.vidaMax);
});

test('7. o Leque de Buriti derruba a Matinta', () => {
  const e = mata();
  plantarJa(e, 'acai', 2, 1);
  const m = parada(e, 'matinta', 2, 5);
  assert.equal(m.voando, true);
  plantarJa(e, 'leque', 4, 0);
  rodar(e, L.PLANTS.leque.pavio + 0.05);
  assert.equal(m.voando, false, 'caiu no chão');
  rodar(e, 4);
  assert.ok(m.vida < m.vidaMax, 'no chão, vira alvo comum');
});

test('8. o Anhangá não teleporta por cima do Jatobá Blindado', () => {
  const e = mata();
  const j = plantarJa(e, 'jatoba', 2, 5);
  const a = parada(e, 'anhanga', 2, 6.6);
  a.saltoT = 0.01;
  rodar(e, 0.1);
  assert.ok(a.x >= j.col + 1, 'parou na frente do Jatobá: ' + a.x);
  // sem Jatobá ele pula 2 casas
  const e2 = mata();
  const b = parada(e2, 'anhanga', 2, 6.6);
  b.saltoT = 0.01;
  rodar(e2, 0.1);
  assert.ok(Math.abs(b.x - 4.6) < 0.05, 'pulou 2 casas: ' + b.x);
  // o Saci também não pula o Jatobá
  const e3 = mata();
  plantarJa(e3, 'jatoba', 1, 4);
  const s = L.criarInimigo(e3, 'saci', 1, 5.2);
  rodar(e3, 4);
  assert.ok(s.x > 4.5, 'o Saci não passou: ' + s.x);
});

test('9. a poça da Seringueira gruda no máximo 3 lendas, cada uma uma vez', () => {
  const e = mata();
  plantarJa(e, 'seringueira', 2, 2);
  rodar(e, 1.2);
  const poca = L.pocaEm(e, 2, 3);
  assert.ok(poca, 'a poça fica na casa da frente');
  let grudes = [];
  const ls = [];
  for (let i = 0; i < 5; i++) ls.push(L.criarInimigo(e, 'curupira', 2, 4.2 + i * 1.2));
  rodar(e, 30, (st) => { for (const ev of st.eventos) if (ev.tipo === 'grudou') grudes.push(ev.inimigo.id); });
  assert.equal(grudes.length, 3, 'só 3 lendas grudaram');
  assert.equal(new Set(grudes).size, 3, 'cada uma uma vez');
  assert.equal(L.pocaEm(e, 2, 3) === poca, false, 'a poça sumiu');
});

test('10. a lasca do Pau-Brasil atravessa até 2 lendas', () => {
  const e = mata();
  plantarJa(e, 'pauBrasil', 2, 0);
  const a = parada(e, 'curupira', 2, 4), b = parada(e, 'curupira', 2, 4.4), c = parada(e, 'curupira', 2, 4.8);
  a.vida = b.vida = c.vida = 99999;
  rodar(e, 0.1);
  let acertos = {};
  rodar(e, 1.95, (st) => { for (const ev of st.eventos) if (ev.tipo === 'acerto') acertos[ev.inimigo.id] = (acertos[ev.inimigo.id] || 0) + 1; });
  assert.equal(a.vidaMax === a.vida, false);
  assert.equal(99999 - a.vida, 60);
  assert.equal(99999 - b.vida, 60);
  assert.equal(c.vida, 99999, 'a terceira não leva');
});

test('11. a Caipora continua a pé, na velocidade normal, depois que o porco é derrotado', () => {
  const e = mata();
  const c = L.criarInimigo(e, 'caipora', 2, 7);
  assert.equal(c.porco, 300);
  assert.ok(Math.abs(c.vel / L.VEL_NORMAL - 1.6) < 1e-9);
  L.ferir(e, c, 299);
  assert.equal(c.vida, c.vidaMax, 'o porco apanha primeiro');
  L.ferir(e, c, 50);
  assert.equal(c.porco, 0);
  assert.equal(c.vida, c.vidaMax - 49, 'o resto passa pra Caipora');
  assert.equal(c.vel, L.VEL_NORMAL);
  assert.ok(L.vivo(c));
});

test('12. os desvios do Curupira Ancião só acontecem no caminho dele', () => {
  const e = mata(1, { semente: 77 });
  plantarJa(e, 'acai', 1, 0);
  plantarJa(e, 'acai', 3, 0);
  const anc = parada(e, 'curupiraAnciao', 1, 8);
  anc.vida = anc.vidaMax = 1e9;
  anc.chamaT = 9999;
  const vizinho = parada(e, 'curupira', 3, 8.5);
  vizinho.vida = vizinho.vidaMax = 1e9;
  let desvios = 0, deLinha = new Set();
  rodar(e, 60, (st) => { for (const ev of st.eventos) if (ev.tipo === 'desviou') { desvios++; deLinha.add(ev.planta.linha); assert.equal(ev.inimigo, anc); assert.ok(Math.abs(ev.para - 1) === 1); } });
  assert.ok(desvios > 5, 'houve desvios: ' + desvios);
  assert.deepEqual([...deLinha], [1], 'só no caminho do Ancião');
  // mais ou menos metade
  const tiros = Math.floor(60 / L.PLANTS.acai.intervalo);
  assert.ok(desvios > tiros * 0.3 && desvios < tiros * 0.7, desvios + ' de ' + tiros);
});

test('13. o Coronel leva o dobro de dano no Discurso, e o Jambu o paralisa só 2 s', () => {
  const e = mata(10);
  const k = coronel(e);
  L.ferir(e, k, 100);
  assert.equal(k.vidaMax - k.vida, 100);
  L.ataqueCoronel(e, k, 'discurso');
  assert.ok(k.discursoT > 0);
  const antes = k.vida;
  L.ferir(e, k, 100);
  assert.equal(antes - k.vida, 200, 'cabine aberta: dano dobrado');
  const c = L.criarInimigo(e, 'curupira', 0, 6);
  rodar(e, 1 / 60);
  assert.ok(Math.abs(L.velocidadeDe(c) / c.vel - 1.5) < 1e-9, 'lendas 50% mais rápidas no discurso');
  rodar(e, 5);
  assert.equal(k.discursoT, 0);
  const v2 = k.vida;
  L.ferir(e, k, 100);
  assert.equal(v2 - k.vida, 100);
  // Jambu
  const e2 = mata(10);
  const k2 = coronel(e2);
  const lenda = L.criarInimigo(e2, 'curupira', 3, 5);
  plantarJa(e2, 'jambu', 3, 1);
  rodar(e2, 1.5);
  assert.ok(k2.paralisado > 0);
  rodar(e2, 1.5);
  assert.equal(k2.paralisado, 0, 'o Coronel só fica 2 s');
  assert.ok(lenda.paralisado > 0, 'as outras lendas ficam mais');
});

test('14. o Rolo para a frente não esmaga o Jatobá (só tira 2000 de vida)', () => {
  const e = mata(10);
  const k = coronel(e);
  const j = plantarJa(e, 'jatoba', 2, 5);
  const ipe = plantarJa(e, 'ipe', 1, 6);
  const fora = plantarJa(e, 'ipe', 1, 4);
  const outro = plantarJa(e, 'ipe', 0, 5);
  L.ataqueCoronel(e, k, 'roloFrente');
  assert.ok(e.plantas.includes(j));
  assert.equal(j.vida, j.vidaMax - 2000);
  assert.ok(!e.plantas.includes(ipe), 'esmagou o Ipê na coluna 6');
  assert.ok(e.plantas.includes(fora), 'coluna 4 fica');
  assert.ok(e.plantas.includes(outro), 'caminho 0 fica');
  // o Rolo ocupa as colunas 7–8 dos caminhos 1–3
  assert.equal(tenta(e, 'ipe', 2, 7).ok, false);
  assert.equal(tenta(e, 'ipe', 0, 7).ok, true);
});

test('15. a fase 10 só termina com o Coronel a 0; então as lendas restantes acordam e saem', () => {
  const e = L.criarEstado(10, { capitulo: 4, semente: 5, vidaMult: 1 });
  const k = e.chefe;
  assert.ok(k && k.tipo === 'coronel', 'o Coronel chega no começo');
  assert.equal(k.vidaMax, 9000);
  // tira as ondas: mesmo sem lenda nenhuma, a fase não acaba com o Coronel vivo
  e.fila.length = 0; e.onda1.lista = []; e.onda1.fim = true; e.ondaIdx = e.ondas.length; e.base = 0;
  for (const i of e.inimigos) if (i !== k) i.vida = 0;
  e.sol = 0;
  k.ataqueT = 9999;
  rodar(e, 20);
  assert.equal(e.status, 'jogando');
  const resto = [L.criarInimigo(e, 'curupira', 0, 6), L.criarInimigo(e, 'caipora', 4, 7)];
  L.ferir(e, k, k.vida + 10);
  assert.equal(e.coronelDerrotado, true);
  for (const r of resto) assert.equal(r.acordada, true, 'acordou');
  rodar(e, 1);
  assert.equal(e.status, 'vitoria');
});

test('16. nenhum texto do jogo cita político ou partido real', () => {
  const proibidos = [
    'lula', 'bolsonaro', 'dilma', 'temer', 'collor', 'sarney', 'fhc', 'fernando henrique', 'itamar', 'ciro gomes', 'marina silva',
    'haddad', 'alckmin', 'tarcísio', 'tarcisio', 'doria', 'boulos', 'moro', 'aécio', 'aecio', 'serra', 'brizola', 'getúlio', 'getulio',
    'vargas', 'jânio', 'janio', 'kubitschek', 'juscelino', 'tancredo', 'maluf', 'enéas', 'eneas', 'tiririca', 'trump', 'biden', 'obama',
    'lulinha', 'petista', 'bolsonarista', 'de esquerda', 'de direita', 'esquerdista', 'direitista', 'comunista', 'fascista',
    'união brasil', 'republicanos', 'partido'
  ];
  // siglas: só em maiúsculas, como palavra solta
  const siglas = ['PT', 'PSDB', 'PL', 'MDB', 'PMDB', 'PSOL', 'PDT', 'PSB', 'PCdoB', 'PC do B', 'DEM', 'PP', 'PSD', 'PTB', 'PSL', 'NOVO', 'REDE', 'PODEMOS', 'PV', 'PCO', 'PSTU', 'UP'];
  const raiz = path.join(__dirname, '..');
  const textos = ['src/falas.js', 'src/logic.js', 'src/jogo.js', 'src/floresta.js', 'src/rio.js', 'src/noite.js', 'src/pagina.html']
    .filter((f) => fs.existsSync(path.join(raiz, f)))
    .map((f) => fs.readFileSync(path.join(raiz, f), 'utf8'));
  // só o que é texto do jogo: strings entre aspas
  const strings = [];
  for (const t of textos) for (const m of t.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"/g)) strings.push(' ' + (m[1] || m[2] || '') + ' ');
  const original = strings.join('\n'), tudo = original.toLowerCase();
  for (const sg of siglas) assert.equal(new RegExp('(^|[^A-Za-zÀ-ú])' + sg + '($|[^A-Za-zÀ-ú])', 'm').test(original), false, 'sigla proibida: ' + sg);
  for (const p of proibidos) {
    const re = new RegExp('(^|[^a-zà-ú])' + p.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-zà-ú])', 'm');
    assert.equal(re.test(tudo), false, 'texto proibido: ' + p.trim());
  }
  // o Coronel é o candidato 00
  assert.ok(/VOTE 00/.test(fs.readFileSync(path.join(raiz, 'index.html'), 'utf8')));
});

test('17. as falas antigas do SamuLouco continuam idênticas', () => {
  const hash = (o) => crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex');
  const antigas = Object.assign({}, FALAS);
  delete antigas.floresta;
  delete antigas.minigames; // 3.9 (só acrescentadas)
  delete antigas.loja; // falas novas da Loja (só acrescentadas)
  const atual = hash(antigas);
  // impressão digital das falas até o Capítulo 3 (versão 2.4)
  assert.equal(atual, FALAS_24, 'as falas antigas mudaram');
  assert.equal(FALAS.floresta.inicio[0].texto, 'Ô vizinho, você não vai acreditar! Quem tá por trás das lendas é o Coronel Asfalto! Estudou comigo na escola... colava de mim na prova de ciências e nunca aprendeu o que é fotossíntese!');
  assert.equal(FALAS.floresta[8][0].texto, 'Esse é o Mapinguari Gigante, o guarda-costas do Coronel! Ele tem uma boca na barriga e nenhuma educação!');
});
const FALAS_24 = '71fde38f6e619ccf106213ec96379829524c3e6aea7971659fbcc5586006fca1';

test('Castanheira: mira primeiro na lenda voando e derruba a Matinta sozinha', () => {
  const e = mata();
  plantarJa(e, 'castanheira', 2, 0);
  const chao = parada(e, 'peDeGarrafa', 2, 3);
  const m = L.criarInimigo(e, 'matinta', 2, 8.5);
  rodar(e, 3);
  assert.equal(chao.vida, chao.vidaMax, 'a lenda do chão espera: a voando vem primeiro');
  assert.ok(m.vida < m.vidaMax);
  // fase difícil (vida x 2,4): mesmo assim a Matinta não chega na Castanheira
  const e2 = mata(1, { vidaMult: 2.4 });
  plantarJa(e2, 'castanheira', 2, 0);
  const m2 = L.criarInimigo(e2, 'matinta', 2, 9);
  rodar(e2, 60, (est) => { if (m2.x < 1) assert.fail('a Matinta chegou na Castanheira'); });
  assert.ok(m2.vida <= 0 || !e2.inimigos.includes(m2), 'a Matinta caiu');
});

test('Guaraná de dia: dorme, mas a lenda morde e fica ligadona igual', () => {
  const e = mata();
  const g = plantarJa(e, 'guarana', 2, 3);
  assert.ok(L.plantaDorme(e, 'guarana'), 'de dia o Guaraná dorme');
  const c = L.criarInimigo(e, 'curupira', 2, 5);
  rodar(e, 20, () => {}, 1 / 60);
  assert.ok(!e.plantas.includes(g), 'foi mordido');
  assert.ok(c.hipnotizado, 'a lenda ficou ligadona');
});
