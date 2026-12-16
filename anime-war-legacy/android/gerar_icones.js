'use strict';
// Desenha o ícone do app com o tema da última update e salva em android/icone-512.png e res/mipmap-*.
// (o instalador do Windows usa o icone-512.png). Uso: node anime-war-legacy/android/gerar_icones.js
// Tema atual: 2.6 "Um Mundo Bizarro" (Jotaro ascendido com o Stand, ゴゴゴ).
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright');
const TAMANHOS = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192, grande: 512 };
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, '..', 'www', 'index.html'));
  await p.waitForFunction(() => window.AWL && AWL.sprites && AWL.personagens);
  await p.waitForTimeout(500);
  await p.evaluate(async () => {
    await document.fonts.load('26px "Press Start 2P"');
    const S=512,cv=document.createElement('canvas');cv.width=S;cv.height=S;const c=cv.getContext('2d');
 // fundo: roxo bizarro com brilho dourado
 let g=c.createRadialGradient(256,230,20,256,256,380);g.addColorStop(0,'#ffcf4a');g.addColorStop(0.35,'#c2408f');g.addColorStop(0.75,'#3a1660');g.addColorStop(1,'#140a26');c.fillStyle=g;c.fillRect(0,0,S,S);
 // raios
 c.save();c.translate(256,240);for(let i=0;i<16;i++){c.rotate(Math.PI/8);c.fillStyle=i%2?'rgba(255,230,120,.10)':'rgba(255,255,255,.04)';c.beginPath();c.moveTo(0,0);c.lineTo(-40,-420);c.lineTo(40,-420);c.fill();}c.restore();
 // ゴゴゴ
 c.font='bold 64px sans-serif';c.textAlign='center';c.lineWidth=8;c.strokeStyle='#1a0830';
 for(const [x,y,r] of [[70,110,-.25],[110,190,-.15],[440,120,.25],[410,205,.15]]){c.save();c.translate(x,y);c.rotate(r);c.strokeText('ゴ',0,0);c.fillStyle='#e04bd0';c.fillText('ゴ',0,0);c.restore();}
 // personagem
 c.imageSmoothingEnabled=false;const base=AWL.personagens.porId('jotaro');const d={...base,id:'jotaro_evo'};
 c.save();c.translate(280-22*9,446-60*9);c.scale(9,9);AWL.sprites.desenhar(c,d,'parado',0,22,60,1);c.restore();
 // faixa com o nome
 c.fillStyle='#14091f';c.fillRect(0,440,S,72);c.fillStyle='#ffcf4a';c.fillRect(0,440,S,6);
 c.font='26px "Press Start 2P"';c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=6;c.strokeText('AWL',256,494);c.fillText('AWL',256,494);
 window._icone = cv;
  });
  for (const [dens, tam] of Object.entries(TAMANHOS)) {
    const dados = await p.evaluate((t) => {
      const c = document.createElement('canvas'); c.width = t; c.height = t;
      const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(window._icone, 0, 0, t, t);
      return c.toDataURL('image/png').split(',')[1];
    }, tam);
    const arq = dens === 'grande' ? path.join(__dirname, 'icone-512.png') : path.join(__dirname, 'res', 'mipmap-' + dens, 'ic_launcher.png');
    fs.mkdirSync(path.dirname(arq), { recursive: true });
    fs.writeFileSync(arq, Buffer.from(dados, 'base64'));
  }
  await b.close();
  console.log('ícones gerados');
})();
