/* AZKBDDEBUG v2: temporary readout while a login-card field is focused. */
(function () {
  var d = null, iv = 0, BUILD = '__BUILD__';
  function ver() {
    var m = navigator.userAgent;
    return 'Android ' + ((m.match(/Android ([\d.]+)/) || [])[1] || '?') + ' WebView ' + ((m.match(/Chrome\/(\d+)/) || [])[1] || '?');
  }
  function num() {
    var v = window.visualViewport, c = document.querySelector('#azu .c'), r = c && c.getBoundingClientRect(), mv = document.querySelector('meta[name=viewport]');
    return 'build ' + BUILD + ' | ' + ver() + ' | screen ' + screen.height + ' inner ' + innerHeight + ' visual ' + Math.round(v ? v.height : 0) + ' | sheet ' + Math.round(r ? r.height : 0) + ' | cover ' + (mv && /viewport-fit=cover/.test(mv.content) ? 'YES' : 'no');
  }
  document.addEventListener('focusin', function (e) {
    if (!e.target.closest || !e.target.closest('#azu')) return;
    if (!d) { d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:2147483647;background:#fff;color:#000;font:11px/1.3 monospace;padding:3px;pointer-events:none'; document.body.appendChild(d); }
    clearInterval(iv); iv = setInterval(function () { d.textContent = num(); }, 300);
  });
  document.addEventListener('focusout', function () {
    setTimeout(function () {
      var a = document.activeElement;
      if (!a || !a.closest || !a.closest('#azu')) { clearInterval(iv); if (d) { d.remove(); d = null; } }
    }, 400);
  });
})();
