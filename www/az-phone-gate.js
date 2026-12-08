(function () {
  var shown = false;
  function sb() { return window.azSupabase || null; }
  async function check(user) {
    if (shown || !user || !window.azPhone || !window.azPhone.paint) return;
    if (Date.now() - new Date(user.created_at).getTime() > 15 * 60 * 1000) return;
    try { if (sessionStorage.getItem("azph_skip_" + user.id)) return; } catch (e) { }
    var phone = await window.azPhone.get();
    if (phone) return;
    shown = true; show(user);
  }
  function show(user) {
    var m = document.createElement("div"); m.className = "sheet";
    m.innerHTML = '<div role="dialog" aria-label="Verify phone"><h3>Verify your phone</h3><p class="mu">Last step: confirm your number with our Telegram bot.</p><div id="azphbox"></div><button class="btn ln" id="azphl">Later</button></div>';
    document.body.appendChild(m);
    window.azPhone.paint(); window.azPhone.load();
    var iv = setInterval(async function () {
      if (await window.azPhone.get()) { clearInterval(iv); setTimeout(function () { m.remove(); }, 1500); }
    }, 3000);
    m.querySelector("#azphl").onclick = function () {
      clearInterval(iv);
      try { sessionStorage.setItem("azph_skip_" + user.id, "1"); } catch (e) { }
      m.remove();
    };
  }
  var t = setInterval(function () {
    var c = sb(); if (!c || !c.auth) return; clearInterval(t);
    c.auth.onAuthStateChange(function (ev, s) {
      if (ev === "SIGNED_IN" && s && s.user) setTimeout(function () { check(s.user); }, 800);
    });
    c.auth.getSession().then(function (r) { if (r.data && r.data.session) check(r.data.session.user); });
  }, 500);
})();
