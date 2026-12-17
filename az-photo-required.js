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
