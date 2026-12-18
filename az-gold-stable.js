/* AZGOLDSTABLE: Golden Badge and its gold background stop animating (display only). */
(function () {
  var st = document.createElement('style');
  st.textContent =
    '.azb-gold,.azb-gold::before,.azb-gold::after,[data-azgold],[data-azgold]::before,[data-azgold]::after,[data-azgold] *{animation:none!important;transition:none!important;filter:none!important;will-change:auto!important}' +
    '[data-azgold]{transform:none!important;opacity:1!important}';
  document.head.appendChild(st);
  var raf = 0;
  function run() {
    raf = 0;
    try {
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        if (n.nodeValue.indexOf('Golden Badge') < 0) continue;
        var e = n.parentElement;
        if (!e || e.hasAttribute('data-azgold') || /^(SCRIPT|STYLE)$/.test(e.tagName)) continue;
        e.setAttribute('data-azgold', '1');
        if (e.parentElement && e.parentElement.children.length < 4 && !e.parentElement.classList.contains('azb-card')) e.parentElement.setAttribute('data-azgold', '1');
      }
    } catch (x) {}
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(run); })
    .observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(run, 500);
})();
