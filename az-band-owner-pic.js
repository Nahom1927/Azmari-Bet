/* AZOWNERPIC: band card circle shows the owner's account picture (from azb_list), for every viewer. */
(function () {
  var map = {};
  function ok(u) { return /^https:\/\/rnqizccrzbolsynfsxbu\.supabase\.co\/storage\//.test(u || ''); }
  function load() {
    var c = window.azSupabase; if (!c || !c.rpc) return;
    c.rpc('azb_list').then(function (r) {
      if (!r || r.error || !Array.isArray(r.data)) return;
      var m = {};
      r.data.forEach(function (a) { if (a.name && ok(a.owner_pic)) m[String(a.name).trim().toLowerCase()] = a.owner_pic; });
      map = m; run();
    }, function () {});
  }
  function avatarImg(c) {
    return [].slice.call(c.querySelectorAll('img')).filter(function (i) {
      var w = i.offsetWidth; return w >= 24 && w <= 84 && Math.abs(w - i.offsetHeight) <= 2 && !i.closest('.azsl');
    })[0];
  }
  function run() {
    try {
      document.querySelectorAll('#view .azb-card').forEach(function (c) {
        var n = ((c.querySelector('.azb-name') || {}).textContent || '').trim().toLowerCase(), u = map[n];
        if (!u) return;
        var im = avatarImg(c);
        if (im && im.getAttribute('data-azop') !== u) { im.src = u; im.setAttribute('data-azop', u); }
      });
    } catch (e) {}
  }
  setInterval(run, 1500); setInterval(load, 60000); setTimeout(load, 1500);
})();
