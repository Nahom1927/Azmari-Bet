/* Store only: refuse to save a new ad that has no photo. */
(function () {
  var next = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (init && String(init.method).toUpperCase() === 'POST' &&
        /\/rest\/v1\/azs_listings(\?|$)/.test(url) && typeof init.body === 'string') {
      var rows = [].concat(JSON.parse(init.body));
      if (rows.some(function (r) { return !r.images || !r.images.length; })) {
        return Promise.resolve(new Response(
          JSON.stringify({ message: 'Please add at least one photo, then tap Submit again.' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }));
      }
    }
    return next(input, init);
  };
})();
