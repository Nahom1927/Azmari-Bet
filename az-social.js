/* Azmari Bet: Like / Comment / Share bar for event and band cards */
(function () {
  "use strict";
  var D = document;
  /* ---- CONFIG: adjust if your cards use other classes ---- */
  var BAND_BTN = ".azn-chat,.azn-book";                       /* buttons that exist inside band cards */
  var EVENT_BTN = "[class*='evx'] button,button[class*='evx']"; /* buttons inside event cards */
  var CARD_UP = "[data-id],[data-band-id],[data-event-id],article,.card,li"; /* how to find the card from a button */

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
    heart: '<path d="M12 20.5C6 15.8 3 12.8 3 9.1 3 6.5 5 4.6 7.4 4.6c1.9 0 3.7 1.1 4.6 2.8.9-1.7 2.7-2.8 4.6-2.8C19 4.6 21 6.5 21 9.1c0 3.7-3 6.7-9 11.4z"/>',
    chat: '<path d="M12 3.5c4.7 0 8.5 3 8.5 6.9S16.7 17.3 12 17.3c-.9 0-1.7-.1-2.5-.3L5 19.5l1.1-3.6C4.5 14.7 3.5 12.7 3.5 10.4 3.5 6.5 7.3 3.5 12 3.5z"/><circle cx="8.6" cy="10.4" r=".9" fill="currentColor"/><circle cx="12" cy="10.4" r=".9" fill="currentColor"/><circle cx="15.4" cy="10.4" r=".9" fill="currentColor"/>',
    share: '<path d="M21 3L3 10.5l6.6 2.7L12.3 21 21 3z"/><path d="M9.6 13.2L21 3"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + IC[n] + '</svg>'; }
  function sp() { return '<span class="sp"><i></i><i></i><i></i></span>'; }

  var css = D.createElement("style");
  css.textContent =
    ".azs{display:flex;gap:10px;margin:16px 0 4px;padding:14px 0 6px}" +
    ".azs>button{position:relative;flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:7px;height:54px;padding:0 10px;border-radius:30px;font-family:inherit;font-weight:800;font-size:15px;color:#fff;cursor:pointer;border:1.5px solid rgba(110,230,255,.9);background:linear-gradient(180deg,#1b8cff 0,#0a5de0 55%,#0a46b8 100%);box-shadow:0 0 14px rgba(30,160,255,.9),0 6px 18px rgba(0,110,255,.55),inset 0 2px 5px rgba(255,255,255,.45),inset 0 -6px 12px rgba(0,40,140,.45);transition:transform .12s}" +
    ".azs>button svg{flex:none;color:#bff4ff;filter:drop-shadow(0 0 5px #27e1ff)}.azs>button em{font-style:normal;font-size:12px;min-width:18px;padding:2px 6px;border-radius:10px;background:rgba(2,18,60,.55);color:#bff4ff}.azs>button em:empty,.azs>button em.z{display:none}" +
    ".azs>button:active{transform:scale(.94)}" +
    ".azs>button.on{border-color:#ff9bc0;background:linear-gradient(180deg,#ff5d95 0,#e0185f 60%,#9d0f45 100%);box-shadow:0 0 16px rgba(255,70,130,.9),0 6px 18px rgba(255,40,110,.5),inset 0 2px 5px rgba(255,255,255,.45)}.azs>button.on svg{color:#fff;fill:#fff;filter:drop-shadow(0 0 6px #ff9bc0)}" +
    ".azs .sp{position:absolute;left:50%;top:-13px;width:46px;height:14px;margin-left:-23px;pointer-events:none;opacity:.55;transition:opacity .2s}.azs .sp i{position:absolute;bottom:0;left:50%;width:3px;height:10px;margin-left:-1.5px;border-radius:2px;background:#4fe6ff;box-shadow:0 0 6px #27e1ff}.azs .sp i:nth-child(1){transform:translateX(-17px) rotate(-38deg)}.azs .sp i:nth-child(3){transform:translateX(17px) rotate(38deg)}.azs .sp i:nth-child(2){height:12px}" +
    ".azs>button.pop .sp{animation:azspark .5s ease-out}@keyframes azspark{0%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:.55;transform:translateY(-5px) scale(1.35)}}" +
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
      l.classList.toggle("on", !!mine[k]); var le = l.querySelector("em"), me = m.querySelector("em");
      le.textContent = c.likes; le.classList.toggle("z", !c.likes);
      me.textContent = c.comments; me.classList.toggle("z", !c.comments);
    }
  }
  function toast(t) { try { if (window.toast) return window.toast(t); } catch (e) { } alert(t); }

