'use strict';
// Junta src/pagina.html + src/logica.js + src/jogo.js num único index.html autocontido.
const fs = require('node:fs');
const path = require('node:path');
const ler = (f) => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
const html = ler('pagina.html')
  .replace('<!--LOGICA-->', () => '<script id="logica">\n' + ler('logica.js') + '</script>')
  .replace('<!--FALAS-->', () => '<script id="falas">\n' + ler('falas.js') + '</script>')
  .replace('<!--JOGO-->', () => '<script id="jogo">\n' + ler('jogo.js') + '</script>');
fs.writeFileSync(path.join(__dirname, 'index.html'), html);
console.log('index.html gerado (' + Math.round(html.length / 1024) + ' KB)');
