/* AZSTRIP: both scrolling strips are rebuilt from the current band posts (band name + members, no duplicates). */
(function () {
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function items(m) {
    if (!m) return [];
    if (typeof m === 'string') return m.split(/\n|·|;/);
    if (Array.isArray(m)) return m.map(function (x) {
      return typeof x === 'string' ? x : x ? [x.name || x.n || '', x.role || x.r || ''].filter(Boolean).join(' - ') : '';
    });
    return [];
  }
  function build(rev) {
    var P = (window.AZ_PUBLIC_POSTS || []).filter(function (p) { return p && p.kind === 'band' && p.data; });
    var out = [];
    P.forEach(function (p) {
      var d = p.data, name = String(d.band_name || p.author_name || '').trim();
      if (!name) return;
      var seen = {}, list = [];
      items(d.members).map(function (s) { return String(s).trim(); }).filter(Boolean).forEach(function (s) {
        var k = s.toLowerCase().replace(/\s*[-\u2013(].*$/, '').trim();
        if (!k) return;
        if (seen[k] === undefined) { seen[k] = list.length; list.push(s); }
        else if (s.length > list[seen[k]].length) list[seen[k]] = s;
      });
      out.push('<span><b>' + esc(name.toUpperCase()) + '</b>' + (list.length ? ' \u00b7 ' + list.map(esc).join(' \u00b7 ') : '') + '</span>');
    });
    if (rev) out.reverse();
    return out.join('');
  }
  function run() {
    try {
      document.querySelectorAll('.azmq-t').forEach(function (t) {
        var rev = !!t.closest('.azmq-rev'), html = build(rev);
        if (!html) return;
        t.querySelectorAll('.azmq-g').forEach(function (g) {
          if (g.getAttribute('data-azs') !== html) { g.innerHTML = html; g.setAttribute('data-azs', html); }
        });
      });
    } catch (e) {}
  }
  setInterval(run, 3000); setTimeout(run, 1200);
})();
