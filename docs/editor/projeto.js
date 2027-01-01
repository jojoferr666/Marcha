// O projeto é o próprio .fpl: o documento XML é a única cópia dos dados, e daqui leem-se estações, linhas e comboios.
// Assim tudo o que o Marcha não conhece (atributos do FPLedit e do jTrainGraph) fica no ficheiro como estava.
// O que o formato .fpl não prevê (serviços, material, rotações, calendário, definições do projeto) está em P.m,
// gravado como JSON num único elemento <marcha dados="…"> que os outros programas deixam passar.
const DIA = 86400;

// ---- horas, em segundos ----
function leHora(t) { // hh:mm, hh:mm:ss ou hh:mm,cc (centésimos de minuto), como nos ficheiros
  const m = /^(\d{1,2}):(\d{1,2})(?::(\d{1,2})|,(\d{1,2}))?$/.exec((t ?? '').trim());
  return m ? m[1] * 3600 + m[2] * 60 + (m[3] ? +m[3] : m[4] ? Math.round(m[4].padEnd(2, '0') * .6) : 0) : null;
}
function escritaHora(t) { // o que uma pessoa escreve: 1344, 13:44, 8.05, 13:44:30, 7
  const m = /^(\d{1,2})(?:[:.h ]?(\d{2})(?:[:.](\d{2}))?)?$/.exec(t.trim());
  if (!m || m[1] > 24 || m[2] > 59 || m[3] > 59) throw Error('Escreve a hora assim: 13:44.');
  return m[1] * 3600 + (m[2] ?? 0) * 60 + +(m[3] ?? 0);
}
function fmtHora(s) {
  s = ((Math.round(s) % DIA) + DIA) % DIA; const d = n => String(n).padStart(2, '0');
  return `${d(Math.floor(s / 3600))}:${d(Math.floor(s / 60) % 60)}${s % 60 ? ':' + d(s % 60) : ''}`;
}
const horaFicheiro = s => s === null ? '' : fmtHora(s) === '00:00' ? '24:00' : fmtHora(s); // para o FPLedit, 00:00 quer dizer «sem hora»

// 5116 + 2 = 5118; «R 9» + 2 = «R 11»; sem número, junta um no fim
function outroNome(nome, soma) {
  const m = /^(.*?)(\d+)(\D*)$/.exec(nome);
  return m ? m[1] + String(+m[2] + soma).padStart(m[2].length, '0') + m[3] : `${nome} ${soma + 1}`;
}

class Projeto {
  constructor(texto, nome, sem) { this.nome = nome; this.sem = sem; this.desfaz = []; this.refaz = []; this.passos = []; this.variante = null; this.porGuardar = false; this.abre(texto); }

  static novo(nome) {
    return new Projeto('<?xml version="1.0" encoding="utf-8"?>\n<jTrainGraph_timetable version="101" name="" tMin="0" tMax="1440" d="1111111">\n<stations>\n</stations>\n<trains>\n</trains>\n<transitions />\n</jTrainGraph_timetable>\n', nome);
  }

  // ---- leitura ----
  abre(texto) {
    const doc = new DOMParser().parseFromString(texto.replace(/^\uFEFF/, ''), 'application/xml'), raiz = doc.documentElement;
    if (doc.querySelector('parsererror')) throw Error('O ficheiro está estragado: não é XML válido.');
    if (raiz.nodeName !== 'jTrainGraph_timetable') throw Error('Isto não é um .fpl do FPLedit nem do jTrainGraph.');
    this.obs?.disconnect(); this.pend = []; this.obs = new MutationObserver(l => this.pend.push(...l)); this.deX = new WeakMap(); this.txt = new WeakMap(); this.estacoes = null; // para saber que comboios mudaram e ler só esses
    this.raiz = raiz; this.le(); this.texto = texto; this.obs.observe(raiz, { attributes: true, childList: true, subtree: true });
  }
  // o que mudou desde a última leitura: esquece o que se sabia dos comboios mexidos e diz se foi só neles
  mexidos() {
    const l = [...this.pend, ...this.obs.takeRecords()], tr = this.xComboios; this.pend = []; let outros = false, so = !!this.estacoes && this.varLida === this.variante;
    const mov = new Set(); this.soPos = null;
    for (const m of l) { let x = m.target; if (m.type === 'attributes' && m.attributeName === 'fpl-pos' && x.nodeName === 'sta') { mov.add(x); continue; } if (x === tr) { if (m.type === 'attributes') so = false; continue; } while (x && x.parentNode !== tr) x = x.parentNode; if (x) { this.deX.delete(x); this.txt.delete(x); } else if (!tr?.contains(m.target) && m.target.isConnected) so = false; else if (m.target.isConnected) so = false; else outros = true; if (x) outros = true; } this.varLida = this.variante; if (so && mov.size) { for (const e of this.estacoes) if (mov.has(e.x)) e.pos = this.lePos(e.x) ?? [0, 0]; this.temPosicoes = this.estacoes.some(e => e.pos[0] !== this.estacoes[0].pos[0] || e.pos[1] !== this.estacoes[0].pos[1]); this.soPos = !outros; } return so;
  }
  lePos(x) { const t = x.getAttribute('fpl-pos') ?? '', p = t.split(';').map(Number); return t && p.length === 2 && p.every(isFinite) ? p : null; }
  // o ficheiro escrito de novo; cada comboio só se escreve outra vez se mudou
  escreve() {
    const S = new XMLSerializer(), abre = x => S.serializeToString(x.cloneNode(false)).replace(/\/>$/, '>'), T = x => { let t = this.txt.get(x); if (t === undefined) this.txt.set(x, t = S.serializeToString(x)); return t; };
    return `<?xml version="1.0" encoding="utf-8"?>\n${abre(this.raiz)}${Array.from(this.raiz.childNodes, n => n === this.xComboios && n.firstChild ? `${abre(n)}${Array.from(n.childNodes, x => x.nodeType === 1 ? T(x) : S.serializeToString(x)).join('')}</${n.nodeName}>` : S.serializeToString(n)).join('')}</${this.raiz.nodeName}>\n`;
  }
  leComboios() { return [...this.xComboios.children].filter(x => /^t[iar]$/.test(x.nodeName) && (!x.hasAttribute('marcha-so') || x.getAttribute('marcha-so') === this.variante)).map((x, i) => { let c = this.deX.get(x); if (c) c.i = i; else this.deX.set(x, c = this.leComboio(x, i)); return c; }); } // os autocarros de uma variante só existem nela
  limpaContas() { this.conf = this.verif = this.aspetos = this.rotsFpl = this.memoC = this.porCom = this.plantas = this.memoM = this.memoK = this.gem = this.memoPs = this.memoPe = this.idLivre = this.memoA = null; this.temDatas = this.comboios.some(c => c.datas); }

  le() {
    this.memoH = null; this.memoP = undefined; if (this.mexidos()) { if (this.soPos) { this.plantas = null; return; } /* só se mudaram estações de sítio no mapa: os comboios e os conflitos são os mesmos */ this.comboios = this.leComboios(); return this.limpaContas(); } this.deX = new WeakMap();
    const { raiz } = this, seccao = n => [...raiz.children].find(c => c.nodeName === n);
    const linear = this.linear = +raiz.getAttribute('version') < 100, xm = this.xM = seccao('marcha') ?? null;
    try { this.m = xm ? JSON.parse(xm.getAttribute('dados') || '{}') : {}; } catch { this.m = {}; } if (!this.m || typeof this.m !== 'object' || Array.isArray(this.m)) this.m = {};
    this.mTexto = JSON.stringify(this.m); this.def = { ...DEF, ...this.m.def, regras: { ...DEF.regras, ...this.m.def?.regras }, graf: { ...DEF.graf, ...this.m.def?.graf }, cap: { ...DEF.cap, ...this.m.def?.cap }, passa: { ...DEF.passa, ...this.m.def?.passa }, doc: { ...DEF.doc, ...this.m.def?.doc } };
    this.xEstacoes = seccao('stations') ?? raiz.appendChild(raiz.ownerDocument.createElement('stations'));
    this.xComboios = seccao('trains') ?? raiz.appendChild(raiz.ownerDocument.createElement('trains'));
    const estacoes = this.estacoes = [...this.xEstacoes.children].filter(x => x.nodeName === 'sta').map((x, i) => {
      const a = n => x.getAttribute(n), linhas = linear ? ['0'] : [...new Set((a('fpl-rt') ?? '').split(',').filter(Boolean))];
      const km = linear ? { 0: parseFloat(a('kml') ?? a('km') ?? '0') } : Object.fromEntries((a('km') ?? '').split(';').filter(Boolean).map(p => p.split(':')).map(([l, v]) => [l, parseFloat(v)]));
      const pos = this.lePos(x);
      const tr = [...x.children].filter(t => t.nodeName === 'track').map(t => ({ x: t, nome: t.getAttribute('name') ?? '', comp: +t.getAttribute('marcha-comp') || null, plat: t.getAttribute('marcha-plat') ?? '', sent: +t.getAttribute('marcha-sent') || 0, topo: Math.sign(+t.getAttribute('marcha-topo')) || 0, uso: t.getAttribute('marcha-uso') ?? '' })); // sent: 1 só ida, -1 só volta, 0 os dois; topo: 1 sem saída do lado do fim da linha, -1 do lado do princípio, 0 com saída dos dois; uso: '' , 'parque', 'oficina' ou 'fora' (depósito sem fundo)
      return { x, i, id: linear ? String(i) : a('fpl-id'), nome: a('name') ?? '', linhas, km, pos: pos ?? [0, 0], vias: tr.length || null, viasC: tr.filter(t => !t.uso).length || tr.length || null, tr, cod: a('fpl-cd') ?? '', tipo: a('fpl-tp') ?? '', nota: a('marcha-nota') ?? '', lado: a('marcha-lado') ?? '', acess: a('marcha-acess') ?? '', facultativa: a('fpl-rq') === '1' || a('fpl-rq') === 'true', estilo: leEstilo(x) };
    });
    const mal = estacoes.find(e => !e.linhas.length || e.linhas.some(l => isNaN(e.km[l])));
    if (mal) throw Error(`A estação ${mal.nome} não tem linha ou quilómetro.`);
    if (new Set(estacoes.map(e => e.id)).size < estacoes.length) throw Error('Há duas estações com o mesmo número interno (fpl-id).');
    const porId = this.porId = new Map(estacoes.map(e => [e.id, e]));
    this.linhas = [...new Set(estacoes.flatMap(e => e.linhas))].sort((a, b) => a - b).map(id => ({ id, est: estacoes.filter(e => e.linhas.includes(id)).sort((a, b) => a.km[id] - b.km[id]) }));
    this.temPosicoes = estacoes.some(e => e.pos[0] !== estacoes[0].pos[0] || e.pos[1] !== estacoes[0].pos[1]);

    // troço entre duas estações vizinhas: «id|id» → linha, posição na linha, km e número de vias
    this.trocos = new Map();
    for (const l of this.linhas) l.est.forEach((e, i) => {
      const f = l.est[i + 1]; if (!f) return;
      const n = k => { const v = this.valor(e, k, l.id); return v === null || v === '' || isNaN(v) ? null : +v; }, vias = n('tr'), ob = this.obra(e, f), vt = this.m.vtr?.[`${e.id}|${f.id}`] ?? null, ab = vt?.filter(v => v.s !== 9);
      const t = { l, i, km: f.km[l.id] - e.km[l.id], vias: ob.vias ?? ab?.length ?? (vias > 0 ? vias : 1), viasNormais: vias > 0 ? vias : 1, vmax: Math.min(ob.vmax ?? Infinity, n('fpl-vmax') ?? Infinity), obv: ob.vmax ?? Infinity, inf: this.m.inf?.[`${e.id}|${f.id}`] ?? null, rampa: n('marcha-rampa') ?? 0, sec: n('marcha-sec') ?? 0, cat: n('marcha-cat') !== 0, raio: n('marcha-raio') ?? 0, ...(vt && ob.vias === undefined ? { vt, ida: ab.filter(v => v.s >= 0).length, volta: ab.filter(v => v.s <= 0).length } : {}), nota: this.m.notas?.[l.id + ':' + e.id] ?? '' };
      this.trocos.set(`${e.id}|${f.id}`, { ...t, sentido: 1 }); this.trocos.set(`${f.id}|${e.id}`, { ...t, sentido: -1 });
    });
    for (const e of estacoes) e.viz = [];
    for (const k of this.trocos.keys()) { const [a, b] = k.split('|').map(i => porId.get(i)); if (!a.viz.includes(b)) a.viz.push(b); }

    this.comboios = this.leComboios();
    const virtuais = linear ? [] : (raiz.getAttribute('fpl-vroutes') ?? '').split(';').map(v => v.split(',').map(id => porId.get(id))).filter(v => v.length > 1 && v.every(Boolean));
    const nomesV = this.m.percursos ?? []; this.percursos = [...this.linhas.map(l => ({ chave: 'l' + l.id, est: l.est })), ...virtuais.map((v, i) => ({ chave: 'v' + i, est: this.caminho(v), dado: nomesV[i] })).filter(p => p.est)].filter(p => p.est.length > 1);
    for (const p of this.percursos) { p.nome = p.dado || (p.chave[0] === 'l' && this.m.linhas?.[p.chave.slice(1)]) || `${p.est[0].nome} – ${p.est.at(-1).nome}`; p.km = [0]; p.est.slice(1).forEach((e, i) => p.km.push(p.km[i] + this.dist(p.est[i], e))); p.pos = new Map(p.est.map((e, i) => [e.id, i])); }
    this.limpaContas();
  }

  // o que uma variante em vigor muda num troço: vias abertas (0 = fechado) e velocidade máxima
  obra(a, b) { const v = this.variante && this.m.variantes?.find(o => o.id === this.variante); return v ? { vias: v.vias?.[`${a.id}|${b.id}`] ?? v.vias?.[`${b.id}|${a.id}`], vmax: v.vmax?.[`${a.id}|${b.id}`] ?? v.vmax?.[`${b.id}|${a.id}`] } : {}; }

  // horas próprias: v.horas = { id do comboio: [[chegada, partida] por paragem, como no ficheiro] }. Se o percurso mudou entretanto, deixam de valer
  get emVigor() { return (this.variante && this.m.variantes?.find(o => o.id === this.variante)) || null; }
  horasVar(id, n) { const l = id && this.emVigor?.horas?.[id]; return l?.length === n ? l : null; }
  tiraHorasVar(c) { this.edita(() => { const v = this.emVigor; c.tsP = null; for (const k of ['horas', 'perc', 'dias', 'bus']) if (v[k]) { delete v[k][c.id]; if (!Object.keys(v[k]).length) delete v[k]; } }, 'Voltar às horas normais'); }
  // dias próprios e autocarro de substituição: na variante em vigor, ou no comboio quando não há nenhuma
  poeVar(chave, ids, valor) { const v = this.emVigor, o = v[chave] ??= {}; for (const id of ids) if (valor === null) delete o[id]; else o[id] = valor; if (!Object.keys(o).length) delete v[chave]; }
  poeBus(cs, sim) { const ids = this.garanteIds(cs); this.edita(() => { if (this.emVigor) this.poeVar('bus', ids, sim); else for (const id of ids) this.poeAtr(this.comboios.find(c => c.id === id).x, { 'marcha-bus': sim ? '1' : null }); }, sim ? 'Passar para autocarro' : 'Voltar a comboio'); }

  // percurso próprio de uma variante: v.perc = { id: [{ 'fpl-id', a, d, at, dt, …, m: manobras }] }. As paragens ficam em elementos à parte, que não estão no ficheiro
  tsPerc(l) { return l.map(o => { const t = this.raiz.ownerDocument.createElement('t'); for (const [k, v] of Object.entries(o)) if (k !== 'm') t.setAttribute(k, v); for (const [so, ta, ti] of o.m ?? []) this.novo('shMove', t, { so, ta, ti, ea: '0' }); return t; }); }
  guardaPerc() { const v = this.emVigor; if (v?.perc) for (const c of this.comboios ?? []) if (c.tsP && v.perc[c.id]) v.perc[c.id] = c.tsP.map(t => ({ ...Object.fromEntries([...t.attributes].map(a => [a.name, a.value])), ...(t.children.length ? { m: [...t.children].map(o => ['so', 'ta', 'ti'].map(k => o.getAttribute(k) ?? '')) } : {}) })); }
  leComboio(x, i) {
    const a = n => x.getAttribute(n) ?? '', V = this.emVigor, pv = !this.linear && V?.perc?.[a('id')], tsP = pv && pv.every(o => this.porId.has(o['fpl-id'])) ? this.tsPerc(pv) : null;
    const ts = tsP ?? [...x.children].filter(t => t.nodeName === 't'), hv = !tsP && this.horasVar(a('id'), ts.length); // horas próprias da variante em vigor
    let par = ts.map((t, k) => ({ x: t, e: this.linear ? this.estacoes[k] : this.porId.get(t.getAttribute('fpl-id')), a: leHora(hv ? hv[k][0] : t.getAttribute('a')), d: leHora(hv ? hv[k][1] : t.getAttribute('d')), va: t.getAttribute('at') || '', vd: t.getAttribute('dt') || '', fac: /^(1|true)$/.test(t.getAttribute('fpl-rq') ?? ''), marca: t.getAttribute('fpl-zlm') ?? '', manobras: [...t.children].filter(o => o.nodeName === 'shMove').map(o => ({ de: o.getAttribute('so') ?? '', para: o.getAttribute('ta') ?? '', t: leHora(o.getAttribute('ti')) })) }));
    if (par.some(p => !p.e)) throw Error(`O comboio ${a('name')} passa numa estação que não existe no ficheiro.`);
    if (x.nodeName === 'ta') par.reverse();
    if (this.linear) { const com = par.map(p => p.a !== null || p.d !== null); par = par.slice(com.indexOf(true), com.lastIndexOf(true) + 1); if (!com.includes(true)) par = []; }
    let dia = 0, ult = null; // depois da meia-noite as horas continuam a subir
    for (const p of par) for (const k of ['a', 'd']) if (p[k] !== null) { if (ult === null) dia = p[k] < DIA ? 0 : -DIA; else if (p[k] + dia < ult - DIA / 2) dia += DIA; p[k] += dia; ult = p[k]; }
    // t0 e t1: chegada e partida, calculadas pela distância onde o ficheiro não tem hora
    let s = 0; par.forEach((p, k) => { p.s = s += k ? this.dist(par[k - 1].e, p.e) : 0; p.t0 = p.a ?? p.d; p.t1 = p.d ?? p.a; });
    for (let k = 1, q = 0; k < par.length; k++) if (par[k].t0 !== null) {
      const w = this.def.passaM && k - q > 1 ? this.pesosPassa(par.slice(q, k + 1).map(p => p.e)) : null; for (let j = q + 1; j < k; j++) if (par[q].t1 !== null) par[j].t0 = par[j].t1 = par[q].t1 + (par[k].t0 - par[q].t1) * (w ? w[j - q] : (par[j].s - par[q].s) / (par[k].s - par[q].s || 1));
      q = k;
    }
    const dv = V?.dias?.[a('id')], busB = a('marcha-bus') === '1', bus = V?.bus?.[a('id')] ?? busB;
    return { x, i, tsP, bus, diasVar: !!dv, id: a('id'), nome: a('name'), dias: dv ?? (/^[01]{7}$/.test(a('d')) ? a('d') : '1111111'), cor: leCor(a('cl')), nota: a('cm'), par: par.filter(p => p.t0 !== null), serv: a('marcha-serv') || null, mao: a('marcha-mao') === '1', vazio: a('marcha-vazio') === '1', datas: leDatas(a('marcha-datas')), tfz: a('fpl-tfz'), carga: a('fpl-last'), freno: a('fpl-mbr'), estilo: leEstilo(x), conta: a('marcha-conta'), proprias: !!hv || !!tsP || !!dv || V?.bus?.[a('id')] !== undefined, so: a('marcha-so'), suprimido: !!(this.variante && this.m.variantes?.find(o => o.id === this.variante)?.supr?.includes(a('id'))) };
  }

  dist(a, b) { return this.trocos.get(`${a.id}|${b.id}`)?.km ?? 1; }

  // atributo com um valor por linha: em rede "0:2;3:1", num ficheiro de uma linha só o valor
  valor(e, nome, l) { const t = e.x.getAttribute(nome); return t === null ? null : this.linear ? t : t.split(';').map(p => p.split(':')).find(p => p[0] === l)?.[1] ?? null; }
  poeValor(e, nome, l, v) {
    if (this.linear) return v === null ? e.x.removeAttribute(nome) : e.x.setAttribute(nome, v);
    const r = (e.x.getAttribute(nome) ?? '').split(';').filter(p => p && p.split(':')[0] !== l); if (v !== null) r.push(`${l}:${v}`);
    if (r.length) e.x.setAttribute(nome, r.join(';')); else e.x.removeAttribute(nome);
  }

  // ---- alterações: ou ficam completas ou não mexem em nada ----
  edita(f, nome = 'Alteração') {
    if (this.dentro) { const r = f(); if (this.adia) return r; this.guardaPerc(); this.gravaM(); this.le(); return r; } // dentro de um lote: conta como um só passo
    const antes = this.texto;
    try {
      // repetições ligadas do FPLedit passam a comboios soltos, senão ele voltava a calculá-las por cima do que aqui se mudar
      this.raiz.querySelectorAll('trains > * > tl').forEach(x => x.remove()); for (const c of this.comboios) c.x.removeAttribute('islink');
      const r = f(); this.guardaPerc(); this.gravaM(); this.le(); this.texto = this.escreve();
      if (this.texto === antes) return r; this.desfaz.push(antes); this.passos.push({ t: Date.now(), nome }); while (this.desfaz.length > 200 || (this.desfaz.length > 8 && this.desfaz.length * antes.length > 4e8)) { this.desfaz.shift(); this.passos.shift(); } this.refaz = []; this.porGuardar = true; return r;
    } catch (e) { this.dentro = false; this.abre(antes); throw e; }
  }
  // várias alterações que se anulam de uma vez. Dentro de f os objetos mudam a cada passo: volta a procurá-los pelo id.
  lote(nome, f) { return this.edita(() => { const era = this.dentro; this.dentro = true; try { return f(); } finally { this.dentro = era; } }, nome); }
  // muitas escritas seguidas que não dependem umas das outras: lê-se o projeto só no fim, e não a cada uma
  seguidas(f) { const era = this.adia; this.adia = true; try { return f(); } finally { this.adia = era; } }
  gravaM() {
    const t = JSON.stringify(this.m); if (t === this.mTexto) return;
    if (!this.xM) this.xM = this.novo('marcha', this.raiz, { v: '2' }); this.xM.setAttribute('dados', t);
  }
  poeM(chave, v, nome) { this.edita(() => { if (v === undefined || v === null) delete this.m[chave]; else this.m[chave] = v; }, nome); }
  poeDef(d, nome = 'Definições do projeto') { this.edita(() => { const a = this.m.def ?? {}; this.m.def = { ...a, ...d }; for (const k of ['regras', 'graf', 'doc', 'cap', 'passa']) if (d[k]) this.m.def[k] = { ...a[k], ...d[k] }; }, nome); }
  novoId(lista) { return String((lista ?? []).reduce((m, o) => Math.max(m, +o.id || 0), 0) + 1); }
  poeAtr(x, d) { for (const [k, v] of Object.entries(d)) if (v === null || v === undefined || v === '') x.removeAttribute(k); else x.setAttribute(k, v); }
  volta(de, para) { if (!de.length) return false; para.push(this.texto); const t = de.pop(); if (de === this.desfaz) (this.passosR ??= []).push(this.passos.pop()); else this.passos.push(this.passosR?.pop() ?? { t: Date.now(), nome: 'Alteração' }); this.abre(t); this.porGuardar = true; return true; }

  // ---- dias e datas ----
  // `dia`: null = todos, 0 a 6 = segunda a domingo, 'aaaa-mm-dd' = esse dia, com feriados e exceções.
  // Se há comboios com datas, «todos» e os dias da semana são os da semana escolhida (this.semana)
  anda(c, dia) {
    if (dia === null || dia === undefined) return !this.semana || this.diasSem(c).includes('1'); if (typeof dia === 'number') return this.diasSem(c)[dia] === '1'; if (c.suprimido) return false; const d = c.datas;
    if (d?.menos?.includes(dia)) return false; if (d?.mais?.includes(dia)) return true; if ((d?.de && dia < d.de) || (d?.ate && dia > d.ate)) return false;
    const cal = this.m.cal; if ((cal?.de && dia < cal.de) || (cal?.ate && dia > cal.ate)) return false; return c.dias[this.tipoDeDia(dia)] === '1';
  }
  tipoDeDia(data) { const f = this.m.cal?.feriados?.find(f => f.data === data); return f ? f.como : (new Date(data + 'T12:00').getDay() + 6) % 7; }
  // o mesmo projeto com outras horas, só para fazer contas: novos = Map de número interno → { par } ou { supr }. Não se pode editar
  comHoras(novos) {
    const Q = Object.create(this), cs = this.comboios.map(c => { const n = novos.get(c.i); return !n ? c : n.supr ? { ...c, dias: '0000000', suprimido: true } : n.perc || n.bus || n.dias ? { ...c, par: n.par, dias: n.dias ?? c.dias, bus: !!n.bus, chD: null, sWk: null } : { ...c, par: n.par.map((p, k) => ({ ...p, a: c.par[k].a === null && p.t1 === p.t0 ? null : p.t0, d: c.par[k].d === null && p.t1 === p.t0 ? null : p.t1 })) }; });
    Object.assign(Q, { comboios: cs, conf: null, verif: null, gem: null, porCom: null, memoC: null, memoPs: null, memoPe: null, memoT: undefined, memoTx: null, memoO: undefined, memoOx: null, memoP: undefined, memoPx: null, memoA: null, rotsFpl: null }); return Q;
  }
  // ---- semana escolhida ----
  // this.sem: segunda-feira escolhida, '' = todas as semanas, undefined = a de hoje, ou uma normal
  get semana() { if (!this.temDatas || this.sem === '') return null; return this.sem ??= this.semanaBoa(); }
  poeSemana(s) { this.sem = s; Object.assign(this, { conf: null, verif: null, gem: null, porCom: null, memoC: null, memoTx: null, memoOx: null, memoPx: null }); }
  chaveD(c) { return c.chD ??= c.dias + (c.datas ? JSON.stringify(c.datas) : ''); }
  // os dias de que o projeto fala, com uma semana de folga de cada lado: fora daí todas as semanas são iguais
  get calend() {
    if (this.memoK) return this.memoK; let a = null, b = null; const v = d => { if (!d) return; if (!a || d < a) a = d; if (!b || d > b) b = d; }, cal = this.m.cal, vistos = new Set(); v(cal?.de); v(cal?.ate); for (const f of cal?.feriados ?? []) v(f.data);
    for (const c of this.comboios) { if (!c.datas || vistos.has(this.chaveD(c))) continue; vistos.add(c.chD); v(c.datas.de); v(c.datas.ate); c.datas.mais?.forEach(v); c.datas.menos?.forEach(v); }
    const T = d => Date.parse(d + 'T12:00Z') / 864e5, hoje = Date.now() / 864e5 | 0, x = a ? Math.floor(T(a)) - 7 : hoje, d0 = x - (x + 3) % 7, n = Math.min(3700, b ? Math.floor(T(b)) + 15 - d0 : 7); // começa sempre numa segunda-feira. shortcut: 10 anos de calendário chegam
    const datas = Array.from({ length: n }, (_, i) => new Date((d0 + i) * 864e5).toISOString().slice(0, 10)); return this.memoK = { datas, ind: new Map(datas.map((d, i) => [d, i])), tipo: datas.map(d => (cal?.de && d < cal.de) || (cal?.ate && d > cal.ate) ? -1 : this.tipoDeDia(d)), bits: new Map() };
  }
  bits(c) { // um bit por dia do calendário em que o comboio anda
    const K = this.calend, ch = this.chaveD(c); let r = K.bits.get(ch); if (r) return r; r = new Uint32Array((K.datas.length >> 5) + 1); const d = c.datas, poe = (i, v) => { if (i === undefined) return; if (v) r[i >> 5] |= 1 << (i & 31); else r[i >> 5] &= ~(1 << (i & 31)); };
    K.tipo.forEach((t, i) => { if (t >= 0 && c.dias[t] === '1' && !(d?.de && K.datas[i] < d.de) && !(d?.ate && K.datas[i] > d.ate)) poe(i, true); }); for (const x of d?.mais ?? []) poe(K.ind.get(x), true); for (const x of d?.menos ?? []) poe(K.ind.get(x), false); K.bits.set(ch, r); return r;
  }
  diasSem(c) { // '1111100' da semana escolhida; sem ela, os dias da semana do comboio
    const s = this.semana; if (!s) return c.dias; if (c.sWk === s) return c.sW; const K = this.calend, i0 = K.ind.get(s); let r = ''; if (i0 === undefined) for (let i = 0; i < 7; i++) r += this.anda({ ...c, suprimido: false }, new Date(Date.parse(s + 'T12:00Z') + i * 864e5).toISOString().slice(0, 10)) ? 1 : 0; else { const b = this.bits(c); for (let i = i0; i < i0 + 7; i++) r += b[i >> 5] >>> (i & 31) & 1; } c.sWk = s; return c.sW = r;
  }
  semanas() { // as semanas em que há comboios: { seg, n }
    const K = this.calend; if (K.sem) return K.sem; const por = new Map(), r = []; for (const c of this.comboios) { const b = this.bits(c), o = por.get(b); por.set(b, (o ?? 0) + 1); }
    for (let i = 0; i + 7 <= K.datas.length; i += 7) { let n = 0; for (const [b, q] of por) for (let j = i; j < i + 7; j++) if (b[j >> 5] >>> (j & 31) & 1) { n += q; break; } if (n) r.push({ seg: K.datas[i], n }); } return K.sem = r;
  }
  semanaBoa() { const l = this.semanas(), h = new Date(), x = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`, m = l.map(o => o.n).sort((a, b) => a - b)[l.length >> 1], a = l.findLast(o => o.seg <= x); return (a && a.n >= m / 2 && Date.parse(x) - Date.parse(a.seg) < 7 * 864e5 ? a : l.find(o => Math.abs(o.n - m) <= m * .02))?.seg ?? ''; } // a de hoje, ou a primeira normal: na semana em que o horário muda andam os comboios dos dois

  comuns(a, b) { // andam alguma vez no mesmo dia?
    if (a.suprimido || b.suprimido || a.bus || b.bus) return false; const s = this.semana, x = s ? this.diasSem(a) : a.dias, y = s ? this.diasSem(b) : b.dias;
    if (s || (!a.datas && !b.datas)) { for (let i = 0; i < 7; i++) if (x[i] === '1' && y[i] === '1') return true; return false; }
    const p = this.bits(a), q = this.bits(b); for (let i = 0; i < p.length; i++) if (p[i] & q[i]) return true; return false;
  }

  // ---- o mesmo número mais de uma vez ----
  // Os ficheiros dos operadores trazem o mesmo comboio em bocados ou em versões. Nada se apaga: aqui diz-se o que cada um é, e quem não conta para os conflitos
  // par: 'i*N+j' → { a, b, que, n }: 'pedaco' (a faz parte de b), 'igual', 'versoes' (partilham um troço) ou 'segue' (b começa onde a acaba). fora: Map de número interno → porquê
  get gemeos() {
    if (this.gem) return this.gem; const G = this.gem = { par: new Map(), fora: new Map(), N: this.comboios.length }, por = new Map(), hora = (p, q) => q && (p.t0 === q.t0 || p.t1 === q.t1), seg = (a, b) => a.par.at(-1).e === b.par[0].e && b.par[0].t1 >= a.par.at(-1).t0 && b.par[0].t1 - a.par.at(-1).t0 < 7200;
    const dentro = (a, b) => { const s = this.semana, x = s ? this.diasSem(a) : a.dias, y = s ? this.diasSem(b) : b.dias; if (s || (!a.datas && !b.datas)) return [...x].every((v, i) => v === '0' || y[i] === '1'); const p = this.bits(a), q = this.bits(b); return p.every((v, i) => !(v & ~q[i])); };
    for (const c of this.comboios) { if (c.conta === '0') G.fora.set(c.i, 'escolha'); if (c.par.length > 1 && !c.suprimido) { const l = por.get(c.nome); l ? l.push(c) : por.set(c.nome, [c]); } }
    for (const l of por.values()) for (let i = 0; i < l.length - 1; i++) for (let j = i + 1; j < l.length; j++) {
      let a = l[i], b = l[j]; if (!this.comuns(a, b)) continue; if (a.par.length > b.par.length) [a, b] = [b, a]; const m = new Map(b.par.map(p => [p.e, p])), n = a.par.reduce((s, p) => s + (hora(p, m.get(p.e)) ? 1 : 0), 0); let que = null;
      if (n > 1) { que = n < a.par.length ? 'versoes' : a.par.length === b.par.length ? 'igual' : 'pedaco'; if (que === 'igual' && a.i < b.i) [a, b] = [b, a]; } else if (seg(a, b)) que = 'segue'; else if (seg(b, a)) { que = 'segue'; [a, b] = [b, a]; } else if (n) que = 'versoes'; if (!que) continue;
      G.par.set(Math.min(a.i, b.i) * G.N + Math.max(a.i, b.i), { a, b, que, n }); if ((que === 'pedaco' || que === 'igual') && !G.fora.has(b.i) && dentro(a, b)) G.fora.set(a.i, que);
    } return G;
  }

  // ---- rede ----
  // estação mais perto de a, com os troços que lhe ficam no meio; pontos = [origem, …passagens, destino]
  caminho(pontos, mau = null) { // mau(a, b): troços por onde não pode ir
    const tudo = [pontos[0]];
    for (let k = 1; k < pontos.length; k++) {
      const [a, b] = [pontos[k - 1], pontos[k]]; if (a === b) return null;
      if (this.m.proib?.length) { const r = this.caminhoComRegras(a, b, tudo.at(-2), mau); if (!r) return null; tudo.push(...r); continue; }
      const d = new Map([[a, 0]]), antes = new Map(), feito = new Set();
      for (;;) {
        let u = null; for (const [e, v] of d) if (!feito.has(e) && (u === null || v < d.get(u))) u = e;
        if (!u) return null; if (u === b) break; feito.add(u);
        for (const v of u.viz) { if (mau?.(u, v)) continue; const n = d.get(u) + this.dist(u, v); if (!(n >= d.get(v))) { d.set(v, n); antes.set(v, u); } }
      }
      const r = []; for (let e = b; e !== a; e = antes.get(e)) r.unshift(e); tudo.push(...r);
    }
    return tudo;
  }

  // como acima, mas o estado é «estou em v, vindo de u», para respeitar os movimentos proibidos
  caminhoComRegras(a, b, vindo, fora = null) {
    const mau = new Set(this.m.proib.flatMap(([x, e, y]) => [`${x}|${e}|${y}`, `${y}|${e}|${x}`])), fila = [{ v: a, u: vindo ?? null, d: 0, antes: null }], feito = new Set();
    while (fila.length) {
      let k = 0; fila.forEach((o, i) => { if (o.d < fila[k].d) k = i; }); const o = fila.splice(k, 1)[0], ch = `${o.u?.id}|${o.v.id}`; if (feito.has(ch)) continue; feito.add(ch);
      if (o.v === b) { const r = []; for (let q = o; q.antes; q = q.antes) r.unshift(q.v); return r; }
      for (const w of o.v.viz) if (w !== o.u && !fora?.(o.v, w) && !(o.u && mau.has(`${o.u.id}|${o.v.id}|${w.id}`))) fila.push({ v: w, u: o.v, d: o.d + this.dist(o.v, w), antes: o });
    }
    return null;
  }
  poeProibido(a, e, b, sim) { this.edita(() => { const igual = ([x, y, z]) => y === e && ((x === a && z === b) || (x === b && z === a)); this.m.proib = (this.m.proib ?? []).filter(o => !igual(o)); if (sim) this.m.proib.push([a, e, b]); if (!this.m.proib.length) delete this.m.proib; }, 'Caminhos do entroncamento'); }

  novo(nome, pai, atributos, antes = null) {
    const x = this.raiz.ownerDocument.createElement(nome); for (const [k, v] of Object.entries(atributos)) x.setAttribute(k, v);
    pai.insertBefore(x, antes); pai.insertBefore(x.ownerDocument.createTextNode('\n'), antes); return x;
  }
  poeKm(e, l, km) { km = String(Math.round(km * 1000) / 1000); if (!this.linear) this.poeValor(e, 'km', l, km); else if (e.x.hasAttribute('km')) e.x.setAttribute('km', km); else { e.x.setAttribute('kml', km); e.x.setAttribute('kmr', km); } }
  poeLinhas(e, ls) { e.x.setAttribute('fpl-rt', ls.join(',')); }

  // acrescenta estações umas a seguir às outras. `itens`: [{ nome, km, vias }], com km contados desde a anterior.
  // De um fim de linha, a linha continua; de outra estação, nasce uma linha nova. O nome de uma estação que já existe liga-se a ela.
  // `solta`: começa outra linha que não toca nas que já existem.
  acrescenta(origem, itens, solta = false) {
    itens = itens.map(i => ({ ...i, nome: i.nome.trim() })).filter(i => i.nome); if (!itens.length) throw Error('Escreve o nome da estação.');
    if (!origem && this.estacoes.length && !(solta && !this.linear)) throw Error('Escolhe a estação de onde a linha continua.');
    itens.forEach((it, i) => { if ((origem || i) && !(it.km > 0)) throw Error(`Falta a distância até ${it.nome}, em km.`); });
    const existe = nome => this.estacoes.find(e => e.nome.localeCompare(nome, 'pt', { sensitivity: 'base' }) === 0), destino = existe(itens.at(-1).nome);
    // se fechar um círculo sobre a própria linha, o troço que falta é uma linha nova
    const l = !origem ? null : this.linhas.find(o => o.est.at(-1) === origem && origem.linhas.length === 1 && (this.linear || !destino?.linhas.includes(o.id)));
    if (this.linear && !l) throw Error('Este ficheiro é de uma só linha (JTrainGraph): só dá para continuar a partir da última estação.');
    return this.edita(() => {
      const linha = l?.id ?? String(this.linhas.reduce((m, o) => Math.max(m, +o.id + 1), 0)), rumo = origem ? this.rumoLivre(origem, l) : [1, 0], escala = this.escala();
      let km = l ? origem.km[linha] : 0, pos = origem?.pos ?? [0, 0], id = this.estacoes.reduce((m, e) => Math.max(m, +e.id + 1), 1), ultima = null;
      if (origem && !l) { this.poeLinhas(origem, [...origem.linhas, linha]); this.poeKm(origem, linha, 0); }
      itens.forEach((it, i) => {
        const d = origem || i ? it.km : 0; km += d;
        const ja = this.linear ? null : existe(it.nome);
        if (ja) {
          if (i < itens.length - 1) throw Error(`${ja.nome} já existe: só pode ser a última da lista, para ligar as duas linhas.`);
          if (ja === origem || ja.linhas.includes(linha)) throw Error(`${ja.nome} já está nesta linha.`);
          this.poeLinhas(ja, [...ja.linhas, linha]); this.poeKm(ja, linha, km); ultima = ja.id; return;
        }
        if (itens.slice(0, i).some(o => o.nome === it.nome)) throw Error(`${it.nome} está duas vezes na lista.`);
        pos = [pos[0] + rumo[0] * d * escala, pos[1] + rumo[1] * d * escala];
        ultima = this.criaEstacao({ nome: it.nome, linha, km, pos, vias: it.vias, id: String(id++) });
      });
      return ultima;
    }, 'Acrescentar estações');
  }
  criaEstacao({ nome, linha, km, pos, vias, id }, antes = null) {
    const x = this.novo('sta', this.xEstacoes, { name: nome }, antes);
    if (this.linear) { if (this.estacoes.some(e => e.x.hasAttribute('km'))) x.setAttribute('km', ''); this.poeKm({ x }, '0', km); const s = this.xComboios.children; const k = antes ? this.estacoes.findIndex(e => e.x === antes) : Infinity; for (const c of s) this.novo('t', c, { a: '', d: '' }, [...c.children].filter(t => t.nodeName === 't')[k] ?? null); id = null; }
    else { x.setAttribute('fpl-id', id); x.setAttribute('fpl-rt', linha); x.setAttribute('km', `${linha}:${Math.round(km * 1000) / 1000}`); x.setAttribute('fpl-pos', pos.map(v => Math.round(v)).join(';')); }
    for (let v = 1; v <= (vias || 0); v++) this.novo('track', x, { name: String(v) });
    return id;
  }
  escala() { // unidades do mapa por km, em média
    let u = 0, km = 0; if (this.temPosicoes) for (const l of this.linhas) l.est.slice(1).forEach((e, i) => { u += Math.hypot(e.pos[0] - l.est[i].pos[0], e.pos[1] - l.est[i].pos[1]); km += e.km[l.id] - l.est[i].km[l.id]; });
    return u && km ? u / km : 40;
  }
  rumoLivre(e, l) { // segue em frente num fim de linha; num entroncamento sai para o lado mais vazio
    const R = [[1, 0], [.7, .7], [0, 1], [-.7, .7], [-1, 0], [-.7, -.7], [0, -1], [.7, -.7]], un = v => { const d = Math.hypot(v.pos[0] - e.pos[0], v.pos[1] - e.pos[1]) || 1; return [(v.pos[0] - e.pos[0]) / d, (v.pos[1] - e.pos[1]) / d]; }, viz = e.viz.map(un);
    if (l && viz.length && this.temPosicoes) return viz[0].map(v => -v);
    const pior = r => Math.max(-2, ...viz.map(v => v[0] * r[0] + v[1] * r[1])); return R.reduce((m, r) => pior(r) < pior(m) - 1e-6 ? r : m);
  }

  // estação nova a meio de uma linha que já existe; os comboios que passam no troço passam também nela
  intercala(linha, nome, km, vias) {
    nome = nome.trim(); const l = this.linhas.find(o => o.id === linha), n = l.est.findIndex(e => e.km[linha] > km), a = l.est[n - 1], b = l.est[n];
    if (!nome) throw Error('Escreve o nome da estação.');
    if (n < 1 || a.km[linha] === km) throw Error(`O quilómetro tem de ficar entre ${kmPt(l.est[0].km[linha])} e ${kmPt(l.est.at(-1).km[linha])}, num sítio sem estação.`);
    return this.edita(() => {
      const u = (km - a.km[linha]) / (b.km[linha] - a.km[linha]), pos = [0, 1].map(k => a.pos[k] + (b.pos[k] - a.pos[k]) * u), id = String(this.estacoes.reduce((m, e) => Math.max(m, +e.id + 1), 1));
      this.criaEstacao({ nome, linha, km, pos, vias, id }, this.linear ? b.x : null); const tr = this.valor(a, 'tr', linha), nova = { x: [...this.xEstacoes.children].find(x => x.nodeName === 'sta' && (this.linear ? x.nextElementSibling === b.x : x.getAttribute('fpl-id') === id)) };
      if (tr) this.poeValor(nova, 'tr', linha, tr);
      if (!this.linear) for (const c of this.comboios) { const ts = [...c.x.children].filter(t => t.nodeName === 't'); ts.forEach((t, i) => { const p = [t.getAttribute('fpl-id'), ts[i + 1]?.getAttribute('fpl-id')]; if (p.includes(a.id) && p.includes(b.id)) this.novo('t', c.x, { 'fpl-id': id }, ts[i + 1]); }); }
      return this.linear ? String(b.i) : id;
    }, 'Pôr estação a meio');
  }

  mudaEstacao(e, { nome, vias, cod, tipo, nota, lado, acess, facultativa, estilo }) {
    if (nome !== undefined && !nome.trim()) throw Error('A estação precisa de um nome.');
    this.edita(() => {
      if (nome !== undefined) e.x.setAttribute('name', nome.trim());
      if (vias !== undefined) { const usados = new Set(e.tr.map(t => t.nome)); let n = 1; for (let k = e.tr.length; k < vias; k++) { while (usados.has(String(n))) n++; usados.add(String(n)); this.novo('track', e.x, { name: String(n) }); } for (const t of e.tr.slice(vias)) { this.trocaVia(e, t.nome, ''); t.x.remove(); } }
      if (cod !== undefined) this.poeAtr(e.x, { 'fpl-cd': cod.trim() }); if (tipo !== undefined) this.poeAtr(e.x, { 'fpl-tp': tipo }); if (nota !== undefined) this.poeAtr(e.x, { 'marcha-nota': nota.trim() });
      if (lado !== undefined) this.poeAtr(e.x, { 'marcha-lado': lado }); if (acess !== undefined) this.poeAtr(e.x, { 'marcha-acess': acess });
      if (facultativa !== undefined) this.poeAtr(e.x, { 'fpl-rq': facultativa ? '1' : null }); if (estilo) poeEstilo(this, e.x, estilo);
    }, 'Mudar estação');
  }
  // vias com nome. `lista`: [{ nome, comp, antigo }] pela ordem em que ficam; o nome novo passa também para os comboios
  mudaVias(e, lista) {
    lista = lista.map(v => ({ ...v, nome: v.nome.trim() })).filter(v => v.nome); if (new Set(lista.map(v => v.nome)).size < lista.length) throw Error('Há duas vias com o mesmo nome.');
    this.edita(() => {
      const fica = new Set(lista.map(v => v.antigo).filter(Boolean)); for (const t of e.tr) if (!fica.has(t.nome)) this.trocaVia(e, t.nome, '');
      for (const v of lista) if (v.antigo && v.antigo !== v.nome) this.trocaVia(e, v.antigo, '\u0001' + v.nome); for (const v of lista) this.trocaVia(e, '\u0001' + v.nome, v.nome); // em dois passos, para se poder trocar duas vias uma pela outra
      e.tr.forEach(t => t.x.remove()); const antes = e.x.firstElementChild; for (const v of lista) this.novo('track', e.x, { name: v.nome, ...(v.comp > 0 ? { 'marcha-comp': String(v.comp) } : {}), ...(v.plat?.trim() ? { 'marcha-plat': v.plat.trim() } : {}), ...(v.sent ? { 'marcha-sent': String(v.sent) } : {}), ...(v.topo ? { 'marcha-topo': String(+v.topo) } : {}), ...(v.uso ? { 'marcha-uso': v.uso } : {}) }, antes);
    }, 'Mudar vias');
  }
  trocaVia(e, de, para) {
    for (const c of this.comboios) for (const p of c.par) if (p.e === e) { if (p.x.getAttribute('at') === de) this.poeAtr(p.x, { at: para }); if (p.x.getAttribute('dt') === de) this.poeAtr(p.x, { dt: para }); for (const o of [...p.x.children]) for (const k of ['so', 'ta']) if (o.getAttribute(k) === de) { if (para) o.setAttribute(k, para); else o.remove(); } }
    for (const k of ['dTi', 'dTa']) for (const l of e.linhas) if (this.valor(e, k, l) === de) this.poeValor(e, k, l, para || null);
    for (const [k, v] of Object.entries(this.m.pref ?? {})) if (v === de && k.split('|')[1] === e.id) { if (para) this.m.pref[k] = para; else delete this.m.pref[k]; } for (const d of this.m.desv ?? []) if (d.est === e.id && d.via === de) d.via = para; if (this.m.desv) this.m.desv = this.m.desv.filter(d => d.via);
  }
  poeViaHabitual(e, linha, sentido, via) { this.edita(() => this.poeValor(e, sentido > 0 ? 'dTi' : 'dTa', linha, via || null), 'Via habitual'); }
  // via onde o comboio pára: a que se escolheu no comboio; no princípio, a via onde a composição já está; senão viaM; no fim, se ninguém disse nada, a via de onde ela sai a seguir
  via(c, k, campo = 'a') { const p = c.par[k]; return (campo === 'a' ? p.va || p.vd : p.vd || p.va) || (!k && this.herdadas?.get(c.id)) || this.viaM(c, k, campo) || (k && k === c.par.length - 1 && this.herdadas?.get('f' + c.id)) || ''; }
  // a que se escolheu no comboio, senão a do serviço nesta estação e sentido, senão a habitual da linha, senão nenhuma
  viaM(c, k, campo = 'a') {
    const p = c.par[k], v = campo === 'a' ? p.va || p.vd : p.vd || p.va; if (v) return v; const q = c.par[k + 1] ?? null, o = q ?? c.par[k - 1]; if (!o) return ''; const t = this.trocos.get(q ? `${p.e.id}|${q.e.id}` : `${o.e.id}|${p.e.id}`); return t ? (c.serv && this.m.pref?.[`${c.serv}|${p.e.id}|${t.sentido}`]) || (this.valor(p.e, t.sentido > 0 ? 'dTi' : 'dTa', t.l.id) ?? '') : '';
  }
  poeVia(c, k, d) { this.edita(() => { const p = c.par[k]; for (const v of Object.values(d)) if (v && !p.e.tr.some(t => t.nome === v)) throw Error(`${p.e.nome} não tem a via ${v}.`); this.poeAtr(p.x, { ...('va' in d ? { at: d.va } : {}), ...('vd' in d ? { dt: d.vd } : {}) }); }, 'Via do comboio'); }
  poeParagem(c, k, { fac, marca, manobras }) {
    this.edita(() => { const p = c.par[k]; if (fac !== undefined) this.poeAtr(p.x, { 'fpl-rq': fac ? '1' : null }); if (marca !== undefined) this.poeAtr(p.x, { 'fpl-zlm': marca.trim() }); if (manobras) { [...p.x.children].filter(o => o.nodeName === 'shMove').forEach(o => o.remove()); for (const m of manobras) this.novo('shMove', p.x, { so: m.de, ta: m.para, ti: horaFicheiro(m.t), ea: '0' }); } }, 'Paragem');
  }
  mudaKm(e, linha, km) {
    const { est } = this.linhas.find(l => l.id === linha), n = est.indexOf(e), a = est[n - 1], b = est[n + 1];
    if (!isFinite(km)) throw Error('Escreve o quilómetro só com números, por exemplo 12,5.');
    if (this.linear && e.x.getAttribute('kml') !== e.x.getAttribute('kmr')) throw Error('Esta estação tem um quilómetro à esquerda e outro à direita. Muda-o no JTrainGraph.');
    if ((a && km <= a.km[linha]) || (b && km >= b.km[linha])) throw Error(`Tem de ficar ${a ? `depois de ${a.nome} (${kmPt(a.km[linha])})` : ''}${a && b ? ' e ' : ''}${b ? `antes de ${b.nome} (${kmPt(b.km[linha])})` : ''}.`);
    this.edita(() => this.poeKm(e, linha, km), 'Mudar quilómetro');
  }
  mudaPosicao(e, x, y) { this.edita(() => e.x.setAttribute('fpl-pos', `${Math.round(x)};${Math.round(y)}`), 'Mover estação'); }
  mudaTroco(linha, i, vias, registo = false) { // registo: veio do registo europeu, não foi escolhido à mão
    const { est } = this.linhas.find(l => l.id === linha); this.edita(() => est.slice(0, -1).forEach((e, k) => { if (i === null || k === i) { this.poeValor(e, 'tr', linha, vias === 1 ? null : String(vias)); const ch = `${e.id}|${est[k + 1].id}`; if (this.m.vtr) delete this.m.vtr[ch]; if (!registo) (this.m.vm ??= {})[ch] = 1; else if (this.m.vm) delete this.m.vm[ch]; } }), 'Mudar vias do troço'); }

  // vmax, rampa, cantões e catenária de um troço, ou da linha toda com i = null
  mudaDadosTroco(linha, i, d) {
    const NOMES = { vmax: 'fpl-vmax', rampa: 'marcha-rampa', sec: 'marcha-sec', cat: 'marcha-cat', raio: 'marcha-raio' }, { est } = this.linhas.find(l => l.id === linha);
    this.edita(() => est.slice(0, -1).forEach((e, k) => { if (i === null || k === i) for (const [n, v] of Object.entries(d)) { this.poeValor(e, NOMES[n], linha, v === null || v === '' || (n === 'cat' && v) ? null : String(n === 'cat' ? 0 : v)); const q = { vmax: 'v', rampa: 'r', raio: 'c' }[n], ch = `${e.id}|${est[k + 1].id}`, o = this.m.inf?.[ch]; if (q && o) { delete o[q]; if (!Object.keys(o).length) delete this.m.inf[ch]; if (!Object.keys(this.m.inf).length) delete this.m.inf; } } }), 'Dados do troço'); // escrever um valor à mão apaga o pormenor que veio do registo
  }
  notaTroco(linha, i, nota) { this.edita(() => { const e = this.linhas.find(l => l.id === linha).est[i], n = this.m.notas ??= {}; if (nota.trim()) n[`${linha}:${e.id}`] = nota.trim(); else delete n[`${linha}:${e.id}`]; }, 'Nota'); }
  nomeiaLinha(id, nome) { this.edita(() => { const n = this.m.linhas ??= {}; if (nome.trim()) n[id] = nome.trim(); else delete n[id]; }, 'Nome da linha'); }
  // separa a linha numa estação do meio: daí para a frente é outra linha
  separaLinha(e, linha) {
    if (this.linear) throw Error('Um ficheiro de uma só linha não se pode separar.'); const l = this.linhas.find(o => o.id === linha), i = l.est.indexOf(e); if (i < 1 || i === l.est.length - 1) throw Error('Escolhe uma estação a meio da linha.');
    const nova = String(this.linhas.reduce((m, o) => Math.max(m, +o.id + 1), 0)), k0 = e.km[linha];
    this.edita(() => l.est.slice(i).forEach((o, j) => { for (const n of ['tr', 'fpl-vmax', 'marcha-rampa', 'marcha-sec', 'marcha-cat', 'marcha-raio', 'dTi', 'dTa']) { const v = this.valor(o, n, linha); if (v !== null) { this.poeValor(o, n, nova, v); if (j || !['dTi', 'dTa'].includes(n)) this.poeValor(o, n, linha, null); } } const km = o.km[linha] - k0; if (j) { this.poeLinhas(o, o.linhas.map(x => x === linha ? nova : x)); this.poeValor(o, 'km', linha, null); } else this.poeLinhas(o, [...o.linhas, nova]); this.poeKm(o, nova, km); }), 'Separar linha');
  }
  // move, roda ou alinha várias estações no mapa
  movePosicoes(lista) { this.edita(() => { for (const [id, x, y] of lista) this.porId.get(id).x.setAttribute('fpl-pos', `${Math.round(x)};${Math.round(y)}`); }, 'Mover estações'); }
  apagaVarias(ids) { return this.lote('Apagar estações', () => { for (const id of ids) { const e = this.porId.get(id); if (e) this.apagaEstacao(e); } }); }

  apagaEstacao(e) {
    if (e.linhas.length > 1) throw Error(`${e.nome} é um entroncamento. Apaga primeiro uma das linhas que lá passam.`);
    const l = this.linhas.find(o => o.id === e.linhas[0]); if (l.est.length === 2 && l.est.find(o => o !== e).linhas.length > 1) return this.apagaLinha(l);
    this.edita(() => {
      const i = l.est.indexOf(e); if (i > 0 && i === l.est.length - 1) this.poeValor(l.est[i - 1], 'tr', l.id, null);
      if (this.linear) for (const c of this.xComboios.children) [...c.children].filter(t => t.nodeName === 't')[e.i].remove();
      else for (const c of this.comboios) [...c.x.children].filter(t => t.nodeName === 't' && t.getAttribute('fpl-id') === e.id).forEach(t => t.remove());
      e.x.remove(); this.limpa();
    }, 'Apagar estação');
  }
  usaLinha(l) { return this.comboios.filter(c => c.par.some((p, k) => k && this.trocos.get(`${c.par[k - 1].e.id}|${p.e.id}`)?.l === l)); }
  apagaLinha(l) {
    this.edita(() => {
      this.usaLinha(l).forEach(c => this.tira(c));
      for (const e of l.est) if (e.linhas.length === 1) e.x.remove(); else { this.poeLinhas(e, e.linhas.filter(o => o !== l.id)); for (const n of ['km', 'tr', 'dTi', 'dTa', 'fpl-vmax', 'fpl-wl', 'marcha-rampa', 'marcha-sec', 'marcha-cat', 'marcha-raio']) this.poeValor(e, n, l.id, null); }
      this.limpa();
    }, 'Apagar linha');
  }
  // tira comboios que ficaram com menos de duas paragens e percursos com estações que já não existem
  limpa() {
    this.le();
    for (const c of this.comboios) if (c.par.length < 2) this.tira(c);
    const v = this.raiz.getAttribute('fpl-vroutes'); if (v) this.raiz.setAttribute('fpl-vroutes', v.split(';').filter(p => p.split(',').every(id => this.porId.has(id))).join(';'));
  }
  tira(c) { c.x.remove(); if (c.id) for (const t of [...this.raiz.querySelectorAll('transitions > *')]) if (t.getAttribute('first') === c.id || t.getAttribute('next') === c.id) t.remove(); if (c.id) this.esqueceComboio?.(c.id); }

  novoPercurso(pontos) {
    if (this.linear) throw Error('Um ficheiro de uma só linha tem sempre um só percurso.');
    if (!(this.caminho(pontos)?.length > 1)) throw Error('Não há caminho entre essas estações.');
    this.edita(() => { const v = this.raiz.getAttribute('fpl-vroutes'); this.raiz.setAttribute('fpl-vroutes', (v ? v + ';' : '') + pontos.map(e => e.id).join(',')); }, 'Criar percurso');
    return this.percursos.at(-1).chave;
  }
  apagaPercurso(chave) { this.edita(() => { const v = this.raiz.getAttribute('fpl-vroutes').split(';').filter(p => p.split(',').length > 1 && p.split(',').every(i => this.porId.has(i))); v.splice(+chave.slice(1), 1); this.raiz.setAttribute('fpl-vroutes', v.join(';')); if (this.m.percursos) this.m.percursos.splice(+chave.slice(1), 1); }, 'Apagar percurso'); }
  nomeiaPercurso(chave, nome) { if (chave[0] === 'l') return this.nomeiaLinha(chave.slice(1), nome); this.edita(() => { const l = this.m.percursos ??= []; l[+chave.slice(1)] = nome.trim(); for (let i = 0; i < l.length; i++) l[i] ??= ''; }, 'Nome do percurso'); }

  // ---- comboios ----
  // horas ao longo de um caminho: velocidade média em km/h, paragem em segundos, param = ids onde pára (null = em todas)
  horas(est, partida, vel, espera, param, marcha = null) { // marcha: dados do comboio, para tempos calculados em vez de uma média
    const arr = this.def.arred, calc = marcha && this.temposDeMarcha(est, marcha, param);
    let t = partida; return est.map((e, k) => {
      if (k) t += Math.max(arr, Math.round((calc ? calc[k] : this.dist(est[k - 1], e) / vel * 3600) / arr) * arr);
      if (!k) return { e, a: null, d: t }; if (k === est.length - 1) return { e, a: t, d: null };
      if (param && !param.has(e.id)) return { e, a: null, d: t };
      const p = { e, a: t, d: t + espera }; t += espera; return p;
    });
  }
  // cria um serviço: um comboio, ou vários a cada `cada` segundos até `fim`, com regresso se `volta` (segundos parado antes de voltar)
  cria({ nome, dias, cor, est, partida, vel, espera, param = null, cada = 0, fim = null, passo = 2, volta = null, marcha = null }) {
    if (!nome.trim()) throw Error('O comboio precisa de um número ou nome.'); if (!(vel > 0)) throw Error('A velocidade tem de ser maior do que zero.'); if (!est || est.length < 2) throw Error('Não há caminho entre essas estações.');
    if (!dias.includes('1')) throw Error('Escolhe pelo menos um dia.');
    if (cada > 0 && fim < partida) fim += DIA; const n = cada > 0 ? Math.floor((fim - partida) / cada) + 1 : 1; if (n > 500) throw Error('São mais de 500 comboios. Aumenta o intervalo.');
    return this.edita(() => {
      for (let k = 0; k < n; k++) {
        const par = this.horas(est, partida + k * cada, vel, espera, param, marcha), num = k ? outroNome(nome.trim(), k * passo) : nome.trim(); this.poeComboio(num, dias, cor, par);
        if (volta !== null) this.poeComboio(outroNome(num, 1), dias, cor, this.horas([...est].reverse(), par.at(-1).a + volta, vel, espera, param, marcha));
      }
      return n * (volta === null ? 1 : 2);
    }, 'Criar comboios');
  }
  // cópias de um comboio com as mesmas horas, a cada `cada` segundos até `fim`
  repete(c, cada, fim, passo = 2) {
    if (!(cada > 0)) throw Error('O intervalo tem de ser maior do que zero.'); const t = c.par[0].t1; if (fim < t) fim += DIA; const n = Math.floor((fim - t) / cada); if (n < 1) throw Error('Com esse intervalo não cabe mais nenhum comboio até essa hora.'); if (n > 500) throw Error('São mais de 500 comboios. Aumenta o intervalo.');
    return this.edita(() => { for (let k = 1; k <= n; k++) this.poeComboio(outroNome(c.nome, k * passo), c.dias, c.cor, c.par.map(p => ({ e: p.e, a: p.a === null ? null : p.a + k * cada, d: p.d === null ? null : p.d + k * cada })), c.nota); return n; }, 'Repetir comboio');
  }
  poeComboio(nome, dias, cor, par, nota = '', extra = {}) {
    const id = this.proximoId = Math.max(this.proximoId ?? 1, this.idLivre ??= this.comboios.reduce((m, c) => Math.max(m, +c.id + 1 || 1), 1)), desce = this.linear && par[0].e.i < par.at(-1).e.i; this.proximoId++;
    const x = this.novo(this.linear ? desce ? 'ti' : 'ta' : 'tr', this.xComboios, { name: nome, 'fpl-tfz': '', 'fpl-mbr': '', 'fpl-last': '', cm: nota, d: dias, id: String(id), ...extra }); if (cor) x.setAttribute('cl', cor); this.ultimoId = String(id);
    const t = p => ({ a: horaFicheiro(p.a), d: horaFicheiro(p.d), ...(p.via ? { at: p.via, dt: p.via } : {}), ...(p.fac ? { 'fpl-rq': '1' } : {}), ...(p.marca ? { 'fpl-zlm': p.marca } : {}) });
    if (this.linear) this.estacoes.forEach(e => { const p = par.find(p => p.e === e); this.novo('t', x, p ? t(p) : { a: '', d: '' }); });
    else for (const p of par) this.novo('t', x, { 'fpl-id': p.e.id, ...t(p) });
  }
  mudaComboio(c, d) { this.mudaComboios([c], d, 'Mudar comboio'); }
  // a mesma mudança em vários comboios. d: nome, dias, cor, nota, tfz, carga, freno, datas, estilo
  mudaComboios(cs, d, nome = 'Mudar comboios') {
    if (d.nome !== undefined && !d.nome.trim()) throw Error('O comboio precisa de um número ou nome.'); if (d.dias !== undefined && !d.dias.includes('1') && !d.datas?.mais?.length) throw Error('Escolhe pelo menos um dia.');
    this.edita(() => { for (const c of cs) { if (d.nome !== undefined) c.x.setAttribute('name', d.nome.trim()); if (d.dias) { if (this.emVigor && c.id && !c.so) this.poeVar('dias', [c.id], d.dias); else if (c.so) this.emVigor.dias[c.id] = d.dias; else c.x.setAttribute('d', d.dias); } if (d.cor) c.x.setAttribute('cl', d.cor); if (d.nota !== undefined) c.x.setAttribute('cm', d.nota); for (const [k, a] of [['tfz', 'fpl-tfz'], ['carga', 'fpl-last'], ['freno', 'fpl-mbr']]) if (d[k] !== undefined) c.x.setAttribute(a, d[k]); if (d.datas !== undefined) this.poeAtr(c.x, { 'marcha-datas': d.datas && Object.values(d.datas).some(v => v?.length) ? JSON.stringify(d.datas) : null }); if (d.estilo) poeEstilo(this, c.x, d.estilo); if (c.serv && ((d.dias && !this.emVigor) || d.cor || d.nome !== undefined)) c.x.setAttribute('marcha-mao', '1'); } }, nome);
  }
  deslocaVarios(cs, seg) { this.edita(() => { for (const c of cs) { for (const q of c.par) { if (q.a !== null) q.a += seg; if (q.d !== null) q.d += seg; this.escreveHoras(q); } this.mexido(c); } }, 'Deslocar comboios'); }
  mexido(c) { if (c.serv && !this.emVigor) c.x.setAttribute('marcha-mao', '1'); } // corrigido à mão: o serviço já não o refaz sem perguntar
  apagaComboios(cs) { this.edita(() => cs.forEach(c => this.tira(c)), 'Apagar comboios'); }
  apagaComboio(c) { this.edita(() => this.tira(c), 'Apagar comboio'); }
  escreveHoras(p) { // com uma variante em vigor, as horas mudam só nela
    const v = this.emVigor; if (!v || !p.x.parentNode) { p.x.setAttribute('a', horaFicheiro(p.a)); p.x.setAttribute('d', horaFicheiro(p.d)); return; }
    const c = p.x.parentNode, ts = [...c.children].filter(t => t.nodeName === 't'); if (!c.getAttribute('id')) c.setAttribute('id', this.proximoId = Math.max(this.proximoId ?? 1, ...[...this.xComboios.children].map(o => +o.getAttribute('id') + 1 || 1)));
    const id = c.getAttribute('id'), h = v.horas ??= {}; if (h[id]?.length !== ts.length) h[id] = ts.map(t => [t.getAttribute('a') ?? '', t.getAttribute('d') ?? '']); h[id][ts.indexOf(p.x)] = [horaFicheiro(p.a), horaFicheiro(p.d)];
  }
  // desloca o comboio a partir da paragem k; com soPartida, a chegada a k fica como está
  desloca(c, seg, k = 0, soPartida = false) {
    const p = c.par[k]; if (soPartida && p.a !== null && p.d + seg < p.a) throw Error(`Não pode partir de ${p.e.nome} antes de chegar.`);
    if (!soPartida && k && c.par[k - 1].t1 > p.t0 + seg) throw Error(`Não pode chegar a ${p.e.nome} antes de partir de ${c.par[k - 1].e.nome}.`);
    this.edita(() => { for (const q of c.par.slice(k)) { if (q.a !== null && !(q === p && soPartida)) q.a += seg; if (q.d !== null) q.d += seg; this.escreveHoras(q); } this.mexido(c); }, 'Mover comboio');
  }
  // muda uma hora (campo 'a' ou 'd'; null apaga-a); com `segue`, as seguintes andam o mesmo tempo
  mudaHora(c, k, campo, hora, segue) {
    const p = c.par[k], antiga = p[campo], ordem = c.par.flatMap((q, i) => ['a', 'd'].filter(f => q[f] !== null || (q === p && f === campo)).map(f => [i, f])), n = ordem.findIndex(([i, f]) => i === k && f === campo);
    const h = j => ordem[j] && c.par[ordem[j][0]][ordem[j][1]], antes = h(n - 1), depois = h(n + 1);
    if (hora === null) { if (antiga === null) return; if (ordem.filter(([i]) => i === k).length === 1 && (k === 0 || k === c.par.length - 1)) throw Error('A primeira e a última estação precisam de hora.'); return this.edita(() => { p[campo] = null; this.escreveHoras(p); }); }
    const ref = antiga ?? antes ?? depois; hora += DIA * Math.round((ref - hora) / DIA); if (hora === antiga) return; const seg = antiga === null ? 0 : hora - antiga;
    if (antes !== undefined && hora < antes) throw Error(`Tem de ser às ${fmtHora(antes)} ou depois.`);
    if (!(segue && seg) && depois !== undefined && hora > depois) throw Error(`Tem de ser às ${fmtHora(depois)} ou antes. Para atrasar o resto da viagem, liga «Mover as seguintes».`);
    this.edita(() => { p[campo] = hora; if (segue) for (const [i, f] of ordem.slice(n + 1)) c.par[i][f] += seg; for (const q of c.par.slice(k)) this.escreveHoras(q); this.mexido(c); }, 'Mudar hora');
  }

  // pedaços do comboio que cabem num percurso: listas de { i (posição no percurso), t0, t1 }
  trajetos(c, p) {
    const r = []; let ult = null;
    for (const q of c.par) { const i = p.pos.get(q.e.id); if (i === undefined) { ult = null; continue; } if (ult === null || Math.abs(ult - i) !== 1) r.push([]); r.at(-1).push({ i, t0: q.t0, t1: q.t1, p: q }); ult = i; }
    return r.filter(t => t.length > 1);
  }
  sentido(c, p) { const t = this.trajetos(c, p); return t.length ? Math.sign(t[0].at(-1).i - t[0][0].i) : 0; }

  // os comboios que podem ir a caminho à hora t: uma lista por cada dez minutos, feita uma vez por dia, para não os ver a todos a cada imagem
  aAndar(dia, t) {
    const m = this.memoA ??= new Map(), k = `${dia}|${this.semana}`; let l = m.get(k); if (!l) { l = Array.from({ length: 144 }, () => []); for (const c of this.comboios) { if (!c.par.length || !this.anda(c, dia)) continue; const a = Math.floor(c.par[0].t0 / 600); for (let h = a, z = Math.min(a + 143, Math.floor(c.par.at(-1).t1 / 600)); h <= z; h++) l[(h % 144 + 144) % 144].push(c); } m.set(k, l); }
    return l[Math.floor((t % DIA + DIA) % DIA / 600)];
  }
  // onde vai o comboio ao segundo t: { a, b, u } entre duas estações, ou null
  onde(c, t) {
    for (const s of [t, t + DIA]) for (let k = 0; k < c.par.length; k++) {
      const p = c.par[k], q = c.par[k + 1]; if (s >= p.t0 && s <= p.t1) return { a: p.e, b: p.e, u: 0, parado: true };
      if (q && s > p.t1 && s < q.t0) return { a: p.e, b: q.e, u: (s - p.t1) / (q.t0 - p.t1) };
    }
    return null;
  }

  // ---- conflitos ----
  get conflitos() { return this.conf ??= achaConflitos(this, this.comboios); } // .leves: os que dependem de horas calculadas ou de agulhas que ninguém descreveu; .juntos: comboios a andar juntos

  // saídas para dois comboios em conflito: um deles espera até o outro passar. Frente a frente, espera na última estação com desvio.
  solucoes(f) {
    if (f.tipo === 'fechada') return []; const N = (c, k, seg, outro, texto) => { const par = c.par.map((o, i) => ({ ...o, t0: i > k ? o.t0 + seg : o.t0, t1: i >= k ? o.t1 + seg : o.t1 })); return { c, k, seg, outro, texto, sobram: achaConflitos(this, this.comboios.map(o => o === c ? { ...c, par } : o)).length }; };
    if (f.tipo === 'vias' || f.tipo === 'via') { // quem chega depois espera na estação anterior; com vias marcadas, muda-se para uma livre
      const r = []; if (f.tipo === 'via') { const e = f.e0, em = this.comboios.flatMap(c => c.par.map((p, k) => [c, p, k]).filter(([c, p]) => p.e === e && c !== f.x.c && this.comuns(c, f.x.c) && p.t0 < f.x.a - f.x.dia && p.t1 > f.x.de - f.x.dia).map(([c, , k]) => this.via(c, k))), livre = e.tr.find(t => !em.includes(t.nome) && t.nome !== f.via); if (livre) r.push({ c: f.x.c, k: f.x.k, seg: 0, via: livre.nome, outro: f.y.c, sobram: Math.max(0, this.conflitos.length - 1) }); }
      const { c, k } = f.x, seg = Math.ceil((f.y.a - f.x.de + this.def.vaga + 30) / 30) * 30; if (k > 0 && seg > 0) r.push(N(c, k - 1, seg, f.y.c)); return r.sort((a, b) => a.sobram - b.sobram || a.seg - b.seg);
    }
    if (f.tipo === 'agulha') { // um espera pelo outro, ou muda para uma via que não atravesse
      const r = []; for (const [x, y] of [[f.x, f.y], [f.y, f.x]]) { const { c, k } = x, e = f.e0; for (const t of e.tr) { if (t.nome === e.tr[x.m.q].nome || this.semCaminho(c, k, t.nome)) continue; const par = c.par.map((o, i) => i === k ? { ...o, va: t.nome, vd: t.nome } : o), sobram = achaConflitos(this, this.comboios.map(o => o === c ? { ...c, par } : o)).length; if (sobram < this.conflitos.length) { r.push({ c, k, seg: 0, via: t.nome, outro: y.c, sobram }); break; } } const seg = Math.ceil((y.a - x.de) / 30) * 30, onde = x.sai ? k : k - 1; if (seg > 0 && onde >= 0) r.push(N(c, onde, seg, y.c)); }
      return r.sort((a, b) => a.sobram - b.sobram || a.seg - b.seg).slice(0, 4);
    }
    if (f.tipo === 'cantao' || f.tipo === 'sep') { const c = f.y.c, k = f.y.k, seg = Math.ceil(Math.max(30, f.tipo === 'sep' ? this.def.sep - Math.min(f.y.de - f.x.de, f.y.a - f.x.a) : f.a - f.de) / 30) * 30; return [N(c, k, seg, f.x.c)]; }
    return [[f.x, f.y], [f.y, f.x]].map(([fica, passa]) => {
      const c = fica.c, pr = c.par[fica.k + 1]; let k = fica.k, q = passa.c.par[passa.k + 1];
      if (f.tipo === 'frente') { let i = k; while (i >= 0 && c.par[i].e.vias === 1) i--; const la = i < 0 ? null : passa.c.par.find((o, j) => j > passa.k && o.e === c.par[i].e); if (la) { k = i; q = la; } }
      const p = c.par[k], seg = Math.ceil((f.tipo === 'frente' ? q.t0 - fica.dia + passa.dia - p.t1 + this.def.cruz : Math.max(passa.c.par[passa.k].t1 + passa.dia - fica.dia + 120 - p.t1, q.t0 + passa.dia - fica.dia + 120 - pr.t0)) / 30) * 30; if (seg <= 0) return null;
      const par = c.par.map((o, i) => ({ ...o, t0: i > k ? o.t0 + seg : o.t0, t1: i >= k ? o.t1 + seg : o.t1 }));
      return { c, k, seg, outro: passa.c, sobram: achaConflitos(this, this.comboios.map(o => o === c ? { ...c, par } : o)).length };
    }).filter(Boolean).sort((a, b) => a.sobram - b.sobram || a.seg - b.seg);
  }
  resolve({ c, k, seg, via }) {
    if (via) return this.poeVia(c, k, { va: via, vd: via });
    this.edita(() => {
      const p = c.par[k]; if (k && p.a === null) p.a = p.t0; p.d = p.t1; // se só passava, agora pára
      c.par.slice(k).forEach((q, i) => { if (i && q.a !== null) q.a += seg; if (q.d !== null) q.d += seg; this.escreveHoras(q); }); this.mexido(c);
    }, 'Resolver conflito');
  }
}

// dois comboios que não cabem ao mesmo tempo: 'frente' (via única), 'alcanca' (um apanha o outro), 'cantao' (dois no mesmo cantão),
// 'sep' (seguem perto demais), 'vias' (estação cheia), 'via' (a mesma via da estação), 'agulha' (cruzam-se à entrada ou à saída da estação) ou 'fechada' (troço fechado para obras)
function achaConflitos(P, comboios) {
  const troco = new Map(), estacao = new Map(), junta = (m, k, v) => { const l = m.get(k); if (l) l.push(v); else m.set(k, [v]); }, r = [], { regras: R, sep, cruz, vaga } = P.def, G = P.gemeos, ch = (a, b) => a.i < b.i ? a.i * G.N + b.i : b.i * G.N + a.i, comum = (a, b) => !(G.par.size && G.par.has(ch(a, b))) && P.comuns(a, b), juntos = new Map(), aPar = (a, b, e) => juntos.size && juntos.get(ch(a, b))?.em.has(e);
  for (const c of comboios) if (!c.suprimido && !c.bus && !G.fora.has(c.i)) for (let k = 0; k < c.par.length; k++) {
    const p = c.par[k], q = c.par[k + 1], dias = c.par.at(-1).t1 >= DIA ? [0, -DIA] : [0]; // depois da meia-noite conta também no início do dia
    for (const dia of dias) {
      if (q) { const t = P.trocos.get(`${p.e.id}|${q.e.id}`); if (t && q.t0 + dia > 0 && p.t1 + dia < DIA) { const o = { c, k, t, dia, de: p.t1 + dia, a: q.t0 + dia }; if (t.vias === 0) { if (R.fechada && !dia) r.push({ tipo: 'fechada', x: o, y: o, e0: p.e, e1: q.e, de: o.de, a: o.a }); } else junta(troco, t.sentido > 0 ? `${p.e.id}|${q.e.id}` : `${q.e.id}|${p.e.id}`, o); } }
      if ((p.e.vias || p.va || p.vd) && p.t1 + dia >= 0 && p.t0 + dia < DIA) junta(estacao, p.e, { c, k, dia, de: p.t0 + dia, a: p.t1 + dia, va: P.via(c, k, 'a'), vd: P.via(c, k, 'd') });
    }
  }
  for (const l of troco.values()) {
    l.sort((x, y) => x.de - y.de || x.c.i - y.c.i); const folga = Math.max(sep, cruz);
    l.forEach((x, i) => { for (let j = i + 1; j < l.length && l[j].de <= x.a + folga; j++) {
      const y = l[j]; if (x.c.i === y.c.i || !comum(x.c, y.c)) continue;
      const [e0, e1] = x.t.sentido > 0 ? [x.c.par[x.k].e, x.c.par[x.k + 1].e] : [x.c.par[x.k + 1].e, x.c.par[x.k].e], poe = (tipo, de = y.de, a = Math.min(x.a, y.a)) => r.push({ tipo, x, y, e0, e1, de, a: Math.max(de, a) });
      if (x.t.sentido === y.t.sentido) { if (y.de === x.de && y.a === x.a && x.a > x.de) { const k = ch(x.c, y.c), o = juntos.get(k) ?? { x: x.c, y: y.c, em: new Set(), t: x.de }; juntos.set(k, o); o.em.add(e0); o.em.add(e1); continue; } // duas composições engatadas, ou um comboio com dois números
        if (x.t.vt ? (x.t.sentido > 0 ? x.t.ida : x.t.volta) > 1 : x.t.vias > 3) continue; // há duas vias para o mesmo lado
        if (y.de <= x.a && x.a > x.de && (y.a <= x.a || y.de === x.de)) { if (R.alcanca) poe('alcanca'); }
        else if (R.cantao && x.t.sec > 0 && y.de < x.a) { // com n cantões, y só pode entrar no cantão i depois de x sair dele
          const n = x.t.sec, no = (o, u) => o.de + (o.a - o.de) * u; for (let s = 0; s < n; s++) if (no(y, s / n) < no(x, (s + 1) / n)) { poe('cantao', no(y, s / n), no(x, (s + 1) / n)); break; }
        } else if (R.sep && sep && (y.de - x.de < sep || Math.abs(y.a - x.a) < sep)) poe('sep', Math.min(y.de, x.a), Math.max(y.de, x.a));
      } else if (R.frente && x.t.vias < 2 && y.de < x.a + cruz + (y.de <= x.a && !cruz ? 1 : 0) && !(!cruz && y.de === x.a && x.c.par[x.k + 1].e.vias !== 1)) poe('frente', Math.min(y.de, x.a));
    } });
  }
  for (const [e, l] of estacao) {
    l.sort((x, y) => x.de - y.de || x.c.i - y.c.i); const junto = (x, y) => P.mesmaComposicao?.(x.c, y.c, e);
    l.forEach((x, i) => { // conta quem está na estação quando x chega
      const ca = l.slice(0, i).filter(y => (y.a + vaga > x.de || (y.a === x.de && y.de === y.a)) && y.c.i !== x.c.i && !aPar(x.c, y.c, e) && comum(x.c, y.c) && !junto(x, y));
      if (R.vias && e.vias && ca.length >= e.viasC) r.push({ tipo: 'vias', x, y: ca.at(-1), e0: e, e1: e, de: x.de, a: Math.max(x.de, Math.min(x.a, ca.at(-1).a)) });
      else if (R.via) for (const y of ca) { const v = x.va && (x.va === y.vd || x.va === y.va) ? x.va : ''; if (v) { r.push({ tipo: 'via', via: v, x, y, e0: e, e1: e, de: x.de, a: Math.max(x.de, Math.min(x.a, y.a)) }); break; } }
    });
  }
  if (R.agulha) for (const [e, l] of estacao) { // só onde as vias dos dois comboios são conhecidas
    if (e.tr.length < 2 || !P.aguDe?.(e)) continue; const G = P.aguDe(e), I = P.def.itin, ms = []; for (const o of l) { const p = o.c.par, a = o.k && o.va && P.movimento(e, p[o.k - 1].e, o.va, false), d = p[o.k + 1] && o.vd && P.movimento(e, p[o.k + 1].e, o.vd, true); if (a) ms.push({ c: o.c, k: o.k, dia: o.dia, de: o.de - G - I, a: o.de, m: a }); if (d) ms.push({ c: o.c, k: o.k, dia: o.dia, de: o.a, a: o.a + G, m: d, sai: true }); }
    ms.sort((x, y) => x.de - y.de || x.c.i - y.c.i); ms.forEach((x, i) => { for (let j = i + 1; j < ms.length && ms[j].de < x.a; j++) { const y = ms[j]; if (x.c.i !== y.c.i && P.cruzam(x.m, y.m) && !aPar(x.c, y.c, e) && comum(x.c, y.c)) r.push({ tipo: 'agulha', lado: x.m.lado, x, y, e0: e, e1: e, de: y.de, a: Math.min(x.a, y.a) }); } });
  }
  // num ficheiro de um operador, sem hora marcada no sítio do conflito a hora é só uma conta, e ninguém disse como são as agulhas
  const calc = (o, k) => { const p = o.c.par[k]; return !p || (p.a === null && p.d === null); }, sabe = new Map(), sabido = e => { let v = sabe.get(e); if (v === undefined) { const Q = P.m.quadro; sabe.set(e, v = !!P.m.agus?.[e.id] || [Q?.lado, Q?.cima].some(o => o && Object.keys(o).some(k => k.startsWith(e.id + '|'))) || e.viz.some(f => P.travessias(e, f)?.lista)); } return v; };
  const leve = f => { if (f.tipo === 'fechada' || !P.m.fontes?.length && !P.m.nimby) return null; const troco = f.e0 !== f.e1; if ([f.x, f.y].some(o => calc(o, o.k) || (troco && calc(o, o.k + 1)))) return 'hora'; return f.tipo === 'agulha' && !sabido(f.e0) ? 'agulha' : null; };
  r.sort((a, b) => a.de - b.de || a.x.c.i - b.x.c.i || a.y.c.i - b.y.c.i); const s = [], leves = []; for (const f of r) (f.leve = leve(f)) ? leves.push(f) : s.push(f); s.leves = leves; s.juntos = [...juntos.values()]; return s;
}
function textoConflito(f) {
  const n = `${f.x.c.nome} e ${f.y.c.nome}`;
  if (f.tipo === 'fechada') return { titulo: `${f.x.c.nome} passa num troço fechado`, texto: `Entre ${f.e0.nome} e ${f.e1.nome}, às ${fmtHora(f.de)}. A variante em vigor fecha este troço.` };
  if (f.tipo === 'via') return { titulo: `${n} na mesma via`, texto: `Os dois usam a via ${f.via} de ${f.e0.nome}, por volta das ${fmtHora(f.de)}.` };
  if (f.tipo === 'agulha') { const m = o => `O ${o.c.nome} ${o.sai ? 'sai da' : 'entra na'} via ${f.e0.tr[o.m.q].nome}`; return { titulo: `${n} cruzam-se nas agulhas`, texto: `${m(f.x)} e ${m(f.y).replace(/^O/, 'o')} de ${f.e0.nome} ao mesmo tempo, às ${fmtHora(f.de)}, do lado de ${(f.x.sai ? f.x.c.par[f.x.k + 1] : f.x.c.par[f.x.k - 1]).e.nome}.` }; }
  if (f.tipo === 'cantao') return { titulo: `${n} no mesmo cantão`, texto: `Entre ${f.e0.nome} e ${f.e1.nome}, das ${fmtHora(f.de)} às ${fmtHora(f.a)}.` };
  if (f.tipo === 'sep') return { titulo: `${f.y.c.nome} segue perto demais do ${f.x.c.nome}`, texto: `Entre ${f.e0.nome} e ${f.e1.nome}, por volta das ${fmtHora(f.de)}, com menos do que a separação mínima.` };
  return f.tipo === 'vias' ? { titulo: `Falta uma via em ${f.e0.nome}`, texto: `${n} estão lá ao mesmo tempo às ${fmtHora(f.de)}, e só há ${f.e0.viasC} ${f.e0.viasC === 1 ? 'via' : 'vias'}.` }
    : f.tipo === 'frente' ? { titulo: `${n} frente a frente`, texto: `Na via única entre ${f.e0.nome} e ${f.e1.nome}, das ${fmtHora(f.de)} às ${fmtHora(f.a)}.` }
    : { titulo: `${f.y.c.nome} apanha o ${f.x.c.nome}`, texto: `Entre ${f.e0.nome} e ${f.e1.nome}, por volta das ${fmtHora(f.de)}.` };
}

// definições do projeto e os valores de origem
const DEF = { arred: 30, cap: { antes: 60, depois: 30, tipo: 'mista' }, segundos: true, virada: 0, vel: 60, espera: 30, inversao: 300, passo: 2, esquerda: false, sep: 0, cruz: 0, vaga: 0, agu: 60, crit: 900, transb: 180, itin: 0, passaM: false, modo: 'real', paradoMax: 120, manobra: 300, semRot: 'fica', passa: { regra: 'horario', ord: null, exc: [] },
  regras: { frente: true, alcanca: true, vias: true, via: true, agulha: true, cantao: true, sep: true, fechada: true, dados: true, material: true, rotacoes: true, transbordos: true },
  graf: { vert: false, igual: false, vias: false, linhas: 0, titulo: '', de: null, ate: null, ligacoes: true, km: true, foraPercurso: true, cantoes: false, numeros: 'meio' },
  doc: { empresa: '', logo: '', letra: 'Barlow', margem: 10, papel: 'A4', deitado: false, css: {}, modelo: {} } };
const TRACOS = [['Contínuo', []], ['Pontos', [1.5, 4]], ['Traços curtos', [5, 4]], ['Traço e ponto', [10, 4, 2, 4]], ['Traço e dois pontos', [10, 4, 2, 4, 2, 4]], ['Traços longos', [14, 6]]]; // pela ordem dos tipos de traço do FPLedit
const leEstilo = x => { const a = n => x.getAttribute(n); return { cor: leCor(a('cl') ?? ''), esp: +a('sz') > 0 ? +a('sz') : null, traco: +a('sy') > 0 && +a('sy') < 6 ? +a('sy') : 0, mostra: a('sh') !== 'false', num: a('marcha-num') ?? '' }; };
function poeEstilo(P, x, d) { P.poeAtr(x, { ...('cor' in d ? { cl: d.cor } : {}), ...('esp' in d ? { sz: d.esp } : {}), ...('traco' in d ? { sy: d.traco || null } : {}), ...('mostra' in d ? { sh: d.mostra ? null : 'false' } : {}), ...('num' in d ? { 'marcha-num': d.num } : {}) }); }
const leDatas = t => { if (!t) return null; try { return JSON.parse(t); } catch { return null; } };

const LOC = () => typeof IDIOMA !== 'undefined' && IDIOMA === 'en' ? 'en-GB' : 'pt-PT'; // como se escrevem números e datas
const kmPt = n => n.toLocaleString(LOC(), { maximumFractionDigits: 3, useGrouping: false });
// cores do ficheiro: #RRGGBB, c(r,g,b) do jTrainGraph 2 ou o nome em alemão
const CORES_JTG = { schwarz: '#000000', grau: '#808080', 'weiß': '#FFFFFF', rot: '#FF0000', orange: '#FFA500', gelb: '#FFFF00', blau: '#0000FF', hellblau: '#ADD8E6', 'grün': '#008000', 'dunkelgrün': '#006400', braun: '#A52A2A', magenta: '#FF00FF' };
function leCor(t) {
  if (/^#[0-9a-f]{6}$/i.test(t)) return t.toUpperCase(); const m = /^c\((\d+),(\d+),(\d+)\)$/.exec(t);
  return m ? '#' + m.slice(1).map(v => Math.min(255, +v).toString(16).padStart(2, '0')).join('').toUpperCase() : CORES_JTG[t] ?? null;
}
const alarga = o => Object.defineProperties(Projeto.prototype, Object.getOwnPropertyDescriptors(o)); // material.js, regras.js e importa.js acrescentam aqui o resto da classe
