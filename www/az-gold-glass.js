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
  st.textContent += '/*azg-glow*/' +
    'html .azb-card.azb-gold{box-shadow:0 0 14px rgba(212,160,23,.7),0 0 34px rgba(212,160,23,.4),0 0 60px rgba(212,160,23,.2),inset 0 1px 0 rgba(255,235,170,.25)!important}' +
    'html #azb-gold{box-shadow:0 0 14px rgba(212,160,23,.6),0 0 34px rgba(212,160,23,.3),inset 0 1px 0 rgba(255,235,170,.2)!important}';
  st.textContent += '/*azg-blue*/' +
    'html .azb-card:not(.azb-gold){box-shadow:0 0 12px rgba(39,196,255,.55),0 0 30px rgba(10,102,255,.35),0 0 56px rgba(10,102,255,.18),inset 0 1px 0 rgba(255,255,255,.14)!important}';
  document.head.appendChild(st);
})();
