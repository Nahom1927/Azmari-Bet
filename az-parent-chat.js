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
  function unread() { return msgs.filter(function (m) { return !m.read_at; }).length; }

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
        s.appendChild(el("span", "", (m.to_email || (m.to_phone ? "0" + m.to_phone : "")) + (m.student ? " \u00b7 " + m.student : "") + " \u00b7 " + when(m.created_at) + (m.read_at ? " \u00b7 read" : "")));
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
  function parentView() {
    var b = modal();
    b.appendChild(el("b", "", "School messages"));
    msgs.forEach(function (m) {
      var box = el("div", "m"), s = el("div", "s");
      s.appendChild(el("span", "", (m.student ? m.student + " \u00b7 " : "") + when(m.created_at)));
      box.appendChild(s); box.appendChild(el("div", "", m.body)); b.appendChild(box);
    });
    b.appendChild(closeBtn(b));
    if (unread()) client.rpc("az_parent_mark_read").then(function () { load(); });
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
    var label = admin ? "\uD83D\uDCAC Chat with parents" : "\uD83D\uDCAC School messages" + (unread() ? " (" + unread() + " new)" : "");
    if (btn.textContent !== label) btn.textContent = label;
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
