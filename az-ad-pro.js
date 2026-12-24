/* AZADPRO: back arrow + pro bottom buttons on the Store ad detail view (display only). */
(function () {
  var st = document.createElement('style');
  st.textContent =
    '.az-back-wrap{display:none!important}' +
    '.az-back{position:absolute;left:10px;top:10px;width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.22);background:rgba(6,20,46,.72);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;box-shadow:0 4px 14px rgba(0,0,0,.45);transition:transform .15s}' +
    '.az-back:active{transform:scale(.92)}' +
    '.az-back svg{width:22px;height:22px;stroke:#fff;fill:none;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}' +
    '.az-bar{position:sticky!important;bottom:0;z-index:25;display:flex!important;gap:10px;align-items:center;padding:12px 12px calc(env(safe-area-inset-bottom,0px) + 12px)!important;margin:0 -12px!important;background:linear-gradient(to top,#06142e 72%,rgba(6,20,46,0));}' +
    '.az-bar button,.az-bar a{height:50px!important;border-radius:16px!important;font:700 15px system-ui,sans-serif!important;letter-spacing:.2px;display:flex!important;align-items:center;justify-content:center;cursor:pointer;transition:transform .15s,filter .15s}' +
    '.az-bar button:active{transform:scale(.97)}' +
    '.az-call{flex:0 0 auto;min-width:104px;padding:0 20px!important;background:rgba(255,255,255,.06)!important;color:#fff!important;border:1.5px solid rgba(42,208,255,.55)!important}' +
    '.az-chat{flex:1 1 auto;background:linear-gradient(135deg,#2ad0ff,#1597e8)!important;color:#04152b!important;border:0!important;box-shadow:0 6px 18px rgba(21,151,232,.45)}';
  document.head.appendChild(st);

  var raf = 0;
  function closeIt(card) {
    var x = [].find.call(card.querySelectorAll('button,[role=button]'), function (b) {
      return /^[\s×✕✖xX]+$/.test(b.textContent) || /close|back/i.test(b.getAttribute('aria-label') || '');
    });
    if (x && !x.classList.contains('az-back')) return x.click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }));
    setTimeout(function () {
      if (card.isConnected && card.offsetParent !== null) {
        var root = card, p = card;
        while (p.parentElement && p.parentElement !== document.body) p = p.parentElement;
        root = p; root.style.display = 'none';
      }
    }, 150);
  }
  function run() {
    raf = 0;
    try {
      [].forEach.call(document.querySelectorAll('button'), function (b) {
        if (b.getAttribute('data-azpro') || !(b.classList.contains('azs-contact') || /^\s*chat with seller\s*$/i.test(b.textContent))) return;
        var row = b.parentElement, card = row, call;
        b.setAttribute('data-azpro', '1'); b.classList.add('az-chat');
        call = [].find.call(row.children, function (c) { return c !== b && /call/i.test(c.textContent); });
        if (call) call.classList.add('az-call');
        row.classList.add('az-bar');
        while (card && card !== document.body && getComputedStyle(card).position !== 'fixed') card = card.parentElement;
        if (!card || card === document.body) return;
        var sc = [].find.call(card.querySelectorAll('div'), function (d) { return d.contains(row) && /(auto|scroll)/.test(getComputedStyle(d).overflowY); }) || card;
        if (sc.querySelector('.az-back-wrap')) return;
        var w = document.createElement('div'); w.className = 'az-back-wrap';
        w.innerHTML = '<button type="button" class="az-back" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>';
        w.firstChild.onclick = function (e) { e.preventDefault(); e.stopPropagation(); closeIt(card); };
        sc.insertBefore(w, sc.firstChild);
      });
    } catch (e) {}
  }
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(run); })
    .observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(run, 500);
})();
