// Planta: onde fica cada estação e cada troço no Quadro da rede toda, via a via, e de que lado da estação sai cada linha.
// O lado é um só para todas as vistas: uma linha que sai de uma estação pela direita sai sempre pela direita. Quem não gostar troca-o (P.m.quadro).
// P.m.quadro = { vira: true (desenho ao contrário), lado: { 'estação|vizinha': 1 direita, -1 esquerda }, cima: { 'estação|vizinha': -1 por cima, 1 por baixo } }
const QM = { G: 22, hw: 46, cur: 26, tz: 26, folga: 8, meio: 64, muitas: 90, coto: 150 }; // distância entre vias, meio comprimento das vias da estação, agulhas de entrada, zona das mudanças de linha, espaço à volta dela e troço livre; a partir de quantas estações se desenha em faixas, e comprimento de um troço cortado
const desvioVia = (k, n) => (k - (n - 1) / 2) * QM.G, sinal = Math.sign;
alarga({
  // per: só as estações desse percurso, com os mesmos lados da rede toda
  planta(per = null) {
    const m = this.plantas ??= new Map(), ch = per?.chave ?? ''; let r = m.get(ch); if (r) return r;
    if (!per) r = this.estacoes.length > QM.muitas && !this.m.quadro?.corrido ? emFaixas(this) : fazPlanta(this, this.linhas.map(l => l.est)); else { const T = this.planta(); r = fazPlanta(this, [per.est], (a, b) => T.lado(a.id, b.id)); } m.set(ch, r); return r;
  },
  // por entroncamento: quantos comboios passam de um lado para o outro. O desenho pergunta-o muitas vezes
  get passamNo() { if (this.memoPs) return this.memoPs; const r = this.memoPs = new Map(); for (const c of this.comboios) for (let k = 1; k < c.par.length - 1; k++) { const e = c.par[k].e; if (e.viz.length < 3) continue; const m = r.get(e) ?? r.set(e, new Map()).get(e), a = c.par[k - 1].e.id, b = c.par[k + 1].e.id; for (const ch of [`${a}|${b}`, `${b}|${a}`]) m.set(ch, (m.get(ch) ?? 0) + 1); } return r; },
  paragensEm(e) { if (!this.memoPe) { const m = this.memoPe = new Map(); for (const c of this.comboios) c.par.forEach((p, k) => { const l = m.get(p.e); l ? l.push([c, k]) : m.set(p.e, [[c, k]]); }); } return this.memoPe.get(e) ?? []; },
  poeQuadro(k, ch, v) { this.edita(() => { const q = this.m.quadro ??= {}; if (ch === null) { if (v) q[k] = v; else delete q[k]; } else { (q[k] ??= {})[ch] = v; } if (!Object.keys(q).length) delete this.m.quadro; }, 'Desenho do Quadro'); },
  // ---- agulhas ----
  // por onde passa um comboio na ponta da estação, entre a via `nome` e a linha para viz. null se não se souber a via
  aguDe(e) { return this.m.agus?.[e.id] ?? this.def.agu; }, // segundos nas agulhas: os da estação ou os do projeto
  poeAgu(e, s) { this.edita(() => { const m = this.m.agus ??= {}; if (s === null) delete m[e.id]; else m[e.id] = s; if (!Object.keys(m).length) delete this.m.agus; }, 'Tempo nas agulhas'); },
  // agulhas cruzadas em vias que ninguém marcou: a via é a que o Marcha escolheu nesse dia
  verAgulhas() {
    if (!this.def.regras.agulha || this.comboios.length > 3000) return []; const r = new Map(), I = this.def.itin, feitos = new Set(), GM = this.gemeos, J = new Map(this.conflitos.juntos.map(o => [Math.min(o.x.i, o.y.i) * GM.N + Math.max(o.x.i, o.y.i), o.em])), irmaos = (a, b, e) => { const k = Math.min(a.i, b.i) * GM.N + Math.max(a.i, b.i); return GM.par.has(k) || J.get(k)?.has(e); }; for (let d = 0; d < 7; d++) { const ch = this.comboios.map(c => this.diasSem(c)[d]).join(''); if (feitos.has(ch)) continue; feitos.add(ch);
      for (const [id, l] of this.ocupacaoDia(d)) { const e = this.porId.get(id), G = this.aguDe(e); if (e.tr.length < 2 || !G) continue; const ms = []; for (const o of l) { if (o.mat || !o.via || GM.fora.has(o.c.i)) continue; const p = o.c.par, k = o.k, a = k && this.movimento(e, p[k - 1].e, o.via, false), s = p[k + 1] && this.movimento(e, p[k + 1].e, o.via, true); if (a) ms.push({ c: o.c, k, auto: !!o.auto, via: o.via, de: p[k].t0 - G - I, a: p[k].t0, m: a }); if (s) ms.push({ c: o.c, k, auto: !!o.auto, via: o.via, de: p[k].t1, a: p[k].t1 + G, m: s, sai: true }); }
        ms.sort((x, y) => x.de - y.de); ms.forEach((x, i) => { for (let j = i + 1; j < ms.length && ms[j].de < x.a; j++) { const y = ms[j]; if (x.c === y.c || !(x.auto || y.auto) || !this.cruzam(x.m, y.m) || irmaos(x.c, y.c, e)) continue; const k = `${x.c.i}|${y.c.i}|${id}`; if (r.has(k)) continue; const m = o => `o ${o.c.nome} ${o.sai ? 'sai da' : 'entra na'} via ${o.via}${o.auto ? ' (escolhida pelo Marcha)' : ''}`; r.set(k, { tipo: 'dados', leve: true, titulo: `${x.c.nome} e ${y.c.nome} podem cruzar-se nas agulhas de ${e.nome}`, texto: `Às ${fmtHora(y.de)}, ${m(x)} e ${m(y)}. Marca as vias para teres a certeza.`, com: x.auto ? x.c : y.c, est: e, t: y.de }); } }); } }
    const por = new Map(); for (const v of r.values()) por.set(v.est, [...por.get(v.est) ?? [], v]); return [...por].flatMap(([e, l]) => l.length < 4 ? l : [{ ...l[0], titulo: `${l.length} cruzamentos possíveis nas agulhas de ${e.nome}`, texto: `O primeiro: ${l[0].texto.replace(/^Às/, 'às')}` }]);
  },
  movimento(e, viz, nome, sai) {
    const m = this.memoM ??= new Map(), ch = `${e.id}|${viz.id}|${nome}|${sai ? 1 : 0}`; let r = m.get(ch); if (r !== undefined) return r; const q = e.tr.findIndex(t => t.nome === nome), t = this.trocos.get(`${e.id}|${viz.id}`);
    if (q < 0 || !t) r = null; else { const p = this.planta(), a = p.aresta(e.id, viz.id), s = this.saidaDe(e, viz, q, sai), esq = a.b.e === e; r = { lado: esq ? -1 : 1, a, lo: Math.min(s.j, s.por), hi: Math.max(s.j, s.por), y: (esq ? a.yb : a.ya) + desvioVia(s.por, a.v.length), q }; } m.set(ch, r); return r;
  },
  // dois movimentos passam pelas mesmas agulhas? Na mesma linha, quando um muda de via por cima da via do outro; em linhas diferentes, quando se cruzam
  cruzam(x, y) { if (x.lado !== y.lado || x.q === y.q) return false; if (x.a === y.a) return (x.lo !== x.hi || y.lo !== y.hi) && x.lo <= y.hi && y.lo <= x.hi; return (x.y - y.y) * (x.q - y.q) < 0; },
});

// linhas: listas de estações. dada(a, b): lado de b visto de a, quando já está decidido
function fazPlanta(P, linhas, dada = null, faixa = false) {
  const Q = P.m.quadro ?? {}, incl = new Map(); let r = null; // incl: largura da subida de cada troço, que só se sabe depois de escolher as filas
  for (let volta = 0; volta < 2; volta++) { r = umaPlanta(P, linhas, dada, Q, incl, faixa); for (const a of r.arestas.values()) incl.set(a.ch, [r.sobe(a.ya + a.a.y, a.yr), r.sobe(a.yb + a.b.y, a.yr)]); } return r;
}
function umaPlanta(P, linhas, dada, Q, incl, faixa) {
  const viasDe = (a, b) => P.viasTroco(a.real ?? a, b.real ?? b), idR = e => e.real?.id ?? e.id; // numa faixa há estações a fingir: as pontas dos troços que continuam noutra
  const nos = new Map(), arestas = new Map(), fios = [], chave = (a, b) => a < b ? `${a}|${b}` : `${b}|${a}`, sobe = (a, b) => a === b ? 0 : Math.max(26, Math.min(170, Math.abs(a - b) * .6)), larg = e => e.nome.length * 7.6, tem = (a, b) => arestas.has(chave(a.id, b.id));
  const nv = new Map(); for (const l of linhas) l.forEach((e, i) => { const f = l[i + 1]; if (!f) return; const n = viasDe(e, f).length; for (const x of [e, f]) nv.set(x, Math.max(nv.get(x) ?? 1, n)); });
  const passam = !dada || faixa ? P.passamNo : new Map();
  const poeNo = (e, x, fila) => { const n = { e, x, fila, y: 0, n: e.tr.length || Math.min(2, nv.get(e) ?? 1), larg: larg(e), esq: [], dir: [] }; nos.set(e.id, n); return n; };
  const vao = (a, b) => { const n = viasDe(a, b).length, [s, t] = incl.get(chave(a.id, b.id)) ?? [0, 0]; return Math.max(2 * (QM.hw + QM.cur) + QM.meio + (n > 1 ? 2 * (QM.tz + 2 * QM.folga) : 0) + s + t, (larg(a) + larg(b)) / 2 + 30 + s + t); };
  // para que lado do desenho sai de J uma linha que ainda não está posta: 1 direita, -1 esquerda
  const rumoGeo = J => { let x = 0, y = 0; if (P.temPosicoes) for (const [l, s] of [[J.dir, 1], [J.esq, -1]]) for (const a of l) { const o = (a.a === J ? a.b : a.a).e.pos, d = [o[0] - J.e.pos[0], o[1] - J.e.pos[1]], h = Math.hypot(...d) || 1; x += s * d[0] / h; y += s * d[1] / h; } const h = Math.hypot(x, y); return h > .2 ? [x / h, y / h] : null; };
  const rumoAte = (J, l) => { const o = l[Math.min(l.length - 1, 2)].pos, d = [o[0] - J.e.pos[0], o[1] - J.e.pos[1]], h = Math.hypot(...d); return h ? [d[0] / h, d[1] / h] : null; };
  const escolheLado = (J, l, frente) => {
    const s = l[1], u = (dada && dada(J.e, s)) || Q.lado?.[`${idR(J.e)}|${idR(s)}`]; if (u) return u; if (!J.dir.length && !J.esq.length) return (Q.vira ? -1 : 1) * (frente ? 1 : -1);
    const g = rumoGeo(J), v = g && rumoAte(J, l); if (v) { const c = g[0] * v[0] + g[1] * v[1]; if (Math.abs(c) > .35) return sinal(c); }
    let voto = 0; const m = passam.get(J.e); if (m) for (const [lista, d] of [[J.dir, -1], [J.esq, 1]]) for (const a of lista) voto += d * (m.get(`${(a.a === J ? a.b : a.a).e.id}|${idR(s)}`) ?? 0); if (voto) return sinal(voto);
    if (!J.dir.length) return 1; if (!J.esq.length) return -1; return (Q.vira ? -1 : 1) * (frente ? 1 : -1); // no fim de uma linha, a outra continua em frente
  };
  const escolheFila = (J, l) => { // por cima (-1) ou por baixo (1)
    const s = l[1], u = Q.cima?.[`${idR(J.e)}|${idR(s)}`]; if (u) return [u, true]; const g = rumoGeo(J), v = g && rumoAte(J, l); if (v) { const c = g[0] * v[1] - g[1] * v[0]; if (Math.abs(c) > .25) return [sinal(c), false]; }
    if (J.e.tr.length > 1) { let a = 0, na = 0, b = 0, nb = 0; for (const [c, k] of P.paragensEm(J.e)) { const q = J.e.tr.findIndex(t => t.nome === P.via(c, k)); if (q < 0) continue; if (c.par[k - 1]?.e === s || c.par[k + 1]?.e === s) { a += q; na++; } else { b += q; nb++; } } if (na && nb && Math.abs(a / na - b / nb) > .3) return [sinal(a / na - b / nb), false]; }
    return [sinal(J.fila) || 1, false];
  };
  const M = QM.hw + 30, vazio = (fila, x0, x1, menos) => !fios.some(f => { if (f === menos || f.fila !== fila) return false; const xs = f.nos.map(n => n.x), a = Math.min(...xs) - M, b = Math.max(...xs) + M; return x0 < b && x1 > a; });
  const liga = (a, b, fila) => { const [p, q] = a.x <= b.x ? [a, b] : [b, a], v = viasDe(p.e, q.e), s = P.trocos.get(`${idR(p.e)}|${idR(q.e)}`)?.sentido ?? 1, ed = { ch: chave(a.e.id, b.e.id), a: p, b: q, fila, sent: s, v: v.map(o => ({ n: o.n, s: o.s === 9 ? 9 : o.s * s })), ya: 0, yb: 0, yr: 0 }; arestas.set(ed.ch, ed); p.dir.push(ed); q.esq.push(ed); return ed; };
  // l: estações seguidas por pôr; l[0] já está posta e a última pode estar. frente: l anda no sentido da linha
  const poeFio = (l, frente) => {
    const J = nos.get(l[0].id), fim = nos.get(l.at(-1).id), livre = !fim; if (l.length > 3 && fim === J) { const m = l.length >> 1; poeFio(l.slice(0, m + 1), frente); return poeFio(l.slice(m), frente); } // um anel: metade para cada lado
    let d = livre ? escolheLado(J, l, frente) : sinal(fim.x - J.x) || 1; if (livre && dada) { const k = l.findIndex((e, i) => i && l[i + 1] && (dada(e, l[i + 1]) || d) !== d); if (k > 0) { poeFio(l.slice(0, k + 1), frente); return poeFio(l.slice(k), frente); } }
    const xs = [J.x], cresce = () => { xs.length = 1; l.slice(1).forEach((e, i) => xs.push(xs[i] + d * vao(l[i], e))); }; cresce();
    if (!livre) { const quer = Math.abs(xs.at(-1) - J.x), ha = Math.abs(fim.x - J.x); if (ha < quer) { const corte = Math.max(fim.x, J.x), falta = quer - ha, dir = fim.x >= J.x ? fim : J, outro = dir === fim ? J : fim; for (const n of nos.values()) if (n.x >= corte && n !== outro) n.x += falta; cresce(); } const f = Math.abs(fim.x - J.x) / quer; for (let i = 1; i < xs.length; i++) xs[i] = J.x + (xs[i] - xs[0]) * f; }
    const x0 = Math.min(...xs), x1 = Math.max(...xs), [pref, so] = escolheFila(J, l), dentro = livre ? [Math.min(...xs.slice(1)) - M, Math.max(...xs.slice(1)) + M] : [x0 + 1, x1 - 1], junto = d > 0 ? [J.x + 1, xs[1]] : [xs[1], J.x - 1], passa = r => { for (let k = J.fila + sinal(r - J.fila); k !== r; k += sinal(r - J.fila)) if (!vazio(k, ...junto) || (!livre && !vazio(k, ...(d > 0 ? [xs.at(-2), xs.at(-1) - 1] : [xs.at(-1) + 1, xs.at(-2)])))) return false; return true; };
    let fila = null; const recta = !(d > 0 ? J.dir : J.esq).length && (livre || fim.fila === J.fila) && !so; if (recta && vazio(J.fila, livre ? Math.min(...xs.slice(1)) : x0 + M + 1, livre ? Math.max(...xs.slice(1)) : x1 - M - 1, J.fio) && !(J.fio && l.slice(1).length && J.fio.nos.some(n => n !== J && n !== fim && (n.x - J.x) * d > 0 && (livre || (n.x - fim.x) * d < 0)))) fila = J.fila;
    for (let k = 1; fila === null; k++) { for (const s of so ? [pref] : [pref, -pref]) { const r = J.fila + s * k; if (vazio(r, ...dentro) && (passa(r) || k > 30)) { fila = r; break; } } if (k > 400) fila = J.fila + pref * k; }
    const ns = l.map((e, i) => nos.get(e.id) ?? poeNo(e, xs[i], fila)), fio = { fila, nos: ns.filter((n, i) => i && (i < l.length - 1 || livre)) }; if (!fio.nos.length) fio.nos = [{ x: x0 + M + 2 }, { x: x1 - M - 2 }]; for (const n of ns) n.fio ??= fio; fios.push(fio); ns.slice(1).forEach((n, i) => { const o = liga(ns[i], n, fila); if (!i) Object.assign(o, { raiz: J, solta: livre }); });
  };
  const resta = linhas.map((l, i) => ({ l, i })), porPor = o => o.l.reduce((s, e, i) => s + (i && !tem(o.l[i - 1], e) && o.l[i - 1] !== e ? 1 : 0), 0); let base = 0;
  for (;;) {
    let m = null; for (const o of resta) { o.falta = porPor(o); if (!o.falta) continue; o.toca = o.l.some(e => nos.has(e.id)); if (!m || (o.toca && !m.toca) || (o.toca === m.toca && o.falta > m.falta)) m = o; } if (!m) break; const l = m.l;
    if (!m.toca) { if (nos.size) base = Math.max(...[...nos.values()].map(n => n.fila), ...fios.map(f => f.fila)) + 2; const n = poeNo(l[0], 0, base); fios.push(n.fio = { fila: base, nos: [n] }); }
    const i0 = l.findIndex(e => nos.has(e.id)); if (i0 > 0) { poeFio(l.slice(0, i0 + 1).reverse(), false); } // o princípio da linha, até à primeira estação que já está posta
    for (let i = Math.max(0, i0); i < l.length - 1;) { if (tem(l[i], l[i + 1])) { i++; continue; } const visto = new Set([l[i].id]); let j = i + 1; while (j < l.length - 1 && !nos.has(l[j].id) && !visto.has(l[j].id)) visto.add(l[j++].id); if (visto.has(l[j].id) && !nos.has(l[j].id)) j--; poeFio(l.slice(i, j + 1), true); i = j; }
  }
  for (const e of new Set(linhas.flat())) if (!nos.has(e.id)) { base = Math.max(-1, ...[...nos.values()].map(n => n.fila)) + 1; poeNo(e, 0, base); } // uma linha com uma só estação
  // altura de cada fila e entradas de cada troço na ponta das estações
  const filas = new Map(); for (const n of nos.values()) filas.set(n.fila, Math.max(filas.get(n.fila) ?? 1, n.n)); for (const a of arestas.values()) filas.set(a.fila, Math.max(filas.get(a.fila) ?? 1, a.v.length)); const fs = [...filas.keys()].sort((a, b) => a - b), Y = new Map(); let y = 0; fs.forEach((f, i) => { if (i) y += filas.get(fs[i - 1]) * QM.G / 2 + filas.get(f) * QM.G / 2 + 62; Y.set(f, y); });
  const y0 = Y.get(0) ?? 0; for (const n of nos.values()) n.y = Y.get(n.fila) - y0; for (const a of arestas.values()) a.yr = Y.get(a.fila) - y0;
  for (const n of nos.values()) for (const [l, k] of [[n.dir, 'ya'], [n.esq, 'yb']]) { l.sort((a, b) => a.yr - b.yr || a.b.x - b.b.x); const G = QM.G, meio = l.find(a => a.yr === n.y); if (!meio) { let c = -soma(l, a => a.v.length) * G / 2; for (const a of l) { a[k] = c + a.v.length * G / 2; c += a.v.length * G; } continue; } const i = l.indexOf(meio); meio[k] = 0; let c = -meio.v.length * G / 2; for (let j = i - 1; j >= 0; j--) { c -= l[j].v.length * G; l[j][k] = c + l[j].v.length * G / 2; } c = meio.v.length * G / 2; for (let j = i + 1; j < l.length; j++) { l[j][k] = c + l[j].v.length * G / 2; c += l[j].v.length * G; } }
  const xs = [...nos.values()].map(n => n.x), ys = [...nos.values()].flatMap(n => [n.y - n.n * QM.G / 2 - 30, n.y + n.n * QM.G / 2]);
  return { nos, arestas, sobe, x0: Math.min(0, ...xs), x1: Math.max(0, ...xs), y0: Math.min(0, ...ys), y1: Math.max(0, ...ys), aresta: (a, b) => arestas.get(chave(a, b)) ?? null, lado(a, b) { const o = arestas.get(chave(a, b)); return o ? o.a.e.id === a ? 1 : -1 : 0; },
    // o meio do troço, de uma ponta à outra: pontos por onde passa, sem as agulhas
    eixo(o) { if (o.pts) return o.pts;  const { a, b } = o, z = o.v.length > 1 ? QM.tz + 2 * QM.folga : 0, p = QM.hw + QM.cur, ea = a.y + o.ya, eb = b.y + o.yb, sa = sobe(ea, o.yr), sb = sobe(eb, o.yr), l = [[a.x + p, ea], [a.x + p + z, ea]]; if (sa) l.push([a.x + p + z + sa, o.yr]); if (sb) l.push([b.x - p - z - sb, o.yr]); l.push([b.x - p - z, eb], [b.x - p, eb]); return o.pts = l; } };
}

// Uma rede grande numa só tira ficava com dezenas de metros. Em faixas, cada linha é partida em bocados do mesmo tamanho, os ramais curtos ficam com a linha de onde saem,
// e um troço que passa de uma faixa para outra é cortado: fica um coto de cada lado, com o nome da estação que se segue. Um comboio que lá passa salta de um coto para o outro.
function emFaixas(P) {
  const N = P.estacoes.length, C = Math.max(12, Math.round(Math.sqrt(2.2 * N))), de = new Map(), G = [], chave = (a, b) => a < b ? `${a}|${b}` : `${b}|${a}`, poe = (g, l) => { for (const e of l) { de.set(e, g); g.est.add(e); } };
  for (const l of [...P.linhas].sort((a, b) => b.est.length - a.est.length)) {
    const bocados = []; l.est.forEach((e, i) => { if (de.has(e)) return; if (i && bocados.length && bocados.at(-1).ate === i - 1) { bocados.at(-1).l.push(e); bocados.at(-1).ate = i; } else bocados.push({ l: [e], de: i, ate: i }); });
    for (const b of bocados) {
      const casa = [l.est[b.de - 1], l.est[b.ate + 1]].filter(Boolean).map(e => de.get(e)).filter(g => g.est.size + b.l.length <= C * 1.7).sort((x, y) => x.est.size - y.est.size)[0]; if (casa && b.l.length <= C * .6) { poe(casa, b.l); continue; }
      const k = Math.max(1, Math.round(b.l.length / C)); let i = 0; for (let q = 1; q <= k; q++) { // o corte procura um sítio longe dos entroncamentos
        let j = q === k ? b.l.length : Math.round(b.l.length * q / k); if (q < k) { const nota = x => (b.l[x - 1].viz.length > 2) + (b.l[x].viz.length > 2) + Math.abs(x - j) * .06, f = Math.floor(C / 6); let m = j; for (let x = Math.max(i + 2, j - f); x <= Math.min(b.l.length - 2, j + f); x++) if (nota(x) < nota(m)) m = x; j = m; }
        const g = { est: new Set(), linha: l, pontas: [b.l[i], b.l[j - 1]] }; poe(g, b.l.slice(i, j)); G.push(g); i = j; }
    }
  }
  const nos = new Map(), arestas = new Map(), metades = new Map(), titulos = [], cotos = [], larguraMax = C * 235; let X = 0, Y = 0, alto = 0, maxX = 0, sobe = null;
  for (const g of G) {
    const fing = new Map(), finge = (e, f) => { const id = `~${f.id}|${e.id}`; if (!fing.has(id)) fing.set(id, { id, nome: f.nome, pos: f.pos, tr: [], viz: [], linhas: [], real: f, junto: e }); return fing.get(id); }; // a ponta do troço de e para f, que está noutra faixa
    const ls = []; for (const l of [g.linha, ...P.linhas.filter(o => o !== g.linha)]) { let r = null; l.est.forEach((e, i) => { if (!g.est.has(e)) { r = null; return; } if (!r) { r = [e]; ls.push(r); if (i) r.unshift(finge(e, l.est[i - 1])); } else r.push(e); const f = l.est[i + 1]; if (f && !g.est.has(f)) r.push(finge(e, f)); }); }
    const quer = (e, f) => -(metades.get(chave(e.id, f.id))?.s ?? 0), T = fazPlanta(P, ls, (a, b) => b.real ? quer(a, b.real) : a.real ? -quer(b, a.real) : 0, true); sobe = T.sobe; // o coto da segunda faixa fica do lado contrário ao da primeira
    const w = T.x1 - T.x0 + 2 * QM.hw, h = T.y1 - T.y0; if (X && X + w > larguraMax) { X = 0; Y += alto + 340; alto = 0; } const dx = X - T.x0 + QM.hw, dy = Y - T.y0; for (const n of T.nos.values()) { n.x += dx; n.y += dy; } for (const a of T.arestas.values()) { a.yr += dy; a.pts = null; }
    titulos.push({ x: X, y: Y - 110, w, h: h + 190, t: g.pontas[0] === g.pontas[1] ? g.pontas[0].nome : `${g.pontas[0].nome} – ${g.pontas[1].nome}` }); X += w + 160; alto = Math.max(alto, h); maxX = Math.max(maxX, X - 160);
    for (const n of T.nos.values()) if (!n.e.real) nos.set(n.e.id, n);
    for (const ed of T.arestas.values()) { const v = ed.a.e.real ? ed.a : ed.b.e.real ? ed.b : null; if (!v) { ed.T = T; arestas.set(ed.ch, ed); continue; }
      const no = v === ed.a ? ed.b : ed.a, s = no === ed.a ? 1 : -1, ch = chave(v.e.real.id, no.e.id), eu = { T, ed, no, s }, o = metades.get(ch); cotos.push({ v, no, s, para: v.e.real }); if (!o) { metades.set(ch, eu); continue; }
      const [p, q] = s === -1 ? [o, eu] : [eu, o], novo = { ch, a: p.no, b: q.no, fila: ed.fila, sent: p.ed.sent, v: p.ed.v, ya: p.ed.ya, yb: q.ed.yb, yr: p.ed.yr, corte: [p, q] }; arestas.set(ch, novo); for (const [m, k] of [[p, 'dir'], [q, 'esq']]) m.no[k][m.no[k].indexOf(m.ed)] = novo; }
  }
  // um troço muito comprido dentro da faixa também se corta
  const eixo = o => { if (o.pts) return o.pts; const l = o.corte ? o.corte.map(m => { const v = m.T.eixo(m.ed); return m.s > 0 ? v.slice(0, -1) : v.slice(1); }) : null; if (l) { o.salto = l[0].length; return o.pts = l.flat(); } const p = o.T.eixo(o), k = p.reduce((m, q, i) => i && q[1] === p[i - 1][1] && q[0] - p[i - 1][0] > (p[m]?.[0] - p[m - 1]?.[0] || 0) ? i : m, 0), d = k ? p[k][0] - p[k - 1][0] : 0; if (d > 14 * QM.coto) { const y = p[k][1]; o.pts = [...p.slice(0, k), [p[k - 1][0] + QM.coto, y], [p[k][0] - QM.coto, y], ...p.slice(k)]; o.salto = k + 1; } return o.pts; };
  for (const o of arestas.values()) { eixo(o); if (o.salto && !o.corte) for (const [no, outro, i, s] of [[o.a, o.b, o.salto - 1, 1], [o.b, o.a, o.salto, -1]]) cotos.push({ v: { x: o.pts[i][0], y: o.pts[i][1] }, no, s, para: outro.e, dentro: true }); }
  for (const c of cotos) { const o = arestas.get(chave(c.no.e.id, c.para.id)), p = o && eixo(o), i = o && (c.s > 0 ? o.salto - 1 : o.salto); if (p) { c.x = p[i][0]; c.y = p[i][1]; } }
  const ys = [...nos.values()].map(n => n.y); return { nos, arestas, titulos, cotos, sobe, eixo, x0: -40, x1: maxX + 40, y0: Math.min(0, ...ys) - 160, y1: Math.max(...ys) + 120, aresta: (a, b) => arestas.get(chave(a, b)) ?? null, lado(a, b) { const o = arestas.get(chave(a, b)); return o ? o.a.e.id === a ? 1 : -1 : 0; } };
}
