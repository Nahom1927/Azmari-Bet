(function () {
  if (window.__cardsnew) return; window.__cardsnew = 1;
  var orig = window.azNeonPost;
  if (typeof orig !== 'function') { console.log('cards-new: azNeonPost not found'); return; }
  function e(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function dial(p) { var d = String(p || '').replace(/\D/g, '').slice(-9); return d.length === 9 ? '+251' + d : ''; }
  function ago(dt) {
    var t = Date.parse(dt); if (!t) return '';
    var m = Math.floor((Date.now() - t) / 60000);
    if (m < 60) return 'Posted just now';
    if (m < 1440) return 'Posted ' + Math.floor(m / 60) + 'h ago';
    var d = Math.floor(m / 1440); return 'Posted ' + d + (d === 1 ? ' day ago' : ' days ago');
  }
  function pill(icon, txt, c) { return txt ? '<span style="display:inline-flex;align-items:center;gap:5px;color:' + (c || '#9db4d8') + ';font-size:13px"><i class="ti ' + icon + '" style="font-size:15px"></i>' + e(txt) + '</span>' : ''; }
  var CARD = 'background:#0d1426;border:1px solid rgba(160,205,255,.15);border-radius:16px;padding:14px;margin:10px 0;color:#e8f0ff;font-family:system-ui,-apple-system,sans-serif;box-sizing:border-box';
  var BTN1 = 'flex:1;display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;border-radius:12px;background:#00aaff;color:#04101f;font:600 15px system-ui;text-decoration:none;border:0';
  var BTN2 = 'flex:1;display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;border-radius:12px;background:transparent;color:#8fd3ff;font:600 15px system-ui;text-decoration:none;border:1px solid #3b6fd4';
  function head(label, icon) {
    return '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">'
      + '<span style="display:inline-flex;align-items:center;gap:6px;background:#10284d;color:#8fd3ff;border-radius:999px;padding:4px 10px;font-size:12px"><i class="ti ' + icon + '" style="font-size:14px"></i>' + label + '</span>'
      + '<span style="display:inline-flex;align-items:center;gap:4px;color:#5fd49a;font-size:12px"><i class="ti ti-circle-check" style="font-size:16px"></i>Approved</span></div>';
  }
  function keepEdit(html) { var m = /<button[^>]*data-pe-edit[\s\S]*?<\/button>/.exec(html || ''); return m ? m[0] : ''; }

  function job(row, d, kind, title, desc, loc, con, dt, edit) {
    var tel = dial(con || row.author_phone);
    var greet = encodeURIComponent('Hello, I saw your job "' + String(title || '').slice(0, 60) + '" on Azmari-Bet and I am interested.');
    return '<div class="azb-cn" data-jc-post="' + e(row.id) + '" data-jc-kind="job" style="' + CARD + '">' + head('Job offer', 'ti-briefcase')
      + '<div style="font-size:18px;font-weight:500;margin-bottom:6px">' + e(title) + '</div>'
      + '<div style="display:flex;flex-wrap:wrap;gap:6px 14px;margin-bottom:10px">' + pill('ti-map-pin', loc) + pill('ti-calendar', ago(dt || row.created_at)) + '</div>'
      + (function () { var b = [['Pay', d.pay ? 'ETB ' + d.pay : ''], ['When', d.when]].filter(function (x) { return x[1]; }); return b.length ? '<div style="display:flex;gap:8px;margin-bottom:10px">' + b.map(function (x) { return '<div style="flex:1;background:#0b1c36;border:1px solid rgba(160,205,255,.15);border-radius:10px;padding:8px 10px"><div style="font-size:11px;color:#9db4d8">' + x[0] + '</div><div style="font-size:14px;font-weight:500">' + e(x[1]) + '</div></div>'; }).join('') + '</div>' : ''; })()
      + (desc && desc !== title ? '<p style="font-size:14px;line-height:1.5;margin:0 0 12px;color:#cfe0ff">' + e(desc) + '</p>' : '')
      + edit
      + '<div class="azb-acts" style="display:flex;gap:8px">'
      + (tel ? '<a href="tel:' + tel + '" style="' + BTN1 + '"><i class="ti ti-phone"></i>Call</a><a href="sms:' + tel + '?body=' + greet + '" style="' + BTN2 + '"><i class="ti ti-send"></i>Apply</a>' : '<span style="color:#9db4d8;font-size:13px">No contact number</span>')
      + '</div></div>';
  }

  function seek(row, d, kind, title, desc, loc, con, dt, edit) {
    var name = String(row.author_name || 'Member').slice(0, 60);
    var ini = name.split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
    var photos = (Array.isArray(d.photos) ? d.photos : []).filter(Boolean);
    var pic = d.author_pic || photos[0] || '';
    var av = pic ? '<img src="' + e(pic) + '" alt="" style="width:52px;height:52px;border-radius:50%;object-fit:cover;border:1px solid #3b6fd4">'
      : '<div style="width:52px;height:52px;border-radius:50%;background:#10284d;border:1px solid #3b6fd4;display:flex;align-items:center;justify-content:center;font-weight:500;color:#8fd3ff">' + e(ini) + '</div>';
    var th = photos.slice(0, 3).map(function (u) { return '<img src="' + e(u) + '" alt="" loading="lazy" style="width:30%;max-width:110px;aspect-ratio:1;object-fit:cover;border-radius:10px;border:1px solid rgba(160,205,255,.15)">'; }).join('');
    var tel = dial(con || row.author_phone);
    var greet = encodeURIComponent('Hello ' + name + ', I saw your profile on Azmari-Bet.');
    return '<div class="azb-cn" data-jc-post="' + e(row.id) + '" data-jc-kind="seek" style="' + CARD + '">' + head('Job seeker', 'ti-user-search')
      + '<div style="display:flex;gap:12px;align-items:center;margin-bottom:10px">' + av
      + '<div><div style="font-size:17px;font-weight:500">' + e(name) + '</div><div style="margin-top:3px">' + pill('ti-map-pin', loc) + '</div></div></div>'
      + (th ? '<div style="display:flex;gap:8px;margin-bottom:10px">' + th + '</div>' : '')
      + (function () { var p = pill('ti-music', d.skill) + pill('ti-clock', d.exp ? d.exp + ' years' : '') + pill('ti-cash', d.price ? 'From ETB ' + d.price : '') + (d.avail ? pill('ti-circle-check', 'Available now', '#5fd49a') : ''); return p ? '<div style="display:flex;flex-wrap:wrap;gap:6px 14px;margin-bottom:10px">' + p + '</div>' : ''; })()
      + (/^https:\/\//i.test(d.vlink || '') ? '<div style="margin-bottom:10px"><a href="' + e(d.vlink) + '" target="_blank" rel="noopener" style="' + BTN2 + '"><i class="ti ti-player-play"></i>Watch video</a></div>' : '')
      + (desc ? '<p style="font-size:14px;line-height:1.5;margin:0 0 12px;color:#cfe0ff">' + e(desc) + '</p>' : '')
      + '<div style="margin-bottom:10px">' + pill('ti-calendar', ago(dt || row.created_at)) + '</div>'
      + edit
      + '<div class="azb-acts" style="display:flex;gap:8px">'
      + (tel ? '<a href="tel:' + tel + '" style="' + BTN1 + '"><i class="ti ti-phone"></i>Call</a><a href="sms:' + tel + '?body=' + greet + '" style="' + BTN2 + '"><i class="ti ti-message"></i>Message</a>' : '<span style="color:#9db4d8;font-size:13px">No contact number</span>')
      + '</div></div>';
  }

  var w = function (row, d, kind, title, desc, loc, con, dt) {
    var html = orig.apply(this, arguments);
    try {
      if (kind === 'job_offer') return job(row || {}, d || {}, kind, title, desc, loc, con, dt, keepEdit(html));
      if (kind === 'seek') return seek(row || {}, d || {}, kind, title, desc, loc, con, dt, keepEdit(html));
    } catch (x) {}
    return html;
  };
  for (var k in orig) { try { w[k] = orig[k]; } catch (x) {} }
  window.azNeonPost = w;
})();
