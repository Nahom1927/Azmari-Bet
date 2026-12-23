/* AZTICK v3: green tick badge on the profile circle of admin accounts (email in az_verified_emails),
   on every post card and band card. Also a tick after the name when the name equals the admin's profile name. Display only. */
(function () {
  var ver = JSON.parse(localStorage.getItem("az_ver") || "{}"), tries = 0, raf = 0;
  var RX = /\/storage\/v1\/object\/public\/avatars\/([0-9a-f-]{36})\//i;
  var SVG = '<svg viewBox="0 0 24 24" width="100%" height="100%"><circle cx="12" cy="12" r="11" fill="#22c55e" stroke="#06142e" stroke-width="2"/><path d="M6.5 12.5l3.5 3.5 7.5-8" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var NAMETICK = '<svg class="az-vt" viewBox="0 0 24 24" width="16" height="16" aria-label="Admin verified" style="vertical-align:-3px;margin-left:5px"><circle cx="12" cy="12" r="11" fill="#22c55e"/><path d="M6.5 12.5l3.5 3.5 7.5-8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function load() {
    var c = window.azSupabase;
    if (!c || !c.rpc) { if (++tries < 60) setTimeout(load, 1000); return; }
    c.rpc('az_verified_ids').then(function (r) {
      if (!r || r.error || !Array.isArray(r.data)) return;
      var m = {}; r.data.forEach(function (x) { if (x && x.user_id) m[String(x.user_id).toLowerCase()] = norm(x.name); });
      ver = m; localStorage.setItem("az_ver", JSON.stringify(m)); run();
    }, function () {});
  }
  function badge(target, uid) {
    var host = target.parentElement; if (!host) return;
    var b = target.__azvb;
    if (!b || !b.isConnected) {
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      b = document.createElement('span'); b.className = 'az-vb'; b.setAttribute('aria-label', 'Admin verified');
      b.style.cssText = 'position:absolute;width:16px;height:16px;z-index:3;pointer-events:none';
      b.innerHTML = SVG; host.appendChild(b); target.__azvb = b;
    }
    var l = (target.offsetLeft + target.offsetWidth - 14) + 'px', t = (target.offsetTop + target.offsetHeight - 14) + 'px';
    if (b.style.left !== l) b.style.left = l;
    if (b.style.top !== t) b.style.top = t;
  }
  function run() {
    raf = 0;
    try {
      document.querySelectorAll('svg[aria-label="Verified"]').forEach(function (s) { s.remove(); });
      document.querySelectorAll('button.av[data-act="prof"], #view .azb-card img').forEach(function (el) {
        var img = el.tagName === 'IMG' ? el : el.querySelector('img');
        var m = img && RX.exec(img.currentSrc || img.src || ''); if (!m) return;
        if (el.tagName === 'IMG') { var w = el.offsetWidth; if (w < 24 || w > 84 || Math.abs(w - el.offsetHeight) > 3) return; }
        var uid = m[1].toLowerCase(); if (ver[uid] === undefined) return;
        badge(el, uid);
        if (el.tagName === 'BUTTON') {
          var nm = el.parentElement && el.parentElement.querySelector('b');
          if (nm && !nm.querySelector('.az-vt') && ver[uid]) {
            var own = norm(nm.firstChild && nm.firstChild.nodeType === 3 ? nm.firstChild.nodeValue : nm.textContent);
            if (own) nm.insertAdjacentHTML('beforeend', NAMETICK);
          }
        }
      });
    } catch (e) {}
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(run); })
    .observe(document.documentElement, { childList: true, subtree: true });
  setInterval(load, 60000); setInterval(run, 3000); setTimeout(load, 1500);
})();
