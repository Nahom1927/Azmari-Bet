/* az-row4.js - hides a duplicate Call link inside one card (keeps the one with tracking/number) */
(function () {
  "use strict";
  var SEL = 'a[href^="tel:"],a[data-bcall],a[data-bcall2],a.azn-call,.az-callnow';
  function score(a) {
    return (a.hasAttribute("data-bcall") || a.hasAttribute("data-bcall2") ? 2 : 0) + (/^tel:/.test(a.getAttribute("href") || "") ? 1 : 0);
  }
  function fix() {
    var acts = document.querySelectorAll(".azb-acts"), i, j;
    for (i = 0; i < acts.length; i++) {
      var l = [].slice.call(acts[i].querySelectorAll(SEL)).filter(function (a) { return a.offsetParent !== null; });
      if (l.length < 2) continue;
      var best = l[0];
      for (j = 1; j < l.length; j++) if (score(l[j]) > score(best)) best = l[j];
      for (j = 0; j < l.length; j++) if (l[j] !== best) l[j].classList.add("azx-dup");
    }
  }
  setInterval(function () { try { fix(); } catch (e) {} }, 400); fix();
})();
