(function () {
  if (window.__postedit) return; window.__postedit = 1;
  var KEY = 'az_pe_keys', H48 = 48 * 3600 * 1000, rows = {};
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function save(o) { try { var n = Date.now(); for (var k in o) if (n - o[k].t > H48 + 3600000) delete o[k]; localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function esc2(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function say(m) { if (typeof toast === 'function') toast(m); else console.log(m); }
  function hex(a) { return Array.prototype.map.call(new Uint8Array(a), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  async function sha(s) { return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))); }
  function rnd() { var a = new Uint8Array(32); crypto.getRandomValues(a); return hex(a); }

  // 1. save an edit key when a job is posted
  function hook() {
    var sb = window.azSupabase; if (!sb || !sb.rpc || sb.__pe) return; sb.__pe = 1;
    var orig = sb.rpc.bind(sb);
    sb.rpc = function (name, args) {
      if (name !== 'app_submit_free_job_offer') return orig(name, args);
      return Promise.resolve(orig(name, args)).then(async function (r) {
        if (r && !r.error && r.data) {
          try {
            var id = String(r.data), k = rnd(), h = await sha(k);
            var o = load(); o[id] = { k: k, t: Date.now() }; save(o);
            var c = await orig('app_claim_edit_key', { p_id: id, p_hash: h });
            if (c.error || c.data !== true) { var o2 = load(); delete o2[id]; save(o2); }
          } catch (e) {}
        }
        return r;
      });
    };
  }
  var tm = setInterval(function () { hook(); if (window.azSupabase && window.azSupabase.__pe) clearInterval(tm); }, 300);

  // 2. add the Edit button to job cards
  var orig = window.azNeonPost;
  if (typeof orig === 'function' && !orig.__pe) {
    var w = function (row, d, kind) {
      var html = orig.apply(this, arguments);
      try {
        if (kind === 'job_offer' && row && row.id) {
          rows[row.id] = d || row.data || {};
          var rec = load()[row.id];
          var left = H48 - (Date.now() - (Date.parse(row.created_at) || 0));
          if (rec && left > 0) {
            var h = left < 3600000 ? '<1h' : Math.floor(left / 3600000) + 'h';
            var btn = '<button type="button" data-pe-edit="' + esc2(row.id) + '" style="margin:10px 0 0;padding:8px 14px;border-radius:12px;border:1px solid #3b6fd4;background:#0d1b36;color:#cfe3ff;font:600 13px system-ui;cursor:pointer">\u270F\uFE0F Edit \u00B7 editable for ' + h + '</button>';
            html = html.replace('<div class="azb-acts', function (m) { return btn + m; });
          }
        }
      } catch (e) {}
      return html;
    };
    w.__pe = 1; window.azNeonPost = w;
  } else { console.log('post-edit: azNeonPost not found'); }

  // 3. edit sheet
  function openEdit(id) {
    var rec = load()[id]; if (!rec) { say('This post can only be edited from the phone that posted it'); return; }
    var d = rows[id] || {};
    var m = document.createElement('div'); m.className = 'sheet';
    var S = 'width:100%;box-sizing:border-box;margin:4px 0 10px;padding:10px;border-radius:10px;border:1px solid rgba(160,205,255,.15);background:#0b1426;color:#e8f0ff;font:15px system-ui';
    m.innerHTML = '<div role="dialog" aria-label="Edit job"><h3>Edit job offer</h3>'
      + '<label>Job title</label><input id="pe1" maxlength="80" style="' + S + '" value="' + esc2(d.title) + '">'
      + '<label>Place</label><input id="pe2" maxlength="80" style="' + S + '" value="' + esc2(d.loc) + '">'
      + '<label>Details</label><textarea id="pe3" maxlength="300" rows="3" style="' + S + '">' + esc2(d.desc) + '</textarea>'
      + '<label>Contact</label><input id="pe4" maxlength="40" style="' + S + '" value="' + esc2(d.con) + '">'
      + '<div style="display:flex;gap:8px"><button type="button" id="pes" class="chip on">Save</button><button type="button" id="pex" class="chip">Cancel</button></div></div>';
    document.body.appendChild(m);
    m.querySelector('#pex').onclick = function () { m.remove(); };
    m.querySelector('#pes').onclick = async function () {
      var ti = m.querySelector('#pe1').value.trim(), lo = m.querySelector('#pe2').value.trim(), de = m.querySelector('#pe3').value.trim(), co = m.querySelector('#pe4').value.trim();
      if (!ti || !lo || !co) { say('Write the job title, place and contact first'); return; }
      if (typeof modr === 'function') { var bd = modr(ti + ' ' + lo + ' ' + de); if (bd) { say('Blocked: ' + bd + '. Please change your text.'); return; } }
      var sb = window.azSupabase; if (!sb) { say('Supabase is not ready'); return; }
      try {
        var r = await sb.rpc('app_edit_job', { p_id: id, p_hash: await sha(rec.k), p_title: ti, p_loc: lo, p_desc: de, p_con: co });
        if (r.error) { say(r.error.message || 'Could not save'); return; }
        m.remove(); say('Saved');
        if (typeof azLoadPublicPosts === 'function') azLoadPublicPosts(true);
      } catch (e) { say('Could not save'); }
    };
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-pe-edit]'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); openEdit(b.getAttribute('data-pe-edit'));
  }, true);
})();
