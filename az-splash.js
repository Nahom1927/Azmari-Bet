(function () {
  "use strict";
  var D = document;
  if (D.getElementById("azsplash")) return;
  /* only when the app is opened, not on refresh or when coming back from another page */
  try { if (sessionStorage.getItem("az_opened")) return; sessionStorage.setItem("az_opened", "1"); } catch (e) {}
  var Z = "min(52vw,250px)";
  var css =
    "#azsplash{position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;overflow:hidden;background:radial-gradient(circle at 50% 45%,rgba(0,40,70,.55),rgba(0,0,0,.86));-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);opacity:1}" +
    "#azsplash.f{opacity:0;pointer-events:none;-webkit-transition:opacity .3s ease;transition:opacity .3s ease}" +
    ".azsp-w{position:relative;width:" + Z + ";height:" + Z + ";flex:none;-webkit-transform-origin:50% 50%;transform-origin:50% 50%}" +
    "#azsplash.z .azsp-o,#azsplash.z .azsp-r,#azsplash.z .azsp-s{display:none}" +
    ".azsp-c{position:absolute;top:6%;left:6%;right:6%;bottom:6%;border-radius:50%;background:#000;border:2.5px solid #19d9ff;overflow:hidden;animation:azspin .45s cubic-bezier(.2,.9,.3,1.15) both,azspglow .8s ease-in-out .45s infinite alternate}" +
    ".azsp-i{position:absolute;top:8%;left:8%;right:8%;bottom:8%;border-radius:50%;background:url(img/splash-logo.png?v=2) center center / contain no-repeat}" +
    ".azsp-r{position:absolute;top:-12%;left:-12%;right:-12%;bottom:-12%;border-radius:50%;border:2px solid rgba(0,207,255,.7);box-shadow:0 0 16px rgba(0,207,255,.6);opacity:0;animation:azsprip .9s ease-out infinite}.azsp-r.b{animation-delay:.45s}" +
    ".azsp-o{position:absolute;top:-20%;left:-20%;right:-20%;bottom:-20%;border-radius:50%;border:2px dashed rgba(0,207,255,.55);animation:azspspin 3s linear infinite}" +
    ".azsp-s{position:absolute;left:50%;top:50%;width:5px;height:5px;margin:-2.5px;border-radius:50%;background:#7ff0ff;box-shadow:0 0 8px #00cfff;opacity:0;animation:azspsp .8s ease-out infinite}" +
    "@keyframes azspin{0%{opacity:0;transform:scale(.3) rotate(-90deg)}100%{opacity:1;transform:none}}" +
    "@keyframes azspglow{from{box-shadow:0 0 8px rgba(0,207,255,.5)}to{box-shadow:0 0 26px rgba(0,207,255,.95)}}" +
    "@keyframes azsprip{0%{opacity:.85;transform:scale(.75)}100%{opacity:0;transform:scale(1.45)}}" +
    "@keyframes azspspin{to{transform:rotate(360deg)}}" +
    "@keyframes azspsp{0%{opacity:0;transform:rotate(var(--a)) translateX(40px)}15%{opacity:1}100%{opacity:0;transform:rotate(var(--a)) translateX(var(--d))}}";
  var st = D.createElement("style");
  st.textContent = css;
  (D.head || D.documentElement).appendChild(st);
  var sp = "";
  for (var i = 0; i < 12; i++) sp += '<i class="azsp-s" style="--a:' + (i * 30) + "deg;--d:" + (110 + (i % 3) * 26) + "px;animation-delay:" + ((i % 4) * 0.06) + 's"></i>';
  var s = D.createElement("div");
  s.id = "azsplash";
  s.innerHTML = '<div class="azsp-w"><i class="azsp-o"></i><i class="azsp-r"></i><i class="azsp-r b"></i><div class="azsp-c"><div class="azsp-i"></div></div>' + sp + "</div>";
  (D.body || D.documentElement).appendChild(s);
  var w = s.firstChild, gone = false;
  function rm() { if (s.parentNode) s.parentNode.removeChild(s); }
  function fade() { if (gone) return; gone = true; s.classList.add("f"); setTimeout(rm, 340); }
  function zoom() {
    if (gone) return;
    var W = window.innerWidth || 400, H = window.innerHeight || 700, d = w.offsetWidth || 250;
    var k = Math.sqrt(W * W + H * H) / (d * 0.88) * 1.04;
    s.classList.add("z");
    w.style.webkitTransition = w.style.transition = "transform .5s cubic-bezier(.55,0,.85,.45)";
    w.style.webkitTransform = w.style.transform = "scale(" + k + ")";
    setTimeout(fade, 330);
  }
  s.addEventListener("click", fade);
  setTimeout(zoom, 550);
})();
