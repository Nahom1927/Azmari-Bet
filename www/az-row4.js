/* az-row4.js - puts the event Call Now pill inside the tab bar so all four buttons share one row */
(function () {
  "use strict";
  function mv() {
    var ps = document.querySelectorAll(".az-callnow"), i, p, bar;
    for (i = 0; i < ps.length; i++) {
      p = ps[i]; bar = p.previousElementSibling;
      if (bar && bar.matches && bar.matches(".evx-tabs,.bnd-tabs")) bar.appendChild(p);
    }
  }
  setInterval(function () { try { mv(); } catch (e) {} }, 400); mv();
})();
