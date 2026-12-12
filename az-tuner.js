/* Azmari tuner v5: Guitar, Bass, Krar C4-C5, Begena C1-C3. Replaces the old Tuner page content. */
(function () {
  var NAMES = ["C", "C\u266F", "D", "D\u266F", "E", "F", "F\u266F", "G", "G\u266F", "A", "A\u266F", "B"];
  var SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(n) { var m = /^([A-G])(#?)(-?\d)$/.exec(n); return SEMI[m[1]] + (m[2] ? 1 : 0) + (parseInt(m[3], 10) + 1) * 12; }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function S(list) { return list.map(function (n) { var m = midi(n); return { n: n.replace("#", "\u266F"), m: m, f: hz(m) }; }); }

  var MODES = [
    { id: "gtr", name: "Guitar", kind: "strings", tone: "guitar", strings: S(["E2", "A2", "D3", "G3", "B3", "E4"]) },
    { id: "b4", name: "Bass 4", kind: "strings", tone: "bass", strings: S(["E1", "A1", "D2", "G2"]) },
    { id: "b5", name: "Bass 5", kind: "strings", tone: "bass", strings: S(["B0", "E1", "A1", "D2", "G2"]) },
    { id: "b7", name: "Bass 7", kind: "strings", tone: "bass", strings: S(["B0", "E1", "A1", "D2", "G2", "C3", "F3"]) },
    { id: "kr", name: "Krar C4\u2013C5", kind: "strings", tone: "krar", strings: S(["C4", "C#4", "D4", "D#4", "E4", "F4", "F#4", "G4", "G#4", "A4", "A#4", "B4", "C5"]) },
    { id: "bg", name: "Begena C1\u2013C3", kind: "strings", tone: "begena", strings: S(["C1","C#1","D1","D#1","E1","F1","F#1","G1","G#1","A1","A#1","B1","C2","C#2","D2","D#2","E2","F2","F#2","G2","G#2","A2","A#2","B2","C3"]) }
  ];

  /*DETECT*/
  function detect(buf, sr) {
    var rms = 0, i, n = buf.length;
    for (i = 0; i < n; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / n);
    if (rms < 0.0008) return 0;
    var D = 2, m = Math.floor(n / D), x = new Float32Array(m);
    for (i = 0; i < m; i++) x[i] = (buf[i * D] + buf[i * D + 1]) / 2;
    var fs = sr / D, tauMax = Math.floor(fs / 24), tauMin = Math.floor(fs / 900);
    var W = Math.min(2048, m - tauMax - 2);
    if (W < 600) return 0;
    var cm = new Float32Array(tauMax + 2), run = 0, tau, j, s, v;
    cm[0] = 1;
    for (tau = 1; tau <= tauMax; tau++) {
      s = 0;
      for (j = 0; j < W; j++) { v = x[j] - x[j + tau]; s += v * v; }
      run += s;
      cm[tau] = run > 0 ? s * tau / run : 1;
    }
    var t = -1;
    for (tau = tauMin; tau < tauMax; tau++) {
      if (cm[tau] < 0.12) {
        while (tau + 1 < tauMax && cm[tau + 1] < cm[tau]) tau++;
        t = tau; break;
      }
    }
    if (t < 2) return 0;
    var a = cm[t - 1], b = cm[t], c = cm[t + 1], den = a - 2 * b + c;
    var shift = den !== 0 ? 0.5 * (a - c) / den : 0;
    if (shift > 1 || shift < -1) shift = 0;
    return fs / (t + shift);
  }
  /*END*/

  /* map a heard frequency to a target */
  function resolve(f, mode, key, lock) {
    var m = 12 * Math.log(f / 440) / Math.LN2 + 69, r;
    if (mode.kind === "strings") {
      var idx = lock, best = 1e9, k;
      if (idx < 0) for (k = 0; k < mode.strings.length; k++) {
        var d = Math.abs(Math.log(f / mode.strings[k].f));
        if (d < best) { best = d; idx = k; }
      }
      var s = mode.strings[idx];
      return { idx: idx, name: s.n.replace(/\d+$/, ""), oct: s.n.replace(/^\D+/, ""), tf: s.f, cents: 1200 * Math.log(f / s.f) / Math.LN2 };
    }
    var cand = Math.round(m), bn = cand, bd = 1e9;
    for (r = cand - 7; r <= cand + 7; r++) {
      if (mode.kind === "scale" && mode.scale.indexOf((((r - key) % 12) + 12) % 12) < 0) continue;
      var dd = Math.abs(m - r);
      if (dd < bd) { bd = dd; bn = r; }
    }
    return { idx: -1, name: NAMES[((bn % 12) + 12) % 12], oct: String(Math.floor(bn / 12) - 1), tf: hz(bn), cents: 1200 * Math.log(f / hz(bn)) / Math.LN2 };
  }

  if (typeof document === "undefined") { if (typeof module !== "undefined") module.exports = { detect: detect, resolve: resolve, MODES: MODES }; return; }

  var OK = 5, LEAVE = 8;
  var css =
    ".azt{--c:#8fa6c4;color:#e0efff;margin:6px 0 24px;border-radius:22px;padding:14px 14px 18px;border:1px solid rgba(25,217,255,.28);" +
    "background:radial-gradient(120% 70% at 50% 0%,rgba(10,63,184,.55) 0%,rgba(7,18,61,.92) 55%,rgba(3,10,34,.96) 100%);box-shadow:0 10px 40px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.06);transition:box-shadow .2s}" +
    ".azt.ok{--c:#22e07a;box-shadow:0 0 0 1px rgba(34,224,122,.55),0 0 34px rgba(34,224,122,.28),0 10px 40px rgba(0,0,0,.45)}.azt.near{--c:#ffb020}.azt.far{--c:#ff4d5e}" +
    ".azt-seg{display:flex;gap:6px;overflow-x:auto;padding:2px 0 10px;scrollbar-width:none}.azt-seg::-webkit-scrollbar{display:none}" +
    ".azt-seg button{flex:none;padding:9px 14px;border-radius:99px;border:1px solid rgba(25,217,255,.35);background:rgba(2,18,38,.55);color:#cfeaff;font-weight:700;font-size:13px;cursor:pointer}" +
    ".azt-seg button.on{background:linear-gradient(135deg,#19d9ff,#0a7bd8);color:#02101f;border-color:transparent;box-shadow:0 0 14px rgba(25,217,255,.45)}" +
    ".azt-dial{width:min(100%,400px);margin:2px auto 0}.azt-dial svg{display:block;width:100%;height:auto;overflow:visible}" +
    ".azt-nd{transition:transform .08s linear}" +
    ".azt-note{text-align:center;font-size:84px;font-weight:900;line-height:1;color:var(--c);text-shadow:0 0 22px var(--c);min-height:84px;transition:color .15s}" +
    ".azt-note sub{font-size:.3em;opacity:.8;margin-left:2px}" +
    ".azt-hz{text-align:center;font-size:15px;opacity:.85;min-height:20px;font-variant-numeric:tabular-nums}" +
    ".azt-c{text-align:center;font-size:22px;font-weight:800;color:var(--c);min-height:30px;transition:color .15s;font-variant-numeric:tabular-nums}" +
    ".azt-m{text-align:center;font-size:14px;opacity:.9;min-height:20px;margin-bottom:10px}" +
    ".azt-str{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:6px 0 12px}" +
    ".azt-str button{min-width:58px;padding:9px 8px 7px;border-radius:14px;border:1px solid rgba(25,217,255,.35);background:rgba(2,18,38,.55);color:#e0efff;cursor:pointer;font-weight:800;font-size:17px;line-height:1.1}" +
    ".azt-str button small{display:block;font-size:10px;font-weight:600;opacity:.65;margin-top:2px}" +
    ".azt-str button.cur{border-color:#19d9ff;box-shadow:0 0 12px rgba(25,217,255,.5)}.azt-str button.lock{outline:2px solid #19d9ff}" +
    ".azt-str button.done{border-color:#22e07a;background:rgba(34,224,122,.16);color:#7dffb4}" +
    ".azt-keys{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:4px 0 6px}" +
    ".azt-keys button{padding:7px 10px;border-radius:10px;border:1px solid rgba(25,217,255,.3);background:rgba(2,18,38,.55);color:#cfeaff;font-weight:700;font-size:13px;cursor:pointer}" +
    ".azt-keys button.on{background:#19d9ff;color:#02101f}" +
    ".azt-hint{text-align:center;font-size:12px;opacity:.7;margin:2px 0 8px}" +
    ".azt-go{display:block;width:100%;padding:15px;border-radius:14px;border:0;background:linear-gradient(135deg,#19d9ff,#0a7bd8);color:#02101f;font-weight:900;font-size:16px;cursor:pointer;box-shadow:0 0 18px rgba(25,217,255,.35)}" +
    ".azt-go.stop{background:rgba(255,77,94,.18);color:#ffb3bb;border:1px solid rgba(255,77,94,.6);box-shadow:none}" +
    ".azt-ref{display:block;width:100%;margin-top:8px;padding:12px;border-radius:14px;border:1px solid rgba(25,217,255,.5);background:rgba(2,18,38,.55);color:#fff;font-weight:800;font-size:14px;cursor:pointer}" +
    ".azt-tip{text-align:center;font-size:12px;opacity:.6;margin-top:10px}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function E(n, a) { var e = document.createElementNS("http://www.w3.org/2000/svg", n); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function pt(c, r) { var g = (c / 50) * (Math.PI / 2); return [150 + r * Math.sin(g), 150 - r * Math.cos(g)]; }
  function arc(c1, c2, r) { var p = pt(c1, r), q = pt(c2, r); return "M" + p[0].toFixed(2) + " " + p[1].toFixed(2) + " A" + r + " " + r + " 0 0 1 " + q[0].toFixed(2) + " " + q[1].toFixed(2); }
  function dial() {
    var s = E("svg", { viewBox: "0 0 300 172", "aria-hidden": "true" });
    s.appendChild(E("path", { d: arc(-50, 50, 120), fill: "none", stroke: "rgba(143,166,196,.35)", "stroke-width": "10", "stroke-linecap": "round" }));
    s.appendChild(E("path", { d: arc(-OK, OK, 120), fill: "none", stroke: "#22e07a", "stroke-width": "10", opacity: ".9" }));
    for (var c = -50; c <= 50; c += 10) {
      var big = c === 0 || Math.abs(c) === 50, a = pt(c, 103), b = pt(c, big ? 92 : 97);
      s.appendChild(E("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "#9ae8ff", "stroke-width": big ? "2.5" : "1.5", opacity: big ? ".9" : ".5" }));
    }
    var fl = E("text", { x: "22", y: "168", fill: "#9ae8ff", "font-size": "20", "text-anchor": "middle" }); fl.textContent = "\u266D";
    var sh = E("text", { x: "278", y: "168", fill: "#9ae8ff", "font-size": "20", "text-anchor": "middle" }); sh.textContent = "\u266F";
    s.appendChild(fl); s.appendChild(sh);
    var g = E("g", { "class": "azt-nd", transform: "rotate(0 150 150)" });
    g.appendChild(E("line", { x1: "150", y1: "150", x2: "150", y2: "52", stroke: "var(--c)", "stroke-width": "4", "stroke-linecap": "round" }));
    s.appendChild(g);
    s.appendChild(E("circle", { cx: "150", cy: "150", r: "9", fill: "var(--c)" }));
    return s;
  }
  function median(a) { var s = a.slice().sort(function (x, y) { return x - y; }); return s[Math.floor(s.length / 2)]; }

  var shared = { ac: null };
  function ctx() {
    if (!shared.ac) { var C = window.AudioContext || window.webkitAudioContext; if (C) shared.ac = new C(); }
    if (shared.ac && shared.ac.state === "suspended") shared.ac.resume();
    return shared.ac;
  }
  function partial(ac, out, f, amp, t0, len, type, det) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type || "sine"; o.frequency.value = f; if (det) o.detune.value = det;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(amp, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0003, t0 + len);
    o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + len + 0.05);
  }
  function tone(kind, f) {
    var ac = ctx(); if (!ac) return 0;
    var t0 = ac.currentTime + 0.02, out = ac.createGain(), lp = ac.createBiquadFilter(), i, len;
    out.gain.value = 0.34; lp.type = "lowpass"; lp.connect(out); out.connect(ac.destination);
    if (kind === "guitar") {
      len = 2.2; lp.frequency.value = 5200;
      for (i = 1; i <= 7; i++) partial(ac, lp, f * i, 0.9 / Math.pow(i, 1.15), t0, len / Math.pow(i, 0.55), "sine");
    } else if (kind === "bass") {
      len = 3.2; lp.frequency.value = 1800;
      var low = f < 90, amps = low ? [0.7, 1, 0.8, 0.5, 0.3, 0.18] : [1, 0.55, 0.3, 0.16, 0.08, 0.04];
      for (i = 1; i <= 6; i++) partial(ac, lp, f * i, amps[i - 1] * 0.8, t0, len / Math.pow(i, 0.35), "sine");
    } else if (kind === "begena") {
      len = 3.6; lp.frequency.value = 2200;
      var am = f < 90 ? [0.55, 1, 0.9, 0.65, 0.45, 0.3, 0.2, 0.12] : [1, 0.7, 0.5, 0.35, 0.22, 0.14, 0.08, 0.05];
      for (i = 1; i <= 8; i++) partial(ac, lp, f * i, am[i - 1] * 0.7, t0, len / Math.pow(i, 0.3), "sine");
      partial(ac, lp, f * 3, 0.12, t0, 0.9, "sawtooth", 0);
    } else {
      len = 1.5; lp.frequency.setValueAtTime(3600, t0); lp.frequency.exponentialRampToValueAtTime(900, t0 + 0.5);
      partial(ac, lp, f, 0.9, t0, len, "sawtooth", 0);
      partial(ac, lp, f * 2, 0.2, t0, 0.35, "square");
      partial(ac, lp, f * 3, 0.12, t0, 0.2, "triangle");
    }
    return len;
  }

  function make(root) {
    var mi = 0, key = 0, lock = -1, tuned = {}, listening = false, stream = null, an = null, buf = null, src = null, raf = 0;
    var hist = [], lastT = 0, lastGood = 0, shown = 0, target = 0, active = false, isOk = false, okSince = 0, cur = null, silentUntil = 0, cache = {};
    var $ = function (s) { return root.querySelector(s); };

    root.innerHTML =
      '<div class="azt-seg" data-azt-r="seg"></div><div class="azt-dial"></div>' +
      '<div class="azt-note" data-azt-r="n">\u2013</div><div class="azt-hz" data-azt-r="h"></div><div class="azt-c" data-azt-r="c"></div><div class="azt-m" data-azt-r="m"></div>' +
      '<div data-azt-r="keys"></div><div class="azt-str" data-azt-r="str"></div><div class="azt-hint" data-azt-r="hint"></div>' +
      '<button type="button" class="azt-go" data-azt-r="go">\uD83C\uDFA4 Start listening</button>' +
      '<button type="button" class="azt-ref" data-azt-r="ref" style="display:none">\uD83D\uDD0A Hear this note</button>' +
      '<div class="azt-tip">Hold the phone close to the instrument. Play one string at a time. \u00B7 v5 \u00B7 A4 = 440 Hz</div>';
    $(".azt-dial").appendChild(dial());

    function put(r, html, k) { var e = $('[data-azt-r="' + r + '"]'); if (!e) return; var kk = r + "|" + (k === undefined ? html : k); if (cache[r] === kk) return; cache[r] = kk; e.innerHTML = html; }
    function drawSeg() {
      var h = ""; MODES.forEach(function (m, i) { h += '<button type="button" data-azt-i="' + i + '" class="' + (i === mi ? "on" : "") + '">' + m.name + "</button>"; });
      $('[data-azt-r="seg"]').innerHTML = h;
    }
    function drawBody() {
      var m = MODES[mi], h = "", i;
      cache = {};
      if (m.kind === "strings") {
        m.strings.forEach(function (s, k) { h += '<button type="button" data-azt-s="' + k + '" class="' + (tuned[mi + ":" + k] ? "done" : "") + (lock === k ? " lock" : "") + '">' + s.n.replace(/\d+$/, "") + "<small>" + s.n.replace(/^\D+/, "") + " \u00B7 " + s.f.toFixed(1) + "</small></button>"; });
      }
      $('[data-azt-r="str"]').innerHTML = h;
      var kh = "";
      if (m.kind === "scale") {
        kh = '<div class="azt-hint">Choose the key (root note) of your krar</div><div class="azt-keys">';
        NAMES.forEach(function (n, k) { kh += '<button type="button" data-azt-k="' + k + '" class="' + (k === key ? "on" : "") + '">' + n + "</button>"; });
        kh += "</div>";
      }
      $('[data-azt-r="keys"]').innerHTML = kh;
      var hint = m.kind === "strings" ? "Tap a string to hear it and lock it. Tap again to go back to auto." :
        m.kind === "scale" ? "Notes in this key: " + m.scale.map(function (d) { return NAMES[(key + d) % 12]; }).join("  ") : "Tunes to the nearest note. No key needed.";
      $('[data-azt-r="hint"]').textContent = hint;
      $('[data-azt-r="ref"]').style.display = (m.kind === "strings") ? "none" : "block";
    }
    function idle() { put("n", "\u2013"); put("h", listening ? "Listening\u2026" : "Tap Start listening"); put("c", ""); put("m", listening ? "Play one string" : ""); }

    function stop() {
      listening = false; cancelAnimationFrame(raf); raf = 0;
      try { if (src) src.disconnect(); } catch (e) {}
      try { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      stream = an = buf = src = null; hist = []; active = false; isOk = false; shown = target = 0; cur = null;
      root.className = "azt"; var g = $(".azt-nd"); if (g) g.setAttribute("transform", "rotate(0 150 150)");
      var b = $('[data-azt-r="go"]'); if (b) { b.className = "azt-go"; b.textContent = "\uD83C\uDFA4 Start listening"; }
      if (root.isConnected) idle();
    }
    function start() {
      if (listening) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.isSecureContext) { put("m", "The microphone is not available on this page."); return; }
      var ac = ctx(); if (!ac) { put("m", "Audio is not supported in this browser."); return; }
      put("m", "Allow the microphone\u2026");
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (s) {
        if (!root.isConnected) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
        stream = s; ac.resume();
        src = ac.createMediaStreamSource(s);
        an = ac.createAnalyser(); an.fftSize = 8192; an.smoothingTimeConstant = 0;
        var AZ_GAIN = 4; try { var gn = ac.createGain(); gn.gain.value = AZ_GAIN; src.connect(gn); gn.connect(an); } catch (eg) { src.connect(an); } buf = new Float32Array(an.fftSize);
        listening = true; lastGood = 0;
        var b = $('[data-azt-r="go"]'); b.className = "azt-go stop"; b.textContent = "\u25A0 Stop";
        idle(); raf = requestAnimationFrame(frame);
      }).catch(function () { put("m", "Microphone blocked. Allow it in your browser settings, then try again."); });
    }
    function frame(ts) {
      if (!root.isConnected) { stop(); return; }
      raf = requestAnimationFrame(frame);
      var m = MODES[mi], now = performance.now();
      if (an && ts - lastT >= 70 && now > silentUntil) {
        lastT = ts;
        an.getFloatTimeDomainData(buf);
        var f = detect(buf, shared.ac.sampleRate);
        if (f > 0) { hist.push(f); if (hist.length > 5) hist.shift(); lastGood = ts; }
        else if (ts - lastGood > 700) hist = [];
        if (hist.length >= 3) {
          var md = median(hist), agree = hist.filter(function (v) { return Math.abs(v / md - 1) < 0.03; }).length;
          if (agree >= 3) { cur = resolve(md, m, key, lock); cur.f = md; target = Math.max(-60, Math.min(60, cur.cents)); active = true; cur.t = ts; }
        }
        if (active && cur && ts - cur.t > 900) { active = false; target = 0; }
      }
      shown += (target - shown) * 0.25;
      var g = $(".azt-nd"); if (g) g.setAttribute("transform", "rotate(" + (Math.max(-50, Math.min(50, shown)) / 50 * 90).toFixed(2) + " 150 150)");
      var ab = Math.abs(shown);
      isOk = active ? (isOk ? ab <= LEAVE : ab <= OK) : false;
      root.className = "azt" + (!active ? "" : isOk ? " ok" : ab <= 15 ? " near" : " far");
      if (active && cur) {
        put("n", cur.name + "<sub>" + cur.oct + "</sub>");
        put("h", cur.f.toFixed(2) + " Hz \u2192 " + cur.tf.toFixed(2) + " Hz");
        var cs = Math.round(shown);
        put("c", isOk ? "\u2713 In tune" : (cs > 0 ? "+" : "") + cs + " cents", isOk ? "ok" : cs);
        put("m", isOk ? "Perfect. Hold it there." : shown < 0 ? "Too low \u00B7 tighten the string" : "Too high \u00B7 loosen the string");
        if (m.kind === "strings") {
          var bs = root.querySelectorAll(".azt-str button");
          for (var i = 0; i < bs.length; i++) bs[i].classList.toggle("cur", i === cur.idx);
          if (isOk) { if (!okSince) okSince = ts; else if (ts - okSince > 500 && !tuned[mi + ":" + cur.idx]) { tuned[mi + ":" + cur.idx] = true; if (bs[cur.idx]) bs[cur.idx].classList.add("done"); } }
          else okSince = 0;
        }
      } else { okSince = 0; idle(); var b2 = root.querySelectorAll(".azt-str button.cur"); for (var j = 0; j < b2.length; j++) b2[j].classList.remove("cur"); }
    }
    function play(kind, f) { var len = tone(kind, f); silentUntil = performance.now() + len * 700; hist = []; active = false; target = 0; }

    root.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button"); if (!b || !root.contains(b)) return; e.stopPropagation();
      var m = MODES[mi];
      if (b.hasAttribute("data-azt-i")) { mi = parseInt(b.getAttribute("data-azt-i"), 10); lock = -1; hist = []; active = false; target = 0; drawSeg(); drawBody(); idle(); return; }
      if (b.hasAttribute("data-azt-k")) { key = parseInt(b.getAttribute("data-azt-k"), 10); hist = []; drawBody(); return; }
      if (b.hasAttribute("data-azt-s")) { var k = parseInt(b.getAttribute("data-azt-s"), 10); lock = lock === k ? -1 : k; drawBody(); if (lock >= 0) play(m.tone, m.strings[lock].f); return; }
      if (b.getAttribute("data-azt-r") === "go") { listening ? stop() : start(); return; }
      if (b.getAttribute("data-azt-r") === "ref") { if (cur && cur.tf) play(m.tone, cur.tf); else put("m", "Play a note first, then tap Hear this note."); }
    });
    drawSeg(); drawBody(); idle();
  }

  var q = 0;
  function hideOthers(p, h, root) {
    for (var c = p.firstElementChild; c; c = c.nextElementSibling) {
      if (c === h || c === root || c.classList.contains("azn-bar") || c.getAttribute("data-azt-h")) continue;
      c.setAttribute("data-azt-h", "1"); c.style.setProperty("display", "none", "important");
    }
  }
  function inject() {
    q = 0;
    if (!document.querySelector(".azt")) { var hid = document.querySelectorAll("[data-azt-h]"); for (var z = 0; z < hid.length; z++) { hid[z].removeAttribute("data-azt-h"); hid[z].style.removeProperty("display"); } }
    var old = document.querySelectorAll(".azt-host");
    for (var o = 0; o < old.length; o++) old[o].classList.remove("azt-host");
    var hs = document.querySelectorAll("h2");
    for (var i = 0; i < hs.length; i++) {
      var h = hs[i];
      var isT = /^tuner$/i.test(h.textContent.trim()); if (!isT) { var vv = ""; try { if (typeof view === "string") vv = view; } catch (e) {} if (!(vv === "tuner" && i === 0)) continue; }
      var p = h.parentNode; if (!p) continue;
      var root = null;
      for (var c = p.firstElementChild; c; c = c.nextElementSibling) if (c.classList.contains("azt")) { root = c; break; }
      if (root) { hideOthers(p, h, root); continue; }
      root = document.createElement("div"); root.className = "azt";
      p.insertBefore(root, h.nextSibling);
      hideOthers(p, h, root);
      make(root);
    }
  }
  new MutationObserver(function () { if (!q) q = requestAnimationFrame(inject); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("load", inject);
})();
