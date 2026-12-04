const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path'), fs = require('fs'), os = require('os');
const { spawn } = require('child_process');
let ffmpeg = require('ffmpeg-static');
if (ffmpeg) ffmpeg = ffmpeg.replace('app.asar', 'app.asar.unpacked'); // binary lives outside the asar when packaged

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

// Converts the recorded WebM to an H.264 MP4 with FFmpeg.
ipcMain.handle('export-mp4', async (e, buf) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  const { canceled, filePath } = await dialog.showSaveDialog(win, {
    defaultPath: 'cheetahwk.mp4', filters: [{ name: 'MP4 video', extensions: ['mp4'] }]
  });
  if (canceled || !filePath) return { canceled: true };
  const tmp = path.join(os.tmpdir(), 'cheetahwk-' + Date.now() + '.webm');
  fs.writeFileSync(tmp, Buffer.from(buf));
  return new Promise(resolve => {
    const args = ['-y', '-i', tmp, '-vf', 'fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', filePath];
    const p = spawn(ffmpeg, args);
    let err = '';
    p.stderr.on('data', d => (err += d));
    p.on('error', x => { fs.rm(tmp, () => {}); resolve({ ok: false, error: x.message }); });
    p.on('close', c => {
      fs.rm(tmp, () => {});
      resolve(c === 0 ? { ok: true, path: filePath } : { ok: false, error: err.trim().split('\n').slice(-3).join(' ') });
    });
  });
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
