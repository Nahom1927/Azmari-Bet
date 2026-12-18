/* AZNOARROW: hide back arrows inside the Store ad view (display only, X stays). */
(function () {
  var st = document.createElement('style');
  st.textContent = '.az-back-wrap,.az-back,[data-aznoarrow]{display:none!important}';
  document.head.appendChild(st);
  var raf = 0;
  function run() {
    raf = 0;
    try {
      var cb = [].find.call(document.querySelectorAll('button'), function (b) { return /^\s*chat with seller\s*$/i.test(b.textContent); });
      if (!cb) return;
      var card = cb;
      while (card && card !== document.body && getComputedStyle(card).position !== 'fixed') card = card.parentElement;
      if (!card || card === document.body) return;
      [].forEach.call(card.querySelectorAll('button,a,div,span'), function (e) {
        var t = e.textContent.trim(), l = (e.getAttribute('aria-label') || '') + ' ' + (e.className && e.className.baseVal === undefined ? e.className : '');
        if ((e.children.length === 0 && /^[<‹←❮〈«]$/.test(t)) || /\b(back|arrow)\b/i.test(l)) e.setAttribute('data-aznoarrow', '1');
      });
    } catch (x) {}
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(run); })
    .observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(run, 500);
})();
