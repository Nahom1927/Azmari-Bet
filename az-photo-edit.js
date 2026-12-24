/* AZPEDIT: crop + filters for photos picked in the Event post form. Display/edit only; upload code untouched. */
(function () {
  var FIL = [['Original', 'none'], ['Clean face', 'face'], ['Neon blue team', 'neonface'], ['Warm', 'sepia(.35) saturate(1.3) hue-rotate(-10deg)'], ['Cool', 'saturate(1.1) hue-rotate(15deg) brightness(1.03)'], ['B&W', 'grayscale(1) contrast(1.1)'], ['Vivid', 'saturate(1.6) contrast(1.1)'], ['Fade', 'contrast(.85) brightness(1.1) saturate(.8)'], ['Dark', 'brightness(.8) contrast(1.2)']];
  var RAT = [['1:1', 1], ['4:3', 4 / 3], ['16:9', 16 / 9], ['3:4', 3 / 4], ['Original', 0]];
  var st = document.createElement('style');
  st.textContent = '#azpe{position:fixed;inset:0;z-index:2147483000;background:#030a1a;color:#fff;font:600 13px system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 12px) 12px calc(env(safe-area-inset-bottom,0px) + 12px);overflow:auto}' +
    '#azpe canvas{border-radius:12px;touch-action:none;background:#000;max-width:100%}#azpe .r{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;width:100%}' +
    '#azpe .c{padding:8px 12px;border-radius:999px;border:1px solid #2a4a7a;background:#0b1a45;color:#fff;font:700 12px system-ui,sans-serif}#azpe .c.on{background:#1a8cff;border-color:#2ad0ff}' +
    '#azpe label{display:flex;align-items:center;gap:8px;width:100%;max-width:340px}#azpe input[type=range]{flex:1}' +
    '#azpe .b{flex:1;padding:13px;border:0;border-radius:14px;font:800 14px system-ui,sans-serif}';
  document.head.appendChild(st);

  function scope(i) { return i.closest('[id*="event" i],[class*="event" i],[id*="azev" i],[class*="aze" i]'); }

  function edit(file, n, total) {
    return new Promise(function (done) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onerror = function () { URL.revokeObjectURL(url); done(file); };
      img.onload = function () {
        var iw = img.naturalWidth, ih = img.naturalHeight;
        var S = { r: 1, z: 1, ox: 0, oy: 0, f: 'none', b: 100, c: 100 }, pw = 300, ph = 300;
        var o = document.createElement('div'); o.id = 'azpe';
        o.innerHTML = '<div>Edit photo ' + n + ' of ' + total + '</div><canvas></canvas>' +
          '<div class="r" data-k="rat"></div><label>Zoom <input type="range" min="1" max="4" step="0.01" value="1" data-k="z"></label>' +
          '<label>Light <input type="range" min="60" max="140" value="100" data-k="b"></label>' +
          '<label>Contrast <input type="range" min="60" max="140" value="100" data-k="c"></label>' +
          '<div class="r" data-k="fil"></div>' +
          '<div class="r" style="max-width:340px;margin-top:auto"><button class="b" data-k="skip" style="background:#1b2a4a;color:#fff">Use original</button><button class="b" data-k="ok" style="background:linear-gradient(90deg,#2ad0ff,#1a8cff);color:#04121f">Apply</button></div>';
        document.body.appendChild(o);
        (function () {
          var cs = 'position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:2;width:44px;height:44px;border:0;border-radius:50%;background:rgba(20,40,80,.85);color:#fff;font:700 22px system-ui,sans-serif;line-height:44px;padding:0;cursor:pointer';
          var bk = document.createElement('button'); bk.type = 'button'; bk.setAttribute('aria-label', 'Back'); bk.textContent = '\u2039'; bk.style.cssText = cs + ';left:10px;font-size:30px';
          var xx = document.createElement('button'); xx.type = 'button'; xx.setAttribute('aria-label', 'Close'); xx.textContent = '\u2715'; xx.style.cssText = cs + ';right:10px';
          bk.onclick = xx.onclick = function () { close(file); };
          o.appendChild(bk); o.appendChild(xx);
        })();
        var cv = o.querySelector('canvas'), cx = cv.getContext('2d');
        function q(k) { return o.querySelector('[data-k="' + k + '"]'); }
        function fstr() { return (S.f === 'none' || /face$/.test(S.f) ? '' : S.f + ' ') + 'brightness(' + S.b + '%) contrast(' + S.c + '%)'; }
        function size() {
          var r = S.r || iw / ih; pw = Math.min(340, innerWidth - 24); ph = pw / r;
          var mx = innerHeight * 0.4; if (ph > mx) { ph = mx; pw = ph * r; }
          cv.width = Math.round(pw); cv.height = Math.round(ph); cv.style.width = pw + 'px'; cv.style.height = ph + 'px';
        }
        function clamp() {
          var sc = Math.max(pw / iw, ph / ih) * S.z, mx = Math.max(0, (iw * sc - pw) / 2), my = Math.max(0, (ih * sc - ph) / 2);
          S.ox = Math.max(-mx, Math.min(mx, S.ox)); S.oy = Math.max(-my, Math.min(my, S.oy)); return sc;
        }
        function paint(c, k) {
          var sc = clamp();
          c.save(); c.fillStyle = '#000'; c.fillRect(0, 0, pw * k, ph * k);
          try { c.filter = fstr(); } catch (e) {}
          c.drawImage(img, k * (pw / 2 + S.ox - iw * sc / 2), k * (ph / 2 + S.oy - ih * sc / 2), iw * sc * k, ih * sc * k);
          c.restore();
          if (window.azFace && /face$/.test(S.f)) window.azFace(c.canvas, S.f === 'neonface');
        }
        function draw() { paint(cx, cv.width / pw); }
        function chips(k, list, cur, fn) {
          var box = q(k); box.innerHTML = '';
          list.forEach(function (it, i) {
            var b = document.createElement('button'); b.type = 'button'; b.className = 'c' + (cur === i ? ' on' : ''); b.textContent = it[0];
            b.onclick = function () { fn(i); chips(k, list, i, fn); }; box.appendChild(b);
          });
        }
        chips('rat', RAT, 0, function (i) { S.r = RAT[i][1]; S.ox = S.oy = 0; size(); draw(); });
        chips('fil', FIL, 0, function (i) { S.f = FIL[i][1]; draw(); });
        ['z', 'b', 'c'].forEach(function (k) { q(k).oninput = function () { S[k] = +this.value; draw(); }; });
        var drag = null;
        cv.onpointerdown = function (e) { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); };
        cv.onpointermove = function (e) { if (!drag) return; S.ox += (e.clientX - drag[0]) * cv.width / cv.clientWidth; S.oy += (e.clientY - drag[1]) * cv.height / cv.clientHeight; drag = [e.clientX, e.clientY]; draw(); };
        cv.onpointerup = cv.onpointercancel = function () { drag = null; };
        function close(res) { o.remove(); URL.revokeObjectURL(url); done(res); }
        q('skip').onclick = function () { close(file); };
        q('ok').onclick = function () {
          var k = 1280 / Math.max(pw, ph), out = document.createElement('canvas');
          out.width = Math.round(pw * k); out.height = Math.round(ph * k);
          paint(out.getContext('2d'), k);
          out.toBlob(function (bl) {
            close(bl ? new File([bl], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file);
          }, 'image/jpeg', 0.88);
        };
        S.r = 1; size(); draw();
      };
      img.src = url;
    });
  }

    window.azEditPhoto = function (f) { return edit(f, 1, 1); };
})();
