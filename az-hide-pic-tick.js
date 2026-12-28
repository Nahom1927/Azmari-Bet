/* AZNOPICTICK: hides the green tick badge on profile pictures (.az-vb). The tick after the name (.az-vt) stays. */
(function () {
  var st = document.createElement('style');
  st.textContent = '.az-vb{display:none!important}';
  document.head.appendChild(st);
})();
