/* az-newtag v1: NEW tag on every post for 5 days */
(function () {
  "use strict";
  var MS = 5 * 864e5;
  var st = document.createElement("style");
  st.textContent = ".az-newtag{position:absolute;top:-8px;left:14px;z-index:2;padding:3px 9px;border-radius:999px;background:linear-gradient(90deg,#00c6ff,#0a66ff);color:#fff;font:800 11px/1.2 system-ui,sans-serif;letter-spacing:.8px;box-shadow:0 0 10px rgba(0,198,255,.7);pointer-events:none}";
  st.textContent += '/*azn-fix*/.az-newtag{top:8px!important;left:auto!important;right:12px!important;background:none!important;box-shadow:none!important;padding:0!important;border-radius:0!important;color:#5ee1ff!important;font-size:11px!important;text-shadow:0 0 6px rgba(0,198,255,.9),0 1px 2px rgba(0,0,0,.6)}';
  document.head.appendChild(st);
  function fresh(row, dt) {
    var t = Date.parse((row && row.created_at) || dt || "");
    return !!t && Date.now() - t >= -864e5 && Date.now() - t < MS;
  }
  function mark(html) {
    var tp = document.createElement("template");
    tp.innerHTML = html;
    var r = tp.content.firstElementChild;
    if (!r || r.querySelector(".az-newtag")) return html;
    if (!r.style.position) r.style.position = "relative";
    var b = document.createElement("span");
    b.className = "az-newtag"; b.textContent = "NEW";
    r.insertBefore(b, r.firstChild);
    return tp.innerHTML;
  }
  var tries = 0, wait = setInterval(function () {
    var o = window.azNeonPost;
    if (typeof o !== "function" || !window.__cardsnew) { if (++tries > 200) clearInterval(wait); return; }
    clearInterval(wait);
    if (o.__newtag) return;
    var w = function (row, d, kind, title, desc, loc, con, dt) {
      var html = o.apply(this, arguments);
      try { if (typeof html === "string" && fresh(row, dt)) return mark(html); } catch (x) {}
      return html;
    };
    for (var k in o) { try { w[k] = o[k]; } catch (x) {} }
    w.__newtag = 1;
    window.azNeonPost = w;
  }, 50);
})();
