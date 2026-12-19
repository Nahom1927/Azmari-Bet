/* AZFULL: dark background behind system bars on every phone (display only). */
(function () {
  var st = document.createElement('style');
  st.textContent = 'html,body{background:#06142e!important;min-height:100%}';
  document.head.appendChild(st);
  try {
    var m = document.querySelector('meta[name="theme-color"]:last-of-type');
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (x) { x.setAttribute('content', '#06142e'); });
  } catch (e) {}
})();
