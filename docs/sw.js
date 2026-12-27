// Deixa o site abrir sem internet. Com internet vai sempre buscar a versão mais nova; a cópia só serve quando não há rede. Os vídeos não se guardam.
const CAIXA = 'marcha', JUNTO = u => new URL(u, self.registration.scope).href;
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CAIXA), pag = await (await fetch(JUNTO('editor/index.html'))).text(), css = await (await fetch(JUNTO('editor/marca.css'))).text();
  const fich = [...pag.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css|svg|webmanifest))"/g), ...css.matchAll(/url\(["']?([\w./-]+\.woff2)/g)].map(m => new URL(m[1], JUNTO('editor/')).href);
  await c.addAll([...new Set([JUNTO('editor/index.html'), ...['', 'en/'].flatMap(l => ['index', 'documentacao', 'tutoriais', 'exemplos', 'extensoes', 'comandos', 'onde-esta'].map(p => JUNTO(`${l}${p}.html`))), JUNTO('site.css'), JUNTO('site.js'), ...fich])]); self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CAIXA), chave = e.request.url.split(/[?#]/)[0];
    try { const r = await fetch(e.request); if (r.status === 200 && !chave.endsWith('.mp4')) c.put(chave, r.clone()); return r; } catch (erro) { return await c.match(chave) ?? await c.match(chave + 'index.html') ?? Promise.reject(erro); }
  })());
});
