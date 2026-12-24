// Marcha para computador: a página do editor numa janela própria, a abrir e guardar ficheiros .fpl do disco.
const { app, BrowserWindow, Menu, dialog, ipcMain, net, protocol, shell } = require('electron');
const { readFile, rename, writeFile } = require('node:fs/promises'), path = require('node:path'), { pathToFileURL } = require('node:url');

const DOCS = path.join(__dirname, '../docs'), FILTRO = [{ name: 'Projetos de horários (.fpl)', extensions: ['fpl'] }, { name: 'Todos os ficheiros', extensions: ['*'] }];
let janela = null, pronta = false, sujo = false, nome = '', podeFechar = false;
const porAbrir = [];

// endereço próprio (marcha://app/...) em vez de file://, para a página ter armazenamento e poder ler o exemplo
protocol.registerSchemesAsPrivileged([{ scheme: 'marcha', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);

const leFicheiro = async caminho => ({ caminho, nome: path.basename(caminho), bytes: await readFile(caminho) });
async function abreCaminho(caminho) {
  if (!pronta) return void porAbrir.push(caminho);
  try { janela.webContents.send('abrir', await leFicheiro(caminho)); if (janela.isMinimized()) janela.restore(); janela.focus(); }
  catch (e) { dialog.showErrorBox('Não consegui abrir o ficheiro', `${caminho}\n${e.message}`); }
}
const dosArgumentos = argv => argv.slice(1).find(a => /\.fpl$/i.test(a));

ipcMain.handle('abre', async () => { const r = await dialog.showOpenDialog(janela, { filters: FILTRO, properties: ['openFile'] }); return r.canceled ? null : leFicheiro(r.filePaths[0]); });
ipcMain.handle('guarda', async (_, o) => {
  let caminho = o.caminho;
  if (!caminho) { const r = await dialog.showSaveDialog(janela, { defaultPath: path.join(app.getPath('documents'), o.nome), filters: FILTRO }); if (r.canceled) { podeFechar = false; return null; } caminho = r.filePath; }
  if (!/\.fpl$/i.test(caminho)) caminho += '.fpl';
  const novo = caminho + '.novo'; await writeFile(novo, o.texto, 'utf8'); await rename(novo, caminho); // se faltar a luz a meio, o ficheiro antigo fica inteiro
  return { caminho, nome: path.basename(caminho) };
});
ipcMain.on('estado', (_, e) => { sujo = !!e.porGuardar; nome = String(e.nome); janela?.setDocumentEdited(sujo); if (podeFechar && !sujo) janela.close(); });
ipcMain.on('pronto', () => { pronta = true; porAbrir.splice(0).forEach(abreCaminho); });

function menu() {
  const m = (label, accelerator, acao) => ({ label, accelerator, click: () => janela?.webContents.send('menu', acao) }), mac = process.platform === 'darwin';
  return Menu.buildFromTemplate([
    ...(mac ? [{ role: 'appMenu' }] : []),
    { label: 'Ficheiro', submenu: [m('Novo projeto', 'CmdOrCtrl+N', 'novo'), m('Abrir…', 'CmdOrCtrl+O', 'abrir'), { type: 'separator' }, m('Guardar', 'CmdOrCtrl+S', 'guardar'), m('Guardar como…', 'CmdOrCtrl+Shift+S', 'guardarComo'), { type: 'separator' }, { role: mac ? 'close' : 'quit', label: mac ? 'Fechar' : 'Sair' }] },
    { label: 'Editar', submenu: [{ label: 'Anular', click: () => janela?.webContents.send('menu', 'desfaz') }, { label: 'Refazer', click: () => janela?.webContents.send('menu', 'refaz') }, { type: 'separator' }, { role: 'cut', label: 'Cortar' }, { role: 'copy', label: 'Copiar' }, { role: 'paste', label: 'Colar' }] },
    { label: 'Ver', submenu: [{ role: 'zoomIn', label: 'Aumentar letra' }, { role: 'zoomOut', label: 'Diminuir letra' }, { role: 'resetZoom', label: 'Tamanho normal' }, { type: 'separator' }, { role: 'togglefullscreen', label: 'Ecrã inteiro' }] },
    { label: 'Ajuda', submenu: [{ label: 'Documentação', click: () => cria('documentacao.html') }, { label: 'Tutoriais', click: () => cria('tutoriais.html') }] },
  ]);
}

function cria(pagina) {
  const j = new BrowserWindow({ width: 1360, height: 860, minWidth: 480, minHeight: 420, backgroundColor: '#11171A', icon: path.join(__dirname, 'icon.png'), webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true } });
  j.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  j.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('marcha://app/')) { e.preventDefault(); if (/^https:/.test(url)) shell.openExternal(url); } });
  j.loadURL('marcha://app/' + pagina); return j;
}
function abreEditor() {
  pronta = podeFechar = false; janela = cria('editor/index.html');
  janela.on('close', e => {
    if (!sujo) return; e.preventDefault(); podeFechar = false;
    const r = dialog.showMessageBoxSync(janela, { type: 'warning', message: `Guardar as alterações em «${nome}»?`, buttons: ['Guardar', 'Não guardar', 'Cancelar'], defaultId: 0, cancelId: 2 });
    if (r === 0) { podeFechar = true; janela.webContents.send('menu', 'guardar'); } else if (r === 1) { sujo = false; janela.close(); }
  });
  janela.on('closed', () => { janela = null; pronta = false; });
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', (_, argv) => { const f = dosArgumentos(argv); if (f) abreCaminho(path.resolve(f)); else if (janela) { if (janela.isMinimized()) janela.restore(); janela.focus(); } });
  app.on('open-file', (e, caminho) => { e.preventDefault(); if (!janela && app.isReady()) abreEditor(); abreCaminho(caminho); });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    protocol.handle('marcha', pedido => { const f = path.normalize(path.join(DOCS, decodeURIComponent(new URL(pedido.url).pathname))); return f.startsWith(DOCS + path.sep) ? net.fetch(pathToFileURL(f).href) : new Response('', { status: 404 }); });
    Menu.setApplicationMenu(menu()); const f = dosArgumentos(process.argv); if (f) porAbrir.push(path.resolve(f)); abreEditor();
  });
}
