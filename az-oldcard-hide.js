/* az-oldcard-hide v1: never show the old animated Job seeker / Job offer card. The new card (.azb-cn) stays. */
(function () {
  "use strict";
  var st = document.createElement("style");
  st.textContent = ".azb-card.azj-old{display:none!important}";
  document.head.appendChild(st);
  var hidden = 0, lastReload = 0;
  function sweep() {
    var c = document.querySelectorAll(".azb-card:not(.azj-old)"), i, t;
    for (i = 0; i < c.length; i++) {
      if (c[i].classList.contains("azb-cn")) continue;
      t = c[i].querySelector(".azb-tag");
      if (t && /job/i.test(t.textContent)/* azj-v2 */) { c[i].classList.add("azj-old"); hidden++; }
    }
  }
  function start() {
    sweep();
    try { new MutationObserver(sweep).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    setInterval(function () {
      try {
        if (hidden && window.__cardsnew && Date.now() - lastReload > 8000 && typeof window.azLoadPublicPosts === "function") {
          hidden = 0; lastReload = Date.now(); window.azLoadPublicPosts(true);
        }
      } catch (e) {}
    }, 700);
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
