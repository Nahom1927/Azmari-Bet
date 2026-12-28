/* AZSCROLLFAST: smoother, faster scrolling (vertical + horizontal). Display only. */
(function () {
  var st = document.createElement('style');
  st.textContent =
    'html{scroll-behavior:auto!important;-webkit-text-size-adjust:100%}' +
    'html,body{overscroll-behavior-y:contain}' +
    '*{-webkit-tap-highlight-color:transparent}' +
    'body{-webkit-overflow-scrolling:touch}' +
    '[style*="overflow-x"],[style*="overflow: auto"],.scroll-x,.row-scroll{-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;touch-action:pan-x pan-y}' +
    '.card,.azb-card{content-visibility:auto;contain-intrinsic-size:auto 420px}' +
    'html.az-sc *,html.az-sc *::before,html.az-sc *::after{animation-play-state:paused!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}';
  document.head.appendChild(st);
  var t = 0, on = false, root = document.documentElement;
  function stop() { on = false; root.classList.remove('az-sc'); }
  function go() {
    if (!on) { on = true; root.classList.add('az-sc'); }
    clearTimeout(t); t = setTimeout(stop, 160);
  }
  window.addEventListener('scroll', go, { passive: true, capture: true });
  window.addEventListener('touchmove', go, { passive: true, capture: true });
  window.addEventListener('wheel', go, { passive: true, capture: true });
})();
