package com.lucas.animewarlegacy;

import android.app.Activity;
import android.content.Intent;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/**
 * Anime War Legacy: o jogo inteiro roda num WebView.
 * Os arquivos saem de assets/www e são servidos num endereço https fixo
 * (https://appassets.androidplatform.net/), para o localStorage (progresso
 * salvo) ficar sempre no mesmo lugar entre uma atualização e outra.
 */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String INICIO = "https://" + HOST + "/index.html";
    private WebView web;
    /** o jogo avisa (Opções → Rodar em segundo plano); começa ligado */
    private volatile boolean segundoPlano = true;
    private boolean foraDaTela = false;

    /** WebView que continua "visível" para o jogo quando o app sai da tela em segundo plano */
    private final class WebJogo extends WebView {
        WebJogo(Activity a) { super(a); }
        @Override
        protected void onWindowVisibilityChanged(int v) {
            super.onWindowVisibilityChanged(segundoPlano && v != View.VISIBLE ? View.VISIBLE : v);
        }
    }

    /** ponte que o jogo chama: window.AWLAndroid.segundoPlano(true/false) */
    private final class Ponte {
        @JavascriptInterface
        public void segundoPlano(boolean ligado) { segundoPlano = ligado; }
    }

    @Override
    protected void onCreate(Bundle salvo) {
        super.onCreate(salvo);
        Window janela = getWindow();
        janela.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        web = new WebJogo(this);
        web.addJavascriptInterface(new Ponte(), "AWLAndroid");
        if (Build.VERSION.SDK_INT >= 26) web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != android.content.pm.PackageManager.PERMISSION_GRANTED) {
            try { requestPermissions(new String[] { "android.permission.POST_NOTIFICATIONS" }, 1); } catch (Exception e) { /* */ }
        }
        web.setBackgroundColor(Color.rgb(10, 8, 20));
        WebSettings cfg = web.getSettings();
        cfg.setJavaScriptEnabled(true);
        cfg.setDomStorageEnabled(true);
        cfg.setMediaPlaybackRequiresUserGesture(false);
        cfg.setAllowFileAccess(false);
        cfg.setAllowContentAccess(false);
        cfg.setSupportZoom(false);
        cfg.setBuiltInZoomControls(false);
        cfg.setTextZoom(100);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setWebViewClient(new Cliente(getAssets()));
        setContentView(web);
        telaCheia();

        if (salvo != null) web.restoreState(salvo);
        else web.loadUrl(INICIO);
    }

    private void telaCheia() {
        Window janela = getWindow();
        if (Build.VERSION.SDK_INT >= 30) {
            janela.setDecorFitsSystemWindows(false);
            WindowInsetsController c = janela.getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            janela.getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean foco) {
        super.onWindowFocusChanged(foco);
        if (foco) telaCheia();
    }

    @Override
    protected void onSaveInstanceState(Bundle estado) {
        super.onSaveInstanceState(estado);
        if (web != null) web.saveState(estado);
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (web == null) return;
        foraDaTela = true;
        if (segundoPlano) {
            // segundo plano: a página continua rodando; só o som fica mudo
            web.evaluateJavascript("window.AWL && (AWL.emFundo = true)", null);
            web.resumeTimers();
            SegundoPlano.ligar(this);
        } else {
            web.onPause();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        SegundoPlano.desligar(this);
        if (web != null) {
            web.onResume();
            if (foraDaTela) web.evaluateJavascript("window.AWL && (AWL.emFundo = false)", null);
        }
        foraDaTela = false;
        telaCheia();
    }

    @Override
    protected void onDestroy() {
        SegundoPlano.desligar(this);
        if (web != null) {
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (web == null) {
            super.onBackPressed();
            return;
        }
        // O jogo decide: pausa, volta ao mapa... ou responde "sair".
        web.evaluateJavascript("(window.AWL && AWL.voltar) ? AWL.voltar() : 'sair'", resultado -> {
            if (resultado == null || resultado.contains("sair")) finish();
        });
    }

    /** Serve os arquivos de assets/www no endereço https fixo; links externos abrem no navegador. */
    private final class Cliente extends WebViewClient {
        private final AssetManager assets;
        private final Map<String, String> tipos = new HashMap<>();

        Cliente(AssetManager assets) {
            this.assets = assets;
            tipos.put("html", "text/html");
            tipos.put("js", "text/javascript");
            tipos.put("css", "text/css");
            tipos.put("woff2", "font/woff2");
            tipos.put("png", "image/png");
            tipos.put("json", "application/json");
            tipos.put("txt", "text/plain");
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            Uri u = req.getUrl();
            if (!HOST.equals(u.getHost())) return null;
            String caminho = u.getPath();
            if (caminho == null || caminho.equals("/") || caminho.isEmpty()) caminho = "/index.html";
            if (caminho.contains("..")) return naoAchou();
            try {
                InputStream in = assets.open("www" + caminho);
                String ext = caminho.substring(caminho.lastIndexOf('.') + 1).toLowerCase();
                String tipo = tipos.containsKey(ext) ? tipos.get(ext) : "application/octet-stream";
                boolean texto = tipo.startsWith("text/") || tipo.endsWith("json");
                WebResourceResponse r = new WebResourceResponse(tipo, texto ? "utf-8" : null, in);
                Map<String, String> cab = new HashMap<>();
                cab.put("Cache-Control", "no-cache");
                cab.put("Access-Control-Allow-Origin", "*");
                r.setResponseHeaders(cab);
                return r;
            } catch (IOException e) {
                return naoAchou();
            }
        }

        private WebResourceResponse naoAchou() {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<String, String>(), null);
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            Uri u = req.getUrl();
            if (HOST.equals(u.getHost())) return false;
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, u));
            } catch (Exception e) {
                // sem navegador: ignora
            }
            return true;
        }
    }
}
