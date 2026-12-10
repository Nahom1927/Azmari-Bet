/* az-owner.js - registers the logged-in account with the chat as soon as the app opens, so owners get their inbox and counter */
(function () {
  "use strict";
  var D = document, done = "";
  function acct() {
    try { var a = JSON.parse(localStorage.getItem("acct") || "null"); return a && a.name && a.phone ? a : null; } catch (e) { return null; }
  }
  function bar(m) {
    if (D.getElementById("azo-bar")) return;
    var b = D.createElement("div"); b.id = "azo-bar"; b.textContent = m;
    b.style.cssText = "position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:2147483000;background:#7a1f1f;color:#fff;border:1px solid #ffb4b4;border-radius:12px;padding:10px 14px;font:700 13px system-ui,sans-serif;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,.5)";
    b.onclick = function () { b.remove(); };
    D.body.appendChild(b); setTimeout(function () { if (b.parentNode) b.remove(); }, 9000);
  }
  async function reg() {
    var c = window.azSupabase || window.azSb, a = acct();
    if (!c || !a) return;
    try {
      var s = await c.auth.getSession();
      if (!s.data.session) { try { await c.auth.signInAnonymously(); } catch (e) {} s = await c.auth.getSession(); }
      if (!s.data.session) return;
      var sig = s.data.session.user.id + "|" + a.name + "|" + a.phone;
      if (sig === done) return;
      var h = await c.rpc("evx_hello", { p_name: a.name, p_phone: a.phone });
      if (h && h.error) { if (/valid phone/i.test(String(h.error.message))) bar("Add a valid phone number to your account to receive messages"); return; }
      done = sig;
      try { D.dispatchEvent(new Event("visibilitychange")); } catch (e) {}
    } catch (e) {}
  }
  function start() { setTimeout(reg, 1500); setTimeout(reg, 6000); setInterval(reg, 60000); }
  if (D.body) start(); else D.addEventListener("DOMContentLoaded", start);
})();
