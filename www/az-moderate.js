/* Admin approvals inside the app. Shown only to accounts in az_admins. */
(function () {
  "use strict";
  var D = document, client = null, btn = null, panel = null, tab = "pending";
  var st = D.createElement("style");
  st.textContent =
    "#azmo-b{position:fixed;right:12px;bottom:90px;z-index:99990;padding:11px 15px;border-radius:24px;border:1px solid rgba(160,205,255,.15);background:#0a3fb0;color:#fff;font:700 13px system-ui;box-shadow:0 0 16px rgba(39,196,255,.7);cursor:pointer}" +
    "#azmo{position:fixed;left:0;right:0;top:0;bottom:0;z-index:99999;overflow:auto;-webkit-overflow-scrolling:touch;background:#060b1a;color:#e6efff;padding:14px;font:14px system-ui}" +
    "#azmo .in{max-width:560px;margin:0 auto}" +
    "#azmo button{font:600 13px system-ui;padding:9px 14px;margin:6px 6px 0 0;border-radius:10px;border:1px solid rgba(160,205,255,.15);background:#0d1530;color:#fff;cursor:pointer}" +
    "#azmo button.on,#azmo button.ok{background:#0a66ff}#azmo button.no{background:#a8322a;border-color:#a8322a}" +
    "#azmo .c{border:1px solid rgba(160,205,255,.15);background:#0d1530;border-radius:12px;padding:12px;margin:10px 0;word-break:break-word}" +
    "#azmo .c img{max-width:100%;max-height:220px;border-radius:10px;margin:6px 6px 0 0}" +
    "#azmo .m{color:#9fb3e0;font-size:13px;margin-top:4px;white-space:pre-wrap}";
  D.head.appendChild(st);

  function el(tag, cls, text) {
    var e = D.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  /* find the pictures wherever the post keeps them */
  function pictures(v, out) {
    if (out.length >= 4 || !v) return out;
    if (typeof v === "string") {
      if (/^data:image\//i.test(v) || /^https:\/\/\S+\.(jpe?g|png|webp|gif)(\?\S*)?$/i.test(v)) out.push(v);
    } else if (typeof v === "object") {
      Object.keys(v).forEach(function (k) { pictures(v[k], out); });
    }
    return out;
  }
  function count() {
    client.rpc("az_mod_count").then(function (r) {
      if (btn && !r.error) btn.textContent = "Approvals (" + (r.data || 0) + ")";
    });
  }
  function check() {
    client.rpc("az_is_admin").then(function (r) {
      var admin = !!(r && r.data === true);
      if (admin && !btn) {
        btn = el("button", "", "Approvals"); btn.id = "azmo-b"; btn.type = "button"; btn.onclick = open;
        D.body.appendChild(btn);
      }
      if (!admin && btn) { btn.remove(); btn = null; if (panel) { panel.remove(); panel = null; } }
      if (admin) count();
    });
  }
  function open() {
    if (panel) panel.remove();
    panel = el("div"); panel.id = "azmo";
    D.body.appendChild(panel);
    show();
  }
  function action(box, label, cls, p, act, question) {
    var b = el("button", cls, label); b.type = "button";
    b.onclick = function () {
      if (!window.confirm(question)) return;
      b.disabled = true;
      client.rpc("az_mod_decide", { p_src: p.src, p_id: p.id, p_action: act }).then(function (r) {
        if (r.error) { b.disabled = false; return window.alert(r.error.message); }
        show(); count();
      });
    };
    box.appendChild(b);
  }
  function card(p) {
    var d = p.data || {}, c = el("div", "c");
    var title = d.title || d.band_name || d.name || d.desc || "(no title)";
    c.appendChild(el("b", "", String(title).slice(0, 120)));
    c.appendChild(el("div", "m", [p.kind, p.name, p.phone, d.loc, d.date].filter(Boolean).join(" \u00b7 ")));
    if (d.desc && d.desc !== title) c.appendChild(el("div", "m", String(d.desc).slice(0, 400)));
    var pay = [p.pay && "payment: " + p.pay, p.amount && p.amount + " birr", p.method, p.ref && "ref " + p.ref, p.paid].filter(Boolean).join(" \u00b7 ");
    if (pay) c.appendChild(el("div", "m", pay));
    pictures(d, []).forEach(function (u) { var i = el("img"); i.src = u; i.loading = "lazy"; c.appendChild(i); });
    c.appendChild(el("div"));
    var unpaid = p.src === "post" && p.pay !== "verified" && p.pay !== "not_required";
    var ask = unpaid ? "Did you really receive this payment?\n\n" + (pay || "No payment details") + "\n\nOK marks it paid and shows the post to everyone."
                     : "Show this post to everyone?";
    if (tab === "pending") {
      action(c, unpaid ? "Paid, approve" : "Approve", "ok", p, "approve", ask);
      action(c, "Reject", "no", p, "reject", "Reject this post?");
    } else if (tab === "approved") {
      action(c, "Remove", "no", p, "remove", "Remove this post from the app?");
    } else {
      action(c, "Restore", "ok", p, "approve", ask);
    }
    return c;
  }
  function show() {
    if (!panel) return;
    panel.textContent = "";
    var box = el("div", "in");
    var close = el("button", "", "\u2190 Close"); close.type = "button";
    close.onclick = function () { panel.remove(); panel = null; };
    box.appendChild(close);
    [["pending", "Pending"], ["approved", "Approved"], ["removed", "Removed"]].forEach(function (t) {
      var b = el("button", t[0] === tab ? "on" : "", t[1]); b.type = "button";
      b.onclick = function () { tab = t[0]; show(); };
      box.appendChild(b);
    });
    var list = el("div"); list.appendChild(el("div", "m", "Loading..."));
    box.appendChild(list); panel.appendChild(box);
    var asked = tab;
    client.rpc("az_mod_list", { p_status: asked }).then(function (r) {
      if (!list.isConnected || asked !== tab) return;
      list.textContent = "";
      if (r.error) return list.appendChild(el("div", "m", r.error.message));
      if (!r.data || !r.data.length) return list.appendChild(el("div", "m", "Nothing here."));
      r.data.forEach(function (p) { list.appendChild(card(p)); });
    });
  }
  var tries = 0, wait = setInterval(function () {
    if (!window.azSupabase) { if (++tries > 100) clearInterval(wait); return; }
    clearInterval(wait);
    client = window.azSupabase;
    check();
    if (client.auth && client.auth.onAuthStateChange) client.auth.onAuthStateChange(function () { setTimeout(check, 0); });
    setInterval(function () { if (btn && !D.hidden) count(); }, 60000);
  }, 300);
})();
