/* Store only: a new ad needs a photo. */
(function () {
  var css = document.createElement('style');
  css.textContent = '.azp-count::after{content:" (required: add at least 1 photo)";color:#ff6b6b;font-weight:700}';
  document.head.appendChild(css);
  var next = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (init && String(init.method).toUpperCase() === 'POST' &&
        /\/rest\/v1\/azs_listings(\?|$)/.test(url) && typeof init.body === 'string') {
      var rows = [].concat(JSON.parse(init.body));
      if (rows.some(function (r) { return !r.images || !r.images.length; })) {
        setTimeout(function () { alert('Please add at least one photo, then tap Submit ad again.'); }, 0);
        return Promise.resolve(new Response('{"message":"Please add a photo."}',
          { status: 400, headers: { 'Content-Type': 'application/json' } }));
      }
    }
    return next(input, init);
  };
})();

/* AZ5: Store only, 5 photos at most */
document.addEventListener('change', function (e) {
  var el = e.target, msg = 'You can add 5 photos at most. Extra photos were not added.';
  if (!el || el.type !== 'file') return;
  if (el.classList.contains('azp-file')) {
    var have = el.parentNode.querySelector('.azp-prev').children.length;
    if (have + el.files.length > 5) setTimeout(function () { alert(msg); }, 100);
  } else if (el.form && el.form.querySelector('.azp-panel') && el.files.length > 5) {
    try {
      var keep = new DataTransfer();
      for (var i = 0; i < 5; i++) keep.items.add(el.files[i]);
      el.files = keep.files;
      alert(msg);
    } catch (err) {}
  }
}, true);

/* AZGUEST: Store only, guests must log in before posting */
(function () {
  var next = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (init && String(init.method).toUpperCase() === 'POST' && /\/rest\/v1\/azs_listings(\?|$)/.test(url)) {
      var guest = false;
      try {
        var t = new Headers(init.headers).get('Authorization').split('.')[1];
        guest = JSON.parse(atob(t.replace(/-/g, '+').replace(/_/g, '/'))).is_anonymous === true;
      } catch (e) {}
      if (guest) {
        var m = 'You are not logged in on this screen. Please log in, then tap Submit ad again. [G]';
        setTimeout(function () { alert(m); try { window.azAccount.open(); } catch (e) {} }, 0);
        return Promise.resolve(new Response(JSON.stringify({ message: m }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }));
      }
    }
    return next(input, init);
  };
})();
