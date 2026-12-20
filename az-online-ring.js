/* AZRING: profile circles get a green ring while that user is online (pinged < 2 min ago), black otherwise. Display only. */
(function () {
  var GREEN = '#22c55e', BLACK = '#000', online = {}, tries = 0;
  var RX = /\/storage\/v1\/object\/public\/avatars\/([0-9a-f-]{36})\//i;
  function load() {
    var c = window.azSupabase;
    if (!c || !c.rpc) { if (++tries < 60) setTimeout(load, 1000); return; }
    c.rpc('az_online_ids').then(function (r) {
      if (!r || r.error || !Array.isArray(r.data)) return;
      var m = {}; r.data.forEach(function (id) { m[String(id).toLowerCase()] = 1; });
      online = m; run();
    }, function () {});
  }
  function run() {
    var net = navigator.onLine !== false;
    document.querySelectorAll('img').forEach(function (i) {
      var m = RX.exec(i.currentSrc || i.src || ''); if (!m) return;
      var w = i.offsetWidth; if (w < 24 || w > 140 || Math.abs(w - i.offsetHeight) > 3) return;
      if (getComputedStyle(i).borderRadius === '0px' && !i.closest('.av,.ib,.azb-card')) return;
      var on = net && online[m[1].toLowerCase()];
      i.style.setProperty('border', '1.5px solid ' + (on ? GREEN : BLACK), 'important');
      i.style.setProperty('box-shadow', 'none', 'important');
      var bt = i.closest('button.av[data-act="prof"]'); if (bt) { bt.classList.toggle('az-on', !!on); i.style.setProperty('border', '0', 'important'); }
    });
  }
  setInterval(run, 2000); setInterval(load, 30000);
  window.addEventListener('online', load); window.addEventListener('offline', run);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
  setTimeout(load, 2500);
})();
