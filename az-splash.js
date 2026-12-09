(function () {
  "use strict";
  var D = document;
  if (D.getElementById("azsplash")) return;
  var st = D.createElement("style");
  st.textContent = "#azsplash{position:fixed;inset:0;z-index:2147483000;background:#000;display:flex;align-items:center;justify-content:center;opacity:1;transition:opacity .5s ease}#azsplash.out{opacity:0;pointer-events:none}#azsplash img{width:min(62vw,320px);height:auto;border-radius:18px}";
  (D.head || D.documentElement).appendChild(st);
  var s = D.createElement("div");
  s.id = "azsplash";
  s.innerHTML = '<img src="images/az-logo2.png" alt="Azmari">';
  (D.body || D.documentElement).appendChild(s);
  function go() { s.classList.add("out"); setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 600); }
  s.addEventListener("click", go);
  setTimeout(go, 2000);
})();
