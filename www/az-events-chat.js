/* Event chat system: private chat, seat reservation, group room, organizer inbox */
(function () {
  'use strict';
  var D = document, unread = [], lastVis = -1, lastOwn = -1, guest = null, audio = null;
  function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function btn(c, x, fn) { var b = el('button', c, x); b.type = 'button'; if (fn) b.onclick = fn; return b; }
  function inp(ph, val, type) { var i = el(type === 'area' ? 'textarea' : 'input', 'aze-in'); i.placeholder = ph; i.value = val || ''; if (type && type !== 'area') i.type = type; return i; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch (e) { return ''; } }

  var css = D.createElement('style');
  css.textContent = [
    '.azb-acts.azb-row3:has(.aze-row){flex-wrap:wrap!important}',
    '.aze-row{display:flex;gap:8px;flex:1 0 100%}',
    '.aze-b{position:relative;flex:1 1 0;min-height:44px;border:0;border-radius:22px;font:700 13px system-ui,sans-serif;color:#fff;cursor:pointer;background:linear-gradient(135deg,#ff7a18,#e8307f)}',
    '.aze-n{position:absolute;top:-7px;right:-4px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#ffd54a;color:#2a0b18;font:800 11px/18px system-ui;font-style:normal;text-align:center;display:none;box-sizing:border-box}',
    '.aze-fab{position:fixed;right:16px;bottom:calc(150px + env(safe-area-inset-bottom,0px));width:56px;height:56px;border:0;border-radius:18px;font-size:24px;cursor:pointer;z-index:9998;display:none;background:linear-gradient(135deg,#ff7a18,#e8307f)}',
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
    '.aze-card{flex:none;padding:12px;border-radius:14px;border:1px solid #7a2450;background:#29121f;color:inherit;text-align:left;white-space:pre-wrap;word-break:break-word}button.aze-card{cursor:pointer}',
    '.aze-act{display:flex;gap:6px;margin-top:8px}.aze-act button,.aze-act a{flex:1;padding:8px;border:0;border-radius:10px;font-weight:700;text-align:center;text-decoration:none;cursor:pointer;background:#4a2840;color:#fff}.aze-act .ok{background:#1f9d57}.aze-act .no{background:#b3302a}',
    '.aze-foot{display:flex;flex-wrap:wrap;gap:6px;padding:8px 10px;border-top:1px solid #4a2840}',
    '.aze-in{flex:1 1 60%;min-width:0;width:100%;box-sizing:border-box;padding:11px;border-radius:12px;border:1px solid #7a2450;background:#12070f;color:#fff;font-size:16px}',
    '.aze-go{min-height:44px;padding:0 16px;border:0;border-radius:12px;background:#ff7a18;color:#210a00;font-weight:800;cursor:pointer}',
    '.aze-empty{opacity:.65;text-align:center;padding:20px}',
    '.aze-cnt{display:none;flex:1 0 100%;width:100%;box-sizing:border-box;margin:8px 0 0;padding:6px 12px;border-radius:12px;background:#ffd54a;color:#2a0b18;font:800 13px system-ui,sans-serif;text-align:center}',
    '.aze-toast{position:fixed;left:50%;bottom:220px;transform:translateX(-50%);z-index:100000;background:#29121f;color:#fff;border:1px solid #ff7a18;border-radius:14px;padding:10px 16px}'
  ].join('');
  D.head.appendChild(css);
  var theme = D.createElement('style'); theme.id = 'aze-theme';
  theme.textContent = [
    ':root{--az-orange:#ff8a00;--az-orange2:#ff5e00;--az-neon:#00d4ff}',
    '.aze-fab{background:linear-gradient(135deg,var(--az-orange),var(--az-orange2))!important;border:2px solid var(--az-neon)!important;box-shadow:0 0 6px var(--az-neon),0 0 16px rgba(0,212,255,.6),inset 0 0 8px rgba(0,212,255,.35)!important}',
    '.aze-fab .aze-n{background:var(--az-neon)!important;color:#00212b!important;box-shadow:0 0 8px var(--az-neon)}'
  ].join('');
  D.head.appendChild(theme);

  function client() { return window.azSupabase; }
  async function rpc(name, args) {
    var c = client(); if (!c) return { error: { message: 'App is still loading' } };
    try {
      var s = await c.auth.getSession();
      if (!s.data.session) { guest = guest || c.auth.signInAnonymously(); await guest; guest = null; }
      return await c.rpc(name, args || {});
    } catch (e) { guest = null; return { error: { message: 'No connection' } }; }
  }
  function toast(m) { var t = el('div', 'aze-toast', m); D.body.appendChild(t); setTimeout(function () { t.remove(); }, 3500); }
  function mkAudio() { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); return audio; }
  function ding() {
    try {
      var a = mkAudio(), t = a.currentTime;
      [[880, 0], [1175, 0.16]].forEach(function (p) {
        var o = a.createOscillator(), g = a.createGain(), st = t + p[1];
        o.type = 'sine'; o.frequency.value = p[0];
        g.gain.setValueAtTime(0.0001, st);
        g.gain.exponentialRampToValueAtTime(0.35, st + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.38);
        o.connect(g); g.connect(a.destination); o.start(st); o.stop(st + 0.4);
      });
      if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
    } catch (e) {}
  }
  ['click', 'touchstart', 'keydown'].forEach(function (ev) {
    D.addEventListener(ev, function () { try { mkAudio(); } catch (e) {} }, { capture: true, passive: true });
  });
  window.azeDing = ding;
  function time(s) { return new Date(s).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }

  function windowBox(title) {
    var ov = el('div', 'aze-ov'), box = el('div', 'aze-box'), head = el('div', 'aze-h'), name = el('b', null, title),
      tabs = el('div', 'aze-tabs'), body = el('div', 'aze-body'), back = btn(null, '←'), w;
    w = { tabs: tabs, body: body, back: back, title: name, load: null, timer: 0 };
    w.close = function () { clearInterval(w.timer); ov.remove(); };
    back.style.display = 'none';
    head.appendChild(back); head.appendChild(name); head.appendChild(btn(null, '✕', w.close));
    box.appendChild(head); box.appendChild(tabs); box.appendChild(body); ov.appendChild(box); D.body.appendChild(ov);
    w.timer = setInterval(function () { if (w.load) w.load(); }, 1500);
    return w;
  }
  /* repaint only when data changed, so taps and scrolling are not disturbed */
  function paint(box, data, draw) {
    var sig = JSON.stringify(data); if (box.dataset.sig === sig) return;
    var near = !box.dataset.sig || box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    box.dataset.sig = sig; box.textContent = ''; draw();
    if (near && box.dataset.chat) box.scrollTop = box.scrollHeight;
  }
  function empty(box, text) { box.appendChild(el('div', 'aze-empty', text)); }
  function decideButtons(id, after) {
    var a = el('div', 'aze-act');
    [['Accept', 'accepted', 'ok'], ['Decline', 'declined', 'no']].forEach(function (k) {
      a.appendChild(btn(k[2], k[0], async function () {
        var r = await rpc('aze_owner_decide', { p_msg: id, p_status: k[1] });
        if (r.error) toast(r.error.message); after();
      }));
    });
    return a;
  }
  function statusText(s) { return s === 'accepted' ? '✅ Accepted' : s === 'declined' ? '❌ Declined' : '⏳ Waiting'; }
  function privateMsgs(box, list, owner, after) {
    list = (list || []).slice().sort(function (a, b) { return new Date(a.created_at) - new Date(b.created_at); });
    paint(box, list, function () {
      if (!list.length) empty(box, 'No messages yet.');
      list.forEach(function (m) {
        var mine = (m.sender === 'owner') === owner, b = el('div', 'aze-m' + (mine ? ' me' : '')); b.dataset.key = m.key || ''; b.dataset.nm = m.name || (m.sender === 'owner' ? 'Organizer' : 'Visitor');
        if (m.mtype === 'reserve') {
          b.appendChild(el('div', null, '🎟 Reservation: ' + m.seats + ' people' + (m.body ? '\n' + m.body : '') + '\n' + statusText(m.status)));
          if (owner && m.status === 'pending') b.appendChild(decideButtons(m.id, after));
        } else b.appendChild(el('div', null, m.body));
        b.appendChild(el('small', null, time(m.created_at) + (mine ? (m.seen_at ? ' ✓✓ Seen' : m.delivered_at ? ' ✓✓' : ' ✓') : '')));
        box.appendChild(b);
      });
    });
  }
  function groupMsgs(box, list, remove) {
    list = (list || []).slice().sort(function (a, b) { return new Date(a.created_at) - new Date(b.created_at); });
    paint(box, list, function () {
      if (!list.length) empty(box, 'No messages in this group yet.');
      list.forEach(function (m) {
        var b = el('div', 'aze-m' + (m.mine ? ' me' : '') + (m.owner ? ' org' : '')); b.dataset.key = m.key || ''; b.dataset.nm = m.name || '';
        b.appendChild(el('span', 'aze-who', (m.owner ? '⭐ ' : '') + m.name));
        b.appendChild(el('div', null, m.body));
        b.appendChild(el('small', null, time(m.created_at)));
        if (remove) { var a = el('div', 'aze-act'); a.appendChild(btn('no', 'Delete', function () { remove(m.id); })); b.appendChild(a); }
        box.appendChild(b);
      });
    });
  }
  /* message list plus input; used by private chat and group, for both sides */
  function chatPane(w, fetcher, render, sender, nameField) {
    w.body.textContent = '';
    var list = el('div', 'aze-scroll'), foot = el('div', 'aze-foot'), text = inp('Message...'), go;
    list.dataset.chat = '1';
    var name = nameField ? inp('Your name', (prof().name || store('aze_name'))) : null;
    async function load() {
      var r = await fetcher(); if (!list.isConnected) return;
      if (r.error) { list.dataset.sig = ''; list.textContent = r.error.message; return; }
      render(list, r.data, load);
    }
    async function send() {
      if (!text.value.trim() || go.disabled) return;
      go.disabled = true;
      var r = await sender(text.value.trim(), name ? name.value.trim() : '');
      go.disabled = false;
      if (r.error) { toast(r.error.message); return; }
      if (name) store('aze_name', name.value.trim());
      text.value = ''; load();
    }
    go = btn('aze-go', 'Send', send);
    text.onkeydown = function (e) { if (e.key === 'Enter') send(); };
    if (name) foot.appendChild(name);
    foot.appendChild(text); foot.appendChild(go); w.body.appendChild(list); w.body.appendChild(foot);
    w.load = load; load();
  }
  function tabBar(w, defs, start) {
    var all = {};
    defs.forEach(function (d) {
      all[d[0]] = btn(null, d[1], function () { select(d[0]); });
      w.tabs.appendChild(all[d[0]]);
    });
    function select(k) { Object.keys(all).forEach(function (x) { all[x].className = x === k ? 'on' : ''; }); defs.forEach(function (d) { if (d[0] === k) d[2](); }); }
    select(start);
    return select;
  }

  /* visitor */
  function openVisitor(ev, start) {
    var w = windowBox(ev.title), go;
    var a = { p_title: ev.title, p_phone: ev.phone };
    function args(more) { return Object.assign({}, a, more); }
    function chat() {
      chatPane(w, function () { return rpc('aze_thread', a); },
        function (box, data) { privateMsgs(box, data.msgs || [], false); },
        function (body, name) { return rpc('aze_send', args({ p_type: 'chat', p_name: name, p_vphone: null, p_seats: null, p_body: body })); }, true);
    }
    function group() {
      chatPane(w, function () { return rpc('aze_group_get', a); },
        function (box, data) { groupMsgs(box, data || []); },
        function (body, name) { return rpc('aze_group_send', args({ p_name: name, p_body: body })); }, true);
      var note = el('div', 'aze-empty', 'Group room: everyone viewing this event can read your name and message.');
      note.style.padding = '4px 12px'; w.body.insertBefore(note, w.body.firstChild);
    }
    function reserve() {
      w.load = null; w.body.textContent = '';
      var f = el('div', 'aze-scroll'), name = inp('Your name', (prof().name || store('aze_name'))), phone = inp('Your phone, 09...', store('aze_phone'), 'tel'),
        seats = inp('Number of people (1-20)', '1', 'number'), note = inp('Note (optional)', '', 'area');
      seats.min = 1; seats.max = 20;
      [['Name', name], ['Phone', phone], ['Number of people', seats], ['Note', note]].forEach(function (p) {
        f.appendChild(el('label', null, p[0])); p[1].style.flex = 'none'; f.appendChild(p[1]);
      });
      go = btn('aze-go', 'Reserve seats', async function () {
        go.disabled = true;
        var r = await rpc('aze_send', args({ p_type: 'reserve', p_name: name.value.trim(), p_vphone: phone.value.trim(), p_seats: parseInt(seats.value, 10) || null, p_body: note.value.trim() }));
        go.disabled = false;
        if (r.error) { toast(r.error.message); return; }
        store('aze_name', name.value.trim()); store('aze_phone', phone.value.trim()); toast('Reservation sent'); select('chat');
      });
      go.style.flex = 'none'; f.appendChild(go); w.body.appendChild(f);
    }
    var select = tabBar(w, [['chat', 'Chat', chat], ['reserve', 'Reserve', reserve], ['group', 'Group', group]], start);
  }

  /* organizer */
  function openOwner() {
    var w = windowBox('Event messages'), current = 'chats';
    function home(tab) {
      current = tab; w.back.style.display = 'none'; w.tabs.style.display = ''; w.title.textContent = 'Event messages'; w.body.textContent = '';
      var box = el('div', 'aze-scroll'); w.body.appendChild(box);
      w.load = async function () {
        var r = await rpc('aze_owner_list'); if (!box.isConnected) return;
        if (r.error) { box.dataset.sig = ''; box.textContent = r.error.message; return; }
        var L = r.data[tab] || [];
        paint(box, L, function () {
          if (!L.length) empty(box, 'Nothing here yet.');
          if (tab === 'reservations' && L.length) {
            var total = L.reduce(function (n, x) { return n + (x.status === 'accepted' ? x.seats : 0); }, 0);
            box.appendChild(el('div', 'aze-card', 'Accepted seats (all your events): ' + total));
          }
          L.forEach(function (x) {
            var c;
            if (tab === 'chats') {
              c = btn('aze-card', x.title + ' · ' + (x.name || 'Visitor') + (x.unread ? '  (' + x.unread + ' new)' : '') + '\n' + (x.last || ''), function () { thread(x); });
            } else if (tab === 'rooms') {
              c = btn('aze-card', '👥 ' + x.title + '\n' + x.count + ' messages', function () { room(x); });
            } else {
              c = el('div', 'aze-card', x.title + '\n' + x.name + ' · ' + x.seats + ' people' + (x.body ? '\n' + x.body : '') + '\n' + statusText(x.status));
              if (x.status === 'pending') c.appendChild(decideButtons(x.id, w.load));
              var a = el('div', 'aze-act'), call = el('a', null, 'Call ' + (x.phone || ''));
              call.href = 'tel:' + String(x.phone || '').replace(/[^\d+]/g, ''); a.appendChild(call);
              a.appendChild(btn(null, 'Open chat', function () { thread({ id: x.thread, title: x.title, name: x.name }); }));
              c.appendChild(a);
            }
            box.appendChild(c);
          });
        });
      };
      w.load();
    }
    function inner(title) { w.back.style.display = ''; w.tabs.style.display = 'none'; w.title.textContent = title; }
    function thread(t) {
      inner(t.title + ' · ' + (t.name || 'Visitor'));
      chatPane(w, function () { return rpc('aze_owner_open', { p_thread: t.id }); },
        function (box, data, again) { privateMsgs(box, data.msgs || [], true, again); },
        function (body) { return rpc('aze_owner_reply', { p_thread: t.id, p_body: body }); });
    }
    function room(x) {
      inner('👥 ' + x.title);
      chatPane(w, function () { return rpc('aze_owner_room', { p_post: x.post }); },
        function (box, data, again) {
          groupMsgs(box, data || [], async function (id) {
            if (!window.confirm('Delete this message for everyone?')) return;
            var r = await rpc('aze_group_delete', { p_id: id }); if (r.error) toast(r.error.message); again();
          });
        },
        function (body) { return rpc('aze_owner_room_send', { p_post: x.post, p_body: body }); });
    }
    var select = tabBar(w, [['chats', 'Chats', function () { home('chats'); }], ['reservations', 'Reservations', function () { home('reservations'); }], ['rooms', 'Groups', function () { home('rooms'); }]], current);
    w.back.onclick = function () { select(current); };
  }

  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-aze]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    openVisitor({ title: b.getAttribute('data-aze-t'), phone: b.getAttribute('data-aze-p') }, b.getAttribute('data-aze'));
  }, true);

  var fab = btn('aze-fab', '🎉', openOwner), fabN = el('i', 'aze-n');
  fab.title = 'Event messages'; fab.appendChild(fabN); D.body.appendChild(fab);
  (function dragFab() {
    var KEY = 'aze_fab_pos', sx = 0, sy = 0, ox = 0, oy = 0, moved = false, down = false;
    fab.style.touchAction = 'none'; fab.style.cursor = 'grab'; fab.style.userSelect = 'none';
    function place(x, y) {
      var w = fab.offsetWidth || 56, h = fab.offsetHeight || 56;
      x = Math.max(4, Math.min(window.innerWidth - w - 4, x));
      y = Math.max(4, Math.min(window.innerHeight - h - 4, y));
      fab.style.setProperty('left', x + 'px', 'important');
      fab.style.setProperty('top', y + 'px', 'important');
      fab.style.setProperty('right', 'auto', 'important');
      fab.style.setProperty('bottom', 'auto', 'important');
    }
    function start(cx, cy) { var r = fab.getBoundingClientRect(); down = true; moved = false; sx = cx; sy = cy; ox = r.left; oy = r.top; }
    function move(cx, cy) {
      if (!down) return;
      if (!moved && Math.abs(cx - sx) + Math.abs(cy - sy) < 8) return;
      moved = true; place(ox + cx - sx, oy + cy - sy);
    }
    function end() {
      if (!down) return; down = false;
      if (moved) { var r = fab.getBoundingClientRect(); try { localStorage.setItem(KEY, JSON.stringify({ x: r.left, y: r.top })); } catch (e) {} }
    }
    try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) place(sv.x, sv.y); } catch (e) {}
    fab.addEventListener('mousedown', function (e) { start(e.clientX, e.clientY); e.preventDefault(); });
    D.addEventListener('mousemove', function (e) { move(e.clientX, e.clientY); });
    D.addEventListener('mouseup', end);
    fab.addEventListener('touchstart', function (e) { var t = e.touches[0]; start(t.clientX, t.clientY); }, { passive: true });
    D.addEventListener('touchmove', function (e) { if (!down) return; var t = e.touches[0]; move(t.clientX, t.clientY); if (moved) e.preventDefault(); }, { passive: false });
    D.addEventListener('touchend', end);
    D.addEventListener('touchcancel', end);
    fab.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopImmediatePropagation(); moved = false; } }, true);
    window.addEventListener('resize', function () { var r = fab.getBoundingClientRect(); place(r.left, r.top); });
    window.azeFabDrag = 'v3';
  })();
  var avCss = D.createElement('style');
  avCss.textContent = '.aze-av{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;margin-right:6px;vertical-align:middle;overflow:hidden;background:#e8307f;color:#fff;font:800 12px system-ui;font-style:normal}.aze-av img{width:100%;height:100%;object-fit:cover}';
  D.head.appendChild(avCss);
  var AV = {}, avBusy = false, lastSig = '';
  function prof() {
    var a = null;
    try { if (typeof acct !== 'undefined' && acct) a = acct; } catch (e) {}
    if (!a && window.acct) a = window.acct;
    var pic = a && typeof a.pic === 'string' && a.pic.length < 20000 ? a.pic : '';
    return { name: a && a.name ? String(a.name) : '', pic: pic };
  }
  async function syncProfile() {
    var p = prof(); if (!p.name && !p.pic) return;
    var sig = p.name + '|' + p.pic.length + '|' + p.pic.slice(-24); if (sig === lastSig) return;
    var r = await rpc('aze_avatar_set', { p_pic: p.pic, p_name: p.name });
    if (!r.error) { lastSig = sig; AV = {}; }
  }
  function letter(n) { return (String(n || '?').trim().charAt(0) || '?').toUpperCase(); }
  function paintAv(sp, info, nm) {
    var pic = info && info.pic;
    if (pic && /^data:image\//.test(pic)) {
      if (sp.dataset.p !== pic) { sp.dataset.p = pic; sp.textContent = ''; var im = D.createElement('img'); im.alt = ''; im.src = pic; sp.appendChild(im); }
    } else if (sp.dataset.p !== 'L' + letter(nm)) { sp.dataset.p = 'L' + letter(nm); sp.textContent = letter(nm); }
  }
  async function decorate() {
    if (avBusy) return; avBusy = true;
    try {
      var need = [];
      D.querySelectorAll('.aze-m[data-key]').forEach(function (b) {
        var k = b.dataset.key; if (!k) return;
        var who = b.querySelector('.aze-who'), sp, wn;
        if (!who) { who = el('span', 'aze-who'); wn = el('span', 'aze-wn', b.dataset.nm || ''); who.appendChild(wn); b.insertBefore(who, b.firstChild); }
        sp = who.querySelector('.aze-av'); if (!sp) { sp = el('i', 'aze-av'); who.insertBefore(sp, who.firstChild); }
        wn = who.querySelector('.aze-wn');
        var info = AV[k];
        if (wn && info && info.name) wn.textContent = info.name;
        paintAv(sp, info, (info && info.name) || b.dataset.nm);
        if (!(k in AV) && need.indexOf(k) < 0) need.push(k);
      });
      if (need.length) {
        var r = await rpc('aze_avatar_get', { p_keys: need.slice(0, 50) });
        if (!r.error) { var d = r.data || {}; need.forEach(function (k) { AV[k] = d[k] || {}; }); }
      }
    } catch (e) {}
    avBusy = false;
  }
  setInterval(decorate, 1200); setInterval(function () { AV = {}; }, 20000);
  setInterval(syncProfile, 5000); setTimeout(syncProfile, 3000);
  window.azeSyncProfile = syncProfile;
  async function pollOwner() {
    var r = await rpc('aze_owner_count');
    if (r.error) { fab.style.display = 'none'; lastOwn = -1; return; }
    var n = Number(r.data) || 0; fab.style.display = 'block'; fabN.textContent = n; fabN.style.display = n ? 'block' : 'none';
    if (lastOwn >= 0 && n > lastOwn) ding(); lastOwn = n;
  }
  function badges() {
    D.querySelectorAll('[data-aze="chat"]').forEach(function (b) {
      var n = 0; unread.forEach(function (x) { if (x.t === (b.getAttribute('data-aze-t') || '').trim()) n += x.n; });
      var i = b.querySelector('.aze-n'); if (!i) return;
      if (i.textContent !== String(n)) i.textContent = n;
      i.style.display = n ? 'block' : 'none';
      var row = b.closest('.aze-row');
      if (row) {
        var c = row.previousElementSibling;
        if (!c || !c.classList.contains('aze-cnt')) { c = D.createElement('div'); c.className = 'aze-cnt'; row.parentNode.insertBefore(c, row); }
        var txt = n ? '\uD83D\uDCAC ' + n + ' new message' + (n > 1 ? 's' : '') : '';
        if (c.textContent !== txt) c.textContent = txt;
        c.style.display = n ? 'block' : 'none';
      }
    });
  }
  async function pollVisitor() {
    var r = await rpc('aze_visitor_unread'); if (r.error) return;
    unread = r.data || []; var n = unread.reduce(function (a, x) { return a + x.n; }, 0);
    if (lastVis >= 0 && n > lastVis) ding(); lastVis = n; badges();
  }
  setInterval(badges, 1500); setInterval(pollOwner, 3000); setInterval(pollVisitor, 3000);
  setTimeout(pollOwner, 1800); setTimeout(pollVisitor, 2600);
})();
