package com.donttouch.game

import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.Gravity
import android.view.HapticFeedbackConstants
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.credentials.CredentialManager
import androidx.credentials.CredentialManagerCallback
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.credentials.GetCredentialResponse
import androidx.credentials.exceptions.GetCredentialException
import androidx.webkit.WebViewAssetLoader
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import com.android.billingclient.api.AcknowledgePurchaseParams
import com.android.billingclient.api.BillingClient
import com.android.billingclient.api.BillingClientStateListener
import com.android.billingclient.api.BillingFlowParams
import com.android.billingclient.api.BillingResult
import com.android.billingclient.api.ConsumeParams
import com.android.billingclient.api.PendingPurchasesParams
import com.android.billingclient.api.ProductDetails
import com.android.billingclient.api.Purchase
import com.android.billingclient.api.PurchasesUpdatedListener
import com.android.billingclient.api.QueryProductDetailsParams
import com.android.billingclient.api.QueryPurchasesParams
import com.google.android.gms.ads.AdError
import com.google.android.gms.ads.AdListener
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.AdSize
import com.google.android.gms.ads.AdView
import com.google.android.gms.ads.FullScreenContentCallback
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.interstitial.InterstitialAd
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback
import com.google.android.gms.ads.rewarded.RewardedAd
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback
import com.google.android.play.core.appupdate.AppUpdateInfo
import com.google.android.play.core.appupdate.AppUpdateManager
import com.google.android.play.core.appupdate.AppUpdateManagerFactory
import com.google.android.play.core.appupdate.AppUpdateOptions
import com.google.android.play.core.install.InstallStateUpdatedListener
import com.google.android.play.core.install.model.AppUpdateType
import com.google.android.play.core.install.model.InstallStatus
import com.google.android.play.core.install.model.UpdateAvailability
import org.json.JSONObject

class MainActivity : AppCompatActivity(), PurchasesUpdatedListener {

    companion object {
        // Create this exact one-time (non-consumable) product in Google Play Console:
        // Monetize with Play -> Products -> In-app products -> Create product
        private const val SKU_REMOVE_ADS = "remove_ads_coffee"
        // Consumable Coin Packs (100 Coins = $2.00 base rate) — create in Google Play Console:
        private val COIN_SKUS = mapOf(
            "coins_100" to 100,
            "coins_250" to 250,
            "coins_600" to 600,
            "coins_1500" to 1500,
        )
        private const val TAG_BILLING = "DontTouchBilling"
        private const val TAG_ADS = "DontTouchAds"
        private const val TAG_UPDATE = "DontTouchUpdate"
    }

    private lateinit var webView: WebView
    private lateinit var bannerContainer: FrameLayout
    private var bannerAdView: AdView? = null
    private var interstitialAd: InterstitialAd? = null
    private var rewardedAd: RewardedAd? = null
    private var isMobileAdsReady = false
    private var isLoadingInterstitial = false
    private var isLoadingRewarded = false

    private var appUpdateManager: AppUpdateManager? = null
    private var pendingAppUpdateInfo: AppUpdateInfo? = null
    private val installStateListener = InstallStateUpdatedListener { state ->
        when (state.installStatus()) {
            InstallStatus.DOWNLOADED -> {
                Log.d(TAG_UPDATE, "Flexible Play update downloaded — ready to restart")
                runOnUiThread {
                    webView.evaluateJavascript(
                        "if (window.__dontTouchOnPlayUpdateDownloaded) window.__dontTouchOnPlayUpdateDownloaded();",
                        null
                    )
                }
            }
            InstallStatus.FAILED -> {
                Log.w(TAG_UPDATE, "Play update failed (code=${state.installErrorCode()})")
            }
            else -> {}
        }
    }
    private val updateFlowLauncher = registerForActivityResult(
        ActivityResultContracts.StartIntentSenderForResult()
    ) { result ->
        if (result.resultCode != RESULT_OK) {
            Log.d(TAG_UPDATE, "Play update flow dismissed/canceled (result=${result.resultCode})")
        }
    }

    private var billingClient: BillingClient? = null
    private var coffeeProductDetails: ProductDetails? = null
    private val coinProductDetails = mutableMapOf<String, ProductDetails>()
    private val unfetchedProductReasons = mutableMapOf<String, String>()
    private var lastBillingQueryError: String = ""
    private var isBillingReady = false

    private val prefs by lazy {
        getSharedPreferences("dont_touch_monetization", Context.MODE_PRIVATE)
    }

    private val assetLoader by lazy {
        WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            window.attributes.layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
        }

        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        webView = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#FFF3EB"))
            overScrollMode = View.OVER_SCROLL_NEVER
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false
            isHapticFeedbackEnabled = true

            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                mediaPlaybackRequiresUserGesture = false
                allowFileAccess = false
                allowContentAccess = false
                cacheMode = WebSettings.LOAD_DEFAULT
                textZoom = 100
                setSupportZoom(false)
                builtInZoomControls = false
                displayZoomControls = false
            }

            addJavascriptInterface(AndroidBridge(this@MainActivity, this), "AndroidBridge")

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
                    return request.url.host != "appassets.androidplatform.net"
                }

                override fun onPageFinished(view: WebView?, url: String?) {
                    super.onPageFinished(view, url)
                    notifyCoffeePriceToJs()
                    if (isAdsRemovedPref()) {
                        notifyAdsRemovedToJs(true)
                    }
                    checkForPlayUpdate()
                }
            }
        }

        bannerContainer = FrameLayout(this).apply {
            setBackgroundColor(Color.parseColor("#FFF3EB"))
            visibility = if (isAdsRemovedPref()) View.GONE else View.VISIBLE
        }

        val rootLayout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.parseColor("#FFF3EB"))
            addView(
                webView,
                LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    0,
                    1f
                )
            )
            addView(
                bannerContainer,
                LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.WRAP_CONTENT
                )
            )
        }

        setContentView(rootLayout)
        applyImmersiveMode()

        // Initialize Google Play Billing for "Buy a Coffee · Remove Ads"
        setupBillingClient()

        // Initialize Google Play In-App Updates manager
        setupPlayUpdateManager()

        // Initialize Google Mobile Ads (AdMob)
        MobileAds.initialize(this) {
            isMobileAdsReady = true
            if (!isAdsRemovedPref()) {
                loadBannerAd()
                loadInterstitialAd()
            }
            loadRewardedAd()
        }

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

    // ---- Google Play Billing v8 ----

    private fun extractOneTimeOffer(details: ProductDetails): ProductDetails.OneTimePurchaseOfferDetails? {
        return details.oneTimePurchaseOfferDetails
            ?: details.oneTimePurchaseOfferDetailsList?.firstOrNull()
    }

    private fun describeUnfetchedCode(code: Int): String = when (code) {
        3 -> "PRODUCT_NOT_FOUND — check Product ID & Active status in Play Console"
        4 -> "NO_ELIGIBLE_OFFER — activate the Purchase Option & set country pricing"
        else -> "status=$code"
    }

    private fun buildProductUnavailableMessage(sku: String, label: String): String {
        val reason = unfetchedProductReasons[sku]
        return when {
            !reason.isNullOrBlank() -> "$label '$sku' unavailable ($reason)."
            lastBillingQueryError.isNotBlank() -> "$label '$sku' unavailable ($lastBillingQueryError)."
            else -> "$label '$sku' isn't ready in Google Play yet. Make sure it's Active in Play Console and installed from Google Play."
        }
    }

    private fun setupBillingClient() {
        val pendingParams = PendingPurchasesParams.newBuilder()
            .enableOneTimeProducts()
            .build()

        billingClient = BillingClient.newBuilder(this)
            .setListener(this)
            .enablePendingPurchases(pendingParams)
            .build()

        connectBilling()
    }

    private fun connectBilling() {
        val client = billingClient ?: return
        if (client.isReady) {
            queryCoffeeProduct()
            queryExistingPurchases(notifyResult = false)
            return
        }
        client.startConnection(object : BillingClientStateListener {
            override fun onBillingSetupFinished(result: BillingResult) {
                if (result.responseCode == BillingClient.BillingResponseCode.OK) {
                    isBillingReady = true
                    Log.d(TAG_BILLING, "Billing setup OK")
                    queryCoffeeProduct()
                    queryExistingPurchases(notifyResult = false)
                } else {
                    isBillingReady = false
                    Log.w(TAG_BILLING, "Billing setup failed: ${result.debugMessage}")
                }
            }

            override fun onBillingServiceDisconnected() {
                isBillingReady = false
                Log.w(TAG_BILLING, "Billing disconnected")
            }
        })
    }

    private fun queryCoffeeProduct(onComplete: (() -> Unit)? = null) {
        val client = billingClient ?: run {
            onComplete?.invoke()
            return
        }
        if (!client.isReady) {
            onComplete?.invoke()
            return
        }

        val allIds = listOf(SKU_REMOVE_ADS) + COIN_SKUS.keys
        val products = allIds.map { sku ->
            QueryProductDetailsParams.Product.newBuilder()
                .setProductId(sku)
                .setProductType(BillingClient.ProductType.INAPP)
                .build()
        }

        val params = QueryProductDetailsParams.newBuilder()
            .setProductList(products)
            .build()

        client.queryProductDetailsAsync(params) { result, productDetailsResult ->
            if (result.responseCode == BillingClient.BillingResponseCode.OK) {
                lastBillingQueryError = ""
                unfetchedProductReasons.clear()
                for (uf in productDetailsResult.unfetchedProductList) {
                    val reason = describeUnfetchedCode(uf.statusCode)
                    unfetchedProductReasons[uf.productId] = reason
                    Log.w(TAG_BILLING, "Unfetched product ${uf.productId}: $reason")
                }
                val detailsList = productDetailsResult.productDetailsList
                for (d in detailsList) {
                    val offer = extractOneTimeOffer(d)
                    if (d.productId == SKU_REMOVE_ADS) {
                        coffeeProductDetails = d
                        Log.d(TAG_BILLING, "Loaded product: ${d.name} (${offer?.formattedPrice ?: "no price"})")
                        notifyCoffeePriceToJs()
                    } else if (COIN_SKUS.containsKey(d.productId)) {
                        coinProductDetails[d.productId] = d
                        notifyCoinPriceToJs(d.productId, offer?.formattedPrice ?: "")
                    }
                }
                if (detailsList.isEmpty()) {
                    Log.w(TAG_BILLING, "Product query returned 0 products (unfetched=${productDetailsResult.unfetchedProductList.size})")
                }
            } else {
                lastBillingQueryError = "code=${result.responseCode} ${result.debugMessage}".trim()
                Log.w(TAG_BILLING, "Product query failed: $lastBillingQueryError")
            }
            onComplete?.invoke()
        }
    }

    private fun getFormattedCoinPrice(sku: String): String {
        val d = coinProductDetails[sku] ?: return ""
        return extractOneTimeOffer(d)?.formattedPrice ?: ""
    }

    private fun buildProductDetailsParams(details: ProductDetails): BillingFlowParams.ProductDetailsParams {
        val builder = BillingFlowParams.ProductDetailsParams.newBuilder()
            .setProductDetails(details)
        val offerToken = extractOneTimeOffer(details)?.offerToken
        if (!offerToken.isNullOrEmpty()) {
            builder.setOfferToken(offerToken)
        }
        return builder.build()
    }

    private fun launchCoinPurchase(sku: String): Boolean {
        val client = billingClient
        if (client == null || !client.isReady) {
            connectBilling()
            notifyPurchaseError("Google Play Store is connecting. Please try again in a moment.")
            return true
        }
        val details = coinProductDetails[sku]
        if (details == null) {
            queryCoffeeProduct {
                val retry = coinProductDetails[sku]
                if (retry != null) {
                    startBillingFlow(client, retry, false)
                } else {
                    notifyPurchaseError(buildProductUnavailableMessage(sku, "Coin pack"))
                }
            }
            return true
        }
        startBillingFlow(client, details, false)
        return true
    }

    private fun getFormattedCoffeePrice(): String {
        val d = coffeeProductDetails ?: return ""
        return extractOneTimeOffer(d)?.formattedPrice ?: ""
    }

    private fun launchCoffeePurchase(): Boolean {
        val client = billingClient
        if (client == null || !client.isReady) {
            connectBilling()
            notifyPurchaseError("Google Play Store is connecting. Please try again in a moment.")
            return true // Never grant a fake free unlock on Android!
        }

        val details = coffeeProductDetails
        if (details == null) {
            queryCoffeeProduct {
                val retry = coffeeProductDetails
                if (retry != null) {
                    startBillingFlow(client, retry, true)
                } else {
                    notifyPurchaseError(buildProductUnavailableMessage(SKU_REMOVE_ADS, "Store product"))
                }
            }
            return true
        }

        startBillingFlow(client, details, true)
        return true
    }

    private fun startBillingFlow(client: BillingClient, details: ProductDetails, checkAlreadyOwned: Boolean) {
        runOnUiThread {
            val flowParams = BillingFlowParams.newBuilder()
                .setProductDetailsParamsList(listOf(buildProductDetailsParams(details)))
                .build()
            val launchResult = client.launchBillingFlow(this, flowParams)
            if (launchResult.responseCode != BillingClient.BillingResponseCode.OK) {
                if (checkAlreadyOwned && launchResult.responseCode == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
                    queryExistingPurchases(notifyResult = true)
                } else {
                    notifyPurchaseError("Could not start Google Play payment (${launchResult.responseCode}).")
                }
            }
        }
    }

    private fun queryExistingPurchases(notifyResult: Boolean) {
        val client = billingClient
        if (client == null || !client.isReady) {
            connectBilling()
            if (notifyResult) notifyRestoreResult(isAdsRemovedPref())
            return
        }

        val params = QueryPurchasesParams.newBuilder()
            .setProductType(BillingClient.ProductType.INAPP)
            .build()

        client.queryPurchasesAsync(params) { result, purchases ->
            if (result.responseCode == BillingClient.BillingResponseCode.OK) {
                var owned = false
                for (p in purchases) {
                    if (p.products.contains(SKU_REMOVE_ADS) &&
                        p.purchaseState == Purchase.PurchaseState.PURCHASED
                    ) {
                        owned = true
                        acknowledgeIfNeeded(p)
                    } else if (p.purchaseState == Purchase.PurchaseState.PURCHASED) {
                        val coinSku = p.products.firstOrNull { COIN_SKUS.containsKey(it) }
                        if (coinSku != null) {
                            consumeCoinPurchase(p, coinSku)
                        }
                    }
                }
                setAdsRemoved(owned)
                if (notifyResult) notifyRestoreResult(owned)
            } else {
                Log.w(TAG_BILLING, "Query purchases failed: ${result.debugMessage}")
                if (notifyResult) notifyRestoreResult(isAdsRemovedPref())
            }
        }
    }

    override fun onPurchasesUpdated(result: BillingResult, purchases: MutableList<Purchase>?) {
        when (result.responseCode) {
            BillingClient.BillingResponseCode.OK -> {
                if (purchases != null) {
                    for (purchase in purchases) {
                        handlePurchase(purchase)
                    }
                }
            }
            BillingClient.BillingResponseCode.USER_CANCELED -> {
                Log.d(TAG_BILLING, "Purchase canceled by user")
            }
            BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED -> {
                queryExistingPurchases(notifyResult = true)
            }
            else -> {
                notifyPurchaseError("Payment failed (${result.responseCode}). Please try again.")
            }
        }
    }

    private fun handlePurchase(purchase: Purchase) {
        val coinSku = purchase.products.firstOrNull { COIN_SKUS.containsKey(it) }
        if (coinSku != null) {
            when (purchase.purchaseState) {
                Purchase.PurchaseState.PURCHASED -> consumeCoinPurchase(purchase, coinSku)
                Purchase.PurchaseState.PENDING -> notifyPurchaseError("Payment pending — coins will arrive once Google Play confirms it.")
                else -> {}
            }
            return
        }

        if (!purchase.products.contains(SKU_REMOVE_ADS)) return

        when (purchase.purchaseState) {
            Purchase.PurchaseState.PURCHASED -> {
                acknowledgeIfNeeded(purchase)
                setAdsRemoved(true)
            }
            Purchase.PurchaseState.PENDING -> {
                notifyPurchaseError("Payment pending — ad-free mode will unlock once Google Play confirms it.")
            }
            else -> {}
        }
    }

    private fun consumeCoinPurchase(purchase: Purchase, sku: String) {
        val client = billingClient ?: return
        val coins = COIN_SKUS[sku] ?: return
        val consumeParams = ConsumeParams.newBuilder()
            .setPurchaseToken(purchase.purchaseToken)
            .build()
        client.consumeAsync(consumeParams) { result, _ ->
            if (result.responseCode == BillingClient.BillingResponseCode.OK) {
                Log.d(TAG_BILLING, "Consumed $sku (+$coins coins)")
                notifyCoinsAddedToJs(coins, sku)
            } else {
                Log.w(TAG_BILLING, "Consume failed for $sku: ${result.debugMessage}")
            }
        }
    }

    private fun notifyCoinsAddedToJs(coins: Int, sku: String) {
        val qSku = JSONObject.quote(sku)
        runOnUiThread {
            webView.evaluateJavascript(
                "if (window.__dontTouchAddCoins) window.__dontTouchAddCoins($coins, $qSku);",
                null
            )
        }
    }

    private fun notifyCoinPriceToJs(sku: String, price: String) {
        if (price.isEmpty()) return
        val qSku = JSONObject.quote(sku)
        val qPrice = JSONObject.quote(price)
        runOnUiThread {
            webView.evaluateJavascript(
                "if (window.__dontTouchSetCoinPrice) window.__dontTouchSetCoinPrice($qSku, $qPrice);",
                null
            )
        }
    }

    private fun acknowledgeIfNeeded(purchase: Purchase) {
        if (purchase.isAcknowledged) return
        val client = billingClient ?: return
        val ackParams = AcknowledgePurchaseParams.newBuilder()
            .setPurchaseToken(purchase.purchaseToken)
            .build()
        client.acknowledgePurchase(ackParams) { ackResult ->
            if (ackResult.responseCode == BillingClient.BillingResponseCode.OK) {
                Log.d(TAG_BILLING, "Purchase acknowledged")
            } else {
                Log.w(TAG_BILLING, "Acknowledge failed: ${ackResult.debugMessage}")
            }
        }
    }

    private fun isAdsRemovedPref(): Boolean = prefs.getBoolean("ads_removed", false)

    private fun setAdsRemoved(owned: Boolean) {
        prefs.edit().putBoolean("ads_removed", owned).apply()
        if (owned) {
            interstitialAd = null
            runOnUiThread {
                bannerAdView?.destroy()
                bannerAdView = null
                bannerContainer.removeAllViews()
                bannerContainer.visibility = View.GONE
            }
        } else if (isMobileAdsReady) {
            runOnUiThread {
                bannerContainer.visibility = View.VISIBLE
                loadBannerAd()
            }
        }
        notifyAdsRemovedToJs(owned)
    }

    private fun notifyAdsRemovedToJs(owned: Boolean) {
        runOnUiThread {
            webView.evaluateJavascript(
                "if (window.__dontTouchSetAdsRemoved) window.__dontTouchSetAdsRemoved($owned);",
                null
            )
        }
    }

    private fun notifyCoffeePriceToJs() {
        val price = getFormattedCoffeePrice()
        if (price.isEmpty()) return
        val quoted = JSONObject.quote(price)
        runOnUiThread {
            webView.evaluateJavascript(
                "if (window.__dontTouchSetCoffeePrice) window.__dontTouchSetCoffeePrice($quoted);",
                null
            )
        }
    }

    private fun notifyPurchaseError(message: String) {
        val quoted = JSONObject.quote(message)
        runOnUiThread {
            webView.evaluateJavascript(
                "if (window.__dontTouchOnPurchaseError) window.__dontTouchOnPurchaseError($quoted);",
                null
            )
        }
    }

    private fun notifyRestoreResult(owned: Boolean) {
        runOnUiThread {
            webView.evaluateJavascript(
                "if (window.__dontTouchOnRestoreResult) window.__dontTouchOnRestoreResult($owned);",
                null
            )
        }
    }

    // ---- Sign in with Google (Android Credential Manager) ----

    private fun startGoogleSignIn() {
        val webClientId = BuildConfig.GOOGLE_WEB_CLIENT_ID
        if (webClientId.isBlank()) {
            notifyGoogleError("Google Sign-In needs GOOGLE_WEB_CLIENT_ID set in android/gradle.properties.")
            return
        }
        runOnUiThread {
            try {
                val googleOption = GetGoogleIdOption.Builder()
                    .setFilterByAuthorizedAccounts(false)
                    .setServerClientId(webClientId)
                    .setAutoSelectEnabled(false)
                    .build()
                val request = GetCredentialRequest.Builder()
                    .addCredentialOption(googleOption)
                    .build()
                val cm = CredentialManager.create(this)
                cm.getCredentialAsync(
                    this,
                    request,
                    null,
                    ContextCompat.getMainExecutor(this),
                    object : CredentialManagerCallback<GetCredentialResponse, GetCredentialException> {
                        override fun onResult(result: GetCredentialResponse) {
                            val cred = result.credential
                            if (cred is CustomCredential &&
                                cred.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL
                            ) {
                                try {
                                    val gCred = GoogleIdTokenCredential.createFrom(cred.data)
                                    val payload = JSONObject().apply {
                                        put("idToken", gCred.idToken)
                                        put("email", gCred.id)
                                        put("name", gCred.displayName ?: gCred.givenName ?: gCred.id.substringBefore("@"))
                                    }
                                    val q = JSONObject.quote(payload.toString())
                                    webView.evaluateJavascript(
                                        "if (window.__dontTouchOnGoogleSignIn) window.__dontTouchOnGoogleSignIn($q);",
                                        null
                                    )
                                } catch (e: Exception) {
                                    notifyGoogleError("Could not read Google account.")
                                }
                            } else {
                                notifyGoogleError("Unexpected Google credential response.")
                            }
                        }

                        override fun onError(e: GetCredentialException) {
                            Log.w(TAG_ADS, "Google Sign-In error: ${e.message}")
                            notifyGoogleError("Google Sign-In canceled or unavailable.")
                        }
                    }
                )
            } catch (e: Exception) {
                notifyGoogleError("Google Sign-In unavailable on this device.")
            }
        }
    }

    private fun notifyGoogleError(message: String) {
        val q = JSONObject.quote(message)
        runOnUiThread {
            webView.evaluateJavascript(
                "if (window.__dontTouchOnGoogleError) window.__dontTouchOnGoogleError($q);",
                null
            )
        }
    }

    // ---- Google Play In-App Updates ----

    private fun setupPlayUpdateManager() {
        try {
            appUpdateManager = AppUpdateManagerFactory.create(this).also { mgr ->
                mgr.registerListener(installStateListener)
            }
        } catch (e: Exception) {
            Log.w(TAG_UPDATE, "AppUpdateManager unavailable: ${e.message}")
        }
    }

    private fun checkForPlayUpdate() {
        val mgr = appUpdateManager ?: return
        try {
            mgr.appUpdateInfo.addOnSuccessListener { info ->
                pendingAppUpdateInfo = info
                if (info.installStatus() == InstallStatus.DOWNLOADED) {
                    runOnUiThread {
                        webView.evaluateJavascript(
                            "if (window.__dontTouchOnPlayUpdateDownloaded) window.__dontTouchOnPlayUpdateDownloaded();",
                            null
                        )
                    }
                    return@addOnSuccessListener
                }
                if (info.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE) {
                    val payload = JSONObject().apply {
                        put("availableVersionCode", info.availableVersionCode())
                        put("updatePriority", info.updatePriority())
                        put("isFlexibleAllowed", info.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE))
                        put("isImmediateAllowed", info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE))
                    }
                    val q = JSONObject.quote(payload.toString())
                    runOnUiThread {
                        webView.evaluateJavascript(
                            "if (window.__dontTouchOnPlayUpdateAvailable) window.__dontTouchOnPlayUpdateAvailable($q);",
                            null
                        )
                    }
                }
            }.addOnFailureListener { e ->
                Log.d(TAG_UPDATE, "Play update check skipped: ${e.message}")
            }
        } catch (e: Exception) {
            Log.w(TAG_UPDATE, "Play update check error: ${e.message}")
        }
    }

    private fun startPlayUpdate(forceImmediate: Boolean): Boolean {
        val mgr = appUpdateManager ?: return false
        val info = pendingAppUpdateInfo ?: run {
            openStorePage("https://play.google.com/store/apps/details?id=${packageName}")
            return false
        }
        if (info.installStatus() == InstallStatus.DOWNLOADED) {
            completePlayUpdate()
            return true
        }
        val updateType = when {
            forceImmediate && info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE) -> AppUpdateType.IMMEDIATE
            info.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE) -> AppUpdateType.FLEXIBLE
            info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE) -> AppUpdateType.IMMEDIATE
            else -> {
                openStorePage("https://play.google.com/store/apps/details?id=${packageName}")
                return false
            }
        }
        return try {
            val opts = AppUpdateOptions.newBuilder(updateType).build()
            mgr.startUpdateFlowForResult(info, updateFlowLauncher, opts)
            true
        } catch (e: Exception) {
            Log.w(TAG_UPDATE, "startUpdateFlow failed: ${e.message}")
            openStorePage("https://play.google.com/store/apps/details?id=${packageName}")
            false
        }
    }

    private fun completePlayUpdate() {
        try {
            appUpdateManager?.completeUpdate()
        } catch (e: Exception) {
            Log.w(TAG_UPDATE, "completeUpdate failed: ${e.message}")
        }
    }

    private fun openStorePage(url: String) {
        runOnUiThread {
            try {
                val target = if (url.contains("play.google.com/store/apps/details")) {
                    Uri.parse("market://details?id=${packageName}")
                } else {
                    Uri.parse(url)
                }
                startActivity(Intent(Intent.ACTION_VIEW, target))
            } catch (_: Exception) {
                try {
                    startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                } catch (e: Exception) {
                    Log.w(TAG_UPDATE, "Could not open store URL: ${e.message}")
                }
            }
        }
    }

    // ---- Google AdMob ----

    private fun computeBannerAdSize(): AdSize {
        val dm = resources.displayMetrics
        val adWidthPx = if (bannerContainer.width > 0) bannerContainer.width else dm.widthPixels
        val adWidthDp = (adWidthPx / dm.density).toInt().coerceAtLeast(320)
        return AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(this, adWidthDp)
    }

    private fun loadBannerAd() {
        if (!isMobileAdsReady || isAdsRemovedPref()) return
        runOnUiThread {
            if (isAdsRemovedPref() || isFinishing || isDestroyed) return@runOnUiThread
            if (bannerAdView != null) {
                bannerContainer.visibility = View.VISIBLE
                return@runOnUiThread
            }
            val adView = AdView(this).apply {
                adUnitId = BuildConfig.ADMOB_BANNER_ID
                setAdSize(computeBannerAdSize())
                adListener = object : AdListener() {
                    override fun onAdLoaded() {
                        Log.d(TAG_ADS, "Banner loaded")
                        if (!isAdsRemovedPref()) {
                            bannerContainer.visibility = View.VISIBLE
                        }
                    }

                    override fun onAdFailedToLoad(error: LoadAdError) {
                        Log.w(TAG_ADS, "Banner failed: ${error.message}")
                    }
                }
            }
            bannerContainer.removeAllViews()
            bannerContainer.addView(
                adView,
                FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.WRAP_CONTENT,
                    ViewGroup.LayoutParams.WRAP_CONTENT,
                    Gravity.CENTER_HORIZONTAL
                )
            )
            bannerContainer.visibility = View.VISIBLE
            bannerAdView = adView
            adView.loadAd(AdRequest.Builder().build())
        }
    }

    private fun loadInterstitialAd() {
        if (isLoadingInterstitial || interstitialAd != null || isAdsRemovedPref()) return
        isLoadingInterstitial = true
        InterstitialAd.load(
            this,
            BuildConfig.ADMOB_INTERSTITIAL_ID,
            AdRequest.Builder().build(),
            object : InterstitialAdLoadCallback() {
                override fun onAdLoaded(ad: InterstitialAd) {
                    isLoadingInterstitial = false
                    interstitialAd = ad
                    Log.d(TAG_ADS, "Interstitial loaded")
                }

                override fun onAdFailedToLoad(error: LoadAdError) {
                    isLoadingInterstitial = false
                    interstitialAd = null
                    Log.w(TAG_ADS, "Interstitial failed: ${error.message}")
                }
            }
        )
    }

    private fun loadRewardedAd() {
        if (isLoadingRewarded || rewardedAd != null) return
        isLoadingRewarded = true
        RewardedAd.load(
            this,
            BuildConfig.ADMOB_REWARDED_ID,
            AdRequest.Builder().build(),
            object : RewardedAdLoadCallback() {
                override fun onAdLoaded(ad: RewardedAd) {
                    isLoadingRewarded = false
                    rewardedAd = ad
                    Log.d(TAG_ADS, "Rewarded loaded")
                }

                override fun onAdFailedToLoad(error: LoadAdError) {
                    isLoadingRewarded = false
                    rewardedAd = null
                    Log.w(TAG_ADS, "Rewarded failed: ${error.message}")
                }
            }
        )
    }

    private fun showInterstitial(): Boolean {
        if (isAdsRemovedPref()) return false
        val ad = interstitialAd ?: run {
            loadInterstitialAd()
            return false
        }
        runOnUiThread {
            ad.fullScreenContentCallback = object : FullScreenContentCallback() {
                override fun onAdDismissedFullScreenContent() {
                    interstitialAd = null
                    applyImmersiveMode()
                    loadInterstitialAd()
                }

                override fun onAdFailedToShowFullScreenContent(error: AdError) {
                    interstitialAd = null
                    applyImmersiveMode()
                    loadInterstitialAd()
                }
            }
            ad.show(this)
        }
        return true
    }

    private fun showRewarded(): Boolean {
        val ad = rewardedAd ?: run {
            loadRewardedAd()
            return false
        }
        runOnUiThread {
            var earned = false
            ad.fullScreenContentCallback = object : FullScreenContentCallback() {
                override fun onAdDismissedFullScreenContent() {
                    rewardedAd = null
                    applyImmersiveMode()
                    loadRewardedAd()
                    if (earned) {
                        webView.evaluateJavascript(
                            "if (window.__dontTouchOnRewardedComplete) window.__dontTouchOnRewardedComplete();",
                            null
                        )
                    }
                }

                override fun onAdFailedToShowFullScreenContent(error: AdError) {
                    rewardedAd = null
                    applyImmersiveMode()
                    loadRewardedAd()
                }
            }
            ad.show(this) {
                earned = true
            }
        }
        return true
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
        bannerAdView?.pause()
        webView.evaluateJavascript("if (window.__dontTouchPause) window.__dontTouchPause();", null)
        webView.onPause()
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
        bannerAdView?.resume()
        applyImmersiveMode()
        // Re-check Play purchases on resume (handles pending payments & multi-device restores)
        if (isBillingReady) {
            queryExistingPurchases(notifyResult = false)
        } else {
            connectBilling()
        }
        // Resume interrupted Play Store updates or detect newly downloaded flexible updates
        checkForPlayUpdate()
        webView.evaluateJavascript("if (window.__dontTouchResume) window.__dontTouchResume();", null)
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView.saveState(outState)
    }

    override fun onDestroy() {
        bannerAdView?.destroy()
        bannerAdView = null
        try { appUpdateManager?.unregisterListener(installStateListener) } catch (_: Exception) {}
        appUpdateManager = null
        billingClient?.endConnection()
        billingClient = null
        webView.removeJavascriptInterface("AndroidBridge")
        webView.destroy()
        super.onDestroy()
    }

    class AndroidBridge(private val activity: MainActivity, private val view: View) {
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

        @JavascriptInterface
        fun isAdsRemoved(): Boolean = activity.isAdsRemovedPref()

        @JavascriptInterface
        fun getCoffeePrice(): String = activity.getFormattedCoffeePrice()

        @JavascriptInterface
        fun purchaseRemoveAds(): Boolean = activity.launchCoffeePurchase()

        @JavascriptInterface
        fun getCoinPrice(sku: String): String = activity.getFormattedCoinPrice(sku)

        @JavascriptInterface
        fun purchaseCoins(sku: String): Boolean = activity.launchCoinPurchase(sku)

        @JavascriptInterface
        fun restorePurchases() {
            activity.queryExistingPurchases(notifyResult = true)
        }

        @JavascriptInterface
        fun showInterstitialAd(): Boolean = activity.showInterstitial()

        @JavascriptInterface
        fun showRewardedAd(): Boolean = activity.showRewarded()

        @JavascriptInterface
        fun signInWithGoogle() {
            activity.startGoogleSignIn()
        }

        @JavascriptInterface
        fun getAppVersionCode(): Int = BuildConfig.VERSION_CODE

        @JavascriptInterface
        fun getAppVersionName(): String = BuildConfig.VERSION_NAME

        @JavascriptInterface
        fun checkPlayUpdate() {
            activity.checkForPlayUpdate()
        }

        @JavascriptInterface
        fun startPlayUpdate(forceImmediate: Boolean): Boolean = activity.startPlayUpdate(forceImmediate)

        @JavascriptInterface
        fun completePlayUpdate() {
            activity.completePlayUpdate()
        }

        @JavascriptInterface
        fun openStorePage(url: String) {
            activity.openStorePage(url)
        }
    }
}
