/* AZPHONEGATE: a Store ad needs a Telegram-verified phone, and the ad's phone must match it. */
(function () {
  var next = window.fetch.bind(window);
  function d9(x) { return String(x || '').replace(/\D/g, '').slice(-9); }
  function stop(m, open) {
    setTimeout(function () { window.azNote(m); if (open) try { window.azAccount.open(); } catch (e) {} }, 0);
    return new Response(JSON.stringify({ message: m }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (init && String(init.method).toUpperCase() === 'POST' && /\/rest\/v1\/azs_listings(\?|$)/.test(url)) {
      var ask = window.azPhone ? window.azPhone.get() : Promise.resolve(null);
      return ask.then(function (p) {
        if (!p) return stop('Verify your phone with Telegram once, then tap Submit ad again.', true);
        var ad = ''; try { ad = [].concat(JSON.parse(init.body))[0].seller_phone; } catch (e) {}
        if (ad && d9(ad) !== d9(p)) return stop('The phone number in your ad must match your Telegram-verified number (' + p + ').');
        return next(input, init);
      });
    }
    return next(input, init);
  };
})();
