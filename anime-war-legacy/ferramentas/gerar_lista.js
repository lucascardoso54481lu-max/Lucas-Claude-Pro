'use strict';
// Junta todas as pastas de www/personagens/<id>/personagem.json em www/js/lista_personagens.js.
// Para adicionar um personagem: crie a pasta com o personagem.json (e, se quiser, o spritesheet PNG)
// e rode:  node anime-war-legacy/ferramentas/gerar_lista.js   (o build do APK já roda sozinho).
const fs = require('node:fs');
const path = require('node:path');
const PASTA = path.join(__dirname, '..', 'www', 'personagens');
const lista = [];
for (const nome of fs.readdirSync(PASTA).sort()) {
  const arq = path.join(PASTA, nome, 'personagem.json');
  if (!fs.existsSync(arq)) continue;
  let d;
  try { d = JSON.parse(fs.readFileSync(arq, 'utf8')); } catch (e) { console.error('JSON com erro:', arq, e.message); process.exit(1); }
  if (!d.id) d.id = nome;
  d.pasta = 'personagens/' + nome + '/';
  lista.push(d);
}
const saida = path.join(__dirname, '..', 'www', 'js', 'lista_personagens.js');
fs.writeFileSync(saida, '// GERADO por ferramentas/gerar_lista.js — não edite; edite os personagem.json.\n' +
  'window.AWL = window.AWL || {};\nAWL.LISTA_PERSONAGENS = ' + JSON.stringify(lista) + ';\n');
console.log(lista.length + ' personagens em js/lista_personagens.js');

// histórico de atualizações: www/updates.json → www/js/updates.js (para adicionar uma update, edite o updates.json)
const upd = path.join(__dirname, '..', 'www', 'updates.json');
let ups;
try { ups = JSON.parse(fs.readFileSync(upd, 'utf8')); } catch (e) { console.error('updates.json com erro:', e.message); process.exit(1); }
fs.writeFileSync(path.join(__dirname, '..', 'www', 'js', 'updates.js'), '// GERADO por ferramentas/gerar_lista.js — não edite; edite o www/updates.json.\n' +
  'window.AWL = window.AWL || {};\nAWL.UPDATES = ' + JSON.stringify(ups) + ';\n');
console.log(ups.length + ' atualizações em js/updates.js');
