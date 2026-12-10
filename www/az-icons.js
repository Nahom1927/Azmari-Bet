/* az-icons.js - back arrow and X without box/circle (Instagram style) */
(function () {
  var GLYPH = /^[\s←‹<❮❬〈⟵↩←×✕✖✗✘xX]{1,3}$/;
  var NAME = /(^|[\s_-])(back|close|cls|bk|x)([\s_-]|$)/i;
  var SEL = 'button,[role=button],a,[onclick],.x,.cls,.bk,[class*="back" i],[class*="close" i]';
  function isIcon(el) {
    if (el.hasAttribute('data-azico')) return false;
    var r = el.getBoundingClientRect();
    if (!r.width || r.width > 72 || r.height > 72) return false;
    var t = (el.textContent || '').trim();
    if (t && GLYPH.test(t) && t.length <= 2) return true;
    var lab = (el.getAttribute('aria-label') || '') + ' ' + (el.className && el.className.baseVal === undefined ? el.className : '') + ' ' + (el.id || '');
    if (!t && el.querySelector('svg') && NAME.test(lab)) return true;
    if (NAME.test(lab) && t.length <= 2) return true;
    return false;
  }
  function scan() {
    document.querySelectorAll(SEL).forEach(function (el) {
      try { if (isIcon(el)) el.setAttribute('data-azico', '1'); } catch (e) {}
    });
  }
  var t;
  function later() { clearTimeout(t); t = setTimeout(function () { (window.requestIdleCallback || setTimeout)(scan); }, 250); }
  function start() {
    scan();
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
