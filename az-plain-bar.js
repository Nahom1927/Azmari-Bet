/* AZPLAINBAR: plain like / comment / view / share buttons (no glow, borders or effects). */
(function () {
  var st = document.createElement('style');
  var B = 'html body .azsoc.azsoc';
  st.textContent =
    B + ',' + B + ' *,' + B + ' *::before,' + B + ' *::after{box-shadow:none!important;text-shadow:none!important;filter:none!important;animation:none!important;transition:none!important}' +
    B + '>*{background:none!important;border:0!important}' +
    B + '>*::before,' + B + '>*::after,' + B + ' .sp{display:none!important}';
  document.head.appendChild(st);
})();
