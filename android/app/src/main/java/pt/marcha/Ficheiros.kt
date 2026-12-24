package pt.marcha

import android.content.ContentProvider
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.database.Cursor
import android.database.MatrixCursor
import android.net.Uri
import android.os.ParcelFileDescriptor
import android.provider.OpenableColumns
import java.io.File
import java.io.FileNotFoundException

/** Os projetos guardados no telemóvel: um .fpl por projeto, na pasta privada da aplicação. */
class Ficheiros(private val c: Context) {
    private val pasta = File(c.filesDir, "projetos").apply { mkdirs() }
    private fun limpo(n: String) = n.replace(Regex("""[\\/:*?"<>|\u0000-\u001f]"""), "-").trim().trim('.').take(80).ifEmpty { "Projeto" }
    fun lista(): List<String> = (pasta.listFiles { f -> f.name.endsWith(".fpl") } ?: emptyArray()).sortedByDescending { it.lastModified() }.map { it.name.removeSuffix(".fpl") }
    fun ficheiro(nome: String) = File(pasta, "$nome.fpl")
    fun livre(nome: String): String { val n = limpo(nome); if (!ficheiro(n).exists()) return n; var k = 2; while (ficheiro("$n $k").exists()) k++; return "$n $k" }
    fun le(nome: String) = Projeto(Projeto.decifra(ficheiro(nome).readBytes()), nome)
    /** Escreve ao lado e só depois troca, para nunca ficar um ficheiro a meio. */
    fun guarda(nome: String, texto: String) { val novo = File(pasta, "$nome.novo"); novo.writeText(texto); if (!novo.renameTo(ficheiro(nome))) { ficheiro(nome).writeText(texto); novo.delete() } }
    fun apaga(nome: String) { ficheiro(nome).delete() }
    fun muda(de: String, para: String): String { val n = limpo(para); if (n == de) return de; val l = livre(n); ficheiro(de).renameTo(ficheiro(l)); return l }

    /** Nome e bytes de um ficheiro escolhido noutra aplicação. */
    fun recebe(uri: Uri): Pair<String, ByteArray> {
        val nome = if (uri.scheme == "content") c.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { if (it.moveToFirst()) it.getString(0) else null } else uri.lastPathSegment
        val b = c.contentResolver.openInputStream(uri)?.use { it.readBytes() } ?: throw FileNotFoundException()
        return (nome ?: "Projeto").replace(Regex("""\.[^.]*$"""), "") to b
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
