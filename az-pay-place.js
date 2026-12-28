/* AZPAY: put the transaction-number box right under the Telebirr/CBE account numbers. */
(function () {
  var st = document.createElement('style');
  st.textContent = '.azs-field.az-pay-next{margin:10px 0!important;padding:10px 12px;border:1px solid #2ad0ff;border-radius:12px;background:rgba(42,208,255,.08)}';
  document.head.appendChild(st);
  var raf = 0;
  function place() {
    raf = 0;
    var inp = document.querySelector('input[placeholder*="transaction number"]');
    var box = inp && inp.closest('label');
    if (!box) return;
    var note = [].find.call(document.querySelectorAll('div,p,span'), function (e) {
      return !e.children.length && /0911898184/.test(e.textContent) && /1000037200534/.test(e.textContent);
    });
    if (!note) return;
    if (note.nextElementSibling !== box) note.parentNode.insertBefore(box, note.nextSibling);
    box.classList.add('az-pay-next');
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(place); })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
