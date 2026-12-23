/* AZFONT: serif font for Latin text across the app. */
(function () {
  var l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@400;500;600;700;800&display=swap';
  document.head.appendChild(l);
  var st = document.createElement('style');
  st.textContent =
    'body, body *:not(i):not(code):not(pre):not([class*="icon"]):not([class*="fa-"])' +
    '{font-family:"Bodoni Moda","Noto Sans Ethiopic",-apple-system,sans-serif!important}';
  document.head.appendChild(st);
})();

/* AZNOBOLD: regular weight everywhere. */
(function () {
  var st = document.createElement('style');
  st.textContent =
    'html body, html body *:not(i):not(code):not(pre):not([class*="icon"]):not([class*="fa-"])' +
    '{font-weight:400!important}';
  document.head.appendChild(st);
})();
