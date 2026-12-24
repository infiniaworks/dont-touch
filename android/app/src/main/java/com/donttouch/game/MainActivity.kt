package com.donttouch.game

import android.annotation.SuppressLint
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.view.HapticFeedbackConstants
import android.view.View
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView

    private val assetLoader by lazy {
        WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)

        // Extend into display cutouts cleanly for full-bleed portrait play
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            window.attributes.layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
        }

        // Keep screen awake while playing a quick arcade session
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        webView = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#FFF3EB"))
            overScrollMode = View.OVER_SCROLL_NEVER
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false
            isHapticFeedbackEnabled = true

            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true // Stores local personal best score
                mediaPlaybackRequiresUserGesture = false
                allowFileAccess = false
                allowContentAccess = false
                cacheMode = WebSettings.LOAD_DEFAULT
                textZoom = 100
                setSupportZoom(false)
                builtInZoomControls = false
                displayZoomControls = false
            }

            addJavascriptInterface(AndroidBridge(this), "AndroidBridge")

            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(
                    view: WebView,
                    request: WebResourceRequest
                ): WebResourceResponse? {
                    return assetLoader.shouldInterceptRequest(request.url)
                }

                override fun shouldOverrideUrlLoading(
                    view: WebView,
                    request: WebResourceRequest
                ): Boolean {
                    // Keep app strictly inside bundled local assets
                    return request.url.host != "appassets.androidplatform.net"
                }
            }
        }

        setContentView(webView)
        applyImmersiveMode()

        // Predictive back handling: pause during gameplay, resume from pause, or return from game over
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                webView.evaluateJavascript(
                    "(function(){ return window.__dontTouchBack ? window.__dontTouchBack() : false; })()"
                ) { result ->
                    if (result != "true") {
                        isEnabled = false
                        onBackPressedDispatcher.onBackPressed()
                        isEnabled = true
                    }
                }
            }
        })

        if (savedInstanceState == null) {
            webView.loadUrl("https://appassets.androidplatform.net/assets/www/index.html")
        } else {
            webView.restoreState(savedInstanceState)
        }
    }

    private fun applyImmersiveMode() {
        WindowCompat.setDecorFitsSystemWindows(window, false)
        val controller = WindowInsetsControllerCompat(window, window.decorView)
        controller.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        controller.hide(WindowInsetsCompat.Type.systemBars())
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) {
            applyImmersiveMode()
        }
    }

    override fun onPause() {
        webView.evaluateJavascript("if (window.__dontTouchPause) window.__dontTouchPause();", null)
        webView.onPause()
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
        applyImmersiveMode()
        webView.evaluateJavascript("if (window.__dontTouchResume) window.__dontTouchResume();", null)
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView.saveState(outState)
    }

    override fun onDestroy() {
        webView.removeJavascriptInterface("AndroidBridge")
        webView.destroy()
        super.onDestroy()
    }

    class AndroidBridge(private val view: View) {
        private val prefs = view.context.getSharedPreferences("dont_touch_monetization", android.content.Context.MODE_PRIVATE)

        @JavascriptInterface
        fun hapticTap() {
            view.post {
                view.performHapticFeedback(
                    HapticFeedbackConstants.CLOCK_TICK,
                    HapticFeedbackConstants.FLAG_IGNORE_VIEW_SETTING
                )
            }
        }

        @JavascriptInterface
        fun hapticBonus() {
            view.post {
                val feedback = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    HapticFeedbackConstants.CONFIRM
                } else {
                    HapticFeedbackConstants.VIRTUAL_KEY
                }
                view.performHapticFeedback(
                    feedback,
                    HapticFeedbackConstants.FLAG_IGNORE_VIEW_SETTING
                )
            }
        }

        @JavascriptInterface
        fun hapticHit() {
            view.post {
                val feedback = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    HapticFeedbackConstants.REJECT
                } else {
                    HapticFeedbackConstants.LONG_PRESS
                }
                view.performHapticFeedback(
                    feedback,
                    HapticFeedbackConstants.FLAG_IGNORE_VIEW_SETTING
                )
            }
        }

        // ---- Monetization Bridge (Google AdMob & Play Billing hooks) ----
        // See MONETIZATION_SETUP.md to wire live Play Billing SKU "remove_ads_coffee" & AdMob Unit IDs.

        @JavascriptInterface
        fun isAdsRemoved(): Boolean {
            return prefs.getBoolean("ads_removed", false)
        }

        @JavascriptInterface
        fun purchaseRemoveAds(): Boolean {
            // Return false in offline/dev build so UI uses the clean preview unlock.
            // In production, launch BillingClient flow for SKU "remove_ads_coffee" and return true.
            return false
        }

        @JavascriptInterface
        fun restorePurchases() {
            // In production, query BillingClient purchases and invoke window.__dontTouchSetAdsRemoved(owned).
        }

        @JavascriptInterface
        fun showInterstitialAd(): Boolean {
            // Return false in offline/dev build so UI shows the non-rewarding ad slot preview.
            // In production, display loaded AdMob InterstitialAd and return true.
            return false
        }

        @JavascriptInterface
        fun showRewardedAd(): Boolean {
            // Return false in offline/dev build so UI shows the non-scoring revive preview modal.
            // In production, display loaded AdMob RewardedAd and call window.__dontTouchOnRewardedComplete() on reward earned.
            return false
        }
    }
}
