/* AZOLDBTN v3: CSS only. Hides only the exact old band-card buttons. New buttons are never touched. */
(function () {
  var st = document.createElement('style');
  st.textContent =
    '#view .azb-card .azc-b,' +
    '#view .azb-card .azb-btn[data-azb="book"]:not(.azn-call):not(.aze-b):not(.bnd-b){display:none!important}';
  document.head.appendChild(st);
})();
