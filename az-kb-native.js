/* AZKBNATIVE: in the installed app, lift the login card above the keyboard (no page resize). */
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var st = document.createElement('style');
  st.textContent =
    'html #azu{bottom:var(--azkb,0px)!important;top:0!important;height:auto!important}' +
    'html #azu .c{max-height:calc(100% - 12px)!important;overflow-y:auto!important}';
  document.head.appendChild(st);
  var K = C.Plugins && C.Plugins.Keyboard, r = document.documentElement;
  if (!K || !K.addListener) return;
  function set(h) { r.style.setProperty('--azkb', (h || 0) + 'px'); }
  K.addListener('keyboardWillShow', function (e) { set(e.keyboardHeight); });
  K.addListener('keyboardDidShow', function (e) { set(e.keyboardHeight); });
  K.addListener('keyboardWillHide', function () { set(0); });
  document.addEventListener('focusin', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('#azu')) setTimeout(function () { try { t.scrollIntoView({ block: 'center' }); } catch (x) {} }, 350);
  });
})();
