/* AZPROFSYNC: on login, fill a missing picture/name from the account's own profile row (never overwrites). */
(function () {
  var tries = 0, iv = setInterval(function () {
    var c = window.azSupabase;
    if (c && c.auth) {
      clearInterval(iv);
      c.auth.onAuthStateChange(function (ev, s) {
        if (ev !== 'SIGNED_IN' && ev !== 'INITIAL_SESSION') return;
        var u = s && s.user; if (!u || u.is_anonymous) return;
        setTimeout(function () { sync(c, u); }, 1500); /* outside the callback: no auth lock wait */
      });
    } else if (++tries > 100) clearInterval(iv);
  }, 200);
  function sync(c, u) {
    c.from('az_profiles').select('name,avatar_url').eq('id', u.id).maybeSingle().then(function (r) {
      var p = r && r.data; if (!p) return;
      var m = u.user_metadata || {}, patch = {};
      if (p.avatar_url && !m.az_avatar) patch.az_avatar = p.avatar_url;
      if (p.name && !m.full_name) patch.full_name = p.name;
      if (Object.keys(patch).length) c.auth.updateUser({ data: patch });
    }, function () {});
  }
})();
