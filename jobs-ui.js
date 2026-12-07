(function () {
  if (window.__jui) return; window.__jui = 1;
  var D = document, METHODS = ['Telebirr', 'CBE Birr', 'Bank transfer', 'Cash'], sel = [], amt = '';
  var st = D.createElement('style');
  st.textContent =
    '.card:has(#jt1) label{display:block;margin:10px 0 4px;font-weight:600;font-size:13px}'
  + '.card:has(#jt1) input,.card:has(#jt1) textarea{width:100%;box-sizing:border-box;padding:11px 12px;border-radius:12px;border:1px solid var(--ln);background:var(--sf);color:inherit;font:inherit}'
  + '.jui-chips{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 10px}'
  + '.jui-chip{border:1px solid var(--ln);background:var(--sf);color:inherit;border-radius:99px;padding:8px 14px;min-height:38px;cursor:pointer;font:inherit}'
  + '.jui-chip.on{background:var(--gd);color:#17110a;border-color:transparent;font-weight:700}'
  + '.jui-actions{display:flex;gap:8px;margin-top:10px}'
  + '.jui-actions a{flex:1;display:flex;align-items:center;justify-content:center;min-height:44px;border-radius:14px;text-decoration:none;font-weight:700;font-size:14px;box-sizing:border-box;padding:0 10px;margin:0}'
  + '.jui-actions a.jui-contact{border:1.5px solid var(--ln);background:var(--sf);color:inherit}'
  + '.jui-actions a.jui-apply{background:var(--gd);color:#17110a;border:0}';
  D.head.appendChild(st);

  function enhanceForm() {
    var t3 = D.getElementById('jt3'), lab4 = D.querySelector('label[for="jt4"]');
    if (!t3 || !lab4 || D.getElementById('jui-pay')) return;
    var w = D.createElement('div'); w.id = 'jui-pay';
    w.innerHTML = '<label for="jui-amt">Pay (optional)</label><input id="jui-amt" maxlength="40" autocomplete="off" placeholder="e.g. ETB 1,500 per night">'
      + '<label>How you pay</label><div class="jui-chips">'
      + METHODS.map(function (m) { return '<button type="button" class="jui-chip' + (sel.indexOf(m) >= 0 ? ' on' : '') + '" data-m="' + m + '">' + m + '</button>'; }).join('') + '</div>';
    lab4.parentNode.insertBefore(w, lab4);
    w.querySelector('#jui-amt').value = amt;
  }
  function enhanceCards() {
    if (!D.getElementById('jt1')) return;
    D.querySelectorAll('#view .card').forEach(function (c) {
      if (c.querySelector('#jt1') || c.querySelector('.jui-actions')) return;
      var a = c.querySelector('a.chip'), b = c.querySelector('b'); if (!a || !b) return;
      var h = a.getAttribute('href') || '', msg = 'Hello, I saw "' + b.textContent.trim() + '" on Azmari Bet and I would like to apply.', url = '';
      if (/^tel:/.test(h)) url = 'sms:' + h.slice(4) + '?&body=' + encodeURIComponent(msg);
      else if (/t\.me\//.test(h)) url = h + (h.indexOf('?') < 0 ? '?' : '&') + 'text=' + encodeURIComponent(msg);
      if (!url) return;
      var row = D.createElement('div'); row.className = 'jui-actions';
      a.parentNode.insertBefore(row, a); a.classList.add('jui-contact');
      if (/^tel:/.test(h)) a.textContent = '\uD83D\uDCDE Call';
      row.appendChild(a);
      var ap = D.createElement('a'); ap.className = 'jui-apply'; ap.href = url; ap.textContent = '\u2709 Apply'; row.appendChild(ap);
    });
  }
  D.addEventListener('input', function (e) { if (e.target && e.target.id === 'jui-amt') amt = e.target.value.trim(); }, true);
  D.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('.jui-chip');
    if (c) { var m = c.getAttribute('data-m'), i = sel.indexOf(m); if (i >= 0) sel.splice(i, 1); else sel.push(m); c.classList.toggle('on'); return; }
    var p = e.target.closest && e.target.closest('[data-act="jobpost"]'); if (!p) return;
    var t3 = D.getElementById('jt3'); if (!t3) return;
    var parts = []; if (amt) parts.push(amt); if (sel.length) parts.push('paid by ' + sel.join(' / '));
    var line = parts.length ? '\uD83D\uDCB0 ' + parts.join(' \u00B7 ') + '\n' : '';
    var v = (line + t3.value.replace(/^\uD83D\uDCB0 [^\n]*\n?/, '')).slice(0, 300);
    if (v !== t3.value) { t3.value = v; t3.dispatchEvent(new Event('input', { bubbles: true })); t3.dispatchEvent(new Event('change', { bubbles: true })); }
  }, true);
  setInterval(function () { try { enhanceForm(); enhanceCards(); } catch (e) {} }, 800);
})();
