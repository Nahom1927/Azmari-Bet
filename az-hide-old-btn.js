/* AZOLDBTN: hide the old pink/white band-card buttons (display only, band cards only). */
(function () {
  var st = document.createElement('style');
  st.textContent =
    '#view .azb-card .azc-b,' +
    '#view .azb-card .azb-btn[data-azb="book"]:not(.azn-call):not(.aze-b):not(.bnd-b){display:none!important}';
  document.head.appendChild(st);
})();
