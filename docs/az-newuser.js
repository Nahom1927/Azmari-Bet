(function () {
  "use strict";
  var tries = 0;
  function acct() { try { return JSON.parse(localStorage.getItem("acct") || "null"); } catch (e) { return null; } }
  function tick() {
    if (++tries > 60) return;
    if (document.getElementById("azsplash")) return setTimeout(tick, 300);
    if (acct()) return;
    var sb = window.azSupabase;
    if (!window.azAccount || !sb) return setTimeout(tick, 300);
    sb.auth.getSession().then(function (r) {
      if (r && r.data && r.data.session) return;
      window.__azNew = true;
      window.azAccount.open("signup");
    }).catch(function () { });
  }
  setTimeout(tick, 300);
})();
