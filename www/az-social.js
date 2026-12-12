/* Azmari Bet: Like / Comment / Share bar for event and band cards */
(function () {
  "use strict";
  var D = document;
  /* ---- CONFIG: adjust if your cards use other classes ---- */
  var BAND_BTN = ".azsoc-none";                       /* buttons that exist inside band cards */
  var EVENT_BTN = ".azsoc-none"; /* buttons inside event cards */
  var CARD_UP = "[data-id],[data-band-id],[data-event-id],article,.card,li"; /* how to find the card from a button */

  function sb() {
    var c = [window.azSupabase, window.sb, window.supabaseClient, window._sb, window.db, window.supa];
    for (var i = 0; i < c.length; i++) if (c[i] && c[i].from) return c[i];
    return null;
  }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function itemKey(card, type) {
    var id = card.getAttribute("data-band-id") || card.getAttribute("data-event-id") || card.getAttribute("data-id");
    if (!id) { var t = card.querySelector("h1,h2,h3,h4,b,strong"); id = hash((t ? t.textContent : card.textContent).trim().slice(0, 80)); }
    return type + ":" + id;
  }
  var IC = {
    heart: '<path d="M12 20.5C6 15.8 3 12.8 3 9.1 3 6.5 5 4.6 7.4 4.6c1.9 0 3.7 1.1 4.6 2.8.9-1.7 2.7-2.8 4.6-2.8C19 4.6 21 6.5 21 9.1c0 3.7-3 6.7-9 11.4z"/>',
    chat: '<path d="M12 3.5c4.7 0 8.5 3 8.5 6.9S16.7 17.3 12 17.3c-.9 0-1.7-.1-2.5-.3L5 19.5l1.1-3.6C4.5 14.7 3.5 12.7 3.5 10.4 3.5 6.5 7.3 3.5 12 3.5z"/><circle cx="8.6" cy="10.4" r=".9" fill="currentColor"/><circle cx="12" cy="10.4" r=".9" fill="currentColor"/><circle cx="15.4" cy="10.4" r=".9" fill="currentColor"/>',
    share: '<path d="M21 3L3 10.5l6.6 2.7L12.3 21 21 3z"/><path d="M9.6 13.2L21 3"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + IC[n] + '</svg>'; }
  function sp() { return '<span class="sp"><i></i><i></i><i></i></span>'; }

  var css = D.createElement("style");
  css.textContent =
    ".azsoc{display:flex;gap:10px;margin:16px 0 4px;padding:14px 0 6px}" +
    ".azsoc>button{position:relative;flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:7px;height:54px;padding:0 10px;border-radius:30px;font-family:inherit;font-weight:800;font-size:15px;color:#fff;cursor:pointer;border:1.5px solid rgba(110,230,255,.9);background:linear-gradient(180deg,#1b8cff 0,#0a5de0 55%,#0a46b8 100%);box-shadow:0 0 14px rgba(30,160,255,.9),0 6px 18px rgba(0,110,255,.55),inset 0 2px 5px rgba(255,255,255,.45),inset 0 -6px 12px rgba(0,40,140,.45);transition:transform .12s}" +
    ".azsoc>button svg{flex:none;color:#bff4ff;filter:drop-shadow(0 0 5px #27e1ff)}.azsoc>button em{font-style:normal;font-size:12px;min-width:18px;padding:2px 6px;border-radius:10px;background:rgba(2,18,60,.55);color:#bff4ff}.azsoc>button em:empty,.azsoc>button em.z{display:none}" +
    ".azsoc>button:active{transform:scale(.94)}" +
    ".azsoc>button.on{border-color:#ff9bc0;background:linear-gradient(180deg,#ff5d95 0,#e0185f 60%,#9d0f45 100%);box-shadow:0 0 16px rgba(255,70,130,.9),0 6px 18px rgba(255,40,110,.5),inset 0 2px 5px rgba(255,255,255,.45)}.azsoc>button.on svg{color:#fff;fill:#fff;filter:drop-shadow(0 0 6px #ff9bc0)}" +
    ".azsoc .sp{position:absolute;left:50%;top:-13px;width:46px;height:14px;margin-left:-23px;pointer-events:none;opacity:.55;transition:opacity .2s}.azsoc .sp i{position:absolute;bottom:0;left:50%;width:3px;height:10px;margin-left:-1.5px;border-radius:2px;background:#4fe6ff;box-shadow:0 0 6px #27e1ff}.azsoc .sp i:nth-child(1){transform:translateX(-17px) rotate(-38deg)}.azsoc .sp i:nth-child(3){transform:translateX(17px) rotate(38deg)}.azsoc .sp i:nth-child(2){height:12px}" +
    ".azsoc>button.pop .sp{animation:azsocpark .5s ease-out}@keyframes azsocpark{0%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:.55;transform:translateY(-5px) scale(1.35)}}" +
    ".azsoc-sh{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:flex-end}" +
    ".azsoc-pn{width:100%;max-height:78vh;display:flex;flex-direction:column;border-radius:22px 22px 0 0;background:#050d2b;border:1px solid rgba(160,205,255,.15);color:#eaf4ff;padding:14px;box-shadow:0 0 24px rgba(30,125,255,.6)}" +
    ".azsoc-hd{display:flex;justify-content:space-between;align-items:center;font-weight:800;margin-bottom:8px}.azsoc-hd button{border:0;background:none;color:#27e1ff;font-size:22px;cursor:pointer}" +
    ".azsoc-ls{flex:1;overflow-y:auto;min-height:90px}.azsoc-c{padding:9px 10px;border-radius:12px;background:#04122e;border:1px solid rgba(29,125,255,.4);margin-bottom:6px;font-size:14px}.azsoc-c small{display:block;color:#8fb0e0;font-size:11px}.azsoc-c i{float:right;color:#ff7a7a;font-style:normal;cursor:pointer}" +
    ".azsoc-f{display:flex;gap:8px;margin-top:8px}.azsoc-f input{flex:1;min-width:0;height:42px;border-radius:21px;border:1px solid rgba(160,205,255,.15);background:#04122e;color:#fff;padding:0 14px;font-size:14px;outline:0}.azsoc-f button{height:42px;padding:0 16px;border-radius:21px;border:0;background:linear-gradient(135deg,#27e1ff,#1e6bff);color:#fff;font-weight:800;cursor:pointer}.azsoc-e{color:#8fb0e0;text-align:center;padding:14px;font-size:13px}" +
    ".azsoc{margin:8px 0 0!important;padding:0!important}" +
    ".azsoc .sp{display:none!important}" +
    ".azsoc{min-height:0!important;height:auto!important}" +
    ".azsoc>button,.azsoc>button.on{box-shadow:none!important;text-shadow:none!important;background:linear-gradient(180deg,#1b7fe8 0,#0a55c8 60%,#0a44a0 100%)!important;border:1.5px solid rgba(110,230,255,.55)!important;color:#fff!important;font-size:15px!important;height:50px!important}" +
    ".azsoc>button.on{background:linear-gradient(180deg,#e0457f 0,#c01459 60%,#8a0e3f 100%)!important;border-color:rgba(255,155,192,.7)!important}" +
    ".azsoc>button svg,.azsoc>button.on svg{filter:none!important}" +
    ".azb-card .azb-acts:empty{display:none!important}" +
    ".azsoc{gap:6px!important;background:none!important;border:0!important;box-shadow:none!important;position:relative;z-index:2}" +
    ".azsoc>button{flex:1 1 0!important;min-width:0!important;padding:0 6px!important;gap:5px!important;font-size:14px!important;overflow:hidden!important;white-space:nowrap!important;justify-content:center!important}" +
    ".azsoc>button svg{width:20px!important;height:20px!important;flex:none!important}" +
    ".azsoc>button b{min-width:0;overflow:hidden;text-overflow:ellipsis;font-weight:800}" +
    ".azsoc>button em{position:static!important;flex:none!important;font-size:11px!important;min-width:16px;padding:1px 5px!important;margin:0!important}" +
    ".azsoc>button:not(.on){background:linear-gradient(180deg,#1b7fe8 0,#0a55c8 60%,#0a44a0 100%)!important}";
  D.head.appendChild(css);

  var counts = {}, mine = {}, uid = null, queue = {}, timer = 0;
  function local(k) { try { return JSON.parse(localStorage.getItem("azs_" + k) || "{}"); } catch (e) { return {}; } }
  function save(k, v) { try { localStorage.setItem("azs_" + k, JSON.stringify(v)); } catch (e) { } }

  function who() {
    var c = sb(); if (!c || !c.auth) return Promise.resolve(null);
    return c.auth.getUser().then(function (r) { uid = r && r.data && r.data.user ? r.data.user : null; return uid; }).catch(function () { return null; });
  }
  function flush() {
    timer = 0; var keys = Object.keys(queue); queue = {}; if (!keys.length) return;
    var c = sb();
    if (!c) { var lc = local("likes"); keys.forEach(function (k) { counts[k] = { likes: lc[k] ? 1 : 0, comments: (local("com")[k] || []).length }; mine[k] = !!lc[k]; paint(k); }); return; }
    who().then(function () {
      c.from("az_social_counts").select("*").in("item_key", keys).then(function (r) {
        keys.forEach(function (k) { counts[k] = { likes: 0, comments: 0 }; });
        ((r && r.data) || []).forEach(function (x) { counts[x.item_key] = { likes: +x.likes, comments: +x.comments }; });
        if (uid) c.from("az_likes").select("item_key").eq("user_id", uid.id).in("item_key", keys).then(function (m) {
          keys.forEach(function (k) { mine[k] = false; });
          ((m && m.data) || []).forEach(function (x) { mine[x.item_key] = true; });
          keys.forEach(paint);
        }); else keys.forEach(paint);
      });
    });
  }
  function want(k) { queue[k] = 1; if (!timer) timer = setTimeout(flush, 150); }
  function paint(k) {
    var bs = D.querySelectorAll('.azsoc[data-k="' + k.replace(/"/g, "") + '"]');
    for (var i = 0; i < bs.length; i++) {
      var c = counts[k] || { likes: 0, comments: 0 };
      var l = bs[i].querySelector(".l"), m = bs[i].querySelector(".m");
      l.classList.toggle("on", !!mine[k]); var le = l.querySelector("em"), me = m.querySelector("em");
      le.textContent = c.likes; le.classList.toggle("z", !c.likes);
      me.textContent = c.comments; me.classList.toggle("z", !c.comments);
    }
  }
  function toast(t) { try { if (window.toast) return window.toast(t); } catch (e) { } alert(t); }

  function like(k) {
    var c = sb(), had = !!mine[k], cur = counts[k] || { likes: 0, comments: 0 };
    if (!c) { var lc = local("likes"); if (had) delete lc[k]; else lc[k] = 1; save("likes", lc); mine[k] = !had; cur.likes = Math.max(0, cur.likes + (had ? -1 : 1)); counts[k] = cur; paint(k); return; }
    who().then(function (u) {
      if (!u) return toast("Please log in to like");
      mine[k] = !had; cur.likes = Math.max(0, cur.likes + (had ? -1 : 1)); counts[k] = cur; paint(k);
      var q = had ? c.from("az_likes").delete().eq("item_key", k).eq("user_id", u.id) : c.from("az_likes").insert({ item_key: k, user_id: u.id });
      q.then(function (r) { if (r && r.error) { mine[k] = had; cur.likes += had ? 1 : -1; paint(k); } });
    });
  }
  function share(k, card) {
    var t = card.querySelector("h1,h2,h3,h4,b,strong"), title = card.getAttribute("data-azsoc-title") || (t ? t.textContent.trim() : "Azmari Bet");
    var url = location.href.split("#")[0] + "#" + encodeURIComponent(k);
    if (navigator.share) navigator.share({ title: title, text: title + " · Azmari Bet", url: url }).catch(function () { });
    else { try { navigator.clipboard.writeText(url); toast("Link copied"); } catch (e) { toast(url); } }
  }
  function comments(k) {
    var c = sb(), sh = D.createElement("div"); sh.className = "azsoc-sh";
    sh.innerHTML = '<div class="azsoc-pn"><div class="azsoc-hd"><span>Comments</span><button type="button" aria-label="Close">×</button></div><div class="azsoc-ls"><div class="azsoc-e">Loading…</div></div><div class="azsoc-f"><input maxlength="500" placeholder="Write a comment…"><button type="button">Send</button></div></div>';
    D.body.appendChild(sh);
    var ls = sh.querySelector(".azsoc-ls"), inp = sh.querySelector("input");
    var mod = false, off = false;
    function paintOff() {
      var fm = sh.querySelector(".azsoc-f"), hd = sh.querySelector(".azsoc-hd"), nb = sh.querySelector(".azsoc-offmsg"), tb = sh.querySelector("[data-off]");
      if (fm) fm.style.display = off ? "none" : "";
      if (off && !nb && fm) { nb = D.createElement("div"); nb.className = "azsoc-e azsoc-offmsg"; nb.textContent = "Comments are turned off"; fm.parentNode.insertBefore(nb, fm); }
      if (!off && nb) nb.remove();
      if (mod && hd && !tb) { tb = D.createElement("span"); tb.setAttribute("data-off", "1"); tb.style.cssText = "font-size:12px;margin-left:auto;margin-right:10px;cursor:pointer;text-decoration:underline"; hd.insertBefore(tb, hd.lastElementChild); }
      if (tb) tb.textContent = off ? "Turn on" : "Turn off";
    }
    function loadOff() {
      if (!c) return;
      c.from("az_comment_settings").select("off").eq("item_key", k).then(function (r) { off = !!(r && r.data && r.data[0] && r.data[0].off); paintOff(); });
    }
    setTimeout(loadOff, 0);
    function draw(a) {
      ls.innerHTML = a.length ? a.map(function (x) { return '<div class="azsoc-c">' + (mod ? '<i data-h="' + x.id + '" data-v="' + (x.hidden ? 0 : 1) + '" style="float:right;margin-right:10px;cursor:pointer">' + (x.hidden ? "show" : "hide") + "</i>" : "") + (mod || (uid && x.user_id === uid.id) ? '<i data-d="' + x.id + '">delete</i>' : "") + (x.hidden ? '<small style="opacity:.6">(hidden) </small>' : "") + "<small>" + esc(x.name || "User") + "</small>" + esc(x.body) + "</div>"; }).join("") : '<div class="azsoc-e">No comments yet. Be the first.</div>';
      ls.scrollTop = ls.scrollHeight;
    }
    function load() {
      if (!c) return draw(local("com")[k] || []);
      who().then(function () { c.from("az_comments").select("*").eq("item_key", k).order("created_at").limit(200).then(function (r) { draw((r && r.data) || []); }); });
    }
    function bump(d) { var cur = counts[k] || { likes: 0, comments: 0 }; cur.comments = Math.max(0, cur.comments + d); counts[k] = cur; paint(k); }
    function send() {
      var v = inp.value.trim(); if (!v) return;
      if (!c) { var a = local("com"); (a[k] = a[k] || []).push({ id: Date.now(), name: "You", body: v }); save("com", a); inp.value = ""; bump(1); return load(); }
      who().then(function (u) {
        if (!u) return toast("Please log in to comment");
        var nm = (u.user_metadata && (u.user_metadata.full_name || u.user_metadata.name)) || (u.email || "").split("@")[0];
        c.from("az_comments").insert({ item_key: k, user_id: u.id, name: nm, body: v }).then(function (r) { if (r && r.error) return toast("Could not send"); inp.value = ""; bump(1); load(); });
      });
    }
    sh.addEventListener("click", function (e) {
      var ob = e.target.closest("[data-off]");
      if (ob && c) { c.rpc("az_comments_set_off", { p_key: k, p_off: !off }).then(function (r) { if (r && r.error) return toast("Could not change"); off = !off; paintOff(); }); return; }
      if (e.target === sh || e.target.closest(".azsoc-hd button")) return sh.remove();
      if (e.target.closest(".azsoc-f button")) return send();
      var hb = e.target.closest("[data-h]");
      if (hb && c) { c.rpc("az_comment_hide", { p_id: hb.getAttribute("data-h"), p_hide: hb.getAttribute("data-v") === "1" }).then(function (r) { if (r && r.error) toast("Could not change"); load(); }); return; }
      var d = e.target.closest("[data-d]");
      if (d && c) c.from("az_comments").delete().eq("id", d.getAttribute("data-d")).then(function () { bump(-1); load(); });
    });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") send(); });
    load();
    if (c) who().then(function () { c.rpc("az_can_moderate", { p_key: k }).then(function (r) { if (r && r.data === true) { mod = true; load(); paintOff(); } }); });
  }

  function addBar(card, type, anchor, key) {
    if (anchor ? (anchor.nextElementSibling && anchor.nextElementSibling.classList.contains("azsoc")) : card.querySelector(".azsoc")) return;
    var k = key || itemKey(card, type), bar = D.createElement("div");
    bar.className = "azsoc"; bar.setAttribute("data-k", k);
    bar.innerHTML = '<button type="button" class="l">' + sp() + ic("heart") + "<b>Like</b><em class=z>0</em></button>" +
      '<button type="button" class="m">' + sp() + ic("chat") + "<b>Comment</b><em class=z>0</em></button>" +
      '<button type="button" class="s">' + sp() + ic("share") + "<b>Share</b></button>";
    var lp = 0;
    bar.addEventListener("touchstart", function () { clearTimeout(lp); lp = setTimeout(function () { alert(diag(bar)); }, 1500); }, { passive: true });
    bar.addEventListener("touchend", function () { clearTimeout(lp); });
    bar.addEventListener("touchmove", function () { clearTimeout(lp); }, { passive: true });
    bar.addEventListener("click", function (e) {
      e.stopPropagation();
      var b = e.target.closest("button"); if (!b) return;
      b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
      if (b.classList.contains("l")) like(k); else if (b.classList.contains("m")) comments(k); else share(k, card);
    });
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor.nextSibling); else card.appendChild(bar); want(k); setTimeout(function () { tidy(bar); }, 300); setTimeout(function () { tidy(bar); }, 1500);
  }
  function diag(bar) {
    var t = "", e = bar, i, cs;
    for (i = 0; e && i < 7; i++, e = e.parentNode) { if (!e.tagName) break; cs = getComputedStyle(e); t += i + " " + e.tagName.toLowerCase() + "." + String(e.className).slice(0, 40) + " h=" + e.offsetHeight + " bg=" + cs.backgroundColor + " pb=" + cs.paddingBottom + " mh=" + cs.minHeight + "\n"; }
    t += "--after bar:\n"; for (e = bar.nextElementSibling, i = 0; e && i < 5; e = e.nextElementSibling, i++) t += e.tagName.toLowerCase() + "." + String(e.className).slice(0, 40) + " h=" + e.offsetHeight + "\n";
    return t;
  }
  function tidy(bar) {
    try {
      var n = bar.nextElementSibling;
      while (n) { var nx = n.nextElementSibling; if (!n.classList.contains("azsoc") && !(n.textContent || "").trim() && !n.querySelector("img,video,iframe,canvas,svg,button,input,a") && n.offsetHeight > 24) n.style.setProperty("display", "none", "important"); n = nx; }
      var p = bar.parentNode, c = bar.closest(".azb-card");
      [p, c].forEach(function (e) { if (e && e.querySelector(".azsoc")) { e.style.setProperty("min-height", "0", "important"); e.style.setProperty("height", "auto", "important"); e.style.setProperty("aspect-ratio", "auto", "important"); } });
    } catch (e) { }
  }
  function scan() {
    var ac = D.querySelectorAll(".azb-acts");
    for (var j = 0; j < ac.length; j++) { var a = ac[j]; if (a.closest(".azsoc-sh")) continue; var cd = a.closest(".azb-card") || a.parentNode, bb = a.querySelector("[data-bnd-id],[data-id]"), nm = cd.querySelector(".azb-name"), tg = cd.querySelector(".azb-tag"), tx = nm ? nm.textContent.trim() : "", ty = (/band/i.test(tg ? tg.textContent : "") || (bb && bb.hasAttribute("data-bnd-id"))) ? "band" : "event", id = bb ? (bb.getAttribute("data-bnd-id") || bb.getAttribute("data-id")) : ""; cd.setAttribute("data-azsoc-title", tx); addBar(cd, ty, a, ty + ":" + (id || hash(tx || cd.textContent.slice(0, 80)))); }
    var q = [[BAND_BTN, "band"], [EVENT_BTN, "event"]];
    q.forEach(function (p) {
      var bs; try { bs = D.querySelectorAll(p[0]); } catch (e) { return; }
      for (var i = 0; i < bs.length; i++) {
        if (bs[i].closest(".azsoc") || bs[i].closest(".azsoc-sh") || bs[i].closest("#azm")) continue;
        var card = bs[i].closest(CARD_UP); if (card) addBar(card, p[1]);
      }
    });
  }
  var raf = 0;
  new MutationObserver(function () { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; scan(); }); }).observe(D.documentElement, { childList: true, subtree: true });
  scan();
})();
