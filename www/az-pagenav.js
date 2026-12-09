/* Back arrow and X on every page opened from More (and an X on More itself) */
(function () {
  var MAIN = { home: 1, academy: 1, store: 1, events: 1, more: 1 };
  var cur = "home", prev = [], silent = false, q = 0;
  var st = document.createElement("style");
  st.textContent =
    ".azn-bar{position:sticky;top:0;z-index:60;display:flex;justify-content:space-between;align-items:center;padding:6px 2px 8px;pointer-events:none}" +
    ".azn-b{pointer-events:auto;width:42px;height:42px;border-radius:50%;border:1px solid rgba(25,217,255,.6);background:rgba(2,18,38,.78);color:#fff;font-size:20px;line-height:1;cursor:pointer;box-shadow:0 0 12px rgba(25,217,255,.28);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}" +
    ".azn-b:active{transform:scale(.94)}" +
    '.azn-bar[data-mode="more"] [data-azn="back"]{visibility:hidden}';
  document.head.appendChild(st);

  function curView() { try { if (typeof view === "string") return view; } catch (e) {} return cur; }
  document.addEventListener("click", function (e) {
    if (silent) return;
    var g = e.target.closest && e.target.closest("[data-go]");
    if (!g || g.closest(".azn-bar")) return;
    var v = g.getAttribute("data-go");
    if (v && v !== cur) { prev.push(cur); if (prev.length > 20) prev.shift(); cur = v; }
  }, true);

  function go(name) {
    var nav = document.getElementById("nav"); if (!nav) return;
    var b = nav.querySelector('[data-go="' + name + '"]'), tmp = null;
    if (!b) { tmp = document.createElement("button"); tmp.type = "button"; tmp.setAttribute("data-go", name); tmp.style.display = "none"; nav.appendChild(tmp); b = tmp; }
    silent = true;
    try { b.click(); } finally { silent = false; }
    if (tmp && tmp.parentNode) tmp.parentNode.removeChild(tmp);
    cur = name;
  }
  function back() {
    var t = prev.pop();
    while (t && t === curView()) t = prev.pop();
    go(t || "more");
  }
  function close() { prev = []; go("home"); }

  function host() {
    var nav = document.getElementById("nav"), ids = ["app", "main", "view", "page", "content"], i, e;
    for (i = 0; i < ids.length; i++) { e = document.getElementById(ids[i]); if (e && (!nav || !e.contains(nav)) && e !== document.body) return e; }
    e = document.querySelector("main"); if (e && (!nav || !e.contains(nav))) return e;
    e = nav && nav.previousElementSibling;
    while (e && /^(SCRIPT|STYLE|HEADER)$/.test(e.tagName)) e = e.previousElementSibling;
    return e || null;
  }
  function ensure() {
    q = 0;
    var v = curView(), want = !(v === "home" || v === "academy" || v === "store" || v === "events");
    var bars = document.querySelectorAll(".azn-bar"), i;
    if (!want) { for (i = 0; i < bars.length; i++) bars[i].parentNode.removeChild(bars[i]); return; }
    var h = host(); if (!h) return;
    var bar = h.firstElementChild && h.firstElementChild.classList.contains("azn-bar") ? h.firstElementChild : null;
    for (i = 0; i < bars.length; i++) if (bars[i] !== bar) bars[i].parentNode.removeChild(bars[i]);
    if (!bar) {
      bar = document.createElement("div"); bar.className = "azn-bar";
      bar.innerHTML = '<button type="button" class="azn-b" data-azn="back" aria-label="Back">\u2190</button><button type="button" class="azn-b" data-azn="x" aria-label="Close">\u2715</button>';
      bar.querySelector('[data-azn="back"]').onclick = back;
      bar.querySelector('[data-azn="x"]').onclick = close;
      h.insertBefore(bar, h.firstChild);
    }
    bar.setAttribute("data-mode", MAIN[v] ? "more" : "sub");
  }
  new MutationObserver(function () { if (!q) q = requestAnimationFrame(ensure); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("load", ensure);
})();
