package pt.marcha

import android.app.Activity
import android.app.AlertDialog
import android.content.Intent
import android.content.res.Configuration
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.Choreographer
import android.view.Gravity
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.view.WindowInsets
import android.view.inputmethod.InputMethodManager
import android.widget.AdapterView
import android.widget.ArrayAdapter
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.HorizontalScrollView
import android.widget.LinearLayout
import android.widget.PopupMenu
import android.widget.SeekBar
import android.widget.Spinner
import android.widget.TextView
import android.widget.Toast
import kotlin.math.floor

private const val ABRIR = 1
private const val GUARDAR = 2

class MainActivity : Activity() {
    private lateinit var t: Tema
    private lateinit var u: Pecas
    private lateinit var fich: Ficheiros
    private lateinit var raiz: FrameLayout
    private val mao = Handler(Looper.getMainLooper())

    // o que está aberto
    private var pr: Projeto? = null
    private var aba = "rede"
    private var est: Estacao? = null
    private var lin: Linha? = null
    private var com: Comboio? = null
    private var per: String? = null
    private var dia: Int? = null
    private var volta = false
    private var segue = true
    private var hora = 0.0
    private var quadro = true
    private var anda = false
    private var vistaRede = "geo"
    /** Telemóvel deitado: o menu passa para a esquerda e as fichas para a direita. */
    private val deitado get() = resources.configuration.screenHeightDp < 480
    private var pagina: (() -> Unit)? = null // página por cima do projeto: comboio, formulários
    private var vRede: VistaRede? = null
    private var vGraf: VistaGrafico? = null
    private var redeDe: Projeto? = null
    private var horario: View? = null // lista de horas do comboio, para ela não saltar para o topo depois de uma alteração

    // ---- arranque ----
    override fun onCreate(estado: Bundle?) {
        super.onCreate(estado); fich = Ficheiros(this); veste()
        if (estado != null) { aba = estado.getString("aba") ?: aba; estado.getString("projeto")?.let { n -> try { entra(fich.le(n), false) } catch (_: Exception) {} } } else recebe(intent)
        mostra()
    }
    private fun veste() {
        t = Tema(this); u = Pecas(this, t); vRede = null; vGraf = null
        raiz = object : FrameLayout(this) { // deixa livre o espaço das barras do sistema e do teclado
            @Suppress("DEPRECATION") override fun onApplyWindowInsets(i: WindowInsets): WindowInsets { setPadding(i.systemWindowInsetLeft, i.systemWindowInsetTop, i.systemWindowInsetRight, i.systemWindowInsetBottom); return i.consumeSystemWindowInsets() }
        }
        raiz.setBackgroundColor(t.papel); @Suppress("DEPRECATION") run { raiz.systemUiVisibility = View.SYSTEM_UI_FLAG_LAYOUT_STABLE or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION }; setContentView(raiz)
    }
    override fun onConfigurationChanged(c: Configuration) { super.onConfigurationChanged(c); para(); veste(); mostra() }
    override fun onSaveInstanceState(b: Bundle) { super.onSaveInstanceState(b); b.putString("projeto", pr?.nome); b.putString("aba", aba) }
    override fun onNewIntent(i: Intent) { super.onNewIntent(i); recebe(i); mostra() }
    override fun onPause() { super.onPause(); para() }

    private fun recebe(i: Intent?) {
        val uri: Uri = when (i?.action) { Intent.ACTION_VIEW -> i.data; Intent.ACTION_SEND -> @Suppress("DEPRECATION") (i.getParcelableExtra(Intent.EXTRA_STREAM) as? Uri); else -> null } ?: return
        i?.action = Intent.ACTION_MAIN; importa(uri)
    }
    private fun importa(uri: Uri) = try { val (n, b) = fich.recebe(uri); val p = Projeto(Projeto.decifra(b), fich.livre(n)); fich.guarda(p.nome, p.texto); entra(p, true); aviso("${p.nome} aberto.") } catch (e: Recusa) { erro("Não consegui abrir o ficheiro. ${e.message}") } catch (_: Exception) { erro("Não consegui ler esse ficheiro.") }
    @Deprecated("Deprecated in Java")
    override fun onActivityResult(q: Int, r: Int, i: Intent?) {
        @Suppress("DEPRECATION") super.onActivityResult(q, r, i); val uri = i?.data; if (r != RESULT_OK || uri == null) return
        if (q == ABRIR) { importa(uri); mostra() }
        if (q == GUARDAR) try { contentResolver.openOutputStream(uri, "wt")!!.use { it.write(pr!!.texto.toByteArray()) }; aviso("Exportado. Abre-o no computador ou no site.") } catch (_: Exception) { erro("Não consegui guardar nesse sítio.") }
    }

    private fun entra(p: Projeto, novo: Boolean) {
        pr = p; est = null; lin = null; com = null; dia = null; volta = false; pagina = null; redeDe = null; if (novo) aba = "rede"
        per = p.percursos.maxByOrNull { q -> p.comboios.count { p.trajetos(it, q).isNotEmpty() } }?.chave
        hora = p.comboios.take(200).filter { it.par.isNotEmpty() }.map { floor(it.par[0].t1!! / 60 + 2) * 60 }.maxByOrNull { h -> p.comboios.count { p.onde(it, h) != null } }?.rem(DIA) ?: 0.0
    }

    // ---- alterações ----
    /** Faz uma alteração e guarda logo; se for recusada, diz porquê. */
    private fun muda(msg: String? = null, f: () -> Unit): Boolean {
        val p = pr!!; val c = com
        try { f() } catch (e: Recusa) { religa(c); erro(e.message!!); mostra(); return false }
        try { fich.guarda(p.nome, p.texto) } catch (_: Exception) { erro("O telemóvel não deixou guardar. Vê se há espaço livre.") }
        religa(com); if (msg != null) aviso(msg); mostra(); return true
    }
    private fun religa(c: Comboio?) { val p = pr!!; est = p.porId[est?.id]; lin = p.linhas.find { it.id == lin?.id }; com = if (c == null) null else p.comboios.find { if (c.id != "") it.id == c.id else it.i == c.i } }
    private fun volta(refaz: Boolean) { val p = pr ?: return; if (if (refaz) p.refazer() else p.anula()) { fich.guarda(p.nome, p.texto); religa(com); mostra() } }
    private fun aviso(s: String) = Toast.makeText(this, s, Toast.LENGTH_SHORT).show()
    private fun erro(s: String) { AlertDialog.Builder(this).setMessage(s).setPositiveButton("Percebi", null).show() }
    private fun pergunta(titulo: String, texto: String, sim: String, f: () -> Unit) { AlertDialog.Builder(this).setTitle(titulo).setMessage(texto).setPositiveButton(sim) { _, _ -> f() }.setNegativeButton("Cancelar", null).show() }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        when { pagina != null -> { pagina = null; mostra() }; pr != null && (est != null || lin != null || com != null) -> { est = null; lin = null; com = null; mostra() }; pr != null -> { pr = null; mostra() }; else -> @Suppress("DEPRECATION") super.onBackPressed() }
    }
    private fun abrePagina(f: () -> Unit) { pagina = f; f() }

    // ---- ecrãs ----
    private fun poe(v: View) { (getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager).hideSoftInputFromWindow(raiz.windowToken, 0); raiz.removeAllViews(); raiz.addView(v, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT)) }
    private fun mostra() { val p = pagina; if (pr == null) projetos() else if (p != null) p() else projeto() }

    private fun barra(titulo: String, sub: String?, volta: (() -> Unit)?, vararg direita: View) = u.coluna {
        addView(u.fila {
            minimumHeight = u.px(60); setPadding(if (volta == null) u.px(20) else u.px(4), 0, u.px(4), 0); if (volta != null) addView(u.botaoIcone(R.drawable.ic_atras, "Voltar", faz = volta))
            addView(u.coluna { addView(u.texto(titulo, 19, t.forte).apply { maxLines = 1; ellipsize = android.text.TextUtils.TruncateAt.END }); if (sub != null) addView(u.nota(sub).apply { maxLines = 1; ellipsize = android.text.TextUtils.TruncateAt.END }, u.lp(topo = 1)) }, u.lp(0, WRAP_CONTENT, 1f)); direita.forEach { addView(it) }
        }); addView(u.carris())
    }

    // ---- lista de projetos ----
    private fun projetos() {
        val nomes = fich.lista()
        poe(FrameLayout(this).apply {
            addView(u.coluna {
                addView(barra("Marcha", null, null, u.botaoIcone(R.drawable.ic_abre, "Abrir ficheiro", faz = ::escolheFicheiro)))
                addView(u.rola(u.coluna {
                    setPadding(u.px(20), u.px(20), u.px(20), u.px(110)); addView(u.texto("Projetos", 32, t.forte))
                    if (nomes.isEmpty()) { addView(u.texto("Cria uma linha do zero, ou abre um ficheiro .fpl exportado no computador ou no site.", 16, cor = t.tinta2), u.lp(topo = 14)); addView(u.botao("Abrir ficheiro", R.drawable.ic_abre, faz = ::escolheFicheiro), u.lp(topo = 18)); addView(u.botao("Ver um exemplo", R.drawable.ic_rede) { exemplo() }, u.lp(topo = 10)) }
                    for (n in nomes) addView(cartao(n), u.lp(topo = 16))
                }), u.lp(MATCH_PARENT, 0, 1f))
            }); addView(u.botao("Novo projeto", R.drawable.ic_mais, true) { pedeNome("Novo projeto", "") { n -> val p = Projeto.novo(fich.livre(n)); fich.guarda(p.nome, p.texto); entra(p, true); abrePagina { paginaEstacoes(null) } } }.apply { minimumHeight = u.px(58); elevation = u.px(3).toFloat() }, FrameLayout.LayoutParams(WRAP_CONTENT, WRAP_CONTENT, Gravity.BOTTOM or Gravity.END).apply { setMargins(0, 0, u.px(20), u.px(24)) })
        })
    }
    private fun cartao(n: String): View = u.coluna {
        val p = try { fich.le(n) } catch (_: Exception) { null }; background = u.toque(null, 4); isClickable = true; isFocusable = true; addView(u.regua()); setPadding(0, 0, 0, u.px(6))
        if (p != null && p.comboios.isNotEmpty()) addView(VistaGrafico(this@MainActivity, t).apply { mini = true; poe(p, p.percursos.maxByOrNull { q -> p.comboios.count { p.trajetos(it, q).isNotEmpty() } }, null, null); foreground = u.fundo(0, 0, t.linha) }, u.lp(MATCH_PARENT, u.px(92), topo = 14))
        addView(u.fila { addView(u.texto(n, 17, t.forte), u.lp(0, WRAP_CONTENT, 1f)); if (p != null && p.conflitos.isNotEmpty()) addView(u.texto(conta(p.conflitos.size, "conflito", "conflitos"), 14, t.forte, t.vermelho)); addView(u.botaoIcone(R.drawable.ic_menu, "Opções de $n") {}.also { b -> b.setOnClickListener { opcoes(b, n) } }) }, u.lp(topo = 4))
        addView(u.nota(if (p == null) "Não consigo ler este ficheiro." else "${conta(p.estacoes.size, "estação", "estações")}, ${conta(p.comboios.size, "comboio", "comboios")}")); setOnClickListener { if (p != null) { entra(p, true); mostra() } }
    }
    private fun opcoes(b: View, n: String) = PopupMenu(this, b).apply {
        menu.add(0, 1, 0, "Mudar o nome"); menu.add(0, 2, 1, "Partilhar"); menu.add(0, 3, 2, "Apagar")
        setOnMenuItemClickListener { when (it.itemId) { 1 -> pedeNome("Mudar o nome", n) { m -> fich.muda(n, m); mostra() }; 2 -> startActivity(fich.partilha(n, fich.ficheiro(n).readText())); 3 -> pergunta("Apagar «$n»?", "O projeto sai deste telemóvel. Isto não se pode anular.", "Apagar") { fich.apaga(n); mostra() } }; true }; show()
    }
    private fun pedeNome(titulo: String, valor: String, f: (String) -> Unit) { val c = u.campo(valor, dica = "Linha do Vouga"); AlertDialog.Builder(this).setTitle(titulo).setView(u.coluna { setPadding(u.px(22), u.px(12), u.px(22), 0); addView(c) }).setPositiveButton("Guardar") { _, _ -> f(c.text.toString().ifBlank { valor.ifBlank { "Projeto novo" } }) }.setNegativeButton("Cancelar", null).show(); c.requestFocus() }
    private fun escolheFicheiro() { try { @Suppress("DEPRECATION") startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), ABRIR) } catch (_: Exception) { erro("Este telemóvel não tem uma aplicação para escolher ficheiros.") } }
    private fun exemplo() { val p = Projeto(assets.open("comboios-de-portugal.fpl").use { Projeto.decifra(it.readBytes()) }, fich.livre("Comboios de Portugal")); fich.guarda(p.nome, p.texto); entra(p, true); mostra() }
    private fun exporta(b: View) = PopupMenu(this, b).apply {
        val p = pr!!; menu.add(0, 1, 0, "Partilhar (Drive, WhatsApp, e-mail…)"); menu.add(0, 2, 1, "Guardar num ficheiro")
        setOnMenuItemClickListener { if (it.itemId == 1) startActivity(fich.partilha(p.nome, p.texto)) else try { @Suppress("DEPRECATION") startActivityForResult(Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/octet-stream").putExtra(Intent.EXTRA_TITLE, p.nome + ".fpl"), GUARDAR) } catch (_: Exception) { erro("Este telemóvel não tem uma aplicação para guardar ficheiros.") }; true }; show()
    }

    // ---- projeto ----
    private fun percurso() = pr!!.percursos.find { it.chave == per } ?: pr!!.percursos.firstOrNull()
    private fun projeto() {
        val p = pr!!; val anula = u.botaoIcone(R.drawable.ic_anula, "Anular") { volta(false) }.apply { isEnabled = p.desfaz.isNotEmpty(); alpha = if (isEnabled) 1f else .35f }; val refaz = u.botaoIcone(R.drawable.ic_refaz, "Refazer") { volta(true) }.apply { isEnabled = p.refaz.isNotEmpty(); alpha = if (isEnabled) 1f else .35f }
        val exp = u.botaoIcone(R.drawable.ic_exporta, "Exportar") {}.also { b -> b.setOnClickListener { exporta(b) } }
        fun menu(l: LinearLayout) = l.run {
            setBackgroundColor(t.painel); for ((k, ic, n) in listOf(Triple("rede", R.drawable.ic_rede, "Rede"), Triple("grafico", R.drawable.ic_grafico, "Gráfico"), Triple("tabela", R.drawable.ic_tabela, "Tabela"), Triple("conflitos", R.drawable.ic_conflito, p.conflitos.size.let { if (it == 0) "Conflitos" else conta(it, "conflito", "conflitos") }))) addView(u.coluna {
                val on = aba == k; setGravity(Gravity.CENTER); setPadding(0, u.px(8), 0, u.px(8)); isClickable = true; isFocusable = true; isSelected = on; background = u.toque(null, 0); contentDescription = n; setOnClickListener { aba = k; if (k != "rede") { est = null; lin = null }; para(); mostra() }
                addView(FrameLayout(this@MainActivity).apply { if (on) background = u.fundo(t.tinta, 16); addView(u.icone(ic, 22, if (on) t.papel else t.tinta2), FrameLayout.LayoutParams(u.px(22), u.px(22), Gravity.CENTER)) }, LinearLayout.LayoutParams(u.px(56), u.px(32))); addView(u.texto(n, 13, if (on) t.forte else t.media, if (on) t.tinta else t.tinta2).apply { maxLines = 1 }, u.lp(WRAP_CONTENT, WRAP_CONTENT, 0f, 3))
            }, if (deitado) u.lp(MATCH_PARENT, 0, 1f) else u.lp(0, WRAP_CONTENT, 1f))
        }
        val meio = u.coluna {
            addView(barra(p.nome, "${conta(p.estacoes.size, "estação", "estações")}, ${conta(p.comboios.size, "comboio", "comboios")}", { pr = null; para(); mostra() }, anula, refaz, exp))
            addView(when (aba) { "rede" -> rede(); "grafico" -> grafico(); "tabela" -> tabela(); else -> conflitos() }, u.lp(MATCH_PARENT, 0, 1f)); if (!deitado) { addView(u.regua()); addView(u.fila { menu(this) }) }
        }
        poe(if (!deitado) meio else u.fila { addView(u.coluna { menu(this) }, u.lp(u.px(88), MATCH_PARENT)); addView(meio, u.lp(0, MATCH_PARENT, 1f)) })
    }
    /** Painel de baixo com cantos redondos. */
    private fun folha(f: LinearLayout.() -> Unit) = u.rola(u.coluna { setPadding(u.px(20), u.px(14), u.px(20), u.px(16)); f() }).apply { background = u.fundo(t.papel, 14, t.tinta); isFillViewport = false }
    private fun cabFolha(titulo: String, fecha: () -> Unit) = u.fila { addView(u.texto(titulo, 20, t.forte), u.lp(0, WRAP_CONTENT, 1f)); addView(u.botaoIcone(R.drawable.ic_fecha, "Fechar", faz = fecha)) }
    private fun comFolha(cima: View, f: View?): View = if (deitado) u.fila { addView(cima, u.lp(0, MATCH_PARENT, 1f)); if (f != null) addView(f, u.lp(u.px(330), MATCH_PARENT)) } else u.coluna { addView(cima, u.lp(MATCH_PARENT, 0, if (f == null) 1f else 1.1f)); if (f != null) addView(f, u.lp(MATCH_PARENT, 0, 1f)) }

    // ---- rede ----
    private fun rede(): View {
        val p = pr!!; if (p.estacoes.isEmpty()) return vazio("Começa pela linha", "Escreve as estações e a distância entre elas.", "Escrever estações") { abrePagina { paginaEstacoes(null) } }
        val v = vRede ?: VistaRede(this, t).also { vRede = it }; (v.parent as? android.view.ViewGroup)?.removeView(v); val temComboios = p.comboios.isNotEmpty(); val mostraQuadro = quadro && temComboios
        v.est = est; v.lin = lin; v.dia = dia; v.hora = if (mostraQuadro) hora else null; v.escolhe = { e, c -> if (c != null) { com = c; abrePagina { paginaComboio() } } else { est = e; lin = null; mostra() } }; v.move = { e, x, y -> muda { p.mudaPosicao(e, x, y) } }
        v.contentDescription = "Rede com ${p.estacoes.size} estações"; v.poe(p, redeDe !== p); if (redeDe !== p) v.poeModo(if (p.temPosicoes) vistaRede else "esq"); redeDe = p; val modo = if (p.temPosicoes) vistaRede else "esq"
        val relogio = if (mostraQuadro) relogio(v) else null
        val cima = FrameLayout(this).apply {
            addView(v, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
            addView(u.fila {
                addView(u.fila { background = u.fundo(t.papel, 8, t.tinta); setPadding(u.px(3), u.px(2), u.px(3), u.px(2)); for ((m, n) in listOf("geo" to "Localização", "esq" to "Esquema")) addView(u.pastilha(n, n, modo == m, 84, false) { vistaRede = m; v.poeModo(m); mostra() }.apply { isEnabled = m == "esq" || p.temPosicoes; alpha = if (isEnabled) 1f else .4f }) }, LinearLayout.LayoutParams(WRAP_CONTENT, WRAP_CONTENT)); addView(View(this@MainActivity), u.lp(0, 1, 1f))
                fun redondo(ic: Int, n: String, on: Boolean, f: () -> Unit) = u.botaoIcone(ic, n, if (on) t.papel else t.tinta, f).apply { background = u.toque(u.fundo(if (on) t.tinta else t.papel, 8, t.borda), 8) }
                if (modo == "geo") addView(redondo(R.drawable.ic_mover, "Mover estações no mapa", v.aMover) { v.aMover = !v.aMover; if (v.aMover) aviso("Arrasta uma estação no mapa."); mostra() }, u.lp(u.px(48), u.px(48))); if (temComboios) addView(redondo(R.drawable.ic_relogio, "Mostrar os comboios a andar", quadro) { quadro = !quadro; para(); mostra() }, u.lp(u.px(48), u.px(48), esq = 8))
            }, FrameLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { setMargins(u.px(10), u.px(10), u.px(10), 0) })
            if (relogio != null && est == null && lin == null) addView(relogio, FrameLayout.LayoutParams(MATCH_PARENT, u.px(58), Gravity.BOTTOM).apply { setMargins(u.px(10), 0, u.px(82), u.px(12)) })
            if (est == null && lin == null) addView(u.botaoIcone(R.drawable.ic_mais, "Acrescentar", t.papel) {}.apply { background = u.toque(u.fundo(t.tinta, 16), 16); setOnClickListener { b -> menuRede(b) } }, FrameLayout.LayoutParams(u.px(58), u.px(58), Gravity.BOTTOM or Gravity.END).apply { setMargins(0, 0, u.px(12), u.px(12)) })
        }
        val e = est; val l = lin; return comFolha(cima, if (e != null) folhaEstacao(e) else if (l != null) folhaLinha(l) else null)
    }
    private fun menuRede(b: View) = PopupMenu(this, b).apply {
        val p = pr!!; menu.add(0, 1, 0, "Acrescentar estações"); menu.add(0, 2, 1, "Procurar estação"); menu.add(0, 3, 2, "Ver uma linha"); menu.add(0, 4, 3, "Ver a rede toda")
        setOnMenuItemClickListener {
            when (it.itemId) {
                1 -> abrePagina { paginaEstacoes(null) }; 4 -> vRede?.enquadra()
                2 -> { val c = u.campoEstacao("", p.estacoes.map { e -> e.nome }, "Nome da estação"); val d = AlertDialog.Builder(this@MainActivity).setTitle("Procurar estação").setView(u.coluna { setPadding(u.px(22), u.px(12), u.px(22), 0); addView(c) }).setPositiveButton("Ir") { _, _ -> vaiA(c.text.toString()) }.setNegativeButton("Cancelar", null).show(); c.setOnItemClickListener { _, _, _, _ -> d.dismiss(); vaiA(c.text.toString()) } }
                3 -> AlertDialog.Builder(this@MainActivity).setTitle("Linhas").setItems(p.linhas.map { l -> l.nome }.toTypedArray()) { _, i -> lin = p.linhas[i]; est = null; mostra(); vRede?.enquadra() }.show()
            }; true
        }; show()
    }
    private fun vaiA(n: String) = try { est = estacaoDe(n) ?: recusa("Escreve o nome de uma estação."); lin = null; mostra(); mao.postDelayed({ est?.let { vRede?.centra(it) } }, 60); Unit } catch (e: Recusa) { erro(e.message!!) }
    private fun estacaoDe(texto: String): Estacao? { val s = texto.trim(); if (s == "") return null; val l = pr!!.estacoes; return l.find { igual(it.nome, s) } ?: l.filter { igual(it.nome.take(s.length), s) }.singleOrNull() ?: recusa("Não encontrei a estação «$s».") }

    private fun relogio(v: VistaRede): View {
        val horas = u.texto(fmtHora(floor(hora / 60) * 60), 24, t.numForte, t.amarelo).apply { gravity = Gravity.CENTER; setGravity(Gravity.CENTER) }; val barra = SeekBar(this).apply { max = 1439; progress = (hora / 60).toInt(); contentDescription = "Hora do dia"; progressTintList = android.content.res.ColorStateList.valueOf(t.amarelo); thumbTintList = progressTintList }
        val b = u.botaoIcone(if (anda) R.drawable.ic_para else R.drawable.ic_toca, "Pôr os comboios a andar ou parar", t.amarelo) {}; fun acerta() { horas.text = fmtHora(floor(hora / 60) * 60); v.hora = hora; v.invalidate() }
        val passo = object : Choreographer.FrameCallback { var ult = 0L; override fun doFrame(ns: Long) { if (!anda) return; if (ult != 0L) { hora = (hora + (ns - ult) / 1e9 * 120) % DIA; barra.progress = (hora / 60).toInt(); acerta() }; ult = ns; Choreographer.getInstance().postFrameCallback(this) } } // 1 segundo = 2 minutos
        b.setOnClickListener { anda = !anda; b.setImageResource(if (anda) R.drawable.ic_para else R.drawable.ic_toca); passo.ult = 0; if (anda) Choreographer.getInstance().postFrameCallback(passo) }
        barra.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener { override fun onProgressChanged(s: SeekBar, n: Int, pessoa: Boolean) { if (pessoa) { hora = n * 60.0; acerta() } }; override fun onStartTrackingTouch(s: SeekBar) { para(); b.setImageResource(R.drawable.ic_toca) }; override fun onStopTrackingTouch(s: SeekBar) {} })
        return u.fila { background = u.fundo(t.preto, 8); addView(b); addView(horas, u.lp(u.px(66), WRAP_CONTENT)); addView(barra, u.lp(0, u.px(48), 1f)) }
    }
    private fun para() { anda = false }

    private fun passos(valor: String, menos: () -> Unit, mais: () -> Unit) = u.fila { addView(u.botao("", R.drawable.ic_menos, faz = menos).apply { contentDescription = "Menos uma" }); addView(u.texto(valor, 24, t.numForte).apply { setGravity(Gravity.CENTER) }, u.lp(0, WRAP_CONTENT, 1f)); addView(u.botao("", R.drawable.ic_mais, faz = mais).apply { contentDescription = "Mais uma" }) }
    private val nomesVias = arrayOf("Via única", "Via dupla", "3 vias", "4 vias")
    private fun escolheVias(rot: String, atual: Int, f: (Int) -> Unit) = u.fila { minimumHeight = u.px(52); background = u.toque(null, 4); isClickable = true; isFocusable = true; addView(u.texto(rot, 15), u.lp(0, WRAP_CONTENT, 1f)); addView(u.texto(if (atual == 0) "Varia" else nomesVias[minOf(atual, 4) - 1], 15, t.forte)); setOnClickListener { AlertDialog.Builder(this@MainActivity).setTitle(rot).setItems(nomesVias) { _, i -> f(i + 1) }.show() } }

    private fun folhaEstacao(e: Estacao) = folha {
        val p = pr!!; addView(cabFolha(e.nome) { est = null; mostra() }); addView(u.nota("Passam aqui ${conta(p.comboios.count { c -> c.par.any { it.e === e } }, "comboio", "comboios")}."))
        addView(u.iguais(u.botao("Mudar nome") { pedeNome("Nome da estação", e.nome) { n -> muda { p.mudaEstacao(e, nome = n) } } }, u.botao("Continuar daqui", R.drawable.ic_mais) { abrePagina { paginaEstacoes(e) } }), u.lp(topo = 12))
        for (l in p.linhas.filter { it.id in e.linhas }) {
            val km = u.fila { minimumHeight = u.px(52); background = u.toque(null, 4); isClickable = true; isFocusable = true; addView(u.risca(t.linhas[vRede?.cores?.get(l.id) ?: 0])); addView(u.texto(l.nome, 15), u.lp(0, WRAP_CONTENT, 1f, 0, 10)); addView(u.texto("km ${kmPt(e.km[l.id]!!)}", 16, t.numForte)) }
            km.setOnClickListener { pedeNumero("Quilómetro em ${l.nome}", kmPt(e.km[l.id]!!)) { v -> muda { p.mudaKm(e, l.id, v) } } }; addView(km, u.lp(topo = 6))
            val i = l.est.indexOf(e); l.est.getOrNull(i + 1)?.let { n -> addView(escolheVias("Até ${n.nome}", p.trocos["${e.id}|${n.id}"]!!.vias) { v -> muda { p.mudaTroco(l.id, i, v) } }) }
        }
        addView(u.rotulo("Vias na estação"), u.lp(topo = 12)); addView(passos((e.vias ?: 0).let { if (it == 0) "—" else it.toString() }, { muda { p.mudaEstacao(e, vias = maxOf(0, (e.vias ?: 0) - 1)) } }, { muda { p.mudaEstacao(e, vias = (e.vias ?: 0) + 1) } }), u.lp(topo = 6))
        addView(u.nota(if (e.vias == null) "Sem número, assume-se que há sempre lugar." else "Conta para os conflitos: não cabem mais comboios ao mesmo tempo."), u.lp(topo = 6)); addView(u.botao("Apagar estação", R.drawable.ic_lixo, cor = t.vermelho) { muda("${e.nome} apagada.") { p.apagaEstacao(e) } }, u.lp(topo = 14))
    }
    private fun folhaLinha(l: Linha) = folha {
        val p = pr!!; val vs = l.est.zipWithNext { a, b -> p.trocos["${a.id}|${b.id}"]!!.vias }.distinct(); val usam = p.usaLinha(l).size; val km = l.est.last().km[l.id]!! - l.est.first().km[l.id]!!
        addView(cabFolha(l.nome) { lin = null; mostra() }); addView(u.nota("${conta(l.est.size, "estação", "estações")}, ${kmPt(floor(km * 10 + .5) / 10)} km. ${conta(usam, "comboio usa", "comboios usam")} esta linha.")); addView(escolheVias("Vias em toda a linha", if (vs.size == 1) vs[0] else 0) { v -> muda { p.mudaTroco(l.id, null, v) } }, u.lp(topo = 8))
        addView(u.iguais(u.botao("Estação a meio", R.drawable.ic_mais) { pedeIntercala(l) }, u.botao("Ver gráfico", R.drawable.ic_grafico) { per = "l" + l.id; aba = "grafico"; lin = null; mostra() }), u.lp(topo = 10))
        if (!p.linear) addView(u.botao("Apagar linha", R.drawable.ic_lixo, cor = t.vermelho) { pergunta("Apagar a linha?", if (usam > 0) "Apaga também ${conta(usam, "comboio que a usa", "comboios que a usam")}." else "Podes anular a seguir.", "Apagar") { muda("Linha apagada.") { p.apagaLinha(l) } } }, u.lp(topo = 10))
    }
    private fun pedeNumero(titulo: String, valor: String, f: (Double?) -> Unit) { val c = u.campo(valor, true); AlertDialog.Builder(this).setTitle(titulo).setView(u.coluna { setPadding(u.px(22), u.px(12), u.px(22), 0); addView(c) }).setPositiveButton("Guardar") { _, _ -> f(leNum(c.text.toString())) }.setNegativeButton("Cancelar", null).show(); c.requestFocus() }
    private fun pedeIntercala(l: Linha) {
        val n = u.campo(""); val k = u.campo("", true, "${kmPt(l.est.first().km[l.id]!!)} a ${kmPt(l.est.last().km[l.id]!!)}"); val v = u.campo("", true)
        AlertDialog.Builder(this).setTitle("Estação a meio da linha").setView(u.coluna { setPadding(u.px(22), u.px(12), u.px(22), 0); addView(u.comRotulo("Nome", n)); addView(u.iguais(u.comRotulo("Quilómetro", k), u.comRotulo("Vias", v)), u.lp(topo = 10)) }).setPositiveButton("Acrescentar") { _, _ -> muda { val id = pr!!.intercala(l.id, n.text.toString(), leNum(k.text.toString()), leNum(v.text.toString())?.toInt()?.coerceIn(0, 30) ?: 0); est = pr!!.porId[id]; lin = null } }.setNegativeButton("Cancelar", null).show()
    }
    private fun vazio(titulo: String, texto: String, acao: String, f: () -> Unit) = u.coluna { setGravity(Gravity.CENTER); setPadding(u.px(32), 0, u.px(32), 0); addView(u.texto(titulo, 24, t.forte).apply { setGravity(Gravity.CENTER) }); addView(u.texto(texto, 16, cor = t.tinta2).apply { setGravity(Gravity.CENTER) }, u.lp(topo = 10)); addView(u.botao(acao, R.drawable.ic_mais, true, faz = f), u.lp(WRAP_CONTENT, WRAP_CONTENT, 0f, 18)) }

    // ---- escrever estações de seguida ----
    private fun paginaEstacoes(origem: Estacao?) {
        val p = pr!!; val vazia = p.estacoes.isEmpty(); val de = u.campoEstacao(origem?.nome ?: "", p.estacoes.map { it.nome }); val linhas = ArrayList<Triple<EditText, EditText, EditText>>(); lateinit var lista: LinearLayout
        fun mais(foco: Boolean) {
            val i = linhas.size; val n = if (vazia) u.campo("", dica = if (i == 0) "Primeira estação" else "Seguinte") else u.campoEstacao("", p.estacoes.map { it.nome }, "Estação"); val k = u.campo(if (vazia && i == 0) "0" else "", true, "km").apply { isEnabled = !(vazia && i == 0); contentDescription = "Distância desde a anterior, em km" }; val v = u.campo("", true, "vias").apply { contentDescription = "Número de vias" }
            linhas.add(Triple(n, k, v)); lista.addView(u.fila { addView(n, u.lp(0, WRAP_CONTENT, 1f)); addView(k, u.lp(u.px(76), WRAP_CONTENT, 0f, 0, 6)); addView(v, u.lp(u.px(64), WRAP_CONTENT, 0f, 0, 6)) }, u.lp(topo = 8)); if (foco) n.requestFocus()
            v.setOnEditorActionListener { _, _, _ -> if (linhas.last().third === v && n.text.isNotBlank()) mais(true) else linhas.getOrNull(linhas.indexOfFirst { it.third === v } + 1)?.first?.requestFocus(); true }
        }
        poe(u.coluna {
            addView(barra(if (vazia) "Primeira linha" else "Acrescentar estações", p.nome, { pagina = null; mostra() }))
            addView(u.rola(u.coluna {
                setPadding(u.px(20), u.px(18), u.px(20), u.px(20)); if (!vazia) addView(u.comRotulo("Continuar a partir de", de)); lista = u.coluna {}; addView(u.nota(if (vazia) "Nome, distância desde a anterior e número de vias. As vias são opcionais." else "O nome de uma estação que já existe liga as duas linhas."), u.lp(topo = if (vazia) 0 else 14)); addView(lista); repeat(if (vazia) 3 else 1) { mais(false) }; addView(u.botao("Mais uma estação", R.drawable.ic_mais) { mais(true) }, u.lp(WRAP_CONTENT, WRAP_CONTENT, 0f, 12))
            }), u.lp(MATCH_PARENT, 0, 1f)); addView(u.regua())
            addView(u.botao("Acrescentar à rede", null, true) {
                val pag = pagina; pagina = null
                val ok = try { val o = if (vazia) null else estacaoDe(de.text.toString()) ?: recusa("Diz de que estação a linha continua."); val itens = linhas.filter { it.first.text.isNotBlank() }.map { (n, k, v) -> Item(n.text.toString(), leNum(k.text.toString()), leNum(v.text.toString())?.toInt()?.coerceIn(0, 30) ?: 0) }; val id = p.acrescenta(o, itens); fich.guarda(p.nome, p.texto); religa(com); est = null; lin = null; per = per ?: p.percursos.firstOrNull()?.chave; aviso("${conta(itens.size, "estação acrescentada", "estações acrescentadas")}."); id != "" } catch (e: Recusa) { religa(com); erro(e.message!!); false }
                if (ok) { aba = "rede"; mostra(); mao.postDelayed({ vRede?.enquadra() }, 80) } else pagina = pag
            }, u.lp(topo = 12).apply { setMargins(u.px(20), u.px(12), u.px(20), u.px(14)) })
        })
        (if (vazia || origem != null) linhas[0].first else de).requestFocus()
    }

    // ---- gráfico e tabela ----
    private fun filtros() = (if (deitado) u.fila {} else u.coluna {}).apply {
        val p = pr!!; val per0 = percurso(); setPadding(u.px(10), u.px(8), u.px(10), u.px(8)); setBackgroundColor(t.papel)
        addView(u.fila {
            val nomes = p.percursos.map { it.nome } + if (p.linear) emptyList() else listOf("Outro percurso…")
            addView(Spinner(this@MainActivity).apply {
                adapter = ArrayAdapter(this@MainActivity, android.R.layout.simple_spinner_dropdown_item, nomes); setSelection(p.percursos.indexOf(per0).coerceAtLeast(0), false); minimumHeight = u.px(48); contentDescription = "Percurso"
                onItemSelectedListener = object : AdapterView.OnItemSelectedListener { override fun onItemSelected(a: AdapterView<*>?, v: View?, i: Int, id: Long) { val q = p.percursos.getOrNull(i); if (q == null) { setSelection(p.percursos.indexOf(per0).coerceAtLeast(0)); pedePercurso() } else if (q.chave != per0?.chave) { per = q.chave; com = null; mostra() } }; override fun onNothingSelected(a: AdapterView<*>?) {} }
            }, u.lp(0, WRAP_CONTENT, 1f)); if (per0?.chave?.startsWith("v") == true) addView(u.botaoIcone(R.drawable.ic_lixo, "Apagar este percurso") { pergunta("Apagar o percurso?", "Os comboios ficam.", "Apagar") { muda { p.apagaPercurso(per0.chave); per = null } } })
        })
        if (deitado) getChildAt(0).layoutParams = u.lp(0, WRAP_CONTENT, 1f)
        addView(HorizontalScrollView(this@MainActivity).apply { if (deitado) layoutParams = u.lp(WRAP_CONTENT, WRAP_CONTENT); isHorizontalScrollBarEnabled = false; addView(u.fila { addView(u.pastilha("Todos", "Todos os dias", dia == null, 58) { dia = null; mostra() }); DIAS.forEachIndexed { i, (l, n) -> addView(u.pastilha(l, n, dia == i) { dia = i; mostra() }, LinearLayout.LayoutParams(WRAP_CONTENT, u.px(44)).apply { leftMargin = u.px(4) }) } }) })
    }
    private fun pedePercurso() {
        val p = pr!!; val ns = p.estacoes.map { it.nome }; val a = u.campoEstacao(percurso()?.est?.first()?.nome ?: "", ns); val b = u.campoEstacao("", ns); val v = u.campoEstacao("", ns)
        AlertDialog.Builder(this).setTitle("Outro percurso").setView(u.coluna { setPadding(u.px(22), u.px(12), u.px(22), 0); addView(u.nota("Para ver no mesmo gráfico comboios que passam por mais de uma linha.")); addView(u.comRotulo("De", a), u.lp(topo = 10)); addView(u.comRotulo("Por (só se houver mais de um caminho)", v), u.lp(topo = 10)); addView(u.comRotulo("A", b), u.lp(topo = 10)) }).setPositiveButton("Criar") { _, _ -> muda { val q = listOfNotNull(estacaoDe(a.text.toString()), estacaoDe(v.text.toString()), estacaoDe(b.text.toString())); if (q.size < 2) recusa("Escolhe as duas pontas do percurso."); per = p.novoPercurso(q) } }.setNegativeButton("Cancelar", null).show()
    }
    private fun maisComboio() = u.botaoIcone(R.drawable.ic_mais, "Novo comboio", t.papel) { abrePagina { paginaNovo() } }.apply { background = u.toque(u.fundo(t.tinta, 16), 16); elevation = u.px(3).toFloat() }
    private fun semComboios(): View? = if (pr!!.estacoes.size < 2) vazio("Falta a rede", "Um comboio precisa de pelo menos duas estações.", "Escrever estações") { abrePagina { paginaEstacoes(null) } } else if (pr!!.comboios.isEmpty()) vazio("Ainda não há comboios", "Diz de onde sai, para onde vai e a que horas. O Marcha calcula as horas em cada estação.", "Novo comboio") { abrePagina { paginaNovo() } } else null
    private fun grafico(): View {
        semComboios()?.let { return it }; val p = pr!!; val v = vGraf ?: VistaGrafico(this, t).also { vGraf = it }; (v.parent as? android.view.ViewGroup)?.removeView(v); val c = com
        v.escolhe = { com = it; mostra() }; v.desloca = { k, s, i -> com = k; muda { p.desloca(k, s, i, i > 0) } }; v.conflito = ::mostraConflito; v.contentDescription = "Gráfico de marchas de ${percurso()?.nome}"; v.poe(p, percurso(), c, dia)
        val cima = FrameLayout(this).apply { addView(v, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT)); if (c == null) { addView(maisComboio(), FrameLayout.LayoutParams(u.px(58), u.px(58), Gravity.BOTTOM or Gravity.END).apply { setMargins(0, 0, u.px(12), u.px(12)) }); addView(u.botaoIcone(R.drawable.ic_ajusta, "Ver tudo") { v.ajusta() }.apply { background = u.toque(u.fundo(t.papel, 8, t.borda), 8) }, FrameLayout.LayoutParams(u.px(48), u.px(48), Gravity.BOTTOM or Gravity.END).apply { setMargins(0, 0, u.px(80), u.px(17)) }) } }
        return u.coluna {
            addView(filtros()); val f = p.conflitos.find { it.x.c === c || it.y.c === c }
            val ficha = if (c == null || c.par.isEmpty()) null else u.coluna {
                background = u.fundo(t.papel, 14, t.tinta); setPadding(u.px(20), u.px(12), u.px(12), u.px(14)); addView(u.fila { addView(u.coluna { addView(u.texto(c.nome, 22, t.numForte)); addView(u.nota("${c.par.first().e.nome} – ${c.par.last().e.nome}")) }, u.lp(0, WRAP_CONTENT, 1f)); addView(u.texto(fmtHora(c.par[0].t1!!), 22, t.numForte)); addView(u.botaoIcone(R.drawable.ic_fecha, "Fechar") { com = null; mostra() }) })
                if (f != null) addView(u.fila { addView(u.texto(tituloConflito(f), 14, t.forte, t.vermelho), u.lp(0, WRAP_CONTENT, 1f)); addView(u.botao("Resolver") { mostraConflito(f) }) }, u.lp(topo = 6))
                addView(u.iguais(u.botao("−1 min", null, true) { muda { p.desloca(c, -60.0) } }, u.botao("+1 min", null, true) { muda { p.desloca(c, 60.0) } }, u.botao("Horário") { abrePagina { paginaComboio() } }), u.lp(topo = 10))
            }
            if (deitado) addView(u.fila { addView(cima, u.lp(0, MATCH_PARENT, 1f)); if (ficha != null) addView(ficha, u.lp(u.px(330), MATCH_PARENT)) }, u.lp(MATCH_PARENT, 0, 1f)) else { addView(cima, u.lp(MATCH_PARENT, 0, 1f)); if (ficha != null) addView(ficha) }
        }
    }
    private fun tabela(): View {
        semComboios()?.let { return it }; val p = pr!!; val q = percurso(); val v = VistaTabela(this, t); v.escolhe = { com = it; abrePagina { paginaComboio() } }; v.hora = { c, k -> com = c; pedeHora(c, k, if (c.par[k].d != null || c.par[k].a == null && k < c.par.size - 1) 'd' else 'a') }; v.contentDescription = "Tabela de horários de ${q?.nome}"
        return u.coluna {
            addView(filtros()); if (q == null) return@coluna
            addView(u.fila { setPadding(u.px(10), 0, u.px(10), u.px(8)); for (s in listOf(false, true)) { val n = "Para " + if (s) q.est.first().nome else q.est.last().nome; addView(u.pastilha(n, n, volta == s) { volta = s; mostra() }.apply { maxLines = 1 }, u.lp(0, u.px(44), 1f, 0, if (s) 6 else 0)) } }); addView(u.regua())
            addView(FrameLayout(this@MainActivity).apply { addView(v, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT)); val nota = u.nota("Nenhum comboio neste sentido, nestes dias.").apply { setPadding(u.px(20), u.px(70), u.px(20), 0) }; addView(nota); v.addOnLayoutChangeListener { _, _, _, _, _, _, _, _, _ -> nota.visibility = if (v.poe(p, q, volta, dia, com) { e -> e.linhas.size > 1 || e.viz.size != 2 } == 0) View.VISIBLE else View.GONE }; addView(maisComboio(), FrameLayout.LayoutParams(u.px(58), u.px(58), Gravity.BOTTOM or Gravity.END).apply { setMargins(0, 0, u.px(12), u.px(12)) }) }, u.lp(MATCH_PARENT, 0, 1f))
        }
    }

    // ---- conflitos ----
    private fun conflitos(): View { val l = pr!!.conflitos; if (l.isEmpty()) return u.coluna { setGravity(Gravity.CENTER); setPadding(u.px(32), 0, u.px(32), 0); addView(u.icone(R.drawable.ic_certo, 44, t.verde)); addView(u.texto("Sem conflitos", 24, t.forte), u.lp(WRAP_CONTENT, WRAP_CONTENT, 0f, 12)); addView(u.texto("Nenhum comboio se encontra com outro na mesma via.", 16, cor = t.tinta2).apply { setGravity(Gravity.CENTER) }, u.lp(topo = 8)) }
        return u.rola(u.coluna { setPadding(0, u.px(14), 0, u.px(20)); addView(u.nota("Os troços contam como via única até dizeres o contrário, na ficha de cada linha.").apply { setPadding(u.px(16), 0, u.px(16), u.px(8)) }); for (f in l.take(200)) addView(u.item(t.vermelho, tituloConflito(f), if (f.e0 === f.e1) f.e0.nome else "${f.e0.nome} – ${f.e1.nome}", fmtHora(f.de)) { mostraConflito(f) }); if (l.size > 200) addView(u.nota("Mostro os primeiros 200 de ${l.size}.").apply { setPadding(u.px(16), u.px(8), u.px(16), 0) }) }) }
    private fun mostraConflito(f: Conflito) {
        val p = pr!!; val sol = p.solucoes(f); lateinit var d: AlertDialog
        val v = u.coluna { setPadding(u.px(22), u.px(6), u.px(22), 0); addView(u.texto(textoConflito(f), 16, cor = t.tinta2)); if (sol.isEmpty()) addView(u.nota("Muda a hora de um dos comboios ou o número de vias da estação."), u.lp(topo = 8))
            for (s in sol) addView(u.coluna { background = u.fundo(t.papel, 8, t.linha); setPadding(u.px(14), u.px(12), u.px(14), u.px(12)); addView(u.texto("${s.c.nome} espera em ${s.c.par[s.k].e.nome}", 16, t.forte)); addView(u.nota("Parte ${kmPt(s.seg / 60)} min mais tarde. " + if (s.sobram == 0) "Fica sem conflitos." else "Ficam ${conta(s.sobram, "conflito", "conflitos")} no projeto."), u.lp(topo = 3)); addView(u.botao("Aplicar", R.drawable.ic_certo, true) { d.dismiss(); muda("O ${s.c.nome} espera ${kmPt(s.seg / 60)} min.") { p.resolve(s) } }, u.lp(topo = 10)) }, u.lp(topo = 12)) }
        d = AlertDialog.Builder(this).setTitle(tituloConflito(f)).setView(u.rola(v)).setPositiveButton("Ver no gráfico") { _, _ -> p.percursos.find { f.e0.id in it.pos && f.e1.id in it.pos }?.let { q -> if (percurso()?.pos?.let { f.e0.id in it && f.e1.id in it } != true) per = q.chave }; com = f.x.c; aba = "grafico"; pagina = null; mostra(); mao.postDelayed({ vGraf?.mostraHora(f.de) }, 60) }.setNegativeButton("Fechar", null).show()
    }

    // ---- comboio ----
    private fun escolheDias(valor: String, f: (String) -> Unit): View { var v = valor; return u.fila { fun pinta() { removeAllViews(); DIAS.forEachIndexed { i, (l, n) -> addView(u.pastilha(l, n, v[i] == '1') { v = v.replaceRange(i, i + 1, if (v[i] == '1') "0" else "1"); f(v); pinta() }, u.lp(0, u.px(46), 1f, 0, if (i > 0) 4 else 0)) } }; pinta() } }
    private fun escolheCor(valor: String?, f: (String) -> Unit): View { var v = valor ?: CORES[0].first; return u.fila { fun pinta() { removeAllViews(); CORES.forEachIndexed { i, (c, n) -> addView(View(this@MainActivity).apply { background = u.fundo(android.graphics.Color.parseColor(c), 6, if (c == v) t.tinta else t.borda, if (c == v) 3 else 1); contentDescription = n; isSelected = c == v; isClickable = true; isFocusable = true; setOnClickListener { v = c; f(c); pinta() } }, u.lp(0, u.px(46), 1f, 0, if (i > 0) 5 else 0)) } }; pinta() } }
    private fun paginaComboio() {
        val p = pr!!; val c = com; if (c == null || c.par.isEmpty()) { pagina = null; mostra(); return }; val rolou = horario?.takeIf { it.parent != null }?.scrollY ?: 0
        poe(u.coluna {
            addView(barra(c.nome, "${c.par.first().e.nome} – ${c.par.last().e.nome}", { pagina = null; mostra() }, u.botaoIcone(R.drawable.ic_anula, "Anular") { volta(false) }, u.botaoIcone(R.drawable.ic_grafico, "Ver no gráfico") { if (percurso()?.let { p.trajetos(c, it).isNotEmpty() } != true) per = p.percursos.find { p.trajetos(c, it).isNotEmpty() }?.chave; aba = "grafico"; pagina = null; mostra(); mao.postDelayed({ com?.let { vGraf?.mostra(it) } }, 60) }))
            val rolo = u.rola(u.coluna {
                setPadding(u.px(20), u.px(16), u.px(20), u.px(30)); addView(u.fila {
                    fun passo(m: Int) = u.botao(if (m < 0) "−${-m}" else "+$m") { muda { p.desloca(c, m * 60.0) } }.apply { setPadding(0, 0, 0, 0); contentDescription = "${kotlin.math.abs(m)} min mais ${if (m < 0) "cedo" else "tarde"}" }
                    addView(passo(-5), u.lp(u.px(56), WRAP_CONTENT)); addView(passo(-1), u.lp(u.px(56), WRAP_CONTENT, 0f, 0, 6)); addView(u.texto(fmtHora(c.par[0].t1!!), 24, t.numForte).apply { setGravity(Gravity.CENTER); minimumHeight = u.px(48) }, u.lp(0, WRAP_CONTENT, 1f)); addView(passo(1), u.lp(u.px(56), WRAP_CONTENT)); addView(passo(5), u.lp(u.px(56), WRAP_CONTENT, 0f, 0, 6))
                })
                addView(u.liga("Mover as seguintes quando mudo uma hora", segue) { segue = it }, u.lp(topo = 6)); addView(u.fila { addView(u.rotulo("Estação"), u.lp(0, WRAP_CONTENT, 1f)); for (n in listOf("Chegada", "Partida")) addView(u.rotulo(n).apply { setGravity(Gravity.END) }, u.lp(u.px(82), WRAP_CONTENT)) }, u.lp(topo = 10)); addView(View(this@MainActivity).apply { setBackgroundColor(t.tinta) }, u.lp(h = u.px(1), topo = 5))
                c.par.forEachIndexed { k, q ->
                    fun h(f: Char, v: Double?, ha: Boolean) = u.texto(if (!ha) "" else if (v == null) "·" else fmtHora(v), 17, if (f == 'd') t.numForte else t.num, if (v == null) t.tinta2 else t.tinta).apply { setGravity(Gravity.CENTER_VERTICAL or Gravity.END); if (ha) { background = u.toque(null, 4); isClickable = true; isFocusable = true; contentDescription = "${if (f == 'a') "Chegada a" else "Partida de"} ${q.e.nome}, ${v?.let(::fmtHora) ?: "sem hora"}"; setOnClickListener { pedeHora(c, k, f) } } }
                    addView(u.fila { addView(u.texto(q.e.nome, 16, if (q.e.linhas.size > 1 || q.e.viz.size != 2) t.forte else t.normal), u.lp(0, WRAP_CONTENT, 1f)); addView(h('a', q.a, k > 0), u.lp(u.px(82), u.px(48))); addView(h('d', q.d, k < c.par.size - 1), u.lp(u.px(82), u.px(48))) }); addView(u.regua())
                }
                addView(u.nota("Sem hora de chegada, o comboio passa sem parar."), u.lp(topo = 8)); addView(u.rotulo("Dias"), u.lp(topo = 18)); addView(escolheDias(c.dias) { d -> muda { p.mudaComboio(c, dias = d) } }, u.lp(topo = 6)); addView(u.rotulo("Cor"), u.lp(topo = 16)); addView(escolheCor(c.cor) { x -> muda { p.mudaComboio(c, cor = x) } }, u.lp(topo = 6))
                addView(u.iguais(u.botao("Mudar número") { pedeNome("Número ou nome", c.nome) { n -> muda { p.mudaComboio(c, nome = n) } } }, u.botao("Repetir", R.drawable.ic_repete) { pedeRepete(c) }), u.lp(topo = 18)); addView(u.botao("Apagar comboio", R.drawable.ic_lixo, cor = t.vermelho) { pagina = null; com = null; muda("Comboio ${c.nome} apagado.") { p.apagaComboio(c) } }, u.lp(topo = 10))
            }); horario = rolo; addView(rolo, u.lp(MATCH_PARENT, 0, 1f)); if (rolou > 0) rolo.post { rolo.scrollTo(0, rolou) }
        })
    }
    private fun pedeHora(c: Comboio, k: Int, f: Char) {
        val p = pr!!; val q = c.par[k]; val v = if (f == 'a') q.a else q.d; val campo = u.campo(v?.let(::fmtHora) ?: "", true, "13:44").apply { textSize = 24f; typeface = t.numForte; setGravity(Gravity.CENTER) }
        fun soma(m: Int) { campo.setText(try { fmtHora(escritaHora(campo.text.toString()) + m * 60) } catch (_: Recusa) { fmtHora(q.t0!! + m * 60) }); campo.setSelection(campo.text.length) }
        val b = AlertDialog.Builder(this).setTitle("${if (f == 'a') "Chegada a" else "Partida de"} ${q.e.nome}").setView(u.coluna { setPadding(u.px(18), u.px(14), u.px(18), 0); addView(u.fila { for (m in listOf(-5, -1)) addView(u.botao("−${-m}") { soma(m) }.apply { setPadding(0, 0, 0, 0) }, u.lp(u.px(48), WRAP_CONTENT).apply { rightMargin = u.px(5) }); addView(campo, u.lp(0, WRAP_CONTENT, 1f)); for (m in listOf(1, 5)) addView(u.botao("+$m") { soma(m) }.apply { setPadding(0, 0, 0, 0) }, u.lp(u.px(48), WRAP_CONTENT, 0f, 0, 5)) }); addView(u.liga("Mover também as seguintes", segue) { segue = it }, u.lp(topo = 8)) })
            .setPositiveButton("Guardar") { _, _ -> muda { p.mudaHora(c, k, f, campo.text.toString().trim().let { if (it == "") null else escritaHora(it) }, segue) } }.setNegativeButton("Cancelar", null)
        if (v != null && k > 0 && k < c.par.size - 1) b.setNeutralButton(if (f == 'a') "Não parar" else "Sem hora") { _, _ -> muda { p.mudaHora(c, k, f, null, false) } }; b.show()
    }
    private fun pedeRepete(c: Comboio) {
        val a = u.campo("60", true); val b = u.campo("21:00", true); val n = u.campo("2", true)
        AlertDialog.Builder(this).setTitle("Repetir o ${c.nome}").setView(u.coluna { setPadding(u.px(22), u.px(12), u.px(22), 0); addView(u.iguais(u.comRotulo("A cada (min)", a), u.comRotulo("Até às", b))); addView(u.comRotulo("O número sobe", n), u.lp(topo = 10)) }).setPositiveButton("Repetir") { _, _ -> var q = 0; if (muda { q = pr!!.repete(c, (leNum(a.text.toString()) ?: 0.0) * 60, escritaHora(b.text.toString()), leNum(n.text.toString())?.toInt() ?: 0) }) aviso(conta(q, "comboio criado.", "comboios criados.")) }.setNegativeButton("Cancelar", null).show()
    }

    // ---- novo comboio ----
    private class Ficha { var de = ""; var via = ""; var ate = ""; var vel = "60"; var par = "0,5"; var dias = "1111111"; var cor = CORES[0].first }
    private var ultima: Ficha? = null
    private fun paginaNovo() {
        val p = pr!!; val q = percurso(); val f = ultima?.takeIf { x -> p.estacoes.any { it.nome == x.de } } ?: Ficha().apply { de = q?.est?.first()?.nome ?: ""; ate = q?.est?.last()?.nome ?: "" }; val ns = p.estacoes.map { it.nome }; val nums = p.comboios.map { it.nome }.toSet(); var num = p.comboios.lastOrNull()?.let { outroNome(it.nome, 1) } ?: "101"; while (num in nums) num = outroNome(num, 1)
        val de = u.campoEstacao(f.de, ns); val ate = u.campoEstacao(f.ate, ns); val via = u.campoEstacao(f.via, ns); val nome = u.campo(num); val parte = u.campo("08:00", true); val vel = u.campo(f.vel, true); val par = u.campo(f.par, true); val cada = u.campo("60", true); val fim = u.campo("20:00", true); val rot = u.campo("10", true); var rep = false; var reg = false; var dias = f.dias; var cor = f.cor; val salta = HashSet<String>(); var caminho: List<Estacao>? = null
        val previa = u.texto("", 15, t.media); val botParagens = u.texto("", 15, t.forte)
        fun servico(): Servico {
            val a = estacaoDe(de.text.toString()) ?: recusa("Diz de onde sai."); val b = estacaoDe(ate.text.toString()) ?: recusa("Diz para onde vai."); val e = p.caminho(listOfNotNull(a, estacaoDe(via.text.toString()), b)) ?: recusa("Não há caminho entre essas estações."); if (e.map { it.id } != caminho?.map { it.id }) { salta.clear(); caminho = e }
            fun n(c: EditText, m: String) = leNum(c.text.toString())?.takeIf { it >= 0 } ?: recusa(m)
            return Servico(nome.text.toString(), dias, cor, e, escritaHora(parte.text.toString()), n(vel, "Escreve a velocidade em km/h."), Math.round(n(par, "Escreve o tempo de paragem em minutos.") * 60).toDouble(), if (salta.isEmpty()) null else e.map { it.id }.filter { it !in salta }.toSet(), if (rep) n(cada, "Escreve o intervalo em minutos.").also { if (it < 1) recusa("O intervalo tem de ser de pelo menos 1 minuto.") } * 60 else 0.0, if (rep) escritaHora(fim.text.toString()) else null, 2, if (reg) n(rot, "Escreve quantos minutos espera antes de voltar.") * 60 else null)
        }
        val olha = Runnable { try { val s = servico(); val chega = p.horas(s.est, s.partida, s.vel.coerceAtLeast(1.0), s.espera, s.param).last().a!!; val x = Projeto(p.texto, ""); val n = x.cria(Servico(s.nome, s.dias, s.cor, s.est.map { x.porId[it.id]!! }, s.partida, s.vel, s.espera, s.param, s.cada, s.fim, s.passo, s.volta)); val mais = x.conflitos.size - p.conflitos.size; previa.text = "${conta(n, "comboio", "comboios")}, chega às ${fmtHora(chega)}. ${if (mais > 0) conta(mais, "conflito novo", "conflitos novos") + "." else "Sem conflitos novos."}"; previa.setTextColor(if (mais > 0) t.vermelho else t.tinta); botParagens.text = if (salta.isEmpty()) "Pára em todas" else "Pára em ${s.est.size - 2 - salta.size} de ${s.est.size - 2}" } catch (e: Recusa) { previa.text = e.message; previa.setTextColor(t.tinta2) } }
        fun mexeu() { mao.removeCallbacks(olha); mao.postDelayed(olha, 250) }
        val vigia = object : android.text.TextWatcher { override fun afterTextChanged(s: android.text.Editable?) = mexeu(); override fun beforeTextChanged(s: CharSequence?, a: Int, b: Int, c: Int) {}; override fun onTextChanged(s: CharSequence?, a: Int, b: Int, c: Int) {} }; for (c in listOf(de, ate, via, nome, parte, vel, par, cada, fim, rot)) c.addTextChangedListener(vigia)
        val zRep = u.iguais(u.comRotulo("A cada (min)", cada), u.comRotulo("Última partida às", fim)).apply { visibility = View.GONE }; val zReg = u.comRotulo("Espera antes de voltar (min)", rot).apply { visibility = View.GONE }
        poe(u.coluna {
            addView(barra("Novo comboio", p.nome, { pagina = null; mostra() }))
            addView(u.rola(u.coluna {
                setPadding(u.px(20), u.px(16), u.px(20), u.px(20)); addView(u.comRotulo("De", de)); addView(u.comRotulo("A", ate), u.lp(topo = 12)); addView(u.comRotulo("Por (opcional)", via), u.lp(topo = 12)); addView(u.iguais(u.comRotulo("Número", nome), u.comRotulo("Parte às", parte)), u.lp(topo = 12)); addView(u.iguais(u.comRotulo("Velocidade (km/h)", vel), u.comRotulo("Cada paragem (min)", par)), u.lp(topo = 12))
                addView(u.fila { minimumHeight = u.px(52); background = u.toque(null, 4); isClickable = true; isFocusable = true; addView(u.texto("Paragens", 15), u.lp(0, WRAP_CONTENT, 1f)); addView(botParagens); setOnClickListener { val m = caminho?.drop(1)?.dropLast(1) ?: return@setOnClickListener; if (m.isNotEmpty()) AlertDialog.Builder(this@MainActivity).setTitle("Pára em").setMultiChoiceItems(m.map { it.nome }.toTypedArray(), BooleanArray(m.size) { m[it].id !in salta }) { _, i, s -> if (s) salta.remove(m[i].id) else salta.add(m[i].id) }.setPositiveButton("Pronto") { _, _ -> mexeu() }.setOnDismissListener { mexeu() }.show() } }, u.lp(topo = 8))
                addView(u.liga("Repetir ao longo do dia", false) { rep = it; zRep.visibility = if (it) View.VISIBLE else View.GONE; mexeu() }); addView(zRep); addView(u.liga("Com regresso", false) { reg = it; zReg.visibility = if (it) View.VISIBLE else View.GONE; mexeu() }, u.lp(topo = 4)); addView(zReg)
                addView(u.rotulo("Dias"), u.lp(topo = 12)); addView(escolheDias(dias) { dias = it; mexeu() }, u.lp(topo = 6)); addView(u.rotulo("Cor"), u.lp(topo = 14)); addView(escolheCor(cor) { cor = it }, u.lp(topo = 6))
            }), u.lp(MATCH_PARENT, 0, 1f)); addView(u.regua())
            addView(u.fila { setPadding(u.px(20), u.px(10), u.px(20), u.px(12)); addView(previa, u.lp(0, WRAP_CONTENT, 1f)); addView(u.botao("Criar", null, true) {
                try {
                    val s = servico(); val n = p.cria(s); fich.guarda(p.nome, p.texto); ultima = Ficha().also { x -> x.de = de.text.toString(); x.ate = ate.text.toString(); x.via = via.text.toString(); x.vel = vel.text.toString(); x.par = par.text.toString(); x.dias = dias; x.cor = cor }; religa(null); com = p.comboios[p.comboios.size - n]
                    if (percurso()?.let { p.trajetos(com!!, it).isNotEmpty() } != true) per = p.percursos.find { p.trajetos(com!!, it).isNotEmpty() }?.chave; pagina = null; if (aba != "tabela") aba = "grafico"; aviso(conta(n, "comboio criado.", "comboios criados.")); mostra(); mao.postDelayed({ com?.let { vGraf?.mostra(it) } }, 60)
                } catch (e: Recusa) { religa(com); erro(e.message!!) }
            }, u.lp(WRAP_CONTENT, WRAP_CONTENT, 0f, 0, 12)) })
        }); mexeu()
    }
}
