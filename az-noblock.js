/* AZNOBLOCK: text messages never block buttons. Toasts/banners are click-through; alert() becomes a self-hiding banner. */
(function () {
  var box = null, timer = 0, last = '', at = 0;
  window.alert = function (m) {
    try {
      m = String(m == null ? '' : m); var n = Date.now();
      if (m === last && n - at < 5000) return; last = m; at = n;
      if (box) box.remove();
      box = document.createElement('div'); box.textContent = m; box.setAttribute('data-aznb', '1');
      box.style.cssText = 'position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:2147483647;pointer-events:none;padding:14px 16px;border-radius:14px;background:#0b5cad;color:#fff;font:15px/1.4 system-ui,sans-serif;text-align:center;box-shadow:0 8px 30px rgba(0,0,0,.5)';
      (document.body || document.documentElement).appendChild(box);
      clearTimeout(timer); timer = setTimeout(function () { if (box) { box.remove(); box = null; } }, 4000);
    } catch (e) {}
  };
  var st = document.createElement('style');
  st.textContent = '#aznote,#azlimit,#azn2-t,#az-adm-t,[data-aznb],.az-msg-free{pointer-events:none!important}';
  document.head.appendChild(st);
  var raf = 0;
  function sweep() {
    raf = 0;
    var all = document.body ? document.body.children : [];
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (e.getAttribute('data-aznbdone') || e.tagName === 'SCRIPT' || e.tagName === 'STYLE') continue;
      var cs = getComputedStyle(e);
      if (cs.position !== 'fixed' || cs.pointerEvents === 'none') continue;
      if (e.getAttribute('role') === 'dialog' || e.getAttribute('aria-modal')) continue;
      if (e.querySelector('button,input,select,textarea,a,[onclick],[role=button]') || e.onclick) continue;
      var r = e.getBoundingClientRect(), t = (e.textContent || '').trim();
      if (!t || t.length > 220 || r.height > innerHeight * 0.4 || r.width < 40) continue;
      e.style.pointerEvents = 'none'; e.setAttribute('data-aznbdone', '1');
    }
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(sweep); })
    .observe(document.documentElement, { childList: true });
})();
