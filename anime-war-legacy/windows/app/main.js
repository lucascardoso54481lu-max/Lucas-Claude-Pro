// Anime War Legacy para Windows: aplicativo instalado (Electron), com atualização pelo próprio jogo.
//  - o jogo (www/) vem junto e abre direto do disco, como no .exe portátil antigo;
//  - o progresso fica na MESMA pasta do .exe portátil (%APPDATA%\Anime War Legacy): quem já jogava
//    continua com o save, e ainda tem uma cópia em progresso.json que volta se o da janela sumir;
//  - ao abrir (e a cada 30 min), procura versão nova no GitHub e oferece baixar e instalar;
//  - o jogo continua rodando com a janela minimizada ou atrás de outra (segundo plano).
'use strict';
const { app, BrowserWindow, net, ipcMain, Menu, shell, powerSaveBlocker } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { spawn } = require('child_process');

const VERSAO = require('./versao.json'); // { versionCode, versionName }, posto pelo build
const RAMO = 'https://raw.githubusercontent.com/lucascardoso54481lu-max/Lucas-Claude-Pro/claude/zen-newton-auzvdn/anime-war-legacy/';
const URL_VERSAO = process.env.AWL_URL_VERSAO || RAMO + 'android/versao.json';
const URL_INSTALADOR = process.env.AWL_URL_INSTALADOR ||
  'https://github.com/lucascardoso54481lu-max/Lucas-Claude-Pro/raw/claude/zen-newton-auzvdn/anime-war-legacy/releases/AnimeWarLegacy_Instalador_%s.exe';

const DADOS = process.env.AWL_PASTA_DADOS || path.join(app.getPath('appData'), 'Anime War Legacy');
app.setPath('userData', DADOS);
app.setAppUserModelId('com.lucas.animewarlegacy');
// segundo plano: o Chromium não congela a página escondida/minimizada
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');

let janela = null;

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

function iniciar() {
  Menu.setApplicationMenu(null);
  janela = new BrowserWindow({
    width: 1280, height: 720, minWidth: 800, minHeight: 450,
    show: false, backgroundColor: '#000000', title: 'Anime War Legacy',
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
  janela.webContents.on('before-input-event', (ev, ent) => {
    if (ent.type !== 'keyDown') return;
    if (ent.key === 'F11' || (ent.key === 'Enter' && ent.alt)) { janela.setFullScreen(!janela.isFullScreen()); ev.preventDefault(); }
  });
  janela.webContents.on('will-navigate', (ev, url) => { if (!url.startsWith('file://')) ev.preventDefault(); });
  janela.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  janela.on('closed', () => { janela = null; });
  janela.loadFile(path.join(__dirname, 'www', 'index.html'));
  // o Windows não suspende o processo do jogo enquanto ele roda escondido
  try { powerSaveBlocker.start('prevent-app-suspension'); } catch (e) { /* */ }
  procurarAtualizacao();
  setInterval(procurarAtualizacao, 30 * 60 * 1000);
}

/* ---------------- cópia do progresso ---------------- */
const ARQ_SAVE = path.join(DADOS, 'progresso.json');
const ARQ_ANTERIOR = path.join(DADOS, 'progresso.anterior.json');

function lerJson(arq) {
  try { const c = JSON.parse(fs.readFileSync(arq, 'utf8')); return c && typeof c.dados === 'string' ? c : null; } catch (e) { return null; }
}
ipcMain.on('save:ler', (ev) => { ev.returnValue = lerJson(ARQ_SAVE) || lerJson(ARQ_ANTERIOR); });
ipcMain.on('save:gravar', (ev, c) => {
  try {
    if (!c || typeof c.dados !== 'string' || c.dados.length > 8 * 1024 * 1024 || !(Number(c.salvoEm) > 0)) return;
    const obj = JSON.parse(c.dados);
    if (!obj || typeof obj !== 'object') return;
    fs.mkdirSync(DADOS, { recursive: true });
    const tmp = ARQ_SAVE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify({ salvoEm: Number(c.salvoEm), dados: c.dados, versao: VERSAO.versionName }));
    if (fs.existsSync(ARQ_SAVE)) fs.renameSync(ARQ_SAVE, ARQ_ANTERIOR); // a gravação de antes fica de segurança
    fs.renameSync(tmp, ARQ_SAVE);
  } catch (e) { /* sem disco: o save da janela continua valendo */ }
});

/* ---------------- atualização ---------------- */
let atualiza = { estado: 'verificando' }, atualizando = false;

async function procurarAtualizacao() {
  const meu = Number(VERSAO.versionCode) || 0;
  if (!meu || process.env.AWL_SEM_ATUALIZACAO || atualizando) { if (!atualizando) atualiza = { estado: 'nada' }; return; }
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 8000);
    const r = await net.fetch(URL_VERSAO + '?t=' + Date.now(), { signal: ctl.signal, cache: 'no-store' });
    clearTimeout(t);
    const v = await r.json();
    const nome = String(v.versionName || '');
    if (r.ok && Number(v.versionCode) > meu && /^[0-9.]{1,16}$/.test(nome)) atualiza = { estado: 'disponivel', versao: nome };
    else if (atualiza.estado !== 'disponivel') atualiza = { estado: 'nada' };
  } catch (e) { if (atualiza.estado !== 'disponivel') atualiza = { estado: 'nada' }; }
}
ipcMain.handle('atualizacao:estado', () => ({ estado: atualiza.estado, versao: atualiza.versao, atual: VERSAO.versionName }));
ipcMain.handle('atualizacao:instalar', async (ev) => {
  if (atualiza.estado !== 'disponivel' || atualizando) return { erro: 'Nenhuma atualização para instalar agora.' };
  atualizando = true;
  try {
    const r = await net.fetch(URL_INSTALADOR.replace('%s', atualiza.versao), { cache: 'no-store' });
    if (!r.ok) throw new Error('servidor respondeu ' + r.status);
    const total = Number(r.headers.get('content-length')) || 0;
    const partes = []; let baixado = 0, ultimoAviso = 0;
    const leitor = r.body.getReader();
    for (;;) {
      const { done, value } = await leitor.read();
      if (done) break;
      partes.push(Buffer.from(value)); baixado += value.length;
      if (total && Date.now() - ultimoAviso > 250) {
        ultimoAviso = Date.now();
        try { ev.sender.send('atualizacao:progresso', Math.min(99, Math.floor(baixado * 100 / total))); } catch (e) { /* */ }
      }
    }
    const b = Buffer.concat(partes);
    if (b.length < 200 * 1024 || b[0] !== 0x4d || b[1] !== 0x5a) throw new Error('arquivo baixado não é o instalador');
    const destino = path.join(os.tmpdir(), 'AnimeWarLegacy_Instalador_' + atualiza.versao + '.exe');
    fs.writeFileSync(destino, b);
    setTimeout(() => {
      if (process.env.AWL_TESTE_ATUALIZAR) { fs.writeFileSync(destino + '.rodou', 'ok'); return; }
      // o instalador roda sozinho (/S), troca o programa e abre o jogo de novo (/ABRIR)
      spawn(destino, ['/S', '/ABRIR'], { detached: true, stdio: 'ignore' }).unref();
      app.quit();
    }, 800);
    return { ok: true };
  } catch (e) {
    atualizando = false;
    return { erro: 'Não consegui baixar a atualização (' + e.message + '). Tente de novo mais tarde.' };
  }
});
