package com.nahom1927.azmaribet;

import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    try { getBridge().getWebView().getSettings().setTextZoom(100); } catch (Exception e) { }
    /* azBars: dark behind the system bars on every Android version (edge-to-edge safe) */
    try {
      int dark = Color.parseColor("#06142e");
      Window w = getWindow();
      w.getDecorView().setBackgroundColor(dark);
      try { w.setStatusBarColor(dark); w.setNavigationBarColor(dark); } catch (Exception e) { }
      View web = getBridge().getWebView();
      web.setBackgroundColor(dark);
      if (web.getParent() instanceof View) ((View) web.getParent()).setBackgroundColor(dark);
      View root = findViewById(android.R.id.content);
      if (root != null) root.setBackgroundColor(dark);
    } catch (Exception e) { }
  }
}
