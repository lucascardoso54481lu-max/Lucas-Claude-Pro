'use strict';
// Desenha o ícone do app (AWL.desenharIcone) e salva em android/res/mipmap-*.
// Uso: node anime-war-legacy/android/gerar_icones.js   (precisa do Playwright com Chromium)
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright');
const TAMANHOS = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192, grande: 512 };
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, '..', 'www', 'index.html'));
  await p.waitForFunction(() => window.AWL && AWL.desenharIcone);
  for (const [dens, tam] of Object.entries(TAMANHOS)) {
    const dados = await p.evaluate((t) => {
      const c = document.createElement('canvas'); c.width = t; c.height = t;
      AWL.desenharIcone(c); return c.toDataURL('image/png').split(',')[1];
    }, tam);
    const arq = dens === 'grande' ? path.join(__dirname, 'icone-512.png') : path.join(__dirname, 'res', 'mipmap-' + dens, 'ic_launcher.png');
    fs.mkdirSync(path.dirname(arq), { recursive: true });
    fs.writeFileSync(arq, Buffer.from(dados, 'base64'));
  }
  await b.close();
  console.log('ícones gerados');
})();
