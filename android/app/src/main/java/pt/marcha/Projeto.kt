package pt.marcha

import org.w3c.dom.Element
import org.w3c.dom.Node
import org.xml.sax.InputSource
import java.io.StringReader
import java.io.StringWriter
import java.text.Collator
import java.util.Locale
import javax.xml.parsers.DocumentBuilderFactory
import javax.xml.transform.OutputKeys
import javax.xml.transform.TransformerFactory
import javax.xml.transform.dom.DOMSource
import javax.xml.transform.stream.StreamResult
import kotlin.math.abs
import kotlin.math.floor
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sign

// O projeto é o próprio .fpl: o documento XML é a única cópia dos dados, e daqui leem-se estações, linhas e comboios.
// Faz as mesmas contas que docs/editor/projeto.js. Quem mudar um dos dois tem de mudar o outro e correr os testes.

const val DIA = 86400.0

/** Uma recusa com explicação para mostrar à pessoa. */
class Recusa(msg: String) : Exception(msg)

fun recusa(msg: String): Nothing = throw Recusa(msg)

class Estacao(val x: Element, val i: Int, val id: String, val nome: String, val linhas: List<String>, val km: Map<String, Double>, var pos: DoubleArray, val vias: Int?) {
    val viz = ArrayList<Estacao>()
}

class Linha(val id: String, val est: List<Estacao>) { val nome get() = "${est.first().nome} – ${est.last().nome}" }

class Troco(val l: Linha, val i: Int, val km: Double, val vias: Int, val sentido: Int)

/** Uma estação no caminho de um comboio. a e d são as horas do ficheiro, em segundos; t0 e t1 também existem onde o ficheiro não as tem. */
class Paragem(val x: Element?, val e: Estacao, var a: Double?, var d: Double?) { var s = 0.0; var t0: Double? = null; var t1: Double? = null }

class Comboio(val x: Element, val i: Int, val id: String, val nome: String, val dias: String, val cor: String?, val nota: String, val par: List<Paragem>)

class Percurso(val chave: String, val est: List<Estacao>) {
    val nome = "${est.first().nome} – ${est.last().nome}"
    val km = ArrayList<Double>()
    val pos = est.withIndex().associate { it.value.id to it.index }
}

class NoPercurso(val i: Int, val t0: Double, val t1: Double, val p: Paragem)
class Item(val nome: String, val km: Double?, val vias: Int)
class Ocupa(val c: Comboio, val k: Int, val t: Troco?, val dia: Double, val de: Double, val a: Double)
class Conflito(val tipo: String, val x: Ocupa, val y: Ocupa, val e0: Estacao, val e1: Estacao, val de: Double, val a: Double)
class Solucao(val c: Comboio, val k: Int, val seg: Double, val outro: Comboio, val sobram: Int)
class Sitio(val a: Estacao, val b: Estacao, val u: Double)
class Servico(val nome: String, val dias: String, val cor: String?, val est: List<Estacao>, val partida: Double, val vel: Double, val espera: Double, val param: Set<String>? = null, val cada: Double = 0.0, val fim: Double? = null, val passo: Int = 2, val volta: Double? = null)

// ---- horas, em segundos ----
private val HORA = Regex("""^(\d{1,2}):(\d{1,2})(?::(\d{1,2})|,(\d{1,2}))?$""")
private val ESCRITA = Regex("""^(\d{1,2})(?:[:.h ]?(\d{2})(?:[:.](\d{2}))?)?$""")

fun leHora(t: String?): Double? {
    val g = HORA.find((t ?: "").trim())?.groupValues ?: return null
    return g[1].toInt() * 3600.0 + g[2].toInt() * 60 + when { g[3] != "" -> g[3].toInt().toDouble(); g[4] != "" -> Math.round(g[4].padEnd(2, '0').toInt() * .6).toDouble(); else -> 0.0 }
}

fun escritaHora(t: String): Double {
    val g = ESCRITA.find(t.trim())?.groupValues ?: recusa("Escreve a hora assim: 13:44.")
    val (h, m, s) = g.drop(1).map { if (it == "") 0 else it.toInt() }
    if (h > 24 || m > 59 || s > 59) recusa("Escreve a hora assim: 13:44.")
    return h * 3600.0 + m * 60 + s
}

fun fmtHora(seg: Double): String {
    val s = ((Math.round(seg) % 86400) + 86400) % 86400
    fun d(n: Long) = n.toString().padStart(2, '0')
    return d(s / 3600) + ":" + d(s / 60 % 60) + if (s % 60 != 0L) ":" + d(s % 60) else ""
}

private fun horaFicheiro(s: Double?) = if (s == null) "" else if (fmtHora(s) == "00:00") "24:00" else fmtHora(s) // para o FPLedit, 00:00 quer dizer «sem hora»

fun outroNome(nome: String, soma: Int): String {
    val g = Regex("""^(.*?)(\d+)(\D*)$""").find(nome)?.groupValues ?: return "$nome ${soma + 1}"
    return g[1] + ((g[2].toLongOrNull() ?: return "$nome ${soma + 1}") + soma).toString().padStart(g[2].length, '0') + g[3]
}

fun num(v: Double): String { val r = floor(v * 1000 + .5) / 1000; return if (r == floor(r) && abs(r) < 1e15) r.toLong().toString() else r.toString() }
fun kmPt(v: Double) = num(v).replace('.', ',')
private val COLLATOR: Collator = Collator.getInstance(Locale("pt")).apply { strength = Collator.PRIMARY }
fun igual(a: String, b: String) = COLLATOR.compare(a, b) == 0

private val CORES_JTG = mapOf("schwarz" to "#000000", "grau" to "#808080", "weiß" to "#FFFFFF", "rot" to "#FF0000", "orange" to "#FFA500", "gelb" to "#FFFF00", "blau" to "#0000FF", "hellblau" to "#ADD8E6", "grün" to "#008000", "dunkelgrün" to "#006400", "braun" to "#A52A2A", "magenta" to "#FF00FF")
fun leCor(t: String): String? {
    if (Regex("^#[0-9a-fA-F]{6}$").matches(t)) return t.uppercase(Locale.ROOT)
    val g = Regex("""^c\((\d+),(\d+),(\d+)\)$""").find(t)?.groupValues ?: return CORES_JTG[t]
    return "#" + g.drop(1).joinToString("") { min(255, it.toInt()).toString(16).padStart(2, '0') }.uppercase(Locale.ROOT)
}

private fun Element.filhos(): List<Element> { val r = ArrayList<Element>(); var n: Node? = firstChild; while (n != null) { if (n is Element) r.add(n); n = n.nextSibling }; return r }
private fun Element.filhos(nome: String) = filhos().filter { it.nodeName == nome }
private fun Element.a(nome: String): String? = if (hasAttribute(nome)) getAttribute(nome) else null
private fun Element.tira() { parentNode?.removeChild(this) }
private fun numero(t: String?): Double? = Regex("""^\s*-?\d+(\.\d+)?""").find(t ?: "")?.value?.trim()?.toDouble()

class Projeto(texto: String, var nome: String) {
    lateinit var raiz: Element; private set
    lateinit var texto: String; private set
    var linear = false; private set
    var temPosicoes = false; private set
    var estacoes: List<Estacao> = emptyList(); private set
    var linhas: List<Linha> = emptyList(); private set
    var comboios: List<Comboio> = emptyList(); private set
    var percursos: List<Percurso> = emptyList(); private set
    var porId: Map<String, Estacao> = emptyMap(); private set
    var trocos: Map<String, Troco> = emptyMap(); private set
    val desfaz = ArrayList<String>()
    val refaz = ArrayList<String>()
    private lateinit var xEstacoes: Element
    private lateinit var xComboios: Element
    private var conf: List<Conflito>? = null
    private var proximoId = 1

    init { abre(texto) }

    companion object {
        fun novo(nome: String) = Projeto("<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<jTrainGraph_timetable version=\"101\" name=\"\" tMin=\"0\" tMax=\"1440\" d=\"1111111\">\n<stations>\n</stations>\n<trains>\n</trains>\n<transitions />\n</jTrainGraph_timetable>\n", nome)

        /** Texto de um ficheiro, na codificação que ele diz ter. Gravamos sempre em UTF-8. */
        fun decifra(b: ByteArray): String {
            val cod = Regex("encoding\\s*=\\s*[\"']([\\w.-]+)").find(String(b, 0, min(200, b.size), Charsets.ISO_8859_1))?.groupValues?.get(1) ?: "utf-8"
            val t = String(b, try { charset(cod) } catch (_: Exception) { Charsets.UTF_8 })
            return if (cod.equals("utf-8", true)) t else t.replaceFirst(cod, "utf-8")
        }
    }

    // ---- leitura ----
    private fun abre(novo: String) {
        val doc = try { DocumentBuilderFactory.newInstance().newDocumentBuilder().apply { setErrorHandler(null) }.parse(InputSource(StringReader(novo.removePrefix("\uFEFF")))) } catch (_: Exception) { recusa("O ficheiro está estragado: não é XML válido.") }
        if (doc.documentElement.nodeName != "jTrainGraph_timetable") recusa("Isto não é um .fpl do FPLedit nem do jTrainGraph.")
        raiz = doc.documentElement; le(); texto = novo
    }

    private fun seccao(n: String) = raiz.filhos(n).firstOrNull() ?: raiz.ownerDocument.createElement(n).also { raiz.appendChild(it) }

    private fun le() {
        linear = (numero(raiz.a("version")) ?: 0.0) < 100
        xEstacoes = seccao("stations"); xComboios = seccao("trains")
        val lidas = xEstacoes.filhos("sta").mapIndexed { i, x ->
            val ls = if (linear) listOf("0") else (x.a("fpl-rt") ?: "").split(",").filter { it != "" }.distinct()
            val km = HashMap<String, Double>()
            if (linear) numero(x.a("kml") ?: x.a("km") ?: "0")?.let { km["0"] = it }
            else (x.a("km") ?: "").split(";").filter { it != "" }.forEach { p -> val q = p.split(":"); numero(q.getOrNull(1))?.let { km[q[0]] = it } }
            val pos = (x.a("fpl-pos") ?: "").split(";").map { it.trim().toDoubleOrNull() }
            val vias = x.filhos("track").size
            Estacao(x, i, if (linear) i.toString() else x.getAttribute("fpl-id"), x.a("name") ?: "", ls, km, if (pos.size == 2 && pos.all { it != null && it.isFinite() }) doubleArrayOf(pos[0]!!, pos[1]!!) else doubleArrayOf(0.0, 0.0), if (vias > 0) vias else null)
        }
        estacoes = lidas
        lidas.find { e -> e.linhas.isEmpty() || e.linhas.any { it !in e.km } }?.let { recusa("A estação ${it.nome} não tem linha ou quilómetro.") }
        porId = lidas.associateBy { it.id }
        if (porId.size < lidas.size) recusa("Há duas estações com o mesmo número interno (fpl-id).")
        linhas = lidas.flatMap { it.linhas }.distinct().sortedBy { it.toDoubleOrNull() ?: 0.0 }.map { id -> Linha(id, lidas.filter { id in it.linhas }.sortedBy { it.km[id] }) }
        temPosicoes = lidas.any { it.pos[0] != lidas[0].pos[0] || it.pos[1] != lidas[0].pos[1] }

        val t = LinkedHashMap<String, Troco>()
        for (l in linhas) for (i in 0 until l.est.size - 1) {
            val e = l.est[i]; val f = l.est[i + 1]; val km = f.km[l.id]!! - e.km[l.id]!!; val v = numero(valor(e, "tr", l.id))?.toInt() ?: 1; val vias = if (v > 0) v else 1
            t["${e.id}|${f.id}"] = Troco(l, i, km, vias, 1); t["${f.id}|${e.id}"] = Troco(l, i, km, vias, -1)
        }
        trocos = t
        for (k in t.keys) { val (a, b) = k.split("|").map { porId[it]!! }; if (b !in a.viz) a.viz.add(b) }

        comboios = xComboios.filhos().filter { it.nodeName == "ti" || it.nodeName == "ta" || it.nodeName == "tr" }.mapIndexed { i, x -> leComboio(x, i) }
        val virtuais = if (linear) emptyList() else vroutes().map { v -> v.map { porId[it]!! } }
        percursos = (linhas.map { Percurso("l" + it.id, it.est) } + virtuais.mapIndexedNotNull { i, v -> caminho(v)?.let { Percurso("v$i", it) } }).filter { it.est.size > 1 }
        for (p in percursos) { p.km.add(0.0); for (i in 1 until p.est.size) p.km.add(p.km[i - 1] + dist(p.est[i - 1], p.est[i])) }
        conf = null
    }

    private fun vroutes() = (raiz.a("fpl-vroutes") ?: "").split(";").map { it.split(",") }.filter { v -> v.size > 1 && v.all { it in porId } }

    private fun leComboio(x: Element, i: Int): Comboio {
        val nome = x.a("name") ?: ""
        var par = x.filhos("t").mapIndexed { k, t -> Paragem(t, (if (linear) estacoes.getOrNull(k) else porId[t.getAttribute("fpl-id")]) ?: recusa("O comboio $nome passa numa estação que não existe no ficheiro."), leHora(t.a("a")), leHora(t.a("d"))) }
        if (x.nodeName == "ta") par = par.reversed()
        if (linear) { val com = par.map { it.a != null || it.d != null }; par = if (true in com) par.subList(com.indexOf(true), com.lastIndexOf(true) + 1) else emptyList() }
        var dia = 0.0; var ult: Double? = null // depois da meia-noite as horas continuam a subir
        fun segue(v: Double): Double { val u = ult; if (u == null) dia = if (v < DIA) 0.0 else -DIA else if (v + dia < u - DIA / 2) dia += DIA; return (v + dia).also { ult = it } }
        for (p in par) { p.a = p.a?.let(::segue); p.d = p.d?.let(::segue) }
        var s = 0.0
        par.forEachIndexed { k, p -> if (k > 0) s += dist(par[k - 1].e, p.e); p.s = s; p.t0 = p.a ?: p.d; p.t1 = p.d ?: p.a }
        var q = 0
        for (k in 1 until par.size) if (par[k].t0 != null) {
            val de = par[q].t1
            if (de != null) for (j in q + 1 until k) { val c = (par[k].s - par[q].s).let { if (it == 0.0) 1.0 else it }; par[j].t0 = de + (par[k].t0!! - de) * (par[j].s - par[q].s) / c; par[j].t1 = par[j].t0 }
            q = k
        }
        val dias = x.a("d") ?: ""
        return Comboio(x, i, x.a("id") ?: "", nome, if (Regex("^[01]{7}$").matches(dias)) dias else "1111111", leCor(x.a("cl") ?: ""), x.a("cm") ?: "", par.filter { it.t0 != null })
    }

    fun dist(a: Estacao, b: Estacao) = trocos["${a.id}|${b.id}"]?.km ?: 1.0

    private fun valor(e: Estacao, nome: String, l: String): String? { val t = e.x.a(nome) ?: return null; return if (linear) t else t.split(";").map { it.split(":") }.find { it[0] == l }?.getOrNull(1) }
    private fun poeValor(x: Element, nome: String, l: String, v: String?) {
        if (linear) { if (v == null) x.removeAttribute(nome) else x.setAttribute(nome, v); return }
        val r = (x.a(nome) ?: "").split(";").filter { it != "" && it.split(":")[0] != l }.toMutableList(); if (v != null) r.add("$l:$v")
        if (r.isEmpty()) x.removeAttribute(nome) else x.setAttribute(nome, r.joinToString(";"))
    }

    // ---- alterações: ou ficam completas ou não mexem em nada ----
    private fun <T> edita(f: () -> T): T {
        val antes = texto
        try {
            // repetições ligadas do FPLedit passam a comboios soltos, senão ele voltava a calculá-las por cima do que aqui se mudar
            for (c in comboios) { c.x.filhos("tl").forEach { it.tira() }; c.x.removeAttribute("islink") }
            val r = f(); le(); texto = escreve(); desfaz.add(antes); if (desfaz.size > 200) desfaz.removeAt(0); refaz.clear(); return r
        } catch (e: Exception) { abre(antes); throw e }
    }

    private fun escreve(): String {
        val s = StringWriter(); val t = TransformerFactory.newInstance().newTransformer(); t.setOutputProperty(OutputKeys.OMIT_XML_DECLARATION, "yes"); t.transform(DOMSource(raiz), StreamResult(s))
        return "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n$s\n"
    }

    private fun volta(de: MutableList<String>, para: MutableList<String>): Boolean { if (de.isEmpty()) return false; para.add(texto); abre(de.removeAt(de.size - 1)); return true }
    fun anula() = volta(desfaz, refaz)
    fun refazer() = volta(refaz, desfaz)

    // ---- rede ----
    /** Caminho mais curto por uma lista de estações: origem, passagens, destino. */
    fun caminho(pontos: List<Estacao>): List<Estacao>? {
        val tudo = arrayListOf(pontos[0])
        for (k in 1 until pontos.size) {
            val a = pontos[k - 1]; val b = pontos[k]; if (a === b) return null
            val d = linkedMapOf(a to 0.0); val antes = HashMap<Estacao, Estacao>(); val feito = HashSet<Estacao>()
            while (true) {
                var u: Estacao? = null; for ((e, v) in d) if (e !in feito && (u == null || v < d[u]!!)) u = e
                if (u == null) return null; if (u === b) break; feito.add(u)
                for (v in u.viz) { val n = d[u]!! + dist(u, v); val dv = d[v]; if (dv == null || n < dv) { d[v] = n; antes[v] = u } }
            }
            val r = ArrayList<Estacao>(); var e = b; while (e !== a) { r.add(0, e); e = antes[e]!! }; tudo.addAll(r)
        }
        return tudo
    }

    private fun novo(nome: String, pai: Element, atributos: List<Pair<String, String>>, antes: Node? = null): Element {
        val x = raiz.ownerDocument.createElement(nome); for ((k, v) in atributos) x.setAttribute(k, v)
        pai.insertBefore(x, antes); pai.insertBefore(raiz.ownerDocument.createTextNode("\n"), antes); return x
    }
    private fun poeKm(x: Element, l: String, km: Double) { val t = num(km); if (!linear) poeValor(x, "km", l, t) else if (x.hasAttribute("km")) x.setAttribute("km", t) else { x.setAttribute("kml", t); x.setAttribute("kmr", t) } }
    private fun poeLinhas(x: Element, ls: List<String>) = x.setAttribute("fpl-rt", ls.joinToString(","))
    private fun proximaEstacao() = estacoes.fold(1) { m, e -> max(m, (numero(e.id) ?: 0.0).toInt() + 1) }

    /** Acrescenta estações umas a seguir às outras, com km contados desde a anterior. Devolve o id da última. */
    fun acrescenta(origem: Estacao?, lista: List<Item>): String {
        val itens = lista.map { Item(it.nome.trim(), it.km, it.vias) }.filter { it.nome != "" }; if (itens.isEmpty()) recusa("Escreve o nome da estação.")
        if (origem == null && estacoes.isNotEmpty()) recusa("Escolhe a estação de onde a linha continua.")
        itens.forEachIndexed { i, it -> if ((origem != null || i > 0) && !((it.km ?: 0.0) > 0)) recusa("Falta a distância até ${it.nome}, em km.") }
        fun existe(nome: String) = estacoes.find { igual(it.nome, nome) }
        val destino = existe(itens.last().nome)
        // se fechar um círculo sobre a própria linha, o troço que falta é uma linha nova
        val l = if (origem == null) null else linhas.find { it.est.last() === origem && origem.linhas.size == 1 && (linear || destino?.linhas?.contains(it.id) != true) }
        if (linear && l == null) recusa("Este ficheiro é de uma só linha (JTrainGraph): só dá para continuar a partir da última estação.")
        return edita {
            val linha = l?.id ?: linhas.fold(0) { m, o -> max(m, (numero(o.id) ?: 0.0).toInt() + 1) }.toString(); val rumo = if (origem != null) rumoLivre(origem, l) else doubleArrayOf(1.0, 0.0); val escala = escala()
            var km = if (l != null) origem!!.km[linha]!! else 0.0; var pos = origem?.pos ?: doubleArrayOf(0.0, 0.0); var id = proximaEstacao(); var ultima = ""
            if (origem != null && l == null) { poeLinhas(origem.x, origem.linhas + linha); poeKm(origem.x, linha, 0.0) }
            itens.forEachIndexed { i, it ->
                val d = if (origem != null || i > 0) it.km!! else 0.0; km += d
                val ja = if (linear) null else existe(it.nome)
                if (ja != null) {
                    if (i < itens.size - 1) recusa("${ja.nome} já existe: só pode ser a última da lista, para ligar as duas linhas.")
                    if (ja === origem || linha in ja.linhas) recusa("${ja.nome} já está nesta linha.")
                    poeLinhas(ja.x, ja.linhas + linha); poeKm(ja.x, linha, km); ultima = ja.id
                } else {
                    if (itens.subList(0, i).any { o -> o.nome == it.nome }) recusa("${it.nome} está duas vezes na lista.")
                    pos = doubleArrayOf(pos[0] + rumo[0] * d * escala, pos[1] + rumo[1] * d * escala)
                    criaEstacao(it.nome, linha, km, pos, it.vias, id.toString()); ultima = if (linear) (estacoes.size + i).toString() else id.toString(); id++
                }
            }
            ultima
        }
    }

    private fun criaEstacao(nome: String, linha: String, km: Double, pos: DoubleArray, vias: Int, id: String, antes: Element? = null): Element {
        val x = novo("sta", xEstacoes, listOf("name" to nome), antes)
        if (linear) {
            if (estacoes.any { it.x.hasAttribute("km") }) x.setAttribute("km", ""); poeKm(x, "0", km)
            val k = if (antes != null) estacoes.indexOfFirst { it.x === antes } else Int.MAX_VALUE
            for (c in xComboios.filhos()) novo("t", c, listOf("a" to "", "d" to ""), c.filhos("t").getOrNull(k))
        } else { x.setAttribute("fpl-id", id); x.setAttribute("fpl-rt", linha); x.setAttribute("km", "$linha:${num(km)}"); x.setAttribute("fpl-pos", pos.joinToString(";") { Math.round(it).toString() }) }
        for (v in 1..vias) novo("track", x, listOf("name" to v.toString()))
        return x
    }

    private fun escala(): Double { // unidades do mapa por km, em média
        var u = 0.0; var km = 0.0
        if (temPosicoes) for (l in linhas) for (i in 1 until l.est.size) { val a = l.est[i - 1]; val b = l.est[i]; u += hypot(b.pos[0] - a.pos[0], b.pos[1] - a.pos[1]); km += b.km[l.id]!! - a.km[l.id]!! }
        return if (u > 0 && km > 0) u / km else 40.0
    }

    private fun rumoLivre(e: Estacao, l: Linha?): DoubleArray { // segue em frente num fim de linha; num entroncamento sai para o lado mais vazio
        val r = listOf(1.0 to 0.0, .7 to .7, 0.0 to 1.0, -.7 to .7, -1.0 to 0.0, -.7 to -.7, 0.0 to -1.0, .7 to -.7)
        val viz = e.viz.map { v -> val d = hypot(v.pos[0] - e.pos[0], v.pos[1] - e.pos[1]).let { if (it == 0.0) 1.0 else it }; (v.pos[0] - e.pos[0]) / d to (v.pos[1] - e.pos[1]) / d }
        if (l != null && viz.isNotEmpty() && temPosicoes) return doubleArrayOf(-viz[0].first, -viz[0].second)
        fun pior(p: Pair<Double, Double>) = max(-2.0, viz.maxOfOrNull { it.first * p.first + it.second * p.second } ?: -2.0)
        return r.reduce { m, p -> if (pior(p) < pior(m) - 1e-6) p else m }.let { doubleArrayOf(it.first, it.second) }
    }

    /** Estação nova a meio de uma linha; os comboios que passam no troço passam também nela. */
    fun intercala(linha: String, nomeNovo: String, km: Double?, vias: Int): String {
        val nome = nomeNovo.trim(); val l = linhas.find { it.id == linha }!!; if (nome == "") recusa("Escreve o nome da estação.")
        val n = if (km == null) -1 else l.est.indexOfFirst { it.km[linha]!! > km }
        if (km == null || n < 1 || l.est[n - 1].km[linha] == km) recusa("O quilómetro tem de ficar entre ${kmPt(l.est.first().km[linha]!!)} e ${kmPt(l.est.last().km[linha]!!)}, num sítio sem estação.")
        val a = l.est[n - 1]; val b = l.est[n]
        return edita {
            val u = (km - a.km[linha]!!) / (b.km[linha]!! - a.km[linha]!!); val id = proximaEstacao().toString()
            val x = criaEstacao(nome, linha, km, DoubleArray(2) { a.pos[it] + (b.pos[it] - a.pos[it]) * u }, vias, id, if (linear) b.x else null)
            valor(a, "tr", linha)?.let { poeValor(x, "tr", linha, it) }
            if (!linear) for (c in comboios) { val ts = c.x.filhos("t"); for (i in 0 until ts.size - 1) { val p = listOf(ts[i].a("fpl-id"), ts[i + 1].a("fpl-id")); if (a.id in p && b.id in p) novo("t", c.x, listOf("fpl-id" to id), ts[i + 1]) } }
            if (linear) b.i.toString() else id
        }
    }

    fun mudaEstacao(e: Estacao, nome: String? = null, vias: Int? = null) {
        if (nome != null && nome.isBlank()) recusa("A estação precisa de um nome.")
        edita {
            if (nome != null) e.x.setAttribute("name", nome.trim())
            if (vias != null) { val t = e.x.filhos("track"); for (k in t.size until vias) novo("track", e.x, listOf("name" to (k + 1).toString())); t.drop(vias).forEach { it.tira() } }
        }
    }

    fun mudaKm(e: Estacao, linha: String, km: Double?) {
        val est = linhas.find { it.id == linha }!!.est; val n = est.indexOf(e); val a = est.getOrNull(n - 1); val b = est.getOrNull(n + 1)
        if (km == null) recusa("Escreve o quilómetro só com números, por exemplo 12,5.")
        if (linear && e.x.a("kml") != e.x.a("kmr")) recusa("Esta estação tem um quilómetro à esquerda e outro à direita. Muda-o no JTrainGraph.")
        if ((a != null && km <= a.km[linha]!!) || (b != null && km >= b.km[linha]!!)) recusa("Tem de ficar " + listOfNotNull(a?.let { "depois de ${it.nome} (${kmPt(it.km[linha]!!)})" }, b?.let { "antes de ${it.nome} (${kmPt(it.km[linha]!!)})" }).joinToString(" e ") + ".")
        edita { poeKm(e.x, linha, km) }
    }
    fun mudaPosicao(e: Estacao, x: Double, y: Double) = edita { e.x.setAttribute("fpl-pos", "${Math.round(x)};${Math.round(y)}") }
    fun mudaTroco(linha: String, i: Int?, vias: Int) { val est = linhas.find { it.id == linha }!!.est; edita { for (k in 0 until est.size - 1) if (i == null || k == i) poeValor(est[k].x, "tr", linha, if (vias == 1) null else vias.toString()) } }

    fun apagaEstacao(e: Estacao) {
        if (e.linhas.size > 1) recusa("${e.nome} é um entroncamento. Apaga primeiro uma das linhas que lá passam.")
        val l = linhas.find { it.id == e.linhas[0] }!!; if (l.est.size == 2 && l.est.first { it !== e }.linhas.size > 1) return apagaLinha(l)
        edita {
            val i = l.est.indexOf(e); if (i > 0 && i == l.est.size - 1) poeValor(l.est[i - 1].x, "tr", l.id, null)
            if (linear) for (c in xComboios.filhos()) c.filhos("t")[e.i].tira() else for (c in comboios) c.x.filhos("t").filter { it.a("fpl-id") == e.id }.forEach { it.tira() }
            e.x.tira(); limpa()
        }
    }
    fun usaLinha(l: Linha) = comboios.filter { c -> (1 until c.par.size).any { trocos["${c.par[it - 1].e.id}|${c.par[it].e.id}"]?.l === l } }
    fun apagaLinha(l: Linha) = edita {
        usaLinha(l).forEach(::tira)
        for (e in l.est) if (e.linhas.size == 1) e.x.tira() else { poeLinhas(e.x, e.linhas - l.id); for (n in listOf("km", "tr", "dTi", "dTa", "fpl-vmax", "fpl-wl")) poeValor(e.x, n, l.id, null) }
        limpa()
    }

    private fun limpa() { // tira comboios que ficaram com menos de duas paragens e percursos com estações que já não existem
        le(); for (c in comboios) if (c.par.size < 2) tira(c)
        raiz.a("fpl-vroutes")?.let { v -> if (v != "") raiz.setAttribute("fpl-vroutes", v.split(";").filter { p -> p.split(",").all { it in porId } }.joinToString(";")) }
    }
    private fun tira(c: Comboio) { c.x.tira(); if (c.id != "") raiz.filhos("transitions").flatMap { it.filhos() }.filter { it.a("first") == c.id || it.a("next") == c.id }.forEach { it.tira() } }

    fun novoPercurso(pontos: List<Estacao>): String {
        if (linear) recusa("Um ficheiro de uma só linha tem sempre um só percurso.")
        if ((caminho(pontos)?.size ?: 0) < 2) recusa("Não há caminho entre essas estações.")
        edita { val v = raiz.a("fpl-vroutes"); raiz.setAttribute("fpl-vroutes", (if (v.isNullOrEmpty()) "" else "$v;") + pontos.joinToString(",") { it.id }) }
        return percursos.last().chave
    }
    fun apagaPercurso(chave: String) = edita { val v = vroutes().toMutableList(); v.removeAt(chave.drop(1).toInt()); raiz.setAttribute("fpl-vroutes", v.joinToString(";") { it.joinToString(",") }) }

    // ---- comboios ----
    /** Horas ao longo de um caminho: velocidade média em km/h, paragem em segundos, param = ids onde pára (null = em todas). */
    fun horas(est: List<Estacao>, partida: Double, vel: Double, espera: Double, param: Set<String>?): List<Paragem> {
        var t = partida
        return est.mapIndexed { k, e ->
            if (k > 0) t += max(30.0, floor(dist(est[k - 1], e) / vel * 120 + .5) * 30) // arredonda a 30 segundos
            when { k == 0 -> Paragem(null, e, null, t); k == est.size - 1 -> Paragem(null, e, t, null); param != null && e.id !in param -> Paragem(null, e, null, t); else -> Paragem(null, e, t, t + espera).also { t += espera } }
        }
    }

    /** Cria um serviço: um comboio, ou vários com cadência e regresso. Devolve quantos criou. */
    fun cria(o: Servico): Int {
        val nome = o.nome.trim(); if (nome == "") recusa("O comboio precisa de um número ou nome."); if (!(o.vel > 0)) recusa("A velocidade tem de ser maior do que zero."); if (o.est.size < 2) recusa("Não há caminho entre essas estações.")
        if ('1' !in o.dias) recusa("Escolhe pelo menos um dia.")
        var fim = o.fim ?: o.partida; if (o.cada > 0 && fim < o.partida) fim += DIA; val n = if (o.cada > 0) floor((fim - o.partida) / o.cada).toInt() + 1 else 1; if (n > 500) recusa("São mais de 500 comboios. Aumenta o intervalo.")
        return edita {
            for (k in 0 until n) {
                val par = horas(o.est, o.partida + k * o.cada, o.vel, o.espera, o.param); val num = if (k > 0) outroNome(nome, k * o.passo) else nome; poeComboio(num, o.dias, o.cor, par)
                if (o.volta != null) poeComboio(outroNome(num, 1), o.dias, o.cor, horas(o.est.reversed(), par.last().a!! + o.volta, o.vel, o.espera, o.param))
            }
            n * if (o.volta == null) 1 else 2
        }
    }

    /** Cópias de um comboio com as mesmas horas, a cada `cada` segundos até `fim`. */
    fun repete(c: Comboio, cada: Double, ate: Double, passo: Int = 2): Int {
        if (!(cada > 0)) recusa("O intervalo tem de ser maior do que zero."); val t = c.par[0].t1!!; val fim = if (ate < t) ate + DIA else ate; val n = floor((fim - t) / cada).toInt()
        if (n < 1) recusa("Com esse intervalo não cabe mais nenhum comboio até essa hora."); if (n > 500) recusa("São mais de 500 comboios. Aumenta o intervalo.")
        return edita { for (k in 1..n) poeComboio(outroNome(c.nome, k * passo), c.dias, c.cor, c.par.map { p -> Paragem(null, p.e, p.a?.plus(k * cada), p.d?.plus(k * cada)) }, c.nota); n }
    }

    private fun poeComboio(nome: String, dias: String, cor: String?, par: List<Paragem>, nota: String = "") {
        val id = comboios.fold(proximoId) { m, c -> max(m, (numero(c.id)?.toInt() ?: 0) + 1) }; proximoId = id + 1; val desce = linear && par.first().e.i < par.last().e.i
        val x = novo(if (linear) if (desce) "ti" else "ta" else "tr", xComboios, listOf("name" to nome, "fpl-tfz" to "", "fpl-mbr" to "", "fpl-last" to "", "cm" to nota, "d" to dias, "id" to id.toString())); if (cor != null) x.setAttribute("cl", cor)
        if (linear) for (e in estacoes) { val p = par.find { it.e === e }; novo("t", x, listOf("a" to horaFicheiro(p?.a), "d" to horaFicheiro(p?.d))) }
        else for (p in par) novo("t", x, listOf("fpl-id" to p.e.id, "a" to horaFicheiro(p.a), "d" to horaFicheiro(p.d)))
    }

    fun mudaComboio(c: Comboio, nome: String? = null, dias: String? = null, cor: String? = null, nota: String? = null) {
        if (nome != null && nome.isBlank()) recusa("O comboio precisa de um número ou nome."); if (dias != null && '1' !in dias) recusa("Escolhe pelo menos um dia.")
        edita { if (nome != null) c.x.setAttribute("name", nome.trim()); if (dias != null) c.x.setAttribute("d", dias); if (cor != null) c.x.setAttribute("cl", cor); if (nota != null) c.x.setAttribute("cm", nota) }
    }
    fun apagaComboio(c: Comboio) = edita { tira(c) }
    private fun escreveHoras(p: Paragem) { p.x!!.setAttribute("a", horaFicheiro(p.a)); p.x.setAttribute("d", horaFicheiro(p.d)) }

    /** Desloca o comboio a partir da paragem k; com soPartida, a chegada a k fica como está. */
    fun desloca(c: Comboio, seg: Double, k: Int = 0, soPartida: Boolean = false) {
        val p = c.par[k]; val pa = p.a; val pd = p.d; if (soPartida && pa != null && pd != null && pd + seg < pa) recusa("Não pode partir de ${p.e.nome} antes de chegar.")
        if (!soPartida && k > 0 && c.par[k - 1].t1!! > p.t0!! + seg) recusa("Não pode chegar a ${p.e.nome} antes de partir de ${c.par[k - 1].e.nome}.")
        edita { for (q in c.par.drop(k)) { if (!(q === p && soPartida)) q.a = q.a?.plus(seg); q.d = q.d?.plus(seg); escreveHoras(q) } }
    }

    /** Muda uma hora ('a' ou 'd'; null apaga-a); com `segue`, as seguintes andam o mesmo tempo. */
    fun mudaHora(c: Comboio, k: Int, campo: Char, nova: Double?, segue: Boolean) {
        fun le(p: Paragem, f: Char) = if (f == 'a') p.a else p.d
        fun poe(p: Paragem, f: Char, v: Double?) { if (f == 'a') p.a = v else p.d = v }
        val p = c.par[k]; val antiga = le(p, campo); val ordem = c.par.flatMapIndexed { i, q -> listOf('a', 'd').filter { f -> le(q, f) != null || (q === p && f == campo) }.map { i to it } }; val n = ordem.indexOf(k to campo)
        fun h(j: Int) = ordem.getOrNull(j)?.let { le(c.par[it.first], it.second) }
        val antes = h(n - 1); val depois = h(n + 1)
        if (nova == null) { if (antiga == null) return; if (ordem.count { it.first == k } == 1 && (k == 0 || k == c.par.size - 1)) recusa("A primeira e a última estação precisam de hora."); edita { poe(p, campo, null); escreveHoras(p) }; return }
        val ref = antiga ?: antes ?: depois ?: nova; val hora = nova + DIA * Math.round((ref - nova) / DIA); if (hora == antiga) return; val seg = if (antiga == null) 0.0 else hora - antiga
        if (antes != null && hora < antes) recusa("Tem de ser às ${fmtHora(antes)} ou depois.")
        if (!(segue && seg != 0.0) && depois != null && hora > depois) recusa("Tem de ser às ${fmtHora(depois)} ou antes. Para atrasar o resto da viagem, liga «Mover as seguintes».")
        edita { poe(p, campo, hora); if (segue) for ((i, f) in ordem.drop(n + 1)) poe(c.par[i], f, le(c.par[i], f)!! + seg); for (q in c.par.drop(k)) escreveHoras(q) }
    }

    /** Pedaços do comboio que cabem num percurso. */
    fun trajetos(c: Comboio, p: Percurso): List<List<NoPercurso>> {
        val r = ArrayList<ArrayList<NoPercurso>>(); var ult: Int? = null
        for (q in c.par) { val i = p.pos[q.e.id]; if (i == null) { ult = null; continue }; val u = ult; if (u == null || abs(u - i) != 1) r.add(ArrayList()); r.last().add(NoPercurso(i, q.t0!!, q.t1!!, q)); ult = i }
        return r.filter { it.size > 1 }
    }
    fun sentido(c: Comboio, p: Percurso): Int { val t = trajetos(c, p); return if (t.isEmpty()) 0 else (t[0].last().i - t[0][0].i).sign }

    /** Onde vai o comboio ao segundo t, ou null. */
    fun onde(c: Comboio, t: Double): Sitio? {
        for (s in listOf(t, t + DIA)) for (k in c.par.indices) {
            val p = c.par[k]; if (s >= p.t0!! && s <= p.t1!!) return Sitio(p.e, p.e, 0.0)
            val q = c.par.getOrNull(k + 1) ?: continue; if (s > p.t1!! && s < q.t0!!) return Sitio(p.e, q.e, (s - p.t1!!) / (q.t0!! - p.t1!!))
        }
        return null
    }

    // ---- conflitos ----
    val conflitos: List<Conflito> get() = conf ?: achaConflitos(comboios).also { conf = it }

    /** Saídas para dois comboios em conflito: um deles espera até o outro passar. Frente a frente, espera na última estação com desvio. */
    fun solucoes(f: Conflito): List<Solucao> {
        if (f.tipo == "vias") return emptyList()
        return listOf(f.x to f.y, f.y to f.x).mapNotNull { (fica, passa) ->
            val c = fica.c; val pr = c.par[fica.k + 1]; var k = fica.k; var q = passa.c.par[passa.k + 1]
            if (f.tipo == "frente") { var i = k; while (i >= 0 && c.par[i].e.vias == 1) i--; val la = if (i < 0) null else passa.c.par.drop(passa.k + 1).find { it.e === c.par[i].e }; if (la != null) { k = i; q = la } }
            val p = c.par[k]
            val falta = if (f.tipo == "frente") q.t0!! - fica.dia + passa.dia - p.t1!! else max(passa.c.par[passa.k].t1!! + passa.dia - fica.dia + 120 - p.t1!!, q.t0!! + passa.dia - fica.dia + 120 - pr.t0!!)
            val seg = kotlin.math.ceil(falta / 30) * 30; if (seg <= 0) return@mapNotNull null
            val par = c.par.mapIndexed { i, o -> Paragem(o.x, o.e, o.a, o.d).apply { t0 = if (i > k) o.t0!! + seg else o.t0; t1 = if (i >= k) o.t1!! + seg else o.t1 } }
            Solucao(c, k, seg, passa.c, achaConflitos(comboios.map { if (it === c) Comboio(c.x, c.i, c.id, c.nome, c.dias, c.cor, c.nota, par) else it }).size)
        }.sortedWith(compareBy({ it.sobram }, { it.seg }))
    }
    fun resolve(s: Solucao) = edita {
        val p = s.c.par[s.k]; if (s.k > 0 && p.a == null) p.a = p.t0; p.d = p.t1 // se só passava, agora pára
        s.c.par.drop(s.k).forEachIndexed { i, q -> if (i > 0) q.a = q.a?.plus(s.seg); q.d = q.d?.plus(s.seg); escreveHoras(q) }
    }

    /** Dois comboios que não cabem ao mesmo tempo: "frente" (via única), "alcanca" (um apanha o outro) ou "vias" (estação cheia). */
    private fun achaConflitos(lista: List<Comboio>): List<Conflito> {
        val troco = LinkedHashMap<String, ArrayList<Ocupa>>(); val estacao = LinkedHashMap<Estacao, ArrayList<Ocupa>>(); val r = ArrayList<Conflito>()
        fun comum(a: Comboio, b: Comboio) = (0 until 7).any { a.dias[it] == '1' && b.dias[it] == '1' }
        for (c in lista) for (k in c.par.indices) {
            val p = c.par[k]; val q = c.par.getOrNull(k + 1)
            for (dia in if (c.par.last().t1!! >= DIA) listOf(0.0, -DIA) else listOf(0.0)) { // depois da meia-noite conta também no início do dia
                val t = if (q != null) trocos["${p.e.id}|${q.e.id}"] else null
                if (q != null && t != null && q.t0!! + dia > 0 && p.t1!! + dia < DIA) troco.getOrPut(if (t.sentido > 0) "${p.e.id}|${q.e.id}" else "${q.e.id}|${p.e.id}") { ArrayList() }.add(Ocupa(c, k, t, dia, p.t1!! + dia, q.t0!! + dia))
                if (p.e.vias != null && p.t1!! + dia >= 0 && p.t0!! + dia < DIA) estacao.getOrPut(p.e) { ArrayList() }.add(Ocupa(c, k, null, dia, p.t0!! + dia, p.t1!! + dia))
            }
        }
        val ordem = compareBy<Ocupa>({ it.de }, { it.c.i })
        for (l in troco.values) {
            l.sortWith(ordem)
            for (i in l.indices) {
                val x = l[i]; var j = i + 1
                while (j < l.size && l[j].de <= x.a) {
                    val y = l[j++]; if (x.c.i == y.c.i || !comum(x.c, y.c)) continue
                    val e0 = x.c.par[if (x.t!!.sentido > 0) x.k else x.k + 1].e; val e1 = x.c.par[if (x.t.sentido > 0) x.k + 1 else x.k].e
                    if (x.t.sentido == y.t!!.sentido) { if (x.a > x.de && (y.a <= x.a || y.de == x.de)) r.add(Conflito("alcanca", x, y, e0, e1, y.de, min(x.a, y.a))) }
                    else if (x.t.vias < 2 && !(y.de == x.a && x.c.par[x.k + 1].e.vias != 1)) r.add(Conflito("frente", x, y, e0, e1, y.de, min(x.a, y.a)))
                }
            }
        }
        for ((e, l) in estacao) {
            l.sortWith(ordem)
            l.forEachIndexed { i, x -> // conta quem está na estação quando x chega
                val ca = l.subList(0, i).filter { y -> (y.a > x.de || (y.a == x.de && y.de == y.a)) && y.c.i != x.c.i && comum(x.c, y.c) }
                if (ca.size >= e.vias!!) r.add(Conflito("vias", x, ca.last(), e, e, x.de, min(x.a, ca.last().a)))
            }
        }
        return r.sortedWith(compareBy({ it.de }, { it.x.c.i }, { it.y.c.i }))
    }
}

fun tituloConflito(f: Conflito) = when (f.tipo) { "vias" -> "Falta uma via em ${f.e0.nome}"; "frente" -> "${f.x.c.nome} e ${f.y.c.nome} frente a frente"; else -> "${f.y.c.nome} apanha o ${f.x.c.nome}" }
fun textoConflito(f: Conflito) = when (f.tipo) {
    "vias" -> "${f.x.c.nome} e ${f.y.c.nome} estão lá ao mesmo tempo às ${fmtHora(f.de)}, e só há ${f.e0.vias} ${if (f.e0.vias == 1) "via" else "vias"}."
    "frente" -> "Na via única entre ${f.e0.nome} e ${f.e1.nome}, das ${fmtHora(f.de)} às ${fmtHora(f.a)}."
    else -> "Entre ${f.e0.nome} e ${f.e1.nome}, por volta das ${fmtHora(f.de)}."
}
