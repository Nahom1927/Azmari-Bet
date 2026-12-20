package com.nahom1927.azmaribet;

import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  private static final int DARK = Color.parseColor("#03070F");

  private void paintBars() {
    try {
      Window w = getWindow();
      w.clearFlags(WindowManager.LayoutParams.FLAG_TRANSLUCENT_NAVIGATION | WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS);
      w.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
      w.setStatusBarColor(DARK);
      w.setNavigationBarColor(DARK);
      if (Build.VERSION.SDK_INT >= 28) w.setNavigationBarDividerColor(DARK);
      if (Build.VERSION.SDK_INT >= 29) { w.setNavigationBarContrastEnforced(false); w.setStatusBarContrastEnforced(false); }
      View d = w.getDecorView();
      d.setBackgroundColor(DARK);
      int f = d.getSystemUiVisibility();
      f &= ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
      if (Build.VERSION.SDK_INT >= 26) f &= ~View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
      d.setSystemUiVisibility(f);
    } catch (Exception e) { }
  }

  @Override
  public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    try { getBridge().getWebView().getSettings().setTextZoom(100); } catch (Exception e) { }
    paintBars();
    try {
      getBridge().getWebView().setBackgroundColor(DARK);
      View content = findViewById(android.R.id.content);
      if (content != null) {
        content.setBackgroundColor(DARK);
        if (Build.VERSION.SDK_INT >= 35) {
          ViewCompat.setOnApplyWindowInsetsListener(content, (v, insets) -> {
            Insets b = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
            v.setPadding(b.left, b.top, b.right, b.bottom);
            return WindowInsetsCompat.CONSUMED;
          });
          ViewCompat.requestApplyInsets(content);
        }
      }
    } catch (Exception e) { }
  }

  @Override
  public void onResume() {
    super.onResume();
    paintBars();
  }
}
