/* AZSTUPHOTO: saves the student's round photo on the server (student_set_photo) and loads it on any phone. */
(function () {
  var U = 'https://rnqizccrzbolsynfsxbu.supabase.co/rest/v1/rpc/', K = 'sb_publishable_1pbzO1FOGTjIjjE-yF7d1A__OFPESB2';
  var orig = Storage.prototype.setItem, tried = {};
  function say(t, bad) {
    var d = document.createElement('div'); d.textContent = t;
    d.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:30px;z-index:99999;max-width:88%;padding:11px 16px;border-radius:12px;font:600 14px system-ui;color:#fff;text-align:center;background:' + (bad ? '#b3261e' : '#0b6b3a');
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3200);
  }
  function rpc(n, b) {
    return fetch(U + n, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: K }, body: JSON.stringify(b) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); });
  }
  function show(d) {
    var b = document.getElementById('azsp'); if (!b) return;
    b.textContent = ''; var i = new Image(); i.alt = ''; i.src = d; b.appendChild(i);
  }
  function upload(d) {
    if (!window.ID || !window.PH) { say('Log in first', 1); return; }
    rpc('student_set_photo', { p_student_no: String(window.ID).trim(), p_phone: String(window.PH).trim(), p_photo: d })
      .then(function (r) { r.ok ? say('Photo saved \u2713') : say((r.j && r.j.message) || 'Photo not saved', 1); },
            function () { say('Network problem. Try again.', 1); });
  }
  Storage.prototype.setItem = function (k, v) {
    orig.apply(this, arguments);
    if (this === window.localStorage && /^azsp_/.test(k) && /^data:image\/jpeg/.test(String(v))) upload(String(v));
  };
  setInterval(function () {
    var id = window.ID, ph = window.PH;
    if (!id || !ph || tried[id]) return;
    tried[id] = 1;
    rpc('student_get_photo', { p_student_no: String(id).trim(), p_phone: String(ph).trim() }).then(function (r) {
      if (r.ok && typeof r.j === 'string' && r.j) { orig.call(localStorage, 'azsp_' + id, r.j); show(r.j); }
    }, function () {});
  }, 1500);
})();
