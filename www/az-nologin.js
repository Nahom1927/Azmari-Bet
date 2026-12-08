/* Removes the old "Student login" box and opens the new login instead */
(function () {
  var hits = 0, t0 = Date.now();
  function topFixed(n) {
    var f = null;
    for (var e = n; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
      try { if (getComputedStyle(e).position === "fixed") f = e; } catch (x) { }
    }
    return f;
  }
  function scan(n) {
    if (!n || n.nodeType !== 1) return;
    var txt = n.textContent || "";
    if (txt.indexOf("Student login") < 0 || txt.length > 3000) return;
    var f = topFixed(n), p = f && f.parentNode, prev = f && f.previousElementSibling;
    if (f) f.remove(); else n.style.display = "none";
    if (prev && prev.children.length === 0 && !(prev.textContent || "").trim()) {
      try {
        if (getComputedStyle(prev).position === "fixed" &&
            prev.offsetWidth >= window.innerWidth - 2 && prev.offsetHeight >= window.innerHeight - 2) prev.remove();
      } catch (x) { }
    }
    if (Date.now() - t0 > 3000) { hits = 0; t0 = Date.now(); }
    if (++hits <= 4 && window.azAuth && window.azAuth.open) {
      setTimeout(function () { try { window.azAuth.open("login"); } catch (e) { } }, 0);
    }
  }
  new MutationObserver(function (ms) {
    ms.forEach(function (m) { for (var i = 0; i < m.addedNodes.length; i++) scan(m.addedNodes[i]); });
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
