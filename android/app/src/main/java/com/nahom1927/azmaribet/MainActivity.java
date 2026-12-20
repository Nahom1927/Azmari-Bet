package com.nahom1927.azmaribet;

import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    try { getBridge().getWebView().getSettings().setTextZoom(100); } catch (Exception e) { }
    /* azBars v3: dark behind the system bars; app content stays inside the bars */
    try {
      final int dark = Color.parseColor("#06142e");
      Window w = getWindow();
      w.clearFlags(android.view.WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS | android.view.WindowManager.LayoutParams.FLAG_TRANSLUCENT_NAVIGATION);
      w.addFlags(android.view.WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
      View decor = w.getDecorView();
      decor.setBackgroundColor(dark);
      try { w.setStatusBarColor(dark); w.setNavigationBarColor(dark); } catch (Exception e) { }
      try {
        androidx.core.view.WindowInsetsControllerCompat c = WindowCompat.getInsetsController(w, decor);
        c.setAppearanceLightStatusBars(false);
        c.setAppearanceLightNavigationBars(false);
      } catch (Exception e) { }
      getBridge().getWebView().setBackgroundColor(dark);
      View content = findViewById(android.R.id.content);
      if (content != null) {
        content.setBackgroundColor(dark);
        ViewCompat.setOnApplyWindowInsetsListener(content, (v, insets) -> {
          Insets b = insets.getInsets(WindowInsetsCompat.Type.systemBars()
              | WindowInsetsCompat.Type.displayCutout());
          v.setPadding(b.left, b.top, b.right, b.bottom);
          return WindowInsetsCompat.CONSUMED;
        });
        ViewCompat.requestApplyInsets(content);
      }
    } catch (Exception e) { }
  }
}
