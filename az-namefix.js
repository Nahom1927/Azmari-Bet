/* AZNAMEFIX: the login account's name wins over the old copy on the device. */
(function () {
  function apply(u) {
    var m = (u && u.user_metadata) || {}, n = m.az_name || m.full_name;
    if (!n) return;
    try {
      var a = JSON.parse(localStorage.getItem('acct') || 'null');
      if (!a || (a.email && u.email && a.email !== u.email)) return;
      if (typeof acct !== 'undefined' && acct) acct.name = n;
      if (a.name !== n) { a.name = n; localStorage.setItem('acct', JSON.stringify(a)); }
    } catch (e) {}
  }
  function check() {
    var c = window.azSupabase;
    if (c && c.auth) c.auth.getSession().then(function (r) { apply(r.data.session && r.data.session.user); });
  }
  window.addEventListener('az:profile-hydrated', check);
  setInterval(check, 3000);
})();
