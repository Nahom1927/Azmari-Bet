/* FASTUP: shrink photos before upload + lazy-load images */
(function () { try {
var MAX = 1920, Q = 0.88, MIN = 250 * 1024;
function comp(file) {
  return new Promise(function (res) {
    if (!/^image\//i.test(file.type) || file.size < MIN) return res(file);
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      try {
        var w = img.naturalWidth, h = img.naturalHeight, s = Math.min(1, MAX / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s);
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (b) {
          URL.revokeObjectURL(url);
          if (!b || b.size >= file.size) return res(file);
          res(new File([b], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg', lastModified: Date.now() }));
        }, 'image/jpeg', Q);
      } catch (e) { URL.revokeObjectURL(url); res(file); }
    };
    img.onerror = function () { URL.revokeObjectURL(url); res(file); };
    img.src = url;
  });
}
function note(msg) {
  var t = document.createElement('div'); t.textContent = msg;
  t.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#0d2230;color:#e8f6fb;border:1px solid rgba(160,205,255,.15);padding:8px 14px;border-radius:14px;z-index:100001;font:13px system-ui,sans-serif';
  document.body.appendChild(t); return t;
}
document.addEventListener('change', function (e) {
  var i = e.target;
<<<<<<< HEAD
  if (!i || i.tagName !== 'INPUT' || i.type !== 'file' || i._fu || !i.files || !i.files.length) return;
=======
  if (!i || i.tagName !== 'INPUT' || i.type !== 'file' || i._fu || i.id === 'p-f1' || i.id === 'p-f2' || !i.files || !i.files.length) return;
>>>>>>> origin/main
  var big = false, k;
  for (k = 0; k < i.files.length; k++) if (/^image\//i.test(i.files[k].type) && i.files[k].size >= MIN) big = true;
  if (!big) return;
  e.stopImmediatePropagation(); e.preventDefault();
  var tip = note('Optimizing photo...');
  Promise.all(Array.prototype.map.call(i.files, comp)).then(function (fs) {
    try { var dt = new DataTransfer(); fs.forEach(function (f) { dt.items.add(f); }); i.files = dt.files; } catch (x) {}
    tip.remove(); i._fu = 1; i.dispatchEvent(new Event('change', { bubbles: true })); i._fu = 0;
  });
}, true);
function lazy(root) {
  var L = (root.querySelectorAll ? root : document).querySelectorAll('img:not([loading])');
  for (var n = 0; n < L.length; n++) { L[n].setAttribute('loading', 'lazy'); L[n].setAttribute('decoding', 'async'); }
}
try { new MutationObserver(function () { lazy(document); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
document.addEventListener('DOMContentLoaded', function () { lazy(document); });
} catch (e) { console.error('fastup', e); } })();
