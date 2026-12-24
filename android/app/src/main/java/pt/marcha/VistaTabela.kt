package pt.marcha

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Canvas
import android.graphics.Paint
import android.view.GestureDetector
import android.view.MotionEvent
import android.view.View
import android.widget.OverScroller
import kotlin.math.max
import kotlin.math.min

/** Tabela de horários de um percurso num sentido: estações em linhas, comboios em colunas. Rola nos dois sentidos com os cabeçalhos parados. */
@SuppressLint("ViewConstructor")
class VistaTabela(ctx: Context, private val t: Tema) : View(ctx) {
    var escolhe: (Comboio) -> Unit = {}
    var hora: (Comboio, Int) -> Unit = { _, _ -> }
    private class Col(val c: Comboio, val q: Map<String, Pair<Int, Paragem>>)
    private var est: List<Estacao> = emptyList(); private var cols: List<Col> = emptyList(); private var com: Comboio? = null; private var mal: Set<Comboio> = emptySet(); private var destaca: (Estacao) -> Boolean = { false }
    private val d = resources.displayMetrics.density; private val p = Paint(Paint.ANTI_ALIAS_FLAG); private val lin = 40f; private val cab = 48f; private var esq = 130f; private var larg = 92f; private var sx = 0f; private var sy = 0f; private val rolo = OverScroller(ctx)
    private val w get() = width / d; private val h get() = height / d; private val maxX get() = max(0f, esq + cols.size * larg - w); private val maxY get() = max(0f, cab + est.size * lin + 76 - h)
    private val g = GestureDetector(ctx, object : GestureDetector.SimpleOnGestureListener() {
        override fun onDown(e: MotionEvent): Boolean { rolo.forceFinished(true); return true }
        override fun onScroll(a: MotionEvent?, b: MotionEvent, dx: Float, dy: Float): Boolean { sx = min(maxX, max(0f, sx + dx / d)); sy = min(maxY, max(0f, sy + dy / d)); invalidate(); return true }
        override fun onFling(a: MotionEvent?, b: MotionEvent, vx: Float, vy: Float): Boolean { rolo.fling((sx * d).toInt(), (sy * d).toInt(), -vx.toInt(), -vy.toInt(), 0, (maxX * d).toInt(), 0, (maxY * d).toInt()); postInvalidateOnAnimation(); return true }
        override fun onSingleTapUp(e: MotionEvent): Boolean {
            val x = e.x / d; val y = e.y / d; if (x < esq) return true; val c = cols.getOrNull(((x - esq + sx) / larg).toInt()) ?: return true
            if (y < cab) escolhe(c.c) else est.getOrNull(((y - cab + sy) / lin).toInt())?.let { c.q[it.id] }?.let { hora(c.c, it.first) }; performClick(); return true
        }
    })
    fun poe(r: Projeto, per: Percurso, volta: Boolean, dia: Int?, comboio: Comboio?, no: (Estacao) -> Boolean): Int {
        val s = if (volta) -1 else 1; est = if (volta) per.est.reversed() else per.est; com = comboio; destaca = no; mal = r.conflitos.flatMap { listOf(it.x.c, it.y.c) }.toSet()
        cols = r.comboios.filter { (dia == null || it.dias[dia] == '1') && r.sentido(it, per) == s }.map { c -> c to r.trajetos(c, per).flatten() }.sortedBy { it.second[0].t1 }.map { (c, q) -> Col(c, q.associate { it.p.e.id to (c.par.indexOf(it.p) to it.p) }) }
        p.typeface = t.numForte; p.textSize = 16f; larg = max(84f, (cols.maxOfOrNull { p.measureText(it.c.nome) } ?: 0f) + 22); p.textSize = 15f; esq = min(max(96f, (est.maxOfOrNull { p.measureText(it.nome) } ?: 0f) + 24), max(110f, w * .42f)); sx = min(sx, maxX); sy = min(sy, maxY); invalidate(); return cols.size
    }
    override fun computeScroll() { if (rolo.computeScrollOffset()) { sx = rolo.currX / d; sy = rolo.currY / d; postInvalidateOnAnimation() } }
    private fun texto(c: Canvas, s: String, x: Float, y: Float, cor: Int, tam: Float, forte: Boolean, al: Paint.Align) { p.style = Paint.Style.FILL; p.typeface = if (forte) t.numForte else t.num; p.textSize = tam; p.color = cor; p.textAlign = al; c.drawText(s, x, y - (p.ascent() + p.descent()) / 2, p) }
    private fun caixa(c: Canvas, x0: Float, y0: Float, x1: Float, y1: Float, cor: Int) { p.style = Paint.Style.FILL; p.color = cor; c.drawRect(x0, y0, x1, y1, p) }
    override fun onDraw(c: Canvas) {
        c.drawColor(t.papel); c.save(); c.scale(d, d); val i0 = (sy / lin).toInt(); val i1 = min(est.size - 1, ((sy + h) / lin).toInt()); val j0 = max(0, (sx / larg).toInt()); val j1 = min(cols.size - 1, ((sx + w) / larg).toInt())
        for (j in j0..j1) if (cols[j].c === com) caixa(c, esq + j * larg - sx, 0f, esq + (j + 1) * larg - sx, h, t.sel)
        for (i in i0..i1) { val y = cab + i * lin - sy + lin / 2; val f = destaca(est[i]); caixa(c, esq, y + lin / 2 - 1, w, y + lin / 2, t.linha)
            for (j in j0..j1) { val q = cols[j].q[est[i].id]?.second ?: continue; val x = esq + (j + 1) * larg - sx - 11; val v = q.d ?: q.a; if (v == null) { texto(c, "|", x, y, t.tinta2, 16f, false, Paint.Align.RIGHT); continue }; val dupla = q.a != null && q.d != null && q.a != q.d; texto(c, fmtHora(v), x, if (dupla) y + 7 else y, t.tinta, 16f, f, Paint.Align.RIGHT); if (dupla) texto(c, fmtHora(q.a!!), x, y - 9, t.tinta2, 12f, false, Paint.Align.RIGHT) } }
        caixa(c, 0f, 0f, esq, h, t.papel); for (i in i0..i1) { val y = cab + i * lin - sy + lin / 2; val f = destaca(est[i]); caixa(c, 0f, y + lin / 2 - 1, esq, y + lin / 2, t.linha); p.typeface = if (f) t.numForte else t.num; p.textSize = 15f; var s = est[i].nome; if (p.measureText(s) > esq - 18) { while (s.length > 1 && p.measureText("$s…") > esq - 18) s = s.dropLast(1); s += "…" }; texto(c, s, 12f, y, t.tinta, 15f, f, Paint.Align.LEFT) }
        caixa(c, 0f, 0f, w, cab, t.papel); for (j in j0..j1) { val x = esq + j * larg - sx; if (cols[j].c === com) caixa(c, x, 0f, x + larg, cab, t.sel); caixa(c, x, 0f, x + larg, 4f, t.comboio(cols[j].c.cor)); texto(c, cols[j].c.nome, x + larg - 11, cab / 2 + 2, if (cols[j].c in mal) t.vermelho else t.tinta, 16f, true, Paint.Align.RIGHT) }
        caixa(c, 0f, 0f, esq, cab, t.papel); if (est.isNotEmpty()) texto(c, "Estação", 12f, cab / 2 + 2, t.tinta2, 14f, false, Paint.Align.LEFT); caixa(c, 0f, cab - 1, w, cab, t.tinta); caixa(c, esq - 1, 0f, esq, h, t.tinta); c.restore()
    }
    @SuppressLint("ClickableViewAccessibility") override fun onTouchEvent(e: MotionEvent) = g.onTouchEvent(e)
    override fun performClick(): Boolean { super.performClick(); return true }
}
