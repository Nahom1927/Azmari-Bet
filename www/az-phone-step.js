(function () {
  "use strict";
  var BOT = "azmaribet_verify_bot";
  function client() {
    return window.sb || window.supabaseClient || window._sb || window.azSb;
  }
  function hex32() {
    var a = new Uint8Array(16);
    crypto.getRandomValues(a);
    return Array.prototype.map.call(a, function (b) {
      return ("0" + b.toString(16)).slice(-2);
    }).join("");
  }
  var css =
    "#azp{position:fixed;inset:0;z-index:99998;display:flex;align-items:center;justify-content:center;padding:20px;" +
    "background:radial-gradient(circle at 50% 30%,#06235f,#020b2a);font-family:system-ui,sans-serif;color:#fff}" +
    "#azp .c{width:100%;max-width:380px;padding:28px 22px;border-radius:22px;text-align:center;" +
    "background:rgba(255,255,255,.07);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);" +
    "border:1px solid rgba(24,232,255,.25)}" +
    "#azp h2{margin:0 0 8px;font-size:22px}#azp p{margin:0 0 18px;opacity:.8;line-height:1.5;font-size:15px}" +
    "#azp button,#azp a.b{display:block;width:100%;box-sizing:border-box;padding:15px;border:0;border-radius:14px;" +
    "background:#18e8ff;color:#021030;font-weight:700;font-size:16px;text-decoration:none;cursor:pointer;margin-top:10px}" +
    "#azp button.g{background:transparent;color:#fff;opacity:.7;font-weight:500}" +
    "#azp .s{margin-top:14px;font-size:14px;min-height:20px}";
  var timer = null;
  function close() {
    clearInterval(timer);
    var el = document.getElementById("azp");
    if (el) el.remove();
  }
  async function start() {
    var sb = client();
    if (!sb) { console.warn("az-phone-step: Supabase client not found"); return; }
    var u = (await sb.auth.getUser()).data.user;
    if (!u) return;
    var v = await sb.from("phone_verified").select("user_id").eq("user_id", u.id).limit(1);
    if (v.data && v.data.length) return;
    if (!document.getElementById("azp-css")) {
      var st = document.createElement("style");
      st.id = "azp-css"; st.textContent = css; document.head.appendChild(st);
    }
    var box = document.createElement("div");
    box.id = "azp";
    box.innerHTML =
      '<div class="c"><h2>Verify your phone<br>ስልክዎን ያረጋግጡ</h2>' +
      "<p>Tap the button, press Start in Telegram, then share your number.</p>" +
      '<a class="b" id="azp-go" target="_blank" rel="noopener">Open Telegram</a>' +
      '<div class="s" id="azp-s"></div>' +
      '<button class="g" id="azp-skip">Later</button></div>';
    document.body.appendChild(box);
    var status = document.getElementById("azp-s");
    document.getElementById("azp-skip").onclick = close;
    var token = hex32();
    var ins = await sb.from("phone_tokens").insert({ token: token, user_id: u.id });
    if (ins.error) {
      status.textContent = "Could not start verification. Try again later.";
      console.warn("az-phone-step insert:", ins.error);
      return;
    }
    document.getElementById("azp-go").href = "https://t.me/" + BOT + "?start=" + token;
    status.textContent = "Waiting for Telegram…";
    var tries = 0;
    timer = setInterval(async function () {
      tries++;
      var r = await sb.from("phone_verified").select("user_id").eq("user_id", u.id).limit(1);
      if (r.data && r.data.length) {
        clearInterval(timer);
        status.textContent = "Phone verified ✓";
        setTimeout(function () {
          close();
          window.dispatchEvent(new Event("az:phone-verified"));
        }, 1200);
      } else if (tries > 300) {
        clearInterval(timer);
        status.textContent = "Code expired. Close and try again.";
      }
    }, 3000);
  }
  window.addEventListener("az:account-created", function () { setTimeout(start, 50); });
  window.azPhoneStep = start;
})();
