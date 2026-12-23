/* AZDEFAVATAR v2: sample avatar for circles with no picture; tapping your own one lets you upload your picture. */
(function () {
  var SVG = '<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" style="display:block;border-radius:50%"><rect width="64" height="64" fill="#1b2f5c"/><circle cx="32" cy="24" r="11" fill="#8fb4ff"/><path d="M10 60c2-14 12-21 22-21s20 7 22 21z" fill="#8fb4ff"/></svg>';
  var me = null, raf = 0, busy = false;
  function sb() { return window.azSupabase; }
  function say(t) { if (typeof toast === 'function') toast(t); else alert(t); }

  function loadMe() {
    var c = sb(); if (!c || !c.auth) return;
    c.auth.getSession().then(function (r) {
      var u = r && r.data && r.data.session && r.data.session.user;
      if (!u || u.is_anonymous) { me = null; return; }
      return c.from('az_profiles').select('name,avatar_url').eq('id', u.id).maybeSingle().then(function (x) {
        var p = (x && x.data) || {};
        me = { id: u.id, name: String(p.name || '').trim().toLowerCase(), pic: p.avatar_url || '' };
      });
    }).catch(function () {});
  }

  function paint() {
    raf = 0;
    document.querySelectorAll('button.av[data-act="prof"]').forEach(function (b) {
      if (b.querySelector('img')) { b.removeAttribute('data-azda'); return; }
      if (b.getAttribute('data-azda')) return;
      b.setAttribute('data-azda', '1'); b.innerHTML = SVG;
    });
  }

  function square(file) {
    return new Promise(function (res, rej) {
      var img = new Image(), src = URL.createObjectURL(file);
      img.onload = function () {
        var s = Math.min(img.width, img.height), cv = document.createElement('canvas');
        cv.width = cv.height = 512;
        cv.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 512, 512);
        URL.revokeObjectURL(src);
        cv.toBlob(function (b) { b ? res(b) : rej(new Error('Photo could not be processed')); }, 'image/jpeg', 0.85);
      };
      img.onerror = function () { rej(new Error('Photo could not be read')); };
      img.src = src;
    });
  }

  async function upload(file) {
    if (busy || !me) return;
    busy = true;
    try {
      var f = file;
      if (window.azEditPhoto) { try { f = await window.azEditPhoto(file); } catch (e) { f = file; } }
      var blob = await square(f), c = sb(), path = me.id + '/avatar.jpg';
      var r = await c.storage.from('avatars').upload(path, blob, { upsert: true, contentType: 'image/jpeg' });
      if (r.error) throw r.error;
      var url = c.storage.from('avatars').getPublicUrl(path).data.publicUrl + '?v=' + Date.now();
      var u = await c.auth.updateUser({ data: { az_avatar: url } });
      if (u.error) throw u.error;
      try { localStorage.setItem('az_av_' + me.id, url); } catch (e) {}
      say('Profile picture saved \u2713');
      setTimeout(function () { location.reload(); }, 1200);
    } catch (e) {
      say('Picture not saved: ' + (e.message || 'error'));
    }
    busy = false;
  }

  function pick() {
    var i = document.createElement('input');
    i.type = 'file'; i.accept = 'image/*'; i._fu = 1;
    i.onchange = function () { if (i.files && i.files[0]) upload(i.files[0]); };
    i.click();
  }

  function ask() {
    var o = document.createElement('div');
    o.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(3,10,26,.78);display:flex;align-items:center;justify-content:center;padding:20px';
    o.innerHTML = '<div style="width:100%;max-width:320px;background:#0b1a45;border:1px solid #2a4a7a;border-radius:18px;padding:20px;color:#fff;text-align:center;font:600 15px system-ui,sans-serif"><div style="width:84px;height:84px;margin:0 auto 12px">' + SVG + '</div><div>Add your profile picture</div><div style="display:flex;gap:10px;margin-top:16px"><button data-k="no" style="flex:1;padding:12px;border:0;border-radius:12px;background:#1b2a4a;color:#fff;font:800 14px system-ui">Later</button><button data-k="ok" style="flex:1;padding:12px;border:0;border-radius:12px;background:linear-gradient(90deg,#2ad0ff,#1a8cff);color:#04121f;font:800 14px system-ui">Choose photo</button></div></div>';
    document.body.appendChild(o);
    o.querySelector('[data-k="no"]').onclick = function () { o.remove(); };
    o.querySelector('[data-k="ok"]').onclick = function () { o.remove(); pick(); };
  }

  window.addEventListener('click', function (e) {
    if (!me || me.pic) return;
    var t = e.target.closest && e.target.closest('#ac, button.av[data-azda]');
    if (!t) return;
    if (t.id !== 'ac') {
      var n = String(t.getAttribute('data-v') || '').trim().toLowerCase();
      if (!n || n !== me.name) return;
    }
    e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation();
    ask();
  }, true);

  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(paint); })
    .observe(document.documentElement, { childList: true, subtree: true });
  setInterval(loadMe, 20000); setTimeout(loadMe, 1500); paint();
})();
