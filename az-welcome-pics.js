/* Welcome card: 3 compressed collages behind the text, fade out after the last letter arrives */
(function () {
  if (window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  var SRC = ["img/welcome1.jpg?v=1", "img/welcome2.jpg?v=1", "img/welcome3.jpg?v=1"];
  var st = document.createElement("style");
  st.textContent =
    ".azw-pics{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden;border-radius:inherit;transition:opacity .7s ease}" +
    ".azw-pics.off{opacity:0}" +
    ".azw-pics.ok::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(7,18,61,.55),rgba(7,18,61,.15))}" +
    ".azw-pics img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .5s ease}" +
    ".azw-pics img.on{opacity:.55}" +
    ".hero .notes{z-index:1!important}" +
    ".hero>.wrow,.hero>p,.hero>.eq{position:relative;z-index:2}" +
    ".hero .lg{z-index:2}";
  document.head.appendChild(st);
  var q = 0;
  function run() {
    q = 0;
    var h = document.querySelector(".hero");
    if (!h || h.querySelector(".azw-pics")) return;
    var ws = h.querySelectorAll("h2 .w"), last = ws[ws.length - 1];
    var idx = ws.length - 1;
    if (last) { var v = parseInt(last.style.getPropertyValue("--i"), 10); if (!isNaN(v)) idx = v; }
    var delay = Math.min(5000, Math.max(1800, idx * 90 + 900));
    var box = document.createElement("div");
    box.className = "azw-pics"; box.setAttribute("aria-hidden", "true");
    var ims = SRC.map(function (s) {
      var i = new Image(); i.decoding = "async"; i.alt = ""; i.onload = function () { box.classList.add("ok"); }; i.src = s;
      i.onerror = function () { if (i.parentNode) i.parentNode.removeChild(i); };
      box.appendChild(i); return i;
    });
    h.insertBefore(box, h.firstChild);
    var step = delay / ims.length;
    ims.forEach(function (im, k) {
      setTimeout(function () {
        ims.forEach(function (o) { o.classList.remove("on"); });
        im.classList.add("on");
      }, k * step + 30);
    });
    setTimeout(function () { box.classList.add("off"); }, delay);
    setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); box.className = "azw-pics off"; h.setAttribute("data-azw", "1"); }, delay + 900);
  }
  new MutationObserver(function () { if (!q) q = requestAnimationFrame(run); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("load", run);
})();
