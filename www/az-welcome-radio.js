/* Welcome card: play/pause shortcut for the last played FM radio station */
(function () {
  var PLAY = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  var PAUSE = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
  var st = document.createElement("style");
  st.textContent =
    ".azwr{position:absolute;right:14px;bottom:14px;z-index:6;width:26px;height:26px;border-radius:50%;" +
    "display:flex;align-items:center;justify-content:center;padding:0;color:#fff;cursor:pointer;" +
    "background:linear-gradient(180deg,rgba(14,34,56,.88),rgba(6,16,30,.94));" +
    "border:1.5px solid rgba(25,217,255,.6);box-shadow:0 0 8px rgba(0,200,255,.35)}" +
    ".azwr::before{content:'';position:absolute;inset:-10px}" +
    ".azwr.on{background:linear-gradient(180deg,#00e5ff,#0aa2ff 45%,#0a5fd0);border-color:rgba(190,250,255,.9)}" +
    ".azwr.on::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:2px solid transparent;" +
    "border-top-color:#7fe9ff;border-right-color:rgba(127,233,255,.35);animation:azwrspin 1s linear infinite}" +
    "@keyframes azwrspin{to{transform:rotate(360deg)}}" +
    ".azwr:active{opacity:.85}";
  document.head.appendChild(st);

  function paint(b) {
    var on = !!(window.azRadio && window.azRadio.playing());
    b.innerHTML = on ? PAUSE : PLAY;
    b.classList.toggle("on", on);
    b.setAttribute("aria-label", on ? "Pause radio" : "Play radio");
  }
  var hooked = false;
  function add() {
    var h = document.querySelector(".hero");
    if (!h || h.querySelector(".azwr")) return;
    var b = document.createElement("button");
    b.type = "button"; b.className = "azwr";
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      if (window.azRadio) window.azRadio.toggle();
      paint(b);
    });
    h.appendChild(b);
    paint(b);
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
