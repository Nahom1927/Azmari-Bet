package com.nahom1927.azmaribet;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    try { getBridge().getWebView().getSettings().setTextZoom(100); } catch (Exception e) { }
    try { /* azBars */ android.view.Window w = getWindow(); w.setStatusBarColor(0xFF03070F); w.setNavigationBarColor(0xFF03070F); androidx.core.view.WindowInsetsControllerCompat c = androidx.core.view.WindowCompat.getInsetsController(w, w.getDecorView()); c.setAppearanceLightStatusBars(false); c.setAppearanceLightNavigationBars(false); } catch (Exception e) { }
  }
}
