/* Welcome card: flowing belt, bright where there is no text, dimmed softly under the text */
(function () {
  if (window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  var SRC = ["img/welcome1.jpg?v=4", "img/welcome2.jpg?v=4"];
  var SEC_PER_PIC = 24;   /* bigger = slower belt */
  var CONTRAST = 1;  /* 1 = original, lower = flatter */
  var SAT = 1.08;        /* 1 = original colors */
  var DIM = 0.35;         /* darkness under text: 0 = none, 1 = black */
  var PAD_X = 12, PAD_Y = 8;
  var st = document.createElement("style");
  st.textContent =
    ".azw-pics{position:absolute;left:0;right:0;top:10%;bottom:40%;z-index:0;pointer-events:none;overflow:hidden;opacity:1;" +
    "border-top:1px solid rgba(160,205,255,.18);border-bottom:1px solid rgba(160,205,255,.18);box-shadow:0 2px 10px rgba(0,0,0,.25);transform:translateZ(0)}" +
    ".azw-pics::after{content:'';position:absolute;left:0;right:0;top:0;bottom:0;z-index:1;border-radius:inherit;" +
    "box-shadow:inset 0 1px 0 rgba(255,255,255,.22),inset 0 0 18px rgba(160,205,255,.12);" +
    "background:linear-gradient(160deg,rgba(215,244,255,.38),rgba(130,210,255,.2) 38%,rgba(110,195,255,.1) 39%,rgba(110,195,255,.1) 80%,rgba(180,232,255,.24))}" +
    ".azw-belt{display:flex;height:100%;width:max-content;will-change:transform;animation:azwflow 60s linear infinite}" +
    ".azw-belt img{display:block;height:100%;width:auto;flex:none;filter:contrast(" + CONTRAST + ") saturate(" + SAT + ")}" +
    "@keyframes azwflow{from{transform:translate3d(0,0,0)}to{transform:translate3d(-50%,0,0)}}" +
    ".azw-dim{position:absolute;z-index:2;border-radius:14px;background:rgba(5,14,48," + DIM + ");filter:blur(10px);pointer-events:none}" +
    ".hero .notes{z-index:1!important}" +
    ".hero>.wrow,.hero>p,.hero>.eq{position:relative;z-index:2}" +
    ".hero .lg{z-index:2}" +
    ".hero h2,.hero p{filter:drop-shadow(0 2px 1px rgba(0,12,45,.95)) drop-shadow(0 4px 8px rgba(0,12,45,.7)) drop-shadow(0 0 10px rgba(70,180,255,.45))!important}";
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
  function textRect(el) {
    try {
      var r = document.createRange(); r.selectNodeContents(el);
      var b = r.getBoundingClientRect();
      return b.width > 4 ? b : el.getBoundingClientRect();
    } catch (e) { return el.getBoundingClientRect(); }
  }
  function dim(h, box) {
    if (!box.isConnected) return;
    [].slice.call(box.querySelectorAll(".azw-dim")).forEach(function (d) { d.remove(); });
    var bb = box.getBoundingClientRect();
    var targets = [].slice.call(h.querySelectorAll("h2, p, .date"));
    targets.forEach(function (el) {
      if (el.closest(".azw-pics")) return;
      var r = textRect(el);
      if (r.width < 4 || r.height < 4) return;
      var d = document.createElement("div"); d.className = "azw-dim";
      d.style.left = Math.round(r.left - bb.left - PAD_X) + "px";
      d.style.top = Math.round(r.top - bb.top - PAD_Y) + "px";
      d.style.width = Math.round(r.width + PAD_X * 2) + "px";
      d.style.height = Math.round(r.height + PAD_Y * 2) + "px";
      box.appendChild(d);
    });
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
      belt.style.animationDuration = (list.length * SEC_PER_PIC) + "s";
      for (var r = 0; r < 2; r++) {
        list.forEach(function (s) {
          var i = new Image(); i.decoding = "async"; i.alt = ""; i.src = s; belt.appendChild(i);
        });
      }
      box.appendChild(belt);
      h.insertBefore(box, h.firstChild);
      var go = function () { dim(h, box); };
      go(); setTimeout(go, 300); setTimeout(go, 900); setTimeout(go, 2000); setTimeout(go, 4000);
      window.addEventListener("resize", go);
      if (window.ResizeObserver) { try { new ResizeObserver(go).observe(h); } catch (e) {} }
    });
  }
  new MutationObserver(function () { if (!q) q = requestAnimationFrame(run); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("load", run);
})();
