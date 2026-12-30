const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('kyosuDesktop', {
  platform: process.platform,
  exportProgress: (name, text) => ipcRenderer.invoke('kd:export-progress', name, text),
  importProgress: () => ipcRenderer.invoke('kd:import-progress'),
  savePdf: () => ipcRenderer.invoke('kd:save-pdf'),
  ttsSpeak: (text, lang) => ipcRenderer.invoke('kd:tts-speak', text, lang),
  ttsStop: () => ipcRenderer.invoke('kd:tts-stop'),
  onTtsEnded: (cb) => ipcRenderer.on('kd:tts-ended', (_e, payload) => cb(payload || {})),
});
