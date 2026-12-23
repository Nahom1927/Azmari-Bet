/* AZNARROWNAV: on PC (>=900px) the left menu is 50% narrower and the content shifts left to match. */
(function () {
  var MQ = window.matchMedia('(min-width:900px)'), t = 0, orig = null;
  var st = document.createElement('style');
  st.textContent = '@media(min-width:900px){html body #nav .azn-fit{font-size:12px!important;gap:4px!important;padding-left:4px!important;padding-right:4px!important}}';
  document.head.appendChild(st);
  function run() {
    var nav = document.getElementById('nav'); if (!nav || !MQ.matches) return;
    if (!orig) { orig = nav.offsetWidth; if (orig < 80) { orig = null; return; } }
    var half = Math.round(orig / 2);
    nav.style.setProperty('width', half + 'px', 'important');
    nav.style.setProperty('min-width', half + 'px', 'important');
    nav.style.setProperty('max-width', half + 'px', 'important');
    nav.querySelectorAll('button,a').forEach(function (b) { b.classList.add('azn-fit'); });
    ['app', 'view'].map(function (i) { return document.getElementById(i); })
      .concat([document.querySelector('main'), document.body]).forEach(function (e) {
        if (!e || e === nav) return;
        var s = getComputedStyle(e);
        ['marginLeft', 'paddingLeft', 'left'].forEach(function (p) {
          var v = parseFloat(s[p]);
          if (v && Math.abs(v - orig) < 6 && !e.__azn) {
            e.style.setProperty(p.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }), half + 'px', 'important');
            e.__azn = 1;
          }
        });
      });
  }
  function q() { clearTimeout(t); t = setTimeout(run, 300); }
  new MutationObserver(q).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('resize', function () { orig = null; location.reload(); }, { once: true });
  q();
})();
