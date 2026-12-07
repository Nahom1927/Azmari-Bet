(function () {
  "use strict";
  var COMMON = ["password", "12345678", "123456789", "qwerty123", "abc12345", "password1", "iloveyou", "11111111", "azmari123"];
  var root = null, V = "login", S = { email: "", mode: "" }, cd = 0, tmr = null, busy = false, orig = null, origClose = null;

  var CSS = `
#azu{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(5,12,30,.72);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);overflow:auto}
#azu .c{position:relative;width:100%;max-width:400px;max-height:94vh;overflow:auto;box-sizing:border-box;padding:26px 20px 20px;border-radius:24px;background:#f4f8ff;color:#0b1f4d;font:15px/1.4 -apple-system,system-ui,Segoe UI,Roboto,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.45)}
#azu h2{margin:0 0 6px;font-size:22px;color:#0b1f4d}
#azu .s{margin:0 0 14px;font-size:14px;color:#2d4573}
#azu label{display:block;margin:12px 0 6px;font-size:13px;font-weight:600;color:#0b1f4d}
#azu input[type=text],#azu input[type=email],#azu input[type=password],#azu input[type=tel]{width:100%;box-sizing:border-box;height:48px;padding:0 14px;border-radius:14px;border:1px solid #9db4d6;background:#fff;color:#0b1f4d;font-size:16px}
#azu input:focus{outline:0;border-color:#0a58c2;box-shadow:0 0 0 3px rgba(10,88,194,.2)}
#azu .row{display:flex;gap:8px;align-items:center}
#azu .pre{flex:none;height:48px;display:flex;align-items:center;padding:0 12px;border-radius:14px;background:#dde8f7;font-size:14px;white-space:nowrap}
#azu .eye{flex:none;width:48px;height:48px;border:0;border-radius:14px;background:#dde8f7;font-size:16px;cursor:pointer}
#azu .code{text-align:center;letter-spacing:.5em;font-size:24px!important;font-weight:700}
#azu .rules{margin:8px 0 0;padding:0;list-style:none;font-size:12.5px;color:#2d4573}
#azu .rules li.ok{color:#0a7a3d}
#azu .rules span{display:inline-block;width:14px}
#azu .str{margin-top:4px;font-size:12.5px;font-weight:700}
#azu .chk{display:flex;gap:8px;align-items:center;margin-top:14px;font-weight:400;cursor:pointer}
#azu .chk input{width:22px;height:22px;flex:none;accent-color:#0a58c2}
#azu .err{min-height:18px;margin-top:8px;font-size:13px;color:#c0182f}
#azu .err.ok{color:#0a7a3d}
#azu .err small{display:block;margin-top:2px;font-size:11px;color:#6b7fa3;word-break:break-word}
#azu .btn{width:100%;height:50px;margin-top:12px;border:0;border-radius:25px;background:linear-gradient(90deg,#00c6ff,#0072ff);color:#fff;font-size:16px;font-weight:700;cursor:pointer}
#azu .btn:disabled{opacity:.45;cursor:not-allowed}
#azu .lk{display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px;margin-top:8px}
#azu .ln{background:none;border:0;padding:8px 0;color:#0b1f4d;font-size:14px;font-weight:600;text-decoration:underline;cursor:pointer}
#azu .ln:disabled{opacity:.5;text-decoration:none}
#azu .x{position:absolute;top:10px;right:12px;width:36px;height:36px;border:0;background:none;color:#0b1f4d;font-size:20px;cursor:pointer}
#azu .big{text-align:center;font-size:44px}
#azu .dn{text-align:center}`;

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
      ["At least 8 characters", pw.length >= 8],
      ["An uppercase letter", /[A-Z]/.test(pw)],
      ["A lowercase letter", /[a-z]/.test(pw)],
      ["A number", /\d/.test(pw)],
      ["A symbol (like ! ? # @)", /[^A-Za-z0-9]/.test(pw)],
      ["Not a common password", !COMMON.some(function (c) { return low.indexOf(c) > -1; })],
      ["Does not contain your email name or phone", !(nm.length >= 3 && low.indexOf(nm) > -1)]
    ];
  }
  function renderRules() {
    var box = q("#u-rules"); if (!box) return true;
    var pw = val("u-p"), r = rules(pw), ok = r.every(function (x) { return x[1]; });
    box.innerHTML = r.map(function (x) { return '<li class="' + (x[1] ? "ok" : "") + '"><span>' + (x[1] ? "✓" : "○") + "</span> " + x[0] + "</li>"; }).join("");
    var s = q("#u-str");
    if (s) s.textContent = pw ? (ok ? "Strong" : (r.filter(function (x) { return x[1]; }).length >= 5 ? "Medium" : "Weak")) : "";
    return ok;
  }
  function refresh() {
    var b = q("#u-go"); if (!b) return;
    var rok = renderRules(), ok = true;
    if (V === "signup") ok = val("u-n").trim().length >= 2 && okPhone(phone9(val("u-ph"))) && okEmail(val("u-e").trim()) && rok && !!(q("#u-ag") && q("#u-ag").checked);
    else if (V === "reset") ok = /^\d{6}$/.test(val("u-c").trim()) && rok;
    else if (V === "account") ok = rok;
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
    if (/anonymous/.test(l)) out = "You are using a guest session. Log in or create an account first."; else if (/invalid login/.test(l)) out = "Email or password is wrong.";
    else if (/already/.test(l)) out = "This email already has an account. Log in or reset your password.";
    else if (/rate limit|too many|over_/.test(l) || s === 429) out = "Too many tries. Please wait a few minutes and try again.";
    else if (/not confirmed/.test(l)) out = "Please confirm your email first. Use Create account to get a new code.";
    else if (/different|same password/.test(l)) out = "Choose a password you have not used before.";
    else if (/expired|invalid|token/.test(l)) out = "That code is wrong or expired. Try again or send a new one.";
    else if (/fetch|network|failed to/.test(l)) out = "No connection. Check your internet and try again.";
    else if (s >= 500 || /sending|smtp/.test(l)) out = "We could not send the email right now. Please try again in a few minutes.";
    else out = "Something went wrong. Please try again.";
    err(out, m ? m.slice(0, 120) : "");
  }

  function ui() {
    var b = q("#u-rs"), c = q("#u-cd");
    if (b) b.disabled = cd > 0;
    if (c) c.textContent = cd > 0 ? " (" + cd + "s)" : "";
  }
  function startCd() { cd = 60; clearInterval(tmr); ui(); tmr = setInterval(function () { cd--; ui(); if (cd <= 0) clearInterval(tmr); }, 1000); }

  function pwField(label, id, ac) {
    return `<label for="${id}">${label}</label><div class="row"><input id="${id}" type="password" autocomplete="${ac}" placeholder="Your password"><button type="button" class="eye" data-a="eye" data-for="${id}" aria-label="Show or hide password">👁</button></div>`;
  }
  var RULES = '<ul class="rules" id="u-rules"></ul><div class="str" id="u-str"></div>';
  var SENT = function () { return `<p class="s">We sent a 6-digit code to <b>${esc(S.email)}</b>. It can take a minute. Check spam too.</p>`; };
  var VIEWS = {
    login: function () {
      return `<h2>Log in</h2><p class="s">One account for Academy, Store, Jobs, Bands and Events.</p>
<label for="u-e">Email</label><input id="u-e" type="email" autocomplete="email" inputmode="email" value="${esc(S.email)}">
${pwField("Password", "u-p", "current-password")}
<div class="err" id="u-err" role="alert"></div>
<button class="btn" id="u-go" data-a="login">Log in</button>
<div class="lk"><button class="ln" data-a="v-forgot">Forgot password?</button><button class="ln" data-a="v-signup">New here? Create account</button></div>`;
    },
    signup: function () {
      return `<h2>Create account</h2><p class="s">One account for Academy, Store, Jobs, Bands and Events.</p>
<label for="u-n">Full name</label><input id="u-n" type="text" autocomplete="name" placeholder="Your full name">
<label for="u-ph">Phone</label><div class="row"><span class="pre">🇪🇹 +251</span><input id="u-ph" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="911 234 567"></div>
<label for="u-e">Email</label><input id="u-e" type="email" autocomplete="email" inputmode="email" value="${esc(S.email)}">
${pwField("Create a strong password", "u-p", "new-password")}${RULES}
<label class="chk"><input type="checkbox" id="u-ag"><span>I agree to the Terms and Privacy Policy</span></label>
<div class="err" id="u-err" role="alert"></div>
<button class="btn" id="u-go" data-a="signup" disabled>Create account</button>
<div class="lk"><button class="ln" data-a="v-login">Already have an account? Log in</button></div>`;
    },
    verify: function () {
      return `<h2>Verify</h2>${SENT()}
<label for="u-c">Enter your code</label><input id="u-c" class="code" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="••••••">
<div class="err" id="u-err" role="alert"></div>
<button class="btn" id="u-go" data-a="verify">Verify</button>
<div class="lk"><span><button class="ln" id="u-rs" data-a="resend">Send a new code</button><span id="u-cd"></span></span><button class="ln" data-a="v-signup">Change email</button></div>`;
    },
    forgot: function () {
      return `<h2>Forgot password</h2><p class="s">Enter your email. If it has an account, we will send a code.</p>
<label for="u-e">Email</label><input id="u-e" type="email" autocomplete="email" inputmode="email" value="${esc(S.email)}">
<div class="err" id="u-err" role="alert"></div>
<button class="btn" id="u-go" data-a="forgot-send">Send code</button>
<div class="lk"><button class="ln" data-a="v-login">Back to log in</button></div>`;
    },
    reset: function () {
      return `<h2>New password</h2>${SENT()}
<label for="u-c">Enter your code</label><input id="u-c" class="code" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="••••••">
${pwField("New password", "u-p", "new-password")}${RULES}
<div class="err" id="u-err" role="alert"></div>
<button class="btn" id="u-go" data-a="reset-save" disabled>Save password</button>
<div class="lk"><span><button class="ln" id="u-rs" data-a="resend">Send a new code</button><span id="u-cd"></span></span><button class="ln" data-a="v-login">Back to log in</button></div>`;
    },
    account: function () {
      return `<h2>Change password</h2><p class="s"><b>${esc(S.email)}</b></p>
${pwField("New password", "u-p", "new-password")}${RULES}
<div class="err" id="u-err" role="alert"></div>
<button class="btn" id="u-go" data-a="chpw" disabled>Save password</button>`;
    }
  };

  function render() {
    if (!root) return;
    root.innerHTML = '<div class="c" role="dialog" aria-modal="true"><button type="button" class="x" data-a="close" aria-label="Close">✕</button>' + VIEWS[V]() + "</div>";
    refresh();
    if (V === "verify" || V === "reset") ui();
    setTimeout(function () { var f = q(V === "verify" || V === "reset" ? "#u-c" : "input:not([type=checkbox])"); if (f) f.focus(); }, 50);
  }
  function go(v) { V = v; render(); }
  function done(m) {
    if (!root) return; V = "done";
    root.innerHTML = '<div class="c dn"><button type="button" class="x" data-a="close" aria-label="Close">✕</button><div class="big">✅</div><h2>' + esc(m) + '</h2><button class="btn" data-a="close">Continue</button></div>';
    setTimeout(function () { if (V === "done") close(); }, 1800);
  }

  async function aLogin() {
    var em = val("u-e").trim().toLowerCase(), pw = val("u-p");
    if (!em || !pw) return err("Enter your email and password.");
    if (!okEmail(em)) return err("Enter a valid email.");
    S.email = em; wait(true);
    try {
      var r = await sb().auth.signInWithPassword({ email: em, password: pw });
      wait(false); if (r.error) return fail(r.error);
      done("Welcome back.");
    } catch (e) { wait(false); fail(e); }
  }
  async function aSignup() {
    var n = val("u-n").trim(), d = phone9(val("u-ph")), em = val("u-e").trim().toLowerCase(), pw = val("u-p");
    S.email = em; wait(true);
    try {
      var r = await sb().auth.signUp({ email: em, password: pw, options: { data: { az_name: n, full_name: n, az_phone: "0" + d } } });
      wait(false); if (r.error) return fail(r.error);
      var u = r.data && r.data.user;
      if (u && u.identities && u.identities.length === 0) return err("This email already has an account. Log in or reset your password.");
      if (r.data && r.data.session) return done("Your account is ready. You are signed in.");
      S.mode = "signup"; go("verify"); startCd();
    } catch (e) { wait(false); fail(e); }
  }
  async function aVerify() {
    var c = val("u-c").trim();
    if (!/^\d{6}$/.test(c)) return err("Enter the 6-digit code.");
    wait(true);
    try {
      var r = await sb().auth.verifyOtp({ email: S.email, token: c, type: "signup" });
      wait(false); if (r.error) return fail(r.error);
      done("Your account is ready. You are signed in.");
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
      done("Password changed ✓");
    } catch (e) { wait(false); fail(e); }
  }
  async function aChpw() {
    var pw = val("u-p"); wait(true);
    try {
      var u = await sb().auth.updateUser({ password: pw });
      wait(false); if (u.error) return fail(u.error);
      done("Password changed ✓");
    } catch (e) { wait(false); fail(e); }
  }
  async function aResend() {
    if (cd > 0) return;
    try {
      var r = S.mode === "signup" ? await sb().auth.resend({ type: "signup", email: S.email }) : await sb().auth.resetPasswordForEmail(S.email);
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
    else if (a === "eye") { var i = q("#" + t.getAttribute("data-for")); if (i) i.type = i.type === "password" ? "text" : "password"; }
    else if (a.indexOf("v-") === 0) go(a.slice(2));
    else if (ACT[a] && !busy) ACT[a]();
  }
  function onInput(e) {
    var t = e.target;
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
  }
  function open(mode) {
    if (mode === "profile" && orig) return orig.apply(this, arguments);
    var c = sb();
    if (!c) { if (orig) return orig.apply(this, arguments); return; }
    build(); go(mode === "signup" ? "signup" : "login");
    c.auth.getSession().then(function (r) {
      var s = r.data && r.data.session;
      if (s && s.user && s.user.email && !s.user.is_anonymous && root && (V === "login" || V === "signup")) { S.email = s.user.email; go("account"); }
    }).catch(function () { });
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
        var w = function () {
          var self = this, args = arguments, c = sb();
          if (typeof acct !== "undefined" && acct) return p.apply(self, args);
          if (!c) return p.apply(self, args);
          c.auth.getSession().then(function (r) {
            if (r.data && r.data.session) return p.apply(self, args);
            open("login");
          }).catch(function () { open("login"); });
        };
        w.__azu = true; window.openAcct = w;
      }
    } catch (e) { }
  }
  var n = 0, iv = setInterval(function () { install(); if (++n > 20) clearInterval(iv); }, 500);
  window.azAuth = { open: open, close: close };
})();
