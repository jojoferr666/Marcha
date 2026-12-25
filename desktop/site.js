// `npm run site`: mostra o site neste computador
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const DOCS = path.join(__dirname, '../docs'), TIPOS = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', mp4: 'video/mp4', fpl: 'application/octet-stream' };
const servidor = http.createServer((q, r) => {
  let f = path.normalize(path.join(DOCS, decodeURIComponent(new URL(q.url, 'http://x').pathname))); if (f.endsWith(path.sep)) f += 'index.html';
  if (!f.startsWith(DOCS + path.sep)) { r.writeHead(404).end(); return; }
  fs.readFile(f, (e, d) => e ? r.writeHead(404).end('Não encontrei essa página.') : r.writeHead(200, { 'content-type': TIPOS[path.extname(f).slice(1)] ?? 'application/octet-stream' }).end(d));
});
// O Windows (Hyper-V, WSL, Docker) reserva portas às vezes. A lista é fixa porque o browser guarda os projetos por endereço, porta incluída; 0 é uma livre qualquer.
const PORTAS = [8080, 9000, 4173, 3000, 0], abre = () => servidor.listen(PORTAS.shift(), '127.0.0.1');
servidor.on('error', e => { if (!PORTAS.length || !['EACCES', 'EADDRINUSE'].includes(e.code)) throw e; abre(); });
servidor.on('listening', () => console.log(`Site em http://localhost:${servidor.address().port} (Ctrl+C para parar)`));
abre();
