/* One reliable logout: every Log out / Sign out button wipes the saved login and reloads as a guest */
(function () {
  var OUT = "azb_signed_out";
  try { localStorage.removeItem(OUT); } catch (e) {}
  function wipe() {
    try {
      Object.keys(localStorage).forEach(function (k) {
        if (/^sb-.*-auth-token/.test(k) || k === "acct" || k === "azb_acct_keep") localStorage.removeItem(k);
      });
    } catch (e) {}
  }
  function isOut(t) {
    var b = t && t.closest && t.closest("button,a,[role=button]");
    if (!b) return false;
    if (b.id === "ao" || b.id === "azout" || b.id === "azc-lo") return true;
    var d = b.getAttribute("data-a");
    if (d === "logout" || d === "out") return true;
    return /^\s*(log\s?out|sign\s?out)\s*$/i.test(b.textContent || "");
  }
  document.addEventListener("click", function (e) {
    if (!isOut(e.target)) return;
    try { var sb = window.azSupabase; if (sb && sb.auth) sb.auth.signOut({ scope: "local" }).catch(function () {}); } catch (x) {}
    setTimeout(function () { wipe(); try { location.reload(); } catch (x) {} }, 700);
  }, true);
})();
