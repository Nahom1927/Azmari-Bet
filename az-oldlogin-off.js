/* AZOLDLOGIN v2: logged out -> old sheet goes to the current az-auth.js sheet. Logged in -> old sheet still opens (Profile & location). */
(function () {
  function real() {
    try {
      for (var k in localStorage) {
        if (!/^sb-.+-auth-token$/.test(k)) continue;
        var s = JSON.parse(localStorage[k]); s = s.currentSession || s;
        if (s && s.user && !s.user.is_anonymous) return true;
      }
    } catch (e) {}
    return false;
  }
  var n = 0, iv = setInterval(function () {
    var a = window.azAccount, b = window.azAuth;
    if (a && b && b.open) {
      if (!a.__azoff) {
        a.__azoff = 1;
        var oo = a.open;
        a.open = function (m) {
          if (real()) return oo.apply(this, arguments);
          try { b.open(/sign|create|reg/i.test(String(m)) ? 'signup' : 'login'); } catch (e) {}
        };
      }
      var o = window.openAcct;
      if (typeof o === 'function' && !o.__azoff) {
        window.openAcct = function () {
          if (real()) return o.apply(this, arguments);
          try { b.open('login'); } catch (e) {}
        };
        window.openAcct.__azoff = 1;
      }
    }
    if (++n > 60) clearInterval(iv);
  }, 500);
})();
