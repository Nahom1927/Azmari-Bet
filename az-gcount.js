/* unread number on each card's Group button */
(function () {
  var D = document, rows = [], Q = '[data-aze="group"],[data-bnd="group"]';
  function seen() { try { return JSON.parse(localStorage.getItem("azg-seen")) || {}; } catch (e) { return {}; } }
  function paint() {
    var s = seen();
    D.querySelectorAll(Q).forEach(function (b) {
      var k = b.getAttribute("data-aze-id"), i = b.querySelector(".azg-n");
      var n = rows.filter(function (r) { return r.key === k && Date.parse(r.at) > (s[k] || 0); }).length;
      if (!n) { if (i) i.remove(); return; }
      if (!i) {
        i = D.createElement("i"); i.className = "azg-n"; b.appendChild(i);
        b.style.setProperty("position", "relative", "important");
        b.style.setProperty("overflow", "visible", "important");
        i.style.cssText = "position:absolute;top:-6px;right:-3px;min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;border-radius:9px;background:#ed4956;color:#fff;font:700 11px/18px system-ui;text-align:center;z-index:3";
      }
      if (i.textContent !== String(n)) i.textContent = n;
    });
  }
  function load() {
    var c = window.azSupabase; if (!c || D.hidden) return;
    c.rpc("az_group_recent").then(function (r) { if (Array.isArray(r.data)) { rows = r.data; paint(); } });
  }
  window.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(Q); if (!b) return;
    var s = seen(); s[b.getAttribute("data-aze-id")] = Date.now();
    try { localStorage.setItem("azg-seen", JSON.stringify(s)); } catch (x) {}
    paint();
  }, true);
  setTimeout(load, 3000); setInterval(load, 15000); setInterval(paint, 1000);
})();
