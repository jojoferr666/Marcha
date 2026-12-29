// A página dos vídeos: um ficheiro por capítulo, que passam de uns para os outros. #avancado-12 abre esse capítulo.
{
const v = document.getElementById('palco'), l = [...document.querySelectorAll('.capsV a')], EN = document.documentElement.lang === 'en';
// nas aplicações os vídeos não vão dentro: vêm do site
const base = (/^marcha:/.test(location.protocol) || /appassets/.test(location.host) ? 'https://jojoferr666.github.io/Marcha/' : EN ? '../' : '') + 'videos/'; let i = -1;
function abre(k, toca) { i = k; const a = l[k]; for (const x of l) x.removeAttribute('aria-current'); a.setAttribute('aria-current', 'true'); document.getElementById('falhou').hidden = true; v.src = `${base}${a.dataset.v}.mp4`; document.getElementById('agora').textContent = `${a.closest('section').querySelector('h2').textContent} · ${a.querySelector('span').textContent}`; if (toca) v.play().catch(() => { /* o browser só deixa com um toque da pessoa */ }); }
function doEndereco(toca) { const k = l.findIndex(a => '#' + a.id === location.hash); if (k >= 0 && k !== i) { abre(k, toca); document.querySelector('.palco').scrollIntoView({ block: 'nearest' }); } return k >= 0; }
for (const [k, a] of l.entries()) a.onclick = e => { e.preventDefault(); history.replaceState(null, '', '#' + a.id); abre(k, true); document.querySelector('.palco').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
v.addEventListener('ended', () => { const k = i + 1; if (k < l.length && l[k].dataset.v.split('-')[0] === l[i].dataset.v.split('-')[0]) { history.replaceState(null, '', '#' + l[k].id); abre(k, true); } });
v.addEventListener('error', () => { if (i >= 0) document.getElementById('falhou').hidden = false; });
addEventListener('hashchange', () => doEndereco(true)); if (!doEndereco(true) && l.length) abre(0, false);
}
