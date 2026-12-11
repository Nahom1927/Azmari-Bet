/* az-gold-glass v1: faint glassy frames on band cards, golden posts strip and band forms. Badges stay gold. */
(function () {
  var L = "rgba(255,230,160,.2)";
  var st = document.createElement("style");
  st.textContent =
    "html .azb-card,html .azb-card.azb-gold{border:1px solid " + L + "!important;" +
      "box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 6px 18px rgba(0,0,0,.28)!important;" +
      "-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}" +
    "html #azb-gold{border:1px solid " + L + "!important;" +
      "box-shadow:inset 0 1px 0 rgba(255,255,255,.12)!important}" +
    "html #azb-gold .gp-c{border:1px solid " + L + "!important}" +
    "html .azb-md{border:1px solid " + L + "!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.12)}" +
    "html .azb-md input,html .azb-md select,html .azb-md textarea{border:1px solid " + L + "!important}" +
    "html .azb-row{border-top-color:rgba(255,230,160,.12)!important}" +
    "html .azb-chip,html .azb-btn.azb-ghost{border-color:" + L + "!important}";
  document.head.appendChild(st);
})();
