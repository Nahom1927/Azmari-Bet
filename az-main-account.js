/* AZMAIN v4: Store requests use the main app login, never a guest. No getSession() inside requests (no lock wait). */
(function () {
  var next = window.fetch.bind(window), cache = null;
  function jwt(t) { try { return JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch (e) { return null; } }
  function ok(s) { return s && s.user && !s.user.is_anonymous && s.access_token && (!s.expires_at || s.expires_at * 1000 > Date.now() + 10000); }
  function main() {
    if (ok(cache)) return { id: cache.user.id, token: cache.access_token };
    for (var k in localStorage) {
      if (!/^sb-.+-auth-token$/.test(k)) continue;
      try {
        var s = JSON.parse(localStorage[k]); s = s.currentSession || s;
        if (ok(s)) return { id: s.user.id, token: s.access_token };
      } catch (e) {}
    }
  }
  var tries = 0, iv = setInterval(function () {
    var c = window.azSupabase;
    if (c && c.auth) { clearInterval(iv); try { c.auth.onAuthStateChange(function (ev, s) { cache = s || null; }); } catch (e) {} }
    else if (++tries > 100) clearInterval(iv);
  }, 200);
  window.fetch = function (input, init) {
    try {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      if (init && init.headers && /\.supabase\.co\//.test(url)) {
        var h = new Headers(init.headers), j = jwt((h.get('Authorization') || '').replace(/^Bearer\s+/i, ''));
        if (j && j.is_anonymous) {
          var m = main();
          if (m) {
            h.set('Authorization', 'Bearer ' + m.token);
            init = Object.assign({}, init, { headers: h });
            if (typeof init.body === 'string') init.body = init.body.split(j.sub).join(m.id);
            if (typeof input === 'string') input = input.split(j.sub).join(m.id);
          }
        }
      }
    } catch (e) {}
    return next(input, init);
  };
})();
