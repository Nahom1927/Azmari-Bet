/* welcome music: plays once per visit after the first tap (phones block autoplay) */
(function () {
  try { if (sessionStorage.getItem('azws')) return; } catch (e) {}
  function go() {
    try { sessionStorage.setItem('azws', '1'); } catch (e) {}
    var a = new Audio('welcome.m4a?v=1');
    a.volume = 0.5;
    a.play().catch(function () {});
  }
  ['pointerdown', 'keydown'].forEach(function (ev) {
    document.addEventListener(ev, go, { once: true, passive: true });
  });
})();
