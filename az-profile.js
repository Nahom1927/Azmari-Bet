(function () {
  "use strict";
  var root = null, user = null, busy = false, orig = { n: "", ph: "" }, tt = null;
  var CSS = `
#azp{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(3,8,20,.78);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);overflow:auto}
#azp [hidden]{display:none!important}
#azp .c{position:relative;width:100%;max-width:410px;max-height:94vh;overflow:auto;box-sizing:border-box;padding:24px 20px 18px;border-radius:26px;background:linear-gradient(180deg,#10224a,#0a1631);border:1px solid #23407a;color:#eaf3ff;font:15px/1.4 -apple-system,system-ui,Segoe UI,Roboto,sans-serif;box-shadow:0 24px 70px rgba(0,0,0,.6)}
@media(max-width:520px){#azp{align-items:flex-end;padding:0}#azp .c{max-width:none;border-radius:26px 26px 0 0;max-height:92vh}}
#azp h2{margin:10px 0 2px;font-size:21px;color:#fff;text-align:center}
#azp .s{margin:0 0 8px;font-size:13px;color:#9db6df;text-align:center;word-break:break-all}
#azp .ph{position:relative;width:96px;height:96px;margin:4px auto 0;border-radius:50%;background:linear-gradient(135deg,#2ad0ff,#1a8cff);color:#04121f;font-size:40px;font-weight:800}
#azp .ph #p-av{display:flex;width:100%;height:100%;align-items:center;justify-content:center;border-radius:50%;overflow:hidden}
#azp .ph img{width:100%;height:100%;object-fit:cover;display:block}
#azp .cam{position:absolute;right:-4px;bottom:-4px;width:38px;height:38px;padding:0;border:3px solid #0a1631;border-radius:50%;background:#2ad0ff;font-size:16px;cursor:pointer}
#azp .ph.shot{animation:azps .6s ease-out}
@keyframes azps{0%{box-shadow:0 0 0 0 rgba(255,255,255,.95)}100%{box-shadow:0 0 0 30px rgba(255,255,255,0)}}
#azp .menu{display:flex;gap:8px;margin:14px 0 0}
#azp .menu button{flex:1;height:44px;border:1px solid rgba(160,205,255,.15);border-radius:14px;background:#0c1b3b;color:#fff;font-size:14px;font-weight:600;cursor:pointer}
#azp label{display:block;margin:12px 0 6px;font-size:12.5px;font-weight:600;color:#9db6df}
#azp input[type=text],#azp input[type=tel],#azp input[type=password]{width:100%;box-sizing:border-box;height:48px;padding:0 14px;border-radius:14px;border:1px solid rgba(160,205,255,.15);background:#0c1b3b;color:#fff;font-size:16px}
#azp input:focus{outline:0;border-color:#2ad0ff;box-shadow:0 0 0 3px rgba(42,208,255,.22)}
#azp .row{display:flex;gap:8px;align-items:center}
#azp .pre{flex:none;height:48px;display:flex;align-items:center;padding:0 12px;border-radius:14px;background:#16305f;font-size:14px;white-space:nowrap}
#azp .eye{flex:none;width:48px;height:48px;border:0;border-radius:14px;background:#16305f;font-size:16px;cursor:pointer;color:#fff}
#azp .btn{width:100%;height:50px;margin-top:12px;border:0;border-radius:25px;background:linear-gradient(90deg,#2ad0ff,#1a8cff);color:#04121f;font-size:16px;font-weight:800;cursor:pointer}
#azp .btn.alt{background:#0c1b3b;border:1px solid rgba(160,205,255,.15);color:#fff;font-weight:700}
#azp .btn:disabled{opacity:.4;cursor:not-allowed}
#azp .err{min-height:16px;margin-top:6px;font-size:13px;color:#ff7b86}
#azp details{margin-top:14px;padding:4px 0;border-top:1px solid #23407a}
#azp summary{padding:10px 0;font-weight:700;color:#7fd8ff;cursor:pointer}
#azp .hint{margin:6px 0 0;font-size:12px;color:#7f98c4}
#azp .x{position:absolute;top:12px;right:12px;width:36px;height:36px;border:0;border-radius:18px;background:#16305f;color:#fff;font-size:16px;cursor:pointer}
.azp-flash{position:fixed;inset:0;z-index:100001;background:#fff;pointer-events:none;animation:azpf .5s ease-out forwards}
@keyframes azpf{0%{opacity:0}12%{opacity:.95}100%{opacity:0}}
.azp-toast{position:fixed;top:max(14px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:100002;max-width:92vw;padding:12px 18px;border-radius:16px;background:#0c1b3b;border:1px solid #2ad0ff;color:#fff;font:600 14px/1.3 -apple-system,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.5)}
.azp-toast.ok{border-color:#3ddc97}.azp-toast.bad{border-color:#ff7b86}`;

  function sb() { return window.azSupabase || null; }
  function q(s) { return root ? root.querySelector(s) : null; }
  function val(id) { var e = q("#" + id); return e ? e.value : ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function phone9(raw) { var d = String(raw || "").replace(/\D/g, ""); if (d.indexOf("251") === 0 && d.length === 12) d = d.slice(3); if (d.charAt(0) === "0") d = d.slice(1); return d; }
  function fmt(d) { return d.replace(/(\d{3})(?=\d)/g, "$1 "); }
  function okPhone(d) { return /^[79]\d{8}$/.test(d); }
  function okPw(p) { return p.length >= 8 && /[A-Z]/.test(p) && /[a-z]/.test(p) && /\d/.test(p) && /[^A-Za-z0-9]/.test(p); }
  function meta(k) { return (user && user.user_metadata && user.user_metadata[k]) || ""; }
  function initial() { return ((meta("az_name") || meta("full_name") || (user && user.email) || "?").charAt(0) || "?").toUpperCase(); }
  function msg(e) {
    var m = String((e && e.message) || ""), l = m.toLowerCase();
    if (/bucket not found/.test(l)) return "Photo storage is not set up yet. Run the avatars SQL step.";
    if (/row-level|policy|unauthorized|not allowed/.test(l)) return "Photo upload is not allowed yet. Check the avatars policies.";
    if (/same password|different/.test(l)) return "Choose a password you have not used before.";
    if (/anonymous/.test(l)) return "Log in with an email account first.";
    if (/fetch|network|failed to/.test(l)) return "No connection. Check your internet and try again.";
    if (/rate|too many/.test(l)) return "Too many tries. Please wait a few minutes.";
    return m ? m.slice(0, 120) : "Something went wrong. Please try again.";
  }
  function toast(m, k) {
    var t = document.createElement("div"); t.className = "azp-toast " + (k || ""); t.setAttribute("role", "status"); t.textContent = m;
    if (tt) tt.remove(); tt = t; document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.remove(); }, k === "bad" ? 5500 : 2600);
  }
  function flash() {
    var ph = q("#p-ph-wrap"); if (ph) { ph.classList.remove("shot"); void ph.offsetWidth; ph.classList.add("shot"); }
    try { if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return; } catch (e) { }
    var f = document.createElement("div"); f.className = "azp-flash"; document.body.appendChild(f);
    setTimeout(function () { f.remove(); }, 600);
  }
  function paint(src) {
    var a = q("#p-av"); if (!a) return;
    a.innerHTML = src ? '<img src="' + esc(src) + '" alt="Profile photo" width="96" height="96">' : esc(initial());
  }
  function err(m) { var e = q("#p-err"); if (e) e.textContent = m || ""; }
  function refresh() {
    var b = q("#p-save"), n = val("p-n").trim(), d = phone9(val("p-ph"));
    if (b && !busy) b.disabled = !(n.length >= 2 && okPhone(d) && (n !== orig.n || d !== orig.ph));
    var p = q("#p-pw"); if (p && !busy) p.disabled = !okPw(val("p-p"));
  }

  function toJpeg(file) {
    return new Promise(function (res, rej) {
      if (file.size > 20 * 1024 * 1024) return rej(new Error("That photo is too large. Choose one under 20 MB."));
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        try {
          var s = Math.min(im.naturalWidth, im.naturalHeight), c = document.createElement("canvas"), x;
          c.width = c.height = 320; x = c.getContext("2d");
          x.fillStyle = "#fff"; x.fillRect(0, 0, 320, 320);
          x.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, 320, 320);
          URL.revokeObjectURL(u);
          c.toBlob(function (b) { b ? res(b) : rej(new Error("Could not read this photo.")); }, "image/jpeg", 0.82);
        } catch (e) { rej(e); }
      };
      im.onerror = function () { URL.revokeObjectURL(u); rej(new Error("This photo format is not supported. Try a JPG or PNG.")); };
      im.src = u;
    });
  }
  async function upload(file) {
    if (busy || !file) return;
    var c = sb(), prev = meta("az_avatar"), preview = null;
    if (!c || !user) return;
    busy = true;
    try {
      var blob = await toJpeg(file);
      preview = URL.createObjectURL(blob);
      paint(preview); flash(); toast("📸 Photo captured. Uploading…");
      var path = user.id + "/avatar.jpg", st = c.storage.from("avatars");
      var r = await st.upload(path, blob, { upsert: true, contentType: "image/jpeg", cacheControl: "3600" });
      if (r.error) throw r.error;
      var url = st.getPublicUrl(path).data.publicUrl + "?v=" + Date.now();
      var u = await c.auth.updateUser({ data: { az_avatar: url } });
      if (u.error) throw u.error;
      user = u.data.user || user; paint(url);
      toast("✅ Profile photo saved", "ok");
    } catch (e) {
      try { console.warn("azp upload", e); } catch (x) { }
      paint(prev); toast("⚠️ " + msg(e), "bad");
    }
    busy = false; refresh();
  }
  async function save() {
    var n = val("p-n").trim(), d = phone9(val("p-ph")), c = sb();
    if (busy || !c) return; busy = true; err("");
    var b = q("#p-save"); if (b) { b.textContent = "Saving…"; b.disabled = true; }
    try {
      var r = await c.auth.updateUser({ data: { az_name: n, full_name: n, az_phone: "0" + d } });
      if (r.error) throw r.error;
      user = r.data.user || user; orig = { n: n, ph: d };
      var h = q("#p-title"); if (h) h.textContent = n;
      toast("✅ Saved", "ok");
    } catch (e) { err(msg(e)); }
    busy = false; if (b) b.textContent = "Save changes"; refresh();
  }
  async function chpw() {
    var p = val("p-p"), c = sb(); if (busy || !c || !okPw(p)) return; busy = true; err("");
    var b = q("#p-pw"); if (b) { b.textContent = "Saving…"; b.disabled = true; }
    try {
      var r = await c.auth.updateUser({ password: p });
      if (r.error) throw r.error;
      var i = q("#p-p"); if (i) i.value = "";
      toast("✅ Password changed", "ok");
    } catch (e) { err(msg(e)); }
    busy = false; if (b) b.textContent = "Save new password"; refresh();
  }
  async function out() {
    try { await sb().auth.signOut(); } catch (e) { }
    close(); try { location.reload(); } catch (e) { }
  }

  function render() {
    var n = meta("az_name") || meta("full_name"), d = phone9(meta("az_phone")), a = meta("az_avatar");
    orig = { n: n, ph: d };
    root.innerHTML = '<div class="c" role="dialog" aria-modal="true"><button type="button" class="x" data-a="close" aria-label="Close">✕</button>'
      + '<div class="ph" id="p-ph"><span id="p-av"></span><button type="button" class="cam" data-a="pick" aria-label="Change profile photo">📷</button></div>'
      + '<h2 id="p-title">' + esc(n || "My account") + '</h2><p class="s">' + esc(user.email) + '</p>'
      + '<div class="menu" id="p-menu" hidden><button type="button" data-a="take">📸 Take a photo</button><button type="button" data-a="gallery">🖼 Choose photo</button></div>'
      + '<input type="file" id="p-f1" accept="image/*" capture="user" hidden><input type="file" id="p-f2" accept="image/*" hidden>'
      + '<label for="p-n">Full name</label><input id="p-n" type="text" autocomplete="name" value="' + esc(n) + '">'
      + '<label for="p-ph">Phone</label><div class="row"><span class="pre">🇪🇹 +251</span><input id="p-ph" type="tel" inputmode="tel" autocomplete="tel-national" value="' + esc(fmt(d)) + '"></div>'
      + '<div class="err" id="p-err" role="alert"></div>'
      + '<button type="button" class="btn" id="p-save" data-a="save" disabled>Save changes</button>'
      + '<details><summary>Change password</summary><div class="row"><input id="p-p" type="password" autocomplete="new-password" placeholder="New password"><button type="button" class="eye" data-a="eye" aria-label="Show or hide password">👁</button></div>'
      + '<p class="hint">8+ characters with an uppercase letter, a lowercase letter, a number and a symbol.</p>'
      + '<button type="button" class="btn" id="p-pw" data-a="pw" disabled>Save new password</button></details>'
      + '<button type="button" class="btn alt" data-a="legacy">📍 Location &amp; more</button>'
      + '<button type="button" class="btn alt" data-a="out">Sign out</button></div>';
    var ph = root.querySelector("#p-ph"); if (ph) ph.id = "p-ph-wrap";
    paint(a);
  }

  function onClick(e) {
    var t = e.target.closest ? e.target.closest("[data-a]") : null;
    if (!t) { if (e.target === root) close(); return; }
    var a = t.getAttribute("data-a");
    if (a === "close") close();
    else if (a === "pick") { var m = q("#p-menu"); if (m) m.hidden = !m.hidden; }
    else if (a === "take") { var f1 = q("#p-f1"); if (f1) f1.click(); }
    else if (a === "gallery") { var f2 = q("#p-f2"); if (f2) f2.click(); }
    else if (a === "save") save();
    else if (a === "pw") chpw();
    else if (a === "out") out();
    else if (a === "eye") { var i = q("#p-p"); if (i) i.type = i.type === "password" ? "text" : "password"; }
    else if (a === "legacy") { close(); if (window.azAuth && window.azAuth.legacy) window.azAuth.legacy(); }
  }
  function onChange(e) {
    var t = e.target;
    if (t.id === "p-f1" || t.id === "p-f2") {
      var f = t.files && t.files[0]; t.value = "";
      var m = q("#p-menu"); if (m) m.hidden = true;
      upload(f);
    }
  }
  function onInput(e) {
    var t = e.target;
    if (t.id === "p-ph") t.value = fmt(phone9(t.value).slice(0, 9));
    refresh();
  }
  function onKey(e) { if (e.key === "Escape") close(); }
  function build() {
    if (root && document.body.contains(root)) return;
    if (!document.getElementById("azp-css")) { var st = document.createElement("style"); st.id = "azp-css"; st.textContent = CSS; document.head.appendChild(st); }
    root = document.createElement("div"); root.id = "azp";
    root.addEventListener("click", onClick); root.addEventListener("change", onChange);
    root.addEventListener("input", onInput); root.addEventListener("keydown", onKey);
    document.body.appendChild(root);
  }
  function close() {
    busy = false;
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
  }
  function open() {
    var c = sb();
    if (!c) { if (window.azAuth && window.azAuth.legacy) window.azAuth.legacy(); return; }
    c.auth.getSession().then(function (r) {
      var u = r.data && r.data.session && r.data.session.user;
      if (!u || !u.email || u.is_anonymous) { if (window.azAuth) window.azAuth.open("login"); return; }
      user = u; build(); render(); refresh();
    }).catch(function () { });
  }
  window.azProfile = { open: open, close: close };
})();
