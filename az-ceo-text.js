/* AZCEO: shows "SE/CEO" wherever the visible text says "CTO" (all footers, all pages). */
(function () {
  var RE = /\bCTO\b/gi, raf = 0;
  function fix() {
    raf = 0;
    try {
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        var p = n.parentElement;
        if (!p || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(p.tagName)) continue;
        if (RE.test(n.nodeValue)) { RE.lastIndex = 0; n.nodeValue = n.nodeValue.replace(RE, 'SE/CEO'); }
        RE.lastIndex = 0;
      }
    } catch (e) {}
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(fix); }
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  setTimeout(fix, 300);
})();
