package pt.marcha

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.DocumentsContract
import android.provider.DocumentsContract.Document
import android.util.Base64
import java.io.FileNotFoundException
import org.json.JSONArray
import org.json.JSONObject

/**
 * A pasta do Marcha, escolhida pela pessoa: Projetos/<nome>/<nome>.fpl com as Cópias ao lado, e Extensões, como no computador.
 * O Android só deixa mexer dentro dela. Os caminhos são relativos, com «/».
 */
class Pasta(private val c: Context) {
    private class Filho(val id: String, val nome: String, val pasta: Boolean, val t: Long, val tam: Long)

    private val notas = c.getSharedPreferences("pasta", Context.MODE_PRIVATE)
    private val ids = HashMap<String, String>() // caminho de uma pasta → número dela, para não a procurar outra vez
    private val raiz: Uri? get() = notas.getString("uri", null)?.let(Uri::parse)?.takeIf { u -> c.contentResolver.persistedUriPermissions.any { it.uri == u && it.isWritePermission } }

    /** O que se mostra à pessoa, por exemplo «Documents/Marcha». Vazio se ainda não escolheu, ou se tirou a autorização. */
    val nome: String get() = raiz?.let { DocumentsContract.getTreeDocumentId(it).substringAfter(':') + if (dentro.isEmpty()) "" else "/$dentro" } ?: ""
    /** Quem escolhe «Documentos» fica com uma pasta Marcha lá dentro. */
    private val dentro: String get() = notas.getString("dentro", "") ?: ""

    fun pede(): Intent = Intent(Intent.ACTION_OPEN_DOCUMENT_TREE)
        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION)
        .putExtra(DocumentsContract.EXTRA_INITIAL_URI, DocumentsContract.buildDocumentUri("com.android.externalstorage.documents", "primary:Documents"))

    @Synchronized fun escolhe(uri: Uri) {
        c.contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
        val chama = DocumentsContract.getTreeDocumentId(uri).substringAfter(':').trimEnd('/').substringAfterLast('/')
        notas.edit().putString("uri", uri.toString()).putString("dentro", if (chama == "Marcha") "" else "Marcha").apply()
        ids.clear()
    }

    /** acao: lista, le, escreve ou apaga. */
    @Synchronized fun faz(acao: String, caminho: String, base64: String): JSONObject {
        val r = raiz ?: throw FileNotFoundException("Escolhe primeiro a pasta do Marcha.")
        val p = (if (dentro.isEmpty()) emptyList() else listOf(dentro)) + caminho.split('/').filter { it.isNotEmpty() }
        require(p.none { it == ".." || it == "." }) { "Caminho inválido." }
        if (acao == "lista") {
            val id = pasta(r, p, false) ?: return JSONObject().put("l", JSONArray())
            return JSONObject().put("l", JSONArray(filhos(r, id).map { JSONObject().put("n", it.nome).put("d", it.pasta).put("t", it.t).put("b", it.tam) }))
        }
        val ultima = p.last()
        val em = pasta(r, p.dropLast(1), acao == "escreve") ?: throw FileNotFoundException("O ficheiro já não está lá.")
        val f = filhos(r, em).firstOrNull { it.nome == ultima && !it.pasta }
        val doc = f?.let { DocumentsContract.buildDocumentUriUsingTree(r, it.id) }
        return when (acao) {
            "le" -> JSONObject().put("nome", ultima).put("t", f?.t ?: 0L).put("texto", Base64.encodeToString((doc?.let { c.contentResolver.openInputStream(it) } ?: throw FileNotFoundException("O ficheiro já não está lá.")).use { it.readBytes() }, Base64.NO_WRAP))
            "escreve" -> {
                val alvo = doc ?: DocumentsContract.createDocument(c.contentResolver, DocumentsContract.buildDocumentUriUsingTree(r, em), "application/octet-stream", ultima) ?: throw FileNotFoundException("Não consegui criar $ultima.")
                (c.contentResolver.openOutputStream(alvo, "wt") ?: throw FileNotFoundException(ultima)).use { it.write(Base64.decode(base64, Base64.DEFAULT)) }
                JSONObject().put("ok", true)
            }
            "apaga" -> JSONObject().put("ok", doc != null && DocumentsContract.deleteDocument(c.contentResolver, doc))
            else -> throw IllegalArgumentException(acao)
        }
    }

    private fun pasta(r: Uri, p: List<String>, cria: Boolean): String? {
        var id = DocumentsContract.getTreeDocumentId(r)
        p.forEachIndexed { i, nome ->
            val k = p.take(i + 1).joinToString("/")
            id = ids[k] ?: filhos(r, id).firstOrNull { it.nome == nome && it.pasta }?.id
                ?: if (cria) DocumentsContract.getDocumentId(DocumentsContract.createDocument(c.contentResolver, DocumentsContract.buildDocumentUriUsingTree(r, id), Document.MIME_TYPE_DIR, nome) ?: throw FileNotFoundException(nome)) else return null
            ids[k] = id
        }
        return id
    }

    private fun filhos(r: Uri, id: String): List<Filho> {
        val l = ArrayList<Filho>()
        val col = arrayOf(Document.COLUMN_DOCUMENT_ID, Document.COLUMN_DISPLAY_NAME, Document.COLUMN_MIME_TYPE, Document.COLUMN_LAST_MODIFIED, Document.COLUMN_SIZE)
        try {
            c.contentResolver.query(DocumentsContract.buildChildDocumentsUriUsingTree(r, id), col, null, null, null)?.use {
                while (it.moveToNext()) l.add(Filho(it.getString(0), it.getString(1) ?: "", it.getString(2) == Document.MIME_TYPE_DIR, if (it.isNull(3)) 0 else it.getLong(3), if (it.isNull(4)) -1 else it.getLong(4)))
            }
        } catch (e: IllegalArgumentException) { ids.clear(); throw FileNotFoundException("A pasta mudou de sítio. Tenta outra vez.") } // apagada ou mudada por fora
        return l
    }
}
