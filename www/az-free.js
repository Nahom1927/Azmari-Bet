/* AZFREE: banner + free button while the admin has a section switched to free. */
(function () {
  var until = {};
  var TXT = 'Post free · በነፃ ይለጥፉ';
  function free(s) { return !!until[s] && until[s] > Date.now(); }
  function load() {
    var sb = window.azSupabase; if (!sb) return;
    sb.from('az_free').select('section,free_until').then(function (r) {
      if (r.error || !r.data) return;
      r.data.forEach(function (x) { until[x.section] = Date.parse(x.free_until) || 0; });
      paint();
    });
  }
  function dates(s) {
    var d = new Date(until[s]);
    if (until[s] - Date.now() > 400 * 864e5) return '';
    var o = { month: 'long', day: 'numeric' };
    return '\nFree until ' + d.toLocaleDateString('en-US', o) +
      ' · ነፃነቱ እስከ ' + d.toLocaleDateString('am-ET-u-ca-ethiopic', o);
  }
  function banner(btn, s, on) {
    var b = btn.previousElementSibling;
    if (b && !b.classList.contains('az-free-note')) b = null;
    if (!on) { if (b) b.remove(); return; }
    var text = '🎉 FREE to post now!\nአሁን መለጠፍ ነፃ ነው!' + dates(s);
    if (!b) {
      b = document.createElement('div'); b.className = 'az-free-note';
      b.style.cssText = 'white-space:pre-line;text-align:center;font-weight:700;margin:10px 0;padding:10px;border:1px solid #22c55e;border-radius:12px;background:rgba(34,197,94,.12)';
      btn.parentNode.insertBefore(b, btn);
    }
    if (b.textContent !== text) b.textContent = text;
  }
  function button(btn, s, on) {
    if (on) {
      if (btn.textContent !== TXT) { btn.dataset.azOld = btn.textContent; btn.textContent = TXT; }
    } else if (btn.dataset.azOld) {
      if (btn.textContent === TXT) btn.textContent = btn.dataset.azOld;
      delete btn.dataset.azOld;
    }
    banner(btn, s, on);
  }
  function show(el, on) { if (el) el.style.display = on ? '' : 'none'; }
  function paint() {
    document.querySelectorAll('[data-act="evpay"]').forEach(function (b) { button(b, 'events', free('events')); });
    document.querySelectorAll('[data-act="seekpay"]').forEach(function (b) { button(b, 'jobs', free('jobs')); });
    document.querySelectorAll('button.azs-btn').forEach(function (b) {
      if (b.dataset.azOld || b.textContent === 'Submit ad') button(b, 'shop', free('shop'));
    });
    var go = document.querySelector('#azb-go'), tx = document.querySelector('#azb-tx');
    if (go && tx) {
      var gd = document.querySelector('#azb-gd');
      var on = free('bands') && !(gd && gd.value === 'gold');
      if (on && tx.value !== 'FREEPOST') tx.value = 'FREEPOST';
      if (!on && tx.value === 'FREEPOST') tx.value = '';
      var box = tx.parentNode;
      [tx, document.querySelector('#azb-pm'), document.querySelector('label[for="azb-tx"]'),
        document.querySelector('label[for="azb-pm"]')].forEach(function (e) { show(e, !on); });
      box.querySelectorAll('p.azb-sub').forEach(function (p) {
        if (p.textContent.indexOf('Fee:') === 0) show(p, !on);
      });
      button(go, 'bands', on);
    }
  }
  /* Events and job seekers: skip the payment popup while free. */
  var busy = false;
  function wrap() {
    var pay = window.openPostPay;
    if (!pay || pay.azFree) return;
    var w = function (o) {
      var s = { event: 'events', seek: 'jobs', store: 'shop' }[o.kind];
      if (!free(s)) return pay.apply(this, arguments);
      if (busy) return;
      var a = null; try { a = JSON.parse(localStorage.getItem('acct') || 'null'); } catch (e) {}
      busy = true;
      window.azSubmitPaidPost({ acct: a, kind: o.kind, productCode: o.productCode, ref: 'FREEPOST', method: 'Telebirr', ptime: null, data: o.data })
        .then(function (r) {
          busy = false;
          if (!r.ok) return alert(r.msg);
          alert('Sent. The admin will check it and approve it.\nተልኳል። አስተዳዳሪው አይቶ ያጸድቀዋል።');
          if (o.done) o.done();
        });
    };
    w.azFree = true; window.openPostPay = w;
  }
  var raf = 0;
  new MutationObserver(function () {
    if (!raf) raf = requestAnimationFrame(function () { raf = 0; wrap(); paint(); });
  }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('change', paint);
  window.addEventListener('load', function () { wrap(); load(); });
  setInterval(load, 60000);
})();

/* AZNODATE: hide the "Free until <date>" line. */
(function () {
  var re = /\s*Free until [A-Z][a-z]+ \d{1,2}(\s*\u00b7[^\n]*?\d{1,2})?/g;
  function clean() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      var p = n.parentNode;
      if (/^(SCRIPT|STYLE)$/.test(p.nodeName) || n.nodeValue.indexOf('Free until ') < 0) continue;
      n.nodeValue = n.nodeValue.replace(re, '');
      if (!p.textContent.trim()) p.style.display = 'none';
    }
  }
  new MutationObserver(clean).observe(document.body, { childList: true, subtree: true });
  clean();
})();
