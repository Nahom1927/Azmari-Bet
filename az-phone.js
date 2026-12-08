/* Verify my phone (Telegram) - adds a box to the My account screen */
(function () {
  var BOT = "azmaribet_verify_bot";
  var S = { loaded: false, err: false, phone: null, busy: false, waiting: false, url: "", msg: "", n: 0, iv: null };
  function sb() { return window.azSupabase || null; }
  function box() { return document.getElementById("azphbox"); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function paint() {
    var b = box(); if (!b) return;
    if (S.err) { b.style.display = "none"; return; }
    b.style.cssText = "margin:12px 0;padding:12px;border:1px solid rgba(128,128,128,.35);border-radius:12px;font-size:14px;line-height:1.4;text-align:left";
    var h;
    if (!S.loaded) h = "Checking your phone\u2026";
    else if (S.phone) h = '<b>\u2705 Phone verified</b><br>' + esc(S.phone);
    else if (S.waiting) {
      h = '<b>Waiting for Telegram\u2026</b><br>Open the bot, press <b>Start</b>, then tap <b>Share my phone number</b>. This page updates by itself.' +
        '<br><a href="' + esc(S.url) + '" target="_blank" rel="noopener" style="display:inline-block;margin:8px 0">Open Telegram again</a>' +
        '<br><button type="button" class="btn alt" data-azph="check">I\u2019ve shared it \u2013 check now</button>';
    } else {
      h = '<b>\ud83d\udcf1 Verify your phone</b><br>Prove your number is yours with a free Telegram check. One number can be linked to one account only.' +
        '<br><button type="button" class="btn" data-azph="start"' + (S.busy ? " disabled" : "") + '>' + (S.busy ? "Please wait\u2026" : "Verify my phone") + '</button>';
    }
    if (S.msg) h += '<br><span style="color:#e5484d">' + esc(S.msg) + "</span>";
    b.innerHTML = h;
  }

  async function load() {
    var c = sb(); if (!c) { S.err = true; paint(); return false; }
    try {
      var r = await c.from("phone_verified").select("phone").maybeSingle();
      if (r.error) { S.err = true; paint(); return false; }
      S.err = false; S.phone = r.data ? r.data.phone : null; S.loaded = true;
      if (S.phone) { S.waiting = false; S.msg = ""; clearInterval(S.iv); }
      paint(); return !!S.phone;
    } catch (e) { S.err = true; paint(); return false; }
  }

  async function start() {
    if (S.busy) return;
    var w = null; try { w = window.open("", "_blank"); } catch (e) { }
    S.busy = true; S.msg = ""; paint();
    try {
      var r = await sb().rpc("phone_verify_start");
      if (r.error || !r.data) throw (r.error || new Error("no token"));
      S.url = "https://t.me/" + BOT + "?start=" + r.data; S.waiting = true;
      if (w) { try { w.location.href = S.url; } catch (e) { } }
      S.n = 0; clearInterval(S.iv);
      S.iv = setInterval(function () { if (++S.n > 240) { clearInterval(S.iv); return; } load(); }, 3000);
    } catch (e) {
      if (w) { try { w.close(); } catch (x) { } }
      S.msg = "Could not start. Please sign in and try again.";
    }
    S.busy = false; paint();
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-azph]") : null; if (!t) return;
    var a = t.getAttribute("data-azph");
    if (a === "start") start(); else if (a === "check") { S.msg = ""; load().then(function (ok) { if (!ok) { S.msg = "Not yet. Finish the steps in Telegram first."; paint(); } }); }
  });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && S.waiting) load(); });

  new MutationObserver(function () {
    var r = document.getElementById("azu"); if (!r || box()) return;
    var out = r.querySelector('[data-a="out"]'); if (!out) return;
    var d = document.createElement("div"); d.id = "azphbox";
    out.parentNode.insertBefore(d, out);
    paint(); load();
  }).observe(document.documentElement, { childList: true, subtree: true });

  /* for other screens: await azPhone.get() -> "+251..." or null */
  window.azPhone = { get: async function () { await load(); return S.phone; }, paint: paint, load: load };
})();
