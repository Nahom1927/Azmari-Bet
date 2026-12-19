/* AZSTRIP v4: both scrolling strips show band name + member names from approved band posts (azb_list), auto-refreshing. */
(function () {
  var last = '';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function parse(m) {
    if (!m) return [];
    if (typeof m === 'string') { try { var j = JSON.parse(m); if (j && typeof j === 'object') m = j; } catch (e) {} }
    if (typeof m === 'string') return m.split(/\n|\u00b7|;/);
    if (Array.isArray(m)) return m.map(function (x) {
      return typeof x === 'string' ? x : x ? [x.name || x.n || '', x.role || x.r || ''].filter(Boolean).join(' - ') : '';
    });
    return [];
  }
  function members(m) {
    var seen = {}, out = [];
    parse(m).map(function (s) { return String(s).trim(); }).filter(Boolean).forEach(function (s) {
      var k = s.toLowerCase().replace(/\s*[-\u2013(].*$/, '').trim();
      if (!k) return;
      if (seen[k] === undefined) { seen[k] = out.length; out.push(s); }
      else if (s.length > out[seen[k]].length) out[seen[k]] = s;
    });
    return out;
  }
  function paint(rows) {
    var parts = rows.map(function (a) {
      var n = String(a.name || '').trim(); if (!n) return '';
      var ms = members(a.members);
      return '<span><b>' + esc(n.toUpperCase()) + '</b>' + (ms.length ? ' \u00b7 ' + ms.map(esc).join(' \u00b7 ') : '') + '</span>';
    }).filter(Boolean);
    if (!parts.length) return;
    var fwd = parts.join(''), rev = parts.slice().reverse().join(''), key = fwd;
    var dur = Math.max(40, Math.round(fwd.replace(/<[^>]+>/g, '').length * 0.22)) + 's';
    document.querySelectorAll('.azmq-t').forEach(function (t) {
      var html = t.closest('.azmq-rev') ? rev : fwd;
      t.querySelectorAll('.azmq-g').forEach(function (g) { if (g.getAttribute('data-azs') !== key + (t.closest('.azmq-rev') ? 'r' : 'f')) { g.innerHTML = html; g.setAttribute('data-azs', key + (t.closest('.azmq-rev') ? 'r' : 'f')); } });
      t.style.setProperty('--d', dur);
    });
  }
  function load() {
    var c = window.azSupabase; if (!c || !c.rpc) return;
    c.rpc('azb_list').then(function (r) {
      if (!r || r.error || !Array.isArray(r.data)) return;
      var sig = JSON.stringify(r.data.map(function (a) { return [a.id, a.name, a.members]; }));
      if (sig !== last) { last = sig; paint(r.data); }
    }, function () {});
  }
  function keep() { if (last) { try { paint(JSON.parse(JSON.stringify(window.__azsRows || []))); } catch (e) {} } }
  setInterval(load, 30000); setTimeout(load, 1500); setTimeout(load, 5000);
  new MutationObserver(function () {
    var g = document.querySelector('.azmq-g');
    if (g && last && !g.getAttribute('data-azs')) load2();
  }).observe(document.documentElement, { childList: true, subtree: true });
  var busy = 0;
  function load2() { if (busy) return; busy = 1; last = ''; load(); setTimeout(function () { busy = 0; }, 3000); }
})();
