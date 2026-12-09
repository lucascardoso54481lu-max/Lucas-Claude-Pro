// Plantas vs Brasil para Windows: aplicativo próprio (Electron), sem navegador nenhum.
// O jogo roda numa janela do próprio programa, com o motor dentro dele.
//  - jogo://plantas/ serve os arquivos do jogo que vêm junto (www/);
//  - o progresso fica no programa e tem uma cópia em %APPDATA%\PlantasVsBrasil\progresso.json,
//    que volta sozinha se o save da janela sumir (atualizar nunca perde o progresso);
//  - ao abrir, procura versão nova no GitHub e oferece no jogo baixar e instalar.
'use strict';
const { app, BrowserWindow, protocol, net, ipcMain, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { spawn } = require('child_process');
const { pathToFileURL } = require('url');

const VERSAO = require('./versao.json'); // { versionCode, versionName }, posto pelo build
const URL_VERSAO = process.env.PVB_URL_VERSAO ||
  'https://raw.githubusercontent.com/lucascardoso54481lu-max/Lucas-Claude-Pro/claude/vigilant-ride-3g451c/plantas-vs-brasil/android/versao.json';
const URL_INSTALADOR = process.env.PVB_URL_INSTALADOR ||
  'https://github.com/lucascardoso54481lu-max/Lucas-Claude-Pro/raw/claude/vigilant-ride-3g451c/plantas-vs-brasil/releases/PlantasVsBrasil_Instalador_%s.exe';

const WWW = path.join(__dirname, 'www');
// tudo do jogo numa pasta só: %APPDATA%\PlantasVsBrasil (o desinstalador sabe dela)
const DADOS = process.env.PVB_PASTA_DADOS || path.join(app.getPath('appData'), 'PlantasVsBrasil');
app.setPath('userData', path.join(DADOS, 'app'));
app.setAppUserModelId('com.lucas.plantasvsbrasil');

protocol.registerSchemesAsPrivileged([
  { scheme: 'jogo', privileges: { standard: true, secure: true, supportFetchAPI: true } }
]);

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!janela) return;
    if (janela.isMinimized()) janela.restore();
    janela.focus();
  });
  app.whenReady().then(iniciar);
  app.on('window-all-closed', () => app.quit());
}

let janela = null;

function iniciar() {
  protocol.handle('jogo', (req) => {
    const u = new URL(req.url);
    let p = decodeURIComponent(u.pathname);
    if (p === '/' || p === '') p = '/index.html';
    const arq = path.normalize(path.join(WWW, p));
    if (!arq.startsWith(WWW + path.sep)) return new Response('não', { status: 404 });
    return net.fetch(pathToFileURL(arq).toString());
  });
  Menu.setApplicationMenu(null);
  janela = new BrowserWindow({
    width: 1280, height: 720, minWidth: 800, minHeight: 450,
    show: false, backgroundColor: '#1b2a12', title: 'Plantas vs Brasil',
    icon: path.join(__dirname, 'icone.ico'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, sandbox: true, nodeIntegration: false,
      autoplayPolicy: 'no-user-gesture-required',
      backgroundThrottling: false, spellcheck: false
    }
  });
  janela.maximize();
  janela.once('ready-to-show', () => janela.show());
  // F11 ou Alt+Enter: tela cheia
  janela.webContents.on('before-input-event', (ev, ent) => {
    if (ent.type !== 'keyDown') return;
    if (ent.key === 'F11' || (ent.key === 'Enter' && ent.alt)) { janela.setFullScreen(!janela.isFullScreen()); ev.preventDefault(); }
  });
  // o jogo nunca sai da própria página; links de fora abrem no navegador do sistema
  janela.webContents.on('will-navigate', (ev, url) => { if (!url.startsWith('jogo://')) ev.preventDefault(); });
  janela.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  janela.on('closed', () => { janela = null; });
  janela.loadURL('jogo://plantas/index.html');
  procurarAtualizacao();
}

/* ---------------- cópia do progresso ---------------- */
const ARQ_SAVE = path.join(DADOS, 'progresso.json');
const ARQ_ANTERIOR = path.join(DADOS, 'progresso.anterior.json');

function lerJson(arq) {
  try { const c = JSON.parse(fs.readFileSync(arq, 'utf8')); return c && typeof c.dados === 'string' ? c : null; } catch (e) { return null; }
}
ipcMain.on('save:ler', (ev) => {
  ev.returnValue = lerJson(ARQ_SAVE) || lerJson(ARQ_ANTERIOR) || saveDoPerfilAntigo();
});
ipcMain.on('save:gravar', (ev, c) => {
  try {
    if (!c || typeof c.dados !== 'string' || c.dados.length > 256 * 1024 || !(Number(c.salvoEm) > 0)) return;
    const obj = JSON.parse(c.dados);
    if (!obj || typeof obj !== 'object') return;
    fs.mkdirSync(DADOS, { recursive: true });
    const tmp = ARQ_SAVE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify({ salvoEm: Number(c.salvoEm), dados: c.dados, versao: VERSAO.versionName }, null, 2));
    if (fs.existsSync(ARQ_SAVE)) fs.renameSync(ARQ_SAVE, ARQ_ANTERIOR); // a gravação de antes fica de segurança
    fs.renameSync(tmp, ARQ_SAVE);
  } catch (e) { /* sem disco: o save da janela continua valendo */ }
});

// quem jogou nas versões que abriam pela janela do Edge: o save ficou no perfil daquela janela
// (%LOCALAPPDATA%\PlantasVsBrasil\perfil). Procura o último progresso gravado lá, uma vez.
function saveDoPerfilAntigo() {
  try {
    const pasta = path.join(process.env.LOCALAPPDATA || '', 'PlantasVsBrasil', 'perfil', 'Default', 'Local Storage', 'leveldb');
    const arqs = fs.readdirSync(pasta).filter((n) => /\.(log|ldb)$/.test(n))
      .map((n) => path.join(pasta, n)).sort((a, b) => fs.statSync(a).mtimeMs - fs.statSync(b).mtimeMs);
    let achado = null;
    for (const a of arqs) {
      const s = fs.readFileSync(a).toString('latin1').replace(/\u0000/g, '');
      let i = 0;
      while ((i = s.indexOf('plantas-vs-brasil:progresso', i)) >= 0) {
        const chave = i, ini = s.indexOf('{', i);
        i += 27;
        if (ini < 0 || ini - chave > 60) continue;
        let fundo = 0, fim = -1;
        for (let k = ini; k < s.length && k < ini + 8192; k++) {
          if (s[k] === '{') fundo++;
          else if (s[k] === '}' && --fundo === 0) { fim = k; break; }
        }
        if (fim < 0) continue;
        try { const d = s.slice(ini, fim + 1); const o = JSON.parse(d); if (o && typeof o === 'object') achado = d; } catch (e) { /* pedaço comprimido */ }
      }
    }
    // salvoEm 1: mais velho que qualquer save novo, só entra se a janela estiver sem save
    return achado ? { salvoEm: 1, dados: achado } : null;
  } catch (e) { return null; }
}

/* ---------------- atualização ---------------- */
let atualiza = { estado: 'verificando' }, atualizando = false;

async function procurarAtualizacao() {
  const meu = Number(VERSAO.versionCode) || 0;
  if (!meu || process.env.PVB_SEM_ATUALIZACAO) { atualiza = { estado: 'nada' }; return; }
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 8000);
    const r = await net.fetch(URL_VERSAO, { signal: ctl.signal, cache: 'no-store' });
    clearTimeout(t);
    const v = await r.json();
    const nome = String(v.versionName || '');
    if (r.ok && Number(v.versionCode) > meu && /^[0-9.]{1,16}$/.test(nome)) atualiza = { estado: 'disponivel', versao: nome };
    else atualiza = { estado: 'nada' };
  } catch (e) { atualiza = { estado: 'nada' }; }
}
ipcMain.handle('atualizacao:estado', () => ({ estado: atualiza.estado, versao: atualiza.versao, atual: VERSAO.versionName }));
ipcMain.handle('atualizacao:instalar', async () => {
  if (atualiza.estado !== 'disponivel' || atualizando) return { erro: 'Nenhuma atualização para instalar agora.' };
  atualizando = true;
  try {
    const r = await net.fetch(URL_INSTALADOR.replace('%s', atualiza.versao), { cache: 'no-store' });
    if (!r.ok) throw new Error('servidor respondeu ' + r.status);
    const b = Buffer.from(await r.arrayBuffer());
    if (b.length < 200 * 1024 || b[0] !== 0x4d || b[1] !== 0x5a) throw new Error('arquivo baixado não é o instalador');
    const destino = path.join(os.tmpdir(), 'PlantasVsBrasil_Instalador_' + atualiza.versao + '.exe');
    fs.writeFileSync(destino, b);
    setTimeout(() => {
      if (process.env.PVB_TESTE_ATUALIZAR) { fs.writeFileSync(destino + '.rodou', 'ok'); return; }
      // o instalador roda sozinho (/S), troca o programa e abre o jogo de novo (/ABRIR)
      spawn(destino, ['/S', '/ABRIR'], { detached: true, stdio: 'ignore' }).unref();
      app.quit();
    }, 600);
    return { ok: true };
  } catch (e) {
    atualizando = false;
    return { erro: 'Não consegui baixar a atualização (' + e.message + '). Tente de novo mais tarde.' };
  }
});
