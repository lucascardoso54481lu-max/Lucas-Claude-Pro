'use strict';
// Junta a página experimental num único arquivo: experimental/arte-nova.html
// (fontes dentro do arquivo, funciona offline e não mexe no jogo original).
const fs = require('node:fs');
const path = require('node:path');
const aqui = (...p) => path.join(__dirname, ...p);
// arte.js e personagens.js agora moram em src/ (são do jogo); o resto é só da amostra
const onde = (f) => (['arte.js', 'personagens.js'].includes(f) ? path.join(__dirname, '..', 'src', f) : aqui('src', f));
const ler = (f) => fs.readFileSync(onde(f), 'utf8');
const fonte = (f) => fs.readFileSync(aqui('fontes', f)).toString('base64');
const scripts = ['arte.js', 'personagens.js', 'cenario.js', 'interface.js', 'demo.js']
  .filter((f) => fs.existsSync(onde(f)))
  .map((f) => '<script>\n' + ler(f) + '</script>').join('\n');
const html = ler('pagina.html')
  .replace('/*FONTES*/', () =>
    "@font-face{font-family:Chewy;src:url(data:font/woff2;base64," + fonte('chewy.woff2') + ") format('woff2');font-display:block}\n" +
    "@font-face{font-family:'Patrick Hand';src:url(data:font/woff2;base64," + fonte('patrick-hand.woff2') + ") format('woff2');font-display:block}")
  .replace('<!--SCRIPTS-->', () => scripts);
fs.writeFileSync(aqui('arte-nova.html'), html);
console.log('experimental/arte-nova.html gerado (' + Math.round(html.length / 1024) + ' KB)');
