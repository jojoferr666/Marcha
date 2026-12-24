package pt.marcha

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Canvas
import android.graphics.DashPathEffect
import android.graphics.Paint
import android.graphics.Path
import android.view.MotionEvent
import android.view.View
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.ceil
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min

/** Gráfico de marchas de um percurso, igual ao de docs/editor/grafico.js; as medidas estão em dp. */
class VistaGrafico(ctx: Context, private val t: Tema) : View(ctx) {
    var escolhe: (Comboio?) -> Unit = {}
    var desloca: (Comboio, Double, Int) -> Unit = { _, _, _ -> }
    var conflito: (Conflito) -> Unit = {}
    /** Sem toques nem nomes: serve de miniatura na lista de projetos. */
    var mini = false
    class NoG(val i: Int, val t0: Double, val t1: Double, val p: Paragem, val k: Int)
    private class Risco(val k: Comboio, val tr: List<List<NoG>>)
    private class Leva(val k: Int, val seg: Double)
    private class Marca(val x: Double, val y: Double, val k: Int)
    private var pr: Projeto? = null; private var per: Percurso? = null; private var com: Comboio? = null; private var dia: Int? = null; private var riscos: List<Risco> = emptyList(); private var leva: Leva? = null; private var marcas: List<Marca> = emptyList(); private var losangos: List<Triple<Conflito, Double, Double>> = emptyList()
    private var t0 = 5 * 3600.0; private var kx = .05; private var y0 = 0.0; private var ky = 1.0
    private val d = resources.displayMetrics.density.toDouble(); private var w = 0.0; private var h = 0.0
    private val topo get() = if (mini) 0.0 else 44.0; private val esq get() = if (mini) 0.0 else if (w < 620) 96.0 else 172.0; private val alto get() = max(30.0, h - topo - if (mini) 12 else 38); private val margem get() = if (mini) 6 else 16
    private val p = Paint(Paint.ANTI_ALIAS_FLAG); private val tx = Paint(Paint.ANTI_ALIAS_FLAG); private val path = Path(); private val tracejado = DashPathEffect(floatArrayOf(5f, 4f), 0f)
    private fun xx(s: Double) = esq + (s - t0) * kx
    private fun yy(i: Int) = topo + margem + per!!.km[i] * ky - y0
    private val total get() = per?.km?.last()?.takeIf { it > 0 } ?: 1.0

    fun poe(r: Projeto, percurso: Percurso?, comboio: Comboio?, d: Int?) {
        val outro = percurso?.chave != per?.chave || pr == null || riscos.isEmpty(); pr = r; per = percurso; com = comboio; dia = d
        riscos = if (percurso == null) emptyList() else r.comboios.filter { d == null || it.dias[d] == '1' }.map { k -> Risco(k, r.trajetos(k, percurso).map { l -> l.map { NoG(it.i, it.t0, it.t1, it.p, k.par.indexOf(it.p)) } }) }.filter { it.tr.isNotEmpty() }
        if (outro) ajusta() else { prende(); invalidate() }
    }
    /** Mostra o percurso todo e a zona do dia onde há comboios, no máximo 4 horas (na miniatura, 12). */
    fun ajusta() {
        if (w == 0.0 || per == null) return; val ts = riscos.flatMap { it.tr.flatten() }; val a = ts.minOfOrNull { it.t0 } ?: (6 * 3600.0); val b = ts.maxOfOrNull { it.t1 } ?: (10 * 3600.0); val dur = max(2700.0, min((if (mini) 12 else if (w < 620) 3 else 6) * 3600.0, b - a)) * 1.08
        ky = alto / total; y0 = 0.0; kx = (w - esq - if (mini) 0 else 12) / dur; t0 = max(0.0, a - dur * .04); prende(); invalidate()
    }
    private fun prende() {
        val larg = w - esq; if (larg <= 0) return; kx = max(larg / (26 * 3600), min(1.2, kx)); ky = max(alto / total, min(max(60.0, alto / total), ky)); t0 = max(-600.0, min(26 * 3600 - larg / kx, t0)); y0 = max(0.0, min(total * ky - alto, y0))
    }
    private fun amplia(fx: Double, fy: Double, x: Double, y: Double) { val s = t0 + (x - esq) / kx; val k = (y - topo - margem + y0) / ky; kx *= fx; ky *= fy; prende(); t0 = s - (x - esq) / kx; y0 = k * ky - (y - topo - margem); prende(); invalidate() }
    fun mostra(c: Comboio) { val ts = riscos.find { it.k === c }?.tr?.flatten() ?: return; val a = ts.first().t0; val b = ts.last().t1; val larg = w - esq; if (xx(b) < esq + 30 || xx(a) > w - 30) { t0 = if ((b - a) * kx > larg) a - 30 / kx else (a + b) / 2 - larg / kx / 2; prende() }; invalidate() }
    fun mostraHora(s: Double) { if (xx(s) < esq + 20 || xx(s) > w - 20) { t0 = s - (w - esq) / kx / 2; prende(); invalidate() } }

    private fun linha(c: Canvas, x0: Double, y0: Double, x1: Double, y1: Double) = c.drawLine(x0.toFloat(), y0.toFloat(), x1.toFloat(), y1.toFloat(), p)
    private fun risca(cor: Int, esp: Number) { p.style = Paint.Style.STROKE; p.color = cor; p.strokeWidth = esp.toFloat() }
    private fun enche(cor: Int) { p.style = Paint.Style.FILL; p.color = cor }
    private fun caixa(c: Canvas, x: Double, y: Double, l: Double, a: Double) = c.drawRect(x.toFloat(), y.toFloat(), (x + l).toFloat(), (y + a).toFloat(), p)
    private fun escreve(c: Canvas, s: String, x: Double, y: Double, cor: Int, al: Paint.Align = Paint.Align.LEFT) { tx.textAlign = al; tx.color = cor; c.drawText(s, x.toFloat(), (y - (tx.ascent() + tx.descent()) / 2).toFloat(), tx) }
    private fun corta(s: String, lg: Double): String { if (tx.measureText(s) <= lg) return s; var r = s; while (r.length > 1 && tx.measureText("$r…") > lg) r = r.dropLast(1); return r.trim() + "…" }
    private fun importa(i: Int) = per!!.est.let { it[i].linhas.size > 1 || (it[i].vias ?: 0) > 1 || i == 0 || i == it.size - 1 }

    override fun onDraw(c: Canvas) {
        c.drawColor(t.papel); val per = per ?: return; val r = pr ?: return; c.save(); c.scale(d.toFloat(), d.toFloat()); val fundo = min(h, yy(per.est.size - 1) + margem)
        val passo = listOf(60, 300, 600, 900, 1800, 3600).find { it * kx >= 11 } ?: 3600; val texto = listOf(300, 600, 900, 1800, 3600, 7200, 10800).find { it * kx >= 46 } ?: 21600; val fim = t0 + (w - esq) / kx
        c.save(); c.clipRect(esq.toFloat(), 0f, w.toFloat(), h.toFloat())
        var s = ceil(t0 / passo) * passo; while (s <= fim) { val cheia = s % 3600 == 0.0; risca(if (cheia) t.borda else t.linha, 1); linha(c, xx(s), if (cheia) 0.0 else topo, xx(s), fundo); s += passo }
        if (!mini) { s = ceil(t0 / texto) * texto; while (s <= fim) { val hr = ((s % DIA) + DIA) % DIA; if (hr % 3600 == 0.0) { tx.typeface = t.numForte; tx.textSize = 20f; escreve(c, (hr / 3600).toInt().toString(), xx(s) + 6, 23.0, t.tinta) } else { tx.typeface = t.num; tx.textSize = 13f; escreve(c, (hr % 3600 / 60).toInt().toString().padStart(2, '0'), xx(s), 28.0, t.tinta2, Paint.Align.CENTER) }; s += texto } }
        c.restore(); c.save(); c.clipRect(0f, topo.toFloat(), w.toFloat(), h.toFloat())
        for (i in per.est.indices) { val y = yy(i); if (y >= topo - 2 && y <= h + 2) { risca(if (importa(i)) t.borda else t.linha, 1); linha(c, esq, y, w, y) } }
        if (!mini) {
            enche(t.papel); caixa(c, 0.0, topo, esq, h - topo); val xv = esq - 12; risca(t.tinta, 2); linha(c, xv, max(topo, yy(0)), xv, min(h, yy(per.est.size - 1))); val livre = ArrayList<Double>()
            for (i in per.est.indices.sortedByDescending(::importa)) {
                val y = yy(i); if (y < topo - 2 || y > h + 8) continue; val im = importa(i); risca(t.tinta, 2)
                if (im) { enche(t.papel); c.drawCircle(xv.toFloat(), y.toFloat(), 4.5f, p); risca(t.tinta, 2); c.drawCircle(xv.toFloat(), y.toFloat(), 4.5f, p) } else linha(c, xv - 4, y, xv + 4, y)
                if (livre.any { abs(it - y) < 14 }) continue; livre.add(y); tx.typeface = if (im) t.numForte else t.num; tx.textSize = 13f; escreve(c, corta(per.est[i].nome, xv - 16), 8.0, y, if (im) t.tinta else t.tinta2)
            }
        }
        c.restore(); if (!mini) { risca(t.tinta, 1); linha(c, 0.0, topo, w, topo) }

        c.save(); c.clipRect(esq.toFloat(), topo.toFloat(), w.toFloat(), h.toFloat()); p.strokeJoin = Paint.Join.ROUND; val desl = leva?.seg ?: 0.0
        val conf = if (mini) emptyList() else r.conflitos.filter { f -> (dia == null || (f.x.c.dias[dia!!] == '1' && f.y.c.dias[dia!!] == '1')) && f.e0.id in per.pos && f.e1.id in per.pos && abs(per.pos[f.e0.id]!! - per.pos[f.e1.id]!!) <= 1 }
        for (f in conf) if (f.tipo != "vias") { val a = yy(per.pos[f.e0.id]!!); val b = yy(per.pos[f.e1.id]!!); val x = xx(f.de); enche((t.vermelho and 0xFFFFFF) or (0x29 shl 24)); caixa(c, x, min(a, b), max(3.0, xx(f.a) - x), abs(b - a)) }
        // quando se arrasta uma partida (k0 > 0), o comboio fica mais tempo nessa estação e só o resto da viagem anda
        fun traco(tr: List<NoG>, seg: Double, k0: Int) { path.rewind(); tr.forEachIndexed { j, q -> val y = yy(q.i).toFloat(); val x = xx(q.t0 + if (q.k > k0 || k0 == 0) seg else 0.0).toFloat(); if (j > 0) path.lineTo(x, y) else path.moveTo(x, y); path.lineTo(xx(q.t1 + if (q.k >= k0) seg else 0.0).toFloat(), y) }; c.drawPath(path, p) }
        for (o in riscos.sortedBy { it.k === com }) {
            val sel = o.k === com; val cor = t.comboio(o.k.cor)
            for (q in o.tr) { if (sel && leva != null) { risca(cor, 1.6); p.pathEffect = tracejado; traco(q, 0.0, 0); p.pathEffect = null }; risca(cor, if (sel) 3.4 else if (mini) 1.2 else 1.8); traco(q, if (sel) desl else 0.0, if (sel) leva?.k ?: 0 else 0); if (!mini) etiqueta(c, o.k, q, if (sel) desl else 0.0, sel, cor) }
        }
        val ms = ArrayList<Marca>(); if (com != null && leva == null && !mini) riscos.find { it.k === com }?.tr?.flatten()?.forEach { q -> if (q.p.d != null && (q.p.a != null || q.k == 0)) { val x = xx(q.t1); val y = yy(q.i); enche(t.papel); caixa(c, x - 5, y - 5, 10.0, 10.0); risca(t.tinta, 2); caixa(c, x - 5, y - 5, 10.0, 10.0); ms.add(Marca(x, y, q.k)) } }; marcas = ms
        losangos = conf.map { f ->
            val x = xx((f.de + f.a) / 2); val y = (yy(per.pos[f.e0.id]!!) + yy(per.pos[f.e1.id]!!)) / 2; c.save(); c.translate(x.toFloat(), y.toFloat()); c.rotate(45f); enche(t.vermelho); caixa(c, -7.0, -7.0, 14.0, 14.0); risca(t.papel, 2); caixa(c, -7.0, -7.0, 14.0, 14.0); c.rotate(-45f); linha(c, -3.0, -3.0, 3.0, 3.0); linha(c, 3.0, -3.0, -3.0, 3.0); c.restore(); Triple(f, x, y)
        }
        val l = leva; val k = com
        if (l != null && k != null && l.seg != 0.0) { val q = k.par[l.k]; val m = "${if (l.seg > 0) "+" else "−"}${kmPt(abs(l.seg) / 60)} min · ${fmtHora(q.t1!! + l.seg)}"; tx.typeface = t.numForte; tx.textSize = 15f; val lg = tx.measureText(m) + 16.0; val x = max(esq + 4, min(w - lg - 4, xx(q.t1!! + l.seg) - lg / 2)); val y = max(topo + 6, yy(per.pos[q.e.id] ?: 0) - 46); enche(t.tinta); caixa(c, x, y, lg, 28.0); escreve(c, m, x + 8, y + 14, t.papel) }
        c.restore(); c.restore()
    }
    private fun etiqueta(c: Canvas, k: Comboio, q: List<NoG>, seg: Double, sel: Boolean, cor: Int) {
        tx.typeface = t.numForte; tx.textSize = if (sel) 14f else 12.5f; val lg = tx.measureText(k.nome) + 8; var m = 0.0; var mx = 0.0; var my = 0.0; var ang = 0.0
        for (j in 1 until q.size) { val x0 = xx(q[j - 1].t1 + seg); val a = yy(q[j - 1].i); val x1 = xx(q[j].t0 + seg); val b = yy(q[j].i); val dd = hypot(x1 - x0, b - a); val cx = (x0 + x1) / 2; val cy = (a + b) / 2; if (dd >= lg && dd > m && cx > esq + 10 && cx < w - 10 && cy > topo + 8 && cy < h - 8) { m = dd; mx = cx; my = cy; ang = atan2(b - a, x1 - x0) } }
        if (m == 0.0) return; c.save(); c.translate(mx.toFloat(), my.toFloat()); c.rotate(((if (abs(ang) > PI / 2) ang + PI else ang) * 180 / PI).toFloat()); tx.textAlign = Paint.Align.CENTER; tx.style = Paint.Style.STROKE; tx.strokeWidth = 4f; tx.color = t.papel; val y = -4f - tx.descent(); c.drawText(k.nome, 0f, y, tx); tx.style = Paint.Style.FILL; tx.color = cor; c.drawText(k.nome, 0f, y, tx); c.restore()
    }
    override fun onSizeChanged(nw: Int, nh: Int, ow: Int, oh: Int) { val novo = w == 0.0; val cabia = ky <= alto / total * 1.001; w = nw / d; h = nh / d; if (novo) ajusta() else { if (cabia) ky = 0.0; prende() } }

    private fun acha(x: Double, y: Double, raio: Double): Comboio? {
        fun dd(ax: Double, ay: Double, bx: Double, by: Double): Double { val dx = bx - ax; val dy = by - ay; val q = dx * dx + dy * dy; val s = if (q == 0.0) 0.0 else max(0.0, min(1.0, ((x - ax) * dx + (y - ay) * dy) / q)); return hypot(x - ax - s * dx, y - ay - s * dy) }
        var m = raio; var r: Comboio? = null
        for (o in riscos) for (q in o.tr) for (j in q.indices) { val yq = yy(q[j].i); var v = dd(xx(q[j].t0), yq, xx(q[j].t1), yq); if (j > 0) v = min(v, dd(xx(q[j - 1].t1), yy(q[j - 1].i), xx(q[j].t0), yq)); if (o.k === com) v -= 3; if (v < m) { m = v; r = o.k } }
        return r
    }
    private var andou = 0.0; private var ax = 0.0; private var ay = 0.0; private var bx = 0.0; private var by = 0.0; private var alvo: Marca? = null; private var ndedos = 0
    @SuppressLint("ClickableViewAccessibility")
    override fun onTouchEvent(e: MotionEvent): Boolean {
        if (mini) return super.onTouchEvent(e); if (per == null) return true
        val x = e.x / d; val y = e.y / d
        when (e.actionMasked) {
            MotionEvent.ACTION_DOWN -> {
                andou = 0.0; ndedos = 1; ax = x; ay = y
                // só se arrasta o comboio já escolhido, para não o mexer sem querer ao deslocar o gráfico
                alvo = if (losangos.any { hypot(it.second - x, it.third - y) < 12 }) null else marcas.find { hypot(it.x - x, it.y - y) < 20 }?.let { Marca(x, y, it.k) } ?: if (com != null && acha(x, y, 18.0) === com) Marca(x, y, 0) else null
            }
            MotionEvent.ACTION_POINTER_DOWN -> { alvo = null; leva = null; ndedos = 2; andou = 99.0; ax = x; ay = y; bx = e.getX(1) / d; by = e.getY(1) / d; invalidate() }
            MotionEvent.ACTION_MOVE -> {
                if (ndedos == 2 && e.pointerCount > 1) {
                    val cx = e.getX(1) / d; val cy = e.getY(1) / d
                    fun f(a: Double, b: Double) = if (a < 40) 1.0 else max(.5, min(2.0, b / a))
                    t0 -= ((x + cx) - (ax + bx)) / 2 / kx; y0 -= ((y + cy) - (ay + by)) / 2; amplia(f(abs(ax - bx), abs(x - cx)), f(abs(ay - by), abs(y - cy)), (x + cx) / 2, (y + cy) / 2); bx = cx; by = cy
                } else if (ndedos == 1) {
                    andou += hypot(x - ax, y - ay); val a = alvo
                    if (a != null) { if (andou > 6) { val g = if (kx > .5) 30 else 60; leva = Leva(a.k, Math.round((x - a.x) / kx / g) * g.toDouble()); invalidate() } } else if (andou > 6) { t0 -= (x - ax) / kx; y0 -= y - ay; prende(); invalidate() }
                }
                ax = x; ay = y
            }
            MotionEvent.ACTION_POINTER_UP -> ndedos = 0
            MotionEvent.ACTION_CANCEL -> { alvo = null; leva = null; invalidate() }
            MotionEvent.ACTION_UP -> {
                val l = leva; leva = null; alvo = null; val k = com
                if (l != null && k != null) { if (l.seg != 0.0) desloca(k, l.seg, l.k) else invalidate() }
                else if (andou <= 6 && ndedos == 1) { val f = losangos.minByOrNull { hypot(it.second - x, it.third - y) }?.takeIf { hypot(it.second - x, it.third - y) < 20 }; if (f != null) conflito(f.first) else escolhe(acha(x, y, 20.0)); performClick() }
            }
        }
        return true
    }
    override fun performClick(): Boolean { super.performClick(); return true }
}
