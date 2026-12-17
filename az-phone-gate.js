/* AZPHONEGATE: posting a Store ad needs a Telegram-verified phone (one time). */
(function () {
  var next = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (init && String(init.method).toUpperCase() === 'POST' && /\/rest\/v1\/azs_listings(\?|$)/.test(url)) {
      var ask = window.azPhone ? window.azPhone.get() : Promise.resolve(null);
      return ask.then(function (p) {
        if (p) return next(input, init);
        var m = 'Verify your phone with Telegram once, then tap Submit ad again.';
        setTimeout(function () { alert(m); try { window.azAccount.open(); } catch (e) {} }, 0);
        return new Response(JSON.stringify({ message: m }), { status: 400, headers: { 'Content-Type': 'application/json' } });
      });
    }
    return next(input, init);
  };
})();
