# Keep JavascriptInterface methods invoked from JS
-keepattributes JavascriptInterface
-keepclassmembers class com.donttouch.game.MainActivity$AndroidBridge {
    @android.webkit.JavascriptInterface <methods>;
}
