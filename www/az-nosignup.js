(function () {
  function fix() {
    var b = document.getElementById("azgo");
    if (b && b.getAttribute("data-a") === "signup" && window.azAccount && typeof window.azAccount.open === "function") {
      try { window.azAccount.open("login"); } catch (e) { }
    }
  }
  new MutationObserver(fix).observe(document.documentElement, { childList: true, subtree: true });
  fix();
})();
