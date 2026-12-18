/* AZLOGOUT: adds a Log out button to the account sheet when logged in (additive, never edits other code). */
(function () {
  var email = '', raf = 0;
  function sb() { return window.azSupabase; }
  function wire() {
    var c = sb(); if (!c || !c.auth) return setTimeout(wire, 300);
    try { c.auth.onAuthStateChange(function (ev, s) { var u = s && s.user; email = u && !u.is_anonymous && u.email ? u.email : ''; schedule(); }); } catch (e) {}
    setTimeout(function () { try { c.auth.getSession().then(function (r) { var u = r && r.data && r.data.session && r.data.session.user; if (u && !u.is_anonymous && u.email) { email = u.email; schedule(); } }); } catch (e) {} }, 800);
  }
  function out() {
    var c = sb(), done = function () {
      try { Object.keys(localStorage).forEach(function (k) { if (/^sb-.+-auth-token$/.test(k)) localStorage.removeItem(k); }); } catch (e) {}
      location.reload();
    };
    try { Promise.resolve(c.auth.signOut({ scope: 'local' })).then(done, done); setTimeout(done, 2500); } catch (e) { done(); }
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(paint); }
  function paint() {
    raf = 0;
    if (!email) return;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, hit = null;
    while ((n = w.nextNode())) {
      if (n.nodeValue.indexOf(email) >= 0 && n.parentElement && !/^(SCRIPT|STYLE)$/.test(n.parentElement.tagName)) { hit = n.parentElement; break; }
    }
    if (!hit) return;
    var host = hit, box = null;
    while (host && host !== document.body) {
      var cs = getComputedStyle(host);
      if (host.getAttribute('role') === 'dialog' || cs.position === 'fixed') { box = host; break; }
      host = host.parentElement;
    }
    if (!box || box.querySelector('.az-logout')) return;
    if (/log\s*out|sign\s*out/i.test(box.textContent.replace(email, ''))) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'az-logout'; b.textContent = 'Log out';
    b.style.cssText = 'display:block;width:100%;height:46px;margin:14px 0 4px;border:1px solid rgba(255,255,255,.25);border-radius:23px;background:rgba(229,72,77,.15);color:#ff8a8f;font:700 15px system-ui,sans-serif;cursor:pointer';
    b.onclick = out;
    box.appendChild(b);
  }
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  wire();
})();
