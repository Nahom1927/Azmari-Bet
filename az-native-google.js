/* AZNATIVEGOOGLE: in the Android app, Google login opens in the phone browser and returns by app link. Web is unchanged. */
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var SCHEME = "com.nahom1927.azmaribet://auth", P = C.Plugins || {};
  window.azIsNative = true;
  window.azNativeRedirect = function () { return SCHEME; };
  window.azNativeGoogle = async function (a, o) {
    var r = await a.signInWithOAuth({ provider: "google", options: Object.assign({}, o, { skipBrowserRedirect: true }) });
    if (r.error) return r;
    if (r.data && r.data.url && P.Browser) await P.Browser.open({ url: r.data.url });
    return r;
  };
  async function handle(url) {
    if (!url || url.indexOf(SCHEME) !== 0) return;
    try { if (P.Browser) await P.Browser.close(); } catch (e) {}
    var c = window.azSupabase; if (!c) return;
    var qs = new URLSearchParams((url.split("?")[1] || "").split("#")[0]);
    var hs = new URLSearchParams(url.split("#")[1] || "");
    try {
      if (qs.get("code")) await c.auth.exchangeCodeForSession(qs.get("code"));
      else if (hs.get("access_token") && hs.get("refresh_token")) await c.auth.setSession({ access_token: hs.get("access_token"), refresh_token: hs.get("refresh_token") });
    } catch (e) {}
    location.reload();
  }
  if (P.App) P.App.addListener("appUrlOpen", function (e) { handle(e.url); });
})();
