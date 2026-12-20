/* AZGREENRING v2: post circles get a 3px ring; color comes from az-online-ring.js (green online, black offline). */
(function () {
  var st = document.createElement('style');
  st.textContent = 'button.av[data-act="prof"]{border:3px solid #000!important;box-shadow:none!important;outline:none!important;border-radius:50%!important;background-clip:padding-box}' +
    'button.av[data-act="prof"].az-on{border-color:#22c55e!important}';
  document.head.appendChild(st);
})();
