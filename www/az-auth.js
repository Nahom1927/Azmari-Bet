(function () {
  "use strict";
  /* Cloudflare Turnstile site key (public). Leave empty until CAPTCHA is turned on in Supabase. */
  var TURNSTILE_SITEKEY = "";
  var COMMON = ["password", "12345678", "123456789", "qwerty123", "abc12345", "password1", "iloveyou", "11111111", "azmari123", "qwertyuiop", "1q2w3e4r", "letmein", "welcome1", "admin123"];
  var root = null, V = "load", T = "login", S = { email: "", guest: false, mode: "", factor: "", pw: "" };
  var busy = false, tick = null, orig = null, origClose = null, oldOpen = null, reloadAfter = false;
  var user = null, fails = 0, mem = {}, cap = { id: null, token: "" }, toastEl = null, offAsk = false, oname = "", ophone = "";

  var CSS = "" +
"#azu{position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(3,8,20,.78);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);overflow:auto;-webkit-overflow-scrolling:touch}" +
"#azu [hidden]{display:none!important}" +
"#azu .c{position:relative;width:100%;max-width:410px;max-height:94vh;overflow:auto;box-sizing:border-box;padding:24px 20px 18px;border-radius:26px;background:linear-gradient(180deg,#10224a,#0a1631);border:1px solid #23407a;color:#eaf3ff;font:15px/1.4 -apple-system,system-ui,'Segoe UI',Roboto,sans-serif;box-shadow:0 24px 70px rgba(0,0,0,.6)}" +
"@media(max-width:520px){#azu{align-items:flex-end;padding:0}#azu .c{max-width:none;border-radius:26px 26px 0 0;max-height:92vh;padding-bottom:calc(18px + env(safe-area-inset-bottom,0px))}}" +
"#azu h2{margin:0 0 4px;font-size:22px;color:#fff}" +
"#azu .s{margin:0 0 12px;font-size:13.5px;color:#9db6df}#azu .s b{color:#fff}" +
"#azu .ctr{text-align:center}" +
"#azu .tabs{display:flex;margin:2px 40px 16px 0;padding:4px;border-radius:16px;background:#0a1631;border:1px solid #23407a}" +
"#azu .tabs button{flex:1;height:38px;border:0;border-radius:12px;background:none;color:#9db6df;font-size:14px;font-weight:700;cursor:pointer}" +
"#azu .tabs button+button{margin-left:4px}" +
"#azu .tabs button.on{background:linear-gradient(90deg,#2ad0ff,#1a8cff);color:#04121f}" +
"#azu label{display:block;margin:12px 0 6px;font-size:12.5px;font-weight:600;color:#9db6df}" +
"#azu input[type=text],#azu input[type=email],#azu input[type=password],#azu input[type=tel]{width:100%;box-sizing:border-box;height:48px;padding:0 14px;border-radius:14px;border:1px solid #2a4378;background:#0c1b3b;color:#fff;font-size:16px}" +
"#azu input::placeholder{color:#5f7aa8}" +
"#azu input:focus{outline:0;border-color:#2ad0ff;box-shadow:0 0 0 3px rgba(42,208,255,.22)}" +
"#azu .row{display:flex;align-items:center}#azu .row>*+*{margin-left:8px}#azu .row input{flex:1;min-width:0}" +
"#azu .pre{flex:none;height:48px;display:flex;align-items:center;padding:0 12px;border-radius:14px;background:#16305f;font-size:14px;white-space:nowrap}" +
"#azu .eye{flex:none;width:48px;height:48px;border:0;border-radius:14px;background:#16305f;font-size:16px;cursor:pointer;color:#fff}" +
"#azu .code{text-align:center;letter-spacing:.5em;font-size:26px!important;font-weight:700;margin-top:6px}" +
"#azu .bar{height:5px;margin-top:10px;border-radius:3px;background:#1b3366;overflow:hidden}" +
"#azu .bar i{display:block;height:100%;width:0;background:#e5484d;transition:width .25s,background .25s}" +
"#azu .str{margin-top:4px;font-size:12px;font-weight:700;color:#9db6df}" +
"#azu .rules{margin:6px 0 0;padding:0;list-style:none;display:grid;grid-template-columns:1fr 1fr;grid-gap:2px 10px;gap:2px 10px;font-size:12px;color:#7f98c4}" +
"#azu .rules li.ok{color:#3ddc97}#azu .rules span{display:inline-block;width:14px}" +
"#azu .chk{display:flex;align-items:center;margin-top:14px;font-weight:400;font-size:13.5px;color:#cfe0ff;cursor:pointer}" +
"#azu .chk input{width:22px;height:22px;flex:none;margin:0 10px 0 0;accent-color:#2ad0ff}" +
"#azu .msg{min-height:18px;margin-top:8px;font-size:13px;color:#ffc46b}#azu .msg.ok{color:#3ddc97}#azu .msg.info{color:#9db6df}" +
"#azu .btn{display:block;width:100%;height:52px;margin-top:12px;border:0;border-radius:26px;background:linear-gradient(90deg,#2ad0ff,#1a8cff);color:#04121f;font-size:16px;font-weight:800;cursor:pointer}" +
"#azu .btn.alt{background:#0c1b3b;border:1px solid #2a4378;color:#fff;font-weight:700}" +
"#azu .btn:disabled{opacity:.4;cursor:not-allowed}" +
"#azu .gb{display:block;width:100%;height:50px;margin-top:8px;border:1px solid #2a4378;border-radius:25px;background:#fff;color:#1f1f1f;font-size:15px;font-weight:700;cursor:pointer}" +
"#azu .or{margin:12px 0 0;text-align:center;font-size:12px;color:#7f98c4}" +
"#azu .lk{display:flex;justify-content:space-between;flex-wrap:wrap;margin-top:6px}" +
"#azu .ln{background:none;border:0;padding:8px 0;color:#7fd8ff;font-size:14px;font-weight:600;cursor:pointer}#azu .ln:disabled{opacity:.5}" +
"#azu .x{position:absolute;top:12px;right:12px;width:36px;height:36px;border:0;border-radius:18px;background:#16305f;color:#fff;font-size:16px;cursor:pointer}" +
"#azu .big{text-align:center;font-size:46px}" +
"#azu .note{margin:0 0 10px;padding:9px 12px;border-radius:12px;background:#12305a;font-size:12.5px;color:#bfe6ff}" +
"#azu .ld{padding:40px 0;text-align:center;color:#9db6df}" +
"#azu .cap{min-height:20px;margin-top:10px}" +
"#azu .avw{position:relative;width:96px;height:96px;margin:4px auto 0;border-radius:50%;background:linear-gradient(135deg,#2ad0ff,#1a8cff);color:#04121f;font-size:40px;font-weight:800}" +
"#azu .avw #u-av{display:flex;width:100%;height:100%;align-items:center;justify-content:center;border-radius:50%;overflow:hidden}" +
"#azu .avw img{width:100%;height:100%;object-fit:cover;display:block}" +
"#azu .cam{position:absolute;right:-4px;bottom:-4px;width:38px;height:38px;padding:0;border:3px solid #0a1631;border-radius:50%;background:#2ad0ff;font-size:16px;cursor:pointer}" +
"#azu .avw.shot{animation:azups .6s ease-out}" +
"@keyframes azups{0%{box-shadow:0 0 0 0 rgba(255,255,255,.95)}100%{box-shadow:0 0 0 30px rgba(255,255,255,0)}}" +
"#azu .menu{display:flex;margin-top:14px}#azu .menu button{flex:1;height:44px;border:1px solid #2a4378;border-radius:14px;background:#0c1b3b;color:#fff;font-size:14px;font-weight:600;cursor:pointer}#azu .menu button+button{margin-left:8px}" +
"#azu details{margin-top:14px;border-top:1px solid #23407a}#azu summary{padding:12px 0;font-weight:700;color:#7fd8ff;cursor:pointer}" +
"#azu .hint{margin:6px 0 0;font-size:12px;color:#7f98c4}#azu .qr{margin:10px auto;width:160px;padding:8px;border-radius:12px;background:#fff}#azu .sec{word-break:break-all;color:#fff}" +
".azu-flash{position:fixed;top:0;right:0;bottom:0;left:0;z-index:100001;background:#fff;pointer-events:none;animation:azuf .5s ease-out forwards}" +
"@keyframes azuf{0%{opacity:0}12%{opacity:.95}100%{opacity:0}}" +
".azu-toast{position:fixed;top:14px;left:50%;-webkit-transform:translateX(-50%);transform:translateX(-50%);z-index:100002;max-width:92vw;padding:12px 18px;border-radius:16px;background:#0c1b3b;border:1px solid #2ad0ff;color:#fff;font:600 14px/1.3 -apple-system,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.5)}" +
".azu-toast.ok{border-color:#3ddc97}.azu-toast.bad{border-color:#ffc46b}";

  /* ---------- helpers ---------- */
  function sb() { return window.azSupabase || null; }
  function q(s) { return root ? root.querySelector(s) : null; }
  function val(id) { var e = q("#" + id); return e ? e.value : ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function warn(e) { try { console.warn("azu", e); } catch (x) { } }
  function okEmail(e) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e); }
  function phone9(raw) { var d = String(raw || "").replace(/\D/g, ""); if (d.indexOf("251") === 0 && d.length === 12) d = d.slice(3); if (d.charAt(0) === "0") d = d.slice(1); return d; }
  function fmt(d) { return d.replace(/(\d{3})(?=\d)/g, "$1 "); }
  function okPhone(d) { return /^[79]\d{8}$/.test(d); }
  function meta(k) { return (user && user.user_metadata && user.user_metadata[k]) || ""; }
  function initial() { return ((meta("az_name") || meta("full_name") || (user && user.email) || "?").charAt(0) || "?").toUpperCase(); }
  function chk(r) { if (r && r.error) throw r.error; return r; }
  function mk(m) { var e = new Error(m); e.az = true; return e; }
  function say(m, k) { var e = q("#u-msg"); if (!e) return; e.className = "msg" + (k ? " " + k : ""); e.textContent = m || ""; }

  /* cooldown timers: only timestamps are kept, never passwords or tokens */
  function cdSet(k, s) { var t = Date.now() + s * 1000; mem[k] = t; try { sessionStorage.setItem("azu_" + k, String(t)); } catch (e) { } }
  function cdLeft(k) {
    var t = mem[k];
    if (!t) { try { t = parseInt(sessionStorage.getItem("azu_" + k), 10) || 0; } catch (e) { t = 0; } }
    var l = Math.ceil((t - Date.now()) / 1000); return l > 0 ? l : 0;
  }

  /* ---------- friendly errors (raw reason only in console) ---------- */
  function friendly(e, ctx) {
    var m = String((e && e.message) || e || ""), code = String((e && (e.code || e.error_code)) || ""), l = (code + " " + m).toLowerCase(), s = e && e.status;
    warn(e);
    if (e && e.az) return { m: m };
    if (/failed to fetch|network|load failed|disconnected/.test(l) || s === 0) return { m: "No internet connection. Check it and try again." };
    if (ctx === "photo" && /bucket|row-level|policy|unauthorized|not allowed|permission|forbidden|not found/.test(l)) return { m: "We couldn't save your photo right now. Please try again later." };
    if (/rate.?limit|too many|over_.*limit/.test(l) || s === 429) { cdSet("send", 120); return { m: "That's a lot of tries in a short time. Please wait a couple of minutes, then try again." }; }
    if (/captcha/.test(l)) return { m: "We couldn't confirm the security check. Please try it again." };
    if (/anonymous/.test(l)) return { m: "You're browsing as a guest. Log in or create an account first." };
    if (/invalid.*(login|credentials)/.test(l)) return { m: "That email and password don't match. Check them, or reset your password." };
    if (/not.?confirmed/.test(l)) return { m: "Your email isn't confirmed yet. Tap Create account to get a new code." };
    if (/already|exists|registered/.test(l)) return { m: "We couldn't create an account with these details. If you already have one, log in or reset your password." };
    if (/same.?password|different from the old/.test(l)) return { m: "Please choose a password you haven't used before." };
    if (/weak|pwned|leaked|password should|password must/.test(l)) return { m: "That password isn't accepted. Try a longer one with letters, numbers and a symbol." };
    if (/sending|smtp|confirmation email|recovery email|email change email/.test(l)) { cdSet("send", 45); return { m: "We're having trouble sending your code. Try again in a minute, or continue as a guest." }; }
    if (/mfa|totp|factor/.test(l)) return { m: "That code isn't right. Check your authenticator app and try again." };
    if (/expired|otp|token|invalid/.test(l)) return { m: "That code is wrong or has expired. Check it, or ask for a new one." };
    if (/provider|oauth/.test(l)) return { m: "Google sign-in isn't available yet. Please use your email instead." };
    if (/session|jwt/.test(l)) return { m: "Your session has ended. Please log in again." };
    if (s >= 500) return { m: "Our service is busy right now. Please try again in a minute." };
    return { m: "We couldn't complete that. Please check your details and try again in a moment." };
  }

  /* ---------- Turnstile CAPTCHA (optional) ---------- */
  function capOn() { return !!TURNSTILE_SITEKEY; }
  function capBox() { return capOn() ? '<div id="u-cap" class="cap"></div>' : ""; }
  function capMount() {
    cap.token = ""; cap.id = null;
    if (!capOn() || !q("#u-cap")) return;
    var go = function (bad) {
      var box = q("#u-cap"); if (bad || !window.turnstile || !box) return;
      try {
        cap.id = window.turnstile.render(box, {
          sitekey: TURNSTILE_SITEKEY, theme: "dark",
          callback: function (t) { cap.token = t; btns(); },
          "expired-callback": function () { cap.token = ""; btns(); },
          "error-callback": function () { cap.token = ""; btns(); }
        });
      } catch (e) { warn(e); }
    };
    if (window.turnstile) return go();
    var s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.async = true;
    s.onload = function () { go(); }; s.onerror = function () { go(true); };
    document.head.appendChild(s);
  }
  function capOpts() { return cap.token ? { captchaToken: cap.token } : {}; }
  function capReset() { cap.token = ""; try { if (window.turnstile && cap.id !== null) window.turnstile.reset(cap.id); } catch (e) { } }

  /* ---------- password rules ---------- */
  function rules(pw) {
    var low = pw.toLowerCase(), nm = (S.email || "").split("@")[0].toLowerCase();
    return [
      ["8+ characters", pw.length >= 8], ["Uppercase letter", /[A-Z]/.test(pw)],
      ["Lowercase letter", /[a-z]/.test(pw)], ["A number", /\d/.test(pw)],
      ["A symbol (! ? # @)", /[^A-Za-z0-9]/.test(pw)],
      ["Not a common password", !COMMON.some(function (c) { return low.indexOf(c) > -1; })],
      ["Not your email name", !(nm.length >= 3 && low.indexOf(nm) > -1)]
    ];
  }
  function rulesOk(pw) { return rules(pw).every(function (x) { return x[1]; }); }
  function rulesPaint() {
    var box = q("#u-rules"); if (!box) return;
    var pw = val("u-p"), r = rules(pw), n = r.filter(function (x) { return x[1]; }).length, ok = n === r.length;
    box.innerHTML = r.map(function (x) { return '<li class="' + (x[1] ? "ok" : "") + '"><span>' + (x[1] ? "✓" : "○") + "</span>" + x[0] + "</li>"; }).join("");
    var b = q("#u-bar i"); if (b) { b.style.width = (pw ? Math.round(n / r.length * 100) : 0) + "%"; b.style.background = ok ? "#3ddc97" : (n >= 5 ? "#f5a524" : "#e5484d"); }
    var s = q("#u-str"); if (s) s.textContent = pw ? (ok ? "Strong password" : (n >= 5 ? "Almost there" : "Too weak")) : "";
  }

  /* ---------- button state ---------- */
  function valid() {
    var pw = val("u-p"), capok = !capOn() || !!cap.token;
    if (V === "auth" && T === "signup") return val("u-n").trim().length >= 2 && okPhone(phone9(val("u-ph"))) && okEmail(val("u-e").trim()) && rulesOk(pw) && !!(q("#u-ag") && q("#u-ag").checked) && capok;
    if (V === "auth") return capok;
    if (V === "forgot") return okEmail(val("u-e").trim()) && capok;
    if (V === "reset") return /^\d{6}$/.test(val("u-c").trim()) && rulesOk(pw);
    return true;
  }
  function gateLeft() {
    var k = V === "auth" ? (T === "login" ? "login" : "signup") : (V === "forgot" ? "code" : "");
    return k ? Math.max(cdLeft(k), cdLeft("send")) : 0;
  }
  function profileDirty() { var n = val("u-n").trim(), d = phone9(val("u-ph")); return n.length >= 2 && okPhone(d) && (n !== oname || d !== ophone); }
  function btns() {
    if (!root) return;
    var b = q("#u-go");
    if (b) { var g = gateLeft(); b.textContent = busy ? "Please wait…" : (g > 0 ? "Try again in " + g + "s" : b.getAttribute("data-l")); b.disabled = busy || g > 0 || !valid(); }
    var r = q("#u-rs"), c = q("#u-cd");
    if (r) { var l = Math.max(cdLeft("code"), cdLeft("send")); r.disabled = busy || l > 0; if (c) c.textContent = l > 0 ? " (" + l + "s)" : ""; }
    if (V === "profile") {
      var p = q("#u-pw"); if (p) p.disabled = busy || !rulesOk(val("u-p"));
      var sv = q("#u-save"); if (sv) sv.disabled = busy || !profileDirty();
    }
  }
  function refresh() { rulesPaint(); btns(); }

  /* ---------- views ---------- */
  function pwField(label, ac, ph) {
    return '<label for="u-p">' + label + '</label><div class="row"><input id="u-p" type="password" autocomplete="' + ac + '" placeholder="' + ph + '"><button type="button" class="eye" data-a="eye" aria-label="Show or hide password">👁</button></div>';
  }
  var RULES = '<div class="bar" id="u-bar"><i></i></div><div class="str" id="u-str"></div><ul class="rules" id="u-rules"></ul>';
  var MSG = '<div class="msg" id="u-msg" role="status" aria-live="polite"></div>';
  var GB = '<div class="or">or</div><button type="button" class="gb" data-a="google">Continue with Google</button>';
  var GUEST = '<div class="ctr"><button type="button" class="ln" data-a="guest">Continue as guest</button></div>';
  function codeBox(id) { return '<input id="' + id + '" class="code" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="••••••" aria-label="6-digit code">'; }
  function tabs() { return '<div class="tabs"><button type="button" data-a="tab-login" class="' + (T === "login" ? "on" : "") + '">Log in</button><button type="button" data-a="tab-signup" class="' + (T === "signup" ? "on" : "") + '">Create account</button></div>'; }

  var VIEWS = {
    load: function () { return '<div class="ld">Loading…</div>'; },
    auth: function () {
      var em = '<label for="u-e">Email</label><input id="u-e" type="email" autocomplete="email" inputmode="email" value="' + esc(S.email) + '" placeholder="name@email.com">';
      if (T === "login") return tabs() + '<h2>Welcome back</h2><p class="s">One account for Academy, Store, Jobs, Bands and Events.</p>' + em +
        pwField("Password", "current-password", "Your password") + capBox() + MSG +
        '<button type="button" class="btn" id="u-go" data-a="login" data-l="Log in">Log in</button>' + GB +
        '<div class="lk"><button type="button" class="ln" data-a="v-forgot">Forgot password?</button></div>' + GUEST;
      return tabs() + '<h2>Create your account</h2>' + (S.guest ? '<div class="note">Your current guest data will be kept on this account.</div>' : '<p class="s">Free. Takes one minute.</p>') +
        '<label for="u-n">Full name</label><input id="u-n" type="text" autocomplete="name" placeholder="Your full name">' +
        '<label for="u-ph">Phone</label><div class="row"><span class="pre">🇪🇹 +251</span><input id="u-ph" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="911 234 567"></div>' + em +
        pwField("Create a strong password", "new-password", "Create a password") + RULES +
        '<label class="chk"><input type="checkbox" id="u-ag"><span>I agree to the Terms and Privacy Policy</span></label>' + capBox() + MSG +
        '<button type="button" class="btn" id="u-go" data-a="signup" data-l="Create account" disabled>Create account</button>' + GB + GUEST;
    },
    verify: function () {
      return '<h2>Check your email</h2><p class="s">We sent a 6-digit code to <b>' + esc(S.email) + '</b>. It can take a minute. Check spam too.</p>' + codeBox("u-c") + capBox() + MSG +
        '<button type="button" class="btn" id="u-go" data-a="verify" data-l="Verify">Verify</button>' +
        '<div class="lk"><span><button type="button" class="ln" id="u-rs" data-a="resend">Send a new code</button><span id="u-cd"></span></span><button type="button" class="ln" data-a="tab-signup">Change email</button></div>' + GUEST;
    },
    forgot: function () {
      return '<h2>Forgot password?</h2><p class="s">Enter your email. If it has an account, we will send a 6-digit code.</p>' +
        '<label for="u-e">Email</label><input id="u-e" type="email" autocomplete="email" inputmode="email" value="' + esc(S.email) + '" placeholder="name@email.com">' + capBox() + MSG +
        '<button type="button" class="btn" id="u-go" data-a="forgot-send" data-l="Send code">Send code</button>' +
        '<div class="lk"><button type="button" class="ln" data-a="tab-login">← Back to log in</button></div>' + GUEST;
    },
    reset: function () {
      return '<h2>Set a new password</h2><p class="s">If an account exists for <b>' + esc(S.email) + '</b>, a 6-digit code is on its way. Check spam too.</p>' + codeBox("u-c") +
        pwField("New password", "new-password", "New password") + RULES + capBox() + MSG +
        '<button type="button" class="btn" id="u-go" data-a="reset-save" data-l="Save password" disabled>Save password</button>' +
        '<div class="lk"><span><button type="button" class="ln" id="u-rs" data-a="resend">Send a new code</button><span id="u-cd"></span></span><button type="button" class="ln" data-a="tab-login">Back to log in</button></div>' + GUEST;
    },
    mfa: function () {
      return '<h2>Two-step check</h2><p class="s">Enter the 6-digit code from your authenticator app.</p>' + codeBox("u-c") + MSG +
        '<button type="button" class="btn" id="u-go" data-a="mfa-go" data-l="Verify">Verify</button>' +
        '<div class="lk"><button type="button" class="ln" data-a="mfa-out">Use a different account</button></div>';
    },
    profile: function () {
      var n = meta("az_name") || meta("full_name"), d = phone9(meta("az_phone")); oname = n; ophone = d;
      return '<div class="avw" id="u-avw"><span id="u-av"></span><button type="button" class="cam" data-a="pick" aria-label="Change profile photo">📷</button></div>' +
        '<h2 class="ctr" id="u-title" style="margin-top:10px">' + esc(n || "My account") + '</h2><p class="s ctr">' + esc(user.email) + '</p>' +
        '<div class="menu" id="u-menu" hidden><button type="button" data-a="take">📸 Take a photo</button><button type="button" data-a="gallery">🖼 Choose photo</button></div>' +
        '<input type="file" id="u-f1" accept="image/*" capture="user" hidden><input type="file" id="u-f2" accept="image/*" hidden>' +
        '<label for="u-n">Full name</label><input id="u-n" type="text" autocomplete="name" value="' + esc(n) + '">' +
        '<label for="u-ph">Phone</label><div class="row"><span class="pre">🇪🇹 +251</span><input id="u-ph" type="tel" inputmode="tel" autocomplete="tel-national" value="' + esc(fmt(d)) + '"></div>' + MSG +
        '<button type="button" class="btn" id="u-save" data-a="save" disabled>Save changes</button>' +
        '<details><summary>Change password</summary>' + pwField("New password", "new-password", "New password") + RULES +
        '<button type="button" class="btn" id="u-pw" data-a="pw" disabled>Save new password</button></details>' +
        '<details><summary>Two-step verification</summary><div id="u-mfa"><p class="hint">Loading…</p></div></details>' +
        (oldOpen ? '<button type="button" class="btn alt" data-a="legacy">📍 Location &amp; more</button>' : "") +
        '<button type="button" class="btn alt" data-a="out">Sign out</button>';
    }
  };

  function render() {
    if (!root) return;
    root.innerHTML = '<div class="c" role="dialog" aria-modal="true"><button type="button" class="x" data-a="close" aria-label="Close">✕</button>' + VIEWS[V]() + "</div>";
    if (V === "profile") { paintAvatar(meta("az_avatar")); mfaLoad(); }
    if (V === "auth" || V === "forgot" || V === "verify" || V === "reset") capMount();
    refresh();
    setTimeout(function () {
      if (!root || V === "load" || V === "profile") return;
      var f = q(V === "verify" || V === "reset" || V === "mfa" ? "#u-c" : "input:not([type=checkbox])"); if (f) f.focus();
    }, 60);
  }
  function go(v) { V = v; render(); }
  function done(m, reload) {
    if (!root) return; V = "done"; reloadAfter = !!reload;
    root.innerHTML = '<div class="c ctr" role="status"><div class="big">✅</div><h2>' + esc(m) + '</h2><button type="button" class="btn" data-a="close">Continue</button></div>';
    setTimeout(function () { if (V === "done") close(); }, 1500);
  }

  /* ---------- one action at a time ---------- */
  async function run(fn, ctx) {
    if (busy) return;
    busy = true; btns(); say("");
    try { await fn(); } catch (e) { var f = friendly(e, ctx); say(f.m); }
    busy = false; btns();
  }

  async function needMfa() {
    try {
      var c = sb().auth; if (!c.mfa) return false;
      var a = await c.mfa.getAuthenticatorAssuranceLevel();
      if (!(a && a.data && a.data.nextLevel === "aal2" && a.data.currentLevel !== "aal2")) return false;
      var f = await c.mfa.listFactors(), t = f && f.data && f.data.totp && f.data.totp[0];
      if (!t) return false; S.factor = t.id; return true;
    } catch (e) { warn(e); return false; }
  }

  /* ---------- log in / sign up / reset ---------- */
  function aLogin() {
    return run(async function () {
      var em = val("u-e").trim().toLowerCase(), pw = val("u-p");
      if (!em || !pw) return say("Enter your email and password.");
      if (!okEmail(em)) return say("Enter a valid email address.");
      S.email = em;
      try { chk(await sb().auth.signInWithPassword({ email: em, password: pw, options: capOpts() })); }
      catch (e) {
        capReset();
        if (/invalid|credentials/i.test(String((e && (e.code || e.message)) || ""))) { fails++; if (fails >= 5) { cdSet("login", 60); fails = 0; } else if (fails >= 3) cdSet("login", 10); }
        throw e;
      }
      capReset(); fails = 0;
      if (await needMfa()) return go("mfa");
      done("Welcome back.", true);
    });
  }
  function aSignup() {
    return run(async function () {
      var n = val("u-n").trim(), d = phone9(val("u-ph")), em = val("u-e").trim().toLowerCase(), pw = val("u-p");
      var md = { az_name: n, full_name: n, az_phone: "0" + d }; S.email = em;
      try {
        var a = sb().auth;
        if (S.guest) {
          var r1 = chk(await a.updateUser({ email: em, data: md })), ru = r1.data && r1.data.user;
          if (ru && ru.email && ru.email.toLowerCase() === em && !ru.new_email) { chk(await a.updateUser({ password: pw })); return done("Your account is ready.", true); }
          S.pw = pw; S.mode = "email_change"; cdSet("code", 60); return go("verify");
        }
        var o = { data: md }; if (cap.token) o.captchaToken = cap.token;
        var r = chk(await a.signUp({ email: em, password: pw, options: o }));
        capReset();
        var u = r.data && r.data.user;
        if (u && u.identities && u.identities.length === 0) { cdSet("signup", 20); return say("We couldn't create an account with these details. If you already have one, log in or reset your password."); }
        if (r.data && r.data.session) return done("Your account is ready.", true);
        S.mode = "signup"; cdSet("code", 60); go("verify");
      } catch (e) { capReset(); cdSet("signup", 20); throw e; }
    });
  }
  function aVerify() {
    return run(async function () {
      var c = val("u-c").trim(); if (!/^\d{6}$/.test(c)) return say("Enter the 6-digit code.");
      var a = sb().auth;
      chk(await a.verifyOtp({ email: S.email, token: c, type: S.mode === "email_change" ? "email_change" : "signup" }));
      if (S.mode === "email_change" && S.pw) { var pw = S.pw; S.pw = ""; chk(await a.updateUser({ password: pw })); }
      done("Your account is ready.", true);
    });
  }
  function aForgot() {
    return run(async function () {
      var em = val("u-e").trim().toLowerCase(); if (!okEmail(em)) return say("Enter a valid email address.");
      S.email = em; S.mode = "reset";
      try { chk(await sb().auth.resetPasswordForEmail(em, capOpts())); } catch (e) { capReset(); throw e; }
      capReset(); cdSet("code", 60); go("reset");
    });
  }
  function aReset() {
    return run(async function () {
      var c = val("u-c").trim(), pw = val("u-p");
      if (!/^\d{6}$/.test(c)) return say("Enter the 6-digit code.");
      var a = sb().auth;
      chk(await a.verifyOtp({ email: S.email, token: c, type: "recovery" }));
      chk(await a.updateUser({ password: pw }));
      done("Password changed ✓", true);
    });
  }
  function aResend() {
    return run(async function () {
      if (Math.max(cdLeft("code"), cdLeft("send")) > 0) return;
      if (capOn() && !cap.token) return say("Please complete the security check first.");
      var a = sb().auth, o = capOpts();
      try {
        if (S.mode === "signup") chk(await a.resend({ type: "signup", email: S.email, options: o }));
        else if (S.mode === "email_change") chk(await a.resend({ type: "email_change", email: S.email, options: o }));
        else chk(await a.resetPasswordForEmail(S.email, o));
      } catch (e) { capReset(); throw e; }
      capReset(); cdSet("code", 60); say("A new code is on its way.", "ok");
    });
  }
  function aGoogle() {
    return run(async function () {
      var a = sb().auth, o = { redirectTo: location.origin + location.pathname }, r = null;
      if (S.guest && typeof a.linkIdentity === "function") r = await a.linkIdentity({ provider: "google", options: o });
      if (!r || r.error) r = await a.signInWithOAuth({ provider: "google", options: o });
      if (r.error) throw r.error;
    });
  }
  function aMfaGo() {
    return run(async function () {
      var c = val("u-c").trim(); if (!/^\d{6}$/.test(c)) return say("Enter the 6-digit code.");
      chk(await sb().auth.mfa.challengeAndVerify({ factorId: S.factor, code: c }));
      done("Welcome back.", true);
    });
  }
  async function aMfaOut() { try { await sb().auth.signOut(); } catch (e) { warn(e); } T = "login"; S.guest = false; go("auth"); }

  /* ---------- profile ---------- */
  function paintAvatar(src) {
    var a = q("#u-av"); if (!a) return;
    a.innerHTML = (typeof src === "string" && /^(https:\/\/|blob:)/.test(src)) ? '<img src="' + esc(src) + '" alt="Profile photo" width="96" height="96">' : esc(initial());
  }
  function toast(m, k) {
    var t = document.createElement("div"); t.className = "azu-toast " + (k || ""); t.setAttribute("role", "status"); t.textContent = m;
    if (toastEl && toastEl.parentNode) toastEl.parentNode.removeChild(toastEl);
    toastEl = t; document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, k === "bad" ? 5500 : 2600);
  }
  function flash() {
    var w = q("#u-avw"); if (w) { w.classList.remove("shot"); void w.offsetWidth; w.classList.add("shot"); }
    try { if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; } catch (e) { }
    var f = document.createElement("div"); f.className = "azu-flash"; document.body.appendChild(f);
    setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 600);
  }
  function toJpeg(file) {
    return new Promise(function (res, rej) {
      if (file.size > 20 * 1024 * 1024) return rej(mk("That photo is too large. Please choose one under 20 MB."));
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        try {
          var s = Math.min(im.naturalWidth, im.naturalHeight), c = document.createElement("canvas"), x;
          c.width = 320; c.height = 320; x = c.getContext("2d");
          x.fillStyle = "#fff"; x.fillRect(0, 0, 320, 320);
          x.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, 320, 320);
          URL.revokeObjectURL(u);
          c.toBlob(function (b) { b ? res(b) : rej(mk("We couldn't read this photo. Try another one.")); }, "image/jpeg", 0.82);
        } catch (e) { rej(e); }
      };
      im.onerror = function () { URL.revokeObjectURL(u); rej(mk("This photo format isn't supported. Try a JPG or PNG.")); };
      im.src = u;
    });
  }
  async function upload(file) {
    var c = sb(); if (busy || !file || !c || !user) return;
    busy = true; btns();
    var prev = meta("az_avatar"), pv = null;
    try {
      var blob = await toJpeg(file); pv = URL.createObjectURL(blob);
      paintAvatar(pv); flash(); toast("📸 Photo captured. Uploading…");
      var path = user.id + "/avatar.jpg", st = c.storage.from("avatars");
      chk(await st.upload(path, blob, { upsert: true, contentType: "image/jpeg", cacheControl: "3600" }));
      var url = st.getPublicUrl(path).data.publicUrl + "?v=" + Date.now();
      var u = chk(await c.auth.updateUser({ data: { az_avatar: url } }));
      user = (u.data && u.data.user) || user; paintAvatar(url); toast("✅ Profile photo saved", "ok");
    } catch (e) { paintAvatar(prev); toast("⚠️ " + friendly(e, "photo").m, "bad"); }
    if (pv) URL.revokeObjectURL(pv);
    busy = false; btns();
  }
  function pSave() {
    return run(async function () {
      var n = val("u-n").trim(), d = phone9(val("u-ph"));
      var r = chk(await sb().auth.updateUser({ data: { az_name: n, full_name: n, az_phone: "0" + d } }));
      user = (r.data && r.data.user) || user; oname = n; ophone = d;
      var h = q("#u-title"); if (h) h.textContent = n;
      toast("✅ Saved", "ok");
    });
  }
  function pChpw() {
    return run(async function () {
      var p = val("u-p"); if (!rulesOk(p)) return;
      chk(await sb().auth.updateUser({ password: p }));
      var i = q("#u-p"); if (i) i.value = ""; rulesPaint();
      toast("✅ Password changed", "ok");
    });
  }
  async function pOut() { try { await sb().auth.signOut(); } catch (e) { warn(e); } close(); try { location.reload(); } catch (e) { } }

  /* ---------- two-step verification (TOTP) ---------- */
  async function mfaLoad() {
    var box = q("#u-mfa"); if (!box) return;
    var a = sb() && sb().auth;
    if (!a || !a.mfa) { box.innerHTML = '<p class="hint">Not available right now.</p>'; return; }
    try {
      var r = await a.mfa.listFactors(), t = r && r.data && r.data.totp && r.data.totp[0];
      box = q("#u-mfa"); if (!box) return;
      S.factor = t ? t.id : ""; offAsk = false;
      box.innerHTML = t
        ? '<p class="hint">Two-step verification is <b>on</b>.</p><button type="button" class="btn alt" id="u-moff" data-a="mfa-off">Turn off</button>'
        : '<p class="hint">Add a second step with an authenticator app. Recommended for admins and instructors.</p><button type="button" class="btn alt" data-a="mfa-on">Turn on</button>';
    } catch (e) { warn(e); if (q("#u-mfa")) q("#u-mfa").innerHTML = '<p class="hint">Two-step settings are unavailable right now.</p>'; }
  }
  function mfaOn() {
    return run(async function () {
      var a = sb().auth, f = await a.mfa.listFactors(), all = (f && f.data && f.data.all) || [];
      for (var i = 0; i < all.length; i++) { if (all[i].status === "unverified") { try { await a.mfa.unenroll({ factorId: all[i].id }); } catch (e) { warn(e); } } }
      var r = chk(await a.mfa.enroll({ factorType: "totp", friendlyName: "Azmari " + Date.now() }));
      S.factor = r.data.id;
      var qr = r.data.totp && r.data.totp.qr_code, sec = r.data.totp && r.data.totp.secret, box = q("#u-mfa"); if (!box) return;
      box.innerHTML = '<p class="hint">Scan this code with Google Authenticator, Authy or a similar app, then enter the 6 digits.</p>' +
        (qr ? '<div class="qr"><img src="' + esc(qr) + '" alt="QR code" width="160" height="160"></div>' : "") +
        '<p class="hint">Or type this key: <b class="sec">' + esc(sec) + '</b></p>' + codeBox("u-mc") +
        '<button type="button" class="btn" data-a="mfa-ver">Confirm</button><button type="button" class="btn alt" data-a="mfa-cancel">Cancel</button>';
    });
  }
  function mfaVer() {
    return run(async function () {
      var c = val("u-mc").trim(); if (!/^\d{6}$/.test(c)) return say("Enter the 6-digit code.");
      chk(await sb().auth.mfa.challengeAndVerify({ factorId: S.factor, code: c }));
      toast("✅ Two-step verification is on", "ok"); await mfaLoad();
    });
  }
  function mfaCancel() { return run(async function () { try { await sb().auth.mfa.unenroll({ factorId: S.factor }); } catch (e) { warn(e); } await mfaLoad(); }); }
  function mfaOff() {
    if (!offAsk) { offAsk = true; var b = q("#u-moff"); if (b) b.textContent = "Tap again to turn off"; return; }
    return run(async function () { chk(await sb().auth.mfa.unenroll({ factorId: S.factor })); toast("Two-step verification is off", "ok"); await mfaLoad(); });
  }

  /* ---------- events ---------- */
  var ACT = { login: aLogin, signup: aSignup, verify: aVerify, "forgot-send": aForgot, "reset-save": aReset, resend: aResend, google: aGoogle, "mfa-go": aMfaGo, "mfa-out": aMfaOut, save: pSave, pw: pChpw, out: pOut, "mfa-on": mfaOn, "mfa-ver": mfaVer, "mfa-cancel": mfaCancel, "mfa-off": mfaOff };
  function onClick(e) {
    var t = e.target.closest ? e.target.closest("[data-a]") : null;
    if (!t) { if (e.target === root) close(); return; }
    var a = t.getAttribute("data-a");
    if (a === "close" || a === "guest") close();
    else if (a === "eye") { var i = q("#u-p"); if (i) i.type = i.type === "password" ? "text" : "password"; }
    else if (a === "tab-login" || a === "tab-signup") { T = a.slice(4); go("auth"); }
    else if (a === "v-forgot") go("forgot");
    else if (a === "pick") { var m = q("#u-menu"); if (m) m.hidden = !m.hidden; }
    else if (a === "take") { var f1 = q("#u-f1"); if (f1) f1.click(); }
    else if (a === "gallery") { var f2 = q("#u-f2"); if (f2) f2.click(); }
    else if (a === "legacy") { close(); if (oldOpen) try { oldOpen(); } catch (x) { warn(x); } }
    else if (ACT[a]) ACT[a]();
  }
  function onInput(e) {
    var t = e.target;
    if (t.id === "u-e") S.email = t.value.trim();
    if (t.id === "u-ph") t.value = fmt(phone9(t.value).slice(0, 9));
    if (t.id === "u-c" || t.id === "u-mc") {
      t.value = t.value.replace(/\D/g, "").slice(0, 6);
      if (t.id === "u-c" && t.value.length === 6 && !busy) { if (V === "verify") aVerify(); else if (V === "mfa") aMfaGo(); }
    }
    refresh();
  }
  function onChange(e) {
    var t = e.target;
    if (t.id === "u-f1" || t.id === "u-f2") { var f = t.files && t.files[0]; t.value = ""; var m = q("#u-menu"); if (m) m.hidden = true; upload(f); return; }
    refresh();
  }
  function onKey(e) {
    if (e.key === "Escape") return close();
    if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "checkbox") { var b = q("#u-go"); if (b && !b.disabled && !busy) b.click(); }
  }
  function build() {
    if (root && document.body.contains(root)) return;
    if (!document.getElementById("azu-css")) { var st = document.createElement("style"); st.id = "azu-css"; st.textContent = CSS; document.head.appendChild(st); }
    root = document.createElement("div"); root.id = "azu";
    root.addEventListener("click", onClick); root.addEventListener("input", onInput);
    root.addEventListener("change", onChange); root.addEventListener("keydown", onKey);
    document.body.appendChild(root);
    clearInterval(tick); tick = setInterval(btns, 1000);
  }
  function close() {
    clearInterval(tick); busy = false; S.pw = "";
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
    if (reloadAfter) { reloadAfter = false; try { location.reload(); } catch (e) { } }
  }
  function open() {
    var c = sb();
    if (!c) { if (orig) return orig.apply(this, arguments); return; }
    var mode = arguments[0];
    reloadAfter = false; S.pw = ""; T = mode === "signup" ? "signup" : "login";
    build(); go("load");
    c.auth.getSession().then(async function (r) {
      var u = r.data && r.data.session && r.data.session.user;
      if (!root) return;
      if (u && u.email && !u.is_anonymous) {
        user = u; S.email = u.email; S.guest = false;
        if (await needMfa()) return go("mfa");
        go("profile");
      } else { user = null; S.guest = !!(u && u.is_anonymous); go("auth"); }
    }).catch(function (e) { warn(e); if (root) go("auth"); });
  }

  /* ---------- hook into the existing app ---------- */
  function install() {
    try {
      if (window.azAccount && window.azAccount.open !== open) {
        orig = window.azAccount.open; origClose = window.azAccount.close;
        window.azAccount.open = open;
        window.azAccount.close = function () { close(); if (origClose) try { origClose(); } catch (e) { } };
      } else if (!window.azAccount) { window.azAccount = { open: open, close: close }; }
      var p = window.openAcct;
      if (typeof p === "function" && !p.__azu) {
        oldOpen = function () { return p.apply(window, arguments); };
        var w = function () { if (!sb()) return p.apply(this, arguments); open("login"); };
        w.__azu = true; window.openAcct = w;
      }
    } catch (e) { warn(e); }
  }
  var n = 0, iv = setInterval(function () { install(); if (++n > 20) clearInterval(iv); }, 500);
  window.azAuth = { open: open, close: close };
})();
