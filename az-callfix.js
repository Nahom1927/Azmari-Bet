/* AZCALLFIX: Call / Call Now on band cards dials the band's number directly (tel:). */
(function () {
  function d9(v) { return String(v == null ? '' : v).replace(/\D/g, '').slice(-9); }
  function numberFor(btn, card) {
    var n = '', els = card.querySelectorAll('[data-bnd-p],[data-aze-p],[data-bcall],[data-bcall2],a[href^="tel:"]');
    for (var i = 0; i < els.length && n.length < 9; i++) {
      var e = els[i];
      n = d9(e.getAttribute('data-bnd-p') || e.getAttribute('data-aze-p') || e.getAttribute('data-bcall') || e.getAttribute('data-bcall2') || (e.getAttribute('href') || '').replace(/^tel:/, ''));
    }
    if (n.length < 9) {
      var nm = ((card.querySelector('.azb-name') || {}).textContent || '').trim().toLowerCase(), P = window.AZ_PUBLIC_POSTS || [];
      for (var j = 0; j < P.length; j++) {
        var p = P[j];
        if (p && p.kind === 'band' && p.data && String(p.data.band_name || '').trim().toLowerCase() === nm) { n = d9(p.author_phone || p.data.con); if (n.length === 9) break; }
      }
    }
    return n.length === 9 ? '+251' + n : '';
  }
  document.addEventListener('click', function (e) {
    var t = e.target, b = t && t.closest && t.closest('.azb-card a,.azb-card button');
    if (!b) return;
    var txt = (b.textContent || '').trim();
    if (!(b.classList.contains('azn-call') || b.classList.contains('az-callnow') || (txt.length < 30 && /^[^\p{L}]*call/iu.test(txt)))) return;
    var card = b.closest('.azb-card'), num = card && numberFor(b, card);
    if (!num) return;
    e.preventDefault(); e.stopImmediatePropagation();
    location.href = 'tel:' + num;
  }, true);
})();
