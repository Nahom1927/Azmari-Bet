(function () {
  if (window.__fields) return; window.__fields = 1;
  function e(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  var DEF = {
    seek: [['skill', 'Main skill', 'Singer, drummer, keyboard', 40], ['exp', 'Years of experience', '5', 3], ['price', 'Starting price (birr)', '1200', 7], ['vlink', 'Video link (optional, https://...)', 'https://youtube.com/...', 200]],
    job: [['pay', 'Pay (birr)', '1500', 40], ['when', 'When', 'Every Tuesday', 40]]
  };
  function cur(k, f) { try { return (D[k] && D[k][f]) || ''; } catch (x) { return ''; } }
  function inject() {
    Object.keys(DEF).forEach(function (k) {
      var loc = document.querySelector('input[data-d="' + k + '|loc"]');
      if (!loc || document.querySelector('.az-xf[data-k="' + k + '"]')) return;
      var anchor = loc.previousElementSibling; if (!anchor) return;
      var w = document.createElement('div'); w.className = 'az-xf'; w.setAttribute('data-k', k);
      var h = DEF[k].map(function (f) {
        return '<label>' + f[1] + '</label><input data-d="' + k + '|' + f[0] + '" maxlength="' + f[3] + '" value="' + e(cur(k, f[0])) + '" placeholder="' + e(f[2]) + '" autocomplete="off">';
      }).join('');
      if (k === 'seek') h += '<label style="display:flex;gap:8px;align-items:center;margin:10px 0"><input type="checkbox" data-d="seek|avail"' + (cur('seek', 'avail') ? ' checked' : '') + '> Available now</label>';
      w.innerHTML = h; anchor.parentNode.insertBefore(w, anchor);
    });
  }
  var t; try { new MutationObserver(function () { clearTimeout(t); t = setTimeout(inject, 80); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (x) {}
  setTimeout(inject, 300);

  function clean(k) {
    var o = {};
    DEF[k].forEach(function (f) { var v = String(cur(k, f[0])).trim().slice(0, f[3]); if (f[0] === 'vlink' && !/^https:\/\//i.test(v)) v = ''; if (v) o[f[0]] = v; });
    return o;
  }
  try {
    var ob = window.azBuildPostData;
    if (typeof ob === 'function') window.azBuildPostData = function (kind) {
      var d = ob.apply(this, arguments);
      try { if (kind === 'seek' && d && typeof d === 'object') { Object.assign(d, clean('seek')); if (cur('seek', 'avail')) d.avail = true; } } catch (x) {}
      return d;
    };
  } catch (x) {}
  function hook() {
    var sb = window.azSupabase; if (!sb || !sb.rpc || sb.__pf) return; sb.__pf = 1;
    var o = sb.rpc.bind(sb);
    sb.rpc = function (name, args) {
      if (name === 'app_submit_free_job_offer' && args && args.p_data) args = Object.assign({}, args, { p_data: Object.assign({}, args.p_data, clean('job')) });
      return o(name, args);
    };
  }
  var tm = setInterval(function () { hook(); if (window.azSupabase && window.azSupabase.__pf) clearInterval(tm); }, 300);
})();
