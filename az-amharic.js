/* AZAMH: Ethiopic font + line breaks for post text and descriptions (display only). */
(function () {
  var l = document.createElement('link'); l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Ethiopic:wght@400;600;700&display=swap';
  document.head.appendChild(l);
  var st = document.createElement('style');
  st.textContent = 'body,button,input,select,textarea{font-family:system-ui,"Noto Sans Ethiopic","Abyssinica SIL",sans-serif}' +
    '.azb-meta,.azb-info,.azb-card p,.card p,.mu{white-space:pre-line;overflow-wrap:anywhere;line-height:1.5}';
  document.head.appendChild(st);
})();
