(function () {
  function add() {
    var all = document.querySelectorAll("p,div,span,small");
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (e.children.length || !/^\s*(Welcome back|One account for Academy)/.test(e.textContent)) continue;
      var card = e.parentElement;
      while (card && card !== document.body && !card.querySelector('input[type="password"]')) card = card.parentElement;
      if (!card || card === document.body || card.querySelector(".azgg")) continue;
      var b = document.createElement("button");
      b.type = "button"; b.className = "azgg"; b.textContent = "Continue with Google";
      b.style.cssText = "display:block;width:100%;box-sizing:border-box;margin:14px 0 0;padding:13px;border-radius:30px;border:1px solid #9bb4d4;background:#fff;color:#0b1f4d;font-weight:700;font-size:15px;cursor:pointer";
      b.onclick = async function () {
        var c = window.azSupabase;
        if (!c) { alert("Sign-in is not ready. Reload and try again."); return; }
        var r = await c.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname } });
        if (r.error) alert(r.error.message);
      };
      card.appendChild(b);
    }
  }
  new MutationObserver(add).observe(document.documentElement, { childList: true, subtree: true });
  add();
})();
