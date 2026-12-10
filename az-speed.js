/* az-speed.js - instant taps, cached screens, compressed + auto-retry uploads */
(function () {
  'use strict';

  /* 1. Instant taps (no 300ms delay, no grey flash) */
  var st = document.createElement('style');
  st.textContent =
    'button,a,[onclick],[role=button],.tab,.card,label{touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
    'button:active,[role=button]:active{opacity:.85}';
  document.head.appendChild(st);

  /* 2. Lazy-load every image */
  function tune(img) {
    if (!img.hasAttribute('loading')) img.setAttribute('loading', 'lazy');
    if (!img.hasAttribute('decoding')) img.setAttribute('decoding', 'async');
  }
  function scan(root) {
    if (root.querySelectorAll) root.querySelectorAll('img').forEach(tune);
  }
  scan(document);
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      m.addedNodes.forEach(function (n) {
        if (n.nodeType === 1) { if (n.tagName === 'IMG') tune(n); else scan(n); }
      });
    });
  }).observe(document.documentElement, { childList: true, subtree: true });

  /* 3. Auto-compress photos before ANY upload (4MB -> ~200KB) */
  var IMG = /^image\/(jpeg|png|webp|heic|heif)$/i;
  function compress(file, max, q) {
    return createImageBitmap(file).then(function (bmp) {
      var s = Math.min(1, max / Math.max(bmp.width, bmp.height));
      var c = document.createElement('canvas');
      c.width = Math.round(bmp.width * s);
      c.height = Math.round(bmp.height * s);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      return new Promise(function (res) {
        c.toBlob(function (b) {
          if (!b || b.size >= file.size) return res(file);
          res(new File([b], file.name.replace(/\.[^.]+$/, '') + '.jpg',
            { type: 'image/jpeg', lastModified: Date.now() }));
        }, 'image/jpeg', q);
      });
    }).catch(function () { return file; });
  }
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || el.type !== 'file' || e.__azDone || !el.files || !el.files.length) return;
    var list = Array.prototype.slice.call(el.files);
    var big = function (f) { return IMG.test(f.type) && f.size > 200 * 1024; };
    if (!list.some(big)) return;
    e.stopImmediatePropagation();
    Promise.all(list.map(function (f) { return big(f) ? compress(f, 1280, 0.72) : f; }))
      .then(function (out) {
        try {
          var dt = new DataTransfer();
          out.forEach(function (f) { dt.items.add(f); });
          el.files = dt.files;
        } catch (_) {}
        var ev = new Event('change', { bubbles: true });
        ev.__azDone = true;
        el.dispatchEvent(ev);
      });
  }, true);

  /* 4. Storage uploads auto-retry on weak / dropped network */
  var _f = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    var method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    var isUpload = url.indexOf('/storage/v1/object/') > -1 && (method === 'POST' || method === 'PUT');
    if (!isUpload) return _f(input, init);
    var n = 0;
    function wait() {
      return new Promise(function (r) {
        if (navigator.onLine === false) {
          window.addEventListener('online', function () { setTimeout(r, 500); }, { once: true });
        } else setTimeout(r, 800 * Math.pow(2, n - 1));
      });
    }
    function go() {
      return _f(input, init).then(function (res) {
        if (res.status >= 500 && ++n <= 4) return wait().then(go);
        return res;
      }).catch(function (err) {
        if (++n > 4) throw err;
        return wait().then(go);
      });
    }
    return go();
  };

  /* 5. Show cached data instantly, refresh in background */
  window.azSwr = function (key, fetcher, render) {
    try { var c = localStorage.getItem('azswr:' + key); if (c) render(JSON.parse(c)); } catch (_) {}
    return Promise.resolve().then(fetcher).then(function (fresh) {
      try { localStorage.setItem('azswr:' + key, JSON.stringify(fresh)); } catch (_) {}
      render(fresh);
      return fresh;
    }).catch(function () {});
  };

  /* 6. Service worker: app files load from the phone */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();

/* v9: iOS :active support + short press highlight on event/band buttons */
(function () {
  document.addEventListener('touchstart', function () {}, { passive: true });
  var SEL = '.evx-tabs button,.bnd-tabs button,.bnd-row .aze-b,.azc-b,.azn-b';
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest(SEL);
    if (!b) return;
    b.classList.add('az-press');
    clearTimeout(b.__azt);
    b.__azt = setTimeout(function () { b.classList.remove('az-press'); }, 220);
  }, { passive: true });
})();

/* v12: pause off-screen animations; cancel costly glow effects on weak phones */
(function () {
  if (!('IntersectionObserver' in window)) return;
  var SEL = '.xs,.stars,.hero,.azcr,.azb-card,.sec';
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target.classList.toggle('az-off', !e.isIntersecting); });
  }, { rootMargin: '120px' });
  var seen = new WeakSet();
  function watch(root) {
    var list = root.querySelectorAll ? Array.prototype.slice.call(root.querySelectorAll(SEL)) : [];
    if (root.matches && root.matches(SEL)) list.push(root);
    list.forEach(function (el) { if (!seen.has(el)) { seen.add(el); io.observe(el); } });
  }
  var HEAVY = /^(azgl|azgl2|azglow|azbGlow|hue|glowp|azPulse|azpf)$/;
  function lite() {
    if (!document.documentElement.classList.contains('az-lite') || !document.getAnimations) return;
    document.getAnimations().forEach(function (a) {
      if (a.animationName && HEAVY.test(a.animationName)) a.cancel();
    });
  }
  var t;
  function later() { clearTimeout(t); t = setTimeout(function () { watch(document); lite(); }, 400); }
  function start() {
    watch(document); lite();
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();

/* v13: timers sleep while the app is hidden (music, alerts, auth, phone-verify, payments, sync exempt) */
(function () {
  var _si = window.setInterval;
  var KEEP = /az-music|azalerts|az-auth|auth\.js|az-phone|payments|az-account|az-login|sync\.js/i;
  window.setInterval = function (fn, ms) {
    if (typeof fn !== 'function') return _si.apply(window, arguments);
    var keep = false;
    try { keep = KEEP.test(new Error().stack || ''); } catch (e) {}
    if (keep) return _si.apply(window, arguments);
    var args = Array.prototype.slice.call(arguments, 2);
    return _si.call(window, function () {
      if (document.hidden) return;
      return fn.apply(this, args);
    }, ms);
  };
})();
