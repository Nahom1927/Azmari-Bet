/* Welcome card: non-stop flowing belt of collages (10% from top, 40% from bottom), seamless loop */
(function () {
  if (window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  var SRC = ["img/welcome1.jpg?v=1", "img/welcome2.jpg?v=1", "img/welcome3.jpg?v=1", "img/welcome4.jpg?v=1", "img/welcome5.jpg?v=1"];
  var SECONDS = 60; /* time for one full loop: bigger = slower */
  var st = document.createElement("style");
  st.textContent =
    ".azw-pics{position:absolute;left:0;right:0;top:10%;bottom:40%;z-index:0;pointer-events:none;overflow:hidden;opacity:.6;" +
    "-webkit-mask-image:linear-gradient(180deg,transparent,#000 14%,#000 86%,transparent);mask-image:linear-gradient(180deg,transparent,#000 14%,#000 86%,transparent)}" +
    ".azw-pics::after{content:'';position:absolute;inset:0;z-index:2;background:linear-gradient(90deg,rgba(7,18,61,.5),rgba(7,18,61,.12))}" +
    ".azw-belt{display:flex;height:100%;width:max-content;will-change:transform;animation:azwflow " + SECONDS + "s linear infinite}" +
    ".azw-belt img{display:block;height:100%;width:auto;flex:none}" +
    "@keyframes azwflow{from{transform:translate3d(0,0,0)}to{transform:translate3d(-50%,0,0)}}" +
    ".hero .notes{z-index:1!important}" +
    ".hero>.wrow,.hero>p,.hero>.eq{position:relative;z-index:2}" +
    ".hero .lg{z-index:2}";
  document.head.appendChild(st);
  var good = null, loading = false, q = 0;
  function load(cb) {
    if (good) return cb(good);
    if (loading) return;
    loading = true;
    var out = [], n = 0;
    SRC.forEach(function (s, k) {
      var i = new Image();
      i.onload = function () { out[k] = s; if (++n === SRC.length) fin(); };
      i.onerror = function () { if (++n === SRC.length) fin(); };
      i.src = s;
    });
    function fin() { good = out.filter(Boolean); loading = false; cb(good); }
  }
  function run() {
    q = 0;
    var h = document.querySelector(".hero");
    if (!h || h.querySelector(".azw-pics")) return;
    load(function (list) {
      h = document.querySelector(".hero");
      if (!h || h.querySelector(".azw-pics") || !list.length) return;
      var box = document.createElement("div");
      box.className = "azw-pics"; box.setAttribute("aria-hidden", "true");
      var belt = document.createElement("div"); belt.className = "azw-belt";
      for (var r = 0; r < 2; r++) {
        list.forEach(function (s) {
          var i = new Image(); i.decoding = "async"; i.alt = ""; i.src = s; belt.appendChild(i);
        });
      }
      box.appendChild(belt);
      h.insertBefore(box, h.firstChild);
    });
  }
  new MutationObserver(function () { if (!q) q = requestAnimationFrame(run); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("load", run);
})();
