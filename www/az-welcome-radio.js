/* Welcome card: back / play-pause / next for the last played FM radio station */
(function () {
  var PLAY = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  var PAUSE = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
  var PREV = '<svg viewBox="0 0 24 24" width="10" height="10" fill="currentColor"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg>';
  var NEXT = '<svg viewBox="0 0 24 24" width="10" height="10" fill="currentColor"><path d="M16 5h2v14h-2zM4 5l11 7L4 19z"/></svg>';
  var st = document.createElement("style");
  st.textContent =
    ".azwr-g{position:absolute;right:14px;bottom:14px;z-index:6;display:flex;align-items:center;gap:8px}" +
    ".azwr-g button{position:relative;display:flex;align-items:center;justify-content:center;padding:0;color:#fff;cursor:pointer;border-radius:50%;" +
    "background:linear-gradient(180deg,rgba(14,34,56,.88),rgba(6,16,30,.94));border:1.5px solid rgba(25,217,255,.6)}" +
    ".azwr-g button::before{content:'';position:absolute;inset:-4px}" +
    ".azwr-g .azwr{width:26px;height:26px;box-shadow:0 0 8px rgba(0,200,255,.35)}" +
    ".azwr-g .azwr-s{width:18px;height:18px;border-width:1px;opacity:.9}" +
    ".azwr-g .azwr.on{background:linear-gradient(180deg,#00e5ff,#0aa2ff 45%,#0a5fd0);border-color:rgba(190,250,255,.9)}" +
    ".azwr-g .azwr.on::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:2px solid transparent;" +
    "border-top-color:#7fe9ff;border-right-color:rgba(127,233,255,.35);animation:azwrspin 1s linear infinite}" +
    "@keyframes azwrspin{to{transform:rotate(360deg)}}" +
    ".azwr-g button:active{opacity:.85}";
  document.head.appendChild(st);

  function paint(b) {
    var on = !!(window.azRadio && window.azRadio.playing());
    b.innerHTML = on ? PAUSE : PLAY;
    b.classList.toggle("on", on);
    b.setAttribute("aria-label", on ? "Pause radio" : "Play radio");
  }
  function mk(cls, html, label, fn) {
    var b = document.createElement("button");
    b.type = "button"; b.className = cls; b.innerHTML = html; b.setAttribute("aria-label", label);
    b.addEventListener("click", function (e) { e.stopPropagation(); fn(); });
    return b;
  }
  var hooked = false;
  function add() {
    var h = document.querySelector(".hero");
    if (!h || h.querySelector(".azwr-g")) return;
    var g = document.createElement("div"); g.className = "azwr-g";
    var play = mk("azwr", PLAY, "Play radio", function () {
      if (window.azRadio) window.azRadio.toggle();
      paint(play);
    });
    var back = mk("azwr-s", PREV, "Previous station", function () {
      if (window.azRadio && window.azRadio.step) window.azRadio.step(-1);
    });
    var next = mk("azwr-s", NEXT, "Next station", function () {
      if (window.azRadio && window.azRadio.step) window.azRadio.step(1);
    });
    g.appendChild(back); g.appendChild(play); g.appendChild(next);
    h.appendChild(g);
    paint(play);
    if (window.azRadio && !hooked) {
      hooked = true;
      window.azRadio.on(function () { var x = document.querySelector(".azwr"); if (x) paint(x); });
    }
  }
  var q = 0;
  function later() { if (q) return; q = requestAnimationFrame(function () { q = 0; add(); }); }
  new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true });
  add();
})();
