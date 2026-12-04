const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('cheetah', {
  fetch: async (url, opts) => {
    const r = await ipcRenderer.invoke('fetch', url, opts);
    return { ok: r.ok, status: r.status, json: async () => JSON.parse(r.text), text: async () => r.text };
  },
  exportMp4: buf => ipcRenderer.invoke('export-mp4', buf)
});
