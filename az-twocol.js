/* AZTWOCOL: PC only (>=900px): Band and Event cards in two columns. Phones unchanged. */
(function () {
  var st = document.createElement('style');
  st.textContent = '@media (min-width:900px){' +
    '[data-aztc=band]{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:18px!important;align-items:start!important}' +
    '[data-aztc=band]>:not(.azb-card){grid-column:1/-1!important}' +
    '[data-aztc=band]>.azb-card{width:auto!important;max-width:none!important;margin:0!important;min-width:0!important}' +
    '#azev-list{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:18px!important;align-items:start!important}' +
    '#azev-list>*{width:auto!important;max-width:none!important;margin:0!important;min-width:0!important}' +
    '}';
  document.head.appendChild(st);
  var raf = 0;
  function run() {
    raf = 0;
    try {
      document.querySelectorAll('#view .azb-card').forEach(function (c) {
        var p = c.parentElement;
        if (p && !p.hasAttribute('data-aztc')) p.setAttribute('data-aztc', 'band');
      });
    } catch (e) {}
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(run); })
    .observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(run, 500);
})();
