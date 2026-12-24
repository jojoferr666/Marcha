// Corre passos.json no motor e devolve um resumo em texto. Passos.kt faz o mesmo em Kotlin: os dois resumos têm de ser iguais.
function resumoProjeto(P) {
  const n = v => v === null ? '-' : String(Math.round(v * 1000) / 1000), l = [];
  for (const e of P.estacoes) l.push(`E ${e.id} ${e.nome} ${e.linhas.map(k => `${k}:${n(e.km[k])}`).join(',')} ${e.pos.map(n).join(';')} ${e.vias ?? '-'}`);
  for (const k of P.linhas) l.push(`L ${k.id} ${k.est.map(e => e.id).join(' ')} vias ${k.est.slice(1).map((e, i) => P.trocos.get(`${k.est[i].id}|${e.id}`).vias).join('')}`);
  for (const p of P.percursos) l.push(`P ${p.chave} ${p.est.map(e => e.id).join(' ')} ${n(p.km.at(-1))}`);
  for (const c of P.comboios) l.push(`C ${c.nome} ${c.dias} ${c.cor ?? '-'} ${c.nota} ${c.par.map(p => `${p.e.id}/${n(p.a)}/${n(p.d)}/${n(p.t0)}/${n(p.t1)}`).join(' ')}`);
  for (const f of P.conflitos) l.push(`X ${f.tipo} ${f.x.c.nome} ${f.y.c.nome} ${f.e0.id} ${f.e1.id} ${n(f.de)} ${n(f.a)} | ${textoConflito(f).titulo} | ${P.solucoes(f).map(s => `${s.c.nome} ${s.k} ${s.seg} ${s.sobram}`).join(', ')}`);
  return l.join('\n');
}
function correPassos(passos, texto = null) {
  let P = texto ? new Projeto(texto, 't') : null; const l = [], E = n => P.estacoes.find(e => e.nome === n), C = n => P.comboios.find(c => c.nome === n), D = k => P.linhas.find(x => x.id === k);
  const F = {
    novo: () => { P = Projeto.novo('t'); }, acrescenta: (o, it) => P.acrescenta(o && E(o), it.map(([nome, km, vias]) => ({ nome, km, vias }))), intercala: (...a) => P.intercala(...a), estacao: (n, nome, vias) => P.mudaEstacao(E(n), { nome, vias }), km: (n, k, v) => P.mudaKm(E(n), k, v), troco: (k, i, v) => P.mudaTroco(k, i, v),
    cria: o => P.cria({ ...o, est: P.caminho(o.pontos.map(E)), param: o.param ? new Set(o.param.map(n => E(n).id)) : null }), repete: (n, c, f, p) => P.repete(C(n), c, f, p), desloca: (n, s, k, so) => P.desloca(C(n), s, k, so), hora: (n, k, f, h, s) => P.mudaHora(C(n), k, f, h, s),
    percurso: p => P.novoPercurso(p.map(E)), resolve: (i, j) => P.resolve(P.solucoes(P.conflitos[i])[j]), comboio: (n, nome, dias, cor, nota) => P.mudaComboio(C(n), { nome, dias, cor, nota }), apagaEstacao: n => P.apagaEstacao(E(n)), apagaComboio: n => P.apagaComboio(C(n)), apagaLinha: k => P.apagaLinha(D(k)), posicao: (n, x, y) => P.mudaPosicao(E(n), x, y),
    desfaz: () => P.volta(P.desfaz, P.refaz), refaz: () => P.volta(P.refaz, P.desfaz), guardaEAbre: () => { P = new Projeto(P.texto, 't'); },
  };
  for (const [op, ...a] of passos) { try { F[op](...a); l.push(`## ${op}`); } catch (e) { l.push(`## ${op}: ${e.message}`); } l.push(resumoProjeto(P)); }
  return { resumo: l.join('\n'), texto: P.texto };
}
