(function () {
  "use strict";
  var D = document;
  if (D.getElementById("azsplash")) return;
  var css =
    "#azsplash{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 45%,rgba(0,40,70,.55),rgba(0,0,0,.86));-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);opacity:1;transition:opacity .45s ease}" +
    "#azsplash.out{opacity:0;pointer-events:none}#azsplash.out .azsp-w{transform:scale(1.15);filter:blur(5px)}" +
    ".azsp-w{position:relative;width:min(52vw,250px);aspect-ratio:1;transition:transform .45s ease,filter .45s ease}" +
    ".azsp-c{position:absolute;inset:6%;border-radius:50%;background:#000;border:2.5px solid #19d9ff;display:flex;align-items:center;justify-content:center;overflow:hidden;animation:azspin .7s cubic-bezier(.2,.9,.3,1.15) both,azspglow 1s ease-in-out .7s infinite alternate}" +
    ".azsp-c img{width:72%;height:72%;object-fit:contain;display:block}" +
    ".azsp-r{position:absolute;inset:-12%;border-radius:50%;border:2px solid rgba(0,207,255,.7);box-shadow:0 0 16px rgba(0,207,255,.6);opacity:0;animation:azsprip 1.2s ease-out infinite}.azsp-r.b{animation-delay:.6s}" +
    ".azsp-o{position:absolute;inset:-20%;border-radius:50%;border:2px dashed rgba(0,207,255,.55);animation:azspspin 4s linear infinite}" +
    ".azsp-s{position:absolute;left:50%;top:50%;width:5px;height:5px;margin:-2.5px;border-radius:50%;background:#7ff0ff;box-shadow:0 0 8px #00cfff;opacity:0;animation:azspsp 1.1s ease-out infinite}" +
    "@keyframes azspin{0%{opacity:0;transform:scale(.3) rotate(-90deg)}100%{opacity:1;transform:none}}" +
    "@keyframes azspglow{from{box-shadow:0 0 8px rgba(0,207,255,.5)}to{box-shadow:0 0 26px rgba(0,207,255,.95)}}" +
    "@keyframes azsprip{0%{opacity:.85;transform:scale(.75)}100%{opacity:0;transform:scale(1.45)}}" +
    "@keyframes azspspin{to{transform:rotate(360deg)}}" +
    "@keyframes azspsp{0%{opacity:0;transform:rotate(var(--a)) translateX(40px)}15%{opacity:1}100%{opacity:0;transform:rotate(var(--a)) translateX(var(--d))}}";
  var st = D.createElement("style");
  st.textContent = css;
  (D.head || D.documentElement).appendChild(st);
  var sp = "";
  for (var i = 0; i < 14; i++) sp += '<i class="azsp-s" style="--a:' + (i * 360 / 14) + "deg;--d:" + (115 + (i % 3) * 28) + "px;animation-delay:" + ((i % 5) * 0.08) + 's"></i>';
  var s = D.createElement("div");
  s.id = "azsplash";
  s.innerHTML = '<div class="azsp-w"><i class="azsp-o"></i><i class="azsp-r"></i><i class="azsp-r b"></i><div class="azsp-c"><img src="images/az-logo2.png" alt="Azmari"></div>' + sp + "</div>";
  (D.body || D.documentElement).appendChild(s);
  function go() { s.classList.add("out"); setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 500); }
  s.addEventListener("click", go);
  setTimeout(go, 1500);
})();
