package pt.marcha

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.view.MotionEvent
import android.view.View
import kotlin.concurrent.thread
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.ceil
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.sign
import kotlin.math.sin

fun mistura(a: Double, b: Double, u: Double) = a + (b - a) * u

/** Cor de cada linha: linhas que se tocam nunca têm a mesma. */
fun coresDasLinhas(linhas: List<Linha>): Map<String, Int> {
    val usos = IntArray(12); val cor = HashMap<String, Int>()
    for (l in linhas.sortedByDescending { it.est.size }) {
        val vizinhas = linhas.filter { o -> o.id in cor && o.est.any { l.id in it.linhas } }.map { cor[it.id]!! }.toSet(); val livres = (0 until 12).filter { it !in vizinhas }.ifEmpty { (0 until 12).toList() }
        val c = livres.reduce { m, i -> if (usos[i] < usos[m]) i else m }; cor[l.id] = c; usos[c]++
    }
    return cor
}

/** A rede por localização ou em esquema, com os comboios a andar. É a mesma vista de docs/editor/rede.js; as medidas estão em dp. */
class VistaRede(ctx: Context, private val t: Tema) : View(ctx) {
    var escolhe: (Estacao?, Comboio?) -> Unit = { _, _ -> }
    var move: (Estacao, Double, Double) -> Unit = { _, _, _ -> }
    var est: Estacao? = null; var lin: Linha? = null; var hora: Double? = null; var dia: Int? = null; var aMover = false
    var modo = "geo"; private set
    private class V(var k: Double = 1.0, var x: Double = 0.0, var y: Double = 0.0)
    private class Pt(val g: DoubleArray, val sx: Double, val sy: Double, val est: Estacao?) { var gx = g[0]; var gy = g[1] }
    private class Nome(val e: Estacao, val ang: Double, val ox: Double, val oy: Double, val s: Int, val lg: Double)
    private val vs = mapOf("geo" to V(), "esq" to V()); private val v get() = vs[modo]!!
    private var rede: Projeto? = null; private var quer = "geo"; private var forma: List<Any>? = null; private var esquema: Map<String, List<PontoEsquema>>? = null; private var u = 0.0
    private var pts: Map<String, List<Pt>> = emptyMap(); private var sitio: Map<String, DoubleArray> = emptyMap(); private var nomes: List<Nome> = emptyList(); private var vao = 1.0
    var cores: Map<String, Int> = emptyMap(); private set
    private val d = resources.displayMetrics.density.toDouble(); private var w = 0.0; private var h = 0.0
    private val p = Paint(Paint.ANTI_ALIAS_FLAG); private val tx = Paint(Paint.ANTI_ALIAS_FLAG); private val path = Path(); private val rect = RectF()
    private var andam: List<Triple<Comboio, Double, Double>> = emptyList()

    // ---- dados ----
    fun poe(r: Projeto, nova: Boolean) {
        val vazia = nova || rede?.estacoes.isNullOrEmpty(); rede = r; est = if (nova) null else r.porId[est?.id]; lin = if (nova) null else r.linhas.find { it.id == lin?.id }; cores = coresDasLinhas(r.linhas); if (r.estacoes.isEmpty()) { forma = null; invalidate(); return }
        val vaos = r.linhas.flatMap { l -> (1 until l.est.size).map { i -> hypot(l.est[i].pos[0] - l.est[i - 1].pos[0], l.est[i].pos[1] - l.est[i - 1].pos[1]) } }.sorted(); vao = vaos.getOrNull(vaos.size / 2)?.takeIf { it > 0 } ?: 1.0
        val f = listOf(r.linhas.map { l -> l.id to l.est.map { it.id } }, r.estacoes.map { it.pos.toList() }); if (f != forma) { forma = f; esquema = null; calcula(r, f) }
        liga(); if (!r.temPosicoes) quer = "esq"
        if (vazia || (!r.temPosicoes && modo == "geo")) { modo = "geo"; u = 0.0; if (w > 0) vs["geo"]!!.let { poeAjuste(it, r.estacoes, "geo") }; poeModo(quer) } else refaz()
    }
    private fun liga() {
        val r = rede!!; val e = esquema; val s = HashMap<String, DoubleArray>()
        pts = r.linhas.associate { l -> l.id to if (e != null) e[l.id]!!.map { q ->
            val x = q.est?.let { r.porId[it] }; if (x != null) s[x.id] = doubleArrayOf(q.x, q.y)
            Pt(x?.pos ?: r.porId[q.de]!!.pos.let { a -> val b = r.porId[q.ate]!!.pos; doubleArrayOf(mistura(a[0], b[0], q.f), mistura(a[1], b[1], q.f)) }, q.x, q.y, x)
        } else l.est.map { Pt(it.pos, 0.0, 0.0, it) } }
        sitio = s
    }
    private fun calcula(r: Projeto, f: List<Any>) = thread(name = "esquema") { val e = fazEsquema(r) { forma === f } ?: return@thread; post { if (forma === f) { esquema = e; liga(); if (quer == "esq") poeModo("esq") } } }

    // ---- contas ----
    private val pronta get() = !rede?.estacoes.isNullOrEmpty() && w > 0 && !(quer == "esq" && esquema == null)
    private fun ex(q: Pt): Double { val a = vs["geo"]!!; val b = vs["esq"]!!; return if (u == 0.0) q.gx * a.k + a.x else if (u == 1.0) q.sx * b.k + b.x else mistura(q.gx * a.k + a.x, q.sx * b.k + b.x, u) }
    private fun ey(q: Pt): Double { val a = vs["geo"]!!; val b = vs["esq"]!!; return if (u == 0.0) q.gy * a.k + a.y else if (u == 1.0) q.sy * b.k + b.y else mistura(q.gy * a.k + a.y, q.sy * b.k + b.y, u) }
    private val zero = doubleArrayOf(0.0, 0.0)
    private fun coord(e: Estacao) = if (modo == "geo") e.pos else sitio[e.id] ?: zero
    private fun ponto(e: Estacao): DoubleArray { val s = sitio[e.id] ?: zero; val q = Pt(e.pos, s[0], s[1], e); return doubleArrayOf(ex(q), ey(q)) }
    fun no(e: Estacao) = e.linhas.size > 1 || e.viz.size != 2
    private fun folga(e: Estacao): Double { val c = coord(e); return if (e.viz.isEmpty()) 99.0 else e.viz.sumOf { hypot(c[0] - coord(it)[0], c[1] - coord(it)[1]) } / e.viz.size * v.k }
    private val grossura get() = if (modo == "esq") max(3.5, min(9.0, vs["esq"]!!.k * .27)) else max(3.0, min(7.0, 2.5 + vs["geo"]!!.k * vao / 8))
    private fun letra(e: Estacao) { if (no(e)) { tx.typeface = t.numForte; tx.textSize = 14f } else { tx.typeface = t.num; tx.textSize = 13f } }
    private fun rumo(e: Estacao): DoubleArray {
        val l = if (lin?.est?.contains(e) == true) lin!!.id else e.linhas[0]; val q = pts[l]!!; val i = q.indexOfFirst { it.est === e }; val a = q.getOrElse(i - 1) { q[i] }; val b = q.getOrElse(i + 1) { q[i] }; val geo = modo == "geo"
        val x = if (geo) b.gx - a.gx else b.sx - a.sx; val y = if (geo) b.gy - a.gy else b.sy - a.sy; val n = hypot(x, y).let { if (it == 0.0) 1.0 else it }; return doubleArrayOf(x / n, y / n)
    }

    // Escolhe que nomes cabem e onde, dos mais importantes para os menos (explicação em rede.js).
    private fun colocaNomes() {
        val r = rede!!; val k = v.k; val w0 = grossura; val c = 3.0; val cheio = HashSet<Long>(); val geo = modo == "geo"
        fun cel(x: Double, y: Double) = (floor(x / c).toLong() + 32768) * 65536 + floor(y / c).toLong() + 32768
        for (q in pts.values) for (i in 1 until q.size) {
            val ax = (if (geo) q[i - 1].gx else q[i - 1].sx) * k; val ay = (if (geo) q[i - 1].gy else q[i - 1].sy) * k; val dx = (if (geo) q[i].gx else q[i].sx) * k - ax; val dy = (if (geo) q[i].gy else q[i].sy) * k - ay; val n = max(1, ceil(hypot(dx, dy) / c).toInt())
            if (n < 4000) for (j in 0..n) for (o in doubleArrayOf(-w0 / 2, 0.0, w0 / 2)) { val x = ax + dx * j / n; val y = ay + dy * j / n; cheio.add(cel(x + o, y)); cheio.add(cel(x, y + o)) }
        }
        val postos = ArrayList<Nome>(); val medida = HashMap<Estacao, Double>()
        fun largo(e: Estacao) = medida.getOrPut(e) { letra(e); tx.measureText(e.nome) + 2.0 }
        val minimo = if (r.estacoes.size < 100) 6.0 else if (geo) 13.0 else 17.0
        val lista = (lin?.est ?: r.estacoes).filter { it === est || no(it) || folga(it) >= minimo }
        val deitada = r.linhas.filter { l -> l.est.sumOf(::largo) / l.est.size * 1.35 < 2 * k }.map { it.id }.toSet()
        fun peso(e: Estacao) = if (e === est) 1000 else if (e.viz.size > 2) 10 + e.viz.size else if (e.linhas.size > 1) 9 else if (no(e)) 5 else 0
        for (e in lista.sortedByDescending(::peso)) {
            val lg = largo(e); val x0 = coord(e)[0] * k; val y0 = coord(e)[1] * k; val nn = no(e); val q = if (nn) max(3.0, w0 * .78) + 5 else w0 / 2 + 6
            var (vx, vy) = rumo(e); if (vy > 0) { vx = -vx; vy = -vy }
            val hor = -vy < abs(vx) * .4; val fim = e.viz.size == 1; val perto = folga(e) >= minimo
            fun o(ang: Double, ox: Double, oy: Double, s: Int) = Nome(e, ang, ox, oy, s, lg)
            val dir = o(0.0, -vy * q + 3, vx * q, 1); val esq = o(0.0, vy * q - 3, -vx * q, -1); val cima = o(-PI / 4, 3.0, -q - 4, 1); val baixo = o(-PI / 4, -3.0, q + 4, -1); val sobre = o(0.0, -lg / 2, -q - 5, 1); val sob = o(0.0, -lg / 2, q + 6, 1)
            val z = q * .8; val cantos = listOf(o(0.0, z, -z - 6, 1), o(0.0, z, z + 6, 1), o(0.0, -z, -z - 6, -1), o(0.0, -z, z + 6, -1)); val lados = listOf(o(0.0, q, 0.0, 1), o(0.0, -q, 0.0, -1)); val f = if (fim && coord(e.viz[0])[0] > coord(e)[0]) 1 else 0
            val op = when {
                geo -> lados + cantos + sobre + sob
                hor && fim -> listOf(lados[f], cantos[2 * f], cantos[2 * f + 1], sobre, sob, cima, baixo)
                hor && (!perto || e.linhas[0] in deitada) -> listOf(sobre, sob) + cantos + cima + baixo
                hor -> listOf(cima, baixo, sobre, sob) + cantos
                nn -> lados + cantos + sobre + sob + cima + baixo
                else -> listOf(dir, esq) + cantos
            }
            var certo: Nome? = null; val cels = ArrayList<Long>()
            for (a in op) {
                val cs = cos(a.ang) * a.s; val sn = sin(a.ang) * a.s; cels.clear(); var livre = true; var s = 0.0
                while (s <= lg + 2 * c && livre) { for (y in doubleArrayOf(-5.5, -2.8, 0.0, 2.8, 5.5)) { val z1 = cel(x0 + a.ox + s * cs - y * sn, y0 + a.oy + s * sn + y * cs); if (z1 in cheio) { livre = false; break }; cels.add(z1) }; s += c }
                if (livre) { certo = a; break }
            }
            if (certo != null) cheio.addAll(cels) else if (e === est) certo = op[0]
            if (certo != null) postos.add(certo)
        }
        nomes = postos
    }

    // ---- desenho ----
    private fun escreve(c: Canvas, s: String, x: Double, y: Double, cor: Int, contorno: Int? = null) {
        val yb = (y - (tx.ascent() + tx.descent()) / 2).toFloat()
        if (contorno != null) { tx.style = Paint.Style.STROKE; tx.strokeWidth = 4f; tx.strokeJoin = Paint.Join.ROUND; tx.color = contorno; c.drawText(s, x.toFloat(), yb, tx); tx.style = Paint.Style.FILL }
        tx.color = cor; c.drawText(s, x.toFloat(), yb, tx)
    }
    private fun bola(c: Canvas, x: Double, y: Double, r: Double, dentro: Int?, fora: Int?, esp: Double) { if (dentro != null) { p.style = Paint.Style.FILL; p.color = dentro; c.drawCircle(x.toFloat(), y.toFloat(), r.toFloat(), p) }; if (fora != null) { p.style = Paint.Style.STROKE; p.color = fora; p.strokeWidth = esp.toFloat(); c.drawCircle(x.toFloat(), y.toFloat(), r.toFloat(), p) } }
    private fun alfa(cor: Int, a: Double) = (cor and 0xFFFFFF) or ((a * 255).toInt() shl 24)

    override fun onDraw(c: Canvas) {
        c.drawColor(t.quadro); val r = rede ?: return; if (r.estacoes.isEmpty()) return; c.save(); c.scale(d.toFloat(), d.toFloat()); tx.textAlign = Paint.Align.CENTER
        if (!pronta) { tx.typeface = t.media; tx.textSize = 15f; escreve(c, "A desenhar o esquema…", w / 2, h / 2, t.tinta); c.restore(); return }
        val g = grossura; val parado = u == 0.0 || u == 1.0; val raio = u * min(g * 1.6, vs["esq"]!!.k * .8); val so = lin; p.strokeJoin = Paint.Join.ROUND; p.strokeCap = Paint.Cap.BUTT
        for (l in if (so != null) r.linhas.filter { it !== so } + so else r.linhas) {
            val q = pts[l.id] ?: continue; path.rewind(); path.moveTo(ex(q[0]).toFloat(), ey(q[0]).toFloat())
            for (i in 1 until q.size) {
                val x = ex(q[i]); val y = ey(q[i]); val x0 = ex(q[i - 1]); val y0 = ey(q[i - 1]); val s = q.getOrElse(i + 1) { q[i] }; val x1 = ex(s); val y1 = ey(s); val m = hypot(x - x0, y - y0); val n = hypot(x1 - x, y1 - y); val a = min(if (q[i].est != null) raio * .4 else raio, min(m, n) / 2)
                if (a < .5) path.lineTo(x.toFloat(), y.toFloat()) else { path.lineTo((x - (x - x0) / m * a).toFloat(), (y - (y - y0) / m * a).toFloat()); path.quadTo(x.toFloat(), y.toFloat(), (x + (x1 - x) / n * a).toFloat(), (y + (y1 - y) / n * a).toFloat()) }
            }
            val cor = t.linhas[cores[l.id] ?: 0]; p.style = Paint.Style.STROKE; p.strokeWidth = g.toFloat(); p.color = if (so != null && l !== so) alfa(cor, .18) else cor; c.drawPath(path, p)
            if (g >= 4 && parado) { // via dupla: um filete claro a meio do traço
                p.strokeWidth = (g * .26).toFloat(); p.color = t.quadro; var a: Estacao? = q[0].est
                for (i in 1 until q.size) { val b = q[i].est ?: q.drop(i).firstOrNull { it.est != null }?.est; if (a != null && b != null && (r.trocos["${a.id}|${b.id}"]?.vias ?: 1) > 1) c.drawLine(ex(q[i - 1]).toFloat(), ey(q[i - 1]).toFloat(), ex(q[i]).toFloat(), ey(q[i]).toFloat(), p); if (q[i].est != null) a = q[i].est }
            }
        }
        val comNome = nomes.associateBy { it.e }
        for (e in r.estacoes) {
            val (x, y) = ponto(e); if (x < -40 || y < -40 || x > w + 40 || y > h + 40) continue; val a = if (so != null && e !in so.est) .18 else 1.0
            if (no(e)) bola(c, x, y, max(3.0, g * .78), t.quadro, alfa(t.tinta, a), max(1.5, g * .34))
            else if (parado && folga(e) > (if (modo == "esq") 12.0 else g * 1.6)) {
                if (modo == "esq") { val (vx, vy) = rumo(e); val n = comNome[e]; val s = if (n != null) sign(-vy * n.ox + vx * n.oy).let { if (it == 0.0) 1.0 else it } else 1.0; p.style = Paint.Style.STROKE; p.strokeWidth = (g * .62).toFloat(); p.color = alfa(t.linhas[cores[e.linhas[0]] ?: 0], a); c.drawLine(x.toFloat(), y.toFloat(), (x - vy * s * g * 1.15).toFloat(), (y + vx * s * g * 1.15).toFloat(), p) }
                else bola(c, x, y, g * .3, t.quadro, null, 0.0)
            }
            if (e === est) bola(c, x, y, g + 7, null, t.tinta, 3.0)
        }
        if (parado) {
            for (n in nomes) { val (x, y) = ponto(n.e); if (x < -n.lg || y < -n.lg || x > w + n.lg || y > h + n.lg) continue; c.save(); c.translate((x + n.ox).toFloat(), (y + n.oy).toFloat()); c.rotate((n.ang * 180 / PI).toFloat()); letra(n.e); tx.textAlign = if (n.s > 0) Paint.Align.LEFT else Paint.Align.RIGHT; escreve(c, n.e.nome, 0.0, 0.0, t.tinta, t.quadro); c.restore() }
            hora?.let { pintaComboios(c, r, it, g) }
        }
        c.restore()
    }
    // etiqueta preta com o número a amarelo, como num quadro de comando
    private fun pintaComboios(c: Canvas, r: Projeto, hr: Double, g: Double) {
        val postas = ArrayList<DoubleArray>(); val onde = ArrayList<Triple<Comboio, Double, Double>>(); val mal = r.conflitos.filter { hr >= it.de && hr <= it.a }.flatMap { listOf(it.x.c, it.y.c) }.toSet(); tx.typeface = t.numForte; tx.textSize = 13f; tx.textAlign = Paint.Align.LEFT
        for (k in r.comboios) {
            if (dia != null && k.dias[dia!!] != '1') continue; val o = r.onde(k, hr) ?: continue; val (x, y) = entre(o); val lg = tx.measureText(k.nome) + 14.0; onde.add(Triple(k, x, y)); if (x < -lg || y < -30 || x > w + lg || y > h + 30) continue
            val lugar = listOf(12.0 to -30.0, 12.0 to 10.0, -12 - lg to -30.0, -12 - lg to 10.0, -lg / 2 to -38.0, -lg / 2 to 18.0).map { doubleArrayOf(x + it.first, y + it.second) }.find { q -> postas.none { q[0] < it[0] + it[2] + 3 && it[0] < q[0] + lg + 3 && q[1] < it[1] + 24 && it[1] < q[1] + 24 } }; val m = k in mal
            if (lugar != null) { postas.add(doubleArrayOf(lugar[0], lugar[1], lg)); p.style = Paint.Style.STROKE; p.strokeWidth = 1.5f; p.color = t.tinta; c.drawLine(x.toFloat(), y.toFloat(), (lugar[0] + if (lugar[0] > x) 0.0 else if (lugar[0] + lg < x) lg else lg / 2).toFloat(), (lugar[1] + 10.5).toFloat(), p) }
            bola(c, x, y, max(5.0, g * .8), if (m) t.vermelho else t.amarelo, t.preto, 2.0)
            if (lugar != null) { rect.set(lugar[0].toFloat(), lugar[1].toFloat(), (lugar[0] + lg).toFloat(), (lugar[1] + 21).toFloat()); p.style = Paint.Style.FILL; p.color = t.preto; c.drawRoundRect(rect, 4f, 4f, p); p.style = Paint.Style.STROKE; p.strokeWidth = if (m) 2.5f else 1f; p.color = if (m) t.vermelho else t.quadro; c.drawRoundRect(rect, 4f, 4f, p); escreve(c, k.nome, lugar[0] + 7, lugar[1] + 10.5, t.amarelo) }
        }
        andam = onde
    }
    private fun entre(o: Sitio): DoubleArray {
        val tr = rede!!.trocos["${o.a.id}|${o.b.id}"]; if (o.a === o.b || tr == null) return ponto(if (o.u < .5) o.a else o.b)
        val l = pts[tr.l.id]!!; val i = l.indexOfFirst { it.est === o.a }; val j = l.indexOfFirst { it.est === o.b }; var q = l.subList(min(i, j), max(i, j) + 1).map { doubleArrayOf(ex(it), ey(it)) }; if (i > j) q = q.reversed()
        val ds = (1 until q.size).map { hypot(q[it][0] - q[it - 1][0], q[it][1] - q[it - 1][1]) }; var s = o.u * ds.sum(); var k = 0; while (k < ds.size - 1 && s > ds[k]) s -= ds[k++]
        val f = if (ds[k] > 0) s / ds[k] else 0.0; return doubleArrayOf(mistura(q[k][0], q[k + 1][0], f), mistura(q[k][1], q[k + 1][1], f))
    }
    private val arruma = Runnable { if (pronta) colocaNomes(); invalidate() }
    fun refaz() { removeCallbacks(arruma); arruma.run() }
    private fun refazJa() { removeCallbacks(arruma); postDelayed(arruma, 90); invalidate() }

    // ---- movimento ----
    private var anim: android.animation.ValueAnimator? = null
    private fun anima(ms: Long, f: (Double) -> Unit, fim: () -> Unit) { anim?.cancel(); anim = android.animation.ValueAnimator.ofFloat(0f, 1f).apply { duration = ms; addUpdateListener { val q = (it.animatedValue as Float).toDouble(); f(q); invalidate(); if (q >= 1.0) fim() }; start() } }
    private fun ajuste(ests: List<Estacao>, m: String): V {
        val q = ests.map { if (m == "geo") it.pos else sitio[it.id] ?: zero }; val x0 = q.minOf { it[0] }; val x1 = q.maxOf { it[0] }; val y0 = q.minOf { it[1] }; val y1 = q.maxOf { it[1] }; val mx = min(160.0, w * .16); val mt = 74.0; val mb = if (hora == null) 40.0 else 96.0
        val k = min(min((w - 2 * mx) / max(x1 - x0, 1e-9), (h - mt - mb) / max(y1 - y0, 1e-9)), if (m == "geo") 220 / vao else 44.0); return V(k, w / 2 - (x0 + x1) / 2 * k, mt + (h - mt - mb) / 2 - (y0 + y1) / 2 * k)
    }
    private fun poeAjuste(q: V, ests: List<Estacao>, m: String) { val a = ajuste(ests, m); q.k = a.k; q.x = a.x; q.y = a.y }
    private fun limites(m: String): Pair<Double, Double> { val k = ajuste(rede!!.estacoes, m).k; return k * .7 to max(if (m == "geo") 700 / vao else 70.0, k) }
    private fun vai(b: V) { val q = v; val a = V(q.k, q.x, q.y); anima(380, { s -> q.k = a.k * (b.k / a.k).pow(s); val f = if (abs(b.k - a.k) < 1e-9) s else (q.k - a.k) / (b.k - a.k); q.x = mistura(a.x, b.x, f); q.y = mistura(a.y, b.y, f) }, ::refaz) }
    fun enquadra() { if (pronta) vai(ajuste(lin?.est ?: rede!!.estacoes, modo)) }
    fun centra(e: Estacao) { if (!pronta) return; val b = limites(modo).second; val k = max(v.k, if (modo == "esq") 30.0 else min(b, v.k * 34 / folga(e).let { if (it == 0.0) 34.0 else it })); val c = coord(e); vai(V(k, w / 2 - c[0] * k, h * .36 - c[1] * k)) }
    private fun amplia(f: Double, x: Double, y: Double) { val q = v; val (a, b) = limites(modo); val k = max(a, min(b, q.k * f)); q.x = x - (x - q.x) * k / q.k; q.y = y - (y - q.y) * k / q.k; q.k = k; refazJa() }
    /** Troca de vista: a rede desdobra-se do mapa para o esquema, ou ao contrário. */
    fun poeModo(m: String) {
        quer = m; val r = rede; if (r == null || r.estacoes.isEmpty() || w == 0.0) { modo = m; u = if (m == "esq") 1.0 else 0.0; return }; if (m == "esq" && esquema == null) { invalidate(); return }
        val muda = modo != m; modo = m; if (muda || v.k == 1.0) poeAjuste(v, lin?.est ?: r.estacoes, m); val de = u; val ate = if (m == "esq") 1.0 else 0.0
        if (de == ate) refaz() else anima(700, { s -> u = if (s >= 1) ate else mistura(de, ate, s) }, ::refaz)
    }
    override fun onSizeChanged(nw: Int, nh: Int, ow: Int, oh: Int) { val w0 = w; val h0 = h; w = nw / d; h = nh / d; val r = rede; if (r == null || r.estacoes.isEmpty() || w <= 0) return; if (w0 == 0.0) { for (m in listOf("geo", "esq")) if (m == "geo" || esquema != null) poeAjuste(vs[m]!!, r.estacoes, m); poeModo(quer) } else for (q in vs.values) { q.x += (w - w0) / 2; q.y += (h - h0) / 2 }; post(arruma) }

    private fun achaEstacao(x: Double, y: Double, raio: Double): Estacao? {
        val e = (lin?.est ?: rede!!.estacoes).minByOrNull { val q = ponto(it); hypot(q[0] - x, q[1] - y) }; if (e != null && ponto(e).let { hypot(it[0] - x, it[1] - y) } < raio) return e
        return nomes.find { n -> val q = ponto(n.e); val dx = x - q[0] - n.ox; val dy = y - q[1] - n.oy; val a = (dx * cos(n.ang) + dy * sin(n.ang)) * n.s; val b = dy * cos(n.ang) - dx * sin(n.ang); a > -6 && a < n.lg + 6 && abs(b) < 14 }?.e
    }
    private var andou = 0.0; private var ux = 0.0; private var uy = 0.0; private var ud = 0.0; private var leva: Estacao? = null; private var levaDe = zero
    @SuppressLint("ClickableViewAccessibility")
    override fun onTouchEvent(e: MotionEvent): Boolean {
        if (!pronta) return true; val n = e.pointerCount; val solta = if (e.actionMasked == MotionEvent.ACTION_POINTER_UP) e.actionIndex else -1; val vivos = (0 until n).filter { it != solta }.take(2); val x = vivos.sumOf { e.getX(it) / d } / vivos.size; val y = vivos.sumOf { e.getY(it) / d } / vivos.size; val dist = if (vivos.size > 1) hypot((e.getX(vivos[0]) - e.getX(vivos[1])) / d, (e.getY(vivos[0]) - e.getY(vivos[1])) / d) else 0.0
        when (e.actionMasked) {
            MotionEvent.ACTION_DOWN -> { anim?.let { if (u == 0.0 || u == 1.0) it.cancel() }; andou = 0.0; leva = if (aMover && modo == "geo") achaEstacao(x, y, 28.0) else null; leva?.let { levaDe = it.pos } }
            MotionEvent.ACTION_POINTER_DOWN -> { leva?.pos = levaDe; leva = null; andou = 99.0; liga() }
            MotionEvent.ACTION_MOVE -> {
                val dx = x - ux; val dy = y - uy; andou += hypot(dx, dy); val l = leva
                if (l != null) { l.pos = doubleArrayOf(l.pos[0] + dx / v.k, l.pos[1] + dy / v.k); for (q in pts.values) for (a in q) if (a.est === l) { a.gx = l.pos[0]; a.gy = l.pos[1] }; invalidate() }
                else if (andou > 6) { v.x += dx; v.y += dy; if (dist > 0 && ud > 0) amplia(dist / ud, x, y) else invalidate() }
            }
            MotionEvent.ACTION_CANCEL -> { leva?.pos = levaDe; leva = null; liga(); invalidate() }
            MotionEvent.ACTION_UP -> {
                val l = leva; leva = null
                if (l != null && andou > 6) { val q = l.pos; l.pos = levaDe; move(l, q[0], q[1]) }
                else if (andou <= 6) { val k = if (hora != null) andam.minByOrNull { hypot(it.second - x, it.third - y) }?.takeIf { hypot(it.second - x, it.third - y) < 18 } else null; if (k != null) escolhe(null, k.first) else escolhe(achaEstacao(x, y, 26.0), null); performClick() }
            }
        }
        ux = x; uy = y; ud = dist; return true
    }
    override fun performClick(): Boolean { super.performClick(); return true }
}
