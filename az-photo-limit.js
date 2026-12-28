/* AZLIMIT: text only. Never blocks, trims or disables the photo picker. */
(function () {
  var MAX = 5, box = null, t = 0, raf = 0;
  function clear() { clearTimeout(t); if (box) { box.remove(); box = null; } }
  function say(m) {
    clear();
    box = document.createElement('div'); box.textContent = m;
    box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:84px;z-index:2147483647;pointer-events:none;padding:14px 16px;border-radius:14px;background:#7a1f2b;color:#fff;font:15px/1.4 system-ui,sans-serif;text-align:center;box-shadow:0 8px 30px rgba(0,0,0,.5)';
    (document.body || document.documentElement).appendChild(box);
    t = setTimeout(clear, 4000);
  }
  function count(p) { var v = p.querySelector('.azp-prev'); return v ? (v.querySelectorAll('img').length || v.children.length) : 0; }
  function refresh() {
    raf = 0;
    document.querySelectorAll('.azp-panel').forEach(function (p) {
      p.querySelectorAll('input[type=file]').forEach(function (i) { if (i.disabled) i.disabled = false; });
      var n = count(p), c = p.querySelector('.az-count'), v = p.querySelector('.azp-prev');
      if (!c) { c = document.createElement('div'); c.className = 'az-count'; c.style.cssText = 'font-size:13px;margin:6px 0;opacity:.9'; (v && v.parentNode ? v.parentNode : p).insertBefore(c, v ? v.nextSibling : null); }
      var txt = n + ' / ' + MAX + ' photos';
      if (c.textContent !== txt) c.textContent = txt;
      c.style.color = n >= MAX ? '#22c55e' : '';
    });
  }
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || el.type !== 'file' || !el.files || !el.closest) return;
    var p = el.closest('.azp-panel') || (el.form && el.form.querySelector('.azp-panel'));
    if (!p) return;
    var left = Math.max(0, MAX - count(p));
    if (el.files.length > left) say('Maximum ' + MAX + ' photos per ad. Only the first ' + MAX + ' will be used.'); else clear();
    setTimeout(refresh, 250);
  }, true);
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(refresh); }).observe(document.documentElement, { childList: true, subtree: true });
})();
