/* AZPROFSHEET: tap a post profile -> sheet with name, picture, tick, online, since, post counts, latest posts. No phone/email. */
(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var KIND = { event: 'Events', band: 'Bands', seek: 'Job seekers', job: 'Jobs', store: 'Store', legend: 'Legends' };
  var TICK = '<svg viewBox="0 0 24 24" width="18" height="18" style="vertical-align:-3px;margin-left:6px"><circle cx="12" cy="12" r="11" fill="#22c55e"/><path d="M6.5 12.5l3.5 3.5 7.5-8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var DEF = '<svg viewBox="0 0 64 64" width="100%" height="100%" style="display:block;border-radius:50%"><rect width="64" height="64" fill="#1b2f5c"/><circle cx="32" cy="24" r="11" fill="#8fb4ff"/><path d="M10 60c2-14 12-21 22-21s20 7 22 21z" fill="#8fb4ff"/></svg>';
  var st = document.createElement('style');
  st.textContent = '#azps{position:fixed;inset:0;z-index:2147483000;background:rgba(3,10,26,.82);display:flex;align-items:flex-end;justify-content:center}' +
    '#azps .sh{width:100%;max-width:460px;max-height:88vh;overflow:auto;background:#071433;border:1px solid #1d4a7a;border-radius:22px 22px 0 0;padding:22px 18px calc(22px + env(safe-area-inset-bottom,0px));color:#e6efff;font:600 14px/1.45 system-ui,"Noto Sans Ethiopic",sans-serif;position:relative}' +
    '@media(min-width:900px){#azps{align-items:center}#azps .sh{border-radius:22px}}' +
    '#azps .x{position:absolute;top:10px;right:10px;width:38px;height:38px;border:0;border-radius:50%;background:rgba(20,40,80,.9);color:#fff;font-size:18px;cursor:pointer}' +
    '#azps .pic{width:96px;height:96px;margin:6px auto 10px;border-radius:50%;overflow:hidden;border:3px solid #19d9ff;position:relative}' +
    '#azps .pic img{width:100%;height:100%;object-fit:cover;display:block}' +
    '#azps h2{margin:0;text-align:center;font-size:20px;color:#fff}' +
    '#azps .sub{text-align:center;opacity:.8;margin-top:4px;font-size:13px}' +
    '#azps .dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;background:#445}#azps .dot.on{background:#22c55e}' +
    '#azps .st{display:flex;gap:8px;margin:16px 0 6px;flex-wrap:wrap;justify-content:center}' +
    '#azps .st div{flex:1 1 90px;background:rgba(25,217,255,.08);border:1px solid rgba(25,217,255,.2);border-radius:14px;padding:10px 6px;text-align:center}' +
    '#azps .st b{display:block;font-size:18px;color:#19d9ff}' +
    '#azps .ls{margin-top:14px}#azps .ls h3{margin:0 0 8px;font-size:13px;opacity:.7;text-transform:uppercase;letter-spacing:.5px}' +
    '#azps .it{padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.05);margin-bottom:6px}#azps .it small{opacity:.65;display:block}';
  document.head.appendChild(st);
  var busy = false;
  var saved = {};
  function azGet(c, fn, args) {
    var k = fn + JSON.stringify(args || {}), h = saved[k];
    if (h && Date.now() - h.t < 120000) return h.p;
    var p = Promise.resolve().then(function () { return c.rpc(fn, args); }).then(function (r) { if (r.error) delete saved[k]; return r; }, function () { delete saved[k]; return {}; });
    saved[k] = { t: Date.now(), p: p };
    return p;
  }

  async function open(btn) {
    if (busy) return; busy = true;
    var name = String(btn.getAttribute('data-v') || '').trim();
    var img = btn.querySelector('img'), pic = img ? (img.currentSrc || img.src) : '';
    var o = document.createElement('div'); o.id = 'azps';
    o.innerHTML = '<div class="sh"><button class="x" aria-label="Close">\u2715</button><div class="pic">' + (pic ? '<img src="' + esc(pic) + '" alt="">' : DEF) + '</div><h2>' + esc(name) + '</h2><div class="sub">Loading\u2026</div></div>';
    document.body.appendChild(o);
    function close() { o.remove(); busy = false; }
    o.querySelector('.x').onclick = close;
    o.addEventListener('click', function (e) { if (e.target === o) close(); });
    var c = window.azSupabase, prof = null, posts = [];
    var all = await Promise.all([azGet(c, 'az_public_profile', { p_name: name }), azGet(c, 'app_list_posts')]);
    prof = all[0] && all[0].data && all[0].data[0];
    var key = name.toLowerCase();
    posts = ((all[1] && all[1].data) || []).filter(function (p) { return String(p.author_name || '').trim().toLowerCase() === key; });
    var counts = {}; posts.forEach(function (p) { counts[p.kind] = (counts[p.kind] || 0) + 1; });
    var since = prof && prof.since ? new Date(prof.since).toLocaleDateString(undefined, { year: 'numeric', month: 'short' }) : '';
    var real = prof && prof.avatar_url ? prof.avatar_url : pic;
    var h = '<button class="x" aria-label="Close">\u2715</button><div class="pic">' + (real ? '<img src="' + esc(real) + '" alt="">' : DEF) + '</div>' +
      '<h2>' + esc(prof && prof.name || name) + (prof && prof.verified ? TICK : '') + '</h2>' +
      '<div class="sub">' + (prof ? '<span class="dot' + (prof.online ? ' on' : '') + '"></span>' + (prof.online ? 'Online now' : 'Offline') + (since ? ' \u00B7 Member since ' + esc(since) : '') : 'Azmari member') + '</div>' +
      '<div class="st"><div><b>' + posts.length + '</b>Posts</div>' +
      Object.keys(counts).slice(0, 3).map(function (k) { return '<div><b>' + counts[k] + '</b>' + esc(KIND[k] || k) + '</div>'; }).join('') + '</div>';
    if (posts.length) {
      h += '<div class="ls"><h3>Latest posts</h3>' + posts.slice(0, 5).map(function (p) {
        var d = p.data || {}, t = d.title || d.name || d.band_name || d.item || KIND[p.kind] || 'Post';
        return '<div class="it">' + esc(t) + '<small>' + esc(KIND[p.kind] || p.kind) + (p.created_at ? ' \u00B7 ' + esc(new Date(p.created_at).toLocaleDateString()) : '') + '</small></div>';
      }).join('') + '</div>';
    }
    var sh = o.querySelector('.sh'); sh.innerHTML = h;
    sh.querySelector('.x').onclick = close;
  }

  window.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button.av[data-act="prof"]');
    if (!b || !b.getAttribute('data-v')) return;
    e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation();
    open(b);
  }, true);
})();
