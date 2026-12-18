/* AZLOGINPRO: PC-only pro layout for the Welcome Back / Create Account double panel. Phones unchanged. */
(function () {
  var st = document.createElement('style');
  st.textContent = '@media (min-width:900px){' +
    '[data-azlp=box]{display:flex!important;flex-direction:row!important;align-items:stretch!important;justify-content:center!important;width:min(940px,92vw)!important;max-width:940px!important;gap:0!important;margin-left:auto!important;margin-right:auto!important}' +
    '[data-azlp=L],[data-azlp=R]{flex:1 1 0!important;width:auto!important;min-width:0!important;max-width:none!important;position:relative!important;left:auto!important;right:auto!important;top:auto!important;transform:none!important;margin:0!important;padding:34px 38px!important;box-sizing:border-box!important}' +
    '[data-azlp=L] input,[data-azlp=R] input{min-width:0!important;box-sizing:border-box!important}' +
    '[data-azlp=L] h1,[data-azlp=L] h2,[data-azlp=R] h1,[data-azlp=R] h2{font-size:28px!important;line-height:1.2!important}' +
    '[data-azlp=or]{flex:0 0 auto!important;align-self:center!important;margin:0 -24px!important;z-index:3!important;position:relative!important}' +
    '}';
  document.head.appendChild(st);

  var raf = 0;
  function has(e, t) { return (e.textContent || '').indexOf(t) >= 0; }
  function run() {
    raf = 0;
    try {
      if (document.querySelector('[data-azlp=box]')) return;
      var best = null, all = document.querySelectorAll('div');
      for (var i = 0; i < all.length; i++) {
        var e = all[i];
        if (has(e, 'Welcome Back') && has(e, 'Create Account') && has(e, 'Continue as guest')) {
          if (!best || e.getElementsByTagName('*').length < best.getElementsByTagName('*').length) best = e;
        }
      }
      if (!best) return;
      best.setAttribute('data-azlp', 'box');
      var L = null, R = null, O = null, ds = best.querySelectorAll('div');
      for (var j = 0; j < ds.length; j++) {
        var d = ds[j], w = has(d, 'Welcome Back'), c = has(d, 'Create Account');
        if (w && !c && (!L || d.getElementsByTagName('*').length > L.getElementsByTagName('*').length)) L = d;
        if (c && !w && (!R || d.getElementsByTagName('*').length > R.getElementsByTagName('*').length)) R = d;
        if (!d.children.length && /^\s*OR\s*$/.test(d.textContent)) O = d;
      }
      while (L && L.parentNode !== best) L = L.parentNode;
      while (R && R.parentNode !== best) R = R.parentNode;
      while (O && O.parentNode !== best) O = O.parentNode;
      if (L) L.setAttribute('data-azlp', 'L');
      if (R) R.setAttribute('data-azlp', 'R');
      if (O) O.setAttribute('data-azlp', 'or');
      if (L && O && L.nextSibling !== O) best.insertBefore(O, R);
    } catch (x) {}
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(run); })
    .observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(run, 500);
})();
