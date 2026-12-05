/* Azmari event chat v2: private chat, reservations, group room, owner inbox, live counters */
(function () {
  'use strict';
  if (window.__azChat2) return; window.__azChat2 = 1;
  var D = document, W = window, cur = null, audio = null, guest = null, lastTotal = -1,
    cnt = { owner: false, mine: [], o_total: 0, o: [], v: [] }, base = D.title.replace(/^\(\d+\)\s*/, '');
  function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function btn(c, x, fn) { var b = el('button', c, x); b.type = 'button'; if (fn) b.onclick = fn; return b; }
    function inp(ph, val, type) { var i = el(type === 'area' ? 'textarea' : 'input', 'aze-in'); i.placeholder = ph; i.value = val || ''; if (type && type !== 'area') i.type = type; i.maxLength = type === 'area' ? 600 : type === 'tel' ? 16 : type === 'number' ? 2 : /name/i.test(ph) ? 40 : 600; return i; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch (e) { return ''; } }
  function norm(s) { return String(s || '').trim().toLowerCase(); }
  function cid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function time(s) { return new Date(s).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
  function profName() { try { if (typeof acct !== 'undefined' && acct && acct.name) return String(acct.name); } catch (e) {} return ''; }

  var css = D.createElement('style');
  css.textContent = [
    '.azb-acts.azb-row3:has(.aze-row){flex-wrap:wrap!important}',
    '.aze-row{display:flex;gap:8px;flex:1 0 100%}',
    '.aze-b{position:relative;flex:1 1 0;min-height:44px;border:0;border-radius:22px;font:700 13px system-ui,sans-serif;color:#fff;cursor:pointer;background:linear-gradient(135deg,#ff7a18,#e8307f)}',
    '.aze-n{position:absolute;top:-7px;right:-4px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#ffd54a;color:#2a0b18;font:800 11px/18px system-ui;font-style:normal;text-align:center;display:none;box-sizing:border-box}',
    '.aze-cnt{display:none;flex:1 0 100%;width:100%;box-sizing:border-box;margin:8px 0 0;padding:6px 12px;border-radius:12px;background:#ffd54a;color:#2a0b18;font:800 13px system-ui,sans-serif;text-align:center}',
    '.aze-fab{position:fixed;right:16px;bottom:calc(150px + env(safe-area-inset-bottom,0px));width:56px;height:56px;border-radius:18px;font-size:24px;cursor:pointer;z-index:9998;display:none;background:linear-gradient(135deg,#ff8a00,#ff5e00)!important;border:2px solid #00d4ff!important;box-shadow:0 0 6px #00d4ff,0 0 16px rgba(0,212,255,.6),inset 0 0 8px rgba(0,212,255,.35)!important}',
    '.aze-fab .aze-n{background:#00d4ff!important;color:#00212b!important;box-shadow:0 0 8px #00d4ff}',
    '.azn-fab{bottom:calc(84px + env(safe-area-inset-bottom,0px))!important}',
    '.aze-ov{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center}',
    '.aze-box{display:flex;flex-direction:column;width:min(480px,100%);height:min(100dvh,720px);overflow:hidden;border-radius:18px;background:#1c0d18;color:#fff3f7;border:1px solid #7a2450;font:14px system-ui,sans-serif}',
    '.aze-h{display:flex;gap:8px;align-items:center;padding:12px 14px;background:linear-gradient(135deg,#ff7a18,#e8307f)}.aze-h b{flex:1;min-width:0;font-size:16px}',
    '.aze-h button{border:0;background:rgba(0,0,0,.25);color:#fff;border-radius:14px;padding:6px 12px;cursor:pointer}',
    '.aze-tabs{display:flex;gap:6px;padding:8px 10px}.aze-tabs button{flex:1;padding:9px;border-radius:18px;border:1px solid #7a2450;background:none;color:#ffc2d8;font-weight:700;cursor:pointer}.aze-tabs button.on{background:#e8307f;color:#fff}',
    '.aze-body{flex:1;min-height:0;display:flex;flex-direction:column}',
    '.aze-scroll{flex:1;min-height:0;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}',
    '.aze-m{align-self:flex-start;max-width:82%;padding:8px 12px;border-radius:14px;background:#33192b;word-break:break-word;white-space:pre-wrap}.aze-m.me{align-self:flex-end;background:#a82563}.aze-m.org{border:1px solid #ffd54a}',
    '.aze-m small{display:block;font-size:11px;opacity:.7;text-align:right}.aze-who{display:block;font-weight:800;font-size:12px;color:#ffb38a}',
    '.aze-card{flex:none;padding:12px;border-radius:14px;border:1px solid #7a2450;background:#29121f;color:inherit;text-align:left;white-space:pre-wrap;word-break:break-word;cursor:pointer}',
    '.aze-act{display:flex;gap:6px;margin-top:8px}.aze-act button{flex:1;padding:8px;border:0;border-radius:10px;font-weight:700;cursor:pointer;background:#4a2840;color:#fff}.aze-act .ok{background:#1f9d57}.aze-act .no{background:#b3302a}',
    '.aze-foot{display:flex;flex-wrap:wrap;gap:6px;padding:8px 10px;border-top:1px solid #4a2840}',
    '.aze-in{flex:1 1 60%;min-width:0;width:100%;box-sizing:border-box;padding:11px;border-radius:12px;border:1px solid #7a2450;background:#12070f;color:#fff;font-size:16px}',
    '.aze-go{min-height:44px;padding:0 16px;border:0;border-radius:12px;background:#ff7a18;color:#210a00;font-weight:800;cursor:pointer}',
    '.aze-empty{opacity:.65;text-align:center;padding:20px}',
    '.aze-toast{position:fixed;left:50%;bottom:220px;transform:translateX(-50%);z-index:100000;background:#29121f;color:#fff;border:1px solid #ff7a18;border-radius:14px;padding:10px 16px}'
  ].join('');
  D.head.appendChild(css);

  async function rpc(name, args) {
    var c = W.azSupabase; if (!c) return { error: { message: 'App is still loading' } };
    try {
      var s = await c.auth.getSession();
      if (!s.data.session) { guest = guest || c.auth.signInAnonymously(); await guest; guest = null; }
      return await c.rpc(name, args || {});
    } catch (e) { guest = null; return { error: { message: 'No connection' } }; }
  }
  function toast(m) { var t = el('div', 'aze-toast', m); D.body.appendChild(t); setTimeout(function () { t.remove(); }, 3500); }
  function mkAudio() { audio = audio || new (W.AudioContext || W.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); return audio; }
  function ding() {
    try {
      var a = mkAudio(), t = a.currentTime;
      [[880, 0], [1175, 0.16]].forEach(function (p) {
        var o = a.createOscillator(), g = a.createGain(), st = t + p[1];
        o.type = 'sine'; o.frequency.value = p[0];
        g.gain.setValueAtTime(0.0001, st); g.gain.exponentialRampToValueAtTime(0.35, st + 0.02); g.gain.exponentialRampToValueAtTime(0.001, st + 0.38);
        o.connect(g); g.connect(a.destination); o.start(st); o.stop(st + 0.4);
      });
      if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
    } catch (e) {}
  }
  ['click', 'touchstart', 'keydown'].forEach(function (ev) { D.addEventListener(ev, function () { try { mkAudio(); } catch (e) {} }, { capture: true, passive: true }); });
  function askNotify() { try { if (W.Notification && Notification.permission === 'default') Notification.requestPermission(); } catch (e) {} }
  function notify(n) { try { if (D.hidden && W.Notification && Notification.permission === 'granted') new Notification('Azmari', { body: 'You have ' + n + ' unread message' + (n > 1 ? 's' : '') }); } catch (e) {} }

  /* ---------- window ---------- */
  function makeWin(title) {
    if (cur) cur.close();
    var ov = el('div', 'aze-ov'), box = el('div', 'aze-box'), head = el('div', 'aze-h'), t = el('b', null, title),
      back = btn(null, '←'), x = btn(null, '✕'), tabs = el('div', 'aze-tabs'), body = el('div', 'aze-body'), w;
    back.style.display = 'none'; head.appendChild(back); head.appendChild(t); head.appendChild(x);
    box.appendChild(head); box.appendChild(tabs); box.appendChild(body); ov.appendChild(box); D.body.appendChild(ov);
    w = { tabs: tabs, body: body, back: back, title: t, load: null, timer: 0 };
    w.close = function () { clearInterval(w.timer); ov.remove(); if (cur === w) cur = null; };
    x.onclick = w.close; ov.addEventListener('click', function (e) { if (e.target === ov) w.close(); });
    w.timer = setInterval(function () { if (w.load) w.load(); }, 1500);
    cur = w; return w;
  }
  function composer(w, o) {
    var foot = el('div', 'aze-foot'), nm = o.name ? inp('Your name', profName() || store('aze_name')) : null,
      msg = inp(o.ph || 'Message...'), go = btn('aze-go', 'Send'), busy = false, myCid = null, last = '';
    if (nm) foot.appendChild(nm); foot.appendChild(msg); foot.appendChild(go); w.body.appendChild(foot);
    async function send() {
      if (busy) return; var body = msg.value.trim(); if (!body) return;
      if (nm && nm.value.trim().length < 2) { toast('Write your name'); return; }
      busy = true; go.disabled = true;
      if (!myCid || body !== last) { myCid = cid(); last = body; }
      var r = await o.send(body, nm ? nm.value.trim() : '', myCid);
      busy = false; go.disabled = false;
      if (r.error) { toast(r.error.message); return; }
      myCid = null; last = ''; msg.value = ''; if (nm) store('aze_name', nm.value.trim());
      if (o.after) o.after();
    }
    go.onclick = send; msg.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
  }
  function ticks(m) { return m.seen_at ? ' ✓✓ Seen' : m.delivered_at ? ' ✓✓' : ' ✓'; }
  function status(s) { return s === 'accepted' ? '✅ Accepted' : s === 'declined' ? '❌ Declined' : '⏳ Waiting'; }
  function renderMsgs(box, msgs, isOwner, after) {
    var near = box.scrollHeight - box.scrollTop - box.clientHeight < 80, first = !box.dataset.init;
    if (!msgs.length && !box.children.length) { box.appendChild(el('div', 'aze-empty', 'No messages yet.')); box.dataset.empty = '1'; box.dataset.init = '1'; return; }
    if (box.dataset.empty && msgs.length) { box.textContent = ''; delete box.dataset.empty; }
    msgs.forEach(function (m) {
      var old = box.querySelector('[data-id="' + m.id + '"]'), sig = [m.status, m.delivered_at, m.seen_at].join('|');
      if (old && old.dataset.sig === sig) return;
      var mine = (m.sender === 'owner') === isOwner, b = el('div', 'aze-m' + (mine ? ' me' : ''));
      b.dataset.id = m.id; b.dataset.sig = sig;
      if (m.mtype === 'reserve') {
        b.appendChild(el('div', null, '🎟 Reservation: ' + m.seats + ' people' + (m.body ? '\n' + m.body : '') + '\n' + status(m.status)));
        if (isOwner && m.status === 'pending') {
          var a = el('div', 'aze-act');
          [['Accept', 'accepted', 'ok'], ['Decline', 'declined', 'no']].forEach(function (k) {
            a.appendChild(btn(k[2], k[0], async function (e) {
              e.target.disabled = true; var r = await rpc('azc_owner_decide', { p_msg: m.id, p_status: k[1] });
              if (r.error) toast(r.error.message); if (after) after();
            }));
          });
          b.appendChild(a);
        }
      } else b.appendChild(el('div', null, m.body));
      b.appendChild(el('small', null, time(m.created_at) + (mine ? ticks(m) : '')));
      if (old) old.replaceWith(b); else box.appendChild(b);
    });
    box.dataset.init = '1'; if (first || near) box.scrollTop = box.scrollHeight;
  }
  function renderGroup(box, list) {
    var near = box.scrollHeight - box.scrollTop - box.clientHeight < 80, first = !box.dataset.init, ids = {};
    if (box.dataset.empty && list.length) { box.textContent = ''; delete box.dataset.empty; }
    list.forEach(function (m) {
      ids[m.id] = 1; if (box.querySelector('[data-id="' + m.id + '"]')) return;
      var b = el('div', 'aze-m' + (m.mine ? ' me' : '') + (m.owner ? ' org' : '')); b.dataset.id = m.id;
      b.appendChild(el('span', 'aze-who', (m.owner ? '⭐ ' : '') + m.name)); b.appendChild(el('div', null, m.body)); b.appendChild(el('small', null, time(m.created_at)));
      box.appendChild(b);
    });
    [].slice.call(box.querySelectorAll('.aze-m')).forEach(function (b) { if (!ids[b.dataset.id]) b.remove(); });
    if (!box.children.length) { box.appendChild(el('div', 'aze-empty', 'No messages in this group yet.')); box.dataset.empty = '1'; }
    box.dataset.init = '1'; if (first || near) box.scrollTop = box.scrollHeight;
  }

  /* ---------- visitor ---------- */
  function openVisitor(ev, tab) {
    var w = makeWin(ev.title || 'Event'), btns = {};
    function show(k) { w.body.textContent = ''; w.load = null; for (var i in btns) btns[i].className = i === k ? 'on' : ''; ({ chat: chat, reserve: reserve, group: group })[k](); }
    [['chat', 'Chat'], ['reserve', 'Reserve'], ['group', 'Group']].forEach(function (t) { btns[t[0]] = btn(null, t[1], function () { show(t[0]); }); w.tabs.appendChild(btns[t[0]]); });
    function chat() {
      var box = el('div', 'aze-scroll'); w.body.appendChild(box);
      var load = async function () {
        var r = await rpc('azc_thread', { p_title: ev.title, p_phone: ev.phone });
        if (!box.isConnected || r.error) return; renderMsgs(box, (r.data && r.data.msgs) || [], false);
      };
      composer(w, { name: true, send: function (b, n, c) { return rpc('azc_send', { p_title: ev.title, p_phone: ev.phone, p_type: 'chat', p_name: n, p_vphone: null, p_seats: null, p_body: b, p_cid: c }); }, after: load });
      w.load = load; load();
    }
    function reserve() {
      var f = el('div', 'aze-scroll'), name = inp('Your name', profName() || store('aze_name')), phone = inp('Your phone, 09...', store('aze_phone'), 'tel'),
        seats = inp('Number of people (1-20)', '1', 'number'), note = inp('Note (optional)', '', 'area'), c = cid(), busy = false;
      seats.min = 1; seats.max = 20;
      [['Name', name], ['Phone', phone], ['Number of people', seats], ['Note', note]].forEach(function (p) { f.appendChild(el('label', null, p[0])); p[1].style.flex = 'none'; f.appendChild(p[1]); });
      var go = btn('aze-go', 'Reserve seats', async function () {
        if (busy) return; busy = true; go.disabled = true;
        var r = await rpc('azc_send', { p_title: ev.title, p_phone: ev.phone, p_type: 'reserve', p_name: name.value.trim(), p_vphone: phone.value.trim(), p_seats: parseInt(seats.value, 10) || null, p_body: note.value.trim(), p_cid: c });
        busy = false; go.disabled = false;
        if (r.error) { toast(r.error.message); return; }
        c = cid(); store('aze_name', name.value.trim()); store('aze_phone', phone.value.trim()); toast('Reservation sent'); show('chat');
      });
      go.style.flex = 'none'; f.appendChild(go); w.body.appendChild(f);
    }
    function group() {
      var info = el('div', 'aze-empty', 'Group room: everyone viewing this event can read your name and message.'), box = el('div', 'aze-scroll');
      info.style.padding = '4px 12px'; w.body.appendChild(info); w.body.appendChild(box);
      var load = async function () {
        var r = await rpc('aze_group_get', { p_title: ev.title, p_phone: ev.phone });
        if (!box.isConnected || r.error) return; renderGroup(box, Array.isArray(r.data) ? r.data : []);
      };
      composer(w, { name: true, send: function (b, n) { return rpc('aze_group_send', { p_title: ev.title, p_phone: ev.phone, p_name: n, p_body: b }); }, after: load });
      w.load = load; load();
    }
    show(tab === 'reserve' || tab === 'group' ? tab : 'chat');
  }

  /* ---------- owner inbox ---------- */
  function openOwner() {
    var w = makeWin('Event messages');
    function list() {
      w.back.style.display = 'none'; w.title.textContent = 'Event messages'; w.body.textContent = ''; w.load = null;
      var box = el('div', 'aze-scroll'), sig = ''; w.body.appendChild(box);
      var load = async function () {
        var r = await rpc('azc_owner_threads'); if (!box.isConnected) return;
        if (r.error) { box.textContent = ''; box.appendChild(el('div', 'aze-empty', r.error.message)); sig = ''; return; }
        var chats = (r.data && r.data.chats) || [], s = JSON.stringify(chats); if (s === sig) return; sig = s; box.textContent = '';
        if (!chats.length) { box.appendChild(el('div', 'aze-empty', 'No chats yet.')); return; }
        chats.forEach(function (x) {
          box.appendChild(btn('aze-card', x.title + ' · ' + (x.name || 'Visitor') + (x.unread ? '  (' + x.unread + ' new)' : '') + (x.pending ? '  🎟 ' + x.pending + ' pending' : '') + '\n' + (x.last || ''), function () { thread(x); }));
        });
      };
      w.load = load; load();
    }
    function thread(x) {
      w.back.style.display = ''; w.back.onclick = list; w.title.textContent = x.title + ' · ' + (x.name || 'Visitor'); w.body.textContent = ''; w.load = null;
      var box = el('div', 'aze-scroll'); w.body.appendChild(box);
      var load = async function () {
        var r = await rpc('azc_owner_open', { p_thread: x.id }); if (!box.isConnected) return;
        if (r.error) { toast(r.error.message); return; } renderMsgs(box, (r.data && r.data.msgs) || [], true, load);
      };
      composer(w, { ph: 'Reply...', send: function (b, n, c) { return rpc('azc_owner_reply', { p_thread: x.id, p_body: b, p_cid: c }); }, after: load });
      w.load = load; load();
    }
    list();
  }

  /* ---------- buttons, counters, notifications ---------- */
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-aze]'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); askNotify();
    var ev = { title: b.getAttribute('data-aze-t') || '', phone: b.getAttribute('data-aze-p') || '' }, k = b.getAttribute('data-aze');
    if (k === 'chat' && cnt.owner && cnt.mine.indexOf(norm(ev.title)) >= 0) { openOwner(); return; }
    openVisitor(ev, k);
  }, true);

  var fab = btn('aze-fab', '🎉', openOwner), fabN = el('i', 'aze-n');
  fab.title = 'Event messages'; fab.appendChild(fabN); D.body.appendChild(fab);
  (function drag() {
    var KEY = 'aze_fab_pos', sx = 0, sy = 0, ox = 0, oy = 0, moved = false, down = false;
    fab.style.touchAction = 'none'; fab.style.userSelect = 'none';
    function place(x, y) {
      var w = fab.offsetWidth || 56, h = fab.offsetHeight || 56;
      x = Math.max(4, Math.min(W.innerWidth - w - 4, x)); y = Math.max(4, Math.min(W.innerHeight - h - 4, y));
      fab.style.setProperty('left', x + 'px', 'important'); fab.style.setProperty('top', y + 'px', 'important');
      fab.style.setProperty('right', 'auto', 'important'); fab.style.setProperty('bottom', 'auto', 'important');
    }
    function start(cx, cy) { var r = fab.getBoundingClientRect(); down = true; moved = false; sx = cx; sy = cy; ox = r.left; oy = r.top; }
    function move(cx, cy) { if (!down) return; if (!moved && Math.abs(cx - sx) + Math.abs(cy - sy) < 8) return; moved = true; place(ox + cx - sx, oy + cy - sy); }
    function end() { if (!down) return; down = false; if (moved) { var r = fab.getBoundingClientRect(); try { localStorage.setItem(KEY, JSON.stringify({ x: r.left, y: r.top })); } catch (e) {} } }
    try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) place(sv.x, sv.y); } catch (e) {}
    fab.addEventListener('mousedown', function (e) { start(e.clientX, e.clientY); e.preventDefault(); });
    D.addEventListener('mousemove', function (e) { move(e.clientX, e.clientY); }); D.addEventListener('mouseup', end);
    fab.addEventListener('touchstart', function (e) { var t = e.touches[0]; start(t.clientX, t.clientY); }, { passive: true });
    D.addEventListener('touchmove', function (e) { if (!down) return; var t = e.touches[0]; move(t.clientX, t.clientY); if (moved) e.preventDefault(); }, { passive: false });
    D.addEventListener('touchend', end); D.addEventListener('touchcancel', end);
    fab.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopImmediatePropagation(); moved = false; } }, true);
    W.addEventListener('resize', function () { var r = fab.getBoundingClientRect(); place(r.left, r.top); });
  })();

  function badges() {
    var map = {};
    cnt.v.concat(cnt.o).forEach(function (x) { var k = norm(x.t); map[k] = (map[k] || 0) + x.n; });
    D.querySelectorAll('[data-aze="chat"]').forEach(function (b) {
      var n = map[norm(b.getAttribute('data-aze-t'))] || 0, i = b.querySelector('.aze-n');
      if (i) { var tx = n > 99 ? '99+' : String(n); if (i.textContent !== tx) i.textContent = tx; i.style.display = n ? 'block' : 'none'; }
      var row = b.closest('.aze-row');
      if (row) {
        var c = row.previousElementSibling;
        if (!c || !c.classList.contains('aze-cnt')) { c = el('div', 'aze-cnt'); row.parentNode.insertBefore(c, row); }
        var txt = n ? '💬 ' + n + ' new message' + (n > 1 ? 's' : '') : ''; if (c.textContent !== txt) c.textContent = txt; c.style.display = n ? 'block' : 'none';
      }
    });
  }
  var busyPoll = false;
  async function poll() {
    if (busyPoll) return; busyPoll = true;
    var r = await rpc('azc_counts'); busyPoll = false;
    if (r.error || !r.data) return;
    var d = r.data; cnt.owner = !!d.owner; cnt.mine = (d.mine || []).map(norm); cnt.o_total = d.o_total || 0; cnt.o = d.o || []; cnt.v = d.v || [];
    var total = cnt.o_total + cnt.v.reduce(function (a, x) { return a + x.n; }, 0);
    fab.style.display = cnt.owner ? 'block' : 'none'; fabN.textContent = cnt.o_total > 99 ? '99+' : cnt.o_total; fabN.style.display = cnt.o_total ? 'block' : 'none';
    if (lastTotal >= 0 && total > lastTotal) { ding(); notify(total); }
    lastTotal = total; D.title = (total ? '(' + total + ') ' : '') + base; badges();
  }
  (function loop() { poll().then(function () { setTimeout(loop, D.hidden ? 10000 : 3000); }, function () { setTimeout(loop, 5000); }); })();
  setInterval(badges, 1500);
  W.azeDing = ding;
})();
