/* az-drag-circles v1: floating round buttons can be dragged and remember their place. A tap still clicks. */
(function () {
  "use strict";
  var D = document, KEY = "az_circle_pos", pos = {};
  try { pos = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(pos)); } catch (e) {} }
  function isCircle(el) {
    var s = getComputedStyle(el);
    if (s.position !== "fixed" || s.display === "none" || s.visibility === "hidden") return false;
    var r = el.getBoundingClientRect();
    if (r.width < 32 || r.width > 80 || Math.abs(r.width - r.height) > 6) return false;
    var br = parseFloat(s.borderTopLeftRadius) || 0;
    return String(s.borderTopLeftRadius).indexOf("%") > -1 ? br >= 40 : br >= r.width / 2 - 3;
  }
  function keyOf(el, i) { return el.id ? "#" + el.id : (String(el.className).split(/\s+/)[0] || el.tagName) + "@" + i; }
  function clamp(el, x, y) {
    el.style.translate = x + "px " + y + "px";
    var r = el.getBoundingClientRect(), dx = 0, dy = 0, m = 4;
    if (r.left < m) dx = m - r.left;
    if (r.right > innerWidth - m) dx = innerWidth - m - r.right;
    if (r.top < m) dy = m - r.top;
    if (r.bottom > innerHeight - m) dy = innerHeight - m - r.bottom;
    if (dx || dy) { x += dx; y += dy; el.style.translate = x + "px " + y + "px"; }
    return [x, y];
  }
  function attach(el, key) {
    el.setAttribute("data-azdrag", "1");
    el.style.touchAction = "none";
    var base = pos[key] || [0, 0];
    if (base[0] || base[1]) base = clamp(el, base[0], base[1]);
    var sx, sy, ox, oy, moving = false, down = false, blockClick = false;
    el.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      down = true; moving = false; sx = e.clientX; sy = e.clientY;
      var p = pos[key] || [0, 0]; ox = p[0]; oy = p[1];
    });
    el.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moving && Math.abs(dx) + Math.abs(dy) < 8) return;
      if (!moving) { moving = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} }
      pos[key] = clamp(el, ox + dx, oy + dy);
      e.preventDefault();
    });
    function end() {
      if (!down) return;
      down = false;
      if (moving) { blockClick = true; setTimeout(function () { blockClick = false; }, 350); save(); }
      moving = false;
    }
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("click", function (e) {
      if (blockClick) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
  }
  function scan() {
    var list = D.querySelectorAll("body > *, body > * > *"), i, n = 0;
    for (i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.getAttribute("data-azdrag") || el.tagName === "SCRIPT" || el.tagName === "STYLE") continue;
      try { if (isCircle(el)) attach(el, keyOf(el, n++)); } catch (e) {}
    }
  }
  setInterval(scan, 1500);
  setTimeout(scan, 600);
  addEventListener("resize", function () {
    var a = D.querySelectorAll("[data-azdrag]"), i;
    for (i = 0; i < a.length; i++) { var m = /translate/.test(a[i].style.cssText) ? a[i].style.translate.split(" ") : [0, 0]; clamp(a[i], parseFloat(m[0]) || 0, parseFloat(m[1]) || 0); }
  });
})();

/* azdrag-soft: slightly transparent floating circles */
(function () {
  var st = document.createElement("style");
  st.textContent =
    "html [data-azdrag]{opacity:.7!important;transition:opacity .15s ease}" +
    "html [data-azdrag]:active{opacity:1!important}";
  document.head.appendChild(st);
})();
