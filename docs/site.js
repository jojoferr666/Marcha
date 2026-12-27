// Descargas: as aplicações são os ficheiros da última «Release» do repositório do GitHub onde o site está.
// Em https://nome.github.io/repositorio/ descobre-se sozinho; noutro endereço, escreve "nome/repositorio" na etiqueta <meta name="repositorio">.
{ // o editor também tem um EN e um LOC: estes ficam só aqui
const EN = document.documentElement.lang === 'en', LOC = EN ? 'en-GB' : 'pt-PT';
const repo = (() => {
  const dono = /^([\w-]+)\.github\.io$/.exec(location.hostname)?.[1]; return document.querySelector('meta[name=repositorio]').content || (dono ? `${dono}/${location.pathname.split('/')[1] || location.hostname}` : '');
})();
(async () => {
  const lista = document.getElementById('descargas'); if (!lista) return;
  const estado = document.getElementById('versao'), tipos = { windows: /\.exe$/i, android: /\.apk$/i }; if (!repo) return;
  try {
    const r = await fetch(`https://api.github.com/repos/${repo}/releases/latest`); if (!r.ok) return; const v = await r.json();
    let n = 0; for (const li of lista.children) {
      const f = v.assets.find(a => tipos[li.dataset.so]?.test(a.name)); if (!f) continue; n++;
      const a = Object.assign(document.createElement('a'), { className: 'btn pri', href: f.browser_download_url, textContent: EN ? 'Download' : 'Descarregar' }); a.insertAdjacentHTML('afterbegin', ic('guarda')); li.querySelector('.btn')?.remove(); li.append(a);
      li.querySelector('small').textContent = `${li.querySelector('small').textContent} ${(f.size / 1048576).toLocaleString(LOC, { maximumFractionDigits: f.size < 1e7 ? 1 : 0 })} MB.`;
    }
    if (n) { const dia = new Date(v.published_at).toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' }), num = v.tag_name.replace(/^v/, ''); estado.textContent = EN ? `Version ${num}, ${dia}.` : `Versão ${num}, de ${dia}.`; }
  } catch { /* sem rede: ficam os textos da página */ }
})();

// Extensões: a página já traz as que lá estavam quando foi feita. Aqui juntam-se as que foram aceites depois.
(async () => {
  const lista = document.getElementById('extensoes'); if (!lista) return;
  const NOMES = JSON.parse(lista.dataset.n), filtro = document.getElementById('filtro'), R = EN ? '../' : '';
  const mostra = () => { let n = 0; for (const li of lista.children) if (!(li.hidden = !!filtro.value && li.dataset.t !== filtro.value)) n++; document.getElementById('sem').hidden = n > 0; };
  filtro.onchange = mostra; filtro.parentElement.hidden = false; if (!repo) return;
  try {
    const r = await fetch(`https://api.github.com/repos/${repo}/contents/docs/extensoes`); if (!r.ok) return;
    const ja = new Set([...lista.children].map(li => li.dataset.f)), novas = (await r.json()).map(f => /^([\w-]{1,80})\.marcha$/.exec(f.name)?.[1]).filter(f => f && !ja.has(f));
    for (const f of novas) try {
      const o = await (await fetch(`${R}extensoes/${f}.marcha`)).json(), t = NOMES[o.tipo]; if (!t) continue;
      const li = lista.children[0].cloneNode(true), [guarda, descarrega] = li.querySelectorAll('a'); li.dataset.t = o.tipo; li.dataset.f = f; li.querySelector('span').innerHTML = ic(t[1]);
      li.querySelector('b').textContent = (EN && o.en?.nome) || o.nome; li.querySelector('small').textContent = `${t[0]} · ${(EN && o.en?.nota) || o.nota || ''} ${EN ? 'By' : 'De'} ${o.autor || (EN ? 'an unknown author' : 'autor desconhecido')}.`;
      guarda.href = `${R}editor/index.html?ext=${f}${EN ? '&idioma=en' : ''}`; descarrega.href = `${R}extensoes/${f}.marcha`; lista.append(li);
    } catch { /* um ficheiro estragado não esconde os outros */ }
    mostra();
  } catch { /* sem rede: ficam as da página */ }
})();
}
