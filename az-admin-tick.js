/* AZTICK v2: green tick only after the NAME of an admin account (email listed in az_verified_emails).
   Matches picture owner id AND profile name, so event titles never get a tick. Display only. */
(function () {
  var ver = {}, tries = 0, raf = 0;
  var RX = /\/storage\/v1\/object\/public\/avatars\/([0-9a-f-]{36})\//i;
  var TICK = '<svg class="az-vt" viewBox="0 0 24 24" width="16" height="16" aria-label="Admin verified" style="vertical-align:-3px;margin-left:5px"><circle cx="12" cy="12" r="11" fill="#22c55e"/><path d="M6.5 12.5l3.5 3.5 7.5-8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function load() {
    var c = window.azSupabase;
    if (!c || !c.rpc) { if (++tries < 60) setTimeout(load, 1000); return; }
    c.rpc('az_verified_ids').then(function (r) {
      if (!r || r.error || !Array.isArray(r.data)) return;
      var m = {}; r.data.forEach(function (x) { if (x && x.user_id && x.name) m[String(x.user_id).toLowerCase()] = norm(x.name); });
      ver = m; run();
    }, function () {});
  }
  function run() {
    raf = 0;
    try {
      document.querySelectorAll('svg[aria-label="Verified"]').forEach(function (s) { s.remove(); });
      document.querySelectorAll('[data-azv]').forEach(function (e) { e.removeAttribute('data-azv'); });
      document.querySelectorAll('b[data-azv2]').forEach(function (b) {
        if (!b.querySelector('.az-vt')) b.removeAttribute('data-azv2');
      });
      document.querySelectorAll('button.av[data-act="prof"]').forEach(function (b) {
        var i = b.querySelector('img'), m = i && RX.exec(i.currentSrc || i.src || ''); if (!m) return;
        var want = ver[m[1].toLowerCase()]; if (!want) return;
        var nm = b.parentElement && b.parentElement.querySelector('b');
        if (!nm || nm.getAttribute('data-azv2')) return;
        var own = norm(nm.firstChild && nm.firstChild.nodeType === 3 ? nm.firstChild.nodeValue : nm.textContent);
        if (own !== want) return;
        nm.setAttribute('data-azv2', '1');
        nm.insertAdjacentHTML('beforeend', TICK);
      });
    } catch (e) {}
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(run); })
    .observe(document.documentElement, { childList: true, subtree: true });
  setInterval(load, 60000); setTimeout(load, 1500);
})();
