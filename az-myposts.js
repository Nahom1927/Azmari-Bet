/* AZMYPOSTS: logged-in owners edit their own posts (3 edits per post, text + photos). Button on the More tab. */
(function () {
  var FIELDS = {
    event: [['title', 'Title'], ['desc', 'Description', 1], ['loc', 'Location'], ['con', 'Contact'], ['date', 'Date']],
    band: [['city', 'City'], ['genre', 'Genre'], ['leader_name', 'Band manager']],
    seek: [['skill', 'Skill'], ['desc', 'Description', 1], ['loc', 'Location'], ['con', 'Contact'], ['avail', 'Availability'], ['price', 'Price']],
    job: [['title', 'Title'], ['desc', 'Description', 1], ['loc', 'Location'], ['con', 'Contact']]
  };
  var PHOTOS = { event: 1, band: 1, seek: 1 }, ov = null, posts = [], placing = false;
  var st = document.createElement('style');
  st.textContent = '.azmp{position:fixed;inset:0;z-index:9999;overflow:auto;background:#050d24;color:#e0efff;padding:0 16px 40px;padding-top:env(safe-area-inset-top,0px);font-family:inherit}.azmp-bar{display:flex;justify-content:space-between;align-items:center;height:48px;border-bottom:1px solid rgba(143,166,196,.2);margin-bottom:10px}.azmp-x{width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:inherit;font-size:22px;cursor:pointer}.azmp h2{margin:6px 0 12px}.azmp-c{border:1px solid rgba(25,217,255,.28);border-radius:16px;padding:12px 14px;margin:10px 0;background:rgba(2,18,38,.55)}.azmp-c b{display:block;font-size:16px}.azmp-m{font-size:13px;opacity:.75;margin:4px 0 8px}.azmp button.b{width:100%;padding:11px;border-radius:12px;border:1px solid rgba(25,217,255,.5);background:transparent;color:#fff;font-weight:800;cursor:pointer}.azmp button:disabled{opacity:.4}.azmp label{display:block;font-size:13px;opacity:.8;margin:12px 0 4px}.azmp input,.azmp textarea{width:100%;box-sizing:border-box;padding:11px;border-radius:12px;border:1px solid rgba(25,217,255,.35);background:rgba(2,18,38,.7);color:#fff;font:inherit}.azmp .s{display:block;width:100%;margin-top:18px;padding:14px;border:0;border-radius:14px;background:linear-gradient(135deg,#19d9ff,#0a7bd8);color:#02101f;font-weight:900;font-size:16px;cursor:pointer}#azmp-btn{display:block;width:100%;margin:8px 0 12px;padding:13px;border-radius:14px;border:1px solid rgba(25,217,255,.5);background:rgba(2,18,38,.55);color:inherit;font-weight:800;font-size:15px;cursor:pointer}';
  document.head.appendChild(st);

  function sb() { return window.azSupabase; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function say(m) { if (typeof toast === 'function') toast(m); else alert(m); }
  function close() { if (ov && ov.parentNode) ov.parentNode.removeChild(ov); ov = null; document.documentElement.style.overflow = ''; }
  function shell(title) {
    ov.innerHTML = '<div class="azmp-bar"><span></span><button type="button" class="azmp-x" aria-label="Close">\u2715</button></div><h2>' + esc(title) + '</h2><div id="azmp-body"></div>';
    ov.querySelector('.azmp-x').onclick = close;
    return ov.querySelector('#azmp-body');
  }
  function open() {
    if (ov) return;
    ov = document.createElement('div'); ov.className = 'azmp';
    document.body.appendChild(ov); document.documentElement.style.overflow = 'hidden';
    list();
  }
  function status(p) {
    var ex = p.expires_at ? Date.parse(p.expires_at) : 0;
    if (p.status === 'pending') return { t: 'Waiting for approval', ok: false };
    if (p.status === 'rejected') return { t: 'Rejected', ok: false };
    if (p.status === 'approved' && (!ex || ex > Date.now())) return { t: 'Active', ok: true };
    return { t: 'Expired', ok: false };
  }
  function title(p) { var d = p.data || {}; return d.title || d.band_name || d.skill || String(d.desc || '').slice(0, 40) || 'Post'; }
  function list() {
    var body = shell('My posts');
    body.textContent = 'Loading...';
    Promise.resolve(sb().rpc('app_my_account_posts')).then(function (r) {
      if (!ov) return;
      if (r && r.error) { body.textContent = 'Could not load: ' + r.error.message; return; }
      posts = (r && r.data) || [];
      if (!posts.length) { body.innerHTML = '<p style="opacity:.75">No posts found on this account.</p>'; return; }
      body.innerHTML = posts.map(function (p, i) {
        var s = status(p), left = Math.max(0, 3 - (p.edit_count || 0)), can = s.ok && FIELDS[p.kind] && left > 0;
        return '<div class="azmp-c"><b>' + esc(title(p)) + '</b><div class="azmp-m">' + esc(p.kind) + ' \u00b7 ' + esc(s.t) + ' \u00b7 Edits left: ' + left + ' of 3</div><button type="button" class="b" data-i="' + i + '"' + (can ? '' : ' disabled') + '>\u270E Edit</button></div>';
      }).join('');
      body.onclick = function (e) { var b = e.target.closest('button[data-i]'); if (b && !b.disabled) edit(posts[+b.getAttribute('data-i')]); };
    }, function () { body.textContent = 'Not connected. Reload the app.'; });
  }
  function compress(file) {
    return new Promise(function (res, rej) {
      var img = new Image(), src = URL.createObjectURL(file);
      img.onload = function () {
        var k = Math.min(1, 1280 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
        cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(src);
        cv.toBlob(function (b) { b ? res(b) : rej(new Error('Photo could not be processed')); }, 'image/jpeg', 0.8);
      };
      img.onerror = function () { rej(new Error('Photo could not be read')); };
      img.src = src;
    });
  }
  async function uploadPhotos(files, uid) {
    var urls = [], c = sb();
    for (var i = 0; i < files.length; i++) {
      var blob = await compress(files[i]), path = uid + '/edit-' + Date.now() + '-' + i + '.jpg';
      var r = await c.storage.from('azs-photos').upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
      if (r.error) throw new Error('Photo ' + (i + 1) + ' failed: ' + r.error.message);
      urls.push(c.storage.from('azs-photos').getPublicUrl(path).data.publicUrl);
    }
    return urls;
  }
  function edit(p) {
    var fs = (FIELDS[p.kind] || []).filter(function (f) { return typeof (p.data || {})[f[0]] !== 'object'; });
    var left = Math.max(0, 3 - (p.edit_count || 0)), body = shell('Edit post');
    body.innerHTML = '<p style="font-size:13px;opacity:.75">Edits left: ' + left + ' of 3 \u00b7 Saving does not change your end date.</p>' +
      fs.map(function (f, i) {
        var v = (p.data || {})[f[0]]; v = v == null ? '' : v;
        return '<label>' + esc(f[1]) + '</label>' + (f[2] ? '<textarea rows="4" data-f="' + i + '">' + esc(v) + '</textarea>' : '<input data-f="' + i + '" value="' + esc(v) + '">');
      }).join('') +
      (PHOTOS[p.kind] ? '<label>Replace photos (optional, up to 4)</label><input type="file" id="azmp-ph" accept="image/*" multiple>' : '') +
      '<button type="button" class="s">Save changes</button><button type="button" class="b" id="azmp-back" style="margin-top:10px">Back</button>';
    body.querySelector('#azmp-back').onclick = list;
    var ph0 = body.querySelector('#azmp-ph');
    if (ph0) ph0.addEventListener('change', async function () {
      var fl = Array.prototype.slice.call(ph0.files || [], 0, 4);
      if (!fl.length || !window.azEditPhoto) return;
      var out = [];
      for (var i = 0; i < fl.length; i++) {
        try { out.push(await window.azEditPhoto(fl[i])); } catch (e) { out.push(fl[i]); }
      }
      try { var dt = new DataTransfer(); out.forEach(function (f) { dt.items.add(f); }); ph0.files = dt.files; } catch (e) {}
    });
    var btn = body.querySelector('.s');
    if (left <= 0) { btn.disabled = true; btn.textContent = 'No edits left'; return; }
    btn.onclick = async function () {
      var ch = {};
      fs.forEach(function (f, i) {
        var v = body.querySelector('[data-f="' + i + '"]').value.trim(), o = (p.data || {})[f[0]];
        ch[f[0]] = (typeof o !== 'number' || v === '' || isNaN(Number(v))) ? v : Number(v);
      });
      btn.disabled = true; btn.textContent = 'Saving...';
      try {
        var ph = body.querySelector('#azmp-ph'), files = ph && ph.files ? Array.prototype.slice.call(ph.files, 0, 4) : [];
        if (files.length) {
          var u = (await sb().auth.getUser()).data.user;
          if (!u || u.is_anonymous) throw new Error('Log in to replace photos');
          ch.photos = await uploadPhotos(files, u.id);
        }
        var r = await sb().rpc('app_account_edit_post', { p_id: p.id, p_changes: ch });
        if (r.error) throw r.error;
        say('Post updated'); list();
      } catch (e) {
        btn.disabled = false; btn.textContent = 'Save changes';
        say('Not saved: ' + (e.message || 'error'));
      }
    };
  }
  async function place() {
    if (placing) return;
    var bar = document.querySelector('.azn-bar[data-mode="more"]');
    if (!bar || document.getElementById('azmp-btn')) return;
    placing = true;
    try {
      var c = sb(); if (!c || !c.auth) return;
      var u = (await c.auth.getUser()).data.user;
      if (!u || u.is_anonymous) return;
      if (document.getElementById('azmp-btn') || !bar.parentNode) return;
      var b = document.createElement('button');
      b.type = 'button'; b.id = 'azmp-btn'; b.textContent = '\u270E My posts (edit)';
      b.onclick = function (e) { e.stopPropagation(); open(); };
      bar.parentNode.insertBefore(b, bar.nextSibling);
    } catch (e) {} finally { placing = false; }
  }
  setInterval(place, 1200);
})();
