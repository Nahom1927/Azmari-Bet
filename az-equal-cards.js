/* AZEQUAL: on PC, cards in the same grid row get equal height. Phones unchanged. */
(function () {
  var st = document.createElement('style');
  st.textContent = '@media(min-width:900px){.az-eqp{align-items:stretch!important;align-content:stretch!important}' +
    '.az-eqc{height:auto!important;align-self:stretch!important;box-sizing:border-box}}';
  document.head.appendChild(st);
  var raf = 0;
  function scan() {
    raf = 0;
    document.querySelectorAll('button,a,[role="button"]').forEach(function (s) {
      if (!/^share$/i.test((s.textContent || '').trim())) return;
      var c = s, p = s.parentElement;
      for (var i = 0; i < 8 && p && p !== document.body; i++) {
        var d = getComputedStyle(p);
        var multi = d.display === 'grid' || (d.display === 'flex' && d.flexWrap !== 'nowrap');
        if (multi && p.children.length >= 2 && c.offsetWidth >= 200) {
          p.classList.add('az-eqp'); c.classList.add('az-eqc'); return;
        }
        c = p; p = p.parentElement;
      }
    });
  }
  new MutationObserver(function () { if (!raf) raf = setTimeout(scan, 300); })
    .observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(scan, 1200);
})();
