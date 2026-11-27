const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('techkes', {
  scan: input => ipcRenderer.invoke('scan', input),
  order: () => ipcRenderer.invoke('order'),
  close: () => ipcRenderer.invoke('close'),
  onLog: callback => ipcRenderer.on('scan-log', (_event, text) => callback(text)),
  onOrderLog: callback => ipcRenderer.on('order-log', (_event, text) => callback(text)),
  setScanPanelOpen: open => ipcRenderer.invoke('scan-panel', !!open),
  onProgress: callback => ipcRenderer.on('scan-progress', (_event, update) => callback(update))
});
