package pt.marcha

import java.io.File

// Corre testes/passos.json no motor em Kotlin e compara com testes/esperado.txt, escrito pelo motor do site.
fun resumoProjeto(P: Projeto): String {
    fun n(v: Double?) = if (v == null) "-" else num(v)
    val l = ArrayList<String>()
    for (e in P.estacoes) l.add("E ${e.id} ${e.nome} ${e.linhas.joinToString(",") { "$it:${n(e.km[it])}" }} ${e.pos.joinToString(";") { n(it) }} ${e.vias ?: "-"}")
    for (k in P.linhas) l.add("L ${k.id} ${k.est.joinToString(" ") { it.id }} vias ${(1 until k.est.size).joinToString("") { P.trocos["${k.est[it - 1].id}|${k.est[it].id}"]!!.vias.toString() }}")
    for (p in P.percursos) l.add("P ${p.chave} ${p.est.joinToString(" ") { it.id }} ${n(p.km.last())}")
    for (c in P.comboios) l.add("C ${c.nome} ${c.dias} ${c.cor ?: "-"} ${c.nota} ${c.par.joinToString(" ") { "${it.e.id}/${n(it.a)}/${n(it.d)}/${n(it.t0)}/${n(it.t1)}" }}")
    for (f in P.conflitos) l.add("X ${f.tipo} ${f.x.c.nome} ${f.y.c.nome} ${f.e0.id} ${f.e1.id} ${n(f.de)} ${n(f.a)} | ${tituloConflito(f)} | ${P.solucoes(f).joinToString(", ") { "${it.c.nome} ${it.k} ${n(it.seg)} ${it.sobram}" }}")
    return l.joinToString("\n")
}

/** Leitor de JSON só para este teste: listas, objetos, textos, números, true/false/null. */
class Json(private val t: String) {
    private var i = 0
    fun le(): Any? {
        while (t[i].isWhitespace() || t[i] == ',' || t[i] == ':') i++
        return when (t[i]) {
            '[' -> { i++; val l = ArrayList<Any?>(); while (salta() != ']') l.add(le()); i++; l }
            '{' -> { i++; val m = LinkedHashMap<String, Any?>(); while (salta() != '}') { val k = le() as String; m[k] = le() }; i++; m }
            '"' -> { val f = t.indexOf('"', i + 1); t.substring(i + 1, f).also { i = f + 1 } }
            else -> { val de = i; while (i < t.length && t[i] !in ",]}\n ") i++; when (val s = t.substring(de, i)) { "null" -> null; "true" -> true; "false" -> false; else -> s.toDouble() } }
        }
    }
    private fun salta(): Char { while (t[i].isWhitespace() || t[i] == ',') i++; return t[i] }
}

@Suppress("UNCHECKED_CAST")
fun correPassos(passos: List<List<Any?>>): Pair<String, Projeto> {
    var P = Projeto.novo("t"); val l = ArrayList<String>()
    fun E(n: Any?) = P.estacoes.first { it.nome == n }
    fun C(n: Any?) = P.comboios.first { it.nome == n }
    fun d(v: Any?) = v as Double
    fun i(v: Any?) = (v as Double).toInt()
    for (p in passos) {
        val op = p[0] as String; val a = p.drop(1)
        try {
            when (op) {
                "novo" -> P = Projeto.novo("t")
                "acrescenta" -> P.acrescenta(a[0]?.let(::E), (a[1] as List<List<Any?>>).map { Item(it[0] as String, d(it[1]), i(it[2])) })
                "intercala" -> P.intercala(a[0] as String, a[1] as String, d(a[2]), i(a[3]))
                "estacao" -> P.mudaEstacao(E(a[0]), a[1] as String, i(a[2]))
                "km" -> P.mudaKm(E(a[0]), a[1] as String, d(a[2]))
                "troco" -> P.mudaTroco(a[0] as String, a[1]?.let(::i), i(a[2]))
                "cria" -> { val o = a[0] as Map<String, Any?>; P.cria(Servico(o["nome"] as String, o["dias"] as String, o["cor"] as String, P.caminho((o["pontos"] as List<Any?>).map(::E)) ?: emptyList(), d(o["partida"]), d(o["vel"]), d(o["espera"]), (o["param"] as List<Any?>?)?.map { E(it).id }?.toSet(), (o["cada"] ?: 0.0) as Double, o["fim"] as Double?, i(o["passo"] ?: 2.0), o["volta"] as Double?)) }
                "repete" -> P.repete(C(a[0]), d(a[1]), d(a[2]), i(a[3]))
                "desloca" -> P.desloca(C(a[0]), d(a[1]), i(a[2]), a[3] as Boolean)
                "hora" -> P.mudaHora(C(a[0]), i(a[1]), (a[2] as String)[0], a[3] as Double?, a[4] as Boolean)
                "percurso" -> P.novoPercurso((a[0] as List<Any?>).map(::E))
                "resolve" -> P.resolve(P.solucoes(P.conflitos[i(a[0])])[i(a[1])])
                "comboio" -> P.mudaComboio(C(a[0]), a[1] as String, a[2] as String, a[3] as String, a[4] as String)
                "apagaEstacao" -> P.apagaEstacao(E(a[0]))
                "apagaComboio" -> P.apagaComboio(C(a[0]))
                "apagaLinha" -> P.apagaLinha(P.linhas.first { it.id == a[0] })
                "posicao" -> P.mudaPosicao(E(a[0]), d(a[1]), d(a[2]))
                "desfaz" -> P.anula()
                "refaz" -> P.refazer()
                "guardaEAbre" -> P = Projeto(P.texto, "t")
                else -> error(op)
            }
            l.add("## $op")
        } catch (e: Recusa) { l.add("## $op: ${e.message}") }
        l.add(resumoProjeto(P))
    }
    return l.joinToString("\n") to P
}

@Suppress("UNCHECKED_CAST")
fun comparaComOSite(testes: File): Projeto {
    val (feito, P) = correPassos(Json(File(testes, "passos.json").readText()).le() as List<List<Any?>>)
    val a = feito.lines(); val b = File(testes, "esperado.txt").readText().lines()
    for (i in 0 until maxOf(a.size, b.size)) check(a.getOrNull(i) == b.getOrNull(i)) { "Linha ${i + 1}:\n  Kotlin: ${a.getOrNull(i)}\n  site:   ${b.getOrNull(i)}" }
    return P
}
