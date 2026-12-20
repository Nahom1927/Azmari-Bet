/* AZPAYPOP: "Continue · 15,000 birr / 3 months" -> button "Continue"; tap shows a pay popup, then continues. */
(function () {
  var RX = /^continue\s*[\u00b7\u2022|-]\s*([\d,.]+\s*(?:birr|etb|br))\s*(?:\/\s*(.+))?$/i, raf = 0;
  var st = document.createElement('style');
  st.textContent = '#azpp{position:fixed;inset:0;z-index:2147483000;background:rgba(3,10,26,.78);display:flex;align-items:center;justify-content:center;padding:20px}' +
    '#azpp .bx{width:100%;max-width:340px;background:#0b1a45;border:1px solid #2a4a7a;border-radius:18px;padding:22px 18px;color:#fff;font:600 15px system-ui,"Noto Sans Ethiopic",sans-serif;text-align:center}' +
    '#azpp .am{font:800 26px system-ui,sans-serif;color:#2ad0ff;margin:10px 0 4px}#azpp .pr{opacity:.85;margin-bottom:16px}' +
    '#azpp .rw{display:flex;gap:10px}#azpp button{flex:1;padding:13px;border:0;border-radius:14px;font:800 14px system-ui,sans-serif}';
  document.head.appendChild(st);

  function scan() {
    raf = 0;
    document.querySelectorAll('button').forEach(function (b) {
      if (b.getAttribute('data-azpay')) return;
      var m = RX.exec((b.textContent || '').trim());
      if (!m) return;
      b.setAttribute('data-azpay', m[1].replace(/\s+/g, ' ').trim() + '|' + (m[2] || '').trim());
      b.textContent = 'Continue';
    });
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(scan); })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  scan();

  function popup(b) {
    var d = b.getAttribute('data-azpay').split('|'), old = document.getElementById('azpp'); if (old) old.remove();
    var o = document.createElement('div'); o.id = 'azpp';
    o.innerHTML = '<div class="bx"><div>Pay' + (d[1] ? ' for ' + esc(d[1]) : '') + '</div><div class="am">' + esc(d[0]) + '</div>' +
      '<div class="pr">Please confirm to continue your registration.</div>' +
      '<div class="rw"><button data-k="no" style="background:#1b2a4a;color:#fff">Cancel</button>' +
      '<button data-k="ok" style="background:linear-gradient(90deg,#2ad0ff,#1a8cff);color:#04121f">Pay &amp; continue</button></div></div>';
    document.body.appendChild(o);
    o.querySelector('[data-k="no"]').onclick = function () { o.remove(); };
    o.querySelector('[data-k="ok"]').onclick = function () {
      o.remove(); b.__azok = 1; try { b.click(); } finally { b.__azok = 0; }
    };
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  window.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button[data-azpay]');
    if (!b || b.__azok) return;
    e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation();
    popup(b);
  }, true);
})();
