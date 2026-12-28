/* AZSHORT: tier pill (Silver/Gold...) and "N days left" pill are only as wide as their text. Display only. */
(function () {
  var st = document.createElement('style');
  st.textContent = 'html body .azb-card .az-short{width:fit-content!important;max-width:100%!important;align-self:flex-start!important;flex:0 0 auto!important;box-sizing:border-box}';
  document.head.appendChild(st);
  var RX = /^(\u23F3\s*)?\d+\s*days?\s*left$|^(silver|gold|bronze|platinum|diamond|standard|basic|premium)$/i, t = 0;
  function run() {
    document.querySelectorAll('.azb-card *').forEach(function (e) {
      if (e.classList.contains('az-short') || e.children.length > 3) return;
      var s = (e.textContent || '').replace(/\s+/g, ' ').trim();
      if (s.length < 3 || s.length > 24 || !RX.test(s)) return;
      e.classList.add('az-short');
    });
  }
  function q() { clearTimeout(t); t = setTimeout(run, 250); }
  new MutationObserver(q).observe(document.documentElement, { childList: true, subtree: true });
  q();
})();
