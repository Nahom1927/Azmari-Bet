/* AZMICNATIVE: in the installed app, "Start listening" asks for the microphone, then starts by itself. */
(function () {
  if (!window.AzNative) return;
  var waiting = null;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.azt-go');
    if (!b || window.AzNative.micOk()) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    if (!b.parentNode.querySelector('.azt-why')) { var w = document.createElement('p'); w.className = 'azt-why'; w.textContent = 'Azmari uses the microphone only to tune your instrument. Tap Allow.'; w.style.cssText = 'margin:8px 0;text-align:center'; b.parentNode.insertBefore(w, b.nextSibling); }
    window.AzNative.askMic();
    if (waiting) clearInterval(waiting);
    var n = 0;
    waiting = setInterval(function () {
      if (window.AzNative.micOk()) { clearInterval(waiting); waiting = null; var g = document.querySelector('.azt-go'); if (g) g.click(); }
      else if (++n > 60) { clearInterval(waiting); waiting = null; }
    }, 500);
  }, true);
})();
