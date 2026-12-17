/* AZMAIN: Store requests use the main app login (fresh session), never a guest. */
(function () {
  var next = window.fetch.bind(window);
  function jwt(t) { try { return JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch (e) { return null; } }
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (!(init && init.headers && /\.supabase\.co\//.test(url) && window.azSupabase)) return next(input, init);
    var h = new Headers(init.headers), j = jwt((h.get('Authorization') || '').replace(/^Bearer\s+/i, ''));
    if (!(j && j.is_anonymous)) return next(input, init);
    return window.azSupabase.auth.getSession().then(function (r) {
      var s = r && r.data && r.data.session;
      if (s && s.user && !s.user.is_anonymous) {
        h.set('Authorization', 'Bearer ' + s.access_token);
        init = Object.assign({}, init, { headers: h });
        if (typeof init.body === 'string') init.body = init.body.split(j.sub).join(s.user.id);
        if (typeof input === 'string') input = input.split(j.sub).join(s.user.id);
      }
      return next(input, init);
    }, function () { return next(input, init); });
  };
})();
