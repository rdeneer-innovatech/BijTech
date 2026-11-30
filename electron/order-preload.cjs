const { contextBridge, ipcRenderer } = require('electron');
// Prompt: create a mailto, ask to copy the HTML report, and open it in the default browser.
// Reason: send confirmed cart data to the app so it can create the separate report.
contextBridge.exposeInMainWorld('techkesOrder', { progress: event => ipcRenderer.send('order-progress', event),
  report: data => ipcRenderer.invoke('order-report', data) });
