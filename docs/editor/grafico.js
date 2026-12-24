// Gráfico de marchas de um percurso: o tempo corre para a direita, as estações estão à escala dos quilómetros.
class VistaGrafico {
  constructor(tela, { escolhe, desloca, conflito }) {
    Object.assign(this, { tela, c: tela.getContext('2d'), escolhe, desloca, conflito, P: null, per: null, com: null, dia: null, cor: {}, W: 0, H: 0, topo: 46, leva: null });
    this.V = { t0: 5 * 3600, kx: .05, y0: 0, ky: 1 }; this.gestos(); // kx: px por segundo, ky: px por km
  }
  get esq() { return this.W < 620 ? 92 : 172; }
  X(t) { return this.esq + (t - this.V.t0) * this.V.kx; }
  Y(i) { return this.topo + 16 + this.per.km[i] * this.V.ky - this.V.y0; }
  poe(P, per, com, dia) { const outro = per?.chave !== this.per?.chave || !this.per || this.vazio; Object.assign(this, { P, per, com, dia });
    this.riscos = per ? P.comboios.filter(c => dia === null || c.dias[dia] === '1').map(k => ({ k, tr: P.trajetos(k, per).map(t => t.map(q => ({ ...q, k: k.par.indexOf(q.p) }))) })).filter(o => o.tr.length) : []; this.vazio = !this.riscos.length; if (outro && per) this.ajusta(); else { this.prende(); this.desenha(); } }
  get alto() { return Math.max(60, this.H - this.topo - 38); }
  ajusta() { // mostra o percurso todo e a zona do dia onde há comboios, no máximo 6 horas
    if (!this.W || !this.per) return; const ts = this.riscos.flatMap(o => o.tr.flat()), V = this.V, larg = this.W - this.esq - 20;
    V.ky = this.alto / (this.per.km.at(-1) || 1); V.y0 = 0; const a = ts.length ? ts.reduce((m, q) => Math.min(m, q.t0), 1e9) : 6 * 3600, b = ts.length ? ts.reduce((m, q) => Math.max(m, q.t1), 0) : 12 * 3600, dur = Math.max(2700, Math.min(6 * 3600, b - a)) * 1.08;
    V.kx = larg / dur; V.t0 = Math.max(0, a - dur * .04); this.prende(); this.desenha();
  }
  prende() { // não deixa fugir do dia nem do percurso
    const V = this.V, larg = this.W - this.esq, total = (this.per?.km.at(-1) ?? 1) || 1; if (larg <= 0) return;
    V.kx = Math.max(larg / (26 * 3600), Math.min(1.2, V.kx)); V.ky = Math.max(this.alto / total, Math.min(Math.max(60, this.alto / total), V.ky));
    V.t0 = Math.max(-600, Math.min(26 * 3600 - larg / V.kx, V.t0)); V.y0 = Math.max(0, Math.min(total * V.ky - this.alto, V.y0));
  }
  amplia(fx, fy, x = this.esq + (this.W - this.esq) / 2, y = this.topo + this.alto / 2) {
    if (!this.per) return; const V = this.V, t = V.t0 + (x - this.esq) / V.kx, k = (y - this.topo - 16 + V.y0) / V.ky; V.kx *= fx; V.ky *= fy; const kx = V.kx; this.prende(); V.t0 = t - (x - this.esq) / V.kx; V.y0 = k * V.ky - (y - this.topo - 16); this.prende(); this.desenha();
  }
  mostra(c) { if (!this.per || !c) return; const ts = this.riscos.find(o => o.k === c)?.tr.flat(); if (!ts?.length) return; const V = this.V, larg = this.W - this.esq, a = ts[0].t0, b = ts.at(-1).t1; if (this.X(b) < this.esq + 30 || this.X(a) > this.W - 30) { V.t0 = (a + b) / 2 - larg / V.kx / 2; if ((b - a) * V.kx > larg) V.t0 = a - 30 / V.kx; this.prende(); } this.desenha(); }

  // cor do comboio, sempre visível no fundo atual
  tom(c) {
    const k = c.cor; if (!k) return this.cor.l0; const n = [1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16)), luz = (.3 * n[0] + .59 * n[1] + .11 * n[2]) / 255, m = (q, f) => `rgb(${n.map(v => Math.round(v + (q - v) * f)).join(',')})`;
    return this.escuro && luz < .42 ? m(255, .55 - luz * .6) : !this.escuro && luz > .72 ? m(0, luz * .5) : k;
  }
  desenha() { cancelAnimationFrame(this.q); this.q = requestAnimationFrame(() => this.pinta()); }
  pinta() {
    const { c, W, H, cor, per, P, topo, esq, V } = this, r = devicePixelRatio || 1; c.setTransform(r, 0, 0, r, 0, 0); c.globalAlpha = 1; c.setLineDash([]); c.fillStyle = cor.papel; c.fillRect(0, 0, W, H); if (!per || !W) return;
    const fundo = Math.min(H, this.Y(per.est.length - 1) + 16), linha = (x0, y0, x1, y1) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }, ha = i => per.est[i].linhas.length > 1 || (per.est[i].vias ?? 0) > 1 || !i || i === per.est.length - 1;
    // grelha do tempo: de quanto em quanto se escreve e se risca depende do zoom
    const passo = [60, 300, 600, 900, 1800, 3600].find(p => p * V.kx >= 11) ?? 3600, texto = [300, 600, 900, 1800, 3600, 7200, 10800].find(p => p * V.kx >= 46) ?? 21600, fim = V.t0 + (W - esq) / V.kx;
    c.save(); c.beginPath(); c.rect(esq, 0, W - esq, H); c.clip();
    for (let t = Math.ceil(V.t0 / passo) * passo; t <= fim; t += passo) { const x = Math.round(this.X(t)) + .5; c.strokeStyle = t % 3600 ? cor.linha : cor.borda; c.lineWidth = 1; linha(x, t % 3600 ? topo : 0, x, fundo); }
    c.textBaseline = 'middle'; c.textAlign = 'left';
    for (let t = Math.ceil(V.t0 / texto) * texto; t <= fim; t += texto) { const x = this.X(t), h = ((t % DIA) + DIA) % DIA; if (h % 3600 === 0) { c.font = `600 21px ${LETRA}`; c.fillStyle = cor.tinta; c.fillText(String(h / 3600), x + 7, 24); } else { c.font = `500 13px ${LETRA}`; c.fillStyle = cor.tinta2; c.textAlign = 'center'; c.fillText(String(h % 3600 / 60).padStart(2, '0'), x, 30); c.textAlign = 'left'; } }
    c.restore();
    // estações
    c.save(); c.beginPath(); c.rect(0, topo, W, H - topo); c.clip(); let livre = [];
    per.est.forEach((e, i) => { const y = Math.round(this.Y(i)) + .5; if (y < topo - 2 || y > H + 2) return; c.strokeStyle = ha(i) ? cor.borda : cor.linha; c.lineWidth = 1; linha(esq, y, W, y); });
    c.fillStyle = cor.papel; c.fillRect(0, topo, esq, H - topo); c.strokeStyle = cor.tinta; c.lineWidth = 2; const xv = esq - 14; linha(xv, Math.max(topo, this.Y(0)), xv, Math.min(H, this.Y(per.est.length - 1)));
    for (const i of per.est.map((_, i) => i).sort((a, b) => ha(b) - ha(a))) { // os nomes mais importantes primeiro; os que não cabem só levam o traço
      const e = per.est[i], y = this.Y(i); if (y < topo - 2 || y > H + 8) continue; c.strokeStyle = cor.tinta; c.lineWidth = 2;
      if (ha(i)) { c.beginPath(); c.arc(xv, y, 4.5, 0, 7); c.fillStyle = cor.papel; c.fill(); c.stroke(); } else linha(xv - 4, y, xv + 4, y);
      if (livre.some(o => Math.abs(o - y) < 14)) continue; livre.push(y); c.font = `${ha(i) ? 600 : 500} 13px ${LETRA}`; c.fillStyle = ha(i) ? cor.tinta : cor.tinta2; const km = esq > 100 ? this.numero(per.km[i]) : '', lk = km ? c.measureText(km).width + 10 : 0;
      c.textAlign = 'left'; c.fillText(this.corta(e.nome, xv - 22 - lk), 12, y + .5); if (km) { c.textAlign = 'right'; c.fillStyle = cor.tinta2; c.fillText(km, xv - 10, y + .5); }
    }
    c.restore(); c.strokeStyle = cor.tinta; c.lineWidth = 1; linha(0, topo + .5, W, topo + .5);

    c.save(); c.beginPath(); c.rect(esq, topo + 1, W - esq, H - topo); c.clip(); c.lineJoin = 'round'; this.marcas = [];
    const desl = this.leva?.seg ?? 0;
    // zonas de conflito por baixo dos comboios
    const conf = P.conflitos.filter(f => (this.dia === null || (f.x.c.dias[this.dia] === '1' && f.y.c.dias[this.dia] === '1')) && per.pos.has(f.e0.id) && per.pos.has(f.e1.id) && Math.abs(per.pos.get(f.e0.id) - per.pos.get(f.e1.id)) <= 1);
    for (const f of conf) if (f.tipo !== 'vias') { const [y0, y1] = [f.e0, f.e1].map(e => this.Y(per.pos.get(e.id))).sort((a, b) => a - b), x0 = this.X(f.de), x1 = Math.max(x0 + 3, this.X(f.a)); c.globalAlpha = .16; c.fillStyle = cor.vermelho; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.globalAlpha = 1; }
    // quando se arrasta uma partida (k0 > 0), o comboio fica mais tempo nessa estação e só o resto da viagem anda
    const risca = (t, seg, k0) => { c.beginPath(); t.forEach((q, j) => { const y = this.Y(q.i), x0 = this.X(q.t0 + (q.k > k0 || !k0 ? seg : 0)); j ? c.lineTo(x0, y) : c.moveTo(x0, y); c.lineTo(this.X(q.t1 + (q.k >= k0 ? seg : 0)), y); }); };
    for (const { k, tr } of [...this.riscos].sort((a, b) => (a.k === this.com) - (b.k === this.com))) {
      const sel = k === this.com; c.strokeStyle = this.tom(k); c.lineWidth = sel ? 3.4 : 1.8; c.globalAlpha = this.com && !sel ? .75 : 1;
      for (const t of tr) {
        if (sel && this.leva) { c.setLineDash([5, 4]); c.lineWidth = 1.6; risca(t, 0, 0); c.stroke(); c.setLineDash([]); c.lineWidth = 3.4; }
        risca(t, sel ? desl : 0, sel && this.leva ? this.leva.k : 0);
        c.stroke(); this.etiqueta(k, t, sel ? desl : 0, sel);
      }
    }
    c.globalAlpha = 1;
    if (this.com && !this.leva) for (const o of this.riscos.filter(o => o.k === this.com)) for (const q of o.tr.flat()) { const x = this.X(q.t1), y = this.Y(q.i); if (q.p.d !== null && (q.p.a !== null || !q.k)) { c.fillStyle = cor.papel; c.strokeStyle = cor.tinta; c.lineWidth = 2; c.fillRect(x - 4, y - 4, 8, 8); c.strokeRect(x - 4, y - 4, 8, 8); this.marcas.push({ x, y, k: q.k }); } }
    this.losangos = conf.map(f => { const i = per.pos.get(f.e0.id), j = per.pos.get(f.e1.id), x = this.X((f.de + f.a) / 2), y = (this.Y(i) + this.Y(j)) / 2; c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillStyle = cor.vermelho; c.fillRect(-7, -7, 14, 14); c.strokeStyle = cor.papel; c.lineWidth = 2; c.strokeRect(-7, -7, 14, 14); c.rotate(-Math.PI / 4); c.beginPath(); c.moveTo(-3, -3); c.lineTo(3, 3); c.moveTo(3, -3); c.lineTo(-3, 3); c.stroke(); c.restore(); return { f, x, y }; });
    if (this.leva && this.leva.seg !== 0) { const p = this.com.par[this.leva.k], i = per.pos.get(p.e.id), m = desl / 60, t = `${m > 0 ? '+' : '−'}${this.numero(Math.abs(m))} min · ${fmtHora(p.t1 + desl)}`; c.font = `600 14px ${LETRA}`; const lg = c.measureText(t).width + 16, x = Math.max(esq + 4, Math.min(W - lg - 4, this.X(p.t1 + desl) - lg / 2)), y = Math.max(topo + 6, this.Y(i ?? 0) - 36); c.fillStyle = cor.tinta; c.fillRect(x, y, lg, 25); c.fillStyle = cor.papel; c.textAlign = 'left'; c.fillText(t, x + 8, y + 13); }
    c.restore();
  }
  numero(n) { return n.toLocaleString('pt-PT', { maximumFractionDigits: 1 }); }
  corta(t, lg) { const { c } = this; if (c.measureText(t).width <= lg) return t; while (t.length > 1 && c.measureText(t + '…').width > lg) t = t.slice(0, -1); return t.trim() + '…'; }
  // número do comboio ao longo do troço mais comprido que se vê
  etiqueta(k, t, seg, sel) {
    const { c, W, H, esq, topo } = this; c.font = `600 ${sel ? 14 : 12.5}px ${LETRA}`; const lg = c.measureText(k.nome).width + 8; let m = null;
    for (let j = 1; j < t.length; j++) { const x0 = this.X(t[j - 1].t1 + seg), y0 = this.Y(t[j - 1].i), x1 = this.X(t[j].t0 + seg), y1 = this.Y(t[j].i), d = Math.hypot(x1 - x0, y1 - y0), mx = (x0 + x1) / 2, my = (y0 + y1) / 2; if (d >= lg && mx > esq + 10 && mx < W - 10 && my > topo + 8 && my < H - 8 && (!m || d > m.d)) m = { d, mx, my, ang: Math.atan2(y1 - y0, x1 - x0) }; }
    if (!m) return; c.save(); c.translate(m.mx, m.my); c.rotate(Math.abs(m.ang) > Math.PI / 2 ? m.ang + Math.PI : m.ang); c.textAlign = 'center'; c.textBaseline = 'bottom'; c.lineWidth = 4; c.strokeStyle = this.cor.papel; c.strokeText(k.nome, 0, -3); c.fillStyle = this.tom(k); c.fillText(k.nome, 0, -3); c.restore(); c.textBaseline = 'middle';
  }
  tamanho(W, H) { const novo = !this.W, r = devicePixelRatio || 1; this.W = W; this.H = H; this.tela.width = W * r; this.tela.height = H * r; if (!W) return; if (novo) this.ajusta(); else { this.prende(); this.desenha(); } }

  acha(x, y, raio) { // comboio mais perto de um ponto
    let m = { d: raio }; const d2 = (x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - x0 - u * dx, y - y0 - u * dy); };
    for (const { k, tr } of this.riscos ?? []) for (const t of tr) t.forEach((q, j) => { const Y = this.Y(q.i), a = t[j - 1]; const d = Math.min(d2(this.X(q.t0), Y, this.X(q.t1), Y), a ? d2(this.X(a.t1), this.Y(a.i), this.X(q.t0), Y) : 1e9) - (k === this.com ? 2 : 0); if (d < m.d) m = { d, k }; });
    return m.k ?? null;
  }
  gestos() {
    const { tela } = this, dedos = new Map(); let andou = 0, alvo = null;
    tela.addEventListener('wheel', e => { e.preventDefault(); const d = e.deltaMode ? 16 : 1; if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) { this.V.t0 += (e.deltaX || e.deltaY) * d / this.V.kx; this.prende(); this.desenha(); } else { const f = Math.exp(-e.deltaY * d * (e.ctrlKey ? .01 : .0018)); this.amplia(e.altKey ? 1 : f, e.altKey || e.ctrlKey ? f : 1, e.offsetX, e.offsetY); } }, { passive: false });
    tela.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey) return; const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (s && this.com) this.desloca(this.com, s * 60, 0); else if (s) { this.V.t0 += s * 60 / this.V.kx; } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') this.V.y0 += e.key === 'ArrowUp' ? -60 : 60; else if (e.key === '+' || e.key === '=') this.amplia(1.3, 1); else if (e.key === '-') this.amplia(1 / 1.3, 1); else return; e.preventDefault(); this.prende(); this.desenha();
    });
    tela.addEventListener('pointerdown', e => {
      if (!this.per) return; tela.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.offsetX, e.offsetY]); if (dedos.size > 1) { alvo = this.leva = null; return; } andou = 0;
      const x = e.offsetX, y = e.offsetY, toque = e.pointerType === 'touch', marca = this.com && this.marcas?.find(m => Math.hypot(m.x - x, m.y - y) < (toque ? 20 : 9)), k = this.acha(x, y, toque ? 18 : 7);
      // com o dedo só se arrasta o comboio já escolhido, para não o mexer sem querer ao deslocar o gráfico
      alvo = this.losangos?.some(o => Math.hypot(o.x - x, o.y - y) < 12) ? null : marca ? { c: this.com, k: marca.k, x } : k && (!toque || k === this.com) ? { c: k, k: 0, x } : null;
    });
    tela.addEventListener('pointermove', e => {
      const a = dedos.get(e.pointerId); if (!a) { if (e.pointerType === 'mouse' && this.per) tela.style.cursor = this.marcas?.some(m => Math.hypot(m.x - e.offsetX, m.y - e.offsetY) < 9) ? 'ew-resize' : this.acha(e.offsetX, e.offsetY, 7) ? 'pointer' : 'grab'; return; }
      const b = [e.offsetX, e.offsetY], outro = [...dedos].find(([id]) => id !== e.pointerId)?.[1]; andou += Math.hypot(b[0] - a[0], b[1] - a[1]); dedos.set(e.pointerId, b);
      if (alvo && andou > 4) { if (this.com !== alvo.c) this.com = alvo.c; const g = this.V.kx > .5 ? 30 : 60; this.leva = { k: alvo.k, seg: Math.round((b[0] - alvo.x) / this.V.kx / g) * g }; return this.desenha(); }
      if (alvo) return; const q = outro ? .5 : 1; this.V.t0 -= (b[0] - a[0]) * q / this.V.kx; this.V.y0 -= (b[1] - a[1]) * q; this.prende();
      if (outro) { const f = (i, m) => { const d0 = Math.abs(a[i] - outro[i]), d1 = Math.abs(b[i] - outro[i]); return d0 < m ? 1 : Math.max(.5, Math.min(2, d1 / d0)); }; this.amplia(f(0, 40), f(1, 40), (b[0] + outro[0]) / 2, (b[1] + outro[1]) / 2); } else this.desenha();
    });
    const larga = () => { const l = this.leva; this.leva = null; return l; };
    tela.addEventListener('pointercancel', e => { dedos.delete(e.pointerId); alvo = null; larga(); this.desenha(); });
    tela.addEventListener('pointerup', e => {
      if (!dedos.delete(e.pointerId)) return; const l = larga(), a = alvo; alvo = null; if (l) return l.seg ? this.desloca(a.c, l.seg, l.k) : this.escolhe(a.c); if (andou > 6 || dedos.size) return;
      const f = this.losangos?.find(o => Math.hypot(o.x - e.offsetX, o.y - e.offsetY) < (e.pointerType === 'touch' ? 20 : 12))?.f; if (f) return this.conflito(f); this.escolhe(this.acha(e.offsetX, e.offsetY, e.pointerType === 'touch' ? 20 : 8));
    });
  }
}
