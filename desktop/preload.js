// O que a página pode pedir à aplicação de computador.
const { contextBridge, ipcRenderer, webUtils } = require('electron');
contextBridge.exposeInMainWorld('marchaPC', {
  abre: () => ipcRenderer.invoke('abre'),
  guarda: o => ipcRenderer.invoke('guarda', o),
  vigia: true,
  escolheLigado: o => ipcRenderer.invoke('escolheLigado', o),
  leLigado: o => ipcRenderer.invoke('leLigado', o),
  escreveLigado: o => ipcRenderer.invoke('escreveLigado', o),
  guardaOutro: o => ipcRenderer.invoke('guardaOutro', o),
  pdf: o => ipcRenderer.invoke('pdf', o),
  pasta: () => ipcRenderer.invoke('pasta'),
  copia: o => ipcRenderer.invoke('copia', o),
  doc: p => ipcRenderer.send('doc', p),
  menu: m => ipcRenderer.send('menu', m),
  caminhoDe: ficheiro => webUtils.getPathForFile(ficheiro) || null,
  estado: e => ipcRenderer.send('estado', e),
  windows: process.platform === 'win32',
  atualiza: o => ipcRenderer.invoke('atualiza', o),
  aoAtualizar: f => { ipcRenderer.removeAllListeners('atualiza').on('atualiza', (_, e, x) => f(e, x)); },
  pronto: () => ipcRenderer.send('pronto'),
  aoAbrir: f => { ipcRenderer.on('abrir', (_, r) => f(r)); },
  aoMenu: f => { ipcRenderer.on('menu', (_, acao) => f(acao)); },
});
