/* AZSTRIP v5: both strips show "BAND NAME · member - role · ..." from approved band posts (azb_list), newest first.
   Repaints whenever the app's own code overwrites them; refreshes from the server every 20 s. */
(function () {
  var rows = null, tries = 0, raf = 0;
  try { rows = JSON.parse(localStorage.getItem('az_strip') || 'null'); } catch (x) {}
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function parse(m) {
    if (!m) return [];
    if (typeof m === 'string') { try { var j = JSON.parse(m); if (j && typeof j === 'object') m = j; } catch (e) {} }
    if (typeof m === 'string') return m.split(/\n|\u00b7|;|,/);
    if (Array.isArray(m)) return m.map(function (x) {
      return typeof x === 'string' ? x : x ? [x.name || x.n || '', x.role || x.r || ''].filter(Boolean).join(' - ') : '';
    });
    return [];
  }
  function members(a) {
    var seen = {}, out = [];
    var src = parse(a.members);
    if (!src.length && a.leader_name) src = [a.leader_name];
    src.map(function (s) { return String(s).trim(); }).filter(Boolean).forEach(function (s) {
      var k = s.toLowerCase().replace(/\s*[-\u2013(].*$/, '').trim();
      if (!k) return;
      if (seen[k] === undefined) { seen[k] = out.length; out.push(s); }
      else if (s.length > out[seen[k]].length) out[seen[k]] = s;
    });
    return out;
  }
  function parts() {
    return (rows || []).map(function (a) {
      var n = String(a.name || '').trim(); if (!n) return '';
      var ms = members(a);
      return '<span><b>' + esc(n.toUpperCase()) + '</b>' + (ms.length ? ' \u00b7 ' + ms.map(esc).join(' \u00b7 ') : '') + '</span>';
    }).filter(Boolean);
  }
  function apply() {
    if (!rows) return;
    var p = parts(); if (!p.length) return;
    var fwd = p.join(''), rev = p.slice().reverse().join('');
    var dur = Math.max(15, Math.round(fwd.replace(/<[^>]+>/g, '').length * 0.08)) + 's';
    document.querySelectorAll('.azmq-t').forEach(function (t) {
      var h = t.closest('.azmq-rev') ? rev : fwd;
      t.querySelectorAll('.azmq-g').forEach(function (g) {
        if (g.__azs !== h || g.innerHTML !== g.__azsOut) { g.innerHTML = h; g.__azs = h; g.__azsOut = g.innerHTML; }
      });
      if (t.style.getPropertyValue('--d') !== dur) t.style.setProperty('--d', dur);
    });
  }
  function load() {
    var c = window.azSupabase;
    if (!c || !c.rpc) { if (++tries < 300) setTimeout(load, 200); return; }
    c.rpc('azb_list').then(function (r) {
      if (r && !r.error && Array.isArray(r.data)) { rows = r.data; apply(); try { localStorage.setItem('az_strip', JSON.stringify(rows.map(function (a) { return { name: a.name, members: a.members, leader_name: a.leader_name }; }))); } catch (x) {} }
    }, function () {});
  }
  setInterval(apply, 2000);
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; apply(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  apply();
  setInterval(load, 20000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
  load();
})();
