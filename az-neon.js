(function () {
  "use strict";
  var D = document;
  function svg(p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + p + "</svg>"; }
  var P = {
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.3A8 8 0 1 1 21 12z"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16M9 15l2 2 4-4"/>',
    group: '<circle cx="12" cy="8" r="3"/><path d="M6 20v-1a6 6 0 0 1 12 0v1"/><circle cx="5" cy="10" r="2"/><circle cx="19" cy="10" r="2"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'
  };
  function pick(s) { return s.indexOf("\uD83D\uDCAC") >= 0 ? "chat" : s.indexOf("\uD83C\uDF9F") >= 0 ? "cal" : s.indexOf("\uD83D\uDC65") >= 0 ? "group" : s.indexOf("\uD83C\uDFA4") >= 0 ? "mic" : ""; }
  function run() {
    try {
      var bs = D.querySelectorAll(".evx-tabs button,.bnd-tabs button"), i;
      for (i = 0; i < bs.length; i++) {
        var b = bs[i];
        if (b.getAttribute("data-neon")) continue;
        var m = /^([^\p{L}\p{N}\s]+)\s*([\s\S]+)$/u.exec(b.textContent);
        if (!m) continue;
        var k = pick(m[1]); if (!k) continue;
        var sp = D.createElement("span"); sp.textContent = m[2];
        b.textContent = ""; b.innerHTML = svg(P[k]); b.appendChild(sp); b.setAttribute("data-neon", "1");
      }
      var bars = D.querySelectorAll(".evx-tabs,.bnd-tabs");
      for (i = 0; i < bars.length; i++) {
        var bar = bars[i], par = bar.parentNode; if (!par) continue;
        var link = par.querySelector('a.evx-ib[href^="tel:"],a.bnd-ib[href^="tel:"]');
        var pill = par.querySelector(".az-callnow");
        if (!link) { if (pill) pill.remove(); continue; }
        if (!pill) {
          pill = D.createElement("a"); pill.className = "az-callnow";
          pill.innerHTML = svg(P.phone) + "<span>Call Now</span>";
          par.insertBefore(pill, bar.nextSibling);
        }
        if (pill.getAttribute("href") !== link.getAttribute("href")) pill.setAttribute("href", link.getAttribute("href"));
      }
    } catch (e) {}
  }
  setInterval(run, 400); run();
})();

/* band/post card tabs + Call (v4) */
(function () {
  "use strict";
  var D = document;
  function svg(p) { return '<svg class="azn" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + p + "</svg>"; }
  var P = {
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.3A8 8 0 1 1 21 12z"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16M9 15l2 2 4-4"/>',
    group: '<circle cx="12" cy="8" r="3"/><path d="M6 20v-1a6 6 0 0 1 12 0v1"/><circle cx="5" cy="10" r="2"/><circle cx="19" cy="10" r="2"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'
  };
  function kind(b) {
    var s = ((b.getAttribute("data-bnd") || "") + " " + (b.getAttribute("data-aze") || "") + " " + b.textContent).toLowerCase();
    return /chat/.test(s) ? "chat" : /book|reserv/.test(s) ? "cal" : /group/.test(s) ? "group" : "";
  }
  function tabs() {
    var bs = D.querySelectorAll(".azb-acts .bnd-row .aze-b.bnd-b"), i;
    for (i = 0; i < bs.length; i++) {
      var b = bs[i];
      if (b.querySelector("svg.azn")) continue;
      var k = kind(b); if (!k) continue;
      var w = D.createTreeWalker(b, NodeFilter.SHOW_TEXT, null), n, list = [];
      while ((n = w.nextNode())) list.push(n);
      list.forEach(function (t) { t.nodeValue = t.nodeValue.replace(/^[^\p{L}\p{N}]+/u, ""); });
      b.insertAdjacentHTML("afterbegin", svg(P[k]));
    }
  }
  function calls() {
    var as = D.querySelectorAll(".azb-acts>a[data-bcall],.azb-acts>a[data-bcall2]"), i;
    for (i = 0; i < as.length; i++) {
      var a = as[i];
      if (a.offsetParent === null || a.querySelector("svg.azn")) continue;
      var txt = a.textContent.replace(/^[^\p{L}\p{N}]+/u, "").trim();
      if (txt === "Call") txt = "Call Now";
      a.innerHTML = svg(P.phone) + "<span></span>";
      a.lastChild.textContent = txt;
    }
  }
  setInterval(function () { try { tabs(); calls(); } catch (e) {} }, 400);
})();

/* shared neon tabs for events and bands (v6) */
(function () {
  "use strict";
  var D = document;
  function svg(p) { return '<svg class="azn" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + p + "</svg>"; }
  var P = {
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.3A8 8 0 1 1 21 12z"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16M9 15l2 2 4-4"/>',
    group: '<circle cx="12" cy="8" r="3"/><path d="M6 20v-1a6 6 0 0 1 12 0v1"/><circle cx="5" cy="10" r="2"/><circle cx="19" cy="10" r="2"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'
  };
  function lab(el) { return el.textContent.replace(/[^\p{L}\p{N}]+/gu, " ").trim().toLowerCase(); }
  function kindOf(el) { var s = lab(el); return /^chat/.test(s) ? "chat" : /^(reserve|book)/.test(s) ? "cal" : /^group/.test(s) ? "group" : ""; }
  function dress(el, k, rename) {
    if (el.querySelector("svg.azn")) return;
    var w = D.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) {
      t.nodeValue = t.nodeValue.replace(/^[^\p{L}\p{N}]+/u, "");
      if (rename && t.nodeValue.trim() === "Call") t.nodeValue = "Call Now";
    });
    el.insertAdjacentHTML("afterbegin", svg(P[k]));
  }
  function run() {
    var els = D.querySelectorAll("button,a"), ps = [], i, p;
    for (i = 0; i < els.length; i++) { p = els[i].parentElement; if (p && ps.indexOf(p) < 0) ps.push(p); }
    ps.forEach(function (p) {
      var kids = [].filter.call(p.children, function (c) { return c.tagName === "BUTTON" || c.tagName === "A"; });
      if (kids.length !== 3 || kids.map(kindOf).join() !== "chat,cal,group") return;
      p.classList.add("azn-row");
      kids.forEach(function (b, j) { b.classList.add("azn-tab"); dress(b, ["chat", "cal", "group"][j], false); });
      for (var s = p.nextElementSibling; s; s = s.nextElementSibling) {
        if (s.offsetParent !== null && s.textContent.length < 30 && /^[^\p{L}]*call/iu.test(s.textContent.trim())) {
          s.classList.add("azn-call"); dress(s, "phone", true); break;
        }
      }
    });
  }
  setInterval(function () { try { run(); } catch (e) {} }, 400);
  var wait = 0;
  new MutationObserver(function () { if (wait) return; wait = 1; requestAnimationFrame(function () { wait = 0; try { run(); } catch (e) {} }); }).observe(D.documentElement, { childList: true, subtree: true });
})();
