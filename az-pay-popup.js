/* AZPAYPOP: "Continue · 15,000 birr / 3 months" -> button "Continue"; tap shows a pay popup, then continues. */
(function () {
  var raf = 0;
  /* [title, months, note, cancel, pay] in each app language */
  var T = {
    en: ['Pay', 'for {n} months', 'Please confirm to continue your registration.', 'Cancel', 'Pay & continue'],
    am: ['ክፍያ', 'ለ{n} ወር', 'ምዝገባዎን ለመቀጠል እባክዎ ያረጋግጡ።', 'ሰርዝ', 'ክፈልና ቀጥል'],
    om: ['Kaffaltii', 'ji’a {n}f', 'Galmee keessan itti fufuuf mirkaneessaa.', 'Haqi', 'Kaffaliitii itti fufi'],
    so: ['Lacag bixin', '{n} bilood', 'Fadlan xaqiiji si aad u sii waddo diiwaangelinta.', 'Jooji', 'Bixi oo sii wad'],
    ti: ['ክፍሊት', 'ን{n} ወርሒ', 'ምዝገባኹም ንምቕጻል በጃኹም ኣረጋግጹ።', 'ሰርዝ', 'ክፈልን ቀጽልን'],
    ar: ['الدفع', 'لمدة {n} أشهر', 'يرجى التأكيد لمتابعة التسجيل.', 'إلغاء', 'ادفع وتابع'],
    zh: ['支付', '{n}个月', '请确认以继续注册。', '取消', '支付并继续'],
    fr: ['Paiement', 'pour {n} mois', 'Veuillez confirmer pour continuer l’inscription.', 'Annuler', 'Payer et continuer'],
    es: ['Pago', 'por {n} meses', 'Confirma para continuar con la inscripción.', 'Cancelar', 'Pagar y continuar']
  };
  var CUR = { en: 'birr', am: 'ብር', om: 'birrii', so: 'birr', ti: 'ብር', ar: 'بر', zh: '比尔', fr: 'birrs', es: 'birr' };
  function code() {
    var l = 'en';
    try { l = lang; } catch (e) {}
    if (l === 'sgw') l = 'am';
    return T[l] ? l : 'en';
  }
  var st = document.createElement('style');
  st.textContent = '#azpp{position:fixed;inset:0;z-index:2147483000;background:rgba(3,10,26,.78);display:flex;align-items:center;justify-content:center;padding:20px}' +
    '#azpp .bx{width:100%;max-width:340px;background:#0b1a45;border:1px solid #2a4a7a;border-radius:18px;padding:22px 18px;color:#fff;font:600 15px system-ui,"Noto Sans Ethiopic",sans-serif;text-align:center}' +
    '#azpp .am{font:800 26px system-ui,sans-serif;color:#2ad0ff;margin:10px 0 4px}#azpp .pr{opacity:.85;margin-bottom:16px}' +
    '#azpp .rw{display:flex;gap:10px}#azpp button{flex:1;padding:13px;border:0;border-radius:14px;font:800 14px system-ui,sans-serif}';
  document.head.appendChild(st);

  function scan() {
    raf = 0;
    document.querySelectorAll('button[data-act="regpay"]').forEach(function (b) {
      var t = (b.textContent || '').trim(), k = t.search(/[\u00b7\u2022]/);
      if (k < 0) return;
      var nums = t.slice(k + 1).match(/\d[\d,.]*/g);
      if (!nums) return;
      var price = nums.filter(function (n) { return n.replace(/\D/g, '').length > 2; })[0];
      if (!price) return;
      var months = nums.filter(function (n) { return n !== price; })[0] || '';
      b.setAttribute('data-azpay', price + '|' + months);
      b.textContent = t.slice(0, k).trim();
    });
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(scan); })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  scan();

  function popup(b) {
    var x = T[code()], d = b.getAttribute('data-azpay').split('|'), old = document.getElementById('azpp'); if (old) old.remove();
    var o = document.createElement('div'); o.id = 'azpp';
    o.setAttribute('dir', code() === 'ar' ? 'rtl' : 'ltr');
    o.innerHTML = '<div class="bx"><div>' + esc(x[0] + (d[1] ? ' ' + x[1].replace('{n}', d[1]) : '')) + '</div><div class="am">' + esc(d[0] + ' ' + CUR[code()]) + '</div>' +
      '<div class="pr">' + esc(x[2]) + '</div>' +
      '<div class="rw"><button data-k="no" style="background:#1b2a4a;color:#fff">' + esc(x[3]) + '</button>' +
      '<button data-k="ok" style="background:linear-gradient(90deg,#2ad0ff,#1a8cff);color:#04121f">' + esc(x[4]) + '</button></div></div>';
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
