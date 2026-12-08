(function () {
  var MSG = /anonymous sign-ins are disabled/i, refused = null, pending = null, n = 0;
  function wrap() {
    var c = window.azSupabase;
    if (!c || !c.auth || typeof c.auth.signInAnonymously !== "function") return false;
    if (c.auth.__azGuard) return true;
    var orig = c.auth.signInAnonymously.bind(c.auth);
    c.auth.signInAnonymously = function () {
      if (refused) return Promise.resolve(refused);
      if (pending) return pending;
      pending = orig.apply(null, arguments).then(function (r) {
        pending = null;
        if (r && r.error && MSG.test(r.error.message || "")) refused = r;
        return r;
      }, function (e) { pending = null; throw e; });
      return pending;
    };
    c.auth.__azGuard = true;
    return true;
  }
  if (!wrap()) { var t = setInterval(function () { if (wrap() || ++n > 200) clearInterval(t); }, 50); }
})();
