/* az-notify.js - unread counter circle + new message/booking notifier (reads evx_inbox / bnd_inbox) */
(function () {
  "use strict";
  var D = document, total = -1, rows = [], base = D.title.replace(/^\(\d+\)\s*/, ""), btn, badge, pan;
  function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function css() {
    var s = D.createElement("style");
    s.textContent =
      "#azn2-b{position:fixed;right:14px;bottom:calc(var(--azbar,52px) + env(safe-area-inset-bottom,0px) + 14px);z-index:2147481000;width:52px;height:52px;border-radius:50%;border:2px solid rgba(190,250,255,.9);background:linear-gradient(180deg,#00e5ff,#0a5fd0);color:#fff;display:none;align-items:center;justify-content:center;font-size:22px;cursor:pointer;box-shadow:0 0 16px rgba(0,220,255,.6),0 6px 16px rgba(0,0,0,.45);transition:transform .16s}" +
      "#azn2-b.on{display:flex}#azn2-b:active{transform:scale(.92)}" +
      "#azn2-n{position:absolute;top:-7px;right:-7px;min-width:22px;height:22px;box-sizing:border-box;padding:0 6px;border-radius:11px;background:#ed4956;color:#fff;border:2px solid #fff;font:800 12px/18px system-ui,sans-serif;text-align:center}" +
      "#azn2-p{position:fixed;right:14px;bottom:calc(var(--azbar,52px) + env(safe-area-inset-bottom,0px) + 76px);z-index:2147481001;width:min(320px,calc(100vw - 28px));max-height:50vh;overflow:auto;display:none;background:#071a2e;color:#fff;border:1px solid rgba(25,217,255,.6);border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.55)}" +
      "#azn2-p.on{display:block}#azn2-p h4{margin:0;padding:12px 14px;font:700 14px system-ui,sans-serif;border-bottom:1px solid rgba(25,217,255,.25)}" +
      "#azn2-p button{display:flex;width:100%;gap:10px;align-items:center;justify-content:space-between;text-align:left;background:none;border:0;border-bottom:1px solid rgba(255,255,255,.07);color:#fff;padding:11px 14px;font:600 13px system-ui,sans-serif;cursor:pointer}" +
      "#azn2-p button i{font-style:normal;background:#ed4956;border-radius:10px;min-width:20px;padding:1px 6px;text-align:center;font-size:12px}" +
      "#azn2-p button span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}" +
      "#azn2-t{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 12px);z-index:2147483000;background:#0a5fd0;color:#fff;border:1px solid #bafaff;border-radius:20px;padding:9px 16px;font:700 13px system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.5)}";
    D.head.appendChild(s);
  }
  function toast(m) {
    var o = D.getElementById("azn2-t"); if (o) o.remove();
    var t = el("div", "", m); t.id = "azn2-t"; D.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.remove(); }, 4500);
  }
  function openRow(r) {
    if (r.kind === "old") {
      var ob = r.go === "azn" ? D.querySelector(".azn-fab") : D.getElementById("azi-btn");
      pan.classList.remove("on");
      if (ob) ob.click(); else toast("Open the Inbox button to read these.");
      return;
    }
    var q = r.kind === "evx" ? 'button[data-aze="chat"]' : 'button[data-bnd="chat"]', bs = D.querySelectorAll(q), i, b, k, t = r.title.toLowerCase();
    if (r.group) { bs = D.querySelectorAll(r.kind === "evx" ? 'button[data-aze="group"]' : 'button[data-bnd="group"]'); try { localStorage.setItem("azn2-gseen", new Date().toISOString()); } catch (e) {} }
    for (i = 0; i < bs.length; i++) {
      b = bs[i]; k = (b.getAttribute("data-aze-t") || b.getAttribute("data-bnd-t") || "").trim().toLowerCase();
      if (k === t) { pan.classList.remove("on"); try { b.scrollIntoView({ block: "center" }); } catch (e) {} b.click(); return; }
    }
    toast("Open the " + (r.kind === "evx" ? "Events" : "Bands") + " page and tap Chat on \u201C" + r.title + "\u201D.");
  }
  function render() {
    pan.textContent = ""; pan.appendChild(el("h4", "", "New messages and bookings"));
    rows.forEach(function (r) {
      var b = el("button"); b.type = "button";
      b.appendChild(el("span", "", (r.title || r.peer || "Chat") + (r.last ? " \u2014 " + r.last : "")));
      b.appendChild(el("i", "", String(r.n)));
      b.onclick = function () { openRow(r); };
      pan.appendChild(b);
    });
  }
  function build() {
    css();
    btn = el("button", "", "\uD83D\uDCAC"); btn.id = "azn2-b"; btn.type = "button"; btn.setAttribute("aria-label", "New messages");
    badge = el("span", "", "0"); badge.id = "azn2-n"; btn.appendChild(badge);
    pan = el("div"); pan.id = "azn2-p";
    btn.onclick = function () { render(); pan.classList.toggle("on"); };
    D.body.appendChild(btn); D.body.appendChild(pan);
  }
  function show(t) {
    if (total >= 0 && t > total) { toast("New message or booking (" + t + ")"); try { if (navigator.vibrate) navigator.vibrate(120); } catch (e) {} }
    total = t;
    badge.textContent = t > 99 ? "99+" : String(t);
    btn.classList.toggle("on", t > 0);
    if (!t) pan.classList.remove("on");
    D.title = (t > 0 ? "(" + t + ") " : "") + base;
  }
  function sum(r, kind) {
    var a = r && !r.error && Array.isArray(r.data) ? r.data : [], out = [], i, x, n;
    for (i = 0; i < a.length; i++) {
      x = a[i] || {};
      n = (parseInt(x.unread, 10) || 0) + (x.role === "owner" ? (parseInt(x.pending, 10) || 0) : 0);
      if (n > 0) out.push({ kind: kind, title: String(x.title || x.peer || ""), peer: String(x.peer || ""), last: String(x.last || ""), n: n });
    }
    return out;
  }
  function old(a, c) {
    var out = [], n = 0, i, x;
    a = a && !a.error && Array.isArray(a.data) ? a.data : [];
    for (i = 0; i < a.length; i++) { x = a[i] || {}; if (!x.read_at) n++; }
    c = c && !c.error ? (parseInt(c.data, 10) || 0) : 0;
    if (n > 0) out.push({ kind: "old", go: "azb", title: "Booking requests (Inbox)", peer: "", last: "", n: n });
    if (c > 0) out.push({ kind: "old", go: "azn", title: "Older chats", peer: "", last: "", n: c });
    return out;
  }
  function since() {
    var v = null; try { v = localStorage.getItem("azn2-gseen"); if (!v) { v = new Date().toISOString(); localStorage.setItem("azn2-gseen", v); } } catch (e) {}
    return v || new Date(Date.now() - 86400000).toISOString();
  }
  function grp(r) {
    var a = r && !r.error && Array.isArray(r.data) ? r.data : [];
    return a.map(function (x) { return { kind: x.kind, group: true, title: String(x.title || ""), peer: "", last: "group chat", n: parseInt(x.n, 10) || 0 }; });
  }
  function get(fn, args) {
    var sb = window.azSupabase; if (!sb) return Promise.resolve(null);
    try { return Promise.resolve(sb.rpc(fn, args || {})).then(function (r) { return r; }, function () { return null; }); } catch (e) { return Promise.resolve(null); }
  }
  function poll() {
    Promise.all([get("evx_inbox"), get("bnd_inbox"), get("azb_inbox_list"), get("azn_owner_count"), get("az_group_unread", { p_since: since() })]).then(function (r) {
      if (!r[0] && !r[1]) return;
      rows = sum(r[0], "evx").concat(sum(r[1], "bnd"), old(r[2], r[3]), grp(r[4]));
      var t = 0, i; for (i = 0; i < rows.length; i++) t += rows[i].n;
      show(t);
    }).then(null, function () {});
  }
  function start() {
    build(); setTimeout(poll, 2500); setTimeout(poll, 7000);
    setInterval(function () { if (!D.hidden) poll(); }, 20000);
    D.addEventListener("visibilitychange", function () { if (!D.hidden) poll(); });
  }
  if (D.body) start(); else D.addEventListener("DOMContentLoaded", start);
})();
