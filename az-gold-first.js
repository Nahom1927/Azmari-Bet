/* AZGOLDFIRST: in Bands, the picture banner sits directly under the Gold post. */
(function () {
  function isBanner(e) {
    if (!e || e.offsetHeight < 120 || e.textContent.trim().length > 150) return false;
    return e.tagName === 'IMG' || !!e.querySelector('img') || /hero|azsl|slide|banner/i.test(e.id + ' ' + e.className) ||
      getComputedStyle(e).backgroundImage.indexOf('url(') === 0;
  }
  function run() {
    var g = document.querySelector('.azb-gold, .azg-badge');
    if (!g) return;
    var node = g.closest('.azb-card') || g.parentElement;
    for (var i = 0; node && node !== document.body && i < 3; i++, node = node.parentElement) {
      var p = node.previousElementSibling;
      if (isBanner(p)) { node.after(p); return; }
    }
  }
  new MutationObserver(run).observe(document.documentElement, { childList: true, subtree: true });
  setInterval(run, 1500);
})();
