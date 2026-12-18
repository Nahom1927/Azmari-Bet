/* AZOLDLOGIN: the old account sheet (az-account.js) never opens; its calls go to the current az-auth.js sheet. */
(function () {
  var n = 0, iv = setInterval(function () {
    var a = window.azAccount, b = window.azAuth;
    if (a && b && b.open) {
      if (!a.__azoff) {
        a.__azoff = 1;
        a.open = function (m) { try { b.open(/sign|create|reg/i.test(String(m)) ? 'signup' : 'login'); } catch (e) {} };
      }
      var o = window.openAcct;
      if (typeof o === 'function' && !o.__azoff) {
        window.openAcct = function () { try { b.open('login'); } catch (e) {} };
        window.openAcct.__azoff = 1;
      }
    }
    if (++n > 60) clearInterval(iv);
  }, 500);
})();
