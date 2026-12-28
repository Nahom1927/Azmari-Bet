/* AZAVATARAC: the top-bar account icon (#ac) always shows the saved profile picture. Display only. */
(function () {
  var pic = '', busy = false;
  var OK = /^https:\/\/rnqizccrzbolsynfsxbu\.supabase\.co\/storage\/v1\/object\/public\/avatars\//;
  function paint() {
    if (!pic) return;
    var im = document.querySelector('#ac img');
    if (im && im.getAttribute('src') !== pic) im.setAttribute('src', pic);
  }
  function load() {
    var c = window.azSupabase;
    if (!c || !c.auth || busy) return;
    busy = true;
    c.auth.getSession().then(function (r) {
      var u = r && r.data && r.data.session && r.data.session.user;
      if (!u || u.is_anonymous) { pic = ''; busy = false; return; }
      return c.from('az_profiles').select('avatar_url').eq('id', u.id).maybeSingle().then(function (x) {
        var a = x && x.data && x.data.avatar_url;
        pic = a && OK.test(a) ? a : '';
        busy = false; paint();
      });
    }).catch(function () { busy = false; });
  }
  new MutationObserver(paint).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  setInterval(load, 15000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
  setTimeout(load, 1200);
})();
