/* AZSOCIALLOOK: even, professional Like/Comment/Views/Share row. Display only. */
(function () {
  var st = document.createElement('style');
  st.textContent =
    '.azsoc{display:flex!important;align-items:stretch!important;justify-content:space-between!important;gap:0!important;padding:4px 0!important}' +
    '.azsoc>*{flex:1 1 0!important;min-width:0!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;' +
      'padding:10px 4px!important;margin:0!important;border:0!important;border-radius:0!important;background:transparent!important;' +
      'font:700 13px/1 system-ui,"Noto Sans Ethiopic",sans-serif!important;letter-spacing:.2px;white-space:nowrap!important;overflow:visible!important;text-overflow:clip!important}' +
    '.azsoc>*+*{border-left:1px solid rgba(25,217,255,.28)!important}' +
    '.azsoc svg{width:20px!important;height:20px!important;flex:none!important}' +
    '.azsoc>[data-azeye]{flex:0.8 1 0!important;opacity:.9;cursor:default}' +
    '.azsoc>[data-azeye] .azn{font-weight:700!important}' +
    '.azsoc>button:active{background:rgba(25,217,255,.1)!important}' +
    '@media(max-width:380px){.azsoc>*{font-size:12px!important;gap:4px!important}.azsoc svg{width:18px!important;height:18px!important}}';
  document.head.appendChild(st);
})();
