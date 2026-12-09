/* Azmari YouTube to Audio Music Player: Audio, YouTube and Azmari FM */
(function () {
  "use strict";
  /* ---- EDIT HERE ---- */
  var CFG = {
    FM_NAME: "Azmari FM",
    FM_URL: "",   /* your https stream link, for example https://example.com/stream.mp3 */
    AUDIO: [],    /* {t:"Song title", a:"Artist", u:"audio/song.mp3"} */
    YT: []        /* {id:"VIDEOID", t:"Song title"} */
  };
  var LS = "azpl_v1", D = document;
  var ART = ""; try { ART = new URL("images/az-logo3.png", location.href).href; } catch (e) { }
  var au = new Audio(); au.preload = "metadata"; au.setAttribute("playsinline", "");
  var S = { tab: "audio", A: [], Y: [], ai: -1, yi: -1, mode: "", want: false, rep: false, yt: null, ytT: 0, fmTry: 0, drag: false, k: "" };
  var buf = false, ytQ = [], ytLoading = false;
  var saved = {}; try { saved = JSON.parse(localStorage.getItem(LS) || "{}"); } catch (e) { }
  S.A = CFG.AUDIO.map(function (x) { return { t: x.t, a: x.a || "Azmari", u: x.u, s: 1 }; }).concat((saved.a || []).filter(function (x) { return x && x.u; }));
  S.Y = CFG.YT.map(function (x) { return { id: x.id, t: x.t, s: 1 }; }).concat((saved.y || []).filter(function (x) { return x && x.id; }));

  function save() { try { localStorage.setItem(LS, JSON.stringify({ a: S.A.filter(function (x) { return !x.s && !x.b; }), y: S.Y.filter(function (x) { return !x.s; }) })); } catch (e) { } }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function $(s) { return D.querySelector(s); }
  function fmt(s) { if (!isFinite(s) || s < 0) s = 0; var m = Math.floor(s / 60), r = Math.floor(s % 60); return m + ":" + (r < 10 ? "0" : "") + r; }
  function ytId(s) {
    s = (s || "").trim();
    var m = s.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([A-Za-z0-9_-]{11})/);
    if (m) return m[1];
    return /^[A-Za-z0-9_-]{11}$/.test(s) ? s : "";
  }

  /* ---- state helpers ---- */
  function cur() { try { if (S.mode === "yt") return S.yt && S.yt.getCurrentTime ? S.yt.getCurrentTime() : 0; } catch (e) { } return au.currentTime || 0; }
  function dur() { try { if (S.mode === "yt") return S.yt && S.yt.getDuration ? S.yt.getDuration() : 0; } catch (e) { } return isFinite(au.duration) ? au.duration : 0; }
  function playing() { try { if (S.mode === "yt") return !!(S.yt && S.yt.getPlayerState && S.yt.getPlayerState() === 1); } catch (e) { } return !au.paused; }

  /* ---- lock screen / notification controls ---- */
  function meta(t, a) {
    if (!("mediaSession" in navigator)) return;
    try { navigator.mediaSession.metadata = new MediaMetadata({ title: t, artist: a, album: "Azmari", artwork: ART ? [{ src: ART, sizes: "256x256", type: "image/png" }] : [] }); } catch (e) { }
  }
  function msInit() {
    if (!("mediaSession" in navigator)) return;
    var m = navigator.mediaSession;
    function h(n, f) { try { m.setActionHandler(n, f); } catch (e) { } }
    h("play", function () { pp(true); });
    h("pause", function () { pp(false); });
    h("previoustrack", function () { step(-1); });
    h("nexttrack", function () { step(1); });
    h("seekbackward", function () { seekBy(-10); });
    h("seekforward", function () { seekBy(10); });
    h("seekto", function (d) { if (d && d.seekTime != null) seekTo(d.seekTime); });
  }

  /* ---- controls ---- */
  function pp(on) {
    S.want = on;
    if (S.mode === "yt") { try { on ? S.yt.playVideo() : S.yt.pauseVideo(); } catch (e) { } }
    else if (S.mode) { if (on) au.play().catch(function () { }); else au.pause(); }
  }
  function stopYT() { try { if (S.yt && S.yt.pauseVideo) S.yt.pauseVideo(); } catch (e) { } }
  function playA(i) {
    var t = S.A[i]; if (!t) return;
    stopYT(); S.mode = "audio"; S.ai = i; S.want = true; S.fmTry = 0;
    au.src = t.u; au.play().catch(function () { });
    meta(t.t, t.a || "Azmari"); paintNow(); paintList();
  }
  function playFM() {
    if (!CFG.FM_URL) return;
    stopYT(); S.mode = "fm"; S.want = true; S.fmTry = 0;
    au.src = CFG.FM_URL; au.play().catch(function () { });
    meta(CFG.FM_NAME, "Live radio"); paintNow(); paintList();
  }
  function playY(i) {
    var t = S.Y[i]; if (!t) return;
    au.pause(); S.mode = "yt"; S.yi = i; S.want = true; S.ytT = 0;
    meta(t.t, "YouTube");
    if (S.tab !== "yt") { S.tab = "yt"; paintAll(); } else { paintStage(); }
    paintNow(); paintList();
  }
  function step(d) {
    if (S.mode === "audio") {
      if (d < 0 && au.currentTime > 3) { au.currentTime = 0; return; }
      var i = S.ai + d;
      if (i >= S.A.length) { if (S.rep) i = 0; else { S.want = false; au.pause(); return; } }
      if (i < 0) i = 0;
      playA(i);
    } else if (S.mode === "yt") {
      var j = S.yi + d;
      if (j >= S.Y.length) { if (S.rep) j = 0; else { S.want = false; return; } }
      if (j < 0) j = 0;
      playY(j);
    }
  }
  function seekTo(sec) {
    if (S.mode === "fm") return;
    try { if (S.mode === "yt") S.yt.seekTo(sec, true); else if (S.mode) au.currentTime = Math.max(0, sec); } catch (e) { }
  }
  function seekBy(sec) { seekTo(cur() + sec); }
  function startTab() {
    if (S.tab === "audio") { if (S.A.length) playA(S.ai >= 0 && S.ai < S.A.length ? S.ai : 0); }
    else if (S.tab === "yt") { if (S.Y.length) playY(S.yi >= 0 && S.yi < S.Y.length ? S.yi : 0); }
    else playFM();
  }
  function mainBtn() {
    var same = (S.tab === "audio" && S.mode === "audio") || (S.tab === "yt" && S.mode === "yt") || (S.tab === "fm" && S.mode === "fm");
    if (!same) { startTab(); return; }
    pp(!playing());
  }

  /* ---- audio element events ---- */
  au.addEventListener("ended", function () { if (S.mode === "audio") step(1); else if (S.mode === "fm") reconnect(); });
  au.addEventListener("waiting", function () { buf = true; paintNow(); });
  au.addEventListener("playing", function () { buf = false; S.fmTry = 0; paintNow(); });
  au.addEventListener("error", function () { if (S.mode === "fm") reconnect(); else { buf = false; } });
  au.addEventListener("stalled", function () { if (S.mode === "fm") reconnect(); });
  function reconnect() {
    if (S.mode !== "fm" || !S.want) return;
    buf = true; paintNow();
    setTimeout(function () {
      if (S.mode === "fm" && S.want && au.paused !== false || (S.mode === "fm" && S.want && buf)) {
        au.src = CFG.FM_URL + (CFG.FM_URL.indexOf("?") > -1 ? "&" : "?") + "t=" + Date.now();
        au.play().catch(function () { });
      }
    }, Math.min(2000 * (++S.fmTry), 10000));
  }

  /* ---- YouTube ---- */
  function loadYT(cb) {
    if (window.YT && window.YT.Player) return cb();
    ytQ.push(cb);
    if (ytLoading) return; ytLoading = true;
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { try { if (prev) prev(); } catch (e) { } var q = ytQ.slice(); ytQ = []; q.forEach(function (f) { try { f(); } catch (e) { } }); };
    var s = D.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; D.head.appendChild(s);
  }
  function mountYT(auto) {
    var el = $("#pl-yt"), t = S.Y[S.yi]; if (!el || !t) return;
    var ph = $("#pl-ph"); if (ph) ph.style.display = "none";
    loadYT(function () {
      el = $("#pl-yt"); if (!el) return;
      el.innerHTML = ""; var d = D.createElement("div"); el.appendChild(d);
      S.yt = new window.YT.Player(d, {
        width: "100%", height: "100%", videoId: t.id,
        playerVars: { playsinline: 1, rel: 0, modestbranding: 1, autoplay: auto ? 1 : 0, start: Math.floor(S.ytT || 0) },
        events: { onStateChange: function (e) { if (e.data === 0) { S.want = false; step(1); } } }
      });
    });
  }

  /* ---- adding songs ---- */
  function addFiles(files) {
    for (var i = 0; i < files.length; i++) {
      var f = files[i]; if (!/^audio\//.test(f.type) && !/\.(mp3|m4a|aac|wav|ogg|flac)$/i.test(f.name)) continue;
      S.A.push({ t: f.name.replace(/\.[^.]+$/, ""), a: "My device", u: URL.createObjectURL(f), b: 1 });
    }
    paintList();
  }
  function addUrl() {
    var inp = $("#pl-url"); if (!inp) return; var u = inp.value.trim();
    if (!/^https?:\/\//i.test(u)) { inp.focus(); return; }
    var name = "Audio link"; try { name = decodeURIComponent(u.split("?")[0].split("/").pop().replace(/\.[^.]+$/, "")) || name; } catch (e) { }
    S.A.push({ t: name, a: "Link", u: u }); save(); inp.value = ""; paintList();
  }
  function addYT() {
    var inp = $("#pl-yurl"); if (!inp) return; var id = ytId(inp.value);
    if (!id) { inp.focus(); inp.placeholder = "That is not a YouTube link"; return; }
    inp.value = "";
    var item = { id: id, t: "YouTube video" }; S.Y.push(item); save();
    var idx = S.Y.length - 1; playY(idx);
    try {
      fetch("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + id))
        .then(function (r) { return r.json(); })
        .then(function (j) { if (j && j.title) { item.t = j.title; save(); if (S.Y[S.yi] === item) meta(item.t, "YouTube"); paintNow(); paintList(); } })
        .catch(function () { });
    } catch (e) { }
  }
  function del(i) {
    if (S.tab === "audio") {
      if (i === S.ai) { au.pause(); S.mode = ""; S.want = false; S.ai = -1; } else if (i < S.ai) S.ai--;
      S.A.splice(i, 1);
    } else if (S.tab === "yt") {
      if (i === S.yi) { S.mode = ""; S.want = false; S.yi = -1; S.yt = null; paintStage(); } else if (i < S.yi) S.yi--;
      S.Y.splice(i, 1);
    }
    save(); paintList(); paintNow();
  }

  /* ---- drawing ---- */
  function skeleton() {
    return '<div class="pl" id="pl"><div class="pl-h"><span class="pl-ic">🎧</span><div><h2>Azmari YouTube to Audio Music Player</h2><small>Audio · YouTube · FM</small></div></div>' +
      '<div class="pl-tabs"><button type="button" data-pl="tab" data-v="audio">🎵 Audio</button><button type="button" data-pl="tab" data-v="yt">▶ YouTube</button><button type="button" data-pl="tab" data-v="fm">📻 FM</button></div>' +
      '<div id="pl-stage"></div>' +
      '<div class="pl-now"><b id="pl-t"></b><span id="pl-a"></span></div>' +
      '<div class="pl-prog"><span id="pl-cur">0:00</span><input type="range" id="pl-bar" min="0" max="1000" value="0" aria-label="Seek"><span id="pl-dur">0:00</span></div>' +
      '<div class="pl-ctl"><button type="button" class="pl-sm pl-skip" data-pl="rep" id="pl-rep" aria-label="Repeat">🔁</button><button type="button" class="pl-sm pl-skip" data-pl="prev" aria-label="Previous">⏮</button><button type="button" class="pl-sm pl-skip" data-pl="back" aria-label="Back 10 seconds">⏪</button>' +
      '<button type="button" class="pl-big" data-pl="main" id="pl-play" aria-label="Play or pause">▶</button>' +
      '<button type="button" class="pl-sm pl-skip" data-pl="fwd" aria-label="Forward 10 seconds">⏩</button><button type="button" class="pl-sm pl-skip" data-pl="next" aria-label="Next">⏭</button></div>' +
      '<div id="pl-add"></div><div id="pl-list"></div><p class="pl-note" id="pl-note"></p></div>';
  }
  function paintStage() {
    var st = $("#pl-stage"); if (!st) return;
    st.className = "pl-stage" + (S.tab === "yt" ? " yt" : "");
    if (S.tab === "yt") {
      st.innerHTML = '<div id="pl-yt"></div><div class="pl-ph" id="pl-ph">Paste a YouTube link below or pick a song</div>';
      if (S.mode === "yt" && S.yi >= 0 && S.Y[S.yi]) mountYT(S.want);
    } else {
      st.innerHTML = '<img src="images/az-logo3.png" alt=""><div class="eq"><i></i><i></i><i></i><i></i><i></i></div>' + (S.tab === "fm" ? '<span class="pl-live">● LIVE</span>' : "");
    }
  }
  function paintAdd() {
    var el = $("#pl-add"); if (!el) return;
    if (S.tab === "audio") el.innerHTML = '<label class="pl-btn"><input type="file" id="pl-file" accept="audio/*" multiple hidden>＋ Add songs from your phone</label><div class="pl-in"><input id="pl-url" type="url" placeholder="Or paste a direct MP3 link"><button type="button" data-pl="addurl">Add</button></div>';
    else if (S.tab === "yt") el.innerHTML = '<div class="pl-in"><input id="pl-yurl" type="url" placeholder="Paste a YouTube link"><button type="button" data-pl="addyt">Play</button></div><button type="button" class="pl-btn" data-pl="openyt" style="width:100%;background:transparent">Open in the YouTube app (plays with the screen off on Premium)</button>';
    else el.innerHTML = "";
    var n = $("#pl-note"); if (n) n.textContent = S.tab === "audio" ? "Songs from your phone stay until you close the app. Links are remembered. Audio keeps playing with the screen locked." : S.tab === "yt" ? "YouTube pauses when the phone locks. To keep listening with the screen off, use the YouTube app button (needs YouTube Premium) or add the song as an audio file you own." : "Live stream. It reconnects by itself if the signal drops.";
  }
  function paintList() {
    var el = $("#pl-list"); if (!el) return; var h = "";
    if (S.tab === "audio") {
      if (!S.A.length) h = '<div class="pl-empty">No songs yet. Add songs from your phone or paste a direct audio link.</div>';
      S.A.forEach(function (t, i) {
        var on = S.mode === "audio" && S.ai === i;
        h += '<div class="pl-row' + (on ? " on" : "") + '" data-pl="play" data-i="' + i + '"><span class="pl-n">' + (on && S.want ? "♫" : i + 1) + '</span><div class="pl-tx"><b>' + esc(t.t) + '</b><small>' + esc(t.a || "") + (t.b ? " · this session only" : "") + '</small></div>' + (t.s ? "" : '<button type="button" class="pl-x" data-pl="del" data-i="' + i + '" aria-label="Remove">✕</button>') + '</div>';
      });
    } else if (S.tab === "yt") {
      if (!S.Y.length) h = '<div class="pl-empty">No videos yet. Paste a YouTube link above.</div>';
      S.Y.forEach(function (t, i) {
        var on = S.mode === "yt" && S.yi === i;
        h += '<div class="pl-row' + (on ? " on" : "") + '" data-pl="play" data-i="' + i + '"><img class="pl-th" src="https://i.ytimg.com/vi/' + esc(t.id) + '/mqdefault.jpg" alt=""><div class="pl-tx"><b>' + esc(t.t) + '</b><small>YouTube</small></div>' + (t.s ? "" : '<button type="button" class="pl-x" data-pl="del" data-i="' + i + '" aria-label="Remove">✕</button>') + '</div>';
      });
    } else {
      h = CFG.FM_URL ? '<div class="pl-row' + (S.mode === "fm" ? " on" : "") + '" data-pl="play" data-i="0"><span class="pl-n">📻</span><div class="pl-tx"><b>' + esc(CFG.FM_NAME) + '</b><small>Live radio</small></div></div>' : '<div class="pl-empty">Station link not set yet.</div>';
    }
    el.innerHTML = h;
  }
  function paintNow() {
    var t = $("#pl-t"); if (!t) return; var title, sub;
    if (S.mode === "audio" && S.A[S.ai]) { title = S.A[S.ai].t; sub = buf ? "Buffering…" : (S.A[S.ai].a || "Azmari"); }
    else if (S.mode === "yt" && S.Y[S.yi]) { title = S.Y[S.yi].t; sub = "YouTube"; }
    else if (S.mode === "fm") { title = CFG.FM_NAME; sub = buf ? "Buffering…" : "Live radio"; }
    else { title = "Nothing playing"; sub = "Pick a song to start"; }
    t.textContent = title; $("#pl-a").textContent = sub;
  }
  function paintAll() {
    var r = $("#pl"); if (!r) return;
    r.classList.toggle("fm", S.tab === "fm");
    var bs = D.querySelectorAll('[data-pl="tab"]');
    for (var i = 0; i < bs.length; i++) bs[i].classList.toggle("on", bs[i].getAttribute("data-v") === S.tab);
    paintStage(); paintAdd(); paintList(); paintNow();
    var rp = $("#pl-rep"); if (rp) rp.classList.toggle("on", S.rep);
  }
  function mount(root) { root.innerHTML = skeleton(); S.k = ""; paintAll(); }

  /* ---- events ---- */
  D.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-pl]"); if (!b) return;
    var a = b.getAttribute("data-pl"), i = +b.getAttribute("data-i");
    if (a === "tab") {
      var v = b.getAttribute("data-v"); if (v === S.tab) return;
      if (S.mode === "yt" && v !== "yt") { S.mode = ""; S.want = false; S.yt = null; }
      S.tab = v; paintAll();
    }
    else if (a === "main") mainBtn();
    else if (a === "prev") step(-1);
    else if (a === "next") step(1);
    else if (a === "back") seekBy(-10);
    else if (a === "fwd") seekBy(10);
    else if (a === "rep") { S.rep = !S.rep; b.classList.toggle("on", S.rep); }
    else if (a === "play") { e.stopPropagation(); if (S.tab === "audio") playA(i); else if (S.tab === "yt") playY(i); else playFM(); }
    else if (a === "del") { e.stopPropagation(); del(i); }
    else if (a === "addurl") addUrl();
    else if (a === "addyt") addYT();
    else if (a === "openyt") { var ot = S.Y[S.yi]; if (ot) window.open("https://www.youtube.com/watch?v=" + ot.id, "_blank"); }
  });
  D.addEventListener("change", function (e) { if (e.target && e.target.id === "pl-file") { addFiles(e.target.files || []); e.target.value = ""; } });
  D.addEventListener("input", function (e) {
    if (e.target && e.target.id === "pl-bar") { S.drag = true; clearTimeout(S.dt); var d = dur(); if (d > 0) seekTo(e.target.value / 1000 * d); S.dt = setTimeout(function () { S.drag = false; }, 600); }
  });
  D.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" || !e.target) return;
    if (e.target.id === "pl-url") addUrl(); else if (e.target.id === "pl-yurl") addYT();
  });

  /* ---- progress, lock screen state ---- */
  setInterval(function () {
    var p = playing(), d = dur(), c = cur();
    try {
      if ("mediaSession" in navigator) {
        navigator.mediaSession.playbackState = S.mode ? (p ? "playing" : "paused") : "none";
        if (S.mode && S.mode !== "yt" && S.mode !== "fm" && d > 0 && navigator.mediaSession.setPositionState) navigator.mediaSession.setPositionState({ duration: d, position: Math.min(c, d), playbackRate: 1 });
      }
    } catch (e) { }
    var r = $("#pl");
    if (!r) { if (S.mode === "yt") { S.mode = ""; S.want = false; S.yt = null; } return; }
    try { if (S.mode === "yt" && S.yt && S.yt.getCurrentTime) S.ytT = S.yt.getCurrentTime(); } catch (e) { }
    r.classList.toggle("playing", p);
    var b = $("#pl-play"); if (b) b.textContent = p ? "⏸" : "▶";
    if (!S.drag) { var bar = $("#pl-bar"); if (bar) bar.value = d > 0 ? Math.round(c / d * 1000) : 0; }
    var cc = $("#pl-cur"), dd = $("#pl-dur"); if (cc) cc.textContent = fmt(c); if (dd) dd.textContent = fmt(d);
    var k = S.mode + ":" + (S.mode === "audio" ? S.ai : S.mode === "yt" ? S.yi : "") + ":" + p;
    if (k !== S.k) { S.k = k; paintNow(); paintList(); }
  }, 500);

  /* ---- style ---- */
  var css = D.createElement("style"); css.id = "azpl-css";
  css.textContent =
    "#azpl{padding-bottom:96px}.pl-h{display:flex;align-items:center;gap:12px;margin:2px 0 14px}.pl-h h2{margin:0;font-size:18px;line-height:1.2}.pl-h small{color:var(--mu)}" +
    ".pl-ic{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;font-size:24px;background:linear-gradient(135deg,#00c6ff,#0072ff);box-shadow:0 6px 18px rgba(0,150,255,.35);flex:none}" +
    ".pl-tabs{display:flex;gap:6px;background:var(--sf);border:1px solid var(--ln);border-radius:16px;padding:4px}" +
    ".pl-tabs button{flex:1;border:0;background:transparent;color:var(--mu);padding:11px 4px;border-radius:12px;font-weight:600;font-size:14px;cursor:pointer}" +
    ".pl-tabs button.on{background:linear-gradient(90deg,#00c6ff,#0072ff);color:#fff}" +
    ".pl-stage{position:relative;margin:14px 0 12px;border-radius:22px;overflow:hidden;border:1px solid var(--ln);background:radial-gradient(circle at 50% 30%,#12306b,#060b1a 75%);aspect-ratio:1/1;max-height:340px;display:grid;place-items:center}" +
    ".pl-stage.yt{aspect-ratio:16/9;max-height:none;background:#000}.pl-stage img{width:46%;max-width:170px;filter:drop-shadow(0 8px 24px rgba(0,200,255,.45))}" +
    "#pl-yt,#pl-yt iframe{position:absolute;inset:0;width:100%;height:100%;border:0}.pl-ph{color:#8fa3d1;font-size:14px;padding:16px;text-align:center}" +
    ".eq{position:absolute;left:0;right:0;bottom:14px;display:flex;justify-content:center;align-items:flex-end;gap:5px;height:34px}.eq i{width:5px;height:6px;border-radius:3px;background:#3cc8ff;opacity:.8}" +
    ".pl.playing .eq i{animation:plq 0.9s ease-in-out infinite}.eq i:nth-child(2){animation-delay:.15s!important}.eq i:nth-child(3){animation-delay:.3s!important}.eq i:nth-child(4){animation-delay:.45s!important}.eq i:nth-child(5){animation-delay:.6s!important}" +
    "@keyframes plq{0%,100%{height:6px}50%{height:32px}}.pl-live{position:absolute;top:12px;right:12px;background:#b23a30;color:#fff;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px}" +
    ".pl-now{text-align:center;margin:6px 0 4px}.pl-now b{display:block;font-size:18px}.pl-now span{color:var(--mu);font-size:14px}" +
    ".pl-prog{display:flex;align-items:center;gap:10px;margin:10px 0}.pl-prog span{font-size:12px;color:var(--mu);min-width:36px;text-align:center}.pl-prog input{flex:1;accent-color:#3cc8ff}.pl.fm .pl-prog{display:none}.pl.fm .pl-skip{display:none}" +
    ".pl-ctl{display:flex;justify-content:center;align-items:center;gap:12px;margin:8px 0 16px}.pl-sm{width:44px;height:44px;border-radius:50%;border:1px solid var(--ln);background:var(--sf);color:var(--ink);font-size:18px;cursor:pointer}.pl-sm.on{border-color:#3cc8ff;background:rgba(60,200,255,.18)}" +
    ".pl-big{width:68px;height:68px;border-radius:50%;border:0;background:linear-gradient(135deg,#00c6ff,#0072ff);color:#fff;font-size:28px;cursor:pointer;box-shadow:0 8px 22px rgba(0,150,255,.45)}" +
    ".pl-btn{display:block;text-align:center;padding:13px;border-radius:14px;border:1px dashed #3cc8ff;color:#3cc8ff;font-weight:600;cursor:pointer;margin-bottom:10px}" +
    ".pl-in{display:flex;gap:8px;margin-bottom:12px}.pl-in input{flex:1;min-width:0;padding:12px;border-radius:12px;border:1px solid var(--ln);background:var(--sf);color:var(--ink);font-size:14px}.pl-in button{padding:0 18px;border:0;border-radius:12px;background:linear-gradient(90deg,#00c6ff,#0072ff);color:#fff;font-weight:700;cursor:pointer}" +
    ".pl-row{display:flex;align-items:center;gap:12px;padding:10px;border-radius:14px;border:1px solid var(--ln);background:var(--sf);margin-bottom:8px;cursor:pointer}.pl-row.on{border-color:#3cc8ff;box-shadow:0 0 0 1px rgba(60,200,255,.4) inset}" +
    ".pl-n{width:34px;text-align:center;color:#3cc8ff;font-weight:700}.pl-th{width:84px;height:48px;object-fit:cover;border-radius:8px;flex:none}.pl-tx{flex:1;min-width:0}.pl-tx b{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pl-tx small{color:var(--mu)}" +
    ".pl-x{border:0;background:transparent;color:var(--mu);font-size:16px;padding:8px;cursor:pointer}.pl-empty{color:var(--mu);text-align:center;padding:18px;font-size:14px}.pl-note{color:var(--mu);font-size:12px;text-align:center;margin:12px 0}";
  D.head.appendChild(css);

  /* ---- register in the app ---- */
  var tries = 0;
  function reg() {
    if (typeof V === "undefined" || !V) { if (++tries < 50) setTimeout(reg, 100); return; }
    var prev = V.more;
    V.more = function () { return prev() + '<button type="button" class="sec" data-go="azplayer"><span class="ic">🎧</span><b>Azmari YouTube to Audio Music Player</b></button>'; };
    V.azplayer = function () { return '<div id="azpl"></div>'; };
    msInit();
  }
  reg();
  var mq = 0;
  new MutationObserver(function () {
    if (mq) return;
    mq = requestAnimationFrame(function () { mq = 0; var r = D.getElementById("azpl"); if (r && !r.getAttribute("data-m")) { r.setAttribute("data-m", "1"); mount(r); } });
  }).observe(D.documentElement, { childList: true, subtree: true });
})();
