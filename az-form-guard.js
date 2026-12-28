/* AZFORM: one banner at a time, required-field + phone checks, pulsing "Optimizing" status (Store ad form only). */
(function () {
  var st = document.createElement('style');
  st.textContent = '@keyframes azpulse{0%,100%{opacity:1}50%{opacity:.3}}' +
    '#aznote{position:fixed;left:12px;right:12px;bottom:84px;z-index:2147483647;padding:14px 16px;border-radius:14px;background:#7a1f2b;color:#fff;font:15px/1.4 system-ui,sans-serif;text-align:center;box-shadow:0 8px 30px rgba(0,0,0,.5)}' +
    '#aznote.busy{background:#0b5cad;animation:azpulse 1s infinite}' +
    '.azbusy .azp-prev img{animation:azpulse 1s infinite}.azbad{outline:2px solid #ff6b6b!important}';
  document.head.appendChild(st);
  var box = null, timer = 0, cur = '', vp = null, nextF = window.fetch.bind(window);
  function d9(x) { return String(x || '').replace(/\D/g, '').slice(-9); }
  function hide() { clearTimeout(timer); if (box) { box.remove(); box = null; } cur = ''; document.documentElement.classList.remove('azbusy'); }
  function show(m, busy) {
    if (box && cur === m) return;
    cur = m;
    if (!box) { box = document.createElement('div'); box.id = 'aznote'; (document.body || document.documentElement).appendChild(box); }
    box.className = busy ? 'busy' : ''; box.textContent = m;
    document.documentElement.classList.toggle('azbusy', !!busy);
    clearTimeout(timer); timer = setTimeout(hide, busy ? 45000 : 5000);
  }
  window.azNote = function (m) { show(m); };
  function loadVp() { try { if (window.azPhone) window.azPhone.get().then(function (p) { vp = p || null; }, function () {}); } catch (e) {} }
  setTimeout(loadVp, 3000); setInterval(loadVp, 30000);

  function check(form) {
    var fe = form.elements, req = [['title', 'the title'], ['price', 'the price'], ['city', 'the city'], ['phone', 'your phone number']];
    form.querySelectorAll('.azbad').forEach(function (x) { x.classList.remove('azbad'); });
    for (var i = 0; i < req.length; i++) {
      var f = fe[req[i][0]]; if (!f) continue;
      var v = String(f.value || '').trim();
      if (!v || (req[i][0] === 'price' && !(Number(v) > 0))) { f.classList.add('azbad'); try { f.focus(); } catch (e) {} return 'Please fill in ' + req[i][1] + '.'; }
    }
    var prev = form.querySelector('.azp-prev');
    if (prev && prev.children.length < 1) return 'Please add at least one photo.';
    var ph = fe.phone && fe.phone.value;
    if (vp && ph && d9(ph) !== d9(vp)) { fe.phone.classList.add('azbad'); return 'The phone number in your ad (' + String(ph).trim() + ') is not your Telegram-verified number (' + vp + '). Please use your verified number.'; }
    return '';
  }
  function guard(e, form) {
    if (!form || !form.querySelector || !form.querySelector('.azp-panel')) return;
    var m = check(form);
    if (m) { e.preventDefault(); e.stopImmediatePropagation(); show(m); } else show('Optimizing your photos…', true);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button');
    if (b && /submit ad/i.test(b.textContent || '')) guard(e, b.form || b.closest('form'));
  }, true);
  document.addEventListener('submit', function (e) { guard(e, e.target); }, true);
  addEventListener('unhandledrejection', function () { if (box && box.className === 'busy') hide(); });

  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '', p = nextF(input, init);
    if (init && String(init.method).toUpperCase() === 'POST' && /\/rest\/v1\/azs_listings(\?|$)/.test(url)) {
      var off = function () { if (box && box.className === 'busy') hide(); };
      p.then(off, off);
    }
    return p;
  };
})();
