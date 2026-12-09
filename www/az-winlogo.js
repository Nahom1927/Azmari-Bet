(function () {
  "use strict";
  var D = document, raf = 0;
  var st = D.createElement("style");
  st.textContent = ".azwl{display:block!important;width:58px!important;height:58px!important;object-fit:cover;border-radius:14px;margin:0 auto 10px!important}";
  (D.head || D.documentElement).appendChild(st);
  function add() {
    raf = 0;
    var t = D.querySelectorAll('.sheet [role="dialog"], #azacc .c');
    for (var i = 0; i < t.length; i++) {
      var e = t[i];
      if (e.firstElementChild && e.firstElementChild.classList.contains("azwl")) continue;
      var img = D.createElement("img");
      img.className = "azwl"; img.alt = "Azmari"; img.src = "images/az-logo3.png";
      e.insertBefore(img, e.firstChild);
    }
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(add); }).observe(D.documentElement, { childList: true, subtree: true });
  add();
})();
