package pt.marcha

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.print.PrintAttributes
import android.print.PrintManager
import android.util.Base64
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.RenderProcessGoneDetail
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.widget.FrameLayout
import android.widget.TextView
import android.widget.Toast
import org.json.JSONArray
import org.json.JSONObject

/** O editor: a mesma página do site, com os ficheiros, a partilha e a impressão do Android. */
class MainActivity : Activity() {
    private lateinit var web: WebView
    private lateinit var raiz: FrameLayout
    private lateinit var ficheiros: Ficheiros
    private lateinit var pasta: Pasta
    private val fila = java.util.concurrent.Executors.newSingleThreadExecutor() // uma coisa de cada vez na pasta, pela ordem em que se pede
    private var escolha: ValueCallback<Array<Uri>>? = null
    private var porGuardar: ByteArray? = null
    private var pedidoPasta: String? = null
    private var pedidoLigado: String? = null // número do pedido da página à espera de um ficheiro para ligar
    private var pronta = false
    private var porAbrir: Uri? = null
    private var inteiro: Pair<View, WebChromeClient.CustomViewCallback>? = null
    private var impressao: WebView? = null
    private val atualiza by lazy { Atualiza(this) { estado, texto -> js("window.marchaAtualiza?.(${JSONObject.quote(estado)}, ${JSONObject.quote(texto)})") } }

    override fun onCreate(estado: Bundle?) {
        super.onCreate(estado)
        ficheiros = Ficheiros(this)
        pasta = Pasta(this)
        raiz = FrameLayout(this)
        comMargens(raiz)
        // o editor usa CSS e JavaScript de 2024; num telemóvel sem atualizações da Play Store pode não haver
        val versao = WebView.getCurrentWebViewPackage()?.versionName?.substringBefore('.')?.toIntOrNull() ?: 0
        if (versao < 123) return avisoVersao()
        web = WebView(this).prepara(object : Cliente(this) {
            override fun onRenderProcessGone(v: WebView, d: RenderProcessGoneDetail): Boolean { recreate(); return true }
        })
        web.webChromeClient = Janela()
        web.importantForAutofill = View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS // os nomes de estações de outros projetos não aparecem como sugestão
        web.addJavascriptInterface(Ponte(), "marchaAndroid")
        raiz.addView(web)
        if (estado == null) porAbrir = pedido(intent)
        abreEditor(intent.getStringExtra("exemplo"))
    }

    private fun abreEditor(exemplo: String?) = web.loadUrl(BASE + "editor/index.html" + (exemplo?.let { "?exemplo=" + Uri.encode(it) } ?: ""))

    private fun avisoVersao() {
        val m = (32 * resources.displayMetrics.density).toInt()
        val t = TextView(this)
        t.gravity = Gravity.CENTER
        t.textSize = 18f
        t.setPadding(m, m, m, m)
        t.text = "O Marcha precisa de uma versão mais recente do «Android System WebView».\n\nCarrega aqui para o atualizar na Play Store e volta a abrir o Marcha."
        t.setOnClickListener { try { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=com.google.android.webview"))) } catch (_: ActivityNotFoundException) { } }
        raiz.addView(t)
    }

    // ---- ficheiros que chegam de outras aplicações ----
    private fun pedido(i: Intent?): Uri? = when (i?.action) {
        Intent.ACTION_VIEW -> i.data
        Intent.ACTION_SEND -> if (android.os.Build.VERSION.SDK_INT >= 33) i.getParcelableExtra(Intent.EXTRA_STREAM, Uri::class.java) else @Suppress("DEPRECATION") i.getParcelableExtra(Intent.EXTRA_STREAM)
        else -> null
    }

    override fun onNewIntent(i: Intent) {
        super.onNewIntent(i)
        if (!::web.isInitialized) return
        i.getStringExtra("exemplo")?.let { pronta = false; return abreEditor(it) }
        pedido(i)?.let { porAbrir = it; if (pronta) entrega() }
    }

    private fun entrega() {
        val uri = porAbrir ?: return
        porAbrir = null
        try {
            val (nome, bytes) = ficheiros.recebe(uri)
            js("marchaRecebe(${JSONObject.quote(nome)}, '${Base64.encodeToString(bytes, Base64.NO_WRAP)}')")
        } catch (_: Exception) {
            Toast.makeText(this, "Não consegui ler esse ficheiro.", Toast.LENGTH_LONG).show()
        }
    }

    private fun responde(n: String, o: JSONObject?) = js("marchaLigado(${JSONObject.quote(n)}, ${o ?: "null"})")

    private fun js(codigo: String, fim: ValueCallback<String>? = null) = web.evaluateJavascript(codigo, fim)

    @Deprecated("A Activity não tem outra forma sem bibliotecas")
    override fun onActivityResult(pedido: Int, resultado: Int, dados: Intent?) {
        val uri = if (resultado == RESULT_OK) dados?.data else null
        when (pedido) {
            ABRIR -> { escolha?.onReceiveValue(uri?.let { arrayOf(it) }); escolha = null }
            GUARDAR -> {
                val b = porGuardar
                porGuardar = null
                val ok = uri != null && b != null && try { contentResolver.openOutputStream(uri, "wt")!!.use { it.write(b) }; true } catch (_: Exception) {
                    Toast.makeText(this, "Não consegui guardar nesse sítio.", Toast.LENGTH_LONG).show(); false
                }
                js("marchaGuardado($ok)")
            }
            PASTA -> {
                val n = pedidoPasta
                pedidoPasta = null
                if (n != null) responde(n, if (uri == null) null else try { pasta.escolhe(uri); JSONObject().put("nome", pasta.nome) } catch (e: Exception) { JSONObject().put("erro", e.message ?: "Sem autorização.") })
            }
            LIGAR -> {
                val n = pedidoLigado
                pedidoLigado = null
                if (n != null) responde(n, if (uri == null) null else try {
                    // a autorização fica para a próxima vez que a aplicação abrir
                    contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
                    ficheiros.leLigado(uri, 0)
                } catch (e: Exception) { JSONObject().put("erro", e.message ?: "Sem autorização.") })
            }
        }
    }

    // ---- botão de voltar: fecha o que estiver aberto; sem nada aberto, sai ----
    @Deprecated("Na versão 36 continua a chegar aqui porque o gesto novo está desligado no manifesto")
    override fun onBackPressed() {
        inteiro?.let { return it.second.onCustomViewHidden() }
        if (!pronta) return finish()
        js("marchaVoltar()") { if (it != "true") finish() }
    }

    override fun onDestroy() {
        atualiza.larga()
        fila.shutdown()
        if (::web.isInitialized) { raiz.removeView(web); web.destroy() }
        super.onDestroy()
    }

    /** Escolher ficheiros e o quadro em ecrã inteiro. */
    private inner class Janela : WebChromeClient() {
        override fun onShowFileChooser(v: WebView, r: ValueCallback<Array<Uri>>, p: FileChooserParams): Boolean {
            escolha?.onReceiveValue(null)
            escolha = r
            val imagem = p.acceptTypes.any { it.startsWith("image/") } // os .fpl não têm tipo próprio: mostra-se tudo
            try {
                @Suppress("DEPRECATION")
                startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(if (imagem) "image/*" else "*/*"), ABRIR)
            } catch (_: ActivityNotFoundException) { escolha = null; r.onReceiveValue(null) }
            return true
        }

        override fun onShowCustomView(v: View, fim: CustomViewCallback) {
            inteiro = v to fim
            raiz.addView(v)
            web.visibility = View.GONE
            window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }

        override fun onHideCustomView() {
            inteiro?.let { raiz.removeView(it.first) }
            inteiro = null
            web.visibility = View.VISIBLE
            window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }
    }

    /** O que a página pode pedir ao Android. Estas funções correm noutra linha de execução. */
    private inner class Ponte {
        @JavascriptInterface fun pronto() = runOnUiThread { pronta = true; entrega() }

        @JavascriptInterface fun guarda(nome: String, tipo: String, base64: String) = runOnUiThread {
            porGuardar = Base64.decode(base64, Base64.DEFAULT)
            val i = Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(tipo.substringBefore(';').ifEmpty { "application/octet-stream" }).putExtra(Intent.EXTRA_TITLE, nome)
            try { @Suppress("DEPRECATION") startActivityForResult(i, GUARDAR) } catch (_: ActivityNotFoundException) { porGuardar = null; js("marchaGuardado(false)") }
        }

        // ---- ficheiro ligado (Google Drive, OneDrive, pasta do telemóvel) ----
        /** Com `novo` vazio escolhe-se um ficheiro que já existe; senão cria-se um com esse nome. */
        @JavascriptInterface fun ligaFicheiro(pedido: String, novo: String) = runOnUiThread {
            pedidoLigado = pedido
            val i = Intent(if (novo.isEmpty()) Intent.ACTION_OPEN_DOCUMENT else Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(if (novo.isEmpty()) "*/*" else "application/octet-stream")
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION)
            if (novo.isNotEmpty()) i.putExtra(Intent.EXTRA_TITLE, novo)
            try { @Suppress("DEPRECATION") startActivityForResult(i, LIGAR) } catch (_: ActivityNotFoundException) { pedidoLigado = null; responde(pedido, null) }
        }

        @JavascriptInterface fun leLigado(pedido: String, uri: String, visto: String) = Thread {
            val r = try { ficheiros.leLigado(Uri.parse(uri), visto.toDoubleOrNull()?.toLong() ?: 0) } catch (e: Exception) { JSONObject().put("erro", e.message ?: "O ficheiro não responde.") }
            runOnUiThread { responde(pedido, r) }
        }.start()

        @JavascriptInterface fun escreveLigado(pedido: String, uri: String, base64: String) = Thread {
            val r = try { ficheiros.escreveLigado(Uri.parse(uri), Base64.decode(base64, Base64.DEFAULT)) } catch (e: Exception) { JSONObject().put("erro", e.message ?: "O ficheiro não responde.") }
            runOnUiThread { responde(pedido, r) }
        }.start()

        // ---- pasta do Marcha ----
        @JavascriptInterface fun pastaNome(): String = pasta.nome

        @JavascriptInterface fun pastaEscolhe(pedido: String) = runOnUiThread {
            pedidoPasta = pedido
            try { @Suppress("DEPRECATION") startActivityForResult(pasta.pede(), PASTA) } catch (_: ActivityNotFoundException) { pedidoPasta = null; responde(pedido, null) }
        }

        @JavascriptInterface fun pasta(pedido: String, acao: String, caminho: String, base64: String) = fila.execute {
            val r = try { pasta.faz(acao, caminho, base64) } catch (e: Exception) { JSONObject().put("erro", e.message ?: "A pasta não responde.") }
            runOnUiThread { responde(pedido, r) }
        }

        @JavascriptInterface fun partilha(nome: String, texto: String) = runOnUiThread { startActivity(ficheiros.partilha(nome, texto)) }

        @JavascriptInterface fun imprime(html: String, nome: String) = runOnUiThread {
            val w = WebView(this@MainActivity).prepara(object : Cliente(this@MainActivity) {
                override fun onPageFinished(v: WebView, url: String) {
                    (getSystemService(PRINT_SERVICE) as PrintManager).print(nome, v.createPrintDocumentAdapter(nome), PrintAttributes.Builder().build())
                }
            })
            w.settings.javaScriptEnabled = false
            impressao = w // sem isto, a página desaparece antes de acabar de imprimir
            w.loadDataWithBaseURL(BASE + "editor/", html, "text/html", "utf-8", null)
        }

        /** Descarrega e instala uma versão nova. A página fica a saber por marchaAtualiza(estado, texto). */
        @JavascriptInterface fun atualiza(url: String, sha: String) = runOnUiThread { atualiza.comeca(url, sha) }

        @JavascriptInterface fun abreDoc(pagina: String) = runOnUiThread { startActivity(Intent(this@MainActivity, DocsActivity::class.java).putExtra("pagina", pagina)) }

        /** Os projetos que a versão 1 guardou, para o editor os trazer para o sítio novo. */
        @JavascriptInterface fun antigos(): String = JSONArray(ficheiros.antigos().map { (nome, texto, t) -> JSONObject().put("nome", nome).put("texto", texto).put("t", t) }).toString()

        @JavascriptInterface fun antigosLidos() = ficheiros.arrumaAntigos()
    }

    private companion object { const val ABRIR = 1; const val GUARDAR = 2; const val LIGAR = 3; const val PASTA = 4 }
}
