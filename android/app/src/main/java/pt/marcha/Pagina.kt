package pt.marcha

import android.annotation.SuppressLint
import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.view.View
import android.view.WindowInsets
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import java.io.IOException
import java.io.InputStream

/** O endereço onde a pasta `docs` aparece às páginas. Está reservado para isto: nada sai do telemóvel. */
private const val ANFITRIAO = "appassets.androidplatform.net"
const val BASE = "https://$ANFITRIAO/"

private val TIPOS = mapOf(
    "html" to "text/html", "js" to "text/javascript", "css" to "text/css", "svg" to "image/svg+xml",
    "png" to "image/png", "woff2" to "font/woff2", "fpl" to "application/xml", "csv" to "text/csv", "zip" to "application/zip", "webp" to "image/webp", "mp4" to "video/mp4", "pdf" to "application/pdf", "json" to "application/json",
)

/** Uma página do Marcha: lê os ficheiros de dentro da aplicação e manda os outros endereços para o browser. */
open class Cliente(private val c: Context) : WebViewClient() {
    override fun shouldInterceptRequest(v: WebView, p: WebResourceRequest): WebResourceResponse? {
        if (p.url.host != ANFITRIAO) return null
        val caminho = (p.url.path ?: "/").trimStart('/').ifEmpty { "index.html" }
        val dados: InputStream? = if (".." in caminho) null else try { c.assets.open(caminho) } catch (_: IOException) { null }
        return if (dados == null) WebResourceResponse("text/plain", "utf-8", 404, "Nao existe", emptyMap(), "".byteInputStream())
        else WebResourceResponse(TIPOS[caminho.substringAfterLast('.')] ?: "application/octet-stream", "utf-8", dados)
    }

    override fun shouldOverrideUrlLoading(v: WebView, p: WebResourceRequest): Boolean {
        if (p.url.host == ANFITRIAO) return dentro(p.url)
        if (p.url.scheme == "https" || p.url.scheme == "mailto") try { c.startActivity(Intent(Intent.ACTION_VIEW, p.url)) } catch (_: ActivityNotFoundException) { }
        return true
    }

    /** Devolve `true` se já tratou deste endereço. */
    open fun dentro(uri: Uri) = false
}

@SuppressLint("SetJavaScriptEnabled") // só corre a página que vem dentro da aplicação
fun WebView.prepara(cliente: Cliente): WebView = apply {
    settings.javaScriptEnabled = true
    settings.domStorageEnabled = true
    settings.allowFileAccess = false
    settings.allowContentAccess = false
    settings.setSupportMultipleWindows(false)
    // o OpenStreetMap pede para se saber que programa está a usar os mapas dele
    settings.userAgentString += " Marcha/${context.packageManager.getPackageInfo(context.packageName, 0).versionName} (+https://github.com/jojoferr666/Marcha)"
    webViewClient = cliente
}

/** Deixa espaço para as barras do sistema e para o teclado. */
fun Activity.comMargens(v: View) {
    v.setBackgroundColor(getColor(R.color.papel))
    v.setOnApplyWindowInsetsListener { alvo, i ->
        if (android.os.Build.VERSION.SDK_INT >= 30) {
            val m = i.getInsets(WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout() or WindowInsets.Type.ime())
            alvo.setPadding(m.left, m.top, m.right, m.bottom)
            WindowInsets.CONSUMED
        } else {
            @Suppress("DEPRECATION")
            alvo.setPadding(i.systemWindowInsetLeft, i.systemWindowInsetTop, i.systemWindowInsetRight, i.systemWindowInsetBottom)
            @Suppress("DEPRECATION")
            i.consumeSystemWindowInsets()
        }
    }
    setContentView(v)
}
