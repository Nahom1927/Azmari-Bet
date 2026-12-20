/* AZKBDDEBUG: temporary on-screen numbers while a login field is focused. Remove after use. */
(function () {
  var d = null, iv = 0;
  function num() {
    var v = window.visualViewport, c = document.querySelector('#azu .c'), r = c && c.getBoundingClientRect();
    return 'inner ' + innerHeight + ' | visual ' + Math.round(v ? v.height : 0) + ' | top ' + Math.round(v ? v.offsetTop : 0) + ' | sheet ' + Math.round(r ? r.height : 0) + ' y' + Math.round(r ? r.top : 0) + ' | --azvh ' + getComputedStyle(document.documentElement).getPropertyValue('--azvh');
  }
  document.addEventListener('focusin', function (e) {
    if (!e.target.closest || !e.target.closest('#azu')) return;
    if (!d) { d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:2147483647;background:#fff;color:#000;font:11px monospace;padding:3px;pointer-events:none'; document.body.appendChild(d); }
    clearInterval(iv); iv = setInterval(function () { d.textContent = num(); }, 300);
  });
  document.addEventListener('focusout', function () { setTimeout(function () { if (!document.activeElement || !document.activeElement.closest || !document.activeElement.closest('#azu')) { clearInterval(iv); if (d) { d.remove(); d = null; } } }, 400); });
})();
