// Verificações, atrasos simulados e números da oferta. Só lê o projeto; quem muda são os botões do ecrã.
const horaV = s => fmtHora(S.P.def.segundos ? s : Math.floor(s / 60) * 60); // nos documentos e no horário os segundos podem esconder-se
const OPS = { comeca: ['começa por', (a, b) => a.startsWith(b)], acaba: ['acaba em', (a, b) => a.endsWith(b)], contem: ['contém', (a, b) => a.includes(b)], igual: ['é igual a', (a, b) => a === b], nao: ['não contém', (a, b) => !a.includes(b)] };
const cumpre = (r, v) => !!OPS[r.op]?.[1](String(v ?? '').toLocaleLowerCase('pt'), String(r.valor ?? '').toLocaleLowerCase('pt'));
alarga({
  // ---- regras de apresentação e de filtragem ----
  campoDe(c, campo) { return campo === 'serv' ? this.servico(c.serv)?.nome ?? '' : campo === 'dias' ? diasTxt(c.dias) : campo === 'comp' ? this.composicaoDe(c)?.nome ?? '' : campo === 'nota' ? c.nota : campo === 'destino' ? c.par.at(-1)?.e.nome ?? '' : c.nome; },
  aspetoDe(c) { // o estilo do comboio, ou o que uma regra mandar; em cada coisa vale a primeira regra que a define
    const m = this.aspetos ??= new Map(); let a = m.get(c); if (a) return a; a = { cor: c.cor, esp: c.estilo.esp, traco: c.bus ? 2 : c.estilo.traco, num: c.estilo.num, mostra: c.estilo.mostra }; const foi = new Set();
    for (const r of this.m.aspeto ?? []) if (cumpre(r, this.campoDe(c, r.campo))) for (const k of ['cor', 'esp', 'traco', 'num', 'mostra']) if (r[k] !== undefined && r[k] !== null && r[k] !== '' && !foi.has(k)) { a[k] = r[k]; foi.add(k); } m.set(c, a); return a;
  },
  visivel(doc, o) { const que = o.par ? 'comboio' : 'estacao'; return !(this.m.filtros ?? []).some(f => f.que === que && f.docs.includes(doc) && cumpre(f, o.nome)); },

  // tudo o que há para ver: { tipo, titulo, texto, com, est, conf, rot, dia }. tipo: conflito, dados, material, rotacao, transbordo
  get verificacoes() { return this.verif ??= [...this.porPares(this.conflitos, 'conflito'), ...this.porPares(this.conflitos.leves, 'aviso'), ...this.verRepetidos(), ...(this.def.regras.dados ? [...this.verDados(), ...this.verTravessias(), ...this.verAgulhas()] : []), ...(this.def.regras.material ? [...this.verMaterial(), ...this.verParque()] : []), ...(this.def.regras.rotacoes ? [...this.verRotacoes('rots'), ...this.verTurnos(), ...(this.m.rots ? [...this.verDormemFora(), ...this.verEscala(), ...this.verNoites()] : [])] : []), ...(this.def.regras.transbordos ? this.verTransbordos() : []), ...this.verJogo()]; },
  // uma linha por cada par de comboios: dois comboios que se seguem por dez estações são um problema, não dez
  porPares(l, tipo) {
    const m = new Map(); for (const f of l) { const a = Math.min(f.x.c.i, f.y.c.i), k = `${a}|${f.x.c.i + f.y.c.i - a}|${f.tipo === 'fechada' ? f.e0.id : ''}`, o = m.get(k); o ? o.push(f) : m.set(k, [f]); }
    return [...m.values()].map(fs => { const f = fs[0], t = textoConflito(f), n = fs.length - 1, porque = tipo !== 'aviso' ? '' : f.leve === 'hora' ? ' A hora de passagem é calculada pela distância.' : ' O ficheiro não diz como são as agulhas.'; return { tipo, leve: tipo === 'aviso', titulo: t.titulo, texto: t.texto + (n ? ` E em mais ${conta(n, 'sítio', 'sítios')}.` : '') + porque, com: f.x.c, est: f.e0, conf: f, confs: fs, t: f.de }; });
  },
  verRepetidos() {
    const de = c => `${c.par[0].e.nome} – ${c.par.at(-1).e.nome}`, r = []; if (!this.def.regras.dados) return r;
    for (const { a, b, que, n } of this.gemeos.par.values()) { const o = { tipo: 'repetido', com: a, t: a.par[0].t1 };
      if (que === 'versoes') { if (a.conta || b.conta) continue; r.push({ ...o, versoes: [a, b], titulo: `${a.nome} tem duas versões no mesmo dia`, texto: `${de(a)} e ${de(b)} têm ${conta(n, 'estação', 'estações')} à mesma hora. Escolhe qual conta para os conflitos.` }); }
      else r.push({ ...o, leve: true, ...(que === 'segue' ? { titulo: `${a.nome} em dois bocados seguidos`, texto: `${de(a)} e depois ${de(b)}. Contam os dois, e um não é conflito do outro.` } : que === 'igual' ? { titulo: `${a.nome} repetido, igual em tudo`, texto: `${de(a)}. Fica guardado, mas só um conta para os conflitos.` } : { titulo: `${a.nome}: um é um bocado do outro`, texto: `${de(a)} faz parte de ${de(b)}, à mesma hora. Fica guardado, mas não conta para os conflitos.` }) }); }
    for (const { x, y, em, t } of this.conflitos.juntos) { const l = x.par.filter(p => em.has(p.e)); r.push({ tipo: 'repetido', leve: true, titulo: `${x.nome} e ${y.nome} andam juntos`, texto: `De ${l[0].e.nome} a ${l.at(-1).e.nome}, sempre à mesma hora. Não conta como conflito.`, com: x, t }); } return r;
  },
  // versões do mesmo comboio: conta só `c`, ou todas se for null
  poeConta(l, c) { const ids = this.garanteIds(l), fica = c && ids[l.indexOf(c)]; this.edita(() => { for (const id of ids) this.poeAtr(this.comboios.find(o => o.id === id).x, { 'marcha-conta': c && id !== fica ? '0' : '1' }); }, 'Versão que conta'); },
  verDados() {
    const semH = [], r = [], poe = (titulo, texto, o) => r.push({ tipo: 'dados', titulo, texto, ...o }), cod = new Map();
    for (const e of this.estacoes) { if (e.cod) { if (cod.has(e.cod)) poe(`Abreviatura ${e.cod} repetida`, `${cod.get(e.cod).nome} e ${e.nome} têm a mesma abreviatura.`, { est: e }); else cod.set(e.cod, e); } if (!e.nome.trim()) poe('Estação sem nome', 'Uma estação não tem nome.', { est: e }); }
    const nomes = new Map(); for (const c of this.comboios) {
      const G = this.gemeos, o = nomes.get(c.nome)?.find(o => !G.par.has(o.i * G.N + c.i) && this.comuns(o, c)); if (o) poe(`Número ${c.nome} repetido`, `Há dois comboios ${c.nome} nos mesmos dias.`, { com: c, t: c.par[0]?.t1 }); nomes.set(c.nome, [...(nomes.get(c.nome) ?? []), c]);
      if (c.par.length < 2) { poe(`${c.nome} sem percurso`, 'Tem horas em menos de duas estações.', { com: c }); continue; }
      for (let k = 1; k < c.par.length; k++) {
        const p = c.par[k - 1], q = c.par[k], t = this.trocos.get(`${p.e.id}|${q.e.id}`), s = q.t0 - p.t1; if (!t) { poe(`${c.nome} salta estações`, `${p.e.nome} e ${q.e.nome} não são vizinhas.`, { com: c, est: q.e, t: p.t1 }); break; }
        if ((t.ida === 0 && t.sentido > 0) || (t.volta === 0 && t.sentido < 0)) { poe(`${c.nome} sem via no seu sentido`, `Entre ${p.e.nome} e ${q.e.nome} não há nenhuma via que se possa usar para ${q.e.nome}.`, { com: c, est: q.e, t: p.t1 }); break; }
        const sv = p.e.tr.find(v => v.nome === this.via(c, k - 1, 'd'))?.sent; if (sv && sv !== t.sentido) r.push({ tipo: 'dados', leve: true, titulo: `${c.nome} em contramão em ${p.e.nome}`, texto: `Usa a via ${this.via(c, k - 1, 'd')}, que é só do outro sentido.`, com: c, est: p.e, t: p.t1 });
        if (s <= 0) { poe(`${c.nome} não demora a andar`, `Entre ${p.e.nome} e ${q.e.nome} as horas não deixam tempo para a viagem.`, { com: c, est: q.e, t: p.t1 }); break; }
        const v = t.km / s * 3600; if (v > t.vmax * 1.02) { poe(`${c.nome} depressa demais`, `Entre ${p.e.nome} e ${q.e.nome} faz ${Math.round(v)} km/h de média e o limite é ${t.vmax}.`, { com: c, est: q.e, t: p.t1 }); break; }
        if (v > 400) { poe(`${c.nome} depressa demais`, `Entre ${p.e.nome} e ${q.e.nome} faz ${Math.round(v)} km/h de média.`, { com: c, est: q.e, t: p.t1 }); break; }
      }
      const semHora = c.par.filter(p => p.a === null && p.d === null).length; if (semHora) semH.push({ tipo: 'dados', leve: true, titulo: `${c.nome} com horas estimadas`, texto: `${semHora === 1 ? 'Uma estação não tem' : `${semHora} estações não têm`} hora marcada; é calculada pela distância.`, com: c, t: c.par[0].t1 });
    }
    if (semH.length > 40) r.push({ ...semH[0], titulo: `${inteiro(semH.length)} comboios com horas estimadas`, texto: 'Passam em estações sem hora marcada; lá, a hora é calculada pela distância.' }); else r.push(...semH);
    return r;
  },
  verMaterial() {
    const r = [], poe = (titulo, texto, o) => r.push({ tipo: 'material', titulo, texto, ...o }); if (!this.m.rots) return r;
    for (const c of this.m.comps ?? []) { const d = this.dadosComp(c.id); if (d.semMotor) poe(`${c.nome} não tem quem a puxe`, 'Só tem carruagens ou vagões.', {}); const nA = (c.veics ?? []).map(i => this.veiculo(i)).filter(v => v?.tipo === 'auto').length; if (d.acopla && nA > d.acopla) poe(`${c.nome} tem unidades a mais`, `Tem ${nA} engatadas e só se podem engatar ${d.acopla}.`, {}); for (const v of (c.veics ?? []).map(i => this.veiculo(i))) if (v?.estado && v.estado !== 'Ao serviço' && this.rots.some(o => this.compsDaRot(o).includes(c.id))) poe(`${this.nomeVeic(v)} não está ao serviço`, `Está «${v.estado.toLowerCase()}», mas a composição ${c.nome} tem comboios.`, {}); }
    const vistos = new Map(); for (const c of this.m.comps ?? []) for (const v of c.veics ?? []) { if (vistos.has(v)) { const a = vistos.get(v); if (this.rots.some(o => this.compsDaRot(o).includes(a.id)) && this.rots.some(o => this.compsDaRot(o).includes(c.id))) poe(`${this.nomeVeic(this.veiculo(v) ?? {})} em duas composições`, `Está em ${a.nome} e em ${c.nome}, e as duas têm comboios.`, {}); } else vistos.set(v, c); }
    for (const [rot, comp] of this.rots.flatMap(r => this.compsDaRot(r).map(c => [r, c]))) { const d = this.dadosComp(comp), nome = this.composicao(comp)?.nome; if (!d.n) continue;
      for (const { com } of rot.itens) { const c = this.comboios.find(c => c.id === com); if (!c) continue; let foi = new Set();
        c.par.forEach((p, k) => { const q = c.par[k + 1], t = q && this.trocos.get(`${p.e.id}|${q.e.id}`); if (t) { if (d.eletrica && !t.cat && !foi.has('cat')) { foi.add('cat'); poe(`${c.nome} sem catenária`, `${nome} é elétrica e o troço ${p.e.nome} – ${q.e.nome} não está eletrificado.`, { com: c, est: p.e, t: p.t1 }); } const v = t.km / (q.t0 - p.t1) * 3600; if (d.vmax && v > d.vmax * 1.02 && !foi.has('v')) { foi.add('v'); poe(`${c.nome} depressa demais para ${nome}`, `Entre ${p.e.nome} e ${q.e.nome} faz ${Math.round(v)} km/h de média e a composição só dá ${d.vmax}.`, { com: c, est: p.e, t: p.t1 }); } }
          if ((p.a !== null || !k) && d.comp && !foi.has('c')) { const v = this.via(c, k), L = p.e.tr.find(o => o.nome === v)?.comp ?? (p.e.tr.length && p.e.tr.every(o => o.comp) ? Math.max(...p.e.tr.map(o => o.comp)) : null); if (L && d.comp > L) { foi.add('c'); poe(`${c.nome} não cabe em ${p.e.nome}`, `${nome} tem ${Math.round(d.comp)} m e a via ${v || 'mais comprida'} tem ${L} m.`, { com: c, est: p.e, t: p.t0 }); } } }); } }
    return r;
  },
  verRotacoes(lista) {
    const r = [], DN = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'], rs = lista === 'rots' ? this.rots : this.m.turs ?? [], juntos = new Map(); if (!this.m[lista]) return r;
    for (const rot of rs) { const inv = lista === 'rots' ? this.inversaoDe(rot) : 0, dias = [0, 1, 2, 3, 4, 5, 6].map(d => this.itensDoDia(rot, d)), poe = (dia, titulo, texto, o = {}) => { const ch = titulo + texto; if (juntos.has(ch)) { juntos.get(ch).dias.push(dia); return; } const v = { tipo: 'rotacao', titulo, texto, rot, lista, dias: [dia], ...o }; juntos.set(ch, v); r.push(v); };
      dias.forEach((l, d) => { l.slice(1).forEach((b, k) => { const a = l[k], n = i => i.c?.nome ?? (i.i.nome || TIPOS_ITEM[i.tipo]); if (b.t0 < a.t1) poe(d, `${rot.nome}: ${n(a)} e ${n(b)} ao mesmo tempo`, `O segundo começa às ${fmtHora(b.t0)}, antes de o primeiro acabar.`, { com: b.c, t: b.t0 }); else if (a.e1 && b.e0 && a.e1 !== b.e0) poe(d, `${rot.nome}: ${n(b)} parte de outra estação`, `Fica em ${a.e1.nome} às ${fmtHora(a.t1)} e o seguinte sai de ${b.e0.nome}.`, { com: b.c, t: b.t0 }); else if (a.c && b.c && a.c !== b.c && b.t0 - a.t1 < inv) poe(d, `${rot.nome}: pouco tempo antes do ${n(b)}`, `Tem ${num1((b.t0 - a.t1) / 60)} min em ${b.e0.nome} e precisa de ${num1(inv / 60)}.`, { com: b.c, t: b.t0 }); }); }); }
    for (const v of r) if (v.dias?.length < 7) v.texto += ` (${[...new Set(v.dias)].sort().map(d => DN[d]).join(', ')})`;
    if (lista === 'rots') { const f = [...new Set([0, 1, 2, 3, 4, 5, 6].flatMap(d => this.semRotacao(d)))]; if (f.length) r.push({ tipo: 'rotacao', lista: 'rots', leve: true, titulo: f.length === 1 ? `${f[0].nome} sem composição` : `${f.length} comboios sem composição`, texto: f.slice(0, 12).map(c => c.nome).join(', ') + (f.length > 12 ? '…' : '') + '.', com: f[0] }); }
    return r;
  },
  aplicaAtraso(sim) { this.edita(() => { for (const [c, o] of sim) { const k = this.comboios.find(x => x.id === c.id); k.par.forEach((p, i) => { const A = 30; if (p.a !== null) p.a = Math.round(o.par[i].t0 / A) * A; if (p.d !== null) p.d = Math.round(o.par[i].t1 / A) * A; if (p.a === null && k.par[i - 1] && o.par[i].t1 - o.par[i].t0 > 30) p.a = Math.round(o.par[i].t0 / A) * A; this.escreveHoras(p); }); this.mexido(k); } }, 'Guardar o dia com atrasos'); },

  // ---- números ----
  numeros(dia) {
    const cs = this.comboios.filter(c => !c.bus && !c.suprimido && this.anda(c, dia) && c.par.length > 1), km = soma(cs, c => this.km(c)), ev = cs.flatMap(c => [[c.par[0].t1, 1], [c.par.at(-1).t0, -1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); let n = 0, max = 0, quando = 0; for (const [t, v] of ev) { n += v; if (n > max) { max = n; quando = t; } }
    const grupos = new Map(); for (const c of cs) { const g = this.servico(c.serv)?.nome ?? 'Sem serviço', o = grupos.get(g) ?? { nome: g, n: 0, km: 0, s: 0 }; o.n++; o.km += this.km(c); o.s += c.par.at(-1).t0 - c.par[0].t1; grupos.set(g, o); }
    const tro = [...this.trocos].filter(([, t]) => t.sentido > 0).map(([ch, t]) => { const [a, b] = ch.split('|').map(i => this.porId.get(i)), l = cs.flatMap(c => c.par.slice(1).map((p, k) => [c.par[k], p]).filter(([p, q]) => (p.e === a && q.e === b) || (p.e === b && q.e === a)).map(([p, q]) => q.t0 - p.t1)); return { a, b, t, n: l.length, uso: soma(l) / Math.max(1, t.vias) / 72000 }; }).filter(o => o.n).sort((x, y) => y.uso - x.uso);
    const est = this.estacoes.map(e => ({ e, n: cs.filter(c => c.par.some(p => p.e === e && (p.a !== null || p === c.par[0]))).length })).filter(o => o.n).sort((a, b) => b.n - a.n);
    return { n: cs.length, km, vel: km / (soma(cs, c => c.par.at(-1).t0 - c.par[0].t1) / 3600 || 1), max, quando, grupos: [...grupos.values()], trocos: tro, est, comps: this.rots.filter(r => this.itensDoDia(r, dia).length).length };
  },
  ocupacaoEstacao(e, dia) { // quem está em cada via, com as que o programa escolheu e as composições que lá dormem
    return (this.ocupacaoDia(dia).get(e.id) ?? []).map(o => ({ ...o, va: o.auto ? '' : o.via, vd: o.auto ? '' : this.via(o.c, o.k, 'd') || o.via, manobras: o.c.par[o.k].manobras }));
  },
  estatisticasRot(r) { const d = [0, 1, 2, 3, 4, 5, 6].map(d => this.itensDoDia(r, d)); return { km: d.map(l => soma(l, i => i.km)), h: d.map(l => l.length ? l.at(-1).t1 - l[0].t0 : 0), n: d.map(l => l.filter(i => i.c).length) }; },
});
