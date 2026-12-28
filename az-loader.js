/* Keeps the page black until the complete mixer is ready. Load it first, inside <head>. */
(function () {
  var cover = document.createElement('style');
  cover.textContent = 'html{background:#000!important}body{opacity:0!important;pointer-events:none!important}';
  document.head.appendChild(cover);
  var done = false;
  function show() {
    if (done) return;
    done = true;
    cover.remove();
  }
  function waitImages() {
    var pending = Array.prototype.filter.call(document.images, function (i) { return !i.complete; });
    if (pending.length) return setTimeout(waitImages, 200);
    show();
  }
  window.addEventListener('load', function () { setTimeout(waitImages, 1200); });
  setTimeout(show, 10000); // never stay black forever
})();
