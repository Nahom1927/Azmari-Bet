/* AZKBD: the login sheet follows the visible area above the keyboard (never covered, scrolls inside, focused field in view). */
(function () {
  var st = document.createElement('style');
  st.textContent =
    '#azu{top:var(--azvt,0px)!important;bottom:auto!important;height:var(--azvh,100%)!important}' +
    '#azu .c{max-height:calc(var(--azvh,100vh) - 16px)!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch}';
  document.head.appendChild(st);
  var root = document.documentElement;
  function sync() {
    var v = window.visualViewport;
    root.style.setProperty('--azvh', Math.round(v ? v.height : window.innerHeight) + 'px');
    root.style.setProperty('--azvt', Math.round(v ? v.offsetTop : 0) + 'px');
  }
  sync();
  if (window.visualViewport) { visualViewport.addEventListener('resize', sync); visualViewport.addEventListener('scroll', sync); }
  window.addEventListener('resize', sync); window.addEventListener('orientationchange', function () { setTimeout(sync, 300); });
  document.addEventListener('focusin', function (e) {
    var t = e.target;
    if (!t || !t.closest || !t.closest('#azu') || !/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    setTimeout(sync, 150);
    setTimeout(function () { try { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) {} }, 380);
  });
})();
