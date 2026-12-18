/* AZLIVEDOT v2: red pulsing dot on the Academy "Live station" card while live_state.is_on. Display only. */
(function () {
  var live = false, raf = 0;
  var st = document.createElement('style');
  st.textContent = '.az-livedot{position:absolute;right:18px;top:50%;margin-top:-6px;width:12px;height:12px;border-radius:50%;background:#e5484d;pointer-events:none;animation:azld 1.4s infinite}@keyframes azld{0%{box-shadow:0 0 0 0 rgba(229,72,77,.65)}70%{box-shadow:0 0 0 9px rgba(229,72,77,0)}100%{box-shadow:0 0 0 0 rgba(229,72,77,0)}}';
  document.head.appendChild(st);
  function paint() {
    raf = 0;
    try {
      document.querySelectorAll('.az-livedot').forEach(function (d) {
        var p = d.parentElement;
        if (!live || !p || !/live\s*station/i.test(p.textContent)) d.remove();
      });
      if (!live) return;
      var all = document.querySelectorAll('b,span,div,h3');
      for (var i = 0; i < all.length; i++) {
        var e = all[i];
        if (e.children.length || !/^\s*live\s*station\s*$/i.test(e.textContent)) continue;
        var card = e.closest('button,a,.sec,.card');
        if (!card || card.querySelector('.az-livedot')) continue;
        if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
        var d = document.createElement('span'); d.className = 'az-livedot'; d.title = 'Live now';
        card.appendChild(d);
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
