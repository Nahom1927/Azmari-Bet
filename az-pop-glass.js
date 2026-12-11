/* az-pop-glass v1: transparent glass style for the "New event message" pop-up only */
(function () {
  var st = document.createElement("style");
  st.textContent =
    "html .evx-pop{background:rgba(12,28,66,.22)!important;" +
    "-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);" +
    "border:1px solid rgba(160,205,255,.18)!important;" +
    "box-shadow:inset 0 1px 0 rgba(255,255,255,.14)!important;" +
    "color:#fff!important;text-shadow:0 1px 3px rgba(0,0,0,.7)}";
  document.head.appendChild(st);
})();
