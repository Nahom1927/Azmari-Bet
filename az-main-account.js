/* AZMAIN: Store uses the one main app login, never a guest. */
(function () {
  var next = window.fetch.bind(window);
  function jwt(t) { try { return JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch (e) { return null; } }
  function main() {
    for (var k in localStorage) {
      if (!/^sb-.+-auth-token$/.test(k)) continue;
      try {
        var s = JSON.parse(localStorage[k]), u = s.user || (s.currentSession && s.currentSession.user),
            t = s.access_token || (s.currentSession && s.currentSession.access_token);
        if (u && !u.is_anonymous && t && (!s.expires_at || s.expires_at * 1000 > Date.now() + 10000)) return { id: u.id, token: t };
      } catch (e) {}
    }
  }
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
