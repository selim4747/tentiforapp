package dev.pages.tentiforapp;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.webkit.WebView;

import androidx.activity.OnBackPressedCallback;

import com.getcapacitor.BridgeActivity;
import com.getcapacitor.JSObject;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;

public class MainActivity extends BridgeActivity {
    private static final AtomicLong ROUTE_SEQ = new AtomicLong(1);
    private final List<JSObject> pendingRouteQueue = new ArrayList<>();
    private OnBackPressedCallback backCallback;

    @Override
    public void onCreate(Bundle state) {
        registerPlugin(TentiforNativePlugin.class);
        createNotificationChannel();
        super.onCreate(state);
        registerPredictiveBackHandler();
        handleRouteIntent(getIntent());
    }

    private void registerPredictiveBackHandler() {
        backCallback = new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView webView = getBridge() == null ? null : getBridge().getWebView();
                if (webView == null) {
                    triggerDefaultBack();
                    return;
                }
                webView.evaluateJavascript(
                        "(function(){window.__tf62BackHandled=false;window.dispatchEvent(new Event('tentifor-back-button'));return window.__tf62BackHandled?'1':'0';})()",
                        value -> {
                            if (!"\"1\"".equals(value)) {
                                triggerDefaultBack();
                            }
                        });
            }
        };
        getOnBackPressedDispatcher().addCallback(this, backCallback);
    }

    private void triggerDefaultBack() {
        if (backCallback != null) backCallback.setEnabled(false);
        try {
            getOnBackPressedDispatcher().onBackPressed();
        } finally {
            if (backCallback != null) backCallback.setEnabled(true);
        }
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationChannel channel = new NotificationChannel(
                "tentiforapp",
                "TentiFor bildirimleri",
                NotificationManager.IMPORTANCE_HIGH
        );
        channel.setDescription("TentiFor kişisel bildirimleri");
        channel.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
        NotificationManager manager = getSystemService(NotificationManager.class);
        if (manager != null) manager.createNotificationChannel(channel);
    }

    @Override
    public void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleRouteIntent(intent);
    }

    @Override
    public void onResume() {
        super.onResume();
        WebView webView = getBridge() == null ? null : getBridge().getWebView();
        if (webView != null) {
            webView.postDelayed(() ->
                    webView.evaluateJavascript("window.dispatchEvent(new Event('capacitorResume'));", null), 120);
        }
    }

    public List<JSObject> consumePendingRoutes() {
        synchronized (pendingRouteQueue) {
            List<JSObject> snapshot = new ArrayList<>(pendingRouteQueue);
            pendingRouteQueue.clear();
            return snapshot;
        }
    }

    private void handleRouteIntent(Intent intent) {
        if (intent == null) return;
        String route = intent.getStringExtra("tentifor_route");
        boolean shared = Intent.ACTION_SEND.equals(intent.getAction())
                || (Intent.ACTION_VIEW.equals(intent.getAction()) && intent.getData() != null);
        if ((route == null || route.isEmpty()) && shared) route = "#/fan";
        if (route == null || route.isEmpty()) return;

        String id = "r-" + System.currentTimeMillis() + "-" + ROUTE_SEQ.getAndIncrement();
        String title = intent.getStringExtra(Intent.EXTRA_TITLE);
        String text = intent.getStringExtra(Intent.EXTRA_TEXT);
        String mime = intent.getType();
        String uri = intent.getDataString();

        JSObject payload = new JSObject();
        payload.put("id", id);
        payload.put("route", route);
        payload.put("title", title == null ? "" : title);
        payload.put("text", text == null ? "" : text);
        payload.put("mime", mime == null ? "" : mime);
        payload.put("uri", uri == null ? "" : uri);

        synchronized (pendingRouteQueue) {
            if (pendingRouteQueue.size() >= 10) pendingRouteQueue.remove(0);
            pendingRouteQueue.add(payload);
        }

        WebView webView = getBridge() == null ? null : getBridge().getWebView();
        if (webView == null) return;

        String detail = "{id:" + org.json.JSONObject.quote(id)
                + ",route:" + org.json.JSONObject.quote(route)
                + ",title:" + org.json.JSONObject.quote(title == null ? "" : title)
                + ",text:" + org.json.JSONObject.quote(text == null ? "" : text)
                + ",mime:" + org.json.JSONObject.quote(mime == null ? "" : mime)
                + ",uri:" + org.json.JSONObject.quote(uri == null ? "" : uri) + "}";
        String script = "(function(d){if(window.__tfQueueNativeRoute)window.__tfQueueNativeRoute(d);else{window.__tfPendingNativeRoutes=window.__tfPendingNativeRoutes||[];window.__tfPendingNativeRoutes.push(d);}})(" + detail + ");";
        webView.postDelayed(() -> webView.evaluateJavascript(script, null), 180);
    }
}
