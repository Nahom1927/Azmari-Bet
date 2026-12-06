/* BND: band chat + gig booking (talks only to the bnd_* functions in Supabase) */
(function () { try {
var D = document, C = null, AC = null, inb = [], tot = -1, fab = null, fb = null;
function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e }
function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v) } catch (e) { return '' } }

var st = D.createElement('style'); st.id = 'bnd-css'; st.textContent = [
'.azn-fab{display:none!important}',
'.bnd-fab{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));width:56px;height:56px;border-radius:50%;border:0;font-size:24px;background:linear-gradient(135deg,#19e3ff,#1e90ff);box-shadow:0 0 18px rgba(0,213,255,.7);z-index:9998;display:none;align-items:center;justify-content:center;cursor:pointer}',
'.bnd-bd{position:absolute;top:-7px;right:-5px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#ff4d6d;color:#fff;font:800 11px/18px system-ui,sans-serif;font-style:normal;text-align:center;box-sizing:border-box;display:none}',
'.bnd-ov{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center}',
'.bnd-bx{display:flex;flex-direction:column;width:min(480px,100%);height:min(100dvh,720px);background:#0b1218;color:#e8f6fb;border:1px solid #0a4a66;border-radius:18px;overflow:hidden;font:14px -apple-system,system-ui,sans-serif}',
'.bnd-h{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid #12313f;background:#0d1b24}',
'.bnd-ht{flex:1;min-width:0}.bnd-ht b{display:block;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bnd-ht small{opacity:.65}',
'.bnd-x{background:none;border:0;color:#7fe9ff;font-size:20px;cursor:pointer}.bnd-call{color:#7fe9ff;text-decoration:none;font-weight:700}',
'.bnd-strip{order:-1;display:none;flex-direction:column;gap:6px;padding:8px 12px;border-bottom:1px solid #12313f;background:#0d1b24}.bnd-strip.on{display:flex}',
'.bnd-sr{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.bnd-sd{opacity:.85;font-size:13px}',
'.bnd-chip{font-size:12px;font-weight:700;padding:3px 10px;border-radius:12px;background:#16232c}.bnd-chip.requested{background:#fff3cd;color:#7a5a00}.bnd-chip.countered{background:#d9ecff;color:#0b4a8f}.bnd-chip.confirmed,.bnd-chip.completed{background:#d6f5e3;color:#0d6b38}.bnd-chip.declined,.bnd-chip.cancelled{background:#fde0e2;color:#a3202b}',
'.bnd-code{font:700 14px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:1px;padding:4px 8px;border:2px dashed #3ddc97;border-radius:10px;color:#3ddc97}',
'.bnd-acts{display:flex;flex-wrap:wrap;gap:6px}.bnd-acts button{min-height:34px;padding:0 12px;border:0;border-radius:10px;font-weight:700;cursor:pointer;background:#16232c;color:#e8f6fb}.bnd-acts .ok{background:#19e3ff;color:#00121a}.bnd-acts .no{background:transparent;color:#ff6b7a;border:1px solid #ff6b7a}',
'.bnd-acts input{min-height:34px;width:110px;border-radius:10px;border:1px solid #0a4a66;background:#0b1a24;color:#e8f6fb;padding:0 10px;font-size:15px}',
'.bnd-msgs{flex:1;min-height:0;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:6px}',
'.bnd-m{display:flex}.bnd-m.me{justify-content:flex-end}.bnd-bb{max-width:80%;padding:8px 12px;border-radius:16px;word-break:break-word;background:#16232c}.bnd-m.me .bnd-bb{background:linear-gradient(135deg,#1e90ff,#6a5cff);color:#fff}',
'.bnd-t{font-size:11px;opacity:.7;text-align:right;margin-top:3px}.bnd-k.on{color:#7fffd4;opacity:1;font-weight:800}',
'.bnd-sys{align-self:center;color:#8fb3c2;font-size:12px;text-align:center;margin:4px 0}.bnd-mu{opacity:.6;text-align:center;padding:20px}',
'.bnd-id{display:none;gap:8px;padding:8px 10px;border-top:1px solid #12313f}',
'.bnd-comp{padding:8px 10px;padding-bottom:calc(8px + env(safe-area-inset-bottom,0px));border-top:1px solid #12313f;display:flex;gap:8px;align-items:center;flex:none}',
'.bnd-in{flex:1;min-width:0;padding:11px 12px;border-radius:12px;border:1px solid #0a4a66;background:#0b1a24;color:#e8f6fb;font-size:16px;box-sizing:border-box;width:100%;font-family:inherit}',
'.bnd-send,.bnd-gb{padding:0 14px;min-height:44px;border:0;border-radius:12px;background:linear-gradient(135deg,#19e3ff,#1e90ff);color:#00121a;font-weight:800;cursor:pointer}.bnd-gb{background:#0b1a24;color:#7fe9ff;border:1.5px solid #00d5ff;font-size:18px;padding:0 12px}.bnd-send:disabled{opacity:.4}',
'.bnd-form{display:none;flex-direction:column;gap:6px;padding:10px 12px;border-top:1px solid #12313f;max-height:62%;overflow-y:auto;background:#0d1b24}.bnd-form label{font-size:12px;opacity:.75}.bnd-warn{color:#ff6b7a;font-size:12px;min-height:14px}',
'.bnd-list{flex:1;overflow-y:auto}.bnd-li{position:relative;display:block;width:100%;text-align:left;padding:12px 14px;border:0;border-bottom:1px solid #12313f;background:none;color:inherit;cursor:pointer;font:inherit}.bnd-li small{display:block;opacity:.65;margin-top:3px}.bnd-li .bnd-bd{top:14px;right:14px}',
'.bnd-toast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#0d2230;color:#e8f6fb;border:1px solid #00d5ff;padding:10px 16px;border-radius:14px;z-index:100000;box-shadow:0 0 14px rgba(0,213,255,.5);max-width:90%;text-align:center}'
].join(''); D.head.appendChild(st);

function client() { if (C) return C; for (var k in window) { try { var o = window[k]; if (o && typeof o === 'object' && typeof o.rpc === 'function' && o.auth && typeof o.auth.getSession === 'function') { C = o; return C } } catch (e) {} } return null }
async function call(fn, args) { var c = client(); if (!c) return { error: { message: 'App is not ready. Reload the page.' } }; try { var s = await c.auth.getSession(); if (!s.data.session && c.auth.signInAnonymously) await c.auth.signInAnonymously() } catch (e) {} try { return await c.rpc(fn, args || {}) } catch (e) { return { error: { message: 'No connection' } } } }
async function rpc(fn, args) {
  var r = await call(fn, args);
  if (r && r.error && /log in to your account/i.test(r.error.message || '')) {
    var n = ls('bnd_name'), p = ls('bnd_phone');
    if (n && p.replace(/\D/g, '').length >= 9) { var h = await call('evx_hello', { p_name: n, p_phone: p }); if (!h.error) r = await call(fn, args) }
  }
  return r;
}
function ding() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime; o.type = 'sine'; o.frequency.value = 880; g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(.25, n + .02); g.gain.exponentialRampToValueAtTime(.0001, n + .4); o.connect(g); g.connect(AC.destination); o.start(); o.stop(n + .42) } catch (e) {} }
function tm(s) { try { return new Date(s).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } catch (e) { return '' } }
function toast(m) { var t = el('div', 'bnd-toast', m); D.body.appendChild(t); setTimeout(function () { t.remove() }, 3200) }
function money(n) { return n == null ? '' : Number(n).toLocaleString() + ' ETB' }
function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') }
function overlay() { var o = el('div', 'bnd-ov'), bx = el('div', 'bnd-bx'); o.appendChild(bx); D.body.appendChild(o); var w = { o: o, bx: bx, timers: [], close: function () { w.timers.forEach(clearInterval); o.remove() } }; o.addEventListener('click', function (e) { if (e.target === o) w.close() }); return w }

var LABEL_C = { requested: 'Waiting for the band', countered: 'Counter-offer', confirmed: 'Confirmed', declined: 'Declined', cancelled: 'Cancelled', completed: 'Completed' };
var LABEL_O = { requested: 'New request', countered: 'Waiting for the client', confirmed: 'Confirmed', declined: 'Declined', cancelled: 'Cancelled', completed: 'Completed' };

async function openChat(o) {
  var w = overlay(), S = { bid: o.bid || null, tid: o.tid || null, role: null, booked: [], open: true, cnt: -1, gid: null, sig: '' };
  var h = el('div', 'bnd-h'), tt = el('div', 'bnd-ht'), ti = el('b', null, o.title || 'Band'), sb = el('small', null, 'Private chat'), x = el('button', 'bnd-x', '\u2715');
  tt.appendChild(ti); tt.appendChild(sb); h.appendChild(tt); h.appendChild(x); x.onclick = w.close;
  var strip = el('div', 'bnd-strip'), msgs = el('div', 'bnd-msgs'), idb = el('div', 'bnd-id'), comp = el('div', 'bnd-comp'), form = el('div', 'bnd-form');
  w.bx.appendChild(h); w.bx.appendChild(strip); w.bx.appendChild(msgs); w.bx.appendChild(form); w.bx.appendChild(idb); w.bx.appendChild(comp);

  var nm = el('input', 'bnd-in'), ph = el('input', 'bnd-in'); nm.placeholder = 'Your name'; ph.placeholder = 'Your phone 09...'; ph.type = 'tel'; nm.value = ls('bnd_name'); ph.value = ls('bnd_phone');
  nm.oninput = function () { ls('bnd_name', nm.value.trim()) }; ph.oninput = function () { ls('bnd_phone', ph.value.trim()) };
  idb.appendChild(nm); idb.appendChild(ph);

  var ip = el('input', 'bnd-in'), sd = el('button', 'bnd-send', 'Send'), gb = el('button', 'bnd-gb', '\uD83C\uDFA4'); ip.placeholder = 'Message...'; gb.title = 'Request a gig';
  comp.appendChild(gb); comp.appendChild(ip); comp.appendChild(sd);

  function fail(e) { var m = (e && e.message) || 'Not sent'; if (/log in to your account/i.test(m)) { idb.style.display = 'flex'; m = 'Enter your name and phone first' } toast(m) }
  function field(lbl, inp) { form.appendChild(el('label', null, lbl)); form.appendChild(inp); return inp }

  var fd = el('input', 'bnd-in'); fd.type = 'date'; fd.min = today();
  var ft = el('input', 'bnd-in'); ft.type = 'time';
  var fp = el('input', 'bnd-in'); fp.placeholder = 'Where is the event?';
  var fy = el('select', 'bnd-in'); ['Wedding', 'Party', 'Corporate', 'Concert', 'Other'].forEach(function (t) { var op = el('option', null, t); op.value = t; fy.appendChild(op) });
  var fm = el('input', 'bnd-in'); fm.type = 'number'; fm.min = '0'; fm.placeholder = 'Your offer in ETB (optional)'; fm.inputMode = 'numeric';
  var fn = el('textarea', 'bnd-in'); fn.rows = 2; fn.placeholder = 'Notes (optional)';
  field('Event date', fd); field('Start time', ft); field('Place', fp); field('Type of event', fy); field('Offered price (ETB)', fm); field('Notes', fn);
  var warn = el('div', 'bnd-warn'), go = el('button', 'bnd-send', 'Send gig request'); go.style.minHeight = '44px'; form.appendChild(warn); form.appendChild(go);
  function checkDate() { var bad = fd.value && S.booked.indexOf(fd.value) >= 0; warn.textContent = bad ? 'The band is already booked on that date.' : ''; go.disabled = !!bad }
  fd.onchange = fd.oninput = checkDate;
  gb.onclick = function () { form.style.display = form.style.display === 'flex' ? 'none' : 'flex'; checkDate() };
  go.onclick = async function () {
    if (!fd.value) { toast('Choose the event date'); return } if (!fp.value.trim()) { toast('Write the place'); return }
    go.disabled = true;
    var r = await rpc('bnd_send', { p_band: S.bid, p_thread: S.tid, p_kind: 'gig', p_body: null, p_date: fd.value, p_time: ft.value || null, p_place: fp.value.trim(), p_type: fy.value, p_price: fm.value ? parseInt(fm.value, 10) : null, p_note: fn.value.trim() || null });
    go.disabled = false; if (r.error) { fail(r.error); return }
    if (r.data && r.data.thread) S.tid = r.data.thread;
    toast('Request sent'); form.style.display = 'none'; fp.value = ''; fn.value = ''; fm.value = ''; load();
  };
  async function sendText() {
    var b = ip.value.trim(); if (!b) return; sd.disabled = true; ip.value = ''; var tmp = el('div', 'bnd-m me'), tb = el('div', 'bnd-bb', b); tb.style.opacity = '.6'; tb.appendChild(el('div', 'bnd-t', '\u23F3 sending')); tmp.appendChild(tb); msgs.appendChild(tmp); msgs.scrollTop = msgs.scrollHeight;
    var r = await rpc('bnd_send', { p_band: S.bid, p_thread: S.tid, p_kind: 'text', p_body: b, p_date: null, p_time: null, p_place: null, p_type: null, p_price: null, p_note: null });
    sd.disabled = false; if (r.error) { tmp.remove(); ip.value = b; fail(r.error); return }
    if (r.data && r.data.thread) S.tid = r.data.thread; tmp.remove(); load();
  }
  sd.onclick = sendText; ip.onkeydown = function (e) { if (e.key === 'Enter') sendText() };

  async function act(gid, action, price) {
    var r = await rpc('bnd_gig_decide', { p_gig: gid, p_action: action, p_price: price == null ? null : price });
    if (r.error) { toast(r.error.message || 'Failed'); return } load();
  }
  function paintStrip(L) {
    var g = null; L.forEach(function (m) { if (m.gig && (m.gig.status === 'requested' || m.gig.status === 'countered' || m.gig.status === 'confirmed')) g = m.gig });
    S.gid = g ? g.id : null; strip.textContent = ''; strip.className = 'bnd-strip' + (g ? ' on' : ''); if (!g) return;
    var owner = S.role === 'owner', top = el('div', 'bnd-sr');
    top.appendChild(el('span', 'bnd-chip ' + g.status, (owner ? LABEL_O : LABEL_C)[g.status]));
    if (g.status === 'confirmed' && g.code) top.appendChild(el('div', 'bnd-code', g.code));
    var price = g.status === 'countered' ? 'Offer ' + (money(g.offer) || '-') + ' \u2192 Counter ' + money(g.counter) : (g.status === 'confirmed' && g.counter != null ? money(g.counter) : money(g.offer));
    top.appendChild(el('span', 'bnd-sd', g.date + (g.time ? ' ' + g.time : '') + ' \u00B7 ' + g.place + (g.type ? ' \u00B7 ' + g.type : '') + (price ? ' \u00B7 ' + price : '')));
    strip.appendChild(top);
    var a = el('div', 'bnd-acts');
    function b(cls, txt, fn) { var e = el('button', cls, txt); e.onclick = fn; a.appendChild(e) }
    if (owner && g.status === 'requested') {
      b('ok', 'Accept', function () { act(g.id, 'accept') });
      b('', 'Counter', function () {
        a.textContent = ''; var pi = el('input'); pi.type = 'number'; pi.inputMode = 'numeric'; pi.placeholder = 'Your price'; a.appendChild(pi);
        b('ok', 'Send', function () { if (!pi.value) { toast('Enter your price'); return } act(g.id, 'counter', parseInt(pi.value, 10)) }); b('', 'Back', load);
      });
      b('no', 'Decline', function () { act(g.id, 'decline') });
    } else if (owner && g.status === 'countered') { b('no', 'Decline', function () { act(g.id, 'decline') }) }
    else if (owner && g.status === 'confirmed') { if (g.date <= today()) b('ok', 'Mark completed', function () { act(g.id, 'complete') }); b('no', 'Cancel gig', function () { act(g.id, 'cancel') }) }
    else if (!owner && g.status === 'countered') { b('ok', 'Accept counter', function () { act(g.id, 'accept_counter') }); b('no', 'Cancel', function () { act(g.id, 'cancel') }) }
    else if (!owner) { b('no', 'Cancel request', function () { act(g.id, 'cancel') }) }
    if (a.childNodes.length) strip.appendChild(a);
  }
  function paintMsgs(L) {
    var sig = JSON.stringify(L.map(function (m) { return [m.id, !!m.seen, !!m.delivered, m.gig && m.gig.status, m.gig && m.gig.counter] })) + S.gid;
    if (msgs._sig === sig) return; var near = !msgs._sig || msgs.scrollHeight - msgs.scrollTop - msgs.clientHeight < 80; msgs._sig = sig; msgs.textContent = '';
    if (!L.length) msgs.appendChild(el('div', 'bnd-mu', 'No messages yet. Say hello!'));
    L.forEach(function (m) {
      if (m.kind === 'system') { msgs.appendChild(el('div', 'bnd-sys', m.body)); return }
      if (m.kind === 'gig' && m.gig) {
        var g = m.gig, line = '\uD83C\uDFA4 Gig request \u00B7 ' + g.date + (g.offer != null ? ' \u00B7 ' + money(g.offer) : '');
        var d = el('div', 'bnd-sys', line + (g.id === S.gid ? '' : ' \u00B7 ' + (LABEL_C[g.status] || g.status))); msgs.appendChild(d); return;
      }
      var w2 = el('div', 'bnd-m ' + (m.mine ? 'me' : 'them')), bb = el('div', 'bnd-bb'); bb.appendChild(el('div', null, m.body || ''));
      var s = el('div', 'bnd-t', tm(m.at) + ' '); if (m.mine) s.appendChild(el('span', 'bnd-k' + (m.seen ? ' on' : ''), (m.delivered || m.seen) ? '\u2713\u2713' : '\u2713'));
      bb.appendChild(s); w2.appendChild(bb); msgs.appendChild(w2);
    });
    if (near) msgs.scrollTop = msgs.scrollHeight;
  }
  var callLink = null;
  async function load() {
    if (!S.tid && S.bid) { var ri = await rpc('bnd_inbox'); if (!ri.error && Array.isArray(ri.data)) ri.data.forEach(function (t) { if (t.band_key === S.bid) S.tid = t.id }) }
    if (!S.tid) { paintMsgs([]); return }
    var r = await rpc('bnd_thread', { p_thread: S.tid }); if (r.error || !r.data) { if (r.error && !msgs._err) { msgs._err = 1; msgs._sig = ''; msgs.textContent = ''; msgs.appendChild(el('div', 'bnd-mu', r.error.message || 'Could not load the chat')); if (/log in to your account/i.test(r.error.message || '')) idb.style.display = 'flex' } return } msgs._err = 0;
    var d = r.data; S.role = d.role; S.bid = d.thread.band_key; S.booked = d.band.booked_dates || []; S.open = d.band.open;
    ti.textContent = d.role === 'owner' ? d.thread.title + ' \u00B7 ' + (d.thread.client_name || 'Client') : d.thread.title;
    sb.textContent = d.role === 'owner' ? 'Client chat' : 'Chat with the band';
    gb.style.display = d.role === 'owner' || !S.open ? 'none' : '';
    var dg = String(d.thread.client_phone || '').replace(/\D/g, '');
    if (d.role === 'owner' && dg.length >= 9 && !callLink) { callLink = el('a', 'bnd-call', '\uD83D\uDCDE'); callLink.href = 'tel:' + dg; h.insertBefore(callLink, x) }
    var L = d.messages || [], c = 0; L.forEach(function (m) { if (!m.mine && m.sender !== 'system') c++ });
    if (S.cnt >= 0 && c > S.cnt) ding(); S.cnt = c; paintStrip(L); paintMsgs(L); pollInbox();
  }
  if (!S.tid && S.bid) {
    var rb = await rpc('bnd_band', { p_band: S.bid });
    if (rb.error) { toast(rb.error.message || 'Band not found'); w.close(); return }
    if (rb.data.is_owner) { w.close(); toast('This is your band. Open the \uD83C\uDFB8 inbox for your chats.'); openInbox(); return }
    S.booked = rb.data.booked_dates || []; S.open = rb.data.open; ti.textContent = rb.data.name + (rb.data.gold ? ' \u2B50' : '');
    if (!S.open) gb.style.display = 'none';
  }
  if (o.tab === 'book') { form.style.display = 'flex'; checkDate() }
  load(); w.timers.push(setInterval(load, 4000));
}

async function openInbox() {
  var w = overlay(), h = el('div', 'bnd-h'), tt = el('div', 'bnd-ht'), x = el('button', 'bnd-x', '\u2715'), list = el('div', 'bnd-list');
  tt.appendChild(el('b', null, 'Band chats')); tt.appendChild(el('small', null, 'Gig requests and messages')); h.appendChild(tt); h.appendChild(x); x.onclick = w.close; w.bx.appendChild(h); w.bx.appendChild(list);
  async function paint() {
    var r = await rpc('bnd_inbox'); if (r.error) { list.textContent = r.error.message || 'Could not load'; return }
    var L = r.data || []; list.textContent = ''; if (!L.length) list.appendChild(el('div', 'bnd-mu', 'No messages yet.'));
    L.forEach(function (t) {
      var c = el('button', 'bnd-li'); c.appendChild(el('b', null, '\uD83C\uDFB8 ' + (t.role === 'owner' ? t.title + ' \u00B7 ' + (t.peer || 'Client') : t.title)));
      c.appendChild(el('small', null, (t.pending > 0 ? '\u23F3 ' + t.pending + ' open \u00B7 ' : '') + (t.last || '')));
      if (t.unread > 0) { var i = el('i', 'bnd-bd', t.unread); i.style.display = 'block'; c.appendChild(i) }
      c.onclick = function () { w.close(); openChat({ tid: t.id, bid: t.band_key, title: t.title }) }; list.appendChild(c);
    });
  }
  paint(); w.timers.push(setInterval(paint, 5000));
}

fab = el('button', 'bnd-fab', '\uD83C\uDFB8'); fb = el('i', 'bnd-bd', '0'); fab.appendChild(fb); fab.onclick = openInbox; D.body.appendChild(fab);
function badges() {
  D.querySelectorAll('[data-bnd="chat"]').forEach(function (b) {
    var n = 0, id = b.getAttribute('data-bnd-id'); inb.forEach(function (t) { if (t.band_key === id) n += t.unread || 0 });
    var i = b.querySelector('.aze-n'); if (i) { i.textContent = n; i.style.display = n ? 'inline-block' : 'none' }
  });
}
async function pollInbox() {
  var r = await rpc('bnd_inbox'); if (r.error || !Array.isArray(r.data)) { fab.style.display = 'none'; return }
  inb = r.data; var n = 0; inb.forEach(function (t) { n += t.unread || 0 });
  fab.style.display = inb.length ? 'flex' : 'none'; fb.textContent = n; fb.style.display = n ? 'block' : 'none';
  if (tot >= 0 && n > tot) ding(); tot = n; badges(); try { D.title = (n ? '(' + n + ') ' : '') + D.title.replace(/^\(\d+\)\s*/, '') } catch (e) {}
}
D.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-bnd]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  var k = b.getAttribute('data-bnd');
  if (k === 'call') { var dg = String(b.getAttribute('data-bnd-p') || '').replace(/[^\d+]/g, ''); if (dg.replace(/\D/g, '').length >= 7) location.href = 'tel:' + dg; else toast('No phone number for this band'); return }
  openChat({ bid: b.getAttribute('data-bnd-id'), title: b.getAttribute('data-bnd-t') || 'Band', tab: k === 'book' ? 'book' : '' });
}, true);
setInterval(badges, 1500); setInterval(pollInbox, 4000); setTimeout(pollInbox, 1500); D.addEventListener('visibilitychange', function () { if (!D.hidden) pollInbox() }); window.addEventListener('focus', pollInbox);
} catch (e) { console.error('bnd', e) } })();
