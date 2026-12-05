// Teste de desempenho no navegador (Playwright + Chromium).
// Abre e fecha o menu de sementes 20 vezes, escolhe e devolve 30 sementes, roda a abertura
// com câmera e 60 s da fase 10 do Capítulo 2 (com plantas atirando); depois o menu do Capítulo 3
// e 60 s da fase 9 do Capítulo 3 com as duas cheias do rio; por fim o menu do Capítulo 4 (30 plantas)
// e 45 s das fases 9 (chuva e Rolo de obra) e 10 (Coronel Asfalto) do Capítulo 4.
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
// 5) Capítulo 3: abre o menu de sementes de todas as fases e escolhe/devolve sementes
await pagina.evaluate(() => {
  const p = PVB.ui.progresso;
  p.capitulos[2] = { liberadas: 10, completo: true }; p.capitulos[3] = { liberadas: 10, completo: false };
  PVB.irPara('mapa'); PVB.ui.cap = 3; PVB.debug.registro.length = 0;
});
await espera(200);
for (let i = 0; i < 10; i++) {
  abrir.push(await pagina.evaluate((n) => { const t0 = performance.now(); PVB.abrirEscolha(n); return performance.now() - t0; }, 1 + i));
  await espera(250);
  await pagina.evaluate(() => PVB.irPara('mapa'));
  await espera(80);
}
await pagina.evaluate(() => PVB.abrirEscolha(9));
await espera(400);
const disp3 = await pagina.evaluate(() => Logica.plantasDisponiveis(PVB.ui.progresso, 3));
for (let i = 0; i < 20; i++) {
  const tipo = disp3[i % disp3.length];
  toques.push(await pagina.evaluate((tp) => { const t0 = performance.now(); PVB.alternarSemente(tp); return performance.now() - t0; }, tipo));
  await espera(130);
}
await pagina.evaluate(() => PVB.confirmarEscolha());
await espera(1800);
const menu3 = await pagina.evaluate(() => PVB.debug.registro.filter((r) => r.tela === 'escolha'));
// 6) 60 s da fase 9 do Capítulo 3 (seis linhas, rio, capim e as duas cheias)
await pagina.evaluate(() => {
  while (PVB.ui.dialogo) PVB.avancarDialogo();
  PVB.ui.prepara = 0;
  const e = PVB.ui.estado;
  for (const tp of ['vitoria', 'ipe', 'acai', 'abobora']) if (!e.sementes.includes(tp)) e.sementes.push(tp);
  if (e.base == null) e.base = e.tempo;
  // primeira cheia logo no começo e a segunda aos 40 s (cada uma dura 30 s)
  e.cheia.tempos = [e.tempo - e.base + 6, e.tempo - e.base + 40];
  PVB.debug.registro.length = 0;
});
const fim3 = Date.now() + 60000;
while (Date.now() < fim3) {
  await pagina.evaluate(() => {
    const e = PVB.ui.estado;
    if (!e || e.status !== 'jogando') return;
    e.sol = 9999;
    for (const tp in e.recargas) e.recargas[tp] = 0;
    for (let l = 0; l < e.linhas.length; l++) for (let c = 0; c < 5; c++) {
      const tipo = c === 0 ? 'ipe' : (c === 4 ? 'abobora' : 'acai');
      if (Logica.ehRio(e, l) && Logica.podePlantar(e, 'vitoria', l, c).ok) Logica.plantar(e, 'vitoria', l, c);
      if (Logica.podePlantar(e, tipo, l, c).ok) Logica.plantar(e, tipo, l, c);
    }
  });
  await espera(2000);
}
const jogo3 = await pagina.evaluate(() => {
  const e = PVB.ui.estado;
  return { quadros: PVB.debug.registro.filter((r) => r.tela === 'jogo'), lendas: e ? e.inimigos.length : 0, cheias: e && e.cheia ? e.cheia.idx + (e.cheia.alagado ? 1 : 0) : 0 };
});
// 7) Capítulo 4: menu de sementes (30 plantas) e 45 s das fases 9 (chuva e Rolo de obra) e 10 (Coronel)
await pagina.evaluate(() => {
  const p = PVB.ui.progresso;
  p.capitulos[3] = { liberadas: 10, completo: true }; p.capitulos[4] = { liberadas: 10, completo: false };
  PVB.irPara('mapa'); PVB.ui.cap = 4; PVB.debug.registro.length = 0;
});
await espera(200);
for (let i = 0; i < 10; i++) {
  abrir.push(await pagina.evaluate((n) => { const t0 = performance.now(); PVB.abrirEscolha(n); return performance.now() - t0; }, 1 + i));
  await espera(250);
  await pagina.evaluate(() => PVB.irPara('mapa'));
  await espera(80);
}
async function partida4(fase, segundos, chuva) {
  await pagina.evaluate((f) => { PVB.abrirEscolha(f); }, fase);
  await espera(400);
  if (fase === 9) {
    const disp4 = await pagina.evaluate(() => Logica.plantasDisponiveis(PVB.ui.progresso, 4));
    for (let i = 0; i < 20; i++) {
      const tipo = disp4[i % disp4.length];
      toques.push(await pagina.evaluate((tp) => { const t0 = performance.now(); PVB.alternarSemente(tp); return performance.now() - t0; }, tipo));
      await espera(130);
    }
  }
  await pagina.evaluate(() => PVB.confirmarEscolha());
  await espera(1800);
  const menuF = await pagina.evaluate(() => PVB.debug.registro.filter((r) => r.tela === 'escolha'));
  await pagina.evaluate((ch) => {
    while (PVB.ui.dialogo) { PVB.ui.dialogo.chars = 1e9; PVB.avancarDialogo(); }
    PVB.ui.prepara = 0;
    const e = PVB.ui.estado;
    e.sementes = ['ipe', 'pauBrasil', 'castanheira', 'seringueira', 'jatoba', 'samauma', 'acai', 'abobora', 'jaca', 'caju'];
    if (e.base == null) e.base = e.tempo;
    // chuva logo no começo e de novo aos 30 s; Rolo de obra a cada 12 s
    if (ch && e.chuva) e.chuva.tempos = [e.tempo - e.base + 5, e.tempo - e.base + 30];
    if (e.roloObra) { e.roloObra.intervalo = 12; e.roloObra.proximo = e.tempo - e.base + 6; }
    PVB.debug.registro.length = 0;
  }, chuva);
  const fimF = Date.now() + segundos * 1000;
  while (Date.now() < fimF) {
    await pagina.evaluate(() => {
      const e = PVB.ui.estado;
      if (!e || e.status !== 'jogando') return;
      while (PVB.ui.dialogo) { PVB.ui.dialogo.chars = 1e9; PVB.avancarDialogo(); }
      e.sol = 9999;
      for (const tp in e.recargas) e.recargas[tp] = 0;
      for (let l = 0; l < 5; l++) for (let c = 0; c < 9; c++) {
        if (Logica.asfaltoEm(e, l, c)) { if (Logica.podePlantar(e, 'samauma', l, c).ok) Logica.plantar(e, 'samauma', l, c); continue; }
        if (c > 4) continue;
        const tipo = c === 0 ? 'ipe' : (c === 1 ? 'castanheira' : (c === 2 ? 'seringueira' : (c === 4 ? 'jatoba' : 'pauBrasil')));
        if (Logica.podePlantar(e, tipo, l, c).ok) Logica.plantar(e, tipo, l, c);
      }
    });
    await espera(2000);
  }
  return pagina.evaluate((mf) => {
    const e = PVB.ui.estado;
    return { menu: mf, quadros: PVB.debug.registro.filter((r) => r.tela === 'jogo'), lendas: e ? e.inimigos.length : 0, choveu: e && e.chuva ? e.chuva.idx + (e.chuva.ativa ? 1 : 0) : 0, status: e ? e.status : '' };
  }, menuF);
}
const jogo49 = await partida4(9, 45, true);
await pagina.evaluate(() => PVB.irPara('mapa'));
const jogo410 = await partida4(10, 45, true);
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
const rMenu3 = resumo(menu3.filter((r) => r.etapa === 'menu' || r.etapa === 'saindo')), rJogo3 = resumo(jogo3.quadros);
const rMenu4 = resumo(jogo49.menu.filter((r) => r.etapa === 'menu' || r.etapa === 'saindo')), rJogo49 = resumo(jogo49.quadros), rJogo410 = resumo(jogo410.quadros);
const piorAbrir = Math.max(...abrir), piorToque = Math.max(...toques);
console.log('CPU ' + LENTIDAO + 'x mais lenta, escala de pixels ' + DPR);
console.log('abrir o menu:      pior ' + piorAbrir.toFixed(1) + ' ms (meta < 100 ms)');
console.log('tocar numa carta:  pior ' + piorToque.toFixed(2) + ' ms (responde no mesmo quadro)');
console.log('quadros do menu:   ' + JSON.stringify(rMenu) + ' (meta: nenhum > 20 ms)');
console.log('abertura/câmera:   ' + JSON.stringify(rCam));
console.log('partida (60 s):    ' + JSON.stringify(rJogo) + ' (meta: média ≤ 16,7 ms) · lendas no fim ' + jogo.lendas + ' · sprites ' + jogo.sprites);
console.log('Cap. 3 · menu:      ' + JSON.stringify(rMenu3) + ' (meta: nenhum > 20 ms)');
console.log('Cap. 3 · fase 9 (60 s, ' + jogo3.cheias + ' cheias): ' + JSON.stringify(rJogo3) + ' (meta: média < 16,7 ms) · lendas no fim ' + jogo3.lendas);
console.log('Cap. 4 · menu:      ' + JSON.stringify(rMenu4) + ' (meta: nenhum > 20 ms)');
console.log('Cap. 4 · fase 9 (45 s, ' + jogo49.choveu + ' chuvas): ' + JSON.stringify(rJogo49) + ' (meta: média < 16,7 ms) · lendas no fim ' + jogo49.lendas);
console.log('Cap. 4 · fase 10 (45 s, Coronel): ' + JSON.stringify(rJogo410) + ' (meta: média < 16,7 ms) · lendas no fim ' + jogo410.lendas + ' · ' + jogo410.status);
console.log('cada abertura (ms): ' + abrir.map((x) => x.toFixed(0)).join(' '));
const lentos = soMenu.map((r, i) => [i, r.ms]).filter((x) => x[1] > 20);
if (lentos.length) console.log('quadros do menu acima de 20 ms (posição: ms): ' + lentos.map((x) => x[0] + ' ' + soMenu[x[0]].etapa + ': ' + x[1].toFixed(1) + ' [lógica ' + soMenu[x[0]].logica + ', desenho ' + soMenu[x[0]].desenho + ', sprites novos ' + soMenu[x[0]].novos + ', camadas ' + (soMenu[x[0]].enche - (soMenu[x[0] - 2] || soMenu[x[0]]).enche) + ', heap ' + (((soMenu[x[0]].heap - (soMenu[x[0] - 1] || soMenu[x[0]]).heap) / 1e6).toFixed(2)) + ' MB]').join(', '));
if (erros.length) console.log('erros no console:', erros.slice(0, 5));
const falhou = rMenu.pior > 20 || rJogo.media > 16.7 || rMenu3.pior > 20 || rJogo3.media >= 16.7 || rMenu4.pior > 20 || rJogo49.media >= 16.7 || rJogo410.media >= 16.7 || piorAbrir >= 100 || erros.length > 0;
console.log(falhou ? 'FALHOU' : 'PASSOU');
process.exit(falhou ? 1 : 0);
