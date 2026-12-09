/* Azmari Bet: Like / Comment / Share bar for event and band cards */
(function () {
  "use strict";
  var D = document;
  /* ---- CONFIG: adjust if your cards use other classes ---- */
  var BAND_BTN = ".azn-chat,.azn-book";
  var EVENT_BTN = "[class*='evx'] button,button[class*='evx']";
  var CARD_UP = "[data-id],[data-band-id],[data-event-id],article,.card,li";

  function sb() {
    var c = [window.sb, window.supabaseClient, window._sb, window.db, window.supa];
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
    heart: "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z",
    chat: "M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z",
    share: "M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" width="20" height="20"><path d="' + IC[n] + '" fill="currentColor"/></svg>'; }

  var css = D.createElement("style");
  css.textContent =
    ".azs{display:flex;gap:8px;margin:10px 0 2px;padding:6px;border-radius:22px;border:1.5px solid #1d7dff;background:linear-gradient(180deg,#030a24,#071a44);box-shadow:0 0 12px rgba(30,125,255,.45)}" +
    ".azs button{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;height:38px;border:0;border-radius:18px;background:transparent;color:#dcebff;font-weight:700;font-size:13px;cursor:pointer;font-family:inherit}" +
    ".azs button:active{transform:scale(.95)}.azs button.on{color:#ff4d7d;text-shadow:0 0 10px rgba(255,77,125,.7)}.azs button.on svg{filter:drop-shadow(0 0 6px #ff4d7d)}" +
    ".azs-sh{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:flex-end}" +
    ".azs-pn{width:100%;max-height:78vh;display:flex;flex-direction:column;border-radius:22px 22px 0 0;background:#050d2b;border:1.5px solid #1d7dff;color:#eaf4ff;padding:14px;box-shadow:0 0 24px rgba(30,125,255,.6)}" +
    ".azs-hd{display:flex;justify-content:space-between;align-items:center;font-weight:800;margin-bottom:8px}.azs-hd button{border:0;background:none;color:#27e1ff;font-size:22px;cursor:pointer}" +
    ".azs-ls{flex:1;overflow-y:auto;min-height:90px}.azs-c{padding:9px 10px;border-radius:12px;background:#04122e;border:1px solid rgba(29,125,255,.4);margin-bottom:6px;font-size:14px}.azs-c small{display:block;color:#8fb0e0;font-size:11px}.azs-c i{float:right;color:#ff7a7a;font-style:normal;cursor:pointer}" +
    ".azs-f{display:flex;gap:8px;margin-top:8px}.azs-f input{flex:1;min-width:0;height:42px;border-radius:21px;border:1.5px solid #1d7dff;background:#04122e;color:#fff;padding:0 14px;font-size:14px;outline:0}.azs-f button{height:42px;padding:0 16px;border-radius:21px;border:0;background:linear-gradient(135deg,#27e1ff,#1e6bff);color:#fff;font-weight:800;cursor:pointer}.azs-e{color:#8fb0e0;text-align:center;padding:14px;font-size:13px}";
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
    var bs = D.querySelectorAll('.azs[data-k="' + k.replace(/"/g, "") + '"]');
    for (var i = 0; i < bs.length; i++) {
      var c = counts[k] || { likes: 0, comments: 0 };
      var l = bs[i].querySelector(".l"), m = bs[i].querySelector(".m");
      l.classList.toggle("on", !!mine[k]); l.querySelector("span").textContent = c.likes;
      m.querySelector("span").textContent = c.comments;
    }
  }
  function toast(t) { try { if (window.toast) return window.toast(t); } catch (e) { } alert(t); }

