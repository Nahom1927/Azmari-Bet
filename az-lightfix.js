/* Bright mode: make faint white chip text dark. Dark mode is untouched. */
(function () {
  "use strict";
  var D = document, st = D.createElement("style"), done = {}, q = 0;
  D.head.appendChild(st);
  var WORDS = { Masinko: 1, Krar: 1, Morning: 1, Afternoon: 1, Evening: 1, Weekend: 1, University: 1, Adult: 1, Piano: 1, Keyboard: 1, Vocal: 1, Drums: 1 };
  function sel(e) {
    var c = (e.className && e.className.baseVal === undefined ? String(e.className) : "").trim().split(/\s+/).filter(Boolean);
    if (c.length) return e.tagName.toLowerCase() + "." + c.join(".");
    var p = e.parentElement, pc = p && p.className ? String(p.className).trim().split(/\s+/).filter(Boolean) : [];
    return (pc.length ? p.tagName.toLowerCase() + "." + pc.join(".") + " > " : "") + e.tagName.toLowerCase();
  }
  function scan() {
    q = 0;
    var els = D.querySelectorAll("button,label,span,a,div,li");
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.children.length || !WORDS[(e.textContent || "").trim()]) continue;
      var s = sel(e);
      if (done[s]) continue;
      done[s] = 1;
      st.textContent += "html[data-theme=light] " + s + ",html[data-theme=light] " + s + " *{color:#0d1b3a!important;-webkit-text-fill-color:#0d1b3a!important;opacity:1!important}\n";
    }
  }
  new MutationObserver(function () { if (!q) q = requestAnimationFrame(scan); }).observe(D.documentElement, { childList: true, subtree: true });
  scan();
})();
