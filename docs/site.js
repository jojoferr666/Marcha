// Descargas: as aplicações são os ficheiros da última «Release» do repositório do GitHub onde o site está.
// Em https://nome.github.io/repositorio/ descobre-se sozinho; noutro endereço, escreve "nome/repositorio" na etiqueta <meta name="repositorio">.
(async () => {
  const lista = document.getElementById('descargas'); if (!lista) return;
  const dono = /^([\w-]+)\.github\.io$/.exec(location.hostname)?.[1], repo = document.querySelector('meta[name=repositorio]').content || (dono ? `${dono}/${location.pathname.split('/')[1] || location.hostname}` : '');
  const estado = document.getElementById('versao'), tipos = { windows: /\.exe$/i, linux: /\.AppImage$/i, mac: /\.dmg$/i, android: /\.apk$/i }; if (!repo) return;
  try {
    const r = await fetch(`https://api.github.com/repos/${repo}/releases/latest`); if (!r.ok) return; const v = await r.json();
    let n = 0; for (const li of lista.children) {
      const f = v.assets.find(a => tipos[li.dataset.so]?.test(a.name)); if (!f) continue; n++;
      const a = Object.assign(document.createElement('a'), { className: 'btn pri', href: f.browser_download_url, textContent: 'Descarregar' }); a.insertAdjacentHTML('afterbegin', ic('guarda')); li.querySelector('.btn')?.remove(); li.append(a);
      li.querySelector('small').textContent = `${li.querySelector('small').textContent} ${(f.size / 1048576).toLocaleString('pt-PT', { maximumFractionDigits: f.size < 1e7 ? 1 : 0 })} MB.`;
    }
    if (n) estado.textContent = `Versão ${v.tag_name.replace(/^v/, '')}, de ${new Date(v.published_at).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' })}.`;
  } catch { /* sem rede: ficam os textos da página */ }
})();
