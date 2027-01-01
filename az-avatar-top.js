/* AZTOPAVATAR v2: show the account's saved picture (from az_profiles) in the top-bar account icon. Refreshes after saves. Display only. */
(function () {
  var pic = '', uid = '', raf = 0, cur = null;
  var OK = /^https:\/\/rnqizccrzbolsynfsxbu\.supabase\.co\/storage\/v1\/object\/public\/avatars\//;
  function load(c, u) {
    c.from('az_profiles').select('avatar_url').eq('id', u.id).maybeSingle().then(function (r) {
      var a = r && r.data && r.data.avatar_url;
      var n = a && OK.test(a) ? a : '';
      if (n !== pic || u.id !== uid) { pic = n; uid = u.id; paint(); }
    }, function () {});
  }
  function refresh() {
    var c = window.azSupabase; if (!c || !c.auth) return;
    c.auth.getSession().then(function (r) {
      var u = r && r.data && r.data.session && r.data.session.user;
      if (u && !u.is_anonymous) { cur = u; load(c, u); }
    });
  }
  function wire() {
    var c = window.azSupabase; if (!c || !c.auth) return setTimeout(wire, 300);
    c.auth.onAuthStateChange(function (ev, s) {
      var u = s && s.user;
      if (!u || u.is_anonymous) { pic = ''; uid = ''; cur = null; schedule(); return; }
      cur = u;
      setTimeout(function () { load(c, u); }, 800);
      setTimeout(function () { load(c, u); }, 2500);
    });
    setTimeout(refresh, 900);
    setInterval(refresh, 15000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });
    window.addEventListener('focus', refresh);
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(paint); }
  function paint() {
    raf = 0;
    try {
      var had = document.querySelector('.az-ta-img');
      if (pic ? had && had.getAttribute('src') === pic : !had && !document.querySelector('[data-azta]')) return;
      var best = null, all = document.querySelectorAll('button,div,span,a');
      for (var i = 0; i < all.length; i++) {
        var e = all[i], r = e.getBoundingClientRect();
        if (r.top > 80 || r.width < 20 || r.width > 120 || e.closest('.az-ta-done')) continue;
        if (e.textContent.indexOf('\uD83D\uDC64') < 0 && !e.querySelector('.az-ta-img')) continue;
        if (!best || e.querySelectorAll('*').length < best.querySelectorAll('*').length) best = e;
      }
      var old = document.querySelector('.az-ta-img');
      if (!pic) { if (old) old.remove(); document.querySelectorAll('[data-azta]').forEach(function (n) { n.style.display = ''; n.removeAttribute('data-azta'); }); return; }
      if (old && old.getAttribute('src') === pic) return;
      if (old) { old.setAttribute('src', pic); return; }
      if (!best) return;
      var img = document.createElement('img');
      img.className = 'az-ta-img'; img.src = pic; img.alt = '';
      img.style.cssText = 'width:30px;height:30px;border-radius:50%;object-fit:cover;border:1.5px solid #22c55e;vertical-align:middle;pointer-events:none';
      var holder = best;
      [].forEach.call(holder.childNodes, function (n) {
        if (n.nodeType === 3 && n.nodeValue.indexOf('\uD83D\uDC64') >= 0) n.nodeValue = n.nodeValue.replace('\uD83D\uDC64', '');
      });
      [].forEach.call(holder.children, function (n) {
        if (n.textContent.indexOf('\uD83D\uDC64') >= 0 && !/[✓✔]/.test(n.textContent)) { n.style.display = 'none'; n.setAttribute('data-azta', '1'); }
      });
      holder.insertBefore(img, holder.firstChild);
    } catch (e) {}
  }
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  wire();
})();
