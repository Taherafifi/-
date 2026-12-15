package com.sufra.app;

import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ApkUpdaterPlugin.class);
        super.onCreate(savedInstanceState);
        applySafeArea();
    }

    private boolean dark() {
        int mode = getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        return mode == Configuration.UI_MODE_NIGHT_YES;
    }

    /**
     * مفيش حاجة تحت شريط الحالة: على الأجهزة اللي لسه بتخلي التطبيق جوه حدود النظام
     * بنسيب النظام يعمل ده بنفسه، وعلى أندرويد 15+ (edge-to-edge إجباري) بنحط
     * الحواف كـ padding على حاوية الـ WebView، فالموقع بيبدأ تحت الشريط بالظبط.
     */
    private void applySafeArea() {
        final Window w = getWindow();
        final int bg = dark() ? Color.parseColor("#16120F") : Color.parseColor("#F7F3EC");
        try {
            w.setBackgroundDrawable(new ColorDrawable(bg));
            w.setStatusBarColor(bg);
            w.setNavigationBarColor(bg);
            WindowInsetsControllerCompat c = WindowCompat.getInsetsController(w, w.getDecorView());
            c.setAppearanceLightStatusBars(!dark());
            c.setAppearanceLightNavigationBars(!dark());
            WindowCompat.setDecorFitsSystemWindows(w, true);
        } catch (Exception e) {
            // لو أي حاجة من دي مش مدعومة، الحواف تحت هتظبط الشغل
        }

        View web = null;
        try {
            web = getBridge().getWebView();
        } catch (Exception e) {
            return;
        }
        if (web == null) return;
        final View host = (web.getParent() instanceof View) ? (View) web.getParent() : web;

        ViewCompat.setOnApplyWindowInsetsListener(host, new androidx.core.view.OnApplyWindowInsetsListener() {
            @Override
            public WindowInsetsCompat onApplyWindowInsets(View v, WindowInsetsCompat insets) {
                Insets bars = insets.getInsets(
                        WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return insets;
            }
        });
        ViewCompat.requestApplyInsets(host);
    }
}
