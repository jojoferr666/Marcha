// Descargas: as aplicações são os ficheiros da última «Release» do repositório do GitHub onde o site está.
// Em https://nome.github.io/repositorio/ descobre-se sozinho; noutro endereço, escreve "nome/repositorio" na etiqueta <meta name="repositorio">.
{ // o editor também tem um EN e um LOC: estes ficam só aqui
const EN = document.documentElement.lang === 'en', LOC = EN ? 'en-GB' : 'pt-PT';
const repo = (() => {
  const dono = /^([\w-]+)\.github\.io$/.exec(location.hostname)?.[1]; return document.querySelector('meta[name=repositorio]').content || (dono ? `${dono}/${location.pathname.split('/')[1] || location.hostname}` : '');
})();
// O texto de uma Release (Markdown) em elementos da página. Só se criam elementos conhecidos, com texto lá dentro: nada do que vier no texto corre como código.
// Se houver um título «English», a página em inglês mostra o que vem depois dele, e a portuguesa o que vem antes.
function notas(texto) {
  const cx = document.createDocumentFragment(), el = (t, f = []) => { const n = document.createElement(t); n.append(...f); return n; }, linhas = String(texto).replace(/<!--[\s\S]*?-->/g, '').replace(/\r/g, '').split('\n'), corte = linhas.findIndex(l => /^#{1,3}\s*English\s*$/i.test(l)); let l = corte < 0 ? linhas : EN ? linhas.slice(corte + 1) : linhas.slice(0, corte), lista = null, par = [];
  const liga = (t, u) => { const a = el('a', [t]); a.href = u; a.rel = 'noopener'; return a; }, dentro = t => { const r = []; let i = 0; for (const m of t.matchAll(/`([^`]+)`|\*\*(.+?)\*\*|(?<![*\w])[*_]([^*_]+)[*_](?![*\w])|!?\[([^\]]*)\]\((https:\/\/[^\s)]+)\)|(https:\/\/[^\s<>)]+[^\s<>).,;:])/g)) { r.push(t.slice(i, m.index)); i = m.index + m[0].length; r.push(m[1] ? el('code', [m[1]]) : m[2] ? el('b', dentro(m[2])) : m[3] ? el('i', dentro(m[3])) : m[5] ? liga(m[4] || m[5], m[5]) : liga(m[6].replace(/^https:\/\//, ''), m[6])); } r.push(t.slice(i)); return r; };
  const acaba = () => { if (par.length) cx.append(el('p', dentro(par.join(' ')))); par = []; };
  for (let k = 0; k < l.length; k++) { const x = l[k], h = /^(#{1,6})\s+(.*)$/.exec(x), i = /^\s*(?:[-*+]|\d+[.)])\s+(.*)$/.exec(x); if (/^```/.test(x)) { acaba(); lista = null; const c = []; while (++k < l.length && !/^```/.test(l[k])) c.push(l[k]); cx.append(el('pre', [c.join('\n')])); continue; }
    if (h) { acaba(); lista = null; cx.append(el(h[1].length < 3 ? 'h3' : 'h4', dentro(h[2]))); } else if (i) { acaba(); if (!lista) cx.append(lista = el('ul')); lista.append(el('li', dentro(i[1]))); } else if (!x.trim() || /^\s*(-{3,}|\*{3,})\s*$/.test(x)) { acaba(); lista = null; } else if (lista && /^\s+/.test(x)) lista.lastChild.append(' ', ...dentro(x.trim())); else { lista = null; par.push(x.trim()); } }
  acaba(); return cx;
}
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
    const s = document.getElementById('novidades'), cx = s?.querySelector('.notasV'); if (!cx || !v.body?.trim()) return; cx.replaceChildren(notas(v.body)); if (!cx.children.length) return; s.querySelector('h2').textContent = `${EN ? 'What’s new in' : 'O que há de novo na'} ${v.tag_name.replace(/^v/, '')}`; s.querySelector('.fila a').href = v.html_url; s.hidden = false;
    const b = s.querySelector('button'); if (cx.scrollHeight > 560) { cx.classList.add('curta'); b.hidden = false; b.onclick = () => { cx.classList.remove('curta'); b.hidden = true; }; }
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
