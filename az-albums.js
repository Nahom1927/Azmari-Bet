/* az-albums v2. New Albums: square covers under the welcome card. Everyone sees them; only admins add or delete. */
(function () {
  "use strict";
  var D = document, client = null, albums = [], admin = false, sec = null, moves = 0;
  var BUCKET = "az-albums";
  var st = D.createElement("style");
  st.textContent =
    "#azal{margin:14px 0;padding:12px;border:1px solid #1d7dff;border-radius:14px;background:rgba(5,14,48,.85);color:#fff}" +
    "#azal .h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;font-weight:700;font-size:16px}" +
    "#azal button,#azal-f button{cursor:pointer;border:1px solid #27c4ff;border-radius:10px;background:#0b2a6b;color:#fff;padding:7px 12px;font:600 13px system-ui}" +
    "#azal .row{display:flex;gap:10px;overflow-x:auto;padding-bottom:6px;-webkit-overflow-scrolling:touch}" +
    "#azal .al{flex:0 0 132px;position:relative;min-width:0}" +
    "#azal .sq{display:block;width:132px;height:132px;border-radius:12px;object-fit:cover;border:1px solid rgba(39,196,255,.7);cursor:pointer}" +
    "#azal .t,#azal .a{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px;margin-top:5px}" +
    "#azal .a{opacity:.7;margin-top:1px;font-size:12px}" +
    "#azal button.plus{width:38px;height:38px;padding:0;border-radius:50%;font-size:24px;line-height:34px}#azal .x{position:absolute;top:5px;right:5px;padding:2px 8px;background:rgba(0,0,0,.75)}" +
    "#azal-f,#azal-v{position:fixed;left:0;right:0;top:0;bottom:0;z-index:100000;background:rgba(0,5,20,.9);display:flex;align-items:center;justify-content:center;padding:18px;color:#fff}" +
    "#azal-f form{width:100%;max-width:340px;max-height:100%;overflow:auto;background:#081640;border:1px solid #27c4ff;border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:10px;font:14px system-ui}" +
    "#azal-f input{width:100%;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid #1d7dff;background:#02081f;color:#fff;font-size:16px}" +
    "#azal-v .c{width:100%;max-width:340px;max-height:100%;overflow:auto;text-align:center;font:14px system-ui}" +
    "#azal-v img{max-width:100%;max-height:55vh;border-radius:14px}" +
    "#azal-v p{white-space:pre-wrap;text-align:left;margin:10px 0}" +
    "#azal-v a{display:inline-block;margin:6px;padding:9px 18px;border:1px solid #27c4ff;border-radius:10px;background:#0b2a6b;color:#fff;text-decoration:none}" +
    "#azal-f select,#azal-f textarea{width:100%;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid #1d7dff;background:#02081f;color:#fff;font-size:16px}";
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
    var head = el("div", "h"); head.appendChild(el("span", "", "New Albums"));
    if (admin) {
      var add = el("button", "plus", "+"); add.type = "button"; add.onclick = form;
      head.appendChild(add);
    }
    sec.appendChild(head);
    var row = el("div", "row");
    albums.forEach(function (a) {
      var box = el("div", "al");
      var img = el("img", "sq"); img.src = a.cover_url; img.alt = a.title; img.loading = "lazy";
      img.onclick = function () { view(a); };
      box.appendChild(img);
      box.appendChild(el("div", "t", a.title));
      box.appendChild(el("div", "a", [kindName(a), a.artist].filter(Boolean).join(" \u00b7 ")));
      if (admin) {
        var x = el("button", "x", "\u00d7"); x.type = "button"; x.title = "Delete album";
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
    var show = card.offsetHeight > 0 && (admin || albums.length > 0);
    var want = show ? "" : "none";
    if (sec.style.display !== want) sec.style.display = want;
  }
  function load() {
    client.from("az_albums").select("*").order("created_at", { ascending: false }).limit(30).then(function (r) {
      if (r && !r.error) { albums = r.data || []; render(); }
    });
  }
  function checkAdmin() {
    client.rpc("az_is_admin").then(function (r) {
      var now = !!(r && r.data === true);
      if (now !== admin) { admin = now; render(); }
    });
  }
  function remove(a) {
    if (!window.confirm("Delete the album \"" + a.title + "\"?")) return;
    client.from("az_albums").delete().eq("id", a.id).then(function (r) {
      if (r.error) return window.alert("Could not delete: " + r.error.message);
      var name = String(a.cover_url).split("/" + BUCKET + "/")[1];
      if (name) client.storage.from(BUCKET).remove([name]);
      load();
    });
  }
  /* centre-crop to a square and shrink, so uploads are small on weak internet */
  function square(file, done, fail) {
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var s = Math.min(img.width, img.height), out = Math.min(s, 800), c = D.createElement("canvas");
      c.width = c.height = out;
      c.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, out, out);
      URL.revokeObjectURL(url);
      c.toBlob(function (b) { if (b) done(b); else fail("Could not read the picture."); }, "image/jpeg", 0.85);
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
          client.from("az_albums").insert({ kind: kind.value, info: info.value.trim() || null, title: title.value.trim(), artist: artist.value.trim() || null, cover_url: cover, link: href || null }).then(function (r) {
            if (r.error) return fail("Could not post: " + r.error.message);
            wrap.remove(); load();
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
    render(); load(); checkAdmin();
    if (client.auth && client.auth.onAuthStateChange) client.auth.onAuthStateChange(function () { setTimeout(checkAdmin, 0); });
    setInterval(place, 1000);
    D.addEventListener("visibilitychange", function () { if (!D.hidden) { load(); checkAdmin(); } });
  }, 300);
})();
