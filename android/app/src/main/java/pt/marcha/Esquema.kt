package pt.marcha

import kotlin.math.abs
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sign
import kotlin.math.sqrt

/** Um ponto do traço de uma linha no esquema: uma estação, ou uma dobra a uma fração f do caminho entre duas. */
class PontoEsquema(val x: Double, val y: Double, val est: String?, val de: String? = null, val ate: String? = null, val f: Double = 0.0)

/**
 * Esquema tipo metro, igual ao de docs/editor/esquema.js (a explicação do método está lá): estações à mesma distância,
 * linhas na horizontal, na vertical e a 45 graus. Com a mesma semente e as mesmas contas, dá o mesmo desenho que o site.
 * `continua` é consultado de vez em quando; se devolver false, o cálculo pára e o resultado é null.
 */
fun fazEsquema(rede: Projeto, continua: () -> Boolean = { true }): Map<String, List<PontoEsquema>>? {
    var semente = 47
    fun acaso(): Double { semente += 0x6D2B79F5; var t = (semente xor (semente ushr 15)) * (1 or semente); t = (t + (t xor (t ushr 7)) * (61 or t)) xor t; return ((t xor (t ushr 14)).toLong() and 0xFFFFFFFFL) / 4294967296.0 }
    fun <T> um(l: List<T>) = l[floor(acaso() * l.size).toInt()]
    fun geo(e: Estacao) = if (rede.temPosicoes) e.pos else doubleArrayOf(e.km[e.linhas[0]]!! * 10, rede.linhas.indexOfFirst { it.id == e.linhas[0] } * 100.0)
    fun dist(dx: Double, dy: Double) = sqrt(dx * dx + dy * dy)
    fun unit(p: DoubleArray, q: DoubleArray): DoubleArray { val d = dist(q[0] - p[0], q[1] - p[1]).let { if (it == 0.0) 1.0 else it }; return doubleArrayOf((q[0] - p[0]) / d, (q[1] - p[1]) / d) }
    fun arred(v: Double) = floor(v + .5).toInt()

    class T(val a: Int, val b: Int, val est: List<Estacao>, val l: Linha)
    val no = HashMap<Estacao, Int>(); val nos = ArrayList<Estacao>(); val trocos = ArrayList<T>(); val segue = ArrayList<ArrayList<IntArray>>()
    fun idNo(e: Estacao) = no.getOrPut(e) { nos.add(e); segue.add(ArrayList()); nos.size - 1 }
    for (l in rede.linhas) {
        var ini = 0; var anterior = -1
        l.est.forEachIndexed { i, e ->
            if (i == 0 || (e.linhas.size < 2 && i < l.est.size - 1)) return@forEachIndexed
            val t = T(idNo(l.est[ini]), idNo(e), l.est.subList(ini, i + 1), l)
            if (anterior >= 0) segue[t.a].add(intArrayOf(anterior, trocos.size))
            trocos.add(t); anterior = trocos.size - 1; ini = i
        }
        if (l.est.size == 1) idNo(l.est[0])
    }
    val n = nos.size; val m = trocos.size
    val ta = IntArray(m) { trocos[it].a }; val tb = IntArray(m) { trocos[it].b }; val tl = IntArray(m) { trocos[it].est.size - 1 }
    val g = Array(m) { unit(geo(nos[ta[it]]), geo(nos[tb[it]])) }
    val incid = Array(n) { v -> (0 until m).filter { ta[it] == v || tb[it] == v }.toIntArray() }

    val soma = trocos.fold(0.0) { s, t -> val p = geo(nos[t.a]); val q = geo(nos[t.b]); s + dist(p[0] - q[0], p[1] - q[1]) }
    val escala = tl.sum() / (if (soma == 0.0) 1.0 else soma)
    val x = DoubleArray(n) { geo(nos[it])[0] * escala }; val y = DoubleArray(n) { geo(nos[it])[1] * escala }
    repeat(600) { for (v in 0 until n) {
        var sx = 0.0; var sy = 0.0; var sw = 0.0
        for (e in incid[v]) { val w = 1.0 / (tl[e] * tl[e]); val s = if (ta[e] == v) -1 else 1; val o = if (s < 0) tb[e] else ta[e]; sx += w * (x[o] + s * tl[e] * g[e][0]); sy += w * (y[o] + s * tl[e] * g[e][1]); sw += w }
        if (sw != 0.0) { x[v] = sx / sw; y[v] = sy / sw }
    } }
    val px = IntArray(n) { arred(x[it]) }; val py = IntArray(n) { arred(y[it]) }

    val dobraDe = IntArray(m); val p = IntArray(m * 8); val np = IntArray(m); val da = IntArray(m); val db = IntArray(m); val len = DoubleArray(m); val dobra = DoubleArray(m); val cx0 = IntArray(m); val cx1 = IntArray(m); val cy0 = IntArray(m); val cy1 = IntArray(m)
    val vec = arrayOf(intArrayOf(1, 0), intArrayOf(1, 1), intArrayOf(0, 1), intArrayOf(-1, 1), intArrayOf(-1, 0), intArrayOf(-1, -1), intArrayOf(0, -1), intArrayOf(1, -1)); val dirs = intArrayOf(5, 6, 7, 4, 8, 0, 3, 2, 1)
    fun dir(dx: Int, dy: Int) = dirs[(dy.sign + 1) * 3 + dx.sign + 1]
    val r2 = sqrt(2.0)
    fun traca(e: Int) {
        val x0 = px[ta[e]]; val y0 = py[ta[e]]; val x1 = px[tb[e]]; val y1 = py[tb[e]]; val dx = x1 - x0; val dy = y1 - y0; val ax = abs(dx); val ay = abs(dy); val sx = dx.sign; val sy = dy.sign
        val mm = min(ax, ay); val r = max(ax, ay) - mm; val hx = if (ax > ay) sx else 0; val hy = if (ax > ay) 0 else sy; val f = dobraDe[e]
        var i = e * 8; fun ponto(a: Int, b: Int) { p[i++] = a; p[i++] = b }
        ponto(x0, y0)
        if (mm != 0 && r != 0) when {
            f == 1 -> ponto(x0 + sx * mm, y0 + sy * mm)
            f == 2 && r > 1 -> { val h = r shr 1; ponto(x0 + hx * h, y0 + hy * h); ponto(x0 + hx * h + sx * mm, y0 + hy * h + sy * mm) }
            f == 3 && mm > 1 -> { val h = mm shr 1; ponto(x0 + sx * h, y0 + sy * h); ponto(x0 + sx * h + hx * r, y0 + sy * h + hy * r) }
            f == 4 -> ponto(x1, y0)
            f == 5 -> ponto(x0, y1)
            else -> ponto(x0 + hx * r, y0 + hy * r)
        }
        ponto(x1, y1); val a = e * 8; val k = (i - a) / 2; np[e] = k
        da[e] = dir(p[a + 2] - x0, p[a + 3] - y0); db[e] = dir(p[i - 4] - x1, p[i - 3] - y1)
        len[e] = if (mm != 0 && r != 0 && f > 3) (ax + ay).toDouble() else r + mm * r2; dobra[e] = (if (k > 2 && f > 3) 10.0 else 2.6) * (k - 2)
        cx0[e] = min(x0, x1); cx1[e] = max(x0, x1); cy0[e] = min(y0, y1); cy1[e] = max(y0, y1)
    }

    fun custoTroco(e: Int): Double {
        if (len[e] == 0.0) return 5000.0
        val l = tl[e]; val r = len[e] / l; val dx = (px[tb[e]] - px[ta[e]]).toDouble(); val dy = (py[tb[e]] - py[ta[e]]).toDouble(); val desvio = 1 - (dx * g[e][0] + dy * g[e][1]) / dist(dx, dy)
        return dobra[e] + (if (r < 1) 14 * min(l, 12) * (1 / r - 1) * (1 / r - 1) + (1 - r) * l else .3 * (len[e] - l) + 1.2 * (r - 1)) + 4 * min(l + 1, 16) * desvio
    }
    fun angulo(a: Int, b: Int): Int { val k = abs(a - b); return if (k > 4) 8 - k else k }
    fun sai(e: Int, v: Int) = if (ta[e] == v) da[e] else db[e]
    fun saiMapa(e: Int, v: Int): DoubleArray { val t = trocos[e].est; return unit(geo(nos[v]), geo(if (ta[e] == v) t[min(2, t.size - 1)] else t[max(0, t.size - 3)])) }
    fun roda(u: DoubleArray): Double { val t = u[1] / (abs(u[0]) + abs(u[1])).let { if (it == 0.0) 1.0 else it }; return if (u[0] < 0) 2 - t else if (u[1] < 0) 4 + t else t }
    val giro = Array(n) { v -> val r = incid[v].sortedBy { roda(saiMapa(it, v)) }; r.flatMapIndexed { i, e -> r.drop(i + 1).flatMapIndexed { j, f -> r.drop(i + j + 2).map { intArrayOf(e, f, it) } } } }
    val penas = doubleArrayOf(0.0, 40.0, 11.0, 2.6, 0.0)
    fun custoNo(v: Int): Double {
        var c = 0.0; val t = incid[v]
        for (i in t.indices) for (j in 0 until i) { val k = angulo(sai(t[i], v), sai(t[j], v)); c += if (k == 0) 400 else if (k == 1) 6 else 0 }
        for (s in segue[v]) c += penas[angulo(sai(s[0], v), sai(s[1], v))]
        for (s in giro[v]) if ((sai(s[1], v) - sai(s[0], v) + 8) % 8 > (sai(s[2], v) - sai(s[0], v) + 8) % 8) c += 60
        return c
    }
    val afasta = 4
    fun pontoSeg(qx: Int, qy: Int, ax: Int, ay: Int, bx: Int, by: Int): Double { val dx = (bx - ax).toDouble(); val dy = (by - ay).toDouble(); val q = dx * dx + dy * dy; val u = max(0.0, min(1.0, ((qx - ax) * dx + (qy - ay) * dy) / (if (q == 0.0) 1.0 else q))); val a = qx - ax - u * dx; val b = qy - ay - u * dy; return a * a + b * b }
    fun cruzam(ax: Double, ay: Double, bx: Double, by: Double, gx: Double, gy: Double, hx: Double, hy: Double): Boolean {
        val cx = bx - ax; val cy = by - ay; val kx = hx - gx; val ky = hy - gy
        return (cx * (gy - ay) - cy * (gx - ax)) * (cx * (hy - ay) - cy * (hx - ax)) < 0 && (kx * (ay - gy) - ky * (ax - gx)) * (kx * (by - gy) - ky * (bx - gx)) < 0
    }
    val cruz = DoubleArray(m * m) { 120.0 }; val caminho = trocos.map { t -> t.est.map(::geo) }
    for (e in 0 until m) for (f in 0 until e) {
        val u = caminho[e]; val w = caminho[f]
        if ((1 until u.size).any { i -> (1 until w.size).any { j -> cruzam(u[i - 1][0], u[i - 1][1], u[i][0], u[i][1], w[j - 1][0], w[j - 1][1], w[j][0], w[j][1]) } }) { cruz[e * m + f] = 8.0; cruz[f * m + e] = 8.0 }
    }
    fun custoPar(e: Int, f: Int): Double {
        val ea = ta[e]; val eb = tb[e]; val fa = ta[f]; val fb = tb[f]; val a = np[e] - 1; val b = np[f] - 1; var c = 0.0; var s = e * 8
        for (i in 0 until a) {
            var q = f * 8
            for (j in 0 until b) {
                val junto = (i == 0 && (j == 0 && ea == fa || j == b - 1 && ea == fb)) || (i == a - 1 && (j == 0 && eb == fa || j == b - 1 && eb == fb))
                if (!junto) {
                    val ax = p[s]; val ay = p[s + 1]; val bx = p[s + 2]; val by = p[s + 3]; val gx = p[q]; val gy = p[q + 1]; val hx = p[q + 2]; val hy = p[q + 3]
                    if (!(min(ax, bx) >= max(gx, hx) + afasta || min(gx, hx) >= max(ax, bx) + afasta || min(ay, by) >= max(gy, hy) + afasta || min(gy, hy) >= max(ay, by) + afasta)) {
                        if (cruzam(ax.toDouble(), ay.toDouble(), bx.toDouble(), by.toDouble(), gx.toDouble(), gy.toDouble(), hx.toDouble(), hy.toDouble())) c += cruz[e * m + f]
                        else {
                            val d = sqrt(min(min(pontoSeg(ax, ay, gx, gy, hx, hy), pontoSeg(bx, by, gx, gy, hx, hy)), min(pontoSeg(gx, gy, ax, ay, bx, by), pontoSeg(hx, hy, ax, ay, bx, by))))
                            if (d < .5) c += 120
                            else if (d < afasta) {
                                val cx = (bx - ax).toDouble(); val cy = (by - ay).toDouble(); val t = dist(cx, cy); val u = ((gx - ax) * cx + (gy - ay) * cy) / t; val w = ((hx - ax) * cx + (hy - ay) * cy) / t
                                c += (afasta - d) / afasta * (2 + .7 * max(0.0, min(t, max(u, w)) - max(0.0, min(u, w))))
                            }
                        }
                    }
                }
                q += 2
            }
            s += 2
        }
        return c
    }
    class Grupo(val nos: IntArray, val eixo: Int, val troco: Int, val dentro: ByteArray, val es: IntArray)
    val marcaNo = BooleanArray(n)
    fun parcial(gr: Grupo): Double {
        var c = 0.0; marcaNo.fill(false); val dentro = gr.dentro
        for (e in gr.es) {
            val d = dentro[e].toInt(); val x0 = cx0[e] - afasta; val x1 = cx1[e] + afasta; val y0 = cy0[e] - afasta; val y1 = cy1[e] + afasta; c += custoTroco(e)
            for (f in 0 until m) {
                if (cx1[f] <= x0 || cx0[f] >= x1 || cy1[f] <= y0 || cy0[f] >= y1 || f == e) continue
                val o = dentro[f].toInt(); if (o != 0 && (d == 2 || (o == 1 && f < e))) continue
                c += custoPar(e, f)
            }
            if (!marcaNo[ta[e]]) { marcaNo[ta[e]] = true; c += custoNo(ta[e]) }; if (!marcaNo[tb[e]]) { marcaNo[tb[e]] = true; c += custoNo(tb[e]) }
        }
        return c
    }
    fun grupoDe(q: IntArray, eixo: Int = -1, troco: Int = -1): Grupo { val dentro = ByteArray(m); for (v in q) for (e in incid[v]) dentro[e]++; return Grupo(q, eixo, troco, dentro, (0 until m).filter { dentro[it] > 0 }.toIntArray()) }
    val alem = trocos.flatMapIndexed { e, t ->
        val v = linkedSetOf(t.b); val fila = arrayListOf(t.b)
        while (fila.isNotEmpty()) for (f in incid[fila.removeAt(fila.size - 1)]) if (f != e) for (o in intArrayOf(ta[f], tb[f])) if (v.add(o)) fila.add(o)
        if (t.a in v) emptyList() else listOf(if (v.size * 2 > n) grupoDe((0 until n).filter { it !in v }.toIntArray(), t.b, e) else grupoDe(v.toIntArray(), t.a, e))
    }
    val soltos = (0 until n).filter { incid[it].isNotEmpty() }.map { grupoDe(intArrayOf(it)) }; val todos = (0 until n).toList()
    val sozinho = Array(m) { e -> Grupo(IntArray(0), -1, -1, ByteArray(m).also { it[e] = 1 }, intArrayOf(e)) }; val tudo = Grupo(IntArray(0), -1, -1, ByteArray(m) { 1 }, IntArray(m) { it })

    var parou = false
    fun recoze(voltas: Int, t0: Double) {
        var temp = t0; val degrau = voltas / 100
        fun aceita(dif: Double): Boolean { if (dif <= 0) return true; var q = 1 - dif / temp / 16; if (q <= 0) return false; q *= q; q *= q; q *= q; q *= q; return acaso() < q }
        for (k in 0 until voltas) {
            if (k % 500 == 0 && !continua()) { parou = true; return }
            if (k % degrau == 0 && k != 0) temp *= .968
            val sorte = acaso()
            if (sorte < .2) { val e = floor(acaso() * m).toInt(); val antes = dobraDe[e]; val c0 = parcial(sozinho[e]); dobraDe[e] = floor(acaso() * 6).toInt(); traca(e); if (!aceita(parcial(sozinho[e]) - c0)) { dobraDe[e] = antes; traca(e) }; continue }
            fun passo() = arred((acaso() - .5) * (if (temp > 2) 7 else 3))
            val emX = acaso() < .5; var dx = passo(); var dy = passo(); val gr: Grupo
            if (sorte < .75 || alem.isEmpty()) gr = um(soltos)
            else if (sorte < .92) {
                gr = um(alem)
                if (sorte < .82) {
                    val e = gr.troco; val v = gr.eixo; val o = if (ta[e] == v) tb[e] else ta[e]; val u = vec[floor(acaso() * 8).toInt()]; val c = max(1, arred(tl[e] * (.9 + acaso() * .8) / (if (u[0] != 0 && u[1] != 0) r2 else 1.0)))
                    dx = px[v] + u[0] * c - px[o]; dy = py[v] + u[1] * c - py[o]
                }
            } else { val c = if (emX) px else py; val lim = c[um(todos)]; gr = grupoDe(todos.filter { c[it] > lim }.toIntArray()); if (emX) dy = 0 else dx = 0 }
            if (gr.es.isEmpty() || (dx == 0 && dy == 0)) continue
            val c0 = parcial(gr); for (v in gr.nos) { px[v] += dx; py[v] += dy }; for (e in gr.es) traca(e)
            if (!aceita(parcial(gr) - c0)) { for (v in gr.nos) { px[v] -= dx; py[v] -= dy }; for (e in gr.es) traca(e) }
        }
    }
    for (e in 0 until m) {
        val erro = (0..5).map { f -> dobraDe[e] = f; traca(e); -listOf(da[e] to ta[e], db[e] to tb[e]).fold(0.0) { s, (d, v) -> val u = vec.getOrNull(d) ?: intArrayOf(0, 0); val q = saiMapa(e, v); s + (u[0] * q[0] + u[1] * q[1]) / (if (u[0] != 0 && u[1] != 0) r2 else 1.0) } }
        dobraDe[e] = erro.indexOf(erro.min())
    }
    fun copia() = arrayOf(px.copyOf(), py.copyOf(), dobraDe.copyOf())
    fun poe(s: Array<IntArray>) { s[0].copyInto(px); s[1].copyInto(py); s[2].copyInto(dobraDe); for (e in 0 until m) traca(e) }
    val partida = copia(); var melhor = partida; var custo = Double.POSITIVE_INFINITY
    if (m > 0) {
        val voltas = max(3000, min(60000, m * 560))
        repeat(4) { if (!parou) { poe(partida); recoze(voltas, 14.0); val c = parcial(tudo); if (c < custo) { custo = c; melhor = copia() } } }
        if (!parou) { poe(melhor); recoze(arred(voltas * 1.4), 3.0) }
    }
    if (parou) return null

    val tracos = rede.linhas.associate { it.id to ArrayList<PontoEsquema>() }
    trocos.forEachIndexed { e, t ->
        val q = List(np[e]) { doubleArrayOf(p[e * 8 + 2 * it].toDouble(), p[e * 8 + 2 * it + 1].toDouble()) }; val c = t.est.size - 1; val passo = len[e] / c; val saida = tracos[t.l.id]!!; var feito = 0.0; var k = 0
        for (i in 0 until q.size - 1) {
            val s = dist(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1])
            if (i > 0 && feito / passo - (k - 1) > 1e-6) saida.add(PontoEsquema(q[i][0], q[i][1], null, t.est[k - 1].id, t.est[k].id, feito / passo - (k - 1)))
            while (k <= c && k * passo <= feito + s + 1e-6) {
                if (k > 0 || saida.isEmpty()) { val u = (k * passo - feito) / s; saida.add(PontoEsquema(q[i][0] + u * (q[i + 1][0] - q[i][0]), q[i][1] + u * (q[i + 1][1] - q[i][1]), t.est[k].id)) }
                k++
            }
            feito += s
        }
    }
    nos.forEachIndexed { v, e -> if (incid[v].isEmpty()) tracos[rede.linhas.first { e in it.est }.id]!!.add(PontoEsquema(px[v].toDouble(), py[v].toDouble(), e.id)) }
    return tracos
}
