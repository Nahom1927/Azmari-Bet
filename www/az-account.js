/* az-account.js v1 - central account screens for Azmari.
   Opt-in: opens with azAccount.open() or ?acct=1 in the URL. Changes no other file.
   Uses window.azSupabase (made in payments.js). */
(function () {
  "use strict";
  var sb = window.azSupabase;
  if (!sb) { console.warn("az-account.js: azSupabase not found"); }

  var COMMON = ["12345678","123456789","1234567890","password","password1","qwerty123","11111111","abc12345","iloveyou","admin123","azmari123","welcome1"];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  var CSS = "\
#azacc{position:fixed;inset:0;z-index:99999;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(5,12,30,.72);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}\
#azacc.on{display:flex}\
#azacc .c{width:100%;max-width:400px;max-height:94vh;overflow:auto;padding:24px 20px;border-radius:24px;color:#eaf6ff;background:rgba(18,34,70,.55);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);border:1px solid rgba(0,200,255,.35);box-shadow:0 10px 40px rgba(0,180,255,.18)}\
#azacc h2{margin:0 0 4px;font-size:24px}\
#azacc .s{margin:0 0 16px;color:#9fb7d4;font-size:14px}\
#azacc label{display:block;margin:12px 0 6px;font-size:13px;color:#b9d2ee}\
#azacc .f{display:flex;align-items:center;gap:8px}\
#azacc input[type=text],#azacc input[type=email],#azacc input[type=password],#azacc input[type=tel]{width:100%;box-sizing:border-box;height:48px;padding:0 14px;border-radius:14px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#fff;font-size:16px;outline:none}\
#azacc input:focus{border-color:#00d0ff;box-shadow:0 0 0 3px rgba(0,208,255,.2)}\
#azacc .pre{height:48px;line-height:48px;padding:0 12px;border-radius:14px;background:rgba(255,255,255,.12);white-space:nowrap}\
#azacc .eye{height:48px;min-width:48px;border:0;border-radius:14px;background:rgba(255,255,255,.1);color:#fff;font-size:16px;cursor:pointer}\
#azacc .err{min-height:16px;margin-top:4px;font-size:12.5px;color:#ff8a9a}\
#azacc .btn{width:100%;height:50px;margin-top:16px;border:0;border-radius:25px;background:linear-gradient(90deg,#00c6ff,#0072ff);color:#fff;font-size:16px;font-weight:700;cursor:pointer}\
#azacc .btn[disabled]{opacity:.45;cursor:not-allowed}\
#azacc .ln{background:none;border:0;color:#5ad1ff;cursor:pointer;font-size:14px;padding:8px 0}\
#azacc .rules{margin:8px 0 0;padding:0;list-style:none;font-size:12.5px;color:#9fb7d4}\
#azacc .rules li.ok{color:#5df0a0}\
#azacc .bar{height:6px;border-radius:3px;background:rgba(255,255,255,.12);margin-top:8px;overflow:hidden}\
#azacc .bar i{display:block;height:100%;width:0;transition:width .2s,background .2s}\
#azacc .x{float:right;background:none;border:0;color:#9fb7d4;font-size:22px;cursor:pointer}\
#azacc .msg{margin-top:12px;padding:10px 12px;border-radius:12px;font-size:13.5px;background:rgba(0,200,255,.12)}\
#azacc .chk{display:flex;gap:8px;align-items:flex-start;margin-top:14px;font-size:13px;color:#b9d2ee}\
@media (prefers-color-scheme:light){#azacc .c{background:rgba(255,255,255,.72);color:#10233f}#azacc label,#azacc .s,#azacc .rules,#azacc .chk{color:#44607f}#azacc input{color:#10233f!important;background:rgba(0,0,0,.05)!important;border-color:rgba(0,0,0,.18)!important}#azacc .pre,#azacc .eye{background:rgba(0,0,0,.07);color:#10233f}}";

  var st = { mode: "login", step: "form", email: "", busy: false, pw: "", name: "", phone: "", agree: false };

  function phoneDigits(v) { var d = String(v || "").replace(/\D/g, ""); if (d.indexOf("251") === 0) d = d.slice(3); if (d.charAt(0) === "0") d = d.slice(1); return d.slice(0, 9); }
  function phoneFmt(d) { return d.replace(/(\d{3})(\d{0,3})(\d{0,3})/, function (m, a, b, c) { return [a, b, c].filter(Boolean).join(" "); }); }
  function phoneOk(d) { return /^[79]\d{8}$/.test(d); }
  function emailOk(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e); }
  function fakeEmail(d) { return "251" + d + "@phone.azmari-bet.app"; }

  function pwRules(p, email, phone) {
    var local = (email || "").split("@")[0].toLowerCase();
    return [
      ["At least 8 characters", p.length >= 8],
      ["An uppercase letter", /[A-Z]/.test(p)],
      ["A lowercase letter", /[a-z]/.test(p)],
      ["A number", /\d/.test(p)],
      ["A symbol (like ! ? # @)", /[^A-Za-z0-9]/.test(p)],
      ["Not a common password", p.length > 0 && COMMON.indexOf(p.toLowerCase()) < 0],
      ["Does not contain your email name or phone", p.length > 0 && !(local.length >= 4 && p.toLowerCase().indexOf(local) >= 0) && !(phone && phone.length >= 6 && p.indexOf(phone) >= 0)]
    ];
  }
  function strength(rules) { var n = rules.filter(function (r) { return r[1]; }).length; return n <= 3 ? [n / 7, "#ff5d73", "Weak"] : n <= 6 ? [n / 7, "#ffb84d", "Medium"] : [1, "#3ddc84", "Strong"]; }

  var root;
  function ensure() {
    if (root) return;
    var s = document.createElement("style"); s.id = "azacc-css"; s.textContent = CSS; document.head.appendChild(s);
    root = document.createElement("div"); root.id = "azacc"; document.body.appendChild(root);
  }
  function eyeField(id, label, ph) {
    return '<label for="' + id + '">' + label + '</label><div class="f"><input id="' + id + '" type="password" autocomplete="' + (id === "azp0" ? "current-password" : "new-password") + '" placeholder="' + ph + '"><button type="button" class="eye" data-eye="' + id + '" aria-label="Show or hide password">👁</button></div>';
  }
  function pwBlock() { return '<ul class="rules" id="azrules"></ul><div class="bar"><i id="azbar"></i></div><div class="s" id="azstr" style="margin:4px 0 0;font-size:12px"></div>'; }

  function render() {
    ensure();
    var m = st.mode, step = st.step, h = '<button class="x" data-a="close" aria-label="Close">×</button>';
    if (m === "signup" && step === "form") {
      h += '<h2>Create account</h2><p class="s">One account for Academy, Store, Jobs, Bands and Events.</p>' +
        '<label for="azn">Full name</label><input id="azn" type="text" autocomplete="name" placeholder="Your full name"><div class="err" id="e-azn"></div>' +
        '<label for="azph">Phone</label><div class="f"><span class="pre">🇪🇹 +251</span><input id="azph" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="9XX XXX XXX"></div><div class="err" id="e-azph"></div>' +
        '<label for="aze">Email</label><input id="aze" type="email" autocomplete="email" placeholder="you@example.com"><div class="err" id="e-aze"></div>' +
        eyeField("azp1", "Password", "Create a strong password") + pwBlock() +
        eyeField("azp2", "Confirm password", "Type it again") + '<div class="err" id="e-azp2"></div>' +
        '<label class="chk"><input id="azag" type="checkbox"><span>I agree to the Terms and Privacy Policy</span></label>' +
        '<div class="err" id="e-all"></div><button class="btn" id="azgo" data-a="signup" disabled>Create account</button>' +
        '<div style="text-align:center;margin-top:8px"><button class="ln" data-a="to-login">Already have an account? Log in</button></div>';
    } else if (step === "code") {
      h += '<h2>Enter your code</h2><p class="s">We sent a 6-digit code to <b>' + esc(st.email) + '</b>. It can take a minute. Check spam too.</p>' +
        '<label for="azc">6-digit code</label><input id="azc" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="123456"><div class="err" id="e-all"></div>' +
        '<button class="btn" id="azgo" data-a="verify">Verify</button><div style="text-align:center"><button class="ln" data-a="resend">Send a new code</button></div>';
    } else if (m === "forgot" && step === "form") {
      h += '<h2>Forgot password</h2><p class="s">Enter your email. If it has an account, we will send a code.</p>' +
        '<label for="aze">Email</label><input id="aze" type="email" autocomplete="email" placeholder="you@example.com"><div class="err" id="e-all"></div>' +
        '<button class="btn" id="azgo" data-a="forgot-send">Send code</button><div style="text-align:center"><button class="ln" data-a="to-login">Back to log in</button></div>';
    } else if (step === "newpass") {
      h += '<h2>New password</h2><p class="s">Choose a strong password.</p>' + eyeField("azp1", "New password", "New password") + pwBlock() +
        eyeField("azp2", "Confirm password", "Type it again") + '<div class="err" id="e-azp2"></div><div class="err" id="e-all"></div><button class="btn" id="azgo" data-a="setpass" disabled>Save password</button>';
    } else if (step === "done") {
      h += '<h2>✅ Done</h2><p class="s">' + esc(st.doneMsg || "All set.") + '</p><button class="btn" data-a="close">Continue</button>';
    } else if (m === "login") {
      h += '<h2>Log in</h2><p class="s">Welcome back.</p>' +
        '<label for="azid">Email or phone</label><input id="azid" type="text" autocomplete="username" placeholder="you@example.com or 9XX XXX XXX">' +
        eyeField("azp0", "Password", "Your password") + '<div class="err" id="e-all"></div><button class="btn" id="azgo" data-a="login">Log in</button>' +
        '<div style="display:flex;justify-content:space-between"><button class="ln" data-a="to-forgot">Forgot password?</button></div>';
    } else if (m === "profile") {
      h += '<h2>Edit profile</h2><p class="s">' + esc(st.email || "") + '</p>' +
        '<label for="azn">Full name</label><input id="azn" type="text" value="' + esc(st.name) + '">' +
        '<label for="azph">Phone</label><div class="f"><span class="pre">🇪🇹 +251</span><input id="azph" type="tel" inputmode="numeric" value="' + esc(phoneFmt(st.phone)) + '"></div><div class="err" id="e-azph"></div>' +
        '<div class="err" id="e-all"></div><button class="btn" id="azgo" data-a="saveprof">Save</button>' +
        '<label style="margin-top:20px">Change password</label>' + eyeField("azp0", "Current password", "Current password") + eyeField("azp1", "New password", "New password") + pwBlock() +
        '<button class="btn" id="azgo2" data-a="chgpass">Change password</button>' +
        '<div style="text-align:center;margin-top:8px"><button class="ln" data-a="logout">Log out</button></div>';
    }
    root.innerHTML = '<div class="c">' + h + '</div>';
    root.className = "on";
    wire();
  }

  function setErr(id, t) { var e = $("#" + id); if (e) e.textContent = t || ""; }
  function msg(t) { setErr("e-all", t); }

  function liveCheck() {
    var p1 = $("#azp1"); if (!p1) return;
    var email = ($("#aze") || {}).value || st.email, ph = phoneDigits(($("#azph") || {}).value);
    var rules = pwRules(p1.value, email, ph), s = strength(rules);
    $("#azrules").innerHTML = rules.map(function (r) { return '<li class="' + (r[1] ? "ok" : "") + '">' + (r[1] ? "✓ " : "○ ") + r[0] + "</li>"; }).join("");
    var bar = $("#azbar"); bar.style.width = (p1.value ? s[0] * 100 : 0) + "%"; bar.style.background = s[1];
    $("#azstr").textContent = p1.value ? s[2] : "";
    var p2 = $("#azp2"), same = p2 && p2.value === p1.value;
    if (p2) setErr("e-azp2", p2.value && !same ? "Passwords do not match" : "");
    var allOk = rules.every(function (r) { return r[1]; }) && (!p2 || (same && p2.value));
    var go = $("#azgo");
    if (st.mode === "signup" && go) {
      var n = ($("#azn") || {}).value || "";
      allOk = allOk && n.trim().length >= 2 && phoneOk(ph) && emailOk(email) && $("#azag").checked;
    }
    if (go && (go.getAttribute("data-a") === "signup" || go.getAttribute("data-a") === "setpass")) go.disabled = !allOk;
    return rules;
  }

  function wire() {
    var q = root.querySelectorAll("input"); for (var i = 0; i < q.length; i++) q[i].addEventListener("input", function (ev) {
      if (ev.target.id === "azph") { var d = phoneDigits(ev.target.value); ev.target.value = phoneFmt(d); }
      liveCheck();
    });
    var phf = $("#azph"); if (phf) phf.addEventListener("blur", function () { setErr("e-azph", phoneOk(phoneDigits(phf.value)) ? "" : "Enter a valid Ethiopian phone number"); });
    var ef = $("#aze"); if (ef && st.mode === "signup") ef.addEventListener("blur", function () { setErr("e-aze", emailOk(ef.value.trim()) ? "" : "Enter a valid email"); });
    var nf = $("#azn"); if (nf && st.mode === "signup") nf.addEventListener("blur", function () { setErr("e-azn", nf.value.trim().length >= 2 ? "" : "Enter your full name"); });
    var ag = $("#azag"); if (ag) ag.addEventListener("change", liveCheck);
    root.onclick = function (ev) {
      var t = ev.target; if (t === root) return;
      var eye = t.getAttribute && t.getAttribute("data-eye");
      if (eye) { var inp = $("#" + eye); inp.type = inp.type === "password" ? "text" : "password"; return; }
      var a = t.getAttribute && t.getAttribute("data-a"); if (!a) return;
      ({ close: close, "to-login": function () { go("login"); }, "to-signup": function () { go("signup"); }, "to-forgot": function () { go("forgot"); },
        signup: doSignup, verify: doVerify, resend: doResend, login: doLogin, "forgot-send": doForgot, setpass: doSetPass, saveprof: doSaveProf, chgpass: doChgPass, logout: doLogout }[a] || function () { })();
    };
    var first = root.querySelector("input"); if (first) setTimeout(function () { try { first.focus(); } catch (e) { } }, 50);
    liveCheck();
  }

  function go(mode, step) { if (mode === "signup" && !window.__azNew) mode = "login"; st.mode = mode; st.step = step || "form"; render(); }
  function close() { if (root) { root.className = ""; root.innerHTML = ""; } }
  function busy(on, label) { st.busy = on; var b = $("#azgo"); if (b) { b.disabled = on; if (label) b.textContent = on ? "Please wait…" : label; } }
  function friendly(e) {
    var m = (e && e.message) || "";
    if (/rate|too many|seconds/i.test(m)) return "Too many tries. Please wait a minute and try again.";
    if (/network|fetch/i.test(m)) return "No connection. Check your internet and try again.";
    return window.__azLastErr ? ("Error " + window.__azLastErr) : "We could not send your code right now. Please try again later, or use Continue with Google.";
  }

  function sendCode(email, create) {
    return sb.auth.signInWithOtp({ email: email, options: { shouldCreateUser: !!create } });
  }

  function doSignup() {
    if (st.busy || !sb) return;
    var rules = liveCheck(); if (!rules.every(function (r) { return r[1]; })) return;
    st.name = $("#azn").value.trim(); st.phone = phoneDigits($("#azph").value); st.email = $("#aze").value.trim().toLowerCase(); st.pw = $("#azp1").value;
    busy(true); msg("");
    sendCode(st.email, true).then(function (r) {
      busy(false, "Create account");
      if (r.error) return msg(friendly(r.error));
      st.flow = "signup"; st.step = "code"; render();
    }).catch(function (e) { busy(false, "Create account"); msg(friendly(e)); });
  }

  function doResend() {
    if (st.busy) return; msg("");
    sendCode(st.email, st.flow === "signup").then(function (r) { msg(r.error ? friendly(r.error) : "A new code was sent."); });
  }

  function doVerify() {
    if (st.busy) return;
    var code = ($("#azc").value || "").replace(/\D/g, ""); if (code.length !== 6) return msg("Enter the 6-digit code.");
    busy(true); msg("");
    sb.auth.verifyOtp({ email: st.email, token: code, type: "email" }).then(function (r) {
      if (r.error) { busy(false, "Verify"); return msg("That code is wrong or expired. Try again or send a new one."); }
      if (st.flow === "signup") {
        return sb.auth.updateUser({ password: st.pw, data: { full_name: st.name, az_name: st.name, phone: st.phone, az_phone: "0" + st.phone } }).then(function (u) {
          busy(false, "Verify");
          if (u.error) return msg(friendly(u.error));
          st.pw = ""; st.doneMsg = "Your account is ready. You are signed in."; st.step = "done"; render();
        });
      }
      busy(false, "Verify"); st.step = "newpass"; render();
    }).catch(function (e) { busy(false, "Verify"); msg(friendly(e)); });
  }

  function doForgot() {
    if (st.busy || !sb) return;
    var e = $("#aze").value.trim().toLowerCase(); if (!emailOk(e)) return msg("Enter a valid email.");
    st.email = e; st.flow = "forgot"; busy(true);
    sendCode(e, false).then(function () { busy(false, "Send code"); st.step = "code"; render(); }).catch(function () { busy(false, "Send code"); st.step = "code"; render(); });
  }

  function doSetPass() {
    if (st.busy) return;
    var rules = liveCheck(); if (!rules.every(function (r) { return r[1]; })) return;
    busy(true); msg("");
    sb.auth.updateUser({ password: $("#azp1").value }).then(function (r) {
      busy(false, "Save password"); if (r.error) return msg(friendly(r.error));
      return sb.auth.signOut({ scope: "others" }).catch(function () { }).then(function () { st.doneMsg = "Password changed. Other devices were signed out."; st.step = "done"; render(); });
    }).catch(function (e) { busy(false, "Save password"); msg(friendly(e)); });
  }

  function doLogin() {
    if (st.busy || !sb) return;
    var id = $("#azid").value.trim(), pw = $("#azp0").value; if (!id || !pw) return msg("Enter your email or phone and password.");
    var email = id.indexOf("@") > -1 ? id.toLowerCase() : fakeEmail(phoneDigits(id));
    busy(true); msg("");
    sb.auth.signInWithPassword({ email: email, password: pw }).then(function (r) {
      busy(false, "Log in");
      if (r.error) return msg(/rate|too many/i.test(r.error.message) ? "Too many tries. Please wait a few minutes." : "Email, phone or password is wrong.");
      st.doneMsg = "You are signed in."; st.step = "done"; render();
    }).catch(function (e) { busy(false, "Log in"); msg(friendly(e)); });
  }

  function doSaveProf() {
    if (st.busy) return;
    var n = $("#azn").value.trim(), p = phoneDigits($("#azph").value);
    if (n.length < 2) return msg("Enter your full name."); if (!phoneOk(p)) return setErr("e-azph", "Enter a valid Ethiopian phone number");
    busy(true); msg("");
    sb.auth.updateUser({ data: { full_name: n, az_name: n, phone: p, az_phone: "0" + p } }).then(function (r) {
      busy(false, "Save"); msg(r.error ? friendly(r.error) : "Saved ✓");
      if (!r.error) { st.name = n; st.phone = p; }
    }).catch(function (e) { busy(false, "Save"); msg(friendly(e)); });
  }

  function doChgPass() {
    if (st.busy) return;
    var rules = liveCheck(); if (!rules.every(function (r) { return r[1]; })) return msg("The new password does not meet every rule yet.");
    var cur = $("#azp0").value; if (!cur) return msg("Enter your current password.");
    msg("Checking…");
    sb.auth.signInWithPassword({ email: st.email, password: cur }).then(function (r) {
      if (r.error) return msg("Current password is wrong.");
      return sb.auth.updateUser({ password: $("#azp1").value }).then(function (u) { msg(u.error ? friendly(u.error) : "Password changed ✓"); });
    }).catch(function (e) { msg(friendly(e)); });
  }

  function doLogout() { (window.azAuthSignOut ? window.azAuthSignOut() : sb.auth.signOut()).then(function () { close(); }).catch(function () { close(); }); }

  function open(mode) {
    ensure(); st.step = "form"; st.busy = false;
    if (mode === "profile") {
      if (!sb) return; sb.auth.getSession().then(function (r) {
        var u = r.data && r.data.session && r.data.session.user;
        if (!u) return go("login");
        var md = u.user_metadata || {}; st.email = u.email || ""; st.name = md.full_name || md.az_name || md.name || ""; st.phone = phoneDigits(md.phone || md.az_phone || "");
        go("profile");
      });
    } else go(mode || "signup");
  }

  
  function syncAcct(u) {
    try {
      if (!u || typeof acct === "undefined") return;
      var md = u.user_metadata || {};
      var n = md.az_name || md.full_name || md.name || "";
      var p = phoneDigits(md.az_phone || md.phone || "");
      if (!n || !p) return;
      acct = { name: String(n), phone: "0" + p, email: u.email || "", pic: (acct && acct.pic) || null, ts: Date.now() };
      localStorage.setItem("acct", JSON.stringify(acct));
      if (typeof acBtn === "function") acBtn();
      if (typeof render === "function") render();
    } catch (e) { }
  }
  try {
    if (sb) sb.auth.onAuthStateChange(function (ev, sess) {
      if (sess && (ev === "SIGNED_IN" || ev === "USER_UPDATED")) setTimeout(function () { syncAcct(sess.user); }, 0);
    });
  } catch (e) { }
  try {
    var origOpen = window.openAcct;
    if (sb && typeof origOpen === "function") {
      window.openAcct = function () {
        var self = this, args = arguments;
        if (typeof acct !== "undefined" && acct) return origOpen.apply(self, args);
        sb.auth.getSession().then(function (r) {
          var u = r.data && r.data.session && r.data.session.user;
          if (u) { syncAcct(u); if (typeof acct !== "undefined" && acct) return origOpen.apply(self, args); return origOpen.apply(self, args); }
          return origOpen.apply(self, args);
        }).catch(function () { return origOpen.apply(self, args); });
      };
    }
  } catch (e) { }
  
  (function () { try { var st = document.createElement("style"); st.id = "azfix3"; st.textContent = "html body #azacc .c{background:#f4f8ff!important;color:#0b1f4d!important}html body #azacc .ln,html body #azacc button.ln{color:#0b1f4d!important;font-weight:600!important;text-decoration:underline!important}html body #azacc label,html body #azacc .s,html body #azacc .rules,html body #azacc .chk,html body #azacc h1,html body #azacc h2,html body #azacc h3,html body #azacc .x{color:#0b1f4d!important}html body #azacc input{color:#0b1f4d!important;background:#fff!important;border:1px solid #9db4d6!important}html body #azacc .eye{background:#dde8f7!important;color:#0b1f4d!important}html body #azacc .rules li.ok{color:#0a7a3d!important}html body #azacc .err{color:#c0182f!important}"; document.head.appendChild(st); } catch (e) { } })();
  
  (function () { try { var st = document.createElement("style"); st.id = "azfix4"; st.textContent = "html body #azacc input[type=checkbox]{-webkit-appearance:checkbox!important;appearance:auto!important;width:22px!important;height:22px!important;min-width:22px;margin:0;padding:0;background:revert!important;border:revert!important;accent-color:#0a58c2;cursor:pointer}html body #azacc .chk{cursor:pointer;align-items:center}"; document.head.appendChild(st); } catch (e) { } })();
  
  (function () {
    try {
      var of = window.fetch;
      window.fetch = function () {
        var a = arguments;
        return of.apply(this, a).then(function (r) {
          try {
            if (String(a[0]).indexOf("/auth/v1/") > -1) {
              if (r.status >= 400) {
                r.clone().json().then(function (j) {
                  window.__azLastErr = r.status + ": " + (j.msg || j.message || j.error_description || j.error_code || j.error || "error");
                }).catch(function () { window.__azLastErr = String(r.status); });
              } else { window.__azLastErr = ""; }
            }
          } catch (e) { }
          return r;
        });
      };
    } catch (e) { }
  })();
  window.azAccount = { open: open, close: close };
  try { var q = new URLSearchParams(location.search).get("acct"); if (q) document.addEventListener("DOMContentLoaded", function () { open(q === "1" ? "signup" : q); }); } catch (e) { }
})();
