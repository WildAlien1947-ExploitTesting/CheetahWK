const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 900, minHeight: 600,
    backgroundColor: '#0e0f13', title: 'CheetahWK',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  win.loadFile('index.html');
}

// AI Director requests go through the main process so local models (Ollama, LM Studio) avoid CORS limits.
ipcMain.handle('fetch', async (_e, url, opts) => {
  const r = await fetch(url, opts);
  return { ok: r.ok, status: r.status, text: await r.text() };
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
