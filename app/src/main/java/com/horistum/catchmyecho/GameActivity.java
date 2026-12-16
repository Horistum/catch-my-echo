// Copyright (c) 2026 Milan Kucera.
// Horistum — All rights reserved.
// SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

package com.horistum.catchmyecho;

import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.Locale;

public final class GameActivity extends Activity {
    private static final String ORIGIN = "https://game.local/";
    private WebView view;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0);
        view = new WebView(this);
        view.setBackgroundColor(Color.rgb(16, 17, 25));
        view.getSettings().setJavaScriptEnabled(true);
        view.getSettings().setDomStorageEnabled(true);
        // Playback starts after the player selects the ad and its local bytes arrive.
        view.getSettings().setMediaPlaybackRequiresUserGesture(false);
        view.getSettings().setAllowFileAccess(false);
        view.getSettings().setAllowContentAccess(false);
        view.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        view.setWebViewClient(new AssetClient());
        view.addJavascriptInterface(new GameControls(), "EchoHost");
        if (android.os.Build.VERSION.SDK_INT >= 35) {
            view.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return insets;
            });
        }
        setContentView(view);
        view.loadUrl(ORIGIN + "index.html");
    }

    private final class AssetClient extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView web, WebResourceRequest request) {
            return true;
        }

        @Override public WebResourceResponse shouldInterceptRequest(WebView web, WebResourceRequest request) {
            String url = request.getUrl().toString();
            if (url.startsWith(ORIGIN)) {
                String name = url.substring(ORIGIN.length());
                if (name.equals("pilot.webm")) {
                    try {
                        return new WebResourceResponse("video/webm", null, getAssets().open(name));
                    } catch (IOException missing) { /* Fall through to the local 404. */ }
                }
                if (name.matches("[a-z]+\\.(html|js|css)")) {
                    String ext = name.substring(name.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
                    String mime = ext.equals("js") ? "text/javascript" : "text/" + ext;
                    try {
                        return new WebResourceResponse(mime, "UTF-8", getAssets().open(name));
                    } catch (IOException missing) { /* Return the same local 404 as for an unknown asset. */ }
                }
            }
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Not found",
                    Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }
    }

    public final class GameControls {
        @JavascriptInterface public void closeGame() { runOnUiThread(() -> finish()); }
    }

    @Override public void onBackPressed() { view.evaluateJavascript("window.echoBack && window.echoBack()", null); }

    @Override protected void onPause() {
        view.evaluateJavascript("window.echoPause && window.echoPause()", null);
        view.onPause();
        super.onPause();
    }

    @Override protected void onResume() { super.onResume(); view.onResume(); }

    @Override protected void onDestroy() {
        view.removeJavascriptInterface("EchoHost");
        view.destroy();
        super.onDestroy();
    }
}
