/* Band Call button opens the phone dialer */
(function () {
  var SEL = 'a[data-bcall2],a[data-bcall],[data-bnd="call"],.azn-call,.az-callnow';
  function num(v) { var d = String(v || '').replace(/\D/g, '').slice(-9); return d.length === 9 ? '+251' + d : ''; }
  function dial(n) {
    var a = document.createElement('a');
    a.href = 'tel:' + n;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  window.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest(SEL);
    if (!b) return;
    var card = b.closest('.azb-card') || b.parentNode.parentNode;
    var n = num((b.getAttribute('href') || '').indexOf('tel:') === 0 ? b.getAttribute('href') : b.getAttribute('data-bnd-p'));
    var p = card.querySelector('[data-aze-p],[data-bnd-p]');
    if (!n && p) n = num(p.getAttribute('data-aze-p') || p.getAttribute('data-bnd-p'));
    var el = card.querySelector('[data-aze-id]');
    var id = b.getAttribute('data-bcall2') || b.getAttribute('data-bcall') || (el && el.getAttribute('data-aze-id'));
    var db = window.azSupabase || window.azSb;
    if (!n && !(id && db)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (n) return dial(n);
    db.rpc('bnd_call_number', { p_id: id }).then(function (r) {
      var m = num(r.data);
      if (m) dial(m); else alert('No phone number for this band');
    });
  }, true);
})();
