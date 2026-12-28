/* Neon VINYL / REVERSE / SCRATCH look for both decks. Changes style only, not position or size. */
(function () {
  var colors = { VINYL: '30,120,255', REVERSE: '255,35,45', SCRATCH: '255,205,20' };
  var css = document.createElement('style');
  css.textContent =
    '.az-neon{box-sizing:border-box!important;display:flex!important;align-items:center;justify-content:center;' +
    'padding:0!important;border:2px solid rgb(var(--c))!important;border-radius:22%/34%!important;' +
    'background:linear-gradient(rgba(var(--c),.3),rgba(var(--c),.08) 45%,rgba(var(--c),.3)),#07080d!important;' +
    'box-shadow:0 0 6px rgb(var(--c)),inset 0 0 7px rgba(var(--c),.9),0 0 0 2px #05060a!important;' +
    'color:#fff!important;font-family:Arial,sans-serif!important;font-weight:700!important;' +
    'text-shadow:0 0 4px rgba(255,255,255,.6);white-space:nowrap;touch-action:manipulation;' +
    '-webkit-tap-highlight-color:transparent;transition:none!important}' +
    '.az-neon:active,.az-neon.on,.az-neon.active,.az-neon.lit,.az-neon[aria-pressed="true"]{' +
    'background:rgb(var(--c))!important;box-shadow:0 0 16px 3px rgb(var(--c)),inset 0 0 8px #fff!important;' +
    'text-shadow:0 0 3px #000,0 0 3px #000}';
  document.head.appendChild(css);

  function paint() {
    document.querySelectorAll('button,div,span,a').forEach(function (el) {
      if (el.childElementCount) return;
      var name = el.textContent.trim().toUpperCase();
      if (!colors.hasOwnProperty(name)) return;
      var btn = el.closest('button') || el;
      if (btn.classList.contains('az-neon')) return;
      btn.style.setProperty('--c', colors[name]);
      btn.classList.add('az-neon');
    });
  }
  paint();
  new MutationObserver(paint).observe(document.body, { childList: true, subtree: true });
})();
