/* Begena free tuner: no key to pick, hears any string from about 24 Hz up, green when in tune */
(function () {
  var NAMES = ["C", "C\u266F", "D", "D\u266F", "E", "F", "F\u266F", "G", "G\u266F", "A", "A\u266F", "B"];

  /*DETECT*/
  function detect(buf, sr) {
    var rms = 0, i, n = buf.length;
    for (i = 0; i < n; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / n);
    if (rms < 0.008) return 0;
    var D = 2, m = Math.floor(n / D), x = new Float32Array(m);
    for (i = 0; i < m; i++) x[i] = (buf[i * D] + buf[i * D + 1]) / 2;
    var fs = sr / D, tauMax = Math.floor(fs / 24), tauMin = Math.floor(fs / 700);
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

  if (typeof document === "undefined") return;

  var OK = 5, LEAVE = 8;
  var css =
    ".azbg-open{display:block;width:100%;margin:8px 0 12px;padding:13px 14px;border-radius:14px;border:1px solid rgba(25,217,255,.6);background:linear-gradient(135deg,#0a3fb8,#07123d);color:#fff;font-weight:800;font-size:15px;cursor:pointer;box-shadow:0 0 16px rgba(25,217,255,.25)}" +
    ".azbg{--c:#8fa6c4;position:fixed;inset:0;z-index:2147482000;display:flex;flex-direction:column;align-items:center;gap:6px;overflow:auto;color:#e0efff;" +
    "padding:calc(16px + env(safe-area-inset-top,0px)) 16px calc(18px + env(safe-area-inset-bottom,0px));" +
    "background:radial-gradient(90% 55% at 50% 0%,#0a3fb8 0%,#07123d 62%,#030a22 100%)}" +
    ".azbg.ok{--c:#22e07a}.azbg.near{--c:#ffb020}.azbg.far{--c:#ff4d5e}" +
    ".azbg-x{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));right:14px;width:40px;height:40px;border-radius:50%;border:1px solid rgba(25,217,255,.5);background:rgba(2,18,38,.6);color:#fff;font-size:18px;cursor:pointer}" +
    ".azbg-t{margin-top:6px;font-weight:900;letter-spacing:.18em;font-size:13px;color:#7fe9ff}" +
    ".azbg-s{font-size:13px;opacity:.8;margin-bottom:2px}" +
    ".azbg-dial{width:min(92vw,420px)}" +
    ".azbg-dial svg{display:block;width:100%;height:auto;overflow:visible}" +
    ".azbg-note{font-size:88px;font-weight:900;line-height:1;color:var(--c);text-shadow:0 0 22px var(--c);transition:color .15s,text-shadow .15s;min-height:88px}" +
    ".azbg-note sub{font-size:.32em;opacity:.8;margin-left:2px}" +
    ".azbg-hz{font-size:16px;opacity:.85;min-height:20px}" +
    ".azbg-c{font-size:22px;font-weight:800;color:var(--c);min-height:28px;transition:color .15s}" +
    ".azbg-msg{font-size:14px;opacity:.9;min-height:20px;text-align:center}" +
    ".azbg-row{display:flex;gap:10px;margin-top:6px}" +
    ".azbg-b{padding:12px 18px;border-radius:99px;border:1px solid rgba(25,217,255,.6);background:rgba(2,18,38,.6);color:#fff;font-weight:800;font-size:14px;cursor:pointer}" +
    ".azbg-tip{max-width:420px;text-align:center;font-size:12px;opacity:.65;margin-top:8px}" +
    ".azbg.ok .azbg-dial{filter:drop-shadow(0 0 14px rgba(34,224,122,.55))}";
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  var ov = null, ac = null, stream = null, an = null, buf = null, raf = 0;
  var hist = [], lastT = 0, lastGood = 0, shown = 0, target = 0, active = false, isOk = false;
  var cur = { f: 0, r: 0 }, cache = {};

  function svgEl(n, a) {
    var e = document.createElementNS("http://www.w3.org/2000/svg", n);
    for (var k in a) e.setAttribute(k, a[k]);
    return e;
  }
  function pt(c, r) {
    var ang = (c / 50) * (Math.PI / 2);
    return [150 + r * Math.sin(ang), 150 - r * Math.cos(ang)];
  }
  function arc(c1, c2, r) {
    var p = pt(c1, r), q = pt(c2, r);
    return "M" + p[0].toFixed(2) + " " + p[1].toFixed(2) + " A" + r + " " + r + " 0 0 1 " + q[0].toFixed(2) + " " + q[1].toFixed(2);
  }
  function buildDial() {
    var s = svgEl("svg", { viewBox: "0 0 300 178", "aria-hidden": "true" });
    s.appendChild(svgEl("path", { d: arc(-50, 50, 120), fill: "none", stroke: "rgba(143,166,196,.35)", "stroke-width": "10", "stroke-linecap": "round" }));
    s.appendChild(svgEl("path", { d: arc(-OK, OK, 120), fill: "none", stroke: "#22e07a", "stroke-width": "10", opacity: ".9" }));
    for (var c = -50; c <= 50; c += 10) {
      var big = c === 0 || Math.abs(c) === 50, a = pt(c, 103), b = pt(c, big ? 92 : 97);
      s.appendChild(svgEl("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "#9ae8ff", "stroke-width": big ? "2.5" : "1.5", opacity: big ? ".9" : ".55" }));
    }
    var fl = svgEl("text", { x: "22", y: "172", fill: "#9ae8ff", "font-size": "20", "text-anchor": "middle" }); fl.textContent = "\u266D";
    var sh = svgEl("text", { x: "278", y: "172", fill: "#9ae8ff", "font-size": "20", "text-anchor": "middle" }); sh.textContent = "\u266F";
    s.appendChild(fl); s.appendChild(sh);
    var g = svgEl("g", { id: "azbgNd", transform: "rotate(0 150 150)" });
    g.appendChild(svgEl("line", { x1: "150", y1: "150", x2: "150", y2: "50", stroke: "var(--c)", "stroke-width": "4", "stroke-linecap": "round" }));
    s.appendChild(g);
    s.appendChild(svgEl("circle", { cx: "150", cy: "150", r: "9", fill: "var(--c)" }));
    return s;
  }
  function set(id, html, key) {
    var e = ov && ov.querySelector("#" + id);
    if (!e) return;
    var k = id + "|" + (key === undefined ? html : key);
    if (cache[id] === k) return;
    cache[id] = k; e.innerHTML = html;
  }
  function median(a) { var s = a.slice().sort(function (x, y) { return x - y; }); return s[Math.floor(s.length / 2)]; }

  function frame(ts) {
    raf = requestAnimationFrame(frame);
    if (an && ts - lastT >= 70) {
      lastT = ts;
      an.getFloatTimeDomainData(buf);
      var f = detect(buf, ac.sampleRate);
      if (f > 0) { hist.push(f); if (hist.length > 5) hist.shift(); lastGood = ts; }
      else if (ts - lastGood > 700) hist = [];
      if (hist.length >= 3) {
        var md = median(hist), agree = hist.filter(function (v) { return Math.abs(v / md - 1) < 0.03; }).length;
        if (agree >= 3) {
          var m = 12 * Math.log(md / 440) / Math.LN2 + 69, r = Math.round(m);
          cur.f = md; cur.r = r; target = (m - r) * 100; active = true; cur.t = ts;
        }
      }
      if (active && ts - (cur.t || 0) > 900) { active = false; target = 0; }
    }
    shown += (target - shown) * 0.25;
    var cl = Math.max(-50, Math.min(50, shown));
    var nd = ov.querySelector("#azbgNd");
    if (nd) nd.setAttribute("transform", "rotate(" + (cl / 50 * 90).toFixed(2) + " 150 150)");
    var ab = Math.abs(shown);
    if (active) {
      if (isOk) isOk = ab <= LEAVE; else isOk = ab <= OK;
    } else isOk = false;
    ov.className = "azbg" + (!active ? "" : isOk ? " ok" : ab <= 15 ? " near" : " far");
    if (active) {
      var nm = NAMES[((cur.r % 12) + 12) % 12], oc = Math.floor(cur.r / 12) - 1;
      set("azbgN", nm + "<sub>" + oc + "</sub>");
      set("azbgH", cur.f.toFixed(2) + " Hz");
      var cs = Math.round(shown);
      set("azbgC", isOk ? "\u2713 In tune" : (cs > 0 ? "+" : "") + cs + " cents", isOk ? "ok" : cs);
      set("azbgM", isOk ? "Perfect. Hold it there." : shown < 0 ? "Too low \u00B7 tighten the string" : "Too high \u00B7 loosen the string");
    } else {
      set("azbgN", "\u2013"); set("azbgH", "Listening\u2026"); set("azbgC", ""); set("azbgM", "Pluck any string");
    }
  }

  function playNote() {
    if (!ac || !cur.f) return;
    try {
      ac.resume();
      var f = 440 * Math.pow(2, (cur.r - 69) / 12), t0 = ac.currentTime, g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.38, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0005, t0 + 2.6);
      g.connect(ac.destination);
      var hs = f < 90 ? [1, 2, 3, 4, 5] : [1, 2, 3, 4], amp = [1, 0.7, 0.45, 0.28, 0.16];
      hs.forEach(function (h, i) {
        var o = ac.createOscillator(), a = ac.createGain();
        o.type = "sine"; o.frequency.value = f * h; a.gain.value = amp[i] * (f < 90 && h > 1 ? 1.2 : 1);
        o.connect(a); a.connect(g); o.start(t0); o.stop(t0 + 2.7);
      });
    } catch (e) {}
  }

  function close() {
    cancelAnimationFrame(raf); raf = 0;
    try { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    try { if (ac) ac.close(); } catch (e) {}
    stream = ac = an = buf = null; hist = []; active = false; isOk = false; shown = target = 0; cur = { f: 0, r: 0 }; cache = {};
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    ov = null;
  }

  function open() {
    if (ov) return;
    ov = document.createElement("div");
    ov.className = "azbg"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Begena tuner");
    ov.innerHTML =
      '<button type="button" class="azbg-x" aria-label="Close">\u2715</button>' +
      '<div class="azbg-t">BEGENA \u00B7 FREE TUNER</div>' +
      '<div class="azbg-s">No key to pick. Pluck any string.</div>' +
      '<div class="azbg-dial"></div>' +
      '<div class="azbg-note" id="azbgN">\u2013</div><div class="azbg-hz" id="azbgH">Listening\u2026</div>' +
      '<div class="azbg-c" id="azbgC"></div><div class="azbg-msg" id="azbgM">Pluck any string</div>' +
      '<div class="azbg-row"><button type="button" class="azbg-b" id="azbgP">\uD83D\uDD0A Hear this note</button></div>' +
      '<div class="azbg-tip">For low strings, hold the phone close to the soundbox and pluck firmly. Works from about 24 Hz and up.</div>';
    ov.querySelector(".azbg-dial").appendChild(buildDial());
    ov.querySelector(".azbg-x").onclick = close;
    ov.querySelector("#azbgP").onclick = playNote;
    document.body.appendChild(ov);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.isSecureContext) {
      set("azbgM", "The microphone is not available on this page."); return;
    }
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (s) {
      if (!ov) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
      stream = s;
      ac = new (window.AudioContext || window.webkitAudioContext)();
      var src = ac.createMediaStreamSource(s);
      an = ac.createAnalyser(); an.fftSize = 8192; an.smoothingTimeConstant = 0;
      src.connect(an); buf = new Float32Array(an.fftSize);
      ac.resume();
      raf = requestAnimationFrame(frame);
    }).catch(function () { set("azbgM", "Microphone blocked. Allow it in your browser settings."); });
  }

  var q = 0;
  function inject() {
    q = 0;
    var hs = document.querySelectorAll("h2");
    for (var i = 0; i < hs.length; i++) {
      var h = hs[i];
      if (h.textContent.trim() !== "Tuner") continue;
      if (h.nextElementSibling && h.nextElementSibling.classList.contains("azbg-open")) continue;
      var b = document.createElement("button");
      b.type = "button"; b.className = "azbg-open";
      b.textContent = "\uD83C\uDFB5 Begena \u00B7 free tuner (low notes)";
      b.onclick = open;
      h.parentNode.insertBefore(b, h.nextSibling);
    }
  }
  new MutationObserver(function () { if (!q) q = requestAnimationFrame(inject); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("load", inject);
})();
