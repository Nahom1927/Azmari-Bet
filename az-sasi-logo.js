/* AZSASI v2: footer "Developed by" text, name/role and chips sit inside one SASI logo panel. Copyright line stays outside. */
(function () {
  var st = document.createElement('style');
  st.textContent =
    '.az-sasi-box{margin:8px auto;width:min(94%,340px);box-sizing:border-box;padding:12px 10px 14px;border-radius:18px;background:#06142e;border:1px solid rgba(56,189,248,.35);text-align:center;color:#fff}' +
    '.az-sasi-box .az-sasi{display:block;margin:4px auto;width:100%;max-width:280px;height:auto;background:none;border:0;padding:0}' +
    '.az-sasi-box .mu{color:#a5f3fc!important;opacity:.85;font-size:12px;letter-spacing:.14em;text-transform:uppercase;margin:0 0 2px}' +
    '.az-sasi-box .nz{color:#fff!important;font-weight:800;margin:6px 0 8px}' +
    '.az-sasi-box .cto{color:#60a5fa!important}' +
    '.az-sasi-box .chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}' +
    '.card.dev.az-sasi-on h3{display:none}';
  document.head.appendChild(st);
  var raf = 0;
  function put() {
    raf = 0;
    document.querySelectorAll('.card.dev').forEach(function (c) {
      if (c.querySelector('.az-sasi-box')) return;
      var box = document.createElement('div'); box.className = 'az-sasi-box';
      var im = document.createElement('img');
      im.className = 'az-sasi'; im.alt = 'SASI Developers'; im.decoding = 'async';
      im.onload = function () { c.classList.add('az-sasi-on'); };
      im.src = 'images/sasi-logo-animated.svg?v=1';
      var mu = c.querySelector('.mu'), nz = c.querySelector('.nz'), ch = c.querySelector('.chips');
      var anchor = mu || c.firstChild;
      c.insertBefore(box, anchor);
      if (mu) box.appendChild(mu);
      box.appendChild(im);
      if (nz) box.appendChild(nz);
      if (ch) box.appendChild(ch);
    });
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(put); })
    .observe(document.documentElement, { childList: true, subtree: true });
  put();
})();
