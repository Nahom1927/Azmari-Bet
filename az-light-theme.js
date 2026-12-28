/* AZLIGHTTHEME v2: light mode only. Sky blue + purple page background. Cards, welcome card and buttons keep their original colours. */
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
      'background-attachment:fixed!important}';
  document.head.appendChild(st);
})();
