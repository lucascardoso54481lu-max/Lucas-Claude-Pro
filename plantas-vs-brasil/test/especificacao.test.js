'use strict';
// Os 26 testes obrigatórios da especificação (seção 13), na mesma ordem.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Carrega a lógica de dentro do index.html, que é o que roda no navegador.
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

function rodar(estado, segundos, passo = 1 / 60, depois) {
  for (let t = 0; t < segundos && estado.status === 'jogando'; t += passo) {
    L.atualizar(estado, passo);
    if (depois) depois(estado);
    estado.eventos.length = 0;
  }
}
// fase sem lendas automáticas: os testes põem as lendas na mão
function semOndas(fase = 1, extra = {}) {
  return L.criarEstado(fase, Object.assign({ ondas: [{ t: 9999, inimigos: [], final: false }], semOnda1: true, primeiroSolCeu: 9999, vidaMult: 1 }, extra));
}
function plantarJa(e, tipo, linha, col) {
  e.sol = 9999; e.recargas[tipo] = 0;
  if (!e.sementes.includes(tipo)) e.sementes.push(tipo);
  const p = L.plantar(e, tipo, linha, col);
  assert.ok(p, 'devia plantar ' + tipo + ' em ' + linha + ',' + col);
  return p;
}

test('o index.html usa a mesma lógica de src/logic.js', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'logic.js'), 'utf8');
  assert.ok(html.includes(src.trim()), 'rode "node build.js" para atualizar o index.html');
});

test('1. não planta em caminho sem grama nem sem solzinho suficiente', () => {
  const e = semOndas(1);
  assert.equal(L.podePlantar(e, 'acai', 0, 3).motivo, 'caminho sem grama');
  assert.equal(L.plantar(e, 'acai', 0, 3), null);
  assert.equal(e.sol, 150);
  assert.ok(L.plantar(e, 'acai', 2, 0));
  assert.equal(e.sol, 50);
  e.recargas.acai = 0;
  assert.equal(L.podePlantar(e, 'acai', 2, 1).motivo, 'solzinho insuficiente');
  assert.equal(L.plantar(e, 'acai', 2, 1), null);
});

test('2. caminhos ativos: 1 na fase 1, 3 nas fases 2–3 e 5 nas fases 4–10', () => {
  const ativos = (n) => L.FASES[n - 1].linhas.filter(Boolean).length;
  assert.equal(ativos(1), 1);
  assert.deepEqual(L.FASES[0].linhas, [false, false, true, false, false]);
  assert.equal(ativos(2), 3); assert.equal(ativos(3), 3);
  assert.deepEqual(L.FASES[1].linhas, [false, true, true, true, false]);
  for (let n = 4; n <= 10; n++) assert.equal(ativos(n), 5);
});

test('3. solzinhos do céu e do Ipê valem 50; na fase 9 o céu solta com o dobro da frequência', () => {
  const e = semOndas(2, { primeiroSolCeu: 1 });
  plantarJa(e, 'ipe', 1, 0);
  const valores = [];
  rodar(e, 30, 1 / 30, (s) => { for (const so of s.sois) if (!valores.includes(so)) valores.push(so); });
  assert.ok(valores.some((s) => s.origem === 'ceu') && valores.some((s) => s.origem === 'ipe'));
  for (const s of valores) assert.equal(s.valor, 50);

  const contar = (fase) => {
    const x = L.criarEstado(fase, { ondas: [{ t: 9999, inimigos: [] }], semOnda1: true });
    let n = 0;
    for (let t = 0; t < 120; t += 0.1) { L.atualizar(x, 0.1); n += x.eventos.filter((ev) => ev.tipo === 'solApareceu').length; x.eventos.length = 0; }
    return n;
  };
  const normal = contar(4), meioDia = contar(9);
  assert.ok(meioDia >= normal * 2 - 1 && meioDia <= normal * 2 + 1, 'fase 9: ' + meioDia + ' x fase 4: ' + normal);
});

test('4. o Bêbado nunca vai para caminho sem grama; sóbrio pelo Boldo, para de trocar', () => {
  const e = semOndas(2); // caminhos 1, 2 e 3
  const b = L.criarInimigo(e, 'bebado', 1, 8.5);
  for (let i = 0; i < 300; i++) { L.trocarLinhaBebado(e, b); assert.ok(e.linhas[b.linha], 'foi para ' + b.linha); }
  const e2 = semOndas(2);
  plantarJa(e2, 'boldo', 2, 6);
  const b2 = L.criarInimigo(e2, 'bebado', 2, 8.5);
  rodar(e2, 12);
  assert.ok(b2.sobrio);
  const linha = b2.linha;
  assert.equal(L.trocarLinhaBebado(e2, b2), false);
  rodar(e2, 10);
  assert.equal(b2.linha, linha);
});

test('5. a cura do Boldo nunca passa da vida máxima', () => {
  const e = semOndas(4);
  const a = plantarJa(e, 'acai', 2, 3);
  const ab = plantarJa(e, 'abobora', 2, 5);
  const bo = plantarJa(e, 'boldo', 2, 4);
  a.vida = 290; ab.vida = ab.vidaMax - 10;
  for (let i = 0; i < 5; i++) L.curarBoldo(e, bo);
  assert.equal(a.vida, a.vidaMax); assert.equal(ab.vida, ab.vidaMax);
});

test('6. a Jaca-Bomba em (0,0) não dá erro e atinge só a área 3×3 válida', () => {
  const e = semOndas(4);
  assert.equal(L.area3x3(0, 0).length, 4);
  const dentro = [L.criarInimigo(e, 'curupira', 0, 0.5), L.criarInimigo(e, 'curupira', 1, 1.6)];
  const fora = [L.criarInimigo(e, 'curupira', 2, 0.5), L.criarInimigo(e, 'curupira', 0, 2.4)];
  const j = plantarJa(e, 'jaca', 0, 0);
  assert.doesNotThrow(() => L.explodirJaca(e, j));
  for (const d of dentro) assert.equal(d.vida, 0);
  for (const f of fora) assert.equal(f.vida, 200);
});

test('7. o Inhame só explode depois de armado (15 s) e atinge só a própria casa', () => {
  const e = semOndas(4);
  const ih = plantarJa(e, 'inhame', 2, 4);
  rodar(e, 14);
  assert.equal(ih.armado, false);
  const vizinho = L.criarInimigo(e, 'curupira', 2, 6.2); // casa ao lado
  L.criarInimigo(e, 'curupira', 2, 4.9).vel = 0;
  vizinho.vel = 0;
  rodar(e, 1.5);
  assert.ok(!e.plantas.includes(ih), 'explodiu depois de armado');
  assert.equal(vizinho.vida, 200);
  // antes de armar, quem pisa não faz explodir: ele come o Inhame
  const e2 = semOndas(4);
  const ih2 = plantarJa(e2, 'inhame', 2, 4);
  const c = L.criarInimigo(e2, 'curupira', 2, 5.0);
  rodar(e2, 3);
  assert.ok(!e2.plantas.includes(ih2));
  assert.ok(c.vida > 0, 'não explodiu desarmado');
});

test('8. a Abóbora Moranga troca de estágio em 2/3 e 1/3 da vida', () => {
  const p = { vida: 4000, vidaMax: 4000 };
  assert.equal(L.estagioAbobora(p), 0);
  p.vida = 2667; assert.equal(L.estagioAbobora(p), 0);
  p.vida = 2666; assert.equal(L.estagioAbobora(p), 1);
  p.vida = 1334; assert.equal(L.estagioAbobora(p), 1);
  p.vida = 1333; assert.equal(L.estagioAbobora(p), 2);
});

test('9. o carrinho de pamonha funciona uma vez por linha; depois, a lenda que chega causa derrota', () => {
  const e = semOndas(1);
  L.criarInimigo(e, 'curupira', 2, 0.2);
  rodar(e, 6);
  assert.equal(e.status, 'jogando');
  assert.equal(e.carrinhos[0].estado, 'usado');
  L.criarInimigo(e, 'curupira', 2, 0.2);
  rodar(e, 10);
  assert.equal(e.status, 'derrota');
});

test('10. na onda 1 só há uma lenda viva; a próxima vem 2 s depois da derrota (até por carrinho)', () => {
  const e = L.criarEstado(4, { primeiroSolCeu: 9999, onda1: ['curupira', 'curupira', 'curupira'],
    ondas: [{ t: 1, inimigos: ['curupira', 'curupira', 'curupira'] }] });
  let maxVivos = 0, primeira = null;
  const surgidas = [];
  let morte = null, ultima = null, pelaCarroca = false;
  for (let t = 0; t < 200 && e.status === 'jogando' && !e.onda1.fim; t += 1 / 60) {
    L.atualizar(e, 1 / 60);
    for (const ev of e.eventos) if (ev.tipo === 'surgiu') {
      surgidas.push(e.tempo);
      if (primeira === null) primeira = e.tempo;
      if (morte !== null) assert.ok(Math.abs(e.tempo - morte - 2) < 0.05, 'surgiu ' + (e.tempo - morte) + ' s depois');
    }
    e.eventos.length = 0;
    const vivos = e.inimigos.filter(L.vivo);
    maxVivos = Math.max(maxVivos, vivos.length);
    // a primeira e a terceira são derrotadas por tiro; a segunda vai até o carrinho
    for (const v of vivos) {
      if (v !== ultima) { ultima = v; }
      if (surgidas.length !== 2 && v.x < 7) L.ferir(e, v, 9999);
    }
    const morta = e.inimigos.find((i) => !L.vivo(i) && i.morreuEm !== undefined && i.morreuEm !== null);
    if (morta && morta.morreuEm !== morte) { morte = morta.morreuEm; if (surgidas.length === 2) pelaCarroca = true; }
  }
  assert.ok(Math.abs(primeira - 12) < 0.05, 'a primeira chega aos 12 s');
  assert.equal(maxVivos, 1);
  assert.equal(surgidas.length, 3);
  assert.ok(pelaCarroca && e.carrinhos.some((c) => c.estado !== 'pronto'));
  rodar(e, 6);
  assert.ok(e.inimigos.filter(L.vivo).length > 1, 'depois da onda 1 vêm várias');
});

test('11. as folhas do Chibamba absorvem o dano antes da vida dele', () => {
  const e = semOndas(4);
  const c = L.criarInimigo(e, 'chibamba', 2, 5);
  assert.equal(c.folhas, 370); assert.equal(c.vida, 200);
  L.ferir(e, c, 300);
  assert.equal(c.folhas, 70); assert.equal(c.vida, 200);
  L.ferir(e, c, 100);
  assert.equal(c.folhas, 0); assert.equal(c.vida, 170);
  assert.ok(Math.abs(c.vel - L.VEL_NORMAL * 1.2) < 1e-9, 'sem folhas dança mais rápido');
});

test('12. Papangu mascarado não é alvo de tiro longe das plantas, mas toma dano de explosão', () => {
  const e = semOndas(4);
  plantarJa(e, 'acai', 2, 0);
  const p = L.criarInimigo(e, 'papangu', 2, 6.5); // 5,5 casas do Açaí
  assert.equal(L.alvoDeTiro(e, p), false);
  p.vel = 0;
  rodar(e, 4);
  assert.equal(p.vida, 300, 'os tiros passam por ele');
  p.x = 4.8; // a 3,8 casas
  assert.equal(L.alvoDeTiro(e, p), true);
  const p2 = L.criarInimigo(e, 'papangu', 3, 8);
  const j = plantarJa(e, 'jaca', 3, 7);
  L.explodirJaca(e, j);
  assert.equal(p2.vida, 0);
  const p3 = L.criarInimigo(e, 'papangu', 4, 8);
  p3.vidaMax = p3.vida = 5000;
  const j2 = plantarJa(e, 'jaca', 4, 7);
  L.explodirJaca(e, j2);
  assert.equal(p3.mascara, false, 'explosão derruba a máscara');
  assert.equal(L.alvoDeTiro(e, p3), true);
});

test('13. as pedras do Romãozinho passam pela Abóbora e acertam a planta mais perto da casa', () => {
  const e = semOndas(5);
  const perto = plantarJa(e, 'acai', 2, 0);
  const meio = plantarJa(e, 'ipe', 2, 2);
  const ab = plantarJa(e, 'abobora', 2, 5);
  const r = L.criarInimigo(e, 'romaozinho', 2, 8.9);
  let pedras = 0;
  rodar(e, 25, 1 / 60, (s) => { pedras += s.eventos.filter((ev) => ev.tipo === 'pedra').length; });
  assert.equal(pedras, 6);
  assert.equal(ab.vida > 3900 || r.estado === 'comendo', true);
  assert.equal(meio.vida, 300);
  assert.ok(perto.vida <= 300 - 6 * 30 + 0.001 || !e.plantas.includes(perto));
  assert.ok(r.x >= 5.95, 'parou a 3 casas da primeira planta');
});

test('14. o Homem do Saco devolve a planta se cair antes de sair e não leva a Abóbora', () => {
  const e = semOndas(6);
  const a = plantarJa(e, 'acai', 2, 4);
  const h = L.criarInimigo(e, 'homemDoSaco', 2, 5.0);
  rodar(e, 0.5);
  assert.ok(!e.plantas.includes(a) && h.saco === a);
  L.ferir(e, h, 9999);
  assert.ok(e.plantas.includes(a), 'a planta voltou');
  const e2 = semOndas(6);
  const ab = plantarJa(e2, 'abobora', 2, 4);
  const h2 = L.criarInimigo(e2, 'homemDoSaco', 2, 5.0);
  rodar(e2, 2);
  assert.ok(e2.plantas.includes(ab)); assert.equal(h2.saco, null);
  assert.ok(ab.vida < ab.vidaMax, 'ataca a Abóbora normalmente');
});

test('15. o ET só pousa em casa vazia com grama entre as colunas 4 e 7', () => {
  for (let s = 0; s < 60; s++) {
    const e = semOndas(2, { semente: s });
    plantarJa(e, 'acai', 1, 4); plantarJa(e, 'acai', 2, 5); plantarJa(e, 'acai', 3, 7);
    const et = L.criarEt(e, 2);
    assert.equal(et.estado, 'pousando');
    assert.ok(e.linhas[et.casa.linha]);
    assert.ok(et.casa.col >= 4 && et.casa.col <= 7);
    assert.equal(L.plantaEm(e, et.casa.linha, et.casa.col), null);
  }
  const cheio = semOndas(1);
  for (let c = 4; c <= 7; c++) plantarJa(cheio, 'acai', 2, c);
  const et = L.criarEt(cheio, 2);
  assert.notEqual(et.estado, 'pousando');
  assert.ok(et.x > 9, 'sem casa válida, entra pela direita');
});

test('16. o Boi-Bumbá ressuscita uma única vez, com 50% da vida, e nunca depois de explosão', () => {
  const e = semOndas(7);
  const b = L.criarInimigo(e, 'boiBumba', 2, 8);
  b.vel = 0;
  L.ferir(e, b, 9999);
  assert.equal(b.estado, 'caido');
  rodar(e, 3.1);
  assert.equal(b.vida, 300); assert.ok(L.vivo(b));
  L.ferir(e, b, 9999);
  assert.equal(b.estado, 'morrendo');
  const b2 = L.criarInimigo(e, 'boiBumba', 3, 8);
  b2.vidaMax = b2.vida = 1000;
  const j = plantarJa(e, 'jaca', 3, 7);
  L.explodirJaca(e, j);
  assert.equal(b2.estado, 'morrendo');
});

test('17. o Quibungo só engole depois de 2 s virando, não engole a Abóbora e destrói o Mandacaru', () => {
  const e = semOndas(8);
  const a = plantarJa(e, 'acai', 2, 3);
  const q = L.criarInimigo(e, 'quibungo', 2, 4.0);
  rodar(e, 1.9);
  assert.equal(q.estado, 'virando'); assert.ok(e.plantas.includes(a));
  rodar(e, 0.3);
  assert.ok(!e.plantas.includes(a)); assert.equal(q.estado, 'mastigando');
  const e2 = semOndas(8);
  const ab = plantarJa(e2, 'abobora', 2, 3);
  L.criarInimigo(e2, 'quibungo', 2, 4.0);
  rodar(e2, 5);
  assert.ok(e2.plantas.includes(ab)); assert.ok(ab.vida <= ab.vidaMax - 800);
  const e3 = semOndas(8);
  const m = plantarJa(e3, 'mandacaru', 2, 3);
  L.criarInimigo(e3, 'quibungo', 2, 4.0);
  rodar(e3, 1);
  assert.ok(!e3.plantas.includes(m));
});

test('18. o Mandacaru não sofre dano de ninguém além do Quibungo', () => {
  const e = semOndas(10);
  const m = plantarJa(e, 'mandacaru', 2, 3);
  plantarJa(e, 'acai', 1, 0);
  for (const t of ['curupira', 'saci', 'bebado', 'chibamba', 'papangu', 'homemDoSaco', 'boiBumba', 'portaBandeira', 'et']) L.criarInimigo(e, t, 2, 4.0);
  L.criarInimigo(e, 'romaozinho', 2, 6.5);
  rodar(e, 30);
  assert.ok(e.plantas.includes(m) || e.status !== 'jogando');
  assert.equal(m.vida, m.vidaMax);
});

test('19. o redemoinho do chefão só troca plantas entre casas com grama; a fase 10 não termina com o chefão vivo', () => {
  for (let s = 0; s < 40; s++) {
    const e = semOndas(2, { semente: s });
    plantarJa(e, 'acai', 1, 0); plantarJa(e, 'ipe', 2, 3); plantarJa(e, 'boldo', 3, 6);
    const par = L.trocarPlantas(e);
    assert.ok(par);
    for (const p of e.plantas) assert.ok(e.linhas[p.linha], 'planta foi para caminho sem grama');
  }
  const e = L.criarEstado(10, { primeiroSolCeu: 9999, onda1: [], ondas: [{ t: 0, inimigos: ['saciRedemoinho'] }] });
  rodar(e, 1);
  assert.ok(e.chefe);
  e.chefe.vel = 0;
  for (let i = 0; i < 600; i++) { L.atualizar(e, 0.1); for (const x of e.inimigos) if (x !== e.chefe) L.ferir(e, x, 9999); e.eventos.length = 0; }
  assert.equal(e.status, 'jogando');
  L.ferir(e, e.chefe, 99999);
  rodar(e, 3);
  assert.equal(e.status, 'vitoria');
});

test('20. nenhuma fase do Capítulo 1 gera Lobisomem, Mula, Boitatá, Cuca, Iara ou Mapinguari', () => {
  const proibidas = ['lobisomem', 'mula', 'boitata', 'cuca', 'iara', 'mapinguari'];
  for (const f of L.FASES) {
    const todas = f.onda1.concat(...f.ondas.map((o) => o.inimigos));
    for (const t of todas) assert.ok(!proibidas.includes(t), 'fase ' + f.numero + ' tem ' + t);
    assert.ok(!f.noite);
  }
  for (let n = 1; n <= 40; n++) for (const t of L.ondaArraial(n, Math.random).inimigos) assert.ok(!proibidas.includes(t));
  for (const p of proibidas) assert.ok(L.LEGENDS[p], p + ' continua no registro');
  assert.equal(L.LEGENDS.curupiraDeChapeu, undefined);
});

test('21. capítulos 2–4 bloqueados; save antigo vai para o Capítulo 1', () => {
  assert.equal(L.CHAPTERS.length, 4);
  assert.equal(L.capituloLiberado(L.progressoPadrao(), 1), true);
  for (const id of [2, 3, 4]) assert.equal(L.capituloLiberado(L.progressoPadrao(), id), false);
  const guardado = {};
  const arm = { getItem: (k) => guardado[k] || null, setItem: (k, v) => { guardado[k] = v; } };
  guardado[L.CHAVE_PROGRESSO] = JSON.stringify({ v: 2, liberadas: 6, completo: false, mudo: true, recordeArraial: 4, vistos: ['curupira', 'mula'] });
  const p = L.carregarProgresso(arm);
  assert.equal(p.capitulos[1].liberadas, 6); assert.equal(p.liberadas, 6); assert.equal(p.mudo, true);
  assert.deepEqual(p.vistos, ['curupira', 'mula']);
  L.salvarProgresso(arm, p);
  assert.equal(JSON.parse(guardado[L.CHAVE_PROGRESSO]).capitulos[1].liberadas, 6);
  guardado[L.CHAVE_PROGRESSO] = JSON.stringify({ liberadas: 2, completo: true }); // versão 1.0
  assert.equal(L.carregarProgresso(arm).liberadas, 4);
  // sem localStorage o jogo funciona
  const quebrado = { getItem: () => { throw new Error('sem acesso'); }, setItem: () => { throw new Error('sem acesso'); } };
  assert.equal(L.carregarProgresso(quebrado).liberadas, 1);
  assert.equal(L.salvarProgresso(quebrado, p), false);
});

test('22. a escolha aceita no máximo 6 plantas (7 depois de vencer a fase 7)', () => {
  const p = L.progressoPadrao();
  p.liberadas = 7;
  assert.equal(L.limiteSementes(p, 'fase'), 6);
  const sete = L.plantasDisponiveis(p).slice(0, 7);
  assert.equal(sete.length, 7);
  assert.equal(L.validarEscolha(p, sete, 'fase').ok, false);
  assert.equal(L.validarEscolha(p, sete.slice(0, 6), 'fase').ok, true);
  const depois = L.registrarVitoria(p, 7);
  assert.equal(L.limiteSementes(depois, 'fase'), 7);
  assert.equal(L.validarEscolha(depois, L.plantasDisponiveis(depois).slice(0, 7), 'fase').ok, true);
  assert.equal(L.validarEscolha(depois, L.plantasDisponiveis(depois).slice(0, 8), 'fase').ok, false);
  assert.equal(L.limiteSementes(p, 'arraial'), 7);
  assert.equal(L.temEscolha(3, p), false); assert.equal(L.temEscolha(4, p), true);
  assert.deepEqual(L.plantasNaFase(1), ['acai']);
});

test('23. os prêmios liberam a planta certa em cada fase', () => {
  const esperado = ['ipe', 'jaca', 'caju', 'maracuja', 'mandacaru', 'pimenta', 'espaco', 'prata', 'placa', 'trofeu'];
  assert.deepEqual(L.FASES.map((f) => f.premio), esperado);
  assert.deepEqual(L.FASES[1].entregues, ['inhame']);
  assert.deepEqual(L.FASES[2].entregues, ['boldo', 'abobora']);
  let p = L.progressoPadrao();
  for (let n = 1; n <= 6; n++) {
    p = L.registrarVitoria(p, n);
    assert.ok(L.plantasDisponiveis(p).includes(esperado[n - 1]));
  }
  for (const k of ['espaco', 'prata', 'placa', 'trofeu']) assert.ok(L.PREMIOS[k]);
});

test('24. em 1.5x, uma lenda percorre a mesma distância em 2/3 do tempo', () => {
  const andar = (fator, segundos) => {
    const e = semOndas(1);
    const c = L.criarInimigo(e, 'curupira', 2, 8);
    for (let t = 0; t < segundos - 1e-9; t += 1 / 60) L.atualizar(e, (1 / 60) * fator);
    return 8 - c.x;
  };
  const normal = andar(1, 6), rapido = andar(1.5, 4);
  assert.ok(Math.abs(normal - rapido) < 1e-6, normal + ' x ' + rapido);
});

test('25. as falas originais do SamuLouco continuam idênticas', () => {
  const junta = (k) => FALAS[k].map((f) => f.texto).join(' ');
  assert.ok(junta(1).startsWith('Ô vizinho! Eu sou o SamuLouco! Louco porque comi cuscuz com açaí e vi o Curupira andando de ré! Planta esse Açaí Atirador aí que eles tão vindo!'));
  assert.ok(junta(2).startsWith('Toma esse Ipê-Amarelo! Ele faz solzinho. E fica esperto que o Saci pula planta igual eu pulo cerca do vizinho!'));
  const f3 = FALAS[3].map((f) => f.texto);
  assert.equal(f3[0], 'Vixe, olha a turma da cachaça chegando!');
  assert.equal(f3[1], 'Toma esse Boldo: cura até ressaca de Réveillon!');
  assert.ok(f3.includes('E se a coisa apertar, joga a Jaca-Bomba!'));
  assert.equal(junta('final'), 'VOCÊ SALVOU O JARDIM! Agora me dá licença que vou fazer um cuscuz de comemoração!');
  const novas = {
    4: 'Ô vizinho, é Carnaval! Os Papangus tão chegando mascarados! Minha mãe dizia: desconfia de quem chega fantasiado no seu quintal!',
    5: 'O Romãozinho tá vindo! Esse moleque já quebrou minha telha, minha janela e minha cuscuzeira reserva!',
    6: 'Vixe, olha o disco voador! É o ET de Varginha! Eu sabia! Ele veio buscar a receita do meu cuscuz!',
    7: 'Ê boi! Ê boi! O Boi-Bumbá cai e levanta de novo, vizinho! Igual eu na festa de São João!',
    8: 'Olha o Quibungo! Ele tem uma boca nas costas, vizinho! Imagina o tamanho do bocejo!',
    10: 'Ventou! Ventou! É o Saci do Redemoinho! Segura a cuscuzeira que lá vem ele!'
  };
  for (const k in novas) assert.equal(FALAS[k][0].texto, novas[k]);
  assert.ok(FALAS[9] && FALAS.arraial && FALAS[2].some((f) => f.mostrar === 'inhame') && FALAS[3].some((f) => f.mostrar === 'abobora'));
});

test('26. desempenho: 120 s da fase 10 em velocidade máxima, sem desenho, levam menos de 2 s', () => {
  const e = L.criarEstado(10, { semente: 99, primeiroSolCeu: 9999, semOnda1: true });
  for (let l = 0; l < 5; l++) { plantarJa(e, 'ipe', l, 0); plantarJa(e, 'acai', l, 1); plantarJa(e, 'caju', l, 2); plantarJa(e, 'maracuja', l, 3); }
  const inicio = process.hrtime.bigint();
  let t = 0, maxLendas = 0;
  while (t < 120 && e.status === 'jogando') {
    L.atualizar(e, (1 / 60) * 1.5);
    t += (1 / 60) * 1.5;
    for (const s of e.sois.slice()) L.coletarSol(e, s.id);
    e.eventos.length = 0;
    maxLendas = Math.max(maxLendas, e.inimigos.length);
  }
  const ms = Number(process.hrtime.bigint() - inicio) / 1e6;
  assert.ok(ms < 2000, ms.toFixed(0) + ' ms');
  assert.ok(maxLendas > 3);
});
