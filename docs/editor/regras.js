// Verificações, atrasos simulados e números da oferta. Só lê o projeto; quem muda são os botões do ecrã.
const horaV = s => fmtHora(S.P.def.segundos ? s : Math.floor(s / 60) * 60); // nos documentos e no horário os segundos podem esconder-se
const OPS = { comeca: ['começa por', (a, b) => a.startsWith(b)], acaba: ['acaba em', (a, b) => a.endsWith(b)], contem: ['contém', (a, b) => a.includes(b)], igual: ['é igual a', (a, b) => a === b], nao: ['não contém', (a, b) => !a.includes(b)] };
const cumpre = (r, v) => !!OPS[r.op]?.[1](String(v ?? '').toLocaleLowerCase('pt'), String(r.valor ?? '').toLocaleLowerCase('pt'));
alarga({
  // ---- regras de apresentação e de filtragem ----
  campoDe(c, campo) { return campo === 'serv' ? this.servico(c.serv)?.nome ?? '' : campo === 'dias' ? diasTxt(c.dias) : campo === 'comp' ? this.composicaoDe(c)?.nome ?? '' : campo === 'nota' ? c.nota : campo === 'destino' ? c.par.at(-1)?.e.nome ?? '' : c.nome; },
  aspetoDe(c) { // o estilo do comboio, ou o que uma regra mandar; em cada coisa vale a primeira regra que a define
    const m = this.aspetos ??= new Map(); let a = m.get(c); if (a) return a; a = { cor: c.cor, esp: c.estilo.esp, traco: c.estilo.traco, num: c.estilo.num, mostra: c.estilo.mostra }; const foi = new Set();
    for (const r of this.m.aspeto ?? []) if (cumpre(r, this.campoDe(c, r.campo))) for (const k of ['cor', 'esp', 'traco', 'num', 'mostra']) if (r[k] !== undefined && r[k] !== null && r[k] !== '' && !foi.has(k)) { a[k] = r[k]; foi.add(k); } m.set(c, a); return a;
  },
  visivel(doc, o) { const que = o.par ? 'comboio' : 'estacao'; return !(this.m.filtros ?? []).some(f => f.que === que && f.docs.includes(doc) && cumpre(f, o.nome)); },

  // tudo o que há para ver: { tipo, titulo, texto, com, est, conf, rot, dia }. tipo: conflito, dados, material, rotacao, transbordo
  get verificacoes() { return this.verif ??= [...this.conflitos.map(f => { const t = textoConflito(f); return { tipo: 'conflito', titulo: t.titulo, texto: t.texto, com: f.x.c, est: f.e0, conf: f, t: f.de }; }), ...(this.def.regras.dados ? this.verDados() : []), ...(this.def.regras.material ? this.verMaterial() : []), ...(this.def.regras.rotacoes ? [...this.verRotacoes('rots'), ...this.verRotacoes('turs')] : []), ...(this.def.regras.transbordos ? this.verTransbordos() : [])]; },
  verDados() {
    const r = [], poe = (titulo, texto, o) => r.push({ tipo: 'dados', titulo, texto, ...o }), cod = new Map();
    for (const e of this.estacoes) { if (e.cod) { if (cod.has(e.cod)) poe(`Abreviatura ${e.cod} repetida`, `${cod.get(e.cod).nome} e ${e.nome} têm a mesma abreviatura.`, { est: e }); else cod.set(e.cod, e); } if (!e.nome.trim()) poe('Estação sem nome', 'Uma estação não tem nome.', { est: e }); }
    const nomes = new Map(); for (const c of this.comboios) {
      const o = nomes.get(c.nome)?.find(o => this.comuns(o, c)); if (o) poe(`Número ${c.nome} repetido`, `Há dois comboios ${c.nome} nos mesmos dias.`, { com: c, t: c.par[0]?.t1 }); nomes.set(c.nome, [...(nomes.get(c.nome) ?? []), c]);
      if (c.par.length < 2) { poe(`${c.nome} sem percurso`, 'Tem horas em menos de duas estações.', { com: c }); continue; }
      for (let k = 1; k < c.par.length; k++) {
        const p = c.par[k - 1], q = c.par[k], t = this.trocos.get(`${p.e.id}|${q.e.id}`), s = q.t0 - p.t1; if (!t) { poe(`${c.nome} salta estações`, `${p.e.nome} e ${q.e.nome} não são vizinhas.`, { com: c, est: q.e, t: p.t1 }); break; }
        if (s <= 0) { poe(`${c.nome} não demora a andar`, `Entre ${p.e.nome} e ${q.e.nome} as horas não deixam tempo para a viagem.`, { com: c, est: q.e, t: p.t1 }); break; }
        const v = t.km / s * 3600; if (v > t.vmax * 1.02) { poe(`${c.nome} depressa demais`, `Entre ${p.e.nome} e ${q.e.nome} faz ${Math.round(v)} km/h de média e o limite é ${t.vmax}.`, { com: c, est: q.e, t: p.t1 }); break; }
        if (v > 400) { poe(`${c.nome} depressa demais`, `Entre ${p.e.nome} e ${q.e.nome} faz ${Math.round(v)} km/h de média.`, { com: c, est: q.e, t: p.t1 }); break; }
      }
      const semHora = c.par.filter(p => p.a === null && p.d === null).length; if (semHora) r.push({ tipo: 'dados', leve: true, titulo: `${c.nome} com horas estimadas`, texto: `${semHora === 1 ? 'Uma estação não tem' : `${semHora} estações não têm`} hora marcada; é calculada pela distância.`, com: c, t: c.par[0].t1 });
    }
    return r;
  },
  verMaterial() {
    const r = [], poe = (titulo, texto, o) => r.push({ tipo: 'material', titulo, texto, ...o }); if (!this.m.rots) return r;
    for (const c of this.m.comps ?? []) { const d = this.dadosComp(c.id); if (d.semMotor) poe(`${c.nome} não tem quem a puxe`, 'Só tem carruagens ou vagões.', {}); for (const v of (c.veics ?? []).map(i => this.veiculo(i))) if (v?.estado && v.estado !== 'Ao serviço' && this.rots.some(o => o.comp === c.id)) poe(`${this.nomeVeic(v)} não está ao serviço`, `Está «${v.estado.toLowerCase()}», mas a composição ${c.nome} tem comboios.`, {}); }
    const vistos = new Map(); for (const c of this.m.comps ?? []) for (const v of c.veics ?? []) { if (vistos.has(v)) { const a = vistos.get(v); if (this.rots.some(o => o.comp === a.id) && this.rots.some(o => o.comp === c.id)) poe(`${this.nomeVeic(this.veiculo(v) ?? {})} em duas composições`, `Está em ${a.nome} e em ${c.nome}, e as duas têm comboios.`, {}); } else vistos.set(v, c); }
    for (const rot of this.rots) { if (!rot.comp) continue; const d = this.dadosComp(rot.comp), nome = this.composicao(rot.comp)?.nome; if (!d.n) continue;
      for (const { com } of rot.itens) { const c = this.comboios.find(c => c.id === com); if (!c) continue; let foi = new Set();
        c.par.forEach((p, k) => { const q = c.par[k + 1], t = q && this.trocos.get(`${p.e.id}|${q.e.id}`); if (t) { if (d.eletrica && !t.cat && !foi.has('cat')) { foi.add('cat'); poe(`${c.nome} sem catenária`, `${nome} é elétrica e o troço ${p.e.nome} – ${q.e.nome} não está eletrificado.`, { com: c, est: p.e, t: p.t1 }); } const v = t.km / (q.t0 - p.t1) * 3600; if (d.vmax && v > d.vmax * 1.02 && !foi.has('v')) { foi.add('v'); poe(`${c.nome} depressa demais para ${nome}`, `Entre ${p.e.nome} e ${q.e.nome} faz ${Math.round(v)} km/h de média e a composição só dá ${d.vmax}.`, { com: c, est: p.e, t: p.t1 }); } }
          if ((p.a !== null || !k) && d.comp && !foi.has('c')) { const v = this.via(c, k), L = p.e.tr.find(o => o.nome === v)?.comp ?? (p.e.tr.length && p.e.tr.every(o => o.comp) ? Math.max(...p.e.tr.map(o => o.comp)) : null); if (L && d.comp > L) { foi.add('c'); poe(`${c.nome} não cabe em ${p.e.nome}`, `${nome} tem ${Math.round(d.comp)} m e a via ${v || 'mais comprida'} tem ${L} m.`, { com: c, est: p.e, t: p.t0 }); } } }); } }
    return r;
  },
  verRotacoes(lista) {
    const r = [], DN = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'], rs = lista === 'rots' ? this.rots : this.m.turs ?? [], juntos = new Map(); if (!this.m[lista]) return r;
    for (const rot of rs) { const inv = lista === 'rots' ? this.inversaoDe(rot) : 0, dias = [0, 1, 2, 3, 4, 5, 6].map(d => this.itensDoDia(rot, d)), poe = (dia, titulo, texto, o = {}) => { const ch = titulo + texto; if (juntos.has(ch)) { juntos.get(ch).dias.push(dia); return; } const v = { tipo: 'rotacao', titulo, texto, rot, lista, dias: [dia], ...o }; juntos.set(ch, v); r.push(v); };
      dias.forEach((l, d) => { l.slice(1).forEach((b, k) => { const a = l[k], n = i => i.c?.nome ?? (i.i.nome || TIPOS_ITEM[i.tipo]); if (b.t0 < a.t1) poe(d, `${rot.nome}: ${n(a)} e ${n(b)} ao mesmo tempo`, `O segundo começa às ${fmtHora(b.t0)}, antes de o primeiro acabar.`, { com: b.c, t: b.t0 }); else if (a.e1 && b.e0 && a.e1 !== b.e0) poe(d, `${rot.nome}: ${n(b)} parte de outra estação`, `Fica em ${a.e1.nome} às ${fmtHora(a.t1)} e o seguinte sai de ${b.e0.nome}.`, { com: b.c, t: b.t0 }); else if (a.c && b.c && a.c !== b.c && b.t0 - a.t1 < inv) poe(d, `${rot.nome}: pouco tempo antes do ${n(b)}`, `Tem ${Math.round((b.t0 - a.t1) / 60)} min em ${b.e0.nome} e precisa de ${Math.round(inv / 60)}.`, { com: b.c, t: b.t0 }); });
        if (lista === 'turs' && l.length) { const dur = l.at(-1).t1 - l[0].t0, max = (rot.max ?? 8) * 3600; if (dur > max) poe(d, `${rot.nome}: turno comprido`, `Dura ${(dur / 3600).toFixed(1).replace('.', ',')} h e o máximo é ${rot.max ?? 8} h.`); } });
      if (lista === 'rots') { const com = dias.map((l, d) => [l, d]).filter(([l]) => l.length); com.forEach(([l, d], i) => { const [m, dd] = com[(i + 1) % com.length], a = l.at(-1), b = m[0]; if (com.length > 1 || l.length) if (a.e1 && b.e0 && a.e1 !== b.e0) poe(d, `${rot.nome}: dorme noutra estação`, `Acaba em ${a.e1.nome} e o dia seguinte começa em ${b.e0.nome}.`, { t: a.t1 }); }); } }
    for (const v of r) if (v.dias?.length < 7) v.texto += ` (${[...new Set(v.dias)].sort().map(d => DN[d]).join(', ')})`;
    if (lista === 'rots') { const f = [...new Set([0, 1, 2, 3, 4, 5, 6].flatMap(d => this.semRotacao(d)))]; if (f.length) r.push({ tipo: 'rotacao', leve: true, titulo: f.length === 1 ? `${f[0].nome} sem composição` : `${f.length} comboios sem composição`, texto: f.slice(0, 12).map(c => c.nome).join(', ') + (f.length > 12 ? '…' : '') + '.', com: f[0] }); }
    return r;
  },
  verTransbordos() { return (this.m.transb ?? []).flatMap(t => this.ligacoes(t).filter(l => !l.ok || l.perdida).map(l => ({ tipo: 'transbordo', leve: !!l.ok, titulo: l.ok ? `Ligação apertada em ${this.porId.get(t.est)?.nome}` : `Ligação perdida em ${this.porId.get(t.est)?.nome}`, texto: l.ok ? `O ${l.a.nome} chega às ${fmtHora(l.p.t0)} e o ${l.perdida.b.nome} sai às ${fmtHora(l.perdida.q.d)}. Quem muda espera pelo ${l.ok.b.nome}, às ${fmtHora(l.ok.q.d)}.` : `O ${l.a.nome} chega às ${fmtHora(l.p.t0)} e já não há ${this.nomeRef(t.para)} a tempo.`, com: l.a, est: this.porId.get(t.est), t: l.p.t0 }))); },

  // ---- atraso simulado ----
  // atrasa um comboio e vê quem mais se atrasa. As ordens de passagem ficam as planeadas. Devolve Map comboio → { par:[{t0,t1}], fim }
  simulaAtraso(c0, k0, seg, { dia = 0, recupera = 5, esperaMin = 20, transbordos = true, espLig = 300 } = {}) {
    const cs = this.comboios.filter(c => c === c0 || this.anda(c, dia)), H = new Map(cs.map(c => [c, c.par.map(p => ({ t0: p.t0, t1: p.t1 }))])), R = [], sep = Math.max(30, this.def.sep), cruz = this.def.cruz;
    const ordem = new Map(); for (const c of cs) c.par.forEach((p, k) => { const q = c.par[k + 1], t = q && this.trocos.get(`${p.e.id}|${q.e.id}`); if (!t) return; const ch = t.sentido > 0 ? `${p.e.id}|${q.e.id}` : `${q.e.id}|${p.e.id}`, l = ordem.get(ch) ?? []; l.push({ c, k, de: p.t1, a: q.t0, s: t.sentido, v: t.vias }); ordem.set(ch, l); });
    for (const l of ordem.values()) { l.sort((a, b) => a.de - b.de); l.forEach((y, j) => { for (let i = Math.max(0, j - 6); i < j; i++) { const x = l[i]; if (x.s === y.s) { R.push(() => sobe(y.c, y.k, 't1', H.get(x.c)[x.k].t1 + Math.min(sep, y.de - x.de))); if (y.a >= x.a) R.push(() => sobe(y.c, y.k + 1, 't0', H.get(x.c)[x.k + 1].t0 + Math.min(sep, y.a - x.a))); } else if (x.v < 2 && y.de >= x.a) R.push(() => sobe(y.c, y.k, 't1', H.get(x.c)[x.k + 1].t0 + Math.min(cruz, y.de - x.a))); } }); }
    for (const r of this.rots) { const l = this.itensDoDia(r, dia).filter(i => i.c && H.has(i.c)), inv = this.inversaoDe(r); l.slice(1).forEach((b, i) => { const a = l[i]; if (a.c !== b.c) R.push(() => sobe(b.c, 0, 't1', H.get(a.c).at(-1).t0 + Math.min(inv, b.t0 - a.t1))); }); }
    if (transbordos) for (const t of this.m.transb ?? []) for (const { a, p, ok } of this.ligacoes(t, dia)) if (ok && H.has(a) && H.has(ok.b)) { const ka = a.par.indexOf(p), kb = ok.b.par.indexOf(ok.q), min = Math.min(t.min ?? this.def.transb, ok.q.d - p.t0); R.push(() => { const quer = H.get(a)[ka].t0 + min; if (quer <= ok.q.d + (t.espera ?? espLig)) sobe(ok.b, kb, 't1', quer); }); }
    let mexeu = false; const f = 1 - recupera / 100, sobe = (c, k, o, t) => { const h = H.get(c)[k]; if (t > h[o] + .5) { h[o] = t; mexeu = true; } };
    sobe(c0, k0, 't1', c0.par[k0].t1 + seg);
    for (let n = 0; n < 400; n++) { mexeu = false; for (const c of cs) { const h = H.get(c); h.forEach((o, k) => { const p = c.par[k]; if (k) sobe(c, k, 't0', h[k - 1].t1 + (p.t0 - c.par[k - 1].t1) * f); sobe(c, k, 't1', o.t0 + Math.min(p.t1 - p.t0, esperaMin)); }); } for (const r of R) r(); if (!mexeu) break; }
    const r = new Map(); for (const c of cs) { const h = H.get(c), max = h.reduce((m, o, k) => Math.max(m, o.t1 - c.par[k].t1, o.t0 - c.par[k].t0), 0); if (max >= 30) r.set(c, { par: h, max, fim: h.at(-1).t0 - c.par.at(-1).t0 }); } return r;
  },
  aplicaAtraso(sim) { this.edita(() => { for (const [c, o] of sim) { const k = this.comboios.find(x => x.id === c.id); k.par.forEach((p, i) => { const A = 30; if (p.a !== null) p.a = Math.round(o.par[i].t0 / A) * A; if (p.d !== null) p.d = Math.round(o.par[i].t1 / A) * A; if (p.a === null && k.par[i - 1] && o.par[i].t1 - o.par[i].t0 > 30) p.a = Math.round(o.par[i].t0 / A) * A; this.escreveHoras(p); }); this.mexido(k); } }, 'Guardar o dia com atrasos'); },

  // ---- números ----
  numeros(dia) {
    const cs = this.comboios.filter(c => this.anda(c, dia) && c.par.length > 1), km = soma(cs, c => this.km(c)), ev = cs.flatMap(c => [[c.par[0].t1, 1], [c.par.at(-1).t0, -1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); let n = 0, max = 0, quando = 0; for (const [t, v] of ev) { n += v; if (n > max) { max = n; quando = t; } }
    const grupos = new Map(); for (const c of cs) { const g = this.servico(c.serv)?.nome ?? 'Sem serviço', o = grupos.get(g) ?? { nome: g, n: 0, km: 0, s: 0 }; o.n++; o.km += this.km(c); o.s += c.par.at(-1).t0 - c.par[0].t1; grupos.set(g, o); }
    const tro = [...this.trocos].filter(([, t]) => t.sentido > 0).map(([ch, t]) => { const [a, b] = ch.split('|').map(i => this.porId.get(i)), l = cs.flatMap(c => c.par.slice(1).map((p, k) => [c.par[k], p]).filter(([p, q]) => (p.e === a && q.e === b) || (p.e === b && q.e === a)).map(([p, q]) => q.t0 - p.t1)); return { a, b, t, n: l.length, uso: soma(l) / Math.max(1, t.vias) / 72000 }; }).filter(o => o.n).sort((x, y) => y.uso - x.uso);
    const est = this.estacoes.map(e => ({ e, n: cs.filter(c => c.par.some(p => p.e === e && (p.a !== null || p === c.par[0]))).length })).filter(o => o.n).sort((a, b) => b.n - a.n);
    return { n: cs.length, km, vel: km / (soma(cs, c => c.par.at(-1).t0 - c.par[0].t1) / 3600 || 1), max, quando, grupos: [...grupos.values()], trocos: tro, est, comps: this.rots.filter(r => this.itensDoDia(r, dia).length).length };
  },
  ocupacaoEstacao(e, dia) { // quem está em cada via, para o desenho da ocupação
    return this.comboios.filter(c => this.anda(c, dia)).flatMap(c => c.par.map((p, k) => [p, k]).filter(([p]) => p.e === e).map(([p, k]) => { const s = this.rotacoesDe(c).flatMap(r => { const l = this.itensDoDia(r, typeof dia === 'number' ? dia : 0), i = l.findIndex(o => o.c === c); return k === c.par.length - 1 && l[i + 1]?.e0 === e ? [l[i + 1].t0] : []; })[0]; return { c, va: this.via(c, k, 'a'), vd: this.via(c, k, 'd'), t0: p.t0, t1: s ?? p.t1, passa: p.a === null && k > 0, manobras: p.manobras }; })).sort((a, b) => a.t0 - b.t0);
  },
  estatisticasRot(r) { const d = [0, 1, 2, 3, 4, 5, 6].map(d => this.itensDoDia(r, d)); return { km: d.map(l => soma(l, i => i.km)), h: d.map(l => l.length ? l.at(-1).t1 - l[0].t0 : 0), n: d.map(l => l.filter(i => i.c).length) }; },
});
