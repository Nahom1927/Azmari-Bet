/* NAHI DJ Mixer: opened from the FM Radio tab. The design is the artwork az-djmix.webp; live parts sit on top. */
(function () {
  'use strict';
  var IMG = 'az-djmix.webp?v=1', W = 1672, H = 941, D = document, root, ac, eq = {}, fx = {}, master, raf = 0, rot = false, scale = 1;
  var v = { bass: 0, mid: 0, treble: 0, x: 0.5, vol: 0.8, pitch: 0, tempo: 0 }, on = { d3: false, boost: true, echo: false, reverb: false }, muted = false, decks = [], sel = 0, amt = { echo: 0.6, reverb: 0.5 };
  var css = '#azdj{position:fixed;inset:0;z-index:2147483000;background:#000;overflow:hidden;direction:ltr;touch-action:none;user-select:none;-webkit-user-select:none}' +
    '#azdj .s{position:absolute;width:' + W + 'px;height:' + H + 'px;transform-origin:0 0;background:url(' + IMG + ');font-family:Arial,sans-serif;color:#fff}' +
    '#azdj .s *{position:absolute;box-sizing:border-box;margin:0;padding:0}#azdj .crop{background:url(' + IMG + ')}' +
    '#azdj .hot{cursor:pointer;border-radius:12px}#azdj .hot:active{box-shadow:0 0 22px 4px #18cfff;background:rgba(24,207,255,.2)}' +
    '#azdj .lit{box-shadow:0 0 18px 3px #18cfff;background:rgba(24,207,255,.3)}#azdj .dim{background:rgba(0,4,12,.62)}' +
    '#azdj canvas{background:#020a18;display:none}';
  function el(cls, x, y, w, h, extra, parent) {
    var e = D.createElement(cls === 'canvas' ? 'canvas' : 'div');
    if (cls !== 'canvas') e.className = cls;
    e.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;' + (extra || '');
    (parent || root.firstChild).appendChild(e);
    return e;
  }
  function crop(x, y, w, h, round) { return el('crop', x, y, w, h, 'background-position:-' + x + 'px -' + y + 'px;' + (round ? 'border-radius:50%;' : '')); }
  function pt(e) {
    return rot ? [e.clientY / scale - (innerHeight / scale - W) / 2, (innerWidth - e.clientX) / scale - (innerWidth / scale - H) / 2]
      : [(e.clientX - (innerWidth - W * scale) / 2) / scale, (e.clientY - (innerHeight - H * scale) / 2) / scale];
  }
  function drag(e, fn) {
    var last = pt(e);
    e.addEventListener('pointerdown', function (ev) {
      ev.preventDefault(); e.setPointerCapture(ev.pointerId); last = pt(ev); fn(last, [0, 0], true);
      e.onpointermove = function (m) { var p = pt(m); fn(p, [p[0] - last[0], p[1] - last[1]]); last = p; };
      e.onpointerup = e.onpointercancel = function () { e.onpointermove = null; };
    });
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function audio() {
    if (ac) return ac.resume();
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain();
    var input = ac.createGain(), n = input;
    [['bass', 'lowshelf', 200], ['mid', 'peaking', 1000], ['treble', 'highshelf', 3500], ['boost', 'lowshelf', 90]].forEach(function (b) {
      var f = ac.createBiquadFilter(); f.type = b[1]; f.frequency.value = b[2]; n.connect(f); n = f; eq[b[0]] = f;
    });
    var pan = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain();
    n.connect(pan); pan.connect(master);
    if (pan.pan) { var lfo = ac.createOscillator(); lfo.frequency.value = 0.18; fx.d3 = ac.createGain(); lfo.connect(fx.d3); fx.d3.connect(pan.pan); lfo.start(); }
    var dl = ac.createDelay(1), fb = ac.createGain(); fx.echo = ac.createGain(); dl.delayTime.value = 0.32; fb.gain.value = 0.42;
    n.connect(fx.echo); fx.echo.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(master);
    var cv = ac.createConvolver(), ir = ac.createBuffer(2, ac.sampleRate * 2, ac.sampleRate);
    for (var c = 0; c < 2; c++) for (var d = ir.getChannelData(c), i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    cv.buffer = ir; fx.reverb = ac.createGain(); n.connect(fx.reverb); fx.reverb.connect(cv); cv.connect(master);
    master.connect(ac.destination);
    decks.forEach(function (k) {
      k.gain = ac.createGain(); k.an = ac.createAnalyser(); k.an.fftSize = 256;
      ac.createMediaElementSource(k.a).connect(k.an); k.an.connect(k.gain); k.gain.connect(input);
    });
    apply();
  }
  function apply() {
    decks.forEach(function (k, i) {
      var r = k.sync * (1 + k.pitch / 100) * (1 + k.tempo / 100), keep = k.pitch === 0;
      k.a.preservesPitch = k.a.mozPreservesPitch = k.a.webkitPreservesPitch = keep;
      k.a.playbackRate = k.a.defaultPlaybackRate = clamp(r, 0.5, 2);
      if (k.gain) k.gain.gain.value = k.vol * Math.max(0, Math.cos((i ? 1 - v.x : v.x) * Math.PI / 2));
    });
    if (!ac) return;
    eq.bass.gain.value = v.bass; eq.mid.gain.value = v.mid; eq.treble.gain.value = v.treble;
    eq.boost.gain.value = on.boost ? 8 : 0;
    if (fx.d3) fx.d3.gain.value = on.d3 ? 0.9 : 0;
    fx.echo.gain.value = on.echo ? amt.echo : 0; fx.reverb.gain.value = on.reverb ? amt.reverb : 0;
    master.gain.value = muted ? 0 : v.vol;
  }
  /* rough tempo estimate from loudness jumps; good enough for SYNC, not exact */
  function analyse(k, buf) {
    var d = buf.getChannelData(0), step = Math.floor(buf.sampleRate / 100), env = [], i, j, s, peaks = [];
    for (i = 0; i + step < d.length; i += step) { for (s = 0, j = 0; j < step; j += 4) s += Math.abs(d[i + j]); env.push(s); }
    var on_ = env.map(function (x, n) { return Math.max(0, x - (env[n - 1] || 0)); }), best = 0, lag = 50;
    for (var L = 33; L <= 85; L++) { for (s = 0, i = L; i < on_.length; i++) s += on_[i] * on_[i - L]; if (s > best) { best = s; lag = L; } }
    k.bpm = 6000 / lag;
    var max = 1, per = env.length / 400;
    for (i = 0; i < 400; i++) { var m = 0; for (j = Math.floor(i * per); j < (i + 1) * per; j++) m = Math.max(m, env[j] || 0); peaks.push(m); max = Math.max(max, m); }
    k.peaks = peaks.map(function (p) { return p / max; });
  }
  function load(k, file) {
    audio();
    if (k.a.src) URL.revokeObjectURL(k.a.src);
    k.a.src = URL.createObjectURL(file); k.cue = 0; k.sync = 1; k.bpm = 0; k.peaks = null; k.wave.style.display = 'none';
    var n = file.name.replace(/\.[^.]+$/, ''), m = n.split(' - ');
    k.name = m.length > 1 ? m.slice(1).join(' - ') : n; k.by = m.length > 1 ? m[0] : 'Unknown'; info(k);
    tags(file, k);
    apply();
    var token = k.token = (k.token || 0) + 1, r = new FileReader();
    r.onload = function () { ac.decodeAudioData(r.result, function (b) { if (token === k.token) { analyse(k, b); k.wave.style.display = 'block'; info(k); } }, function () {}); };
    r.readAsArrayBuffer(file);
  }
  function info(k) {
    k.title.textContent = k.name;
    k.artist.textContent = 'Artist: ' + k.by + (k.bpm ? ' · ' + Math.round(k.bpm * k.a.playbackRate) + ' BPM' : '');
  }
  /* title and artist from MP3 ID3v2 tags, when the file has them */
  function tags(file, k) {
    var token = k.a.src, r = new FileReader();
    r.onload = function () {
      var b = new Uint8Array(r.result), i = 10;
      if (b[0] !== 73 || b[1] !== 68 || b[2] !== 51 || b[3] < 3 || k.a.src !== token) return;
      while (i + 10 < b.length && b[i]) {
        var id = String.fromCharCode(b[i], b[i + 1], b[i + 2], b[i + 3]), m = b[3] === 4 ? 128 : 256;
        var len = ((b[i + 4] * m + b[i + 5]) * m + b[i + 6]) * m + b[i + 7];
        if ((id === 'TIT2' || id === 'TPE1') && len > 1 && i + 10 + len <= b.length) {
          var enc = ['windows-1252', 'utf-16', 'utf-16be', 'utf-8'][b[i + 10]] || 'utf-8';
          var t = new TextDecoder(enc).decode(b.subarray(i + 11, i + 10 + len)).replace(/\0/g, '').trim();
          if (t) k[id === 'TIT2' ? 'name' : 'by'] = t;
        }
        i += 10 + len;
      }
      info(k);
    };
    r.readAsArrayBuffer(file.slice(0, 262144));
  }
  function play(k) {
    if (!k.a.src || k.a.error) return k.file.click();
    audio();
    if (k.a.paused) k.a.play().catch(function () { k.title.textContent = 'Cannot play this file'; }); else k.a.pause();
  }
  function deck(i) {
    var B = i === 1, o = B ? 1022 : 0, k = { a: new Audio(), cue: 0, sync: 1, pitch: 0, tempo: 0, vol: 1 };
    el('', o + 116, 292, 262, 50, 'background:#030b1a');
    k.title = el('', o + 122, 295, 250, 26, 'font-size:23px;font-weight:700;white-space:nowrap;overflow:hidden');
    k.artist = el('', o + 122, 322, 250, 20, 'font-size:17px;white-space:nowrap;overflow:hidden');
    k.time = el('', o + 378, 298, 186, 24, 'background:#030b1a;font-size:19px;text-align:right;white-space:nowrap');
    k.bar = el('hot', o + 116, 340, 456, 26, 'background:#030b1a');
    el('', 0, 10, 456, 7, 'background:#3a4658;border-radius:4px', k.bar);
    k.fill = el('', 0, 10, 0, 7, 'background:#18cfff;border-radius:4px', k.bar);
    k.title.textContent = 'Track ' + (B ? 'B' : 'A'); k.artist.textContent = 'Tap here to upload';
    k.file = D.createElement('input'); k.file.type = 'file'; k.file.accept = 'audio/*'; k.file.style.display = 'none'; root.appendChild(k.file);
    k.file.onchange = function () { if (k.file.files[0]) load(k, k.file.files[0]); k.file.value = ''; };
    el('hot', o + 30, 285, 345, 58).onclick = function () { k.file.click(); };
    var loop = el('hot', o + 580, 290, 44, 42);
    loop.onclick = function () { k.a.loop = !k.a.loop; loop.classList.toggle('lit', k.a.loop); };
    drag(k.bar, function (p) { if (k.a.duration) k.a.currentTime = clamp((p[0] - o - 116) / 456, 0, 1) * k.a.duration; });
    var side = B ? 1542 : 26;
    el('hot', side, B ? 416 : 416, 102, 60).onclick = function () {
      if (!k.a.paused) { k.a.pause(); k.a.currentTime = k.cue; } else k.cue = k.a.currentTime;
    };
    el('hot', side, 493, 104, 64).onclick = function () { play(k); };
    el('hot', side, 573, 102, 60).onclick = function () { k.a.pause(); k.a.currentTime = 0; };
    var sync = el('hot', side, 648, 104, 62);
    sync.onclick = function () {
      var other = decks[1 - i];
      if (k.sync !== 1) k.sync = 1;
      else if (k.bpm && other.bpm) { var r = other.bpm * other.sync / k.bpm; while (r > 1.4) r /= 2; while (r < 0.7) r *= 2; k.sync = r; }
      sync.classList.toggle('lit', k.sync !== 1); apply();
    };
    var cx = B ? 1327 : 361;
    k.disc = crop(cx - 140, 408, 280, 280, true); k.angle = 0;
    k.meter = el('', B ? 1036 : 600, 404, 42, 300, 'background:#030b1a');
    k.level = el('', 4, 0, 34, 300, 'bottom:0;top:auto;background:repeating-linear-gradient(to top,#18e0ff 0 8px,#030b1a 8px 14px)', k.meter);
    k.wave = el('canvas', B ? 846 : 26, 134, B ? 735 : 800, 100); k.wave.width = B ? 735 : 800; k.wave.height = 100;
    k.a.onerror = function () { k.title.textContent = 'Cannot play this file'; k.artist.textContent = 'Tap to choose another'; k.wave.style.display = 'none'; };
    k.tab = el('hot', B ? 1496 : 22, 242, 150, 36);
    k.tab.onclick = function () { sel = i; refresh(); };
    /* drag a level meter to set that deck's volume */
    k.mark = el('', 0, 0, 42, 5, 'background:#fff;border-radius:3px;box-shadow:0 0 6px #18cfff', k.meter);
    k.meter.style.cursor = 'ns-resize';
    drag(k.meter, function (p) { k.vol = clamp((704 - p[1]) / 300, 0, 1); refresh(); });
    painters.push(function () { k.mark.style.top = (1 - k.vol) * 295 + 'px'; k.tab.classList.toggle('lit', sel === i); });
    /* drag the record to scratch: one full turn moves 1.8 s */
    var plate = el('', cx - 140, 408, 280, 280, 'border-radius:50%;cursor:grab'), was = false, last = 0;
    function angle(p) { return Math.atan2(p[1] - 548, p[0] - cx) * 180 / Math.PI; }
    drag(plate, function (p, d, first) {
      if (first) { was = !k.a.paused; k.a.pause(); k.held = true; last = angle(p); return; }
      var turn = (angle(p) - last + 540) % 360 - 180; last = angle(p);
      k.angle += turn; k.disc.style.transform = 'rotate(' + k.angle + 'deg)';
      if (!k.a.duration) return;
      k.a.currentTime = clamp(k.a.currentTime + turn / 200, 0, k.a.duration);
      k.a.play().catch(function () {}); clearTimeout(k.quiet); k.quiet = setTimeout(function () { if (k.held) k.a.pause(); }, 90);
    });
    function release() { if (!k.held) return; k.held = false; clearTimeout(k.quiet); if (was) k.a.play().catch(function () {}); else k.a.pause(); }
    plate.addEventListener('pointerup', release); plate.addEventListener('pointercancel', release);
    decks[i] = k;
  }
  function knob(x, y, r, get, set, min, max) {
    var c = crop(x - r, y - r, r * 2, r * 2, true);
    c.style.cursor = 'ns-resize';
    drag(c, function (p, d) { set(clamp(get() - d[1] * (max - min) / 180, min, max)); refresh(); });
    return function () { c.style.transform = 'rotate(' + ((get() - (min + max) / 2) / (max - min) * 270) + 'deg)'; };
  }
  var painters = [];
  function refresh() { apply(); painters.forEach(function (f) { f(); }); decks.forEach(function (k) { if (k.name) info(k); }); }
  function eqColumn(name, x) {
    var get = function () { return v[name]; }, set = function (n) { v[name] = n; };
    painters.push(knob(x, 475, 31, get, set, -12, 12));
    var area = el('', x - 27, 524, 54, 186, 'background:#06101f;cursor:ns-resize');
    el('', 22, 6, 10, 174, 'background:#0b2340;border-radius:5px', area);
    var fill = el('', 23, 0, 8, 0, 'background:#18cfff;border-radius:4px;top:auto;bottom:6px', area);
    var cap = el('crop', 2, 0, 50, 40, 'background-position:-702px -559px;border-radius:7px', area);
    drag(area, function (p) { v[name] = clamp((617 - p[1]) / 140 * 24, -12, 12); refresh(); });
    painters.push(function () { var top = 73 - v[name] / 24 * 140; cap.style.top = top - 20 + 'px'; fill.style.height = 174 - top + 'px'; });
  }
  function slider(name, x0, y, boxX, minus) {
    var val = el('', boxX, 781, 108, 28, 'background:#030b1a;font-size:20px;font-weight:700;text-align:center;line-height:28px');
    var area = el('', x0 - 8, y - 20, 222, 40, 'background:#040d1c');
    el('', 8, 17, 206, 6, 'background:#3a4658;border-radius:3px', area);
    var fill = el('', 8, 17, 0, 6, 'background:#18cfff;border-radius:3px', area);
    var dot = el('', 0, 4, 32, 32, 'border-radius:50%;background:#0d3f78;border:3px solid #8fdcff;box-shadow:0 0 10px #18cfff', area);
    function set(n) { decks[sel][name] = clamp(Math.round(n * 2) / 2, -16, 16); refresh(); }
    drag(area, function (p) { set((p[0] - x0 - 103) / 206 * 32); });
    el('hot', minus, 779, 44, 34).onclick = function () { set(decks[sel][name] - 0.5); };
    el('hot', minus + 162, 779, 44, 34).onclick = function () { set(decks[sel][name] + 0.5); };
    painters.push(function () {
      var n = decks[sel][name], w = (n + 16) / 32 * 206; fill.style.width = w + 'px'; dot.style.left = w - 8 + 'px';
      val.textContent = (n > 0 ? '+' : '') + n.toFixed(n % 1 || name === 'pitch' ? 1 : 0) + '%';
    });
  }
  function time(s) { s = Math.floor(s || 0); return '00:' + ('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + s % 60).slice(-2); }
  function tick() {
    raf = requestAnimationFrame(tick);
    decks.forEach(function (k) {
      var a = k.a, part = a.duration ? a.currentTime / a.duration : 0, level = 0;
      k.time.innerHTML = '<b style="position:static;color:#27e1ff">' + time(a.currentTime) + '</b> / ' + time(a.duration);
      k.fill.style.width = part * 456 + 'px';
      if (!a.paused && !k.held) {
        k.angle = (k.angle + 3.3 * a.playbackRate) % 360; k.disc.style.transform = 'rotate(' + k.angle + 'deg)';
        if (k.an) { var d = new Uint8Array(k.an.frequencyBinCount); k.an.getByteFrequencyData(d); level = d.reduce(function (s, x) { return s + x; }, 0) / d.length / 150; }
      }
      k.level.style.height = Math.round(clamp(level, 0, 1) * 21) * 14 + 'px';
      if (k.peaks) {
        var g = k.wave.getContext('2d'), w = k.wave.width; g.clearRect(0, 0, w, 100);
        k.peaks.forEach(function (p, i) { g.fillStyle = i / 400 < part ? '#c8f6ff' : '#12aaff'; g.fillRect(i * w / 400, 50 - p * 48, w / 400 - 0.5, p * 96 + 1); });
      }
    });
  }
  function fit() {
    /* only touch screens get turned sideways; a narrow computer window stays upright */
    rot = innerHeight > innerWidth && matchMedia('(pointer: coarse)').matches;
    var vw = rot ? innerHeight : innerWidth, vh = rot ? innerWidth : innerHeight;
    scale = Math.min(vw / W, vh / H);
    var x = (vw - W * scale) / 2, y = (vh - H * scale) / 2;
    root.firstChild.style.transform = rot ? 'translate(' + (innerWidth - y) + 'px,' + x + 'px) rotate(90deg) scale(' + scale + ')' : 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
  }
  function build() {
    var st = D.createElement('style'); st.textContent = css; D.head.appendChild(st);
    root = D.createElement('div'); root.id = 'azdj'; root.setAttribute('translate', 'no'); root.setAttribute('contenteditable', 'false');
    root.innerHTML = '<div class="s"></div>';
    D.body.appendChild(root);
    deck(0); deck(1);
    eqColumn('bass', 727); eqColumn('mid', 836); eqColumn('treble', 946);
    slider('pitch', 347, 841, 396, 347); slider('tempo', 1114, 840, 1161, 1114);
    var area = el('', 668, 776, 336, 74, 'background:#030b1a;cursor:ew-resize');
    el('', 8, 4, 320, 62, 'background:repeating-linear-gradient(90deg,#18cfff 0 3px,transparent 3px 32px);opacity:.6;-webkit-mask-image:linear-gradient(#000 0 14px,transparent 14px 48px,#000 48px)', area);
    el('', 6, 31, 324, 7, 'background:#18cfff;border-radius:4px', area);
    var cap = el('crop', 0, 0, 36, 70, 'background-position:-818px -776px;border-radius:8px', area);
    drag(area, function (p) { v.x = clamp((p[0] - 690) / 292, 0, 1); refresh(); });
    painters.push(function () { cap.style.left = 4 + v.x * 292 + 'px'; });
    painters.push(knob(1601, 815, 34, function () { return v.vol; }, function (n) { v.vol = n; }, 0, 1));
    var mute = el('hot', 1362, 792, 50, 46);
    mute.onclick = function () { muted = !muted; mute.classList.toggle('dim', muted); apply(); };
    [['d3', 31, 776, 'lit'], ['boost', 160, 776, 'dim'], ['echo', 31, 821, 'lit'], ['reverb', 160, 821, 'lit']].forEach(function (f) {
      var b = el('hot', f[1], f[2], f[1] > 100 ? 127 : 112, 36);
      var moved = 0;
      b.onclick = function () { if (moved > 8) return; on[f[0]] = !on[f[0]]; b.classList.toggle(f[3], f[3] === 'dim' ? !on[f[0]] : on[f[0]]); audio(); apply(); };
      if (amt[f[0]] !== undefined) {
        b.title = 'Drag up or down to set strength';
        drag(b, function (p, d, first) { if (first) { moved = 0; return; } moved += Math.abs(d[1]); amt[f[0]] = clamp(amt[f[0]] - d[1] / 150, 0.05, 1); apply(); });
      }
    });
    el('hot', 1612, 4, 54, 44, 'font-size:30px;text-align:center;line-height:44px').textContent = '✕';
    root.firstChild.lastChild.onclick = close;
    root.addEventListener('dragover', function (e) { e.preventDefault(); });
    root.addEventListener('drop', function (e) {
      e.preventDefault();
      var f = e.dataTransfer.files[0];
      if (f) load(decks[pt(e)[0] < W / 2 ? 0 : 1], f);
    });
    addEventListener('keydown', function (e) {
      if (root.style.display === 'none' || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault(); v.x = clamp(v.x + (e.key === 'ArrowLeft' ? -0.05 : 0.05), 0, 1); refresh();
    });
    addEventListener('resize', function () { if (root.style.display !== 'none') fit(); });
    refresh();
  }
  function open() { if (!root) build(); root.style.display = 'block'; fit(); cancelAnimationFrame(raf); tick(); landscape(); }
  /* on phones that allow it (mostly Android), go full screen and turn the screen to landscape */
  function landscape() {
    if (!matchMedia('(pointer: coarse)').matches || !root.requestFullscreen) return;
    root.requestFullscreen().then(function () { return screen.orientation.lock('landscape'); }).catch(function () {});
  }
  function close() {
    try { screen.orientation.unlock(); } catch (e) {}
    if (D.fullscreenElement === root) D.exitFullscreen().catch(function () {});
    root.style.display = 'none'; cancelAnimationFrame(raf); decks.forEach(function (k) { k.a.pause(); }); }
  window.azDjMixer = open;
  var st2 = D.createElement('style');
  st2.textContent = '#azdj-open{display:block;width:100%;margin:10px 0 0;padding:12px;border-radius:14px;border:1.5px solid #18cfff;background:#061a36;color:#fff;font:800 15px sans-serif;cursor:pointer}';
  D.head.appendChild(st2);
  new MutationObserver(function () {
    var bar = D.querySelector('#am-root .azm-bar1');
    if (!bar || D.getElementById('azdj-open')) return;
    var b = D.createElement('button'); b.type = 'button'; b.id = 'azdj-open'; b.textContent = '🎛 NAHI DJ Mixer'; b.onclick = open;
    bar.after(b);
  }).observe(D.documentElement, { childList: true, subtree: true });
})();
