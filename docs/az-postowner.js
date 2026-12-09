/* My posts: owner can edit (no payment, same end date) or delete own paid posts */
(function () {
  if (window.__azpo) return; window.__azpo = 1;
  var KEY = "az_order_tokens";
  var FIELDS = {
    event: [["title", "Title"], ["desc", "Description", 1], ["loc", "Location"], ["con", "Contact"], ["date", "Date"]],
    band: [["city", "City"], ["genre", "Genre"], ["leader_name", "Leader name"]],
    seek: [["skill", "Skill"], ["desc", "Description", 1], ["loc", "Location"], ["con", "Contact"], ["avail", "Availability"], ["price", "Price"]],
    job: [["title", "Title"], ["desc", "Description", 1], ["loc", "Location"], ["con", "Contact"]]
  };
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function say(m) { if (typeof toast === "function") toast(m); else alert(m); }
  function toks() {
    try {
      var a = JSON.parse(localStorage.getItem(KEY) || "[]"), seen = {}, o = [];
      a.forEach(function (x) { if (x && /^[0-9a-f]{64}$/i.test(x.token || "") && !seen[x.token]) { seen[x.token] = 1; o.push(x.token); } });
      return o.slice(-50);
    } catch (e) { return []; }
  }
  var st = document.createElement("style");
  st.textContent =
    ".azpo{position:fixed;inset:0;z-index:9999;overflow:auto;background:#050d24;color:#e0efff;padding:0 16px 40px;padding-top:env(safe-area-inset-top,0px);font-family:inherit}" +
    ".azpo-bar{display:flex;justify-content:space-between;align-items:center;height:48px;border-bottom:1px solid rgba(143,166,196,.2);margin-bottom:10px}" +
    ".azpo-ic{display:flex;align-items:center;justify-content:center;width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:inherit;cursor:pointer}" +
    ".azpo-ic svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}" +
    ".azpo-ic:active{background:rgba(143,166,196,.22)}" +
    ".azpo h2{margin:6px 0 12px}.azpo-c{border:1px solid rgba(25,217,255,.28);border-radius:16px;padding:12px 14px;margin:10px 0;background:rgba(2,18,38,.55)}" +
    ".azpo-c b{display:block;font-size:16px}.azpo-m{font-size:13px;opacity:.75;margin:4px 0 8px}" +
    ".azpo-r{display:flex;gap:8px}.azpo-r button{flex:1;padding:10px;border-radius:12px;border:1px solid rgba(25,217,255,.5);background:transparent;color:#fff;font-weight:800;cursor:pointer}" +
    ".azpo-r button.d{border-color:rgba(255,77,94,.7);color:#ffb3bb}.azpo-r button:disabled{opacity:.35}" +
    ".azpo label{display:block;font-size:13px;opacity:.8;margin:12px 0 4px}.azpo input,.azpo textarea{width:100%;box-sizing:border-box;padding:11px;border-radius:12px;border:1px solid rgba(25,217,255,.35);background:rgba(2,18,38,.7);color:#fff;font:inherit}" +
    ".azpo-save{display:block;width:100%;margin-top:18px;padding:14px;border:0;border-radius:14px;background:linear-gradient(135deg,#19d9ff,#0a7bd8);color:#02101f;font-weight:900;font-size:16px;cursor:pointer}" +
    ".azpo-btn{display:block;width:100%;margin:8px 0 12px;padding:13px;border-radius:14px;border:1px solid rgba(25,217,255,.5);background:rgba(2,18,38,.55);color:inherit;font-weight:800;font-size:15px;cursor:pointer}";
  document.head.appendChild(st);

  var CH = '<svg viewBox="0 0 24 24"><path d="M15 4.5L7.5 12 15 19.5"/></svg>', X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ov = null, posts = [];
  function sb() { return window.azSupabase; }
  function shell(title, onBack) {
    ov.innerHTML = '<div class="azpo-bar"><button type="button" class="azpo-ic" data-a="back" aria-label="Back">' + CH + '</button><button type="button" class="azpo-ic" data-a="x" aria-label="Close">' + X + '</button></div><h2>' + esc(title) + '</h2><div data-a="body"></div>';
    ov.querySelector('[data-a="back"]').onclick = onBack;
    ov.querySelector('[data-a="x"]').onclick = closeAll;
    return ov.querySelector('[data-a="body"]');
  }
  function closeAll() { if (ov && ov.parentNode) ov.parentNode.removeChild(ov); ov = null; document.documentElement.style.overflow = ""; }
  function open() {
    if (ov) return;
    ov = document.createElement("div"); ov.className = "azpo"; document.body.appendChild(ov);
    document.documentElement.style.overflow = "hidden"; list();
  }
  function info(p) {
    var now = Date.now(), ex = p.expires_at ? Date.parse(p.expires_at) : 0;
    if (p.status === "pending") return { t: "Waiting for approval", edit: false };
    if (p.status === "rejected") return { t: "Rejected", edit: false };
    if (p.status === "approved" && ex && ex > now) { var d = Math.ceil((ex - now) / 864e5); return { t: "Active \u00B7 " + d + (d === 1 ? " day" : " days") + " left", edit: true }; }
    return { t: "Expired", edit: false };
  }
  function label(p) { var d = p.data || {}; return d.title || d.band_name || d.skill || String(d.desc || "").slice(0, 40) || "Post"; }
  function list() {
    var body = shell("My posts", closeAll);
    var tk = toks();
    if (!sb() || !sb().rpc) { body.textContent = "Not connected. Reload the app."; return; }
    if (!tk.length) { body.innerHTML = '<p style="opacity:.75">No posts found on this device. Posts made on another phone, or before you cleared your browser data, can\u2019t be edited here.</p>'; return; }
    body.textContent = "Loading\u2026";
    Promise.all(tk.map(function (t) {
      return Promise.resolve(sb().rpc("app_my_posts_by_token", { p_tokens: [t] })).then(function (r) { return (r && r.data || []).map(function (p) { p.__t = t; return p; }); }, function () { return []; });
    })).then(function (a) {
      var seen = {}; posts = [];
      a.forEach(function (g) { g.forEach(function (p) { if (!seen[p.id]) { seen[p.id] = 1; posts.push(p); } }); });
      posts.sort(function (x, y) { return Date.parse(y.created_at) - Date.parse(x.created_at); });
      if (!ov) return;
      if (!posts.length) { body.innerHTML = '<p style="opacity:.75">No posts found on this device.</p>'; return; }
      body.innerHTML = posts.map(function (p, i) {
        var f = info(p), canE = f.edit && FIELDS[p.kind];
        return '<div class="azpo-c"><b>' + esc(label(p)) + '</b><div class="azpo-m">' + esc(p.kind) + " \u00B7 " + esc(f.t) + '</div><div class="azpo-r"><button type="button" data-e="' + i + '"' + (canE ? "" : " disabled") + '>\u270E Edit</button><button type="button" class="d" data-d="' + i + '">\uD83D\uDDD1 Delete</button></div></div>';
      }).join("");
      body.onclick = function (e) {
        var b = e.target.closest("button"); if (!b || b.disabled) return;
        if (b.hasAttribute("data-e")) edit(posts[+b.getAttribute("data-e")]);
        else if (b.hasAttribute("data-d")) del(posts[+b.getAttribute("data-d")], b);
      };
    });
  }
  function edit(p) {
    var fs = (FIELDS[p.kind] || []).filter(function (f) { return typeof (p.data || {})[f[0]] !== "object"; });
    var body = shell("Edit post", list);
    body.innerHTML = '<p class="azpo-m">Saving does not cost anything and does not change your end date.</p>' + fs.map(function (f, i) {
      var v = (p.data || {})[f[0]]; v = v == null ? "" : v;
      return "<label>" + esc(f[1]) + "</label>" + (f[2] ? '<textarea rows="4" data-f="' + i + '">' + esc(v) + "</textarea>" : '<input data-f="' + i + '" value="' + esc(v) + '">');
    }).join("") + '<button type="button" class="azpo-save">Save changes</button>';
    var btn = body.querySelector(".azpo-save");
    btn.onclick = function () {
      var ch = {};
      fs.forEach(function (f, i) {
        var v = body.querySelector('[data-f="' + i + '"]').value.trim(), o = (p.data || {})[f[0]];
        ch[f[0]] = typeof o === "number" && v !== "" && !isNaN(Number(v)) ? Number(v) : v;
      });
      btn.disabled = true; btn.textContent = "Saving\u2026";
      Promise.resolve(sb().rpc("app_owner_edit_post", { p_id: p.id, p_token: p.__t, p_changes: ch })).then(function (r) {
        if (r && r.error) { btn.disabled = false; btn.textContent = "Save changes"; say("Not saved: " + r.error.message); return; }
        say("Post updated"); list();
      }, function () { btn.disabled = false; btn.textContent = "Save changes"; say("Not saved. Check your connection."); });
    };
  }
  function del(p, b) {
    if (!confirm("Delete this post? This cannot be undone.")) return;
    b.disabled = true;
    Promise.resolve(sb().rpc("app_owner_delete_post", { p_id: p.id, p_token: p.__t })).then(function (r) {
      if (r && r.error) { b.disabled = false; say("Not deleted: " + r.error.message); return; }
      say("Post deleted"); list();
    }, function () { b.disabled = false; say("Not deleted. Check your connection."); });
  }

  var mine = {}, mineAt = 0, loading = false, cq = 0;
  function loadMine(cb) {
    var tk = toks();
    if (!tk.length || !sb() || !sb().rpc) { mine = {}; mineAt = Date.now(); cb(); return; }
    if (loading) return; loading = true;
    Promise.all(tk.map(function (t) {
      return Promise.resolve(sb().rpc("app_my_posts_by_token", { p_tokens: [t] })).then(function (r) { return (r && r.data || []).map(function (p) { p.__t = t; return p; }); }, function () { return []; });
    })).then(function (a) {
      var m = {}; a.forEach(function (g) { g.forEach(function (p) { m[p.id] = p; }); });
      mine = m; mineAt = Date.now(); loading = false; cb();
    }, function () { loading = false; mineAt = Date.now(); });
  }
  function openEditor(p) {
    if (!ov) { ov = document.createElement("div"); ov.className = "azpo"; document.body.appendChild(ov); document.documentElement.style.overflow = "hidden"; }
    edit(p);
  }
  function decorate() {
    cq = 0;
    var cards = document.querySelectorAll(".azb-card[data-pid]"); if (!cards.length) return;
    if (Date.now() - mineAt > 60000) { loadMine(decorate); return; }
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i], id = c.getAttribute("data-pid"), p = mine[id];
      if (!p || p.status === "removed" || c.querySelector(".azpo-cb")) continue;
      var f = info(p), canE = f.edit && FIELDS[p.kind];
      var w = document.createElement("div"); w.className = "azpo-cb";
      w.style.cssText = "position:absolute;top:8px;right:8px;z-index:5;display:flex;gap:6px";
      var bs = "width:38px;height:38px;border-radius:50%;border:1px solid rgba(25,217,255,.6);background:rgba(2,18,38,.85);color:#fff;font-size:17px;cursor:pointer;padding:0";
      w.innerHTML = (canE ? '<button type="button" data-ce aria-label="Edit post" style="' + bs + '">\u270E</button>' : "") + '<button type="button" data-cd aria-label="Delete post" style="' + bs + ';border-color:rgba(255,77,94,.7)">\uD83D\uDDD1</button>';
      if (getComputedStyle(c).position === "static") c.style.position = "relative";
      (function (p, c, w) {
        w.addEventListener("click", function (e) {
          e.stopPropagation(); e.preventDefault();
          var b = e.target.closest("button"); if (!b) return;
          if (b.hasAttribute("data-ce")) openEditor(p);
          else if (b.hasAttribute("data-cd")) {
            if (!confirm("Delete this post? This cannot be undone.")) return;
            b.disabled = true;
            Promise.resolve(sb().rpc("app_owner_delete_post", { p_id: p.id, p_token: p.__t })).then(function (r) {
              if (r && r.error) { b.disabled = false; say("Not deleted: " + r.error.message); return; }
              p.status = "removed"; if (c.parentNode) c.parentNode.removeChild(c); say("Post deleted");
            }, function () { b.disabled = false; say("Not deleted. Check your connection."); });
          }
        }, true);
      })(p, c, w);
      c.appendChild(w);
    }
  }
  new MutationObserver(function () { if (!cq) cq = requestAnimationFrame(decorate); }).observe(document.documentElement, { childList: true, subtree: true });
  var q = 0;
  function inject() {
    q = 0;
    var hs = document.querySelectorAll("h2");
    for (var i = 0; i < hs.length; i++) {
      var h = hs[i];
      if (!/^more$/i.test(h.textContent.trim())) continue;
      var n = h.nextElementSibling;
      if (n && n.classList.contains("azpo-btn")) continue;
      var b = document.createElement("button"); b.type = "button"; b.className = "azpo-btn"; b.textContent = "\u270E My posts (edit or delete)";
      b.addEventListener("click", function (e) { e.stopPropagation(); open(); });
      h.parentNode.insertBefore(b, h.nextSibling);
    }
  }
  new MutationObserver(function () { if (!q) q = requestAnimationFrame(inject); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("load", inject);
})();
