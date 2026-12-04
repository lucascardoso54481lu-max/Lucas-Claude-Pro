// Teste de desempenho no navegador (Playwright + Chromium).
// Abre e fecha o menu de sementes 20 vezes, escolhe e devolve 30 sementes, roda a abertura
// com câmera e 60 s da fase 10 do Capítulo 2 (com plantas atirando).
// Falha se um quadro do menu passar de 20 ms ou se a média da partida passar de 16,7 ms.
// O custo de cada quadro é medido dentro do jogo (modo #perf): lógica + desenho + rasterização.
// Uso: node tools/perf.mjs [lentidão da CPU, padrão 1 (2 = teste de estresse)] [escala de pixels, padrão 1.5]
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
// require funciona com o Playwright instalado globalmente ou no projeto
const { chromium } = createRequire(import.meta.url)('playwright');
const LENTIDAO = Number(process.argv[2]) || 1;
const DPR = Number(process.argv[3]) || 1.5;
const url = 'file://' + path.join(aqui, '..', 'index.html') + '#perf';

const navegador = await chromium.launch(process.env.PERF_GPU ? {} : { args: ['--disable-gpu', '--enable-precise-memory-info'] });
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 700 }, deviceScaleFactor: DPR });
const erros = [];
pagina.on('pageerror', (e) => erros.push(e.message));
pagina.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
await pagina.goto(url);
await pagina.waitForTimeout(600);
const cdp = await pagina.context().newCDPSession(pagina);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: LENTIDAO });

const espera = (ms) => pagina.waitForTimeout(ms);
await pagina.evaluate(() => {
  const p = PVB.ui.progresso;
  p.liberadas = 10; p.completo = true;
  p.capitulos = p.capitulos || {}; p.capitulos[2] = { liberadas: 10, completo: false };
  PVB.ui.cap = 1;
  PVB.debug.registro.length = 0;
});

// 1) abre e fecha o menu 20 vezes
const abrir = [];
for (let i = 0; i < 20; i++) {
  const ms = await pagina.evaluate((n) => { const t0 = performance.now(); PVB.abrirEscolha(n); return performance.now() - t0; }, 4 + (i % 7));
  abrir.push(ms);
  await espera(250);
  await pagina.evaluate(() => PVB.irPara('mapa'));
  await espera(80);
}
// 2) escolhe e devolve 30 sementes (cada toque mede o tempo até a resposta)
await pagina.evaluate(() => PVB.abrirEscolha(8));
await espera(400);
const toques = [];
const disp = await pagina.evaluate(() => Logica.plantasDisponiveis(PVB.ui.progresso, 1));
for (let i = 0; i < 30; i++) {
  const tipo = disp[i % disp.length];
  toques.push(await pagina.evaluate((tp) => { const t0 = performance.now(); PVB.alternarSemente(tp); return performance.now() - t0; }, tipo));
  await espera(130);
}
// 3) abertura com câmera (Capítulo 2, fase 10)
await pagina.evaluate(() => { PVB.ui.cap = 2; PVB.abrirEscolha(10); });
await espera(500);
await pagina.evaluate(() => PVB.confirmarEscolha());
await espera(1800);
const menu = await pagina.evaluate(() => PVB.debug.registro.filter((r) => r.tela === 'escolha'));
// 4) 60 s da fase 10 do Capítulo 2
await pagina.evaluate(() => {
  while (PVB.ui.dialogo) PVB.avancarDialogo();
  PVB.ui.prepara = 0;
  PVB.debug.registro.length = 0;
});
const fim = Date.now() + 60000;
while (Date.now() < fim) {
  await pagina.evaluate(() => {
    const e = PVB.ui.estado;
    if (!e || e.status !== 'jogando') return;
    e.sol = 9999;
    for (const tp in e.recargas) e.recargas[tp] = 0;
    // enche o jardim de atiradoras e de muralhas para ter tiros e briga na tela
    const tem = (lista) => lista.find((p) => e.sementes.includes(p));
    const sol = tem(['damaDaNoite', 'ipe']), tiro = tem(['dormideira', 'jabuticaba', 'acai']), muro = tem(['pequi', 'abobora']);
    for (let l = 0; l < 5; l++) for (let c = 0; c < 5; c++) {
      const tipo = c === 0 ? sol : (c === 4 ? muro : tiro);
      if (tipo && Logica.podePlantar(e, tipo, l, c).ok) Logica.plantar(e, tipo, l, c);
    }
  });
  await espera(2000);
}
const jogo = await pagina.evaluate(() => {
  const e = PVB.ui.estado;
  return { quadros: PVB.debug.registro.filter((r) => r.tela === 'jogo'), lendas: e ? e.inimigos.length : 0, plantas: e ? e.plantas.length : 0, sprites: PVB.Sprites().contagem() };
});
await navegador.close();

const soMenu = menu.filter((r) => r.etapa === 'menu' || r.etapa === 'saindo');
const soCamera = menu.filter((r) => r.etapa === 'camera' || r.etapa === 'olhando');
function resumo(lista) {
  const ms = lista.map((r) => r.ms).sort((a, b) => a - b);
  if (!ms.length) return { quadros: 0, media: 0, p95: 0, pior: 0 };
  const media = ms.reduce((a, b) => a + b, 0) / ms.length;
  return { quadros: ms.length, media: +media.toFixed(2), p95: +ms[Math.floor(ms.length * 0.95)].toFixed(2), pior: +ms[ms.length - 1].toFixed(2) };
}
const rMenu = resumo(soMenu), rCam = resumo(soCamera), rJogo = resumo(jogo.quadros);
const piorAbrir = Math.max(...abrir), piorToque = Math.max(...toques);
console.log('CPU ' + LENTIDAO + 'x mais lenta, escala de pixels ' + DPR);
console.log('abrir o menu:      pior ' + piorAbrir.toFixed(1) + ' ms (meta < 100 ms)');
console.log('tocar numa carta:  pior ' + piorToque.toFixed(2) + ' ms (responde no mesmo quadro)');
console.log('quadros do menu:   ' + JSON.stringify(rMenu) + ' (meta: nenhum > 20 ms)');
console.log('abertura/câmera:   ' + JSON.stringify(rCam));
console.log('partida (60 s):    ' + JSON.stringify(rJogo) + ' (meta: média ≤ 16,7 ms) · lendas no fim ' + jogo.lendas + ' · sprites ' + jogo.sprites);
console.log('cada abertura (ms): ' + abrir.map((x) => x.toFixed(0)).join(' '));
const lentos = soMenu.map((r, i) => [i, r.ms]).filter((x) => x[1] > 20);
if (lentos.length) console.log('quadros do menu acima de 20 ms (posição: ms): ' + lentos.map((x) => x[0] + ' ' + soMenu[x[0]].etapa + ': ' + x[1].toFixed(1) + ' [lógica ' + soMenu[x[0]].logica + ', desenho ' + soMenu[x[0]].desenho + ', sprites novos ' + soMenu[x[0]].novos + ', camadas ' + (soMenu[x[0]].enche - (soMenu[x[0] - 2] || soMenu[x[0]]).enche) + ', heap ' + (((soMenu[x[0]].heap - (soMenu[x[0] - 1] || soMenu[x[0]]).heap) / 1e6).toFixed(2)) + ' MB]').join(', '));
if (erros.length) console.log('erros no console:', erros.slice(0, 5));
const falhou = rMenu.pior > 20 || rJogo.media > 16.7 || piorAbrir >= 100 || erros.length > 0;
console.log(falhou ? 'FALHOU' : 'PASSOU');
process.exit(falhou ? 1 : 0);
