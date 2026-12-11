/* az-admin-links v1: Admin shortcut card on the More page. Shown only to the admin login. */
(function () {
  "use strict";
  var D = document, client = null, ok = false, box = null;
  var BASE = "https://nahom1927.github.io/Azmari-Bet/";
  var LINKS = [
    ["Posts", "admin-posts.html"], ["Orders", "admin.html"], ["Legends", "admin-legends.html"],
    ["Students", "admin-students.html"], ["Shop", "admin-shop.html"], ["Portal", "portal/"]
  ];
  var st = D.createElement("style");
  st.textContent =
    "#azadm{margin:12px 0;padding:12px;border:1px solid rgba(160,205,255,.15);border-radius:14px;background:rgba(12,28,66,.45);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#fff}" +
    "#azadm .h{font-weight:700;font-size:15px;margin-bottom:10px}" +
    "#azadm .g{display:grid;grid-template-columns:1fr 1fr;gap:8px}" +
    "#azadm a{display:flex;align-items:center;justify-content:center;min-height:44px;border:1px solid rgba(160,205,255,.25);border-radius:12px;background:rgba(11,42,107,.6);color:#fff;text-decoration:none;font:600 14px system-ui;-webkit-tap-highlight-color:transparent;touch-action:manipulation}" +
    "#azadm a:active{transform:scale(.95)}";
  D.head.appendChild(st);

  function digits(s) { return String(s || "").replace(/\D/g, "").slice(-9); }
  function mine(u) {
    if (String((u && u.email) || "").toLowerCase() === "yheys898184@gmail.com") return true;
    var ph = [u && u.phone, u && u.user_metadata && u.user_metadata.phone];
    try { if (typeof acct !== "undefined" && acct) ph.push(acct.phone); } catch (x) {}
    return ph.some(function (p) { return digits(p) === "911898184"; });
  }
  function build() {
    var b = D.createElement("section"); b.id = "azadm";
    var h = D.createElement("div"); h.className = "h"; h.textContent = "Admin";
    var g = D.createElement("div"); g.className = "g";
    LINKS.forEach(function (l) {
      var a = D.createElement("a");
      a.textContent = l[0]; a.href = BASE + l[1]; a.target = "_blank"; a.rel = "noopener";
      g.appendChild(a);
    });
    b.appendChild(h); b.appendChild(g);
    return b;
  }
  function isMore() {
    try { if (typeof view !== "undefined" && view === "more") return true; } catch (x) {}
    return !!D.querySelector('.azn-bar[data-mode="more"]');
  }
  function place() {
    if (!ok || !isMore()) { if (box && box.parentNode) box.parentNode.removeChild(box); return; }
    if (!box) box = build();
    /* azadm-top */
    var main = D.querySelector("main"), top = D.querySelector('.azn-bar[data-mode="more"]');
    if (!main) return;
    while (top && top.parentElement && top.parentElement !== main) top = top.parentElement;
    if (top && top.parentElement === main) { if (box.parentNode !== main || box.previousElementSibling !== top) main.insertBefore(box, top.nextSibling); }
    else if (main.firstChild !== box) main.insertBefore(box, main.firstChild);
  }
  function check() {
    client.auth.getUser().then(function (r) {
      var u = r && r.data && r.data.user;
      if (!u || u.is_anonymous || !mine(u)) { ok = false; place(); return; }
      client.rpc("az_is_admin").then(function (a) {
        if (a && a.data === true) { ok = true; place(); return; }
        client.rpc("azs_is_admin").then(function (b) { ok = !!(b && b.data === true); place(); }, function () { ok = false; place(); });
      }, function () { ok = false; place(); });
    }, function () { ok = false; place(); });
  }
  var tries = 0, wait = setInterval(function () {
    if (!window.azSupabase) { if (++tries > 100) clearInterval(wait); return; }
    clearInterval(wait);
    client = window.azSupabase;
    check();
    if (client.auth && client.auth.onAuthStateChange) client.auth.onAuthStateChange(function () { setTimeout(check, 0); });
    setInterval(place, 800);
    D.addEventListener("visibilitychange", function () { if (!D.hidden) check(); });
  }, 300);
})();
