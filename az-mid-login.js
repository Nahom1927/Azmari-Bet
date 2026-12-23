/* AZMIDLOGIN: the login / create-account card opens in the middle of the screen. Other sheets unchanged. */
(function () {
  var st = document.createElement('style');
  st.textContent = 'html body .sheet.az-mid{align-items:center!important;padding:env(safe-area-inset-top,0) 12px env(safe-area-inset-bottom,0)!important;box-sizing:border-box}' +
    'html body .sheet.az-mid>div{border-radius:20px!important;margin:0 auto!important;max-height:calc(100dvh - 24px)!important}';
  document.head.appendChild(st);
  var raf = 0;
  function run() {
    raf = 0;
    document.querySelectorAll('.sheet:not(.az-mid)').forEach(function (s) {
      if (s.querySelector('[aria-label="Email login"],#azin,#azout,#aze,.aznew')) s.classList.add('az-mid');
    });
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(run); })
    .observe(document.documentElement, { childList: true, subtree: true });
  run();
})();
