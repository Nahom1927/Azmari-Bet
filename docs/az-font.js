/* AZFONT: modern high-contrast serif, regular weight. */
(function () {
  var l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,400&display=swap';
  document.head.appendChild(l);
  var st = document.createElement('style');
  st.textContent =
    'html body, html body *:not(i):not(code):not(pre):not([class*="icon"]):not([class*="fa-"])' +
    '{font-family:"Bodoni Moda","Noto Sans Ethiopic",-apple-system,serif!important;font-weight:400!important;font-optical-sizing:auto}';
  document.head.appendChild(st);
})();
