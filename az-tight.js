/* AZTIGHT: removes unused space (empty blocks, oversized gaps, footer padding) in all sections. Spacing only. */
(function () {
  var st = document.createElement('style');
  st.textContent =
    'main>*,#view>*{min-height:0!important}' +
    'p:empty,div:empty:not([id]):not([class*="av"]):not([class*="dot"]):not([class*="bar"]):not([class*="img"]){display:none}' +
    '.card,.sec,.tile{margin-top:8px!important;margin-bottom:8px!important}' +
    'footer,.azfoot,[class*="foot"]{margin-top:8px!important;margin-bottom:0!important;padding-top:8px!important;padding-bottom:8px!important}' +
    'main{padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))!important}';
  document.head.appendChild(st);

  var raf = 0;
  function visible(e) { return e.offsetHeight > 0; }
  function empty(e) {
    if ((e.textContent || '').trim()) return false;
    if (e.querySelector('img,video,canvas,svg,input,select,textarea,button,iframe,audio,picture')) return false;
    var s = getComputedStyle(e);
    if (s.backgroundImage !== 'none' || s.borderTopWidth !== '0px' || s.position === 'fixed' || s.position === 'absolute') return false;
    var bg = s.backgroundColor;
    return bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent';
  }
  function run() {
    raf = 0;
    try {
      document.querySelectorAll('main>*,#view>*,main>*>*,#view>*>*').forEach(function (e) {
        if (e.getAttribute('data-azt')) return;
        if (visible(e) && e.offsetHeight > 12 && empty(e)) { e.style.setProperty('display', 'none', 'important'); e.setAttribute('data-azt', '1'); }
      });
    } catch (x) {}
  }
  new MutationObserver(function () { if (!raf) raf = setTimeout(run, 400); })
    .observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(run, 1500);
})();
