/* AZMPBTN: guarantees the "My posts (edit)" button on the More tab for logged-in owners. */
(function () {
  function add() {
    var bar = document.querySelector('.azn-bar[data-mode="more"]');
    if (!bar || !bar.parentNode || document.getElementById('azmp-btn')) return;
    var c = window.azSupabase; if (!c || !c.auth) return;
    c.auth.getSession().then(function (r) {
      var u = r && r.data && r.data.session && r.data.session.user;
      if (!u || u.is_anonymous || document.getElementById('azmp-btn')) return;
      var b = document.createElement('button');
      b.type = 'button'; b.id = 'azmp-btn'; b.textContent = '\u270E My posts (edit)';
      b.style.cssText = 'display:block;width:100%;margin:8px 0 12px;padding:13px;border-radius:14px;border:1px solid rgba(25,217,255,.5);background:rgba(2,18,38,.55);color:inherit;font-weight:800;font-size:15px;cursor:pointer';
      b.onclick = function (e) {
        e.stopPropagation();
        if (window.azMyPostsOpen) return window.azMyPostsOpen();
        var h = document.querySelector('.azmp'); if (h) return;
        alert('Please reload the page and try again.');
      };
      if (bar.parentNode) bar.parentNode.insertBefore(b, bar.nextSibling);
    }).catch(function () {});
  }
  new MutationObserver(function () { setTimeout(add, 150); }).observe(document.documentElement, { childList: true, subtree: true });
  setInterval(add, 800);
})();
