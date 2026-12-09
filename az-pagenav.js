/* Back arrow and X on every page opened from More (and an X on More itself), Instagram style */
(function () {
  var MAIN = { home: 1, academy: 1, store: 1, events: 1, more: 1 };
  var cur = "home", prev = [], silent = false, q = 0;
  var st = document.createElement("style");
  st.textContent =
    ".azn-bar{position:relative;z-index:1;display:flex;justify-content:space-between;align-items:center;height:48px;margin:0 0 6px;padding:0;pointer-events:none;border-bottom:1px solid rgba(143,166,196,.2)}" +
    ".azn-b{pointer-events:auto;display:flex;align-items:center;justify-content:center;width:44px;height:44px;margin:0;padding:0;border:0;border-radius:50%;background:transparent;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .15s,transform .1s}" +
    ".azn-b svg{width:26px;height:26px;display:block;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}" +
    ".azn-b:active{background:rgba(143,166,196,.22);transform:scale(.92)}" +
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
      bar.innerHTML = '<button type="button" class="azn-b" data-azn="back" aria-label="Back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4.5L7.5 12 15 19.5"/></svg></button><button type="button" class="azn-b" data-azn="x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
      bar.querySelector('[data-azn="back"]').onclick = back;
      bar.querySelector('[data-azn="x"]').onclick = close;
      h.insertBefore(bar, h.firstChild);
    }
    bar.setAttribute("data-mode", MAIN[v] ? "more" : "sub");
  }
  new MutationObserver(function () { if (!q) q = requestAnimationFrame(ensure); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("load", ensure);
})();
