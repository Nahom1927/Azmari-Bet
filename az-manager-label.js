/* AZMANAGER: shows "Band Manager" where the card label says "Leader". Display only. */
(function () {
  var RX = /^(\s*(?:👤\s*)?)leader(\s*)$/i, raf = 0;
  function run() {
    raf = 0;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      if (RX.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(RX, '$1Band Manager$2');
    }
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(run); })
    .observe(document.body, { childList: true, subtree: true, characterData: true });
  run();
})();
