(function () {
  function isLogin(t) {
    return t.indexOf("Email or phone") > -1 && t.indexOf("Continue with Google") > -1 &&
      t.indexOf("Password") > -1 && t.indexOf("My account") < 0 && t.length < 2500;
  }
  function topFixed(n) {
    var f = null;
    for (var e = n; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
      try { if (getComputedStyle(e).position === "fixed") f = e; } catch (x) { }
    }
    return f;
  }
  function run() {
    var hid = document.querySelectorAll("[data-azhl]");
    for (var i = 0; i < hid.length; i++) {
      if (!isLogin(hid[i].textContent || "")) { hid[i].style.removeProperty("display"); hid[i].removeAttribute("data-azhl"); }
    }
    var ins = document.querySelectorAll("input[type=password],#azid");
    for (var j = 0; j < ins.length; j++) {
      var f = topFixed(ins[j]);
      if (f && !f.hasAttribute("data-azhl") && isLogin(f.textContent || "")) {
        f.setAttribute("data-azhl", "1");
        f.style.setProperty("display", "none", "important");
      }
    }
  }
  new MutationObserver(run).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("visibilitychange", run);
  window.addEventListener("pageshow", run);
  run();
})();
