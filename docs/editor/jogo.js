// O jogo gravado do NIMBY Rails por dentro: vias, estações, linhas, comboios, horários e etiquetas, lidos registo a registo, e como se escrevem.
// Cada registo é [lugares][números][quantos vivos][fichas]. Um número é tipo·2^48 + lugar·2^16 + geração, e no ficheiro vem a dobrar, em varint: tem sempre 8 bytes e o último é o tipo.
// Só se escreve uma ficha que, lida e escrita outra vez, dê os mesmos bytes. O que não se conhece passa como está.
const ESTADO0 = [0, 0, 0, 0, 0, 182, 217, 219, 224, 13, 0, 0, 130, 153, 172, 29], CAUDA_EST = [0, 0, 0, 0, 128, 63, 67, 22, 178, 62, 0, 168, 195, 1, 1, 0, 0, 0, 0, 1]; // uma estação sem ninguém à espera, e o fim da ficha de uma estação acabada de fazer
const JT = { via: 1, est: 2, lin: 4, com: 5, hor: 6, sin: 8 }, idNb = (t, s, g = 1) => t * 2 ** 49 + s * 131072 + g * 2, tipoId = v => Math.floor(v / 2 ** 49), lugarId = v => Math.floor(v % 2 ** 49 / 131072), hexNb = v => '0x' + (v / 2).toString(16), deHex = h => parseInt(h, 16) * 2;
const MERC = 6378137, paraMerc = (lat, lon) => [MERC * lon * Math.PI / 180, MERC * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360))], deMerc = (x, y) => [(2 * Math.atan(Math.exp(y / MERC)) - Math.PI / 2) * 180 / Math.PI, x / MERC * 180 / Math.PI], escMerc = y => 1 / Math.cosh(y / MERC); // metros no chão por unidade do mapa
const f32 = v => [...new Uint8Array(Float32Array.of(v).buffer)], f64 = v => [...new Uint8Array(Float64Array.of(v).buffer)], txtNb = s => { const b = new TextEncoder().encode(s ?? ''); return [...uvNb(b.length), ...b]; }, listaNb = l => [...uvNb(l.length), ...l.flatMap(uvNb)], ZERO = n => Array(n).fill(0), hexB = h => h.match(/../g).map(x => parseInt(x, 16));
const nivelNb = v => v % 2 ? -(v + 1) / 2 : v / 2, deNivel = n => n < 0 ? -2 * n - 1 : 2 * n;

// ---- a curva do jogo ----
// Cada ponto (c) manda num pedaço de via, da fronteira com o ponto anterior (a) à fronteira com o seguinte (b). A curva é a de Hobby: passa nas fronteiras e só se chega ao ponto.
// O peso (w) diz onde fica a fronteira entre um ponto e o seguinte: .5 é a meio. O que é do ponto (nível, velocidade, tipo, plataforma) vale no pedaço inteiro. Conferido ao milímetro em 3400 agulhas e 1100 paragens feitas no jogo
const entreNb = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
function curvaNb(a, c, b, n = 24) { // [{ x, y, m }]: m é o caminho feito desde a, na medida do mapa
  const r = [{ x: a.x, y: a.y, m: 0 }], poe = (x, y) => { const u = r.at(-1); r.push({ x, y, m: u.m + Math.hypot(x - u.x, y - u.y) }); }, igual = (p, q) => p.x === q.x && p.y === q.y, { sin, cos, atan2 } = Math, dir = (p, q) => atan2(q.y - p.y, q.x - p.x), volta = x => atan2(sin(x), cos(x)), f = dir(a, b), t = volta(dir(a, c) - f), p = volta(f - dir(c, b));
  if (igual(a, c) || igual(b, c) || Math.abs(t) + Math.abs(p) < 1e-6) { poe(b.x, b.y); return r; }
  const d = Math.hypot(b.x - a.x, b.y - a.y) / 3, h = (5 ** .5 - 1) / 2, k = 2 ** .5 * (sin(t) - sin(p) / 16) * (sin(p) - sin(t) / 16) * (cos(t) - cos(p)), R = d * (2 + k) / (1 + h * cos(t) + (1 - h) * cos(p)), S = d * (2 - k) / (1 + h * cos(p) + (1 - h) * cos(t)), P = [a, { x: a.x + R * cos(f + t), y: a.y + R * sin(f + t) }, { x: b.x - S * cos(f - p), y: b.y - S * sin(f - p) }, b];
  for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u, B = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u]; poe(P.reduce((m, q, i) => m + q.x * B[i], 0), P.reduce((m, q, i) => m + q.y * B[i], 0)); } return r;
}
const naCurva = (l, t) => { const m = l.at(-1).m * t; let i = 1; while (i < l.length - 1 && l[i].m < m) i++; return entreNb(l[i - 1], l[i], (m - l[i - 1].m) / (l[i].m - l[i - 1].m || 1)); };
// em que troço cai uma agulha, e a que parte dele: { s: o ponto onde o troço começa, f: de 0 a 1 }. lt conta ao longo do pedaço do ponto a que ela se liga
const ondeLiga = (V, o) => { const p = V.get(o.liga); if (!p) return null; const ant = V.get(p.ant), seg = V.get(p.seg), mm = (a, b) => a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0, A = mm(ant, p) * (1 - (ant?.w ?? 0)), B = mm(p, seg) * p.w, k = o.lt * (A + B), s = ant && (k < A || !seg) ? ant : p; return s.seg ? { s, f: s === p ? (k - A) / (B || 1) * p.w : 1 - (1 - k / A) * (1 - ant.w) } : null; };
const MARCA_VIA = '\0\0\0\0\0\0\x04@\0\0\0\0\0\0\0@', utf8Nb = t => new TextDecoder().decode(Uint8Array.from(t, c => c.charCodeAt(0)));
class JogoNb {
  constructor(sv) { this.sv = sv; this.b = sv.b; this.v = sv.v; this.s = sv.s; this.falhas = {}; }
  // ---- achar e ler os registos ----
  acha(k, de = 0) { // o registo de um tipo: o primeiro sítio com a lista de números certa, seguida da ficha do primeiro
    const re = new RegExp(`[\\x80-\\xff]{7}\\x0${k}`, 'g'), { b, sv } = this; re.lastIndex = de; let m;
    while ((m = re.exec(this.s))) {
      const q = m.index, v = sv.u(q)[0], s = lugarId(v); if (tipoId(v) !== k || s > 5000) continue; let p = q; for (let i = 0; i < s && p > 0; i++) { p--; while (p > 0 && b[p - 1] > 127) p--; } // para trás, pelos lugares vazios
      for (let r = 1; r < 4 && p - r >= 0; r++) try { const [n, z] = sv.u(p - r); if (z !== p || n <= s || n > 5e6) continue; const o = this.lugares(p - r, k); if (!o || !o.vivos.length) continue; if (sv.u(o.r)[0] !== o.vivos[0]) continue; return o; } catch { /* não é aqui */ }
    } return null;
  }
  lugares(p0, k) { const { sv } = this; let [n, p] = sv.u(p0); const a = p, ids = [], vivos = []; for (let i = 0; i < n; i++) { let v; [v, p] = sv.u(p); ids.push(v); if (tipoId(v) === k && lugarId(v) === i) vivos.push(v); } const z = p, [m, r] = sv.u(p); return m === vivos.length ? { p: p0, a, z, n, ids, vivos, m, r } : null; }
  get rv() { return this._rv ??= this.lugares(0, JT.via) ?? this.acha(JT.via) ?? { p: 0, a: 1, z: 1, n: 0, ids: [], vivos: [], m: 0, r: 2 }; }
  no(p) { // um ponto de via: a parte que se conhece
    const { b, v, sv } = this, o = { p }; [o.id, p] = sv.u(p); o.est = b[p]; o.pe = p++; if (o.est > 1) return null; o.pt = p; [o.tipo, p] = sv.u(p); o.pn = p; [o.niv, p] = sv.u(p); o.zn = p; o.dir = b[p++]; if ((o.dir !== 1 && o.dir !== 255) || o.tipo % 2 || o.niv > 200) return null;
    [o.ant, p] = sv.u(p); [o.seg, p] = sv.u(p); if ((o.ant && tipoId(o.ant) !== 1) || (o.seg && tipoId(o.seg) !== 1) || b[p]) return null; o.vmax = v.getFloat32(p + 1, true); o.x = v.getFloat64(p + 5, true); o.y = v.getFloat64(p + 13, true); o.w = v.getFloat32(p + 25, true); if (!(o.vmax >= 0 && o.vmax <= 400) || !(Math.abs(o.x) < 2.01e7) || !(Math.abs(o.y) < 3e7) || !o.x) return null; p += 29; [o.esta, p] = sv.u(p); if (o.esta && tipoId(o.esta) !== 2) return null; [o.plat, p] = sv.u(p); o.q = p; return o;
  }
  get vias() { // Map(número → ponto)
    if (this._vias) return this._vias; const M = this._vias = new Map(), { rv, s } = this; let p = rv.r; rv.vivos.forEach((id, i) => { const k = i ? String.fromCharCode(...uvNb(id)) : null, u = p; let o = null; if (!i) o = this.no(p); else for (let q = s.indexOf(k, p); q >= 0; q = s.indexOf(k, q + 1)) { o = this.no(q); if (o) break; if (q > u + 60000) break; } if (!o) throw Error('Não consegui ler as vias deste jogo.'); if (i) M.get(rv.vivos[i - 1]).z = o.p; M.set(id, o); p = o.q; });
    this._fimV = null; return M;
  }
  fimVia(o) { // onde acaba a ficha de um ponto de via: nome, quatro sinais, choques, sinais, ligações. Uma ponta que é agulha diz a que ponto se liga (liga) e em que sítio dele (lt: .5 é o próprio ponto)
    const { sv, b } = this, u = () => { let n; [n, p] = sv.u(p); return n; }, sal = () => { while (b[p] > 127) p++; p++; }; let p = sv.t(o.q)[1] + 4; for (let i = 0; i < 4; i++) for (let n = u(); n; n--) { sal(); sal(); p += 36; } for (let n = u(); n; n--) sal(); o.liga = u(); o.lt = this.v.getFloat64(p, true); o.ld = b[p + 8]; p += 9; for (let k = 0; k < 2; k++) for (let n = u(); n; n--) sal(); sal(); sal(); p += 13; for (let n = u(); n; n--) sal(); return p + 4;
  }
  // um registo onde ainda não há nada: num jogo novo faltam estações, linhas ou horários, e escreve-se no sítio deles
  vago(p, k) { const r = p >= 0 && this.lugares(p, k); if (!r || r.m) throw Error('Não encontrei neste jogo o sítio para escrever. Constrói nele uma estação e uma linha, grava e tenta outra vez.'); r.fim = r.r; return r; }
  zeros(p, n) { for (let i = 0; i < n; i++) if (this.b[p + i]) return false; return p >= 0; }
  onde(k) { // o registo, ou o sítio dele se estiver vazio
    const { b, s } = this, V = v => String.fromCharCode(...uvNb(v)); if (k === 'via') return this.rv; if (k === 'est') { if (this.re) { this.estacoes; return this.re; } const u = [...this.vias.values()].at(-1); return this._re = this.vago(u ? this.fimVia(u) : this.rv.r, JT.est); }
    if (k === 'lin') { if (this.rl) { this.linhas; return this.rl; } const p = this.onde('est').fim; if (!this.zeros(p, 2)) throw Error('Não encontrei neste jogo o sítio para escrever. Constrói nele uma linha, grava e tenta outra vez.'); return this._rl = this.vago(p + 2, JT.lin); }
    if (this.rh) { this.horarios; return this.rh; } const f = this.onde('lin').fim; if (!this.rc) return this._rh = this.vago(this.vago(f, JT.com).r, JT.hor); let a = this.acha(JT.sin, this.rc.r)?.p ?? s.indexOf(V(this.rc.m) + V(this.rc.vivos[0]), this.rc.r) - 2; if (a < 0 || !this.zeros(a - 4, 4)) a = -1; return this._rh = this.vago(a - 4, JT.hor);
  }
  get re() { if (this._re !== undefined) return this._re; const M = this.vias, u = [...M.values()].at(-1); return this._re = this.acha(JT.est, u?.q ?? 0); }
  get estacoes() { // Map(número → { id, x, y, nome ('' se for o que o jogo escolheu), tags, vias })
    if (this._est) return this._est; const M = this._est = new Map(), r = this.re; if (!r) return M; let p = r.r; const { sv, v, b } = this; for (const id of r.vivos) { const o = { p, id: 0 }; [o.id, p] = sv.u(p); if (o.id !== id) throw Error('Não consegui ler as estações deste jogo.'); [o.dono, p] = sv.u(p); p++; o.x = v.getFloat64(p, true); o.y = v.getFloat64(p + 8, true); p += 16; o.pnm = p; [o.nome, p] = sv.t(p); o.auto = b[p++]; [o.nv, p] = sv.u(p); o.ptg = p; o.tags = []; let n; [n, p] = sv.u(p); while (n--) { let t; [t, p] = sv.u(p); o.tags.push(t); } o.ztg = p; o.vias = []; [n, p] = sv.u(p); while (n--) { let t; [t, p] = sv.u(p); o.vias.push(t); } o.cauda = p; const z = this.fimEst(p, r, id); o.z = z; p = z; M.set(id, o); } r.fim = p; return M;
  }
  fimEst(p, r, id) { const k = r.vivos[r.vivos.indexOf(id) + 1]; if (!k) return p + 20; const q = this.s.indexOf(String.fromCharCode(...uvNb(k)), p); if (q < 0 || q > p + 2000) throw Error('Não consegui ler as estações deste jogo.'); return q; }
  get rl() { return this._rl !== undefined ? this._rl : this._rl = this.acha(JT.lin, (this.estacoes, this.re?.fim ?? 0)); }
  ponto(p) { const { b, v, sv } = this, r = {}; [r.id, p] = sv.u(p); if (r.id && tipoId(r.id) !== 1) throw Error('via'); r.t = v.getFloat64(p, true); r.dir = b[p + 8]; r.um = b[p + 9]; return [r, p + 10]; }
  plata(p) { const o = {}; [o.a, p] = this.ponto(p); [o.b, p] = this.ponto(p); o.c = this.v.getFloat32(p, true); o.f = [this.b[p + 4], this.b[p + 5]]; return [o, p + 6]; }
  linha(p) { // uma linha inteira
    const { b, sv } = this, o = { p }, L = () => { let n; [n, p] = sv.u(p); if (n > 5000) throw Error('linha'); const l = []; while (n--) { let x; [x, p] = sv.u(p); l.push(x); } return l; }, U = () => { let x; [x, p] = sv.u(p); return x; }, B = n => { const r = b.slice(p, p + n); p += n; return r; }, V = n => Array.from({ length: n }, U); /* números que costumam ser pequenos, mas que passam de um byte: numa linha nova o jogo escreve 7200 em m5 */
    o.id = U(); o.dono = U(); o.mae = U(); o.filhas = L(); o.ord = U(); o.hor = U(); o.nome = ''; [o.nome, p] = sv.t(p); [o.cod, p] = sv.t(p); [o.curto, p] = sv.t(p); o.cor = U(); o.m1 = V(3); o.tags = L(); o.herd = L(); o.m2 = V(9); let n = U(); if (n > 3000) throw Error('linha'); o.par = [];
    for (let i = 0; i < n; i++) { const s = {}; [s.via, p] = this.plata(p); s.i = U(); s.copia = U(); s.perc = U(); s.cheg = U(); s.part = U(); s.z0 = b[p++]; s.dist = this.v.getFloat32(p, true); s.vel = this.v.getFloat32(p + 4, true); p += 8; s.modo = B(8); s.stop = U(); s.z1 = b[p++]; let m = U(); if (m > 200) throw Error('linha'); s.sec = []; while (m--) { let x; [x, p] = this.plata(p); s.sec.push(x); } s.uid = U(); s.est = U(); s.m3 = V(4); if (s.i !== i * 2 || tipoId(s.est) !== 2) throw Error('linha'); o.par.push(s); }
    o.fora = L(); o.z2 = U(); o.tot = [U(), U(), U(), U()]; o.z3 = b[p++]; o.geo = B(40); o.fixo = this.v.getFloat64(p, true); o.km = this.v.getFloat64(p + 8, true); p += 16; o.m4 = B(18); o.ref = U(); o.stopdef = U(); o.xx = U(); o.m5 = V(4); n = U(); o.mapa = []; while (n--) { const e = U(); o.mapa.push([e, L()]); } n = U(); o.sel = []; while (n--) o.sel.push([U(), U()]); o.m6 = V(6); o.z = p; if (o.ref && tipoId(o.ref) !== 5) throw Error('linha'); return o;
  }
  static bPonto(r) { return [...uvNb(r.id), ...f64(r.t), r.dir, r.um]; }
  static bPlata(o) { return [...JogoNb.bPonto(o.a), ...JogoNb.bPonto(o.b), ...f32(o.c), ...o.f]; }
  static bLinha(o) {
    const r = [uvNb(o.id), uvNb(o.dono), uvNb(o.mae), listaNb(o.filhas), uvNb(o.ord), uvNb(o.hor), txtNb(o.nome), txtNb(o.cod), txtNb(o.curto), uvNb(o.cor), ...o.m1.map(uvNb), listaNb(o.tags), listaNb(o.herd), ...o.m2.map(uvNb), uvNb(o.par.length)]; for (const s of o.par) r.push(JogoNb.bPlata(s.via), uvNb(s.i), uvNb(s.copia), uvNb(s.perc), uvNb(s.cheg), uvNb(s.part), [s.z0], f32(s.dist), f32(s.vel), s.modo, uvNb(s.stop), [s.z1], uvNb(s.sec.length), ...s.sec.map(JogoNb.bPlata), uvNb(s.uid), uvNb(s.est), ...s.m3.map(uvNb));
    r.push(listaNb(o.fora), uvNb(o.z2), ...o.tot.map(uvNb), [o.z3], o.geo, f64(o.fixo), f64(o.km), o.m4, uvNb(o.ref), uvNb(o.stopdef), uvNb(o.xx), ...o.m5.map(uvNb), uvNb(o.mapa.length), ...o.mapa.map(([e, l]) => [...uvNb(e), ...listaNb(l)]), uvNb(o.sel.length), ...o.sel.map(([a, c]) => [...uvNb(a), ...uvNb(c)]), ...o.m6.map(uvNb)); return r.flatMap(x => [...x]);
  }
  iguais(p, l) { for (let i = 0; i < l.length; i++) if (this.b[p + i] !== l[i]) return false; return true; }
  get linhas() { // Map(número → linha). As que não se deixam ler e escrever igual ficam de fora, com «so» a dizer que só se leem
    if (this._lin) return this._lin; const M = this._lin = new Map(), r = this.rl; if (!r) return M; let p = r.r; for (const id of r.vivos) { let o; try { o = this.linha(p); } catch { throw Error('Não consegui ler as linhas deste jogo.'); } if (o.id !== id) throw Error('Não consegui ler as linhas deste jogo.'); const w = JogoNb.bLinha(o); o.so = w.length !== o.z - o.p || !this.iguais(o.p, w); M.set(id, o); p = o.z; } r.fim = p; return M;
  }
  get rc() { return this._rc !== undefined ? this._rc : this._rc = this.acha(JT.com, (this.linhas, this.rl?.fim ?? this.re?.fim ?? 0)); }
  get comboios() { // Map(número → { nome, cod, tags, modo: 2 segue o horário, 4 parado no depósito, pm: onde está })
    if (this._com) return this._com; const M = this._com = new Map(), r = this.rc; if (!r) return M; const { sv, b, s } = this; let p = r.r; r.vivos.forEach((id, i) => { const o = { p, id }, L = () => { let n; [n, p] = sv.u(p); if (n > 300) throw Error('Não consegui ler os comboios deste jogo.'); const l = []; while (n--) { let t; [t, p] = sv.u(p); l.push(t); } return l; }; p = sv.u(sv.u(p)[1])[1]; o.pnm = p; [o.nome, p] = sv.t(p); [o.cod, p] = sv.t(p); o.znm = p; while (b[p++] > 127); p++; L(); p = sv.u(p)[1]; o.ptg = p; o.tags = L(); o.ztg = p; if (!b[p] && b[p + 1] < 8) { o.pm = p + 1; o.modo = b[p + 1]; } const k = r.vivos[i + 1], t = k && String.fromCharCode(...uvNb(k)); let q = k ? s.indexOf(t, p) : -1; while (q > 0) { try { const w = sv.t(sv.u(q + 8)[1])[0]; if (w.length < 200 && !/[\0-\x1f\ufffd]/.test(w)) break; } catch { /* não é aqui */ } q = s.indexOf(t, q + 1); } if (k && q < 0) throw Error('Não consegui ler os comboios deste jogo.'); o.z = k ? q : null; M.set(id, o); p = q; }); return M;
  }
  get sinais() { // [{ via, t }]: em que ponto de via está cada sinal
    if (this._sin) return this._sin; const l = this._sin = [], r = this.acha(JT.sin); if (!r) return l; const { sv, s } = this; let p = r.r; for (const id of r.vivos) { const q = s.indexOf(String.fromCharCode(...uvNb(id)), p); if (q < 0) break; let k = q + 10, via; for (let i = 0; i < 2; i++) { while (this.b[k] > 127) k++; k++; } [via, k] = sv.u(k); if (tipoId(via) === JT.via) l.push({ via, t: this.v.getFloat64(k, true) }); p = q + 10; } return l;
  }
  get dono() { const l = this.re ?? this.acha(JT.lin); return this._dono ??= l ? this.sv.u(this.sv.u(l.r)[1])[0] : 20817 * 2; } // a empresa do jogador
  get rh() { return this._rh !== undefined ? this._rh : this._rh = this.acha(JT.hor, this.rc?.r ?? this.rl?.fim ?? 0); }
  // um horário: listas, intervalos, turnos e comboios. As linhas têm cada uma o seu automático (auto)
  horario(p) {
    const { b, sv } = this, o = { p }, U = () => { let x; [x, p] = sv.u(p); return x; }, L = (k = 1) => { let n = U(); if (n > 20000) throw Error('horário'); const l = []; while (n--) l.push(k > 1 ? [U(), U()] : U()); return l; }; o.id = U(); o.dono = U(); o.pnm = p; [o.nome, p] = sv.t(p); [o.cod, p] = sv.t(p); o.cor = U(); o.x1 = U(); o.tags = L(); o.zc = p; o.x2 = U(); o.auto = U(); o.x3 = U(); o.x4 = U(); o.pn = p; let n = U(); if (n > 20000) throw Error('horário'); o.L = [];
    while (n--) { const l = { p }; l.k = U(); if (U() !== l.k) throw Error('lista'); l.pnm = p; [l.nome, p] = sv.t(p); l.pm = p; let m = U(); if (m > 5000) throw Error('lista'); l.o = []; while (m--) { let x; [x, p] = sv.ordem(p); l.o.push(x); } l.z = p; o.L.push(l); }
    o.pg = p; o.G = []; for (let g = 0; g < 10; g++) o.G.push([U(), U(), U(), U()]); o.pT = p; n = U(); if (n > 20000) throw Error('turnos'); o.T = []; while (n--) { const t = { p }; t.id = U(); if (U() !== t.id) throw Error('turno'); t.x = U(); [t.nome, p] = sv.t(p); t.y = U(); t.tags = L(); t.pe = p; let m = U(); if (m > 5000) throw Error('turno'); t.e = []; while (m--) { const e = { p }; e.x = U(); if (U() !== e.x) throw Error('turno'); e.k = U(); e.off = U(); e.z = p; t.e.push(e); } t.ze = p; t.w = []; for (let j = 0; j < 32; j++) t.w.push(U()); t.z = p; o.T.push(t); }
    o.pt = p; o.tur = L(); o.com = L(); o.com2 = L(); o.ct = L(2); o.tc = L(2); o.zt = p; if (b[p] || b[p + 1]) throw Error('horário'); p = sv.t(sv.t(p + 2)[1])[1]; if (b[p + 1] !== 1) throw Error('horário'); o.z = p + 2; return o;
  }
  get horarios() { // Map(número → horário)
    if (this._hor) return this._hor; const M = this._hor = new Map(), r = this.rh; if (!r) return M; let p = r.r, falha = 0; const { s } = this; r.vivos.forEach((id, i) => { let o = null; try { o = this.horario(p); } catch { /* um horário com outra forma: salta-se */ } if (o && o.id === id) { M.set(id, o); p = o.z; } else { falha++; const k = r.vivos[i + 1], q = k ? s.indexOf(String.fromCharCode(...uvNb(k)), p + 8) : -1; p = q < 0 ? p : q; o = null; } }); r.fim = falha && !M.has(r.vivos.at(-1)) ? null : p; this.falhas.hor = falha; return M;
  }
  // o estado de cada estação (quem lá espera), num registo à parte, a seguir aos horários: [quantas][número, estado]
  get estados() {
    if (this._es) return this._es; this.estacoes; this.horarios; const { s, sv } = this, V = v => String.fromCharCode(...uvNb(v)); if (!this.re?.m) { const h = this.onde('hor'), t = this.rc?.vivos ?? [], p = t.length ? s.indexOf(V(t.length) + V(t[0]) + '\0\0', h.fim) - 1 : this.zeros(h.fim, 6) ? h.fim + 5 : -1; if (p < h.fim || this.b[p]) throw Error('Não consegui ler o estado das estações deste jogo.'); return this._es = { p, a: p + 1, z: p + 1, n: 0, em: new Map(), vazio: ESTADO0 }; } const ids = this.re.vivos, f = this.rh?.fim ?? this.rc?.r ?? this.re.fim, p = ids.length ? s.indexOf(V(ids.length) + V(ids[0]), f) : f; if (p < 0) throw Error('Não consegui ler o estado das estações deste jogo.');
    const em = new Map(); let q = sv.u(p)[1], vazio = null; ids.forEach((id, i) => { const k = V(id); if (!s.startsWith(k, q)) throw Error('Não consegui ler o estado das estações deste jogo.'); const a = q + k.length, z = i + 1 < ids.length ? s.indexOf(V(ids[i + 1]) + '\0\0', a) : null; em.set(id, [a, z]); if (z && z - a === 16 && s.startsWith('\0\0\0\0\0', a)) vazio ??= [...this.b.subarray(a, z)]; q = z; });
    const u = em.get(ids.at(-1)), t = this.rc?.vivos ?? [], z = t.length ? s.indexOf(V(t.length) + V(t[0]), u?.[0] ?? p) : (u ? u[0] + 16 : p + 1); if (z < 0) throw Error('Não consegui ler o estado das estações deste jogo.'); if (u) u[1] = z; return this._es = { p, a: sv.u(p)[1], z, n: ids.length, em, vazio: vazio ?? ESTADO0 };
  }
  // etiquetas: [última][quantas][número a dobrar duas vezes, mãe, nome, quatro números][índice mãe→filha]
  get etiquetas() {
    if (this._tag !== undefined) return this._tag; this._tag = null; const { s } = this, k = '\xca\x01\xca\x01\x00\x0aTrain role'; for (let i = s.indexOf(k); i >= 0; i = s.indexOf(k, i + 1)) for (let a = i - 3; a > Math.max(0, i - 200000); a--) { const r = this.lesTags(a); if (r) return this._tag = r; } return null;
  }
  lesTags(p) { try { const { sv } = this, a = p; let ult, n; [ult, p] = sv.u(p); if (ult % 2 || ult < 20000 || ult > 2e7) return null; [n, p] = sv.u(p); if (n < 20 || n > 5000) return null; { const [x, q] = sv.u(p); if (!x || sv.u(q)[0] !== x) return null; } const d = []; for (let j = 0; j < n; j++) { const o = {}; let k; [o.id, p] = sv.u(p); [k, p] = sv.u(p); if (k !== o.id || !k || k > ult) return null; [o.mae, p] = sv.u(p); [o.nome, p] = sv.t(p); o.c = []; for (let q = 0; q < 4; q++) { let x; [x, p] = sv.u(p); o.c.push(x); } d.push(o); } let m; [m, p] = sv.u(p); if (m !== n) return null; const ix = []; while (m--) { let x, y; [x, p] = sv.u(p); [y, p] = sv.u(p); ix.push([x, y]); } const ids = new Set(d.map(o => o.id)); if (ix.some(([, y]) => !ids.has(y))) return null; return { p: a, z: p, ult, d, ix }; } catch { return null; } }
  tag(id) { return this._tn ??= new Map((this.etiquetas?.d ?? []).map(o => [o.id, o])), this._tn.get(id) ?? null; }
  caminhoTag(id) { const r = []; for (let o = this.tag(id), k = 0; o && k < 12; o = this.tag(o.mae), k++) r.unshift(o.nome); return r; }
  // ---- plataformas ----
  // as vias que o jogo conhece, com as dos mods: Map(número → { id, nome, mod, v: km/h, f: fator da curva, usa: quantos pontos de via a usam, p: preço por km em [viaduto, superfície, túnel], e: vezes o preço nas plataformas })
  // O número muda de jogo para jogo; o id não. Cada camada traz velocidade, fator da curva, preço por metro, vezes nas estações e nas oficinas, e três constantes, que servem de marca
  get tiposVia() {
    if (this._tv) return this._tv; const { s, sv, v } = this, T = this._tv = new Map(), t0 = s.indexOf('\x0ewaw_track_hs_1'), L = []; if (t0 < 0) return T; const lt = (p, z) => { let n; [n, p] = sv.u(p); return n > 0 && n < 120 && p + n <= z ? [utf8Nb(s.slice(p, p + n)), p + n] : null; };
    const usa = new Map(); for (const o of this.vias.values()) usa.set(o.tipo / 2, (usa.get(o.tipo / 2) ?? 0) + 1);
    for (let i = s.indexOf(MARCA_VIA, t0); i > 0; i = s.indexOf(MARCA_VIA, i + 16)) L.push(i - 48); for (let k = 0; k + 2 < L.length; k++) { const z = L[k]; for (let p = z - 9; p >= 0 && p > z - 300; p--) { const a = lt(p, z); if (!a || this.b[a[1]] !== 1) continue; let [n, q] = sv.u(a[1] + 1); if (n < 2 || n % 2) continue; const nome = lt(q, z), loc = nome && lt(nome[1], z); if (!loc) continue; let [et, r] = sv.u(loc[1]); while (et-- > 0 && r) r = lt(r, z)?.[1]; if (r !== z) continue;
      const g = (c, d) => v.getFloat64(L[k + c] + d, true), id = a[0], m = s.indexOf(String.fromCharCode(id.length) + id, t0), h = [...s.slice(Math.max(0, m - 30000), m).matchAll(/\x04[\x06-\x0c]\d{6,12}/g)].at(-1), mod = h && lt(m - Math.min(m, 30000) + h.index + h[0].length, m)?.[0]; T.set(n / 2, { id, nome: nome[0], mod: mod ?? '', v: Math.round(g(1, 0) * 3.6), f: g(1, 8), p: [0, 1, 2].map(c => Math.round(g(c, 16) * 1000)), e: g(1, 24), usa: usa.get(n / 2) ?? 0 }); k += 2; break; } } return T;
  }
  get plataformas() { // Map('estação|índice' → { est, i, nos: [seguidos], m: comprimento })
    if (this._pl) return this._pl; const M = this._pl = new Map(); for (const o of this.vias.values()) if (o.esta) { const k = `${o.esta}|${o.plat / 2}`; (M.get(k) ?? M.set(k, { est: o.esta, i: o.plat / 2, nos: [] }).get(k)).nos.push(o); } for (const q of M.values()) { q.m = 0; for (const o of q.nos) q.m += this.metros(o); } return M;
  }
  peca(o) { const a = this.vias.get(o.ant), b = this.vias.get(o.seg); return curvaNb(a ? entreNb(a, o, a.w) : o, o, b ? entreNb(o, b, o.w) : o); } // o pedaço de via de um ponto
  // a velocidade a que se pode passar no pedaço de um ponto, em km/h: a do tipo de via, a que lá puseram, e a da curva, que é o fator da via vezes a raiz do raio médio. Conferido em 300 troços de jogos do João
  vmaxDe(o) { const M = this._vm ??= new Map(); let r = M.get(o.id); if (r === undefined) { const T = this.tiposVia.get(o.tipo / 2), c = this.peca(o); let g = 0; for (let i = 2; i < c.length; i++) { const x = c[i - 1].x - c[i - 2].x, y = c[i - 1].y - c[i - 2].y, u = c[i].x - c[i - 1].x, v = c[i].y - c[i - 1].y; g += Math.abs(Math.atan2(x * v - y * u, x * u + y * v)); } M.set(o.id, r = Math.min(T?.v ?? 160, o.vmax * 3.6 || Infinity, (T?.f ?? 5.21) * Math.sqrt(c.at(-1).m * escMerc(o.y) / Math.max(g, 1e-9)))); } return r; }
  metros(o) { return this.peca(o).at(-1).m * escMerc(o.y); }
  nomePlat(q) { return String(q.i + 1); }
  platDe(pl) { const n = this.vias.get(pl.a.id) ?? this.vias.get(pl.b.id); if (!n?.esta) { const m = this.vias.get(pl.b.id); return m?.esta ? `${m.esta}|${m.plat / 2}` : null; } return `${n.esta}|${n.plat / 2}`; }
}
SaveNb.prototype.j = null; Object.defineProperty(SaveNb.prototype, 'jogoNb', { get() { return this._jnb ??= new JogoNb(this); } });
