/* az-jobs-clean v4: calm Jobs page only. Stops card animation and the twinkling stars while Jobs is open. */
(function () {
  "use strict";
  var st = document.createElement("style");
  st.textContent =
    "html .azb-card.azj,html .azb-card.azj *,html .azb-card.azj::before,html .azb-card.azj::after," +
    "html .azb-card.azj *::before,html .azb-card.azj *::after{animation:none!important}" +
    "html.azj-calm .stars,html.azj-calm .stars.b{animation:none!important}";
  document.head.appendChild(st);

  function mark(html) {
    var tp = document.createElement("template");
    tp.innerHTML = html;
    var r = tp.content.firstElementChild;
    if (!r) return html;
    var tag = r.querySelector(".azb-tag");
    if (!tag || !/job/i.test(tag.textContent)) return html;
    r.classList.add("azj");
    return tp.innerHTML;
  }
  var tries = 0, wait = setInterval(function () {
    var o = window.azNeonPost;
    if (typeof o !== "function" || !window.__cardsnew) { if (++tries > 200) clearInterval(wait); return; }
    clearInterval(wait);
    if (o.__jobsclean) return;
    var w = function () {
      var html = o.apply(this, arguments);
      try { if (typeof html === "string") return mark(html); } catch (e) {}
      return html;
    };
    for (var k in o) { try { w[k] = o[k]; } catch (e) {} }
    w.__jobsclean = 1;
    window.azNeonPost = w;
  }, 50);

  function visible(e) { return !!(e && e.offsetParent !== null && e.getBoundingClientRect().height > 0); }
  function onJobs() {
    var t = document.querySelectorAll(".azb-tag"), i;
    for (i = 0; i < t.length; i++) if (/job/i.test(t[i].textContent) && visible(t[i])) return true;
    var b = document.querySelectorAll("button,a,span,div"), s;
    for (i = 0; i < b.length; i++) {
      if (b[i].children.length) continue;
      s = (b[i].textContent || "").trim();
      if ((s === "Job seekers" || s === "Job offers") && visible(b[i])) return true;
    }
    return false;
  }
  function tick() { try { document.documentElement.classList.toggle("azj-calm", onJobs()); } catch (e) {} }
  setInterval(tick, 500);
  tick();
})();

/* azj-slide: freeze the photo slideshow on its first photo, only while the Jobs page is open */
(function () {
  "use strict";
  var st = document.createElement("style");
  st.textContent =
    "html.azj-calm .azu-sl{opacity:0!important;transition:none!important}" +
    "html.azj-calm .azu-sl.azj-first{opacity:1!important}" +
    "html.azj-calm .azu-sl .azu-bg{animation:none!important}";
  document.head.appendChild(st);
  function pin() {
    if (!document.documentElement.classList.contains("azj-calm")) return;
    var all = document.querySelectorAll(".azu-sl"), i, p, seen = [];
    for (i = 0; i < all.length; i++) {
      p = all[i].parentElement;
      if (seen.indexOf(p) < 0) { seen.push(p); all[i].classList.add("azj-first"); }
      else all[i].classList.remove("azj-first");
    }
  }
  setInterval(pin, 400);
})();
