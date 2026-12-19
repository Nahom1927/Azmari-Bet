/* AZOWNERPIC v2: band card circle shows the owner's account picture (azb_list). Retries until the client is ready. */
(function () {
  var map = {}, tries = 0;
  function ok(u) { return /^https:\/\/rnqizccrzbolsynfsxbu\.supabase\.co\/storage\//.test(u || ''); }
  function key(s) { return String(s || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function load() {
    var c = window.azSupabase;
    if (!c || !c.rpc) { if (++tries < 60) setTimeout(load, 1000); return; }
    c.rpc('azb_list').then(function (r) {
      if (!r || r.error || !Array.isArray(r.data)) return;
      var m = {};
      r.data.forEach(function (a) { if (a.name && ok(a.owner_pic)) m[key(a.name)] = a.owner_pic; });
      map = m; run();
    }, function () {});
  }
  function circle(c) {
    return [].slice.call(c.querySelectorAll('img')).filter(function (i) {
      var w = i.offsetWidth; return w >= 24 && w <= 84 && Math.abs(w - i.offsetHeight) <= 2 && !i.closest('.azsl');
    })[0];
  }
  function run() {
    try {
      document.querySelectorAll('#view .azb-card').forEach(function (c) {
        var u = map[key((c.querySelector('.azb-name') || {}).textContent)];
        if (!u) return;
        var im = circle(c);
        if (im && im.getAttribute('data-azop') !== u) { im.src = u; im.removeAttribute('srcset'); im.setAttribute('data-azop', u); }
      });
    } catch (e) {}
  }
  setInterval(run, 1000); setInterval(load, 30000); load();
})();
