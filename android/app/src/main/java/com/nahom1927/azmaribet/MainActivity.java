package com.nahom1927.azmaribet;

<<<<<<< HEAD
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    try { getBridge().getWebView().getSettings().setTextZoom(100); } catch (Exception e) { }
    try { /* azBars */ android.view.Window w = getWindow(); w.setStatusBarColor(0xFF03070F); w.setNavigationBarColor(0xFF03070F); } catch (Exception e) { }
  }
=======
import android.Manifest;
import android.content.Intent;
import android.net.Uri;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  private static final int DARK = Color.parseColor("#03070F");

  private void paintBars() {
    try {
      Window w = getWindow();
      w.clearFlags(WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS | WindowManager.LayoutParams.FLAG_TRANSLUCENT_NAVIGATION);
      w.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
      w.setStatusBarColor(DARK);
      w.setNavigationBarColor(DARK);
      if (Build.VERSION.SDK_INT >= 28) w.setNavigationBarDividerColor(DARK);
      w.getDecorView().setBackgroundColor(DARK);
      w.setBackgroundDrawableResource(android.R.color.black);
      View d = w.getDecorView();
      int f = d.getSystemUiVisibility() & ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
      if (Build.VERSION.SDK_INT >= 26) f &= ~View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
      d.setSystemUiVisibility(f);
    } catch (Exception e) { }
  }

  @Override
  public void onCreate(Bundle savedInstanceState) {
    try { setTheme(R.style.AppTheme_NoActionBar); } catch (Exception e) { }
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
            Insets b = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            v.setPadding(b.left, b.top, b.right, b.bottom);
            return WindowInsetsCompat.CONSUMED;
          });
          ViewCompat.requestApplyInsets(content);
        }
      }
    } catch (Exception e) { }
    try { getBridge().getWebView().addJavascriptInterface(new AzNative(), "AzNative"); } catch (Exception e) { }
  }

  private class AzNative {
    @JavascriptInterface
    public boolean micOk() {
      return ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
    }
    @JavascriptInterface
    public void askMic() {
      runOnUiThread(new Runnable() { public void run() {
        try {
          if (micOk()) return;
          android.content.SharedPreferences p = getSharedPreferences("azmic", 0);
          boolean asked = p.getBoolean("asked", false);
          if (asked && !ActivityCompat.shouldShowRequestPermissionRationale(MainActivity.this, Manifest.permission.RECORD_AUDIO)) {
            Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()));
            startActivity(i);
          } else {
            p.edit().putBoolean("asked", true).apply();
            ActivityCompat.requestPermissions(MainActivity.this, new String[] { Manifest.permission.RECORD_AUDIO }, 7);
          }
        } catch (Exception e) { }
      } });
    }
  }

  @Override
  public void onResume()
 { super.onResume(); paintBars(); }
>>>>>>> origin/main
}
