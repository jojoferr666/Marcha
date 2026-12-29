// O espaço de trabalho: janelas encostadas umas às outras, ou a flutuar, cada uma com os seus separadores. Cada tipo de separador diz como se desenha em TIPOS.
// TIPOS[t] = { n: nome, ic, g: grupo, varios?, cria(aba, corpo) → { mostra(), mede?(), tira?(), titulo?(), amplia?(f), ajusta?() }, lista?(aba), doc?: secção da documentação }
const TIPOS = {};
// T.p: as janelas, cada uma com os seus separadores e, se flutuar, `fl` = {x,y,w,h} em partes da área. T.arv: como as outras se arrumam,
// { g: id da janela } ou { d: 'h' lado a lado | 'v' por cima, n: [filhos], f: [partes, somam 1] }
const T = { p: [], foco: 0, arv: null, max: null, n: 0, g: 0, z: 1 }, vivas = new Map(), FOLGA = 7;
const novaJ = (abas = [], fl = null) => ({ id: 'j' + T.g++, abas, ativa: abas[0]?.id ?? null, fl });
const todasAbas = () => T.p.flatMap(p => p.abas), abaDe = id => todasAbas().find(a => a.id === id) ?? null, painelDe = id => T.p.findIndex(p => p.abas.some(a => a.id === id)), janelaDe = g => T.p.findIndex(p => p.id === g);
const estreito = () => innerWidth <= 860, soUma = () => estreito() || (T.max && janelaDe(T.max) >= 0), dois = () => T.p.length > 1 && !soUma();
const ativaDe = i => T.p[i]?.abas.find(a => a.id === T.p[i].ativa) ?? T.p[i]?.abas[0] ?? null, abaFoco = () => ativaDe(T.foco) ?? ativaDe(0), visiveis = () => [...(dois() ? T.p.map((_, i) => ativaDe(i)) : [abaFoco()]), ...abasLados()].filter(Boolean);
const novaAba = (tipo, d = {}, nome = null) => ({ id: 'a' + ++T.n, tipo, nome, d });
const tituloAba = a => a.nome || vivas.get(a.id)?.v.titulo?.() || TIPOS[a.tipo].n;

// ---- a árvore das janelas encostadas ----
const paiDe = (id, n = T.arv) => { if (!n?.n) return null; const i = n.n.findIndex(x => x.g === id); if (i >= 0) return { no: n, i }; for (const x of n.n) { const r = paiDe(id, x); if (r) return r; } return null; };
function limpaArv(n) { // tira nós com um só filho e junta os seguidos da mesma direção
  if (!n || n.g) return n; const l = []; n.n.forEach((x, i) => { const y = limpaArv(x); if (!y) return; if (y.n && y.d === n.d) y.n.forEach((z, k) => l.push([z, y.f[k] * n.f[i]])); else l.push([y, n.f[i]]); });
  if (!l.length) return null; if (l.length === 1) return l[0][0]; const t = l.reduce((s, x) => s + x[1], 0); return { d: n.d, n: l.map(x => x[0]), f: l.map(x => x[1] / t) };
}
function tiraArv(id, n = T.arv) { if (!n) return null; if (n.g) return n.g === id ? null : n; const l = n.n.map(x => tiraArv(id, x)); return { d: n.d, n: l, f: n.f }; }
function encosta(j, alvo, lado, parte = null) { // alvo: id de uma janela encostada, ou null para a borda toda
  const d = lado === 'e' || lado === 'd' ? 'h' : 'v', antes = lado === 'e' || lado === 'c', folha = { g: j.id }, par = (x, p) => ({ d, n: antes ? [folha, x] : [x, folha], f: antes ? [p, 1 - p] : [1 - p, p] }); j.fl = null;
  if (!T.arv) T.arv = folha; else if (!alvo || !tem(alvo)) T.arv = par(T.arv, parte ?? 1 / 3); else { const p = paiDe(alvo); if (!p) T.arv = par(T.arv, parte ?? .5); else p.no.n[p.i] = par(p.no.n[p.i], parte ?? .5); } T.arv = limpaArv(T.arv);
}
const tem = (id, n = T.arv) => !!n && (n.g === id || !!n.n?.some(x => tem(id, x)));
function tiraJ(i) { const [j] = T.p.splice(i, 1); T.arv = limpaArv(tiraArv(j.id)); if (T.max === j.id) T.max = null; if (T.foco > i || T.foco >= T.p.length) T.foco = Math.max(0, T.foco - 1); if (!T.arv && T.p.length) encosta(T.p[0], null, 'e'); }
function disposicao() { return { v: 4, p: T.p.map(p => ({ id: p.id, abas: p.abas.map(({ tipo, nome, d }) => ({ tipo, nome, d })), ativa: p.abas.findIndex(a => a.id === p.ativa), fl: p.fl })), arv: structuredClone(T.arv), foco: T.foco }; }
function poeDisposicao(o) {
  for (const id of [...vivas.keys()]) if (!id.startsWith('pl-')) tiraViva(id); T.max = null; T.p = []; T.arv = null; const ids = new Map(), le = x => (x?.abas ?? []).filter(a => TIPOS[a.tipo]).map(a => novaAba(a.tipo, structuredClone(a.d ?? {}), a.nome ?? null));
  for (const x of o?.p ?? []) { const abas = le(x); if (!abas.length) continue; const j = novaJ(abas, x.fl && ['x', 'y', 'w', 'h'].every(k => x.fl[k] >= 0 && x.fl[k] <= 1) ? { ...x.fl } : null); j.ativa = abas[x.ativa]?.id ?? abas[0].id; T.p.push(j); ids.set(x.id, j); }
  if (o?.v === 4) { const copia = n => { if (!n) return null; if (n.g) { const j = ids.get(n.g); return j && !j.fl ? { g: j.id } : null; } return { d: n.d === 'v' ? 'v' : 'h', n: n.n.map(copia), f: n.f.map(f => f > 0 ? f : .5) }; }; T.arv = limpaArv(copia(o.arv)); }
  else if (T.p.length === 2) T.arv = { d: 'h', n: T.p.map(j => ({ g: j.id })), f: [o.prop ?? .5, 1 - (o.prop ?? .5)] }; // de antes da 4.0: dois painéis
  if (!T.p.length) { const l = (estreito() ? APP.barra : APP.abas).filter(t => TIPOS[t]).map(t => novaAba(t)); T.p = [novaJ(l.length ? l : [novaAba('rede')])]; }
  for (const j of T.p) if (!j.fl && !tem(j.id)) encosta(j, null, 'd'); if (!T.arv) encosta(T.p[0], null, 'e'); T.foco = Math.max(0, Math.min(o?.foco ?? 0, T.p.length - 1));
}
function tiraViva(id) { const v = vivas.get(id); if (!v) return; v.v.tira?.(); v.no.remove(); vivas.delete(id); }

function abreAba(tipo, { d = {}, nova = false, painel = null, foca = true } = {}) { // se já houver uma aberta, vai para ela
  if (S.casa) { if (tipo in CASA_T) { casaVer(tipo, d); return mostra(); } return aviso('Abre primeiro um projeto.'); }
  const ha = !nova && (todasAbas().find(a => a.tipo === tipo && a.id === abaFoco()?.id) ?? todasAbas().find(a => a.tipo === tipo)); let a = ha;
  if (ha) Object.assign(ha.d, d); else { a = novaAba(tipo, { ...d }); const p = T.p[painel ?? T.foco] ?? T.p[0], i = p.abas.findIndex(x => x.id === p.ativa); p.abas.splice(i + 1, 0, a); }
  const i = painelDe(a.id); T.p[i].ativa = a.id; if (foca) focaJ(i); document.body.classList.remove('comLista'); mostra(); $('aba-' + a.id)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return a;
}
function focaJ(i) { T.foco = i; const j = T.p[i]; if (T.max && T.max !== j.id) T.max = null; if (j.fl) j.z = ++T.z; FX.a = 'ctx'; }
function vaiParaAba(id) { const i = painelDe(id); if (i < 0) return; T.p[i].ativa = id; focaJ(i); document.body.classList.remove('comLista'); mostra(); }
function fechaAba(id) {
  const i = painelDe(id), p = T.p[i]; if (i < 0) return; if (todasAbas().length === 1) return aviso('Fica sempre pelo menos um separador aberto.'); const k = p.abas.findIndex(a => a.id === id); p.abas.splice(k, 1); tiraViva(id); if (p.ativa === id) p.ativa = (p.abas[k] ?? p.abas[k - 1])?.id ?? null; if (!p.abas.length) tiraJ(i); mostra();
}
function duplicaAba(id) { const a = abaDe(id), i = painelDe(id), n = novaAba(a.tipo, structuredClone(a.d), a.nome && a.nome + ' (cópia)'); T.p[i].abas.splice(T.p[i].abas.indexOf(a) + 1, 0, n); T.p[i].ativa = n.id; mostra(); }
// leva separadores para outro sítio. onde: { t: 'aba', j, pos } junta-os a uma janela; { t: 'lado', alvo, lado } encosta; { t: 'flut', fl } solta
function levaAbas(ids, onde) {
  const l = ids.map(abaDe).filter(Boolean); if (!l.length) return; const de = T.p[painelDe(l[0].id)], toda = de.abas.length === l.length; if (toda && onde.alvo === de.id) return;
  if (onde.t === 'aba') { const j = T.p[janelaDe(onde.j)]; if (!j) return; let pos = onde.pos ?? Infinity; if (j === de) { const k = j.abas.indexOf(l[0]); if (pos > k) pos--; j.abas.splice(k, 1); j.abas.splice(pos, 0, l[0]); } else { de.abas = de.abas.filter(a => !l.includes(a)); if (l.some(a => a.id === de.ativa)) de.ativa = de.abas[0]?.id ?? null; j.abas.splice(pos, 0, ...l); if (!de.abas.length) tiraJ(T.p.indexOf(de)); } j.ativa = l[0].id; focaJ(T.p.indexOf(j)); return mostra(); }
  if (onde.t === 'flut' && toda && T.p.filter(j => !j.fl).length === 1 && !de.fl) return aviso('Fica sempre uma janela encostada. Abre primeiro outra.');
  let j = de; if (!toda) { de.abas = de.abas.filter(a => !l.includes(a)); if (l.some(a => a.id === de.ativa)) de.ativa = de.abas[0].id; j = novaJ(l); T.p.push(j); } else { T.arv = limpaArv(tiraArv(j.id)); }
  T.max = null; if (onde.t === 'flut') j.fl = onde.fl ?? { x: .3, y: .16, w: .44, h: .56 }; else encosta(j, onde.alvo, onde.lado); focaJ(T.p.indexOf(j)); mostra();
}
function moveAba(id, painel, pos = Infinity) { const de = painelDe(id); if (T.p[painel]) return levaAbas([id], { t: 'aba', j: T.p[painel].id, pos }); if (T.p[de].abas.length === 1) return aviso('Abre primeiro outro separador, para ficar um de cada lado.'); levaAbas([id], { t: 'lado', alvo: T.p[de].id, lado: 'd' }); }
function juntaTudo() { const l = todasAbas(), at = abaFoco().id; T.max = null; T.p = [T.p[0]]; Object.assign(T.p[0], { abas: l, ativa: at, fl: null }); T.arv = { g: T.p[0].id }; T.foco = 0; mostra(); }
function amplia1(i) { const j = T.p[i]; T.max = T.max === j.id ? null : j.id; T.foco = i; mostra(); }
// arrumações prontas: cada lista é uma janela
function arrumaEm(q) {
  if (estreito()) return aviso('Neste ecrã só cabe uma janela.'); if (q === 'uma') return juntaTudo(); juntaTudo(); const poe = (t, alvo, lado) => { let a = todasAbas().find(x => x.tipo === t); if (!a) { a = novaAba(t); T.p[0].abas.push(a); } if (T.p[painelDe(a.id)].abas.length > 1) levaAbas([a.id], { t: 'lado', alvo, lado }); return T.p[painelDe(a.id)].id; };
  if (q === 'quatro') { if (!todasAbas().some(a => a.tipo === 'grafico')) T.p[0].abas.push(novaAba('grafico')); const r = poe('rede', T.p[0].id, 'd'); poe('quadro', r, 'b'); poe('horario', T.p[0].id, 'b'); const g = todasAbas().find(a => a.tipo === 'grafico'); vaiParaAba(g.id); }
  if (q === 'duas') divide();
}
// arrumações com nome: as janelas, os separadores e os painéis, para usar em qualquer projeto. O que só faz sentido num projeto (a linha, a estação, o comboio, o dia) não vai
const SO_DAQUI = ['per', 'est', 'com', 'lin', 'rot', 'sel', 'dia', 'comps', 'h', 'lib'], arrumacoes = () => APP.arruma ?? [];
function guardaArruma(nome) {
  nome = String(nome).trim(); if (!nome) throw Error('Dá-lhe um nome.'); const d = disposicao(); for (const p of d.p) for (const a of p.abas) a.d = Object.fromEntries(Object.entries(a.d).filter(([k]) => !SO_DAQUI.includes(k)));
  const o = { n: nome, d, lados: structuredClone(lados()), faixa: APP.faixa }, l = arrumacoes(), i = l.findIndex(x => igualNome(x.n, nome)); poeApp({ arruma: i < 0 ? [...l, o] : l.with(i, o) }); mostra(); aviso(i < 0 ? `Arrumação «${nome}» guardada.` : `Arrumação «${nome}» atualizada.`);
}
function usaArruma(nome) { const o = arrumacoes().find(x => igualNome(x.n, String(nome))); if (!o) throw Error(`Não há nenhuma arrumação «${nome}».`); if (estreito()) return aviso('Neste ecrã só cabe uma janela.'); poeApp({ lados: structuredClone(o.lados), faixa: o.faixa }); poeDisposicao(o.d); FX.ch = ''; document.body.classList.remove('semLista'); mostra(); }
function caixaArrumacoes() {
  const novo = el('input', { className: 'cx', id: 'ar-n', placeholder: 'Rever conflitos', maxLength: 40, 'aria-label': 'Nome da arrumação' }), l = el('div', { className: 'arrumaL' }), muda1 = f => { poeApp({ arruma: f(arrumacoes()) }); mostra(); pinta(); };
  const pinta = () => l.replaceChildren(...(arrumacoes().length ? arrumacoes().map((o, i) => el('div', { className: 'arrumaI' },
    el('input', { className: 'cx', value: o.n, maxLength: 40, translate: false, 'aria-label': `Nome de «${o.n}»`, onchange: e => { const n = e.target.value.trim(); if (!n || arrumacoes().some((x, k) => k !== i && igualNome(x.n, n))) { e.target.value = o.n; return aviso(n ? 'Já há uma com esse nome.' : 'Dá-lhe um nome.', { erro: true }); } muda1(a => a.with(i, { ...o, n })); } }),
    botao('', 'Usar', () => { fechaCaixa(); usaArruma(o.n); }, 'pri'), soIcone('guarda', `Guardar em «${o.n}» o que está aberto agora`, () => { guardaArruma(o.n); pinta(); }, { className: 'btn so' }), soIcone('lixo', `Apagar «${o.n}»`, () => muda1(a => a.toSpliced(i, 1)), { className: 'btn so' }))) : [nota('Ainda não guardaste nenhuma. Põe as janelas como gostas, dá um nome e guarda.')]));
  pinta(); caixa('Arrumações de janelas', [nota('Guarda as janelas, os separadores e os painéis que tens abertos. Serve em qualquer projeto.'), l, campo('Guardar a que está aberta com o nome', novo)], 'Guardar', () => { guardaArruma(novo.value); });
}
function divide() { if (estreito()) return aviso('Neste ecrã só cabe um painel.'); if (T.p.length > 1) return juntaTudo(); const l = T.p[0].abas; if (l.length < 2) return aviso('Abre outro separador para o pôr ao lado.'); const i = l.findIndex(a => a.id === T.p[0].ativa); moveAba((l[i + 1] ?? l[i - 1]).id, 1); }
function renomeiaAba(id) { const b = $('aba-' + id), a = abaDe(id); if (!b) return; const antes = tituloAba(a), n = el('input', { className: 'nomeAba', value: antes, 'aria-label': 'Nome do separador' }); let feito = false; const acaba = ok => { if (feito) return; feito = true; if (ok) { const t = n.value.trim(); a.nome = t && t !== TIPOS[a.tipo].n && t !== antes ? t : t ? a.nome : null; } mostra(); }; n.onblur = () => acaba(true); n.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') acaba(true); if (e.key === 'Escape') acaba(false); }; b.replaceChildren(n); n.focus(); n.select(); }
function menuAba(id, onde) {
  const a = abaDe(id), i = painelDe(id), t = TIPOS[a.tipo], j = T.p[i], k = j.abas.indexOf(a), so = j.abas.length === 1, e = estreito(), lado = l => () => levaAbas([id], { t: 'lado', alvo: so ? null : j.id, lado: l }), sozinha = so && T.p.length === 1; abreMenu(onde, [
    { t: 'Mudar o nome', f: () => renomeiaAba(id) }, { t: 'Duplicar', off: !t.varios, f: () => duplicaAba(id) }, { t: 'Mais para a esquerda', off: !k, f: () => moveAba(id, i, k - 1) }, { t: 'Mais para a direita', off: k === j.abas.length - 1, f: () => moveAba(id, i, k + 2) },
    ...(e ? [] : ['-', { titulo: 'Janela' }, { t: 'Encostar à esquerda', off: sozinha, f: lado('e') }, { t: 'Encostar à direita', off: sozinha, f: lado('d') }, { t: 'Encostar em cima', off: sozinha, f: lado('c') }, { t: 'Encostar em baixo', off: sozinha, f: lado('b') }, { t: 'Pôr a flutuar', off: !!j.fl && so || sozinha, f: () => levaAbas([id], { t: 'flut' }) }, ...T.p.filter(x => x !== j).slice(0, 6).map(x => ({ t: `Juntar a «${tituloAba(ativaDe(T.p.indexOf(x)))}»`, f: () => levaAbas([id], { t: 'aba', j: x.id }) })), { t: 'No ecrã todo', marca: T.max === j.id, off: T.p.length === 1, f: () => amplia1(i) }, { t: 'Passar para os painéis do lado', off: todasAbas().length === 1, f: () => abaParaLado(id) }]),
    DROID || window.claude || JANELA ? null : { t: 'Abrir em janela própria', f: () => abreJanela(a) }, '-', { t: 'Ajuda sobre este separador', f: () => ajudaDe(a.tipo) }, capDe(CAPS_D, TIPOS[a.tipo].doc) ? { t: 'Ver no vídeo', f: () => verVoz(capDe(CAPS_D, TIPOS[a.tipo].doc)) } : null, { t: 'Fechar', k: atalhoDe('fechaAba'), f: () => fechaAba(id) }, { t: 'Fechar os outros', off: todasAbas().length === 1, f: () => { for (const x of todasAbas()) if (x.id !== id) fechaAba(x.id); } }], { rotulo: tituloAba(a) });
}
// a lista do botão +, com pesquisa
function caixaSeparadores() {
  const procura = el('input', { className: 'cx', id: 'sp-q', placeholder: 'Procurar', 'aria-label': 'Procurar separador', autocomplete: 'off' }), l = el('div', { className: 'escolheAba' }), pinta = () => { const q = procura.value, g = new Map(); for (const [t, o] of Object.entries(TIPOS)) if (!o.oculto && (contem(o.n, q) || contem(o.g, q))) { const x = g.get(o.g) ?? []; x.push([t, o]); g.set(o.g, x); } l.replaceChildren(...[...g].map(([n, x]) => el('section', {}, el('h3', { textContent: n }), el('div', {}, x.map(([t, o]) => { const aberto = todasAbas().some(a => a.tipo === t), b = botao(o.ic, el('span', {}, o.n, aberto && !o.varios ? el('small', { textContent: 'aberto' }) : null), () => { fechaCaixa(); abreAba(t, { nova: !!o.varios }); }); return b; }))))); if (!l.children.length) l.replaceChildren(nota('Nenhum separador com esse nome.')); };
  procura.oninput = pinta; pinta(); caixa('Abrir separador', [procura, l], null, () => { l.querySelector('button')?.click(); return false; }, { larga: true }); procura.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); l.querySelector('button')?.click(); } };
}

// ---- desenho das janelas ----
const zoomEcra = () => { const m = $('meio'); return m.getBoundingClientRect().width / (m.offsetWidth || 1); };
function criaJ(j) {
  const tira = el('div', { className: 'abas', role: 'tablist', 'aria-label': 'Separadores' }), no = el('div', { className: 'painel', id: 'painel-' + j.id }, tira, el('div', { className: 'corpo' })), eu = () => T.p.indexOf(j);
  const foca = () => { const i = eu(); if (i < 0 || T.foco === i) return; focaJ(i); if (j.fl) no.style.zIndex = j.z; setTimeout(mostraLados); }; no.addEventListener('pointerdown', foca, true); no.addEventListener('focusin', foca);
  tira.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d || e.altKey || e.ctrlKey || e.target.role !== 'tab') return; e.preventDefault(); const l = estreito() ? todasAbas() : j.abas, k = l.findIndex(a => a.id === j.ativa), v = l[(k + d + l.length) % l.length].id; vaiParaAba(v); $('aba-' + v)?.focus(); });
  tira.addEventListener('pointerdown', e => { if (e.button || e.pointerType === 'touch' && !j.fl || soUma()) return; const b = e.target.closest('[role=tab]'); if (b) pega(e, [b.id.slice(4)], j); else if (!e.target.closest('button,input')) j.fl ? moveFl(e, j) : pega(e, j.abas.map(a => a.id), j); });
  tira.addEventListener('dblclick', e => { if (!e.target.closest('button,input') && T.p.length > 1 && !estreito()) amplia1(eu()); });
  for (const b of ['n', 'e', 's', 'w', 'ne', 'nw', 'se', 'sw']) { const x = el('i', { className: 'pegaB b-' + b }); x.addEventListener('pointerdown', e => j.fl && esticaFl(e, j, b)); no.append(x); }
  return no;
}
function abaEl(a, j, sel) {
  const b = el('button', { type: 'button', role: 'tab', id: 'aba-' + a.id, 'aria-selected': sel, 'aria-controls': 'corpo-' + a.id, tabIndex: sel ? 0 : -1, title: tituloAba(a), onclick: () => vaiParaAba(a.id), ondblclick: () => renomeiaAba(a.id), oncontextmenu: e => { e.preventDefault(); menuAba(a.id, [e.clientX, e.clientY]); }, onauxclick: e => { if (e.button === 1) fechaAba(a.id); } }, elIc(TIPOS[a.tipo].ic), el('span', { className: 'nt', 'data-t': tituloAba(a), textContent: tituloAba(a) }), a.tipo === 'verificacoes' && nVerif() ? el('em', { textContent: nVerif() }) : null); b.dataset.tipo = a.tipo;
  return el('div', { className: 'aba' + (sel ? ' sel' : '') }, b, soIcone('fecha', `Fechar ${tituloAba(a)}`, () => fechaAba(a.id), { className: 'fino' })); // todos iguais: escolher um não muda o tamanho, e fecha-se sem lá entrar
}
function montaPaineis() {
  const meio = $('meio'), varias = dois(), e = estreito(); meio.classList.toggle('dois', varias); if (T.foco >= T.p.length) T.foco = 0;
  T.p.forEach((j, i) => {
    if (!j.el) meio.append(j.el = criaJ(j)); const p = j.el, vis = varias || i === T.foco; p.hidden = !vis; if (!vis) return; p.classList.toggle('foco', varias && T.foco === i); p.classList.toggle('flutuante', !!j.fl && varias);
    const tira = p.querySelector('.abas'), ativa = ativaDe(i), x = tira.scrollLeft; j.ativa = ativa.id;
    tira.replaceChildren(...[...(e ? todasAbas() : j.abas).map(a => abaEl(a, j, a === ativa)), soIcone('mais', 'Abrir separador', caixaSeparadores, { className: 'btn so maisAba' }), el('span', { className: 'esp' }), soIcone('baixo', 'Opções do separador', ev => menuAba(ativa.id, ev.currentTarget), { className: 'btn so opAba' }), T.p.length > 1 && !e ? soIcone(T.max === j.id ? 'encolhe' : 'ajusta', T.max === j.id ? 'Voltar a mostrar as outras janelas' : 'Mostrar só esta janela', () => amplia1(i), { className: 'btn so' }) : null, soIcone('ajuda', 'Ajuda sobre este separador', () => ajudaDe(ativa.tipo), { className: 'btn so' })].filter(Boolean)); tira.scrollLeft = x;
    const corpo = p.querySelector('.corpo'); for (const a of j.abas) { const v = vivas.get(a.id); if (v && v.no.parentElement !== corpo) corpo.append(v.no); if (v) v.no.hidden = a !== ativa; }
    if (!vivas.has(ativa.id)) { const no = el('section', { className: 'sep ' + ativa.tipo, id: 'corpo-' + ativa.id, role: 'tabpanel', 'aria-label': TIPOS[ativa.tipo].n }); corpo.append(no); vivas.set(ativa.id, { no, v: {} }); vivas.get(ativa.id).v = TIPOS[ativa.tipo].cria(ativa, no); }
  });
  for (const p of meio.querySelectorAll(':scope > .painel')) if (!T.p.some(j => j.el === p)) p.remove(); arruma();
}
function arruma() { // dá a cada janela o seu sítio, em píxeis
  const m = $('meio'), W = m.offsetWidth, H = m.offsetHeight; if (!W) return; const divs = [], poe = (j, x, y, w, h) => Object.assign(j.el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  if (!dois()) { poe(T.p[T.foco], 0, 0, W, H); T.p[T.foco].el.style.zIndex = ''; } else {
    const anda = (n, x, y, w, h) => { if (n.g) { const j = T.p[janelaDe(n.g)]; j.el.style.zIndex = ''; return poe(j, x, y, w, h); } const V = n.d === 'v', tot = (V ? h : w) - FOLGA * (n.n.length - 1); let p = V ? y : x, ac = 0; n.n.forEach((c, i) => { ac += n.f[i]; const fim = i === n.n.length - 1 ? (V ? y + h : x + w) : Math.round((V ? y : x) + tot * ac + FOLGA * i), t = fim - p; V ? anda(c, x, p, w, t) : anda(c, p, y, t, h); p += t; if (i < n.n.length - 1) { divs.push({ n, i, V, x: V ? x : p, y: V ? p : y, w: V ? w : FOLGA, h: V ? FOLGA : h, tot, de: V ? y : x }); p += FOLGA; } }); }; anda(T.arv, 0, 0, W, H);
    for (const j of T.p) if (j.fl) { const f = j.fl, w = Math.max(260, Math.min(W, f.w * W)), h = Math.max(180, Math.min(H, f.h * H)); poe(j, Math.round(Math.max(0, Math.min(W - w, f.x * W))), Math.round(Math.max(0, Math.min(H - h, f.y * H))), Math.round(w), Math.round(h)); j.el.style.zIndex = j.z ??= ++T.z; }
  }
  const ds = [...m.querySelectorAll(':scope > .divisor')]; divs.forEach((d, k) => { let n = ds[k]; if (!n) { n = el('div', { className: 'divisor', role: 'separator', tabIndex: 0 }); m.append(n); } n.className = 'divisor' + (d.V ? ' deitado' : ''); n.setAttribute('aria-orientation', d.V ? 'horizontal' : 'vertical'); n.setAttribute('aria-label', d.V ? 'Altura das janelas' : 'Largura das janelas'); Object.assign(n.style, { left: d.x + 'px', top: d.y + 'px', width: d.w + 'px', height: d.h + 'px' }); ligaDivisor(n, d); }); ds.slice(divs.length).forEach(n => n.remove());
}
function ligaDivisor(n, d) {
  const antes = d.n.f.slice(0, d.i).reduce((s, x) => s + x, 0), par = d.n.f[d.i] + d.n.f[d.i + 1], min = Math.min(.45 * par, 150 / d.tot), poe = f => { f = Math.max(min, Math.min(par - min, f)); d.n.f[d.i] = f; d.n.f[d.i + 1] = par - f; arruma(); medeTudo(); };
  const imanes = () => { const v = [1 / 2, 1 / 3, 2 / 3, 1 / 4, 3 / 4].map(x => x * d.tot); for (const o of $('meio').querySelectorAll(':scope > .divisor' + (d.V ? '.deitado' : ':not(.deitado)'))) if (o !== n) v.push((d.V ? o.offsetTop : o.offsetLeft) - d.de - FOLGA * d.i); return v; };
  n.onpointerdown = e => { if (e.button) return; e.preventDefault(); n.setPointerCapture(e.pointerId); const z = zoomEcra(), r = $('meio').getBoundingClientRect(), im = imanes(); n.classList.add('ativo'); n.onpointermove = m => { let p = (d.V ? m.clientY - r.top : m.clientX - r.left) / z - d.de - FOLGA * d.i - FOLGA / 2; if (!m.altKey) p = im.find(x => Math.abs(x - p) < 9) ?? p; poe(p / d.tot - antes); }; n.onpointerup = n.onpointercancel = () => { n.onpointermove = null; n.classList.remove('ativo'); guardaDisp(); mostraLados(); }; };
  n.onkeydown = e => { const s = { ArrowLeft: -.03, ArrowRight: .03, ArrowUp: -.03, ArrowDown: .03 }[e.key]; if (s) { e.preventDefault(); poe(d.n.f[d.i] + s); guardaDisp(); } }; n.ondblclick = () => { d.n.f = d.n.f.map(() => 1 / d.n.f.length); arruma(); medeTudo(); guardaDisp(); };
}

// ---- arrastar: separadores, janelas flutuantes e as bordas delas ----
function mostraAlvo(r) { let a = $('alvoJ'); if (!r) return a?.remove(); if (!a) $('meio').append(a = el('div', { id: 'alvoJ' })); Object.assign(a.style, { left: r[0] + 'px', top: r[1] + 'px', width: r[2] + 'px', height: r[3] + 'px' }); }
const ladoDe = (x, y, w, h, p) => ({ e: [x, y, w * p, h], d: [x + w * (1 - p), y, w * p, h], c: [x, y, w, h * p], b: [x, y + h * (1 - p), w, h * p] });
function bordaEm(x, y) { const { offsetWidth: W, offsetHeight: H } = $('meio'), l = x < 14 ? 'e' : x > W - 14 ? 'd' : y < 10 ? 'c' : y > H - 14 ? 'b' : null; return l && { t: 'lado', alvo: null, lado: l, r: ladoDe(0, 0, W, H, 1 / 3)[l] }; }
function alvoEm(e, ids, de) { // onde ficariam os separadores se fossem largados aqui
  const z = zoomEcra(), m = $('meio').getBoundingClientRect(), x = (e.clientX - m.left) / z, y = (e.clientY - m.top) / z, toda = de.abas.length === ids.length, so = toda && T.p.length === 1, { offsetWidth: W, offsetHeight: H } = $('meio'); if (x < -30 || y < -30 || x > W + 30 || y > H + 30) return null;
  const solta = () => { const w = .44, h = .56; return { t: 'flut', fl: { x: Math.max(0, Math.min(1 - w, x / W - .1)), y: Math.max(0, Math.min(1 - h, y / H - .02)), w, h }, r: [Math.max(0, Math.min(W * (1 - w), x - W * .1)), Math.max(0, Math.min(H * (1 - h), y - H * .02)), W * w, H * h] }; }; if (e.shiftKey && !so) return solta();
  const cima = T.p.filter(j => j.fl && !(toda && j === de)).sort((a, b) => b.z - a.z), dentro = j => { const n = j.el; return x >= n.offsetLeft && x <= n.offsetLeft + n.offsetWidth && y >= n.offsetTop && y <= n.offsetTop + n.offsetHeight; }, j = cima.find(dentro) ?? T.p.find(k => !k.fl && dentro(k));
  if (j) { const n = j.el, t = n.querySelector('.abas'); if (y < n.offsetTop + t.offsetHeight) { if (toda && j === de) return null; const l = [...t.querySelectorAll('.aba')], i = l.findIndex(a => { const r = a.getBoundingClientRect(); return e.clientX < r.left + r.width / 2; }), pos = i < 0 ? l.length : i, q = l[Math.min(pos, l.length - 1)].getBoundingClientRect(); return { t: 'aba', j: j.id, pos, r: [((i < 0 ? q.right : q.left) - m.left) / z - 2, n.offsetTop, 4, t.offsetHeight] }; } }
  const b = !so && bordaEm(x, y); if (b) return b; if (!j) return null; const n = j.el, u = (x - n.offsetLeft) / n.offsetWidth, v = (y - n.offsetTop) / n.offsetHeight, perto = Object.entries({ e: u, d: 1 - u, c: v, b: 1 - v }).sort((a, b) => a[1] - b[1])[0];
  if (!j.fl && perto[1] < .26) return toda && j === de ? null : { t: 'lado', alvo: j.id, lado: perto[0], r: ladoDe(n.offsetLeft, n.offsetTop, n.offsetWidth, n.offsetHeight, .5)[perto[0]] };
  if (j === de) return toda ? null : solta(); return { t: 'aba', j: j.id, r: [n.offsetLeft, n.offsetTop, n.offsetWidth, n.offsetHeight] };
}
function arrasta(e, anda, larga) { // só começa depois de andar 6 píxeis, para um clique continuar a ser um clique
  const x0 = e.clientX, y0 = e.clientY; let vai = false; const m = o => { if (!vai && Math.hypot(o.clientX - x0, o.clientY - y0) < 6) return; if (!vai) { vai = true; document.body.classList.add('aArrastar'); } o.preventDefault(); anda(o, x0, y0); }, f = o => { removeEventListener('pointermove', m, true); removeEventListener('pointerup', f, true); removeEventListener('pointercancel', f, true); removeEventListener('keydown', t, true); document.body.classList.remove('aArrastar'); if (vai) { const come = c => { c.stopPropagation(); c.preventDefault(); }; addEventListener('click', come, { once: true, capture: true }); setTimeout(() => removeEventListener('click', come, true), 50); larga(o.type === 'pointerup' ? o : null); } }, t = k => { if (k.key === 'Escape') f({ type: 'nada' }); };
  addEventListener('pointermove', m, true); addEventListener('pointerup', f, true); addEventListener('pointercancel', f, true); addEventListener('keydown', t, true);
}
const poeVoo = (n, o) => { n.style.transform = `translate(${Math.min(o.clientX + 12, innerWidth - n.offsetWidth - 6)}px,${o.clientY + 10}px)`; }; // o nome que segue o rato
function pega(e, ids, de) { let alvo = null, voo; arrasta(e, o => { voo ??= document.body.appendChild(el('div', { id: 'voo', textContent: ids.map(i => tituloAba(abaDe(i))).join(', ') })); poeVoo(voo, o); const l = ladoEm(o); alvo = l ? { painel: l } : alvoEm(o, ids, de); mostraAlvo(alvo?.r); }, o => { voo?.remove(); mostraAlvo(null); marcaBarra(null); if (!o || !alvo) return; if (alvo.painel) { for (const i of ids) abaParaLado(i, alvo.painel); return; } levaAbas(ids, alvo); }); }
function moveFl(e, j) { // agarra às bordas da área e às das outras janelas; na beira de tudo, encosta
  const z = zoomEcra(), n = j.el, X = n.offsetLeft, Y = n.offsetTop, w = n.offsetWidth, h = n.offsetHeight, { offsetWidth: W, offsetHeight: H } = $('meio'), outros = T.p.filter(o => o !== j && !o.el.hidden).map(o => o.el), vx = [0, W, ...outros.flatMap(o => [o.offsetLeft, o.offsetLeft + o.offsetWidth])], vy = [0, H, ...outros.flatMap(o => [o.offsetTop, o.offsetTop + o.offsetHeight])], r = $('meio').getBoundingClientRect(), agarra = (p, t, v) => { for (const q of v) { if (Math.abs(p - q) < 10) return q; if (Math.abs(p + t - q) < 10) return q - t; } return p; }; let borda = null;
  arrasta(e, (o, x0, y0) => { const x = Math.max(0, Math.min(W - w, agarra(X + (o.clientX - x0) / z, w, vx))), y = Math.max(0, Math.min(H - h, agarra(Y + (o.clientY - y0) / z, h, vy))); j.fl = { ...j.fl, x: x / W, y: y / H, w: w / W, h: h / H }; arruma(); borda = bordaEm((o.clientX - r.left) / z, (o.clientY - r.top) / z); mostraAlvo(borda?.r); }, o => { mostraAlvo(null); if (o && borda) return levaAbas(j.abas.map(a => a.id), borda); guardaDisp(); });
}
function esticaFl(e, j, b) { e.preventDefault(); e.stopPropagation(); const z = zoomEcra(), n = j.el, X = n.offsetLeft, Y = n.offsetTop, w = n.offsetWidth, h = n.offsetHeight, { offsetWidth: W, offsetHeight: H } = $('meio'), im = (v, t) => [0, t / 2, t / 3, 2 * t / 3, t].find(q => Math.abs(q - v) < 9) ?? v; arrasta(e, (o, x0, y0) => { const dx = (o.clientX - x0) / z, dy = (o.clientY - y0) / z; let l = X, t = Y, r = X + w, q = Y + h; if (b.includes('w')) l = Math.min(r - 260, Math.max(0, im(l + dx, W))); if (b.includes('e')) r = Math.max(l + 260, Math.min(W, im(r + dx, W))); if (b.includes('n')) t = Math.min(q - 180, Math.max(0, im(t + dy, H))); if (b.includes('s')) q = Math.max(t + 180, Math.min(H, im(q + dy, H))); j.fl = { x: l / W, y: t / H, w: (r - l) / W, h: (q - t) / H }; arruma(); medeTudo(); }, () => guardaDisp()); }
function preparaPaineis() {
  new ResizeObserver(() => { const e = estreito(); if (e !== preparaPaineis.e) { preparaPaineis.e = e; poeFormato(); if (S.P) mostra(); } if (T.p.length && T.p[0].el) arruma(); medeTudo(); }).observe($('meio'));
}
function medeTudo() { for (const a of visiveis()) vivas.get(a.id)?.v.mede?.(); }
const ajudaDe = tipo => abreDoc('documentacao.html#' + (TIPOS[tipo].doc ?? 'separadores'));
