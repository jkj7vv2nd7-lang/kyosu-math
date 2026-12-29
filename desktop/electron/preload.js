const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('kyosuDesktop', {
  exportProgress: (name, text) => ipcRenderer.invoke('kd:export-progress', name, text),
  importProgress: () => ipcRenderer.invoke('kd:import-progress'),
  savePdf: () => ipcRenderer.invoke('kd:save-pdf'),
});
