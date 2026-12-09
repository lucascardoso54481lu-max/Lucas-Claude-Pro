// Põe o ícone do jogo e os dados da versão no PlantasVsBrasil.exe (sem precisar de Windows).
// Uso: node marcar_exe.mjs <exe> <ico> <versão>
import fs from 'node:fs';
import * as ResEdit from 'resedit';
import * as PE from 'pe-library';

const [exePath, icoPath, versao] = process.argv.slice(2);
const exe = PE.NtExecutable.from(fs.readFileSync(exePath), { ignoreCert: true });
const res = PE.NtExecutableResource.from(exe);
const ico = ResEdit.Data.IconFile.from(fs.readFileSync(icoPath));
const grupos = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
const id = grupos.length ? grupos[0].id : 1, lang = grupos.length ? grupos[0].lang : 1033;
ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, id, lang, ico.icons.map((i) => i.data));
const p = (versao.split('.').map(Number).concat([0, 0, 0, 0])).slice(0, 4);
let vi = ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0];
if (!vi) vi = ResEdit.Resource.VersionInfo.createEmpty();
const langs = vi.getAllLanguagesForStringValues();
const alvo = langs.length ? langs[0] : { lang: 1033, codepage: 1200 };
vi.setStringValues(alvo, {
  ProductName: 'Plantas vs Brasil', FileDescription: 'Plantas vs Brasil', CompanyName: 'lukixinin',
  LegalCopyright: 'lukixinin', OriginalFilename: 'PlantasVsBrasil.exe', InternalName: 'PlantasVsBrasil',
  ProductVersion: versao, FileVersion: versao
});
vi.setFileVersion(p[0], p[1], p[2], p[3], alvo.lang);
vi.setProductVersion(p[0], p[1], p[2], p[3], alvo.lang);
vi.outputToResourceEntries(res.entries);
res.outputResource(exe);
fs.writeFileSync(exePath, Buffer.from(exe.generate()));
console.log('ícone e versão ' + versao + ' no ' + exePath + ' (grupo de ícone ' + id + ')');
