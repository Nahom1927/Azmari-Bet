/* AZOLDBTN v5: old band-card buttons in blue-black. CSS only. New buttons are never touched. */
(function () {
  var st = document.createElement('style');
  var S = '#view .azb-card .azc-b,#view .azb-card .azb-btn[data-azb="book"]:not(.azn-call):not(.aze-b):not(.bnd-b)';
  st.textContent = S + '{display:inline-flex!important;align-items:center;justify-content:center;background:#06142e!important;background-image:none!important;color:#fff!important;border:1.5px solid #1597e8!important;border-radius:14px!important;box-shadow:0 0 10px rgba(21,151,232,.35)!important;filter:none!important;font-weight:700!important;text-shadow:none!important}';
  document.head.appendChild(st);
})();
