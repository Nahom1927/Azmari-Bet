/* AZAUTOFILL: saved name, phone, city fill empty registration fields (Academy included). Never overwrites typing. */
(function () {
  var P = { name: '', phone: '', city: '' }, raf = 0;
  function setVal(i, v) {
    var d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    d.set.call(i, v);
    i.dispatchEvent(new Event('input', { bubbles: true }));
    i.dispatchEvent(new Event('change', { bubbles: true }));
    i.setAttribute('data-azaf', '1');
  }
  function kind(i) {
    var s = ((i.placeholder || '') + ' ' + (i.name || '') + ' ' + (i.id || '') + ' ' + (i.getAttribute('aria-label') || '')).toLowerCase();
    var l = i.closest('label'); if (l) s += ' ' + l.textContent.toLowerCase().slice(0, 40);
    if (/password|email|search|title|price|band|code|ref|transaction/.test(s)) return '';
    if (/full.?name|your name/.test(s)) return 'name';
    if (/phone|9xx/.test(s) || i.type === 'tel') return 'phone';
    if (/city|location/.test(s)) return 'city';
    return '';
  }
  function fill() {
    raf = 0;
    try {
      document.querySelectorAll('input').forEach(function (i) {
        if (i.hasAttribute('data-azaf') || i.readOnly || i.disabled || i.value || i.type === 'file' || i === document.activeElement) return;
        var k = kind(i); if (!k || !P[k]) return;
        setVal(i, P[k]);
      });
    } catch (e) {}
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(fill); }
  function load(c, u) {
    var m = u.user_metadata || {};
    P.name = m.full_name || m.name || ''; P.city = m.az_city || '';
    c.from('az_profiles').select('name,avatar_url').eq('id', u.id).maybeSingle().then(function (r) {
      var p = r && r.data; if (!p) return;
      if (!P.name && p.name) P.name = p.name;
      var patch = {};
      if (p.avatar_url && !m.az_avatar) patch.az_avatar = p.avatar_url;
      if (p.name && !m.full_name) patch.full_name = p.name;
      if (Object.keys(patch).length) c.auth.updateUser({ data: patch });
      schedule();
    }, function () {});
    try { window.azPhone && window.azPhone.get().then(function (ph) { P.phone = String(ph || '').replace(/^\+?251/, '0'); schedule(); }); } catch (e) {}
    schedule();
  }
  function wire() {
    var c = window.azSupabase; if (!c || !c.auth) return setTimeout(wire, 300);
    c.auth.onAuthStateChange(function (ev, s) {
      var u = s && s.user;
      if (!u || u.is_anonymous) { P = { name: '', phone: '', city: '' }; return; }
      setTimeout(function () { load(c, u); }, 900);
    });
    setTimeout(function () {
      c.auth.getSession().then(function (r) {
        var u = r && r.data && r.data.session && r.data.session.user;
        if (u && !u.is_anonymous) load(c, u);
      });
    }, 1000);
  }
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  wire();
})();
