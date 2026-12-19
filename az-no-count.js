/* AZNOCOUNT: hides the "0/3" counter inside "Add photo" boxes (display only). */
(function () {
  var raf = 0;
  function run() {
    raf = 0;
    document.querySelectorAll('div,label,button,span').forEach(function (b) {
      if (b.children.length > 3 || !/add photo/i.test(b.textContent) || b.textContent.length > 40) return;
      var w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        if (/^\s*\d+\s*\/\s*\d+\s*$/.test(n.nodeValue)) {
          if (n.parentElement !== b && n.parentElement.textContent.trim() === n.nodeValue.trim()) n.parentElement.style.display = 'none';
          else n.nodeValue = '';
        }
      }
    });
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(run); })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  run();
})();
