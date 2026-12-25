// Vias: sentido e plataforma de cada via, via de cada serviço, quem está em cada via ao longo do dia e quem lá dorme.
// Dados em P.m: vtr { 'a|b': [{ n: nome, s: 1 ida, -1 volta, 0 os dois, 9 fechada }] } (a antes de b na linha),
// pref { 'serviço|estação|sentido': via }, desv [{ data, com, est, via }] (só nesse dia),
// trav { 'a|b': { a: [tipo por par de vias vizinhas], b: […] } }: mudanças de via ao pé de cada uma das duas estações. Tipos: 0 nenhuma, 1 «\\», 2 «/», 3 as duas.
// Uma ponta que não esteja em trav não foi descrita, e daí chega-se a qualquer via da estação.
const SENTIDOS = { 1: 'Ida', '-1': 'Volta', 0: 'Os dois', 9: 'Fechada' }, ENTRE_COMPS = 5; // metros entre duas composições na mesma via
alarga({
  comId(id) { return (this.porCom ??= new Map(this.comboios.map(c => [c.id, c]))).get(id) ?? null; },
  // ---- vias entre estações ----
  viasTroco(a, b) { // sempre pela ordem da linha
    const t = this.trocos.get(`${a.id}|${b.id}`); if (!t) return []; const [x, y] = t.sentido > 0 ? [a, b] : [b, a], v = this.m.vtr?.[`${x.id}|${y.id}`]; if (v) return v;
    const n = Math.max(1, t.viasNormais), e = this.def.esquerda, s = n === 1 ? [0] : n === 2 ? [1, -1] : n === 3 ? [1, 0, -1] : Array.from({ length: n }, (_, i) => i < n / 2 ? 1 : -1); return (e ? s.map(v => v && -v) : s).map((s, i) => ({ n: String(i + 1), s }));
  },
  poeViasTroco(linha, i, lista) { // i = null: a linha toda
    const l = this.linhas.find(o => o.id === linha); if (lista && !lista.length) throw Error('Um troço precisa de pelo menos uma via.');
    this.edita(() => l.est.slice(0, -1).forEach((e, k) => { if (i !== null && k !== i) return; const ch = `${e.id}|${l.est[k + 1].id}`, m = this.m.vtr ??= {}; if (lista) { m[ch] = lista.map(({ n, s }) => ({ n: String(n).trim() || '?', s: +s })); this.poeValor(e, 'tr', linha, lista.length === 1 ? null : String(lista.length)); } else delete m[ch]; }), 'Vias do troço');
  },
  // ---- mudanças de linha ----
  travessias(a, b) { // { chave, perto (ponta do lado de a), lista (ou null se não foi descrita), n } pela ordem da linha
    const t = this.trocos.get(`${a.id}|${b.id}`); if (!t) return null; const [x, y] = t.sentido > 0 ? [a, b] : [b, a], chave = `${x.id}|${y.id}`, perto = t.sentido > 0 ? 'a' : 'b', n = Math.max(0, this.viasTroco(a, b).length - 1), l = this.m.trav?.[chave]?.[perto]; return { chave, perto, n, lista: l ? Array.from({ length: n }, (_, i) => l[i] ?? 0) : null };
  },
  poeTravessias(a, b, lista) { // do lado de a; null deixa de as descrever
    const { chave, perto } = this.travessias(a, b); this.edita(() => { const m = this.m.trav ??= {}, o = m[chave] ??= {}; if (lista) o[perto] = lista.map(Number); else delete o[perto]; if (!Object.keys(o).length) delete m[chave]; if (!Object.keys(m).length) delete this.m.trav; }, 'Mudanças de linha');
  },
  // vias correntes (posições) a que se chega partindo de `de`, andando em `sent` pela ponta do lado de a. shortcut: não olha à ordem das mudanças na ponta; se houver três ou mais vias e essa ordem contar, guardar a posição de cada uma
  porTravessias(a, b, de, sent) {
    const l = this.travessias(a, b)?.lista ?? [], r = new Set(de); for (let mudou = true; mudou;) { mudou = false; l.forEach((v, k) => { for (const [x, y, q] of [[k, k + 1, 1], [k + 1, k, 2]]) if (v & q) { const [i, j] = sent > 0 ? [x, y] : [y, x]; if (r.has(i) && !r.has(j)) { r.add(j); mudou = true; } } }); } return r;
  },
  // vias da estação e vias correntes que se tocam à saída: [[via da estação, via corrente]]
  toques(m, n) { const r = new Map(), f = (q, a, b) => { const x = Math.max(0, Math.min(b - 1, (q + .5) / a * b - .5)); return Math.abs(x % 1 - .5) < .01 ? [Math.floor(x), Math.ceil(x)] : [Math.round(x)]; }; for (let q = 0; q < m; q++) for (const j of f(q, m, n)) r.set(`${q}|${j}`, [q, j]); for (let j = 0; j < n; j++) for (const q of f(j, n, m)) r.set(`${q}|${j}`, [q, j]); return [...r.values()]; },
  // o caminho de um comboio entre a via q da estação e a linha, do lado de viz: { j (via corrente), por (via onde entra ou sai antes de mudar), ok }
  saidaDe(e, viz, q, sai, so = null) { // sai: true ao partir de e para viz, false ao chegar de viz a e. so: só essa via corrente
    const t = this.trocos.get(`${e.id}|${viz.id}`), v = this.viasTroco(e, viz), sent = sai ? t.sentido : -t.sentido, boa = j => (v[j].s === sent || v[j].s === 0) && (so === null || j === so), m = e.tr.length || Math.min(2, v.length), to = this.toques(m, v.length).filter(([a]) => a === q).map(([, j]) => j), usa = v.map((_, j) => j).filter(boa); if (!usa.length) return { j: 0, por: to[0] ?? 0, ok: false };
    const reto = to.find(boa); if (reto !== undefined) return { j: reto, por: reto, ok: true }; const { lista } = this.travessias(e, viz); if (!lista) { const j = usa[0]; return { j, por: to.reduce((x, y) => Math.abs(y - j) < Math.abs(x - j) ? y : x, to[0] ?? j), ok: true }; }
    for (const por of to) { const j = sai ? usa.find(j => this.porTravessias(e, viz, [por], sent).has(j)) : usa.find(j => this.porTravessias(e, viz, [j], sent).has(por)); if (j !== undefined) return { j, por, ok: true }; } return { j: usa[0], por: to[0] ?? 0, ok: false };
  },
  // de uma via de a até uma via de b, pela mesma via corrente: { j, pa, pb (por onde entra e sai em cada ponta), ok }
  porOnde(a, b, qa, qb) { const x = this.saidaDe(a, b, qa, true), y = this.saidaDe(b, a, qb, false, x.j); if (x.ok && y.ok) return { j: x.j, pa: x.por, pb: y.por, ok: true }; const y2 = this.saidaDe(b, a, qb, false), x2 = this.saidaDe(a, b, qa, true, y2.j); return x2.ok && y2.ok ? { j: y2.j, pa: x2.por, pb: y2.por, ok: true } : { j: x.j, pa: x.por, pb: y.ok ? y.por : y2.por, ok: false }; },
  // porque é que um comboio não consegue usar uma via, ou ''
  semCaminho(c, k, nome) { const e = c.par[k].e, q = e.tr.findIndex(t => t.nome === nome); if (q < 0 || !this.m.trav) return ''; const a = c.par[k - 1]?.e, b = c.par[k + 1]?.e; if (a && !this.saidaDe(e, a, q, false).ok) return `sem mudança de linha para lá chegar de ${a.nome}`; if (b && !this.saidaDe(e, b, q, true).ok) return `sem mudança de linha para sair para ${b.nome}`; return ''; },
  verTravessias() { if (!this.m.trav) return []; const r = new Map(); for (const c of this.comboios) c.par.forEach((p, k) => { const v = this.via(c, k), pq = v && this.semCaminho(c, k, v); if (!pq) return; const ch = `${p.e.id}|${v}|${pq}`, o = r.get(ch) ?? { e: p.e, v, pq, cs: [] }; o.cs.push(c); r.set(ch, o); }); return [...r.values()].map(({ e, v, pq, cs }) => ({ tipo: 'dados', titulo: `Não se chega à via ${v} de ${e.nome}`, texto: `${cs.slice(0, 6).map(c => c.nome).join(', ')}${cs.length > 6 ? '…' : ''}: ${pq}.`, com: cs[0], est: e, t: cs[0].par.find(p => p.e === e).t0 })); },
  // ---- via por serviço ----
  poePref(serv, est, s, via) { this.edita(() => { const m = this.m.pref ??= {}, k = `${serv}|${est}|${s}`; if (via) m[k] = via; else delete m[k]; if (!Object.keys(m).length) delete this.m.pref; }, 'Via do serviço'); },
  // ---- desvios de um só dia ----
  desvio(c, est, data) { return typeof data === 'string' && c.id ? this.m.desv?.find(d => d.data === data && d.com === c.id && d.est === est)?.via ?? '' : ''; },
  poeDesvio(com, est, data, via) { this.edita(() => { const l = (this.m.desv ?? []).filter(d => !(d.data === data && d.com === com && d.est === est)); if (via) l.push({ data, com, est, via }); if (l.length) this.m.desv = l; else delete this.m.desv; }, via ? 'Desviar comboio só nesse dia' : 'Tirar desvio'); },
  sentidoEm(c, k) { const q = c.par[k + 1], o = c.par[k - 1], t = q ? this.trocos.get(`${c.par[k].e.id}|${q.e.id}`) : o && this.trocos.get(`${o.e.id}|${c.par[k].e.id}`); return t?.sentido ?? 1; },

  // ---- onde está cada composição à noite ----
  // [{ r, comp, e, t0 (chega), t1 (sai, já com +24 h), via, a (último do dia), b (primeiro do seguinte), k }] na noite do dia d (0 a 6, ou uma data) para o seguinte
  noites(d) {
    d = this.diaCiclo(d); const seg = typeof d === 'number' ? (d + 1) % 7 : somaDias(d, 1), r = []; for (const o of this.trabalhos(d)) {
      const l = o.itens, u = l.at(-1); if (!u?.e1) continue; const m = this.trabalhos(seg).find(x => x.ch === o.ch)?.itens ?? [], b = m[0]; if (b && b.e0 !== u.e1) continue;
      const via = (u.c && this.via(u.c, u.c.par.findIndex(p => p.e === u.e1), 'a')) || (b?.c && this.via(b.c, b.c.par.findIndex(p => p.e === b.e0), 'd')) || ''; r.push({ ...o, e: u.e1, t0: u.t1, t1: (b?.t0 ?? 28 * 3600 - DIA) + DIA, via, a: u, b });
    } return r;
  },
  // o que cada composição (ou rotação sem composição) faz num dia: { ch, nome, comp, r, itens }
  trabalhos(d) { const m = this.memoT ??= new Map(); if (this.memoTx !== this.comboios) { m.clear(); this.memoTx = this.comboios; } let v = m.get(d); if (!v) m.set(d, v = this.listaTrabalhos(d)); return v; },
  // distribui comprimentos por uma via: cabem todos se a soma, mais 5 m entre cada dois, não passar do comprimento
  cabem(via, comps) { const c = comps.map(i => this.dadosComp(i).comp); if (!via?.comp || c.some(x => !x)) return null; return soma(c) + ENTRE_COMPS * (c.length - 1) <= via.comp; },
  quantasCabem(via, comp) { const c = this.dadosComp(comp).comp; return via?.comp && c ? Math.floor((via.comp + ENTRE_COMPS) / (c + ENTRE_COMPS)) : null; },
  verNoites() {
    const r = new Map(), poe = (titulo, texto, d, o) => { const k = titulo + texto; r.has(k) ? r.get(k).dias.push(d) : r.set(k, { tipo: 'rotacao', lista: 'rots', titulo, texto, dias: [d], ...o }); };
    for (let d = 0; d < 7; d++) { const por = new Map(); for (const n of this.noites(d)) if (n.e.vias) por.set(n.e, [...por.get(n.e) ?? [], n]);
      for (const [e, l] of por) { const livres = new Map(e.tr.map(t => [t.nome, []])), sem = []; for (const n of l) livres.has(n.via) ? livres.get(n.via).push(n) : sem.push(n);
        for (const t of e.tr) { const x = livres.get(t.nome); if (x.length < 2) continue; const ok = this.cabem(t, x.map(n => n.comp)), nomes = x.map(n => n.nome).join(' e ');
          if (ok === false) poe(`Não cabem na via ${t.nome} de ${e.nome}`, `${nomes} dormem lá e precisam de ${Math.round(soma(x, n => this.dadosComp(n.comp).comp) + ENTRE_COMPS * (x.length - 1))} m. A via tem ${t.comp} m.`, d, { est: e, t: x.at(-1).t0 }); else if (ok === null) poe(`${x.length} composições na via ${t.nome} de ${e.nome}`, `${nomes} dormem na mesma via. Sem o comprimento da via e das composições não sei se cabem.`, d, { est: e, leve: true }); else { const p = this.saidaPresa(t, x); if (p) poe(`${p[0].nome} fica preso na via ${t.nome} de ${e.nome}`, `Sai às ${fmtHora(p[0].t1)}, mas o ${p[1].nome} está à frente e só sai às ${fmtHora(p[1].t1)}.${t.topo ? ' A via não tem saída do outro lado.' : ''}`, d, { est: e, t: p[0].t1 }); } }
        let falta = 0; for (const n of sem.sort((a, b) => (this.dadosComp(b.comp).comp || 0) - (this.dadosComp(a.comp).comp || 0))) { const t = e.tr.find(t => !livres.get(t.nome).length && (!t.comp || !(this.dadosComp(n.comp).comp > t.comp))) ?? e.tr.find(t => this.cabem(t, [...livres.get(t.nome), n].map(x => x.comp))); if (t) livres.get(t.nome).push(n); else falta++; }
        if (falta) poe(`Não há lugar para dormir em ${e.nome}`, `Ficam lá ${l.length} composições e há lugar para ${l.length - falta}. Põe mais vias, escreve os comprimentos ou manda uma para outra estação.`, d, { est: e }); } }
    return [...r.values()].map(v => ({ ...v, texto: v.texto + (v.dias.length < 7 ? ` (${v.dias.map(d => CURTO_V[d]).join(', ')})` : '') }));
  },
  saidaPresa(t, l) { // entram pela ponta de cá; numa via sem saída só saem por onde entraram. Devolve [preso, quem tapa] ou null
    let fila = [...l].sort((a, b) => a.t0 - b.t0); for (const n of [...l].sort((a, b) => a.t1 - b.t1)) { const i = fila.indexOf(n); if (i !== fila.length - 1 && (t.topo || i !== 0)) return [n, fila[i + 1]]; fila = fila.filter(x => x !== n); } return null;
  },

  // ---- o dia inteiro, via a via ----
  // Map id da estação → paragens por ordem: { c, k, t0, t1, via, auto (escolhida pelo programa), cheia, prox }. Conta com desvios desse dia e com atrasos simulados
  ocupacaoDia(dia, sim = null) {
    const ch = `${dia}|${sim ? 1 : 0}`; if (this.memoOx !== this.comboios || this.memoOs !== sim) { this.memoO = new Map(); this.memoOx = this.comboios; this.memoOs = sim; } const ja = this.memoO.get(ch); if (ja) return ja;
    const por = new Map(), prox = new Map(), antes = new Map(); for (const o of this.trabalhos(dia ?? 0)) o.itens.forEach((i, n) => { if (!i.c) return; const s = o.itens[n + 1], a = o.itens[n - 1]; if (s?.e0 === i.e1) prox.set(i.c, s.t0); else if (!s) prox.set(i.c, 'noite'); if (!a) antes.set(i.c, 'noite'); else if (a.e1 === i.e0) antes.set(i.c, 'comp'); });
    for (const c of this.comboios) if (this.anda(c, dia)) { const h = sim?.get(c.i)?.par; c.par.forEach((p, k) => { let t0 = h?.[k].t0 ?? p.t0, t1 = h?.[k].t1 ?? p.t1; const fim = k === c.par.length - 1; if (fim) { const s = prox.get(c); t1 = s === 'noite' ? Math.max(t0, DIA) : typeof s === 'number' ? Math.max(t0, s) : t0 + 300; } if (!k && antes.get(c) !== 'comp') t0 = antes.get(c) === 'noite' ? Math.min(0, t1) : t1 - 300; const o = { c, k, t0, t1, via: this.desvio(c, p.e.id, dia) || this.via(c, k, fim ? 'a' : 'd'), passa: k > 0 && !fim && p.a === null, fim }; o.desviado = !!this.desvio(c, p.e.id, dia); if (o.via && !p.e.tr.some(t => t.nome === o.via)) o.via = ''; const l = por.get(p.e.id); l ? l.push(o) : por.set(p.e.id, [o]); }); }
    for (const [id, l] of por) { const e = this.porId.get(id); l.sort((a, b) => a.t0 - b.t0 || a.c.i - b.c.i); if (!e.tr.length) continue; const folga = this.def.vaga, marcadas = l.filter(o => o.via), postas = [];
      for (const o of l) { if (o.via) { postas.push(o); continue; } const s = this.sentidoEm(o.c, o.k), ocup = v => postas.some(p => p.via === v && p.t1 + folga > o.t0 && p.t0 < o.t1 + folga) || marcadas.some(p => p.via === v && p !== o && p.t1 + folga > o.t0 && p.t0 < o.t1 + folga), ord = e.tr.filter(t => (!t.sent || t.sent === s) && !this.semCaminho(o.c, o.k, t.nome)); if (s < 0) ord.reverse(); const livre = ord.find(t => !ocup(t.nome)); o.via = livre?.nome ?? ''; o.auto = true; o.cheia = !livre; postas.push(o); } }
    this.memoO.set(ch, por); return por;
  },
  // vias para onde se pode desviar um comboio: { t, livre, quem, ate, espera, porque }
  viasPossiveis(o, e, dia, sim = null) {
    const l = this.ocupacaoDia(dia, sim).get(e.id) ?? [], s = this.sentidoEm(o.c, o.k), comp = this.composicaoDe(o.c), L = comp && this.dadosComp(comp.id).comp; return e.tr.map(t => {
      const q = l.filter(p => p !== o && p.c !== o.c && p.via === t.nome && p.t1 + this.def.vaga > o.t0 && p.t0 < o.t1 + this.def.vaga).sort((a, b) => b.t1 - a.t1)[0], sc = this.semCaminho(o.c, o.k, t.nome), porque = t.comp && L > t.comp ? `tem ${t.comp} m e o comboio ${Math.round(L)} m` : t.sent && t.sent !== s ? `é só de ${SENTIDOS[t.sent].toLowerCase()}` : sc || (q ? `ocupada pelo ${q.c.nome} até às ${fmtHora(q.t1)}` : ''); return { t, atual: o.via === t.nome, livre: !porque, nao: !!(t.comp && L > t.comp) || !!sc, quem: q?.c ?? null, ate: q?.t1 ?? null, espera: q ? Math.max(0, q.t1 + this.def.vaga - o.t0) : 0, porque }; });
  },
});
const CURTO_V = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'], somaDias = (d, n) => new Date(Date.parse(d + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);

// ---- ficha da estação: desenho das vias ----
let viaSel = null; // via aberta no desenho: 'estação|nome'
function desenhoVias(e) {
  const { P } = S, lista = () => e.tr.map(t => ({ nome: t.nome, antigo: t.nome, comp: t.comp, plat: t.plat, sent: t.sent, topo: t.topo })), grava = l => P.mudaVias(e, l), cx = el('div', { className: 'viasD', role: 'group', 'aria-label': `Vias de ${e.nome}` }), sv = JANELA?.soVer, i0 = e.tr.findIndex(t => viaSel === `${e.id}|${t.nome}`), Li = P.linhas.find(l => e.linhas.includes(l.id));
  e.tr.forEach((t, i) => { const b = el('button', { type: 'button', className: 'viaD' + (t.topo ? ' topo' : ''), id: `vd-${i}`, 'aria-pressed': i === i0, title: 'Carrega para mudar, arrasta para trocar a ordem', onclick: () => { if (b.dataset.andou) return; viaSel = i === i0 ? null : `${e.id}|${t.nome}`; mostra(); $(`vd-${i}`)?.focus(); } }, el('b', { textContent: t.nome }), el('span', { className: 'carril' }, el('i', { textContent: t.sent > 0 ? '→' : t.sent < 0 ? '←' : '' }), t.plat ? el('em', { textContent: t.plat }) : null), el('small', { textContent: t.comp ? `${t.comp} m` : '' }));
    b.onpointerdown = ev => { if (sv || ev.button) return; const y0 = ev.clientY, h = b.offsetHeight + 4; let d = 0; b.setPointerCapture(ev.pointerId); b.onpointermove = m => { const dy = m.clientY - y0; if (Math.abs(dy) < 6 && !d) return; b.dataset.andou = '1'; b.style.transform = `translateY(${dy}px)`; b.style.zIndex = 2; d = Math.round(dy / h) || (dy > 0 ? .1 : -.1); }; b.onpointerup = b.onpointercancel = () => { b.onpointermove = null; b.style.transform = ''; const j = Math.max(0, Math.min(e.tr.length - 1, i + Math.round(d))); setTimeout(() => delete b.dataset.andou); if (j !== i) { const l = lista(); l.splice(j, 0, l.splice(i, 1)[0]); muda(() => grava(l)); } }; }; cx.append(b); });
  const t = e.tr[i0]; if (!t) return cx; const m = d => { const l = lista(); Object.assign(l[i0], d); viaSel = `${e.id}|${l[i0].nome}`; return grava(l); }, sobe = d => muda(() => { const l = lista(); l.splice(i0 + d, 0, l.splice(i0, 1)[0]); grava(l); }), cabe = (P.m.comps ?? []).map(c => [c, P.quantasCabem(t, c.id)]).filter(([, n]) => n !== null).slice(0, 6);
  return [cx, el('div', { className: 'viaE' }, el('div', { className: 'grelha' }, campoM('Nome da via', 've-n', t.nome, v => m({ nome: v })), campoM('Comprimento (m)', 've-c', t.comp, v => m({ comp: numOuNada(v) }), { inputMode: 'numeric' }), campoM('Plataforma', 've-p', t.plat, v => m({ plat: v }), { placeholder: 'sem plataforma' }), campo('Sentido', escolha([[0, 'Os dois'], [1, `Para ${Li?.est.at(-1).nome ?? 'a frente'}`], [-1, `Para ${Li?.est[0].nome ?? 'trás'}`]], t.sent, v => muda(() => m({ sent: +v })), { id: 've-s' }))), lig('Via sem saída (topo)', t.topo, v => muda(() => m({ topo: v })), { id: 've-t' }), cabe.length ? nota('Cabem de noite: ' + cabe.map(([c, n]) => `${n} × ${c.nome}`).join(', ') + '.') : nota('Com o comprimento da via e das composições, digo quantas cabem de noite.'), sv ? null : el('div', { className: 'acoes' }, soIcone('alto', 'Passar para cima', () => sobe(-1), { disabled: !i0 }), botao('', 'Passar para baixo', () => sobe(1)), botao('lixo', 'Apagar via', () => { const l = lista().filter((_, i) => i !== i0); viaSel = null; muda(() => grava(l)); }, 'mau')))];
}
function editorTroco(l, i) { // vias entre duas estações: nome e sentido de cada uma
  const { P } = S, a = l.est[i], b = l.est[i + 1], vs = P.viasTroco(a, b).map(v => ({ ...v })), ops = [[1, `Para ${b.nome}`], [-1, `Para ${a.nome}`], [0, 'Os dois sentidos'], [9, 'Fechada']], poe = () => muda(() => P.poeViasTroco(l.id, i, vs));
  return el('div', { className: 'viasT' }, vs.map((v, k) => el('div', { className: 'segv' }, el('input', { id: `vt${l.id}n${k}`, value: v.n, 'aria-label': `Nome da via ${k + 1}`, onchange: e => { v.n = e.target.value; poe(); } }), escolha(ops, v.s, x => { v.s = +x; poe(); }, { id: `vt${l.id}s${k}`, 'aria-label': `Sentido da via ${v.n}`, className: '' }), soIcone('lixo', `Apagar a via ${v.n}`, () => { vs.splice(k, 1); poe(); }, { disabled: vs.length < 2 }))), JANELA?.soVer ? null : el('div', { className: 'acoes' }, botao('mais', 'Outra via', () => { vs.push({ n: String(vs.length + 1), s: 0 }); poe(); }), botao('', 'Usar em toda a linha', () => muda(() => P.poeViasTroco(l.id, null, vs), { msg: `Vias iguais em toda a linha ${nomeLinha(l)}.` }))));
}

// ---- grelha: via de cada serviço em cada estação ----
TIPOS.viasServ = sepGrelha('Vias por serviço', 'vias', 'Listas', 'vias-servico', a => { const lin = () => S.P.linhas.find(l => l.id === a.d.lin) ?? S.P.linhas[0], s = () => a.d.s ?? 1; return {
  linhas: () => (lin()?.est ?? []).filter(e => e.tr.length), chave: e => e.id, abre: e => escolhe({ est: e }), vazio: () => S.P.estacoes.length ? vazioCom('Nenhuma estação tem vias', 'Dá vias às estações na ficha de cada uma. Depois dizes aqui em que via pára cada serviço.', botao('estacao', 'Estações', () => abreAba('estacoes'), 'pri')) : semRede(),
  extra: () => { const l = lin(); return l ? [escolha(S.P.linhas.map(o => [o.id, nomeLinha(o)]), l.id, v => guardaD(a, { lin: v }), { 'aria-label': 'Linha', className: 'cx curto', id: a.id + 'lin' }), partes(a.id + 's', [[1, `Para ${l.est.at(-1).nome}`], [-1, `Para ${l.est[0].nome}`]], s(), v => guardaD(a, { s: v }), 'Sentido')] : []; },
  cols: () => { const ops = e => [['', '—'], ...(e?.tr ?? []).map(t => [t.nome, t.plat ? `${t.nome} (${t.plat})` : t.nome])]; return [{ k: 'nome', n: 'Estação', t: 'so', larg: 160 }, { k: 'linha', n: 'Todos os serviços', t: 'lista', larg: 110, le: e => S.P.valor(e, s() > 0 ? 'dTi' : 'dTa', lin().id) ?? '', ops, dica: 'Vale quando o serviço não tem via própria' }, ...(S.P.m.servs ?? []).filter(o => S.P.comboiosDe(o.id).some(c => c.par.some(p => p.e.linhas.includes(lin()?.id)))).map(o => ({ k: 's' + o.id, n: o.nome, t: 'lista', larg: 90, le: e => S.P.m.pref?.[`${o.id}|${e.id}|${s()}`] ?? '', ops }))]; },
  poe: (es, k, v) => S.P.lote('Vias por serviço', () => { for (const o of es) { const e = acharE(o); if (v && !e.tr.some(t => t.nome === v)) throw Error(`${e.nome} não tem a via ${v}.`); if (k === 'linha') S.P.poeViaHabitual(e, lin().id, s(), v); else S.P.poePref(k.slice(1), e.id, s(), v); } }),
}; });
