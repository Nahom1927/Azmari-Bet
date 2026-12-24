/* AZFACE: "Clean face" and "Neon blue team" photo filters (works on the canvas pixels, so it also works in Safari). */
window.azFace = function (canvas, neon) {
  var w = canvas.width, h = canvas.height, x = canvas.getContext('2d'), im = x.getImageData(0, 0, w, h), d = im.data;
  var rad = Math.max(2, Math.round(Math.max(w, h) / 260));
  function blur(src) {
    var a = src, pass, dir, i, k, c, n, p, sum, out;
    for (dir = 0; dir < 2; dir++) {
      out = new Uint8ClampedArray(a.length);
      var lines = dir ? w : h, len = dir ? h : w, step = dir ? w * 4 : 4, next = dir ? 4 : w * 4;
      for (i = 0; i < lines; i++) {
        p = i * next;
        for (c = 0; c < 3; c++) {
          sum = 0;
          for (k = -rad; k <= rad; k++) sum += a[p + Math.min(len - 1, Math.max(0, k)) * step + c];
          for (n = 0; n < len; n++) {
            out[p + n * step + c] = sum / (2 * rad + 1);
            sum += a[p + Math.min(len - 1, n + rad + 1) * step + c] - a[p + Math.max(0, n - rad) * step + c];
          }
        }
      }
      a = out;
    }
    return a;
  }
  var soft = blur(d), i, r, g, b, y, cb, cr, skin, keep, lift;
  for (i = 0; i < d.length; i += 4) {
    r = d[i]; g = d[i + 1]; b = d[i + 2];
    y = 0.299 * r + 0.587 * g + 0.114 * b;
    cb = 128 - 0.1687 * r - 0.3313 * g + 0.5 * b;
    cr = 128 + 0.5 * r - 0.4187 * g - 0.0813 * b;
    skin = y > 30 && cb >= 77 && cb <= 130 && cr >= 134 && cr <= 178;
    if (skin) {
      /* smooth small marks, keep eyes, lips and edges */
      keep = Math.min(1, Math.abs(y - (0.299 * soft[i] + 0.587 * soft[i + 1] + 0.114 * soft[i + 2])) / 28);
      r += (soft[i] - r) * 0.8 * (1 - keep); g += (soft[i + 1] - g) * 0.8 * (1 - keep); b += (soft[i + 2] - b) * 0.8 * (1 - keep);
    }
    lift = 10 * Math.sin(Math.PI * y / 255);
    r += lift; g += lift; b += lift;
    if (neon) {
      var m = skin ? 0.3 : 1;
      r = (r - 128) * 1.1 + 128 - 24 * m; g = (g - 128) * 1.1 + 128 + 6 * m; b = (b - 128) * 1.1 + 128 + 42 * m;
    }
    d[i] = r; d[i + 1] = g; d[i + 2] = b;
  }
  x.putImageData(im, 0, 0);
  if (neon) {
    var t = Math.max(3, Math.round(Math.min(w, h) * 0.015));
    x.save(); x.strokeStyle = '#19d3ff'; x.shadowColor = '#19d3ff'; x.shadowBlur = t * 4; x.lineWidth = t;
    x.strokeRect(t / 2, t / 2, w - t, h - t); x.strokeRect(t / 2, t / 2, w - t, h - t);
    x.restore();
  }
};
