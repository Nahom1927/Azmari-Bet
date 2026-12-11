/* az-golden-board v1: admin posts top students with photo; everyone sees the list in the Golden board card. */
(function () {
  "use strict";
  var D = document, BUCKET = "az-golden", client = null, isAdmin = false, rows = [], noteEl = null, holder = null, btn = null, drawn = "";
  var st = D.createElement("style");
  st.textContent =
    "#azgb-list{display:flex;flex-direction:column;gap:8px;margin-top:8px}" +
    "#azgb-list .g{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.08)}" +
    "#azgb-list img,#azgb-list .ph{width:44px;height:44px;border-radius:50%;object-fit:cover;flex:none;background:rgba(160,205,255,.2)}" +
    "#azgb-list .n{font-weight:700;font-size:14px}#azgb-list .s{font-size:12px;opacity:.8}#azgb-list .k{font-size:20px;width:26px;text-align:center;flex:none}" +
    "#azgb-btn{display:block;width:100%;margin-top:10px;padding:10px;border:1px solid rgba(160,205,255,.3);border-radius:12px;background:linear-gradient(135deg,#0a66ff,#27c4ff);color:#fff;font:600 14px system-ui;cursor:pointer;touch-action:manipulation}" +
    "#azgb{position:fixed;left:0;right:0;top:0;bottom:0;z-index:100000;background:rgba(0,5,20,.85);display:flex;align-items:center;justify-content:center;padding:14px;color:#fff}" +
    "#azgb .b{width:100%;max-width:400px;max-height:100%;overflow:auto;background:linear-gradient(165deg,#0b2a6b,#061a45);border:1px solid rgba(160,205,255,.25);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:10px;font:14px system-ui}" +
    "#azgb .t{font-weight:700;font-size:16px}" +
    "#azgb input,#azgb select{width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid rgba(160,205,255,.3);background:rgba(2,8,31,.6);color:#fff;font-size:16px}" +
    "#azgb button{cursor:pointer;border:1px solid rgba(160,205,255,.35);border-radius:12px;background:rgba(255,255,255,.08);color:#fff;padding:10px 12px;font:600 14px system-ui}" +
    "#azgb button.go{background:linear-gradient(135deg,#0a66ff,#27c4ff);border-color:transparent}" +
    "#azgb .row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 8px;border-radius:10px;background:rgba(255,255,255,.08)}";
  D.head.appendChild(st);

  function el(tag, cls, text) { var e = D.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function url(p) { return p ? client.storage.from(BUCKET).getPublicUrl(p).data.publicUrl : ""; }
  var MEDAL = ["", "\uD83E\uDD47", "\uD83E\uDD48", "\uD83E\uDD49"];

  function findNote() {
    var all = D.querySelectorAll("div,p,span"), i;
    for (i = 0; i < all.length; i++) {
      if (all[i].children.length === 0 && /No ranking yet/i.test(all[i].textContent) && !all[i].closest("#azgb")) return all[i];
    }
    return null;
  }
  function place() {
    if (!noteEl || !noteEl.isConnected) { noteEl = findNote(); holder = null; btn = null; drawn = ""; }
    if (!noteEl) return;
    if (!holder || !holder.isConnected) {
      holder = el("div"); holder.id = "azgb-list"; drawn = "";
      noteEl.parentNode.insertBefore(holder, noteEl.nextSibling);
    }
    noteEl.style.display = rows.length ? "none" : "";
    var key = JSON.stringify(rows.map(function (r) { return [r.id, r.rank, r.name, r.note, r.photo_path]; }));
    if (key !== drawn) {
      drawn = key; holder.textContent = "";
      rows.forEach(function (r, i) {
        var g = el("div", "g");
        g.appendChild(el("div", "k", MEDAL[i + 1] || String(i + 1)));
        if (r.photo_path) { var im = el("img"); im.src = url(r.photo_path); im.alt = r.name; im.loading = "lazy"; g.appendChild(im); }
        else g.appendChild(el("div", "ph"));
        var tx = el("div"); tx.appendChild(el("div", "n", r.name));
        if (r.note) tx.appendChild(el("div", "s", r.note));
        g.appendChild(tx); holder.appendChild(g);
      });
    }
    if (isAdmin) {
      if (!btn) { btn = el("button", "", "\uD83C\uDFC6 Post golden students"); btn.id = "azgb-btn"; btn.type = "button"; btn.onclick = adminView; }
      if (btn.previousElementSibling !== holder) holder.parentNode.insertBefore(btn, holder.nextSibling);
    } else if (btn && btn.parentNode) { btn.parentNode.removeChild(btn); }
  }
  function load(cb) {
    client.from("az_golden").select("*").order("rank", { ascending: true }).order("created_at", { ascending: true }).limit(20).then(function (r) {
      if (r && !r.error) rows = r.data || [];
      place(); if (cb) cb();
    });
  }
  function shrink(file, cb) {
    var img = new Image(), u = URL.createObjectURL(file);
    img.onload = function () {
      var side = Math.min(img.width, img.height), out = Math.min(400, side), c = D.createElement("canvas");
      c.width = c.height = out;
      c.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, out, out);
      c.toBlob(function (b) { URL.revokeObjectURL(u); cb(b); }, "image/jpeg", 0.82);
    };
    img.onerror = function () { URL.revokeObjectURL(u); cb(null); };
    img.src = u;
  }
  function rid() {
    var a = new Uint8Array(8); crypto.getRandomValues(a);
    return Array.prototype.map.call(a, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
  }
  function adminView() {
    var w = el("div"); w.id = "azgb"; var b = el("div", "b"); w.appendChild(b);
    w.onclick = function (e) { if (e.target === w) w.remove(); };
    D.body.appendChild(w);
    b.appendChild(el("div", "t", "Golden board"));
    var list = el("div"); list.style.cssText = "display:flex;flex-direction:column;gap:6px";
    var nm = el("input"); nm.placeholder = "Student name"; nm.maxLength = 80;
    var nt = el("input"); nt.placeholder = "Note, e.g. 100% attendance (optional)"; nt.maxLength = 120;
    var rk = el("select"), i, o;
    for (i = 1; i <= 10; i++) { o = el("option", "", "Rank " + i); o.value = i; rk.appendChild(o); }
    var ph = el("input"); ph.type = "file"; ph.accept = "image/*";
    var info = el("div"), add = el("button", "go", "Post student"), cl = el("button", "", "Close");
    add.type = "button"; cl.type = "button";
    [list, nm, nt, rk, ph, info, add, cl].forEach(function (x) { b.appendChild(x); });
    cl.onclick = function () { w.remove(); };
    function draw() {
      list.textContent = "";
      if (!rows.length) list.appendChild(el("div", "", "Nobody posted yet."));
      rows.forEach(function (r) {
        var row = el("div", "row"), x = el("button", "", "Delete"); x.type = "button";
        row.appendChild(el("span", "", r.rank + ". " + r.name)); row.appendChild(x); list.appendChild(row);
        x.onclick = function () {
          if (!window.confirm("Delete " + r.name + " from the Golden board?")) return;
          client.from("az_golden").delete().eq("id", r.id).then(function (d) {
            if (d.error) { info.textContent = "Could not delete: " + d.error.message; return; }
            if (r.photo_path) client.storage.from(BUCKET).remove([r.photo_path]);
            load(draw);
          });
        };
      });
    }
    function save(path) {
      client.from("az_golden").insert({ name: nm.value.trim(), note: nt.value.trim() || null, rank: +rk.value, photo_path: path }).then(function (r) {
        add.disabled = false;
        if (r.error) { info.textContent = "Could not post: " + r.error.message; if (path) client.storage.from(BUCKET).remove([path]); return; }
        nm.value = ""; nt.value = ""; ph.value = ""; info.textContent = "Posted."; load(draw);
      });
    }
    add.onclick = function () {
      if (!nm.value.trim()) { info.textContent = "Write the student's name."; return; }
      add.disabled = true; info.textContent = "Saving...";
      var f = ph.files && ph.files[0];
      if (!f) { save(null); return; }
      shrink(f, function (blob) {
        if (!blob) { add.disabled = false; info.textContent = "That photo could not be read."; return; }
        var path = rid() + ".jpg";
        client.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg" }).then(function (u) {
          if (u.error) { add.disabled = false; info.textContent = "Photo upload failed: " + u.error.message; return; }
          save(path);
        });
      });
    };
    draw();
  }
  function refreshRole() {
    client.auth.getUser().then(function (r) {
      var u = r && r.data && r.data.user;
      if (!u || u.is_anonymous) { isAdmin = false; place(); return; }
      client.rpc("az_is_admin").then(function (a) { isAdmin = !!(a && a.data === true); place(); }, function () { isAdmin = false; place(); });
    });
  }
  var tries = 0, wait = setInterval(function () {
    if (!window.azSupabase) { if (++tries > 100) clearInterval(wait); return; }
    clearInterval(wait);
    client = window.azSupabase;
    load(); refreshRole();
    if (client.auth && client.auth.onAuthStateChange) client.auth.onAuthStateChange(function () { setTimeout(refreshRole, 0); });
    setInterval(place, 900);
    setInterval(function () { if (!D.hidden) load(); }, 120000);
  }, 300);
})();
