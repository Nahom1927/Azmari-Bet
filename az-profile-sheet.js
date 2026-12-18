/* AZPROFSHEET v3: Profile & location sheet, phone-stable. Auto location red -> green. */
(function () {
  var URL_BASE = 'https://rnqizccrzbolsynfsxbu.supabase.co/storage/v1/object/public/avatars/';
  var RED = '#e5484d', GREEN = '#22c55e';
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
    if (document.getElementById('az-ps')) return;
    var c = sb(); if (!c) return;
    c.auth.getSession().then(function (r) {
      var u = r && r.data && r.data.session && r.data.session.user;
      if (!u || u.is_anonymous || document.getElementById('az-ps')) return;
      var m = u.user_metadata || {}, blob = null, pic = m.az_avatar || '', pos = null;
      var prevOv = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';

      var ov = el('div', 'position:fixed;left:0;top:0;right:0;bottom:0;height:100%;z-index:2147483000;background:rgba(0,0,0,.65);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;display:flex;padding:calc(env(safe-area-inset-top,0px) + 12px) 12px calc(env(safe-area-inset-bottom,0px) + 12px);box-sizing:border-box');
      ov.id = 'az-ps';
      var box = el('div', 'width:min(420px,100%);margin:auto;background:#06142e;color:#fff;border:1px solid rgba(42,208,255,.35);border-radius:20px;padding:20px;font:15px system-ui,sans-serif;box-sizing:border-box');
      function close() { document.documentElement.style.overflow = prevOv; ov.remove(); }

      var h = el('h2', 'margin:0 0 14px;font-size:20px', 'Profile & location');
      var img = el('img', 'width:96px;height:96px;border-radius:50%;object-fit:cover;border:2px solid #22c55e;display:block;margin:0 auto 10px;background:#0b1a45');
      if (pic) img.src = pic;
      var pb = el('button', 'display:block;margin:0 auto 14px;padding:10px 18px;border-radius:12px;border:1px solid rgba(42,208,255,.55);background:none;color:#fff;font-weight:700;font-size:15px;cursor:pointer;touch-action:manipulation', 'Change picture');
      pb.type = 'button';
      var inp = el('input'); inp.type = 'file'; inp.accept = 'image/*';
      pb.onclick = function () { inp.click(); };
      inp.onchange = function () {
        var f = inp.files && inp.files[0]; if (!f) return;
        shrink(f, function (b) { if (!b) { msg.style.color = '#ff8a8f'; msg.textContent = 'Could not use that picture.'; return; } blob = b; img.src = URL.createObjectURL(b); });
      };
      var IS = 'width:100%;box-sizing:border-box;height:48px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06);color:#fff;padding:0 12px;margin:4px 0 12px;font-size:16px;-webkit-appearance:none;appearance:none';
      var l1 = el('label', 'font-size:13px;opacity:.8', 'Full name'), n = el('input', IS); n.maxLength = 80; n.value = m.full_name || m.name || ''; n.setAttribute('data-azaf', '1'); n.autocomplete = 'name';
      var l2 = el('label', 'font-size:13px;opacity:.8', 'City / location'), loc = el('input', IS); loc.maxLength = 80; loc.value = m.az_city || ''; loc.setAttribute('data-azaf', '1');

      var row = el('div', 'display:flex;align-items:center;gap:10px;margin:-4px 0 14px');
      var dot = el('span', 'width:14px;height:14px;border-radius:50%;flex:0 0 auto;background:' + RED + ';box-shadow:0 0 8px ' + RED);
      var st = el('span', 'font-size:13px;flex:1', 'Location off');
      var retry = el('button', 'padding:8px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.3);background:none;color:#fff;font-size:13px;font-weight:700;cursor:pointer;display:none;touch-action:manipulation', 'Turn on'); retry.type = 'button';
      row.appendChild(dot); row.appendChild(st); row.appendChild(retry);
      function setState(color, text) {
        dot.style.background = color; dot.style.boxShadow = '0 0 8px ' + color; st.textContent = text;
        retry.style.display = color === GREEN ? 'none' : 'inline-block';
      }
      var geoBusy = false;
      function geo() {
        if (geoBusy) return;
        setState(RED, 'Finding your location...');
        if (!navigator.geolocation) { setState(RED, 'This device cannot share location'); return; }
        geoBusy = true;
        navigator.geolocation.getCurrentPosition(function (p) {
          geoBusy = false;
          pos = { lat: Math.round(p.coords.latitude * 100) / 100, lng: Math.round(p.coords.longitude * 100) / 100 };
          setState(GREEN, 'Location on');
          if (!loc.value.trim()) {
            loc.value = pos.lat + ', ' + pos.lng;
            try {
              fetch('https://nominatim.openstreetmap.org/reverse?format=json&zoom=10&lat=' + pos.lat + '&lon=' + pos.lng)
                .then(function (x) { return x.json(); })
                .then(function (j) {
                  var a = (j && j.address) || {}, name = a.city || a.town || a.village || a.state || '';
                  if (name && /^-?[\d.]+, -?[\d.]+$/.test(loc.value)) loc.value = name;
                }).catch(function () {});
            } catch (e) {}
          }
        }, function (er) {
          geoBusy = false;
          setState(RED, er && er.code === 1 ? 'Blocked. Allow location in browser settings, then tap Turn on' : 'Could not find location. Tap Turn on');
        }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 });
      }
      retry.onclick = geo;

      var msg = el('div', 'min-height:20px;font-size:13px;color:#ff8a8f;margin-bottom:8px');
      var save = el('button', 'width:100%;height:50px;border:0;border-radius:14px;background:linear-gradient(135deg,#2ad0ff,#1597e8);color:#04152b;font:700 16px system-ui;cursor:pointer;touch-action:manipulation', 'Save'); save.type = 'button';
      var x = el('button', 'width:100%;height:46px;margin-top:8px;border:1px solid rgba(255,255,255,.25);border-radius:14px;background:none;color:#fff;font:600 15px system-ui;cursor:pointer;touch-action:manipulation', 'Close'); x.type = 'button';
      x.onclick = close;
      /* close on backdrop only for a real tap that starts and ends on the backdrop, never while typing */
      var down = false;
      ov.addEventListener('pointerdown', function (e) { down = e.target === ov; });
      ov.addEventListener('pointerup', function (e) { if (down && e.target === ov && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) close(); down = false; });

      save.onclick = function () {
        if (save.disabled) return;
        save.disabled = true; msg.style.color = '#9fd'; msg.textContent = 'Saving...';
        function fail(t) { save.disabled = false; msg.style.color = '#ff8a8f'; msg.textContent = t; }
        function finish(url) {
          var d = { full_name: n.value.trim(), az_city: loc.value.trim() };
          if (url) d.az_avatar = url;
          if (pos) { d.az_lat = pos.lat; d.az_lng = pos.lng; }
          c.auth.updateUser({ data: d }).then(function (r) {
            if (r && r.error) return fail(r.error.message);
            save.disabled = false; msg.style.color = '#9fd'; msg.textContent = 'Saved'; setTimeout(close, 700);
          }, function () { fail('Not saved. Check your connection and try again.'); });
        }
        if (!blob) return finish('');
        var path = u.id + '/avatar.jpg';
        c.storage.from('avatars').upload(path, blob, { upsert: true, contentType: 'image/jpeg' }).then(function (r) {
          if (r && r.error) return fail(r.error.message);
          finish(URL_BASE + path + '?v=' + Date.now());
        }, function () { fail('Picture not uploaded. Try again.'); });
      };
      [h, img, pb, l1, n, l2, loc, row, msg, save, x].forEach(function (e) { box.appendChild(e); });
      ov.appendChild(box); document.body.appendChild(ov);
      geo();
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
