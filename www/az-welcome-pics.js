/* Welcome card: looping collage with overlapping transitions, fades out after the last letter */
(function () {
  if (window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  if (!Element.prototype.animate) return;
  var SRC = ["img/welcome1.jpg?v=1", "img/welcome2.jpg?v=1", "img/welcome3.jpg?v=1"];
  var STEP = 1900, TRANS = 1100, MINLIFE = 4200, EASE = "cubic-bezier(.4,0,.2,1)";
  var KINDS = [
    [{ opacity: 0, transform: "scale(1.12)" }, { opacity: 1, transform: "scale(1)" }],
    [{ opacity: 0, transform: "translateX(14%)" }, { opacity: 1, transform: "translateX(0)" }],
    [{ opacity: 0, filter: "blur(10px)", transform: "scale(1.08)" }, { opacity: 1, filter: "blur(0px)", transform: "scale(1)" }],
    [{ opacity: 1, clipPath: "inset(0 100% 0 0)" }, { opacity: 1, clipPath: "inset(0 0 0 0)" }]
  ];
  var st = document.createElement("style");
  st.textContent =
    ".azw-pics{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden;border-radius:inherit;opacity:.55;transition:opacity .9s ease}" +
    ".azw-pics.off{opacity:0}" +
    ".azw-pics.ok::after{content:'';position:absolute;inset:0;z-index:99;background:linear-gradient(90deg,rgba(7,18,61,.55),rgba(7,18,61,.15))}" +
    ".azw-s{position:absolute;inset:0;opacity:0;will-change:transform,opacity}" +
    ".azw-s img{display:block;width:100%;height:100%;object-fit:cover;transform-origin:50% 50%}" +
    ".hero .notes{z-index:1!important}" +
    ".hero>.wrow,.hero>p,.hero>.eq{position:relative;z-index:2}" +
    ".hero .lg{z-index:2}";
  document.head.appendChild(st);
  var q = 0;
  function run() {
    q = 0;
    var h = document.querySelector(".hero");
    if (!h || h.getAttribute("data-azw") || h.querySelector(".azw-pics")) return;
    h.setAttribute("data-azw", "1");
    var ws = h.querySelectorAll("h2 .w"), idx = ws.length - 1;
    if (ws.length) { var v = parseInt(ws[ws.length - 1].style.getPropertyValue("--i"), 10); if (!isNaN(v)) idx = v; }
    var life = Math.min(6000, Math.max(MINLIFE, idx * 90 + 900));
    var box = document.createElement("div");
    box.className = "azw-pics"; box.setAttribute("aria-hidden", "true");
    var slides = [];
    var ready = SRC.map(function (src) {
      return new Promise(function (res) {
        var w = document.createElement("div"); w.className = "azw-s";
        var i = new Image(); i.decoding = "async"; i.alt = "";
        var s = { w: w, i: i, dead: false };
        i.onload = function () { box.classList.add("ok"); res(); };
        i.onerror = function () { s.dead = true; if (w.parentNode) w.parentNode.removeChild(w); res(); };
        i.src = src; w.appendChild(i); box.appendChild(w); slides.push(s);
      });
    });
    h.insertBefore(box, h.firstChild);
    Promise.race([Promise.all(ready), new Promise(function (r) { setTimeout(r, 1500); })]).then(function () {
      var live = slides.filter(function (s) { return !s.dead; });
      if (!live.length) { if (box.parentNode) box.parentNode.removeChild(box); return; }
      var k = 0, z = 1, stopped = false, t = 0;
      function show() {
        if (stopped) return;
        var s = live[k % live.length];
        z++; s.w.style.zIndex = z;
        s.w.getAnimations().forEach(function (a) { a.cancel(); });
        s.i.getAnimations().forEach(function (a) { a.cancel(); });
        s.w.animate(KINDS[k % KINDS.length], { duration: TRANS, easing: EASE, fill: "both" });
        s.i.animate([{ transform: "scale(1)" }, { transform: "scale(1.12)" }], { duration: STEP * 2 + TRANS, easing: "linear", fill: "both" });
        k++; t = setTimeout(show, STEP);
      }
      show();
      setTimeout(function () {
        stopped = true; clearTimeout(t); box.classList.add("off");
        setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 1000);
      }, life);
    });
  }
  new MutationObserver(function () { if (!q) q = requestAnimationFrame(run); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("load", run);
})();
