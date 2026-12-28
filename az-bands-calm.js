/* AZCALM: band cards without the yellow line/strip, glow and pulsing light. Golden cards untouched. */
(function () {
  var st = document.createElement('style');
  st.textContent =
    '#view .azb-card:not(.azb-gold){border:1px solid rgba(255,255,255,.14)!important;box-shadow:none!important;animation:none!important}' +
    '#view .azb-card:not(.azb-gold) .azb-strip{display:none!important}' +
    '#view .azb-card:not(.azb-gold),#view .azb-card:not(.azb-gold) *{animation-name:none!important}' +
    '#view .azb-card:not(.azb-gold) .azb-name{text-shadow:none!important}' +
    '#view .azb-card:not(.azb-gold)::before,#view .azb-card:not(.azb-gold)::after{display:none!important}';
  st.textContent += "#view .azb-card .azn-call,#view .azb-card .az-callnow{box-shadow:none!important;text-shadow:none!important}";
  document.head.appendChild(st);
})();
