package com.jawk.popeyebreaker;

import android.os.Bundle;
import androidx.activity.OnBackPressedCallback;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        immersive();
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() {
                if (getBridge() == null || getBridge().getWebView() == null) {
                    fallback();
                    return;
                }
                getBridge().getWebView().evaluateJavascript(
                    "(typeof window.jawkBack === 'function' && window.jawkBack())",
                    result -> { if (!"true".equals(result)) fallback(); }
                );
            }
            private void fallback() {
                setEnabled(false);
                getOnBackPressedDispatcher().onBackPressed();
                setEnabled(true);
            }
        });
    }
    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) immersive();
    }
    private void immersive() {
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.hide(WindowInsetsCompat.Type.systemBars());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
    }

    @Override public void onPause() {
        if (getBridge() != null) getBridge().triggerWindowJSEvent("jawk-app-inactive");
        super.onPause();
    }
    @Override public void onResume() {
        super.onResume();
        if (getBridge() != null) getBridge().triggerWindowJSEvent("jawk-app-active");
        immersive();
    }
}
