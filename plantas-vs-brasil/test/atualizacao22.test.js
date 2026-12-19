'use strict';
// Testes da atualização 2.2 (equilíbrio da noite), na ordem da especificação.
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
function vazia(fase = 1, cap = 2, extra = {}) {
  return L.criarEstado(fase, Object.assign({ capitulo: cap, ondas: [{ t: 9999, inimigos: [], final: false }], semOnda1: true, vidaMult: 1, tocos: [] }, extra));
}
function plantarJa(e, tipo, linha, col) {
  e.sol = 9999; e.recargas[tipo] = 0;
  if (!e.sementes.includes(tipo)) e.sementes.push(tipo);
  const p = L.plantar(e, tipo, linha, col);
  assert.ok(p, 'devia plantar ' + tipo + ' em ' + linha + ',' + col);
  return p;
}
function parada(e, tipo, linha, x, vida) {
  const i = L.criarInimigo(e, tipo, linha, x);
  i.vel = 0;
  if (vida) i.vida = i.vidaMax = vida;
  if (i.estado === 'sombra') i.estado = 'andando';
  return i;
}

// joga a fase de verdade, matando na hora toda lenda que não é Bicho-Papão
// (o Papão anda para a direita e vai embora sozinho), e registra os Papões
function jogarPapoes(n) {
  const e = L.criarEstado(n, { capitulo: 2, tocos: [] });
  const surgidos = [];
  let maxVivos = 0;
  rodar(e, 1500, (s) => {
    for (const ev of s.eventos) {
      if (ev.tipo === 'surgiu' && ev.inimigo.tipo === 'bichoPapao') surgidos.push({ t: s.tempo, linha: ev.inimigo.linha, onda1: !s.onda1.fim });
    }
    for (const i of s.inimigos) if (i.tipo !== 'bichoPapao' && L.vivo(i) && i.estado !== 'caido') L.ferir(s, i, 1e9, true, true);
    const vivos = s.inimigos.filter((i) => i.tipo === 'bichoPapao' && L.vivo(i)).length;
    if (vivos > maxVivos) maxVivos = vivos;
  }, 1 / 30);
  return { e, surgidos, maxVivos };
}
const LIMITE = { 3: [1, 2], 4: [1, 3], 5: [1, 3], 6: [1, 3], 7: [1, 3], 8: [1, 3], 9: [2, 4], 10: [2, 4] };
const RESULTADOS = {};
function papoes(n) { return RESULTADOS[n] || (RESULTADOS[n] = jogarPapoes(n)); }

test('1. nunca há mais Bichos-Papões vivos que o limite, nem mais que o total da fase', () => {
  for (let n = 3; n <= 10; n++) {
    const r = papoes(n);
    assert.equal(r.e.status, 'vitoria', 'fase ' + n + ' terminou');
    assert.ok(r.maxVivos <= LIMITE[n][0], 'fase ' + n + ': ' + r.maxVivos + ' vivos');
    assert.equal(r.surgidos.length, LIMITE[n][1], 'fase ' + n + ': total');
  }
  for (const n of [1, 2]) assert.equal(papoes(n).surgidos.length, 0, 'sem Papão na fase ' + n);
});

test('2. o Bicho-Papão não vem na onda 1, espera 15 s entre um e outro e não repete o caminho', () => {
  for (let n = 3; n <= 10; n++) {
    const s = papoes(n).surgidos;
    assert.ok(s.every((x) => !x.onda1), 'fase ' + n + ': Papão na onda 1');
    for (let i = 1; i < s.length; i++) {
      assert.ok(s[i].t - s[i - 1].t >= 15 - 1e-6, 'fase ' + n + ': intervalo ' + (s[i].t - s[i - 1].t));
      assert.notEqual(s[i].linha, s[i - 1].linha, 'fase ' + n + ': mesmo caminho seguido');
    }
  }
  // a sombra avisa 3 s antes
  const e = vazia(3, 2, { ondas: [{ t: 0, inimigos: ['bichoPapao'], final: false }] });
  let p = null;
  rodar(e, 0.1, (s) => { p = p || s.inimigos.find((i) => i.tipo === 'bichoPapao'); });
  assert.equal(p.estado, 'sombra');
  rodar(e, 2.8);
  assert.equal(p.estado, 'sombra');
  rodar(e, 0.3);
  assert.equal(p.estado, 'andando');
  assert.equal(p.vidaMax, 150);
});

test('3. a cabeça da frente da Arruda Siamesa solta 2 baforadas por disparo e a de trás, 3', () => {
  const e = vazia();
  plantarJa(e, 'arrudaSiamesa', 2, 3);
  parada(e, 'corpoSeco', 2, 7, 1e6);
  const conta = { 1: 0, '-1': 0 };
  rodar(e, 2.0, (s) => { for (const ev of s.eventos) if (ev.tipo === 'baforada') conta[ev.lado]++; });
  assert.equal(conta[1], 2, 'frente');
  assert.equal(conta[-1], 0, 'trás sem lenda não sopra');
  const e2 = vazia();
  plantarJa(e2, 'arrudaSiamesa', 2, 3);
  parada(e2, 'corpoSeco', 2, 0.8, 1e6);
  const c2 = { 1: 0, '-1': 0 };
  rodar(e2, 2.0, (s) => { for (const ev of s.eventos) if (ev.tipo === 'baforada') c2[ev.lado]++; });
  assert.equal(c2[-1], 3, 'trás');
  assert.equal(c2[1], 0, 'frente sem lenda não sopra');
  assert.equal(L.PLANTS.arrudaSiamesa.intervalo >= 1.8 && L.PLANTS.arrudaSiamesa.intervalo <= 2.0, true);
});

test('4. cada cabeça só atira para o seu lado e cada baforada acerta uma lenda só; a de trás pega o Papão', () => {
  const e = vazia(3);
  plantarJa(e, 'arrudaSiamesa', 2, 4);
  const papao = parada(e, 'bichoPapao', 2, 1.5, 1e6);
  const outro = parada(e, 'bichoPapao', 2, 1.55, 1e6);
  rodar(e, 2.0);
  assert.equal((1e6 - papao.vida) + (1e6 - outro.vida), 60, '3 baforadas de 20, cada uma numa lenda');
  // a frente não acerta o Papão (tiro comum não pega nele)
  const e2 = vazia(3);
  plantarJa(e2, 'arrudaSiamesa', 2, 1);
  const pf = parada(e2, 'bichoPapao', 2, 5, 1e6);
  rodar(e2, 3);
  assert.equal(pf.vida, 1e6);
});

test('4b. a Arruda antiga não existe mais e o save que tinha a Arruda passa a ter a Siamesa', () => {
  assert.equal(L.PLANTS.arruda, undefined);
  assert.ok(!L.ORDEM_NOITE.includes('arruda'));
  assert.ok(L.ORDEM_NOITE.includes('arrudaSiamesa'));
  assert.ok(!L.FASES2.some((f) => f.premio === 'arruda' || f.entregues.includes('arruda')));
  assert.equal(L.faseDe(2, 2).premio, 'arrudaSiamesa');
  for (const f of ['src/logic.js', 'src/jogo.js', 'src/noite.js', 'src/falas.js', 'tools/balance.mjs']) {
    const txt = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    assert.ok(!/['"]arruda['"]/.test(txt), f + ' ainda usa a Arruda antiga');
  }
  // save de quem já tinha passado da fase 2 da noite (ganhou a Arruda)
  const mem = { d: {}, getItem(k) { return this.d[k] || null; }, setItem(k, v) { this.d[k] = v; } };
  mem.setItem('plantas-vs-brasil:progresso', JSON.stringify({ v: 3, capitulos: { 1: { liberadas: 10, completo: true }, 2: { liberadas: 4, completo: false } }, liberadas: 10, completo: true }));
  const p = L.carregarProgresso(mem);
  const disp = L.plantasDisponiveis(p, 2);
  assert.ok(disp.includes('arrudaSiamesa'));
  assert.ok(!disp.includes('arruda'));
  const e = L.criarEstado(3, { capitulo: 2, sementes: ['arruda', 'damaDaNoite'] });
  assert.deepEqual(e.sementes, ['arrudaSiamesa', 'damaDaNoite']);
});

test('5. no Capítulo 2 as plantas do dia dormem; a Jaca-Bomba explode normalmente', () => {
  const e = vazia();
  const acai = plantarJa(e, 'acai', 0, 1);
  plantarJa(e, 'ipe', 1, 0);
  const boldo = plantarJa(e, 'boldo', 3, 1);
  const ferida = plantarJa(e, 'jabuticaba', 3, 2);
  ferida.vida = 50;
  plantarJa(e, 'abobora', 4, 3);
  plantarJa(e, 'inhame', 2, 3);
  assert.ok(acai.noiteDorme && boldo.noiteDorme);
  const alvo = parada(e, 'corpoSeco', 0, 6, 1e6);
  let tiros = 0, sois = 0, curas = 0;
  rodar(e, 30, (s) => {
    for (const ev of s.eventos) {
      if (ev.tipo === 'tiro' && ev.planta === acai) tiros++;
      if (ev.tipo === 'solApareceu') sois++;
      if (ev.tipo === 'cura') curas++;
    }
  });
  assert.equal(tiros, 0, 'não atira');
  assert.equal(sois, 0, 'não faz solzinho');
  assert.equal(curas, 0, 'não cura');
  assert.equal(ferida.vida, 50);
  assert.equal(alvo.vida, 1e6);
  // a Abóbora dormindo não segura: a lenda passa por ela
  const e2 = vazia();
  plantarJa(e2, 'abobora', 2, 4);
  const c = L.criarInimigo(e2, 'corpoSeco', 2, 5.2);
  c.vida = c.vidaMax = 1e6;
  rodar(e2, 12);
  assert.ok(c.x < 4, 'passou: ' + c.x);
  assert.equal(L.plantaEm(e2, 2, 4).vida, 6000, 'nem mordeu');
  // o Inhame não explode
  const e3 = vazia();
  const inh = plantarJa(e3, 'inhame', 2, 4);
  rodar(e3, 16);
  const c3 = L.criarInimigo(e3, 'corpoSeco', 2, 5);
  rodar(e3, 6);
  assert.ok(L.plantaEm(e3, 2, 4) === inh && c3.vida === c3.vidaMax);
  // a Jaca explode
  const e4 = vazia();
  const vitima = parada(e4, 'corpoSeco', 2, 5.5);
  plantarJa(e4, 'jaca', 2, 5);
  rodar(e4, 1.2);
  assert.ok(!L.vivo(vitima), 'a Jaca explodiu');
});

test('6. no Capítulo 1 as plantas noturnas funcionam normalmente', () => {
  const e = vazia(5, 1);
  const jab = plantarJa(e, 'jabuticaba', 2, 3);
  plantarJa(e, 'damaDaNoite', 1, 0);
  plantarJa(e, 'cabaca', 3, 4);
  assert.ok(!jab.noiteDorme);
  const alvo = parada(e, 'curupira', 2, 5.5, 1e6);
  let sois = 0;
  rodar(e, 8, (s) => { for (const ev of s.eventos) if (ev.tipo === 'solApareceu' && ev.sol.origem === 'dama') sois++; });
  assert.ok(alvo.vida < 1e6, 'a Jabuticabinha atira');
  assert.ok(sois >= 1, 'a Dama faz solzinho');
  const c = L.criarInimigo(e, 'curupira', 3, 5.2);
  c.vida = c.vidaMax = 1e6;
  rodar(e, 8);
  assert.ok(c.x > 4.5, 'a Cabaça segura');
  // as do dia também funcionam de dia
  const e2 = vazia(5, 1);
  const acai = plantarJa(e2, 'acai', 2, 1);
  assert.ok(!acai.noiteDorme);
});

test('7. a Cabaça-Lamparina segura as lendas e troca de estágio em 2/3 e 1/3 da vida', () => {
  const d = L.PLANTS.cabaca;
  assert.deepEqual([d.custo, d.vida, d.recarga, !!d.noite], [50, 6000, 30, true]);
  const e = vazia();
  const cab = plantarJa(e, 'cabaca', 2, 3);
  const c = L.criarInimigo(e, 'corpoSeco', 2, 4.3);
  c.vida = c.vidaMax = 1e7;
  rodar(e, 6);
  assert.ok(c.x > 3.5 && c.estado === 'comendo', 'segura');
  cab.vida = 6000 * 2 / 3 - 1;
  rodar(e, 0.1);
  assert.equal(cab.estagio, 1);
  cab.vida = 6000 / 3 - 1;
  rodar(e, 0.1);
  assert.equal(cab.estagio, 2);
});

test('8. a noite começa com 150 de solzinho e a Dama-da-Noite solta o primeiro aos 5 s, depois a cada 20 s', () => {
  for (let n = 1; n <= 10; n++) assert.equal(L.criarEstado(n, { capitulo: 2 }).sol, 150, 'fase ' + n);
  assert.equal(L.criarEstado(2).sol, 50, 'o dia não muda');
  const e = vazia();
  plantarJa(e, 'damaDaNoite', 2, 0);
  const t = [];
  rodar(e, 46, (s) => { for (const ev of s.eventos) if (ev.tipo === 'solApareceu') t.push(s.tempo); }, 1 / 100);
  assert.equal(t.length, 3);
  assert.ok(Math.abs(t[0] - 5) < 0.02, 'primeiro: ' + t[0]);
  assert.ok(Math.abs(t[1] - t[0] - 20) < 0.02 && Math.abs(t[2] - t[1] - 20) < 0.02);
  // primeira lenda da noite só aos 20 s
  const f = L.criarEstado(1, { capitulo: 2, tocos: [] });
  let primeira = null;
  rodar(f, 25, (s) => { for (const ev of s.eventos) if (ev.tipo === 'surgiu' && primeira == null) primeira = s.tempo; });
  assert.ok(primeira >= 20 - 1e-6 && primeira < 20.1, 'primeira lenda: ' + primeira);
});

test('9. na tela de sementes, nenhuma lenda da rua encosta em outra', () => {
  for (const cap of [1, 2]) {
    for (let n = 1; n <= 10; n++) {
      const pos = L.posicoesDaRua(n, cap);
      assert.ok(pos.length >= 1);
      const destaque = pos.filter((p) => p.destaque);
      assert.equal(new Set(destaque.map((p) => p.tipo)).size, destaque.length, 'uma de cada tipo em destaque');
      for (let i = 0; i < pos.length; i++) {
        for (let j = i + 1; j < pos.length; j++) {
          const a = pos[i], b = pos[j];
          const cruza = a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
          assert.ok(!cruza, cap + '-' + n + ': ' + a.tipo + ' cruza ' + b.tipo);
          // lado a lado (na mesma faixa de altura): pelo menos uma largura de personagem entre elas
          if (a.y < b.y + b.h && b.y < a.y + a.h) assert.ok(Math.max(a.x, b.x) - Math.min(a.x + a.w, b.x + b.w) >= Math.min(a.w, b.w), 'espaço entre ' + a.tipo + ' e ' + b.tipo);
        }
      }
    }
  }
});

test('10. as falas antigas do SamuLouco continuam idênticas', () => {
  const antigas = Object.assign({}, FALAS);
  for (const k of ['noite', 'pitacos', 'noite22', 'rio', 'floresta', 'loja', 'minigames']) delete antigas[k];
  assert.equal(crypto.createHash('sha256').update(JSON.stringify(antigas)).digest('hex'), 'a49fc00ac300254a33d54c7ac1a608e7c7fd821b19a7c150daa2694062b75ea2');
  assert.equal(crypto.createHash('sha256').update(JSON.stringify(FALAS.noite)).digest('hex'), 'b39d34134f6be886bcc7d84d53130958a4f2b9039e59f2d5d7e40f0e98452826');
  const novas = JSON.stringify(FALAS.noite22);
  assert.ok(novas.includes('de noite as plantas do dia vão tudo nanar'));
  assert.ok(novas.includes('Toma essa Cabaça-Lamparina'));
  assert.ok(novas.includes('Arruda de duas cabeças'));
});
