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
  constructor(tela, { escolhe, move, avisa, modoMudou }) {
    Object.assign(this, { tela, c: tela.getContext('2d'), escolhe, move, avisa, modoMudou, rede: null, modo: 'geo', mistura: 0, est: null, lin: null, hora: null, dia: null, aMover: false, nomes: [], cor: {}, W: 0, H: 0 });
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
    if (forma !== this.forma) { this.forma = forma; this.esquema = null; this.calcula(); }
    this.liga();
    if (vazia) { const quer = this.modo; this.modo = 'geo'; this.mistura = 0; this.poeModo(rede.temPosicoes ? quer : 'esq', false); }
    else if (!rede.temPosicoes && this.modo === 'geo') this.poeModo('esq', false); else this.refaz();
  }
  liga() { // traço de cada linha: g = ponto no mapa, s = ponto no esquema
    const { rede } = this, m = (a, b, f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; this.sitio = new Map();
    this.pts = new Map(rede.linhas.map(l => [l.id, this.esquema ? this.esquema.get(l.id).map(q => { const e = rede.porId.get(q.est); if (e) this.sitio.set(e.id, q.s); return { s: q.s, est: e, g: e ? e.pos : m(rede.porId.get(q.de).pos, rede.porId.get(q.ate).pos, q.f) }; }) : l.est.map(e => ({ g: e.pos, s: [0, 0], est: e }))]));
  }
  calcula() { // aos bocados, para a página continuar a responder
    const r = this.rede, { forma } = this; this.pronto = (async () => {
      const g = fazEsquema(r); let p, t = performance.now();
      while (!(p = g.next()).done) if (performance.now() - t > 14) { await new Promise(ok => setTimeout(ok)); t = performance.now(); if (this.forma !== forma) return; }
      if (this.forma !== forma) return;
      this.esquema = new Map([...p.value].map(([l, pts]) => [l.id, pts.map(q => q.est ? { s: q.s, est: q.est.id } : { s: q.s, de: q.de.id, ate: q.ate.id, f: q.f })])); this.liga(); if (this.modo === 'esq') this.refaz();
    })();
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
  desenha() { cancelAnimationFrame(this.q); this.q = requestAnimationFrame(() => this.pinta()); }
  pinta() {
    const { c, W, H, cor, rede, lin } = this, r = devicePixelRatio || 1; c.setTransform(r, 0, 0, r, 0, 0); c.fillStyle = cor.fundo; c.fillRect(0, 0, W, H); if (!this.pronta || (this.quer === 'esq' && !this.esquema)) { if (rede?.estacoes.length) { c.font = `500 15px ${LETRA}`; c.fillStyle = cor.tinta; c.textAlign = 'center'; c.fillText('A desenhar o esquema…', W / 2, H / 2); } return; }
    const w = this.grossura, parado = this.mistura === 0 || this.mistura === 1, raio = this.mistura * Math.min(w * 1.6, this.V.esq.k * .8); c.lineJoin = 'round'; c.lineCap = 'butt';
    for (const l of lin ? [...rede.linhas.filter(l => l !== lin), lin] : rede.linhas) {
      const pts = this.pts.get(l.id), p = pts.map(q => this.ec(q)); c.beginPath(); c.moveTo(...p[0]);
      for (let i = 1; i < p.length; i++) { // canto arredondado, sem nunca passar do meio dos pedaços vizinhos
        const [x, y] = p[i], [x0, y0] = p[i - 1], [x1, y1] = p[i + 1] ?? p[i], m = Math.hypot(x - x0, y - y0), n = Math.hypot(x1 - x, y1 - y), t = Math.min(pts[i].est ? raio * .4 : raio, m / 2, n / 2);
        if (t < .5) c.lineTo(x, y); else { c.lineTo(x - (x - x0) / m * t, y - (y - y0) / m * t); c.quadraticCurveTo(x, y, x + (x1 - x) / n * t, y + (y1 - y) / n * t); }
      }
      c.globalAlpha = lin && l !== lin ? .18 : 1; c.lineWidth = w; c.strokeStyle = cor['l' + this.cores.get(l.id)]; c.stroke();
      // via dupla: um filete claro a meio do traço
      if (w >= 4 && parado) { c.beginPath(); let ha = false; for (let i = 1; i < pts.length; i++) { const a = pts.slice(0, i).findLast(q => q.est)?.est, b = pts[i].est ?? pts.slice(i).find(q => q.est)?.est; if (rede.trocos.get(`${a?.id}|${b?.id}`)?.vias > 1) { c.moveTo(...p[i - 1]); c.lineTo(...p[i]); ha = true; } } if (ha) { c.lineWidth = w * .26; c.strokeStyle = cor.fundo; c.stroke(); } }
    }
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
      if (e === this.est) { c.globalAlpha = 1; c.beginPath(); c.arc(x, y, w + 7, 0, 7); c.lineWidth = 3; c.strokeStyle = cor.tinta; c.stroke(); }
    }
    c.globalAlpha = 1; if (!parado) return;
    c.textBaseline = 'middle'; c.strokeStyle = cor.fundo; c.lineWidth = 4;
    for (const { e, ang, ox, oy, s, lg } of this.nomes) {
      const [x, y] = this.ponto(e); if (x < -lg || y < -lg || x > W + lg || y > H + lg) continue;
      c.save(); c.translate(x + ox, y + oy); c.rotate(ang); c.textAlign = s > 0 ? 'left' : 'right'; c.font = this.fonte(e); c.strokeText(e.nome, 0, 1); c.fillStyle = cor.tinta; c.fillText(e.nome, 0, 1); c.restore();
    }
    if (this.hora !== null) this.pintaComboios();
  }
  // comboios como num quadro de comando: etiqueta preta com o número a amarelo
  pintaComboios() {
    const { c, cor, W, H, rede } = this, w = this.grossura, r = Math.max(5, w * .8), postas = []; this.andam = [];
    const mal = new Set(rede.conflitos.filter(f => this.hora >= f.de && this.hora <= f.a).flatMap(f => [f.x.c, f.y.c]));
    c.font = `600 13px ${LETRA}`; c.textAlign = 'left';
    for (const k of rede.comboios) {
      if (this.dia !== null && k.dias[this.dia] !== '1') continue; const o = rede.onde(k, this.hora); if (!o) continue;
      const [x, y] = this.entre(o), lg = c.measureText(k.nome).width + 14; this.andam.push({ c: k, x, y }); if (x < -lg || y < -30 || x > W + lg || y > H + 30) continue;
      const lugar = [[12, -30], [12, 10], [-12 - lg, -30], [-12 - lg, 10], [-lg / 2, -38], [-lg / 2, 18]].map(([a, b]) => [x + a, y + b, lg, 21]).find(p => !postas.some(q => p[0] < q[0] + q[2] + 3 && q[0] < p[0] + p[2] + 3 && p[1] < q[1] + q[3] + 3 && q[1] < p[1] + p[3] + 3));
      if (lugar) { postas.push(lugar); c.beginPath(); c.moveTo(x, y); c.lineTo(lugar[0] + (lugar[0] > x ? 0 : lugar[0] + lg < x ? lg : lg / 2), lugar[1] + 10.5); c.lineWidth = 1.5; c.strokeStyle = cor.tinta; c.stroke(); }
      c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = mal.has(k) ? cor.vermelho : '#F4C20D'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#191C16'; c.stroke();
      if (lugar) { c.beginPath(); c.roundRect(...lugar, 4); c.fillStyle = '#191C16'; c.fill(); c.lineWidth = mal.has(k) ? 2.5 : 1; c.strokeStyle = mal.has(k) ? cor.vermelho : cor.fundo; c.stroke(); c.fillStyle = '#F4C20D'; c.fillText(k.nome, lugar[0] + 7, lugar[1] + 11.5); }
    }
  }
  entre({ a, b, u }) { // ponto do ecrã a uma fração u do caminho entre duas estações vizinhas, seguindo as dobras do esquema
    const t = a !== b && this.rede.trocos.get(`${a.id}|${b.id}`); if (!t) return this.ponto(u < .5 ? a : b);
    const pts = this.pts.get(t.l.id), i = pts.findIndex(p => p.est === a), j = pts.findIndex(p => p.est === b), p = pts.slice(Math.min(i, j), Math.max(i, j) + 1).map(q => this.ec(q)); if (i > j) p.reverse();
    const d = p.slice(1).map((q, k) => Math.hypot(q[0] - p[k][0], q[1] - p[k][1])); let s = u * d.reduce((x, y) => x + y, 0), k = 0; while (k < d.length - 1 && s > d[k]) s -= d[k++];
    const f = d[k] ? s / d[k] : 0; return [lerp(p[k][0], p[k + 1][0], f), lerp(p[k][1], p[k + 1][1], f)];
  }
  refaz() { clearTimeout(this.t); if (this.pronta && this.W) this.colocaNomes(); this.desenha(); }
  refazJa() { clearTimeout(this.t); this.t = setTimeout(() => this.refaz(), 90); this.desenha(); } // enquanto o zoom mexe só se desenha; os nomes arrumam-se quando pára

  // ---- movimento ----
  anima(ms, f, fim) { cancelAnimationFrame(this.an); if (semMovimento()) ms = 0; const t0 = performance.now(), passo = () => { const u = ms ? Math.min(1, (performance.now() - t0) / ms) : 1; f(u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2); if (u < 1) this.an = requestAnimationFrame(passo); else fim?.(); }; passo(); }
  ajuste(ests, m = this.modo) { // escala e deslocamento para caber um conjunto de estações
    const { W, H } = this, p = ests.map(e => m === 'geo' ? e.pos : this.sitio.get(e.id) ?? [0, 0]), xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const mx = Math.min(160, W * .2), mt = 74, mb = this.hora === null ? 40 : 96, k = Math.min((W - 2 * mx) / (x1 - x0 || 1e-9), (H - mt - mb) / (y1 - y0 || 1e-9), m === 'geo' ? 220 / this.vao : 44);
    return { k, x: W / 2 - (x0 + x1) / 2 * k, y: mt + (H - mt - mb) / 2 - (y0 + y1) / 2 * k };
  }
  limites(m) { const k = this.ajuste(this.rede.estacoes, m).k; return [k * .7, Math.max(m === 'geo' ? 700 / this.vao : 70, k)]; }
  vai(alvo) { const v = this.v, de = { ...v }; this.anima(380, u => { v.k = de.k * (alvo.k / de.k) ** u; const f = Math.abs(alvo.k - de.k) < 1e-9 ? u : (v.k - de.k) / (alvo.k - de.k); v.x = lerp(de.x, alvo.x, f); v.y = lerp(de.y, alvo.y, f); this.desenha(); }, () => this.refaz()); }
  enquadra(ests = this.lin ? this.lin.est : this.rede.estacoes) { if (this.pronta) this.vai(this.ajuste(ests)); }
  centra(e) { if (!this.pronta) return; const v = this.v, b = this.limites(this.modo)[1], k = Math.max(v.k, this.modo === 'esq' ? 30 : Math.min(b, v.k * 34 / (this.folga(e) || 34))), [x, y] = this.coord(e); this.vai({ k, x: this.W / 2 - x * k, y: this.H / 2 - y * k }); }
  amplia(f, x = this.W / 2, y = this.H / 2) { if (!this.pronta) return; const v = this.v, [a, b] = this.limites(this.modo), k = Math.max(a, Math.min(b, v.k * f)); v.x = x - (x - v.x) * k / v.k; v.y = y - (y - v.y) * k / v.k; v.k = k; this.refazJa(); }

  // troca de vista: a estação que está a meio do ecrã fica no mesmo sítio e a rede desdobra-se à volta dela
  async poeModo(m, animada = true) {
    const r = this.rede; this.quer = m; this.modoMudou(m); if (!r?.estacoes.length) { this.modo = m; this.mistura = m === 'esq' ? 1 : 0; return; }
    while (m === 'esq' && !this.esquema) { this.desenha(); await this.pronto; if (this.quer !== m) return; }
    const rd = this.rede, antes = this.modo, perto = animada && antes !== m && this.V[antes].k > this.ajuste(rd.estacoes, antes).k * 1.35;
    const meio = perto && rd.estacoes.reduce((a, e) => { const [x, y] = this.ponto(e), d = Math.hypot(x - this.W / 2, y - this.H / 2); return d < a.d ? { e, d, x, y, f: this.folga(e) } : a; }, { d: 1e9 });
    this.modo = m; if (!perto) this.V[m] = this.ajuste(this.lin ? this.lin.est : rd.estacoes, m);
    else { this.V[m].k = 1; const [a, b] = this.limites(m), k = Math.max(a, Math.min(b, meio.f / this.folga(meio.e))), [x, y] = this.coord(meio.e); this.V[m] = { k, x: meio.x - x * k, y: meio.y - y * k }; }
    const de = this.mistura, ate = m === 'esq' ? 1 : 0; if (this.W) this.colocaNomes();
    if (animada && this.esquema) this.anima(800, u => { this.mistura = u === 1 ? ate : lerp(de, ate, u); this.desenha(); }); else { this.mistura = ate; this.desenha(); }
  }
  tamanho(W, H, refaz = true) { const w0 = this.W, h0 = this.H, r = devicePixelRatio || 1; this.W = W; this.H = H; this.tela.width = W * r; this.tela.height = H * r; if (!this.tinha || !W) return; if (!w0) { if (this.pronta) this.V[this.modo] = this.ajuste(this.rede.estacoes); } else for (const v of Object.values(this.V)) { v.x += (W - w0) / 2; v.y += (H - h0) / 2; } if (refaz) this.refaz(); }

  achaEstacao(x, y, raio) {
    const p = (this.lin ? this.lin.est : this.rede.estacoes).reduce((m, e) => { const [a, b] = this.ponto(e), d = Math.hypot(a - x, b - y); return d < m.d ? { e, d } : m; }, { d: raio }); if (p.e) return p.e;
    return this.nomes.find(n => { const [px, py] = this.ponto(n.e), dx = x - px - n.ox, dy = y - py - n.oy, u = (dx * Math.cos(n.ang) + dy * Math.sin(n.ang)) * n.s, t = dy * Math.cos(n.ang) - dx * Math.sin(n.ang); return u > -4 && u < n.lg + 4 && Math.abs(t) < 10; })?.e ?? null;
  }
  gestos() {
    const { tela } = this, dedos = new Map(); let andou = 0, leva = null;
    tela.addEventListener('keydown', e => { const s = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key]; if (e.ctrlKey || e.metaKey) return; if (s) { this.v.x += s[0]; this.v.y += s[1]; this.desenha(); } else if (e.key === '+' || e.key === '=') this.amplia(1.3); else if (e.key === '-') this.amplia(1 / 1.3); else return; e.preventDefault(); });
    tela.addEventListener('wheel', e => { e.preventDefault(); cancelAnimationFrame(this.an); this.amplia(Math.exp(-e.deltaY * (e.deltaMode ? .05 : e.ctrlKey ? .01 : .0018)), e.offsetX, e.offsetY); }, { passive: false });
    tela.addEventListener('pointerdown', e => {
      if (!this.pronta) return; tela.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.offsetX, e.offsetY]); if (dedos.size === 1) { andou = 0; leva = this.aMover && this.modo === 'geo' ? this.achaEstacao(e.offsetX, e.offsetY, 22) : null; if (leva) leva = { e: leva, de: leva.pos }; } else if (leva) { leva.e.pos = leva.de; leva = null; }
      if (this.mistura === 0 || this.mistura === 1) cancelAnimationFrame(this.an);
    });
    tela.addEventListener('pointermove', e => {
      const a = dedos.get(e.pointerId); if (!a || !this.pronta) return; const b = [e.offsetX, e.offsetY], outro = [...dedos].find(([id]) => id !== e.pointerId)?.[1]; andou += Math.hypot(b[0] - a[0], b[1] - a[1]); dedos.set(e.pointerId, b); const v = this.v;
      if (leva) { const p = leva.e.pos = [leva.e.pos[0] + (b[0] - a[0]) / v.k, leva.e.pos[1] + (b[1] - a[1]) / v.k]; for (const pts of this.pts.values()) for (const q of pts) if (q.est === leva.e) q.g = p; this.desenha(); return; }
      const q = outro ? .5 : 1; v.x += (b[0] - a[0]) * q; v.y += (b[1] - a[1]) * q;
      if (outro) this.amplia(Math.hypot(b[0] - outro[0], b[1] - outro[1]) / (Math.hypot(a[0] - outro[0], a[1] - outro[1]) || 1), (b[0] + outro[0]) / 2, (b[1] + outro[1]) / 2); else this.desenha();
    });
    tela.addEventListener('pointercancel', e => { dedos.delete(e.pointerId); if (leva) { leva.e.pos = leva.de; leva = null; this.liga(); this.desenha(); } });
    tela.addEventListener('pointerup', e => {
      if (!dedos.delete(e.pointerId)) return; const l = leva; leva = null; if (l && andou > 6) return this.move(l.e, ...l.e.pos); if (l) l.e.pos = l.de; if (andou > 6 || dedos.size || !this.pronta) return;
      const t = this.hora !== null && this.andam?.reduce((m, o) => { const d = Math.hypot(o.x - e.offsetX, o.y - e.offsetY); return d < m.d ? { o, d } : m; }, { d: 12 }).o; if (t) return this.escolhe(null, t.c);
      this.escolhe(this.achaEstacao(e.offsetX, e.offsetY, e.pointerType === 'touch' ? 26 : 16), null);
    });
  }
}
