/* AZSASI: animated SASI Developers logo in the footer "Developed by" card (display only). */
(function () {
  var st = document.createElement('style');
  st.textContent = '.az-sasi{display:block;margin:8px auto;width:min(86%,280px);height:auto;background:#06142e;border:1px solid rgba(56,189,248,.35);border-radius:16px;padding:6px}.card.dev.az-sasi-on h3{display:none}';
  document.head.appendChild(st);
  var raf = 0;
  function put() {
    raf = 0;
    document.querySelectorAll('.card.dev').forEach(function (c) {
      if (c.querySelector('.az-sasi')) return;
      var im = document.createElement('img');
      im.className = 'az-sasi'; im.alt = 'SASI Developers'; im.decoding = 'async';
      im.onload = function () { c.classList.add('az-sasi-on'); };
      im.src = 'images/sasi-logo-animated.svg?v=1';
      var mu = c.querySelector('.mu');
      if (mu && mu.nextSibling) c.insertBefore(im, mu.nextSibling); else c.insertBefore(im, c.firstChild);
    });
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(put); })
    .observe(document.documentElement, { childList: true, subtree: true });
  put();
})();
