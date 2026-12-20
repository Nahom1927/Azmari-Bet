/* AZLIGHTTHEME: light mode only. Sky blue + purple background, purple accents. Dark mode untouched. */
(function () {
  var st = document.createElement('style');
  st.id = 'az-light-theme';
  st.textContent =
    'html[data-theme=light],html[data-theme=light] body{' +
      'background-color:#c9d6ff!important;' +
      'background-image:radial-gradient(60% 42% at 10% 0%,rgba(39,196,255,.75),transparent),' +
      'radial-gradient(55% 45% at 95% 25%,rgba(150,70,255,.6),transparent),' +
      'radial-gradient(60% 40% at 8% 75%,rgba(120,90,255,.45),transparent),' +
      'linear-gradient(180deg,#bfe6ff 0%,#d9ccff 100%)!important;' +
      'background-attachment:fixed!important;color:#0d1240}' +
    'html[data-theme=light] .card,html[data-theme=light] .tile,html[data-theme=light] .sec,html[data-theme=light] .tier{' +
      'background:rgba(255,255,255,.72)!important;border-color:#a79fe6!important;color:#0d1240}' +
    'html[data-theme=light] button.chip.on,html[data-theme=light] .azpo-save,html[data-theme=light] .azmp .s{' +
      'background:linear-gradient(135deg,#27c4ff,#8a4dff)!important;color:#fff!important}';
  document.head.appendChild(st);
})();
