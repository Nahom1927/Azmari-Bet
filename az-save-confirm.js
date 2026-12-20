/* AZSAVECONFIRM: after a profile save, confirm az_profiles has the new name and show the result to every user. */
(function () {
  function toast(t, bad) {
    var d = document.createElement('div');
    d.textContent = t;
    d.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(90px + env(safe-area-inset-bottom,0px));z-index:2147483000;max-width:88%;padding:11px 16px;border-radius:12px;font:600 14px system-ui;color:#fff;text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.45);background:' + (bad ? '#b3261e' : '#0b6b3a');
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 3200);
  }
  function wrap(c) {
    if (!c.auth || c.auth.__azsc) return;
    c.auth.__azsc = 1;
    var orig = c.auth.updateUser.bind(c.auth);
    c.auth.updateUser = function (attrs) {
      return orig(attrs).then(function (r) {
        var m = attrs && attrs.data, u = r && r.data && r.data.user;
        var name = m && (m.full_name || m.az_name);
        if (!r.error && u && name) {
          setTimeout(function () {
            c.from('az_profiles').select('name').eq('id', u.id).maybeSingle().then(function (x) {
              var saved = x && x.data && x.data.name;
              if (saved === name) toast('Profile saved \u2713');
              else toast('Saved, but your public profile has not updated yet. Please save again.', true);
            }, function () { toast('Saved, but the check failed. Please save again.', true); });
          }, 900);
        }
        return r;
      });
    };
  }
  var tries = 0, iv = setInterval(function () {
    if (window.azSupabase && window.azSupabase.auth) { clearInterval(iv); wrap(window.azSupabase); }
    else if (++tries > 100) clearInterval(iv);
  }, 200);
})();
