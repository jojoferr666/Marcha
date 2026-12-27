// Gráfico de marchas de um percurso. O tempo corre para a direita (ou para baixo) e as estações estão à escala dos quilómetros (ou a espaços iguais).
// T(t) é a posição ao longo do eixo do tempo, E(i) ao longo do eixo das estações; xy() troca-os quando o tempo corre para baixo.
class VistaGrafico {
  constructor(tela, { escolhe, desloca, conflito, hora, cria } = {}) {
    Object.assign(this, { tela, c: tela?.getContext('2d'), escolhe, desloca, conflito, aoMudarHora: hora, cria, P: null, per: null, com: null, dia: null, cor: {}, W: 0, H: 0, leva: null, op: {}, hora: null, sim: null, desenho: null });
    this.V = { t0: 5 * 3600, kx: .05, y0: 0, ky: 1 }; if (tela) this.gestos(); // kx: px por segundo, ky: px por km
  }
  get vert() { return !!this.op.vert; }
  get tit() { return this.op.titulo ? 30 : 0; }
  get ini() { return this.vert ? 124 + this.tit : this.W < 620 ? 92 : 172; }
  get cab() { return this.vert ? 56 : 46 + this.tit; }
  get compT() { return (this.vert ? this.H : this.W) - this.ini; }
  get compE() { return Math.max(60, (this.vert ? this.W : this.H) - this.cab - (this.vert ? 84 : 38) - (this.bandas?.at(-1) ?? 0)); }
  T(t) { return this.ini + (t - this.V.t0) * this.V.kx; }
  E(i, via) { return this.cab + 16 + this.pos[i] * this.V.ky + this.bandas[i] - this.V.y0 + (via && this.op.vias ? Math.max(0, this.per.est[i].tr.findIndex(o => o.nome === via)) * 9 : 0); }
  xy(t, e) { return this.vert ? [e, t] : [t, e]; }
  poe(P, per, com, dia, op = P.def.graf) {
    const chave = `${per?.chave}|${op.vert}|${op.igual}|${op.vias}`, outro = chave !== this.chave || !this.per || this.vazio; Object.assign(this, { P, per, com, dia, op, chave }); if (!per) { this.riscos = []; this.desenha(); return; }
    const total = per.km.at(-1) || 1, n = per.est.length; this.pos = per.km.map((k, i) => op.igual ? total * i / Math.max(1, n - 1) : k); let b = 0; this.bandas = per.est.map(e => { const a = b; if (op.vias) b += Math.max(0, e.tr.length - 1) * 9; return a; }); this.bandas.push(b);
    const vir = P.def.virada; this.riscos = P.comboios.filter(c => P.anda(c, dia) && !c.suprimido && !this.escondidos?.has(c.serv ?? '') && P.visivel('grafico', c)).map(k => { const des = k.par.length && k.par[0].t1 < vir ? DIA : 0; return { k, des, a: P.aspetoDe(k), tr: P.trajetos(k, per).map(t => t.map(q => ({ ...q, t0: q.t0 + des, t1: q.t1 + des, k: k.par.indexOf(q.p) }))) }; }).filter(o => o.tr.length && o.a.mostra); this.vazio = !this.riscos.length;
    this.ligas = op.ligacoes ? this.achaLigas() : []; if (outro) this.ajusta(); else { this.prende(); this.desenha(); }
  }
  achaLigas() { // a chegada de um comboio à partida do seguinte: a mesma composição, ou um transbordo
    const { P, per, dia } = this, r = new Map(), des = new Map(this.riscos.map(o => [o.k, o.des]));
    for (const rot of P.rots) for (const d of dia === null ? [0, 1, 2, 3, 4, 5, 6] : [dia]) { const l = P.itensDoDia(rot, d).filter(i => i.c); l.slice(1).forEach((b, j) => { const a = l[j]; if (a.c !== b.c && a.e1 === b.e0 && per.pos.has(a.e1.id) && des.has(a.c) && des.has(b.c)) r.set(`${a.c.i}|${b.c.i}`, { i: per.pos.get(a.e1.id), t0: a.t1 + des.get(a.c), t1: b.t0 + des.get(b.c), cor: P.composicao(rot.comp)?.cor ?? null, nome: P.composicao(rot.comp)?.nome ?? rot.nome }); }); }
    for (const t of P.m.transb ?? []) if (per.pos.has(t.est)) for (const l of P.ligacoes(t, dia)) if (l.ok && des.has(l.a) && des.has(l.ok.b)) r.set(`t${l.a.i}|${l.ok.b.i}`, { i: per.pos.get(t.est), t0: l.p.t0 + des.get(l.a), t1: l.ok.q.d + des.get(l.ok.b), transb: true }); return [...r.values()];
  }
  ajusta() { // mostra o percurso todo e a zona do dia onde há comboios, no máximo 6 horas
    if (!this.W || !this.per) return; const ts = this.riscos.flatMap(o => o.tr.flat()), V = this.V, { op } = this;
    V.ky = this.compE / (this.per.km.at(-1) || 1); V.y0 = 0; const a = op.de ?? (ts.length ? ts.reduce((m, q) => Math.min(m, q.t0), 1e9) : 6 * 3600), b = op.ate ?? (ts.length ? ts.reduce((m, q) => Math.max(m, q.t1), 0) : 12 * 3600), fixo = op.de !== null && op.ate !== null && op.de !== undefined && op.ate !== undefined, dur = fixo ? (b > a ? b - a : b + DIA - a) : Math.max(2700, Math.min(6 * 3600, b - a)) * 1.08;
    V.kx = (this.compT - 20) / dur; V.t0 = fixo ? a : Math.max(0, a - dur * .04); this.prende(); this.desenha();
  }
  prende() { // não deixa fugir do dia nem do percurso
    const V = this.V, larg = this.compT, total = this.per?.km.at(-1) || 1, vir = this.P?.def.virada ?? 0; if (larg <= 0) return;
    V.kx = Math.max(larg / (26 * 3600), Math.min(1.2, V.kx)); V.ky = Math.max(this.compE / total / 4, Math.min(Math.max(60, this.compE / total), V.ky));
    V.t0 = Math.max(vir - 600, Math.min(vir + 26 * 3600 - larg / V.kx, V.t0)); V.y0 = Math.max(0, Math.min(total * V.ky - this.compE, V.y0));
  }
  amplia(fx, fy, x = null, y = null) {
    if (!this.per) return; const V = this.V, a = x === null ? this.ini + this.compT / 2 : this.vert ? y : x, b = x === null ? this.cab + this.compE / 2 : this.vert ? x : y, t = V.t0 + (a - this.ini) / V.kx, k = (b - this.cab - 16 + V.y0) / V.ky; V.kx *= fx; V.ky *= fy; this.prende(); V.t0 = t - (a - this.ini) / V.kx; V.y0 = k * V.ky - (b - this.cab - 16); this.prende(); this.desenha();
  }
  mostraEntre(a, b) { const V = this.V, larg = this.compT; if (this.T(b) < this.ini + 30 || this.T(a) > this.ini + larg - 30) { V.t0 = (a + b) / 2 - larg / V.kx / 2; if ((b - a) * V.kx > larg) V.t0 = a - 30 / V.kx; this.prende(); } this.desenha(); }
  mostra(c) { const ts = this.per && c && this.riscos.find(o => o.k === c)?.tr.flat(); if (ts?.length) this.mostraEntre(ts[0].t0, ts.at(-1).t1); }

  // cor do comboio, sempre visível no fundo atual
  tom(c, k = this.P?.aspetoDe?.(c).cor ?? c.cor) { return this.legivel(k) ?? this.cor.l0; }
  legivel(k) {
    if (!k) return null; const n = [1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16)), luz = (.3 * n[0] + .59 * n[1] + .11 * n[2]) / 255, m = (q, f) => `rgb(${n.map(v => Math.round(v + (q - v) * f)).join(',')})`;
    return this.escuro && luz < .42 ? m(255, .55 - luz * .6) : !this.escuro && luz > .72 ? m(0, luz * .5) : k;
  }
  desenha() { if (!this.tela) return; cancelAnimationFrame(this.q); this.q = requestAnimationFrame(() => this.pinta()); }
  corta2(f) { const { c, W, H } = this, a = this.ini, b = this.cab; c.save(); c.beginPath(); if (f === 't') this.vert ? c.rect(0, a, W, H - a) : c.rect(a, 0, W - a, H); else if (f === 'e') this.vert ? c.rect(b, 0, W - b, H) : c.rect(0, b, W, H - b); else this.vert ? c.rect(b + 1, a, W - b, H - a) : c.rect(a, b + 1, W - a, H - b); c.clip(); }
  pinta() {
    const { c, W, H, cor, per, P, V, vert, op, ini, cab } = this, r = this.tela ? devicePixelRatio || 1 : 1; c.setTransform?.(r, 0, 0, r, 0, 0); c.globalAlpha = 1; c.setLineDash([]); c.fillStyle = cor.papel; c.fillRect(0, 0, W, H); if (!per || !W) return;
    const n = per.est.length, MT = vert ? H : W, ME = vert ? W : H, fundo = Math.min(ME, this.E(n - 1) + 16 + (this.bandas[n] - this.bandas[n - 1])), linha = (t0, e0, t1, e1) => { c.beginPath(); c.moveTo(...this.xy(t0, e0)); c.lineTo(...this.xy(t1, e1)); c.stroke(); }, ha = i => per.est[i].linhas.length > 1 || (per.est[i].vias ?? 0) > 1 || !i || i === n - 1, ve = i => per.est[i].estilo.mostra && P.visivel('grafico', per.est[i]);
    if (op.titulo) { c.font = `600 17px ${LETRA}`; c.fillStyle = cor.tinta; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(op.titulo, 12, 17); }
    // grelha do tempo: de quanto em quanto se escreve e se risca depende do zoom
    const passo = [60, 300, 600, 900, 1800, 3600].find(p => p >= op.linhas * 60 && p * V.kx >= 11) ?? 3600, texto = [300, 600, 900, 1800, 3600, 7200, 10800].find(p => p * V.kx >= (vert ? 24 : 46)) ?? 21600, fim = V.t0 + this.compT / V.kx;
    this.corta2('t');
    for (let t = Math.ceil(V.t0 / passo) * passo; t <= fim; t += passo) { const x = Math.round(this.T(t)) + .5; c.strokeStyle = t % 3600 ? cor.linha : cor.borda; c.lineWidth = 1; linha(x, t % 3600 ? cab : cab - 46 + (vert ? 24 : 0), x, fundo); }
    c.textBaseline = 'middle';
    for (let t = Math.ceil(V.t0 / texto) * texto; t <= fim; t += texto) {
      const x = this.T(t), h = ((t % DIA) + DIA) % DIA, cheia = h % 3600 === 0; c.font = cheia ? `600 ${vert ? 18 : 21}px ${LETRA}` : `500 13px ${LETRA}`; c.fillStyle = cheia ? cor.tinta : cor.tinta2;
      if (vert) { c.textAlign = 'right'; c.fillText(cheia ? String(h / 3600) : String(h % 3600 / 60).padStart(2, '0'), cab - 8, x + (cheia ? 11 : 0)); } else { c.textAlign = cheia ? 'left' : 'center'; c.fillText(cheia ? String(h / 3600) : String(h % 3600 / 60).padStart(2, '0'), cheia ? x + 7 : x, this.tit + (cheia ? 24 : 30)); }
    }
    c.restore();
    // estações
    this.corta2('e');
    const leva = new Set(), postos = [], junto = i => Math.min(i ? this.E(i) - this.E(i - 1) : 99, i < n - 1 ? this.E(i + 1) - this.E(i) : 99) < 8, apagada = i => !leva.has(i) && junto(i); // os nomes mais importantes primeiro; numa rede densa, as estações sem nome ficam mais leves
    for (const i of per.est.map((_, i) => i).filter(ve).sort((a, b) => ha(b) - ha(a))) { const y = this.E(i); if (y < cab - 2 || y > ME + 8 || postos.some(o => Math.abs(o - y) < (vert ? 18 : 14))) continue; postos.push(y); leva.add(i); }
    per.est.forEach((e, i) => { const y = Math.round(this.E(i)) + .5; if (y < cab - 80 || y > ME + 2 || !ve(i)) return; const s = e.estilo; c.strokeStyle = s.cor ? this.legivel(s.cor) : ha(i) && !apagada(i) ? cor.borda : cor.linha; c.lineWidth = s.esp ?? (apagada(i) ? .5 : 1); c.setLineDash(TRACOS[s.traco][1]); linha(ini, y, MT, y); c.lineWidth = 1; if (op.vias) for (let v = 1; v < e.tr.length; v++) linha(ini, y + v * 9, MT, y + v * 9); c.setLineDash([]); });
    c.fillStyle = cor.papel; vert ? c.fillRect(cab, this.tit, W, ini - this.tit) : c.fillRect(0, cab, ini, H - cab); c.strokeStyle = cor.tinta; c.lineWidth = 2; const xv = ini - 14; linha(xv, Math.max(cab, this.E(0)), xv, Math.min(ME, this.E(n - 1) + this.bandas[n] - this.bandas[n - 1]));
    for (const i of per.est.map((_, i) => i).filter(ve).sort((a, b) => leva.has(a) - leva.has(b))) {
      const e = per.est[i], y = this.E(i); if (y < cab - 2 || y > ME + 8) continue; c.strokeStyle = cor.tinta; c.lineWidth = 2;
      if (ha(i) && !apagada(i)) { c.beginPath(); c.arc(...this.xy(xv, y), 4.5, 0, 7); c.fillStyle = cor.papel; c.fill(); c.stroke(); } else { c.lineWidth = apagada(i) ? .8 : 2; linha(xv - 4, y, xv + 4, y); }
      if (!leva.has(i)) continue; c.font = `${ha(i) ? 600 : 500} 13px ${LETRA}`; c.fillStyle = ha(i) ? cor.tinta : cor.tinta2; const km = op.km && (vert || ini > 100) ? this.numero(per.km[i]) : '';
      if (vert) { c.save(); c.translate(y, xv - 10); c.rotate(-Math.PI / 3.2); c.textAlign = 'left'; const lk = km ? c.measureText(km).width + 8 : 0; c.fillText(this.corta(e.nome, 104 - lk), 0, 0); if (km) { const lg = c.measureText(this.corta(e.nome, 104 - lk)).width; c.fillStyle = cor.tinta2; c.fillText(km, lg + 7, 0); } c.restore(); }
      else { const lk = km ? c.measureText(km).width + 10 : 0; c.textAlign = 'left'; c.fillText(this.corta(e.nome, xv - 22 - lk), 12, y + .5); if (km) { c.textAlign = 'right'; c.fillStyle = cor.tinta2; c.fillText(km, xv - 10, y + .5); } if (op.vias && e.tr.length > 1) { c.font = `500 9px ${LETRA}`; c.textAlign = 'left'; c.fillStyle = cor.tinta2; e.tr.forEach((t, v) => c.fillText(t.nome, xv + 6, y + v * 9)); } }
    }
    c.restore(); c.strokeStyle = cor.tinta; c.lineWidth = 1; vert ? linha(0, cab + .5, H, cab + .5) : linha(0, cab + .5, W, cab + .5);

    this.corta2(''); c.lineJoin = 'round'; this.marcas = []; const ditas = [], desl = this.leva?.seg ?? 0, vir = P.def.virada;
    // zonas de conflito por baixo dos comboios
    const conf = this.semConflitos ? [] : P.conflitos.filter(f => P.anda(f.x.c, this.dia) && P.anda(f.y.c, this.dia) && per.pos.has(f.e0.id) && per.pos.has(f.e1.id) && Math.abs(per.pos.get(f.e0.id) - per.pos.get(f.e1.id)) <= 1).map(f => { const s = f.de < vir ? DIA : 0; return { f, de: f.de + s, a: f.a + s }; });
    const ret = (t0, e0, t1, e1) => vert ? c.fillRect(e0, t0, e1 - e0, t1 - t0) : c.fillRect(t0, e0, t1 - t0, e1 - e0);
    for (const { f, de, a } of conf) if (f.e0 !== f.e1) { const [y0, y1] = [f.e0, f.e1].map(e => this.E(per.pos.get(e.id))).sort((a, b) => a - b), x0 = this.T(de), x1 = Math.max(x0 + 3, this.T(a)); c.globalAlpha = .16; c.fillStyle = cor.vermelho; ret(x0, y0, x1, y1); c.globalAlpha = 1; }
    // o que o comboio escolhido ocupa, cantão a cantão, e com quem se cruza nas estações
    if (op.cantoes && this.com) for (const o of this.riscos.filter(o => o.k === this.com)) for (const t of o.tr) t.forEach((q, j) => {
      const u = t[j - 1]; if (u) { const n = Math.max(1, P.trocos.get(`${u.p.e.id}|${q.p.e.id}`)?.sec ?? 1), dt = (q.t0 - u.t1) / n, y0 = this.E(u.i), dy = (this.E(q.i) - y0) / n; c.fillStyle = this.tom(o.k, o.a.cor); c.globalAlpha = .14; for (let s = 0; s < n; s++) { const [a, b] = [y0 + dy * s, y0 + dy * (s + 1)].sort((x, y) => x - y); ret(this.T(u.t1 + dt * s), a, this.T(u.t1 + dt * (s + 1)), b); } c.globalAlpha = 1; }
      const com = encontros(o.k, q.k).map(x => x.nome); if (com.length) { const [x, y] = this.xy(this.T((q.t0 + q.t1) / 2), this.E(q.i)); c.strokeStyle = cor.tinta; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 11, 0, 7); c.stroke(); c.font = `600 12px ${LETRA}`; c.textAlign = 'left'; c.fillStyle = cor.tinta; c.fillText(com.join(', '), x + 15, y - 9); }
    });
    // a mesma composição de um comboio para o outro: uma linha por baixo da estação
    for (const l of this.ligas) { const y = this.E(l.i), x0 = this.T(l.t0), x1 = this.T(l.t1), d = l.transb ? -6 : 7; if (x1 < ini || x0 > MT) continue; c.strokeStyle = l.transb ? cor.tinta2 : l.cor ? this.legivel(l.cor) : cor.tinta2; c.lineWidth = l.transb ? 1 : 2; c.setLineDash(l.transb ? [2, 3] : []); c.beginPath(); c.moveTo(...this.xy(x0, y)); c.lineTo(...this.xy(x0 + Math.min(4, (x1 - x0) / 2), y + d)); c.lineTo(...this.xy(x1 - Math.min(4, (x1 - x0) / 2), y + d)); c.lineTo(...this.xy(x1, y)); c.stroke(); c.setLineDash([]); if (!l.transb && !vert && x1 - x0 > 60) { c.font = `500 11px ${LETRA}`; c.textAlign = 'center'; c.fillStyle = cor.tinta2; c.fillText(this.corta(l.nome, x1 - x0 - 12), (Math.max(x0, ini) + Math.min(x1, MT)) / 2, y + 15); } }
    // quando se arrasta uma partida (k0 > 0), o comboio fica mais tempo nessa estação e só o resto da viagem anda
    const risca = (t, seg, k0) => { c.beginPath(); t.forEach((q, j) => { const x0 = this.T(q.t0 + (q.k > k0 || !k0 ? seg : 0)); c[j ? 'lineTo' : 'moveTo'](...this.xy(x0, this.E(q.i, q.p.va || q.p.vd))); c.lineTo(...this.xy(this.T(q.t1 + (q.k >= k0 ? seg : 0)), this.E(q.i, q.p.vd || q.p.va))); }); };
    for (const { k, tr, a } of [...this.riscos].sort((a, b) => (a.k === this.com) - (b.k === this.com))) {
      const sel = k === this.com, esp = a.esp ?? 1.8, cs = this.tom(k, a.cor), tc = TRACOS[a.traco][1].map(v => v * Math.max(1, esp / 2)); c.strokeStyle = cs; c.lineWidth = sel ? esp + 1.6 : esp; c.globalAlpha = (this.com && !sel) || this.sim ? .6 : 1;
      for (const t of tr) {
        if (sel && this.leva) { c.setLineDash([5, 4]); c.lineWidth = 1.6; risca(t, 0, 0); c.stroke(); c.lineWidth = esp + 1.6; }
        c.setLineDash(tc); risca(t, sel ? desl : 0, sel && this.leva ? this.leva.k : 0); c.stroke(); c.setLineDash([]); this.etiqueta(k, t, sel ? desl : 0, sel, a);
        if (op.foraPercurso && !sel) { const u = t.at(-1), seg = k.par[u.k + 1]; if (seg) { const y = this.E(u.i), x = this.T(u.t1); if (x > ini && x < MT - 20 && !vert) { c.font = `500 11px ${LETRA}`; c.textAlign = 'left'; c.fillStyle = cs; const s = '› ' + k.par.at(-1).e.nome, b = [x + 2, y + (u.i === 0 ? -7 : 9), c.measureText(s).width + 6]; if (!ditas.some(o => Math.abs(o[1] - b[1]) < 11 && b[0] < o[0] + o[2] && o[0] < b[0] + b[2])) { ditas.push(b); c.fillText(s, x + 4, b[1]); } } } }
      }
    }
    c.globalAlpha = 1;
    if (this.sim) for (const { k, des } of this.riscos) { const s = this.sim.get(k.i); if (!s) continue; const tr = P.trajetos(k, per); c.strokeStyle = cor.vermelho; c.lineWidth = 2.2; c.setLineDash([7, 3]); for (const t of tr) { c.beginPath(); t.forEach((q, j) => { const h = s.par[k.par.indexOf(q.p)]; c[j ? 'lineTo' : 'moveTo'](...this.xy(this.T(h.t0 + des), this.E(q.i))); c.lineTo(...this.xy(this.T(h.t1 + des), this.E(q.i))); }); c.stroke(); } c.setLineDash([]); }
    if (this.com && !this.leva && this.tela) for (const o of this.riscos.filter(o => o.k === this.com)) for (const q of o.tr.flat()) { const [x, y] = this.xy(this.T(q.t1), this.E(q.i, q.p.vd || q.p.va)); if (q.p.d !== null && (q.p.a !== null || !q.k)) { c.fillStyle = cor.papel; c.strokeStyle = cor.tinta; c.lineWidth = 2; c.fillRect(x - 4, y - 4, 8, 8); c.strokeRect(x - 4, y - 4, 8, 8); this.marcas.push({ x, y, k: q.k }); } }
    this.losangos = conf.map(({ f, de, a }) => { const i = per.pos.get(f.e0.id), j = per.pos.get(f.e1.id), [x, y] = this.xy(this.T((de + a) / 2), (this.E(i) + this.E(j)) / 2); c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillStyle = cor.vermelho; c.fillRect(-7, -7, 14, 14); c.strokeStyle = cor.papel; c.lineWidth = 2; c.strokeRect(-7, -7, 14, 14); c.rotate(-Math.PI / 4); c.beginPath(); c.moveTo(-3, -3); c.lineTo(3, 3); c.moveTo(3, -3); c.lineTo(-3, 3); c.stroke(); c.restore(); return { f, x, y }; });
    if (this.leva && this.leva.seg !== 0) { const p = this.com.par[this.leva.k], i = per.pos.get(p.e.id), m = desl / 60, s = this.riscos.find(o => o.k === this.com)?.des ?? 0; this.balao(`${m > 0 ? '+' : '−'}${this.numero(Math.abs(m))} min · ${fmtHora(p.t1 + desl)}`, ...this.xy(this.T(p.t1 + s + desl), this.E(i ?? 0))); }
    if (this.desenho) { const pts = [...this.desenho.pts, ...(this.desenho.rato ? [this.desenho.rato] : [])]; c.strokeStyle = cor.l0; c.lineWidth = 2.6; c.setLineDash([6, 4]); c.beginPath(); pts.forEach((q, j) => c[j ? 'lineTo' : 'moveTo'](...this.xy(this.T(q.t), this.E(q.i)))); c.stroke(); c.setLineDash([]); for (const q of this.desenho.pts) { c.beginPath(); c.arc(...this.xy(this.T(q.t), this.E(q.i)), 4.5, 0, 7); c.fillStyle = cor.l0; c.fill(); } const u = pts.at(-1); if (u) this.balao(`${per.est[u.i].nome} · ${fmtHora(u.t)}`, ...this.xy(this.T(u.t), this.E(u.i))); }
    c.restore();
    if (this.hora !== null && this.tela) { const x = this.T(this.hora < vir ? this.hora + DIA : this.hora); if (x >= ini - 1 && x <= MT) { c.strokeStyle = cor.tinta; c.lineWidth = 1.5; linha(x, cab - 20, x, fundo); c.fillStyle = '#191C16'; const t = fmtHora(this.hora - this.hora % 60); c.font = `600 13px ${LETRA}`; const [px, py] = this.xy(x, cab - (vert ? 0 : 12)); c.beginPath(); c.roundRect(vert ? 3 : px - 21, vert ? py - 10 : py - 10, 42, 20, 4); c.fill(); c.fillStyle = '#F4C20D'; c.textAlign = 'center'; c.fillText(t, vert ? 24 : px, py + 1); } }
  }
  balao(t, x, y) { const { c, cor, W } = this; c.font = `600 14px ${LETRA}`; const lg = c.measureText(t).width + 16, bx = Math.max((this.vert ? this.cab : this.ini) + 4, Math.min(W - lg - 4, x - lg / 2)), by = Math.max((this.vert ? this.ini : this.cab) + 6, y - 36); c.fillStyle = cor.tinta; c.fillRect(bx, by, lg, 25); c.fillStyle = cor.papel; c.textAlign = 'left'; c.fillText(t, bx + 8, by + 13); }
  numero(n) { return n.toLocaleString('pt-PT', { maximumFractionDigits: 1 }); }
  corta(t, lg) { const { c } = this; if (c.measureText(t).width <= lg) return t; while (t.length > 1 && c.measureText(t + '…').width > lg) t = t.slice(0, -1); return t.trim() + '…'; }
  // número do comboio ao longo da linha: a meio do troço mais comprido que se vê, ou no primeiro
  etiqueta(k, t, seg, sel, a) {
    const onde = a.num || this.op.numeros; if (onde === 'nenhum' && !sel) return; const { c, W, H } = this, [x0m, y0m] = this.vert ? [this.cab, this.ini] : [this.ini, this.cab]; c.font = `600 ${sel ? 14 : 12.5}px ${LETRA}`; const lg = c.measureText(k.nome).width + 8, l = [];
    for (let j = 1; j < t.length; j++) { const [x0, y0] = this.xy(this.T(t[j - 1].t1 + seg), this.E(t[j - 1].i)), [x1, y1] = this.xy(this.T(t[j].t0 + seg), this.E(t[j].i)), d = Math.hypot(x1 - x0, y1 - y0), mx = (x0 + x1) / 2, my = (y0 + y1) / 2; if (d >= lg && mx > x0m + 10 && mx < W - 10 && my > y0m + 8 && my < H - 8) l.push({ d, mx, my, ang: Math.atan2(y1 - y0, x1 - x0) }); }
    if (!l.length) return; for (const m of onde === 'inicio' ? [l[0]] : onde === 'pontas' ? [l[0], ...(l.length > 1 ? [l.at(-1)] : [])] : onde === 'todos' ? l : [l.reduce((m, o) => o.d > m.d ? o : m)]) { c.save(); c.translate(m.mx, m.my); c.rotate(Math.abs(m.ang) > Math.PI / 2 ? m.ang + Math.PI : m.ang); c.textAlign = 'center'; c.textBaseline = 'bottom'; c.lineWidth = 4; c.strokeStyle = this.cor.papel; c.strokeText(k.nome, 0, -3); c.fillStyle = this.tom(k, a.cor); c.fillText(k.nome, 0, -3); c.restore(); c.textBaseline = 'middle'; }
  }
  tamanho(W, H) { const novo = !this.W, r = devicePixelRatio || 1; this.W = W; this.H = H; if (this.tela) { this.tela.width = W * r; this.tela.height = H * r; } if (!W) return; if (novo) this.ajusta(); else { this.prende(); this.tela && this.pinta(); } }

  acha(x, y, raio) { // comboio mais perto de um ponto
    let m = { d: raio }; const d2 = ([x0, y0], [x1, y1]) => { const dx = x1 - x0, dy = y1 - y0, u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - x0 - u * dx, y - y0 - u * dy); };
    for (const { k, tr } of this.riscos ?? []) for (const t of tr) t.forEach((q, j) => { const a = t[j - 1], e0 = this.E(q.i, q.p.va || q.p.vd), p = this.xy(this.T(q.t0), e0), d = Math.min(d2(p, this.xy(this.T(q.t1), this.E(q.i, q.p.vd || q.p.va))), a ? d2(this.xy(this.T(a.t1), this.E(a.i, a.p.vd || a.p.va)), p) : 1e9) - (k === this.com ? 2 : 0); if (d < m.d) m = { d, k }; });
    return m.k ?? null;
  }
  ponto(x, y) { const a = this.vert ? y : x, b = this.vert ? x : y, g = this.V.kx > .5 ? 30 : 60, i = this.per.est.reduce((m, _, j) => { const d = Math.abs(this.E(j) - b); return d < m.d ? { d, j } : m; }, { d: 1e9 }).j; return { i, t: Math.round((this.V.t0 + (a - this.ini) / this.V.kx) / g) * g }; } // estação e hora de um ponto do ecrã
  comecaDesenho() { this.desenho = { pts: [], rato: null }; this.tela.style.cursor = 'crosshair'; this.desenha(); }
  acabaDesenho(cria = true) { const d = this.desenho; this.desenho = null; this.tela.style.cursor = ''; this.desenha(); if (cria && d) this.cria?.(d.pts); }
  gestos() {
    const { tela } = this, dedos = new Map(); let andou = 0, alvo = null, relogio = false;
    const naHora = e => { const a = this.vert ? e.offsetX : e.offsetY, b = this.vert ? e.offsetY : e.offsetX; return this.aoMudarHora && a < this.cab && a > this.cab - 46 && b > this.ini; }, poeHora = e => { const t = this.V.t0 + ((this.vert ? e.offsetY : e.offsetX) - this.ini) / this.V.kx; this.aoMudarHora(((Math.round(t / 60) * 60) % DIA + DIA) % DIA); };
    tela.addEventListener('wheel', e => { e.preventDefault(); const d = e.deltaMode ? 16 : 1; if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) { this.V.t0 += (e.deltaX || e.deltaY) * d / this.V.kx; this.prende(); this.desenha(); } else { const f = Math.exp(-e.deltaY * d * (e.ctrlKey ? .01 : .0018)); this.amplia(e.altKey ? 1 : f, e.altKey || e.ctrlKey ? f : 1, e.offsetX, e.offsetY); } }, { passive: false });
    tela.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return; if (this.desenho) { if (e.key === 'Enter') this.acabaDesenho(); else if (e.key === 'Escape') this.acabaDesenho(false); else if (e.key === 'Backspace') { this.desenho.pts.pop(); this.desenha(); } else return; return e.preventDefault(); }
      const s = (this.vert ? { ArrowUp: -1, ArrowDown: 1 } : { ArrowLeft: -1, ArrowRight: 1 })[e.key], v = (this.vert ? { ArrowLeft: -60, ArrowRight: 60 } : { ArrowUp: -60, ArrowDown: 60 })[e.key];
      if (s && this.com && !this.preso && !this.soVer) this.desloca(this.com, s * (e.shiftKey ? 600 : 60), 0); else if (s) this.V.t0 += s * 60 / this.V.kx; else if (v) this.V.y0 += v; else if (e.key === '+' || e.key === '=') this.amplia(1.3, 1); else if (e.key === '-') this.amplia(1 / 1.3, 1); else return; e.preventDefault(); this.prende(); this.desenha();
    });
    tela.addEventListener('pointerdown', e => {
      if (!this.per) return; tela.setPointerCapture(e.pointerId); if (naHora(e) && !dedos.size) { relogio = true; return poeHora(e); } dedos.set(e.pointerId, [e.offsetX, e.offsetY]); if (dedos.size > 1) { alvo = this.leva = null; return; } andou = 0; if (this.desenho) return;
      const x = e.offsetX, y = e.offsetY, toque = e.pointerType === 'touch', marca = this.com && this.marcas?.find(m => Math.hypot(m.x - x, m.y - y) < (toque ? 20 : 9)), k = this.acha(x, y, toque ? 18 : 7);
      // com o dedo só se arrasta o comboio já escolhido, para não o mexer sem querer ao deslocar o gráfico
      alvo = this.losangos?.some(o => Math.hypot(o.x - x, o.y - y) < 12) ? null : marca ? { c: this.com, k: marca.k, x: this.vert ? y : x } : k && (!toque || k === this.com) ? { c: k, k: 0, x: this.vert ? y : x } : null;
    });
    tela.addEventListener('pointermove', e => {
      if (relogio) return poeHora(e); const a = dedos.get(e.pointerId); if (this.desenho && this.per && !a) { this.desenho.rato = this.ponto(e.offsetX, e.offsetY); return this.desenha(); }
      if (!a) { if (e.pointerType === 'mouse' && this.per) tela.style.cursor = naHora(e) || this.marcas?.some(m => Math.hypot(m.x - e.offsetX, m.y - e.offsetY) < 9) ? (this.vert ? 'ns-resize' : 'ew-resize') : this.acha(e.offsetX, e.offsetY, 7) ? 'pointer' : 'grab'; return; }
      const b = [e.offsetX, e.offsetY], outro = [...dedos].find(([id]) => id !== e.pointerId)?.[1]; andou += Math.hypot(b[0] - a[0], b[1] - a[1]); dedos.set(e.pointerId, b);
      if (alvo && andou > 4 && (this.soVer || this.preso)) alvo = null; // bloqueado: arrastar move só o gráfico
      if (alvo && andou > 4) { if (this.com !== alvo.c) this.com = alvo.c; const g = this.V.kx > .5 ? 30 : 60; this.leva = { k: alvo.k, seg: Math.round((b[this.vert ? 1 : 0] - alvo.x) / this.V.kx / g) * g }; return this.desenha(); }
      if (alvo) return; const q = outro ? .5 : 1, dt = this.vert ? 1 : 0; this.V.t0 -= (b[dt] - a[dt]) * q / this.V.kx; this.V.y0 -= (b[1 - dt] - a[1 - dt]) * q; this.prende();
      if (outro) { const f = (i, m) => { const d0 = Math.abs(a[i] - outro[i]), d1 = Math.abs(b[i] - outro[i]); return d0 < m ? 1 : Math.max(.5, Math.min(2, d1 / d0)); }; this.amplia(f(dt, 40), f(1 - dt, 40), (b[0] + outro[0]) / 2, (b[1] + outro[1]) / 2); } else this.desenha();
    });
    const larga = () => { const l = this.leva; this.leva = null; return l; };
    tela.addEventListener('pointercancel', e => { relogio = false; dedos.delete(e.pointerId); alvo = null; larga(); this.desenha(); });
    tela.addEventListener('dblclick', () => { if (this.desenho) this.acabaDesenho(); });
    tela.addEventListener('pointerup', e => {
      if (relogio) { relogio = false; return; } if (!dedos.delete(e.pointerId)) return; const l = larga(), a = alvo; alvo = null; if (l) return l.seg ? this.desloca(a.c, l.seg, l.k) : this.escolhe(a.c); if (andou > 6 || dedos.size) return;
      if (this.desenho) { const p = this.ponto(e.offsetX, e.offsetY), u = this.desenho.pts.at(-1); if (!u || p.i !== u.i || p.t !== u.t) { if (u && p.t < u.t) return this.avisa?.('A hora seguinte tem de ser mais tarde.'); this.desenho.pts.push(p); } return this.desenha(); }
      const f = this.losangos?.find(o => Math.hypot(o.x - e.offsetX, o.y - e.offsetY) < (e.pointerType === 'touch' ? 20 : 12))?.f; if (f) return this.conflito(f); this.escolhe(this.acha(e.offsetX, e.offsetY, e.pointerType === 'touch' ? 20 : 8));
    });
  }
}
