// Esquema tipo metro: estações à mesma distância umas das outras e linhas só na horizontal, na vertical e a 45 graus.
// Cada troço entre dois nós (entroncamento ou fim de linha) é um traçado simples numa grelha; o recozimento simulado
// mexe nos nós até haver poucas dobras, nenhum cruzamento a mais e espaço para os nomes, sem perder a orientação do mapa.
// É um gerador para a página não bloquear: pára em `yield` de tempos a tempos e no fim devolve o traço de cada linha.
// Só usa contas com arredondamento garantido (+ - * / e raiz): exp, atan2 e hypot variam entre browsers e davam outro desenho no telemóvel.
function* fazEsquema(rede) {
  let semente = 47; // fixa: o mesmo ficheiro dá sempre o mesmo esquema
  const acaso = () => { semente = semente + 0x6D2B79F5 | 0; let t = Math.imul(semente ^ semente >>> 15, 1 | semente); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const um = lista => lista[Math.floor(acaso() * lista.length)];

  // sem posições no ficheiro, cada linha começa como uma reta horizontal à escala
  const geo = e => rede.temPosicoes ? e.pos : [+e.km[e.linhas[0]] * 10, rede.linhas.findIndex(l => l.id === e.linhas[0]) * 100];
  const no = new Map(), nos = [], trocos = [], segue = [];
  const idNo = e => { if (!no.has(e)) { no.set(e, nos.length); nos.push(e); segue.push([]); } return no.get(e); };
  for (const l of rede.linhas) {
    let ini = 0, anterior = -1;
    l.est.forEach((e, i) => {
      if (!i || (e.linhas.length < 2 && i < l.est.length - 1)) return;
      const t = { a: idNo(l.est[ini]), b: idNo(e), est: l.est.slice(ini, i + 1), l };
      if (anterior >= 0) segue[t.a].push([anterior, trocos.length]);
      anterior = trocos.push(t) - 1; ini = i;
    });
    if (l.est.length === 1) idNo(l.est[0]);
  }
  const N = nos.length, M = trocos.length, A = trocos.map(t => t.a), B = trocos.map(t => t.b), L = trocos.map(t => t.est.length - 1);
  const dist = (dx, dy) => Math.sqrt(dx * dx + dy * dy), unit = (p, q) => { const d = dist(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; };
  const G = trocos.map(t => unit(geo(nos[t.a]), geo(nos[t.b]))); // direção de cada troço no mapa
  const incid = nos.map((_, v) => trocos.flatMap((t, e) => t.a === v || t.b === v ? [e] : []));

  // ponto de partida: cada troço quer ter tantas unidades como intervalos entre estações, na direção que tem no mapa
  const escala = L.reduce((s, x) => s + x, 0) / (trocos.reduce((s, t) => s + dist(geo(nos[t.a])[0] - geo(nos[t.b])[0], geo(nos[t.a])[1] - geo(nos[t.b])[1]), 0) || 1);
  const x = nos.map(e => geo(e)[0] * escala), y = nos.map(e => geo(e)[1] * escala);
  for (let k = 0; k < 600; k++) for (let v = 0; v < N; v++) {
    let sx = 0, sy = 0, sw = 0;
    for (const e of incid[v]) { const w = 1 / (L[e] * L[e]), s = A[e] === v ? -1 : 1, o = s < 0 ? B[e] : A[e]; sx += w * (x[o] + s * L[e] * G[e][0]); sy += w * (y[o] + s * L[e] * G[e][1]); sw += w; }
    if (sw) { x[v] = sx / sw; y[v] = sy / sw; }
  }
  const X = Int32Array.from(x, Math.round), Y = Int32Array.from(y, Math.round);

  // traçado de um troço (até 4 pontos em P): F escolhe por onde dobra
  const F = new Uint8Array(M), P = new Int32Array(M * 8), NP = new Uint8Array(M), DA = new Uint8Array(M), DB = new Uint8Array(M), LEN = new Float64Array(M), DOBRA = new Float64Array(M), CX0 = new Int32Array(M), CX1 = new Int32Array(M), CY0 = new Int32Array(M), CY1 = new Int32Array(M);
  const VEC = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], DIR = [5, 6, 7, 4, 8, 0, 3, 2, 1], dir = (dx, dy) => DIR[(Math.sign(dy) + 1) * 3 + Math.sign(dx) + 1]; // 0 = este, no sentido dos ponteiros do relógio
  function traca(e) {
    const x0 = X[A[e]], y0 = Y[A[e]], x1 = X[B[e]], y1 = Y[B[e]], dx = x1 - x0, dy = y1 - y0, ax = Math.abs(dx), ay = Math.abs(dy), sx = Math.sign(dx), sy = Math.sign(dy);
    const m = Math.min(ax, ay), r = Math.max(ax, ay) - m, hx = ax > ay ? sx : 0, hy = ax > ay ? 0 : sy, f = F[e];
    let i = e * 8; const ponto = (x, y) => { P[i++] = x; P[i++] = y; };
    ponto(x0, y0);
    if (m && r) {
      if (f === 1) ponto(x0 + sx * m, y0 + sy * m);
      else if (f === 2 && r > 1) { const h = r >> 1; ponto(x0 + hx * h, y0 + hy * h); ponto(x0 + hx * h + sx * m, y0 + hy * h + sy * m); }
      else if (f === 3 && m > 1) { const h = m >> 1; ponto(x0 + sx * h, y0 + sy * h); ponto(x0 + sx * h + hx * r, y0 + sy * h + hy * r); }
      else if (f === 4) ponto(x1, y0);
      else if (f === 5) ponto(x0, y1);
      else ponto(x0 + hx * r, y0 + hy * r);
    }
    ponto(x1, y1);
    const a = e * 8, n = NP[e] = (i - a) / 2;
    DA[e] = dir(P[a + 2] - x0, P[a + 3] - y0); DB[e] = dir(P[i - 4] - x1, P[i - 3] - y1);
    LEN[e] = m && r && f > 3 ? ax + ay : r + m * Math.SQRT2; DOBRA[e] = (n > 2 && f > 3 ? 10 : 2.6) * (n - 2);
    CX0[e] = Math.min(x0, x1); CX1[e] = Math.max(x0, x1); CY0[e] = Math.min(y0, y1); CY1[e] = Math.max(y0, y1);
  }

  const custoTroco = e => {
    if (!LEN[e]) return 5000;
    const r = LEN[e] / L[e], dx = X[B[e]] - X[A[e]], dy = Y[B[e]] - Y[A[e]], desvio = 1 - (dx * G[e][0] + dy * G[e][1]) / dist(dx, dy); // 0 na direção do mapa, 2 ao contrário
    return DOBRA[e] + (r < 1 ? 14 * Math.min(L[e], 12) * (1 / r - 1) * (1 / r - 1) + (1 - r) * L[e] : .3 * (LEN[e] - L[e]) + 1.2 * (r - 1)) + 4 * Math.min(L[e] + 1, 16) * desvio;
  };
  const angulo = (a, b) => { const k = Math.abs(a - b); return k > 4 ? 8 - k : k; };
  const sai = (e, v) => A[e] === v ? DA[e] : DB[e];
  // direção em que o troço e sai do nó v no mapa, vista até à segunda estação
  const saiMapa = (e, v) => { const t = trocos[e].est, p = geo(nos[v]), q = geo(A[e] === v ? t[Math.min(2, t.length - 1)] : t[Math.max(0, t.length - 3)]); return unit(p, q); };
  const roda = ([x, y]) => { const t = y / (Math.abs(x) + Math.abs(y) || 1); return x < 0 ? 2 - t : y < 0 ? 4 + t : t; }; // cresce com o ângulo, de 0 a 4
  // em cada nó, as linhas saem pela mesma ordem que no mapa: trios de troços no sentido dos ponteiros do relógio
  const giro = nos.map((_, v) => { const r = [...incid[v]].sort((e, f) => roda(saiMapa(e, v)) - roda(saiMapa(f, v))); return r.flatMap((e, i) => r.slice(i + 1).flatMap((f, j) => r.slice(i + j + 2).map(g => [e, f, g]))); });
  const custoNo = v => {
    let c = 0; const t = incid[v];
    for (let i = 0; i < t.length; i++) for (let j = 0; j < i; j++) { const k = angulo(sai(t[i], v), sai(t[j], v)); c += k === 0 ? 400 : k === 1 ? 6 : 0; }
    for (const [e, f] of segue[v]) c += [0, 40, 11, 2.6, 0][angulo(sai(e, v), sai(f, v))];
    for (const [e, f, g] of giro[v]) if ((sai(f, v) - sai(e, v) + 8) % 8 > (sai(g, v) - sai(e, v) + 8) % 8) c += 60;
    return c;
  };
  const D = 4; // afastamento que se quer entre linhas, em intervalos: é onde cabem os nomes
  const pontoSeg = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, u = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1))), x = px - ax - u * dx, y = py - ay - u * dy; return x * x + y * y; };
  const cruzam = (ax, ay, bx, by, gx, gy, hx, hy) => {
    const cx = bx - ax, cy = by - ay, kx = hx - gx, ky = hy - gy;
    return (cx * (gy - ay) - cy * (gx - ax)) * (cx * (hy - ay) - cy * (hx - ax)) < 0 && (kx * (ay - gy) - ky * (ax - gx)) * (kx * (by - gy) - ky * (bx - gx)) < 0;
  };
  // um cruzamento custa caro, a não ser que já exista no mapa (uma ponte)
  const CRUZ = new Float64Array(M * M).fill(120), caminho = trocos.map(t => t.est.map(geo));
  for (let e = 0; e < M; e++) for (let f = 0; f < e; f++) if (caminho[e].some((p, i, u) => i && caminho[f].some((q, j, w) => j && cruzam(...u[i - 1], ...p, ...w[j - 1], ...q)))) CRUZ[e * M + f] = CRUZ[f * M + e] = 8;
  function custoPar(e, f) {
    const ea = A[e], eb = B[e], fa = A[f], fb = B[f];
    const n = NP[e] - 1, m = NP[f] - 1; let c = 0;
    for (let i = 0, p = e * 8; i < n; i++, p += 2) for (let j = 0, q = f * 8; j < m; j++, q += 2) {
      // os pedaços que saem do mesmo nó tocam-se por natureza: desses trata o custo do nó
      if ((i === 0 && (j === 0 && ea === fa || j === m - 1 && ea === fb)) || (i === n - 1 && (j === 0 && eb === fa || j === m - 1 && eb === fb))) continue;
      const ax = P[p], ay = P[p + 1], bx = P[p + 2], by = P[p + 3], gx = P[q], gy = P[q + 1], hx = P[q + 2], hy = P[q + 3];
      if (Math.min(ax, bx) >= Math.max(gx, hx) + D || Math.min(gx, hx) >= Math.max(ax, bx) + D || Math.min(ay, by) >= Math.max(gy, hy) + D || Math.min(gy, hy) >= Math.max(ay, by) + D) continue;
      if (cruzam(ax, ay, bx, by, gx, gy, hx, hy)) { c += CRUZ[e * M + f]; continue; }
      const d = Math.sqrt(Math.min(pontoSeg(ax, ay, gx, gy, hx, hy), pontoSeg(bx, by, gx, gy, hx, hy), pontoSeg(gx, gy, ax, ay, bx, by), pontoSeg(hx, hy, ax, ay, bx, by)));
      if (d >= D) continue;
      if (d < .5) { c += 120; continue; }
      const cx = bx - ax, cy = by - ay, t = dist(cx, cy), u = ((gx - ax) * cx + (gy - ay) * cy) / t, w = ((hx - ax) * cx + (hy - ay) * cy) / t;
      c += (D - d) / D * (2 + .7 * Math.max(0, Math.min(t, Math.max(u, w)) - Math.max(0, Math.min(u, w))));
    }
    return c;
  }
  // custo de tudo o que envolve um grupo de troços; `dentro` diz se cada troço fica fora (0), a meio (1) ou todo no grupo (2): entre dois do tipo 2 nada muda
  const marcaNo = new Uint8Array(N);
  function parcial({ es, dentro }) {
    let c = 0; marcaNo.fill(0);
    for (const e of es) {
      const d = dentro[e], x0 = CX0[e] - D, x1 = CX1[e] + D, y0 = CY0[e] - D, y1 = CY1[e] + D; c += custoTroco(e);
      for (let f = 0; f < M; f++) {
        if (CX1[f] <= x0 || CX0[f] >= x1 || CY1[f] <= y0 || CY0[f] >= y1 || f === e) continue;
        const o = dentro[f]; if (o && (d === 2 || (o === 1 && f < e))) continue;
        c += custoPar(e, f);
      }
      if (!marcaNo[A[e]]) { marcaNo[A[e]] = 1; c += custoNo(A[e]); } if (!marcaNo[B[e]]) { marcaNo[B[e]] = 1; c += custoNo(B[e]); }
    }
    return c;
  }

  // conjuntos que se movem em bloco: um nó, ou tudo o que fica para lá de um troço sem alternativa
  const grupoDe = (g, eixo, troco) => { const dentro = new Uint8Array(M); for (const v of g) for (const e of incid[v]) dentro[e]++; return { nos: g, eixo, troco, dentro, es: trocos.flatMap((_, e) => dentro[e] ? [e] : []) }; };
  const alem = trocos.flatMap((t, e) => {
    const v = new Set([t.b]), fila = [t.b];
    while (fila.length) for (const f of incid[fila.pop()]) if (f !== e) for (const o of [A[f], B[f]]) if (!v.has(o)) { v.add(o); fila.push(o); }
    return v.has(t.a) ? [] : [v.size * 2 > N ? grupoDe(nos.map((_, i) => i).filter(i => !v.has(i)), t.b, e) : grupoDe([...v], t.a, e)];
  });
  const soltos = nos.map((_, v) => v).filter(v => incid[v].length).map(v => grupoDe([v])), todos = nos.map((_, v) => v);
  const sozinho = trocos.map((_, e) => ({ es: [e], dentro: new Uint8Array(M).fill(1, e, e + 1) })), tudo = { es: trocos.map((_, e) => e), dentro: new Uint8Array(M).fill(1) };

  // recozimento: aceita pioras cada vez mais raras enquanto a temperatura desce de T0 para uns 4% de T0
  function* recoze(n, T0) {
    let T = T0; const degrau = Math.floor(n / 100);
    const aceita = dif => { if (dif <= 0) return true; let q = 1 - dif / T / 16; if (q <= 0) return false; q *= q; q *= q; q *= q; q *= q; return acaso() < q; }; // (1 - x/16)^16, quase e^-x
    for (let k = 0; k < n; k++) {
      if (k % 500 === 0) yield;
      if (k % degrau === 0 && k) T *= .968;
      const sorte = acaso();
      if (sorte < .2) { // outra dobra para o mesmo troço
        const e = Math.floor(acaso() * M), antes = F[e], c0 = parcial(sozinho[e]); F[e] = Math.floor(acaso() * 6); traca(e);
        if (!aceita(parcial(sozinho[e]) - c0)) { F[e] = antes; traca(e); }
        continue;
      }
      const passo = () => Math.round((acaso() - .5) * (T > 2 ? 7 : 3)), emX = acaso() < .5; let g, dx = passo(), dy = passo();
      if (sorte < .75 || !alem.length) g = um(soltos);
      else if (sorte < .92) {
        g = um(alem);
        if (sorte < .82) { // o ramo sai do nó por outra direção, a direito, saltando o que estiver no meio
          const e = g.troco, v = g.eixo, o = A[e] === v ? B[e] : A[e], [ux, uy] = VEC[Math.floor(acaso() * 8)], n = Math.max(1, Math.round(L[e] * (.9 + acaso() * .8) / (ux && uy ? Math.SQRT2 : 1)));
          dx = X[v] + ux * n - X[o]; dy = Y[v] + uy * n - Y[o];
        }
      } else { const C = emX ? X : Y, lim = C[um(todos)]; g = grupoDe(todos.filter(v => C[v] > lim)); if (emX) dy = 0; else dx = 0; } // corte: abre ou fecha espaço em todo o esquema
      if (!g.es.length || (!dx && !dy)) continue;
      const c0 = parcial(g); for (const v of g.nos) { X[v] += dx; Y[v] += dy; }
      g.es.forEach(traca);
      if (!aceita(parcial(g) - c0)) { for (const v of g.nos) { X[v] -= dx; Y[v] -= dy; } g.es.forEach(traca); }
    }
  }
  // várias tentativas curtas a partir do mapa; a melhor é apurada a baixa temperatura
  for (const e of tudo.es) { // a primeira dobra é a que sai dos nós como no mapa: assim os ramos começam do lado certo
    const erro = [0, 1, 2, 3, 4, 5].map(f => { F[e] = f; traca(e); return -[[DA[e], A[e]], [DB[e], B[e]]].reduce((s, [d, v]) => { const [ux, uy] = VEC[d] ?? [0, 0], m = saiMapa(e, v); return s + (ux * m[0] + uy * m[1]) / (ux && uy ? Math.SQRT2 : 1); }, 0); });
    F[e] = erro.indexOf(Math.min(...erro));
  }
  const partida = [X.slice(), Y.slice(), F.slice()], poe = ([x, y, f]) => { X.set(x); Y.set(y); F.set(f); tudo.es.forEach(traca); }; let melhor = partida, custo = Infinity;
  if (M) {
    const n = M > 300 ? Math.max(4000, Math.round(60000 * 9e4 / (M * M))) : Math.max(3000, Math.min(60000, M * 560)); // shortcut: numa rede de um país inteiro o esquema fica menos apurado, mas em menos de meio minuto
    for (let i = 0; i < 4; i++) { poe(partida); yield* recoze(n, 14); const c = parcial(tudo); if (c < custo) { custo = c; melhor = [X.slice(), Y.slice(), F.slice()]; } }
    poe(melhor); yield* recoze(Math.round(n * 1.4), 3);
  }

  // estações repartidas por igual ao longo de cada troço; as dobras ficam no traço entre as duas estações vizinhas
  const traços = new Map(rede.linhas.map(l => [l, []]));
  trocos.forEach((t, e) => {
    const p = Array.from({ length: NP[e] }, (_, i) => [P[e * 8 + 2 * i], P[e * 8 + 2 * i + 1]]), n = t.est.length - 1, passo = LEN[e] / n, saida = traços.get(t.l); let feito = 0, k = 0;
    for (let i = 0; i < p.length - 1; i++) {
      const s = dist(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]);
      if (i && feito / passo - (k - 1) > 1e-6) saida.push({ s: p[i], de: t.est[k - 1], ate: t.est[k], f: feito / passo - (k - 1) }); // dobra fora de uma estação
      for (; k <= n && k * passo <= feito + s + 1e-6; k++) {
        if (k === 0 && saida.length) continue; // o nó já lá está, vindo do troço anterior
        const u = (k * passo - feito) / s; saida.push({ s: [p[i][0] + u * (p[i + 1][0] - p[i][0]), p[i][1] + u * (p[i + 1][1] - p[i][1])], est: t.est[k] });
      }
      feito += s;
    }
  });
  nos.forEach((e, v) => { if (!incid[v].length) traços.get(rede.linhas.find(l => l.est.includes(e))).push({ s: [X[v], Y[v]], est: e }); });
  return traços;
}
// O esquema de uma rede sem objetos lá dentro, [[id da linha, pontos]]: calcula-se noutro fio, para o ecrã não prender, e fica guardado para a próxima vez
const ESQ = new Map(), semObjetos = m => [...m].map(([l, pts]) => [l.id, pts.map(q => { const s = q.s.map(v => Math.round(v * 100) / 100); return q.est ? { s, est: q.est.id } : { s, de: q.de.id, ate: q.ate.id, f: q.f }; })]);
const marcaDe = t => { let a = 5381, b = 52711; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a, 33) ^ c; b = Math.imul(b, 31) + c | 0; } return `${t.length}-${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}`; };
function esquemaDe(rede, forma) {
  const ch = marcaDe(forma); let r = ESQ.get(ch); if (r) return r; let g = {}; try { g = JSON.parse(localStorage.getItem('marcha-esq') ?? '{}'); } catch { /* sem espaço guardado */ } if (g[ch]) { ESQ.set(ch, g[ch]); return g[ch]; }
  const E = new Map(rede.estacoes.map(e => [e, { id: e.id, linhas: e.linhas, km: e.km, pos: e.pos }])), R = { temPosicoes: rede.temPosicoes, linhas: rede.linhas.map(l => ({ id: l.id, est: l.est.map(e => E.get(e)) })) };
  const aqui = async () => { const it = fazEsquema(R); let p, t = performance.now(); while (!(p = it.next()).done) if (performance.now() - t > 14) { await new Promise(ok => setTimeout(ok)); t = performance.now(); } return semObjetos(p.value); }; // onde não há outro fio, aos bocados
  r = new Promise(ok => { try { const u = URL.createObjectURL(new Blob([`${fazEsquema}\nconst semObjetos = ${semObjetos};\nonmessage = e => { const it = fazEsquema(e.data); let p; while (!(p = it.next()).done); postMessage(semObjetos(p.value)); }`], { type: 'text/javascript' })), w = new Worker(u), fim = v => { w.terminate(); URL.revokeObjectURL(u); ok(v); }; w.onmessage = e => fim(e.data); w.onerror = e => { e.preventDefault(); fim(aqui()); }; w.postMessage(R); } catch { ok(aqui()); } });
  ESQ.set(ch, r); r.then(v => { ESQ.set(ch, v); if (rede.linhas.length < 12) return; const n = { ...g, [ch]: v }, l = Object.keys(n); while (l.length > 4) delete n[l.shift()]; try { localStorage.setItem('marcha-esq', JSON.stringify(n)); } catch { /* não cabe: volta a calcular-se */ } }); return r;
}
