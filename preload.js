const { contextBridge, ipcRenderer } = require('electron');

// 只暴露最小能力给渲染层，保持 contextIsolation
contextBridge.exposeInMainWorld('chatShell', {
  getModels: () => ipcRenderer.invoke('shell:get-models'),
  switchModel: (id) => ipcRenderer.send('shell:switch-model', id),
  reloadModel: () => ipcRenderer.send('shell:reload-model'),
});
