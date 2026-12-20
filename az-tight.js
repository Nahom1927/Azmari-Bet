/* AZTIGHT v2: removes the doubled bottom space (link margin + #view padding). Spacing only. */
(function () {
  var st = document.createElement('style');
  st.textContent =
    '#view{padding-bottom:calc(56px + env(safe-area-inset-bottom,0px))!important}' +
    '#view a[href*="policy" i],#view a[data-act*="policy" i]{margin-bottom:8px!important}';
  document.head.appendChild(st);
  function fix() {
    document.querySelectorAll('#view a,#view p,#view div').forEach(function (e) {
      if (e.children.length > 1 || !/payment policy/i.test(e.textContent)) return;
      if (parseFloat(getComputedStyle(e).marginBottom) >= 40) e.style.setProperty('margin-bottom', '8px', 'important');
    });
  }
  new MutationObserver(function () { setTimeout(fix, 200); }).observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(fix, 1000);
})();
