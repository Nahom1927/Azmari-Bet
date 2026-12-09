/* Legends speed: lazy, async thumbnails (look unchanged) */
(function () {
  var q = 0;
  function fix() {
    q = 0;
    var r = document.getElementById("lgpro");
    if (!r) return;
    var im = r.querySelectorAll("img");
    for (var i = 0; i < im.length; i++) {
      var m = im[i];
      if (!m.hasAttribute("decoding")) m.setAttribute("decoding", "async");
      if (!m.hasAttribute("loading") && m.closest(".lp-row")) m.setAttribute("loading", "lazy");
    }
  }
  function sched() { if (!q) q = requestAnimationFrame(fix); }
  new MutationObserver(sched).observe(document.documentElement, { childList: true, subtree: true });
  var s = document.createElement("style");
  s.textContent = "#lgpro .lp-row{content-visibility:auto;contain-intrinsic-size:auto 120px}";
  document.head.appendChild(s);
  sched();
})();
