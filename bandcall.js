(function () {
  if (window.__bandcall) return; window.__bandcall = 1;
  var D = document, cache = {}, busy = {}, failAt = {};
  var MOB = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
  function dial9(p) { var d = String(p || '').replace(/\D/g, '').slice(-9); return d.length === 9 ? '+251' + d : ''; }
  function client() {
    if (window.azSupabase && window.azSupabase.rpc) return window.azSupabase;
    if (window.azSb && window.azSb.rpc) return window.azSb;
    for (var k in window) { try { var o = window[k]; if (o && o.rpc && o.auth) return o; } catch (e) {} }
    return null;
  }
  function say(m) {
    var t = D.createElement('div'); t.textContent = m;
    t.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:100000;background:#071a2e;color:#e8f6ff;border:1px solid rgba(160,205,255,.15);border-radius:14px;padding:10px 16px;font:600 14px system-ui;max-width:85%;text-align:center';
    D.body.appendChild(t); setTimeout(function () { t.remove(); }, 3500);
  }
  async function lookup(id) {
    if (cache[id]) return { n: cache[id] };
    var c = client(); if (!c) return { n: '', e: 'not connected yet, try again' };
    try {
      var r = await c.rpc('bnd_call_number', { p_id: id });
      if (r.error) return { n: '', e: r.error.message || 'lookup error' };
      var n = dial9(r.data); if (n) cache[id] = n;
      return { n: n, e: n ? '' : 'no number saved on this post' };
    } catch (x) { return { n: '', e: String((x && x.message) || x) }; }
  }
  var P = 'html body .azb-acts:has(.bnd-row)>';
  var st = D.createElement('style');
  st.textContent =
    P + 'a[data-bnd="call"],' + P + 'a[data-bcall]{display:none!important}'
  + P + 'a[data-bcall2][data-bcall2][data-bcall2]{display:flex!important;align-items:center!important;justify-content:center!important;flex:1 0 100%!important;width:100%!important;box-sizing:border-box!important;min-height:44px!important;height:auto!important;margin:0!important;position:static!important;opacity:1!important;visibility:visible!important;'
  + 'border:1px solid rgba(160,205,255,.15)!important;border-radius:14px!important;background:linear-gradient(180deg,#0a2236,#061523)!important;color:#b8f6ff!important;'
  + 'font:700 14px/1 -apple-system,system-ui,sans-serif!important;text-decoration:none!important;text-shadow:0 0 6px #00e5ff!important;'
  + 'box-shadow:0 0 4px #00e5ff,0 0 12px rgba(0,229,255,.65),0 0 26px rgba(0,229,255,.35),inset 0 0 12px rgba(0,229,255,.25)!important}'
  + P + 'a[data-bcall2]:active{transform:scale(.98)!important}';
  D.head.appendChild(st);

  function fix() {
    D.querySelectorAll('.azb-acts').forEach(function (box) {
      var row = box.querySelector('.bnd-row'); if (!row) return;
      var src = row.querySelector('[data-aze-id]'); if (!src) return;
      var id = src.getAttribute('data-aze-id'); if (!id) return;
      var a = box.querySelector('a[data-bcall2]');
      if (!a) {
        a = D.createElement('a'); a.setAttribute('data-bcall2', id); a.textContent = '\uD83D\uDCDE Call';
        var f = dial9(src.getAttribute('data-aze-p')); if (f) a.setAttribute('href', 'tel:' + f);
        box.appendChild(a);
      }
      if (!a.getAttribute('href') && !busy[id] && (!failAt[id] || Date.now() - failAt[id] > 15000)) {
        busy[id] = 1;
        lookup(id).then(function (res) { busy[id] = 0; if (res.n) a.setAttribute('href', 'tel:' + res.n); else failAt[id] = Date.now(); });
      }
    });
  }
  D.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-bcall2]'); if (!a) return;
    var h = a.getAttribute('href');
    if (h) {
      if (!MOB) { e.preventDefault(); var n = h.replace(/^tel:/, ''); try { navigator.clipboard.writeText(n); } catch (x) {} say('Number copied: ' + n + ' (a computer cannot place calls)'); }
      return;
    }
    e.preventDefault();
    lookup(a.getAttribute('data-bcall2')).then(function (res) {
      if (!res.n) { say('Cannot call: ' + (res.e || 'no number')); return; }
      a.setAttribute('href', 'tel:' + res.n);
      if (MOB) location.href = 'tel:' + res.n; else { try { navigator.clipboard.writeText(res.n); } catch (x) {} say('Number copied: ' + res.n); }
    });
  }, false);
  try { new MutationObserver(function () { clearTimeout(window.__bc2t); window.__bc2t = setTimeout(fix, 60); }).observe(D.documentElement, { childList: true, subtree: true }); } catch (e) {}
  setInterval(fix, 1500); setTimeout(fix, 200);
})();

;(function(){ /*bandcall-dedupe*/
  var s = document.createElement('style');
  var P = 'html body .azb-acts:has(.bnd-row)>';
  s.textContent = P + 'a[data-bcall][data-bcall][data-bcall][data-bcall][data-bcall][data-bcall],'
    + P + 'a[data-bnd="call"][data-bnd="call"][data-bnd="call"][data-bnd="call"][data-bnd="call"][data-bnd="call"]{display:none!important}';
  document.head.appendChild(s);
})();

;(function(){ /*bandcall-soft*/
  var s = document.createElement('style');
  s.textContent = 'html body .azb-acts:has(.bnd-row)>a[data-bcall2][data-bcall2][data-bcall2][data-bcall2]{'
    + 'text-shadow:0 0 3px rgba(0,229,255,.5)!important;'
    + 'box-shadow:0 0 2px rgba(0,229,255,.5),0 0 6px rgba(0,229,255,.33),0 0 13px rgba(0,229,255,.18),inset 0 0 6px rgba(0,229,255,.13)!important}';
  document.head.appendChild(s);
})();
