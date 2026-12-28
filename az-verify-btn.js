/* AZVERIFYBTN: "Verify user" section inside the Admin box on the More tab (admin only; the server checks too). */
(function () {
  var st = document.createElement('style');
  st.textContent = '#azvf{margin-top:12px;padding-top:10px;border-top:1px solid rgba(160,205,255,.15)}#azvf .h{font-weight:700;font-size:14px;margin-bottom:8px}#azvf input{width:100%;box-sizing:border-box;height:44px;padding:0 12px;border-radius:12px;border:1px solid rgba(160,205,255,.25);background:rgba(6,20,46,.8);color:#fff;font:15px system-ui}#azvf .r{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}#azvf button{min-height:44px;border-radius:12px;border:1px solid rgba(160,205,255,.25);background:rgba(11,42,107,.6);color:#fff;font:600 14px system-ui}#azvf button.x{background:rgba(229,72,77,.2)}#azvf .m{margin-top:8px;font-size:13px;color:#9db6df;min-height:16px}';
  document.head.appendChild(st);
  function put() {
    var box = document.getElementById('azadm');
    if (!box || box.querySelector('#azvf')) return;
    var w = document.createElement('div'); w.id = 'azvf';
    w.innerHTML = '<div class="h">Verify user</div><input type="email" placeholder="User email" autocapitalize="off" autocomplete="off"><div class="r"><button type="button" class="v">Verify</button><button type="button" class="x">Remove tick</button></div><div class="m"></div>';
    var inp = w.querySelector('input'), msg = w.querySelector('.m');
    function go(on) {
      var c = window.azSupabase; if (!c || !c.rpc) { msg.textContent = 'Not connected'; return; }
      msg.textContent = 'Please wait...';
      c.rpc('az_verify_email', { p_email: inp.value, p_on: on }).then(function (r) {
        msg.textContent = r && r.error ? r.error.message : String(r && r.data || 'Done');
      }, function () { msg.textContent = 'Network problem. Try again.'; });
    }
    w.querySelector('.v').onclick = function () { go(true); };
    w.querySelector('.x').onclick = function () { go(false); };
    box.appendChild(w);
  }
  setInterval(put, 1000);
})();
