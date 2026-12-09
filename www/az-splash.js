(function () {
  "use strict";
  var D = document;
  if (D.getElementById("azsplash")) return;
  var css =
    "#azsplash{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 45%,rgba(0,40,70,.55),rgba(0,0,0,.86));-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);opacity:1;transition:opacity .7s ease}" +
    "#azsplash.out{opacity:0;pointer-events:none}#azsplash.out .azsp-w{transform:scale(1.18);filter:blur(6px)}" +
    ".azsp-w{position:relative;width:min(58vw,280px);aspect-ratio:1;transition:transform .7s ease,filter .7s ease}" +
    ".azsp-w img{position:relative;width:100%;height:100%;object-fit:contain;mix-blend-mode:screen;animation:azspin 1s cubic-bezier(.2,.9,.3,1.15) both,azspglow 1.6s ease-in-out 1s infinite alternate}" +
    ".azsp-r{position:absolute;inset:-14%;border-radius:50%;border:2px solid rgba(0,207,255,.7);box-shadow:0 0 18px rgba(0,207,255,.6);opacity:0;animation:azsprip 1.8s ease-out infinite}.azsp-r.b{animation-delay:.9s}" +
    ".azsp-o{position:absolute;inset:-22%;border-radius:50%;border:2px dashed rgba(0,207,255,.55);animation:azspspin 6s linear infinite}" +
    ".azsp-s{position:absolute;left:50%;top:50%;width:5px;height:5px;margin:-2.5px;border-radius:50%;background:#7ff0ff;box-shadow:0 0 8px #00cfff;opacity:0;animation:azspsp 1.6s ease-out infinite}" +
    "@keyframes azspin{0%{opacity:0;transform:scale(.35) rotate(-14deg);filter:blur(14px)}100%{opacity:1;transform:none;filter:blur(0)}}" +
    "@keyframes azspglow{from{filter:drop-shadow(0 0 6px rgba(0,207,255,.5))}to{filter:drop-shadow(0 0 22px rgba(0,207,255,.95))}}" +
    "@keyframes azsprip{0%{opacity:.85;transform:scale(.7)}100%{opacity:0;transform:scale(1.5)}}" +
    "@keyframes azspspin{to{transform:rotate(360deg)}}" +
    "@keyframes azspsp{0%{opacity:0;transform:rotate(var(--a)) translateX(30px)}15%{opacity:1}100%{opacity:0;transform:rotate(var(--a)) translateX(var(--d))}}";
  var st = D.createElement("style");
  st.textContent = css;
  (D.head || D.documentElement).appendChild(st);
  var sp = "";
  for (var i = 0; i < 14; i++) sp += '<i class="azsp-s" style="--a:' + (i * 360 / 14) + "deg;--d:" + (120 + (i % 3) * 30) + "px;animation-delay:" + ((i % 5) * 0.12) + 's"></i>';
  var s = D.createElement("div");
  s.id = "azsplash";
  s.innerHTML = '<div class="azsp-w"><i class="azsp-o"></i><i class="azsp-r"></i><i class="azsp-r b"></i><img src="images/az-logo2.png" alt="Azmari">' + sp + "</div>";
  (D.body || D.documentElement).appendChild(s);
  function go() { s.classList.add("out"); setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 750); }
  s.addEventListener("click", go);
  setTimeout(go, 2600);
})();
