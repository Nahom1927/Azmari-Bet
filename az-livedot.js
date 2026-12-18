/* AZLIVEDOT: red pulsing dot on Academy "Video lessons" while a live session is on (live_state.is_on). Display only. */
(function () {
  var live = false, raf = 0;
  var st = document.createElement('style');
  st.textContent = '.az-livedot{display:inline-block;width:10px;height:10px;margin:0 6px 0 0;border-radius:50%;background:#e5484d;vertical-align:middle;box-shadow:0 0 0 0 rgba(229,72,77,.7);animation:azld 1.4s infinite}@keyframes azld{0%{box-shadow:0 0 0 0 rgba(229,72,77,.65)}70%{box-shadow:0 0 0 9px rgba(229,72,77,0)}100%{box-shadow:0 0 0 0 rgba(229,72,77,0)}}';
  document.head.appendChild(st);
  function paint() {
    raf = 0;
    try {
      if (!live) { document.querySelectorAll('.az-livedot').forEach(function (d) { d.remove(); }); return; }
      var all = document.querySelectorAll('b,span,div,h3,button,a');
      for (var i = 0; i < all.length; i++) {
        var e = all[i];
        if (e.querySelector('.az-livedot') || e.children.length > 1) continue;
        var t = (e.textContent || '').trim();
        if (t.length < 30 && /video\s*lessons?/i.test(t) && !e.querySelector('b,div')) {
          var d = document.createElement('span'); d.className = 'az-livedot'; d.title = 'Live now';
          e.insertBefore(d, e.firstChild);
        }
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
