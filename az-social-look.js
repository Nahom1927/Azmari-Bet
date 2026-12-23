/* AZSOCIALLOOK v2: even Like/Comment/Views/Share row with thin, almost invisible dividers. Display only. */
(function () {
  var S = 'html body .azsoc';
  var st = document.createElement('style');
  st.textContent =
    S + '{display:flex!important;align-items:stretch!important;justify-content:space-between!important;gap:0!important;padding:4px 0!important}' +
    S + '>*{flex:1 1 0!important;min-width:0!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;' +
      'padding:10px 2px!important;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:transparent!important;' +
      'font:700 13px/1 system-ui,"Noto Sans Ethiopic",sans-serif!important;white-space:nowrap!important;overflow:visible!important;text-overflow:clip!important}' +
    S + '>*+*{border-left:1px solid rgba(25,217,255,.16)!important}' +
    S + '>*:first-child{border-left:0!important}' +
    S + ' svg{width:20px!important;height:20px!important;flex:none!important}' +
    S + '>[data-azeye]{opacity:.9;cursor:default}' +
    S + '>button:active{background:rgba(25,217,255,.08)!important}' +
    '@media(max-width:380px){' + S + '>*{font-size:12px!important;gap:4px!important}' + S + ' svg{width:18px!important;height:18px!important}}';
  document.head.appendChild(st);
})();
