// Peças do ecrã: criar elementos, campos, botões, menus, caixas e avisos.
const $ = id => document.getElementById(id);
const el = (t, props = {}, ...f) => { const n = document.createElement(t); if (t === 'input' || t === 'form') n.setAttribute('autocomplete', 'off'); for (const [k, v] of Object.entries(props)) if (v !== undefined && v !== null) k in n && k !== 'list' && !k.startsWith('aria') ? n[k] = v : n.setAttribute(k, v); n.append(...f.flat(9).filter(x => x !== null && x !== undefined && x !== false)); return n; };
const conta = (n, um, mais) => `${n} ${n === 1 ? um : mais}`, num1 = n => n.toLocaleString(LOC(), { maximumFractionDigits: 1 }), inteiro = n => Math.round(n).toLocaleString(LOC());
const leNum = t => { const s = String(t).trim().replace(/\s/g, '').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(s) ? +s : NaN; };
const igualNome = (a, b) => a.localeCompare(b, 'pt', { sensitivity: 'base' }) === 0, contem = (t, q) => semAcento(t).includes(semAcento(q)), semAcento = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const DIAS = [['S', 'Segunda'], ['T', 'Terça'], ['Q', 'Quarta'], ['Q', 'Quinta'], ['S', 'Sexta'], ['S', 'Sábado'], ['D', 'Domingo']], CURTO = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
const CORES = [['#0B62AE', 'azul'], ['#C6201F', 'vermelho'], ['#12703D', 'verde'], ['#D9660A', 'laranja'], ['#8E2C83', 'roxo'], ['#00737E', 'turquesa'], ['#7A4B12', 'castanho'], ['#14191A', 'preto']];
const PC = window.marchaPC ?? null, DROID = window.marchaAndroid ?? null; // aplicação de computador e de Android
const MAC = /Mac|iPhone|iPad/.test(navigator.platform), hojeIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// ---- definições do aparelho ----
const APP0 = { tema: 'sistema', letra: 100, idioma: null, abas: ['rede', 'grafico', 'horario', 'comboios', 'verificacoes'], barra: ['rede', 'grafico', 'horario', 'comboios', 'verificacoes'], atalhos: {}, copiaMin: 10, copiaN: 30, pasta: '', dicas: true, vistas: {}, novidades: '', velocidade: 120, avisaVersao: true, preso: false, faixa: 'alta', lados: null, arruma: [], mapaVias: null, botoes: [], nbAvisa: true, nbSoma: true };
const APP = { ...APP0, ...(() => { try { return JSON.parse(localStorage.getItem('marcha-app')) ?? {}; } catch { return {}; } })() };
function poeApp(d) { Object.assign(APP, d); try { localStorage.setItem('marcha-app', JSON.stringify(APP)); } catch { /* sem espaço ou sem permissão: vale só até fechar */ } vesteApp(); }
function vesteApp() { const r = document.documentElement; APP.tema === 'sistema' ? delete r.dataset.theme : r.dataset.theme = APP.tema === 'claro' ? 'light' : 'dark'; r.style.setProperty('--zoom', APP.letra / 100); window.aoVestir?.(); }

// ---- campos e botões ----
const campo = (rot, props) => el('label', { className: 'campo' }, el('span', { textContent: rot }), props.nodeType ? props : el('input', { autocomplete: 'off', ...props }));
const botao = (icone, texto, onclick, classe = '') => { const b = el('button', { type: 'button', className: 'btn ' + classe, onclick }, texto); if (icone) b.insertAdjacentHTML('afterbegin', ic(icone)); return b; };
const soIcone = (icone, rot, onclick, props = {}) => { const b = el('button', { type: 'button', 'aria-label': rot, title: rot, onclick, ...props, className: props.className === 'fino' ? 'btn so fino' : props.className ?? 'btn so' }); b.innerHTML = ic(icone); return b; };
const cabeca = (t, fecha) => el('div', { className: 'cab' }, el('h2', { textContent: t }), soIcone('fecha', 'Fechar', fecha));
const risca = cor => { const i = el('i'); i.style.background = cor; return i; };
const erroT = () => el('p', { className: 'erro-t', role: 'alert' }), nota = t => el('p', { className: 'nota', textContent: t });
const lig = (texto, checked, onchange, props = {}) => el('label', { className: 'liga' }, el('input', { type: 'checkbox', checked, onchange: e => onchange?.(e.target.checked, e), ...props }), el('span', {}, texto));
const escolha = (ops, valor, onchange, props = {}) => el('select', { className: 'cx', onchange: e => onchange?.(e.target.value, e), ...props }, ops.map(o => { const [v, t, off] = Array.isArray(o) ? o : [o, o]; return el('option', { value: v, textContent: t, selected: String(v) === String(valor), disabled: !!off }); }));
const partes = (nome, ops, valor, muda, rot) => el('fieldset', { className: 'par fino' }, el('legend', { hidden: true, textContent: rot }), ops.map(([v, t]) => el('label', { title: t }, el('input', { type: 'radio', name: nome, id: `${nome}-${v}`, value: v, checked: v === valor, onchange: () => muda(v) }), el('span', { textContent: t }))));
const escolheDias = (nome, valor, muda) => { const f = el('fieldset', { className: 'dias' }, el('legend', { hidden: true, textContent: 'Dias de circulação' }), DIAS.map(([l, n], i) => el('label', { title: n }, el('input', { type: 'checkbox', id: `${nome}${i}`, checked: valor[i] === '1', 'aria-label': n, onchange: () => muda?.(le()) }), l))); const le = () => [...f.querySelectorAll('input')].map(x => x.checked ? '1' : '0').join(''); f.le = le; return f; };
const escolheCor = (nome, valor, muda, vazia = false) => {
  const lista = [...(vazia ? [['', 'sem cor própria']] : []), ...CORES, ...(valor && !CORES.some(([c]) => c === valor) ? [[valor, 'cor do ficheiro']] : [])];
  const f = el('fieldset', { className: 'cores' }, el('legend', { textContent: 'Cor', className: 'campo' }), lista.map(([c, n], i) => { const l = el('label', { title: n, className: c ? '' : 'semcor' }, el('input', { type: 'radio', name: nome, id: `${nome}${i}`, value: c, checked: c === (valor ?? (vazia ? '' : CORES[0][0])), 'aria-label': n, onchange: () => muda?.(c) })); l.style.setProperty('--c', c || 'transparent'); return l; }),
    el('label', { className: 'outra', title: 'Outra cor' }, el('input', { type: 'color', id: nome + 'x', 'aria-label': 'Outra cor', value: /^#[0-9a-f]{6}$/i.test(valor ?? '') ? valor : '#0b62ae', onchange: e => { f.escolhida = e.target.value.toUpperCase(); f.querySelectorAll('[type=radio]').forEach(r => { r.checked = false; }); muda?.(f.escolhida); } })));
  f.addEventListener('change', e => { if (e.target.type === 'radio') f.escolhida = null; }); f.le = () => f.escolhida ?? f.querySelector('[type=radio]:checked')?.value ?? valor; return f;
};
// que comboios se veem: todos, os de um dia da semana ou os de uma data
const escolheDia = (nome, valor, muda) => { const data = typeof valor === 'string'; return el('fieldset', { className: 'dias' }, el('legend', { hidden: true, textContent: 'Mostrar comboios de' }), [['Todos', 'Todos os dias'], ...DIAS].map(([l, n], i) => el('label', { title: i && S.P?.semana ? nomeDia(somaDias(S.P.semana, i - 1)) : n, className: i ? '' : 'todos' }, el('input', { type: 'radio', name: nome + 'dia', id: nome + 'dia' + i, 'aria-label': n, checked: valor === (i ? i - 1 : null), onchange: () => muda(i ? i - 1 : null) }), l)),
  el('label', { className: 'data' + (data ? ' posta' : ''), title: 'Uma data: conta com feriados e exceções' }, el('input', { type: 'date', id: nome + 'data', 'aria-label': 'Uma data', value: data ? valor : '', onchange: e => muda(e.target.value || null) }), data ? null : elIc('calendario')), escolheSemana()); };
// que semana se vê: só quando há comboios com datas próprias. A mesma em todos os separadores
const nomeSemana = (s, curto) => { const en = IDIOMA === 'en', [a, b] = [s, somaDias(s, 6)].map(d => { d = new Date(d + 'T12:00'); return { d: d.getDate(), a: d.getFullYear(), m: d.toLocaleDateString(LOC(), { month: curto ? 'short' : 'long' }).replace('.', '') }; }), de = curto || en ? ' ' : ' de '; return `${a.d}${a.m !== b.m ? de + a.m : ''}${en ? '–' : ' a '}${b.d}${de}${b.m}${curto ? '' : de + b.a}`; };
function escolheSemana() {
  const { P } = S; if (!P?.temDatas) return null; const s = P.semana, l = P.semanas(), ant = s && l.findLast(o => o.seg < s), seg = s && l.find(o => o.seg > s), vai = (o, t, rot) => { const b = botao('', t, () => mudaSemana(o.seg), 'fino'); b.disabled = !o; b.title = rot; b.setAttribute('aria-label', rot); return b; };
  return el('span', { className: 'semanaS' }, vai(ant, '‹', 'Semana anterior'), el('button', { type: 'button', className: 'btn', title: s ? `Semana de ${nomeSemana(s)}. Carrega para escolher outra.` : 'Carrega para ver só uma semana.', textContent: s ? nomeSemana(s, true) : 'Todas as semanas', onclick: e => {
    const h = segunda(hojeIso()), m = l.reduce((x, o) => o.n > (x?.n ?? 0) ? o : x, null); abreMenu(e.currentTarget, [l.length > 1 && !JANELA ? { t: 'Comparar com outra semana', f: () => abreAba('lado', { d: s ? { a: 'sem:' + s, b: 'sem:' + (l.find(o => o.seg > s) ?? l[0]).seg } : {} }) } : null, { t: 'Esta semana', off: !l.some(o => o.seg === h), marca: s === h, f: () => mudaSemana(h) }, { t: 'A semana com mais comboios', off: !m, marca: s === m?.seg, f: () => mudaSemana(m.seg) }, { t: 'Escolher uma data…', f: () => caixa('Que semana queres ver?', campo('Uma data dessa semana', { id: 'sm-d', type: 'date', value: s ?? h }), 'Ver', () => { if (!$('sm-d').value) throw Error('Escolhe uma data.'); mudaSemana(segunda($('sm-d').value)); }) }, '-', { t: 'Todas as semanas juntas', marca: !s, f: () => mudaSemana('') }].filter(Boolean)); } }), vai(seg, '›', 'Semana seguinte'));
}
function poeSemana(s) { const { P } = S; if (!P?.temDatas || s === P.sem) return; P.poeSemana(s); S.conf = null; if (s) for (const a of todasAbas()) if (typeof a.d.dia === 'string') a.d.dia = somaDias(s, diaS(a.d.dia)); canal?.postMessage({ sem: s }); copia(); }
function mudaSemana(s) { poeSemana(s); mostra(); }
const elIc = n => { const s = el('span', { className: 'icx' }); s.innerHTML = ic(n); return s; };
const nomeDia = d => d === null ? 'todos os dias' : typeof d === 'number' ? DIAS[d][1].toLowerCase() : new Date(d + 'T12:00').toLocaleDateString(LOC(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

// ---- avisos ----
const registo = []; // o que aconteceu desde que se abriu: { t, texto, erro }
function aviso(t, { erro = false, anula = false } = {}) { $('avisoTexto').textContent = t; $('aviso').classList.toggle('erro', erro); $('avisoAnula').hidden = !anula; clearTimeout(aviso.t); if (t) { if (!LOG.dentro) poeLog(erro ? 'erro' : 'out', trad(t)); registo.unshift({ t: Date.now(), texto: t, erro }); registo.length = Math.min(registo.length, 300); aviso.t = setTimeout(() => aviso(''), erro ? 9000 : 5000); } }

// ---- caixas ----
function abreCaixa(...f) { const c = $('caixa'); c.className = ''; c.onclose = null; c.replaceChildren(...f); if (!c.open) c.showModal(); c.scrollTop = 0; return c; }
const fechaCaixa = () => $('caixa').close();
const fim = (t, extra = null) => el('div', { className: 'fim' }, extra ?? el('p'), el('button', { type: 'button', className: 'btn', textContent: t ? 'Cancelar' : 'Fechar', onclick: fechaCaixa }), t ? el('button', { className: 'btn pri', textContent: t }) : null);
// caixa com um formulário: `faz` devolve false para a deixar aberta; os erros aparecem em baixo
function caixa(titulo, corpo, sim, faz, { larga = false, extra = null } = {}) {
  const erro = erroT(), f = el('form', { noValidate: true, onsubmit: async e => { e.preventDefault(); erro.textContent = ''; const b = f.querySelector('.fim .pri'); if (b) b.disabled = true; try { if (await faz(f) !== false) fechaCaixa(); } catch (x) { if (x.constructor !== Error) console.error(x); erro.textContent = x.message; } finally { if (b) b.disabled = false; } } }, el('h2', { textContent: titulo }), corpo, erro, fim(sim, extra));
  const c = abreCaixa(f); c.classList.toggle('larga', larga); f.querySelector('input:not([type=radio],[type=checkbox],[type=hidden],[disabled]),select,textarea')?.focus(); return f;
}
function pergunta(titulo, texto, sim) { return new Promise(ok => { const d = abreCaixa(el('form', { onsubmit: e => { e.preventDefault(); ok(true); d.close(); } }, el('h2', { textContent: titulo }), el('p', { textContent: texto, style: 'margin:0' }), fim(sim))); d.onclose = () => { d.onclose = null; ok(false); }; }); }

// trabalho demorado: uma barra que anda. Devolve f(0 a 1 ou null se não se sabe, texto); fechar a caixa cancela
const CANCELADO = 'Cancelado.';
function progresso(titulo, podeFundo = false) { // podeFundo: a pessoa pode continuar a trabalhar, com o progresso num cartão ao canto
  let fora = false, cartao = null; const b = el('progress', { max: 1, value: 0, 'aria-label': titulo }), t = el('p', { className: 'nota', role: 'status' }), n = el('b', { className: 'num' }), cx = el('div', { className: 'progr' }, b, n); const c = abreCaixa(el('form', { onsubmit: e => e.preventDefault() }, el('h2', { textContent: titulo }), cx, t, fim(null, podeFundo ? botao('', 'Continuar em segundo plano', () => { c.onclose = null; c.close(); cartao = cartaoFundo(titulo, [cx, t], () => { fora = true; }); f.fundo = true; }) : null))); c.querySelector('.fim .btn:last-child').textContent = 'Cancelar'; c.onclose = () => { if (!c.open) fora = true; }; // o «close» da caixa anterior chega já com esta aberta: contava como Cancelar e a barra ficava parada para sempre
  const f = (u, texto) => { if (fora) throw Error(CANCELADO); if (u === null) b.removeAttribute('value'); else { b.value = u; n.textContent = `${Math.floor(u * 100)}%`; } if (u === null) n.textContent = ''; if (texto) t.textContent = texto; };
  f.pinta = () => new Promise(ok => { let q = 0; const v = () => { if (!q++) setTimeout(ok); }; requestAnimationFrame(v); setTimeout(v, 60); }); /* com a janela escondida o requestAnimationFrame não corre, e ficava tudo parado */ f.fim = () => { if (cartao) return cartao.remove(); c.onclose = null; if (!fora) c.close(); }; return f;
}
function cartaoFundo(titulo, corpo, fecha, acao = null) { const c = el('div', { className: 'cartaoF', role: 'region', 'aria-label': titulo }, el('div', { className: 'junto' }, el('b', { textContent: titulo }), soIcone('fecha', acao ? 'Fechar' : 'Cancelar', () => { c.remove(); fecha?.(); })), ...corpo, acao); document.body.append(c); return c; }

// ---- menus ----
// itens: { t, k, f, off, marca } ou '-' ; `ancora` é um botão ou [x, y]
let menuAberto = null;
function fechaMenu(foco = true) { const m = menuAberto; if (!m) return; menuAberto = null; m.no.remove(); m.ancora?.setAttribute?.('aria-expanded', 'false'); if (foco) m.ancora?.focus?.(); }
function abreMenu(ancora, itens, { rotulo = 'Menu' } = {}) {
  const era = menuAberto?.ancora; fechaMenu(false); if (era && era === ancora) return;
  const no = el('div', { className: 'menu', role: 'menu', 'aria-label': rotulo }, itens.filter(Boolean).map(i => i === '-' ? el('hr') : i.titulo ? el('p', { className: 'mt', textContent: i.titulo }) : el('button', { type: 'button', role: 'menuitem', disabled: !!i.off, className: i.mau ? 'mau' : '', onclick: () => { fechaMenu(false); i.f(); } }, el('span', { className: 'mm' , textContent: i.marca ? '✓' : '' }), el('span', { textContent: i.t }), i.k ? el('kbd', { textContent: i.k, translate: 'no' }) : null)));
  document.body.append(no); const r = ancora.getBoundingClientRect ? ancora.getBoundingClientRect() : { left: ancora[0], bottom: ancora[1], top: ancora[1], right: ancora[0] }, W = innerWidth, H = innerHeight, w = no.offsetWidth, h = no.offsetHeight;
  no.style.left = Math.max(6, Math.min(W - w - 6, r.left)) + 'px'; no.style.top = Math.max(6, r.bottom + h + 6 > H && r.top - h - 6 > 0 ? r.top - h - 4 : Math.min(r.bottom + 4, H - h - 6)) + 'px';
  menuAberto = { no, ancora: ancora.getBoundingClientRect ? ancora : null }; menuAberto.ancora?.setAttribute('aria-expanded', 'true'); no.querySelector('button:not(:disabled)')?.focus();
  no.onkeydown = e => { const b = [...no.querySelectorAll('button:not(:disabled)')], i = b.indexOf(document.activeElement); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { b[(i + (e.key === 'ArrowDown' ? 1 : -1) + b.length) % b.length]?.focus(); } else if (e.key === 'Home') b[0]?.focus(); else if (e.key === 'End') b.at(-1)?.focus(); else if (e.key === 'Escape' || e.key === 'Tab') fechaMenu(); else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && menuAberto?.ancora?.dataset.menu) { const bs = [...document.querySelectorAll('[data-menu]')], k = bs.indexOf(menuAberto.ancora); bs[(k + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length].click(); } else return; e.preventDefault(); e.stopPropagation(); };
}
addEventListener('pointerdown', e => { if (menuAberto && !menuAberto.no.contains(e.target) && !menuAberto.ancora?.contains(e.target)) fechaMenu(false); }, true);
addEventListener('blur', () => { if (document.activeElement?.tagName === 'IFRAME') fechaMenu(false); });

// ---- ficheiros para fora ----
const nomeFich = t => t.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-').trim().slice(0, 90) || 'Marcha';
const descargas = window.claude?.use?.('downloads'); // dentro do claude.ai as descargas pedem autorização
async function entrega(nome, dados, tipo = 'application/octet-stream') { // descarrega um texto ou um Blob; diz se foi mesmo
  const b = dados instanceof Blob ? dados : new Blob([dados], { type: tipo });
  if (DROID) { const t = b64n(new Uint8Array(await b.arrayBuffer())); return new Promise(ok => { window.marchaGuardado = ok; DROID.guarda(nome, b.type || tipo, t); }); }
  if (PC?.guardaOutro) return !!await PC.guardaOutro({ nome, bytes: new Uint8Array(await b.arrayBuffer()) });
  if (descargas) { const d = await descargas; if (!d) throw Error('Esta janela não deixa guardar ficheiros. Abre a página no claude.ai, no browser.'); const ok = /\.(zip|csv|png|svg|html|pdf|xlsx|txt|json)$/i.test(nome); try { await d.save(ok ? { filename: nome, data: b } : { filename: nome.replace(/\.[^.]*$/, '.zip'), data: fazZip({ [nome]: new Uint8Array(await b.arrayBuffer()) }) }); } catch (e) { if (e.code === 'declined') return false; throw e; } return true; }
  const a = el('a', { href: URL.createObjectURL(b), download: nome }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2e4); return true;
}
const b64n = d => { let s = ''; for (let i = 0; i < d.length; i += 8192) s += String.fromCharCode(...d.subarray(i, i + 8192)); return btoa(s); };
function pedeFicheiro(aceita, varios = false) { return new Promise(ok => { const i = $('ficheiro'); i.accept = aceita; i.multiple = varios; i.value = ''; i.onchange = () => ok(varios ? [...i.files] : i.files[0] ?? null); i.oncancel = () => ok(null); i.click(); }); }
const lebytes = async f => new Uint8Array(await f.arrayBuffer());
function decifra(b) { const cod = /encoding\s*=\s*["']([\w.-]+)/.exec(String.fromCharCode(...b.subarray(0, 200)))?.[1] ?? 'utf-8'; let t; try { t = new TextDecoder(cod, { ignoreBOM: true }).decode(b); } catch { t = new TextDecoder().decode(b); } return /^utf-?8$/i.test(cod) ? t : t.replace(cod, 'utf-8'); } // guardamos sempre em UTF-8
function decifraTexto(b) { const t = new TextDecoder().decode(b); return t.includes('\uFFFD') ? new TextDecoder('windows-1252').decode(b) : t; } // CSV do Excel antigo
async function copiaTexto(t, dito) { try { await navigator.clipboard.writeText(t); aviso(dito); } catch { caixa('Copia este texto', el('textarea', { className: 'cx alto', readOnly: true, value: t, onfocus: e => e.target.select() }), null, () => {}); } }
