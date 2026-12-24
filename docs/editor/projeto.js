// O projeto é o próprio .fpl: o documento XML é a única cópia dos dados, e daqui leem-se estações, linhas e comboios.
// Assim tudo o que o Marcha não conhece (atributos do FPLedit e do jTrainGraph) fica no ficheiro como estava.
// Android: Projeto.kt faz as mesmas contas. Quem mudar um dos dois tem de mudar o outro e correr `npm test`.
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
  constructor(texto, nome) { this.nome = nome; this.desfaz = []; this.refaz = []; this.porGuardar = false; this.abre(texto); }

  static novo(nome) {
    return new Projeto('<?xml version="1.0" encoding="utf-8"?>\n<jTrainGraph_timetable version="101" name="" tMin="0" tMax="1440" d="1111111">\n<stations>\n</stations>\n<trains>\n</trains>\n<transitions />\n</jTrainGraph_timetable>\n', nome);
  }

  // ---- leitura ----
  abre(texto) {
    const doc = new DOMParser().parseFromString(texto.replace(/^\uFEFF/, ''), 'application/xml'), raiz = doc.documentElement;
    if (doc.querySelector('parsererror')) throw Error('O ficheiro está estragado: não é XML válido.');
    if (raiz.nodeName !== 'jTrainGraph_timetable') throw Error('Isto não é um .fpl do FPLedit nem do jTrainGraph.');
    this.raiz = raiz; this.le(); this.texto = texto;
  }

  le() {
    const { raiz } = this, seccao = n => [...raiz.children].find(c => c.nodeName === n);
    const linear = this.linear = +raiz.getAttribute('version') < 100;
    this.xEstacoes = seccao('stations') ?? raiz.appendChild(raiz.ownerDocument.createElement('stations'));
    this.xComboios = seccao('trains') ?? raiz.appendChild(raiz.ownerDocument.createElement('trains'));
    const estacoes = this.estacoes = [...this.xEstacoes.children].filter(x => x.nodeName === 'sta').map((x, i) => {
      const a = n => x.getAttribute(n), linhas = linear ? ['0'] : [...new Set((a('fpl-rt') ?? '').split(',').filter(Boolean))];
      const km = linear ? { 0: parseFloat(a('kml') ?? a('km') ?? '0') } : Object.fromEntries((a('km') ?? '').split(';').filter(Boolean).map(p => p.split(':')).map(([l, v]) => [l, parseFloat(v)]));
      const pos = (a('fpl-pos') ?? '').split(';').map(Number), temPos = !!a('fpl-pos') && pos.length === 2 && pos.every(isFinite);
      const vias = [...x.children].filter(t => t.nodeName === 'track').length;
      return { x, i, id: linear ? String(i) : a('fpl-id'), nome: a('name') ?? '', linhas, km, pos: temPos ? pos : [0, 0], vias: vias || null };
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
      const vias = this.valor(e, 'tr', l.id), t = { l, i, km: f.km[l.id] - e.km[l.id], vias: vias > 0 ? +vias : 1 };
      this.trocos.set(`${e.id}|${f.id}`, { ...t, sentido: 1 }); this.trocos.set(`${f.id}|${e.id}`, { ...t, sentido: -1 });
    });
    for (const e of estacoes) e.viz = [];
    for (const k of this.trocos.keys()) { const [a, b] = k.split('|').map(i => porId.get(i)); if (!a.viz.includes(b)) a.viz.push(b); }

    this.comboios = [...this.xComboios.children].filter(x => /^t[iar]$/.test(x.nodeName)).map((x, i) => this.leComboio(x, i));
    const virtuais = linear ? [] : (raiz.getAttribute('fpl-vroutes') ?? '').split(';').map(v => v.split(',').map(id => porId.get(id))).filter(v => v.length > 1 && v.every(Boolean));
    this.percursos = [...this.linhas.map(l => ({ chave: 'l' + l.id, est: l.est })), ...virtuais.map((v, i) => ({ chave: 'v' + i, est: this.caminho(v) })).filter(p => p.est)].filter(p => p.est.length > 1);
    for (const p of this.percursos) { p.nome = `${p.est[0].nome} – ${p.est.at(-1).nome}`; p.km = [0]; p.est.slice(1).forEach((e, i) => p.km.push(p.km[i] + this.dist(p.est[i], e))); p.pos = new Map(p.est.map((e, i) => [e.id, i])); }
    this.conf = null;
  }

  leComboio(x, i) {
    const a = n => x.getAttribute(n) ?? '';
    let par = [...x.children].filter(t => t.nodeName === 't').map((t, k) => ({ x: t, e: this.linear ? this.estacoes[k] : this.porId.get(t.getAttribute('fpl-id')), a: leHora(t.getAttribute('a')), d: leHora(t.getAttribute('d')) }));
    if (par.some(p => !p.e)) throw Error(`O comboio ${a('name')} passa numa estação que não existe no ficheiro.`);
    if (x.nodeName === 'ta') par.reverse();
    if (this.linear) { const com = par.map(p => p.a !== null || p.d !== null); par = par.slice(com.indexOf(true), com.lastIndexOf(true) + 1); if (!com.includes(true)) par = []; }
    let dia = 0, ult = null; // depois da meia-noite as horas continuam a subir
    for (const p of par) for (const k of ['a', 'd']) if (p[k] !== null) { if (ult === null) dia = p[k] < DIA ? 0 : -DIA; else if (p[k] + dia < ult - DIA / 2) dia += DIA; p[k] += dia; ult = p[k]; }
    // t0 e t1: chegada e partida, calculadas pela distância onde o ficheiro não tem hora
    let s = 0; par.forEach((p, k) => { p.s = s += k ? this.dist(par[k - 1].e, p.e) : 0; p.t0 = p.a ?? p.d; p.t1 = p.d ?? p.a; });
    for (let k = 1, q = 0; k < par.length; k++) if (par[k].t0 !== null) {
      for (let j = q + 1; j < k; j++) if (par[q].t1 !== null) par[j].t0 = par[j].t1 = par[q].t1 + (par[k].t0 - par[q].t1) * (par[j].s - par[q].s) / (par[k].s - par[q].s || 1);
      q = k;
    }
    return { x, i, id: a('id'), nome: a('name'), dias: /^[01]{7}$/.test(a('d')) ? a('d') : '1111111', cor: leCor(a('cl')), nota: a('cm'), par: par.filter(p => p.t0 !== null) };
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
  edita(f) {
    const antes = this.texto;
    try {
      // repetições ligadas do FPLedit passam a comboios soltos, senão ele voltava a calculá-las por cima do que aqui se mudar
      this.raiz.querySelectorAll('trains > * > tl').forEach(x => x.remove()); for (const c of this.comboios) c.x.removeAttribute('islink');
      const r = f(); this.le(); this.texto = '<?xml version="1.0" encoding="utf-8"?>\n' + new XMLSerializer().serializeToString(this.raiz) + '\n';
      this.desfaz.push(antes); if (this.desfaz.length > 200) this.desfaz.shift(); this.refaz = []; this.porGuardar = true; return r;
    } catch (e) { this.abre(antes); throw e; }
  }
  volta(de, para) { if (!de.length) return false; para.push(this.texto); this.abre(de.pop()); this.porGuardar = true; return true; }

  // ---- rede ----
  // estação mais perto de a, com os troços que lhe ficam no meio; pontos = [origem, …passagens, destino]
  caminho(pontos) {
    const tudo = [pontos[0]];
    for (let k = 1; k < pontos.length; k++) {
      const [a, b] = [pontos[k - 1], pontos[k]]; if (a === b) return null;
      const d = new Map([[a, 0]]), antes = new Map(), feito = new Set();
      for (;;) {
        let u = null; for (const [e, v] of d) if (!feito.has(e) && (u === null || v < d.get(u))) u = e;
        if (!u) return null; if (u === b) break; feito.add(u);
        for (const v of u.viz) { const n = d.get(u) + this.dist(u, v); if (!(n >= d.get(v))) { d.set(v, n); antes.set(v, u); } }
      }
      const r = []; for (let e = b; e !== a; e = antes.get(e)) r.unshift(e); tudo.push(...r);
    }
    return tudo;
  }

  novo(nome, pai, atributos, antes = null) {
    const x = this.raiz.ownerDocument.createElement(nome); for (const [k, v] of Object.entries(atributos)) x.setAttribute(k, v);
    pai.insertBefore(x, antes); pai.insertBefore(x.ownerDocument.createTextNode('\n'), antes); return x;
  }
  poeKm(e, l, km) { km = String(Math.round(km * 1000) / 1000); if (!this.linear) this.poeValor(e, 'km', l, km); else if (e.x.hasAttribute('km')) e.x.setAttribute('km', km); else { e.x.setAttribute('kml', km); e.x.setAttribute('kmr', km); } }
  poeLinhas(e, ls) { e.x.setAttribute('fpl-rt', ls.join(',')); }

  // acrescenta estações umas a seguir às outras. `itens`: [{ nome, km, vias }], com km contados desde a anterior.
  // De um fim de linha, a linha continua; de outra estação, nasce uma linha nova. O nome de uma estação que já existe liga-se a ela.
  acrescenta(origem, itens) {
    itens = itens.map(i => ({ ...i, nome: i.nome.trim() })).filter(i => i.nome); if (!itens.length) throw Error('Escreve o nome da estação.');
    if (!origem && this.estacoes.length) throw Error('Escolhe a estação de onde a linha continua.');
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
    });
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
    });
  }

  mudaEstacao(e, { nome, vias }) {
    if (nome !== undefined && !nome.trim()) throw Error('A estação precisa de um nome.');
    this.edita(() => {
      if (nome !== undefined) e.x.setAttribute('name', nome.trim());
      if (vias !== undefined) { const t = [...e.x.children].filter(x => x.nodeName === 'track'); for (let k = t.length; k < vias; k++) this.novo('track', e.x, { name: String(k + 1) }); t.slice(vias).forEach(x => x.remove()); }
    });
  }
  mudaKm(e, linha, km) {
    const { est } = this.linhas.find(l => l.id === linha), n = est.indexOf(e), a = est[n - 1], b = est[n + 1];
    if (!isFinite(km)) throw Error('Escreve o quilómetro só com números, por exemplo 12,5.');
    if (this.linear && e.x.getAttribute('kml') !== e.x.getAttribute('kmr')) throw Error('Esta estação tem um quilómetro à esquerda e outro à direita. Muda-o no JTrainGraph.');
    if ((a && km <= a.km[linha]) || (b && km >= b.km[linha])) throw Error(`Tem de ficar ${a ? `depois de ${a.nome} (${kmPt(a.km[linha])})` : ''}${a && b ? ' e ' : ''}${b ? `antes de ${b.nome} (${kmPt(b.km[linha])})` : ''}.`);
    this.edita(() => this.poeKm(e, linha, km));
  }
  mudaPosicao(e, x, y) { this.edita(() => e.x.setAttribute('fpl-pos', `${Math.round(x)};${Math.round(y)}`)); }
  mudaTroco(linha, i, vias) { const { est } = this.linhas.find(l => l.id === linha); this.edita(() => est.slice(0, -1).forEach((e, k) => { if (i === null || k === i) this.poeValor(e, 'tr', linha, vias === 1 ? null : String(vias)); })); }

  apagaEstacao(e) {
    if (e.linhas.length > 1) throw Error(`${e.nome} é um entroncamento. Apaga primeiro uma das linhas que lá passam.`);
    const l = this.linhas.find(o => o.id === e.linhas[0]); if (l.est.length === 2 && l.est.find(o => o !== e).linhas.length > 1) return this.apagaLinha(l);
    this.edita(() => {
      const i = l.est.indexOf(e); if (i > 0 && i === l.est.length - 1) this.poeValor(l.est[i - 1], 'tr', l.id, null);
      if (this.linear) for (const c of this.xComboios.children) [...c.children].filter(t => t.nodeName === 't')[e.i].remove();
      else for (const c of this.comboios) [...c.x.children].filter(t => t.nodeName === 't' && t.getAttribute('fpl-id') === e.id).forEach(t => t.remove());
      e.x.remove(); this.limpa();
    });
  }
  usaLinha(l) { return this.comboios.filter(c => c.par.some((p, k) => k && this.trocos.get(`${c.par[k - 1].e.id}|${p.e.id}`)?.l === l)); }
  apagaLinha(l) {
    this.edita(() => {
      this.usaLinha(l).forEach(c => this.tira(c));
      for (const e of l.est) if (e.linhas.length === 1) e.x.remove(); else { this.poeLinhas(e, e.linhas.filter(o => o !== l.id)); for (const n of ['km', 'tr', 'dTi', 'dTa', 'fpl-vmax', 'fpl-wl']) this.poeValor(e, n, l.id, null); }
      this.limpa();
    });
  }
  // tira comboios que ficaram com menos de duas paragens e percursos com estações que já não existem
  limpa() {
    this.le();
    for (const c of this.comboios) if (c.par.length < 2) this.tira(c);
    const v = this.raiz.getAttribute('fpl-vroutes'); if (v) this.raiz.setAttribute('fpl-vroutes', v.split(';').filter(p => p.split(',').every(id => this.porId.has(id))).join(';'));
  }
  tira(c) { c.x.remove(); if (c.id) for (const t of [...this.raiz.querySelectorAll('transitions > *')]) if (t.getAttribute('first') === c.id || t.getAttribute('next') === c.id) t.remove(); }

  novoPercurso(pontos) {
    if (this.linear) throw Error('Um ficheiro de uma só linha tem sempre um só percurso.');
    if (!(this.caminho(pontos)?.length > 1)) throw Error('Não há caminho entre essas estações.');
    this.edita(() => { const v = this.raiz.getAttribute('fpl-vroutes'); this.raiz.setAttribute('fpl-vroutes', (v ? v + ';' : '') + pontos.map(e => e.id).join(',')); });
    return this.percursos.at(-1).chave;
  }
  apagaPercurso(chave) { this.edita(() => { const v = this.raiz.getAttribute('fpl-vroutes').split(';').filter(p => p.split(',').length > 1 && p.split(',').every(i => this.porId.has(i))); v.splice(+chave.slice(1), 1); this.raiz.setAttribute('fpl-vroutes', v.join(';')); }); }

  // ---- comboios ----
  // horas ao longo de um caminho: velocidade média em km/h, paragem em segundos, param = ids onde pára (null = em todas)
  horas(est, partida, vel, espera, param) {
    let t = partida; return est.map((e, k) => {
      if (k) t += Math.max(30, Math.round(this.dist(est[k - 1], e) / vel * 120) * 30); // arredonda a 30 segundos
      if (!k) return { e, a: null, d: t }; if (k === est.length - 1) return { e, a: t, d: null };
      if (param && !param.has(e.id)) return { e, a: null, d: t };
      const p = { e, a: t, d: t + espera }; t += espera; return p;
    });
  }
  // cria um serviço: um comboio, ou vários a cada `cada` segundos até `fim`, com regresso se `volta` (segundos parado antes de voltar)
  cria({ nome, dias, cor, est, partida, vel, espera, param = null, cada = 0, fim = null, passo = 2, volta = null }) {
    if (!nome.trim()) throw Error('O comboio precisa de um número ou nome.'); if (!(vel > 0)) throw Error('A velocidade tem de ser maior do que zero.'); if (!est || est.length < 2) throw Error('Não há caminho entre essas estações.');
    if (!dias.includes('1')) throw Error('Escolhe pelo menos um dia.');
    if (cada > 0 && fim < partida) fim += DIA; const n = cada > 0 ? Math.floor((fim - partida) / cada) + 1 : 1; if (n > 500) throw Error('São mais de 500 comboios. Aumenta o intervalo.');
    return this.edita(() => {
      for (let k = 0; k < n; k++) {
        const par = this.horas(est, partida + k * cada, vel, espera, param), num = k ? outroNome(nome.trim(), k * passo) : nome.trim(); this.poeComboio(num, dias, cor, par);
        if (volta !== null) this.poeComboio(outroNome(num, 1), dias, cor, this.horas([...est].reverse(), par.at(-1).a + volta, vel, espera, param));
      }
      return n * (volta === null ? 1 : 2);
    });
  }
  // cópias de um comboio com as mesmas horas, a cada `cada` segundos até `fim`
  repete(c, cada, fim, passo = 2) {
    if (!(cada > 0)) throw Error('O intervalo tem de ser maior do que zero.'); const t = c.par[0].t1; if (fim < t) fim += DIA; const n = Math.floor((fim - t) / cada); if (n < 1) throw Error('Com esse intervalo não cabe mais nenhum comboio até essa hora.'); if (n > 500) throw Error('São mais de 500 comboios. Aumenta o intervalo.');
    return this.edita(() => { for (let k = 1; k <= n; k++) this.poeComboio(outroNome(c.nome, k * passo), c.dias, c.cor, c.par.map(p => ({ e: p.e, a: p.a === null ? null : p.a + k * cada, d: p.d === null ? null : p.d + k * cada })), c.nota); return n; });
  }
  poeComboio(nome, dias, cor, par, nota = '') {
    const id = this.proximoId = Math.max(this.proximoId ?? 1, ...this.comboios.map(c => +c.id + 1 || 1)), desce = this.linear && par[0].e.i < par.at(-1).e.i; this.proximoId++;
    const x = this.novo(this.linear ? desce ? 'ti' : 'ta' : 'tr', this.xComboios, { name: nome, 'fpl-tfz': '', 'fpl-mbr': '', 'fpl-last': '', cm: nota, d: dias, id: String(id) }); if (cor) x.setAttribute('cl', cor);
    const t = p => ({ a: horaFicheiro(p.a), d: horaFicheiro(p.d) });
    if (this.linear) this.estacoes.forEach(e => { const p = par.find(p => p.e === e); this.novo('t', x, p ? t(p) : { a: '', d: '' }); });
    else for (const p of par) this.novo('t', x, { 'fpl-id': p.e.id, ...t(p) });
  }
  mudaComboio(c, { nome, dias, cor, nota }) {
    if (nome !== undefined && !nome.trim()) throw Error('O comboio precisa de um número ou nome.'); if (dias !== undefined && !dias.includes('1')) throw Error('Escolhe pelo menos um dia.');
    this.edita(() => { if (nome !== undefined) c.x.setAttribute('name', nome.trim()); if (dias) c.x.setAttribute('d', dias); if (cor) c.x.setAttribute('cl', cor); if (nota !== undefined) c.x.setAttribute('cm', nota); });
  }
  apagaComboio(c) { this.edita(() => this.tira(c)); }
  escreveHoras(p) { p.x.setAttribute('a', horaFicheiro(p.a)); p.x.setAttribute('d', horaFicheiro(p.d)); }
  // desloca o comboio a partir da paragem k; com soPartida, a chegada a k fica como está
  desloca(c, seg, k = 0, soPartida = false) {
    const p = c.par[k]; if (soPartida && p.a !== null && p.d + seg < p.a) throw Error(`Não pode partir de ${p.e.nome} antes de chegar.`);
    if (!soPartida && k && c.par[k - 1].t1 > p.t0 + seg) throw Error(`Não pode chegar a ${p.e.nome} antes de partir de ${c.par[k - 1].e.nome}.`);
    this.edita(() => { for (const q of c.par.slice(k)) { if (q.a !== null && !(q === p && soPartida)) q.a += seg; if (q.d !== null) q.d += seg; this.escreveHoras(q); } });
  }
  // muda uma hora (campo 'a' ou 'd'; null apaga-a); com `segue`, as seguintes andam o mesmo tempo
  mudaHora(c, k, campo, hora, segue) {
    const p = c.par[k], antiga = p[campo], ordem = c.par.flatMap((q, i) => ['a', 'd'].filter(f => q[f] !== null || (q === p && f === campo)).map(f => [i, f])), n = ordem.findIndex(([i, f]) => i === k && f === campo);
    const h = j => ordem[j] && c.par[ordem[j][0]][ordem[j][1]], antes = h(n - 1), depois = h(n + 1);
    if (hora === null) { if (antiga === null) return; if (ordem.filter(([i]) => i === k).length === 1 && (k === 0 || k === c.par.length - 1)) throw Error('A primeira e a última estação precisam de hora.'); return this.edita(() => { p[campo] = null; this.escreveHoras(p); }); }
    const ref = antiga ?? antes ?? depois; hora += DIA * Math.round((ref - hora) / DIA); if (hora === antiga) return; const seg = antiga === null ? 0 : hora - antiga;
    if (antes !== undefined && hora < antes) throw Error(`Tem de ser às ${fmtHora(antes)} ou depois.`);
    if (!(segue && seg) && depois !== undefined && hora > depois) throw Error(`Tem de ser às ${fmtHora(depois)} ou antes. Para atrasar o resto da viagem, liga «Mover as seguintes».`);
    this.edita(() => { p[campo] = hora; if (segue) for (const [i, f] of ordem.slice(n + 1)) c.par[i][f] += seg; for (const q of c.par.slice(k)) this.escreveHoras(q); });
  }

  // pedaços do comboio que cabem num percurso: listas de { i (posição no percurso), t0, t1 }
  trajetos(c, p) {
    const r = []; let ult = null;
    for (const q of c.par) { const i = p.pos.get(q.e.id); if (i === undefined) { ult = null; continue; } if (ult === null || Math.abs(ult - i) !== 1) r.push([]); r.at(-1).push({ i, t0: q.t0, t1: q.t1, p: q }); ult = i; }
    return r.filter(t => t.length > 1);
  }
  sentido(c, p) { const t = this.trajetos(c, p); return t.length ? Math.sign(t[0].at(-1).i - t[0][0].i) : 0; }

  // onde vai o comboio ao segundo t: { a, b, u } entre duas estações, ou null
  onde(c, t) {
    for (const s of [t, t + DIA]) for (let k = 0; k < c.par.length; k++) {
      const p = c.par[k], q = c.par[k + 1]; if (s >= p.t0 && s <= p.t1) return { a: p.e, b: p.e, u: 0, parado: true };
      if (q && s > p.t1 && s < q.t0) return { a: p.e, b: q.e, u: (s - p.t1) / (q.t0 - p.t1) };
    }
    return null;
  }

  // ---- conflitos ----
  get conflitos() { return this.conf ??= achaConflitos(this, this.comboios); }

  // saídas para dois comboios em conflito: um deles espera até o outro passar. Frente a frente, espera na última estação com desvio.
  solucoes(f) {
    if (f.tipo === 'vias') return [];
    return [[f.x, f.y], [f.y, f.x]].map(([fica, passa]) => {
      const c = fica.c, pr = c.par[fica.k + 1]; let k = fica.k, q = passa.c.par[passa.k + 1];
      if (f.tipo === 'frente') { let i = k; while (i >= 0 && c.par[i].e.vias === 1) i--; const la = i < 0 ? null : passa.c.par.find((o, j) => j > passa.k && o.e === c.par[i].e); if (la) { k = i; q = la; } }
      const p = c.par[k], seg = Math.ceil((f.tipo === 'frente' ? q.t0 - fica.dia + passa.dia - p.t1 : Math.max(passa.c.par[passa.k].t1 + passa.dia - fica.dia + 120 - p.t1, q.t0 + passa.dia - fica.dia + 120 - pr.t0)) / 30) * 30; if (seg <= 0) return null;
      const par = c.par.map((o, i) => ({ ...o, t0: i > k ? o.t0 + seg : o.t0, t1: i >= k ? o.t1 + seg : o.t1 }));
      return { c, k, seg, outro: passa.c, sobram: achaConflitos(this, this.comboios.map(o => o === c ? { ...c, par } : o)).length };
    }).filter(Boolean).sort((a, b) => a.sobram - b.sobram || a.seg - b.seg);
  }
  resolve({ c, k, seg }) {
    this.edita(() => {
      const p = c.par[k]; if (k && p.a === null) p.a = p.t0; p.d = p.t1; // se só passava, agora pára
      c.par.slice(k).forEach((q, i) => { if (i && q.a !== null) q.a += seg; if (q.d !== null) q.d += seg; this.escreveHoras(q); });
    });
  }
}

// dois comboios que não cabem ao mesmo tempo: 'frente' (via única), 'alcanca' (um apanha o outro) ou 'vias' (estação cheia)
function achaConflitos(P, comboios) {
  const troco = new Map(), estacao = new Map(), junta = (m, k, v) => { const l = m.get(k); if (l) l.push(v); else m.set(k, [v]); }, r = [];
  const comum = (a, b) => { for (let i = 0; i < 7; i++) if (a.dias[i] === '1' && b.dias[i] === '1') return true; return false; };
  for (const c of comboios) for (let k = 0; k < c.par.length; k++) {
    const p = c.par[k], q = c.par[k + 1], dias = c.par.at(-1).t1 >= DIA ? [0, -DIA] : [0]; // depois da meia-noite conta também no início do dia
    for (const dia of dias) {
      if (q) { const t = P.trocos.get(`${p.e.id}|${q.e.id}`); if (t && q.t0 + dia > 0 && p.t1 + dia < DIA) junta(troco, t.sentido > 0 ? `${p.e.id}|${q.e.id}` : `${q.e.id}|${p.e.id}`, { c, k, t, dia, de: p.t1 + dia, a: q.t0 + dia }); }
      if (p.e.vias && p.t1 + dia >= 0 && p.t0 + dia < DIA) junta(estacao, p.e, { c, k, dia, de: p.t0 + dia, a: p.t1 + dia });
    }
  }
  for (const l of troco.values()) {
    l.sort((x, y) => x.de - y.de || x.c.i - y.c.i);
    l.forEach((x, i) => { for (let j = i + 1; j < l.length && l[j].de <= x.a; j++) {
      const y = l[j]; if (x.c.i === y.c.i || !comum(x.c, y.c)) continue;
      const [e0, e1] = x.t.sentido > 0 ? [x.c.par[x.k].e, x.c.par[x.k + 1].e] : [x.c.par[x.k + 1].e, x.c.par[x.k].e];
      if (x.t.sentido === y.t.sentido) { if (x.a > x.de && (y.a <= x.a || y.de === x.de)) r.push({ tipo: 'alcanca', x, y, e0, e1, de: y.de, a: Math.min(x.a, y.a) }); }
      else if (x.t.vias < 2 && !(y.de === x.a && x.c.par[x.k + 1].e.vias !== 1)) r.push({ tipo: 'frente', x, y, e0, e1, de: y.de, a: Math.min(x.a, y.a) });
    } });
  }
  for (const [e, l] of estacao) {
    l.sort((x, y) => x.de - y.de || x.c.i - y.c.i);
    l.forEach((x, i) => { // conta quem está na estação quando x chega
      const ca = l.slice(0, i).filter(y => y.a > x.de || (y.a === x.de && y.de === y.a)).filter(y => y.c.i !== x.c.i && comum(x.c, y.c));
      if (ca.length >= e.vias) r.push({ tipo: 'vias', x, y: ca.at(-1), e0: e, e1: e, de: x.de, a: Math.min(x.a, ca.at(-1).a) });
    });
  }
  return r.sort((a, b) => a.de - b.de || a.x.c.i - b.x.c.i || a.y.c.i - b.y.c.i);
}
function textoConflito(f) {
  const n = `${f.x.c.nome} e ${f.y.c.nome}`;
  return f.tipo === 'vias' ? { titulo: `Falta uma via em ${f.e0.nome}`, texto: `${n} estão lá ao mesmo tempo às ${fmtHora(f.de)}, e só há ${f.e0.vias} ${f.e0.vias === 1 ? 'via' : 'vias'}.` }
    : f.tipo === 'frente' ? { titulo: `${n} frente a frente`, texto: `Na via única entre ${f.e0.nome} e ${f.e1.nome}, das ${fmtHora(f.de)} às ${fmtHora(f.a)}.` }
    : { titulo: `${f.y.c.nome} apanha o ${f.x.c.nome}`, texto: `Entre ${f.e0.nome} e ${f.e1.nome}, por volta das ${fmtHora(f.de)}.` };
}

const kmPt = n => n.toLocaleString('pt-PT', { maximumFractionDigits: 3, useGrouping: false });
// cores do ficheiro: #RRGGBB, c(r,g,b) do jTrainGraph 2 ou o nome em alemão
const CORES_JTG = { schwarz: '#000000', grau: '#808080', 'weiß': '#FFFFFF', rot: '#FF0000', orange: '#FFA500', gelb: '#FFFF00', blau: '#0000FF', hellblau: '#ADD8E6', 'grün': '#008000', 'dunkelgrün': '#006400', braun: '#A52A2A', magenta: '#FF00FF' };
function leCor(t) {
  if (/^#[0-9a-f]{6}$/i.test(t)) return t.toUpperCase(); const m = /^c\((\d+),(\d+),(\d+)\)$/.exec(t);
  return m ? '#' + m.slice(1).map(v => Math.min(255, +v).toString(16).padStart(2, '0')).join('').toUpperCase() : CORES_JTG[t] ?? null;
}
