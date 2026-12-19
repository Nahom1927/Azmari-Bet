/* AZBANDFORM v2: drop-downs for Genre / City / Event type (with "Other..."), and "Leader name" -> "Band Manager name". */
(function () {
  var LISTS = {
    'genre': ['Ethio Jazz', 'Traditional (Azmari)', 'Tizita', 'Gospel', 'Reggae', 'Hip Hop', 'Afrobeat', 'Pop', 'Rock', 'Soul / R&B', 'Orchestra', 'DJ / Electronic'],
    'city': ['Addis Ababa', 'Adama', 'Hawassa', 'Bahir Dar', 'Gondar', 'Mekelle', 'Dire Dawa', 'Jimma', 'Dessie', 'Harar'],
    'event type': ['Wedding', 'Birthday', 'Corporate event', 'Concert', 'Festival', 'Club / Bar', 'Church / Gospel event', 'Graduation', 'Private party']
  };
  var raf = 0;
  function setVal(inp, v) {
    inp.value = v;
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function build(inp, key) {
    var sel = document.createElement('select');
    sel.className = inp.className; sel.setAttribute('data-azbf', key);
    sel.style.cssText = inp.style.cssText;
    var first = document.createElement('option'); first.value = ''; first.textContent = 'Choose ' + key + '...'; sel.appendChild(first);
    LISTS[key].forEach(function (v) { var o = document.createElement('option'); o.value = v; o.textContent = v; sel.appendChild(o); });
    var ot = document.createElement('option'); ot.value = '__other'; ot.textContent = 'Other...'; sel.appendChild(ot);
    var cur = (inp.value || '').trim();
    if (cur) { if (LISTS[key].indexOf(cur) >= 0) sel.value = cur; else { sel.value = '__other'; } }
    sel.onchange = function () {
      if (sel.value === '__other') { inp.style.display = ''; inp.value = ''; inp.focus(); }
      else { inp.style.display = 'none'; setVal(inp, sel.value); }
    };
    inp.parentNode.insertBefore(sel, inp);
    if (sel.value !== '__other') inp.style.display = 'none';
    if (cur && sel.value === '__other') inp.style.display = '';
  }
  function run() {
    raf = 0;
    document.querySelectorAll('label').forEach(function (l) {
      var t = (l.textContent || '').trim().toLowerCase();
      if (t === 'leader name') l.textContent = 'Band Manager name';
      if (t.indexOf('leader phone') === 0) l.textContent = l.textContent.replace(/leader phone/i, 'Manager phone');
      var key = Object.keys(LISTS).filter(function (k) { return t === k || t.indexOf(k + ' (') === 0; })[0];
      if (!key) return;
      var inp = l.htmlFor ? document.getElementById(l.htmlFor) : l.nextElementSibling;
      if (!inp || inp.tagName !== 'INPUT' || (inp.previousElementSibling && inp.previousElementSibling.getAttribute('data-azbf'))) return;
      build(inp, key);
    });
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(run); })
    .observe(document.documentElement, { childList: true, subtree: true });
  run();
})();
