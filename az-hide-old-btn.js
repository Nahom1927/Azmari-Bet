/* AZOLDBTN v4: old band-card buttons get the same look as the new neon buttons. New buttons are never touched. */
(function () {
  var P = ['background-image','background-color','color','border-top-width','border-top-style','border-top-color','border-right-width','border-right-style','border-right-color','border-bottom-width','border-bottom-style','border-bottom-color','border-left-width','border-left-style','border-left-color','border-radius','box-shadow','font-family','font-size','font-weight','letter-spacing','text-transform','padding-top','padding-bottom','padding-left','padding-right','min-height'];
  var OLD = '#view .azb-card .azc-b,#view .azb-card .azb-btn[data-azb="book"]:not(.azn-call):not(.aze-b):not(.bnd-b)';
  var raf = 0;
  function run() {
    raf = 0;
    try {
      var ref = document.querySelector('#view .azb-card .aze-b.bnd-b.azn-tab');
      if (!ref || ref.offsetWidth === 0) return;
      var cs = getComputedStyle(ref), sig = P.map(function (k) { return cs.getPropertyValue(k); }).join('~');
      document.querySelectorAll(OLD).forEach(function (b) {
        if (b.__azsig === sig) return;
        b.__azsig = sig;
        P.forEach(function (k) { b.style.setProperty(k, cs.getPropertyValue(k), 'important'); });
        b.style.setProperty('filter', 'none', 'important');
        b.style.setProperty('display', 'inline-flex', 'important');
        b.style.setProperty('align-items', 'center', 'important');
        b.style.setProperty('justify-content', 'center', 'important');
      });
    } catch (e) {}
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(run); })
    .observe(document.documentElement, { childList: true, subtree: true });
  setInterval(run, 1500); setTimeout(run, 600);
})();
