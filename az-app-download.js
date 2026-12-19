/* AZAPPDL v2: every open/refresh in a browser suggests installing the app. Hidden inside the installed app. */
(function () {
  var APK = 'https://github.com/Nahom1927/Azmari-Bet/releases/download/apk-latest/azmari.apk';
  var ua = navigator.userAgent, android = /Android/i.test(ua), ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  try {
    if (!android && !ios) return;
    if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) return;
    if ((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone) return;
  } catch (e) {}
  function show() {
    if (document.getElementById('az-appdl')) return;
    var d = document.createElement('div'); d.id = 'az-appdl';
    d.style.cssText = 'position:fixed;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 72px);z-index:99998;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:16px;background:#06142e;border:1px solid #22c55e;color:#fff;font:600 13px system-ui,sans-serif;box-shadow:0 8px 26px rgba(0,0,0,.5)';
    var ic = document.createElement('img'); ic.src = 'icons/icon-192.png'; ic.alt = ''; ic.style.cssText = 'width:36px;height:36px;border-radius:9px;flex:none';
    var t = document.createElement('span'); t.style.flex = '1';
    t.textContent = android ? 'Install the Azmari app for a faster, better experience' : 'Add the Azmari app to your Home Screen';
    var b = document.createElement(android ? 'a' : 'button');
    b.textContent = 'Install';
    b.style.cssText = 'padding:9px 14px;border:0;border-radius:12px;background:linear-gradient(90deg,#2ad0ff,#1a8cff);color:#04121f;font:800 13px system-ui,sans-serif;text-decoration:none;cursor:pointer';
    if (android) { b.href = APK; }
    else {
      b.type = 'button';
      b.onclick = function () {
        t.textContent = 'Tap the Share button in Safari, then "Add to Home Screen".';
        b.remove();
      };
    }
    var x = document.createElement('button'); x.type = 'button'; x.textContent = '\u2715'; x.setAttribute('aria-label', 'Close');
    x.style.cssText = 'border:0;background:none;color:#fff;font-size:16px;padding:6px;cursor:pointer';
    x.onclick = function () { d.remove(); };
    d.appendChild(ic); d.appendChild(t); d.appendChild(b); d.appendChild(x);
    document.body.appendChild(d);
  }
  if (document.body) setTimeout(show, 1500); else document.addEventListener('DOMContentLoaded', function () { setTimeout(show, 1500); });
})();
