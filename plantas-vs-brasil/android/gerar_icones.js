'use strict';
// Desenha o ícone do app com a arte do jogo (PVB.desenharIcone) e salva em android/res/mipmap-*.
// Uso: node android/gerar_icones.js   (precisa do Playwright com Chromium)
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright');
const TAMANHOS = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, '..', 'index.html'));
  await p.waitForFunction(() => window.PVB && PVB.desenharIcone);
  for (const [dens, tam] of Object.entries(TAMANHOS)) {
    const dados = await p.evaluate((t) => {
      const c = document.createElement('canvas'); c.width = t; c.height = t;
      PVB.desenharIcone(c);
      return c.toDataURL('image/png').split(',')[1];
    }, tam);
    const dir = path.join(__dirname, 'res', 'mipmap-' + dens);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'ic_launcher.png'), Buffer.from(dados, 'base64'));
  }
  const grande = await p.evaluate(() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    PVB.desenharIcone(c); return c.toDataURL('image/png').split(',')[1];
  });
  fs.writeFileSync(path.join(__dirname, 'icone-512.png'), Buffer.from(grande, 'base64'));
  await b.close();
  console.log('ícones gerados');
})();
