/* AZVERSE: Welcome banner subtitle = Proverbs 9:10, in the selected language, never wider than the "Welcome" title. */
(function () {
  var V = {
    en: "The fear of the Lord is the beginning of wisdom!",
    am: "የጥበብ መጀመሪያ እግዚአብሔርን መፍራት ነው!",
    om: "Waaqayyoon sodaachuun jalqaba ogummaati!",
    so: "Rabbiga ka cabsashadiisa waa bilowga xikmadda!",
    ti: "ፍርሃት እግዚኣብሔር መጀመርታ ጥበብ እዩ!",
    ar: "بداءة الحكمة مخافة الرب!",
    zh: "敬畏耶和华是智慧的开端！",
    fr: "La crainte du Seigneur est le commencement de la sagesse !",
    es: "El temor del Señor es el principio de la sabiduría."
  };
  var raf = 0;
  function code() {
    var l = "en";
    try { l = lang; } catch (e) {}
    if (l === "sgw") l = "am";
    return V[l] ? l : "en";
  }
  function titleWidth(h) {
    var t = h.querySelector(".wrow h2") || h.querySelector("h2");
    if (!t) return 0;
    var r = document.createRange();
    r.selectNodeContents(t);
    return Math.round(r.getBoundingClientRect().width);
  }
  function run() {
    raf = 0;
    var h = document.querySelector(".hero");
    if (!h) return;
    var p = h.querySelector("p.azverse");
    if (!p) {
      var ps = h.querySelectorAll(":scope > p");
      for (var i = 0; i < ps.length; i++) {
        if (/Music for Ethiopia/i.test(ps[i].textContent)) { p = ps[i]; p.className = (p.className + " azverse").trim(); break; }
      }
    }
    if (!p) return;
    var c = code(), txt = V[c];
    if (p.textContent !== txt) p.textContent = txt;
    var dir = c === "ar" ? "rtl" : "ltr";
    if (p.getAttribute("dir") !== dir) p.setAttribute("dir", dir);
    var w = titleWidth(h);
    if (w > 40) {
      var mw = Math.max(w, 120) + "px";
      if (p.style.maxWidth !== mw) p.style.maxWidth = mw;
    }
    var s = p.style;
    if (s.fontSize !== "12px") s.fontSize = "12px";
    if (s.lineHeight !== "1.3") s.lineHeight = "1.3";
    if (s.overflowWrap !== "break-word") s.overflowWrap = "break-word";
    s.setProperty("text-wrap", "balance");
  }
  function sched() { if (!raf) raf = requestAnimationFrame(run); }
  new MutationObserver(sched).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("resize", sched);
  window.addEventListener("load", function () { sched(); setTimeout(run, 500); setTimeout(run, 1500); });
  document.addEventListener("change", function (e) { if (e.target && e.target.id === "lang") setTimeout(run, 80); });
})();
