(function () {
  "use strict";
  var EMAIL_OK = false;
  var root = null, V = "load", T = "login", email = "", guest = false, busy = false, lockUntil = 0, tick = null;
  var orig = null, origClose = null, oldOpen = null, reload = false;

  var CSS = "" +
"#azu{position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(3,8,20,.78);overflow:auto}" +
"#azu .c{position:relative;width:100%;max-width:400px;max-height:94vh;overflow:auto;box-sizing:border-box;padding:24px 20px 18px;border-radius:26px;background:linear-gradient(180deg,#10224a,#0a1631);border:1px solid #23407a;color:#eaf3ff;font:15px/1.4 -apple-system,system-ui,'Segoe UI',Roboto,sans-serif;box-shadow:0 24px 70px rgba(0,0,0,.6)}" +
"@media(max-width:520px){#azu{align-items:flex-end;padding:0}#azu .c{max-width:none;border-radius:26px 26px 0 0;max-height:92vh}}" +
"#azu h2{margin:0 0 4px;font-size:22px;color:#fff}" +
"#azu .s{margin:0 0 10px;font-size:13.5px;color:#9db6df}#azu .s b{color:#fff}" +
"#azu .tabs{display:flex;margin:2px 40px 16px 0;padding:4px;border-radius:16px;background:#0a1631;border:1px solid #23407a}" +
"#azu .tabs button{flex:1;height:38px;border:0;border-radius:12px;background:none;color:#9db6df;font-size:14px;font-weight:700;cursor:pointer}" +
"#azu .tabs button+button{margin-left:4px}" +
"#azu .tabs button.on{background:linear-gradient(90deg,#2ad0ff,#1a8cff);color:#04121f}" +
"#azu label{display:block;margin:12px 0 6px;font-size:12.5px;font-weight:600;color:#9db6df}" +
"#azu input{width:100%;box-sizing:border-box;height:48px;padding:0 14px;border-radius:14px;border:1px solid rgba(160,205,255,.15);background:#0c1b3b;color:#fff;font-size:16px}" +
"#azu input::placeholder{color:#5f7aa8}" +
"#azu input:focus{outline:0;border-color:#2ad0ff}" +
"#azu .row{display:flex;align-items:center}#azu .row input{flex:1;min-width:0}" +
"#azu .eye{flex:none;width:48px;height:48px;margin-left:8px;border:0;border-radius:14px;background:#16305f;font-size:16px;cursor:pointer;color:#fff}" +
"#azu .code{text-align:center;letter-spacing:.5em;font-size:24px;font-weight:700}" +
"#azu .hint{margin:6px 0 0;font-size:12px;color:#7f98c4}" +
"#azu .msg{min-height:18px;margin-top:8px;font-size:13px;color:#ffc46b}#azu .msg.ok{color:#3ddc97}" +
"#azu .btn{display:block;width:100%;height:52px;margin-top:12px;border:0;border-radius:26px;background:linear-gradient(90deg,#2ad0ff,#1a8cff);color:#04121f;font-size:16px;font-weight:800;cursor:pointer}" +
"#azu .btn.alt{background:#0c1b3b;border:1px solid rgba(160,205,255,.15);color:#fff;font-weight:700}" +
"#azu .btn:disabled{opacity:.45;cursor:not-allowed}" +
"#azu .gb{display:block;width:100%;height:50px;margin-top:8px;border:1px solid rgba(160,205,255,.15);border-radius:25px;background:#fff;color:#1f1f1f;font-size:15px;font-weight:700;cursor:pointer}" +
"#azu .or{margin:12px 0 0;text-align:center;font-size:12px;color:#7f98c4}" +
"#azu .ln{display:block;margin:4px auto 0;background:none;border:0;padding:8px;color:#7fd8ff;font-size:14px;font-weight:600;cursor:pointer}" +
"#azu .x{position:absolute;top:12px;right:12px;width:36px;height:36px;border:0;border-radius:18px;background:#16305f;color:#fff;font-size:16px;cursor:pointer}" +
"#azu .ctr{text-align:center}#azu .big{font-size:46px}";

  function sb() { return window.azSupabase || null; }
  function q(s) { return root ? root.querySelector(s) : null; }
  function val(id) { var e = q("#" + id); return e ? e.value : ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function okEmail(e) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e); }
  function okPw(p) { return p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p); }
  function say(m, ok) { var e = q("#u-msg"); if (e) { e.className = "msg" + (ok ? " ok" : ""); e.textContent = m || ""; } }
  function locked() { var l = Math.ceil((lockUntil - Date.now()) / 1000); return l > 0 ? l : 0; }

  function friendly(e) {
    var m = String((e && e.message) || e || ""), l = (String((e && e.code) || "") + " " + m).toLowerCase(), s = e && e.status;
    try { console.warn("azu", e); } catch (x) { }
    if (/failed to fetch|network|load failed/.test(l) || s === 0) return "No internet connection. Check it and try again.";
    if (/rate.?limit|too many/.test(l) || s === 429) { lockUntil = Date.now() + 120000; return "Too many tries. Please wait two minutes."; }
    if (/invalid.*(login|credentials)/.test(l)) return "Email or password is not right. Check them, or reset your password.";
    if (/not.?confirmed/.test(l)) return "Please confirm your email first.";
    if (/already|registered|exists/.test(l)) return "This email may already have an account. Try logging in.";
    if (/same.?password|different from the old/.test(l)) return "Choose a password you have not used before.";
    if (/weak|pwned|password should/.test(l)) return "Choose a longer password with letters and numbers.";
    if (/sending|smtp|confirmation email|recovery email|email change/.test(l)) return "We can't send emails right now. Please use Google, or try again later.";
    if (/expired|otp|token/.test(l)) return "That code is wrong or has expired. Ask for a new one.";
    if (/provider|oauth/.test(l)) return "Google sign-in is not ready yet. Use your email instead.";
    if (/anonymous/.test(l)) return "You are using a guest session. Log in or create an account.";
    return "We could not finish that. Please try again in a moment.";
  }

  function pwField(label, ac) {
    return '<label for="u-p">' + label + '</label><div class="row"><input id="u-p" type="password" autocomplete="' + ac + '" placeholder="Password"><button type="button" class="eye" data-a="eye" aria-label="Show or hide password">👁</button></div>';
  }
  var MSG = '<div class="msg" id="u-msg" role="status"></div>';
  var GB = '<div class="or">or</div><button type="button" class="gb" data-a="google">Continue with Google</button>';
  var EM = function () { return '<label for="u-e">Email</label><input id="u-e" type="email" autocomplete="email" inputmode="email" placeholder="name@email.com" value="' + esc(email) + '">'; };
  var CODE = '<label for="u-c">6-digit code</label><input id="u-c" class="code" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="••••••">';
  function tabs() { return '<div class="tabs"><button type="button" data-a="tab-login" class="' + (T === "login" ? "on" : "") + '">Log in</button><button type="button" data-a="tab-signup" class="' + (T === "signup" ? "on" : "") + '">Create account</button></div>'; }

  function NOMAIL() {
    return '<h2>Forgot your password?</h2><p class="s">Reset codes by email are not available yet, so there is nothing to wait for.</p>' +
      '<p class="s">The quickest way back in: tap <b>Continue with Google</b> and choose the same email address. No password is needed.</p>' + MSG +
      '<button type="button" class="gb" data-a="google">Continue with Google</button>' +
      '<button type="button" class="ln" data-a="tab-login">\u2190 Back to log in</button>';
  }
  var VIEWS = {
    load: function () { return '<p class="s ctr" style="padding:30px 0">Loading…</p>'; },
    auth: function () {
      if (T === "login") return tabs() + '<h2>Welcome back</h2>' + EM() + pwField("Password", "current-password") + MSG +
        '<button type="button" class="btn" id="u-go" data-a="login" data-l="Log in">Log in</button>' + GB +
        '<button type="button" class="ln" data-a="v-forgot">Forgot password?</button>';
      return tabs() + '<h2>Create account</h2>' + (guest && EMAIL_OK ? '<p class="s">Your guest data will be kept.</p>' : '<p class="s">Free. Just email and password.</p>') +
        EM() + pwField("Password", "new-password") + '<p class="hint">At least 8 characters, with a letter and a number.</p>' + MSG +
        '<button type="button" class="btn" id="u-go" data-a="signup" data-l="Create account">Create account</button>' + GB;
    },
    forgot: function () {
      if (!EMAIL_OK) return NOMAIL();
      return '<h2>Forgot password?</h2><p class="s">Enter your email and we will send a 6-digit code.</p>' + EM() + MSG +
        '<button type="button" class="btn" id="u-go" data-a="send" data-l="Send code">Send code</button>' +
        '<button type="button" class="ln" data-a="tab-login">← Back to log in</button>';
    },
    reset: function () {
      return '<h2>New password</h2><p class="s">If <b>' + esc(email) + '</b> has an account, a code is on its way. Check spam too.</p>' + CODE +
        pwField("New password", "new-password") + MSG +
        '<button type="button" class="btn" id="u-go" data-a="save-pw" data-l="Save password">Save password</button>' +
        '<button type="button" class="ln" data-a="v-forgot">Send a new code</button>';
    },
    me: function () {
      return '<h2>My account</h2><p class="s"><b>' + esc(email) + '</b></p>' +
        (oldOpen ? '<button type="button" class="btn" data-a="legacy">Profile &amp; location</button>' : "") +
        '<button type="button" class="btn alt" data-a="out">Sign out</button>';
    }
  };

  function paint() {
    var b = q("#u-go"); if (!b) return;
    var l = locked(); b.textContent = busy ? "Please wait…" : (l > 0 ? "Try again in " + l + "s" : b.getAttribute("data-l"));
    b.disabled = busy || l > 0;
  }
  function render() {
    if (!root) return;
    root.innerHTML = '<div class="c" role="dialog" aria-modal="true"><button type="button" class="x" data-a="close" aria-label="Close">✕</button>' + VIEWS[V]() + "</div>";
    paint();
    setTimeout(function () { var f = q("input"); if (f && V !== "load") f.focus(); }, 60);
  }
  function go(v) { V = v; render(); }
  function done(m, rl) {
    if (!root) return; V = "done"; reload = !!rl;
    root.innerHTML = '<div class="c ctr"><div class="big">✅</div><h2>' + esc(m) + '</h2><button type="button" class="btn" data-a="close">Continue</button></div>';
    setTimeout(function () { if (V === "done") close(); }, 1400);
  }
  async function run(fn) {
    if (busy) return; busy = true; paint(); say("");
    try { await fn(); } catch (e) { say(friendly(e)); }
    busy = false; paint();
  }
  function chk(r) { if (r && r.error) throw r.error; return r; }

  function aLogin() {
    return run(async function () {
      var em = val("u-e").trim().toLowerCase(), pw = val("u-p"); email = em;
      if (!okEmail(em) || !pw) return say("Enter your email and password.");
      chk(await sb().auth.signInWithPassword({ email: em, password: pw }));
      done("Welcome back.", true);
    });
  }
  function aSignup() {
    return run(async function () {
      var em = val("u-e").trim().toLowerCase(), pw = val("u-p"); email = em;
      if (!okEmail(em)) return say("Enter a valid email address.");
      if (!okPw(pw)) return say("Use at least 8 characters, with a letter and a number.");
      var a = sb().auth;
      if (guest && EMAIL_OK) {
        var r1 = chk(await a.updateUser({ email: em, password: pw })), u1 = r1.data && r1.data.user;
        if (u1 && u1.new_email) return say("Check your email to confirm this address, then log in.", true);
        return done("Your account is ready.", true);
      }
      var r = chk(await a.signUp({ email: em, password: pw })), u = r.data && r.data.user;
      if (u && u.identities && u.identities.length === 0) return say("This email may already have an account. Try logging in.");
      if (r.data && r.data.session) return done("Your account is ready.", true);
      say("Check your email to confirm your account, then log in.", true);
    });
  }
  function aSend() {
    return run(async function () {
      var em = val("u-e").trim().toLowerCase(); email = em;
      if (!okEmail(em)) return say("Enter a valid email address.");
      chk(await sb().auth.resetPasswordForEmail(em));
      lockUntil = Date.now() + 30000; go("reset");
    });
  }
  function aSavePw() {
    return run(async function () {
      var c = val("u-c").trim(), pw = val("u-p");
      if (!/^\d{6}$/.test(c)) return say("Enter the 6-digit code.");
      if (!okPw(pw)) return say("Use at least 8 characters, with a letter and a number.");
      var a = sb().auth;
      chk(await a.verifyOtp({ email: email, token: c, type: "recovery" }));
      chk(await a.updateUser({ password: pw }));
      done("Password changed ✓", true);
    });
  }
  function aGoogle() {
    return run(async function () {
      var a = sb().auth, o = { redirectTo: location.origin + location.pathname }, r = null;
      if (guest && typeof a.linkIdentity === "function") r = await a.linkIdentity({ provider: "google", options: o });
      if (!r || r.error) r = await a.signInWithOAuth({ provider: "google", options: o });
      if (r.error) throw r.error;
    });
  }
  async function aOut() { try { await sb().auth.signOut(); } catch (e) { } close(); try { location.reload(); } catch (e) { } }

  var ACT = { login: aLogin, signup: aSignup, send: aSend, "save-pw": aSavePw, google: aGoogle, out: aOut };
  function onClick(e) {
    var t = e.target.closest ? e.target.closest("[data-a]") : null;
    if (!t) { if (e.target === root) close(); return; }
    var a = t.getAttribute("data-a");
    if (a === "close") close();
    else if (a === "eye") { var i = q("#u-p"); if (i) i.type = i.type === "password" ? "text" : "password"; }
    else if (a === "tab-login" || a === "tab-signup") { T = a.slice(4); go("auth"); }
    else if (a === "v-forgot") go("forgot");
    else if (a === "legacy") { close(); if (oldOpen) try { oldOpen(); } catch (x) { } }
    else if (ACT[a]) ACT[a]();
  }
  function onInput(e) {
    var t = e.target;
    if (t.id === "u-e") email = t.value.trim();
    if (t.id === "u-c") t.value = t.value.replace(/\D/g, "").slice(0, 6);
  }
  function onKey(e) {
    if (e.key === "Escape") return close();
    if (e.key === "Enter" && e.target.tagName === "INPUT") { var b = q("#u-go"); if (b && !b.disabled) b.click(); }
  }
  function build() {
    if (root && document.body.contains(root)) return;
    if (!document.getElementById("azu-css")) { var st = document.createElement("style"); st.id = "azu-css"; st.textContent = CSS; document.head.appendChild(st); }
    root = document.createElement("div"); root.id = "azu";
    root.addEventListener("click", onClick); root.addEventListener("input", onInput); root.addEventListener("keydown", onKey);
    document.body.appendChild(root);
    clearInterval(tick); tick = setInterval(paint, 1000);
  }
  function close() {
    clearInterval(tick); busy = false;
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
    if (reload) { reload = false; try { location.reload(); } catch (e) { } }
  }
  function open(mode) {
    var c = sb();
    if (!c) { if (orig) return orig.apply(this, arguments); return; }
    reload = false; T = mode === "signup" ? "signup" : "login";
    build(); go("load");
    c.auth.getSession().then(function (r) {
      var u = r.data && r.data.session && r.data.session.user;
      if (!root) return;
      if (u && u.email && !u.is_anonymous) { email = u.email; guest = false; go("me"); }
      else { guest = !!(u && u.is_anonymous); go("auth"); }
    }).catch(function () { if (root) go("auth"); });
  }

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
    } catch (e) { }
  }
  var n = 0, iv = setInterval(function () { install(); if (++n > 20) clearInterval(iv); }, 500);
  window.azAuth = { open: open, close: close };
})();
