(function () {
  "use strict";
  var COMMON = ["password", "12345678", "123456789", "qwerty123", "abc12345", "password1", "iloveyou", "11111111", "azmari123"];
  var root = null, V = "load", T = "login", S = { email: "", pw: "", mode: "", guest: false }, cd = 0, tmr = null, busy = false, orig = null, origClose = null, oldOpen = null, reloadAfter = false;

  var CSS = `
#azu{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(3,8,20,.78);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);overflow:auto}
#azu .c{position:relative;width:100%;max-width:410px;max-height:94vh;overflow:auto;box-sizing:border-box;padding:24px 20px 18px;border-radius:26px;background:linear-gradient(180deg,#10224a,#0a1631);border:1px solid #23407a;color:#eaf3ff;font:15px/1.4 -apple-system,system-ui,Segoe UI,Roboto,sans-serif;box-shadow:0 24px 70px rgba(0,0,0,.6)}
@media(max-width:520px){#azu{align-items:flex-end;padding:0}#azu .c{max-width:none;border-radius:26px 26px 0 0;max-height:92vh}}
#azu h2{margin:0 0 4px;font-size:22px;color:#fff}
#azu .s{margin:0 0 12px;font-size:13.5px;color:#9db6df}
#azu .s b{color:#fff}
#azu .tabs{display:flex;gap:4px;margin:2px 36px 16px 0;padding:4px;border-radius:16px;background:#0a1631;border:1px solid #23407a}
#azu .tabs button{flex:1;height:38px;border:0;border-radius:12px;background:none;color:#9db6df;font-size:14px;font-weight:700;cursor:pointer}
#azu .tabs button.on{background:linear-gradient(90deg,#2ad0ff,#1a8cff);color:#04121f}
#azu label{display:block;margin:12px 0 6px;font-size:12.5px;font-weight:600;color:#9db6df}
#azu input[type=text],#azu input[type=email],#azu input[type=password],#azu input[type=tel]{width:100%;box-sizing:border-box;height:48px;padding:0 14px;border-radius:14px;border:1px solid #2a4378;background:#0c1b3b;color:#fff;font-size:16px}
#azu input::placeholder{color:#5f7aa8}
#azu input:focus{outline:0;border-color:#2ad0ff;box-shadow:0 0 0 3px rgba(42,208,255,.22)}
#azu .row{display:flex;gap:8px;align-items:center}
#azu .pre{flex:none;height:48px;display:flex;align-items:center;padding:0 12px;border-radius:14px;background:#16305f;font-size:14px;white-space:nowrap}
#azu .eye{flex:none;width:48px;height:48px;border:0;border-radius:14px;background:#16305f;font-size:16px;cursor:pointer;color:#fff}
#azu .code{text-align:center;letter-spacing:.5em;font-size:26px!important;font-weight:700}
#azu .bar{height:5px;margin-top:10px;border-radius:3px;background:#1b3366;overflow:hidden}
#azu .bar i{display:block;height:100%;width:0;background:#e5484d;transition:width .25s,background .25s}
#azu .str{margin-top:4px;font-size:12px;font-weight:700;color:#9db6df}
#azu .rules{margin:6px 0 0;padding:0;list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:2px 10px;font-size:12px;color:#7f98c4}
#azu .rules li.ok{color:#3ddc97}
#azu .rules span{display:inline-block;width:14px}
#azu .chk{display:flex;gap:10px;align-items:center;margin-top:14px;font-weight:400;font-size:13.5px;color:#cfe0ff;cursor:pointer}
#azu .chk input{width:22px;height:22px;flex:none;accent-color:#2ad0ff}
#azu .err{min-height:18px;margin-top:8px;font-size:13px;color:#ff7b86}
#azu .err.ok{color:#3ddc97}
#azu .err small{display:block;margin-top:2px;font-size:11px;color:#7f98c4;word-break:break-word}
#azu .btn{width:100%;height:52px;margin-top:12px;border:0;border-radius:26px;background:linear-gradient(90deg,#2ad0ff,#1a8cff);color:#04121f;font-size:16px;font-weight:800;cursor:pointer}
#azu .btn.alt{background:#0c1b3b;border:1px solid #2a4378;color:#fff;font-weight:700}
#azu .btn:disabled{opacity:.4;cursor:not-allowed}
#azu .lk{display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px;margin-top:8px}
#azu .ln{background:none;border:0;padding:8px 0;color:#7fd8ff;font-size:14px;font-weight:600;cursor:pointer}
#azu .ln:disabled{opacity:.5}
#azu .x{position:absolute;top:12px;right:12px;width:36px;height:36px;border:0;border-radius:18px;background:#16305f;color:#fff;font-size:16px;cursor:pointer}
#azu .big{text-align:center;font-size:46px}
#azu .dn{text-align:center}
#azu .note{margin:0 0 10px;padding:9px 12px;border-radius:12px;background:#12305a;font-size:12.5px;color:#bfe6ff}
#azu .av{width:60px;height:60px;margin:0 auto 8px;border-radius:30px;background:linear-gradient(135deg,#2ad0ff,#1a8cff);color:#04121f;font-size:26px;font-weight:800;display:flex;align-items:center;justify-content:center}
#azu .ctr{text-align:center}
#azu .ld{padding:40px 0;text-align:center;color:#9db6df}`;

  function sb() { return window.azSupabase || null; }
  function q(s) { return root ? root.querySelector(s) : null; }
  function val(id) { var e = q("#" + id); return e ? e.value : ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function okEmail(e) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e); }
  function phone9(raw) { var d = String(raw).replace(/\D/g, ""); if (d.indexOf("251") === 0 && d.length === 12) d = d.slice(3); if (d.charAt(0) === "0") d = d.slice(1); return d; }
  function okPhone(d) { return /^[79]\d{8}$/.test(d); }

  function rules(pw) {
    var low = pw.toLowerCase(), nm = (val("u-e") || S.email || "").split("@")[0].toLowerCase();
    return [
      ["8+ characters", pw.length >= 8], ["Uppercase letter", /[A-Z]/.test(pw)],
      ["Lowercase letter", /[a-z]/.test(pw)], ["A number", /\d/.test(pw)],
      ["A symbol (! ? # @)", /[^A-Za-z0-9]/.test(pw)],
      ["Not a common password", !COMMON.some(function (c) { return low.indexOf(c) > -1; })],
      ["Not your email name", !(nm.length >= 3 && low.indexOf(nm) > -1)]
    ];
  }
  function renderRules() {
    var box = q("#u-rules"); if (!box) return true;
    var pw = val("u-p"), r = rules(pw), n = r.filter(function (x) { return x[1]; }).length, ok = n === r.length;
    box.innerHTML = r.map(function (x) { return '<li class="' + (x[1] ? "ok" : "") + '"><span>' + (x[1] ? "✓" : "○") + "</span>" + x[0] + "</li>"; }).join("");
    var b = q("#u-bar i"); if (b) { b.style.width = (pw ? Math.round(n / r.length * 100) : 0) + "%"; b.style.background = ok ? "#3ddc97" : (n >= 5 ? "#f5a524" : "#e5484d"); }
    var s = q("#u-str"); if (s) s.textContent = pw ? (ok ? "Strong password" : (n >= 5 ? "Almost there" : "Weak")) : "";
    return ok;
  }
  function refresh() {
    var b = q("#u-go"); if (!b || busy) return;
    var rok = renderRules(), ok = true;
    if (V === "auth" && T === "signup") ok = val("u-n").trim().length >= 2 && okPhone(phone9(val("u-ph"))) && okEmail(val("u-e").trim()) && rok && !!(q("#u-ag") && q("#u-ag").checked);
    else if (V === "reset") ok = /^\d{6}$/.test(val("u-c").trim()) && rok;
    else if (V === "chpw") ok = rok;
    b.disabled = !ok;
  }
  function err(m, d, good) {
    var e = q("#u-err"); if (!e) return;
    e.className = "err" + (good ? " ok" : "");
    e.innerHTML = esc(m) + (d ? "<small>" + esc(d) + "</small>" : "");
  }
  function wait(on) {
    busy = on; var b = q("#u-go"); if (!b) return;
    if (on) { b.__t = b.textContent; b.textContent = "Please wait…"; b.disabled = true; }
    else { if (b.__t) b.textContent = b.__t; refresh(); }
  }
  function fail(e) {
    try { console.warn("azu auth error", e); } catch (x) { }
    var m = String((e && e.message) || ""), l = m.toLowerCase(), s = e && e.status, out;
    if (/anonymous/.test(l)) out = "You are using a guest session. Log in or create an account first.";
    else if (/invalid login/.test(l)) out = "Email or password is wrong.";
    else if (/already|registered/.test(l)) out = "This email already has an account. Log in or reset your password.";
    else if (/rate limit|too many|over_/.test(l) || s === 429) out = "Too many tries. Please wait a few minutes and try again.";
    else if (/not confirmed/.test(l)) out = "Please confirm your email first. Use Create account to get a new code.";
    else if (/different|same password/.test(l)) out = "Choose a password you have not used before.";
    else if (/expired|invalid|token/.test(l)) out = "That code is wrong or expired. Try again or send a new one.";
    else if (/fetch|network|failed to/.test(l)) out = "No connection. Check your internet and try again.";
    else if (s >= 500 || /sending|smtp/.test(l)) out = "We could not send the email right now. Please try again in a few minutes.";
    else out = "Something went wrong. Please try again.";
    err(out, m ? m.slice(0, 140) : "");
  }
  function ui() {
    var b = q("#u-rs"), c = q("#u-cd");
    if (b) b.disabled = cd > 0;
    if (c) c.textContent = cd > 0 ? " (" + cd + "s)" : "";
  }
  function startCd() { cd = 60; clearInterval(tmr); ui(); tmr = setInterval(function () { cd--; ui(); if (cd <= 0) clearInterval(tmr); }, 1000); }

  function pwField(label, ac, ph) {
    return `<label for="u-p">${label}</label><div class="row"><input id="u-p" type="password" autocomplete="${ac}" placeholder="${ph || "Your password"}"><button type="button" class="eye" data-a="eye" aria-label="Show or hide password">👁</button></div>`;
  }
  var RULES = '<div class="bar" id="u-bar"><i></i></div><div class="str" id="u-str"></div><ul class="rules" id="u-rules"></ul>';
  function sent() { return `<p class="s">We sent a 6-digit code to <b>${esc(S.email)}</b>. It can take a minute. Check spam too.</p>`; }
  function tabs() {
    return `<div class="tabs"><button data-a="tab-login" class="${T === "login" ? "on" : ""}">Log in</button><button data-a="tab-signup" class="${T === "signup" ? "on" : ""}">Create account</button></div>`;
  }
  var VIEWS = {
    load: function () { return '<div class="ld">Loading…</div>'; },
    auth: function () {
      var g = oldOpen ? '<div class="ctr"><button class="ln" data-a="guest">Continue as guest</button></div>' : "";
      if (T === "login") return `${tabs()}<h2>Welcome back</h2><p class="s">One account for Academy, Store, Jobs, Bands and Events.</p>
<label for="u-e">Email</label><input id="u-e" type="email" autocomplete="email" inputmode="email" value="${esc(S.email)}" placeholder="name@email.com">
${pwField("Password", "current-password")}
<div class="err" id="u-err" role="alert"></div>
<button class="btn" id="u-go" data-a="login">Log in</button>
<div class="lk"><button class="ln" data-a="v-forgot">Forgot password?</button></div>${g}`;
      return `${tabs()}<h2>Create your account</h2>${S.guest ? '<div class="note">Your current guest data will be kept on this account.</div>' : '<p class="s">Free. Takes one minute.</p>'}
<label for="u-n">Full name</label><input id="u-n" type="text" autocomplete="name" placeholder="Your full name">
<label for="u-ph">Phone</label><div class="row"><span class="pre">🇪🇹 +251</span><input id="u-ph" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="911 234 567"></div>
<label for="u-e">Email</label><input id="u-e" type="email" autocomplete="email" inputmode="email" value="${esc(S.email)}" placeholder="name@email.com">
${pwField("Create a strong password", "new-password", "Create a password")}${RULES}
<label class="chk"><input type="checkbox" id="u-ag"><span>I agree to the Terms and Privacy Policy</span></label>
<div class="err" id="u-err" role="alert"></div>
<button class="btn" id="u-go" data-a="signup" disabled>Create account</button>${g}`;
    },
    verify: function () {
      return `<h2>Check your email</h2>${sent()}
<input id="u-c" class="code" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="••••••" aria-label="6-digit code">
<div class="err" id="u-err" role="alert"></div>
<button class="btn" id="u-go" data-a="verify">Verify</button>
<div class="lk"><span><button class="ln" id="u-rs" data-a="resend">Send a new code</button><span id="u-cd"></span></span><button class="ln" data-a="v-auth">Change email</button></div>`;
    },
    forgot: function () {
      return `<h2>Forgot password?</h2><p class="s">Enter your email. If it has an account, we will send a code.</p>
<label for="u-e">Email</label><input id="u-e" type="email" autocomplete="email" inputmode="email" value="${esc(S.email)}" placeholder="name@email.com">
<div class="err" id="u-err" role="alert"></div>
<button class="btn" id="u-go" data-a="forgot-send">Send code</button>
<div class="lk"><button class="ln" data-a="tab-login">← Back to log in</button></div>`;
    },
    reset: function () {
      return `<h2>New password</h2>${sent()}
<input id="u-c" class="code" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="••••••" aria-label="6-digit code">
${pwField("New password", "new-password", "New password")}${RULES}
<div class="err" id="u-err" role="alert"></div>
<button class="btn" id="u-go" data-a="reset-save" disabled>Save password</button>
<div class="lk"><span><button class="ln" id="u-rs" data-a="resend">Send a new code</button><span id="u-cd"></span></span><button class="ln" data-a="tab-login">Back to log in</button></div>`;
    },
    chpw: function () {
      var nm = S.name || S.email.split("@")[0] || "?";
      return `<div class="ctr"><div class="av">${esc(nm.charAt(0).toUpperCase())}</div><h2>${esc(S.name || "My account")}</h2><p class="s">${esc(S.email)}</p></div>
${pwField("New password", "new-password", "New password")}${RULES}
<div class="err" id="u-err" role="alert"></div>
<button class="btn" id="u-go" data-a="chpw" disabled>Save password</button>
${oldOpen ? '<button class="btn alt" data-a="guest">← Back to profile</button>' : ""}`;
    }
  };

  function render() {
    if (!root) return;
    root.innerHTML = '<div class="c" role="dialog" aria-modal="true"><button type="button" class="x" data-a="close" aria-label="Close">✕</button>' + VIEWS[V]() + "</div>";
    refresh(); ui();
    setTimeout(function () { var f = q(V === "verify" || V === "reset" ? "#u-c" : "input:not([type=checkbox])"); if (f && V !== "load") f.focus(); }, 60);
  }
  function go(v) { V = v; render(); }
  function done(m, reload) {
    if (!root) return; V = "done"; reloadAfter = !!reload;
    root.innerHTML = '<div class="c dn"><div class="big">✅</div><h2>' + esc(m) + '</h2><button class="btn" data-a="close">Continue</button></div>';
    setTimeout(function () { if (V === "done") close(); }, 1600);
  }

  async function aLogin() {
    var em = val("u-e").trim().toLowerCase(), pw = val("u-p");
    if (!em || !pw) return err("Enter your email and password.");
    if (!okEmail(em)) return err("Enter a valid email.");
    S.email = em; wait(true);
    try {
      var r = await sb().auth.signInWithPassword({ email: em, password: pw });
      wait(false); if (r.error) return fail(r.error);
      done("Welcome back.", true);
    } catch (e) { wait(false); fail(e); }
  }
  async function aSignup() {
    var n = val("u-n").trim(), d = phone9(val("u-ph")), em = val("u-e").trim().toLowerCase(), pw = val("u-p");
    var meta = { az_name: n, full_name: n, az_phone: "0" + d };
    S.email = em; wait(true);
    try {
      if (S.guest) {
        var r1 = await sb().auth.updateUser({ email: em, data: meta });
        if (r1.error) { wait(false); return fail(r1.error); }
        var ru = r1.data && r1.data.user;
        if (ru && ru.email && ru.email.toLowerCase() === em && !ru.new_email) {
          var r2 = await sb().auth.updateUser({ password: pw });
          wait(false); if (r2.error) return fail(r2.error);
          return done("Your account is ready.", true);
        }
        wait(false);
        S.pw = pw; S.mode = "email_change"; go("verify"); startCd(); return;
      }
      var r = await sb().auth.signUp({ email: em, password: pw, options: { data: meta } });
      wait(false); if (r.error) return fail(r.error);
      var u = r.data && r.data.user;
      if (u && u.identities && u.identities.length === 0) return err("This email already has an account. Log in or reset your password.");
      if (r.data && r.data.session) return done("Your account is ready.", true);
      S.mode = "signup"; go("verify"); startCd();
    } catch (e) { wait(false); fail(e); }
  }
  async function aVerify() {
    var c = val("u-c").trim();
    if (!/^\d{6}$/.test(c)) return err("Enter the 6-digit code.");
    wait(true);
    try {
      var r = await sb().auth.verifyOtp({ email: S.email, token: c, type: S.mode === "email_change" ? "email_change" : "signup" });
      if (r.error) { wait(false); return fail(r.error); }
      if (S.mode === "email_change" && S.pw) {
        var u = await sb().auth.updateUser({ password: S.pw }); S.pw = "";
        if (u.error) { wait(false); return fail(u.error); }
      }
      wait(false); done("Your account is ready.", true);
    } catch (e) { wait(false); fail(e); }
  }
  async function aForgot() {
    var em = val("u-e").trim().toLowerCase();
    if (!okEmail(em)) return err("Enter a valid email.");
    S.email = em; S.mode = "reset"; wait(true);
    try {
      var r = await sb().auth.resetPasswordForEmail(em);
      wait(false); if (r.error) return fail(r.error);
      go("reset"); startCd();
    } catch (e) { wait(false); fail(e); }
  }
  async function aReset() {
    var c = val("u-c").trim(), pw = val("u-p"); wait(true);
    try {
      var r = await sb().auth.verifyOtp({ email: S.email, token: c, type: "recovery" });
      if (r.error) { wait(false); return fail(r.error); }
      var u = await sb().auth.updateUser({ password: pw });
      wait(false); if (u.error) return fail(u.error);
      done("Password changed ✓", true);
    } catch (e) { wait(false); fail(e); }
  }
  async function aChpw() {
    var pw = val("u-p"); wait(true);
    try {
      var g = await sb().auth.getUser(), gu = g && g.data && g.data.user;
      if (!gu || !gu.email || gu.is_anonymous) { wait(false); S.guest = true; T = "login"; go("auth"); return err("You are using a guest session. Log in or create an account first."); }
      var u = await sb().auth.updateUser({ password: pw });
      wait(false); if (u.error) return fail(u.error);
      done("Password changed ✓");
    } catch (e) { wait(false); fail(e); }
  }
  async function aResend() {
    if (cd > 0) return;
    try {
      var r;
      if (S.mode === "signup") r = await sb().auth.resend({ type: "signup", email: S.email });
      else if (S.mode === "email_change") r = await sb().auth.resend({ type: "email_change", email: S.email });
      else r = await sb().auth.resetPasswordForEmail(S.email);
      if (r.error) return fail(r.error);
      err("A new code was sent.", "", true); startCd();
    } catch (e) { fail(e); }
  }
  var ACT = { login: aLogin, signup: aSignup, verify: aVerify, "forgot-send": aForgot, "reset-save": aReset, chpw: aChpw, resend: aResend };

  function onClick(e) {
    var t = e.target.closest ? e.target.closest("[data-a]") : null;
    if (!t) { if (e.target === root) close(); return; }
    var a = t.getAttribute("data-a");
    if (a === "close") close();
    else if (a === "eye") { var i = q("#u-p"); if (i) i.type = i.type === "password" ? "text" : "password"; }
    else if (a === "tab-login" || a === "tab-signup") { T = a.slice(4); go("auth"); }
    else if (a === "guest") { close(); if (oldOpen) try { oldOpen(); } catch (x) { } }
    else if (a.indexOf("v-") === 0) go(a.slice(2));
    else if (ACT[a] && !busy) ACT[a]();
  }
  function onInput(e) {
    var t = e.target;
    if (t.id === "u-e") S.email = t.value.trim();
    if (t.id === "u-ph") { var d = phone9(t.value).slice(0, 9); t.value = d.replace(/(\d{3})(?=\d)/g, "$1 "); }
    if (t.id === "u-c") { t.value = t.value.replace(/\D/g, "").slice(0, 6); if (V === "verify" && t.value.length === 6 && !busy) aVerify(); }
    refresh();
  }
  function onKey(e) {
    if (e.key === "Escape") return close();
    if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "checkbox") {
      var b = q("#u-go"); if (b && !b.disabled && !busy) b.click();
    }
  }
  function build() {
    if (root && document.body.contains(root)) return;
    if (!document.getElementById("azu-css")) { var st = document.createElement("style"); st.id = "azu-css"; st.textContent = CSS; document.head.appendChild(st); }
    root = document.createElement("div"); root.id = "azu";
    root.addEventListener("click", onClick); root.addEventListener("input", onInput);
    root.addEventListener("change", refresh); root.addEventListener("keydown", onKey);
    document.body.appendChild(root);
  }
  function close() {
    clearInterval(tmr); busy = false;
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
    if (reloadAfter) { reloadAfter = false; try { location.reload(); } catch (e) { } }
  }
  function open(mode) {
    if (mode === "profile" && orig) return orig.apply(this, arguments);
    var c = sb();
    if (!c) { if (orig) return orig.apply(this, arguments); return; }
    reloadAfter = false; S.pw = ""; T = mode === "signup" ? "signup" : "login";
    build(); go("load");
    c.auth.getSession().then(function (r) {
      var s = r.data && r.data.session, u = s && s.user;
      if (!root) return;
      if (u && u.email && !u.is_anonymous) {
        S.email = u.email; S.guest = false;
        S.name = (u.user_metadata && (u.user_metadata.az_name || u.user_metadata.full_name)) || "";
        if (window.azProfile) { close(); window.azProfile.open(); } else go("chpw");
      } else { S.guest = !!(u && u.is_anonymous); go("auth"); }
    }).catch(function () { if (root) go("auth"); });
  }

  function install() {
    try {
      if (window.azAccount && window.azAccount.open !== open) {
        orig = window.azAccount.open; origClose = window.azAccount.close;
        window.azAccount.open = open;
        window.azAccount.close = function () { close(); if (origClose) try { origClose(); } catch (e) { } };
      } else if (!window.azAccount) {
        window.azAccount = { open: open, close: close };
      }
      var p = window.openAcct;
      if (typeof p === "function" && !p.__azu) {
        oldOpen = function () { return p.apply(window, arguments); };
        var w = function () {
          var self = this, args = arguments, c = sb();
          if (!c) return p.apply(self, args);
          c.auth.getSession().then(function (r) {
            var u = r.data && r.data.session && r.data.session.user;
            if (u && u.email && !u.is_anonymous && !window.azProfile) return p.apply(self, args);
            open("login");
          }).catch(function () { open("login"); });
        };
        w.__azu = true; window.openAcct = w;
      }
    } catch (e) { }
  }
  var n = 0, iv = setInterval(function () { install(); if (++n > 20) clearInterval(iv); }, 500);
  window.azAuth = { open: open, close: close, legacy: function () { if (oldOpen) oldOpen(); } };
})();
