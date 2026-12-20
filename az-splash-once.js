/* AZSPLASHONCE: the opening logo cover zooms out once (no spin), fades, and never returns in this session. */
(function () {
  var KEY = 'az_splash_seen', seen = false, t0 = Date.now(), done = new WeakSet();
  try { seen = !!sessionStorage.getItem(KEY); } catch (e) {}
  var st = document.createElement('style');
  st.textContent = '@keyframes azzo{0%{transform:scale(1.9);opacity:0}25%{opacity:1}100%{transform:scale(1);opacity:1}}' +
    '.az-so-logo{animation:azzo .9s ease-out 1 forwards!important;transform-origin:center}' +
    '.az-so-out{transition:opacity .4s ease;opacity:0!important;pointer-events:none!important}';
  document.head.appendChild(st);

  function isCover(e) {
    if (e.nodeType !== 1 || done.has(e) || e.id === 'azin' || e.id === 'azpe' || e.id === 'azpp') return false;
    var s = getComputedStyle(e);
    if (s.position !== 'fixed') return false;
    var r = e.getBoundingClientRect();
    if (r.width < innerWidth * 0.9 || r.height < innerHeight * 0.9) return false;
    if (!e.querySelector('img,svg')) return false;
    if ((e.textContent || '').trim().length > 30) return false;
    if (e.querySelector('input,button,select,textarea')) return false;
    return true;
  }
  function handle(e) {
    done.add(e);
    if (seen) { e.style.setProperty('display', 'none', 'important'); return; }
    try { sessionStorage.setItem(KEY, '1'); } catch (x) {}
    seen = true;
    var logo = e.querySelector('img,svg');
    e.querySelectorAll('*').forEach(function (n) { n.style.setProperty('animation', 'none', 'important'); });
    e.style.setProperty('animation', 'none', 'important');
    logo.style.removeProperty('animation');
    logo.classList.add('az-so-logo');
    setTimeout(function () { e.classList.add('az-so-out'); }, 1000);
    setTimeout(function () { e.style.setProperty('display', 'none', 'important'); }, 1500);
  }
  function scan() {
    if (Date.now() - t0 > 6000) return;
    document.querySelectorAll('body>*,html>*').forEach(function (e) { if (isCover(e)) handle(e); });
  }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  var iv = setInterval(function () { scan(); if (Date.now() - t0 > 6000) clearInterval(iv); }, 150);
  scan();
})();
