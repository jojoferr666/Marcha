package pt.marcha

import android.app.Activity
import android.content.Context
import android.content.res.ColorStateList
import android.content.res.Configuration
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.graphics.drawable.Drawable
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.RippleDrawable
import android.graphics.drawable.StateListDrawable
import android.text.InputType
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.widget.ArrayAdapter
import android.widget.AutoCompleteTextView
import android.widget.CheckBox
import android.widget.EditText
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView

/** Cores e letras do Marcha, claras ou escuras conforme o telemóvel. */
class Tema(c: Context) {
    val escuro = c.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK == Configuration.UI_MODE_NIGHT_YES
    private fun cor(claro: String, noite: String) = Color.parseColor(if (escuro) noite else claro)
    val papel = cor("#FFFFFF", "#11171A"); val painel = cor("#F8F9F8", "#161D20"); val linha = cor("#DCE1DF", "#29343A"); val borda = cor("#85908C", "#6B7A80")
    val tinta = cor("#14191A", "#EDF2F1"); val tinta2 = cor("#465054", "#B3BFBF"); val sel = cor("#E9EEEC", "#212B2F"); val vermelho = cor("#C6201F", "#FF6F61"); val verde = cor("#12703D", "#4CC386"); val quadro = cor("#D3DACD", "#1B211C")
    val linhas = intArrayOf(cor("#0B62AE", "#5FAEF5"), cor("#C6201F", "#FF6F61"), cor("#12703D", "#4CC386"), cor("#D9660A", "#FF9D4D"), cor("#8E2C83", "#DD86D3"), cor("#00737E", "#45C7D3"), cor("#7A4B12", "#C99A5B"), cor("#D23B7D", "#FF8DB8"), cor("#3F7D17", "#9AD45F"), cor("#4B3FA8", "#A79DF5"), cor("#776900", "#D6C445"), cor("#5B6770", "#A9B5BE"))
    val preto = Color.parseColor("#191C16"); val amarelo = Color.parseColor("#F4C20D")
    private val letras = c.assets
    private fun letra(n: String): Typeface = Typeface.createFromAsset(letras, "letras/$n.ttf")
    val normal = letra("barlow_regular"); val media = letra("barlow_medium"); val forte = letra("barlow_semibold"); val num = letra("semi_medium"); val numForte = letra("semi_semibold")

    /** Cor de um comboio, sempre visível no fundo atual. */
    fun comboio(cor: String?): Int {
        if (cor == null) return linhas[0]
        val k = Color.parseColor(cor); val n = intArrayOf(Color.red(k), Color.green(k), Color.blue(k)); val luz = (.3 * n[0] + .59 * n[1] + .11 * n[2]) / 255
        fun m(q: Int, f: Double) = Color.rgb((n[0] + (q - n[0]) * f).toInt(), (n[1] + (q - n[1]) * f).toInt(), (n[2] + (q - n[2]) * f).toInt())
        return if (escuro && luz < .42) m(255, .55 - luz * .6) else if (!escuro && luz > .72) m(0, luz * .5) else k
    }
}

val CORES = listOf("#0B62AE" to "azul", "#C6201F" to "vermelho", "#12703D" to "verde", "#D9660A" to "laranja", "#8E2C83" to "roxo", "#00737E" to "turquesa", "#7A4B12" to "castanho", "#14191A" to "preto")
val DIAS = listOf("S" to "Segunda", "T" to "Terça", "Q" to "Quarta", "Q" to "Quinta", "S" to "Sexta", "S" to "Sábado", "D" to "Domingo")
fun conta(n: Int, um: String, mais: String) = "$n ${if (n == 1) um else mais}"
fun leNum(t: String): Double? = t.trim().replace(',', '.').let { if (Regex("""-?\d+(\.\d+)?""").matches(it)) it.toDouble() else null }

/** Peças de ecrã feitas em código, todas com o mesmo aspeto e com alvos de toque de 48 dp. */
class Pecas(val a: Activity, val t: Tema) {
    val d = a.resources.displayMetrics.density
    fun px(v: Number) = (v.toFloat() * d + .5f).toInt()

    fun fundo(cor: Int, raio: Number = 6, borda: Int? = null, esp: Number = 1): GradientDrawable = GradientDrawable().apply { setColor(cor); setCornerRadius(raio.toFloat() * d); if (borda != null) setStroke(px(esp), borda) }
    fun toque(f: Drawable?, raio: Number = 6): Drawable = RippleDrawable(ColorStateList.valueOf(Color.argb(46, 128, 140, 140)), f, fundo(Color.WHITE, raio))

    fun texto(s: CharSequence, tam: Number = 15, letra: Typeface = t.normal, cor: Int = t.tinta) = TextView(a).apply { text = s; setTextSize(TypedValue.COMPLEX_UNIT_SP, tam.toFloat()); typeface = letra; setTextColor(cor); includeFontPadding = false; setLineSpacing(0f, 1.15f) }
    fun titulo(s: CharSequence) = texto(s, 18, t.forte)
    fun nota(s: CharSequence) = texto(s, 14, t.normal, t.tinta2)
    fun rotulo(s: CharSequence) = texto(s, 14, t.normal, t.tinta2)

    fun icone(id: Int, tam: Number = 22, cor: Int = t.tinta) = ImageView(a).apply { setImageResource(id); imageTintList = ColorStateList.valueOf(cor); layoutParams = LinearLayout.LayoutParams(px(tam), px(tam)) }
    fun botaoIcone(id: Int, desc: String, cor: Int = t.tinta, faz: () -> Unit) = ImageView(a).apply { setImageResource(id); imageTintList = ColorStateList.valueOf(cor); contentDescription = desc; scaleType = ImageView.ScaleType.CENTER; background = toque(null, 24); isClickable = true; isFocusable = true; setOnClickListener { faz() }; layoutParams = LinearLayout.LayoutParams(px(48), px(48)) }
    fun botao(s: String, id: Int? = null, principal: Boolean = false, cor: Int? = null, faz: () -> Unit) = LinearLayout(a).apply {
        val c = if (principal) t.papel else cor ?: t.tinta; setGravity(Gravity.CENTER); minimumHeight = px(48); setPadding(px(16), 0, px(16), 0); background = toque(if (principal) fundo(t.tinta) else fundo(t.papel, 6, t.borda))
        if (id != null) { addView(icone(id, 20, c)); if (s != "") addView(View(a), px(8), 1) }
        if (s != "") addView(texto(s, 15, t.forte, c).apply { setGravity(Gravity.CENTER); setPadding(0, px(8), 0, px(8)) })
        contentDescription = s; isClickable = true; isFocusable = true; setOnClickListener { faz() }; layoutParams = LinearLayout.LayoutParams(WRAP_CONTENT, WRAP_CONTENT)
    }
    /** Caixa pequena que fica preta quando está ligada: dias, vistas. */
    fun pastilha(s: String, desc: String, ligada: Boolean, larg: Number = 40, borda: Boolean = true, faz: () -> Unit) = texto(s, 14, t.forte, if (ligada) t.papel else t.tinta2).apply { setGravity(Gravity.CENTER); background = toque(if (ligada) fundo(t.tinta) else fundo(t.papel, 6, if (borda) t.borda else null)); contentDescription = desc; isSelected = ligada; isClickable = true; isFocusable = true; setOnClickListener { faz() }; minWidth = px(larg); setPadding(px(6), 0, px(6), 0); layoutParams = LinearLayout.LayoutParams(WRAP_CONTENT, px(44)) }

    fun campo(valor: String, numero: Boolean = false, dica: String = "") = EditText(a).apply { veste(this, numero, dica); setText(valor) }
    fun campoEstacao(valor: String, nomes: List<String>, dica: String = "") = AutoCompleteTextView(a).apply { veste(this, false, dica); setText(valor, false); threshold = 1; setAdapter(ArrayAdapter(a, android.R.layout.simple_list_item_1, nomes)) }
    private fun veste(e: EditText, numero: Boolean, dica: String) = e.run {
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f); typeface = t.normal; setTextColor(t.tinta); setHintTextColor(t.tinta2); hint = dica; setPadding(px(12), 0, px(12), 0); minimumHeight = px(48); setSelectAllOnFocus(true)
        background = StateListDrawable().apply { addState(intArrayOf(android.R.attr.state_focused), fundo(t.papel, 4, t.tinta, 2)); addState(intArrayOf(), fundo(t.papel, 4, t.borda)) }
        inputType = if (numero) InputType.TYPE_CLASS_PHONE else InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_CAP_SENTENCES or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS; maxLines = 1; imeOptions = android.view.inputmethod.EditorInfo.IME_ACTION_NEXT
    }
    fun comRotulo(r: String, v: View) = coluna { addView(rotulo(r)); addView(v, lp(topo = 5)); if (v is EditText) v.contentDescription = r }
    fun liga(s: String, ligada: Boolean, muda: (Boolean) -> Unit) = CheckBox(a).apply { text = s; isChecked = ligada; setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f); typeface = t.media; setTextColor(t.tinta); buttonTintList = ColorStateList.valueOf(t.tinta); minHeight = px(48); setPadding(px(8), 0, 0, 0); setOnCheckedChangeListener { _, v -> muda(v) } }

    fun lp(l: Int = MATCH_PARENT, h: Int = WRAP_CONTENT, peso: Float = 0f, topo: Number = 0, esq: Number = 0) = LinearLayout.LayoutParams(l, h, peso).apply { topMargin = px(topo); leftMargin = px(esq) }
    fun coluna(f: LinearLayout.() -> Unit) = LinearLayout(a).apply { orientation = LinearLayout.VERTICAL; layoutParams = lp(); f() }
    fun fila(f: LinearLayout.() -> Unit) = LinearLayout(a).apply { setGravity(Gravity.CENTER_VERTICAL); layoutParams = lp(); f() }
    /** Vistas lado a lado, todas com a mesma largura. */
    fun iguais(vararg vs: View, folga: Number = 10) = fila { setGravity(Gravity.BOTTOM); vs.forEachIndexed { i, v -> addView(v, lp(0, WRAP_CONTENT, 1f, 0, if (i > 0) folga else 0)) } }
    fun rola(v: View) = ScrollView(a).apply { isFillViewport = true; addView(v); clipToPadding = false }
    fun regua() = View(a).apply { setBackgroundColor(t.linha); layoutParams = lp(h = max1()) }
    private fun max1() = maxOf(1, px(1))
    /** Os dois filetes, como carris. */
    fun carris() = object : View(a) { val p = Paint().apply { color = t.tinta }; override fun onDraw(c: Canvas) { val e = max1().toFloat(); c.drawRect(0f, 0f, width.toFloat(), e, p); c.drawRect(0f, height - e, width.toFloat(), height.toFloat(), p) } }.apply { setBackgroundColor(t.papel); layoutParams = lp(h = px(5)) }
    fun risca(cor: Int) = View(a).apply { background = fundo(cor, 3); layoutParams = LinearLayout.LayoutParams(px(6), px(36)) }

    /** Linha de uma lista: traço de cor, título, pormenor e valor à direita. */
    fun item(cor: Int, s: String, det: String, valor: String = "", escolhido: Boolean = false, faz: () -> Unit) = fila {
        minimumHeight = px(58); setPadding(px(16), px(8), px(16), px(8)); background = toque(if (escolhido) fundo(t.sel, 0) else null, 0); isClickable = true; isFocusable = true; setOnClickListener { faz() }
        addView(risca(cor)); addView(coluna { addView(texto(s, 16, t.media)); if (det != "") addView(nota(det), lp(topo = 2)) }, lp(0, WRAP_CONTENT, 1f, 0, 12)); if (valor != "") addView(texto(valor, 16, t.numForte), lp(WRAP_CONTENT, WRAP_CONTENT, 0f, 0, 10))
    }
}

fun ViewGroup.tudo() { removeAllViews() }
