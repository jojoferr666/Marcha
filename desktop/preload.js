// O que a página pode pedir à aplicação de computador.
const { contextBridge, ipcRenderer, webUtils } = require('electron');
contextBridge.exposeInMainWorld('marchaPC', {
  abre: () => ipcRenderer.invoke('abre'),
  guarda: o => ipcRenderer.invoke('guarda', o),
  caminhoDe: ficheiro => webUtils.getPathForFile(ficheiro) || null,
  estado: e => ipcRenderer.send('estado', e),
  pronto: () => ipcRenderer.send('pronto'),
  aoAbrir: f => ipcRenderer.on('abrir', (_, r) => f(r)),
  aoMenu: f => ipcRenderer.on('menu', (_, acao) => f(acao)),
});
