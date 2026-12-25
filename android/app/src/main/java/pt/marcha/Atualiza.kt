package pt.marcha

import android.annotation.SuppressLint
import android.app.Activity
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageInstaller
import android.net.Uri
import android.os.Build
import android.provider.Settings
import java.io.File
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest

/**
 * Versão nova: descarrega o .apk das versões do projeto no GitHub, confirma que chegou inteiro e entrega-o ao instalador do Android.
 * O Android só aceita se o .apk estiver assinado com a mesma chave do que está instalado.
 * `diz` recebe (estado, texto): baixa, instala, permissao ou erro.
 */
class Atualiza(private val a: Activity, private val diz: (String, String) -> Unit) {
    private var aOuvir: BroadcastReceiver? = null

    fun comeca(url: String, sha: String) {
        if (!ENDERECO.matches(url) || !Regex("[0-9a-f]{64}").matches(sha)) return diz("erro", "O endereço da versão nova não é o do Marcha.")
        if (!a.packageManager.canRequestPackageInstalls()) {
            diz("permissao", "")
            return a.startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + a.packageName)))
        }
        Thread {
            val f = File(a.cacheDir, "versao-nova.apk")
            try {
                descarrega(url, sha, f)
                a.runOnUiThread { diz("instala", "") }
                instala(f)
            } catch (e: Exception) {
                a.runOnUiThread { diz("erro", if (e is IOException) "Não consegui descarregar: " + (e.message ?: "sem internet") else e.message ?: "Não consegui instalar.") }
            } finally { f.delete() }
        }.start()
    }

    private fun descarrega(url: String, sha: String, f: File) {
        val c = URL(url).openConnection() as HttpURLConnection // segue sozinho para o servidor de ficheiros do GitHub, sempre em https
        c.connectTimeout = 15000
        c.readTimeout = 30000
        try {
            if (c.responseCode != 200) throw IOException("o GitHub respondeu ${c.responseCode}")
            val conta = MessageDigest.getInstance("SHA-256")
            val total = c.contentLength.toLong()
            var n = 0L
            var dito = -1L
            c.inputStream.use { de ->
                f.outputStream().use { para ->
                    val b = ByteArray(65536)
                    while (true) {
                        val k = de.read(b)
                        if (k < 0) break
                        para.write(b, 0, k)
                        conta.update(b, 0, k)
                        n += k
                        val x = if (total > 0) n * 100 / total else 0
                        if (x > dito) { dito = x; a.runOnUiThread { diz("baixa", x.toString()) } }
                    }
                }
            }
            if (conta.digest().joinToString("") { "%02x".format(it) } != sha) throw IOException("o ficheiro chegou estragado")
        } finally { c.disconnect() }
    }

    private fun instala(f: File) {
        val i = a.packageManager.packageInstaller
        val p = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL)
        p.setAppPackageName(a.packageName)
        val id = i.createSession(p)
        i.openSession(id).use { s ->
            s.openWrite("marcha.apk", 0, f.length()).use { para -> f.inputStream().use { it.copyTo(para) }; s.fsync(para) }
            a.runOnUiThread { ouve() }
            // o Android responde por aqui: pede a confirmação da pessoa ou diz porque não instalou
            val volta = Intent(ACAO).setPackage(a.packageName)
            s.commit(PendingIntent.getBroadcast(a, id, volta, PendingIntent.FLAG_UPDATE_CURRENT or if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0).intentSender)
        }
    }

    @SuppressLint("UnspecifiedRegisterReceiverFlag")
    private fun ouve() {
        larga()
        val r = object : BroadcastReceiver() {
            override fun onReceive(c: Context, i: Intent) {
                when (val e = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)) {
                    PackageInstaller.STATUS_PENDING_USER_ACTION -> {
                        val pede = if (Build.VERSION.SDK_INT >= 33) i.getParcelableExtra(Intent.EXTRA_INTENT, Intent::class.java) else @Suppress("DEPRECATION") i.getParcelableExtra<Intent>(Intent.EXTRA_INTENT)
                        if (pede != null) a.startActivity(pede)
                    }
                    PackageInstaller.STATUS_SUCCESS -> larga() // aqui o Android já fechou a versão antiga
                    else -> {
                        larga()
                        diz("erro", when (e) {
                            PackageInstaller.STATUS_FAILURE_ABORTED -> "A instalação foi cancelada."
                            PackageInstaller.STATUS_FAILURE_CONFLICT, PackageInstaller.STATUS_FAILURE_INCOMPATIBLE -> "O Android não aceitou: a versão nova está assinada com outra chave. Guarda os teus projetos, desinstala esta e instala a nova."
                            PackageInstaller.STATUS_FAILURE_STORAGE -> "Não há espaço no telemóvel."
                            else -> i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE) ?: "O Android não conseguiu instalar."
                        })
                    }
                }
            }
        }
        if (Build.VERSION.SDK_INT >= 33) a.registerReceiver(r, IntentFilter(ACAO), Context.RECEIVER_NOT_EXPORTED) else a.registerReceiver(r, IntentFilter(ACAO))
        aOuvir = r
    }

    fun larga() { aOuvir?.let { a.unregisterReceiver(it) }; aOuvir = null }

    private companion object {
        const val ACAO = "pt.marcha.INSTALADO"
        val ENDERECO = Regex("https://github\\.com/jojoferr666/Marcha/releases/download/v[\\w.-]+/[\\w.-]+\\.apk")
    }
}
