/* AZNATIVEGEO: in the Android app, location uses the Capacitor Geolocation plugin (real Android permission prompt). Web unchanged. */
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var G = (C.Plugins || {}).Geolocation, g = navigator.geolocation;
  if (!G || !g) return;
  var orig = g.getCurrentPosition.bind(g);
  function ok(p) { return p && (p.location === "granted" || p.coarseLocation === "granted"); }
  g.getCurrentPosition = function (success, fail, opts) {
    (async function () {
      try {
        var p = await G.checkPermissions();
        if (!ok(p)) p = await G.requestPermissions();
        if (!ok(p)) { if (fail) fail({ code: 1, message: "denied" }); return; }
        var r = await G.getCurrentPosition({ enableHighAccuracy: !opts || opts.enableHighAccuracy !== false, timeout: (opts && opts.timeout) || 15000 });
        if (success) success(r);
      } catch (e) { orig(success, fail, opts); }
    })();
  };
})();
