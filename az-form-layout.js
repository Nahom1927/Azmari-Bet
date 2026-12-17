/* AZLAYOUT: transaction box next to the account numbers, Submit ad pinned to the bottom (Store ad form only). */
(function () {
  var st = document.createElement('style');
  st.textContent = '.az-submit{position:sticky!important;bottom:8px;z-index:20}' +
    '.az-payrow{display:flex;gap:8px;align-items:center;margin:8px 0}.az-payrow input{flex:1;min-width:0}.az-payrow label{margin:0;white-space:nowrap}';
  document.head.appendChild(st);
  var raf = 0, ACC = /telebirr|cbe|0911898184|1000037200534/i, TX = /transaction|reference|ref\b|receipt|tx/i;
  function layout() {
    raf = 0;
    var panel = document.querySelector('.azp-panel'); if (!panel) return;
    var btn = [].find.call(document.querySelectorAll('button'), function (b) { return /^submit ad/i.test((b.textContent || '').trim()); });
    if (btn && btn.parentNode && btn.parentNode.lastElementChild !== btn) btn.parentNode.appendChild(btn);
    var scope = (btn && btn.closest('form, [role=dialog], dialog')) || document;
    var inp = [].find.call(scope.querySelectorAll('input'), function (i) { return TX.test((i.placeholder || '') + ' ' + (i.name || '') + ' ' + (i.id || '')); });
    if (!inp || inp.closest('.az-payrow')) return;
    var w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT), n, acct = null;
    while ((n = w.nextNode())) {
      if (ACC.test(n.nodeValue) && n.parentElement && !n.parentElement.closest('.az-payrow') && !/^(SCRIPT|STYLE|BUTTON)$/.test(n.parentElement.tagName)) { acct = n.parentElement; break; }
    }
    if (!acct || acct.contains(inp)) return;
    var row = document.createElement('div'); row.className = 'az-payrow';
    var lab = inp.previousElementSibling && inp.previousElementSibling.tagName === 'LABEL' ? inp.previousElementSibling : null;
    if (lab) row.appendChild(lab);
    inp.parentNode.insertBefore(row, inp); row.appendChild(inp);
    acct.parentNode.insertBefore(row, acct.nextSibling);
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(layout); }).observe(document.documentElement, { childList: true, subtree: true });
})();
