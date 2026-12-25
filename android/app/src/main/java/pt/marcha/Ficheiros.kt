package pt.marcha

import android.content.ContentProvider
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.database.Cursor
import android.database.MatrixCursor
import android.net.Uri
import android.os.ParcelFileDescriptor
import android.provider.DocumentsContract
import android.provider.OpenableColumns
import android.util.Base64
import java.io.File
import java.io.FileNotFoundException
import org.json.JSONObject

/** Os ficheiros que entram e saem da aplicação. Os projetos em que se trabalha estão guardados pela página do editor. */
class Ficheiros(private val c: Context) {
    // a versão 1 guardava um .fpl por projeto nesta pasta
    private val pasta = File(c.filesDir, "projetos")
    fun antigos(): List<Triple<String, String, Long>> = (pasta.listFiles { f -> f.name.endsWith(".fpl") } ?: emptyArray()).mapNotNull { f -> try { Triple(f.name.removeSuffix(".fpl"), f.readText(), f.lastModified()) } catch (_: Exception) { null } }
    /** Muda o nome à pasta em vez de apagar os projetos. */
    fun arrumaAntigos() { pasta.renameTo(File(c.filesDir, "projetos-versao-1")) }

    /** Nome e bytes de um ficheiro escolhido noutra aplicação. */
    fun recebe(uri: Uri): Pair<String, ByteArray> {
        val nome = if (uri.scheme == "content") c.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { if (it.moveToFirst()) it.getString(0) else null } else uri.lastPathSegment
        val b = c.contentResolver.openInputStream(uri)?.use { it.readBytes() } ?: throw FileNotFoundException()
        return (nome ?: "Projeto.fpl") to b
    }
    // ---- ficheiro ligado ----
    private fun data(uri: Uri): Long = c.contentResolver.query(uri, arrayOf(DocumentsContract.Document.COLUMN_LAST_MODIFIED), null, null, null)?.use { if (it.moveToFirst() && !it.isNull(0)) it.getLong(0) else null } ?: 0L
    /** O ficheiro e a data dele; sem texto se não mudou desde `visto`. Sem data (alguns sítios não a dão), lê sempre. */
    fun leLigado(uri: Uri, visto: Long): JSONObject {
        val t = data(uri)
        if (visto != 0L && t != 0L && t == visto) return JSONObject()
        val (nome, b) = recebe(uri)
        return JSONObject().put("nome", nome).put("uri", uri.toString()).put("t", t).put("texto", Base64.encodeToString(b, Base64.NO_WRAP))
    }
    fun escreveLigado(uri: Uri, b: ByteArray): JSONObject {
        (c.contentResolver.openOutputStream(uri, "wt") ?: throw FileNotFoundException()).use { it.write(b) }
        return JSONObject().put("t", data(uri))
    }
    /** Pedido de partilha com o .fpl em anexo: Drive, WhatsApp, e-mail… */
    fun partilha(nome: String, texto: String): Intent {
        val p = File(c.cacheDir, "partilha").apply { mkdirs(); listFiles()?.forEach { it.delete() } }; File(p, "$nome.fpl").writeText(texto); val uri = Uri.Builder().scheme("content").authority(c.packageName + ".partilha").appendPath("$nome.fpl").build()
        val i = Intent(Intent.ACTION_SEND).setType("application/octet-stream").putExtra(Intent.EXTRA_STREAM, uri).putExtra(Intent.EXTRA_SUBJECT, nome).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); i.clipData = android.content.ClipData.newRawUri(nome, uri); return Intent.createChooser(i, "Partilhar $nome")
    }
}

/** Deixa a aplicação que recebe a partilha ler esse ficheiro, e só esse. */
class Partilha : ContentProvider() {
    private fun f(uri: Uri): File { val n = uri.lastPathSegment ?: ""; val p = File(context!!.cacheDir, "partilha"); val f = File(p, n); if (f.canonicalFile.parentFile != p.canonicalFile || !f.exists()) throw FileNotFoundException(n); return f }
    override fun onCreate() = true
    override fun getType(uri: Uri) = "application/octet-stream"
    override fun openFile(uri: Uri, mode: String): ParcelFileDescriptor = ParcelFileDescriptor.open(f(uri), ParcelFileDescriptor.MODE_READ_ONLY)
    override fun query(uri: Uri, colunas: Array<String>?, s: String?, a: Array<String>?, o: String?): Cursor { val x = f(uri); val c = colunas ?: arrayOf(OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE); return MatrixCursor(c, 1).apply { addRow(c.map { if (it == OpenableColumns.DISPLAY_NAME) x.name else if (it == OpenableColumns.SIZE) x.length() else null }) } }
    override fun insert(uri: Uri, v: ContentValues?): Uri? = null
    override fun delete(uri: Uri, s: String?, a: Array<String>?) = 0
    override fun update(uri: Uri, v: ContentValues?, s: String?, a: Array<String>?) = 0
}
