/* Faint glassy frame lines on every card, chat and form */
(function () {
  var st = document.createElement("style");
  st.textContent = "*{--ln:rgba(160,205,255,.15);--azs-line:rgba(160,205,255,.15)}";
  document.head.appendChild(st);
})();
