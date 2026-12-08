/* Azmari Music Center: YouTube (official player), MP3 from device, internet radio */
(function () {
  "use strict";
  var D = document, LS = "azm_v1";
  function $(s) { return D.querySelector(s); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fmt(s) { if (!isFinite(s) || s < 0) s = 0; var m = Math.floor(s / 60), r = Math.floor(s % 60); return m + ":" + (r < 10 ? "0" : "") + r; }
  var ART = ""; try { ART = new URL("images/az-logo.png", location.href).href; } catch (e) { }
  var PRESETS = [["FIP Radio", "https://icecast.radiofrance.fr/fip-midfi.mp3"], ["BBC World Service", "https://stream.live.vc.bbcmedia.co.uk/bbc_world_service"]];
  var S = { tab: "youtube", yid: "", ytT: 0, yt: null, files: [], fi: -1, radio: "", rname: "", mode: "", drag: false };
  var mp = new Audio(), rd = new Audio();
  mp.preload = "metadata"; rd.preload = "none";
  mp.setAttribute("playsinline", ""); rd.setAttribute("playsinline", "");
  var saved = {}; try { saved = JSON.parse(localStorage.getItem(LS) || "{}"); } catch (e) { }
  var vol = typeof saved.v === "number" ? saved.v : 0.8;
  mp.volume = vol; rd.volume = vol;
  function persist() { try { localStorage.setItem(LS, JSON.stringify({ v: vol, r: S.radio || saved.r || "" })); } catch (e) { } }

  function status(t) { var e = $("#am-st"); if (e) e.textContent = t; }
  function meta(t, a) {
    if (!("mediaSession" in navigator)) return;
    try { navigator.mediaSession.metadata = new MediaMetadata({ title: t, artist: a, album: "Azmari", artwork: ART ? [{ src: ART, sizes: "256x256", type: "image/png" }] : [] }); } catch (e) { }
  }
  function msInit() {
    if (!("mediaSession" in navigator)) return;
    var m = navigator.mediaSession;
    function h(n, f) { try { m.setActionHandler(n, f); } catch (e) { } }
    h("play", function () { if (S.mode === "radio") rd.play().catch(function () { }); else if (S.mode === "mp3") mp.play().catch(function () { }); });
    h("pause", function () { if (S.mode === "radio") rd.pause(); else mp.pause(); });
    h("previoustrack", function () { if (S.mode === "mp3") playMp3(S.fi - 1); });
    h("nexttrack", function () { if (S.mode === "mp3") playMp3(S.fi + 1); });
    h("seekto", function (d) { if (S.mode === "mp3" && d && d.seekTime != null) mp.currentTime = d.seekTime; });
  }
  function only(m) {
    S.mode = m;
    if (m !== "mp3") mp.pause();
    if (m !== "radio") rd.pause();
    if (m !== "yt") { try { if (S.yt && S.yt.pauseVideo) S.yt.pauseVideo(); } catch (e) { } }
  }

  /* ---- YouTube (official embedded player) ---- */
  var ytQ = [], ytLoading = false;
  function ytId(url) {
    try {
      var u = new URL(String(url).trim());
      if (u.hostname === "youtu.be") return u.pathname.slice(1).split("/")[0];
      if (/(^|\.)youtube\.com$/.test(u.hostname)) {
        if (u.pathname === "/watch") return u.searchParams.get("v");
        var m = u.pathname.match(/^\/(embed|shorts|live)\/([^/?]+)/);
        return m ? m[2] : null;
      }
    } catch (e) { }
    return null;
  }
  function loadYT(cb) {
    if (window.YT && window.YT.Player) return cb();
    ytQ.push(cb);
    if (ytLoading) return; ytLoading = true;
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { try { if (prev) prev(); } catch (e) { } var q = ytQ.slice(); ytQ = []; q.forEach(function (f) { try { f(); } catch (e) { } }); };
    var s = D.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; D.head.appendChild(s);
  }
  function ytMount(auto) {
    var el = $("#am-yt"); if (!el || !S.yid) return;
    var w = $("#am-vw"); if (w) w.classList.add("show");
    loadYT(function () {
      el = $("#am-yt"); if (!el) return;
      el.innerHTML = ""; var d = D.createElement("div"); el.appendChild(d);
      S.yt = new window.YT.Player(d, {
        width: "100%", height: "100%", videoId: S.yid,
        playerVars: { playsinline: 1, rel: 0, modestbranding: 1, autoplay: auto ? 1 : 0, start: Math.floor(S.ytT || 0) },
        events: {
          onReady: function () { try { S.yt.setVolume(vol * 100); } catch (e) { } status("YouTube ready"); },
          onStateChange: function (e) { if (e.data === 1) { only("yt"); status("Playing"); } else if (e.data === 2) status("Paused"); },
          onError: function () { status("Unavailable"); var m = $("#am-ymeta"); if (m) m.textContent = "This video cannot be played or embedded."; }
        }
      });
    });
  }

  /* ---- MP3 from the device ---- */
  function drawQ() {
    var q = $("#am-q"); if (!q) return;
    if (!S.files.length) { q.innerHTML = '<div class="azm-empty">No tracks selected.</div>'; return; }
    q.innerHTML = S.files.map(function (f, i) {
      return '<div class="azm-row' + (i === S.fi ? " on" : "") + '" data-am="mplay" data-i="' + i + '"><span class="azm-n">' + (i === S.fi ? "♫" : i + 1) + '</span><span class="azm-tx">' + esc(f.name) + '</span></div>';
    }).join("");
  }
  function playMp3(i) {
    if (!S.files.length) return;
    S.fi = (i + S.files.length) % S.files.length;
    var f = S.files[S.fi]; only("mp3");
    mp.src = f.url; mp.play().catch(function () { });
    meta(f.name, "My music"); status("Playing MP3"); drawQ();
    var n = $("#am-mname"); if (n) n.textContent = f.name;
  }
  mp.addEventListener("ended", function () { playMp3(S.fi + 1); });
  mp.addEventListener("playing", function () { status("Playing MP3"); });
  function clearMp3() {
    mp.pause(); mp.removeAttribute("src");
    S.files.forEach(function (f) { try { URL.revokeObjectURL(f.url); } catch (e) { } });
    S.files = []; S.fi = -1; if (S.mode === "mp3") S.mode = "";
    var n = $("#am-mname"); if (n) n.textContent = "No audio selected.";
    var i = $("#am-files"); if (i) i.value = "";
    drawQ(); status("Ready");
  }

  /* ---- internet radio ---- */
  function playRadio(url, name) {
    var n = $("#am-rname");
    if (!/^https?:\/\//i.test(url)) { if (n) n.textContent = "Enter a valid stream link (https)."; return; }
    only("radio"); rd.src = url; S.radio = url; S.rname = name || url; persist();
    meta(S.rname, "Live radio"); status("Connecting…");
    if (n) n.textContent = "Connecting to " + S.rname + "…";
    rd.play().catch(function () { status("Stream error"); var n2 = $("#am-rname"); if (n2) n2.textContent = "Unable to play this station. Check the link."; });
  }
  rd.addEventListener("playing", function () { status("Radio playing"); var n = $("#am-rname"); if (n) n.textContent = "Live: " + (S.rname || S.radio); });
  rd.addEventListener("waiting", function () { if (S.mode === "radio") status("Buffering…"); });
  rd.addEventListener("error", function () { if (S.mode === "radio") { status("Stream error"); var n = $("#am-rname"); if (n) n.textContent = "Unable to play this station. Check the link."; } });

  /* ---- screen ---- */
  function html() {
    return '<div class="azm"><h2 class="azm-title">Azmari Music Center</h2><div class="card azm-card">' +
      '<div class="azm-head"><div class="azm-cover">♫</div><div class="azm-ht"><b>Azmari YouTube to Audio Music Player</b><small>YouTube • MP3 • FM Radio</small></div><span class="azm-st" id="am-st">Ready</span></div>' +
      '<div class="azm-tabs"><button type="button" data-am="tab" data-v="youtube">▶ YouTube</button><button type="button" data-am="tab" data-v="mp3">♫ MP3</button><button type="button" data-am="tab" data-v="radio">📻 FM Radio</button></div>' +

      '<div id="am-p-youtube"><label class="azm-hint">Paste YouTube video link</label>' +
      '<div class="azm-field"><input id="am-yu" type="url" placeholder="https://youtube.com/watch?v=..."><button type="button" class="azm-go" data-am="yload">Load</button></div>' +
      '<div class="azm-video" id="am-vw"><div id="am-yt"></div></div>' +
      '<p class="azm-hint" id="am-ymeta">Your YouTube video will appear here.</p>' +
      '<div class="azm-ctl"><button type="button" class="azm-r" data-am="yback">↶10</button><button type="button" class="azm-r azm-main" id="am-ytog" data-am="ytog">▶</button><button type="button" class="azm-r" data-am="yfwd">10↷</button></div>' +
      '<div class="azm-note">YouTube uses the official embedded player. This app does not extract audio or convert videos into MP3 files. YouTube pauses when the phone locks or you leave this screen. For lock-screen listening use the MP3 or Radio tab.</div></div>' +

      '<div id="am-p-mp3" class="azm-hid"><label class="azm-hint">Choose audio files from your phone</label>' +
      '<div class="azm-field"><label class="azm-go azm-pick"><input type="file" id="am-files" accept="audio/*" multiple hidden>＋ Choose songs</label><button type="button" class="azm-sec" data-am="mclear">Clear</button></div>' +
      '<p class="azm-now" id="am-mname">No audio selected.</p>' +
      '<div class="azm-prog"><span id="am-mc">0:00</span><input type="range" id="am-bar" min="0" max="1000" value="0" aria-label="Seek"><span id="am-md">0:00</span></div>' +
      '<div class="azm-ctl"><button type="button" class="azm-r" data-am="mprev">⏮</button><button type="button" class="azm-r azm-main" id="am-mtog" data-am="mtog">▶</button><button type="button" class="azm-r" data-am="mnext">⏭</button></div>' +
      '<h3 class="azm-h3">MP3 Playlist</h3><div id="am-q"></div>' +
      '<div class="azm-note">Songs from your phone last until you close the app. They keep playing with the screen locked.</div></div>' +

      '<div id="am-p-radio" class="azm-hid"><label class="azm-hint">Internet radio stream link</label>' +
      '<div class="azm-field"><input id="am-ru" type="url" placeholder="https://station.example/stream.mp3"><button type="button" class="azm-go" data-am="rplay">Play</button></div>' +
      '<div class="azm-pre">' + PRESETS.map(function (p) { return '<button type="button" class="azm-sec" data-am="rpre" data-u="' + esc(p[1]) + '" data-n="' + esc(p[0]) + '">' + esc(p[0]) + '</button>'; }).join("") + '</div>' +
      '<p class="azm-now" id="am-rname">No station selected.</p>' +
      '<div class="azm-ctl"><button type="button" class="azm-r azm-main" id="am-rtog" data-am="rtog">▶</button></div>' +
      '<div class="azm-note">This plays internet radio streams, not a physical FM tuner. Use a direct https audio stream link. Streams keep playing with the screen locked.</div></div>' +

      '<div class="azm-vol">🔊<input id="am-vol" type="range" min="0" max="1" step="0.01" value="0.8" aria-label="Volume"><button type="button" class="azm-sec" id="am-mute" data-am="mute">Mute</button></div>' +
      '</div></div>';
  }
  function setTab(t) {
    S.tab = t;
    ["youtube", "mp3", "radio"].forEach(function (n) { var p = $("#am-p-" + n); if (p) p.classList.toggle("azm-hid", n !== t); });
    var bs = D.querySelectorAll('[data-am="tab"]');
    for (var i = 0; i < bs.length; i++) bs[i].classList.toggle("on", bs[i].getAttribute("data-v") === t);
    if (t === "youtube" && S.yid && !S.yt) ytMount(false);
  }
  function mount(root) {
    root.innerHTML = html();
    var u = $("#am-ru"); if (u) u.value = S.radio || saved.r || "";
    var v = $("#am-vol"); if (v) v.value = vol;
    var mn = $("#am-mname"); if (mn && S.fi >= 0 && S.files[S.fi]) mn.textContent = S.files[S.fi].name;
    var rn = $("#am-rname"); if (rn && S.mode === "radio" && S.rname) rn.textContent = "Live: " + S.rname;
    var yu = $("#am-yu"); if (yu && S.yid) yu.value = "https://youtu.be/" + S.yid;
    drawQ(); S.yt = null; setTab(S.tab);
  }

  /* ---- events ---- */
  D.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-am]"); if (!b) return;
    var a = b.getAttribute("data-am");
    if (a === "tab") setTab(b.getAttribute("data-v"));
    else if (a === "yload") {
      var id = ytId(($("#am-yu") || {}).value || ""), m = $("#am-ymeta");
      if (!id) { if (m) m.textContent = "Enter a valid YouTube link."; return; }
      only("yt"); S.yid = id; S.ytT = 0; S.yt = null;
      if (m) m.textContent = "YouTube video: " + id;
      ytMount(true); status("Loading");
    }
    else if (a === "ytog") { if (!S.yt || !S.yt.getPlayerState) return; try { if (S.yt.getPlayerState() === 1) S.yt.pauseVideo(); else { only("yt"); S.yt.playVideo(); } } catch (x) { } }
    else if (a === "yback") { try { if (S.yt) S.yt.seekTo(Math.max(0, S.yt.getCurrentTime() - 10), true); } catch (x) { } }
    else if (a === "yfwd") { try { if (S.yt) S.yt.seekTo(S.yt.getCurrentTime() + 10, true); } catch (x) { } }
    else if (a === "mplay") playMp3(+b.getAttribute("data-i"));
    else if (a === "mtog") { if (!S.files.length) return; if (S.mode !== "mp3" || !mp.src) playMp3(S.fi < 0 ? 0 : S.fi); else if (mp.paused) mp.play().catch(function () { }); else mp.pause(); }
    else if (a === "mprev") { if (mp.currentTime > 3) mp.currentTime = 0; else playMp3(S.fi - 1); }
    else if (a === "mnext") playMp3(S.fi + 1);
    else if (a === "mclear") clearMp3();
    else if (a === "rplay") playRadio(($("#am-ru") || {}).value.trim(), "");
    else if (a === "rpre") { var ru = $("#am-ru"); if (ru) ru.value = b.getAttribute("data-u"); playRadio(b.getAttribute("data-u"), b.getAttribute("data-n")); }
    else if (a === "rtog") { if (!rd.src) { var n = $("#am-rname"); if (n) n.textContent = "Choose a station first."; return; } if (S.mode !== "radio") { only("radio"); rd.play().catch(function () { }); } else if (rd.paused) rd.play().catch(function () { }); else rd.pause(); }
    else if (a === "mute") { var s = $("#am-vol"); if (s) { s.value = Number(s.value) === 0 ? 0.8 : 0; s.dispatchEvent(new Event("input", { bubbles: true })); } }
  });
  D.addEventListener("change", function (e) {
    if (!e.target || e.target.id !== "am-files") return;
    var fl = Array.prototype.slice.call(e.target.files || []);
    fl.forEach(function (f) { if (/^audio\//.test(f.type) || /\.(mp3|m4a|aac|wav|ogg|flac)$/i.test(f.name)) S.files.push({ name: f.name.replace(/\.[^.]+$/, ""), url: URL.createObjectURL(f) }); });
    e.target.value = ""; drawQ();
    if (S.files.length && S.mode !== "mp3") playMp3(S.fi < 0 ? 0 : S.fi);
  });
  D.addEventListener("input", function (e) {
    var t = e.target; if (!t) return;
    if (t.id === "am-vol") {
      vol = Number(t.value); mp.volume = vol; rd.volume = vol;
      try { if (S.yt && S.yt.setVolume) S.yt.setVolume(vol * 100); } catch (x) { }
      var mb = $("#am-mute"); if (mb) mb.textContent = vol === 0 ? "Unmute" : "Mute"; persist();
    } else if (t.id === "am-bar") {
      S.drag = true; clearTimeout(S.dt);
      if (isFinite(mp.duration) && mp.duration > 0) mp.currentTime = t.value / 1000 * mp.duration;
      S.dt = setTimeout(function () { S.drag = false; }, 600);
    }
  });
  D.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" || !e.target) return;
    var t = e.target.id; if (t === "am-yu") { var b = $('[data-am="yload"]'); if (b) b.click(); } else if (t === "am-ru") { var r = $('[data-am="rplay"]'); if (r) r.click(); }
  });

  /* ---- state refresh and lock-screen state ---- */
  setInterval(function () {
    try {
      if ("mediaSession" in navigator) {
        var on = S.mode === "mp3" ? !mp.paused : S.mode === "radio" ? !rd.paused : false;
        navigator.mediaSession.playbackState = (S.mode === "mp3" || S.mode === "radio") ? (on ? "playing" : "paused") : "none";
        if (S.mode === "mp3" && isFinite(mp.duration) && mp.duration > 0 && navigator.mediaSession.setPositionState) navigator.mediaSession.setPositionState({ duration: mp.duration, position: Math.min(mp.currentTime, mp.duration), playbackRate: 1 });
      }
    } catch (e) { }
    var r = $("#azm");
    if (!r) { if (S.mode === "yt") S.mode = ""; S.yt = null; return; }
    try { if (S.yt && S.yt.getCurrentTime) S.ytT = S.yt.getCurrentTime(); } catch (e) { }
    var yt = $("#am-ytog"), mt = $("#am-mtog"), rt = $("#am-rtog");
    try { if (yt) yt.textContent = (S.yt && S.yt.getPlayerState && S.yt.getPlayerState() === 1) ? "⏸" : "▶"; } catch (e) { }
    if (mt) mt.textContent = (S.mode === "mp3" && !mp.paused) ? "⏸" : "▶";
    if (rt) rt.textContent = (S.mode === "radio" && !rd.paused) ? "⏸" : "▶";
    if (!S.drag) { var bar = $("#am-bar"); if (bar) bar.value = (mp.duration > 0 && isFinite(mp.duration)) ? Math.round(mp.currentTime / mp.duration * 1000) : 0; }
    var c = $("#am-mc"), d = $("#am-md"); if (c) c.textContent = fmt(mp.currentTime); if (d) d.textContent = fmt(mp.duration);
  }, 500);

  /* ---- style: the app's own colors ---- */
  var css = D.createElement("style"); css.id = "azm-css";
  css.textContent =
    ".azm{padding-bottom:20px}.azm-title{margin:4px 0 14px}.azm-card{padding:16px}" +
    ".azm-head{display:flex;align-items:center;gap:12px;margin-bottom:14px}.azm-cover{width:54px;height:54px;border-radius:15px;display:grid;place-items:center;font-size:28px;color:#fff;background:linear-gradient(135deg,#00c6ff,#0072ff);box-shadow:0 6px 18px rgba(0,150,255,.35);flex:none}" +
    ".azm-ht{min-width:0}.azm-ht b{display:block;font-size:15px;line-height:1.25}.azm-ht small{color:var(--nb,#3cc8ff);font-size:12px}.azm-st{margin-left:auto;font-size:12px;color:#2fbf8f;text-align:right;flex:none}" +
    ".azm-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:14px}.azm-tabs button{padding:12px 4px;border-radius:12px;border:1px solid var(--ln);background:var(--sf);color:var(--mu);font-weight:600;font-size:13px;cursor:pointer}" +
    ".azm-tabs button.on{background:linear-gradient(90deg,#00c6ff,#0072ff);border-color:transparent;color:#fff}" +
    ".azm-hint{font-size:12px;color:var(--mu);line-height:1.6;display:block}.azm-field{display:flex;gap:8px;margin:10px 0}.azm-field input{flex:1;min-width:0;padding:13px;border-radius:12px;border:1px solid var(--ln);background:var(--sf);color:var(--ink);font-size:14px}" +
    ".azm-go,.azm-sec{border:1px solid transparent;border-radius:12px;padding:12px 15px;font-weight:700;cursor:pointer;font-size:14px}.azm-go{background:linear-gradient(90deg,#00c6ff,#0072ff);color:#fff;display:inline-flex;align-items:center;justify-content:center}.azm-pick{flex:1}" +
    ".azm-sec{background:var(--sf);border-color:var(--ln);color:var(--ink)}.azm-video{display:none;aspect-ratio:16/9;background:#000;border-radius:14px;overflow:hidden;margin:12px 0;position:relative}.azm-video.show{display:block}.azm-video iframe,#am-yt{width:100%;height:100%;border:0}" +
    ".azm-ctl{display:flex;justify-content:center;align-items:center;gap:14px;margin:16px 0}.azm-r{width:50px;height:50px;border-radius:50%;border:1px solid var(--ln);background:var(--sf);color:var(--ink);font-size:17px;cursor:pointer}.azm-main{width:68px;height:68px;font-size:26px;border:0;color:#fff;background:linear-gradient(135deg,#00c6ff,#0072ff);box-shadow:0 8px 22px rgba(0,150,255,.45)}" +
    ".azm-note{font-size:12px;color:var(--mu);line-height:1.6;padding:11px;border-radius:12px;border:1px solid var(--ln);margin-top:6px}.azm-now{text-align:center;font-weight:600;margin:8px 0}.azm-prog{display:flex;align-items:center;gap:10px}.azm-prog span{font-size:12px;color:var(--mu);min-width:36px;text-align:center}.azm-prog input{flex:1;accent-color:#3cc8ff}" +
    ".azm-h3{font-size:15px;margin:14px 0 8px}.azm-row{display:flex;align-items:center;gap:10px;padding:10px;border-radius:12px;border:1px solid var(--ln);background:var(--sf);margin-bottom:7px;cursor:pointer}.azm-row.on{border-color:#3cc8ff}.azm-n{width:28px;text-align:center;color:var(--nb,#3cc8ff);font-weight:700}.azm-tx{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}.azm-empty{color:var(--mu);font-size:13px;text-align:center;padding:12px}" +
    ".azm-pre{display:flex;gap:8px;flex-wrap:wrap}.azm-vol{display:flex;align-items:center;justify-content:center;gap:10px;margin:18px 0 4px}.azm-vol input{width:130px;accent-color:#3cc8ff}.azm-hid{display:none!important}@media(max-width:430px){.azm-field{flex-wrap:wrap}.azm-field .azm-go{width:100%}}";
  D.head.appendChild(css);

  /* ---- register in the app ---- */
  var tries = 0;
  function reg() {
    if (typeof V === "undefined" || !V) { if (++tries < 80) setTimeout(reg, 100); return; }
    var prev = V.more;
    V.more = function () { return prev() + '<button type="button" class="sec" data-go="azmusic"><span class="ic">🎧</span><b>Azmari YouTube to Audio Music Player</b></button>'; };
    V.azmusic = function () { return '<div id="azm"></div>'; };
    msInit();
  }
  reg();
  var q = 0;
  new MutationObserver(function () {
    if (q) return;
    q = requestAnimationFrame(function () { q = 0; var r = D.getElementById("azm"); if (r && !r.getAttribute("data-m")) { r.setAttribute("data-m", "1"); mount(r); } });
  }).observe(D.documentElement, { childList: true, subtree: true });
})();
