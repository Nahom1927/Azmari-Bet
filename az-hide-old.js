/* AZHIDEOLD: hide old Chat/Call buttons where the new Call Now exists. */
(function () {
  function run() {
    document.querySelectorAll('.azc-row, a[data-bcall], a[data-bcall2]').forEach(function (e) {
      var card = e.closest('[data-aze-id], .azb-card, .card, article');
      if (card && card.querySelector('.az-callnow')) e.style.setProperty('display', 'none', 'important');
    });
  }
  setInterval(run, 700);
  run();
})();
