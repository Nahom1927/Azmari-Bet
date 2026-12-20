/* AZINSTALLNOTE: website = notice when the APK download starts and when the user returns; app = one-time welcome notice. */
(function () {
  var st = document.createElement('style');
  st.textContent = '#azin{position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:2147483000;max-width:420px;margin:0 auto;background:#0b1a45;border:1px solid #2ad0ff;border-radius:16px;padding:14px 16px;color:#fff;font:600 14px/1.45 system-ui,"Noto Sans Ethiopic",sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.5)}' +
    '#azin b{display:block;font-size:15px;margin-bottom:4px;color:#2ad0ff}#azin button{margin-top:10px;width:100%;padding:11px;border:0;border-radius:12px;background:linear-gradient(90deg,#2ad0ff,#1a8cff);color:#04121f;font:800 14px system-ui}';
  document.head.appendChild(st);

  function note(title, text, ms) {
    var old = document.getElementById('azin'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'azin';
    d.innerHTML = '<b></b><span></span><button type="button">OK</button>';
    d.querySelector('b').textContent = title; d.querySelector('span').textContent = text;
    d.querySelector('button').onclick = function () { d.remove(); };
    document.body.appendChild(d);
    if (ms) setTimeout(function () { if (d.parentNode) d.remove(); }, ms);
  }

  var native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());

  if (native) {
    try {
      if (!localStorage.getItem('az_welcome_done')) {
        localStorage.setItem('az_welcome_done', '1');
        setTimeout(function () { note('Azmari installed \u2713', 'Welcome! The app is ready. You can delete the downloaded installer file to save space.', 9000); }, 2500);
      }
    } catch (e) {}
    return;
  }

  var waiting = false;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*=".apk"]');
    if (!a) return;
    waiting = true;
    note('Download started', 'Your phone is downloading the app. Pull down the top bar to watch it.', 7000);
  }, true);

  document.addEventListener('visibilitychange', function () {
    if (document.hidden || !waiting) return;
    waiting = false;
    setTimeout(function () {
      note('Download complete?', 'Open the finished file azmari.apk from your notifications or Downloads, tap Install, and allow "Install unknown apps" if your phone asks. If you installed an older version, uninstall it first.', 0);
    }, 600);
  });
})();
