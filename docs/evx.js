/* =====================================================================
   EVX - Event chat + booking for Azmari  (v1.0)
   One file. Add with:  <script src="evx.js"></script>
   - Works with the existing event cards: buttons with data-aze="chat|reserve|group"
     data-aze-t="<event title>"  data-aze-p="<organizer phone>"
   - Everything is prefixed evx- ; it touches no other section.
   - Backend: Supabase (run evx.sql once).  Demo mode (no server) when
     window.EVX_DEMO = true  or  localStorage.evx_demo = "1".
   ===================================================================== */
(function () {
  'use strict';
  if (window.EVX) return;
  var D = document, W = window;

  /* ------------------------------------------------ text (English + Amharic) */
  var TXT = {
    en: {
      messages: 'Messages', chat: 'Chat', reserve: 'Reserve', group: 'Group', send: 'Send', msgph: 'Message…',
      organizer: 'Organizer', you: 'You', empty_inbox: 'No messages yet', empty_inbox2: 'Open an event and tap Chat or Reserve.',
      pick: 'Your messages', pick2: 'Pick a conversation, or open an event to start one.',
      seen: 'Seen', delivered: 'Delivered', sent: 'Sent', ask: 'Ask the organizer anything',
      q1: 'What time does it start?', q2: 'How much is the ticket?', q3: 'Is there parking?',
      res_title: 'Reserve seats', people: 'people', person: 'person', how_many: 'How many people?',
      left: '{n} seats left', full: 'Fully booked', closed: 'Reservations are closed', unlimited: 'Seats available',
      your_name: 'Your name', your_phone: 'Your phone', note: 'Note for the organizer (optional)',
      req: 'Request reservation', req_sent: 'Reservation requested', reservation: 'Reservation',
      pending: 'Waiting for the organizer', accepted: 'Confirmed', declined: 'Declined', cancelled: 'Cancelled',
      accept: 'Accept', decline: 'Decline', cancel_res: 'Cancel reservation', code: 'Ticket code',
      group_hint: 'Group room: everyone who opens this event can read these messages.',
      group_empty: 'Be the first to say something.', del: 'Delete', del_q: 'Delete this message?',
      today: 'Today', yesterday: 'Yesterday', now: 'now', m: 'm', h: 'h', d: 'd',
      login: 'Create your account first', login2: 'You need your Azmari account to chat and reserve.', open_acct: 'Open account',
      conn: 'No connection. Try again.', loading: 'App is still loading…', notinstalled: 'Event chat is not set up yet (run evx.sql in Supabase).',
      manage: 'Your event', bookings: 'Bookings', chats: 'Chats', settings: 'Settings',
      seats_conf: 'Confirmed seats', capacity: 'Total seats (empty = no limit)', open_res: 'Accept new reservations',
      save: 'Save', saved: 'Saved', call: 'Call', no_book: 'No reservations yet', no_chats: 'No chats yet',
      back: 'Back', close: 'Close', blocked: 'Blocked: ', demo: 'Demo mode', event: 'Event', visitor: 'Visitor', req_for: 'Request for'
    },
    am: {
      messages: 'መልእክቶች', chat: 'ውይይት', reserve: 'ቦታ ያስይዙ', group: 'ቡድን', send: 'ላክ', msgph: 'መልእክት ይጻፉ…',
      organizer: 'አዘጋጅ', you: 'እርስዎ', empty_inbox: 'እስካሁን መልእክት የለም', empty_inbox2: 'ዝግጅት ከፍተው ውይይት ወይም ቦታ ማስያዝ ይጫኑ።',
      pick: 'መልእክቶችዎ', pick2: 'ውይይት ይምረጡ ወይም ዝግጅት ከፍተው ይጀምሩ።',
      seen: 'ታይቷል', delivered: 'ደርሷል', sent: 'ተልኳል', ask: 'አዘጋጁን ማንኛውንም ይጠይቁ',
      q1: 'ስንት ሰዓት ይጀምራል?', q2: 'የትኬቱ ዋጋ ስንት ነው?', q3: 'የመኪና ማቆሚያ አለ?',
      res_title: 'ቦታ ያስይዙ', people: 'ሰዎች', person: 'ሰው', how_many: 'ስንት ሰው?',
      left: '{n} ቦታ ቀርቷል', full: 'ሞልቷል', closed: 'ቦታ ማስያዝ ተዘግቷል', unlimited: 'ቦታ አለ',
      your_name: 'ስምዎ', your_phone: 'ስልክዎ', note: 'ለአዘጋጁ ማስታወሻ (አማራጭ)',
      req: 'ቦታ ይጠይቁ', req_sent: 'ጥያቄው ተልኳል', reservation: 'ቦታ ማስያዝ',
      pending: 'አዘጋጁን በመጠባበቅ ላይ', accepted: 'ተረጋግጧል', declined: 'አልተቀበለም', cancelled: 'ተሰርዟል',
      accept: 'ተቀበል', decline: 'አትቀበል', cancel_res: 'ማስያዣውን ሰርዝ', code: 'የትኬት ኮድ',
      group_hint: 'የቡድን ክፍል፦ ይህን ዝግጅት የሚከፍቱ ሁሉ እነዚህን መልእክቶች ያያሉ።',
      group_empty: 'መጀመሪያ ይጻፉ።', del: 'ሰርዝ', del_q: 'ይህ መልእክት ይሰረዝ?',
      today: 'ዛሬ', yesterday: 'ትናንት', now: 'አሁን', m: 'ደ', h: 'ሰ', d: 'ቀ',
      login: 'መጀመሪያ መለያዎን ይክፈቱ', login2: 'ለመወያየትና ቦታ ለማስያዝ የአዝማሪ መለያ ያስፈልጋል።', open_acct: 'መለያ ክፈት',
      conn: 'ግንኙነት የለም። እንደገና ይሞክሩ።', loading: 'መተግበሪያው እየተጫነ ነው…', notinstalled: 'የዝግጅት ውይይት ገና አልተዘጋጀም።',
      manage: 'ዝግጅትዎ', bookings: 'ቦታ ማስያዣዎች', chats: 'ውይይቶች', settings: 'ቅንብሮች',
      seats_conf: 'የተረጋገጡ ቦታዎች', capacity: 'ጠቅላላ ቦታ (ባዶ = ገደብ የለም)', open_res: 'አዲስ ማስያዣ ተቀበል',
      save: 'አስቀምጥ', saved: 'ተቀምጧል', call: 'ደውል', no_book: 'እስካሁን ማስያዣ የለም', no_chats: 'እስካሁን ውይይት የለም',
      back: 'ተመለስ', close: 'ዝጋ', blocked: 'ታግዷል፦ ', demo: 'የሙከራ ሁነታ', event: 'ዝግጅት', visitor: 'እንግዳ', req_for: 'ጥያቄ ለ'
    }
  };
  function lang() { var l = (D.documentElement.lang || 'en').slice(0, 2); return TXT[l] ? l : 'en'; }
  function t(k, n) {
    var s = (TXT[lang()] && TXT[lang()][k]) || TXT.en[k] || k;
    return n == null ? s : s.replace('{n}', n);
  }

  /* ------------------------------------------------ tiny helpers */
  function el(tag, cls, text) { var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn, label) {
    var b = el('button', cls, text); b.type = 'button';
    if (fn) b.addEventListener('click', fn);
    if (label) b.setAttribute('aria-label', label);
    return b;
  }
  function icon(path, fill) {
    var s = el('span', 'evx-ic');
    s.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="' + (fill ? 'currentColor' : 'none') +
      '" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
    return s;
  }
  var P = {
    plane: '<path d="M22 3 2 10.5l7 3 3 7z"/><path d="M22 3 9 13.5"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    close: '<path d="M5 5l14 14M19 5L5 19"/>',
    heart: '<path d="M12 21s-7-4.6-9.3-9A5.4 5.4 0 0 1 12 6a5.4 5.4 0 0 1 9.3 6c-2.3 4.4-9.3 9-9.3 9z"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'
  };
  function d9(p) { return String(p || '').replace(/\D/g, '').slice(-9); }
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9\u1200-\u137f]+/g, '-').replace(/^-|-$/g, '').slice(0, 40); }
  function hue(s) { var h = 0, i; s = String(s || '?'); for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
  function acct() {
    try { var a = JSON.parse(localStorage.getItem('acct') || 'null'); return a && a.name && a.phone ? a : null; } catch (e) { return null; }
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hhmm(iso) { var d = new Date(iso); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function dayLabel(iso) {
    var d = new Date(iso), n = new Date(), y = new Date(Date.now() - 86400000);
    if (d.toDateString() === n.toDateString()) return t('today');
    if (d.toDateString() === y.toDateString()) return t('yesterday');
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }
  function ago(iso) {
    var d = new Date(iso), s = (Date.now() - d.getTime()) / 1000;
    if (s < 60) return t('now'); if (s < 3600) return Math.floor(s / 60) + t('m');
    if (s < 86400) return Math.floor(s / 3600) + t('h'); if (s < 604800) return Math.floor(s / 86400) + t('d');
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }
  function avatar(name, size, opts) {
    opts = opts || {};
    var wrap = el('span', 'evx-ring' + (opts.ring ? ' on' : '')), a = el('span', 'evx-av');
    a.style.width = a.style.height = size + 'px'; a.style.fontSize = Math.round(size * 0.42) + 'px';
    if (opts.emoji) { a.textContent = opts.emoji; a.style.background = 'var(--bub)'; }
    else { a.textContent = (String(name || '?').trim().charAt(0) || '?').toUpperCase(); a.style.background = 'hsl(' + hue(name) + ',52%,52%)'; }
    wrap.appendChild(a); return wrap;
  }
  var toastEl = null;
  function toast(msg) {
    if (toastEl) toastEl.remove();
    toastEl = el('div', 'evx-toast', msg); toastEl.setAttribute('role', 'status'); D.body.appendChild(toastEl);
    var me = toastEl; setTimeout(function () { if (me.parentNode) me.remove(); }, 3200);
  }
  var audio = null;
  function ding() {
    try {
      audio = audio || new (W.AudioContext || W.webkitAudioContext)();
      var o = audio.createOscillator(), g = audio.createGain(), n = audio.currentTime;
      o.frequency.value = 740; g.gain.setValueAtTime(0.12, n); g.gain.exponentialRampToValueAtTime(0.001, n + 0.35);
      o.connect(g); g.connect(audio.destination); o.start(n); o.stop(n + 0.35);
    } catch (e) {}
  }

  /* ------------------------------------------------ backend: Supabase */
  var guest = null, helloSig = '';
  function nice(err) {
    var m = (err && err.message) || t('conn');
    if (/Could not find the function|PGRST202|schema cache|does not exist/i.test(m + ' ' + (err && err.code))) return t('notinstalled');
    return m;
  }
  async function sbRpc(name, args) {
    var c = W.azSupabase || W.azSb;
    if (!c) return { error: { message: t('loading') } };
    try {
      var s = await c.auth.getSession();
      if (!s.data.session) { guest = guest || c.auth.signInAnonymously(); try { await guest; } finally { guest = null; } s = await c.auth.getSession(); }
      var a = acct();
      if (a && s.data.session) {
        var sig = s.data.session.user.id + '|' + a.name + '|' + a.phone;
        if (sig !== helloSig) {
          var h = await c.rpc('evx_hello', { p_name: a.name, p_phone: a.phone });
          if (h.error) return h;
          helloSig = sig;
        }
      }
      return await c.rpc(name, args || {});
    } catch (e) { guest = null; return { error: { message: t('conn') } }; }
  }

  /* ------------------------------------------------ backend: demo (localStorage) */
  var LKEY = 'evx_demo_db_v1';
  function ldb() {
    try { var o = JSON.parse(localStorage.getItem(LKEY) || 'null'); if (o && o.events) return o; } catch (e) {}
    return { seq: 1, events: {}, threads: [], messages: [], bookings: [], group: [] };
  }
  function lme(need) {
    var a = acct();
    if (!a) { if (need) throw new Error('Please log in to your account first'); return null; }
    return { d9: d9(a.phone), name: a.name, phone: a.phone };
  }
  function nowIso() { return new Date().toISOString(); }
  function sumTaken(db, key) { return db.bookings.filter(function (b) { return b.event_key === key && b.status === 'accepted'; }).reduce(function (n, b) { return n + b.seats; }, 0); }
  function lflood(db, me) {
    var cut = Date.now() - 20000, n = db.messages.filter(function (m) {
      var th = db.threads.filter(function (x) { return x.id === m.thread_id; })[0];
      return th && new Date(m.created_at).getTime() > cut && ((m.sender === 'visitor' && th.visitor_d9 === me.d9) || (m.sender === 'owner' && th.owner_d9 === me.d9));
    }).length;
    if (n >= 12) throw new Error('Slow down a little');
  }
  function roleOf(th, me) { return th.visitor_d9 === me.d9 ? 'visitor' : th.owner_d9 === me.d9 ? 'owner' : null; }
  var L = {
    hello: function () { return { d9: lme(true).d9 }; },
    event: function (a, db) {
      var me = lme(false), key = 'ev-' + d9(a.p_phone) + '-' + slug(a.p_title);
      var ev = db.events[key] || (db.events[key] = { event_key: key, owner_d9: d9(a.p_phone), title: a.p_title || '', capacity: null, open: true });
      return { event_key: key, title: ev.title, capacity: ev.capacity, open: ev.open, taken: sumTaken(db, key), is_owner: !!me && me.d9 === ev.owner_d9 };
    },
    event_settings: function (a, db) {
      var me = lme(true), ev = db.events[a.p_event];
      if (!ev || ev.owner_d9 !== me.d9) throw new Error('Only the organizer can do this');
      ev.capacity = a.p_capacity && a.p_capacity > 0 ? a.p_capacity : null; if (a.p_open != null) ev.open = !!a.p_open;
      return { ok: true };
    },
    find_thread: function (a, db) {
      var me = lme(false); if (!me) return null;
      var th = db.threads.filter(function (x) { return x.event_key === a.p_event && x.visitor_d9 === me.d9; })[0];
      return th ? th.id : null;
    },
    send: function (a, db) {
      var me = lme(true), th, role, ev, body = String(a.p_body || '').trim(), mid, bid = null;
      lflood(db, me);
      if (!a.p_thread) {
        ev = db.events[a.p_event]; if (!ev) throw new Error('Event not found');
        if (ev.owner_d9 === me.d9) throw new Error('You are the organizer of this event');
        th = db.threads.filter(function (x) { return x.event_key === ev.event_key && x.visitor_d9 === me.d9; })[0];
        if (!th) { th = { id: 't' + (db.seq++), event_key: ev.event_key, event_title: ev.title, owner_d9: ev.owner_d9, visitor_d9: me.d9, visitor_name: me.name, visitor_phone: me.phone, last_body: '', last_at: nowIso(), owner_unread: 0, visitor_unread: 0 }; db.threads.push(th); }
        role = 'visitor';
      } else {
        th = db.threads.filter(function (x) { return x.id === a.p_thread; })[0];
        if (!th) throw new Error('Conversation not found');
        role = roleOf(th, me); if (!role) throw new Error('Not allowed');
        ev = db.events[th.event_key];
      }
      mid = db.seq++;
      if (a.p_kind === 'booking') {
        if (role !== 'visitor') throw new Error('Only visitors can reserve');
        if (!ev.open) throw new Error('Reservations are closed for this event');
        if (!a.p_seats || a.p_seats < 1 || a.p_seats > 20) throw new Error('Choose 1 to 20 people');
        if (db.bookings.filter(function (b) { return b.thread_id === th.id && b.status === 'pending'; }).length >= 3) throw new Error('You already have 3 reservations waiting');
        var taken = sumTaken(db, ev.event_key);
        if (ev.capacity && taken + a.p_seats > ev.capacity) throw new Error('Only ' + Math.max(ev.capacity - taken, 0) + ' seats left');
        db.messages.push({ id: mid, thread_id: th.id, sender: 'visitor', kind: 'booking', body: '', reaction: null, created_at: nowIso(), delivered_at: null, seen_at: null });
        bid = 'b' + (db.seq++);
        db.bookings.push({ id: bid, thread_id: th.id, message_id: mid, event_key: ev.event_key, visitor_d9: me.d9, name: me.name, phone: me.phone, seats: a.p_seats, note: String(a.p_note || '').slice(0, 300), status: 'pending', code: null, created_at: nowIso() });
        body = '🎟 Reservation: ' + a.p_seats + (a.p_seats === 1 ? ' person' : ' people');
      } else {
        if (!body) throw new Error('Write a message first');
        db.messages.push({ id: mid, thread_id: th.id, sender: role, kind: 'text', body: body.slice(0, 1000), reaction: null, created_at: nowIso(), delivered_at: null, seen_at: null });
      }
      th.last_body = body.slice(0, 140); th.last_at = nowIso();
      if (role === 'visitor') th.owner_unread++; else th.visitor_unread++;
      return { thread: th.id, message: mid, booking: bid };
    },
    thread: function (a, db) {
      var me = lme(true), th = db.threads.filter(function (x) { return x.id === a.p_thread; })[0];
      if (!th) throw new Error('Conversation not found');
      var role = roleOf(th, me); if (!role) throw new Error('Not allowed');
      db.messages.forEach(function (m) { if (m.thread_id === th.id && m.sender !== role && m.sender !== 'system' && !m.seen_at) { m.seen_at = m.delivered_at = nowIso(); } });
      if (role === 'owner') th.owner_unread = 0; else th.visitor_unread = 0;
      var ev = db.events[th.event_key] || {};
      var msgs = db.messages.filter(function (m) { return m.thread_id === th.id; }).slice(-(a.p_limit || 200)).map(function (m) {
        var b = db.bookings.filter(function (x) { return x.message_id === m.id; })[0];
        return { id: m.id, mine: m.sender === role, sender: m.sender, kind: m.kind, body: m.body, reaction: m.reaction, at: m.created_at, seen: !!m.seen_at, delivered: !!m.delivered_at,
          booking: b ? { id: b.id, seats: b.seats, note: b.note, status: b.status, code: b.code, name: b.name, phone: b.phone } : null };
      });
      return { role: role, thread: { id: th.id, event_key: th.event_key, title: th.event_title, visitor_name: th.visitor_name, visitor_phone: role === 'owner' ? th.visitor_phone : null },
        event: { capacity: ev.capacity || null, open: ev.open !== false, taken: sumTaken(db, th.event_key) }, messages: msgs };
    },
    react: function (a, db) {
      var me = lme(true), m = db.messages.filter(function (x) { return x.id === a.p_message; })[0]; if (!m) throw new Error('Message not found');
      var th = db.threads.filter(function (x) { return x.id === m.thread_id; })[0];
      if (!roleOf(th, me)) throw new Error('Not allowed');
      m.reaction = m.reaction === a.p_emoji ? null : a.p_emoji; return null;
    },
    booking_decide: function (a, db) {
      var me = lme(true), b = db.bookings.filter(function (x) { return x.id === a.p_booking; })[0]; if (!b) throw new Error('Reservation not found');
      var th = db.threads.filter(function (x) { return x.id === b.thread_id; })[0], ev = db.events[b.event_key], code = null;
      if (a.p_status === 'cancelled') { if (th.visitor_d9 !== me.d9) throw new Error('Not allowed'); if (b.status !== 'pending' && b.status !== 'accepted') throw new Error('Already ' + b.status); }
      else { if (th.owner_d9 !== me.d9) throw new Error('Only the organizer can do this'); if (b.status !== 'pending') throw new Error('Already ' + b.status); }
      if (a.p_status === 'accepted') {
        var taken = sumTaken(db, b.event_key);
        if (ev.capacity && taken + b.seats > ev.capacity) throw new Error('Not enough seats left (' + Math.max(ev.capacity - taken, 0) + ' left)');
        code = 'AZ-' + Math.random().toString(36).slice(2, 7).toUpperCase();
      }
      b.status = a.p_status; if (code) b.code = code;
      var txt = a.p_status === 'accepted' ? '✅ Reservation confirmed · code ' + code : a.p_status === 'declined' ? '❌ Reservation declined' : '↩️ Reservation cancelled';
      db.messages.push({ id: db.seq++, thread_id: th.id, sender: 'system', kind: 'system', body: txt, reaction: null, created_at: nowIso(), delivered_at: null, seen_at: null });
      th.last_body = txt; th.last_at = nowIso();
      if (a.p_status === 'cancelled') th.owner_unread++; else th.visitor_unread++;
      return { status: a.p_status, code: code };
    },
    inbox: function (a, db) {
      var me = lme(false); if (!me) return [];
      return db.threads.filter(function (x) { return x.owner_d9 === me.d9 || x.visitor_d9 === me.d9; })
        .sort(function (p, q) { return q.last_at < p.last_at ? -1 : 1; }).map(function (x) {
          var own = x.owner_d9 === me.d9;
          return { id: x.id, event_key: x.event_key, title: x.event_title, role: own ? 'owner' : 'visitor', peer: own ? x.visitor_name : 'Organizer',
            last: x.last_body, at: x.last_at, unread: own ? x.owner_unread : x.visitor_unread,
            pending: db.bookings.filter(function (b) { return b.thread_id === x.id && b.status === 'pending'; }).length };
        });
    },
    pulse: function (a, db) {
      var me = lme(false); if (!me) return 0;
      return db.threads.reduce(function (n, x) { return n + (x.owner_d9 === me.d9 ? x.owner_unread : x.visitor_d9 === me.d9 ? x.visitor_unread : 0); }, 0);
    },
    owner_bookings: function (a, db) {
      var me = lme(true), ev = db.events[a.p_event];
      if (!ev || ev.owner_d9 !== me.d9) throw new Error('Only the organizer can do this');
      return { capacity: ev.capacity || null, open: ev.open !== false, taken: sumTaken(db, ev.event_key),
        list: db.bookings.filter(function (b) { return b.event_key === ev.event_key; }).sort(function (p, q) { return q.created_at < p.created_at ? -1 : 1; })
          .map(function (b) { return { id: b.id, thread: b.thread_id, name: b.name, phone: b.phone, seats: b.seats, note: b.note, status: b.status, code: b.code, at: b.created_at }; }) };
    },
    group_list: function (a, db) {
      var me = lme(false);
      return db.group.filter(function (g) { return g.event_key === a.p_event && !g.deleted; }).slice(-(a.p_limit || 150))
        .map(function (g) { return { id: g.id, name: g.name, body: g.body, owner: g.is_owner, mine: !!me && g.author_d9 === me.d9, at: g.created_at }; });
    },
    group_send: function (a, db) {
      var me = lme(true), ev = db.events[a.p_event], b = String(a.p_body || '').trim();
      lflood(db, me); if (!b) throw new Error('Write a message first'); if (!ev) throw new Error('Event not found');
      db.group.push({ id: db.seq++, event_key: ev.event_key, author_d9: me.d9, name: me.name || 'Guest', body: b.slice(0, 600), is_owner: ev.owner_d9 === me.d9, deleted: false, created_at: nowIso() });
      return null;
    },
    group_delete: function (a, db) {
      var me = lme(true), g = db.group.filter(function (x) { return x.id === a.p_id; })[0]; if (!g) return null;
      var ev = db.events[g.event_key];
      if (ev.owner_d9 !== me.d9 && g.author_d9 !== me.d9) throw new Error('Not allowed');
      g.deleted = true; return null;
    }
  };
  function demoRpc(name, args) {
    return new Promise(function (res) {
      setTimeout(function () {
        try {
          var db = ldb(), fn = L[name.replace(/^evx_/, '')];
          if (!fn) throw new Error('Unknown action ' + name);
          var out = fn(args || {}, db);
          localStorage.setItem(LKEY, JSON.stringify(db));
          res({ data: out });
        } catch (e) { res({ error: { message: e.message } }); }
      }, 25);
    });
  }
  function isDemo() {
    if (W.EVX_DEMO === true) return true;
    try { if (localStorage.getItem('evx_demo') === '1') return true; } catch (e) {}
    return false;
  }
  function rpc(name, args) { return isDemo() ? demoRpc(name, args) : sbRpc(name, args); }

  /* ------------------------------------------------ styles */
  var css = [
    '.evx-ov{--bg:#fff;--bg2:#fafafa;--tx:#262626;--mu:#737373;--ln:#dbdbdb;--bub:#efefef;--ac:#0095f6;--rd:#ed4956;--ok:#1a9d57;--wa:#c27a00;',
    'position:fixed;top:0;left:0;right:0;bottom:0;z-index:100000;background:rgba(0,0,0,.62);display:flex;align-items:center;justify-content:center;',
    'font:14px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Noto Sans Ethiopic",Helvetica,Arial,sans-serif;color:var(--tx);-webkit-text-size-adjust:100%}',
    ':root[data-theme="dark"] .evx-ov{--bg:#000;--bg2:#121212;--tx:#f5f5f5;--mu:#a8a8a8;--ln:#262626;--bub:#262626;--ac:#4cb5f9;--ok:#3ecf7a;--wa:#f5b942}',
    '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .evx-ov{--bg:#000;--bg2:#121212;--tx:#f5f5f5;--mu:#a8a8a8;--ln:#262626;--bub:#262626;--ac:#4cb5f9;--ok:#3ecf7a;--wa:#f5b942}}',
    '.evx-ov *{box-sizing:border-box}.evx-ov button{font-family:inherit}',
    '.evx-app{display:flex;width:100%;height:100%;background:var(--bg);overflow:hidden;position:relative}',
    '@media (min-width:860px){.evx-app{width:min(980px,96vw);height:min(760px,92vh);border-radius:14px;box-shadow:0 20px 60px rgba(0,0,0,.4)}}',
    '.evx-side{display:flex;flex-direction:column;width:100%;min-width:0;background:var(--bg)}',
    '.evx-main{display:none;flex:1;min-width:0;flex-direction:column;background:var(--bg)}',
    '.evx-app.evx-t .evx-side{display:none}.evx-app.evx-t .evx-main{display:flex}',
    '@media (min-width:860px){.evx-side{width:340px;flex:none;border-right:1px solid var(--ln)}.evx-app .evx-main,.evx-app.evx-t .evx-side{display:flex}.evx-back{display:none!important}}',
    '.evx-hd{display:flex;align-items:center;gap:10px;padding:10px 14px;padding-top:calc(10px + env(safe-area-inset-top,0px));border-bottom:1px solid var(--ln);min-height:56px;background:var(--bg)}',
    '.evx-hd h2{flex:1;margin:0;font-size:17px;font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.evx-hd .evx-ttl{flex:1;min-width:0}.evx-ttl b{display:block;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.evx-ttl small{display:block;color:var(--mu);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.evx-ib{width:40px;height:40px;flex:none;border:0;background:none;color:var(--tx);border-radius:50%;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;text-decoration:none}.evx-ib:hover{background:var(--bub)}',
    '.evx-ic{display:inline-flex}.evx-ic svg{display:block}',
    '.evx-ring{display:inline-flex;flex:none;border-radius:50%;padding:2px}.evx-ring.on{background:linear-gradient(45deg,#f9a03f,#e1306c 55%,#833ab4)}.evx-ring.on .evx-av{border:2px solid var(--bg)}',
    '.evx-av{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;color:#fff;font-weight:700;flex:none;overflow:hidden}',
    '.evx-list{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch}',
    '.evx-row{display:flex;align-items:center;gap:12px;width:100%;padding:10px 14px;border:0;background:none;color:inherit;text-align:left;cursor:pointer}.evx-row:hover,.evx-row.on{background:var(--bg2)}',
    '.evx-row .evx-ttl{flex:1;min-width:0}.evx-row b{font-weight:600}.evx-row.un b,.evx-row.un small{font-weight:800;color:var(--tx)}',
    '.evx-dot{width:9px;height:9px;border-radius:50%;background:var(--ac);flex:none}.evx-meta{color:var(--mu);font-size:12px;flex:none;text-align:right}',
    '.evx-pill{display:inline-block;font-size:11px;font-weight:700;padding:1px 7px;border-radius:9px;background:var(--bub);color:var(--mu);margin-left:6px}.evx-pill.o{background:#fde7c4;color:#8a5200}',
    '.evx-empty{text-align:center;color:var(--mu);padding:36px 24px}.evx-empty .big{font-size:40px;margin-bottom:6px}.evx-empty b{display:block;color:var(--tx);font-size:16px;margin-bottom:4px}',
    '.evx-hero{display:flex;flex-direction:column;align-items:center;justify-content:center;flex:1;color:var(--mu);text-align:center;padding:24px}.evx-hero .evx-ic{border:2px solid var(--tx);color:var(--tx);border-radius:50%;padding:22px;margin-bottom:14px}.evx-hero .evx-ic svg{width:44px;height:44px}.evx-hero b{color:var(--tx);font-size:18px;margin-bottom:4px}',
    '.evx-pane{display:flex;flex-direction:column;flex:1;min-height:0}.evx-body{display:flex;flex-direction:column;flex:1;min-height:0}',
    '.evx-tabs{display:flex;gap:8px;padding:8px 12px;border-bottom:1px solid var(--ln);overflow-x:auto}.evx-tabs button{flex:1 0 auto;min-height:36px;padding:6px 14px;border:0;border-radius:18px;background:var(--bub);color:var(--tx);font-weight:600;font-size:13px;cursor:pointer;white-space:nowrap}.evx-tabs button.on{background:linear-gradient(135deg,#6a5cff,#c13fb3);color:#fff}',
    '.evx-msgs{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 12px 6px;display:flex;flex-direction:column}',
    '.evx-sep{align-self:center;color:var(--mu);font-size:12px;margin:12px 0 8px}',
    '.evx-m{display:flex;align-items:flex-end;gap:6px;margin-top:2px;max-width:100%}.evx-m.me{flex-direction:row-reverse}.evx-m .evx-gap{width:28px;flex:none}',
    '.evx-b{position:relative;max-width:75%;padding:9px 14px;border-radius:20px;background:var(--bub);color:var(--tx);white-space:pre-wrap;word-break:break-word;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}',
    '.evx-m.me .evx-b{background:linear-gradient(135deg,#6a5cff,#c13fb3);color:#fff}.evx-m.sys{justify-content:center}.evx-m.sys .evx-b{background:none;color:var(--mu);font-size:12.5px;text-align:center;max-width:90%}',
    '.evx-react{position:absolute;bottom:-11px;right:8px;background:var(--bg);border:1px solid var(--ln);border-radius:12px;padding:0 5px;font-size:13px;line-height:20px}.evx-m.me .evx-react{right:auto;left:8px}.evx-m.rx{margin-bottom:10px}',
    '.evx-st{align-self:flex-end;color:var(--mu);font-size:11.5px;margin:3px 4px 0}',
    '.evx-card{width:min(300px,78%);border:1px solid var(--ln);border-radius:16px;background:var(--bg);color:var(--tx);overflow:hidden;margin-top:4px}',
    '.evx-m.me .evx-card{margin-left:auto}.evx-card .top{padding:12px 14px;background:linear-gradient(135deg,#f9a03f,#e1306c 60%,#833ab4);color:#fff;font-weight:700;display:flex;justify-content:space-between;align-items:center}',
    '.evx-card .mid{padding:12px 14px;border-bottom:2px dashed var(--ln)}.evx-card .mid b{font-size:22px}.evx-card .mid p{margin:4px 0 0;color:var(--mu);white-space:pre-wrap;word-break:break-word}',
    '.evx-card .bot{padding:10px 14px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.evx-chip{font-size:12px;font-weight:700;padding:3px 10px;border-radius:12px;background:var(--bub)}.evx-chip.pending{background:#fff3cd;color:#7a5a00}.evx-chip.accepted{background:#d6f5e3;color:#0d6b38}.evx-chip.declined,.evx-chip.cancelled{background:#fde0e2;color:#a3202b}',
    '.evx-code{font:700 18px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:2px;padding:8px 12px;border:2px dashed var(--ok);border-radius:10px;color:var(--ok)}',
    '.evx-act{display:flex;gap:8px;width:100%}.evx-act button{flex:1;min-height:40px;border:0;border-radius:10px;font-weight:700;cursor:pointer;background:var(--bub);color:var(--tx)}.evx-act .ok{background:var(--ok);color:#fff}.evx-act .no{background:var(--rd);color:#fff}.evx-act .cx{flex:0 0 auto;min-height:30px;padding:0 12px;font-size:12px;background:transparent;color:var(--rd);border:1px solid var(--rd);margin-left:auto}.evx-comp{flex:none;position:relative;z-index:5}.evx-strip{order:-1;flex:none;display:none;align-items:center;gap:8px;padding:6px 12px;border-bottom:1px solid var(--ln);background:var(--bg)}.evx-strip.on{display:flex}.evx-strip .evx-code{font-size:14px;padding:4px 8px;letter-spacing:1px}.evx-strip .xl{margin-left:auto;border:0;background:none;color:var(--rd);font-weight:700;font-size:12px;cursor:pointer;min-height:30px;text-decoration:underline}.evx-mini{display:none!important;align-self:center;color:var(--mu);font-size:12px;margin:4px 0}.evx-gone{display:flex;align-items:center;gap:6px;margin-top:4px}.evx-x{border:0;background:var(--bub);color:var(--mu);width:24px;height:24px;border-radius:50%;font-size:16px;line-height:1;cursor:pointer;padding:0}',
    '.evx-comp{display:flex;align-items:flex-end;gap:8px;padding:8px 12px;padding-bottom:calc(8px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--ln);background:var(--bg)}',
    '.evx-ta{flex:1;min-width:0;resize:none;border:1px solid var(--ln);border-radius:22px;padding:10px 16px;font-family:inherit;font-size:16px;line-height:1.3;background:var(--bg);color:var(--tx);outline:none;max-height:110px}.evx-ta:focus{border-color:var(--mu)}',
    '.evx-sendbtn{border:0;background:none;color:var(--ac);font-weight:700;font-size:15px;min-height:44px;padding:0 6px;cursor:pointer}.evx-sendbtn:disabled{opacity:.35;cursor:default}',
    '.evx-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:14px}.evx-chips button{border:1px solid var(--ln);background:var(--bg);color:var(--tx);border-radius:18px;padding:8px 14px;cursor:pointer;font-size:13px}.evx-chips button:hover{background:var(--bub)}',
    '.evx-form{flex:1;min-height:0;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px}',
    '.evx-form label{font-weight:600;font-size:13px;color:var(--mu)}.evx-f{width:100%;border:1px solid var(--ln);border-radius:12px;padding:12px 14px;font-family:inherit;font-size:16px;line-height:1.3;background:var(--bg);color:var(--tx);outline:none}.evx-f[readonly]{background:var(--bg2);color:var(--mu)}',
    '.evx-step{display:flex;align-items:center;justify-content:center;gap:22px;padding:6px 0}.evx-step button{width:48px;height:48px;border-radius:50%;border:1px solid var(--ln);background:var(--bg);color:var(--tx);font-size:26px;cursor:pointer}.evx-step b{font-size:34px;min-width:54px;text-align:center}',
    '.evx-cta{min-height:48px;border:0;border-radius:12px;background:linear-gradient(135deg,#6a5cff,#c13fb3);color:#fff;font-weight:700;font-size:16px;cursor:pointer}.evx-cta:disabled{opacity:.45;cursor:default}',
    '.evx-avail{display:flex;align-items:center;gap:8px;padding:10px 14px;border-radius:12px;background:var(--bg2);border:1px solid var(--ln);font-weight:600}',
    '.evx-bar{height:8px;border-radius:4px;background:var(--bub);overflow:hidden;margin-top:8px}.evx-bar i{display:block;height:100%;background:linear-gradient(90deg,#f9a03f,#e1306c,#833ab4)}',
    '.evx-note{color:var(--mu);font-size:12.5px;text-align:center;padding:6px 12px}',
    '.evx-g{display:flex;gap:10px;margin:0 0 14px}.evx-g .t{flex:1;min-width:0}.evx-g b{margin-right:6px}.evx-g .tx{white-space:pre-wrap;word-break:break-word;overflow-wrap:anywhere}.evx-g small{display:block;color:var(--mu);font-size:12px;margin-top:2px}.evx-g small button{border:0;background:none;color:var(--mu);font-weight:700;cursor:pointer;padding:0 0 0 8px;font-size:12px}',
    '.evx-bk{border:1px solid var(--ln);border-radius:14px;padding:12px 14px;margin:0 0 10px;background:var(--bg)}.evx-bk .r{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px}.evx-bk a{color:var(--ac);font-weight:600;text-decoration:none}.evx-bk p{margin:4px 0;color:var(--mu)}',
    '.evx-sw{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border:1px solid var(--ln);border-radius:12px}.evx-sw input{width:22px;height:22px}',
    '.evx-login{display:flex;flex-direction:column;align-items:center;justify-content:center;flex:1;text-align:center;padding:30px;gap:10px}.evx-login .big{font-size:48px}',
    '.evx-fab{position:fixed;right:16px;bottom:calc(150px + env(safe-area-inset-bottom,0px));width:54px;height:54px;border:0;border-radius:50%;color:#fff;cursor:pointer;z-index:9997;display:none;align-items:center;justify-content:center;background:linear-gradient(45deg,#f9a03f,#e1306c 55%,#833ab4);box-shadow:0 4px 14px rgba(0,0,0,.35)}',
    '.evx-badge{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#ed4956;color:#fff;font:700 11px/20px system-ui,sans-serif;text-align:center;border:2px solid #fff}',
    '.evx-toast{position:fixed;left:50%;bottom:calc(90px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:100001;background:#262626;color:#fff;padding:10px 18px;border-radius:22px;font:600 14px system-ui,sans-serif;max-width:88vw;text-align:center;box-shadow:0 4px 18px rgba(0,0,0,.4)}',
    '.evx-demo{background:#fff3cd;color:#7a5a00;text-align:center;font-size:12px;font-weight:700;padding:3px}',
    /* the three buttons that already exist on each event card */
    '.azb-acts.azb-row3:has(.aze-row){flex-wrap:wrap!important}',
    '.aze-row{display:flex;gap:8px;flex:1 0 100%;margin-top:2px}',
    '.aze-b{position:relative;flex:1 1 0;min-height:44px;border-radius:10px;border:1px solid #dbdbdb;background:#fff;color:#262626;font:600 13px system-ui,sans-serif;cursor:pointer}',
    '.aze-b[data-aze="chat"]{border:0;color:#fff;background:linear-gradient(135deg,#6a5cff,#c13fb3)}',
    '.aze-b:active{transform:scale(.97)}',
    '.aze-n{position:absolute;top:-7px;right:-4px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#ed4956;color:#fff;font:700 11px/18px system-ui;font-style:normal;text-align:center;display:none}'
  ].join('');
  var st = D.createElement('style'); st.id = 'evx-css'; st.textContent = css; D.head.appendChild(st);

  /* ------------------------------------------------ app state + shell */
  var S = { ov: null, app: null, side: null, list: null, main: null, ctx: null, view: null, inbox: [], timer: 0, tick: 0, lastFocus: null, fab: null, fabN: null, pulseN: -1, hasInbox: false };

  function shell() {
    if (S.ov) return;
    var ov = el('div', 'evx-ov'), app = el('div', 'evx-app'), side = el('aside', 'evx-side'), main = el('section', 'evx-main');
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', t('messages'));
    var hd = el('div', 'evx-hd'); hd.appendChild(el('h2', null, t('messages')));
    hd.appendChild(iconBtn(P.close, t('close'), close));
    side.appendChild(hd);
    if (isDemo()) side.appendChild(el('div', 'evx-demo', t('demo')));
    S.list = el('div', 'evx-list'); side.appendChild(S.list);
    app.appendChild(side); app.appendChild(main); ov.appendChild(app);
    ov.addEventListener('mousedown', function (e) { if (e.target === ov && W.innerWidth >= 860) close(); });
    S.ov = ov; S.app = app; S.side = side; S.main = main;
  }
  function iconBtn(path, label, fn) { var b = btn('evx-ib', null, fn, label); b.title = label; b.appendChild(icon(path)); return b; }
  function show() {
    shell();
    if (!S.ov.parentNode) { S.lastFocus = D.activeElement; S.list.removeAttribute('data-sig'); mainHero(); D.body.appendChild(S.ov); D.addEventListener('keydown', onKey, true); }
    clearInterval(S.timer); S.timer = setInterval(tickAll, 3000);
  }
  function close() {
    if (!S.ov || !S.ov.parentNode) return;
    S.ov.remove(); clearInterval(S.timer); D.removeEventListener('keydown', onKey, true);
    S.ctx = null; S.view = null; S.app.classList.remove('evx-t');
    try { if (S.lastFocus && S.lastFocus.focus) S.lastFocus.focus(); } catch (e) {}
    pulse();
  }
  function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
  function isOpen() { return !!(S.ov && S.ov.parentNode); }
  function tickAll() {
    if (D.hidden || !isOpen()) return;
    if (S.view && S.view.refresh) S.view.refresh();
    if ((S.tick++ % 2) === 0) loadInbox();
  }
  function setMain(node, viewObj) {
    S.main.textContent = ''; S.main.appendChild(node); S.view = viewObj || null;
    S.app.classList.add('evx-t');
  }
  function mainHero() {
    var h = el('div', 'evx-hero'); h.appendChild(icon(P.plane)); h.appendChild(el('b', null, t('pick'))); h.appendChild(el('span', null, t('pick2')));
    S.main.textContent = ''; S.main.appendChild(h); S.view = null; S.ctx = null; S.app.classList.remove('evx-t');
  }
  function backToList() { S.ctx = null; mainHero(); markRows(); }
  function paneHead(opts) {
    var hd = el('div', 'evx-hd');
    hd.appendChild(iconBtn(P.back, t('back'), opts.back || backToList)).classList.add('evx-back');
    hd.appendChild(avatar(opts.name, 36, { ring: true, emoji: opts.emoji }));
    var ttl = el('div', 'evx-ttl'); ttl.appendChild(el('b', null, opts.title)); if (opts.sub) ttl.appendChild(el('small', null, opts.sub)); hd.appendChild(ttl);
    (opts.right || []).forEach(function (n) { hd.appendChild(n); });
    hd.appendChild(iconBtn(P.close, t('close'), close));
    return hd;
  }

  /* ------------------------------------------------ inbox */
  async function loadInbox() {
    var r = await rpc('evx_inbox');
    if (r.error || !Array.isArray(r.data)) { if (r.error && isOpen() && !S.inbox.length) paintInbox(r.error); return; }
    S.inbox = r.data; S.hasInbox = r.data.length > 0; if (isOpen()) paintInbox(); badges(); updateFab();
  }
  function markRows() {
    var id = S.ctx && S.ctx.thread; if (!S.list) return;
    Array.prototype.forEach.call(S.list.querySelectorAll('.evx-row'), function (r) { r.classList.toggle('on', r.getAttribute('data-id') === id); });
  }
  function paintInbox(err) {
    var box = S.list, sig = JSON.stringify([S.inbox, S.ctx && S.ctx.thread, err && err.message]);
    if (box.getAttribute('data-sig') === sig) return; box.setAttribute('data-sig', sig); box.textContent = '';
    if (err) { box.appendChild(el('div', 'evx-empty', nice(err))); return; }
    if (!S.inbox.length) {
      var e = el('div', 'evx-empty'); e.appendChild(el('div', 'big', '💬')); e.appendChild(el('b', null, t('empty_inbox'))); e.appendChild(el('span', null, t('empty_inbox2'))); box.appendChild(e); return;
    }
    S.inbox.forEach(function (x) {
      var owner = x.role === 'owner', row = btn('evx-row' + (x.unread ? ' un' : '') + (S.ctx && S.ctx.thread === x.id ? ' on' : ''), null, function () { openThread(x); });
      row.setAttribute('data-id', x.id);
      row.appendChild(avatar(owner ? x.peer : x.title, 52, { ring: !!x.unread, emoji: owner ? null : '🎉' }));
      var ttl = el('div', 'evx-ttl'), b = el('b', null, owner ? (x.peer || t('visitor')) : x.title);
      if (owner) { b.appendChild(el('span', 'evx-pill o', t('manage'))); }
      ttl.appendChild(b); ttl.appendChild(el('small', null, (owner ? x.title + ' · ' : '') + (x.last || '')));
      row.appendChild(ttl);
      var meta = el('div', 'evx-meta', ago(x.at));
      if (x.pending && owner) { var pn = el('span', 'evx-pill o', '🎟 ' + x.pending); meta.appendChild(el('br')); meta.appendChild(pn); }
      row.appendChild(meta);
      if (x.unread) row.appendChild(el('span', 'evx-dot'));
      box.appendChild(row);
    });
  }

  /* ------------------------------------------------ shared pieces */
  function paint(box, data, draw) {
    var sig = JSON.stringify(data); if (box.getAttribute('data-sig') === sig) return false;
    var first = !box.getAttribute('data-sig'), near = box.scrollHeight - box.scrollTop - box.clientHeight < 90, keep = box.scrollTop;
    box.setAttribute('data-sig', sig); box.textContent = ''; draw();
    if (first || near) box.scrollTop = box.scrollHeight; else box.scrollTop = keep;
    return true;
  }
  function composer(opts) {
    var box = el('div', 'evx-comp'), ta = el('textarea', 'evx-ta'), go = btn('evx-sendbtn', t('send')), busy = false;
    ta.rows = 1; ta.maxLength = opts.max || 1000; ta.placeholder = opts.placeholder || t('msgph'); ta.setAttribute('aria-label', ta.placeholder);
    function fit() { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 110) + 'px'; go.disabled = !ta.value.trim(); }
    async function send() {
      var v = ta.value.trim(); if (!v || busy) return; busy = true; ta.value = ''; fit();
      var ok = await opts.onSend(v); busy = false; if (ok === false) { ta.value = v; fit(); }
      if (W.innerWidth >= 860 || ok === false) ta.focus();
    }
    ta.addEventListener('input', fit);
    ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } });
    go.addEventListener('click', send); go.disabled = true;
    box.appendChild(ta); box.appendChild(go);
    box.sendText = function (v) { ta.value = v; fit(); send(); };
    return box;
  }
  function blocked(text, links) {
    if (typeof W.modr !== 'function') return '';
    try { return W.modr(text, links ? { links: false } : undefined) || ''; } catch (e) { return ''; }
  }
  function statusText(code) { return t(code); }
  function bookingCard(m, ctx, again) {
    var b = m.booking, card = el('div', 'evx-card');
    if (b.status === 'cancelled' || b.status === 'declined') {
      var dk = 'evx_dis_' + b.id, dis = false;
      try { dis = !!localStorage.getItem(dk); } catch (e) {}
      var gone = el('div', 'evx-gone');
      if (dis) { gone.style.display = 'none'; return gone; }
      gone.appendChild(el('span', 'evx-chip ' + b.status, statusText(b.status)));
      gone.appendChild(btn('evx-x', '\u00d7', function () { try { localStorage.setItem(dk, '1'); } catch (e) {} (gone.parentNode || gone).style.display = 'none'; }, 'Close'));
      return gone;
    }
    if (ctx.activeId && ctx.activeId === b.id) return el('div', 'evx-mini', '\uD83C\uDF9F ' + b.seats + ' ' + t(b.seats === 1 ? 'person' : 'people') + ' \u00b7 ' + statusText(b.status));
    var top = el('div', 'top'); top.appendChild(el('span', null, '🎟 ' + t('reservation'))); top.appendChild(el('span', null, hhmm(m.at))); card.appendChild(top);
    var mid = el('div', 'mid'); mid.appendChild(el('b', null, b.seats + ' ' + t(b.seats === 1 ? 'person' : 'people')));
    if (ctx.kind === 'owner' || ctx.kind === 'hub') mid.appendChild(el('p', null, b.name + (b.phone ? ' · ' + b.phone : '')));
    if (b.note) mid.appendChild(el('p', null, b.note)); card.appendChild(mid);
    var bot = el('div', 'bot'); bot.appendChild(el('span', 'evx-chip ' + b.status, statusText(b.status === 'pending' ? 'pending' : b.status)));
    if (b.code && b.status === 'accepted') { var cd = el('div', 'evx-code', b.code); cd.setAttribute('aria-label', t('code') + ' ' + b.code); bot.appendChild(cd); }
    var act = el('div', 'evx-act');
    if (b.status === 'pending' && ctx.role === 'owner') {
      act.appendChild(btn('ok', t('accept'), function () { decide(b.id, 'accepted', again); }));
      act.appendChild(btn('no', t('decline'), function () { decide(b.id, 'declined', again); }));
    } else if ((b.status === 'pending' || b.status === 'accepted') && ctx.role === 'visitor') {
      act.appendChild(btn('no cx', t('cancel_res'), function () { decide(b.id, 'cancelled', again); }));
    }
    if (act.firstChild) bot.appendChild(act);
    card.appendChild(bot); return card;
  }
  async function decide(id, status, again) {
    var r = await rpc('evx_booking_decide', { p_booking: id, p_status: status });
    if (r.error) toast(nice(r.error)); if (again) again(); loadInbox();
  }

  /* ------------------------------------------------ chat view (visitor and organizer) */
  function chatView(ctx) {
    var wrap = el('div', 'evx-body'), list = el('div', 'evx-msgs'), busy = false, lastTap = 0, lastTapId = 0, strip = el('div', 'evx-strip'); wrap.appendChild(strip);
    list.setAttribute('aria-live', 'polite');
    var comp = composer({
      onSend: async function (text) {
        var bad = blocked(text, true); if (bad) { toast(t('blocked') + bad); return false; }
        var r = await rpc('evx_send', { p_event: ctx.ev.event_key, p_thread: ctx.thread || null, p_kind: 'text', p_body: text, p_seats: null, p_note: null });
        if (r.error) { toast(nice(r.error)); return false; }
        ctx.thread = r.data.thread; view.refresh(true); loadInbox(); return true;
      }
    });
    wrap.appendChild(list); wrap.appendChild(comp);

    function emptyState() {
      paint(list, ['empty', ctx.ev.title], function () {
        var e = el('div', 'evx-empty'); e.appendChild(avatar(ctx.ev.title, 84, { ring: true, emoji: '🎉' }));
        e.appendChild(el('br')); e.appendChild(el('b', null, ctx.ev.title)); e.appendChild(el('span', null, t('ask')));
        var ch = el('div', 'evx-chips'); ['q1', 'q2', 'q3'].forEach(function (k) { ch.appendChild(btn(null, t(k), function () { comp.sendText(t(k)); })); });
        e.appendChild(ch); list.appendChild(e);
      });
    }
    function draw(data) {
      ctx.role = data.role; ctx.data = data;
      if (data.event) { ctx.ev.capacity = data.event.capacity; ctx.ev.open = data.event.open; ctx.ev.taken = data.event.taken; }
      var msgs = data.messages;
      var tk = null, qq, mbk; { for (qq = msgs.length - 1; qq >= 0; qq--) { mbk = msgs[qq].booking; if (msgs[qq].kind === 'booking' && mbk && (mbk.status === 'accepted' || (ctx.role === 'visitor' && mbk.status === 'pending'))) { tk = mbk; break; } } }
      ctx.activeId = tk ? tk.id : null; strip.textContent = ''; strip.className = 'evx-strip' + (tk ? ' on' : '');
      if (tk) { strip.appendChild(el('span', 'evx-chip ' + tk.status, statusText(tk.status))); if (tk.code && tk.status === 'accepted') strip.appendChild(el('div', 'evx-code', tk.code)); else strip.appendChild(el('span', null, tk.seats + ' ' + t(tk.seats === 1 ? 'person' : 'people'))); if (ctx.role === 'visitor') strip.appendChild(btn('xl', t('cancel_res'), function () { decide(tk.id, 'cancelled', function () { view.refresh(true); }); })); }

      paint(list, msgs, function () {
        var prev = null, lastMine = -1, i;
        for (i = msgs.length - 1; i >= 0; i--) if (msgs[i].mine && msgs[i].kind !== 'system') { lastMine = i; break; }
        msgs.forEach(function (m, idx) {
          if (!prev || new Date(m.at) - new Date(prev.at) > 3600000 || new Date(m.at).toDateString() !== new Date(prev.at).toDateString())
            list.appendChild(el('div', 'evx-sep', dayLabel(m.at) + ' ' + hhmm(m.at)));
          var next = msgs[idx + 1], lastOfRun = !next || next.sender !== m.sender || next.kind === 'system';
          var row = el('div', 'evx-m' + (m.mine ? ' me' : '') + (m.kind === 'system' ? ' sys' : '') + (m.reaction ? ' rx' : ''));
          if (m.kind !== 'system' && !m.mine) { if (lastOfRun) row.appendChild(avatar(ctx.role === 'owner' ? data.thread.visitor_name : ctx.ev.title, 28, { emoji: ctx.role === 'owner' ? null : '🎉' })); else row.appendChild(el('span', 'evx-gap')); }
          if (m.kind === 'booking' && m.booking) row.appendChild(bookingCard(m, ctx, function () { view.refresh(true); }));
          else {
            var b = el('div', 'evx-b', m.body);
            if (m.kind !== 'system') {
              b.setAttribute('data-id', m.id);
              b.addEventListener('pointerup', function () {
                var now = Date.now(); if (lastTapId === m.id && now - lastTap < 320) { lastTap = 0; react(m); } else { lastTap = now; lastTapId = m.id; }
              });
              b.addEventListener('dblclick', function (e) { e.preventDefault(); });
              if (m.reaction) b.appendChild(el('span', 'evx-react', m.reaction));
            }
            row.appendChild(b);
          }
          list.appendChild(row);
          if (idx === lastMine && m.kind !== 'system') list.appendChild(el('div', 'evx-st', m.seen ? t('seen') : m.delivered ? t('delivered') : t('sent')));
          prev = m;
        });
      });
    }
    async function react(m) { var r = await rpc('evx_react', { p_message: m.id, p_emoji: '❤️' }); if (r.error) toast(nice(r.error)); view.refresh(true); }
    var view = {
      el: wrap,
      refresh: async function (force) {
        if (busy && !force) return; busy = true;
        try {
          if (!ctx.thread && ctx.kind === 'visitor') {
            var f = await rpc('evx_find_thread', { p_event: ctx.ev.event_key });
            if (f.error) { list.textContent = nice(f.error); return; }
            if (f.data) ctx.thread = f.data; else { emptyState(); return; }
          }
          var r = await rpc('evx_thread', { p_thread: ctx.thread, p_limit: 200 });
          if (r.error) { if (!list.getAttribute('data-sig')) { list.textContent = nice(r.error); } return; }
          draw(r.data); if (ctx.onData) ctx.onData(r.data);
        } finally { busy = false; }
      }
    };
    view.refresh(true); return view;
  }

  /* ------------------------------------------------ reserve view (visitor) */
  function isBandCtx(ctx) {
    try { return !!D.querySelector('.bnd-b[data-aze-id="' + String(ctx.ev.event_key).replace(/"/g, '') + '"]'); } catch (e) { return false; }
  }
  function bandBookView(ctx, goChat) {
    var a = acct() || {}, form = el('div', 'evx-form'), view = { el: form };
    function lab(x) { return el('label', null, x); }
    var type = el('select', 'evx-f');
    ['Wedding', 'Concert', 'Party', 'Church / worship', 'Corporate event', 'Other'].forEach(function (o) { var op = el('option', null, o); op.value = o; type.appendChild(op); });
    var name = el('input', 'evx-f'), phone = el('input', 'evx-f'), date = el('input', 'evx-f'), time = el('input', 'evx-f'),
        place = el('input', 'evx-f'), hours = el('input', 'evx-f'), price = el('input', 'evx-f'), note = el('textarea', 'evx-f'),
        go = btn('evx-cta', 'Send booking request');
    name.value = a.name || ''; phone.value = a.phone || ''; name.readOnly = phone.readOnly = true;
    date.type = 'date'; try { date.min = new Date().toISOString().slice(0, 10); } catch (e) {}
    time.type = 'time'; hours.type = 'number'; hours.min = 1; hours.max = 24; hours.value = 3;
    price.type = 'number'; price.min = 0; price.placeholder = 'Your price offer (ETB)';
    place.placeholder = 'Venue / city'; place.maxLength = 80; note.rows = 3; note.maxLength = 200; note.placeholder = 'Notes (songs, equipment, ...)';
    form.appendChild(el('div', 'evx-note', '\uD83C\uDFB8 Band booking \u00b7 ' + ctx.ev.title));
    form.appendChild(lab('Event type')); form.appendChild(type);
    form.appendChild(lab('Date')); form.appendChild(date);
    form.appendChild(lab('Start time')); form.appendChild(time);
    form.appendChild(lab('Place')); form.appendChild(place);
    form.appendChild(lab('Hours of performance')); form.appendChild(hours);
    form.appendChild(lab('Price offer (ETB)')); form.appendChild(price);
    form.appendChild(lab('Your name')); form.appendChild(name);
    form.appendChild(lab('Your phone')); form.appendChild(phone);
    form.appendChild(lab('Notes')); form.appendChild(note); form.appendChild(go);
    go.addEventListener('click', async function () {
      if (!date.value || !place.value.trim()) { toast('Choose the date and write the place'); return; }
      var bad = blocked(note.value + ' ' + place.value, true); if (bad) { toast(t('blocked') + bad); return; }
      var line = '\uD83C\uDFB8 ' + type.value + ' \u00b7 ' + date.value + (time.value ? ' ' + time.value : '') + ' \u00b7 ' + place.value.trim() +
        ' \u00b7 ' + (hours.value || '?') + 'h' + (price.value ? ' \u00b7 ' + price.value + ' ETB' : '');
      go.disabled = true;
      var r = await rpc('evx_send', { p_event: ctx.ev.event_key, p_thread: ctx.thread || null, p_kind: 'booking', p_body: '', p_seats: 1, p_note: line.slice(0, 300) });
      if (r.error) { toast(nice(r.error)); go.disabled = false; return; }
      ctx.thread = r.data.thread;
      var full = 'Booking request: ' + line + (note.value.trim() ? ' \u00b7 Notes: ' + note.value.trim() : '');
      await rpc('evx_send', { p_event: ctx.ev.event_key, p_thread: ctx.thread, p_kind: 'text', p_body: full.slice(0, 600), p_seats: null, p_note: null });
      toast('\u2705 Booking request sent'); loadInbox(); goChat();
    });
    view.refresh = function () {};
    return view;
  }
  function reserveView(ctx, goChat) {
    if (isBandCtx(ctx)) return bandBookView(ctx, goChat);
    var a = acct() || {}, seats = 1, form = el('div', 'evx-form'), view = { el: form };
    var avail = el('div', 'evx-avail'), stepB = el('div', 'evx-step'), num = el('b', null, '1');
    var minus = btn(null, '−', function () { seats = Math.max(1, seats - 1); sync(); }, '−'), plus = btn(null, '+', function () { seats = Math.min(20, seats + 1); sync(); }, '+');
    var name = el('input', 'evx-f'), phone = el('input', 'evx-f'), note = el('textarea', 'evx-f'), go = btn('evx-cta', t('req'));
    name.value = a.name || ''; phone.value = a.phone || ''; name.readOnly = phone.readOnly = true; note.rows = 3; note.maxLength = 300; note.placeholder = t('note');
    stepB.appendChild(minus); stepB.appendChild(num); stepB.appendChild(plus);
    function left() { return ctx.ev.capacity ? Math.max(ctx.ev.capacity - (ctx.ev.taken || 0), 0) : null; }
    function sync() {
      num.textContent = seats; var l = left(), closed = ctx.ev.open === false;
      avail.textContent = closed ? '🔒 ' + t('closed') : l === 0 ? '⛔ ' + t('full') : l != null ? '🎟 ' + t('left', l) : '🎟 ' + t('unlimited');
      go.disabled = closed || l === 0 || (l != null && seats > l);
    }
    function lab(txt) { return el('label', null, txt); }
    form.appendChild(el('div', 'evx-note', t('res_title') + ' · ' + ctx.ev.title));
    form.appendChild(avail); form.appendChild(lab(t('how_many'))); form.appendChild(stepB);
    form.appendChild(lab(t('your_name'))); form.appendChild(name); form.appendChild(lab(t('your_phone'))); form.appendChild(phone);
    form.appendChild(lab(t('note'))); form.appendChild(note); form.appendChild(go);
    go.addEventListener('click', async function () {
      var bad = blocked(note.value, true); if (bad) { toast(t('blocked') + bad); return; }
      go.disabled = true;
      var r = await rpc('evx_send', { p_event: ctx.ev.event_key, p_thread: ctx.thread || null, p_kind: 'booking', p_body: '', p_seats: seats, p_note: note.value.trim() });
      if (r.error) { toast(nice(r.error)); sync(); return; }
      ctx.thread = r.data.thread; toast('✅ ' + t('req_sent')); loadInbox(); goChat();
    });
    view.refresh = async function () {
      var r = ctx.thread ? await rpc('evx_thread', { p_thread: ctx.thread, p_limit: 1 }) : await rpc('evx_event', { p_title: ctx.ev.title, p_phone: ctx.ev.phone, p_id: ctx.ev.event_key });
      if (r.error || !r.data) return;
      var e = r.data.event || r.data; ctx.ev.capacity = e.capacity; ctx.ev.open = e.open; ctx.ev.taken = e.taken; sync();
    };
    sync(); view.refresh(); return view;
  }

  /* ------------------------------------------------ group room */
  function groupView(ctx, moderator) {
    var wrap = el('div', 'evx-body'), list = el('div', 'evx-msgs'), busy = false;
    wrap.appendChild(el('div', 'evx-note', t('group_hint'))); wrap.appendChild(list);
    wrap.appendChild(composer({
      placeholder: t('msgph'), max: 600,
      onSend: async function (text) {
        var bad = blocked(text, false); if (bad) { toast(t('blocked') + bad); return false; }
        var r = await rpc('evx_group_send', { p_event: ctx.ev.event_key, p_body: text });
        if (r.error) { toast(nice(r.error)); return false; } view.refresh(true); return true;
      }
    }));
    var view = {
      el: wrap,
      refresh: async function (force) {
        if (busy && !force) return; busy = true;
        try {
          var r = await rpc('evx_group_list', { p_event: ctx.ev.event_key, p_limit: 150 });
          if (r.error) { if (!list.getAttribute('data-sig')) list.textContent = nice(r.error); return; }
          paint(list, r.data, function () {
            if (!r.data.length) { list.appendChild(el('div', 'evx-empty', t('group_empty'))); return; }
            r.data.forEach(function (g) {
              var row = el('div', 'evx-g'); row.appendChild(avatar(g.name, 34, { ring: g.owner }));
              var tt = el('div', 't'), line = el('div', 'tx'), nm = el('b', null, g.name); line.appendChild(nm);
              if (g.owner) line.appendChild(el('span', 'evx-pill o', t('organizer')));
              line.appendChild(D.createTextNode(' ' + g.body)); tt.appendChild(line);
              var sm = el('small', null, ago(g.at));
              if (moderator || g.mine) sm.appendChild(btn(null, t('del'), async function () {
                if (!W.confirm(t('del_q'))) return; var d = await rpc('evx_group_delete', { p_id: g.id }); if (d.error) toast(nice(d.error)); view.refresh(true);
              }));
              tt.appendChild(sm); row.appendChild(tt); list.appendChild(row);
            });
          });
        } finally { busy = false; }
      }
    };
    view.refresh(true); return view;
  }

  /* ------------------------------------------------ organizer hub */
  function hubView(ctx, tab) {
    var wrap = el('div', 'evx-body'), box = el('div', 'evx-form'), busy = false, view = { el: wrap };
    wrap.appendChild(box);
    view.refresh = async function (force) {
      if (busy && !force) return; busy = true;
      try {
        var r = await rpc('evx_owner_bookings', { p_event: ctx.ev.event_key });
        if (r.error) { if (!box.getAttribute('data-sig')) box.textContent = nice(r.error); return; }
        var d = r.data; ctx.ev.capacity = d.capacity; ctx.ev.open = d.open; ctx.ev.taken = d.taken;
        var sig = JSON.stringify([d, tab, tab === 'chats' ? S.inbox : null]); if (box.getAttribute('data-sig') === sig || box.contains(D.activeElement) && tab === 'settings') return;
        box.setAttribute('data-sig', sig); box.textContent = '';
        var sum = el('div', 'evx-avail'); sum.style.display = 'block';
        sum.appendChild(el('div', null, '🎟 ' + t('seats_conf') + ': ' + d.taken + (d.capacity ? ' / ' + d.capacity : '')));
        if (d.capacity) { var bar = el('div', 'evx-bar'), fill = el('i'); fill.style.width = Math.min(100, Math.round(d.taken / d.capacity * 100)) + '%'; bar.appendChild(fill); sum.appendChild(bar); }
        box.appendChild(sum);
        if (tab === 'bookings') {
          if (!d.list.length) box.appendChild(el('div', 'evx-empty', t('no_book')));
          d.list.slice().sort(function (a, b) { return (a.status === 'pending' ? 0 : 1) - (b.status === 'pending' ? 0 : 1); }).forEach(function (b) {
            var c = el('div', 'evx-bk'), r1 = el('div', 'r'); r1.appendChild(el('b', null, b.name + ' · ' + b.seats + ' ' + t(b.seats === 1 ? 'person' : 'people')));
            r1.appendChild(el('span', 'evx-chip ' + b.status, t(b.status))); c.appendChild(r1);
            var ph = el('p'), call = el('a', null, '📞 ' + t('call') + ' ' + b.phone); call.href = 'tel:' + String(b.phone).replace(/[^\d+]/g, ''); ph.appendChild(call); c.appendChild(ph);
            if (b.note) c.appendChild(el('p', null, b.note)); if (b.code) c.appendChild(el('div', 'evx-code', b.code));
            if (b.status === 'pending') {
              var act = el('div', 'evx-act'); act.style.marginTop = '8px';
              act.appendChild(btn('ok', t('accept'), function () { decide(b.id, 'accepted', function () { view.refresh(true); }); }));
              act.appendChild(btn('no', t('decline'), function () { decide(b.id, 'declined', function () { view.refresh(true); }); })); c.appendChild(act);
            }
            box.appendChild(c);
          });
        } else if (tab === 'chats') {
          var mine = S.inbox.filter(function (x) { return x.event_key === ctx.ev.event_key && x.role === 'owner'; });
          if (!mine.length) box.appendChild(el('div', 'evx-empty', t('no_chats')));
          mine.forEach(function (x) {
            var row = btn('evx-row' + (x.unread ? ' un' : ''), null, function () { openThread(x, function () { openHub(ctx.ev, 'chats'); }); });
            row.appendChild(avatar(x.peer, 44, { ring: !!x.unread })); var tt = el('div', 'evx-ttl'); tt.appendChild(el('b', null, x.peer)); tt.appendChild(el('small', null, x.last || '')); row.appendChild(tt);
            row.appendChild(el('div', 'evx-meta', ago(x.at))); box.appendChild(row);
          });
        } else if (tab === 'settings') {
          var cap = el('input', 'evx-f'), sw = el('label', 'evx-sw'), chk = el('input'), save = btn('evx-cta', t('save'));
          cap.type = 'number'; cap.min = 1; cap.inputMode = 'numeric'; cap.value = d.capacity || ''; cap.setAttribute('aria-label', t('capacity'));
          chk.type = 'checkbox'; chk.checked = d.open; sw.appendChild(el('span', null, t('open_res'))); sw.appendChild(chk);
          box.appendChild(el('label', null, t('capacity'))); box.appendChild(cap); box.appendChild(sw); box.appendChild(save);
          save.addEventListener('click', async function () {
            var s = await rpc('evx_event_settings', { p_event: ctx.ev.event_key, p_capacity: parseInt(cap.value, 10) || null, p_open: chk.checked });
            if (s.error) toast(nice(s.error)); else { toast('✅ ' + t('saved')); view.refresh(true); }
          });
        }
      } finally { busy = false; }
    };
    view.refresh(true); return view;
  }

  /* ------------------------------------------------ screens */
  function tabs(defs, current, onPick) {
    var bar = el('div', 'evx-tabs'); bar.setAttribute('role', 'tablist');
    defs.forEach(function (d) {
      var b = btn(d[0] === current ? 'on' : '', d[1], function () { onPick(d[0]); }); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', d[0] === current ? 'true' : 'false'); bar.appendChild(b);
    }); return bar;
  }
  function openVisitor(ev, tabName) {
    var ctx = { kind: 'visitor', ev: ev, thread: ev.thread || null, role: 'visitor' };
    S.ctx = ctx; markRows();
    function go(tab) {
      var pane = el('div', 'evx-pane'), view;
      pane.appendChild(paneHead({ name: ev.title, emoji: '🎉', title: ev.title, sub: t('organizer') }));
      pane.appendChild(tabs([['chat', '💬 ' + t('chat')], ['reserve', '🎟 ' + t('reserve')], ['group', '👥 ' + t('group')]], tab, go));
      view = tab === 'reserve' ? reserveView(ctx, function () { go('chat'); }) : tab === 'group' ? groupView(ctx, false) : chatView(ctx);
      pane.appendChild(view.el); setMain(pane, view);
    }
    go(tabName || 'chat');
  }
  function openThread(x, from) {
    show();
    var owner = x.role === 'owner', ctx = { kind: owner ? 'owner' : 'visitor', ev: { event_key: x.event_key, title: x.title }, thread: x.id, role: x.role };
    S.ctx = ctx; markRows();
    if (!owner) { openVisitorFromThread(ctx, x); return; }
    var pane = el('div', 'evx-pane'), callBtn = null;
    var hd = paneHead({ name: x.peer, title: x.peer || t('visitor'), sub: x.title, back: from || backToList });
    pane.appendChild(hd); var view = chatView(ctx); pane.appendChild(view.el);
    ctx.onData = function (data) {
      var ph = data.thread.visitor_phone; if (ph && !callBtn) {
        callBtn = el('a', 'evx-ib'); callBtn.href = 'tel:' + String(ph).replace(/[^\d+]/g, ''); callBtn.setAttribute('aria-label', t('call')); callBtn.appendChild(icon(P.phone)); hd.insertBefore(callBtn, hd.lastChild);
      }
    };
    setMain(pane, view);
  }
  function openVisitorFromThread(ctx, x) {
    function go(tab) {
      var pane = el('div', 'evx-pane'), view;
      pane.appendChild(paneHead({ name: x.title, emoji: '🎉', title: x.title, sub: t('organizer') }));
      pane.appendChild(tabs([['chat', '💬 ' + t('chat')], ['reserve', '🎟 ' + t('reserve')], ['group', '👥 ' + t('group')]], tab, go));
      view = tab === 'reserve' ? reserveView(ctx, function () { go('chat'); }) : tab === 'group' ? groupView(ctx, false) : chatView(ctx);
      pane.appendChild(view.el); setMain(pane, view);
    }
    go('chat');
  }
  function openHub(ev, tab) {
    var ctx = { kind: 'hub', ev: ev, role: 'owner' }; S.ctx = ctx; markRows();
    function go(cur) {
      var pane = el('div', 'evx-pane'), view;
      pane.appendChild(paneHead({ name: ev.title, emoji: '🎉', title: ev.title, sub: t('manage') }));
      pane.appendChild(tabs([['bookings', '🎟 ' + t('bookings')], ['chats', '💬 ' + t('chats')], ['group', '👥 ' + t('group')], ['settings', '⚙️ ' + t('settings')]], cur, go));
      view = cur === 'group' ? groupView(ctx, true) : hubView(ctx, cur);
      pane.appendChild(view.el); setMain(pane, view);
    }
    go(tab || 'bookings');
  }
  function loginScreen() {
    var pane = el('div', 'evx-pane'); pane.appendChild(paneHead({ name: '?', emoji: '💬', title: t('messages') }));
    var l = el('div', 'evx-login'); l.appendChild(el('div', 'big', '🔐')); l.appendChild(el('b', null, t('login'))); l.appendChild(el('span', null, t('login2')));
    var b = btn('evx-cta', t('open_acct'), function () { close(); if (typeof W.openAcct === 'function') W.openAcct(); else { var a = D.getElementById('ac'); if (a) a.click(); } });
    b.style.padding = '0 26px'; l.appendChild(b); pane.appendChild(l); setMain(pane, null);
  }

  async function openEvent(info, tab) {
    show(); loadInbox();
    if (!acct()) { loginScreen(); return; }
    var r = await rpc('evx_event', { p_title: info.title, p_phone: info.phone, p_id: info.id || null });
    if (r.error) { toast(nice(r.error)); if (!S.ctx) mainHero(); return; }
    var ev = { event_key: r.data.event_key, title: r.data.title || info.title, phone: info.phone, capacity: r.data.capacity, open: r.data.open, taken: r.data.taken };
    if (r.data.is_owner) { openHub(ev, { chat: 'chats', reserve: 'bookings', group: 'group' }[tab] || 'bookings'); return; }
    var f = await rpc('evx_find_thread', { p_event: ev.event_key }); if (f.data) ev.thread = f.data;
    openVisitor(ev, tab);
  }
  function openInbox() { show(); mainHero(); loadInbox(); }

  /* ------------------------------------------------ event-card buttons, badges, floating inbox button */
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-aze]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    openEvent({ title: (b.getAttribute('data-aze-t') || '').trim(), phone: b.getAttribute('data-aze-p') || '', id: b.getAttribute('data-aze-id') || '' }, b.getAttribute('data-aze'));
  }, true);

  var POPN = -1, st9 = D.createElement('style'); st9.id = 'evx-neon'; st9.textContent = [
'.evx-ov.evx-ov.evx-ov.evx-ov{--bg:#06101d;--bg2:#0a1c33;--tx:#e8f6ff;--mu:#7fa8c4;--ln:#123a63;--bub:#0e2742;--ac:#19e3ff;--rd:#ff4d6d;--ok:#19e3a0;--wa:#f5b942}',
'.evx-fab{background:#071a2e!important;border:2px solid #00d5ff!important;color:#7fe9ff!important;box-shadow:0 0 16px rgba(0,213,255,.55)!important}',
'.evx-badge{background:#00d5ff!important;color:#00121a!important;border-color:#071a2e!important}',
'.evx-pop{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);width:min(92vw,420px);z-index:100002;display:block;padding:12px 16px;background:#071a2e;color:#e8f6ff;border:1.5px solid #00d5ff;border-radius:16px;box-shadow:0 0 18px rgba(0,213,255,.5);text-align:left;cursor:pointer;font:600 14px system-ui,sans-serif}'
].join(''); D.head.appendChild(st9);
function evxPop(n) {
  if (POPN >= 0 && n > POPN && !isOpen()) {
    var old = D.querySelector('.evx-pop'); if (old) old.remove();
    var p = el('button', 'evx-pop', '\uD83D\uDCAC New event message'); p.type = 'button';
    p.onclick = function () { p.remove(); openInbox() };
    D.body.appendChild(p); setTimeout(function () { p.remove() }, 7000);
  }
  POPN = n;
}
function badges() {
    var map = {}; S.inbox.forEach(function (x) { if (x.role === 'visitor' && x.unread) { var k = x.event_key ? String(x.event_key) : String(x.title || '').trim().toLowerCase(); map[k] = (map[k] || 0) + x.unread; } });
    Array.prototype.forEach.call(D.querySelectorAll('[data-aze="chat"]'), function (b) {
      var i = b.querySelector('.aze-n'); if (!i) return; var n = map[b.getAttribute('data-aze-id') || ''] || map[(b.getAttribute('data-aze-t') || '').trim().toLowerCase()] || 0;
      var lb = n > 9 ? '9+' : String(n); if (i.textContent !== lb) i.textContent = lb; i.style.display = n ? 'block' : 'none';
    });
  }
  function updateFab() {
    if (!S.fab) {
      S.fab = btn('evx-fab', null, openInbox, t('messages')); S.fab.appendChild(icon(P.plane)); S.fabN = el('i', 'evx-badge'); S.fabN.style.display = 'none'; S.fab.appendChild(S.fabN); D.body.appendChild(S.fab);
    }
    S.fab.style.display = acct() && S.hasInbox && !isOpen() && S.pulseN > 0 ? 'flex' : 'none';
    var n = Math.max(S.pulseN, 0); evxPop(n); S.fabN.textContent = n > 99 ? '99+' : n; S.fabN.style.display = n ? 'block' : 'none';
  }
  async function pulse() {
    if (D.hidden || !acct()) { updateFab(); return; }
    var r = await rpc('evx_pulse'); if (r.error) return; var n = Number(r.data) || 0;
    if (S.pulseN >= 0 && n > S.pulseN) ding(); S.pulseN = n;
    if (n !== 0 || !S.hasInbox) loadInbox(); updateFab();
  }
  setInterval(badges, 1500); setInterval(pulse, 9000); setTimeout(function () { loadInbox(); pulse(); }, 2200);

  W.EVX = { version: '1.0', open: openInbox, openEvent: openEvent, close: close, isDemo: isDemo };
})();
