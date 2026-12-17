/* AZLOOK: green "location added" button + professional Submit ad button (styling only). */
(function () {
  var st = document.createElement('style');
  st.textContent =
    '.az-submit{display:block!important;width:100%!important;height:52px!important;margin-top:12px!important;border:0!important;border-radius:26px!important;background:linear-gradient(90deg,#2ad0ff,#1a8cff)!important;color:#04121f!important;font:800 16px/1 -apple-system,system-ui,"Segoe UI",Roboto,sans-serif!important;letter-spacing:.2px;box-shadow:0 8px 22px rgba(26,140,255,.35)!important;cursor:pointer;transition:transform .12s,box-shadow .12s,opacity .12s}' +
    '.az-submit:active{transform:scale(.98);box-shadow:0 3px 10px rgba(26,140,255,.35)!important}' +
    '.az-submit:disabled{opacity:.5;box-shadow:none!important;cursor:not-allowed}' +
    '.az-loc-ok{background:linear-gradient(90deg,#22c55e,#16a34a)!important;color:#fff!important;border-color:#16a34a!important;font-weight:700!important}';
  document.head.appendChild(st);

  var last = null, ok = false, raf = 0;
  var LOC = /location|📍/i;

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button');
    if (b && LOC.test(b.textContent || '') && !/added/i.test(b.textContent)) last = b;
  }, true);

  function mark() {
    ok = true;
    if (last && last.isConnected) paint(last);
  }
  function paint(b) {
    if (!b.classList.contains('az-loc-ok')) b.classList.add('az-loc-ok');
    if (!/✓/.test(b.textContent)) b.textContent = '✓ Location added';
  }
  try {
    var g = navigator.geolocation, orig = g.getCurrentPosition.bind(g);
    g.getCurrentPosition = function (success, fail, opts) {
      return orig(function (p) { mark(); if (success) success(p); }, fail, opts);
    };
  } catch (e) {}

  function sweep() {
    raf = 0;
    var panel = document.querySelector('.azp-panel');
    if (!panel) { ok = false; last = null; }
    document.querySelectorAll('button').forEach(function (b) {
      var t = (b.textContent || '').trim();
      if (/^submit ad$/i.test(t) || /^✓?\s*submit ad/i.test(t)) { if (!b.classList.contains('az-submit')) b.classList.add('az-submit'); }
      else if (ok && panel && LOC.test(t) && b.closest('form') === panel.closest('form')) paint(b);
    });
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(sweep); })
    .observe(document.documentElement, { childList: true, subtree: true });
  sweep();
})();
