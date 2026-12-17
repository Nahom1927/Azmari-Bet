/* AZLIMIT: max 5 photos. Message only when the pick is really over the free slots; shown once, auto-hides. */
(function () {
  var MAX = 5, box = null, t = 0;
  function clear() { clearTimeout(t); if (box) { box.remove(); box = null; } }
  function say(m) {
    clear();
    box = document.createElement('div'); box.id = 'azlimit'; box.textContent = m;
    box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:84px;z-index:2147483647;padding:14px 16px;border-radius:14px;background:#7a1f2b;color:#fff;font:15px/1.4 system-ui,sans-serif;text-align:center;box-shadow:0 8px 30px rgba(0,0,0,.5)';
    (document.body || document.documentElement).appendChild(box);
    t = setTimeout(clear, 4000);
  }
  function count(p) { var n = p.querySelectorAll('img').length; return n || p.children.length; }
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || el.type !== 'file' || !el.files || !el.closest) return;
    var panel = el.closest('.azp-panel') || (el.form && el.form.querySelector('.azp-panel'));
    if (!panel) return;
    var prev = panel.querySelector('.azp-prev'), left = Math.max(0, MAX - (prev ? count(prev) : 0));
    if (el.files.length > left) {
      say(left ? 'You can add ' + left + ' more photo' + (left > 1 ? 's' : '') + ' (maximum ' + MAX + '). Extra photos were not added.'
               : 'Maximum ' + MAX + ' photos. Remove one to add another.');
    } else clear();
  }, true);
})();
