/* az-parent-guest v1: colored "new school messages" pill, also for guests. Shows only a count. */
(function () {
  "use strict";
  var D = document, COLOR = "#ff5aa5", TK = "az_pc_gtoken", client = null, pill = null, loggedIn = false, dismissed = -1;
  var st = D.createElement("style");
  st.textContent =
    "#azpc-pill{position:fixed;left:50%;transform:translateX(-50%);bottom:90px;z-index:99999;max-width:90%;padding:10px 16px;border-radius:999px;" +
    "background:" + COLOR + ";color:#fff;font:600 14px system-ui;box-shadow:0 0 16px " + COLOR + ";cursor:pointer;text-align:center;touch-action:manipulation}";
  D.head.appendChild(st);
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function token() { var t = ls(TK); return t && /^[0-9a-f]{32}$/.test(t) ? t : null; }
  function makeToken() {
    var a = new Uint8Array(16); crypto.getRandomValues(a);
    var t = Array.prototype.map.call(a, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
    ls(TK, t); return t;
  }
  function show(n) {
    if (!n || n === dismissed || D.getElementById("azpc")) { if (pill && pill.parentNode) pill.parentNode.removeChild(pill); return; }
    if (!pill) {
      pill = D.createElement("div"); pill.id = "azpc-pill";
      pill.onclick = function () { dismissed = pill.__n; if (pill.parentNode) pill.parentNode.removeChild(pill); };
    }
    pill.__n = n;
    pill.textContent = "\uD83D\uDCAC " + n + " new school message" + (n > 1 ? "s" : "") + (loggedIn ? " - open Academy" : " - log in to read");
    if (!pill.parentNode) D.body.appendChild(pill);
  }
  function poll() {
    var t = token();
    if (!t) { show(0); return; }
    client.rpc("az_guest_unread", { p_token: t }).then(function (r) { show(r && !r.error ? (r.data || 0) : 0); });
  }
  function sync() {
    client.auth.getUser().then(function (r) {
      var u = r && r.data && r.data.user;
      loggedIn = !!(u && !u.is_anonymous);
      if (loggedIn && window.crypto && crypto.getRandomValues) {
        var t = token() || makeToken();
        client.rpc("az_guest_register", { p_token: t }).then(poll, poll);
      } else poll();
    }, poll);
  }
  var tries = 0, wait = setInterval(function () {
    if (!window.azSupabase) { if (++tries > 100) clearInterval(wait); return; }
    clearInterval(wait);
    client = window.azSupabase;
    sync();
    if (client.auth && client.auth.onAuthStateChange) client.auth.onAuthStateChange(function () { setTimeout(sync, 0); });
    setInterval(function () { if (!D.hidden) poll(); }, 60000);
    D.addEventListener("visibilitychange", function () { if (!D.hidden) poll(); });
  }, 300);
})();
