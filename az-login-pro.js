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

/* AZTITLE: PC only. Title centered over the login cards, close button top right. */
(function () {
  var st = document.createElement('style');
  st.textContent = '@media (min-width:900px){' +
    '[data-azlp=box]{margin-top:20px!important}' +
    '[data-azlp=title]{position:relative!important;width:max-content!important;text-align:center!important}' +
    '[data-azlp=close]{position:fixed!important;top:16px!important;right:22px!important;left:auto!important;z-index:5!important;margin:0!important}' +
    '}';
  document.head.appendChild(st);
  function has(e, t) { return (e.textContent || '').indexOf(t) >= 0; }
  function size(e) { return e.getElementsByTagName('*').length; }
  function title() {
    var box = document.querySelector('[data-azlp=box]');
    if (!box) return;
    var p = box;
    while (p && p !== document.body && !has(p, 'Succeed')) p = p.parentElement;
    if (!p || p === document.body) return;
    var T = null, X = null, all = p.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (has(e, 'Azmari') && has(e, 'Succeed') && !has(e, 'Welcome Back') && (!T || size(e) < size(T))) T = e;
      if (!e.children.length && /^\s*[\u00d7\u2715\u2716]\s*$/.test(e.textContent)) X = e.closest('button') || e;
    }
    if (!T) return;
    if (!window.matchMedia('(min-width:900px)').matches) {
      T.removeAttribute('data-azlp'); T.style.left = '';
      if (X) X.removeAttribute('data-azlp');
      return;
    }
    T.setAttribute('data-azlp', 'title');
    if (X) X.setAttribute('data-azlp', 'close');
    var b = box.getBoundingClientRect(), t = T.getBoundingClientRect();
    if (!b.width || !t.width) return;
    var d = (b.left + b.width / 2) - (t.left + t.width / 2);
    if (Math.abs(d) > 1) T.style.left = ((parseFloat(T.style.left) || 0) + d) + 'px';
  }
  setInterval(function () { try { title(); } catch (x) {} }, 300);
})();
