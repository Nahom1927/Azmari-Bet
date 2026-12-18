/* AZPROFSHEET: "Profile & location" opens a direct profile sheet (name, city, picture) saved on the account. */
(function () {
  var URL_BASE = 'https://rnqizccrzbolsynfsxbu.supabase.co/storage/v1/object/public/avatars/';
  function sb() { return window.azSupabase; }
  function el(t, css, txt) { var e = document.createElement(t); if (css) e.style.cssText = css; if (txt) e.textContent = txt; return e; }
  function shrink(file, cb) {
    var fr = new FileReader();
    fr.onload = function () {
      var im = new Image();
      im.onload = function () {
        var s = Math.min(im.width, im.height), c = document.createElement('canvas');
        c.width = c.height = 512;
        c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 512, 512);
        c.toBlob(function (b) { cb(b); }, 'image/jpeg', 0.85);
      };
      im.onerror = function () { cb(null); };
      im.src = fr.result;
    };
    fr.onerror = function () { cb(null); };
    fr.readAsDataURL(file);
  }
  function open() {
    var c = sb(); if (!c) return;
    c.auth.getSession().then(function (r) {
      var u = r && r.data && r.data.session && r.data.session.user;
      if (!u || u.is_anonymous) return;
      var m = u.user_metadata || {}, blob = null, pic = m.az_avatar || '';
      var ov = el('div', 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px');
      var box = el('div', 'width:min(420px,100%);background:#06142e;color:#fff;border:1px solid rgba(42,208,255,.35);border-radius:20px;padding:22px;font:15px system-ui,sans-serif;max-height:90vh;overflow:auto');
      var h = el('h2', 'margin:0 0 14px;font-size:20px', 'Profile & location');
      var img = el('img', 'width:96px;height:96px;border-radius:50%;object-fit:cover;border:2px solid #22c55e;display:block;margin:0 auto 10px;background:#0b1a45');
      if (pic) img.src = pic;
      var pb = el('button', 'display:block;margin:0 auto 14px;padding:8px 16px;border-radius:12px;border:1px solid rgba(42,208,255,.55);background:none;color:#fff;font-weight:700;cursor:pointer', 'Change picture');
      pb.type = 'button';
      var inp = el('input'); inp.type = 'file'; inp.accept = 'image/*';
      pb.onclick = function () { inp.click(); };
      inp.onchange = function () {
        var f = inp.files && inp.files[0]; if (!f) return;
        shrink(f, function (b) { if (!b) { msg.textContent = 'Could not use that picture.'; return; } blob = b; img.src = URL.createObjectURL(b); });
      };
      var IS = 'width:100%;box-sizing:border-box;height:46px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06);color:#fff;padding:0 12px;margin:4px 0 12px;font-size:15px';
      var l1 = el('label', 'font-size:13px;opacity:.8', 'Full name'), n = el('input', IS); n.maxLength = 80; n.value = m.full_name || m.name || '';
      var l2 = el('label', 'font-size:13px;opacity:.8', 'City / location'), loc = el('input', IS); loc.maxLength = 80; loc.value = m.az_city || '';
      var msg = el('div', 'min-height:20px;font-size:13px;color:#ff8a8f;margin-bottom:8px');
      var save = el('button', 'width:100%;height:48px;border:0;border-radius:14px;background:linear-gradient(135deg,#2ad0ff,#1597e8);color:#04152b;font:700 15px system-ui;cursor:pointer', 'Save'); save.type = 'button';
      var x = el('button', 'width:100%;height:44px;margin-top:8px;border:1px solid rgba(255,255,255,.25);border-radius:14px;background:none;color:#fff;font:600 14px system-ui;cursor:pointer', 'Close'); x.type = 'button';
      x.onclick = function () { ov.remove(); };
      ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
      save.onclick = function () {
        save.disabled = true; msg.style.color = '#9fd'; msg.textContent = 'Saving...';
        function finish(url) {
          var d = { full_name: n.value.trim(), az_city: loc.value.trim() };
          if (url) d.az_avatar = url;
          c.auth.updateUser({ data: d }).then(function (r) {
            save.disabled = false;
            if (r && r.error) { msg.style.color = '#ff8a8f'; msg.textContent = r.error.message; return; }
            msg.textContent = 'Saved'; setTimeout(function () { ov.remove(); }, 700);
          }, function () { save.disabled = false; msg.style.color = '#ff8a8f'; msg.textContent = 'Not saved. Try again.'; });
        }
        if (!blob) return finish('');
        var path = u.id + '/avatar.jpg';
        c.storage.from('avatars').upload(path, blob, { upsert: true, contentType: 'image/jpeg' }).then(function (r) {
          if (r && r.error) { save.disabled = false; msg.style.color = '#ff8a8f'; msg.textContent = r.error.message; return; }
          finish(URL_BASE + path + '?v=' + Date.now());
        }, function () { save.disabled = false; msg.style.color = '#ff8a8f'; msg.textContent = 'Picture not uploaded.'; });
      };
      [h, img, pb, l1, n, l2, loc, msg, save, x].forEach(function (e) { box.appendChild(e); });
      ov.appendChild(box); document.body.appendChild(ov);
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-a="legacy"]');
    if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    try { if (window.azAuth && window.azAuth.close) window.azAuth.close(); } catch (x) {}
    open();
  }, true);
})();
