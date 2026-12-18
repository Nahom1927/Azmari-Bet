/* AZNOTESTER: hide the floating "Tester access" button (display only). */
(function () {
  var raf = 0;
  function run() {
    raf = 0;
    try {
      var all = document.querySelectorAll('button,a,div,span');
      for (var i = 0; i < all.length; i++) {
        var e = all[i];
        if (e.hasAttribute('data-aznt') || e.children.length > 3) continue;
        var t = (e.textContent || '').replace(/[^\w ]/g, '').trim();
        if (!/^tester access$/i.test(t)) continue;
        var b = e.closest('button,a') || e;
        var p = b;
        while (p && p !== document.body && getComputedStyle(p).position !== 'fixed') p = p.parentElement;
        var target = (p && p !== document.body && (p.textContent || '').length < 60) ? p : b;
        target.setAttribute('data-aznt', '1');
        target.style.setProperty('display', 'none', 'important');
      }
    } catch (x) {}
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(run); })
    .observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(run, 300);
})();
