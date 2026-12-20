/* AZTICK: green verified tick next to the name of verified accounts (az_verified_ids), on post cards and band cards. Display only. */
(function () {
  var ids = {}, tries = 0, raf = 0;
  var RX = /\/storage\/v1\/object\/public\/avatars\/([0-9a-f-]{36})\//i;
  var TICK = '<svg viewBox="0 0 24 24" width="16" height="16" aria-label="Verified" style="vertical-align:-3px;margin-left:5px"><circle cx="12" cy="12" r="11" fill="#22c55e"/><path d="M6.5 12.5l3.5 3.5 7.5-8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function load() {
    var c = window.azSupabase;
    if (!c || !c.rpc) { if (++tries < 60) setTimeout(load, 1000); return; }
    c.rpc('az_verified_ids').then(function (r) {
      if (!r || r.error || !Array.isArray(r.data)) return;
      var m = {}; r.data.forEach(function (id) { m[String(id).toLowerCase()] = 1; }); ids = m; run();
    }, function () {});
  }
  function put(nameEl, uid) {
    if (!nameEl || nameEl.getAttribute('data-azv')) return;
    var ok = ids[uid]; if (!ok) return;
    nameEl.setAttribute('data-azv', '1');
    nameEl.insertAdjacentHTML('beforeend', TICK);
  }
  function run() {
    raf = 0;
    try {
      document.querySelectorAll('button.av[data-act="prof"]').forEach(function (b) {
        var i = b.querySelector('img'), m = i && RX.exec(i.currentSrc || i.src || ''); if (!m) return;
        var row = b.parentElement, nm = row && row.querySelector('b');
        put(nm, m[1].toLowerCase());
      });
      document.querySelectorAll('#view .azb-card').forEach(function (c) {
        var nm = c.querySelector('.azb-name'); if (!nm) return;
        var im = [].slice.call(c.querySelectorAll('img')).filter(function (x) { return RX.test(x.currentSrc || x.src || ''); })[0];
        var m = im && RX.exec(im.currentSrc || im.src); if (m) put(nm, m[1].toLowerCase());
      });
    } catch (e) {}
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(run); })
    .observe(document.documentElement, { childList: true, subtree: true });
  setInterval(load, 60000); setTimeout(load, 1500);
})();
