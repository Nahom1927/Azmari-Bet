/* AZBANDPIC: every viewer sees the owner's saved picture in the band card circle (display only). */
(function () {
  var OK = /^(https:\/\/rnqizccrzbolsynfsxbu\.supabase\.co\/storage\/|data:image\/)/;
  function avatarImg(c) {
    return [].slice.call(c.querySelectorAll('img')).filter(function (i) {
      var w = i.offsetWidth;
      return w >= 24 && w <= 84 && Math.abs(w - i.offsetHeight) <= 2 && !i.closest('.azsl');
    })[0];
  }
  function run() {
    try {
      var P = window.AZ_PUBLIC_POSTS || [], map = {};
      for (var i = 0; i < P.length; i++) {
        var p = P[i], d = p && p.data;
        if (!p || p.kind !== 'band' || !d || !d.author_pic || !OK.test(String(d.author_pic))) continue;
        var k = String(d.band_name || '').trim().toLowerCase();
        if (k && !map[k]) map[k] = d.author_pic;
      }
      document.querySelectorAll('#view .azb-card').forEach(function (c) {
        var n = ((c.querySelector('.azb-name') || {}).textContent || '').trim().toLowerCase(), u = map[n];
        if (!u) return;
        var im = avatarImg(c);
        if (im && im.getAttribute('data-azbp') !== u) { im.src = u; im.setAttribute('data-azbp', u); }
      });
    } catch (e) {}
  }
  setInterval(run, 1500); setTimeout(run, 900);
})();
