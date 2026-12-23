/* AZPROFBOTTOM: on PC (>=900px) the owner profile row is pinned to the bottom of each card. Phones unchanged. */
(function () {
  var st = document.createElement('style');
  st.textContent = '@media(min-width:900px){' +
    'html body .azb-card.az-pb{display:flex!important;flex-direction:column!important}' +
    'html body .azb-card .az-pbc{display:flex!important;flex-direction:column!important;flex:1 1 auto!important}' +
    'html body .azb-card .az-pbr{margin-top:auto!important}}';
  document.head.appendChild(st);
  var t = 0;
  function run() {
    document.querySelectorAll('.azb-card').forEach(function (card) {
      var b = card.querySelector('button.av[data-act="prof"]');
      var row = b && b.parentElement; if (!row || row === card) return;
      card.classList.add('az-pb'); row.classList.add('az-pbr');
      for (var e = row.parentElement; e && e !== card; e = e.parentElement) e.classList.add('az-pbc');
    });
  }
  function q() { clearTimeout(t); t = setTimeout(run, 250); }
  new MutationObserver(q).observe(document.documentElement, { childList: true, subtree: true });
  q();
})();
