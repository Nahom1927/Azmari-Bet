/* az-gate v1: startup PIN lock for testers (expiry day, ban, device limit). Admin manages it with the Tester access button. */
(function () {
  "use strict";
  var D = document, DEV = "az_gate_dev", CACHE = "az_gate_cache";
  var client = null, ov = null, msgEl = null, pin = null, go = null, lastOk = null, lastMsg = "", staffUntil = 0, adminBtn = null, isAdmin = false;

  function ls(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {}
    return null;
  }
  function readCache() { try { return JSON.parse(ls(CACHE) || "{}") || {}; } catch (e) { return {}; } }
  function hex(a) { return Array.prototype.map.call(a, function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }
  function device() {
    var t = ls(DEV);
    if (t && /^[0-9a-f]{32}$/.test(t)) return t;
    var a = new Uint8Array(16), i;
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a);
    else for (i = 0; i < 16; i++) a[i] = Math.floor(Math.random() * 256);
    t = hex(a); ls(DEV, t); return t;
  }
  function el(tag, cls, text) { var e = D.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function ymd(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function endOfDay(v) { var p = v.split("-"); return new Date(+p[0], +p[1] - 1, +p[2], 23, 59, 59).toISOString(); }
  function day(t) { try { return new Date(t).toLocaleDateString([], { dateStyle: "medium" }); } catch (e) { return ""; } }

  var st = D.createElement("style");
  st.textContent =
    "#azg{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;background:linear-gradient(165deg,#0b2a6b,#02081f);display:flex;align-items:center;justify-content:center;padding:18px;color:#fff;font:14px system-ui}" +
    "#azg .b{width:100%;max-width:340px;display:flex;flex-direction:column;gap:12px;text-align:center}" +
    "#azg .t{font-weight:700;font-size:20px}#azg .m{min-height:18px;color:#ffd1e3}" +
    "#azg input,#azga input,#azga select{width:100%;box-sizing:border-box;padding:11px;border-radius:10px;border:1px solid rgba(160,205,255,.3);background:rgba(2,8,31,.6);color:#fff;font-size:16px}" +
    "#azg input{text-align:center;letter-spacing:6px}" +
    "#azg button,#azga button{cursor:pointer;border:1px solid rgba(160,205,255,.35);border-radius:12px;background:rgba(255,255,255,.08);color:#fff;padding:10px 12px;font:600 14px system-ui;touch-action:manipulation}" +
    "#azg button.go,#azga button.go{background:linear-gradient(135deg,#0a66ff,#27c4ff);border-color:transparent}" +
    "#azg button.lk{background:transparent;border-color:transparent;text-decoration:underline;font-weight:500;opacity:.8}" +
    "#azga-btn{position:fixed;left:12px;bottom:20px;z-index:99998;padding:9px 13px;border-radius:999px;border:1px solid rgba(160,205,255,.4);background:rgba(11,42,107,.92);color:#fff;font:600 13px system-ui;cursor:pointer;touch-action:manipulation}" +
    "#azga{position:fixed;left:0;right:0;top:0;bottom:0;z-index:100001;background:rgba(0,5,20,.85);display:flex;align-items:center;justify-content:center;padding:14px;color:#fff}" +
    "#azga .b{width:100%;max-width:420px;max-height:100%;overflow:auto;background:linear-gradient(165deg,#0b2a6b,#061a45);border:1px solid rgba(160,205,255,.25);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:10px;font:14px system-ui;box-shadow:0 12px 40px rgba(0,0,0,.5)}" +
    "#azga .t{font-weight:700;font-size:16px}#azga .t2{font-weight:700;margin-top:6px}" +
    "#azga .row,#azga .card{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.08)}" +
    "#azga .card{flex-direction:column;align-items:stretch}" +
    "#azga .acts{display:flex;gap:6px;flex-wrap:wrap}#azga .acts button{padding:6px 10px;font-size:13px}" +
    "#azga .bad{color:#ff9db8;font-weight:700}#azga .good{color:#8dffb4}";
  (D.head || D.documentElement).appendChild(st);

  /* ---------- lock screen ---------- */
  function build() {
    if (ov) return;
    ov = el("div"); ov.id = "azg";
    var b = el("div", "b");
    b.appendChild(el("div", "t", "\uD83D\uDD10 Tester access"));
    b.appendChild(el("div", "", "Enter the PIN you received from the school."));
    pin = el("input"); pin.type = "password"; pin.inputMode = "numeric"; pin.maxLength = 8; pin.placeholder = "PIN"; pin.autocomplete = "off";
    msgEl = el("div", "m"); go = el("button", "go", "Enter"); go.type = "button";
    var sf = el("button", "lk", "Staff login"); sf.type = "button";
    [pin, msgEl, go, sf].forEach(function (x) { b.appendChild(x); });
    ov.appendChild(b); D.documentElement.appendChild(ov);
    go.onclick = submit;
    pin.onkeydown = function (e) { if (e.key === "Enter") submit(); };
    sf.onclick = function () { staffUntil = Date.now() + 180000; ov.style.display = "none"; };
  }
  function visible() { return !!ov && ov.style.display !== "none"; }
  function show(msg) { build(); ov.style.display = "flex"; if (msg) msgEl.textContent = msg; }
  function hide() { if (ov) ov.style.display = "none"; }
  function submit() {
    var v = pin.value.replace(/\D/g, "");
    if (!/^\d{6,8}$/.test(v)) { msgEl.textContent = "Enter the 6 to 8 digit PIN."; return; }
    go.disabled = true; msgEl.textContent = "Checking...";
    check(v, true);
  }
  function reasonText(d) {
    switch (d.reason) {
      case "need_code": return "Enter your tester PIN.";
      case "wrong": return "Wrong PIN.";
      case "locked": return "Too many wrong tries. Wait 5 minutes.";
      case "busy": return "Server busy. Try again in a minute.";
      case "banned": return "This access has been blocked. Contact the school.";
      case "expired": return "This tester access expired on " + day(d.expires_at) + ". Ask the admin for a new one.";
      case "devices": return "This PIN is already used on the maximum number of devices.";
      default: return "Access denied.";
    }
  }
  function apply(ok, msg, loud) {
    lastOk = ok;
    if (!ok) lastMsg = msg;
    if (go) go.disabled = false;
    if (ok) { hide(); if (pin) pin.value = ""; return; }
    if (loud) { if (pin) pin.value = ""; show(msg); return; }
    if (!visible() && Date.now() >= staffUntil) show(msg);
  }
  function fromError(e, loud) {
    var m = String((e && e.message) || ""), code = e && e.code, c = readCache();
    if (code === "PGRST202" || /could not find the function|schema cache/i.test(m)) { apply(true); return; }
    if (c.en === false || (c.ok && c.exp && Date.parse(c.exp) > Date.now())) { apply(true); return; }
    apply(false, "Cannot check access. Check your internet and try again.", loud);
  }
  function check(code, loud) {
    if (!client) return;
    var a = { p_device: device() };
    if (code) a.p_code = code;
    client.rpc("az_gate_status", a).then(function (r) {
      if (r.error) { fromError(r.error, loud); return; }
      var d = r.data || {};
      ls(CACHE, JSON.stringify({ en: !!d.enabled, ok: !!d.ok, exp: d.expires_at || null }));
      if (!d.enabled || d.ok) { apply(true); return; }
      apply(false, reasonText(d), loud);
    }, function (e) { fromError(e, loud); });
  }

  /* ---------- admin ---------- */
  function adminView() {
    var w = el("div"); w.id = "azga"; var b = el("div", "b"); w.appendChild(b);
    w.onclick = function (e) { if (e.target === w) w.remove(); };
    D.body.appendChild(w);
    b.appendChild(el("div", "t", "Tester access"));
    var enabled = false, testers = [], counts = {};
    var gate = el("div", "row"), gtxt = el("span"), gbtn = el("button", "", ""); gbtn.type = "button";
    gate.appendChild(gtxt); gate.appendChild(gbtn); b.appendChild(gate);
    var list = el("div"); list.style.cssText = "display:flex;flex-direction:column;gap:8px"; b.appendChild(list);
    b.appendChild(el("div", "t2", "New tester PIN"));
    var nm = el("input"); nm.placeholder = "Tester name"; nm.maxLength = 80;
    var cd = el("input"); cd.type = "tel"; cd.placeholder = "PIN, 6 to 8 digits"; cd.maxLength = 8;
    var gen = el("button", "", "Random PIN"); gen.type = "button";
    var exl = el("div", "", "Works until (last day):");
    var ex = el("input"); ex.type = "date"; ex.value = ymd(new Date(Date.now() + 7 * 864e5)); ex.min = ymd(new Date());
    var md = el("select"), i, o;
    for (i = 1; i <= 5; i++) { o = el("option", "", i + (i === 1 ? " device" : " devices")); o.value = i; md.appendChild(o); }
    md.value = "2";
    var info = el("div"), add = el("button", "go", "Add tester"), cl = el("button", "", "Close");
    add.type = "button"; cl.type = "button";
    [nm, cd, gen, exl, ex, md, info, add, cl].forEach(function (x) { b.appendChild(x); });
    cl.onclick = function () { w.remove(); };
    gen.onclick = function () {
      var a = new Uint32Array(1); crypto.getRandomValues(a);
      cd.value = ("00000000" + (a[0] % 100000000)).slice(-8);
    };
    function reload() {
      client.from("az_gate_settings").select("enabled").eq("id", 1).then(function (r) {
        if (r.data && r.data[0]) enabled = !!r.data[0].enabled;
        client.from("az_testers").select("*").order("created_at", { ascending: false }).then(function (t) {
          if (t.error) { info.textContent = "Could not load: " + t.error.message; return; }
          testers = t.data || [];
          client.from("az_gate_devices").select("tester_id").limit(1000).then(function (d) {
            counts = {};
            (d.data || []).forEach(function (x) { counts[x.tester_id] = (counts[x.tester_id] || 0) + 1; });
            draw();
          });
        });
      });
    }
    function draw() {
      gtxt.textContent = "Startup lock is " + (enabled ? "ON" : "OFF");
      gbtn.textContent = enabled ? "Turn off" : "Turn on";
      list.textContent = "";
      if (!testers.length) list.appendChild(el("div", "", "No tester PINs yet."));
      testers.forEach(function (t) {
        var expired = Date.parse(t.expires_at) <= Date.now();
        var card = el("div", "card");
        card.appendChild(el("b", "", t.label));
        var s = el("div", t.banned || expired ? "bad" : "good", t.banned ? "BANNED" : expired ? "Expired " + day(t.expires_at) : "Active until " + day(t.expires_at));
        card.appendChild(el("div", "", "PIN " + t.code));
        card.appendChild(s);
        card.appendChild(el("div", "", (counts[t.id] || 0) + " of " + t.max_devices + " devices used"));
        var acts = el("div", "acts");
        function upd(patch) {
          client.from("az_testers").update(patch).eq("id", t.id).then(function (r) {
            if (r.error) info.textContent = "Could not save: " + r.error.message; else reload();
          });
        }
        var bn = el("button", "", t.banned ? "Unban" : "Ban"); bn.type = "button";
        bn.onclick = function () {
          if (!t.banned && !window.confirm("Ban " + t.label + "? Every device using this PIN is blocked.")) return;
          upd({ banned: !t.banned });
        };
        var p7 = el("button", "", "+7 days"); p7.type = "button";
        p7.onclick = function () { upd({ expires_at: new Date(Math.max(Date.parse(t.expires_at), Date.now()) + 7 * 864e5).toISOString() }); };
        var dl = el("button", "", "Delete"); dl.type = "button";
        dl.onclick = function () {
          if (!window.confirm("Delete " + t.label + "?")) return;
          client.from("az_testers").delete().eq("id", t.id).then(function (r) { if (r.error) info.textContent = "Could not delete: " + r.error.message; else reload(); });
        };
        acts.appendChild(bn); acts.appendChild(p7); acts.appendChild(dl); card.appendChild(acts);
        list.appendChild(card);
      });
    }
    gbtn.onclick = function () {
      if (!enabled && !window.confirm("Turn the lock ON? Everyone who is not staff will need a tester PIN.")) return;
      client.from("az_gate_settings").update({ enabled: !enabled }).eq("id", 1).then(function (r) {
        if (r.error) info.textContent = "Could not save: " + r.error.message; else reload();
      });
    };
    add.onclick = function () {
      var label = nm.value.trim(), code = cd.value.replace(/\D/g, "");
      if (!label) { info.textContent = "Write the tester's name."; return; }
      if (!/^\d{6,8}$/.test(code)) { info.textContent = "The PIN must be 6 to 8 digits."; return; }
      if (!ex.value) { info.textContent = "Choose the last day."; return; }
      var iso = endOfDay(ex.value);
      if (Date.parse(iso) <= Date.now()) { info.textContent = "The day must be today or later."; return; }
      add.disabled = true; info.textContent = "Saving...";
      client.from("az_testers").insert({ label: label, code: code, expires_at: iso, max_devices: +md.value }).then(function (r) {
        add.disabled = false;
        if (r.error) { info.textContent = /duplicate|unique/i.test(r.error.message) ? "That PIN is already used. Pick another." : "Could not add: " + r.error.message; return; }
        nm.value = ""; cd.value = ""; info.textContent = "Added. Send the PIN to the tester."; reload();
      });
    };
    reload();
  }
  function placeAdmin() {
    if (isAdmin) {
      if (!adminBtn) { adminBtn = el("button", "", "\uD83D\uDD10 Tester access"); adminBtn.id = "azga-btn"; adminBtn.type = "button"; adminBtn.onclick = adminView; }
      if (!adminBtn.parentNode && D.body) D.body.appendChild(adminBtn);
    } else if (adminBtn && adminBtn.parentNode) adminBtn.parentNode.removeChild(adminBtn);
  }
  function refreshAdmin() {
    client.auth.getUser().then(function (r) {
      var u = r && r.data && r.data.user;
      if (!u || u.is_anonymous) { isAdmin = false; placeAdmin(); return; }
      client.rpc("az_is_admin").then(function (a) { isAdmin = !!(a && a.data === true); placeAdmin(); }, function () { isAdmin = false; placeAdmin(); });
    });
  }

  /* ---------- start ---------- */
  if (readCache().en !== false) { build(); msgEl.textContent = "Checking access..."; }
  var tries = 0, tick = 0, wait = setInterval(function () {
    if (!window.azSupabase) {
      if (++tries > 100) { clearInterval(wait); if (lastOk === null) apply(true); }
      return;
    }
    clearInterval(wait);
    client = window.azSupabase;
    check(null, true); refreshAdmin();
    if (client.auth && client.auth.onAuthStateChange) client.auth.onAuthStateChange(function () { setTimeout(function () { check(null, true); refreshAdmin(); }, 0); });
    setInterval(function () { tick++; if (lastOk === false || tick % 4 === 0) check(null, false); }, 30000);
    D.addEventListener("visibilitychange", function () { if (!D.hidden) check(null, false); });
  }, 300);
  setInterval(function () {
    var c = readCache();
    if (lastOk && c.ok && c.exp && Date.parse(c.exp) <= Date.now()) { apply(false, "Your tester access has expired.", true); return; }
    if (lastOk === false && !visible() && Date.now() >= staffUntil) show(lastMsg);
  }, 5000);
})();
