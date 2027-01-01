// Serviços, percursos dos comboios, tempos de marcha, material circulante, rotações, tripulações e transbordos.
// Acrescenta-se à classe Projeto. Os dados ficam em P.m; o que o .fpl prevê (vehicles, transitions, fpl-tfz) é escrito também lá.
const soma = (l, f = x => x) => l.reduce((t, x) => t + (f(x) || 0), 0), diasTxt = d => d === '1111111' ? 'todos os dias' : d === '1111100' ? 'dias úteis' : /^0*10*$/.test(d) ? ['segundas', 'terças', 'quartas', 'quintas', 'sextas', 'sábados', 'domingos'][d.indexOf('1')] : d === '0000011' ? 'fim de semana' : ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].filter((_, i) => d[i] === '1').join(', ');
const TIPOS_VEIC = { loco: 'Locomotiva', auto: 'Automotora', carr: 'Carruagem ou vagão' }, TIPOS_ITEM = { manut: 'manutenção', vazio: 'marcha em vazio', manobra: 'manobra', reserva: 'reserva', pausa: 'pausa' };

alarga({
  // ---- serviços: a receita que gera vários comboios ----
  servico(id) { return this.m.servs?.find(s => s.id === id) ?? null; },
  comboiosDe(id) { return this.comboios.filter(c => c.serv === id); },
  poeServico(d) { // cria ou muda, e refaz os comboios
    if (!d.nome?.trim()) throw Error('O serviço precisa de um nome.');
    return this.lote(d.id ? 'Mudar serviço' : 'Criar serviço', () => { const l = this.m.servs ??= []; let s = d.id && l.find(o => o.id === d.id); if (!s) l.push(s = { id: this.novoId(l) }); const { id, tudo, ...x } = d; Object.assign(s, x); return this.edita(() => this.geraServico(s.id, tudo)); });
  },
  // comboios que o serviço pede: { ch, nome, par }. ch: i0, i1… ida; v0… volta; m0… partidas à mão
  receita(s) {
    const pontos = s.est.map(i => this.porId.get(i)); if (pontos.some(e => !e)) throw Error('Uma estação deste serviço já não existe.'); const est = this.caminho(pontos); if (!est || est.length < 2) throw Error('Não há caminho entre essas estações.');
    if (!(s.vel > 0) && !s.marcha) throw Error('A velocidade tem de ser maior do que zero.'); if (!s.dias.includes('1')) throw Error('Escolhe pelo menos um dia.');
    const param = s.param && new Set(s.param), fim = s.fim < s.partida ? s.fim + DIA : s.fim, n = s.cada > 0 ? Math.floor((fim - s.partida) / s.cada) + 1 : s.partida === null ? 0 : 1; if (n > 500) throw Error('São mais de 500 comboios. Aumenta o intervalo.');
    const r = [], poe = (ch, t, nome) => { const par = this.comEsperas(this.horas(est, t, s.vel, s.espera, param, s.marcha), s.extra?.i); r.push({ ch, nome, par }); if (s.volta !== null && s.volta !== undefined) r.push({ ch: ch.replace(/^i/, 'v').replace(/^m/, 'w'), nome: outroNome(nome, 1), par: this.comEsperas(this.horas([...est].reverse(), par.at(-1).a + s.volta - (s.adianta || 0), s.velVolta || s.vel, s.espera, param, s.marcha), s.extra?.v) }); };
    for (let k = 0; k < n; k++) poe('i' + k, s.partida + k * s.cada, k ? outroNome(s.num, k * s.passo) : s.num); (s.manuais ?? []).forEach((t, k) => poe('m' + k, t, outroNome(s.num, (n + k) * s.passo))); return r;
  },
  // esperas a mais em estações do caminho: { id da estação: segundos }
  comEsperas(par, x) { if (!x) return par; let m = 0; return par.map((p, k) => { const s = k && k < par.length - 1 ? x[p.e.id] || 0 : 0, a = p.a === null ? s ? p.d + m : null : p.a + m; m += s; return { ...p, a, d: p.d === null ? null : p.d + m }; }); },
  geraServico(id, tudo = false) {
    const s = this.servico(id), quer = this.receita(s), ha = new Map(this.comboiosDe(id).map(c => [c.x.getAttribute('marcha-n'), c]));
    for (const { ch, nome, par } of quer) {
      const c = ha.get(ch); ha.delete(ch); if (c && c.mao && !tudo) continue;
      if (c) { this.poePar(c, par); c.x.setAttribute('name', nome); c.x.setAttribute('d', s.dias); c.x.setAttribute('cl', s.cor); c.x.removeAttribute('marcha-mao'); }
      else this.poeComboio(nome, s.dias, s.cor, par, '', { 'marcha-serv': id, 'marcha-n': ch });
    }
    for (const c of ha.values()) if (c.mao && !tudo) this.solta(c); else this.tira(c); return quer.length;
  },
  solta(c) { for (const a of ['marcha-serv', 'marcha-n', 'marcha-mao']) c.x.removeAttribute(a); },
  apagaServico(id, comComboios) { this.edita(() => { for (const c of this.comboiosDe(id)) if (comComboios) this.tira(c); else this.solta(c); this.m.servs = this.m.servs.filter(s => s.id !== id); }, 'Apagar serviço'); },
  juntaAoServico(id, cs) { this.edita(() => cs.forEach((c, i) => { this.solta(c); if (id) this.poeAtr(c.x, { 'marcha-serv': id, 'marcha-n': 'x' + c.id + i, 'marcha-mao': '1' }); }), 'Juntar ao serviço'); },
  // a menor espera no terminal que não cria conflitos, a partir do tempo de inversão do projeto
  esperaAutomatica(s) {
    const base = this.conflitos.length; let m = [Infinity, this.def.inversao]; for (let v = this.def.inversao; v <= this.def.inversao + Math.min(s.cada || 3600, 3600); v += 60) { const Q = new Projeto(this.texto, '', this.sem); try { Q.poeServico({ ...s, volta: v }); } catch { continue; } const n = Q.conflitos.length; if (n < m[0]) m = [n, v]; if (n <= base) break; } return m[1];
  },
  // troca as horas de um comboio, guardando vias e marcas das estações que continuam
  poePar(c, par) {
    const t = new Map(c.par.map(p => [p.e.id, p.x])); if (this.linear) { for (const p of c.par) this.poeAtr(p.x, { a: null, d: null }); const xs = [...c.x.children].filter(x => x.nodeName === 't'); xs.forEach(x => { x.setAttribute('a', ''); x.setAttribute('d', ''); }); for (const p of par) { xs[p.e.i].setAttribute('a', horaFicheiro(p.a)); xs[p.e.i].setAttribute('d', horaFicheiro(p.d)); } return; }
    [...c.x.children].filter(x => x.nodeName === 't').forEach(x => x.remove());
    for (const p of par) { const x = this.novo('t', c.x, { 'fpl-id': p.e.id, a: horaFicheiro(p.a), d: horaFicheiro(p.d) }), v = t.get(p.e.id); if (v) { for (const a of ['at', 'dt', 'fpl-rq', 'fpl-zlm', 'fpl-tr']) if (v.hasAttribute(a)) x.setAttribute(a, v.getAttribute(a)); [...v.children].forEach(o => x.append(o)); } }
  },

  // ---- mudar um comboio já criado ----
  mudaPercurso(c, pontos) { // onde o caminho é o mesmo as horas ficam; o resto calcula-se à velocidade média que o comboio tinha
    if (this.linear) throw Error('Num ficheiro de uma só linha o percurso é sempre o mesmo.'); const est = this.caminho(pontos); if (!est || est.length < 2) throw Error('Não há caminho entre essas estações.');
    this.vaiPor(c, this.parPara(c, est));
  },
  velocidade(c) { const km = soma(c.par.slice(1), (p, i) => 0) + c.par.slice(1).reduce((t, p, i) => t + this.dist(c.par[i].e, p.e), 0), s = c.par.slice(1).reduce((t, p, i) => t + p.t0 - c.par[i].t1, 0); return s > 0 ? Math.max(5, km / s * 3600) : this.def.vel; },
  km(c) { return c.par.slice(1).reduce((t, p, i) => t + this.dist(c.par[i].e, p.e), 0); },
  marchaDe(c) { return this.marchaComp(this.composicaoDe(c)?.id); },
  // refaz as horas de um comboio: { modelo } outro comboio, { vel } média ou { marcha } calculado. As paragens ficam as mesmas.
  preenche(c, { modelo, vel, marcha }) {
    let t = c.par[0].t1; const param = new Set(c.par.filter((p, k) => !k || p.a !== null).map(p => p.e.id)), calc = marcha && this.temposDeMarcha(c.par.map(p => p.e), marcha === true ? this.marchaDe(c) : marcha, param), mp = modelo && new Map(modelo.par.map((p, k) => [p.e.id, k])), A = this.def.arred;
    const par = c.par.map((p, k) => {
      const q = c.par[k - 1]; let andar = 0, parar = p.a !== null && p.d !== null ? p.d - p.a : 0;
      if (k) { if (mp) { const i = mp.get(q.e.id), j = mp.get(p.e.id); andar = i !== undefined && j !== undefined && Math.abs(i - j) === 1 ? (i < j ? modelo.par[j].t0 - modelo.par[i].t1 : modelo.par[i].t0 - modelo.par[j].t1) : p.t0 - q.t1; if (j !== undefined && modelo.par[j].a !== null && modelo.par[j].d !== null) parar = modelo.par[j].d - modelo.par[j].a; } else andar = calc ? calc[k] : this.dist(q.e, p.e) / vel * 3600; t += Math.max(A, Math.round(andar / A) * A); }
      const r = { e: p.e, a: k && (p.a !== null || k === c.par.length - 1 || parar) ? t : null, d: null }; if (k < c.par.length - 1) { t += k ? parar : 0; r.d = t; } return r;
    });
    this.edita(() => { if (this.emVigor) c.par.forEach((p, k) => { p.a = par[k].a; p.d = par[k].d; this.escreveHoras(p); }); else this.poePar(c, par); this.mexido(c); }, 'Refazer horas');
  },
  fixaHoras(c) { this.edita(() => { const A = this.def.arred; for (const p of c.x.children) if (p.nodeName === 't') { const q = c.par.find(o => o.x === p); if (q && q.a === null && q.d === null) { q.d = Math.round(q.t1 / A) * A; this.escreveHoras(q); } } this.mexido(c); }, 'Repartir horas'); }, // horas em falta: pela distância
  duplica(c, seg, nome, inverte = false) { return this.edita(() => { const l = c.par, t0 = l[0].t1, t1 = l.at(-1).t0, par = inverte ? [...l].reverse().map(p => ({ e: p.e, a: p.d === null ? null : t0 + t1 - p.d, d: p.a === null ? null : t0 + t1 - p.a })) : l; this.poeComboio(nome, c.dias, c.cor, par.map(p => ({ e: p.e, a: p.a === null ? null : p.a + seg, d: p.d === null ? null : p.d + seg })), c.nota, { 'fpl-tfz': c.tfz, 'fpl-last': c.carga, 'fpl-mbr': c.freno }); return this.ultimoId; }, 'Duplicar comboio'); },

  // ---- veículos e composições ----
  veiculo(id) { return this.m.veics?.find(v => v.id === id) ?? null; },
  composicao(id) { return this.m.comps?.find(v => v.id === id) ?? null; },
  poeLista(lista, d, nome) { return this.edita(() => { const l = this.m[lista] ??= []; let o = d.id && l.find(v => v.id === d.id); if (!o) l.push(o = { id: this.novoId(l) }); for (const [k, v] of Object.entries(d)) if (k !== 'id') if (v === '' || v === null || v === undefined) delete o[k]; else o[k] = v; if (lista === 'comps' || lista === 'rots') this.sincRot(); return o.id; }, nome); },
  tiraDaLista(lista, ids, nome) { this.edita(() => { this.m[lista] = (this.m[lista] ?? []).filter(o => !ids.includes(o.id)); if (lista === 'veics') for (const c of this.m.comps ?? []) c.veics = c.veics.filter(v => !ids.includes(v)); if (lista === 'comps') for (const r of this.m.rots ?? []) if (ids.includes(r.comp)) delete r.comp; if (!this.m[lista].length) delete this.m[lista]; if (lista === 'comps' && this.m.escala) { for (const i of ids) delete this.m.escala.comps[i]; this.m.escala.trocas = this.m.escala.trocas?.filter(t => !ids.includes(t.comp)); } if (lista !== 'turs') this.sincRot(); }, nome); },
  nomeVeic(v) { return ([v.serie, v.num].filter(Boolean).join(' ') || `Veículo ${v.id}`) + (v.qt > 1 ? ` (${v.qt})` : ''); },
  dadosComp(id) {
    const c = this.composicao(id), v = (c?.veics ?? []).map(i => this.veiculo(i)).filter(Boolean).flatMap(o => o.qt > 1 ? Array(o.qt).fill(o) : [o]), // um registo pode ser um grupo de vagões iguais
      min = k => { const l = v.map(o => +o[k]).filter(x => x > 0); return l.length ? Math.min(...l) : null; }, s = k => soma(v, o => +o[k]);
    const massa = s('massa') + s('carga'), pot = s('pot'), mot = v.filter(o => o.tipo !== 'carr'); return { n: v.length, caixas: soma(v, o => o.tipo === 'auto' ? +o.caixas || 1 : o.tipo === 'carr' ? 1 : 0), acopla: min('acopla'), comp: s('comp'), massa, freno: massa ? Math.round(s('freno') / massa * 100) : null, vmax: min('vmax'), lugares: s('sent'), pe: s('pe'), pot, tracao: [...new Set(mot.map(o => o.tracao).filter(Boolean))].join(' + '), eletrica: mot.length > 0 && mot.every(o => o.tracao === 'Elétrica'), forca: s('esforco') || null, trator: soma(mot, o => +o.massa), res: ['rA', 'rB', 'rC'].map((k, i) => massa ? soma(v, o => (+o.massa || 0) * (o[k] ?? resistenciaDe(o)[i])) / (s('massa') || 1) : resistenciaDe({})[i]), acel: pot && massa ? Math.max(.15, Math.min(1.1, pot / massa * .055)) : null, semMotor: v.length > 0 && !mot.length };
  },

  // comboios sem número interno (ficheiros antigos) recebem um, para se poderem guardar referências
  garanteIds(cs) { const falta = cs.filter(c => !c.id); if (falta.length) this.edita(() => { let n = Math.max(0, ...this.comboios.map(c => +c.id || 0)); for (const c of falta) c.x.setAttribute('id', String(++n)); }, 'Numerar comboios'); return cs.map(c => c.x.getAttribute('id')); },

  // ---- rotações (rots) e turnos de tripulação (turs) ----
  // item: { com, d, de, ate } um comboio, ou { tipo, nome, d, ini, fim, eIni, eFim } outra ocupação. d = dias, como nos comboios
  get rots() { return this.m.rots ?? (this.rotsFpl ??= this.leRotsFpl()); },
  leRotsFpl() { // rotações feitas no JTrainGraph: primeiro comboio de cada dia e os que se seguem
    const s = n => [...this.raiz.children].find(c => c.nodeName === n), seg = [...(s('transitions')?.children ?? [])].map(t => ({ a: t.getAttribute('first'), b: t.getAttribute('next'), d: /^[01]{7}$/.test(t.getAttribute('d') ?? '') ? t.getAttribute('d') : '1111111' }));
    return [...(s('vehicles')?.children ?? [])].map((v, i) => { const m = new Map(); for (const a of v.children) if (a.nodeName === 'as') for (let k = 0; k < 7; k++) if ((a.getAttribute('d') ?? '1111111')[k] === '1') for (let id = a.getAttribute('zid'), n = 0; id && n < 60; n++) { const d = m.get(id) ?? Array(7).fill('0'); d[k] = '1'; m.set(id, d); id = seg.find(t => t.a === id && t.d[k] === '1')?.b; } return { id: String(i + 1), nome: v.getAttribute('name') || `Rotação ${i + 1}`, itens: [...m].filter(([id]) => this.comboios.some(c => c.id === id)).map(([com, d]) => ({ com, d: d.join('') })) }; }).filter(r => r.itens.length);
  },
  sincRot() { // escreve vehicles e transitions, para o JTrainGraph e o FPLedit
    if (!this.m.rots) return; for (const n of ['vehicles', 'transitions']) [...this.raiz.children].filter(c => c.nodeName === n).forEach(x => x.remove());
    const tr = this.novo('transitions', this.raiz, {}, this.xM), vs = this.m.rots.length ? this.novo('vehicles', this.raiz, {}, this.xM) : null, pares = new Map();
    for (const r of this.m.rots) { const prim = new Map(), x = this.novo('veh', vs, { id: r.id, name: this.composicao(this.compsDaRot(r)[0])?.nome || r.nome }); for (let d = 0; d < 7; d++) { const l = this.itensDoDia(r, d).filter(i => i.c); if (l[0]) prim.set(l[0].c.id, (prim.get(l[0].c.id) ?? '0000000').replace(/./g, (z, k) => k === d ? '1' : z)); l.slice(1).forEach((b, k) => { const a = l[k]; if (a.c.par.at(-1).e !== b.c.par[0].e) return; const ch = `${a.c.id}|${b.c.id}`; pares.set(ch, (pares.get(ch) ?? '0000000').replace(/./g, (z, q) => q === d ? '1' : z)); }); } for (const [zid, d] of prim) this.novo('as', x, { zid, d }); }
    for (const [ch, d] of pares) { const [first, next] = ch.split('|'); this.novo('tra', tr, { first, next, d }); }
  },
  esqueceComboio(id) { for (const v of this.m.variantes ?? []) { for (const k of ['horas', 'perc', 'dias', 'bus']) if (v[k]) delete v[k][id]; if (v.supr) v.supr = v.supr.filter(i => i !== id); } if (this.m.desv) { this.m.desv = this.m.desv.filter(d => d.com !== id); if (!this.m.desv.length) delete this.m.desv; } for (const l of [this.m.rots, this.m.turs]) for (const r of l ?? []) r.itens = r.itens.filter(i => i.com !== id); if (this.m.transb) this.m.transb = this.m.transb.filter(t => t.de !== 'c' + id && t.para !== 'c' + id); },
  itensDoDia(r, dia) { // já com horas e estações, por ordem
    const k = typeof dia === 'number' ? dia : this.tipoDeDia(dia);
    return r.itens.filter(i => i.d[k] === '1').map(i => {
      if (!i.com) return { i, tipo: i.tipo, t0: i.ini, t1: i.fim < i.ini ? i.fim + DIA : i.fim, e0: this.porId.get(i.eIni) ?? null, e1: this.porId.get(i.eFim ?? i.eIni) ?? null, km: 0 };
      const c = this.comId(i.com); if (!c || !this.anda(c, dia)) return null; let a = i.de ? c.par.findIndex(p => p.e.id === i.de) : 0, b = i.ate ? c.par.findIndex(p => p.e.id === i.ate) : c.par.length - 1; if (a < 0) a = 0; if (b < 0) b = c.par.length - 1;
      return { i, c, t0: c.par[a].t1, t1: c.par[b].t0, e0: c.par[a].e, e1: c.par[b].e, km: c.par.slice(a + 1, b + 1).reduce((t, p, j) => t + this.dist(c.par[a + j].e, p.e), 0) };
    }).filter(Boolean).sort((a, b) => a.t0 - b.t0 || a.t1 - b.t1);
  },
  mudaRots(f, nome, lista = 'rots') { return this.edita(() => { this.m[lista] ??= structuredClone(lista === 'rots' ? this.rots : []); this.rotsFpl = null; const r = f(this.m[lista]); if (lista === 'rots') this.sincRot(); return r; }, nome); },
  associa(id, coms, { d = null, lista = 'rots', de, ate } = {}) { // o mesmo comboio não fica duas vezes na rotação; junta os dias
    this.mudaRots(l => { const r = l.find(r => r.id === id); for (const com of coms) { const c = this.comboios.find(c => c.id === com), dd = d ? [...d].map((x, k) => x === '1' && c.dias[k] === '1' ? '1' : '0').join('') : c.dias, i = r.itens.find(i => i.com === com && i.de === de && i.ate === ate); if (!dd.includes('1')) throw Error(`O ${c.nome} não anda nesses dias.`); if (i) i.d = [...i.d].map((x, k) => x === '1' || dd[k] === '1' ? '1' : '0').join(''); else r.itens.push({ com, d: dd, ...(de ? { de } : {}), ...(ate ? { ate } : {}) }); } }, 'Associar comboio', lista);
  },
  poeItem(id, n, item, lista = 'rots') { this.mudaRots(l => { const r = l.find(r => r.id === id); if (n === null) r.itens.push(item); else if (item) r.itens[n] = item; else r.itens.splice(n, 1); }, item ? 'Mudar rotação' : 'Tirar da rotação', lista); },
  rotacoesDe(c, lista = 'rots') { return (lista === 'rots' ? this.rots : this.m.turs ?? []).filter(r => r.itens.some(i => i.com === c.id)); },
  mesmaComposicao(a, b, e) { if (!this.m.rots) return false; if ((a.par.at(-1).e !== e || b.par[0].e !== e) && (b.par.at(-1).e !== e || a.par[0].e !== e)) return false; return this.rots.some(r => r.itens.some(i => i.com === a.id) && r.itens.some(i => i.com === b.id)); },
  inversaoDe(r) { return (this.composicao(r && this.compsDaRot(r)[0])?.inv ?? this.def.inversao / 60) * 60; },
  // comboios que a composição pode fazer a seguir, a partir de onde fica
  sugere(r, dia, lista = 'rots') {  const l = this.itensDoDia(r, dia), u = l.at(-1), inv = lista === 'rots' ? this.inversaoDe(r) : 300; return this.semRotacao(dia, lista, r.f).filter(c => !r.itens.some(i => i.com === c.id && i.d[dia] === '1')).filter(c => !u || (c.par[0].e === u.e1 && c.par[0].t1 >= u.t1 + inv)).sort((a, b) => a.par[0].t1 - b.par[0].t1).slice(0, 12); },
  // faz as rotações todas: cada comboio vai para a composição que está há menos tempo à espera nessa estação
  rotacoesAutomaticas({ lista = 'rots', maxDur = Infinity } = {}) {
    const inv = this.def.inversao; return this.mudaRots(l => {
      l.length = 0; for (const dias of new Set(this.comboios.map(c => c.dias))) { const livres = []; for (const c of this.comboios.filter(c => c.dias === dias && c.par.length > 1).sort((a, b) => a.par[0].t1 - b.par[0].t1)) { const p = livres.filter(o => o.e === c.par[0].e && o.t + inv <= c.par[0].t1 && c.par.at(-1).t0 - o.ini <= maxDur).sort((a, b) => b.t - a.t)[0]; let r = p?.r; if (!r) { r = { id: this.novoId(l), nome: `${lista === 'rots' ? 'Rotação' : 'Turno'} ${l.length + 1}`, itens: [] }; l.push(r); livres.push({ r, ini: c.par[0].t1 }); } const o = livres.find(o => o.r === r); o.e = c.par.at(-1).e; o.t = c.par.at(-1).t0; r.itens.push({ com: c.id, d: dias }); } } return l.length;
    }, lista === 'rots' ? 'Rotações automáticas' : 'Turnos automáticos', lista);
  },

  // ---- calendário ----
  feriadosNacionais(ano) { // fixos mais os que dependem da Páscoa
    const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), h = (19 * a + b - d - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), k = h + l - 7 * m + 114, pas = new Date(Date.UTC(ano, Math.floor(k / 31) - 1, k % 31 + 1)), mais = n => new Date(+pas + n * 864e5).toISOString().slice(0, 10);
    return [[`${ano}-01-01`, 'Ano Novo'], [mais(-2), 'Sexta-feira Santa'], [mais(0), 'Páscoa'], [`${ano}-04-25`, 'Dia da Liberdade'], [`${ano}-05-01`, 'Dia do Trabalhador'], [mais(60), 'Corpo de Deus'], [`${ano}-06-10`, 'Dia de Portugal'], [`${ano}-08-15`, 'Assunção de Nossa Senhora'], [`${ano}-10-05`, 'Implantação da República'], [`${ano}-11-01`, 'Todos os Santos'], [`${ano}-12-01`, 'Restauração da Independência'], [`${ano}-12-08`, 'Imaculada Conceição'], [`${ano}-12-25`, 'Natal']].map(([data, nome]) => ({ data, nome, como: 6 }));
  },
});
