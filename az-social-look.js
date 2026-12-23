/* AZSOCIALLOOK v3: icon + number only, 3 identical faint dividers between 4 buttons. Display only. */
(function () {
  var S = 'html body .azsoc';
  var LINE = '1px solid rgba(25,217,255,.16)';
  var st = document.createElement('style');
  st.textContent =
    S + '{display:flex!important;align-items:stretch!important;gap:0!important;padding:4px 0!important;position:relative}' +
    S + '>*{flex:1 1 0!important;min-width:0!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;' +
      'padding:12px 2px!important;margin:0!important;border:0!important;border-left:0!important;border-right:0!important;border-radius:0!important;box-shadow:none!important;outline:none!important;background:transparent!important;' +
      'font:700 13px/1 system-ui,sans-serif!important;white-space:nowrap!important;overflow:visible!important}' +
    S + '>*::before,' + S + '>*::after{content:none!important;display:none!important}' +
    S + '>*+*{border-left:' + LINE + '!important}' +
    S + ' svg{width:22px!important;height:22px!important;flex:none!important}' +
    S + '>[data-azeye]{cursor:default;opacity:.9}' +
    S + '>button:active{background:rgba(25,217,255,.08)!important}' +
    /* hide text labels, keep numbers */
    S + ' .az-lbl{display:none!important}';
  document.head.appendChild(st);

  var raf = 0;
  function isNum(s) { return /^[\d.,]+[KM]?$/i.test(s); }
  function run() {
    raf = 0;
    document.querySelectorAll('.azsoc').forEach(function (row) {
      [].slice.call(row.children).forEach(function (btn) {
        var label = (btn.getAttribute('aria-label') || btn.textContent || '').replace(/[\d.,KM]+/gi, '').trim();
        if (label && !btn.getAttribute('aria-label')) btn.setAttribute('aria-label', label);
        var w = document.createTreeWalker(btn, NodeFilter.SHOW_TEXT), n, drop = [];
        while ((n = w.nextNode())) {
          var t = n.nodeValue.trim();
          if (t && !isNum(t)) drop.push(n);
        }
        drop.forEach(function (n) {
          var s = n.parentNode;
          if (s === btn || s.classList.contains('az-lbl')) { n.nodeValue = ''; return; }
          if (!s.querySelector('svg') && !isNum(s.textContent.trim())) s.classList.add('az-lbl');
          else n.nodeValue = '';
        });
      });
    });
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(run); })
    .observe(document.documentElement, { childList: true, subtree: true });
  run();
})();
