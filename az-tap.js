/* AZTAP: instant tap feedback for every button (visual only, never changes what a button does). */
(function () {
  var st = document.createElement('style');
  st.textContent =
    'button,a,[role=button],[onclick],label,summary,select,input[type=checkbox],input[type=radio],input[type=file]{touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
    'button,[role=button],.chip,.sec,.azb-btn,.aze-b{transition:transform .08s ease,filter .08s ease}' +
    'button:active,[role=button]:active,.chip:active,.sec:active,.azb-btn:active,.aze-b:active{transform:scale(.95);filter:brightness(1.15)}' +
    '@keyframes aztappop{0%{transform:scale(1)}40%{transform:scale(1.22)}100%{transform:scale(1)}}' +
    '.azt-pop{animation:aztappop .26s ease-out}' +
    '@media(prefers-reduced-motion:reduce){button:active,[role=button]:active,.chip:active,.sec:active,.azb-btn:active,.aze-b:active{transform:none}.azt-pop{animation:none}}';
  document.head.appendChild(st);
  var last = 0, POP = /^[^\p{L}]*(like|comment|share)/iu;
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('button,[role=button],a,.chip,.sec');
    if (!b || b.disabled) return;
    var now = Date.now();
    if (now - last > 120) { last = now; try { navigator.vibrate && navigator.vibrate(6); } catch (x) {} }
    var t = (b.textContent || '').trim();
    if (POP.test(t) || /^(l|m|s)( |$)/.test(b.className || '')) {
      b.classList.remove('azt-pop'); void b.offsetWidth; b.classList.add('azt-pop');
      setTimeout(function () { b.classList.remove('azt-pop'); }, 300);
    }
  }, { passive: true, capture: true });
})();
