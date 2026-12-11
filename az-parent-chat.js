/* az-parent-chat v1: in-app messages from the admin to parents. Admin sends, parent reads. */
(function () {
  "use strict";
  var D = document, client = null, admin = false, msgs = [], btn = null;
  var st = D.createElement("style");
  st.textContent =
    "#azpc-btn{display:block;width:100%;margin:8px 0;padding:12px;border:1px solid rgba(160,205,255,.25);border-radius:14px;background:rgba(11,42,107,.6);color:#fff;font:600 14px system-ui;cursor:pointer;touch-action:manipulation}" +
    "#azpc-btn:active{transform:scale(.97)}" +
    "#azpc{position:fixed;left:0;right:0;top:0;bottom:0;z-index:100000;background:rgba(0,5,20,.88);display:flex;align-items:center;justify-content:center;padding:16px;color:#fff}" +
    "#azpc .b{width:100%;max-width:380px;max-height:100%;overflow:auto;background:#081640;border:1px solid rgba(160,205,255,.2);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:9px;font:14px system-ui}" +
    "#azpc input,#azpc textarea{width:100%;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid rgba(160,205,255,.3);background:#02081f;color:#fff;font-size:16px}" +
    "#azpc button{cursor:pointer;border:1px solid #27c4ff;border-radius:10px;background:#0b2a6b;color:#fff;padding:9px 12px;font:600 14px system-ui}" +
    "#azpc .m{padding:9px;border-radius:10px;background:rgba(255,255,255,.06);white-space:pre-wrap;word-break:break-word}" +
    "#azpc .s{opacity:.65;font-size:12px;margin-bottom:3px;display:flex;justify-content:space-between;gap:8px}" +
    "#azpc .s button{padding:0 8px;font-size:14px}";
  D.head.appendChild(st);

  function el(tag, cls, text) { var e = D.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function nine(v) { var d = String(v || "").replace(/\D/g, ""); return d.length >= 9 ? d.slice(-9) : ""; }
  function when(t) { try { return new Date(t).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }); } catch (e) { return ""; } }
  function unread() { return msgs.filter(function (m) { return !m.read_at && (admin ? !!m.from_parent : !m.from_parent); }).length; }

  function modal() {
    var w = el("div"); w.id = "azpc";
    var b = el("div", "b"); w.appendChild(b);
    w.onclick = function (e) { if (e.target === w) w.remove(); };
    D.body.appendChild(w);
    return b;
  }
  function closeBtn(b) { var c = el("button", "", "Close"); c.type = "button"; c.onclick = function () { b.parentNode.remove(); }; return c; }

  function adminView() {
    var b = modal();
    b.appendChild(el("b", "", "Message a parent"));
    client.rpc("az_admin_mark_read").then(function () { setTimeout(function () { load(); }, 800); });
    var em = el("input"); em.type = "email"; em.placeholder = "Parent email (the one they log in with)"; em.maxLength = 120;
    var ph = el("input"); ph.type = "tel"; ph.placeholder = "Parent phone (optional)"; ph.maxLength = 20;
    var sn = el("input"); sn.placeholder = "Student name (optional)"; sn.maxLength = 80;
    var tx = el("textarea"); tx.rows = 4; tx.maxLength = 500; tx.placeholder = "Message (max 500 characters)";
    var info = el("div"), send = el("button", "", "Send");
    send.type = "button";
    b.appendChild(em); b.appendChild(ph); b.appendChild(sn); b.appendChild(tx); b.appendChild(info); b.appendChild(send);
    var list = el("div"); list.style.cssText = "display:flex;flex-direction:column;gap:8px";
    b.appendChild(list); b.appendChild(closeBtn(b));
    function draw() {
      list.textContent = "";
      msgs.slice(0, 20).forEach(function (m) {
        var box = el("div", "m"), s = el("div", "s");
        s.appendChild(el("span", "", (m.from_parent ? "Reply from " : "To ") + (m.to_email || (m.to_phone ? "0" + m.to_phone : "")) + (m.student ? " \u00b7 " + m.student : "") + " \u00b7 " + when(m.created_at) + (m.read_at ? " \u00b7 read" : "")));
        var x = el("button", "", "\u00d7"); x.type = "button"; x.title = "Delete";
        x.onclick = function () {
          if (!window.confirm("Delete this message?")) return;
          client.from("az_parent_msgs").delete().eq("id", m.id).then(function (r) { if (r.error) info.textContent = "Could not delete: " + r.error.message; else load(draw); });
        };
        s.appendChild(x); box.appendChild(s); box.appendChild(el("div", "", m.body)); list.appendChild(box);
      });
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
  function parentList(uid) {
    var b = modal();
    b.appendChild(el("b", "", "School messages"));
    msgs.forEach(function (m) {
      var box = el("div", "m"), s = el("div", "s");
      s.appendChild(el("span", "", (m.from_parent ? "You \u00b7 " : "") + (m.student ? m.student + " \u00b7 " : "") + when(m.created_at)));
      box.appendChild(s); box.appendChild(el("div", "", m.body)); b.appendChild(box);
    });
    replyBox(b, uid);
    if (uid) { var pb = el("button", "", getLS(pinKey(uid)) ? "Change or remove PIN" : "Lock with a PIN"); pb.type = "button"; pb.onclick = function () { b.parentNode.remove(); pinSetup(uid); }; b.appendChild(pb); }
    b.appendChild(closeBtn(b));
    if (unread()) client.rpc("az_parent_mark_read").then(function () { load(); });
  }

  /* azpc-pin: PIN lock for the parent's School messages (stored on this device only) */
  function pinKey(u) { return "az_pc_pin_" + u; }
  function failKey(u) { return "az_pc_fail_" + u; }
  function getLS(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function setLS(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function fails(u) { try { return JSON.parse(getLS(failKey(u)) || "{}") || {}; } catch (e) { return {}; } }
  function sha(u, pin) {
    var d = new TextEncoder().encode("azpc:" + u + ":" + pin);
    return crypto.subtle.digest("SHA-256", d).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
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
  function askPin(uid) {
    var b = modal();
    b.appendChild(el("b", "", "Enter your PIN"));
    var pin = numInput("PIN"), msg = el("div"), go = el("button", "", "Unlock"), fg = el("button", "", "Forgot PIN");
    go.type = "button"; fg.type = "button";
    b.appendChild(pin); b.appendChild(msg); b.appendChild(go); b.appendChild(fg); b.appendChild(closeBtn(b));
    go.onclick = function () {
      var f = fails(uid);
      if (f.t && Date.now() < f.t) { msg.textContent = "Too many tries. Wait " + Math.ceil((f.t - Date.now()) / 60000) + " min."; return; }
      sha(uid, pin.value).then(function (h) {
        if (h === getLS(pinKey(uid))) { setLS(failKey(uid), null); b.parentNode.remove(); parentList(uid); return; }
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
  function pinSetup(uid) {
    var b = modal(), has = !!getLS(pinKey(uid));
    b.appendChild(el("b", "", has ? "Change or remove PIN" : "Lock with a PIN"));
    var cur = has ? numInput("Current PIN") : null;
    var nw = numInput(has ? "New PIN (empty = remove)" : "New PIN, 4 to 6 digits");
    var msg = el("div"), save = el("button", "", "Save"), back = el("button", "", "Back");
    save.type = "button"; back.type = "button";
    if (cur) b.appendChild(cur);
    b.appendChild(nw); b.appendChild(msg); b.appendChild(save); b.appendChild(back);
    back.onclick = function () { b.parentNode.remove(); parentList(uid); };
    save.onclick = function () {
      var v = nw.value.trim();
      if (v && !/^\d{4,6}$/.test(v)) { msg.textContent = "Use 4 to 6 digits."; return; }
      if (!has && !v) { msg.textContent = "Write a PIN."; return; }
      function apply() {
        if (!v) { setLS(pinKey(uid), null); b.parentNode.remove(); parentList(uid); return; }
        sha(uid, v).then(function (h) { setLS(pinKey(uid), h); setLS(failKey(uid), null); b.parentNode.remove(); parentList(uid); });
      }
      if (!has) { apply(); return; }
      sha(uid, cur.value).then(function (h) {
        if (h !== getLS(pinKey(uid))) { msg.textContent = "Current PIN is wrong."; return; }
        apply();
      });
    };
  }

  /* azpc-reply: parent replies + colored unread */
  var AZPC_COLOR = "#ff5aa5";
  function replyBox(b, uid) {
    var last = null, i;
    for (i = 0; i < msgs.length; i++) if (!msgs[i].from_parent) { last = msgs[i]; break; }
    if (!last) return;
    var tx = el("textarea"); tx.rows = 3; tx.maxLength = 500; tx.placeholder = "Write a reply (max 500 characters)";
    var info = el("div"), go = el("button", "", "Send reply"); go.type = "button";
    b.appendChild(tx); b.appendChild(info); b.appendChild(go);
    function done() { load(function () { var m = D.getElementById("azpc"); if (m) m.remove(); parentList(uid); }); }
    go.onclick = function () {
      var body = tx.value.trim();
      if (!body) { info.textContent = "Write your reply."; return; }
      go.disabled = true; info.textContent = "Sending...";
      function row(useEmail) {
        return { to_email: useEmail ? last.to_email : null, to_phone: useEmail ? null : last.to_phone,
                 student: last.student || null, body: body, from_parent: true };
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
    if (!card || (!admin && !msgs.length)) { if (btn && btn.parentNode) btn.parentNode.removeChild(btn); return; }
    if (!btn) { btn = el("button"); btn.id = "azpc-btn"; btn.type = "button"; btn.onclick = function () { if (admin) adminView(); else parentView(); }; }
    var label = admin ? "\uD83D\uDCAC Chat with parents" + (unread() ? " (" + unread() + " new)" : "") : "\uD83D\uDCAC School messages" + (unread() ? " (" + unread() + " new)" : "");
    if (btn.textContent !== label) btn.textContent = label;
    var nn = unread();
    btn.style.borderColor = nn ? AZPC_COLOR : "";
    btn.style.background = nn ? AZPC_COLOR : "";
    btn.style.boxShadow = nn ? "0 0 14px " + AZPC_COLOR : "";
    if (card.nextElementSibling !== btn) card.parentNode.insertBefore(btn, card.nextSibling);
  }
  function load(cb) {
    client.from("az_parent_msgs").select("*").order("created_at", { ascending: false }).limit(60).then(function (r) {
      if (r && !r.error) msgs = r.data || [];
      place(); if (cb) cb();
    });
  }
  function refresh() {
    client.auth.getUser().then(function (r) {
      var u = r && r.data && r.data.user;
      if (!u || u.is_anonymous) { admin = false; msgs = []; place(); return; }
      client.rpc("az_is_admin").then(function (a) { admin = !!(a && a.data === true); load(); });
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
