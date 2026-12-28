/* Azmari FM Radio equalizer: 5 bands, presets, bass boost, virtualizer, meters */
(function () {
  var W = window, D = document, NA = W.Audio;
  if (!NA || W.__azq) return; W.__azq = 1;
  var FQ = [60, 230, 910, 3600, 14000], LB = ["60Hz", "230Hz", "910Hz", "3kHz", "14kHz"];
  var PRE = { "Flat": [[0, 0, 0, 0, 0], 0, 0], "Hip-Hop": [[5, 4, 0, 1, 3], 40, 0], "Pop": [[-1, 2, 4, 2, -1], 10, 10], "Rock": [[5, 3, -1, 3, 5], 20, 0], "Classical": [[4, 3, -2, 3, 4], 0, 0], "Jazz": [[3, 2, -2, 2, 4], 10, 0], "Dance": [[6, 4, 1, 3, 4], 50, 20], "Vocal": [[-2, 0, 4, 3, 1], 0, 0], "Bass Boost": [[7, 5, 1, 0, 0], 60, 0] };
  var st = { on: false, p: "Hip-Hop", b: PRE["Hip-Hop"][0].slice(), bass: 40, vir: 0 }, custom = {};
  try { var s0 = JSON.parse(localStorage.getItem("azq1") || "null"); if (s0 && s0.b && s0.b.length === 5) { st.p = s0.p || "Custom"; st.b = s0.b; st.bass = +s0.bass || 0; st.vir = +s0.vir || 0; } } catch (e) { }
  try { custom = JSON.parse(localStorage.getItem("azqc") || "{}") || {}; } catch (e) { }
  function save() { try { localStorage.setItem("azq1", JSON.stringify({ p: st.p, b: st.b, bass: st.bass, vir: st.vir })); } catch (e) { } }

  /* ---- find the radio element and make it equalizer-ready ---- */
  var radio = null, sd = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "src");
  var ctx = null, graph = false, gn = [], bassN, gL, gR, master, an1, an2;
  function hook(a) {
    try {
      Object.defineProperty(a, "src", {
        configurable: true,
        get: function () { return sd.get.call(a); },
        set: function (v) {
          v = String(v || "");
          if (a.__b) { try { a.__b.pause(); } catch (e) { } a.__b = null; }
          if (/^https?:/i.test(v)) { radio = a; a.__fb = 0; a.__noeq = false; try { a.crossOrigin = "anonymous"; } catch (e) { } }
          sd.set.call(a, v); msg();
        }
      });
      a.addEventListener("error", function () {
        if (a !== radio || a.crossOrigin !== "anonymous" || a.__fb || !a.getAttribute("src")) return;
        a.__fb = 1; a.__noeq = true;
        var u = sd.get.call(a);
        if (graph) { bypass(a, u); }
        else { a.removeAttribute("crossorigin"); sd.set.call(a, u); var p = a.play(); if (p && p.catch) p.catch(function () { }); }
        msg();
      });
    } catch (e) { }
  }
  function bypass(a, u) {
    var b = new NA(); b.src = u; b.volume = a.volume; b.muted = a.muted; a.__b = b;
    a.addEventListener("pause", function () { if (a.__b === b) b.pause(); });
    a.addEventListener("playing", function () { if (a.__b === b) { var p = b.play(); if (p && p.catch) p.catch(function () { }); } });
    a.addEventListener("volumechange", function () { if (a.__b === b) { b.volume = a.volume; b.muted = a.muted; } });
    var p = b.play(); if (p && p.catch) p.catch(function () { });
  }
  W.Audio = function (s) { var a = s === undefined ? new NA() : new NA(s); hook(a); return a; };
  W.Audio.prototype = NA.prototype;

  /* ---- audio graph ---- */
  function build() {
    if (graph) return true;
    if (!radio || radio.__noeq) return false;
    var C = W.AudioContext || W.webkitAudioContext; if (!C) return false;
    try {
      ctx = new C(); var src = ctx.createMediaElementSource(radio), node = src;
      FQ.forEach(function (hz) { var f = ctx.createBiquadFilter(); f.type = "peaking"; f.frequency.value = hz; f.Q.value = 1.1; f.gain.value = 0; node.connect(f); node = f; gn.push(f); });
      bassN = ctx.createBiquadFilter(); bassN.type = "lowshelf"; bassN.frequency.value = 110; bassN.gain.value = 0; node.connect(bassN);
      var sp = ctx.createChannelSplitter(2), mg = ctx.createChannelMerger(2), dL = ctx.createDelay(.05), dR = ctx.createDelay(.05);
      dL.delayTime.value = .012; dR.delayTime.value = .012; gL = ctx.createGain(); gR = ctx.createGain(); gL.gain.value = 0; gR.gain.value = 0;
      bassN.connect(sp); sp.connect(mg, 0, 0); sp.connect(mg, 1, 1);
      sp.connect(dR, 1); dR.connect(gR); gR.connect(mg, 0, 0);
      sp.connect(dL, 0); dL.connect(gL); gL.connect(mg, 0, 1);
      master = ctx.createGain(); mg.connect(master); master.connect(ctx.destination);
      var s2 = ctx.createChannelSplitter(2); an1 = ctx.createAnalyser(); an2 = ctx.createAnalyser(); an1.fftSize = an2.fftSize = 256;
      master.connect(s2); s2.connect(an1, 0); s2.connect(an2, 1);
      graph = true; return true;
    } catch (e) { graph = false; return false; }
  }
  function apply() {
    if (!graph) return; var t = ctx.currentTime, o = st.on, k = o ? st.vir / 100 * .55 : 0;
    gn.forEach(function (n, i) { n.gain.setTargetAtTime(o ? st.b[i] : 0, t, .03); });
    bassN.gain.setTargetAtTime(o ? st.bass * .15 : 0, t, .03);
    gL.gain.setTargetAtTime(-k, t, .03); gR.gain.setTargetAtTime(-k, t, .03);
    var m = o ? Math.max(0, Math.max.apply(null, st.b), st.bass * .15) : 0;
    master.gain.setTargetAtTime(Math.pow(10, -m / 20 * .8) * (1 - k * .35), t, .03);
  }

  /* ---- panel ---- */
  var css = D.createElement("style");
  css.textContent = "#azq-sh{position:fixed;inset:0;z-index:2147483000;background:rgba(0,4,16,.7);display:flex;align-items:flex-end;justify-content:center;font-family:system-ui,sans-serif}" +
    ".azq-p{width:min(380px,100%);box-sizing:border-box;padding:14px 14px 18px;border-radius:18px 18px 0 0;background:linear-gradient(180deg,#0a1a3a,#050d22);border:1px solid rgba(39,196,255,.35);color:#cfe8ff;user-select:none;-webkit-user-select:none;touch-action:none}" +
    ".azq-tp{display:flex;align-items:center;gap:10px;margin-bottom:12px}.azq-t{flex:1;text-align:center;font-size:12px;letter-spacing:2px;opacity:.6}" +
    ".azq-g{width:38px;height:34px;border-radius:8px;border:2px solid #f0a020;background:#1a1405;color:#f0a020;font-size:18px;cursor:pointer;padding:0}" +
    ".azq-sw{display:flex;border:2px solid #f0a020;border-radius:8px;overflow:hidden;cursor:pointer}.azq-sw i{font-style:normal;font-weight:800;font-size:13px;padding:6px 10px;color:#7a6a40;background:#1a1405}" +
    ".azq-sw.on i:first-child{background:#fff;color:#111}.azq-sw:not(.on) i:last-child{background:#f0a020;color:#111}" +
    ".azq-r2{display:flex;gap:8px;margin-bottom:12px}.azq-r2 select{flex:1;height:38px;border-radius:8px;border:1px solid #27c4ff;background:#071634;color:#e6f4ff;font-weight:700;font-size:13px;padding:0 8px;text-transform:uppercase}" +
    ".azq-r2 button{width:44px;height:38px;border-radius:8px;border:1px solid #27c4ff;background:#071634;color:#27c4ff;cursor:pointer;padding:0}.azq-r2 svg{width:20px;height:20px}" +
    ".azq-mn{display:flex;align-items:stretch;gap:8px}.azq-m{display:flex;flex-direction:column-reverse;gap:3px;justify-content:flex-start;width:16px;padding-top:30px}" +
    ".azq-m i{display:block;height:11px;border-radius:2px;background:#16233f}.azq-m i:nth-child(-n+6).on{background:#7ddc3c}.azq-m i:nth-child(n+7):nth-child(-n+9).on{background:#e8d820}.azq-m i:nth-child(n+10).on{background:#ff7a1a}" +
    ".azq-bd{flex:1;display:flex;justify-content:space-between}.azq-c{width:20%;display:flex;flex-direction:column;align-items:center}" +
    ".azq-sl{position:relative;width:34px;height:170px;margin-top:14px;touch-action:none;cursor:pointer}.azq-sl:before{content:'';position:absolute;left:50%;top:0;bottom:0;width:6px;margin-left:-3px;border-radius:3px;background:#12254a}" +
    ".azq-f{position:absolute;left:50%;bottom:0;width:6px;margin-left:-3px;border-radius:3px;background:linear-gradient(180deg,#27e0ff,#0a8fd0);box-shadow:0 0 8px #27c4ff}" +
    ".azq-th{position:absolute;left:0;right:0;height:22px;margin-top:-11px;border-radius:4px;background:linear-gradient(180deg,#e9edf5,#8a93a8);border:1px solid #fff;box-sizing:border-box}.azq-th:after{content:'';position:absolute;left:5px;right:5px;top:50%;height:2px;background:#4a536a}" +
    ".azq-th em{display:none;position:absolute;left:50%;top:-30px;margin-left:-16px;width:32px;height:24px;border-radius:12px;background:#0c1d3f;border:2px solid #27c4ff;color:#fff;font:700 12px/20px system-ui;text-align:center}.azq-sl.dr .azq-th em{display:block}" +
    ".azq-c span{font-size:10px;margin-top:8px;color:#8fd3ff}.azq-kw{display:flex;justify-content:space-around;margin-top:18px}.azq-k{display:flex;flex-direction:column;align-items:center;gap:8px;touch-action:none}" +
    ".azq-kn{position:relative;width:84px;height:84px;border-radius:50%;background:conic-gradient(from -135deg,#27c4ff calc(var(--p,0)*2.7deg),#12306a 0 270deg,#050d22 0);display:flex;align-items:center;justify-content:center;box-shadow:0 0 14px rgba(39,196,255,.5)}" +
    ".azq-kn s{display:block;width:64px;height:64px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f3f6fb,#9aa3b5 55%,#5b6478);position:relative;text-decoration:none}.azq-kn s:after{content:'';position:absolute;left:50%;top:5px;width:4px;height:14px;margin-left:-2px;border-radius:2px;background:#27c4ff;box-shadow:0 0 6px #27c4ff}" +
    ".azq-k span{font-size:11px;font-weight:800;letter-spacing:1px;color:#e6f4ff}.azq-ms{min-height:16px;margin:12px 0 0;text-align:center;font-size:12px;color:#ffb05a}#azq-b{height:34px;min-width:44px;margin-right:8px;border-radius:17px;border:1px solid #27c4ff;background:#071634;color:#27c4ff;font:800 12px system-ui;cursor:pointer;vertical-align:middle}";
  D.head.appendChild(css);

  function q(s, r) { return (r || D).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  var IC = { sv: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 3h11l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm2 2v5h9V5zm5 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg>', ed: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.3V21h3.7L18 9.7 14.3 6zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8L19 8.8z"/></svg>', ex: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>' };
  var timer = 0, lv = [0, 0];
  function msg() {
    var m = q("#azq-ms"); if (!m) return;
    m.textContent = !radio ? "Start a radio station, then switch the equalizer ON." : (radio.__noeq ? "This station does not allow the equalizer. Try another station." : "");
  }
  function opts() {
    var s = q("#azq-ps"), h = "", n; for (n in PRE) h += "<option>" + n + "</option>"; for (n in custom) h += "<option>" + n.replace(/</g, "&lt;") + "</option>";
    if (!PRE[st.p] && !custom[st.p]) h += "<option>Custom</option>"; s.innerHTML = h; s.value = st.p;
  }
  function render() {
    qa(".azq-sl").forEach(function (el, i) { var v = st.b[i], p = (12 - v) / 24 * 100; q(".azq-f", el).style.height = (100 - p) + "%"; var th = q(".azq-th", el); th.style.top = p + "%"; q("em", th).textContent = (v > 0 ? "+" : "") + v; });
    qa(".azq-k").forEach(function (k) { var v = st[k.getAttribute("data-k")]; q(".azq-kn", k).style.setProperty("--p", v); q("s", k).style.transform = "rotate(" + (v * 2.7 - 135) + "deg)"; });
    var sw = q("#azq-sw"); sw.className = "azq-sw" + (st.on ? " on" : ""); opts();
  }
  function changed() { if (st.p !== "Custom" && !(PRE[st.p] && same(PRE[st.p])) && !(custom[st.p] && same(custom[st.p]))) st.p = "Custom"; render(); apply(); save(); }
  function same(p) { return p[0].join() === st.b.join() && p[1] === st.bass && p[2] === st.vir; }
  function setP(n) { var p = PRE[n] || custom[n]; if (!p) return; st.p = n; st.b = p[0].slice(); st.bass = p[1]; st.vir = p[2]; render(); apply(); save(); }
  function close() { clearInterval(timer); var s = q("#azq-sh"); if (s) s.remove(); }
  function meters() {
    var ls = [0, 0]; if (graph && st.on) { [an1, an2].forEach(function (a, j) { var d = new Uint8Array(128), t = 0, i, x; a.getByteTimeDomainData(d); for (i = 0; i < 128; i++) { x = (d[i] - 128) / 128; t += x * x; } ls[j] = Math.min(1, Math.sqrt(t / 128) * 3.4); }); }
    [0, 1].forEach(function (j) { lv[j] = Math.max(ls[j], lv[j] - .12); var n = Math.round(lv[j] * 12); qa("#azq-m" + j + " i").forEach(function (e, i) { e.className = i < n ? "on" : ""; }); });
  }
  function open() {
    if (q("#azq-sh")) return;
    var sh = D.createElement("div"), h = "", i;
    sh.id = "azq-sh";
    var m = "", sl = ""; for (i = 0; i < 12; i++) m += "<i></i>";
    for (i = 0; i < 5; i++) sl += '<div class="azq-c"><div class="azq-sl" data-i="' + i + '"><u class="azq-f"></u><s class="azq-th"><em></em></s></div><span>' + LB[i] + "</span></div>";
    sh.innerHTML = '<div class="azq-p"><div class="azq-tp"><button type="button" class="azq-g" id="azq-x" aria-label="Close">\u2699</button><b class="azq-t">EQUALIZER</b><div class="azq-sw" id="azq-sw"><i>ON</i><i>OFF</i></div></div>' +
      '<div class="azq-r2"><select id="azq-ps"></select><button type="button" id="azq-sv" aria-label="Save preset">' + IC.sv + '</button><button type="button" id="azq-ed" aria-label="Reset preset">' + IC.ed + '</button><button type="button" id="azq-ex" aria-label="Flat">' + IC.ex + "</button></div>" +
      '<div class="azq-mn"><div class="azq-m" id="azq-m0">' + m + '</div><div class="azq-bd">' + sl + '</div><div class="azq-m" id="azq-m1">' + m + "</div></div>" +
      '<div class="azq-kw"><div class="azq-k" data-k="bass"><div class="azq-kn"><s></s></div><span>BASS BOOST</span></div><div class="azq-k" data-k="vir"><div class="azq-kn"><s></s></div><span>VIRTUALIZER</span></div></div><p class="azq-ms" id="azq-ms"></p></div>';
    D.body.appendChild(sh);
    sh.addEventListener("pointerdown", function (e) { if (e.target === sh) close(); });
    q("#azq-x").onclick = close;
    q("#azq-sw").onclick = function () {
      if (!st.on) { if (!radio || radio.__noeq) { msg(); return; } if (!build()) { q("#azq-ms").textContent = "The equalizer is not supported on this phone."; return; } if (ctx.state === "suspended") ctx.resume(); st.on = true; } else st.on = false;
      render(); apply();
    };
    q("#azq-ps").onchange = function () { setP(this.value); };
    q("#azq-sv").onclick = function () { var n; try { n = prompt("Preset name", "My preset"); } catch (e) { } n = (n || "").trim().slice(0, 20); if (!n || PRE[n]) return; custom[n] = [st.b.slice(), st.bass, st.vir]; try { localStorage.setItem("azqc", JSON.stringify(custom)); } catch (e) { } st.p = n; render(); save(); };
    q("#azq-ed").onclick = function () { var p = PRE[st.p] || custom[st.p]; if (p) setP(st.p); else setP("Flat"); };
    q("#azq-ex").onclick = function () { setP("Flat"); };
    qa(".azq-sl").forEach(function (el) {
      var i = +el.getAttribute("data-i");
      function mv(e) { var r = el.getBoundingClientRect(), v = Math.round(12 - (e.clientY - r.top) / r.height * 24); st.b[i] = Math.max(-12, Math.min(12, v)); changed(); }
      el.addEventListener("pointerdown", function (e) { try { el.setPointerCapture(e.pointerId); } catch (x) { } el.classList.add("dr"); el.__d = 1; mv(e); });
      el.addEventListener("pointermove", function (e) { if (el.__d) mv(e); });
      var up = function () { el.__d = 0; el.classList.remove("dr"); }; el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    });
    qa(".azq-k").forEach(function (k) {
      var key = k.getAttribute("data-k"), y0 = 0, v0 = 0, d = 0;
      k.addEventListener("pointerdown", function (e) { try { k.setPointerCapture(e.pointerId); } catch (x) { } d = 1; y0 = e.clientY; v0 = st[key]; });
      k.addEventListener("pointermove", function (e) { if (!d) return; st[key] = Math.max(0, Math.min(100, Math.round(v0 + (y0 - e.clientY) * .7))); changed(); });
      var up = function () { d = 0; }; k.addEventListener("pointerup", up); k.addEventListener("pointercancel", up);
    });
    render(); msg(); timer = setInterval(meters, 90);
  }

  /* ---- button next to the radio settings gear ---- */
  function ins() {
    if (D.getElementById("azq-b")) return; var g = q(".azm-gear"); if (!g || !g.parentNode) return;
    var b = D.createElement("button"); b.id = "azq-b"; b.type = "button"; b.setAttribute("aria-label", "Equalizer"); b.textContent = "EQ"; b.onclick = open; g.parentNode.insertBefore(b, g);
  }
  try { new MutationObserver(ins).observe(D.documentElement, { childList: true, subtree: true }); } catch (e) { }
  D.addEventListener("DOMContentLoaded", ins);
})();
