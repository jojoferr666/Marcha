// Marcha para computador: a página do editor numa janela própria, a abrir e guardar ficheiros .fpl do disco.
const { app, BrowserWindow, Menu, dialog, ipcMain, net, protocol, session, shell } = require('electron');
const { mkdir, mkdtemp, readdir, readFile, rename, stat, unlink, writeFile } = require('node:fs/promises'), path = require('node:path'), { pathToFileURL } = require('node:url'), { createHash } = require('node:crypto'), { spawn } = require('node:child_process');

const DOCS = path.join(__dirname, '../docs'), FILTRO = [{ name: 'Projetos de horários (.fpl)', extensions: ['fpl'] }, { name: 'Todos os ficheiros', extensions: ['*'] }];
let menuP = null, htmlPdf = ''; // menu mandado pela página; documento a passar para PDF
let janela = null, pronta = false, sujo = false, nome = '', podeFechar = false;
const porAbrir = [];

// endereço próprio (marcha://app/...) em vez de file://, para a página ter armazenamento e poder ler o exemplo
protocol.registerSchemesAsPrivileged([{ scheme: 'marcha', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

const leFicheiro = async caminho => ({ caminho, nome: path.basename(caminho), bytes: await readFile(caminho) });
async function abreCaminho(caminho) {
  if (!pronta) return void porAbrir.push(caminho);
  try { janela.webContents.send('abrir', await leFicheiro(caminho)); if (janela.isMinimized()) janela.restore(); janela.focus(); }
  catch (e) { dialog.showErrorBox('Não consegui abrir o ficheiro', `${caminho}\n${e.message}`); }
}
const dosArgumentos = argv => argv.slice(1).find(a => /\.fpl$/i.test(a));

// A pasta do Marcha, nos Documentos: Projetos/<nome>/<nome>.fpl com as Cópias ao lado, e Extensões/Do Marcha e Extensões/Minhas.
// Não fica na pasta do programa: o instalador apaga-a a cada atualização.
const limpo = t => String(t).replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-').replace(/[. ]+$/, '').trim().slice(0, 80) || 'Sem nome', existe = c => stat(c).then(() => true, () => false), LOCAL = path.join(app.getPath('userData'), 'pasta.json'); let raizM = null;
const raiz = async (...p) => { raizM ??= JSON.parse(await readFile(LOCAL, 'utf8').catch(() => '{}')).raiz || path.join(app.getPath('documents'), 'Marcha'); return path.join(raizM, ...p); }, dentro = (c, r) => path.resolve(c).startsWith(path.resolve(r) + path.sep);
async function grava(caminho, dados) { await mkdir(path.dirname(caminho), { recursive: true }); const novo = caminho + '.novo'; await writeFile(novo, dados, 'utf8'); await rename(novo, caminho); } // se faltar a luz a meio, o ficheiro antigo fica inteiro
ipcMain.handle('pastaM', async (_, o) => {
  if (o?.muda) { const r = await dialog.showOpenDialog(janela, { defaultPath: await raiz(), properties: ['openDirectory', 'createDirectory'] }); if (r.canceled) return null; raizM = path.basename(r.filePaths[0]) === 'Marcha' ? r.filePaths[0] : path.join(r.filePaths[0], 'Marcha'); await grava(LOCAL, JSON.stringify({ raiz: raizM })); }
  if (o?.abre) { await mkdir(await raiz('Projetos'), { recursive: true }); await shell.openPath(await raiz()); } return raiz();
});
ipcMain.handle('projetosM', async () => { const p = await raiz('Projetos'), r = []; for (const d of await readdir(p, { withFileTypes: true }).catch(() => [])) if (d.isDirectory()) for (const f of await readdir(path.join(p, d.name)).catch(() => [])) if (/\.fpl$/i.test(f)) { const c = path.join(p, d.name, f); r.push({ nome: f.replace(/\.fpl$/i, ''), caminho: c, t: (await stat(c)).mtimeMs }); } return r.sort((a, b) => b.t - a.t); });
ipcMain.handle('abreM', async (_, c) => { if (!dentro(c, await raiz('Projetos')) || !/\.fpl$/i.test(c)) return null; return leFicheiro(c); });
// extensões: um ficheiro por título. Devolve as que a pessoa pôs em «Minhas» à mão, para o Marcha as conhecer
ipcMain.handle('extensoesM', async (_, o) => {
  const novas = [], poe = async (pasta, l, tira) => { const p = await raiz('Extensões', pasta), quer = new Map(); await mkdir(p, { recursive: true }); for (const e of l) { let n = limpo(e.nome), i = 2; while (quer.has(`${n}.marcha`.toLowerCase())) n = `${limpo(e.nome)} (${i++})`; quer.set(`${n}.marcha`.toLowerCase(), [`${n}.marcha`, e.texto]); }
    for (const [f, t] of quer.values()) if (await readFile(path.join(p, f), 'utf8').catch(() => null) !== t) await grava(path.join(p, f), t);
    for (const f of await readdir(p)) if (/\.marcha$/i.test(f) && !quer.has(f.toLowerCase())) { if (tira || (o.tiradas ?? []).some(n => `${limpo(n)}.marcha`.toLowerCase() === f.toLowerCase())) await unlink(path.join(p, f)); else novas.push({ nome: f, bytes: await readFile(path.join(p, f)) }); } };
  try { await poe('Do Marcha', o.dadas, true); await poe('Minhas', o.minhas, false); } catch (e) { return { erro: e.message }; } return { novas };
});
ipcMain.handle('abre', async () => { const p = await raiz('Projetos'), r = await dialog.showOpenDialog(janela, { ...(await existe(p) ? { defaultPath: p } : {}), filters: FILTRO, properties: ['openFile'] }); return r.canceled ? null : leFicheiro(r.filePaths[0]); });
ipcMain.handle('guarda', async (_, o) => {
  let caminho = o.caminho;
  if (!caminho && !o.como) { const n = limpo(o.nome.replace(/\.fpl$/i, '')); let k = n, i = 2; while (await existe(await raiz('Projetos', k))) k = `${n} (${i++})`; caminho = await raiz('Projetos', k, `${k}.fpl`); } // cada projeto na sua pasta
  if (!caminho) { const r = await dialog.showSaveDialog(janela, { defaultPath: path.join(app.getPath('documents'), o.nome), filters: FILTRO }); if (r.canceled) { podeFechar = false; return null; } caminho = r.filePath; }
  if (!/\.fpl$/i.test(caminho)) caminho += '.fpl';
  await grava(caminho, o.texto); return { caminho, nome: path.basename(caminho) };
});
// ficheiro ligado: só se lê e escreve nos que a pessoa escolheu numa caixa do sistema (nesta sessão ou noutra: a lista fica guardada)
const LIGADOS = path.join(app.getPath('userData'), 'ligados.json'); let ligados = null;
const podeLigado = async c => { ligados ??= new Set(JSON.parse(await readFile(LIGADOS, 'utf8').catch(() => '[]'))); return ligados.has(c); }, dizErro = e => ({ erro: e.code === 'ENOENT' ? 'o ficheiro já não está lá.' : e.message });
ipcMain.handle('escolheLigado', async (_, o) => {
  const r = o.novo ? await dialog.showSaveDialog(janela, { defaultPath: path.join(app.getPath('documents'), path.basename(o.nome)), filters: FILTRO }) : await dialog.showOpenDialog(janela, { filters: FILTRO, properties: ['openFile'] }); let c = r.canceled ? null : r.filePath ?? r.filePaths[0]; if (!c) return null; if (!/\.fpl$/i.test(c)) c += '.fpl';
  await podeLigado(c); ligados.add(c); await writeFile(LIGADOS, JSON.stringify([...ligados]), 'utf8'); return { nome: path.basename(c), caminho: c, bytes: o.novo ? null : await readFile(c), t: o.novo ? 0 : (await stat(c)).mtimeMs };
});
ipcMain.handle('leLigado', async (_, o) => { if (!await podeLigado(o.caminho)) return { erro: 'volta a ligar o ficheiro.' }; try { const t = (await stat(o.caminho)).mtimeMs; return t === o.visto ? null : { t, bytes: await readFile(o.caminho) }; } catch (e) { return dizErro(e); } });
ipcMain.handle('escreveLigado', async (_, o) => { if (!await podeLigado(o.caminho)) return { erro: 'volta a ligar o ficheiro.' }; try { const novo = o.caminho + '.novo'; await writeFile(novo, o.texto, 'utf8'); await rename(novo, o.caminho); return { t: (await stat(o.caminho)).mtimeMs }; } catch (e) { return dizErro(e); } });
ipcMain.handle('guardaOutro', async (_, o) => { const ext = path.extname(o.nome).slice(1), r = await dialog.showSaveDialog(janela, { defaultPath: path.join(app.getPath('documents'), path.basename(o.nome)), filters: [{ name: ext.toUpperCase(), extensions: [ext] }] }); if (r.canceled) return null; await writeFile(r.filePath, Buffer.from(o.bytes)); return r.filePath; });
ipcMain.handle('pasta', async () => { const r = await dialog.showOpenDialog(janela, { properties: ['openDirectory', 'createDirectory'] }); return r.canceled ? null : r.filePaths[0]; });
// cópias de segurança: um ficheiro por cópia, e apagam-se as mais antigas deste projeto
ipcMain.handle('copia', async (_, o) => {
  const base = String(o.nome).replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-').slice(0, 80) + ' - cópia ', d = new Date(), z = n => String(n).padStart(2, '0'), nome = `${base}${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}h${z(d.getMinutes())}.fpl`;
  try { if (!o.pasta) { if (!o.caminho || !dentro(o.caminho, await raiz('Projetos'))) return false; o.pasta = path.join(path.dirname(o.caminho), 'Cópias'); await mkdir(o.pasta, { recursive: true }); } await writeFile(path.join(o.pasta, nome), o.texto, 'utf8'); const l = (await readdir(o.pasta)).filter(f => f.startsWith(base) && f.endsWith('.fpl')).sort(); for (const f of l.slice(0, Math.max(0, l.length - o.quantas))) await unlink(path.join(o.pasta, f)); return true; } catch { return false; }
});
ipcMain.handle('pdf', async (_, o) => {
  const r = await dialog.showSaveDialog(janela, { defaultPath: path.join(app.getPath('documents'), path.basename(o.nome)), filters: [{ name: 'PDF', extensions: ['pdf'] }] }); if (r.canceled) return null;
  htmlPdf = String(o.html); const j = new BrowserWindow({ show: false, webPreferences: { sandbox: true, contextIsolation: true, javascript: false } });
  try { await j.loadURL('marcha://app/_pdf.html'); await writeFile(r.filePath, await j.webContents.printToPDF({ preferCSSPageSize: true, printBackground: true })); return r.filePath; } finally { j.destroy(); htmlPdf = ''; }
});
// versão nova: descarrega o instalador das versões do projeto no GitHub, confirma que chegou inteiro e corre-o depois de fechar
const INSTALADOR = /^https:\/\/github\.com\/jojoferr666\/Marcha\/releases\/download\/v[\w.-]+\/[\w.-]+\.exe$/; let aInstalar = null;
ipcMain.handle('atualiza', async (_, o) => {
  if (process.platform !== 'win32') return { erro: 'Só dá para instalar a partir daqui no Windows.' }; if (!INSTALADOR.test(o.url) || !/^[0-9a-f]{64}$/.test(o.sha)) return { erro: 'O endereço da versão nova não é o do Marcha.' };
  try {
    const r = await net.fetch(o.url); if (!r.ok) return { erro: `O GitHub não deu o ficheiro (${r.status}).` }; const total = +r.headers.get('content-length') || 0, partes = [], h = createHash('sha256'); let n = 0, dito = 0;
    for await (const p of r.body) { partes.push(p); h.update(p); n += p.length; const x = total ? Math.floor(n / total * 100) : 0; if (x > dito) janela?.webContents.send('atualiza', 'baixa', dito = x); }
    if (h.digest('hex') !== o.sha) return { erro: 'O ficheiro chegou estragado. Tenta outra vez.' };
    const f = path.join(await mkdtemp(path.join(app.getPath('temp'), 'marcha-')), 'Marcha-instalador.exe'); await writeFile(f, Buffer.concat(partes)); janela?.webContents.send('atualiza', 'instala'); aInstalar = f; app.quit(); return { ok: true };
  } catch (e) { return { erro: `Não consegui descarregar. ${e.message}` }; }
});
// se a pessoa cancelar o fecho, a instalação fica para quando fechar
app.on('will-quit', () => { if (aInstalar) spawn(aInstalar, ['--updated', '/S', '--force-run'], { detached: true, stdio: 'ignore' }).unref(); });
ipcMain.on('doc', (_, p) => { if (/^(en\/)?[a-z]+\.html(#[\w-]*)?$/.test(p)) cria(p); });
ipcMain.on('menu', (_, m) => { menuP = m; Menu.setApplicationMenu(menu()); });
ipcMain.on('estado', (_, e) => { sujo = !!e.porGuardar; nome = String(e.nome); janela?.setDocumentEdited(sujo); if (podeFechar && !sujo) janela.close(); });
ipcMain.on('pronto', () => { pronta = true; porAbrir.splice(0).forEach(abreCaminho); });

// Os menus vêm da página, para serem os mesmos do site: [{ label, itens: ['-' | { titulo } | { t, k, id }] }]
function menu() {
  const mac = process.platform === 'darwin', tecla = k => k && k.replace('Ctrl', 'CmdOrCtrl').replace('⌘', 'CmdOrCtrl').replace('⌥', 'Alt').replace('⇧', 'Shift') || undefined, manda = id => () => (BrowserWindow.getFocusedWindow() ?? janela)?.webContents.send('menu', id);
  // os atalhos só se mostram: quem os apanha é a página, que sabe quando se está a escrever num campo
  const item = i => i === '-' ? { type: 'separator' } : i.titulo ? { label: i.titulo, enabled: false } : { label: String(i.t), accelerator: tecla(i.k), registerAccelerator: false, click: manda(String(i.id)) };
  const ms = (menuP ?? []).map((m, k) => ({ label: m.label, submenu: [...m.itens.map(item), ...(k === 0 ? [{ type: 'separator' }, { role: mac ? 'close' : 'quit', label: mac ? 'Fechar' : 'Sair' }] : k === 1 && mac ? [{ type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }] : k === 3 ? [{ type: 'separator' }, { role: 'togglefullscreen', label: 'Janela em ecrã inteiro' }] : [])] }));
  return Menu.buildFromTemplate([...(mac ? [{ role: 'appMenu' }] : []), ...(ms.length ? ms : [{ role: 'quit', label: 'Sair' }])]);
}

function cria(pagina) {
  const j = new BrowserWindow({ width: 1360, height: 860, minWidth: 480, minHeight: 420, backgroundColor: '#11171A', icon: path.join(__dirname, 'icon.png'), webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true } });
  j.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('marcha://app/editor/')) return { action: 'allow', overrideBrowserWindowOptions: { width: 1000, height: 700, autoHideMenuBar: true, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true } } }; if (/^https:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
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
  janela.on('closed', () => { janela = null; pronta = false; for (const w of BrowserWindow.getAllWindows()) w.close(); });
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', (_, argv) => { const f = dosArgumentos(argv); if (f) abreCaminho(path.resolve(f)); else if (janela) { if (janela.isMinimized()) janela.restore(); janela.focus(); } });
  app.on('open-file', (e, caminho) => { e.preventDefault(); if (!janela && app.isReady()) abreEditor(); abreCaminho(caminho); });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    protocol.handle('marcha', pedido => { if (new URL(pedido.url).pathname === '/_pdf.html') return new Response(htmlPdf, { headers: { 'content-type': 'text/html; charset=utf-8' } }); const f = path.normalize(path.join(DOCS, decodeURIComponent(new URL(pedido.url).pathname))); return f.startsWith(DOCS + path.sep) ? net.fetch(pathToFileURL(f).href) : new Response('', { status: 404 }); });
    // o servidor de mapas do OpenStreetMap pede para se saber que programa está a usá-lo
    session.defaultSession.webRequest.onBeforeSendHeaders({ urls: ['https://tile.openstreetmap.org/*'] }, (d, ok) => ok({ requestHeaders: { ...d.requestHeaders, Referer: 'https://jojoferr666.github.io/Marcha/' } }));
    Menu.setApplicationMenu(menu()); const f = dosArgumentos(process.argv); if (f) porAbrir.push(path.resolve(f)); abreEditor();
  });
}
