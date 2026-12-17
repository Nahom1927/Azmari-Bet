/* Events system: post + public list. Adds window.azEvents and one floating button. Touches nothing else. */
(function () {
  'use strict';
  try {
    var C = window.AZ_EV || {};
    if (!C.url || !C.key) { console.warn('azEvents: missing config'); return; }

    function session() {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (/^sb-.+-auth-token$/.test(k)) {
          try {
            var v = JSON.parse(localStorage.getItem(k)), s = v.currentSession || v;
            if (s && s.access_token) return { token: s.access_token, uid: s.user && s.user.id };
          } catch (e) {}
        }
      }
      return null;
    }
    function esc(t) { var d = document.createElement('div'); d.textContent = t == null ? '' : String(t); return d.innerHTML; }
    function hdr(extra) {
      var s = session();
      var h = { apikey: C.key, Authorization: 'Bearer ' + (s ? s.token : C.key) };
      for (var k in extra) h[k] = extra[k];
      return h;
    }
    function fail(r) { return r.text().then(function (t) { throw new Error('Error ' + r.status + ': ' + t.slice(0, 200)); }); }

    var api = window.azEvents = {
      list: function () {
        return fetch(C.url + '/rest/v1/az_events?status=eq.published&order=created_at.desc&limit=50', { headers: hdr({}) })
          .then(function (r) { return r.ok ? r.json() : fail(r); });
      },
      post: async function (f) {
        var s = session();
        if (!s) throw new Error('Please log in first.');
        if (!f.title || !f.title.trim()) throw new Error('Title is required.');
        var img = null;
        if (f.file) {
          if (!/^image\//.test(f.file.type)) throw new Error('Photos only.');
          if (typeof window.azEventUpload !== 'function') throw new Error('Uploader not loaded.');
          img = (await window.azEventUpload(f.file)).url;
        }
        var body = {
          title: f.title.trim().slice(0, 120),
          description: (f.description || '').trim().slice(0, 2000) || null,
          place: (f.place || '').trim().slice(0, 160) || null,
          event_date: f.date ? new Date(f.date).toISOString() : null,
          image_url: img
        };
        var r = await fetch(C.url + '/rest/v1/az_events', {
          method: 'POST',
          headers: hdr({ 'Content-Type': 'application/json', Prefer: 'return=representation' }),
          body: JSON.stringify(body)
        });
        if (!r.ok) await fail(r);
        return (await r.json())[0];
      },
      remove: function (id) {
        return fetch(C.url + '/rest/v1/az_events?id=eq.' + encodeURIComponent(id), { method: 'DELETE', headers: hdr({}) })
          .then(function (r) { if (!r.ok) return fail(r); });
      }
    };

    /* ---- UI (all ids/classes prefixed azev-) ---- */
    var css = '#azev-btn{position:fixed;right:16px;bottom:16px;z-index:99998;border:0;border-radius:28px;padding:12px 18px;font:600 15px system-ui;background:#e8a317;color:#111;box-shadow:0 4px 14px rgba(0,0,0,.35)}' +
      '#azev-ov{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:none}' +
      '#azev-box{position:absolute;inset:0;margin:auto;max-width:560px;height:min(92vh,820px);background:#161616;color:#eee;border-radius:14px;overflow:auto;padding:16px;font:15px system-ui}' +
      '#azev-box input,#azev-box textarea{width:100%;box-sizing:border-box;margin:4px 0 10px;padding:10px;border-radius:8px;border:1px solid #444;background:#222;color:#eee;font:inherit}' +
      '#azev-box button{padding:10px 14px;border-radius:8px;border:0;font:600 14px system-ui;cursor:pointer}' +
      '.azev-card{background:#1f1f1f;border-radius:10px;margin:10px 0;overflow:hidden}.azev-card img{width:100%;display:block;max-height:320px;object-fit:cover}' +
      '.azev-card div{padding:10px}.azev-msg{padding:8px;border-radius:8px;margin:8px 0}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

    var btn = document.createElement('button'); var AZEV_HIDE_BTN = true; btn.id = 'azev-btn'; btn.textContent = '+ Event';
    var ov = document.createElement('div'); ov.id = 'azev-ov';
    ov.innerHTML = '<div id="azev-box"></div>';
    if (!AZEV_HIDE_BTN) { document.body.appendChild(btn); } document.body.appendChild(ov);
    var box = ov.firstChild;

    function msg(t, ok) {
      var m = box.querySelector('#azev-m'); if (!m) return;
      m.className = 'azev-msg'; m.style.background = ok ? '#1d4d2b' : '#5a1d1d'; m.textContent = t;
    }

    function render() {
      box.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:18px">Events</b>' +
        '<button id="azev-x" style="background:#333;color:#eee">Close</button></div>' +
        '<div style="margin:12px 0;padding:12px;background:#1f1f1f;border-radius:10px"><b>Post an event</b><br>' +
        '<input id="azev-t" placeholder="Event title *" maxlength="120">' +
        '<input id="azev-d" type="datetime-local">' +
        '<input id="azev-p" placeholder="Place" maxlength="160">' +
        '<textarea id="azev-desc" rows="3" placeholder="Details" maxlength="2000"></textarea>' +
        '<input id="azev-f" type="file" accept="image/*">' +
        '<img id="azev-pv" style="display:none;width:100%;border-radius:8px;margin-bottom:8px">' +
        '<button id="azev-go" style="background:#e8a317;color:#111;width:100%">Post event</button><div id="azev-m"></div></div>' +
        '<div id="azev-list">Loading...</div>';
      box.querySelector('#azev-x').onclick = function () { ov.style.display = 'none'; };
      var fi = box.querySelector('#azev-f'), pv = box.querySelector('#azev-pv');
      fi.onchange = function () {
        var f = fi.files[0];
        if (f && !/^image\//.test(f.type)) { msg('Photos only. Videos are not allowed.'); fi.value = ''; pv.style.display = 'none'; return; }
        if (f) { pv.src = URL.createObjectURL(f); pv.style.display = 'block'; }
      };
      var go = box.querySelector('#azev-go');
      go.onclick = function () {
        go.disabled = true; go.textContent = 'Posting...'; msg('');
        api.post({
          title: box.querySelector('#azev-t').value, date: box.querySelector('#azev-d').value,
          place: box.querySelector('#azev-p').value, description: box.querySelector('#azev-desc').value,
          file: fi.files[0]
        }).then(function () { render(); load(); setTimeout(function () { msg('Posted! Everyone can see it.', true); }, 0); },
          function (e) { msg(e.message); go.disabled = false; go.textContent = 'Post event'; });
      };
    }

    function load() {
      var L = box.querySelector('#azev-list'); if (!L) return;
      var me = session() && session().uid;
      api.list().then(function (rows) {
        if (!rows.length) { L.textContent = 'No events yet. Be the first!'; return; }
        L.innerHTML = rows.map(function (e) {
          var d = e.event_date ? new Date(e.event_date).toLocaleString() : '';
          return '<div class="azev-card">' +
            (e.image_url ? '<img loading="lazy" src="' + esc(e.image_url) + '" alt="">' : '') +
            '<div><b>' + esc(e.title) + '</b><br><small>' + esc(d) + (e.place ? ' · ' + esc(e.place) : '') + '</small>' +
            (e.description ? '<p>' + esc(e.description) + '</p>' : '') +
            (me && e.user_id === me ? '<button data-del="' + esc(e.id) + '" style="background:#5a1d1d;color:#eee">Delete</button>' : '') +
            '</div></div>';
        }).join('');
        [].forEach.call(L.querySelectorAll('[data-del]'), function (b) {
          b.onclick = function () {
            if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to delete'; return; }
            api.remove(b.getAttribute('data-del')).then(load, function (e) { msg(e.message); });
          };
        });
      }, function (e) { L.textContent = 'Could not load events: ' + e.message; });
    }

    btn.onclick = function () { ov.style.display = 'block'; render(); load(); };
    ov.onclick = function (e) { if (e.target === ov) ov.style.display = 'none'; };
  } catch (e) { console.warn('az-events failed to load', e); }
})();
