/* AZBANDFORM: dropdowns for City/Genre/Event types, "Band manager" labels, public About. Same field ids as before. */
(function () {
  var CITY = ['Addis Ababa','Adama','Hawassa','Bahir Dar','Mekelle','Dire Dawa','Gondar','Jimma'];
  var GENRE = ['Ethio-jazz','Azmari','Afrobeat','Gospel','Pop','Traditional','Hip-hop','Reggae'];
  var EVENTS = ['Wedding','Club','Church','Corporate','Birthday','Festival'];
  function toSelect(id, list) {
    var inp = document.getElementById(id);
    if (!inp || inp.tagName !== 'INPUT') return;
    var sel = document.createElement('select'); sel.id = id; sel.className = inp.className;
    var v = (inp.value || '').trim();
    function opt(val, txt) { var o = document.createElement('option'); o.value = val; o.textContent = txt; sel.appendChild(o); return o; }
    opt('', 'Choose...');
    list.forEach(function (x) { opt(x, x); });
    var other = opt('', 'Other...');
    var txt = document.createElement('input'); txt.type = 'text'; txt.maxLength = 60; txt.placeholder = 'Type here';
    txt.className = inp.className; txt.style.display = 'none'; txt.style.marginTop = '6px';
    sel.onchange = function () { var o = sel.options[sel.selectedIndex] === other; txt.style.display = o ? '' : 'none'; if (o) txt.focus(); };
    txt.oninput = function () { other.value = txt.value.trim(); };
    inp.parentNode.insertBefore(sel, inp); inp.parentNode.insertBefore(txt, inp); inp.remove();
    if (v) {
      var m = list.filter(function (x) { return x.toLowerCase() === v.toLowerCase(); })[0];
      if (m) sel.value = m; else { txt.value = v; other.value = v; other.selected = true; txt.style.display = ''; }
    }
  }
  function events() {
    var inp = document.getElementById('azb-e');
    if (!inp || inp.tagName !== 'INPUT' || inp.getAttribute('data-azf')) return;
    inp.setAttribute('data-azf', '1'); inp.style.display = 'none';
    var have = (inp.value || '').toLowerCase().split(/\s*,\s*/);
    var w = document.createElement('div'); w.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px 14px;margin:4px 0 10px';
    EVENTS.forEach(function (x) {
      var l = document.createElement('label'); l.style.cssText = 'display:flex;gap:5px;align-items:center;margin:0;font-size:13px';
      var c = document.createElement('input'); c.type = 'checkbox'; c.value = x; c.style.cssText = 'width:16px;height:16px;margin:0';
      c.checked = have.indexOf(x.toLowerCase()) >= 0;
      c.onchange = function () { inp.value = [].slice.call(w.querySelectorAll('input:checked')).map(function (e) { return e.value; }).join(', '); };
      l.appendChild(c); l.appendChild(document.createTextNode(x)); w.appendChild(l);
    });
    inp.parentNode.insertBefore(w, inp);
  }
  function label(id, t) { var l = document.querySelector('label[for="' + id + '"]'); if (l && l.textContent !== t) l.textContent = t; }
  var raf = 0;
  function run() {
    raf = 0;
    if (!document.getElementById('azb-g')) return;
    toSelect('azb-g', GENRE); toSelect('azb-c', CITY); events();
    label('azb-l', 'Band manager'); label('azb-p', 'Manager phone (private, only admin sees it)');
    label('azb-a', 'About (public, everyone can see it)'); label('azb-e', 'Event types (pick all that apply)');
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(run); })
    .observe(document.documentElement, { childList: true, subtree: true });
})();
