// GTFS: ler os ficheiros dos operadores, por grandes que sejam, e juntar a rede e os comboios ao projeto aberto.
const DIAS_G = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
// lê uma tabela do GTFS aos bocados: f recebe os valores das colunas pedidas, pela mesma ordem. passo(0 a 1) deixa a página responder
async function leLinhasG(bytes, cols, f, passo = null) {
  const dec = new TextDecoder(), N = bytes.length; let idx = null, resto = '', meia = '';
  const parte = l => { if (!l.includes('"')) return l.split(','); const r = []; let c = '', q = false; for (let i = 0; i < l.length; i++) { const x = l[i]; if (q) { if (x === '"') { if (l[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"') q = true; else if (x === ',') { r.push(c); c = ''; } else c += x; } r.push(c); return r; };
  const linha = l => {
    if (l.endsWith('\r')) l = l.slice(0, -1); if (meia) { l = meia + '\n' + l; meia = ''; } if (l.includes('"') && (l.match(/"/g).length & 1)) { meia = l; return; } if (!l) return; // um campo com mudança de linha dentro de aspas
    const v = parte(l); if (!idx) { const h = v.map(x => x.replace(/^\uFEFF/, '').trim()); idx = cols.map(c => h.indexOf(c)); return; } f(idx.map(i => i < 0 ? '' : (v[i] ?? '').trim()));
  };
  for (let i = 0; i < N;) { const j = Math.min(N, i + (1 << 20)), t = resto + dec.decode(bytes.subarray(i, j), { stream: j < N }); let p = 0, q; while ((q = t.indexOf('\n', p)) >= 0) { linha(t.slice(p, q)); p = q + 1; } resto = t.slice(p); i = j; await passo?.(i / N); }
  if (resto) linha(resto);
}
const desvioFuso = (fuso, d) => { try { return Date.parse(new Date(d + 'T12:00Z').toLocaleString('sv-SE', { timeZone: fuso }).replace(' ', 'T') + 'Z') - Date.parse(d + 'T12:00Z'); } catch { return 0; } };
const segHora = t => { const m = /^(\d+):(\d+)(?::(\d+))?/.exec(t); return m ? m[1] * 3600 + m[2] * 60 + +(m[3] ?? 0) : null; }, isoG = d => /^\d{8}$/.test(d ?? '') ? `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}` : null, diaS = d => (new Date(d + 'T12:00').getDay() + 6) % 7;

// prog(0 a 1, o que está a fazer)
async function abreGtfs(bytes, prog = null) {
  const z = await leZip(bytes), nome = n => [...z.keys()].find(k => k === n || k.endsWith('/' + n)), peso = { 'stop_times.txt': .7, 'trips.txt': .15, 'calendar_dates.txt': .1 }; let feito = 0;
  const tab = async (n, cols, f, preciso = false, rot = 'A ler o horário') => { const k = nome(n); if (!k) { if (preciso) throw Error(`Falta o ficheiro ${n} dentro do GTFS.`); return false; } const w = prog ? peso[n] ?? .01 : 0; prog?.(feito, rot); await leLinhasG(await z.get(k)(), cols, f, async u => { prog?.(Math.min(1, feito + w * u), rot); await new Promise(ok => setTimeout(ok)); }); feito += w; return true; };
  const rotas = [], agencias = new Map(), st = new Map(), trips = new Map(), cals = new Map(), dat = new Map(), atrib = []; let fuso = '', feed = null;
  await tab('agency.txt', ['agency_id', 'agency_name', 'agency_timezone', 'agency_url'], ([id, n, tz, url]) => { agencias.set(id, { n, url }); fuso ||= tz; });
  await tab('routes.txt', ['route_id', 'agency_id', 'route_short_name', 'route_long_name', 'route_type', 'route_color'], ([id, ag, curto, longo, tipo, cor]) => rotas.push({ id, ag, curto, longo: /^[-–\s]*$/.test(longo) ? '' : longo, tipo, cor }), true);
  await tab('stops.txt', ['stop_id', 'stop_name', 'stop_lat', 'stop_lon', 'parent_station', 'platform_code', 'wheelchair_boarding'], ([id, n, lat, lon, mae, via, cad]) => st.set(id, { id, n, lat: +lat, lon: +lon, mae, via, cad: +cad || 0 }), true);
  await tab('trips.txt', ['trip_id', 'route_id', 'service_id', 'trip_short_name', 'trip_headsign', 'shape_id', 'block_id'], ([id, rota, serv, num, dest, forma, bloco]) => trips.set(id, { id, rota, serv, num, dest, forma, bloco, l: [] }), true, 'A ler os comboios');
  // cada paragem: ordem, estação, chegada, partida, distância, entrada e saída de passageiros
  await tab('stop_times.txt', ['trip_id', 'stop_sequence', 'stop_id', 'arrival_time', 'departure_time', 'shape_dist_traveled', 'pickup_type', 'drop_off_type'], ([t, seq, s, a, d, km, en, sa]) => trips.get(t)?.l.push({ q: +seq, s, a: segHora(a) ?? segHora(d), d: segHora(d) ?? segHora(a), m: km === '' ? NaN : +km, en, sa }), true);
  for (const t of trips.values()) t.l.sort((a, b) => a.q - b.q);
  await tab('calendar.txt', ['service_id', ...DIAS_G, 'start_date', 'end_date'], ([id, ...v]) => cals.set(id, { ds: v.slice(0, 7).map(x => x === '1' ? 1 : 0).join(''), de: isoG(v[7]), ate: isoG(v[8]) }));
  await tab('calendar_dates.txt', ['service_id', 'date', 'exception_type'], ([id, d, tipo]) => { let o = dat.get(id); if (!o) dat.set(id, o = { mais: [], menos: [] }); (tipo === '1' ? o.mais : o.menos).push(isoG(d)); }, false, 'A ler o calendário');
  await tab('feed_info.txt', ['feed_start_date', 'feed_end_date'], ([a, b]) => { feed = { de: isoG(a), ate: isoG(b) }; });
  await tab('attributions.txt', ['organization_name', 'attribution_url'], ([n, u]) => { if (n) atrib.push({ n, u }); });

  // a estação de uma paragem, e a via: há ficheiros que a dão em platform_code e outros só no nome («Porto São Bento - Linha 3»)
  const estDe = id => { const o = st.get(id); return st.get(o?.mae) ?? o; }, viaDe = s => { const m = st.get(s?.mae); if (!m) return ''; if (s.via) return s.via; const r = s.n.startsWith(m.n) ? s.n.slice(m.n.length).trim() : ''; return /^[-–,(]\s*(?:linha|l[ií]nea|v[ií]a|voie|quai|plataforma|platform|track|gleis|binario|and[eé]n)?\s*([\w.]{1,4})\)?$/i.exec(r)?.[1] ?? ''; };
  const plats = new Map(); for (const s of st.values()) { const v = viaDe(s); if (v) plats.set(s.mae, [...plats.get(s.mae) ?? [], v]); } for (const v of plats.values()) v.sort((a, b) => a.localeCompare(b, 'pt', { numeric: true }));
  const por = new Map(); for (const t of trips.values()) { const o = por.get(t.rota) ?? { n: 0, od: new Map() }; o.n++; if (t.l.length > 1) { const k = [estDe(t.l[0].s)?.n, estDe(t.l.at(-1).s)?.n].sort((a, b) => String(a).localeCompare(b, 'pt')).join(' – '); o.od.set(k, (o.od.get(k) ?? 0) + 1); } por.set(t.rota, o); }
  let de = feed?.de ?? null, ate = feed?.ate ?? null; if (cals.size) { const a = [...cals.values()].map(c => c.de).filter(Boolean).sort(), b = [...cals.values()].map(c => c.ate).filter(Boolean).sort(); de = a[0]; ate = b.at(-1); } else if (dat.size && !de) for (const o of dat.values()) for (const d of o.mais) { if (!de || d < de) de = d; if (!ate || d > ate) ate = d; }
  const autocarro = t => t === '3' || t === '11' || (+t >= 200 && +t < 300) || (+t >= 700 && +t < 900), nr = new Map(rotas.map(r => [r.id, r]));
  prog?.(1, 'A ler o horário');
  return { de, ate, fuso, atrib, viagens: trips.size, agencias: [...agencias.values()].map(a => a.n), rotas: rotas.map(r => { const o = por.get(r.id), od = o && [...o.od].sort((a, b) => b[1] - a[1])[0]?.[0], ag = agencias.get(r.ag)?.n; return { id: r.id, g: r.curto || r.longo, nome: [r.curto, r.longo !== r.curto && r.longo].filter(Boolean).join(' · ') || r.id, od: od ?? '', tipo: r.tipo, bus: autocarro(r.tipo), ag: agencias.size > 1 ? ag : '', n: o?.n ?? 0 }; }).filter(r => r.n).sort((a, b) => a.g.localeCompare(b.g, 'pt', { numeric: true }) || b.n - a.n),
    // semana: uma data; só vêm os comboios dessa semana, sem datas próprias. O que mais se tira do ficheiro vai em `extra`
    async seqs(ids, { semana = null, prog = null } = {}) {
      const quer = new Set(ids), feitos = new Map(), dias7 = semana ? Array.from({ length: 7 }, (_, i) => somaDias(semana, i - diaS(semana))) : null, corre = (serv, d) => { const x = dat.get(serv); if (x?.mais.includes(d)) return true; if (x?.menos.includes(d)) return false; const c = cals.get(serv); return !!c && c.ds[diaS(d)] === '1' && (!c.de || d >= c.de) && (!c.ate || d <= c.ate); }, memoS = new Map(), blocos = new Map(), formasQ = new Map(); let k7 = 0;
      for (const t of trips.values()) {
        if (++k7 % 2000 === 0) { prog?.(.6 * k7 / trips.size, 'A juntar os comboios iguais'); await new Promise(ok => setTimeout(ok)); }
        const l = t.l; if (!quer.has(t.rota) || l.length < 2) continue; const c = cals.get(t.serv), x = dat.get(t.serv); let ds, datas = null;
        if (semana) { ds = memoS.get(t.serv); if (ds === undefined) memoS.set(t.serv, ds = dias7.map(d => corre(t.serv, d) ? 1 : 0).join('')); if (!ds.includes('1')) continue; }
        else { ds = c?.ds ?? '0000000'; datas = { de: c && c.de !== de ? c.de ?? undefined : undefined, ate: c && c.ate !== ate ? c.ate ?? undefined : undefined, mais: x?.mais ?? [], menos: x?.menos ?? [] };
          if (!ds.includes('1')) { if (!datas.mais.length) continue; let r = memoS.get(t.serv); if (!r) { const w = Array(7).fill(0), m = [...datas.mais].sort(); for (const d of m) w[diaS(d)]++; const mx = Math.max(...w); ds = w.map(v => v >= Math.max(1, mx * .5) ? 1 : 0).join(''); if (m.length < 60) { const tem = new Set(m), menos = []; for (let d = m[0]; d <= m.at(-1); d = somaDias(d, 1)) if (ds[diaS(d)] === '1' && !tem.has(d)) menos.push(d); datas = { de: m[0], ate: m.at(-1), mais: m.filter(d => ds[diaS(d)] !== '1'), menos }; } else datas = { mais: [], menos: [] }; memoS.set(t.serv, r = { ds, datas }); } ds = r.ds; datas = { ...r.datas, mais: [...r.datas.mais], menos: [...r.datas.menos] }; } }
        // as distâncias do ficheiro podem vir em metros, quilómetros ou outra unidade: acerta-se pela linha reta
        const E = l.map(s => estDe(s.s)), m = l.map(s => s.m), tot = m.at(-1) - m[0]; let u = null; if (tot > 0 && m.every((v, i) => isFinite(v) && (!i || v >= m[i - 1]))) { const reta = E.slice(1).reduce((s, b, i) => s + (haversine([E[i]?.lat, E[i]?.lon], [b?.lat, b?.lon]) || 0), 0); u = [1, 1000, .621371].find(f => tot / f > reta * .9 && tot / f < reta * 3) ?? null; }
        const N = l.length, p = l.map((s, i) => { const q = E[i], via = viaDe(st.get(s.s)); return { id: q?.id, nome: q?.n?.trim(), lat: q?.lat, lon: q?.lon, a: s.a, d: s.d, ...(u ? { km: (m[i] - m[0]) / u } : {}), ...(via ? { via } : {}), ...(s.en > 1 || s.sa > 1 ? { fac: true } : {}), ...(i && i < N - 1 && (s.en === '1' || s.sa === '1') ? { marca: s.en === s.sa ? 'sem passageiros' : s.en === '1' ? 'só saída' : 'só entrada' } : {}) }; }).filter((p, i, a) => p.nome && p.id !== a[i - 1]?.id); if (p.length < 2 || p[0].d === null || p.at(-1).a === null) continue;
        if (t.forma) for (let i = 1; i < N; i++) { const a = E[i - 1]?.id, b = E[i]?.id; if (!a || !b || a === b) continue; const k = a < b ? `${a}|${b}` : `${b}|${a}`; if (!formasQ.has(k)) formasQ.set(k, { f: t.forma, a: E[i - 1], b: E[i], inv: a > b, m0: m[i - 1], m1: m[i] }); }
        // o mesmo comboio aparece uma vez por período do ano: junta-se se as horas forem iguais e os períodos seguidos
        const r = nr.get(t.rota), num = t.num || (/^\d{2,6}$/.test(t.dest) ? t.dest : t.id.slice(-6)), k = `${num}|${semana ? '' : ds}|${p.map(o => `${o.id},${o.a},${o.d}`).join('|')}`, o = { nome: num, cor: /^[0-9a-f]{6}$/i.test(r?.cor) && !/^(f[0-9a-f]){3}$/i.test(r.cor) ? '#' + r.cor.toUpperCase() : '#0B62AE', dias: ds, datas, bus: autocarro(r?.tipo), serv: r?.curto || r?.longo || t.rota, par: p }, v = feitos.get(k);
        if (semana && v) { v[0].dias = [...v[0].dias].map((x, i) => x === '1' || ds[i] === '1' ? 1 : 0).join(''); continue; } if (t.bloco) blocos.set(t.bloco, [...blocos.get(t.bloco) ?? [], o]); v ? v.push(o) : feitos.set(k, [o]);
      }
      let sai = []; if (semana) sai = [...feitos.values()].map(v => v[0]); else for (const v of feitos.values()) { v.sort((a, b) => (a.datas.de ?? '') < (b.datas.de ?? '') ? -1 : 1); let u = null; for (const o of v) { const e = o.datas, f = u?.datas; if (f) { if (!f.ate || !e.de || e.de <= f.ate) { if (!f.ate || (e.ate && e.ate <= f.ate && !e.mais.length)) { if (!e.mais.length || e.mais.every(d => f.mais.includes(d))) { f.menos = f.menos.filter(d => e.menos.includes(d)); continue; } } } else { const buraco = []; for (let d = somaDias(f.ate, 1); d < e.de && buraco.length < 40; d = somaDias(d, 1)) if (u.dias[diaS(d)] === '1' && !f.mais.includes(d) && !e.mais.includes(d)) buraco.push(d); if (buraco.length < 40) { f.ate = e.ate; f.mais = [...new Set([...f.mais, ...e.mais])]; f.menos = [...f.menos, ...e.menos, ...buraco]; continue; } } } sai.push(u = o); } }
      for (const o of sai) { const d = o.datas; if (!d) continue; for (const k of ['mais', 'menos']) if (!d[k].length) delete d[k]; for (const k of ['de', 'ate']) if (!d[k]) delete d[k]; if (!Object.keys(d).length) o.datas = null; }
      const fica = new Set(sai); for (const [b, l] of blocos) { const v = l.filter(o => fica.has(o)); if (v.length > 1) for (const o of v) (o.rots ??= new Map()).set(`Bloco ${b}`, [...o.dias].map(Number)); } // block_id: comboios feitos pelo mesmo material
      const usadas = new Set(sai.flatMap(o => o.par.map(p => p.id))), extra = { plats: new Map([...plats].filter(([id]) => usadas.has(id))), acess: new Map([...usadas].map(id => [id, st.get(id)?.cad]).filter(([, v]) => v)), formas: new Map(), fonte: { quem: [...new Set([...quer].map(id => agencias.get(nr.get(id)?.ag)?.n).filter(Boolean))].join(', ') || [...agencias.values()][0]?.n || '', atrib, de, ate }, fuso };
      // o traçado de cada par de paragens, com menos pontos: um desvio de 20 m não se vê
      const kF = formasQ.size && nome('shapes.txt'); if (kF) { const pts = new Map([...formasQ.values()].map(o => [o.f, []])); prog?.(.6, 'A ler o traçado das linhas'); await leLinhasG(await z.get(kF)(), ['shape_id', 'shape_pt_lat', 'shape_pt_lon', 'shape_pt_sequence', 'shape_dist_traveled'], ([f, lat, lon, q, m]) => { pts.get(f)?.push([+lat, +lon, +q, m === '' ? NaN : +m]); }, async u => { prog?.(.6 + .4 * u, 'A ler o traçado das linhas'); await new Promise(ok => setTimeout(ok)); }); for (const l of pts.values()) l.sort((a, b) => a[2] - b[2]);
        for (const [k, o] of formasQ) { const l = pts.get(o.f); if (l.length < 2) continue; const perto = e => l.reduce((m, p, i) => { const d = (p[0] - e.lat) ** 2 + ((p[1] - e.lon) * .75) ** 2; return d < m[0] ? [d, i] : m; }, [Infinity, 0])[1], cab = isFinite(o.m0) && isFinite(o.m1) && isFinite(l.at(-1)[3]); let i = cab ? l.findIndex(p => p[3] >= o.m0) : perto(o.a), j = cab ? l.findLastIndex(p => p[3] <= o.m1) : perto(o.b); if (i < 0 || j < 0) continue; if (i > j) [i, j] = [j, i]; let v = l.slice(i, j + 1).map(p => [p[0], p[1]]); if (v.length < 3) continue; v = alisa(v, .00018); const p0 = o.inv ? o.b : o.a, dist = p => (p[0] - p0.lat) ** 2 + (p[1] - p0.lon) ** 2; if (dist(v[0]) > dist(v.at(-1))) v.reverse(); if (v.length > 2) extra.formas.set(k, v); } }
      sai.extra = extra; return sai;
    } };
}
// Douglas-Peucker: tira os pontos que ficam a menos de `tol` graus da linha
function alisa(l, tol) {
  const fica = new Uint8Array(l.length), fila = [[0, l.length - 1]]; fica[0] = fica[l.length - 1] = 1;
  while (fila.length) { const [a, b] = fila.pop(), [y0, x0] = l[a], [y1, x1] = l[b], dx = (x1 - x0) * .75, dy = y1 - y0, n = Math.hypot(dx, dy) || 1e-12; let m = 0, k = -1; for (let i = a + 1; i < b; i++) { const d = Math.abs(dx * (l[i][0] - y0) - dy * (l[i][1] - x0) * .75) / n; if (d > m) { m = d; k = i; } } if (m > tol) { fica[k] = 1; fila.push([a, k], [k, b]); } }
  return l.filter((_, i) => fica[i]);
}

alarga({
  // ---- rede e comboios a partir de sequências de paragens (GTFS, NIMBY Rails, OpenStreetMap) ----
  // seqs: [{ nome, cor, dias, datas, serv, bus, rots: Map(rotação → dias), par: [{ id, nome, lat, lon, a, d, km, via, fac, marca }] }]
  // extra: { plats: Map(id → nomes das vias), trocos: [[id, id, vias]], formas: Map('id|id' → [[lat, lon]]), acess, fonte, fuso, soma: segundos }
  // Uma estação com o mesmo nome e a menos de 3 km de outra é a mesma, venha deste ficheiro ou do projeto. Mais longe, é outra: fica «Nome (2)».
  importaSequencias(seqs, nome, extra = {}) {
    extra = { ...seqs.extra, ...extra }; const D = (a, b) => Math.max(.1, a.km !== undefined && b.km > a.km ? b.km - a.km : haversine([a.lat, a.lon], [b.lat, b.lon]) * 1.08 || 1), chave = t => semAcento(t).replace(/[^\p{L}\d]/gu, ''), longe = (g, p) => g && isFinite(p.lat) && isFinite(g[0]) ? haversine(g, [p.lat, p.lon]) > 3 : false;
    const est = new Map(), novas = new Map(), por = new Map(), usados = new Set(this.estacoes.map(e => e.nome.toLowerCase())); let prox = this.estacoes.reduce((m, e) => Math.max(m, +e.id + 1 || 1), 1); // est: id do ficheiro → id no projeto
    for (const e of this.estacoes) { const k = chave(e.nome); por.set(k, [...por.get(k) ?? [], { id: e.id, g: this.geo(e) }]); } const doProjeto = this.estacoes.filter(e => this.geo(e)).map(e => ({ id: e.id, g: this.geo(e), k: chave(e.nome) })); // «Valença» e «Valença do Minho», no mesmo sítio
    for (const s of seqs) for (const p of s.par) if (!est.has(p.id)) { const k = chave(p.nome), l = por.get(k) ?? [], ja = l.find(o => !longe(o.g, p)) ?? (isFinite(p.lat) ? doProjeto.find(o => haversine(o.g, [p.lat, p.lon]) < .4 && (o.k.startsWith(k) || k.startsWith(o.k))) : null); if (ja) { est.set(p.id, ja.id); continue; } const id = String(prox++); let n = p.nome, i = 2; while (usados.has(n.toLowerCase())) n = `${p.nome} (${i++})`; usados.add(n.toLowerCase()); novas.set(id, { nome: n, p }); est.set(p.id, id); por.set(k, [...l, { id, g: isFinite(p.lat) ? [p.lat, p.lon] : null }]); }
    if (this.linear && this.estacoes.length) throw Error('Este ficheiro é de uma só linha (JTrainGraph). Importa para um projeto novo.');
    const pid = s => s.par.map(p => ({ ...p, id: est.get(p.id) })).filter((p, i, a) => p.id !== a[i - 1]?.id), todas = seqs.map(pid).filter(l => l.length > 1);
    return this.lote(nome, () => {
      const formas = new Map(); for (const l of todas) { const k = l.map(p => p.id).join('|'), inv = l.map(p => p.id).reverse().join('|'); if (!formas.has(k) && !formas.has(inv)) formas.set(k, l); }
      const malha = porTodas([...formas.values()], todas, D).sort((a, b) => b.length - a.length), viz = new Map(), liga = (a, b) => { for (const [x, y] of [[a, b], [b, a]]) viz.set(x, (viz.get(x) ?? new Set()).add(y)); }, em = new Map(), junta = (id, l) => em.set(id, (em.get(id) ?? new Set()).add(l));
      const L = this.linhas.map(l => ({ id: l.id, est: l.est.map(e => e.id), km: l.est.map(e => e.km[l.id]), velha: l.est.length })); for (const l of L) l.est.forEach((e, i) => { junta(e, l); if (i) liga(l.est[i - 1], e); });
      const feito = (a, b) => { if (a.id === b.id || viz.get(a.id)?.has(b.id)) return true; const x = this.porId.get(a.id), y = this.porId.get(b.id); if (!x || !y) return false; const c = this.caminho([x, y]); return !!c && c.slice(1).reduce((t, e, k) => t + this.dist(c[k], e), 0) <= b.max; };
      for (const par of malha) for (let i = 0; i < par.length - 1;) { // as sequências mais compridas primeiro; cada uma acrescenta só os troços que faltam
        if (feito(par[i], par[i + 1])) { i++; continue; } const dentro = new Set([par[i].id]); let j = i + 1; while (j < par.length && !dentro.has(par[j].id) && !feito(par[j - 1], par[j])) dentro.add(par[j++].id); let r = par.slice(i, j); i = j - 1; r.slice(1).forEach((p, k) => liga(r[k].id, p.id));
        const km = r.map(p => p.km - r[0].km), cabe = (l, ponta, outros) => l && l.est.at(-1) === ponta && em.get(ponta).size === 1 && !outros.some(p => l.est.includes(p.id)), da = id => em.get(id)?.values().next().value; // continua uma linha que acaba aqui; senão nasce outra
        let l = da(r[0].id); if (cabe(l, r[0].id, r.slice(1))) { const k0 = l.km.at(-1); r.slice(1).forEach((p, k) => { l.est.push(p.id); l.km.push(k0 + km[k + 1]); junta(p.id, l); }); continue; }
        l = da(r.at(-1).id); if (cabe(l, r.at(-1).id, r.slice(0, -1))) { const k0 = l.km.at(-1), f = km.at(-1); for (let k = r.length - 2; k >= 0; k--) { l.est.push(r[k].id); l.km.push(k0 + f - km[k]); junta(r[k].id, l); } continue; }
        l = { id: String(L.reduce((m, o) => Math.max(m, +o.id + 1 || 0), 0)), est: r.map(p => p.id), km, velha: 0 }; L.push(l); for (const p of r) junta(p.id, l);
      }
      this.edita(() => {
        const km = new Map(); for (const l of L) l.est.forEach((e, i) => { if (i >= l.velha) km.set(e, [...km.get(e) ?? [], [l.id, l.km[i]]]); });
        for (const [id, v] of km) { const o = novas.get(id), e = this.porId.get(id); if (e) { this.poeLinhas(e, [...e.linhas, ...v.map(x => x[0])]); for (const [l, k] of v) this.poeKm(e, l, k); } else this.novo('sta', this.xEstacoes, { name: o.nome, 'fpl-id': id, 'fpl-rt': v.map(x => x[0]).join(','), km: v.map(([l, k]) => `${l}:${Math.round(k * 1000) / 1000}`).join(';'), 'fpl-pos': '0;0' }); }
      });
      this.edita(() => {
        const vistos = new Set(); for (const s of seqs) for (const p of s.par) if (!vistos.has(p.id)) { vistos.add(p.id); const e = this.porId.get(est.get(p.id)); if (!e) continue; if (isFinite(p.lat) && !e.x.hasAttribute('marcha-geo')) e.x.setAttribute('marcha-geo', `${(+p.lat).toFixed(6)},${(+p.lon).toFixed(6)}`); const ac = extra.acess?.get(p.id); if (ac) e.x.setAttribute('marcha-acess', ac); if (!e.tr.length && !e.x.querySelector('track')) for (const v of extra.plats?.get(p.id) ?? []) this.novo('track', e.x, { name: v }); }
        for (const [a, b, v] of extra.trocos ?? []) { const c = this.caminho([this.porId.get(est.get(a)), this.porId.get(est.get(b))].filter(Boolean)); c?.slice(1).forEach((e, k) => { const t = this.trocos.get(`${c[k].id}|${e.id}`); this.poeValor(t.l.est[t.i], 'tr', t.l.id, String(v)); }); }
        const T = this.m.trac ??= {}; for (const [k, v] of extra.formas ?? []) { const [a, b] = k.split('|').map(i => est.get(i)); if (!this.trocos.has(`${a}|${b}`) || T[`${a}|${b}`] || T[`${b}|${a}`]) continue; let y = 0, x = 0; T[`${a}|${b}`] = v.flatMap(([la, lo]) => { const Y = Math.round(la * 1e5), X = Math.round(lo * 1e5), r = [Y - y, X - x]; y = Y; x = X; return r; }); } if (!Object.keys(T).length) delete this.m.trac; // graus × 100 000, cada ponto a contar do anterior
        if (extra.fuso && !this.m.fuso) this.m.fuso = extra.fuso; if (extra.fonte) (this.m.fontes ??= []).push({ nome, ...extra.fonte, em: new Date().toISOString().slice(0, 10) }); if (extra.cal?.de && !this.m.cal) this.m.cal = { ...extra.cal, feriados: [] };
      });
      if (this.estacoes.filter(e => this.geo(e)).length > 1) this.posicoesDoMapa();
      let n = 0, falhou = 0; const servs = new Map(), rots = new Map(), cams = new Map(), soma = extra.soma || 0, gira = d => d.slice(1) + d[0]; this.m.servs ??= []; const nS = this.m.servs.length;
      for (const s of seqs) {
        if (s.par[0].d === undefined) continue; const pts = s.par.map(p => this.porId.get(est.get(p.id))), ch = s.par.map(p => est.get(p.id)).join('|'); if (!cams.has(ch)) cams.set(ch, pts.some(e => !e) ? null : this.caminho(pts.filter((e, i) => e !== pts[i - 1]))); const cam = cams.get(ch); if (!cam || cam.length < 2) { falhou++; continue; }
        // hora de outro fuso: um comboio que passa a partir antes da meia-noite sai na véspera
        const vira = soma && s.par[0].d + soma < 0 ? DIA : 0, H = t => t === null || t === undefined ? t : t + soma + vira, datas = vira && s.datas ? Object.fromEntries(Object.entries(s.datas).map(([k, v]) => [k, Array.isArray(v) ? v.map(d => somaDias(d, -1)) : somaDias(v, -1)])) : s.datas;
        let q = 0; const sv = s.serv; if (sv && !servs.has(sv)) { const ja = this.m.servs.slice(0, nS).find(o => o.solto && o.nome === sv && o.cor === s.cor); if (ja) servs.set(sv, ja.id); else { const id = this.novoId(this.m.servs); this.m.servs.push({ id, nome: sv, cor: s.cor, solto: true }); servs.set(sv, id); } }
        this.poeComboio(s.nome, vira ? gira(s.dias) : s.dias, s.cor, cam.map(e => { if (pts[q] !== e) return { e, a: null, d: null }; const i = q, p = s.par[i]; let u = p; while (pts[q] === e) u = s.par[q++]; return { e, a: i && p.a !== undefined ? H(p.a) : null, d: q < pts.length ? H(u.d) : null, via: p.via, fac: p.fac, marca: p.marca }; }), '', { ...(sv ? { 'marcha-serv': servs.get(sv), 'marcha-n': 'g' + (this.comboios.length + n), 'marcha-mao': '1' } : {}), ...(s.bus ? { 'marcha-bus': '1' } : {}), ...(datas ? { 'marcha-datas': JSON.stringify(datas) } : {}) }); n++;
        for (const [r, d] of s.rots ?? []) { if (!rots.has(r)) rots.set(r, []); rots.get(r).push({ com: this.ultimoId, d }); }
      }
      if (!this.m.servs.length) delete this.m.servs; this.edita(() => {}); const duplas = extra.deduz ? this.deduzViaDupla() : [];
      if (rots.size) this.mudaRots(l => { for (const [nome, itens] of rots) l.push({ id: this.novoId(l), nome, itens }); });
      return { n, falhou, estacoes: novas.size, juntas: new Set([...est.values()].filter(i => !novas.has(i))).size, ...(extra.deduz ? { duplas } : {}) };
    });
  },
});
