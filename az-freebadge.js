/* AZFREEBADGE: "Free ads left" pill pinned bottom-left, 80% size, no movement (display only). */
(function () {
  var st = document.createElement('style');
  st.textContent = '[data-azfb]{position:fixed!important;left:10px!important;right:auto!important;top:auto!important;bottom:calc(env(safe-area-inset-bottom,0px) + 10px)!important;transform:scale(.8)!important;transform-origin:left bottom!important;transition:none!important;animation:none!important;pointer-events:none!important;margin:0!important;z-index:50!important}';
  document.head.appendChild(st);
  function run() {
    try {
      var all = document.querySelectorAll('div,span');
      for (var i = 0; i < all.length; i++) {
        var e = all[i];
        if (e.children.length || e.hasAttribute('data-azfb')) continue;
        if (/^\s*Free ads left/i.test(e.textContent)) {
          e.setAttribute('data-azfb', '1');
          if (e.parentNode !== document.body) document.body.appendChild(e);
        }
      }
    } catch (x) {}
  }
  setInterval(run, 1500); setTimeout(run, 500);
})();
