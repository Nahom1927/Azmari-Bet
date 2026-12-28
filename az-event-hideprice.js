/* AZNOPRICE: in the Event post form, hide price/payment text and relabel "Pay now" (display only). */
(function () {
  var raf = 0;
  function formRoot(btn) {
    var e = btn.parentElement;
    for (var i = 0; e && i < 10; i++, e = e.parentElement) {
      if (e.querySelector('[data-act="mp"][data-v="event"]')) return e;
    }
    return null;
  }
  function run() {
    raf = 0;
    document.querySelectorAll('button').forEach(function (b) {
      var t = (b.textContent || '').trim();
      if (!/^pay now/i.test(t) && b.getAttribute('data-azpp') !== '1') return;
      var root = formRoot(b);
      if (!root) return;
      if (b.getAttribute('data-azpp') !== '1') { b.textContent = 'Post event'; b.setAttribute('data-azpp', '1'); }
      root.querySelectorAll('*').forEach(function (el) {
        if (el === b || el.contains(b) || b.contains(el) || el.children.length) return;
        if (/^(INPUT|SELECT|TEXTAREA|LABEL|OPTION|BUTTON)$/.test(el.tagName)) return;
        var s = (el.textContent || '').trim();
        if (s.length > 80) return;
        if (/\d[\d,.]*\s*(birr|etb|br)\b/i.test(s) || /^(total|amount|fee|price|payment)\b/i.test(s)) el.style.display = 'none';
      });
    });
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(run); })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  run();
})();
