function azK(n){n=+n||0;function s(d,u){return Math.floor(n/(d/10))/10+u}return n>=1e6?s(1e6,'M'):n>=1e3?s(1e3,'k'):String(n)}
/* AZVIEWS: eye + view count in the Like/Comment/Share row. One count per viewer per post. */
(function () {
  var UU = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
  var counts = (function(){try{return JSON.parse(localStorage.getItem('az_vc'))||{}}catch(e){return{}}})(), sent = {}, timers = {}, uid = '', dev, raf = 0;
  try { dev = localStorage.getItem('az_dev'); if (!dev) { dev = 'd' + Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('az_dev', dev); } }
  catch (e) { dev = 'd' + Math.random().toString(36).slice(2); }
  var EYE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#19d9ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  function sb() { return window.azSupabase; }
  function fmt(n) { return azK(n); }
  function idOf(el) {
    var all = [el].concat([].slice.call(el.querySelectorAll('*')));
    for (var i = 0; i < all.length; i++) {
      var a = all[i].attributes;
      for (var j = 0; j < a.length; j++) {
        if (a[j].name.indexOf('data-') !== 0) continue;
        var m = UU.exec(a[j].value); if (m) return m[0].toLowerCase();
      }
    }
    return '';
  }
  function io() {
    if (io.o) return io.o;
    io.o = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var id = e.target.__azid; if (!id) return;
        if (e.isIntersecting) {
          if (sent[id] || timers[id]) return;
          timers[id] = setTimeout(function () { timers[id] = 0; count(id); }, 1000);
        } else if (timers[id]) { clearTimeout(timers[id]); timers[id] = 0; }
      });
    }, { threshold: 0.6 });
    return io.o;
  }
  function count(id) {
    var c = sb(); if (!c || sent[id]) return;
    sent[id] = 1;
    c.rpc('az_view', { p_id: id, p_viewer: uid || dev }).then(function () { load(); }, function () {});
  }
  function load() {
    var c = sb(); if (!c) return;
    var ids = [].slice.call(document.querySelectorAll('[data-azeye]')).map(function (e) { return e.getAttribute('data-azeye'); });
    ids = ids.filter(function (v, i) { return ids.indexOf(v) === i; });
    if (!ids.length) return;
    c.rpc('az_view_counts', { p_ids: ids }).then(function (r) {
      if (!r || r.error || !Array.isArray(r.data)) return;
      r.data.forEach(function (x) { counts[x.post_id] = Number(x.n); }); try { localStorage.setItem('az_vc', JSON.stringify(counts)); } catch (e) {} paint();
    }, function () {});
  }
  function paint() {
    document.querySelectorAll('[data-azeye]').forEach(function (e) {
      var n = e.querySelector('.azn'); var t = fmt(counts[e.getAttribute('data-azeye')] || 0);
      if (n && n.textContent !== t) n.textContent = t;
    });
  }
  function scan() {
    raf = 0;
    document.querySelectorAll('button,a,[role="button"]').forEach(function (s) {
      if (!/^share$/i.test((s.textContent || '').trim()) || s.__azv) return;
      var row = s.parentElement; if (!row || row.querySelector('[data-azeye]')) return;
      var card = row, id = '';
      for (var i = 0; i < 6 && card && !id; i++) { id = idOf(card); if (!id) card = card.parentElement; }
      if (!id) return;
      s.__azv = 1;
      var e = document.createElement('span');
      e.className = s.className; e.setAttribute('data-azeye', id); e.setAttribute('aria-label', 'Views');
      e.style.cssText += ';pointer-events:none;display:inline-flex;align-items:center;gap:6px';
      e.innerHTML = EYE + '<b class="azn" style="font:inherit">' + fmt(counts[id] || 0) + '</b>';
      row.insertBefore(e, s);
      row.__azid = id; io().observe(row);
      load();
    });
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(scan); })
    .observe(document.documentElement, { childList: true, subtree: true });
  setInterval(load, 30000);
  setTimeout(function () {
    var c = sb(); if (c && c.auth) c.auth.getSession().then(function (r) {
      var u = r && r.data && r.data.session && r.data.session.user; if (u && !u.is_anonymous) uid = u.id;
    }).catch(function () {});
  }, 1500);
  scan();
})();
