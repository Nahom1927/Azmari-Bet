/* AZOLDBTN v2: permanently hide old pink/white buttons on band cards. Display only. */
(function () {
  var st = document.createElement('style');
  st.textContent = '#view .azb-card .azc-b,#view .azb-card [data-aznold]{display:none!important}';
  document.head.appendChild(st);
  var KEEP = '.aze-b,.bnd-b,.azn-tab,.azn-call,.az-callnow,.azb-edpic,.azb-regnext,#azb-mybtn,.azb-sl,.av,.l,.m,.s,[data-azb="map"],[data-bmap]';
  var OLD = /^[^\p{L}]*(book now|chat\s*\/\s*book|call)\s*$/iu;
  var raf = 0;
  function rgba(s) { var m = String(s).match(/[\d.]+/g) || []; return { r: +m[0], g: +m[1], b: +m[2], a: m[3] === undefined ? 1 : +m[3] }; }
  function pinkOrWhite(c) {
    if (c.a < 0.5) return false;
    if (c.r >= 235 && c.g >= 235 && c.b >= 235) return true;
    return c.r >= 200 && c.b >= 100 && c.g <= 170 && c.r - c.g > 60;
  }
  function run() {
    raf = 0;
    try {
      document.querySelectorAll('#view .azb-card button,#view .azb-card a').forEach(function (b) {
        if (b.hasAttribute('data-aznold') || b.matches(KEEP) || b.closest(KEEP.split(',').slice(0, 3).join(','))) return;
        var t = (b.textContent || '').trim();
        var old = OLD.test(t) || pinkOrWhite(rgba(getComputedStyle(b).backgroundColor));
        if (old) b.setAttribute('data-aznold', '1');
      });
    } catch (e) {}
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(run); })
    .observe(document.documentElement, { childList: true, subtree: true });
  setInterval(run, 1500); setTimeout(run, 500);
})();
