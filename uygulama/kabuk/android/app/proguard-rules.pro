# TentiFor Android R8 / ProGuard kuralları

# Capacitor köprüsü ve eklenti reflection koruması
-keep class com.getcapacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keepclassmembers class * {
    @com.getcapacitor.PluginMethod <methods>;
    @com.getcapacitor.annotation.ActivityCallback <methods>;
    @com.getcapacitor.annotation.PermissionCallback <methods>;
}

# TentiFor özel native sınıfları (Manifest + Capacitor Plugin + Widget)
-keep class dev.pages.tentiforapp.MainActivity { *; }
-keep class dev.pages.tentiforapp.TentiforNativePlugin { *; }
-keep class dev.pages.tentiforapp.TentiforWidgetProvider { *; }

# WebView JS arayüzleri
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
