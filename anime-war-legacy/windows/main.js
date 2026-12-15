const { app, BrowserWindow, Menu } = require('electron');
Menu.setApplicationMenu(null);
app.whenReady().then(() => {
  const w = new BrowserWindow({ width: 1280, height: 720, backgroundColor: '#000000', title: 'Anime War Legacy', autoHideMenuBar: true, webPreferences: { contextIsolation: true } });
  w.loadFile('www/index.html');
  w.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') w.setFullScreen(!w.isFullScreen()); });
});
app.on('window-all-closed', () => app.quit());
