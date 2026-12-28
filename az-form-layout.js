/* AZLAYOUT: Submit ad pinned to the bottom (Store ad form only). */
(function () {
  var st = document.createElement('style');
  st.textContent = '.az-submit{position:sticky!important;bottom:8px;z-index:20}';
  document.head.appendChild(st);
})();
