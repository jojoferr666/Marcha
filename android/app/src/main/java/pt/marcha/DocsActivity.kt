package pt.marcha

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.webkit.WebView
import android.widget.FrameLayout

/** Documentação, tutoriais e exemplos: as páginas do site, sem precisar de internet. */
class DocsActivity : Activity() {
    private lateinit var web: WebView

    override fun onCreate(estado: Bundle?) {
        super.onCreate(estado)
        web = WebView(this).prepara(object : Cliente(this) {
            override fun dentro(uri: Uri): Boolean {
                if (uri.path?.startsWith("/editor") != true) return false
                val i = Intent(this@DocsActivity, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
                uri.getQueryParameter("exemplo")?.let { i.putExtra("exemplo", it) }
                startActivity(i)
                finish()
                return true
            }
        })
        comMargens(FrameLayout(this).apply { addView(web) })
        val pagina = intent.getStringExtra("pagina")?.takeIf { Regex("(en/)?[a-z-]+\\.html(#[\\w-]*)?").matches(it) } ?: "documentacao.html"
        web.loadUrl(BASE + pagina)
    }

    @Deprecated("Na versão 36 continua a chegar aqui porque o gesto novo está desligado no manifesto")
    override fun onBackPressed() = if (web.canGoBack()) web.goBack() else finish()
}
