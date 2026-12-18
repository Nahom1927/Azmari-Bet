/* AZLIVEDOT v3: red pulsing dot right after the "Live station" text while live_state.is_on. Display only. */
(function () {
  var live = false, raf = 0;
  var st = document.createElement('style');
  st.textContent = '.az-livedot{display:inline-block;width:10px;height:10px;margin-left:8px;border-radius:50%;background:#e5484d;vertical-align:middle;pointer-events:none;animation:azld 1.4s infinite}@keyframes azld{0%{box-shadow:0 0 0 0 rgba(229,72,77,.65)}70%{box-shadow:0 0 0 8px rgba(229,72,77,0)}100%{box-shadow:0 0 0 0 rgba(229,72,77,0)}}';
  document.head.appendChild(st);
  function paint() {
    raf = 0;
    try {
      document.querySelectorAll('.az-livedot').forEach(function (d) {
        var p = d.parentElement;
        if (!live || !p || !/^\s*live\s*station\s*$/i.test(p.textContent)) d.remove();
      });
      if (!live) return;
      var all = document.querySelectorAll('b,span,div,h3');
      for (var i = 0; i < all.length; i++) {
        var e = all[i];
        if (e.querySelector('.az-livedot') || e.children.length || !/^\s*live\s*station\s*$/i.test(e.textContent)) continue;
        var d = document.createElement('span'); d.className = 'az-livedot'; d.title = 'Live now';
        e.appendChild(d);
      }
    } catch (x) {}
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(paint); }
  function check() {
    var c = window.azSupabase; if (!c) return;
    c.from('live_state').select('is_on').eq('is_on', true).limit(1).then(function (r) {
      if (r && !r.error) { live = !!(r.data && r.data.length); schedule(); }
    }, function () {});
  }
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  setInterval(check, 15000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  setTimeout(check, 1200);
})();
