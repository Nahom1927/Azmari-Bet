/* AZGOOGLEAPK: in the installed app, "Continue with Google" opens Google in the phone browser and returns via com.nahom1927.azmaribet://login. */
(function () {
  var C = window.Capacitor;
  if (!(C && C.isNativePlatform && C.isNativePlatform())) return;
  var BACK = 'com.nahom1927.azmaribet://login', busy = false;

  function openUrl(url) {
    var P = C.Plugins || {};
    if (P.Browser && P.Browser.open) return P.Browser.open({ url: url });
    window.open(url, '_system');
  }

  async function go() {
    if (busy) return; busy = true;
    try {
      var c = window.azSupabase;
      if (!c || !c.auth) throw new Error('Sign-in is not ready. Close and reopen the app.');
      var fn = c.auth.signInWithOAuth;
      var wrapped = String(fn).indexOf('skipBrowserRedirect') > -1;
      var r = await fn.call(c.auth, { provider: 'google', options: { redirectTo: BACK, skipBrowserRedirect: true, queryParams: { prompt: 'select_account' } } });
      if (r && r.error) throw r.error;
      var url = r && r.data && r.data.url;
      if (!url) throw new Error('Google sign-in link was not created');
      if (!wrapped) await openUrl(url);
    } catch (e) {
      alert('Google sign-in failed: ' + (e && e.message || e));
    }
    setTimeout(function () { busy = false; }, 1500);
  }

  window.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button,a,[role="button"]');
    if (!b || !/continue with google/i.test(b.textContent || '')) return;
    e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation();
    go();
  }, true);
})();
