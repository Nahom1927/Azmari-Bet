/* az-parent-chat v5: in-app chat. Admin and teachers write to parents, parents reply. Azmari blue bubbles, PIN lock, teacher access. */
(function () {
  "use strict";
  var D = document, client = null, role = "", me = null, msgs = [], btn = null;
  var PINK = "#ff5aa5";
  var st = D.createElement("style");
  st.textContent =
    "#azpc-btn{display:block;width:100%;margin:8px 0;padding:12px;border:1px solid rgba(160,205,255,.25);border-radius:14px;background:rgba(11,42,107,.6);color:#fff;font:600 14px system-ui;cursor:pointer;touch-action:manipulation}" +
    "#azpc-btn:active{transform:scale(.97)}" +
    "#azpc{position:fixed;left:0;right:0;top:0;bottom:0;z-index:100000;background:rgba(0,5,20,.85);display:flex;align-items:center;justify-content:center;padding:14px;color:#fff}" +
    "#azpc .b{width:100%;max-width:400px;max-height:100%;overflow:auto;background:linear-gradient(165deg,#0b2a6b,#061a45);border:1px solid rgba(160,205,255,.25);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:10px;font:14px system-ui;box-shadow:0 12px 40px rgba(0,0,0,.5)}" +
    "#azpc .t{font-weight:700;font-size:16px}" +
    "#azpc input,#azpc textarea{width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid rgba(160,205,255,.3);background:rgba(2,8,31,.6);color:#fff;font-size:16px}" +
    "#azpc button{cursor:pointer;border:1px solid rgba(160,205,255,.35);border-radius:12px;background:rgba(255,255,255,.08);color:#fff;padding:10px 12px;font:600 14px system-ui}" +
    "#azpc button.go{background:linear-gradient(135deg,#0a66ff,#27c4ff);border-color:transparent}" +
    "#azpc .th{display:flex;flex-direction:column;gap:8px;max-height:46vh;overflow:auto;padding:4px 0}" +
    "#azpc .r{display:flex}#azpc .r.me{justify-content:flex-end}" +
    "#azpc .bub{max-width:84%;padding:9px 12px;border-radius:16px;white-space:pre-wrap;word-break:break-word;line-height:1.35}" +
    "#azpc .me .bub{background:linear-gradient(135deg,#0a66ff,#27c4ff);color:#fff;border-bottom-right-radius:4px}" +
    "#azpc .them .bub{background:#f2f7ff;color:#0b2a6b;border-bottom-left-radius:4px}" +
    "#azpc .mt{display:flex;gap:8px;justify-content:space-between;align-items:center;font-size:11px;opacity:.75;margin-top:5px}" +
    "#azpc .mt button{padding:0 8px;font-size:14px;border-radius:8px;background:transparent;border-color:transparent;color:inherit}" +
    "#azpc .tr{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.08)}";
  D.head.appendChild(st);

  function el(tag, cls, text) { var e = D.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function nine(v) { var d = String(v || "").replace(/\D/g, ""); return d.length >= 9 ? d.slice(-9) : ""; }
  function when(t) { try { return new Date(t).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }); } catch (e) { return ""; } }
  function unread() {
    return msgs.filter(function (m) {
      if (m.read_at) return false;
      if (role) return !!m.from_parent && (m.reply_to === me || (role === "admin" && !m.reply_to));
      return !m.from_parent;
    }).length;
  }
  function modal() {
    var w = el("div"); w.id = "azpc";
    var b = el("div", "b"); w.appendChild(b);
    w.onclick = function (e) { if (e.target === w) w.remove(); };
    D.body.appendChild(w);
    return b;
  }
  function closeBtn(b) { var c = el("button", "", "Close"); c.type = "button"; c.onclick = function () { b.parentNode.remove(); }; return c; }
  function bubble(mine, text, meta, onDelete) {
    var r = el("div", "r " + (mine ? "me" : "them")), bub = el("div", "bub");
    bub.appendChild(el("div", "", text));
    var mt = el("div", "mt"); mt.appendChild(el("span", "", meta));
    if (onDelete) { var x = el("button", "", "\u00d7"); x.type = "button"; x.title = "Delete"; x.onclick = onDelete; mt.appendChild(x); }
    bub.appendChild(mt); r.appendChild(bub);
    return r;
  }
  function chrono() { return msgs.slice(0, 60).reverse(); }

  /* ---------- admin / teacher ---------- */
  function staffView() {
    var b = modal();
    b.appendChild(el("div", "t", role === "admin" ? "Chat with parents (Admin)" : "Chat with parents (Teacher)"));
    client.rpc("az_admin_mark_read").then(function () { setTimeout(function () { load(); }, 800); });
    var th = el("div", "th"); b.appendChild(th);
    var em = el("input"); em.type = "email"; em.placeholder = "Parent email (the one they log in with)"; em.maxLength = 120;
    var ph = el("input"); ph.type = "tel"; ph.placeholder = "Parent phone (optional)"; ph.maxLength = 20;
    var sn = el("input"); sn.placeholder = "Student name (optional)"; sn.maxLength = 80;
    var tx = el("textarea"); tx.rows = 3; tx.maxLength = 500; tx.placeholder = "Message (max 500 characters)";
    var info = el("div"), send = el("button", "go", "Send"); send.type = "button";
    b.appendChild(em); b.appendChild(ph); b.appendChild(sn); b.appendChild(tx); b.appendChild(info); b.appendChild(send);
    if (role === "admin") {
      var tb = el("button", "", "Teachers access"); tb.type = "button";
      tb.onclick = function () { b.parentNode.remove(); teachersView(); };
      b.appendChild(tb);
    }
    if (me) { var pb = el("button", "", getLS(pinKey(me)) ? "Change or remove PIN" : "Lock with a PIN"); pb.type = "button"; pb.onclick = function () { b.parentNode.remove(); pinSetup(me, staffView); }; b.appendChild(pb); }
    b.appendChild(closeBtn(b));
    function draw() {
      th.textContent = "";
      chrono().forEach(function (m) {
        var mine = !m.from_parent;
        var who = m.to_email || (m.to_phone ? "0" + m.to_phone : "");
        var meta = (mine ? "To " : "From ") + who + (m.student ? " \u00b7 " + m.student : "") + " \u00b7 " + when(m.created_at) + (mine && m.read_at ? " \u00b7 read" : "");
        var del = mine ? function () {
          if (!window.confirm("Delete this message?")) return;
          client.from("az_parent_msgs").delete().eq("id", m.id).then(function (r) { if (r.error) info.textContent = "Could not delete: " + r.error.message; else load(draw); });
        } : null;
        th.appendChild(bubble(mine, m.body, meta, del));
      });
      th.scrollTop = th.scrollHeight;
    }
    send.onclick = function () {
      var p = nine(ph.value), mail = em.value.trim().toLowerCase(), body = tx.value.trim();
      if (!mail && !p) { info.textContent = "Write the parent's email or phone number."; return; }
      if (mail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { info.textContent = "The email is not valid."; return; }
      if (!body) { info.textContent = "Write the message."; return; }
      send.disabled = true; info.textContent = "Sending...";
      client.from("az_parent_msgs").insert({ to_phone: p || null, to_email: mail || null, student: sn.value.trim() || null, body: body }).then(function (r) {
        send.disabled = false;
        if (r.error) { info.textContent = "Could not send: " + r.error.message; return; }
        tx.value = ""; info.textContent = "Sent."; load(draw);
      });
    };
    draw();
  }

  function teachersView() {
    var b = modal();
    b.appendChild(el("div", "t", "Teachers access"));
    b.appendChild(el("div", "", "A teacher logs in with the email you add here and gets the Chat with parents button. They see only their own conversations."));
    var list = el("div"); list.style.cssText = "display:flex;flex-direction:column;gap:8px";
    var em = el("input"); em.type = "email"; em.placeholder = "Teacher email"; em.maxLength = 120;
    var info = el("div"), add = el("button", "go", "Add teacher"), back = el("button", "", "Back");
    add.type = "button"; back.type = "button";
    b.appendChild(list); b.appendChild(em); b.appendChild(info); b.appendChild(add); b.appendChild(back);
    back.onclick = function () { b.parentNode.remove(); staffView(); };
    function draw() {
      client.from("az_teachers").select("*").order("added_at").then(function (r) {
        list.textContent = "";
        if (r.error) { info.textContent = "Could not load: " + r.error.message; return; }
        if (!r.data.length) list.appendChild(el("div", "", "No teachers yet."));
        r.data.forEach(function (t) {
          var row = el("div", "tr"), rm = el("button", "", "Remove"); rm.type = "button";
          row.appendChild(el("span", "", t.email)); row.appendChild(rm); list.appendChild(row);
          rm.onclick = function () {
            if (!window.confirm("Remove access for " + t.email + "?")) return;
            client.from("az_teachers").delete().eq("email", t.email).then(function (x) { if (x.error) info.textContent = "Could not remove: " + x.error.message; else draw(); });
          };
        });
      });
    }
    add.onclick = function () {
      var mail = em.value.trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { info.textContent = "The email is not valid."; return; }
      add.disabled = true;
      client.from("az_teachers").insert({ email: mail }).then(function (r) {
        add.disabled = false;
        if (r.error) { info.textContent = "Could not add: " + r.error.message; return; }
        em.value = ""; info.textContent = "Added."; draw();
      });
    };
    draw();
  }

  /* ---------- parent: PIN lock ---------- */
  function pinKey(u) { return "az_pc_pin_" + u; }
  function failKey(u) { return "az_pc_fail_" + u; }
  function getLS(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function setLS(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function fails(u) { try { return JSON.parse(getLS(failKey(u)) || "{}") || {}; } catch (e) { return {}; } }
  function sha(u, pin) {
    var d = new TextEncoder().encode("azpc:" + u + ":" + pin);
    return crypto.subtle.digest("SHA-256", d).then(function (x) {
      return Array.prototype.map.call(new Uint8Array(x), function (y) { return ("0" + y.toString(16)).slice(-2); }).join("");
    });
  }
  function numInput(ph) {
    var i = el("input"); i.type = "password"; i.inputMode = "numeric"; i.pattern = "[0-9]*";
    i.maxLength = 6; i.placeholder = ph; i.autocomplete = "off"; return i;
  }
  function parentView() {
    if (!window.crypto || !crypto.subtle) { parentList(null); return; }
    client.auth.getUser().then(function (r) {
      var u = r && r.data && r.data.user;
      if (!u) return;
      if (getLS(pinKey(u.id))) askPin(u.id); else parentList(u.id);
    });
  }
  function askPin(uid, next) {
    var b = modal();
    b.appendChild(el("div", "t", "Enter your PIN"));
    var pin = numInput("PIN"), msg = el("div"), go = el("button", "go", "Unlock"), fg = el("button", "", "Forgot PIN");
    go.type = "button"; fg.type = "button";
    b.appendChild(pin); b.appendChild(msg); b.appendChild(go); b.appendChild(fg); b.appendChild(closeBtn(b));
    go.onclick = function () {
      var f = fails(uid);
      if (f.t && Date.now() < f.t) { msg.textContent = "Too many tries. Wait " + Math.ceil((f.t - Date.now()) / 60000) + " min."; return; }
      sha(uid, pin.value).then(function (h) {
        if (h === getLS(pinKey(uid))) { setLS(failKey(uid), null); b.parentNode.remove(); (next || parentList)(uid); return; }
        var n = (f.n || 0) + 1, o = { n: n };
        if (n >= 5) { o = { n: 0, t: Date.now() + 300000 }; msg.textContent = "Too many tries. Wait 5 minutes."; }
        else msg.textContent = "Wrong PIN. " + (5 - n) + " tries left.";
        setLS(failKey(uid), JSON.stringify(o)); pin.value = "";
      });
    };
    fg.onclick = function () {
      if (!window.confirm("To reset the PIN you must log out and log in again. Log out now?")) return;
      setLS(pinKey(uid), null); setLS(failKey(uid), null);
      b.parentNode.remove(); client.auth.signOut();
    };
  }
  function pinSetup(uid, next) {
    var b = modal(), has = !!getLS(pinKey(uid));
    b.appendChild(el("div", "t", has ? "Change or remove PIN" : "Lock with a PIN"));
    var cur = has ? numInput("Current PIN") : null;
    var nw = numInput(has ? "New PIN (empty = remove)" : "New PIN, 4 to 6 digits");
    var msg = el("div"), save = el("button", "go", "Save"), back = el("button", "", "Back");
    save.type = "button"; back.type = "button";
    if (cur) b.appendChild(cur);
    b.appendChild(nw); b.appendChild(msg); b.appendChild(save); b.appendChild(back);
    back.onclick = function () { b.parentNode.remove(); (next || parentList)(uid); };
    save.onclick = function () {
      var v = nw.value.trim();
      if (v && !/^\d{4,6}$/.test(v)) { msg.textContent = "Use 4 to 6 digits."; return; }
      if (!has && !v) { msg.textContent = "Write a PIN."; return; }
      function apply() {
        if (!v) { setLS(pinKey(uid), null); b.parentNode.remove(); (next || parentList)(uid); return; }
        sha(uid, v).then(function (h) { setLS(pinKey(uid), h); setLS(failKey(uid), null); b.parentNode.remove(); (next || parentList)(uid); });
      }
      if (!has) { apply(); return; }
      sha(uid, cur.value).then(function (h) {
        if (h !== getLS(pinKey(uid))) { msg.textContent = "Current PIN is wrong."; return; }
        apply();
      });
    };
  }

  /* ---------- parent: messages and reply ---------- */
  function parentList(uid) {
    var b = modal();
    b.appendChild(el("div", "t", "School messages"));
    var th = el("div", "th"); b.appendChild(th);
    chrono().forEach(function (m) {
      var mine = !!m.from_parent;
      th.appendChild(bubble(mine, m.body, (mine ? "You" : "School") + (m.student ? " \u00b7 " + m.student : "") + " \u00b7 " + when(m.created_at)));
    });
    th.scrollTop = th.scrollHeight;
    replyBox(b, uid);
    if (uid) { var pb = el("button", "", getLS(pinKey(uid)) ? "Change or remove PIN" : "Lock with a PIN"); pb.type = "button"; pb.onclick = function () { b.parentNode.remove(); pinSetup(uid); }; b.appendChild(pb); }
    b.appendChild(closeBtn(b));
    if (unread()) client.rpc("az_parent_mark_read").then(function () { load(); });
  }
  function replyBox(b, uid) {
    var last = null, i;
    for (i = 0; i < msgs.length; i++) if (!msgs[i].from_parent) { last = msgs[i]; break; }
    if (!last) return;
    var tx = el("textarea"); tx.rows = 3; tx.maxLength = 500; tx.placeholder = "Write a reply (max 500 characters)";
    var info = el("div"), go = el("button", "go", "Send reply"); go.type = "button";
    b.appendChild(tx); b.appendChild(info); b.appendChild(go);
    function done() { load(function () { var m = D.getElementById("azpc"); if (m) m.remove(); parentList(uid); }); }
    go.onclick = function () {
      var body = tx.value.trim();
      if (!body) { info.textContent = "Write your reply."; return; }
      go.disabled = true; info.textContent = "Sending...";
      function row(useEmail) {
        return { to_email: useEmail ? last.to_email : null, to_phone: useEmail ? null : last.to_phone,
                 student: last.student || null, body: body, from_parent: true, reply_to: last.sender };
      }
      function fail(r) { go.disabled = false; info.textContent = "Could not send: " + r.error.message; }
      if (last.to_email) {
        client.from("az_parent_msgs").insert(row(true)).then(function (r) {
          if (!r.error) { done(); return; }
          if (!last.to_phone) { fail(r); return; }
          client.from("az_parent_msgs").insert(row(false)).then(function (r2) { if (r2.error) fail(r2); else done(); });
        });
      } else {
        client.from("az_parent_msgs").insert(row(false)).then(function (r) { if (r.error) fail(r); else done(); });
      }
    };
  }

  /* ---------- button, loading ---------- */
  /* staffGate: PIN check before the admin / teacher chat opens */
  function staffGate() {
    if (!me || !window.crypto || !crypto.subtle) { staffView(); return; }
    if (getLS(pinKey(me))) askPin(me, staffView); else staffView();
  }

  function findCard() {
    var all = D.querySelectorAll("div,span,b,h3,h4,p,strong"), i, e, c;
    for (i = 0; i < all.length; i++) {
      e = all[i];
      if (e.children.length === 0 && e.textContent.trim() === "Parent SMS") {
        c = e;
        while (c.parentElement && c.parentElement !== D.body && c.parentElement.children.length < 4) c = c.parentElement;
        return c;
      }
    }
    return null;
  }
  function place() {
    var card = findCard();
    if (!card || (!role && !msgs.length)) { if (btn && btn.parentNode) btn.parentNode.removeChild(btn); return; }
    if (!btn) { btn = el("button"); btn.id = "azpc-btn"; btn.type = "button"; btn.onclick = function () { if (role) staffGate(); else parentView(); }; }
    var n = unread();
    var label = "\uD83D\uDCAC " + (role ? "Chat with parents" : "School messages") + (n ? " (" + n + " new)" : "");
    if (btn.textContent !== label) btn.textContent = label;
    btn.style.borderColor = n ? PINK : "";
    btn.style.background = n ? PINK : "";
    btn.style.boxShadow = n ? "0 0 14px " + PINK : "";
    if (card.nextElementSibling !== btn) card.parentNode.insertBefore(btn, card.nextSibling);
  }
  function load(cb) {
    client.from("az_parent_msgs").select("*").order("created_at", { ascending: false }).limit(80).then(function (r) {
      if (r && !r.error) msgs = r.data || [];
      place(); if (cb) cb();
    });
  }
  function refresh() {
    client.auth.getUser().then(function (r) {
      var u = r && r.data && r.data.user;
      if (!u || u.is_anonymous) { role = ""; me = null; msgs = []; place(); return; }
      me = u.id;
      client.rpc("az_is_admin").then(function (a) {
        if (a && a.data === true) { role = "admin"; load(); return; }
        client.rpc("az_is_teacher").then(function (t) { role = (t && t.data === true) ? "teacher" : ""; load(); }, function () { role = ""; load(); });
      });
    });
  }
  var tries = 0, wait = setInterval(function () {
    if (!window.azSupabase) { if (++tries > 100) clearInterval(wait); return; }
    clearInterval(wait);
    client = window.azSupabase;
    refresh();
    if (client.auth && client.auth.onAuthStateChange) client.auth.onAuthStateChange(function () { setTimeout(refresh, 0); });
    setInterval(place, 900);
    setInterval(function () { if (!D.hidden) refresh(); }, 60000);
    D.addEventListener("visibilitychange", function () { if (!D.hidden) refresh(); });
  }, 300);
})();
