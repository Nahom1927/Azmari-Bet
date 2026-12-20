/* AZNOTESTER: hides the floating "Tester access" button (display only; nothing is removed). */
(function () {
  var st = document.createElement('style');
  st.textContent = '.az-no-tester{display:none!important}';
  document.head.appendChild(st);
  var raf = 0;
  function sweep() {
    raf = 0;
    document.querySelectorAll('button,a,div').forEach(function (e) {
      if (e.classList.contains('az-no-tester') || e.children.length > 3) return;
      var t = (e.textContent || '').trim();
      if (t.length < 30 && /tester\s*access/i.test(t) && getComputedStyle(e).position === 'fixed') e.classList.add('az-no-tester');
    });
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(sweep); })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  sweep();
})();
