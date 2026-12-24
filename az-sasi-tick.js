/* AZSASITICK: green tick beside the name in the .az-sasi-box, only while that account is verified. */
(function () {
  var ID = '60afb92a-dc29-41fe-b06c-16783d78122d', on = false, tries = 0;
  var SVG = '<svg class="az-stk" viewBox="0 0 24 24" width="16" height="16" aria-label="Admin verified" style="display:inline-block;vertical-align:-3px;margin-left:5px"><circle cx="12" cy="12" r="11" fill="#22c55e"/><path d="M6.5 12.5l3.5 3.5 7.5-8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function paint() {
    document.querySelectorAll('.az-sasi-box .nz').forEach(function (n) {
      var t = n.querySelector('.az-stk');
      if (on && !t) n.insertAdjacentHTML('beforeend', SVG);
      if (!on && t) t.remove();
    });
  }
  function load() {
    var c = window.azSupabase;
    if (!c || !c.rpc) { if (++tries < 60) setTimeout(load, 1000); return; }
    c.rpc('az_verified_ids').then(function (r) {
      if (!r || r.error || !Array.isArray(r.data)) return;
      on = r.data.some(function (x) { return x.user_id === ID; });
      paint();
    });
  }
  new MutationObserver(paint).observe(document.documentElement, { childList: true, subtree: true });
  load(); setInterval(load, 60000);
})();
