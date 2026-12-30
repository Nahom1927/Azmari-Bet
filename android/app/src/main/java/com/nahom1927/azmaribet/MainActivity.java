package com.nahom1927.azmaribet;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    azDark();
    try { getBridge().getWebView().getSettings().setTextZoom(100); } catch (Exception e) { }
    try { /* azBars */ android.view.Window w = getWindow(); w.setStatusBarColor(0xFF060B1A); w.setNavigationBarColor(0xFF060B1A); } catch (Exception e) { }
  }

  @Override
  public void onWindowFocusChanged(boolean focus) {
    super.onWindowFocusChanged(focus);
    if (focus) azDark();
  }

  private void azDark() {
    try {
      android.view.Window w = getWindow();
      w.getDecorView().setBackgroundColor(0xFF060B1A);
      w.setStatusBarColor(0xFF060B1A);
      w.setNavigationBarColor(0xFF060B1A);
      androidx.core.view.WindowInsetsControllerCompat b = androidx.core.view.WindowCompat.getInsetsController(w, w.getDecorView());
      b.setAppearanceLightStatusBars(false);
      b.setAppearanceLightNavigationBars(false);
      getBridge().getWebView().setBackgroundColor(0xFF060B1A);
    } catch (Exception e) { }
  }
}
