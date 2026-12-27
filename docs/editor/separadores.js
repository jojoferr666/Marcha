// O espaço de trabalho: um ou dois painéis, cada um com os seus separadores. Cada tipo de separador diz como se desenha em TIPOS.
// TIPOS[t] = { n: nome, ic, g: grupo, varios?, cria(aba, corpo) → { mostra(), mede?(), tira?(), titulo?(), amplia?(f), ajusta?() }, lista?(aba), doc?: secção da documentação }
const TIPOS = {};
const T = { p: [{ abas: [], ativa: null }, { abas: [], ativa: null }], foco: 0, prop: .5, n: 0 }, vivas = new Map();
const todasAbas = () => T.p.flatMap(p => p.abas), abaDe = id => todasAbas().find(a => a.id === id) ?? null, painelDe = id => T.p.findIndex(p => p.abas.some(a => a.id === id));
const estreito = () => innerWidth <= 860, dois = () => T.p[1].abas.length > 0 && !estreito();
const ativaDe = i => T.p[i].abas.find(a => a.id === T.p[i].ativa) ?? T.p[i].abas[0] ?? null, abaFoco = () => ativaDe(T.foco) ?? ativaDe(0), visiveis = () => dois() ? [ativaDe(0), ativaDe(1)].filter(Boolean) : [abaFoco()].filter(Boolean);
const novaAba = (tipo, d = {}, nome = null) => ({ id: 'a' + ++T.n, tipo, nome, d });
const tituloAba = a => a.nome || vivas.get(a.id)?.v.titulo?.() || TIPOS[a.tipo].n;

function disposicao() { return { p: T.p.map(p => ({ abas: p.abas.map(({ tipo, nome, d }) => ({ tipo, nome, d })), ativa: p.abas.findIndex(a => a.id === p.ativa) })), foco: T.foco, prop: T.prop }; }
function poeDisposicao(o) {
  for (const id of [...vivas.keys()]) tiraViva(id); T.p = [0, 1].map(i => { const abas = (o?.p?.[i]?.abas ?? []).filter(a => TIPOS[a.tipo]).map(a => novaAba(a.tipo, structuredClone(a.d ?? {}), a.nome ?? null)); return { abas, ativa: abas[o?.p?.[i]?.ativa ?? 0]?.id ?? abas[0]?.id ?? null }; });
  if (!T.p[0].abas.length) { T.p[0].abas = APP.abas.filter(t => TIPOS[t]).map(t => novaAba(t)); if (!T.p[0].abas.length) T.p[0].abas = [novaAba('rede')]; T.p[0].ativa = T.p[0].abas[0].id; } T.foco = T.p[1].abas.length ? o?.foco ?? 0 : 0; T.prop = o?.prop ?? .5;
}
function tiraViva(id) { const v = vivas.get(id); if (!v) return; v.v.tira?.(); v.no.remove(); vivas.delete(id); }

function abreAba(tipo, { d = {}, nova = false, painel = null, foca = true } = {}) { // se já houver uma aberta, vai para ela
  if (S.casa) { if (tipo in CASA_T) { casaVer(tipo, d); return mostra(); } return aviso('Abre primeiro um projeto.'); }
  const ha = !nova && (todasAbas().find(a => a.tipo === tipo && a.id === abaFoco()?.id) ?? todasAbas().find(a => a.tipo === tipo)); let a = ha;
  if (ha) Object.assign(ha.d, d); else { a = novaAba(tipo, { ...d }); const p = T.p[painel ?? (T.p[1].abas.length ? T.foco : 0)], i = p.abas.findIndex(x => x.id === p.ativa); p.abas.splice(i + 1, 0, a); }
  const i = painelDe(a.id); T.p[i].ativa = a.id; if (foca) T.foco = i; document.body.classList.remove('comLista'); mostra(); $('aba-' + a.id)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return a;
}
function vaiParaAba(id) { const i = painelDe(id); if (i < 0) return; T.p[i].ativa = id; T.foco = i; document.body.classList.remove('comLista'); mostra(); }
function fechaAba(id) {
  const i = painelDe(id), p = T.p[i]; if (i < 0) return; if (todasAbas().length === 1) return aviso('Fica sempre pelo menos um separador aberto.'); const k = p.abas.findIndex(a => a.id === id); p.abas.splice(k, 1); tiraViva(id); if (p.ativa === id) p.ativa = (p.abas[k] ?? p.abas[k - 1])?.id ?? null;
  if (!T.p[0].abas.length) { T.p = [T.p[1], { abas: [], ativa: null }]; } if (!T.p[T.foco].abas.length) T.foco = 0; mostra();
}
function duplicaAba(id) { const a = abaDe(id), i = painelDe(id), n = novaAba(a.tipo, structuredClone(a.d), a.nome && a.nome + ' (cópia)'); T.p[i].abas.splice(T.p[i].abas.indexOf(a) + 1, 0, n); T.p[i].ativa = n.id; mostra(); }
function moveAba(id, painel, pos = Infinity) { const de = painelDe(id), a = abaDe(id), l = T.p[de].abas, k = l.indexOf(a); if (de !== painel && l.length === 1 && !T.p[painel].abas.length) return aviso('Abre primeiro outro separador, para ficar um de cada lado.'); l.splice(k, 1); if (de === painel && pos > k) pos--; T.p[painel].abas.splice(pos, 0, a); if (T.p[de].ativa === id && de !== painel) T.p[de].ativa = (l[k - 1] ?? l[k])?.id ?? null; T.p[painel].ativa = id; T.foco = painel; if (!T.p[0].abas.length) { T.p = [T.p[1], { abas: [], ativa: null }]; T.foco = 0; } mostra(); }
function renomeiaAba(id) { const b = $('aba-' + id), a = abaDe(id); if (!b) return; const antes = tituloAba(a), n = el('input', { className: 'nomeAba', value: antes, 'aria-label': 'Nome do separador' }); let feito = false; const acaba = ok => { if (feito) return; feito = true; if (ok) { const t = n.value.trim(); a.nome = t && t !== TIPOS[a.tipo].n && t !== antes ? t : t ? a.nome : null; } mostra(); }; n.onblur = () => acaba(true); n.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') acaba(true); if (e.key === 'Escape') acaba(false); }; b.replaceChildren(n); n.focus(); n.select(); }
function menuAba(id, onde) {
  const a = abaDe(id), i = painelDe(id), t = TIPOS[a.tipo], k = T.p[i].abas.indexOf(a); abreMenu(onde, [
    { t: 'Mudar o nome', f: () => renomeiaAba(id) }, { t: 'Duplicar', off: !t.varios, f: () => duplicaAba(id) }, '-',
    { t: i ? 'Passar para o lado esquerdo' : 'Pôr ao lado', off: estreito(), f: () => moveAba(id, 1 - i) }, { t: 'Mais para a esquerda', off: !k, f: () => moveAba(id, i, k - 1) }, { t: 'Mais para a direita', off: k === T.p[i].abas.length - 1, f: () => moveAba(id, i, k + 2) },
    DROID || window.claude || JANELA ? null : { t: 'Abrir em janela própria', f: () => abreJanela(a) }, '-', { t: 'Ajuda sobre este separador', f: () => ajudaDe(a.tipo) }, { t: 'Fechar', k: atalhoDe('fechaAba'), f: () => fechaAba(id) }, { t: 'Fechar os outros', off: todasAbas().length === 1, f: () => { for (const x of todasAbas()) if (x.id !== id) fechaAba(x.id); } }], { rotulo: tituloAba(a) });
}
// a lista do botão +, com pesquisa
function caixaSeparadores() {
  const procura = el('input', { className: 'cx', id: 'sp-q', placeholder: 'Procurar', 'aria-label': 'Procurar separador', autocomplete: 'off' }), l = el('div', { className: 'escolheAba' }), pinta = () => { const q = procura.value, g = new Map(); for (const [t, o] of Object.entries(TIPOS)) if (!o.oculto && (contem(o.n, q) || contem(o.g, q))) { const x = g.get(o.g) ?? []; x.push([t, o]); g.set(o.g, x); } l.replaceChildren(...[...g].map(([n, x]) => el('section', {}, el('h3', { textContent: n }), el('div', {}, x.map(([t, o]) => { const aberto = todasAbas().some(a => a.tipo === t), b = botao(o.ic, el('span', {}, o.n, aberto && !o.varios ? el('small', { textContent: 'aberto' }) : null), () => { fechaCaixa(); abreAba(t, { nova: !!o.varios }); }); return b; }))))); if (!l.children.length) l.replaceChildren(nota('Nenhum separador com esse nome.')); };
  procura.oninput = pinta; pinta(); caixa('Abrir separador', [procura, l], null, () => { l.querySelector('button')?.click(); return false; }, { larga: true }); procura.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); l.querySelector('button')?.click(); } };
}

// ---- desenho dos painéis ----
function montaPaineis() {
  const meio = $('meio'); meio.classList.toggle('dois', dois()); meio.style.setProperty('--prop', T.prop);
  for (const i of [0, 1]) {
    const p = $('painel' + i), vis = dois() ? true : i === (T.p[1].abas.length ? T.foco : 0); p.hidden = !vis || !T.p[i].abas.length; if (p.hidden) continue; p.classList.toggle('foco', dois() && T.foco === i);
    const tira = p.querySelector('.abas'), ativa = ativaDe(i); T.p[i].ativa = ativa?.id ?? null; const x = tira.scrollLeft;
    tira.replaceChildren(...T.p[i].abas.map((a, k) => { const sel = a === ativa, b = el('button', { type: 'button', role: 'tab', id: 'aba-' + a.id, 'aria-selected': sel, 'aria-controls': 'corpo-' + a.id, tabIndex: sel ? 0 : -1, draggable: true, title: tituloAba(a), onclick: () => vaiParaAba(a.id), ondblclick: () => renomeiaAba(a.id), oncontextmenu: e => { e.preventDefault(); menuAba(a.id, [e.clientX, e.clientY]); }, onauxclick: e => { if (e.button === 1) fechaAba(a.id); } }, elIc(TIPOS[a.tipo].ic), el('span', { className: 'nt', textContent: tituloAba(a) }), a.tipo === 'verificacoes' && nVerif() ? el('em', { textContent: nVerif() }) : null);
      b.dataset.tipo = a.tipo; b.ondragstart = e => { e.dataTransfer.setData('text/marcha-aba', a.id); e.dataTransfer.effectAllowed = 'move'; }; b.ondragover = e => { if (e.dataTransfer.types.includes('text/marcha-aba')) { e.preventDefault(); e.stopPropagation(); b.classList.add('alvo'); } }; b.ondragleave = () => b.classList.remove('alvo'); b.ondrop = e => { const id = e.dataTransfer.getData('text/marcha-aba'); if (id) { e.preventDefault(); e.stopPropagation(); moveAba(id, i, k + (e.offsetX > b.offsetWidth / 2 ? 1 : 0)); } };
      return el('div', { className: 'aba' + (sel ? ' sel' : '') }, b, sel ? soIcone('baixo', 'Opções do separador', e => menuAba(a.id, e.currentTarget), { className: 'fino' }) : null, sel ? soIcone('fecha', `Fechar ${tituloAba(a)}`, () => fechaAba(a.id), { className: 'fino' }) : null); }), soIcone('mais', 'Abrir separador', caixaSeparadores, { className: 'btn so maisAba' }), el('span', { className: 'esp' }), soIcone('ajuda', 'Ajuda sobre este separador', () => ajudaDe(ativa.tipo), { className: 'btn so' }));
    tira.scrollLeft = x; const corpo = p.querySelector('.corpo'); for (const a of T.p[i].abas) { const v = vivas.get(a.id); if (v && v.no.parentElement !== corpo) corpo.append(v.no); if (v) v.no.hidden = a !== ativa; }
    if (ativa && !vivas.has(ativa.id)) { const no = el('section', { className: 'sep ' + ativa.tipo, id: 'corpo-' + ativa.id, role: 'tabpanel', 'aria-label': TIPOS[ativa.tipo].n }); corpo.append(no); vivas.set(ativa.id, { no, v: {} }); vivas.get(ativa.id).v = TIPOS[ativa.tipo].cria(ativa, no); }
  }
  // barra de baixo no telemóvel: cinco escolhidos e o resto em «Mais»
  const at = abaFoco()?.tipo; $('fundo').replaceChildren(...APP.barra.filter(t => TIPOS[t]).slice(0, 5).map(t => { const b = el('button', { type: 'button', onclick: () => abreAba(t) }, el('span', { textContent: TIPOS[t].curto ?? TIPOS[t].n })); b.dataset.tipo = t; b.insertAdjacentHTML('afterbegin', ic(TIPOS[t].ic)); if (t === at) b.setAttribute('aria-current', 'page'); return b; }), (() => { const b = el('button', { type: 'button', onclick: caixaSeparadores }, el('span', { textContent: 'Mais' })); b.insertAdjacentHTML('afterbegin', ic('pontos')); if (!APP.barra.includes(at)) b.setAttribute('aria-current', 'page'); return b; })());
}
function preparaPaineis() {
  for (const i of [0, 1]) { const p = $('painel' + i), t = p.querySelector('.abas'); p.addEventListener('pointerdown', () => { if (T.foco !== i && dois()) { T.foco = i; setTimeout(mostraLados); } }, true); p.addEventListener('focusin', () => { if (T.foco !== i && dois()) { T.foco = i; setTimeout(mostraLados); } });
    t.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d || e.altKey || e.ctrlKey || e.target.role !== 'tab') return; e.preventDefault(); const l = T.p[i].abas, k = l.findIndex(a => a.id === T.p[i].ativa); vaiParaAba(l[(k + d + l.length) % l.length].id); $('aba-' + T.p[i].ativa)?.focus(); });
    p.ondragover = e => { if (e.dataTransfer.types.includes('text/marcha-aba')) e.preventDefault(); }; p.ondrop = e => { const id = e.dataTransfer.getData('text/marcha-aba'); if (!id) return; e.preventDefault(); const r = p.getBoundingClientRect(); moveAba(id, !dois() && e.clientX > r.left + r.width * .6 ? 1 : i); }; }
  const d = $('divisor'); const poe = x => { const r = $('meio').getBoundingClientRect(); T.prop = Math.max(.2, Math.min(.8, (x - r.left) / r.width)); $('meio').style.setProperty('--prop', T.prop); medeTudo(); }; d.onpointerdown = e => { d.setPointerCapture(e.pointerId); d.onpointermove = m => poe(m.clientX); d.onpointerup = () => { d.onpointermove = null; guardaDisp(); }; }; d.onkeydown = e => { const s = { ArrowLeft: -.03, ArrowRight: .03 }[e.key]; if (s) { e.preventDefault(); T.prop = Math.max(.2, Math.min(.8, T.prop + s)); $('meio').style.setProperty('--prop', T.prop); medeTudo(); guardaDisp(); } }; d.ondblclick = () => { T.prop = .5; mostra(); };
  new ResizeObserver(() => { const e = estreito(); if (e !== preparaPaineis.e) { preparaPaineis.e = e; if (S.P) mostra(); } medeTudo(); }).observe($('meio'));
}
function medeTudo() { for (const a of visiveis()) vivas.get(a.id)?.v.mede?.(); }
const ajudaDe = tipo => abreDoc('documentacao.html#' + (TIPOS[tipo].doc ?? 'separadores'));
