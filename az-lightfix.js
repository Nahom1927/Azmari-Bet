/* Bright mode: dark text on the chips. Dark mode is untouched. */
(function () {
  var s = document.createElement("style");
  s.textContent = "html[data-theme=light] .chips .chip{color:#0d1b3a!important;-webkit-text-fill-color:#0d1b3a!important;opacity:1!important}";
  document.head.appendChild(s);
})();
