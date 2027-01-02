// Vista da rede: a mesma rede por localização (posições do ficheiro) ou em esquema tipo metro, com os comboios a andar.
const lerp = (a, b, u) => a + (b - a) * u, semMovimento = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const LETRA = "'Barlow Semi Condensed','Arial Narrow',sans-serif";

// linhas que se tocam nunca têm a mesma cor
function coresDasLinhas(linhas) {
  const usos = Array(12).fill(0), cor = new Map();
  for (const l of [...linhas].sort((a, b) => b.est.length - a.est.length)) {
    const vizinhas = new Set(linhas.filter(o => cor.has(o.id) && o.est.some(e => e.linhas.includes(l.id))).map(o => cor.get(o.id)));
    const livres = usos.map((_, i) => i).filter(i => !vizinhas.has(i)), c = (livres.length ? livres : usos.map((_, i) => i)).reduce((m, i) => usos[i] < usos[m] ? i : m); cor.set(l.id, c); usos[c]++;
  }
  return cor;
}

class VistaRede {
  constructor(tela, { escolhe, move, moveEsq, clica, modoMudou, junta }) {
    Object.assign(this, { tela, c: tela.getContext('2d'), escolhe, move, moveEsq, clica, modoMudou, junta, rede: null, modo: 'geo', mistura: 0, est: null, lin: null, hora: null, dia: null, larguras: new Map(), aMover: false, muitas: new Set(), fantasma: null, mapa: false, imagem: null, atrasos: null, nomes: [], cor: {}, W: 0, H: 0 });
    this.V = { geo: { k: 1, x: 0, y: 0 }, esq: { k: 1, x: 0, y: 0 } }; // ecrã = ponto * k + (x, y), em cada vista
    this.gestos();
  }

  // ---- dados ----
  // `nova`: outro ficheiro. Senão é a mesma rede depois de uma alteração, e a vista fica onde estava.
  poe(rede, nova) {
    const vazia = nova || !this.tinha; this.rede = rede; this.tinha = rede.estacoes.length > 0; if (!this.tinha) { this.est = this.lin = null; this.forma = ''; this.desenha(); return; }
    this.est = nova ? null : rede.porId.get(this.est?.id) ?? null; this.lin = nova ? null : rede.linhas.find(l => l.id === this.lin?.id) ?? null; this.cores = coresDasLinhas(rede.linhas);
    const vaos = rede.linhas.flatMap(l => l.est.slice(1).map((e, i) => Math.hypot(e.pos[0] - l.est[i].pos[0], e.pos[1] - l.est[i].pos[1]))).sort((a, b) => a - b); this.vao = vaos[vaos.length >> 1] || 1;
    const forma = JSON.stringify([rede.linhas.map(l => [l.id, l.est.map(e => e.id)]), rede.estacoes.map(e => e.pos)]);
    if (forma !== this.forma) { this.forma = forma; this.esquema = null; this.pronto = null; if (this.modo === 'esq' || this.quer === 'esq') this.calcula(); }
    this.liga();
    if (vazia) { const quer = this.modo; this.modo = 'geo'; this.mistura = 0; this.poeModo(rede.temPosicoes ? quer : 'esq', false); }
    else if (!rede.temPosicoes && this.modo === 'geo') this.poeModo('esq', false); else this.refaz();
  }
  liga() { // traço de cada linha: g = ponto no mapa, s = ponto no esquema
    const { rede } = this; this.ligadas = rede.estacoes; const m = (a, b, f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; this.sitio = new Map(); const dv = rede.m.esq ?? {}, zero = [0, 0], soma2 = (a, b) => [a[0] + b[0], a[1] + b[1]];
    this.pts = new Map(rede.linhas.map(l => [l.id, this.esquema ? this.esquema.get(l.id).map(q => { const e = rede.porId.get(q.est), s = soma2(q.s, e ? dv[e.id] ?? zero : m(dv[q.de] ?? zero, dv[q.ate] ?? zero, q.f)); if (e) this.sitio.set(e.id, s); return { s, est: e, g: e ? e.pos : m(rede.porId.get(q.de).pos, rede.porId.get(q.ate).pos, q.f) }; }) : l.est.map(e => ({ g: e.pos, s: [0, 0], est: e }))]));
    if (rede.m.trac && this.trac !== false) for (const [l, pts] of this.pts) this.pts.set(l, this.comTracado(pts, rede.m.trac));
  }
  // junta os pontos do traçado real entre cada duas estações. Encaixa-os nas posições em que elas estão, mesmo que se tenham arrastado
  comTracado(pts, T) {
    const r = []; for (let i = 0; i < pts.length;) {
      const A = pts[i]; r.push(A); let j = i + 1; while (j < pts.length && !pts[j].est) j++; const B = pts[j], meio = pts.slice(i + 1, j); i = j; if (!B || !A.est) { r.push(...meio); continue; } const inv = !T[`${A.est.id}|${B.est.id}`], v = T[`${A.est.id}|${B.est.id}`] ?? T[`${B.est.id}|${A.est.id}`]; if (!v) { r.push(...meio); continue; }
      let y = 0, x = 0, q = []; for (let k = 0; k < v.length; k += 2) q.push([x += v[k + 1], -(y += v[k])]); const cs = Math.cos(y / 1e5 * Math.PI / 180); q = q.map(p => [p[0] * cs, p[1]]); if (inv) q.reverse(); const d = [q.at(-1)[0] - q[0][0], q.at(-1)[1] - q[0][1]], n = d[0] ** 2 + d[1] ** 2, D = [B.g[0] - A.g[0], B.g[1] - A.g[1]]; if (!n) { r.push(...meio); continue; }
      const re = (D[0] * d[0] + D[1] * d[1]) / n, im = (D[1] * d[0] - D[0] * d[1]) / n, G = q.map(p => { const a = p[0] - q[0][0], b = p[1] - q[0][1]; return [A.g[0] + a * re - b * im, A.g[1] + a * im + b * re]; }), ao = (l, k) => { const c = [0]; l.slice(1).forEach((p, m) => c.push(c[m] + Math.hypot(p[0] - l[m][0], p[1] - l[m][1]))); return k ? c.map(v => v / (c.at(-1) || 1)) : c; }, em = (l, c, f) => { const m = Math.max(1, c.findIndex(v => v >= f)), u = (f - c[m - 1]) / (c[m] - c[m - 1] || 1); return [lerp(l[m - 1][0], l[m][0], u), lerp(l[m - 1][1], l[m][1], u)]; };
      const s = [A, ...meio, B].map(p => p.s), fs = ao(s, 1), fg = ao(G, 1); r.push(...[...G.slice(1, -1).map((g, k) => ({ f: fg[k + 1], g, s: em(s, fs, fg[k + 1]) })), ...meio.map((p, k) => ({ f: fs[k + 1], g: em(G, fg, fs[k + 1]), s: p.s }))].sort((a, b) => a.f - b.f));
    } return r;
  }
  calcula() { // só quando alguém quer ver o esquema
    const { forma } = this, poe = v => { this.esquema = new Map(v); this.liga(); }, r = esquemaDe(this.rede, forma); if (Array.isArray(r)) { poe(r); this.pronto = Promise.resolve(); return; }
    this.pronto = r.then(v => { if (this.forma !== forma) return; poe(v); if (this.modo === 'esq') this.refaz(); });
  }

  // ---- contas ----
  get v() { return this.V[this.modo]; }
  get pronta() { return !!this.tinha && (this.modo === 'geo' || !!this.esquema); }
  ec(p) { const a = this.V.geo, b = this.V.esq, u = this.mistura; return u === 0 ? [p.g[0] * a.k + a.x, p.g[1] * a.k + a.y] : u === 1 ? [p.s[0] * b.k + b.x, p.s[1] * b.k + b.y] : [lerp(p.g[0] * a.k + a.x, p.s[0] * b.k + b.x, u), lerp(p.g[1] * a.k + a.y, p.s[1] * b.k + b.y, u)]; }
  coord(e) { return this.modo === 'geo' ? e.pos : this.sitio.get(e.id) ?? [0, 0]; }
  ponto(e) { return this.ec({ g: e.pos, s: this.sitio.get(e.id) ?? [0, 0] }); }
  no(e) { return e.linhas.length > 1 || e.viz.length !== 2; }
  folga(e) { const c = this.coord(e); return e.viz.length ? e.viz.reduce((s, o) => s + Math.hypot(c[0] - this.coord(o)[0], c[1] - this.coord(o)[1]), 0) / e.viz.length * this.v.k : 99; }
  get grossura() { return this.modo === 'esq' ? Math.max(3.5, Math.min(9, this.V.esq.k * .27)) : Math.max(3, Math.min(7, 2.5 + this.V.geo.k * this.vao / 8)); }
  fonte(e) { return `${this.no(e) ? '600 14px' : '500 13px'} ${LETRA}`; }
  rumo(e) { // direção da linha numa estação, na vista atual
    const l = this.lin?.est.includes(e) ? this.lin.id : e.linhas[0], pts = this.pts.get(l), i = pts.findIndex(p => p.est === e), q = p => this.modo === 'geo' ? p.g : p.s, a = pts[i - 1] ?? pts[i], b = pts[i + 1] ?? pts[i], n = Math.hypot(q(b)[0] - q(a)[0], q(b)[1] - q(a)[1]) || 1;
    return [(q(b)[0] - q(a)[0]) / n, (q(b)[1] - q(a)[1]) / n];
  }

  // Escolhe que nomes cabem e onde, dos mais importantes para os menos. Conta sem deslocamento: ao arrastar, os nomes não saltam.
  colocaNomes() {
    const { c, rede } = this, v = this.v, w = this.grossura, C = 3, cheio = new Set(), cel = (x, y) => (Math.floor(x / C) + 32768) * 65536 + Math.floor(y / C) + 32768, geo = this.modo === 'geo';
    for (const pts of this.pts.values()) for (let i = 1; i < pts.length; i++) {
      const a = geo ? pts[i - 1].g : pts[i - 1].s, b = geo ? pts[i].g : pts[i].s, dx = (b[0] - a[0]) * v.k, dy = (b[1] - a[1]) * v.k, n = Math.ceil(Math.hypot(dx, dy) / C) || 1;
      if (n < 4000) for (let j = 0; j <= n; j++) for (const o of [-w / 2, 0, w / 2]) { const x = a[0] * v.k + dx * j / n, y = a[1] * v.k + dy * j / n; cheio.add(cel(x + o, y)); cheio.add(cel(x, y + o)); }
    }
    this.nomes = [];
    const largo = e => { c.font = this.fonte(e); return c.measureText(e.nome).width + 2; }, minimo = rede.estacoes.length < 100 ? 6 : geo ? 13 : 17; // numa rede grande, vista de longe, só os nós têm nome
    const lista = (this.lin ? this.lin.est : rede.estacoes).filter(e => e === this.est || this.no(e) || this.folga(e) >= minimo);
    // nas linhas horizontais os nomes ficam deitados, por cima e por baixo à vez, se couberem quase todos; senão, inclinados
    const deitada = new Set(rede.linhas.filter(l => l.est.reduce((t, e) => t + largo(e), 0) / l.est.length * 1.35 < 2 * v.k).map(l => l.id));
    const peso = e => e === this.est ? 1e3 : e.viz.length > 2 ? 10 + e.viz.length : e.linhas.length > 1 ? 9 : this.no(e) ? 5 : 0;
    for (const e of lista.sort((a, b) => peso(b) - peso(a))) {
      const lg = largo(e), [px, py] = this.coord(e), X = px * v.k, Y = py * v.k, no = this.no(e), q = no ? Math.max(3, w * .78) + 5 : w / 2 + 6;
      let [vx, vy] = this.rumo(e); if (vy > 0) { vx = -vx; vy = -vy; } // a linha vista de baixo para cima: (-vy, vx) aponta para a direita
      const hor = -vy < Math.abs(vx) * .4, fim = e.viz.length === 1, perto = this.folga(e) >= minimo;
      // cada opção: ângulo, onde começa o texto e para que lado cresce (1 para a direita, -1 para a esquerda)
      const dir = [0, -vy * q + 3, vx * q, 1], esq = [0, vy * q - 3, -vx * q, -1], cima = [-Math.PI / 4, 3, -q - 4, 1], baixo = [-Math.PI / 4, -3, q + 4, -1], sobre = [0, -lg / 2, -q - 5, 1], sob = [0, -lg / 2, q + 6, 1];
      const cantos = [[q * .8, -q * .8 - 6, 1], [q * .8, q * .8 + 6, 1], [-q * .8, -q * .8 - 6, -1], [-q * .8, q * .8 + 6, -1]].map(o => [0, ...o]), lados = [[0, q, 0, 1], [0, -q, 0, -1]];
      const f = fim && this.coord(e.viz[0])[0] > px ? 1 : 0; // lado de fora de um fim de linha: 0 direita, 1 esquerda
      const op = geo ? [...lados, ...cantos, sobre, sob]
        : hor && fim ? [lados[f], cantos[2 * f], cantos[2 * f + 1], sobre, sob, cima, baixo]
        : hor && (!perto || deitada.has(e.linhas[0])) ? [sobre, sob, ...cantos, cima, baixo]
        : hor ? [cima, baixo, sobre, sob, ...cantos]
        : no ? [...lados, ...cantos, sobre, sob, cima, baixo] : [dir, esq, ...cantos];
      if (e.lado) op.unshift({ d: lados[0], e: lados[1], c: sobre, b: sob, i: cima }[e.lado]);
      let certo = null;
      for (const [ang, ox, oy, s] of op) {
        const cs = Math.cos(ang) * s, sn = Math.sin(ang) * s, cels = []; let livre = true;
        for (let u = 0; u <= lg + 2 * C && livre; u += C) for (const t of [-5.5, -2.8, 0, 2.8, 5.5]) { const k = cel(X + ox + u * cs - t * sn, Y + oy + u * sn + t * cs); if (cheio.has(k)) { livre = false; break; } cels.push(k); }
        if (livre) { certo = { e, ang, ox, oy, s, lg, cels }; break; }
      }
      if (!certo && e === this.est) { const [ang, ox, oy, s] = op[0]; certo = { e, ang, ox, oy, s, lg, cels: [] }; } // a estação escolhida tem sempre nome
      if (certo) { certo.cels.forEach(k => cheio.add(k)); this.nomes.push(certo); }
    }
  }

  // ---- desenho ----
  desenha() { cancelAnimationFrame(this.q); this.q = requestAnimationFrame(() => { const t = performance.now(); this.foto = null; this.pinta(); this.custo = performance.now() - t; }); }
  // enquanto se arrasta ou se aproxima uma rede que demora a pintar, mexe-se só a imagem dela; volta a ficar nítida ao parar
  desliza() {
    if (!(this.custo > 8) || anda.q || !this.pronta || (this.mistura !== 0 && this.mistura !== 1)) return this.desenha(); const { v } = this;
    if (!this.foto) { const f = document.createElement('canvas'); f.width = this.tela.width; f.height = this.tela.height; f.getContext('2d').drawImage(this.tela, 0, 0); this.foto = { f, ...(this.pintado ?? v) }; } const F = this.foto, z = v.k / F.k, x = v.x - F.x * z, y = v.y - F.y * z; clearTimeout(this.tf); this.tf = setTimeout(() => this.desenha(), 130);
    if (z < .4 || z > 2.5 || Math.abs(x) > this.W * .6 || Math.abs(y) > this.H * .6) return this.desenha(); cancelAnimationFrame(this.q); this.q = requestAnimationFrame(() => { const { c } = this, r = devicePixelRatio || 1; c.setTransform(r, 0, 0, r, 0, 0); c.globalAlpha = 1; c.fillStyle = this.cor.fundo; c.fillRect(0, 0, this.W, this.H); c.drawImage(F.f, x, y, this.W * z, this.H * z); });
  }
  pinta() { this.pintado = { ...this.v }; if (this.leg) this.leg.hidden = !(this.niveis && this.mistura === 0);
    const { c, W, H, cor, rede, lin } = this, r = devicePixelRatio || 1; c.setTransform(r, 0, 0, r, 0, 0); c.fillStyle = cor.fundo; c.fillRect(0, 0, W, H); if (!this.pronta || (this.quer === 'esq' && !this.esquema)) { if (rede?.estacoes.length) { c.font = `500 15px ${LETRA}`; c.fillStyle = cor.tinta; c.textAlign = 'center'; c.fillText('A desenhar o esquema…', W / 2, H / 2); } return; }
    if (this.mistura < 1) { c.globalAlpha = 1 - this.mistura; this.pintaFundo(); c.globalAlpha = 1; }
    const w = this.grossura, parado = this.mistura === 0 || this.mistura === 1, raio = this.mistura * Math.min(w * 1.6, this.V.esq.k * .8); c.lineJoin = 'round'; c.lineCap = 'butt';
    for (const l of lin ? [...rede.linhas.filter(l => l !== lin), lin] : rede.linhas) {
      const pts = this.pts.get(l.id); if (!pts) continue; const p = pts.map(q => this.ec(q)); c.beginPath(); c.moveTo(...p[0]);
      for (let i = 1; i < p.length; i++) { // canto arredondado, sem nunca passar do meio dos pedaços vizinhos
        const [x, y] = p[i], [x0, y0] = p[i - 1], [x1, y1] = p[i + 1] ?? p[i], m = Math.hypot(x - x0, y - y0), n = Math.hypot(x1 - x, y1 - y), t = Math.min(pts[i].est ? raio * .4 : raio, m / 2, n / 2);
        if (t < .5) c.lineTo(x, y); else { c.lineTo(x - (x - x0) / m * t, y - (y - y0) / m * t); c.quadraticCurveTo(x, y, x + (x1 - x) / n * t, y + (y1 - y) / n * t); }
      }
      c.globalAlpha = (lin && l !== lin) || this.niveis && this.mistura === 0 ? .18 : 1; c.lineWidth = w; c.strokeStyle = cor['l' + this.cores.get(l.id)]; c.stroke();
      // via dupla: um filete claro a meio do traço
      if (w >= 4 && parado) { c.beginPath(); let ha = false; for (let i = 1; i < pts.length; i++) { const a = pts.slice(0, i).findLast(q => q.est)?.est, b = pts[i].est ?? pts.slice(i).find(q => q.est)?.est; if (rede.trocos.get(`${a?.id}|${b?.id}`)?.vias > 1) { c.moveTo(...p[i - 1]); c.lineTo(...p[i]); ha = true; } } if (ha) { c.lineWidth = w * .26; c.strokeStyle = cor.fundo; c.stroke(); } }
      // capacidade: cada troço com a cor e a percentagem da secção
      if (this.capac && parado) for (let i = 1; i < l.est.length; i++) { const o = this.capac.get(`${l.est[i - 1].id}|${l.est[i].id}`); if (!o) continue; const a = pts.findIndex(q => q.est === l.est[i - 1]), b = pts.findIndex(q => q.est === l.est[i]); c.beginPath(); c.moveTo(...p[a]); for (let j = a + 1; j <= b; j++) c.lineTo(...p[j]); c.lineWidth = w + 3; c.strokeStyle = { cheia: cor.vermelho, quase: cor.l3, folga: cor.verde }[o.estado]; c.stroke(); if (l.est[i] === o.sec.est[Math.ceil((o.sec.est.length - 1) / 2)]) { const x = (p[a][0] + p[b][0]) / 2, y = (p[a][1] + p[b][1]) / 2, t = Math.round(Math.max(o.ponta, o.dia) * 100) + '%'; c.font = `600 12px ${LETRA}`; const lg = c.measureText(t).width + 8; c.fillStyle = cor.fundo; c.fillRect(x - lg / 2, y - 8, lg, 16); c.fillStyle = cor.tinta; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y + 1); } }
      // troço fechado por obras: tracejado vermelho por cima
      if (rede.variante && parado) { c.beginPath(); let ha = false; for (let i = 1; i < l.est.length; i++) if (rede.trocos.get(`${l.est[i - 1].id}|${l.est[i].id}`)?.vias === 0) { const a = pts.findIndex(q => q.est === l.est[i - 1]), b = pts.findIndex(q => q.est === l.est[i]); for (let j = a + 1; j <= b; j++) { c.moveTo(...p[j - 1]); c.lineTo(...p[j]); } ha = true; } if (ha) { c.lineWidth = w + 2; c.strokeStyle = cor.fundo; c.stroke(); c.lineWidth = Math.max(3, w * .7); c.setLineDash([7, 6]); c.strokeStyle = cor.vermelho; c.stroke(); c.setLineDash([]); } }
    }
    if (this.niveis && this.mistura === 0) this.pintaNiveis(w);
    const comNome = new Map(this.nomes.map(n => [n.e, n]));
    for (const e of rede.estacoes) {
      const [x, y] = this.ponto(e); if (x < -40 || y < -40 || x > W + 40 || y > H + 40) continue;
      c.globalAlpha = lin && !lin.est.includes(e) ? .18 : 1;
      if (this.no(e)) { c.beginPath(); c.arc(x, y, Math.max(3, w * .78), 0, 7); c.fillStyle = cor.fundo; c.fill(); c.lineWidth = Math.max(1.5, w * .34); c.strokeStyle = cor.tinta; c.stroke(); }
      else if (parado && this.folga(e) > (this.modo === 'esq' ? 12 : w * 1.6)) {
        if (this.modo === 'esq') { // traço para o lado do nome, como nos mapas de metro
          const [vx, vy] = this.rumo(e), n = comNome.get(e), s = n ? Math.sign(-vy * n.ox + vx * n.oy) || 1 : 1;
          c.beginPath(); c.moveTo(x, y); c.lineTo(x - vy * s * w * 1.15, y + vx * s * w * 1.15); c.lineWidth = w * .62; c.strokeStyle = cor['l' + this.cores.get(e.linhas[0])]; c.stroke();
        } else { c.beginPath(); c.arc(x, y, w * .3, 0, 7); c.fillStyle = cor.fundo; c.fill(); }
      }
      if (e.nota && parado && w >= 3) { c.globalAlpha = 1; c.beginPath(); c.arc(x + w + 3, y - w - 3, 3.6, 0, 7); c.fillStyle = cor.vermelho; c.fill(); }
      if (e === this.est || this.muitas.has(e.id)) { c.globalAlpha = 1; c.beginPath(); c.arc(x, y, w + 7, 0, 7); c.lineWidth = 3; c.strokeStyle = cor.tinta; c.stroke(); }
    }
    c.globalAlpha = 1; if (!parado) return; if (this.fantasma?.length && this.modo === 'geo') this.pintaFantasma(w);
    if (this.caixote) { const [a, b, x, y] = this.caixote; c.lineWidth = 1.5; c.strokeStyle = cor.tinta; c.setLineDash([5, 4]); c.strokeRect(a, b, x - a, y - b); c.setLineDash([]); }
    c.textBaseline = 'middle'; c.strokeStyle = cor.fundo; c.lineWidth = 4;
    for (const { e, ang, ox, oy, s, lg } of this.nomes) {
      const [x, y] = this.ponto(e); if (x < -lg || y < -lg || x > W + lg || y > H + lg) continue;
      c.save(); c.translate(x + ox, y + oy); c.rotate(ang); c.textAlign = s > 0 ? 'left' : 'right'; c.font = this.fonte(e); c.strokeText(e.nome, 0, 1); c.fillStyle = cor.tinta; c.fillText(e.nome, 0, 1); c.restore();
    }
    if (this.hora !== null) this.pintaComboios();
  }
  // imagem do projeto ou mapa do OpenStreetMap por trás das linhas
  pintaFundo() {
    const { c, W, H, rede } = this, v = this.V.geo, f = rede.m.fundo, a0 = c.globalAlpha;
    if (this.mapa) { const g = rede.ajusteGeo(); if (g) {
      const px = v.k / g.k, z = Math.max(0, Math.min(18, Math.round(Math.log2(px / 256)))), n = 2 ** z, L = px / n, X = x => (x - g.x) / g.k * v.k + v.x, Y = y => (y - g.y) / g.k * v.k + v.y, ix = Math.floor((-X(0)) / L), iy = Math.floor((-Y(0)) / L); c.globalAlpha = a0 * (this.escuro ? .35 : .6); this.ladrilhos ??= new Map();
      for (let i = Math.max(0, ix); i < n && X(i / n) < W; i++) for (let j = Math.max(0, iy); j < n && Y(j / n) < H; j++) { const ch = `${z}/${i}/${j}`; let t = this.ladrilhos.get(ch); if (!t) { t = new Image(); t.crossOrigin = 'anonymous'; t.referrerPolicy = 'strict-origin-when-cross-origin'; t.onload = () => this.desenha(); t.onerror = () => { t.mal = true; if (!this.avisouMapa) { this.avisouMapa = true; this.semMapa?.(); } }; t.src = `https://tile.openstreetmap.org/${ch}.png`; this.ladrilhos.set(ch, t); if (this.ladrilhos.size > 400) this.ladrilhos.delete(this.ladrilhos.keys().next().value); } if (t.complete && !t.mal && t.naturalWidth) c.drawImage(t, X(i / n), Y(j / n), L + .5, L + .5); }
      c.globalAlpha = a0; c.font = `500 11px ${LETRA}`; c.textAlign = 'right'; c.textBaseline = 'bottom'; c.fillStyle = this.cor.tinta; c.fillText(`© ${trad('contribuidores do OpenStreetMap')}`, W - 72, this.yCred); } }
    const cred = rede.m.trac && this.trac !== false && !this.mapa && !this.niveis ? [...new Set((rede.m.fontes ?? []).flatMap(o => (o.atrib ?? []).map(a => a.n)))].join(', ') : ''; if (cred) { c.font = `500 11px ${LETRA}`; c.textAlign = 'right'; c.textBaseline = 'bottom'; c.fillStyle = this.cor.tinta; c.fillText(`${typeof trad === 'function' ? trad('Traçado:') : 'Traçado:'} ${cred}`, W - 72, this.yCred); }
    if (f?.img) { if (this.imagem?.dataset.de !== f.img.slice(-60)) { this.imagem = new Image(); this.imagem.dataset.de = f.img.slice(-60); this.imagem.onload = () => this.desenha(); this.imagem.src = f.img; } const m = this.imagem; if (m.complete && m.naturalWidth) { c.globalAlpha = a0 * (f.op ?? .5); c.drawImage(m, f.x * v.k + v.x, f.y * v.k + v.y, f.w * v.k, f.w * m.naturalHeight / m.naturalWidth * v.k); } } c.globalAlpha = a0;
  }
  pintaNiveis(w) { // as vias que se procuraram em «Criar no jogo», por cima das linhas esbatidas
    const { c, rede } = this, N = rede.m.niv, g = rede.ajusteGeo(), v = this.V.geo; if (!N || !g) return; if (this.nivC?.de !== N) { const f = l => l.map(q => { let x = 0, y = 0; const r = []; for (let i = 0; i < q.length; i += 2) r.push((x += q[i]) / 1e8, (y += q[i + 1]) / 1e8); return r; }); this.nivC = { de: N, t: f(N.t), s: f(N.s), p: f(N.p), o: Object.fromEntries(Object.entries(N.o ?? {}).map(([e, l]) => [e, f(l)])) }; }
    const X = x => (x - g.x) / g.k * v.k + v.x, Y = y => (y - g.y) / g.k * v.k + v.y; c.globalAlpha = 1; pintaEstados((l, cor, tr) => { c.beginPath(); for (const q of l) for (let i = 0; i < q.length; i += 2) c[i ? 'lineTo' : 'moveTo'](X(q[i]), Y(q[i + 1])); c.setLineDash(tr); c.strokeStyle = cor; c.lineWidth = 2; c.stroke(); c.setLineDash([]); }, this.nivC.o, this.cor); c.lineCap = 'round'; pintaNiveis((k, cor, lw) => { c.beginPath(); for (const q of this.nivC[k]) for (let i = 0; i < q.length; i += 2) c[i ? 'lineTo' : 'moveTo'](X(q[i]), Y(q[i + 1])); c.strokeStyle = cor; c.lineWidth = lw; c.stroke(); }, this.cor, Math.max(2, w * .5), this.cor.fundo); c.lineCap = 'butt';
    if (!this.mapa) { c.font = `500 11px ${LETRA}`; c.textAlign = 'right'; c.textBaseline = 'bottom'; c.fillStyle = this.cor.tinta; c.fillText(`© ${trad('contribuidores do OpenStreetMap')}`, this.W - 72, this.yCred); } // a licença dos dados pede-o
  }
  get yCred() { return this.H - (this.hora === null ? 3 : 74); } // por cima do relógio, senão ele tapa o crédito
  pintaFantasma(w) { // estações que ainda se estão a escrever
    const { c, cor } = this, v = this.V.geo, p = this.fantasma.map(o => [o.x * v.k + v.x, o.y * v.k + v.y]); c.strokeStyle = cor.l0; c.lineWidth = Math.max(2, w * .6); c.setLineDash([6, 5]); c.beginPath(); p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...q)); c.stroke(); c.setLineDash([]); c.font = `500 13px ${LETRA}`; c.textAlign = 'left'; c.textBaseline = 'middle'; this.fantasma.forEach((o, i) => { if (o.ja) return; c.beginPath(); c.arc(...p[i], 5, 0, 7); c.fillStyle = cor.fundo; c.fill(); c.lineWidth = 2; c.stroke(); c.fillStyle = cor.tinta; c.fillText(o.nome, p[i][0] + 10, p[i][1]); });
  }
  // comboios como num quadro de comando: etiqueta preta com o número a amarelo
  pintaComboios() {
    const { c, cor, W, H, rede } = this, w = this.grossura, r = Math.max(5, w * .8), postas = []; this.andam = [];
    const mal = new Set(rede.conflitos.filter(f => this.hora >= f.de && this.hora <= f.a && rede.anda(f.x.c, this.dia) && rede.anda(f.y.c, this.dia)).flatMap(f => [f.x.c, f.y.c]));
    // caixas dos nomes das estações: as etiquetas dos comboios não as tapam
    const nomes = this.nomes.flatMap(({ e, ang, ox, oy, s, lg }) => { const [x, y] = this.ponto(e), X = x + ox, Y = y + oy, n = ang ? 4 : 1; return Array.from({ length: n }, (_, i) => { const a = X + Math.cos(ang) * s * lg * i / n, b = X + Math.cos(ang) * s * lg * (i + 1) / n, u = Y + Math.sin(ang) * s * lg * i / n, v = Y + Math.sin(ang) * s * lg * (i + 1) / n; return [Math.min(a, b), Math.min(u, v) - 8, Math.abs(b - a), Math.abs(v - u) + 16]; }); }), sem = [];
    c.font = `600 13px ${LETRA}`; c.textAlign = 'left';
    for (const k of rede.aAndar(this.dia, this.hora)) {
      const o = rede.onde(k, this.hora); if (!o) continue;
      const [x, y] = this.entre(o); let lg = this.larguras.get(k.nome); if (lg === undefined) this.larguras.set(k.nome, lg = c.measureText(k.nome).width + 14); this.andam.push({ c: k, x, y }); if (x < -lg || y < -30 || x > W + lg || y > H + 30) continue;
      const toca = (p, q) => p[0] < q[0] + q[2] + 3 && q[0] < p[0] + p[2] + 3 && p[1] < q[1] + q[3] + 3 && q[1] < p[1] + p[3] + 3, lugar = [[12, -30], [12, 10], [-12 - lg, -30], [-12 - lg, 10], [-lg / 2, -38], [-lg / 2, 18], [22, -52], [22, 32], [-22 - lg, -52], [-22 - lg, 32]].map(([a, b]) => [x + a, y + b, lg, 21]).find(p => !postas.some(q => toca(p, q)) && !nomes.some(q => toca(p, q))); if (!lugar) sem.push([x, y]);
      if (lugar) { postas.push(lugar); c.beginPath(); c.moveTo(x, y); c.lineTo(lugar[0] + (lugar[0] > x ? 0 : lugar[0] + lg < x ? lg : lg / 2), lugar[1] + 10.5); c.lineWidth = 1.5; c.strokeStyle = cor.tinta; c.stroke(); }
      const tom = tomQ(rede.aspetoDe(k).cor ?? k.cor); c.beginPath(); k.bus ? c.roundRect(x - r, y - r, 2 * r, 2 * r, 2) : c.arc(x, y, r, 0, 7); c.fillStyle = tom; c.fill(); c.lineWidth = mal.has(k) ? 3 : 2; c.strokeStyle = mal.has(k) ? cor.vermelho : '#191C16'; c.stroke(); // a cor do serviço; um autocarro é quadrado
      if (lugar) { c.beginPath(); c.roundRect(...lugar, 4); c.fillStyle = '#191C16'; c.fill(); c.lineWidth = mal.has(k) ? 2.5 : 1; c.strokeStyle = mal.has(k) ? cor.vermelho : cor.fundo; c.stroke(); c.fillStyle = tom; c.fillText(k.nome, lugar[0] + 7, lugar[1] + 11.5); }
    }
    // vários juntos sem lugar para o número: um só sinal com quantos são
    const g = new Map(); for (const [x, y] of sem) { const k = `${Math.round(x / 46)}|${Math.round(y / 46)}`, o = g.get(k); o ? (o[0] += x, o[1] += y, o[2]++) : g.set(k, [x, y, 1]); } c.textAlign = 'center'; for (const [x, y, n] of g.values()) if (n > 1) { c.beginPath(); c.arc(x / n, y / n, 11, 0, 7); c.fillStyle = '#191C16'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#F4C20D'; c.stroke(); c.fillStyle = '#F4C20D'; c.fillText(n, x / n, y / n + 1); }
  }
  entre({ a, b, u }) { // ponto do ecrã a uma fração u do caminho entre duas estações vizinhas, seguindo as dobras do esquema
    const t = a !== b && this.rede.trocos.get(`${a.id}|${b.id}`); if (!t) return this.ponto(u < .5 ? a : b);
    const pts = this.pts.get(t.l.id) ?? [], i = pts.findIndex(p => p.est === a), j = pts.findIndex(p => p.est === b); if (i < 0 || j < 0) return this.ponto(u < .5 ? a : b); const p = pts.slice(Math.min(i, j), Math.max(i, j) + 1).map(q => this.ec(q)); if (i > j) p.reverse();
    const d = p.slice(1).map((q, k) => Math.hypot(q[0] - p[k][0], q[1] - p[k][1])); let s = u * d.reduce((x, y) => x + y, 0), k = 0; while (k < d.length - 1 && s > d[k]) s -= d[k++];
    const f = d[k] ? s / d[k] : 0, q = t.vias > 1 && d[k] ? (this.rede.def.esquerda ? -1 : 1) * Math.min(this.grossura * .6, 5) / d[k] : 0; // em via dupla, cada sentido do seu lado
    return [lerp(p[k][0], p[k + 1][0], f) - (p[k + 1][1] - p[k][1]) * q, lerp(p[k][1], p[k + 1][1], f) + (p[k + 1][0] - p[k][0]) * q];
  }
  refaz() { clearTimeout(this.t); this.larguras.clear(); if (this.rede?.estacoes !== this.ligadas) return; if (this.pronta && this.W) this.colocaNomes(); this.desenha(); } // a rede mudou por baixo: poe() vem já a seguir
  refazJa() { clearTimeout(this.t); this.t = setTimeout(() => this.refaz(), 90); this.desliza(); } // enquanto o zoom mexe só se desenha; os nomes arrumam-se quando pára

  // ---- movimento ----
  anima(ms, f, fim) { cancelAnimationFrame(this.an); if (semMovimento()) ms = 0; const t0 = performance.now(), passo = () => { const u = ms ? Math.min(1, (performance.now() - t0) / ms) : 1; f(u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2); if (u < 1) this.an = requestAnimationFrame(passo); else fim?.(); }; passo(); }
  ajuste(ests, m = this.modo) { // escala e deslocamento para caber um conjunto de estações
    const { W, H } = this, p = ests.map(e => m === 'geo' ? e.pos : this.sitio.get(e.id) ?? [0, 0]), xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const mx = Math.min(160, W * .2), mt = 74, mb = this.hora === null ? 40 : 96, K = l => Math.min(l / (x1 - x0 || 1e-9), (H - mt - mb) / (y1 - y0 || 1e-9), m === 'geo' ? 220 / this.vao : 44); let k = K(W - 2 * mx), dx = 0;
    // o nome de uma estação encostada à direita também tem de caber
    if (ests.length < 200) { const sai = () => { const o = W / 2 - (x0 + x1) / 2 * k; return Math.max(0, ...ests.map((e, i) => { this.c.font = this.fonte(e); return xs[i] * k + o + this.c.measureText(e.nome).width + 22 - W; })); }; const f = Math.min(sai(), W * .3); if (f > 0) { k = K(W - 2 * mx - f); dx = Math.min(sai(), W * .3); } }
    return { k, x: W / 2 - (x0 + x1) / 2 * k - Math.min(dx, Math.max(0, W / 2 - (x1 - x0) / 2 * k - 14)), y: mt + (H - mt - mb) / 2 - (y0 + y1) / 2 * k };
  }
  limites(m) { const k = this.ajuste(this.rede.estacoes, m).k; return [k * .7, Math.max(m === 'geo' ? 700 / this.vao : 70, k)]; }
  vai(alvo) { this.justo = false; const v = this.v, de = { ...v }; this.anima(380, u => { v.k = de.k * (alvo.k / de.k) ** u; const f = Math.abs(alvo.k - de.k) < 1e-9 ? u : (v.k - de.k) / (alvo.k - de.k); v.x = lerp(de.x, alvo.x, f); v.y = lerp(de.y, alvo.y, f); this.desenha(); }, () => this.refaz()); }
  enquadra(ests = this.lin ? this.lin.est : this.rede.estacoes) { if (this.pronta) { this.vai(this.ajuste(ests)); this.justo = true; } }
  centra(e) { if (!this.pronta) return; const v = this.v, b = this.limites(this.modo)[1], k = Math.max(v.k, this.modo === 'esq' ? 30 : Math.min(b, v.k * 34 / (this.folga(e) || 34))), [x, y] = this.coord(e); this.vai({ k, x: this.W / 2 - x * k, y: this.H / 2 - y * k }); }
  amplia(f, x = this.W / 2, y = this.H / 2) { if (!this.pronta) return; this.justo = false; const v = this.v, [a, b] = this.limites(this.modo), k = Math.max(a, Math.min(b, v.k * f)); v.x = x - (x - v.x) * k / v.k; v.y = y - (y - v.y) * k / v.k; v.k = k; this.refazJa(); }

  // troca de vista: a estação que está a meio do ecrã fica no mesmo sítio e a rede desdobra-se à volta dela
  async poeModo(m, animada = true) {
    const r = this.rede; this.quer = m; this.modoMudou(m); if (!r?.estacoes.length) { this.modo = m; this.mistura = m === 'esq' ? 1 : 0; return; }
    while (m === 'esq' && !this.esquema) { if (!this.pronto) this.calcula(); if (this.esquema) break; this.desenha(); await this.pronto; if (this.quer !== m) return; }
    const rd = this.rede, antes = this.modo, perto = animada && antes !== m && this.V[antes].k > this.ajuste(rd.estacoes, antes).k * 1.35;
    const meio = perto && rd.estacoes.reduce((a, e) => { const [x, y] = this.ponto(e), d = Math.hypot(x - this.W / 2, y - this.H / 2); return d < a.d ? { e, d, x, y, f: this.folga(e) } : a; }, { d: 1e9 });
    this.modo = m; this.justo = !perto; if (!perto) this.V[m] = this.ajuste(this.lin ? this.lin.est : rd.estacoes, m);
    else { this.V[m].k = 1; const [a, b] = this.limites(m), k = Math.max(a, Math.min(b, meio.f / this.folga(meio.e))), [x, y] = this.coord(meio.e); this.V[m] = { k, x: meio.x - x * k, y: meio.y - y * k }; }
    const de = this.mistura, ate = m === 'esq' ? 1 : 0; if (this.W) this.colocaNomes();
    if (animada && this.esquema) this.anima(800, u => { this.mistura = u === 1 ? ate : lerp(de, ate, u); this.desenha(); }); else { this.mistura = ate; this.desenha(); }
  }
  tamanho(W, H, refaz = true) { const w0 = this.W, h0 = this.H, r = devicePixelRatio || 1; this.W = W; this.H = H; this.tela.width = W * r; this.tela.height = H * r; if (!this.tinha || !W) return; if (!w0) { if (this.pronta) this.V[this.modo] = this.ajuste(this.rede.estacoes); } else for (const v of Object.values(this.V)) { v.x += (W - w0) / 2; v.y += (H - h0) / 2; } if (w0 && this.justo && this.pronta) this.V[this.modo] = this.ajuste(this.lin ? this.lin.est : this.rede.estacoes); if (refaz) this.refaz(); }

  achaEstacao(x, y, raio) {
    const p = (this.lin ? this.lin.est : this.rede.estacoes).reduce((m, e) => { const [a, b] = this.ponto(e), d = Math.hypot(a - x, b - y); return d < m.d ? { e, d } : m; }, { d: raio }); if (p.e) return p.e;
    return this.nomes.find(n => { const [px, py] = this.ponto(n.e), dx = x - px - n.ox, dy = y - py - n.oy, u = (dx * Math.cos(n.ang) + dy * Math.sin(n.ang)) * n.s, t = dy * Math.cos(n.ang) - dx * Math.sin(n.ang); return u > -4 && u < n.lg + 4 && Math.abs(t) < 10; })?.e ?? null;
  }
  achaTroco(x, y, raio = 14) { // troço mais perto de um ponto do ecrã, e a que fração dele
    let m = { d: raio }; for (const l of this.rede.linhas) for (let i = 1; i < l.est.length; i++) { const [x0, y0] = this.ponto(l.est[i - 1]), [x1, y1] = this.ponto(l.est[i]), dx = x1 - x0, dy = y1 - y0, u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(x - x0 - u * dx, y - y0 - u * dy); if (d < m.d) m = { d, l, i: i - 1, u }; } return m.l ? m : null;
  }
  gestos() {
    const { tela } = this, dedos = new Map(); let andou = 0, leva = null, quadro = null; const pos = e => this.modo === 'geo' ? e.pos : this.sitio.get(e.id);
    const poe2 = (e, p) => { if (this.modo === 'geo') e.pos = p; else this.sitio.set(e.id, p); for (const pts of this.pts.values()) for (const q of pts) if (q.est === e) q[this.modo === 'geo' ? 'g' : 's'] = p; }, solta = () => { for (const o of leva?.l ?? []) poe2(o.e, o.de); };
    tela.addEventListener('keydown', e => { const s = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key]; if (e.ctrlKey || e.metaKey) return; if (s) { this.v.x += s[0]; this.v.y += s[1]; this.desenha(); } else if (e.key === '+' || e.key === '=') this.amplia(1.3); else if (e.key === '-') this.amplia(1 / 1.3); else return; e.preventDefault(); });
    tela.addEventListener('wheel', e => { e.preventDefault(); cancelAnimationFrame(this.an); this.amplia(Math.exp(-e.deltaY * (e.deltaMode ? .05 : e.ctrlKey ? .01 : .0018)), e.offsetX, e.offsetY); }, { passive: false });
    tela.addEventListener('pointerdown', e => {
      if (!this.pronta) return; tela.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.offsetX, e.offsetY]); if (dedos.size === 1) { andou = 0; leva = this.aMover ? this.achaEstacao(e.offsetX, e.offsetY, 22) : null; if (leva) { const l = this.muitas.has(leva.id) ? [...this.muitas].map(i => this.rede.porId.get(i)).filter(Boolean) : [leva]; leva = { l: l.map(e => ({ e, de: [...pos(e)] })), d: [0, 0] }; } else if (e.shiftKey) quadro = [e.offsetX, e.offsetY]; } else if (leva) { solta(); leva = null; }
      if (this.mistura === 0 || this.mistura === 1) cancelAnimationFrame(this.an);
    });
    tela.addEventListener('pointermove', e => {
      const a = dedos.get(e.pointerId); if (!a || !this.pronta) return; this.justo = false; const b = [e.offsetX, e.offsetY], outro = [...dedos].find(([id]) => id !== e.pointerId)?.[1]; andou += Math.hypot(b[0] - a[0], b[1] - a[1]); dedos.set(e.pointerId, b); const v = this.v;
      if (quadro) { this.caixote = [...quadro, ...b]; return this.desenha(); }
      if (leva) { leva.d[0] += (b[0] - a[0]) / v.k; leva.d[1] += (b[1] - a[1]) / v.k; const enc = [0, 0]; if (leva.l.length === 1 && !e.altKey) for (const i of [0, 1]) { const alvo = leva.l[0].de[i] + leva.d[i], m = this.rede.estacoes.reduce((m, o) => { const d = o === leva.l[0].e ? 0 : pos(o)[i] - alvo; return o !== leva.l[0].e && Math.abs(d) < Math.abs(m) ? d : m; }, 7 / v.k); if (Math.abs(m) < 7 / v.k) enc[i] = m; } // encosta à linha das outras estações; com Alt não
        leva.enc = enc; for (const o of leva.l) poe2(o.e, [o.de[0] + leva.d[0] + enc[0], o.de[1] + leva.d[1] + enc[1]]); this.desenha(); return; }
      const q = outro ? .5 : 1; v.x += (b[0] - a[0]) * q; v.y += (b[1] - a[1]) * q;
      if (outro) this.amplia(Math.hypot(b[0] - outro[0], b[1] - outro[1]) / (Math.hypot(a[0] - outro[0], a[1] - outro[1]) || 1), (b[0] + outro[0]) / 2, (b[1] + outro[1]) / 2); else this.desliza();
    });
    tela.addEventListener('pointercancel', e => { dedos.delete(e.pointerId); quadro = this.caixote = null; if (leva) { solta(); leva = null; this.liga(); this.desenha(); } });
    tela.addEventListener('pointerup', e => {
      if (!dedos.delete(e.pointerId)) return; if (quadro) { const [x0, y0] = quadro, [x1, y1] = [e.offsetX, e.offsetY]; quadro = this.caixote = null; if (andou > 6) { for (const o of this.rede.estacoes) { const [x, y] = this.ponto(o); if (x > Math.min(x0, x1) && x < Math.max(x0, x1) && y > Math.min(y0, y1) && y < Math.max(y0, y1)) this.muitas.add(o.id); } this.desenha(); return this.junta?.(); } }
      if (leva) { const l = leva; if (andou > 6) { leva = null; return this.modo === 'geo' ? this.move(l.l.map(o => [o.e.id, ...o.e.pos])) : this.moveEsq(l.l.map(o => [o.e.id, l.d[0] + (l.enc?.[0] ?? 0), l.d[1] + (l.enc?.[1] ?? 0)])); } solta(); leva = null; }
      if (andou > 6 || dedos.size || !this.pronta) return;
      const t = this.hora !== null && this.andam?.reduce((m, o) => { const d = Math.hypot(o.x - e.offsetX, o.y - e.offsetY); return d < m.d ? { o, d } : m; }, { d: 12 }).o; if (t) return this.escolhe(null, t.c);
      const s = this.achaEstacao(e.offsetX, e.offsetY, e.pointerType === 'touch' ? 26 : 16); if (s && e.shiftKey) { this.muitas.has(s.id) ? this.muitas.delete(s.id) : this.muitas.add(s.id); this.desenha(); return this.junta?.(); }
      if (!s && this.modo === 'geo' && this.clica?.((e.offsetX - this.V.geo.x) / this.V.geo.k, (e.offsetY - this.V.geo.y) / this.V.geo.k, this.achaTroco(e.offsetX, e.offsetY))) return; this.escolhe(s, null);
    });
  }
}
