/* az-albums v4. New Albums under the welcome card. Anyone logged in can submit; only the admin approves. */
(function () {
  "use strict";
  var D = document, client = null, albums = [], admin = false, sec = null, moves = 0, uid = null;
  var BUCKET = "az-albums";
  var st = D.createElement("style");
  st.textContent =
    "#azal{margin:14px 0;padding:12px;border:1px solid rgba(160,205,255,.15);border-radius:14px;background:rgba(5,14,48,.85);color:#fff}" +
    "#azal .h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;font-weight:700;font-size:16px}" +
    "#azal button,#azal-f button{cursor:pointer;border:1px solid rgba(160,205,255,.15);border-radius:10px;background:#0b2a6b;color:#fff;padding:7px 12px;font:600 13px system-ui}" +
    "#azal button.plus{position:relative;width:26px;height:26px;padding:0;border:0;background:none;box-shadow:none;font-size:0}#azal button.plus::before,#azal button.plus::after{content:'';position:absolute;left:50%;top:50%;background:#27c4ff;border-radius:2px;box-shadow:0 0 3px rgba(39,196,255,.5)}#azal button.plus::before{width:12px;height:2px;margin:-1px 0 0 -6px}#azal button.plus::after{width:2px;height:12px;margin:-6px 0 0 -1px}" +
    "#azal button.ok{background:#0a66ff;margin-top:5px;padding:5px 10px}" +
    "#azal .row{display:flex;gap:10px;overflow-x:auto;padding-bottom:6px;-webkit-overflow-scrolling:touch}" +
    "#azal .al{flex:0 0 132px;position:relative;min-width:0}" +
    "#azal .sq{display:block;width:132px;height:132px;border-radius:12px;object-fit:cover;border:1px solid rgba(39,196,255,.7);cursor:pointer}" +
    "#azal .t,#azal .a,#azal .bd{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px;margin-top:5px}" +
    "#azal .a{opacity:.7;margin-top:1px;font-size:12px}" +
    "#azal .bd{color:#ffd666;font-size:12px;margin-top:2px}" +
    "#azal .x{position:absolute;top:5px;right:5px;padding:2px 8px;background:rgba(0,0,0,.75)}" +
    "#azal-f,#azal-v{position:fixed;left:0;right:0;top:0;bottom:0;z-index:100000;background:rgba(0,5,20,.9);display:flex;align-items:center;justify-content:center;padding:18px;color:#fff}" +
    "#azal-f form{width:100%;max-width:340px;max-height:100%;overflow:auto;background:#081640;border:1px solid rgba(160,205,255,.15);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:10px;font:14px system-ui}" +
    "#azal-f input,#azal-f select,#azal-f textarea{width:100%;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid rgba(160,205,255,.15);background:#02081f;color:#fff;font-size:16px}" +
    "#azal-v .c{width:100%;max-width:340px;max-height:100%;overflow:auto;text-align:center;font:14px system-ui}" +
    "#azal-v img{max-width:100%;max-height:55vh;border-radius:14px}" +
    "#azal-v p{white-space:pre-wrap;text-align:left;margin:10px 0}" +
    "#azal-v a{display:inline-block;margin:6px;padding:9px 18px;border:1px solid rgba(160,205,255,.15);border-radius:10px;background:#0b2a6b;color:#fff;text-decoration:none}";
  st.textContent += '/*azal-motion*/' +
    '#azal .sq{transition:transform .18s ease,box-shadow .18s ease;-webkit-tap-highlight-color:transparent;will-change:transform}' +
    '@media (hover:hover){#azal .sq:hover{transform:translateY(-3px) scale(1.04);box-shadow:0 6px 16px rgba(39,196,255,.45)}}' +
    '#azal .sq:active{transform:scale(.93);box-shadow:0 0 14px rgba(39,196,255,.8)}' +
    '#azal button.plus{transition:transform .15s ease;-webkit-tap-highlight-color:transparent}' +
    '#azal button.plus:active{transform:scale(.8)}' +
    '@media (prefers-reduced-motion:reduce){#azal .sq,#azal button.plus{transition:none}}';
  st.textContent += '/*azal-sense*/' +
    '#azal .al,#azal button{touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' +
    '#azal .sq.pr{transform:scale(.9);box-shadow:0 0 18px rgba(39,196,255,.95);transition-duration:.05s}' +
    '#azal .x{padding:7px 13px}#azal button.ok{padding:9px 14px}' +
    '#azal button.plus:active{transform:scale(.75)}';
  st.textContent += '/*azal-newtag*/#azal .nw{position:absolute;top:6px;left:6px;z-index:2;padding:2px 7px;border-radius:999px;background:linear-gradient(90deg,#00c6ff,#0a66ff);color:#fff;font:800 10px/1.2 system-ui;letter-spacing:.8px;box-shadow:0 0 8px rgba(0,198,255,.7);pointer-events:none}';
  st.textContent += '/*azal-glass*/#azal{border:1px solid rgba(160,205,255,.15)!important;background:rgba(12,28,66,.45)!important;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:inset 0 1px 0 rgba(255,255,255,.12)}#azal .sq{border-color:rgba(160,205,255,.15)!important}';
  st.textContent += '/*azn-fix*/#azal .nw{background:none!important;box-shadow:none!important;padding:0!important;border-radius:0!important;color:#5ee1ff!important;text-shadow:0 0 6px rgba(0,198,255,.9),0 1px 3px rgba(0,0,0,.9)}';
  D.head.appendChild(st);

  function el(tag, cls, text) {
    var e = D.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function kindName(a) { return a.kind === "single" ? "Single" : "Album"; }
  function view(a) {
    var v = el("div"); v.id = "azal-v";
    var c = el("div", "c"), i = el("img"); i.src = a.cover_url; c.appendChild(i);
    c.appendChild(el("h3", "", a.title));
    c.appendChild(el("div", "", [kindName(a), a.artist].filter(Boolean).join(" \u00b7 ")));
    if (a.info) c.appendChild(el("p", "", a.info));
    if (a.link && /^https:\/\//i.test(a.link)) {
      var l = el("a", "", "Open link"); l.href = a.link; l.target = "_blank"; l.rel = "noopener"; c.appendChild(l);
    }
    var close = el("a", "", "Close"); close.href = "#";
    close.onclick = function (e) { e.preventDefault(); v.remove(); };
    c.appendChild(close); v.appendChild(c);
    v.onclick = function (e) { if (e.target === v) v.remove(); };
    D.body.appendChild(v);
  }
  function render() {
    if (!sec) { sec = el("section"); sec.id = "azal"; }
    sec.textContent = "";
    var head = el("div", "h"); head.appendChild(el("span", "", "New Album / Single"));
    var add = el("button", "plus", "+"); add.type = "button"; add.title = "Post an album or single"; add.onclick = form;
    head.appendChild(add);
    sec.appendChild(head);
    var row = el("div", "row");
    albums.forEach(function (a) {
      var pending = a.status === "pending", mine = !!uid && a.user_id === uid;
      var box = el("div", "al");
      var img = el("img", "sq"); img.src = a.cover_url; img.alt = a.title; img.loading = "lazy";
      img.onclick = function () { if (navigator.vibrate) { try { navigator.vibrate(8); } catch (e) {} } view(a); };
      var on = function () { img.classList.add("pr"); }, off = function () { img.classList.remove("pr"); };
      img.addEventListener("pointerdown", on);
      ["pointerup", "pointerleave", "pointercancel"].forEach(function (n) { img.addEventListener(n, off); });
      box.appendChild(img);
      if (!pending && Date.now() - Date.parse(a.created_at) < 432e6) box.appendChild(el("div", "nw", "NEW"));
      box.appendChild(el("div", "t", a.title));
      box.appendChild(el("div", "a", [kindName(a), a.artist].filter(Boolean).join(" \u00b7 ")));
      if (pending) {
        box.appendChild(el("div", "bd", admin ? "Waiting for you" : "Waiting for approval"));
        if (admin) {
          var ok = el("button", "ok", "Approve"); ok.type = "button";
          ok.onclick = function () { approve(a); };
          box.appendChild(ok);
        }
      }
      if (admin || (mine && pending)) {
        var x = el("button", "x", "\u00d7"); x.type = "button"; x.title = pending && !admin ? "Cancel" : "Delete";
        x.onclick = function () { remove(a); };
        box.appendChild(x);
      }
      row.appendChild(box);
    });
    if (!albums.length) row.appendChild(el("div", "a", "No albums yet."));
    sec.appendChild(row);
    place();
  }
  function place() {
    if (!sec) return;
    var card = D.querySelector(".hero");
    while (card && card.parentElement && card.parentElement !== D.body && card.parentElement.children.length === 1) card = card.parentElement;
    if (!card || !card.parentElement) return;
    if (card.nextElementSibling !== sec && moves < 20) { moves++; card.parentElement.insertBefore(sec, card.nextElementSibling); }
    var want = card.offsetHeight > 0 ? "" : "none";
    if (sec.style.display !== want) sec.style.display = want;
  }
  function load() {
    client.from("az_albums").select("*").order("created_at", { ascending: false }).limit(40).then(function (r) {
      if (r && !r.error) { albums = r.data || []; render(); }
    });
  }
  function refresh() {
    client.auth.getUser().then(function (u) {
      uid = u && u.data && u.data.user ? u.data.user.id : null;
      client.rpc("az_is_admin").then(function (a) {
        admin = !!(a && a.data === true);
        load();
      });
    });
  }
  function approve(a) {
    client.from("az_albums").update({ status: "approved" }).eq("id", a.id).then(function (r) {
      if (r.error) return window.alert("Could not approve: " + r.error.message);
      load();
    });
  }
  function remove(a) {
    if (!window.confirm("Delete \"" + a.title + "\"?")) return;
    client.from("az_albums").delete().eq("id", a.id).then(function (r) {
      if (r.error) return window.alert("Could not delete: " + r.error.message);
      var name = String(a.cover_url).split("/" + BUCKET + "/")[1];
      if (name && admin) client.storage.from(BUCKET).remove([name]);
      load();
    });
  }
  /* centre-crop to a square and shrink, so uploads are small on weak internet */
  function square(file, done, fail) {
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var s = Math.min(img.width, img.height), out = Math.min(s, 1000), c = D.createElement("canvas"), x = c.getContext("2d");
      c.width = c.height = out;
      x.fillStyle = "#fff"; x.fillRect(0, 0, out, out);
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
      x.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, out, out);
      URL.revokeObjectURL(url);
      var q = 0.9;
      (function pack() {
        c.toBlob(function (blob) {
          if (!blob) return fail("Could not read the picture.");
          if (blob.size > 350000 && q > 0.72) { q -= 0.06; return pack(); }
          done(blob);
        }, "image/jpeg", q);
      })();
    };
    img.onerror = function () { URL.revokeObjectURL(url); fail("This picture format is not supported."); };
    img.src = url;
  }
  function field(f, label, type, required) {
    var l = el("label", "", label), i = el("input");
    i.type = type; i.required = required;
    l.appendChild(i); f.appendChild(l);
    return i;
  }
  function form() {
    client.auth.getUser().then(function (r) {
      var u = r && r.data && r.data.user;
      if (!u || u.is_anonymous) return window.alert("Please log in first, then tap + again.");
      uid = u.id;
      openForm();
    });
  }
  function openForm() {
    var wrap = el("div"); wrap.id = "azal-f";
    var f = el("form"); f.appendChild(el("b", "", "New album or single"));
    var kl = el("label", "", "Type"), kind = el("select");
    [["album", "Album"], ["single", "Single"]].forEach(function (k) { var o = el("option", "", k[1]); o.value = k[0]; kind.appendChild(o); });
    kl.appendChild(kind); f.appendChild(kl);
    var file = field(f, "Cover picture", "file", true); file.accept = "image/*";
    var title = field(f, "Name", "text", true); title.maxLength = 80;
    var artist = field(f, "Artist", "text", false); artist.maxLength = 80;
    var il = el("label", "", "Info (optional)"), info = el("textarea"); info.rows = 3; info.maxLength = 500;
    il.appendChild(info); f.appendChild(il);
    var link = field(f, "Link (optional, starts with https://)", "url", false);
    if (!admin) f.appendChild(el("div", "", "It will show to everyone after the admin approves it."));
    var msg = el("div"), save = el("button", "", "Post"), cancel = el("button", "", "Cancel");
    save.type = "submit"; cancel.type = "button"; cancel.onclick = function () { wrap.remove(); };
    f.appendChild(msg); f.appendChild(save); f.appendChild(cancel);
    function fail(t) { msg.textContent = t; save.disabled = false; }
    f.onsubmit = function (ev) {
      ev.preventDefault();
      var href = link.value.trim();
      if (href && !/^https:\/\//i.test(href)) return fail("The link must start with https://");
      if (!title.value.trim()) return fail("Write the name.");
      save.disabled = true; msg.textContent = "Uploading...";
      square(file.files[0], function (blob) {
        var name = Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ".jpg";
        client.storage.from(BUCKET).upload(name, blob, { contentType: "image/jpeg" }).then(function (up) {
          if (up.error) return fail("Upload failed: " + up.error.message);
          var cover = client.storage.from(BUCKET).getPublicUrl(name).data.publicUrl;
          client.from("az_albums").insert({
            kind: kind.value, info: info.value.trim() || null, title: title.value.trim(),
            artist: artist.value.trim() || null, cover_url: cover, link: href || null,
            status: admin ? "approved" : "pending"
          }).then(function (r) {
            if (r.error) return fail("Could not post: " + r.error.message);
            wrap.remove(); load();
            if (!admin) window.alert("Sent. It will show to everyone after the admin approves it.");
          });
        }, function () { fail("Upload failed. Check your internet and try again."); });
      }, fail);
    };
    wrap.appendChild(f); D.body.appendChild(wrap);
  }
  var tries = 0, wait = setInterval(function () {
    if (!window.azSupabase) { if (++tries > 100) clearInterval(wait); return; }
    clearInterval(wait);
    client = window.azSupabase;
    render(); refresh();
    if (client.auth && client.auth.onAuthStateChange) client.auth.onAuthStateChange(function () { setTimeout(refresh, 0); });
    setInterval(place, 1000);
    D.addEventListener("visibilitychange", function () { if (!D.hidden) refresh(); });
  }, 300);
})();
