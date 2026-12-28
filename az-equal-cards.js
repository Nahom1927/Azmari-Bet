/* AZEQUAL v2: on PC (>=900px) cards in the same visual row get equal height. Phones unchanged. */
(function () {
  var MQ = window.matchMedia('(min-width:900px)'), t = 0;
  function run() {
    var cs = [].slice.call(document.querySelectorAll('.azb-card'));
    cs.forEach(function (c) { c.style.minHeight = ''; });
    if (!MQ.matches) return;
    var rows = [];
    cs.forEach(function (c) {
      if (!c.offsetHeight) return;
      var top = Math.round(c.getBoundingClientRect().top + window.scrollY);
      var r = rows.filter(function (x) { return Math.abs(x.top - top) < 4; })[0];
      if (!r) { r = { top: top, items: [] }; rows.push(r); }
      r.items.push(c);
    });
    rows.forEach(function (r) {
      if (r.items.length < 2) return;
      var m = 0;
      r.items.forEach(function (c) { m = Math.max(m, c.offsetHeight); });
      r.items.forEach(function (c) { c.style.minHeight = m + 'px'; });
    });
  }
  function q() { clearTimeout(t); t = setTimeout(run, 250); }
  new MutationObserver(q).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('resize', q);
  window.addEventListener('load', q);
  setInterval(run, 5000);
  q();
})();
