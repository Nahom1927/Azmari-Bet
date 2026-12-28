/* AZPRESENCE: pings az_ping every 60 s while the app is visible, so the user counts as online. */
(function () {
  var tries = 0;
  function ping() {
    if (document.hidden) return;
    var c = window.azSupabase;
    if (!c || !c.rpc) { if (++tries < 60) setTimeout(ping, 1000); return; }
    try { c.rpc('az_ping').then(function () {}, function () {}); } catch (e) {}
  }
  setInterval(ping, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) ping(); });
  ping();
})();
