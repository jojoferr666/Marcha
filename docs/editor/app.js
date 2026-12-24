// O ecrã: abas, listas, fichas e ficheiros. As contas estão em projeto.js.
const $ = id => document.getElementById(id);
const el = (t, props = {}, ...f) => { const n = document.createElement(t); for (const [k, v] of Object.entries(props)) if (v !== undefined && v !== null) k in n && k !== 'list' && !k.startsWith('aria') ? n[k] = v : n.setAttribute(k, v); n.append(...f.flat().filter(x => x !== null && x !== undefined && x !== false)); return n; };
const conta = (n, um, mais) => `${n} ${n === 1 ? um : mais}`, num1 = n => n.toLocaleString('pt-PT', { maximumFractionDigits: 1 });
const leNum = t => { const s = String(t).trim().replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(s) ? +s : NaN; };
const DIAS = [['S', 'Segunda'], ['T', 'Terça'], ['Q', 'Quarta'], ['Q', 'Quinta'], ['S', 'Sexta'], ['S', 'Sábado'], ['D', 'Domingo']];
const CORES = [['#0B62AE', 'azul'], ['#C6201F', 'vermelho'], ['#12703D', 'verde'], ['#D9660A', 'laranja'], ['#8E2C83', 'roxo'], ['#00737E', 'turquesa'], ['#7A4B12', 'castanho'], ['#14191A', 'preto']];
const PC = window.marchaPC ?? null; // a aplicação de computador: abre e guarda ficheiros diretamente
const S = { P: null, aba: 'rede', est: null, lin: null, com: null, per: null, dia: null, volta: false, segue: true, hora: 0, caminho: null };

const vRede = new VistaRede($('telaRede'), {
  escolhe: (e, c) => c ? escolhe({ com: c }) : escolhe({ est: e }),
  move: (e, x, y) => muda(() => S.P.mudaPosicao(e, x, y)),
  modoMudou: m => { document.querySelector(`#vistas [value=${m}]`).checked = true; $('mover').hidden = m !== 'geo'; },
});
const vGraf = new VistaGrafico($('telaGrafico'), { escolhe: c => escolhe({ com: c }), desloca: (c, seg, k) => { S.com = c; muda(() => S.P.desloca(c, seg, k, k > 0)); }, conflito: f => escolhe({ conf: f }) });

function aviso(t, { erro = false, anula = false } = {}) { $('avisoTexto').textContent = t; $('aviso').classList.toggle('erro', erro); $('avisoAnula').hidden = !anula; clearTimeout(aviso.t); if (t) aviso.t = setTimeout(() => aviso(''), erro ? 9000 : 5000); }

// ---- alterações ----
// faz uma alteração; se for recusada diz porquê, ao pé do campo quando há um
function muda(f, { campo, msg } = {}) {
  const erro = campo?.closest('aside, form')?.querySelector('.erro-t');
  try { const r = f(); if (erro) erro.textContent = ''; if (msg) aviso(typeof msg === 'function' ? msg(r) : msg, { anula: true }); depois(); return r ?? true; }
  catch (e) {
    if (!(e instanceof Error) || e.constructor !== Error) console.error(e);
    if (campo) campo.setAttribute('aria-invalid', true); if (erro) erro.textContent = e.message; else aviso(e.message, { erro: true });
    if (S.P) { religa(); vRede.poe(S.P); vGraf.poe(S.P, percurso(), S.com, S.dia); } return false;
  }
}
// só redesenha depois de o cursor passar ao campo seguinte, para o Tab não se perder
function depois() { clearTimeout(depois.t); religa(); depois.t = setTimeout(() => { copia(); mostra(); }); }
function religa() { // depois de cada alteração os objetos são novos: volta a encontrar os que estavam escolhidos
  const { P } = S; S.est = P.porId.get(S.est?.id) ?? null; S.lin = P.linhas.find(l => l.id === S.lin?.id) ?? null;
  S.com = S.com && (P.comboios.find(c => S.com.id ? c.id === S.com.id : c.i === S.com.i) ?? null); S.conf = S.conf && (P.conflitos.find(f => f.x.c.i === S.conf.x.c.i && f.y.c.i === S.conf.y.c.i && f.e0.id === S.conf.e0.id) ?? null);
}
function anula(refazer) { const { P } = S; if (P && (refazer ? P.volta(P.refaz, P.desfaz) : P.volta(P.desfaz, P.refaz))) { aviso(''); depois(); } }
const estado = () => S.P && { nome: S.P.nome, texto: S.P.texto, porGuardar: S.P.porGuardar, caminho: S.caminho };
function copia() { try { localStorage.setItem('marcha-projeto', JSON.stringify(estado())); copia.mal = false; } catch { if (!copia.mal) aviso('O browser não tem espaço para a cópia automática. Exporta o projeto para não perderes alterações.', { erro: true }); copia.mal = true; } PC?.estado({ nome: S.P.nome, porGuardar: S.P.porGuardar }); }

// ---- ficheiros ----
function decifra(b) { const cod = /encoding\s*=\s*["']([\w.-]+)/.exec(String.fromCharCode(...b.subarray(0, 200)))?.[1] ?? 'utf-8'; const t = new TextDecoder(cod, { ignoreBOM: true }).decode(b); return /^utf-?8$/i.test(cod) ? t : t.replace(cod, 'utf-8'); } // guardamos sempre em UTF-8
const podeFechar = async () => !S.P?.porGuardar || await pergunta('Tens alterações por exportar', `Se continuares, as alterações em «${S.P.nome}» perdem-se.`, 'Continuar sem exportar');
async function abreBytes(nome, bytes, caminho = null) {
  try { const P = new Projeto(decifra(new Uint8Array(bytes)), nome.replace(/\.[^.]*$/, '')); if (!await podeFechar()) return; entra(P, caminho); aviso(`${nome} aberto.`); }
  catch (e) { aviso(`Não consegui abrir ${nome}. ${e.message}`, { erro: true }); }
}
function entra(P, caminho = null) {
  Object.assign(S, { P, caminho, est: null, lin: null, com: null, conf: null, dia: null, volta: false, hora: horaCheia(P) });
  S.per = P.percursos.map(p => [p.chave, P.comboios.filter(c => P.trajetos(c, p).length).length]).reduce((m, p) => p[1] > (m?.[1] ?? -1) ? p : m, null)?.[0] ?? null;
  vRede.poe(P, true); vGraf.per = null; if (!P.estacoes.length) S.aba = 'rede'; copia(); mostra();
}
function horaCheia(P) { let m = [0, 0]; for (const c of P.comboios) if (c.par.length) { const t = Math.ceil(c.par[0].t1 / 60 + 1) * 60, n = P.comboios.filter(o => o.par.length && o.par[0].t0 <= t && o.par.at(-1).t1 >= t).length; if (n > m[0]) m = [n, t % DIA]; if (P.comboios.length > 400) break; } return m[1]; }

// .zip sem compressão com um só ficheiro: dentro do claude.ai uma página não pode descarregar .fpl
function zip(nome, texto) {
  const n = new TextEncoder().encode(nome), d = new TextEncoder().encode(texto), h = new Date(); let crc = -1;
  for (const b of d) { crc ^= b; for (let k = 8; k--;) crc = crc >>> 1 ^ (crc & 1 ? 0xEDB88320 : 0); }
  const b = (...v) => v.flatMap(([x, t]) => Array.from({ length: t }, (_, i) => Math.floor(x / 256 ** i) & 255));
  const comum = b([20, 2], [0x800, 2], [0, 2], [h.getHours() << 11 | h.getMinutes() << 5 | h.getSeconds() >> 1, 2], [h.getFullYear() - 1980 << 9 | h.getMonth() + 1 << 5 | h.getDate(), 2], [~crc >>> 0, 4], [d.length, 4], [d.length, 4], [n.length, 2], [0, 2]);
  const local = [...b([0x04034b50, 4]), ...comum, ...n], central = [...b([0x02014b50, 4], [20, 2]), ...comum, ...b([0, 2], [0, 2], [0, 2], [0, 4], [0, 4]), ...n];
  return new Blob([new Uint8Array(local), d, new Uint8Array(central), new Uint8Array(b([0x06054b50, 4], [0, 4], [1, 2], [1, 2], [central.length, 4], [local.length + d.length, 4], [0, 2]))]);
}
const descargas = window.claude?.use?.('downloads');
async function guarda(como = false) {
  const { P } = S; if (!P) return; const texto = P.texto, fich = P.nome.replace(/[\\/:*?"<>|]/g, '-') + '.fpl';
  try {
    if (PC) { const r = await PC.guarda({ caminho: como ? null : S.caminho, nome: fich, texto }); if (!r) return; S.caminho = r.caminho; P.nome = r.nome.replace(/\.fpl$/i, ''); aviso(`Guardado em ${r.caminho}`); }
    else if (descargas) { const d = await descargas; if (!d) throw Error('Esta janela não deixa guardar ficheiros. Abre a página no claude.ai, no browser.'); await d.save({ filename: fich.replace(/\.fpl$/, '.zip'), data: zip(fich, texto) }); aviso(`Exportado. O ${fich} está dentro do .zip.`); }
    else { const a = el('a', { href: URL.createObjectURL(new Blob([texto], { type: 'application/octet-stream' })), download: fich }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); aviso(`${fich} exportado. Abre-o no telemóvel ou no computador.`); }
    if (P.texto === texto) P.porGuardar = false; copia(); mostra();
  } catch (e) { if (e.code !== 'declined') aviso(`Não consegui guardar. ${e.message}`, { erro: true }); }
}

// ---- escolhas ----
const percurso = () => S.P.percursos.find(p => p.chave === S.per) ?? S.P.percursos[0] ?? null;
// escolhe uma coisa de cada vez: estação, linha, comboio ou conflito
function escolhe({ est = null, lin = null, com = null, conf = null }) {
  Object.assign(S, { est, lin, com, conf }); document.body.classList.remove('comLista');
  if (com && S.aba === 'grafico' && !S.P.trajetos(com, percurso()).length) S.per = S.P.percursos.find(p => S.P.trajetos(com, p).length)?.chave ?? S.per;
  vRede.est = est; vRede.lin = lin; mostra(); if (com) vGraf.mostra(com); if (conf) mostraConflito(conf);
}
function mostraConflito(f) { const c = S.P.percursos.find(p => p.pos.has(f.e0.id) && p.pos.has(f.e1.id)); if (S.aba !== 'tabela' && c) { if (!(percurso().pos.has(f.e0.id) && percurso().pos.has(f.e1.id))) S.per = c.chave; mostra(); const V = vGraf.V, larg = vGraf.W - vGraf.esq; if (vGraf.X(f.de) < vGraf.esq + 20 || vGraf.X(f.a) > vGraf.W - 20) { V.t0 = (f.de + f.a) / 2 - larg / V.kx / 2; vGraf.prende(); vGraf.desenha(); } } }
function poeAba(a) { S.aba = a; if (a !== 'rede') S.est = S.lin = vRede.est = vRede.lin = null; if (a !== 'conflitos' && a !== 'grafico') S.conf = null; document.body.classList.remove('comLista'); para(); mostra(); location.replace('#' + a); }

// ---- peças ----
const campo = (rot, props) => el('label', { className: 'campo' }, rot, props.nodeType ? props : el('input', { autocomplete: 'off', ...props }));
const botao = (icone, texto, onclick, classe = '') => { const b = el('button', { type: 'button', className: 'btn ' + classe, onclick }, texto); b.insertAdjacentHTML('afterbegin', ic(icone)); return b; };
const cabeca = (t, fecha) => { const b = el('button', { type: 'button', className: 'btn so', 'aria-label': 'Fechar', onclick: fecha }); b.innerHTML = ic('fecha'); return el('div', { className: 'cab' }, el('h2', { textContent: t }), b); };
const risca = cor => { const i = el('i'); i.style.background = cor; return i; };
const corLinha = l => `var(--l${vRede.cores?.get(l.id) ?? 0})`;
const nomeLinha = l => `${l.est[0].nome} – ${l.est.at(-1).nome}`;
const erroT = () => el('p', { className: 'erro-t', role: 'alert' });
const escolheDias = (nome, valor, muda) => { const f = el('fieldset', { className: 'dias' }, el('legend', { hidden: true, textContent: 'Dias de circulação' }), DIAS.map(([l, n], i) => el('label', { title: n }, el('input', { type: 'checkbox', id: `${nome}${i}`, checked: valor[i] === '1', 'aria-label': n, onchange: () => muda?.(le()) }), l))); const le = () => [...f.querySelectorAll('input')].map(x => x.checked ? '1' : '0').join(''); f.le = le; return f; };
const escolheCor = (nome, valor, muda) => { const lista = valor && !CORES.some(([c]) => c === valor) ? [...CORES, [valor, 'cor do ficheiro']] : CORES, f = el('fieldset', { className: 'cores' }, el('legend', { textContent: 'Cor', className: 'campo' }), lista.map(([c, n], i) => { const l = el('label', { title: n }, el('input', { type: 'radio', name: nome, id: `${nome}${i}`, value: c, checked: c === (valor ?? CORES[0][0]), 'aria-label': n, onchange: () => muda?.(c) })); l.style.setProperty('--c', c); return l; })); f.le = () => f.querySelector(':checked').value; return f; };
function estacaoDe(texto) { // o que se escreve num campo de estação
  const t = texto.trim(), igual = (a, b) => a.localeCompare(b, 'pt', { sensitivity: 'base' }) === 0; if (!t) return null;
  const e = S.P.estacoes.find(e => igual(e.nome, t)) ?? (l => l.length === 1 ? l[0] : null)(S.P.estacoes.filter(e => igual(e.nome.slice(0, t.length), t))); if (!e) throw Error(`Não encontrei a estação «${t}».`); return e;
}
const pontosDe = (...ts) => ts.map(estacaoDe).filter(Boolean);

// ---- ecrã ----
function mostra() {
  const { P, aba } = S, foco = document.activeElement?.id; if (!P) return;
  $('nome').value = P.nome; document.title = `${P.nome} · Marcha`; $('estado').textContent = P.porGuardar ? 'Alterações por exportar' : [conta(P.estacoes.length, 'estação', 'estações'), conta(P.comboios.length, 'comboio', 'comboios')].join(' · ');
  $('guardar').classList.toggle('por', P.porGuardar); $('desfaz').disabled = !P.desfaz.length; $('refaz').disabled = !P.refaz.length; $('nConf').textContent = P.conflitos.length ? conta(P.conflitos.length, 'conflito', 'conflitos') : 'Conflitos';
  document.querySelectorAll('nav button').forEach(b => b.dataset.aba === aba ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); $('meio').dataset.aba = aba;
  const graf = aba === 'grafico' || aba === 'conflitos'; $('telaRede').hidden = $('ctrRede').hidden = aba !== 'rede'; $('telaGrafico').hidden = !graf; $('tabela').hidden = aba !== 'tabela'; $('zoom').hidden = aba === 'tabela'; $('alto').hidden = !graf; $('barra').hidden = aba === 'rede';
  $('nomes').replaceChildren(...[...new Set(P.estacoes.map(e => e.nome))].sort((a, b) => a.localeCompare(b, 'pt')).map(n => el('option', { value: n })));
  $('lista').replaceChildren(...(aba === 'rede' ? listaRede() : aba === 'conflitos' ? listaConflitos() : listaComboios())); mostraFicha(); if (aba !== 'rede') mostraBarra();
  const vazio = !P.estacoes.length ? 'rede' : aba !== 'rede' && !P.comboios.length ? 'comboios' : null; $('vazio').hidden = !vazio; if (vazio) mostraVazio(vazio);
  $('relogio').hidden = aba !== 'rede' || !P.comboios.length || $('quadro').getAttribute('aria-pressed') !== 'true'; $('quadro').hidden = !P.comboios.length;
  vRede.dia = S.dia; vRede.hora = $('relogio').hidden ? null : S.hora; mede(false); vRede.poe(P); if (graf) vGraf.poe(P, percurso(), S.com, S.dia); if (aba === 'tabela') mostraTabela(); acertaRelogio();
  if (foco && document.activeElement?.id !== foco) document.getElementById(foco)?.focus();
}
function mostraVazio(qual) {
  $('vazio').replaceChildren(...(qual === 'rede' ? [el('h2', { textContent: 'Começa pela linha' }), el('p', { textContent: 'Escreve as estações e a distância entre elas, ou abre um ficheiro .fpl do FPLedit ou do JTrainGraph.' }), el('div', {}, botao('mais', 'Escrever estações', () => { document.body.classList.add('comLista'); $('ac-nome0')?.focus(); }, 'pri'), botao('abre', 'Abrir ficheiro', () => $('abrir').click()), botao('rede', 'Ver um exemplo', exemplo))]
    : [el('h2', { textContent: 'Ainda não há comboios' }), el('p', { textContent: 'Diz de onde sai, para onde vai e a que horas. O Marcha calcula as horas em cada estação.' }), el('div', {}, botao('mais', 'Novo comboio', () => caixaComboio(), 'pri'))]));
}
function mede(refaz = true) { const p = $('palco'), w = p.clientWidth, h = p.clientHeight; for (const v of [vRede, vGraf]) if (!v.tela.hidden && w && (v.W !== w || v.H !== h || v.dpr !== devicePixelRatio)) { v.dpr = devicePixelRatio; v.tamanho(w, h, refaz !== false); } }

// ---- lista da esquerda ----
function listaRede() {
  const { P } = S, linhas = P.linhas.map(l => el('li', {}, el('button', { type: 'button', 'aria-pressed': l === S.lin, onclick: () => { escolhe({ lin: l === S.lin ? null : l }); vRede.enquadra(); } }, risca(corLinha(l)), el('span', { textContent: nomeLinha(l) }), el('b', { textContent: `${num1(l.est.at(-1).km[l.id] - l.est[0].km[l.id])} km` }), el('small', { textContent: conta(l.est.length, 'estação', 'estações') }))));
  return [P.estacoes.length ? campo('Procurar estação', { id: 'procura', list: 'nomes', oninput: e => { const s = P.estacoes.find(o => o.nome === e.target.value); if (s) vaiA(s); }, onkeydown: e => { if (e.key === 'Enter' && e.target.value.trim()) { const t = e.target.value.trim().toLocaleLowerCase('pt'), s = P.estacoes.find(o => o.nome.toLocaleLowerCase('pt').includes(t)); s ? vaiA(s) : aviso(`Não há nenhuma estação com «${e.target.value}».`, { erro: true }); } } }) : null,
    formAcrescenta(), P.linhas.length ? el('h3', { textContent: 'Linhas' }) : null, el('ul', {}, linhas)].filter(Boolean);
}
function vaiA(e) { $('procura').value = ''; escolhe({ est: e }); vRede.centra(e); }
function formAcrescenta() { // entrada rápida: escreve-se a linha toda de seguida, com Enter
  const { P } = S, vazia = !P.estacoes.length, r = formAcrescenta.r ??= { de: '', itens: [{}] }; if (vazia) r.de = '';
  const guardaR = () => { r.itens = [...f.querySelectorAll('.seg:not(.cabeca)')].map(s => { const [nome, km, vias] = s.querySelectorAll('input'); return { nome: nome.value, km: km?.value ?? '', vias: vias.value }; }); r.de = $('ac-de')?.value ?? ''; };
  const linha = (it, i) => el('div', { className: 'seg' }, el('input', { id: `ac-nome${i}`, placeholder: i ? 'Seguinte' : vazia ? 'Primeira' : 'Estação', 'aria-label': `Estação ${i + 1}`, value: it.nome ?? '', autocomplete: 'off', list: vazia ? undefined : 'nomes' }), el('input', { id: `ac-km${i}`, inputMode: 'decimal', placeholder: 'km', 'aria-label': `Distância até à estação ${i + 1}, em km`, value: vazia && !i ? '0' : it.km ?? '', disabled: vazia && !i, autocomplete: 'off' }), el('input', { id: `ac-vias${i}`, inputMode: 'numeric', placeholder: '—', 'aria-label': `Número de vias da estação ${i + 1}`, value: it.vias ?? '', autocomplete: 'off' }));
  const f = el('form', { noValidate: true, onsubmit: e => {
    e.preventDefault(); guardaR();
    muda(() => { const de = vazia ? null : estacaoDe(r.de); if (!vazia && !de) throw Error('Diz de que estação a linha continua.'); const n = S.P.acrescenta(de, r.itens.filter(i => i.nome.trim()).map((i, k) => ({ nome: i.nome, km: vazia && !k ? 0 : leNum(i.km), vias: Math.max(0, Math.min(30, parseInt(i.vias) || 0)) }))); formAcrescenta.r = { de: S.P.porId.get(n).nome, itens: [{}] }; S.est = S.P.porId.get(n); S.per ??= S.P.percursos[0]?.chave; return conta(r.itens.filter(i => i.nome.trim()).length, 'estação acrescentada', 'estações acrescentadas'); }, { campo: f.querySelector('.erro-t'), msg: t => t + '.' }) && setTimeout(() => vRede.enquadra(), 30);
  }, oninput: guardaR, onkeydown: e => { // Enter numa estação preenchida: mais uma linha
    if (e.key !== 'Enter' || !e.target.closest('.seg')) return; guardaR(); if (!r.itens.at(-1).nome.trim()) return; e.preventDefault(); r.itens.push({}); mostra(); $(`ac-nome${r.itens.length - 1}`).focus();
  } },
    el('div', { className: 'seg cabeca' }, el('span', { textContent: 'Estação' }), el('span', { textContent: 'km desde a anterior' }), el('span', { textContent: 'Vias' })), r.itens.map(linha), erroT(), el('p', { className: 'nota', textContent: vazia ? 'Enter passa à estação seguinte.' : 'Enter passa à seguinte. O nome de uma estação que já existe liga as duas linhas.' }), el('div', { className: 'acoes' }, el('button', { className: 'btn pri', textContent: 'Acrescentar' })));
  if (vazia) return el('section', {}, el('h2', { textContent: 'Estações da primeira linha' }), f);
  f.prepend(campo('Continuar a partir de', { id: 'ac-de', list: 'nomes', value: r.de }));
  return el('details', { open: r.aberto ?? false, ontoggle: e => { r.aberto = e.target.open; } }, el('summary', { textContent: 'Acrescentar estações' }), f);
}
function listaComboios() {
  const { P } = S, per = percurso(), lista = P.comboios.filter(c => (S.dia === null || c.dias[S.dia] === '1') && per && P.trajetos(c, per).length).sort((a, b) => a.par[0].t1 - b.par[0].t1), fora = P.comboios.length - lista.length;
  return [P.estacoes.length > 1 ? botao('mais', 'Novo comboio', () => caixaComboio(), 'pri cheio') : null, el('h3', { textContent: 'Comboios deste percurso' }), lista.length ? el('ul', {}, lista.map(c => el('li', {}, el('button', { type: 'button', 'aria-pressed': c === S.com, onclick: () => escolhe({ com: c }) }, risca(vGraf.cor.l0 ? vGraf.tom(c) : c.cor), el('span', { textContent: c.nome }), el('b', { textContent: fmtHora(c.par[0].t1) }), el('small', { textContent: `${c.par[0].e.nome} – ${c.par.at(-1).e.nome}` }))))) : el('p', { className: 'nota', textContent: 'Nenhum nestes dias.' }), fora ? el('p', { className: 'nota', textContent: `${conta(fora, 'comboio está', 'comboios estão')} noutros percursos ou noutros dias.` }) : null].filter(Boolean);
}
function listaConflitos() {
  const l = S.P.conflitos; if (!l.length) return [el('h2', { textContent: 'Sem conflitos' }), el('p', { className: 'nota', textContent: 'Nenhum comboio se encontra com outro na mesma via, nem falta lugar nas estações com vias definidas.' })];
  return [el('h2', { textContent: conta(l.length, 'conflito', 'conflitos') }), el('p', { className: 'nota', textContent: 'Os troços contam como via única até dizeres o contrário, na ficha de cada linha.' }), el('ul', {}, l.slice(0, 300).map(f => { const t = textoConflito(f); return el('li', {}, el('button', { type: 'button', 'aria-pressed': f === S.conf, onclick: () => escolhe({ conf: f }) }, risca('var(--vermelho)'), el('span', { textContent: t.titulo }), el('b', { textContent: fmtHora(f.de) }), el('small', { textContent: f.e0 === f.e1 ? f.e0.nome : `${f.e0.nome} – ${f.e1.nome}` }))); })), l.length > 300 ? el('p', { className: 'nota', textContent: 'Mostro os primeiros 300.' }) : null].filter(Boolean);
}

// ---- ficha da direita ----
function mostraFicha() {
  const f = S.conf ? fichaConflito() : S.com ? fichaComboio() : S.est ? fichaEstacao() : S.lin ? fichaLinha() : null, chave = [S.conf && 'c', S.com?.i, S.est?.id, S.lin?.id].join(), topo = $('ficha').dataset.chave === chave ? $('ficha').scrollTop : 0;
  $('ficha').hidden = !f; $('ficha').replaceChildren(...(f ?? [])); $('ficha').dataset.chave = chave; $('ficha').scrollTop = topo;
}
const fechaFicha = () => escolhe({});
function fichaEstacao() {
  const { P, est: e } = S, linhas = P.linhas.filter(l => e.linhas.includes(l.id)), param = P.comboios.filter(c => c.par.some(p => p.e === e)).length;
  return [cabeca('Estação', fechaFicha), campo('Nome', { id: 'e-nome', value: e.nome, onchange: ev => muda(() => P.mudaEstacao(e, { nome: ev.target.value }), { campo: ev.target }) }),
    linhas.map(l => el('label', { className: 'km' }, risca(corLinha(l)), `km em ${nomeLinha(l)}`, el('input', { className: 'cx', id: 'e-km' + l.id, inputMode: 'decimal', autocomplete: 'off', value: kmPt(e.km[l.id]), onchange: ev => muda(() => P.mudaKm(e, l.id, leNum(ev.target.value)), { campo: ev.target }) }))), erroT(),
    el('h3', { textContent: 'Vias na estação' }), el('div', { className: 'passos' }, botao('menos', '', () => muda(() => P.mudaEstacao(e, { vias: Math.max(0, (e.vias ?? 0) - 1) }))), el('output', { textContent: e.vias ?? '—' }), botao('mais', '', () => muda(() => P.mudaEstacao(e, { vias: (e.vias ?? 0) + 1 })))), el('p', { className: 'nota', textContent: e.vias ? 'Conta para os conflitos: não cabem mais comboios ao mesmo tempo.' : 'Sem número, assume-se que há sempre lugar.' }),
    linhas.map(l => { const i = l.est.indexOf(e), n = l.est[i + 1]; if (!n) return null; const t = P.trocos.get(`${e.id}|${n.id}`); return el('label', { className: 'campo' }, `Até ${n.nome}`, el('select', { id: 'e-tr' + l.id, onchange: ev => muda(() => P.mudaTroco(l.id, i, +ev.target.value)) }, [1, 2, 3, 4].map(v => el('option', { value: v, textContent: ['Via única', 'Via dupla', '3 vias', '4 vias'][v - 1], selected: v === Math.min(4, t.vias) })))); }),
    el('p', { className: 'nota', textContent: `Passam aqui ${conta(param, 'comboio', 'comboios')}.` }),
    el('div', { className: 'acoes' }, botao('mais', 'Continuar daqui', () => { formAcrescenta.r = { de: e.nome, itens: [{}], aberto: true }; document.body.classList.add('comLista'); mostra(); document.body.classList.add('comLista'); $('ac-nome0').focus(); }), botao('lixo', 'Apagar', () => { const n = e.nome; muda(() => P.apagaEstacao(e), { msg: `${n} apagada.` }); }, 'mau'))].flat().filter(Boolean);
}
function fichaLinha() {
  const { P, lin: l } = S, usam = P.usaLinha(l).length, vs = new Set(l.est.slice(0, -1).map((e, i) => P.trocos.get(`${e.id}|${l.est[i + 1].id}`).vias)), v = vs.size === 1 ? [...vs][0] : 0;
  const f = el('form', { noValidate: true, onsubmit: ev => { ev.preventDefault(); muda(() => { const id = P.intercala(l.id, $('i-nome').value, leNum($('i-km').value), Math.max(0, parseInt($('i-vias').value) || 0)); S.est = S.P.porId.get(id); S.lin = null; }, { campo: $('i-km'), msg: 'Estação acrescentada.' }); } }, campo('Nome', { id: 'i-nome' }), el('div', { className: 'grelha' }, campo('Quilómetro', { id: 'i-km', inputMode: 'decimal', placeholder: `${kmPt(l.est[0].km[l.id])} a ${kmPt(l.est.at(-1).km[l.id])}` }), campo('Vias', { id: 'i-vias', inputMode: 'numeric' })), erroT(), el('div', { className: 'acoes' }, el('button', { className: 'btn', textContent: 'Pôr na linha' })));
  return [cabeca(nomeLinha(l), fechaFicha), el('p', { className: 'nota', textContent: `${conta(l.est.length, 'estação', 'estações')}, ${num1(l.est.at(-1).km[l.id] - l.est[0].km[l.id])} km. ${conta(usam, 'comboio usa', 'comboios usam')} esta linha.` }),
    l.est.length > 1 ? el('label', { className: 'campo' }, 'Vias em toda a linha', el('select', { id: 'l-vias', onchange: ev => muda(() => P.mudaTroco(l.id, null, +ev.target.value), { msg: 'Vias mudadas em toda a linha.' }) }, v ? null : el('option', { value: '', textContent: 'Varia de troço para troço', selected: true, disabled: true }), [1, 2, 3, 4].map(n => el('option', { value: n, textContent: ['Via única', 'Via dupla', '3 vias', '4 vias'][n - 1], selected: n === v })))) : null,
    l.est.length > 1 ? el('h3', { textContent: 'Pôr uma estação a meio' }) : null, l.est.length > 1 ? f : null, el('div', { className: 'acoes' }, botao('grafico', 'Ver gráfico', () => { S.per = 'l' + l.id; poeAba('grafico'); }), P.linear ? null : botao('lixo', 'Apagar linha', async () => { if (!usam || await pergunta('Apagar a linha?', `Apaga também ${conta(usam, 'comboio que a usa', 'comboios que a usam')}.`, 'Apagar')) muda(() => S.P.apagaLinha(S.lin), { msg: 'Linha apagada.' }); }, 'mau'))].filter(Boolean);
}
function fichaComboio() {
  const { P, com: c } = S, h = (k, f, v) => el('input', { id: `h${f}${k}`, value: v === null ? '' : fmtHora(v), 'aria-label': `${f === 'a' ? 'Chegada a' : 'Partida de'} ${c.par[k].e.nome}`, autocomplete: 'off', onfocus: e => e.target.select(), onchange: e => muda(() => P.mudaHora(c, k, f, e.target.value.trim() ? escritaHora(e.target.value) : null, S.segue), { campo: e.target }) });
  const conf = P.conflitos.filter(f => f.x.c === c || f.y.c === c);
  return [cabeca(`${c.par[0]?.e.nome ?? '—'} – ${c.par.at(-1)?.e.nome ?? '—'}`, fechaFicha), el('div', { className: 'grelha', style: 'margin-top:12px' }, campo('Número', { id: 'c-nome', value: c.nome, onchange: e => muda(() => P.mudaComboio(c, { nome: e.target.value }), { campo: e.target }) }), campo('Nota', { id: 'c-nota', value: c.nota, onchange: e => muda(() => P.mudaComboio(c, { nota: e.target.value })) })),
    conf.length ? el('div', { className: 'conf' }, el('b', { textContent: conta(conf.length, 'conflito', 'conflitos') }), el('p', { textContent: textoConflito(conf[0]).titulo }), botao('conflito', 'Ver', () => escolhe({ conf: conf[0] }))) : null,
    el('h3', { textContent: 'Dias' }), escolheDias('c-dia', c.dias, d => muda(() => P.mudaComboio(c, { dias: d }))), el('div', { style: 'height:14px' }), escolheCor('c-cor', c.cor, cor => muda(() => P.mudaComboio(c, { cor }))),
    el('h3', { textContent: 'Horário' }), el('div', { className: 'passos' }, ...[-5, -1].map(m => el('button', { type: 'button', className: 'btn', textContent: `−${-m}`, 'aria-label': `${-m} minutos mais cedo`, onclick: () => muda(() => P.desloca(c, m * 60)) })), el('output', { textContent: c.par.length ? fmtHora(c.par[0].t1) : '—' }), ...[1, 5].map(m => el('button', { type: 'button', className: 'btn', textContent: `+${m}`, 'aria-label': `${m} minutos mais tarde`, onclick: () => muda(() => P.desloca(c, m * 60)) }))),
    el('label', { className: 'liga' }, el('input', { type: 'checkbox', id: 'c-segue', checked: S.segue, onchange: e => { S.segue = e.target.checked; } }), 'Mover as seguintes quando mudo uma hora'), erroT(),
    el('table', { className: 'horas' }, el('thead', {}, el('tr', {}, el('th', { textContent: 'Estação' }), el('th', { textContent: 'Chegada' }), el('th', { textContent: 'Partida' }))), el('tbody', {}, c.par.map((p, k) => el('tr', { className: vRede.rede && vRede.no(p.e) ? 'no' : '' }, el('td', { textContent: p.e.nome }), el('td', {}, k ? h(k, 'a', p.a) : ''), el('td', {}, k < c.par.length - 1 ? h(k, 'd', p.d) : ''))))), el('p', { className: 'nota', textContent: 'Sem hora de chegada, o comboio passa sem parar.' }),
    el('div', { className: 'acoes' }, botao('repete', 'Repetir', () => caixaRepete(c)), botao('lixo', 'Apagar', () => { const n = c.nome; muda(() => P.apagaComboio(c), { msg: `Comboio ${n} apagado.` }); }, 'mau'))].filter(Boolean);
}
function fichaConflito() {
  const { P, conf: f } = S, t = textoConflito(f), sol = P.solucoes(f);
  return [cabeca(t.titulo, fechaFicha), el('p', { textContent: t.texto }), sol.length ? el('h3', { textContent: 'Soluções' }) : el('p', { className: 'nota', textContent: 'Muda a hora de um dos comboios ou o número de vias da estação.' }),
    sol.map(s => el('div', { className: 'conf' }, el('b', { textContent: `${s.c.nome} espera em ${s.c.par[s.k].e.nome}` }), el('p', { textContent: `Parte ${num1(s.seg / 60)} min mais tarde, depois do ${s.outro.nome}, e o resto da viagem atrasa o mesmo.` }), el('p', { textContent: s.sobram ? `Ficam ${conta(s.sobram, 'conflito', 'conflitos')} no projeto.` : 'Fica sem conflitos.' }), botao('certo', 'Aplicar', () => { muda(() => P.resolve(s), { msg: `O ${s.c.nome} espera ${num1(s.seg / 60)} min.` }); }, 'pri'))),
    el('div', { className: 'acoes' }, ...[f.x.c, f.y.c].map(c => botao('comboio', c.nome, () => { if (S.aba === 'conflitos') S.aba = 'grafico'; escolhe({ com: c }); })))].flat();
}

// ---- barra do gráfico e da tabela ----
function mostraBarra() {
  const { P } = S, per = percurso();
  const sel = el('select', { className: 'cx', id: 'b-per', 'aria-label': 'Percurso', style: 'width:auto;max-width:min(330px,60vw);margin:0', onchange: e => { if (e.target.value === '+') { e.target.value = per?.chave; caixaPercurso(); return; } S.per = e.target.value; mostra(); } }, P.percursos.map(p => el('option', { value: p.chave, textContent: p.nome, selected: p === per })), P.linear ? null : el('option', { value: '+', textContent: 'Outro percurso…' }));
  const dias = el('fieldset', { className: 'dias' }, el('legend', { hidden: true, textContent: 'Mostrar comboios de' }), [['Todos', 'Todos os dias'], ...DIAS].map(([l, n], i) => el('label', { title: n, className: i ? '' : 'todos' }, el('input', { type: 'radio', name: 'b-dia', id: 'b-dia' + i, 'aria-label': n, checked: S.dia === (i ? i - 1 : null), onchange: () => { S.dia = i ? i - 1 : null; mostra(); } }), l)));
  $('barra').replaceChildren(...[sel, per?.chave.startsWith('v') ? el('button', { className: 'btn so', 'aria-label': 'Apagar este percurso', title: 'Apagar este percurso', innerHTML: ic('lixo'), onclick: () => muda(() => { P.apagaPercurso(per.chave); S.per = null; }, { msg: 'Percurso apagado. Os comboios ficam.' }) }) : null, dias, S.aba === 'tabela' && per ? el('fieldset', { className: 'par', style: 'border-color:var(--borda)' }, el('legend', { hidden: true, textContent: 'Sentido' }), [false, true].map(v => el('label', {}, el('input', { type: 'radio', name: 'b-volta', id: 'b-volta' + +v, checked: S.volta === v, onchange: () => { S.volta = v; mostra(); } }), `Para ${v ? per.est[0].nome : per.est.at(-1).nome}`))) : null].filter(Boolean));
}

// ---- tabela ----
function mostraTabela() {
  const { P } = S, per = percurso(); if (!per) return $('tabela').replaceChildren(); const s = S.volta ? -1 : 1, est = S.volta ? [...per.est].reverse() : per.est, mal = new Set(P.conflitos.flatMap(f => [f.x.c, f.y.c]));
  const cs = P.comboios.filter(c => (S.dia === null || c.dias[S.dia] === '1') && P.sentido(c, per) === s).map(c => ({ c, t: P.trajetos(c, per).flat() })).sort((a, b) => a.t[0].t1 - b.t[0].t1), [x, y] = [$('tabela').scrollLeft, $('tabela').scrollTop];
  const cab = el('tr', {}, el('th', { textContent: est.at(-1) ? `Para ${est.at(-1).nome}` : '' }), cs.map(({ c }) => { const b = el('button', { type: 'button', textContent: c.nome, className: mal.has(c) ? 'mal' : '', title: mal.has(c) ? 'Tem conflitos' : '', onclick: () => escolhe({ com: c }) }); b.style.setProperty('--c', vGraf.cor.l0 ? vGraf.tom(c) : 'transparent'); return el('th', { scope: 'col', className: c === S.com ? 'com' : '' }, b); }));
  const pares = cs.map(({ c, t }) => new Map(t.map(q => [q.p.e.id, [c, c.par.indexOf(q.p), q.p]])));
  const corpo = est.map(e => el('tr', { className: vRede.no(e) ? 'no' : '' }, el('th', { scope: 'row', textContent: e.nome }), pares.map(m => { const q = m.get(e.id); if (!q) return el('td'); const [c, k, p] = q, f = p.d !== null ? 'd' : 'a', b = el('button', { type: 'button' }); b.dataset.h = `${c.i},${k},${f}`; if (p.a !== null && p.d !== null && p.a !== p.d) b.append(el('small', { textContent: fmtHora(p.a) })); b.append(p[f] === null ? '|' : fmtHora(p[f])); return el('td', { className: c === S.com ? 'com' : '' }, b); })));
  $('tabela').replaceChildren(cs.length ? el('table', {}, el('thead', {}, cab), el('tbody', {}, corpo)) : el('p', { className: 'nota', style: 'padding:20px', textContent: `Nenhum comboio para ${est.at(-1).nome} nestes dias.` })); $('tabela').scrollTo(x, y);
}
$('tabela').onclick = e => { // carregar numa hora abre um campo no sítio; Enter passa à estação de baixo
  const b = e.target.closest('[data-h]'); if (!b) return; const [i, k, f] = b.dataset.h.split(','), c = S.P.comboios[i], v = c.par[k][f]; let feito = false;
  const n = el('input', { value: v === null ? '' : fmtHora(v), 'aria-label': `Hora em ${c.par[k].e.nome}` }), td = b.parentElement, linha = td.parentElement, col = td.cellIndex;
  const acaba = seguinte => { if (feito) return; feito = true; const t = n.value.trim(); const ok = t === (v === null ? '' : fmtHora(v)) || muda(() => S.P.mudaHora(c, +k, f, t ? escritaHora(t) : null, S.segue)); td.replaceChildren(b); if (ok && seguinte) { const r = linha.rowIndex; setTimeout(() => $('tabela').querySelector('table')?.rows[r + 1]?.cells[col]?.querySelector('button')?.click(), 20); } };
  n.onblur = () => acaba(false); n.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); acaba(true); } else if (e.key === 'Escape') { feito = true; td.replaceChildren(b); b.focus(); } }; td.replaceChildren(n); n.focus(); n.select();
};

// ---- caixas ----
function abreCaixa(...f) { $('caixa').replaceChildren(...f); $('caixa').showModal(); return $('caixa'); }
const fim = (t, extra = null) => el('div', { className: 'fim' }, extra ?? el('p'), el('button', { type: 'button', className: 'btn', textContent: 'Cancelar', onclick: () => $('caixa').close() }), el('button', { className: 'btn pri', textContent: t }));
function pergunta(titulo, texto, sim) { return new Promise(ok => { const d = abreCaixa(el('form', { onsubmit: e => { e.preventDefault(); ok(true); d.close(); } }, el('h2', { textContent: titulo }), el('p', { textContent: texto, style: 'margin:0' }), fim(sim))); d.onclose = () => { d.onclose = null; ok(false); }; }); }
async function caixaNovo() {
  if (!await podeFechar()) return; const f = el('form', { onsubmit: e => { e.preventDefault(); $('caixa').close(); formAcrescenta.r = null; entra(Projeto.novo($('n-nome').value.trim() || 'Projeto novo')); S.P.porGuardar = false; document.body.classList.add('comLista'); $('ac-nome0').focus(); } }, el('h2', { textContent: 'Novo projeto' }), campo('Nome', { id: 'n-nome', placeholder: 'Linha do Vouga' }), fim('Criar')); abreCaixa(f); $('n-nome').focus();
}
function caixaPercurso() {
  const per = percurso(), f = el('form', { noValidate: true, onsubmit: e => { e.preventDefault(); if (muda(() => { const pontos = pontosDe($('p-de').value, $('p-via').value, $('p-ate').value); if (pontos.length < 2) throw Error('Escolhe as duas pontas do percurso.'); S.per = S.P.novoPercurso(pontos); }, { campo: $('p-ate') })) $('caixa').close(); } },
    el('h2', { textContent: 'Outro percurso' }), el('p', { className: 'nota', style: 'margin:0', textContent: 'Para ver no mesmo gráfico comboios que passam por mais de uma linha.' }), campo('De', { id: 'p-de', list: 'nomes', value: per?.est[0].nome ?? '' }), campo('Por (só se houver mais de um caminho)', { id: 'p-via', list: 'nomes' }), campo('A', { id: 'p-ate', list: 'nomes' }), erroT(), fim('Criar percurso')); abreCaixa(f); $('p-ate').focus();
}
function caixaRepete(c) {
  const f = el('form', { noValidate: true, onsubmit: e => { e.preventDefault(); if (muda(() => S.P.repete(c, leNum($('r-cada').value) * 60, escritaHora($('r-fim').value), parseInt($('r-passo').value) || 0), { campo: $('r-fim'), msg: n => conta(n, 'comboio criado.', 'comboios criados.') })) $('caixa').close(); } },
    el('h2', { textContent: `Repetir o ${c.nome}` }), el('div', { className: 'tres' }, campo('A cada (min)', { id: 'r-cada', inputMode: 'decimal', value: '60' }), campo('Até às', { id: 'r-fim', value: '21:00' }), campo('Número sobe', { id: 'r-passo', inputMode: 'numeric', value: '2' })), erroT(), fim('Repetir')); abreCaixa(f); $('r-cada').focus(); $('r-cada').select();
}
function caixaComboio() {
  const per = percurso(), ult = caixaComboio.ult ?? {}, dias = escolheDias('t-dia', ult.dias ?? '1111111'), cor = escolheCor('t-cor', ult.cor), nums = S.P.comboios.map(c => c.nome), prim = nums.length ? outroNome(nums.at(-1), 1) : '101';
  let nome = prim; while (nums.includes(nome)) nome = outroNome(nome, 1);
  const saltos = new Set(); let est = null;
  const le = () => { // o que está escrito, pronto para P.cria
    const pontos = pontosDe($('t-de').value, $('t-via').value, $('t-ate').value); if (!$('t-de').value.trim() || !$('t-ate').value.trim()) throw Error('Diz de onde sai e para onde vai.'); est = S.P.caminho(pontos); if (!est) throw Error('Não há caminho entre essas estações.');
    const n = (id, t, min = 0) => { const v = leNum($(id).value); if (!(v >= min)) throw Error(t); return v; }, rep = $('t-rep').checked;
    return { nome: $('t-nome').value, dias: dias.le(), cor: cor.le(), est, partida: escritaHora($('t-hora').value), vel: n('t-vel', 'Escreve a velocidade em km/h.', 1), espera: Math.round(n('t-par', 'Escreve o tempo de paragem em minutos.') * 60), param: saltos.size ? new Set(est.map(e => e.id).filter(id => !saltos.has(id))) : null, ...(rep ? { cada: n('t-cada', 'Escreve o intervalo em minutos.', 1) * 60, fim: escritaHora($('t-fim').value) } : {}), volta: $('t-volta').checked ? n('t-rot', 'Escreve quantos minutos espera antes de voltar.') * 60 : null };
  };
  const paragens = el('details', {}, el('summary'), el('div', { className: 'paragens' })), previa = el('p', { role: 'status' }); let chave = '';
  const olha = () => { clearTimeout(olha.t); olha.t = setTimeout(() => {
    $('t-cads').hidden = !$('t-rep').checked; $('t-rot').closest('label').hidden = !$('t-volta').checked;
    try {
      const o = le(), k = est.map(e => e.id).join(); if (k !== chave) { chave = k; saltos.clear(); paragens.lastChild.replaceChildren(...est.slice(1, -1).map(e => el('label', { className: 'liga' }, el('input', { type: 'checkbox', checked: true, onchange: ev => { ev.target.checked ? saltos.delete(e.id) : saltos.add(e.id); olha(); } }), e.nome))); o.param = null; }
      paragens.hidden = est.length < 3; paragens.firstChild.textContent = saltos.size ? `Pára em ${est.length - 2 - saltos.size} de ${est.length - 2} estações` : 'Pára em todas as estações';
      const h = S.P.horas(o.est, o.partida, o.vel, o.espera, o.param), Q = new Projeto(S.P.texto, ''), antes = S.P.conflitos.length, n = Q.cria({ ...o, est: o.est.map(e => Q.porId.get(e.id)) }), mais = Q.conflitos.length - antes;
      previa.textContent = `${conta(n, 'comboio', 'comboios')}, chega às ${fmtHora(h.at(-1).a)}. ${mais > 0 ? conta(mais, 'conflito novo', 'conflitos novos') + '.' : 'Sem conflitos novos.'}`; previa.style.color = mais > 0 ? 'var(--vermelho)' : '';
    } catch (e) { previa.textContent = e.message; previa.style.color = 'var(--tinta2)'; }
  }, 220); };
  const f = el('form', { noValidate: true, oninput: olha, onsubmit: e => { e.preventDefault(); let o; const r = muda(() => { o = le(); return S.P.cria(o); }, { campo: f.querySelector('.erro-t'), msg: n => conta(n, 'comboio criado.', 'comboios criados.') }); if (!r) return; caixaComboio.ult = { dias: o.dias, cor: o.cor, vel: $('t-vel').value, par: $('t-par').value, de: $('t-de').value, via: $('t-via').value, ate: $('t-ate').value }; S.com = S.P.comboios[S.P.comboios.length - r]; if (S.aba === 'rede') S.aba = 'grafico'; $('caixa').close(); if (!S.P.trajetos(S.com, percurso()).length) S.per = S.P.percursos.find(p => S.P.trajetos(S.com, p).length)?.chave; setTimeout(() => vGraf.mostra(S.com), 40); } },
    el('h2', { textContent: 'Novo comboio' }), el('div', { className: 'grelha' }, campo('De', { id: 't-de', list: 'nomes', value: ult.de ?? per?.est[0].nome ?? '' }), campo('A', { id: 't-ate', list: 'nomes', value: ult.ate ?? per?.est.at(-1).nome ?? '' })),
    el('div', { className: 'tres' }, campo('Número', { id: 't-nome', value: nome }), campo('Parte às', { id: 't-hora', value: '08:00' }), campo('Por (opcional)', { id: 't-via', list: 'nomes', value: ult.via ?? '' }), campo('Velocidade (km/h)', { id: 't-vel', inputMode: 'decimal', value: ult.vel ?? '60' }), campo('Cada paragem (min)', { id: 't-par', inputMode: 'decimal', value: ult.par ?? '0,5' })), paragens,
    el('div', {}, el('label', { className: 'liga' }, el('input', { type: 'checkbox', id: 't-rep' }), 'Repetir ao longo do dia'), el('div', { className: 'grelha', id: 't-cads', hidden: true }, campo('A cada (min)', { id: 't-cada', inputMode: 'decimal', value: '60' }), campo('Última partida às', { id: 't-fim', value: '20:00' })), el('label', { className: 'liga' }, el('input', { type: 'checkbox', id: 't-volta' }), 'Com regresso'), el('label', { className: 'campo', hidden: true }, 'Espera antes de voltar (min)', el('input', { id: 't-rot', inputMode: 'decimal', value: '10' }))),
    el('fieldset', {}, el('legend', { textContent: 'Dias' }), dias), cor, erroT(), fim('Criar', previa));
  abreCaixa(f); $('t-nome').focus(); $('t-nome').select(); olha();
}

// ---- relógio do quadro ----
function acertaRelogio() { $('minuto').value = Math.floor(S.hora / 60); $('horas').textContent = fmtHora(Math.floor(S.hora / 60) * 60); if (vRede.hora !== null) { const n = S.P.comboios.filter(c => (S.dia === null || c.dias[S.dia] === '1') && S.P.onde(c, S.hora)).length; $('aAndar').textContent = n ? conta(n, 'comboio em circulação', 'comboios em circulação') : 'Nenhum comboio a esta hora'; } $('toca').innerHTML = ic(anda.q ? 'para' : 'toca'); $('toca').setAttribute('aria-label', anda.q ? 'Parar os comboios' : 'Pôr os comboios a andar'); }
function para() { cancelAnimationFrame(anda.q); anda.q = 0; acertaRelogio(); }
function anda() { let t = performance.now(); const passo = a => { S.hora = (S.hora + (a - t) / 1000 * 120) % DIA; t = a; vRede.hora = S.hora; vRede.desenha(); acertaRelogio(); anda.q = requestAnimationFrame(passo); }; anda.q = requestAnimationFrame(a => { t = a; passo(a); }); } // 1 segundo = 2 minutos
$('toca').onclick = () => { if (anda.q) para(); else { anda(); acertaRelogio(); } }; $('minuto').oninput = e => { para(); S.hora = e.target.value * 60; vRede.hora = S.hora; vRede.desenha(); acertaRelogio(); };
$('quadro').onclick = e => { const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); para(); mostra(); };

// ---- comandos ----
document.querySelectorAll('nav button').forEach(b => b.onclick = () => poeAba(b.dataset.aba)); $('vistas').onchange = e => vRede.poeModo(e.target.value);
$('mover').onclick = e => { vRede.aMover = !vRede.aMover; e.currentTarget.setAttribute('aria-pressed', vRede.aMover); if (vRede.aMover) aviso('Arrasta uma estação para outro sítio do mapa.'); };
$('abreLista').onclick = () => document.body.classList.toggle('comLista'); $('desfaz').onclick = () => anula(); $('refaz').onclick = () => anula(true); $('avisoAnula').onclick = () => anula();
const vAtual = () => S.aba === 'rede' ? vRede : vGraf; $('mais').onclick = () => S.aba === 'rede' ? vRede.amplia(1.5) : vGraf.amplia(1.5, 1); $('menos').onclick = () => S.aba === 'rede' ? vRede.amplia(1 / 1.5) : vGraf.amplia(1 / 1.5, 1); $('alto').onclick = () => vGraf.amplia(1, 1.5); $('ajusta').onclick = () => S.aba === 'rede' ? vRede.enquadra() : vGraf.ajusta();
$('nome').onchange = e => { S.P.nome = e.target.value.trim() || S.P.nome; S.P.porGuardar = true; copia(); mostra(); }; $('nome').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
$('novo').onclick = caixaNovo; $('guardar').onclick = () => guarda(); $('abrir').onclick = async () => { if (!PC) return $('ficheiro').click(); try { const r = await PC.abre(); if (r) abreBytes(r.nome, r.bytes, r.caminho); } catch (e) { aviso(`Não consegui abrir. ${e.message}`, { erro: true }); } };
$('ficheiro').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f) abreBytes(f.name, await f.arrayBuffer()); };
addEventListener('dragover', e => { e.preventDefault(); $('larga').hidden = false; }); addEventListener('dragleave', e => { if (!e.relatedTarget) $('larga').hidden = true; });
addEventListener('drop', async e => { e.preventDefault(); $('larga').hidden = true; const f = e.dataTransfer.files[0]; if (f) abreBytes(f.name, await f.arrayBuffer(), PC?.caminhoDe(f) ?? null); });
addEventListener('keydown', e => {
  if ($('caixa').open) return; const k = e.key.toLowerCase(), texto = /^(INPUT|SELECT)$/.test(document.activeElement?.tagName) && document.activeElement.type !== 'checkbox' && document.activeElement.type !== 'radio';
  if (e.ctrlKey || e.metaKey) { if (k === 's') guarda(e.shiftKey); else if (k === 'o') $('abrir').click(); else if (!texto && (k === 'y' || k === 'z')) anula(k === 'y' || e.shiftKey); else return; e.preventDefault(); }
  else if (k === 'escape') { document.body.classList.remove('comLista'); if (S.com || S.est || S.lin || S.conf) escolhe({}); } else if (k === 'delete' && !texto && S.com) { const c = S.com; muda(() => S.P.apagaComboio(c), { msg: `Comboio ${c.nome} apagado.` }); }
});
new ResizeObserver(mede).observe($('palco'));
function tema() { const s = el('i', { hidden: true }), cor = {}; document.body.append(s); for (const n of ['papel', 'quadro', 'linha', 'borda', 'tinta', 'tinta2', 'vermelho', ...Array.from({ length: 12 }, (_, i) => 'l' + i)]) { s.style.color = `var(--${n})`; cor[n] = getComputedStyle(s).color; } s.remove(); vRede.cor = { ...cor, fundo: cor.quadro }; vGraf.cor = cor; vGraf.escuro = +/\d+/.exec(cor.papel)[0] < 90; if (S.P) mostra(); }
tema(); new MutationObserver(tema).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme:dark)').onchange = tema; Promise.all([500, 600].map(p => document.fonts.load(`${p} 13px 'Barlow Semi Condensed'`))).then(() => { vRede.refaz(); vGraf.desenha(); });

async function exemplo() { try { const r = await fetch('comboios-de-portugal.fpl'); if (!r.ok) throw Error(); const t = await r.text(); if (await podeFechar()) entra(new Projeto(t, 'Comboios de Portugal')); } catch { aviso('Não consegui abrir o exemplo.', { erro: true }); } }
async function arranca(g) { // o que ficou aberto da última vez
  const h = location.hash.slice(1); if (['rede', 'grafico', 'tabela', 'conflitos'].includes(h)) S.aba = h;
  if (!g?.texto) try { g = JSON.parse(localStorage.getItem('marcha-projeto')); } catch {}
  try { if (g?.texto) { const P = new Projeto(g.texto, g.nome); P.porGuardar = !!g.porGuardar; entra(P, g.caminho ?? null); } } catch {}
  if (!S.P) { entra(Projeto.novo('Projeto novo')); if (window.claude || h === 'exemplo') await exemplo(); }
}
if (PC || window.claude) { $('marca').removeAttribute('href'); $('marca').removeAttribute('title'); }
if (PC) { PC.aoAbrir(r => abreBytes(r.nome, r.bytes, r.caminho)); PC.aoMenu(a => ({ novo: caixaNovo, abrir: () => $('abrir').click(), guardar: () => guarda(), guardarComo: () => guarda(true), desfaz: () => anula(), refaz: () => anula(true) })[a]?.()); $('guardar').querySelector('span').textContent = 'Guardar'; }
const quente = window.claude?.hot; quente?.snapshot?.(estado); const pronto = quente?.ready ? new Promise(ok => quente.ready(async g => { await arranca(g); ok(); })) : arranca(quente?.data); PC && pronto.then(() => PC.pronto());
