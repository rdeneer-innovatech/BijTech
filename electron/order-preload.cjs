const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('techkesOrder', { progress: event => ipcRenderer.send('order-progress', event) });
