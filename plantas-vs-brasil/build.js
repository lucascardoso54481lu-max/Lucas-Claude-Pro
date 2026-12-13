'use strict';
// Junta src/pagina.html + src/logic.js + src/falas.js + src/jogo.js num único index.html autocontido.
const fs = require('node:fs');
const path = require('node:path');
const ler = (f) => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
// a versão mostrada na tela de título vem de android/versao.json
const versao = JSON.parse(fs.readFileSync(path.join(__dirname, 'android', 'versao.json'), 'utf8')).versionName;
const html = ler('pagina.html')
  .replace('<!--LOGICA-->', () => '<script id="logica">\n' + ler('logic.js') + '</script>')
  .replace('<!--FALAS-->', () => '<script id="falas">\n' + ler('falas.js') + '</script>')
  // arte nova: ferramentas do desenho à mão e os personagens redesenhados
  .replace('<!--ARTE-->', () => '<script id="arte">\n' + ler('arte.js') + ler('personagens.js') + '</script>')
  .replace('<!--JOGO-->', () => '<script id="jogo">\n' + ler('jogo.js').replace('__VERSAO__', versao).replace('  /*NOITE*/\n', () => ler('som.js') + ler('noite.js') + ler('rio.js') + ler('floresta.js') + ler('lendas.js') + ler('amazonia.js') + ler('menu.js').replace('__VERSAO__', versao) + ler('loja.js')) + '</script>');
fs.writeFileSync(path.join(__dirname, 'index.html'), html);
console.log('index.html gerado (' + Math.round(html.length / 1024) + ' KB)');
