(function () {
  if (window.__bcall) return; window.__bcall = 1;
  var D = document, cache = {}, failAt = {}, busy = {};
  var MOB = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
  function dial9(p) { var d = String(p || '').replace(/\D/g, '').slice(-9); return d.length === 9 ? '+251' + d : '' }
  function client() {
    if (window.azSupabase && window.azSupabase.rpc) return window.azSupabase;
    if (window.azSb && window.azSb.rpc) return window.azSb;
    for (var k in window) { try { var o = window[k]; if (o && o.rpc && o.auth) return o } catch (e) {} }
    return null;
  }
  function say(m) {
    var t = D.createElement('div'); t.textContent = m;
    t.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:100000;background:#071a2e;color:#e8f6ff;border:1px solid rgba(160,205,255,.15);border-radius:14px;padding:10px 16px;font:600 14px system-ui;max-width:85%;text-align:center';
    D.body.appendChild(t); setTimeout(function () { t.remove() }, 3500);
  }
  async function lookup(id) {
    if (cache[id]) return { n: cache[id] };
    var c = client(); if (!c) return { n: '', e: 'not connected yet, try again' };
    try {
      var r = await c.rpc('bnd_call_number', { p_id: id });
      if (r.error) return { n: '', e: r.error.message || 'lookup error' };
      var n = dial9(r.data); if (n) cache[id] = n;
      return { n: n, e: n ? '' : 'no number saved on this post' };
    } catch (x) { return { n: '', e: String((x && x.message) || x) } }
  }
  /*bcall-v2*/
  var STYLE = 'display:flex;align-items:center;justify-content:center;flex:0 0 100%;width:100%;box-sizing:border-box;min-height:44px;margin-top:8px;border:1px solid rgba(160,205,255,.15);border-radius:14px;background:#071a2e;color:#7fe9ff;font:700 14px/1 -apple-system,system-ui,sans-serif;text-decoration:none;box-shadow:0 0 12px rgba(0,213,255,.35)';
  function fix() {
    D.querySelectorAll('.bnd-row').forEach(function (r) {
      var c = r.querySelector('[data-aze-id]'); if (!c) return;
      var id = c.getAttribute('data-aze-id'); if (!id) return;
      var p = r.parentNode; if (!p) return;
      var a = p.querySelector('a[data-bcall="' + id + '"]');
      if (!a) {
        a = D.createElement('a'); a.setAttribute('data-bcall', id); a.textContent = '\uD83D\uDCDE Call'; a.style.cssText = STYLE;
        var f = dial9(c.getAttribute('data-aze-p')); if (f) a.setAttribute('href', 'tel:' + f);
        p.style.setProperty('flex-wrap', 'wrap', 'important');
        r.insertAdjacentElement('afterend', a);
        var od = p.querySelector('a[data-bnd="call"]'); if (od) od.style.setProperty('display', 'none', 'important');
      }
      // bcall-local-phone-fallback
      if (!a.getAttribute('href')) {
        var localPhone = dial9(c.getAttribute('data-aze-p'));
        if (localPhone) a.setAttribute('href', 'tel:' + localPhone);
      }

      if (!a.getAttribute('href') && !busy[id] && (!failAt[id] || Date.now() - failAt[id] > 15000)) {
        busy[id] = 1;
        lookup(id).then(function (res) { busy[id] = 0; if (res.n) a.setAttribute('href', 'tel:' + res.n); else failAt[id] = Date.now() });
      }
    });
  }
  D.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-bcall]'); if (!a) return;
    e.stopPropagation();
    var h = a.getAttribute('href');
    if (h) {
      if (!MOB) { e.preventDefault(); var n = h.replace(/^tel:/, ''); try { navigator.clipboard.writeText(n) } catch (x) {} say('Number copied: ' + n + ' (a computer cannot place calls)') }
      return;
    }
    e.preventDefault();
    lookup(a.getAttribute('data-bcall')).then(function (res) {
      if (!res.n) { say('Cannot call: ' + (res.e || 'no number')); return }
      a.setAttribute('href', 'tel:' + res.n);
      if (MOB) say('Number ready - tap Call again'); else { try { navigator.clipboard.writeText(res.n) } catch (x) {} say('Number copied: ' + res.n) }
    });
  }, true);
  /*bcall-prefetch*/ try { new MutationObserver(function () { clearTimeout(window.__bct); window.__bct = setTimeout(fix, 60) }).observe(D.documentElement, { childList: true, subtree: true }) } catch (e) {} setInterval(fix, 1500); setTimeout(fix, 200);
})();

;(function () {
  function hideInbox() {
    document.querySelectorAll('button,a,div').forEach(function (n) {
      if (n.children.length > 3) return;
      var t = (n.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
      if (t === 'my booking inbox' || t === '\u{1F4E5} my booking inbox') n.style.setProperty('display', 'none', 'important');
    });
  }
  setInterval(hideInbox, 700); setTimeout(hideInbox, 200);
})();

;(function(){var s=document.createElement('style');s.textContent='a[data-bnd="call"]{display:none!important}';document.head.appendChild(s)})(); /*bcall-hideold*/

;(function(){var s=document.createElement('style');s.textContent='html body .azb-acts:has(.bnd-row)>a[data-bcall]{display:flex!important;align-items:center!important;justify-content:center!important;flex:1 0 100%!important;width:100%!important;box-sizing:border-box!important;min-height:44px!important;margin:0!important;border:1px solid rgba(160,205,255,.15)!important;border-radius:14px!important;background:#071a2e!important;color:#7fe9ff!important;font:700 14px/1 -apple-system,system-ui,sans-serif!important;text-decoration:none!important;box-shadow:0 0 12px rgba(0,213,255,.35)!important;position:static!important;height:auto!important;opacity:1!important;visibility:visible!important}';document.head.appendChild(s)})(); /*bcall-show*/

;(function(){ /*bcall-regrow*/
  var s = document.createElement('style');
  s.textContent = '.bcall-regrow{display:flex!important;flex-wrap:nowrap;align-items:center;gap:8px;width:100%;margin:8px 0}'
    + '.bcall-regrow .azu-sel{flex:1 1 0!important;min-width:0!important;width:auto!important;max-width:none!important;margin:0!important}'
    + '.bcall-regrow [data-azb="reg"]{flex:0 0 auto!important;width:auto!important;margin:0!important;white-space:nowrap}';
  document.head.appendChild(s);
  function place() {
    var sel = document.querySelector('.azu-sel'); if (!sel || !sel.parentNode) return;
    var regs = document.querySelectorAll('[data-azb="reg"]'); if (!regs.length) return;
    var row = sel.parentNode.classList.contains('bcall-regrow') ? sel.parentNode : null;
    if (!row) {
      row = document.createElement('div'); row.className = 'bcall-regrow';
      sel.parentNode.insertBefore(row, sel); row.appendChild(sel);
    }
    var mine = row.querySelector('[data-azb="reg"]');
    if (!mine) { mine = regs[0]; row.appendChild(mine); }
    for (var i = 0; i < regs.length; i++) if (regs[i] !== mine) regs[i].style.setProperty('display', 'none', 'important');
  }
  setInterval(place, 700); setTimeout(place, 300);
})();

;(function(){ /*bcall-direct*/
  var MOB = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
  if (!MOB) return;
  window.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[data-bcall]'); if (!a) return;
    var h = a.getAttribute('href'); if (!h || h.indexOf('tel:') !== 0) return;
    e.stopImmediatePropagation(); e.preventDefault();
    var t = document.createElement('div'); t.textContent = 'Calling ' + h.slice(4);
    t.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:100000;background:#071a2e;color:#e8f6ff;border:1px solid rgba(160,205,255,.15);border-radius:14px;padding:10px 16px;font:600 14px system-ui';
    document.body.appendChild(t); setTimeout(function () { t.remove() }, 2500);
    location.href = h;
  }, true);
})();

;(function(){ /*bcall-neon*/
  var s = document.createElement('style');
  var P = 'html body .azb-acts:has(.bnd-row)>';
  s.textContent = P + 'a[data-bnd="call"][data-bnd="call"][data-bnd="call"]{display:none!important}'
    + P + 'a[data-bcall][data-bcall][data-bcall]{display:flex!important;align-items:center!important;justify-content:center!important;flex:1 0 100%!important;width:100%!important;box-sizing:border-box!important;min-height:44px!important;height:auto!important;margin:0!important;position:static!important;opacity:1!important;visibility:visible!important;'
    + 'border:1px solid rgba(160,205,255,.15)!important;border-radius:14px!important;background:#071a2e!important;color:#9af0ff!important;'
    + 'font:700 14px/1 -apple-system,system-ui,sans-serif!important;text-decoration:none!important;text-shadow:0 0 8px #00d5ff!important;'
    + 'box-shadow:0 0 6px #00d5ff,0 0 16px rgba(0,213,255,.55),inset 0 0 10px rgba(0,213,255,.22)!important}';
  document.head.appendChild(s);
})();

;(function(){ /*bcall-neon2*/
  var s = document.createElement('style');
  var P = 'html body .azb-acts:has(.bnd-row)>a[data-bcall][data-bcall][data-bcall]';
  s.textContent = P + '{background:linear-gradient(180deg,#0a2236,#061523)!important;border:1px solid rgba(160,205,255,.15)!important;border-radius:14px!important;color:#b8f6ff!important;'
    + 'text-shadow:0 0 6px #00e5ff,0 0 14px rgba(0,229,255,.7)!important;'
    + 'box-shadow:0 0 4px #00e5ff,0 0 12px rgba(0,229,255,.65),0 0 26px rgba(0,229,255,.35),inset 0 0 12px rgba(0,229,255,.25)!important;'
    + 'transition:box-shadow .2s,transform .1s!important;-webkit-tap-highlight-color:transparent}'
    + P + ':active{transform:scale(.98)!important;box-shadow:0 0 6px #00e5ff,0 0 20px #00e5ff,0 0 38px rgba(0,229,255,.55),inset 0 0 16px rgba(0,229,255,.4)!important}';
  document.head.appendChild(s);
})();
