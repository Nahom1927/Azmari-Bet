/* AZABOUT: band card "About" text is always visible (display only). */
(function () {
  var st = document.createElement('style');
  st.textContent = '#view .azb-card .azb-h + p.azb-meta{display:block!important;height:auto!important;max-height:none!important;overflow:visible!important;opacity:1!important;white-space:pre-line;overflow-wrap:anywhere}';
  document.head.appendChild(st);
  function open() {
    document.querySelectorAll('#view .azb-card .azb-h').forEach(function (h) {
      var e = h.parentElement;
      while (e && e.classList && !e.classList.contains('azb-card')) {
        if (e.tagName === 'DETAILS') e.open = true;
        if (e.offsetHeight === 0 || getComputedStyle(e).maxHeight === '0px') { e.style.maxHeight = 'none'; e.style.height = 'auto'; e.style.overflow = 'visible'; e.style.display = e.style.display === 'none' ? 'block' : e.style.display; }
        e = e.parentElement;
      }
    });
  }
  setInterval(open, 1500); setTimeout(open, 900);
})();
