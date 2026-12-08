(function () {
  var busy = false, queued = false;
  function isCreate() {
    var t = document.body ? document.body.innerText : "";
    return t.indexOf("One account for Academy") > -1 && t.indexOf("Create account") > -1;
  }
  function closeIt() {
    var els = document.querySelectorAll("h1,h2,h3,div,span,p");
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.children.length === 0 && e.textContent.trim() === "Create account" && e.offsetParent) {
        var p = e;
        for (var k = 0; k < 8 && p; k++, p = p.parentElement) {
          var btns = p.querySelectorAll("button");
          for (var j = 0; j < btns.length; j++) {
            var b = btns[j], tx = btns[j].textContent.trim();
            if (tx === "\u00d7" || tx === "\u2715" || tx === "x" || /close/i.test(b.getAttribute("aria-label") || "")) { b.click(); return; }
          }
        }
      }
    }
  }
  function fix() {
    queued = false;
    if (busy || !isCreate()) return;
    busy = true;
    try {
      if (window.azAccount && typeof window.azAccount.open === "function") window.azAccount.open("login");
      else closeIt();
    } catch (e) { try { closeIt(); } catch (e2) { } }
    setTimeout(function () { busy = false; if (isCreate()) { try { closeIt(); } catch (e) { } } }, 600);
  }
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(fix); } }
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  schedule();
})();
