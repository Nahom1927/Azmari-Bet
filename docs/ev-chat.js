/* ev-chat.js : event chat + reservation + group (works with ev-chat-new.sql)
   evChat.open(postId) for visitors, evChat.openOwner(postId) for the owner.
   Needs a Supabase client in window.sb (change SB() if yours has another name). */
(function () {
  function SB() { return window.sb || window.supabaseClient || window.supabase_client; }
  function key() {
    var k = '';
    try { k = localStorage.getItem('ev_key') || ''; } catch (e) {}
    if (k.length < 16) {
      k = (self.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now() + 'xxxxxxxx';
      try { localStorage.setItem('ev_key', k); } catch (e) {}
    }
    return k;
  }
  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  function rpc(fn, args) {
    return SB().rpc(fn, args).then(function (r) {
      if (r.error) throw new Error(r.error.message);
      if (r.data && r.data.ok === false) throw new Error(r.data.error || 'Failed');
      return r.data;
    });
  }
  function box(title) {
    var old = document.getElementById('ev-modal'); if (old) old.remove();
    var m = el('div'); m.id = 'ev-modal';
    m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:99999;display:flex;align-items:flex-end;justify-content:center';
    var p = el('div');
    p.style.cssText = 'background:#fff;color:#111;width:100%;max-width:480px;max-height:85vh;overflow:auto;border-radius:16px 16px 0 0;padding:14px;font:15px system-ui,sans-serif';
    var h = el('div'); h.style.cssText = 'display:flex;justify-content:space-between;margin-bottom:8px';
    var t = el('b', '', title), x = el('button', '', '✕'); x.onclick = function () { m.remove(); stop(); };
    h.appendChild(t); h.appendChild(x); p.appendChild(h); m.appendChild(p); document.body.appendChild(m);
    return p;
  }
  var timer = null;
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function poll(fn) { stop(); fn(); timer = setInterval(fn, 5000); }
  function input(ph, type, max) {
    var i = el(type === 'area' ? 'textarea' : 'input'); i.placeholder = ph; i.maxLength = max || 600;
    if (type && type !== 'area') i.type = type;
    i.style.cssText = 'width:100%;box-sizing:border-box;padding:8px;margin:4px 0;border:1px solid #bbb;border-radius:8px';
    return i;
  }
  function btn(txt, fn) {
    var b = el('button', '', txt); b.style.cssText = 'padding:8px 12px;margin:4px 4px 4px 0;border-radius:8px;border:0;background:#1a7f4b;color:#fff';
    b.onclick = function () { b.disabled = true; Promise.resolve(fn()).catch(function (e) { alert(e.message); }).then(function () { b.disabled = false; }); };
    return b;
  }
  function bubble(parent, who, text, mine) {
    var d = el('div'); d.style.cssText = 'margin:4px 0;padding:6px 10px;border-radius:10px;max-width:85%;' +
      (mine ? 'background:#d9f5e3;margin-left:auto' : 'background:#eee');
    d.textContent = (who ? who + ': ' : '') + text; parent.appendChild(d);
  }
  function open(postId) {
    var k = key(), p = box('Event'), tabs = el('div'), body = el('div');
    p.appendChild(tabs); p.appendChild(body);
    var names = ['Chat', 'Reserve', 'Group'], fns = [chatTab, reserveTab, groupTab];
    names.forEach(function (n, i) { tabs.appendChild(btn(n, function () { stop(); body.innerHTML = ''; fns[i](body); })); });
    chatTab(body);

    function chatTab(b) {
      var nm = input('Your name', 'text', 40), list = el('div'), msg = input('Message', 'area', 600);
      try { nm.value = localStorage.getItem('ev_name') || ''; } catch (e) {}
      b.appendChild(nm); b.appendChild(list); b.appendChild(msg);
      b.appendChild(btn('Send', function () {
        try { localStorage.setItem('ev_name', nm.value); } catch (e) {}
        return rpc('ev_send', { p_post: String(postId), p_key: k, p_name: nm.value, p_body: msg.value }).then(function () { msg.value = ''; refresh(); });
      }));
      function refresh() {
        return SB().rpc('ev_thread', { p_post: String(postId), p_key: k }).then(function (r) {
          list.innerHTML = ''; (r.data || []).forEach(function (m) { bubble(list, m.sender === 'owner' ? 'Organizer' : '', m.body, m.sender === 'visitor'); });
        });
      }
      poll(refresh);
    }
    function reserveTab(b) {
      var nm = input('Name', 'text', 40), ph = input('Phone (+2519… or 09…)', 'tel', 16), pp = input('People', 'number', 2), st = el('div');
      pp.value = 2; b.appendChild(nm); b.appendChild(ph); b.appendChild(pp);
      b.appendChild(btn('Reserve', function () {
        return rpc('ev_reserve', { p_post: String(postId), p_key: k, p_name: nm.value, p_phone: ph.value, p_people: parseInt(pp.value, 10) }).then(function () { alert('Sent'); refresh(); });
      }));
      b.appendChild(st);
      function refresh() {
        return SB().rpc('ev_my_reservations', { p_post: String(postId), p_key: k }).then(function (r) {
          st.innerHTML = ''; (r.data || []).forEach(function (x) { st.appendChild(el('div', '', x.people + ' people: ' + x.status)); });
        });
      }
      poll(refresh);
    }
    function groupTab(b) {
      var nm = input('Name', 'text', 40), list = el('div'), msg = input('Message', 'area', 600);
      b.appendChild(nm); b.appendChild(msg);
      b.appendChild(btn('Post', function () {
        return rpc('ev_group_send', { p_post: String(postId), p_name: nm.value, p_body: msg.value }).then(function () { msg.value = ''; refresh(); });
      }));
      b.appendChild(list);
      function refresh() {
        return SB().rpc('ev_group_list', { p_post: String(postId) }).then(function (r) {
          list.innerHTML = ''; (r.data || []).forEach(function (m) { bubble(list, m.name, m.body, m.is_owner); });
        });
      }
      poll(refresh);
    }
  }

  function openOwner(postId) {
    var p = box('My event inbox'), body = el('div'); p.appendChild(body);
    poll(function () {
      return rpc('ev_inbox', { p_post: String(postId) }).then(function (d) {
        body.innerHTML = '';
        body.appendChild(el('b', '', 'Reservations'));
        d.reservations.forEach(function (r) {
          var row = el('div'); row.style.margin = '6px 0';
          row.appendChild(el('div', '', r.name + ' · ' + r.phone + ' · ' + r.people + ' people · ' + r.status));
          if (r.status === 'pending') {
            row.appendChild(btn('Accept', function () { return rpc('ev_reservation_set', { p_id: r.id, p_status: 'accepted' }); }));
            row.appendChild(btn('Decline', function () { return rpc('ev_reservation_set', { p_id: r.id, p_status: 'declined' }); }));
          }
          body.appendChild(row);
        });
        body.appendChild(el('b', '', 'Chats'));
        d.threads.forEach(function (t) {
          body.appendChild(btn(t.name || 'Visitor', function () { stop(); thread(t.visitor_key, t.name); return Promise.resolve(); }));
        });
      });
    });
    function thread(vk, name) {
      body.innerHTML = ''; var list = el('div'), msg = input('Reply', 'area', 600);
      body.appendChild(btn('← Back', function () { openOwner(postId); return Promise.resolve(); }));
      body.appendChild(el('b', '', name || 'Visitor')); body.appendChild(list); body.appendChild(msg);
      body.appendChild(btn('Send', function () {
        return rpc('ev_owner_reply', { p_post: String(postId), p_key: vk, p_body: msg.value }).then(function () { msg.value = ''; refresh(); });
      }));
      function refresh() {
        return SB().rpc('ev_owner_thread', { p_post: String(postId), p_key: vk }).then(function (r) {
          list.innerHTML = ''; (r.data || []).forEach(function (m) { bubble(list, '', m.body, m.sender === 'owner'); });
        });
      }
      poll(refresh);
    }
  }

  window.evChat = { open: open, openOwner: openOwner };
})();
