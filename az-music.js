/* አዝማሪ ቤት (Azmari Bet): YouTube (official player), MP3 from device, worldwide + Ethiopian internet radio */
(function () {
  "use strict";
  var D = document, LS = "azm_v2", TITLE = "አዝማሪ ቤት";
  function $(s) { return D.querySelector(s); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fmt(s) { if (!isFinite(s) || s < 0) s = 0; var m = Math.floor(s / 60), r = Math.floor(s % 60); return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r; }
  var ART = ""; try { ART = new URL("images/az-logo3.png", location.href).href; } catch (e) { }
  var SECURE = location.protocol === "https:";
  var HLS = false; try { HLS = !!D.createElement("audio").canPlayType("application/vnd.apple.mpegurl"); } catch (e) { }
  /* fallback stations if the directory cannot be reached */
  var PRESETS = [
    { n: "FIP Radio", u: "https://icecast.radiofrance.fr/fip-midfi.mp3", cc: "FR", cn: "France", b: 128, k: "MP3" },
    { n: "BBC World Service", u: "https://stream.live.vc.bbcmedia.co.uk/bbc_world_service", cc: "GB", cn: "United Kingdom", b: 128, k: "MP3" }
  ];
  var CHIPS = [["et", "🇪🇹 Ethiopia"], ["world", "🌍 Worldwide"], ["fav", "★ Favorites"], ["Sheger", "Sheger"], ["Fana", "Fana"], ["Zami", "Zami"], ["Addis", "Addis"], ["Ethio", "Ethio"], ["Bisrat", "Bisrat"], ["Amharic", "Amharic"], ["Tigrinya", "Tigrinya"], ["Oromo", "Oromo"]];
  var PH = { youtube: "Paste YouTube link…", mp3: "Search your songs…", radio: "Search stations…" };
  var NOTE = {
    youtube: "YouTube uses the official embedded player. This app does not extract audio or convert videos into MP3 files. YouTube pauses when the phone locks or you leave this screen. For lock-screen listening use the MP3 or Radio tab.",
    mp3: "Songs from your phone last until you close the app. They keep playing with the screen locked.",
    radio: "Internet radio streams from the free Radio Browser directory, not a physical FM tuner. Only secure (https) streams can play here. Streams keep playing with the screen locked."
  };

  /* ---- icons ---- */
  var P = {
    play: "M8 5v14l11-7z", pause: "M6 5h4v14H6zM14 5h4v14h-4z",
    prev: "M6 6h2v12H6zM9.5 12l8.5 6V6z", next: "M16 6h2v12h-2zM6 18l8.5-6L6 6z",
    shuffle: "M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z",
    repeat: "M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z",
    vol: "M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z",
    mute: "M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.8 8.8 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z",
    search: "M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
    share: "M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z",
    heart: "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z",
    moon: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z",
    list: "M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z",
    gear: "M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z",
    full: "M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z",
    add: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
    note: "M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z",
    chev: "M7 10l5 5 5-5z", go: "M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z",
    trash: "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
    star: "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
  };
  function ic(n, c) { return '<svg class="azi' + (c ? " " + c : "") + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + P[n] + '" fill="currentColor"/></svg>'; }
  var IC_YT = '<svg class="azi" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="5" width="22" height="14" rx="4" fill="#ff1a1a"/><path d="M10 9l5 3-5 3z" fill="#fff"/></svg>';
  var IC_TW = '<svg class="azi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12v9M9 21h6M7.6 8.6a6 6 0 0 1 8.8 0M4.9 5.9a10 10 0 0 1 14.2 0" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="11" r="1.7" fill="currentColor"/></svg>';

  /* ---- state ---- */
  var saved = {}; try { saved = JSON.parse(localStorage.getItem(LS) || localStorage.getItem("azm_v1") || "{}"); } catch (e) { }
  var vol = typeof saved.v === "number" ? saved.v : 0.8, lastVol = vol > 0 ? vol : 0.8;
  var fav = Array.isArray(saved.fav) ? saved.fav : [];
  var yh = Array.isArray(saved.yh) ? saved.yh : [];
  var S = {
    tab: "youtube", yid: "", ytT: 0, yt: null, ytTitle: "", files: [], fi: -1, mode: "", drag: false, dt: 0,
    radio: saved.r || "", rname: saved.rn || "", rep: saved.rep || "all", shuf: false, sleepEnd: 0, flt: "",
    st: [], stOff: 0, stMore: false, stLoading: false, stTok: 0, stMsg: "", stView: "country", stCC: typeof saved.cc === "string" ? saved.cc : "ET", stQuery: "", chip: "et",
    countries: null, qt: 0, retried: false
  };
  var mp = new Audio(), rd = new Audio();
  mp.preload = "metadata"; rd.preload = "none";
  mp.setAttribute("playsinline", ""); rd.setAttribute("playsinline", "");
  mp.volume = vol; rd.volume = vol;
  function persist() { try { localStorage.setItem(LS, JSON.stringify({ v: vol, r: S.radio, rn: S.rname, fav: fav.slice(0, 200), yh: yh.slice(0, 25), rep: S.rep, cc: S.stCC })); } catch (e) { } }

  function status(t) { var e = $("#am-st"); if (e) e.textContent = t; }
  function meta(t, a) {
    if (!("mediaSession" in navigator)) return;
    try { navigator.mediaSession.metadata = new MediaMetadata({ title: t, artist: a, album: TITLE, artwork: ART ? [{ src: ART, sizes: "256x256", type: "image/png" }] : [] }); } catch (e) { }
  }
  function msInit() {
    if (!("mediaSession" in navigator)) return;
    var m = navigator.mediaSession;
    function h(n, f) { try { m.setActionHandler(n, f); } catch (e) { } }
    h("play", function () { if (S.mode === "radio") rd.play().catch(function () { }); else if (S.mode === "mp3") mp.play().catch(function () { }); });
    h("pause", function () { if (S.mode === "radio") rd.pause(); else mp.pause(); });
    h("previoustrack", function () { if (S.mode === "mp3") playMp3(nextIdx(-1, false)); else if (S.mode === "radio") stepStation(-1); });
    h("nexttrack", function () { if (S.mode === "mp3") playMp3(nextIdx(1, false)); else if (S.mode === "radio") stepStation(1); });
    h("seekto", function (d) { if (S.mode === "mp3" && d && d.seekTime != null) mp.currentTime = d.seekTime; });
  }
  function only(m) {
    S.mode = m;
    if (m !== "mp3") mp.pause();
    if (m !== "radio") rd.pause();
    if (m !== "yt") { try { if (S.yt && S.yt.pauseVideo) S.yt.pauseVideo(); } catch (e) { } }
  }
  function stopAll() { mp.pause(); rd.pause(); try { if (S.yt && S.yt.pauseVideo) S.yt.pauseVideo(); } catch (e) { } }
  function ytPlaying() { try { return !!(S.yt && S.yt.getPlayerState && S.yt.getPlayerState() === 1); } catch (e) { return false; } }
  function tabPlaying() { return S.tab === "mp3" ? (S.mode === "mp3" && !mp.paused) : S.tab === "radio" ? (S.mode === "radio" && !rd.paused) : ytPlaying(); }
  function anyPlaying() { return (S.mode === "mp3" && !mp.paused) || (S.mode === "radio" && !rd.paused) || ytPlaying(); }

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
  function addHist() {
    if (!S.yid) return;
    var t = S.ytTitle || ""; for (var i = yh.length - 1; i >= 0; i--) if (yh[i].id === S.yid) { if (!t) t = yh[i].t; yh.splice(i, 1); }
    yh.unshift({ id: S.yid, t: t }); persist();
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
          onStateChange: function (e) {
            if (e.data === 1) {
              only("yt"); status("Playing");
              try { var t = S.yt.getVideoData().title; if (t && t !== S.ytTitle) { S.ytTitle = t; addHist(); drawList(); } } catch (x) { }
            } else if (e.data === 2) status("Paused"); else if (e.data === 0) status("Ended");
          },
          onError: function () { status("Unavailable"); var m = $("#am-ymeta"); if (m) m.textContent = "This video cannot be played or embedded."; }
        }
      });
    });
  }
  function loadVideo(v) {
    var id = ytId(v), m = $("#am-ymeta");
    if (!id) { if (m) m.textContent = "Enter a valid YouTube link."; status("Invalid link"); return; }
    only("yt"); S.yid = id; S.ytT = 0; S.yt = null; S.ytTitle = "";
    for (var i = 0; i < yh.length; i++) if (yh[i].id === id) { S.ytTitle = yh[i].t || ""; break; }
    if (m) m.textContent = "";
    ytMount(true); status("Loading"); addHist(); drawList();
  }

  /* ---- MP3 from the device ---- */
  function nextIdx(dir, auto) {
    var n = S.files.length; if (!n) return -1;
    if (auto && S.rep === "one") return S.fi;
    if (S.shuf && n > 1) { var r; do { r = Math.floor(Math.random() * n); } while (r === S.fi); return r; }
    var i = S.fi + dir;
    if (i >= n || i < 0) { if (auto && S.rep === "off") return -1; i = (i + n) % n; }
    return i;
  }
  function playMp3(i) {
    if (!S.files.length || i < 0) return;
    S.fi = (i + S.files.length) % S.files.length;
    var f = S.files[S.fi]; only("mp3");
    mp.src = f.url; mp.play().catch(function () { });
    meta(f.name, "My music"); status("Playing MP3"); drawList();
  }
  mp.addEventListener("ended", function () { var i = nextIdx(1, true); if (i < 0) { status("Ended"); return; } playMp3(i); });
  mp.addEventListener("playing", function () { status("Playing MP3"); });
  function clearMp3() {
    mp.pause(); mp.removeAttribute("src");
    S.files.forEach(function (f) { try { URL.revokeObjectURL(f.url); } catch (e) { } });
    S.files = []; S.fi = -1; if (S.mode === "mp3") S.mode = "";
    var i = $("#am-files"); if (i) i.value = "";
    drawList(); status("Ready");
  }

  /* ---- internet radio (Radio Browser directory + manual link) ---- */
  var HOSTS = ["https://de1.api.radio-browser.info", "https://nl1.api.radio-browser.info", "https://at1.api.radio-browser.info"];
  function api(path, ok, fail, i) {
    i = i || 0;
    var ctl = ("AbortController" in window) ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 9000);
    fetch(HOSTS[i] + path, ctl ? { signal: ctl.signal } : {}).then(function (r) { if (!r.ok) throw new Error("http"); return r.json(); })
      .then(function (j) { clearTimeout(to); try { ok(j); } catch (e) { } })
      .catch(function () { clearTimeout(to); if (i + 1 < HOSTS.length) api(path, ok, fail, i + 1); else if (fail) fail(); });
  }
  function flag(cc) { if (!cc || cc.length !== 2) return "🌍"; try { return String.fromCodePoint.apply(null, cc.toUpperCase().split("").map(function (c) { return 127397 + c.charCodeAt(0); })); } catch (e) { return "🌍"; } }
  function mapSt(a) {
    var out = [];
    (a || []).forEach(function (x) {
      var u = x.url_resolved || x.url || "";
      if (!/^https?:\/\//i.test(u)) return;
      if (SECURE && !/^https:/i.test(u)) return;
      if (x.hls == 1 && !HLS) return;
      var n = String(x.name || "").replace(/\s+/g, " ").trim(); if (!n) return;
      out.push({ n: n, u: u, cc: x.countrycode || "", cn: x.country || "", b: x.bitrate || 0, k: String(x.codec || "").toUpperCase() });
    });
    return out;
  }
  function isFav(u) { for (var i = 0; i < fav.length; i++) if (fav[i].u === u) return true; return false; }
  function toggleFav(s) {
    if (!s || !s.u) return;
    var k = -1; for (var i = 0; i < fav.length; i++) if (fav[i].u === s.u) k = i;
    if (k >= 0) fav.splice(k, 1); else fav.unshift({ n: s.n, u: s.u, cc: s.cc, cn: s.cn, b: s.b, k: s.k });
    persist(); if (S.stView === "fav") S.st = fav.slice(); drawList();
  }
  function loadCountries() {
    if (S.countries || S.cLoading) return; S.cLoading = true;
    api("/json/countries?order=name&hidebroken=true", function (a) {
      S.cLoading = false;
      S.countries = (a || []).filter(function (c) { return c.iso_3166_1 && c.stationcount > 0 && c.name; });
      fillCountries();
    }, function () { S.cLoading = false; });
  }
  function fillCountries() {
    var s = $("#am-cc"); if (!s) return;
    var h = '<option value="">🌍 All countries (worldwide)</option><option value="ET">🇪🇹 Ethiopia</option>';
    (S.countries || []).forEach(function (c) { if (c.iso_3166_1 !== "ET") h += '<option value="' + esc(c.iso_3166_1) + '">' + flag(c.iso_3166_1) + " " + esc(c.name) + " (" + c.stationcount + ")</option>"; });
    s.innerHTML = h; s.value = S.stCC;
  }
  function syncRadioUi() {
    var s = $("#am-cc"); if (s) s.value = S.stCC;
    var bs = D.querySelectorAll('[data-am="rchip"]');
    for (var i = 0; i < bs.length; i++) bs[i].classList.toggle("on", bs[i].getAttribute("data-k") === S.chip);
    var sl = $("#am-slot-r"); if (sl) sl.classList.toggle("on", S.stView === "fav");
  }
  function loadStations(reset) {
    if (reset) { S.st = []; S.stOff = 0; S.stMore = false; S.stMsg = ""; }
    if (S.stView === "fav") { S.st = fav.slice(); S.stMore = false; S.stLoading = false; S.stMsg = "No favorites yet. Tap the heart on a station."; drawList(); return; }
    S.stLoading = true; drawList();
    var p = "/json/stations/search?hidebroken=true&order=clickcount&reverse=true&limit=60&offset=" + S.stOff + "&is_https=true";
    if (S.stCC) p += "&countrycode=" + encodeURIComponent(S.stCC);
    if (S.stQuery) p += "&name=" + encodeURIComponent(S.stQuery);
    var tok = ++S.stTok, q = S.stQuery, cc = S.stCC;
    api(p, function (a) {
      if (tok !== S.stTok) return;
      S.stLoading = false; S.stOff += a.length; S.stMore = a.length >= 60;
      var seen = {}; S.st.forEach(function (x) { seen[x.n.toLowerCase() + "|" + x.cc] = 1; });
      mapSt(a).forEach(function (x) { var k = x.n.toLowerCase() + "|" + x.cc; if (!seen[k]) { seen[k] = 1; S.st.push(x); } });
      if (!S.st.length && q && cc) { S.stCC = ""; S.chip = ""; syncRadioUi(); S.stMsg = ""; loadStations(true); return; }
      S.stMsg = "No stations found.";
      syncRadioUi(); drawList();
    }, function () {
      if (tok !== S.stTok) return;
      S.stLoading = false; S.stMore = false;
      if (!S.st.length) { S.st = PRESETS.slice(); S.stMsg = "Offline list (could not reach the station directory)."; }
      drawList();
    });
  }
  function playRadio(url, name) {
    url = String(url || "").trim();
    if (!/^https?:\/\//i.test(url)) { status("Enter a valid https link"); return; }
    if (SECURE) url = url.replace(/^http:/i, "https:");
    only("radio"); rd.src = url; S.radio = url; S.rname = name || url; persist();
    meta(S.rname, "Live radio"); status("Connecting…");
    rd.play().catch(function () { status("Stream error"); });
    drawList();
  }
  var stepI = -1;
  function stepStation(d) {
    if (!S.st.length) {
      if (!S.stLoading) loadStations(true);
      var n = 0, t = setInterval(function () {
        if ((S.st.length && !S.stLoading) || ++n > 40) { clearInterval(t); doStep(d); }
      }, 150);
      return;
    }
    doStep(d);
  }
  function doStep(d) {
    var L = S.st.length ? S.st : PRESETS;
    if (!L.length) return;
    var nu = function (u) { return String(u || "").replace(/^http:/i, "https:"); };
    var i = -1; for (var j = 0; j < L.length; j++) if (nu(L[j].u) === nu(S.radio)) i = j;
    if (i < 0 && stepI >= 0 && stepI < L.length) i = stepI;
    i = i < 0 ? 0 : (i + d + L.length) % L.length;
    stepI = i; playRadio(L[i].u, L[i].n);
  }
  function toggleRadio() {
    if (!rd.src) {
      if (S.radio) playRadio(S.radio, S.rname); else if (S.st.length || PRESETS.length) { var L0 = S.st.length ? S.st : PRESETS; playRadio(L0[0].u, L0[0].n); } else status("Choose a station");
      return;
    }
    if (S.mode !== "radio") { only("radio"); rd.play().catch(function () { }); } else if (rd.paused) rd.play().catch(function () { }); else rd.pause();
  }
  rd.addEventListener("playing", function () { status("Radio playing"); });
  rd.addEventListener("waiting", function () { if (S.mode === "radio") status("Buffering…"); });
  rd.addEventListener("error", function () { if (S.mode === "radio") status("Can't play this station"); });
  window.azRadio = { toggle: toggleRadio, step: stepStation, playing: function () { return S.mode === "radio" && !rd.paused; }, on: function (fn) { ["play", "pause", "playing", "ended", "error"].forEach(function (e) { rd.addEventListener(e, fn); }); } };

  /* ---- sleep timer, share ---- */
  function setSleep(min) { S.sleepEnd = min ? Date.now() + min * 60000 : 0; status(min ? "Sleep in " + min + " min" : "Sleep timer off"); tick(); }
  function share() {
    var u = location.href, t = TITLE;
    if (S.tab === "youtube" && S.yid) { u = "https://youtu.be/" + S.yid; t = S.ytTitle || t; }
    else if (S.tab === "radio" && S.rname) t = S.rname + " · " + TITLE;
    if (navigator.share) { navigator.share({ title: t, text: t, url: u }).catch(function () { }); }
    else { try { navigator.clipboard.writeText(u); status("Link copied"); } catch (e) { status("Sharing not supported"); } }
  }

  /* ---- lists ---- */
  function row(on, num, text, sub, act, i, heart) {
    return '<div class="azm-row' + (on ? " on" : "") + '" data-am="' + act + '" data-i="' + i + '"><span class="azm-n">' + num + '</span><span class="azm-tx"><b>' + esc(text) + "</b>" + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</span>" + (heart || "") + "</div>";
  }
  function drawList() {
    var q = $("#am-ls"); if (!q) return; var h = "", i;
    if (S.tab === "mp3") {
      if (!S.files.length) h = '<div class="azm-empty">No songs yet. Tap + to choose songs from your phone.</div>';
      else {
        var f = S.flt.toLowerCase();
        for (i = 0; i < S.files.length; i++) { if (f && S.files[i].name.toLowerCase().indexOf(f) < 0) continue; h += row(i === S.fi, i === S.fi ? "♫" : i + 1, S.files[i].name, "", "mplay", i); }
        if (!h) h = '<div class="azm-empty">No match.</div>';
      }
    } else if (S.tab === "youtube") {
      if (!yh.length) h = '<div class="azm-empty">Videos you play appear here.</div>';
      else for (i = 0; i < yh.length; i++) h += row(yh[i].id === S.yid, yh[i].id === S.yid ? "▶" : i + 1, yh[i].t || "youtu.be/" + yh[i].id, "", "yhist", i);
    } else {
      for (i = 0; i < S.st.length; i++) {
        var s = S.st[i], sub = [s.cn, s.b ? s.b + " kbps" : "", s.k].filter(Boolean).join(" · ");
        h += row(s.u === S.radio, flag(s.cc), s.n, sub, "rst", i, '<button type="button" class="azm-hb' + (isFav(s.u) ? " on" : "") + '" data-am="rfav" data-i="' + i + '" aria-label="Favorite">' + ic("heart") + "</button>");
      }
      if (S.stLoading) h += '<div class="azm-empty">Loading stations…</div>';
      else if (!S.st.length) h = '<div class="azm-empty">' + esc(S.stMsg || "No stations found.") + "</div>";
      else if (S.stMsg && S.st.length && S.stMsg.indexOf("Offline") === 0) h = '<div class="azm-empty">' + esc(S.stMsg) + "</div>" + h;
      if (S.stMore && !S.stLoading) h += '<button type="button" class="azm-pill azm-more" data-am="rmore">Load more stations</button>';
    }
    q.innerHTML = h;
  }

  /* ---- screen ---- */
  function bars(n) { var h = ""; for (var i = 0; i < n; i++) h += '<i style="--d:' + (((i * 7) % 13) / 13 * 0.9).toFixed(2) + 's"></i>'; return h; }
  function ring() { var h = ""; for (var i = 0; i < 60; i++) h += '<i style="--r:' + (i * 6) + "deg;--d:" + (((i * 11) % 17) / 17 * 0.8).toFixed(2) + "s;--h:" + (0.6 + ((i * 13) % 9) / 9 * 1.3).toFixed(2) + '"></i>'; return h; }
  function html() {
    var chips = CHIPS.map(function (c) { return '<button type="button" class="azm-chip" data-am="rchip" data-k="' + esc(c[0]) + '">' + esc(c[1]) + "</button>"; }).join("");
    return '<div class="azm" id="am-root" data-t="youtube"><h2 class="azm-title">Azmari Music Center</h2><div class="card azm-card">' +
      '<div class="azm-bar1"><div class="azm-tabs">' +
      '<button type="button" data-am="tab" data-v="youtube">' + IC_YT + "<span>YouTube</span></button>" +
      '<button type="button" data-am="tab" data-v="mp3">' + ic("note") + "<span>MP3</span></button>" +
      '<button type="button" data-am="tab" data-v="radio">' + IC_TW + "<span>FM Radio</span></button></div>" +
      '<button type="button" class="azm-gear" data-am="gear" aria-label="Settings">' + ic("gear") + "</button></div>" +

      '<div class="azm-set azm-hid" id="am-set"><b>Sleep timer</b><div class="azm-chips">' +
      '<button type="button" class="azm-chip" data-am="sleep" data-m="0">Off</button><button type="button" class="azm-chip" data-am="sleep" data-m="15">15 min</button><button type="button" class="azm-chip" data-am="sleep" data-m="30">30 min</button><button type="button" class="azm-chip" data-am="sleep" data-m="60">60 min</button></div>' +
      '<b>Clean up</b><div class="azm-chips"><button type="button" class="azm-chip" data-am="mclear">Clear MP3 list</button><button type="button" class="azm-chip" data-am="yclear">Clear YouTube history</button><button type="button" class="azm-chip" data-am="fclear">Clear favorites</button></div></div>' +

      '<div class="azm-pn"><div class="azm-top">' +
      '<div class="azm-dw"><div class="azm-ring">' + ring() + '</div><div class="azm-disc"><div class="azm-swirl"></div>' + ic("note") + "</div></div>" +
      '<div class="azm-info"><div class="azm-badges"><span class="azm-hd" id="am-hd">HD</span><button type="button" class="azm-ib" data-am="full" aria-label="Fullscreen">' + ic("full") + "</button></div>" +
      '<div class="azm-name"><span class="azm-pi">' + ic("play") + "</span><b>" + TITLE + "</b></div>" +
      '<div class="azm-sub">Enjoy the best Ethiopian Music</div>' +
      '<div class="azm-tm"><span id="am-tc">00:00 / 00:00</span><span class="azm-st" id="am-st">Ready</span></div>' +
      '<div class="azm-eqd">' + bars(16) + "</div></div></div>" +
      '<div class="azm-prog"><input class="azm-rg" id="am-bar" type="range" min="0" max="1000" value="0" aria-label="Seek"></div>' +
      '<div class="azm-ctl">' +
      '<button type="button" class="azm-r" id="am-shuf" data-am="shuf" aria-label="Shuffle">' + ic("shuffle") + "</button>" +
      '<button type="button" class="azm-r" data-am="prev" aria-label="Previous">' + ic("prev") + "</button>" +
      '<button type="button" class="azm-play" id="am-play" data-am="play" data-s="0" aria-label="Play or pause">' + ic("play") + "</button>" +
      '<button type="button" class="azm-r" data-am="next" aria-label="Next">' + ic("next") + "</button>" +
      '<button type="button" class="azm-r" id="am-rep" data-am="rep" aria-label="Repeat">' + ic("repeat") + "</button></div>" +
      '<div class="azm-vol"><button type="button" id="am-mute" data-am="mute" data-s="0" aria-label="Mute">' + ic("vol") + '</button><input class="azm-rg" id="am-vol" type="range" min="0" max="1" step="0.01" value="0.8" aria-label="Volume"></div></div>' +

      '<div id="am-p-youtube"><div class="azm-video" id="am-vw"><div id="am-yt"></div></div><p class="azm-hint" id="am-ymeta"></p></div>' +

      '<div class="azm-tb"><button type="button" class="azm-pill" data-am="plist">' + ic("list") + '<span id="am-plbl">Playlist</span>' + ic("chev") + "</button>" +
      '<div class="azm-pill azm-srch">' + ic("search") + '<input id="am-s" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Paste YouTube link…"><button type="button" class="azm-gob" data-am="go" aria-label="Go">' + ic("go") + "</button></div>" +
      '<label class="azm-pill azm-sq s-mp3" aria-label="Add songs"><input type="file" id="am-files" accept="audio/*" multiple hidden>' + ic("add") + "</label>" +
      '<button type="button" class="azm-pill azm-sq s-rd" id="am-slot-r" data-am="slot" aria-label="Favorites">' + ic("star") + "</button>" +
      '<button type="button" class="azm-pill azm-sq s-yt" data-am="yclear" aria-label="Clear history">' + ic("trash") + "</button>" +
      '<button type="button" class="azm-pill azm-sq" data-am="share" aria-label="Share">' + ic("share") + "</button></div>" +

      '<div id="am-p-radio" class="azm-hid"><div class="azm-chips azm-scroll">' + chips + '</div><select id="am-cc" class="azm-sel" aria-label="Country"><option value="">🌍 All countries (worldwide)</option><option value="ET">🇪🇹 Ethiopia</option></select></div>' +
      '<div class="azm-ls" id="am-ls"></div>' +

      '<div class="azm-np"><div class="azm-eqd azm-eqs">' + bars(6) + '</div><div class="azm-t"><b>Now Playing:</b> <span id="am-nt">Azmari Music</span></div>' +
      '<button type="button" id="am-heart" data-am="heart" aria-label="Favorite station">' + ic("heart") + "</button>" +
      '<button type="button" id="am-moon" data-am="moon" data-m="" aria-label="Sleep timer">' + ic("moon") + "</button>" +
      '<button type="button" data-am="plist" aria-label="Playlist">' + ic("list") + "</button></div>" +
      '<div class="azm-note" id="am-note"></div></div></div>';
  }
  function setP(el) { if (el) el.style.setProperty("--p", (Number(el.value) / (Number(el.max) || 1) * 100) + "%"); }
  function setTab(t) {
    S.tab = t; S.flt = "";
    var root = $("#am-root"); if (root) root.setAttribute("data-t", t);
    var s = $("#am-s"); if (s) { s.value = ""; s.placeholder = PH[t]; }
    ["youtube", "radio"].forEach(function (n) { var p = $("#am-p-" + n); if (p) p.classList.toggle("azm-hid", n !== t); });
    var bs = D.querySelectorAll('[data-am="tab"]');
    for (var i = 0; i < bs.length; i++) bs[i].classList.toggle("on", bs[i].getAttribute("data-v") === t);
    var pl = $("#am-plbl"); if (pl) pl.textContent = t === "youtube" ? "History" : t === "radio" ? "Stations" : "Playlist";
    var nt = $("#am-note"); if (nt) nt.textContent = NOTE[t];
    if (t === "youtube" && S.yid && !S.yt) ytMount(false);
    if (t === "radio") { loadCountries(); if (!S.st.length && !S.stLoading) loadStations(true); syncRadioUi(); }
    drawList(); tick();
  }
  function mount(root) {
    root.innerHTML = html();
    var v = $("#am-vol"); if (v) { v.value = vol; setP(v); }
    fillCountries();
    S.yt = null; setTab(S.tab);
  }
  function doGo() {
    var s = $("#am-s"), v = s ? s.value.trim() : "";
    if (S.tab === "youtube") loadVideo(v);
    else if (S.tab === "radio") {
      if (/^https?:\/\//i.test(v)) playRadio(v, "");
      else { S.stQuery = v; S.stView = "country"; S.chip = ""; syncRadioUi(); loadStations(true); }
    }
  }

  /* ---- events ---- */
  D.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-am]"); if (!b) return;
    var a = b.getAttribute("data-am"), i = +b.getAttribute("data-i");
    if (a === "tab") setTab(b.getAttribute("data-v"));
    else if (a === "gear") { var g = $("#am-set"); if (g) g.classList.toggle("azm-hid"); }
    else if (a === "sleep") setSleep(+b.getAttribute("data-m"));
    else if (a === "moon") { var steps = [0, 15, 30, 60], cur = S.sleepEnd ? Math.round((S.sleepEnd - Date.now()) / 60000) : 0, nx = 0; if (!S.sleepEnd) nx = 15; else if (cur <= 15) nx = 30; else if (cur <= 30) nx = 60; else nx = 0; setSleep(steps.indexOf(nx) >= 0 ? nx : 0); }
    else if (a === "plist") { var l = $("#am-ls"); if (l) l.classList.toggle("azm-hid"); }
    else if (a === "go") doGo();
    else if (a === "play") {
      if (S.tab === "youtube") { if (!S.yt || !S.yt.getPlayerState) { var s = $("#am-s"); if (s && s.value.trim()) doGo(); else if (S.yid) ytMount(true); else status("Paste a YouTube link"); return; } try { if (S.yt.getPlayerState() === 1) S.yt.pauseVideo(); else { only("yt"); S.yt.playVideo(); } } catch (x) { } }
      else if (S.tab === "mp3") { if (!S.files.length) { status("Add songs with +"); return; } if (S.mode !== "mp3" || !mp.src) playMp3(S.fi < 0 ? 0 : S.fi); else if (mp.paused) mp.play().catch(function () { }); else mp.pause(); }
      else toggleRadio();
    }
    else if (a === "prev") {
      if (S.tab === "youtube") { try { if (S.yt) S.yt.seekTo(Math.max(0, S.yt.getCurrentTime() - 10), true); } catch (x) { } }
      else if (S.tab === "mp3") { if (mp.currentTime > 3) mp.currentTime = 0; else playMp3(nextIdx(-1, false)); }
      else stepStation(-1);
    }
    else if (a === "next") {
      if (S.tab === "youtube") { try { if (S.yt) S.yt.seekTo(S.yt.getCurrentTime() + 10, true); } catch (x) { } }
      else if (S.tab === "mp3") playMp3(nextIdx(1, false));
      else stepStation(1);
    }
    else if (a === "shuf") { if (S.tab === "mp3") S.shuf = !S.shuf; }
    else if (a === "rep") { if (S.tab === "mp3") S.rep = S.rep === "all" ? "one" : S.rep === "one" ? "off" : "all"; persist(); }
    else if (a === "mute") { var sl = $("#am-vol"); if (sl) { if (vol > 0) { lastVol = vol; sl.value = 0; } else sl.value = lastVol; sl.dispatchEvent(new Event("input", { bubbles: true })); } }
    else if (a === "share") share();
    else if (a === "full") { var vw = $("#am-vw"); if (vw && vw.classList.contains("show")) { var f = vw.requestFullscreen || vw.webkitRequestFullscreen; if (f) try { f.call(vw); } catch (x) { } } else status("Load a YouTube video first"); }
    else if (a === "mplay") playMp3(i);
    else if (a === "mclear") clearMp3();
    else if (a === "yhist") { if (yh[i]) { var s2 = $("#am-s"); if (s2) s2.value = ""; loadVideo("https://youtu.be/" + yh[i].id); } }
    else if (a === "yclear") { yh = []; persist(); drawList(); status("History cleared"); }
    else if (a === "fclear") { fav = []; persist(); if (S.stView === "fav") S.st = []; drawList(); status("Favorites cleared"); }
    else if (a === "rst") { if (S.st[i]) playRadio(S.st[i].u, S.st[i].n); }
    else if (a === "rfav") toggleFav(S.st[i]);
    else if (a === "heart") {
      if (S.tab !== "radio" && !S.radio) { status("Favorites are for radio stations"); return; }
      if (!S.radio) { status("Pick a station first"); return; }
      var cs = null; for (var j = 0; j < S.st.length; j++) if (S.st[j].u === S.radio) cs = S.st[j];
      toggleFav(cs || { n: S.rname, u: S.radio, cc: "", cn: "", b: 0, k: "" });
    }
    else if (a === "rmore") loadStations(false);
    else if (a === "slot" || a === "rchip") {
      var k = a === "slot" ? (S.stView === "fav" ? "et" : "fav") : b.getAttribute("data-k"), s3 = $("#am-s");
      S.stQuery = ""; if (s3) s3.value = "";
      if (k === "et") { S.stView = "country"; S.stCC = "ET"; }
      else if (k === "world") { S.stView = "country"; S.stCC = ""; }
      else if (k === "fav") S.stView = "fav";
      else { S.stView = "country"; S.stCC = ""; S.stQuery = k; if (s3) s3.value = k; }
      S.chip = k; syncRadioUi(); persist(); loadStations(true);
    }
    tick();
  });
  D.addEventListener("change", function (e) {
    var t = e.target; if (!t) return;
    if (t.id === "am-cc") { S.stCC = t.value; S.stView = "country"; S.chip = S.stCC === "ET" ? "et" : S.stCC === "" && !S.stQuery ? "world" : ""; persist(); syncRadioUi(); loadStations(true); return; }
    if (t.id !== "am-files") return;
    var fl = Array.prototype.slice.call(t.files || []);
    fl.forEach(function (f) { if (/^audio\//.test(f.type) || /\.(mp3|m4a|aac|wav|ogg|flac)$/i.test(f.name)) S.files.push({ name: f.name.replace(/\.[^.]+$/, ""), url: URL.createObjectURL(f) }); });
    t.value = ""; drawList();
    if (S.files.length && S.mode !== "mp3") playMp3(S.fi < 0 ? 0 : S.fi);
  });
  D.addEventListener("input", function (e) {
    var t = e.target; if (!t) return;
    if (t.id === "am-vol") {
      vol = Number(t.value); mp.volume = vol; rd.volume = vol; setP(t);
      try { if (S.yt && S.yt.setVolume) S.yt.setVolume(vol * 100); } catch (x) { }
      persist();
    } else if (t.id === "am-bar") {
      S.drag = true; clearTimeout(S.dt); setP(t);
      if (S.tab === "mp3") { if (isFinite(mp.duration) && mp.duration > 0) mp.currentTime = t.value / 1000 * mp.duration; }
      else if (S.tab === "youtube") { try { var d = S.yt.getDuration(); if (d > 0) S.yt.seekTo(t.value / 1000 * d, true); } catch (x) { } }
      S.dt = setTimeout(function () { S.drag = false; }, 600);
    } else if (t.id === "am-s") {
      var v = t.value;
      if (S.tab === "mp3") { S.flt = v; drawList(); }
      else if (S.tab === "radio") {
        clearTimeout(S.qt); if (/^https?:/i.test(v.trim())) return;
        S.qt = setTimeout(function () { S.stQuery = v.trim(); S.stView = "country"; S.chip = ""; syncRadioUi(); loadStations(true); }, 450);
      }
    }
  });
  D.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" || !e.target || e.target.id !== "am-s") return;
    clearTimeout(S.qt); doGo();
  });

  /* ---- state refresh and lock-screen state ---- */
  function tick() {
    try {
      if ("mediaSession" in navigator) {
        var on = S.mode === "mp3" ? !mp.paused : S.mode === "radio" ? !rd.paused : false;
        navigator.mediaSession.playbackState = (S.mode === "mp3" || S.mode === "radio") ? (on ? "playing" : "paused") : "none";
        if (S.mode === "mp3" && isFinite(mp.duration) && mp.duration > 0 && navigator.mediaSession.setPositionState) navigator.mediaSession.setPositionState({ duration: mp.duration, position: Math.min(mp.currentTime, mp.duration), playbackRate: 1 });
      }
    } catch (e) { }
    if (S.sleepEnd && Date.now() >= S.sleepEnd) { stopAll(); S.sleepEnd = 0; status("Sleep timer finished"); }
    var root = $("#am-root");
    if (!root) { if (S.mode === "yt") S.mode = ""; S.yt = null; return; }
    try { if (S.yt && S.yt.getCurrentTime) S.ytT = S.yt.getCurrentTime(); } catch (e) { }
    var tp = tabPlaying();
    root.classList.toggle("play", anyPlaying());
    var pb = $("#am-play"), ps = tp ? "1" : "0";
    if (pb && pb.getAttribute("data-s") !== ps) { pb.setAttribute("data-s", ps); pb.innerHTML = ic(tp ? "pause" : "play"); pb.classList.toggle("on", tp); }
    /* progress and time */
    var bar = $("#am-bar"), tc = $("#am-tc"), dur = 0, pos = 0, live = S.tab === "radio";
    if (S.tab === "mp3") { dur = mp.duration; pos = mp.currentTime; }
    else if (S.tab === "youtube") { try { if (S.yt && S.yt.getDuration) { dur = S.yt.getDuration(); pos = S.yt.getCurrentTime(); } } catch (e) { } }
    if (bar && tc) {
      if (live) { tc.textContent = tp ? "● LIVE" : "LIVE"; bar.disabled = true; bar.value = tp ? 1000 : 0; }
      else {
        bar.disabled = !(dur > 0 && isFinite(dur));
        if (!S.drag) bar.value = (dur > 0 && isFinite(dur)) ? Math.round(pos / dur * 1000) : 0;
        tc.textContent = fmt(pos) + " / " + fmt(dur);
      }
      setP(bar);
    }
    var hd = $("#am-hd"), hv = S.tab === "youtube" ? "HD" : S.tab === "mp3" ? "MP3" : "LIVE"; if (hd && hd.textContent !== hv) hd.textContent = hv;
    var nm = S.tab === "mp3" ? (S.fi >= 0 && S.files[S.fi] ? S.files[S.fi].name : "No songs yet") : S.tab === "radio" ? (S.rname || "Pick a station") : (S.ytTitle || (S.yid ? "YouTube video" : "Paste a YouTube link"));
    var nt = $("#am-nt"); if (nt && nt.textContent !== nm) nt.textContent = nm;
    var sh = $("#am-shuf"), rp = $("#am-rep"), m3 = S.tab === "mp3";
    if (sh) { sh.classList.toggle("on", m3 && S.shuf); sh.classList.toggle("dim", !m3); }
    if (rp) { rp.classList.toggle("on", m3 && S.rep !== "off"); rp.classList.toggle("one", m3 && S.rep === "one"); rp.classList.toggle("dim", !m3); }
    var ht = $("#am-heart"); if (ht) ht.classList.toggle("on", !!S.radio && isFav(S.radio));
    var mo = $("#am-moon"); if (mo) { mo.classList.toggle("on", !!S.sleepEnd); var mm = S.sleepEnd ? Math.max(1, Math.ceil((S.sleepEnd - Date.now()) / 60000)) + "m" : ""; if (mo.getAttribute("data-m") !== mm) mo.setAttribute("data-m", mm); }
    var mu = $("#am-mute"), ms = vol === 0 ? "1" : "0"; if (mu && mu.getAttribute("data-s") !== ms) { mu.setAttribute("data-s", ms); mu.innerHTML = ic(vol === 0 ? "mute" : "vol"); }
  }
  setInterval(tick, 500);

  /* ---- style ---- */
  var css = D.createElement("style"); css.id = "azm-css";
  css.textContent =
    ".azm{padding-bottom:20px;color:#eaf4ff}.azm-title{margin:4px 0 14px}.azm-card{padding:14px}.azi{width:20px;height:20px;display:block;flex:none}.azm button{font-family:inherit}" +
    ".azm-hid{display:none!important}" +
    ".azm-bar1{display:flex;gap:8px;align-items:center;margin-bottom:12px}" +
    ".azm-tabs{flex:1;min-width:0;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px;border-radius:24px;background:linear-gradient(180deg,#030816,#071a44);border:1.5px solid #1d7dff;box-shadow:0 0 14px rgba(30,125,255,.55),inset 0 0 12px rgba(30,125,255,.25)}" +
    ".azm-tabs button{display:flex;align-items:center;justify-content:center;gap:6px;padding:10px 2px;border-radius:20px;border:1.5px solid transparent;background:transparent;color:#dcebff;font-weight:700;font-size:13px;cursor:pointer;white-space:nowrap}" +
    ".azm-tabs button .azi{width:18px;height:18px}.azm-tabs button.on{background:linear-gradient(180deg,#0e3a9c,#0a1f63);border-color:#4cc3ff;color:#fff;box-shadow:0 0 14px rgba(60,200,255,.8),inset 0 0 10px rgba(80,200,255,.4)}" +
    ".azm-gear{width:46px;height:46px;flex:none;border-radius:50%;display:grid;place-items:center;padding:0;border:1.5px solid #1d7dff;background:radial-gradient(circle,#0b2a70,#030816);color:#fff;cursor:pointer;box-shadow:0 0 12px rgba(30,125,255,.6)}" +
    ".azm-set{padding:12px;border-radius:16px;border:1.5px solid #1d7dff;background:#030a24;margin-bottom:12px;display:grid;gap:8px}.azm-set b{font-size:13px;color:#7fd3ff}" +
    ".azm-chips{display:flex;gap:6px;flex-wrap:wrap}.azm-scroll{flex-wrap:nowrap;overflow-x:auto;padding:2px 0 6px;margin-top:10px;-webkit-overflow-scrolling:touch}" +
    ".azm-chip{flex:none;padding:8px 12px;border-radius:16px;border:1.5px solid #1d5fd0;background:#04122e;color:#dcebff;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap}.azm-chip.on{border-color:#27e1ff;color:#27e1ff;box-shadow:0 0 10px rgba(39,225,255,.6)}" +
    ".azm-sel{width:100%;margin:4px 0 0;padding:12px;border-radius:14px;border:1.5px solid #1d7dff;background:#04122e;color:#fff;font-size:14px}" +
    /* player panel */
    ".azm-pn{position:relative;border-radius:24px;padding:12px 12px 12px;background:linear-gradient(135deg,#03091c 0,#061638 60%,#0a2260 100%);border:1.5px solid #1d7dff;box-shadow:0 0 18px rgba(30,125,255,.55),inset 0 0 22px rgba(30,125,255,.18);overflow:hidden}" +
    ".azm-top{display:flex;gap:10px;align-items:center}.azm-dw{position:relative;width:124px;height:124px;flex:none}" +
    ".azm-ring{position:absolute;inset:0}.azm-ring i{position:absolute;left:50%;top:50%;width:3px;height:16px;margin:-8px 0 0 -1.5px;border-radius:2px;background:linear-gradient(#27e1ff,#2b6bff 60%,#8a4bff);transform:rotate(var(--r)) translateY(-54px) scaleY(.4);animation:azbar .9s ease-in-out infinite;animation-delay:var(--d);animation-play-state:paused;opacity:.95}" +
    ".azm.play .azm-ring i,.azm.play .azm-eqd i,.azm.play .azm-swirl{animation-play-state:running}" +
    "@keyframes azbar{0%,100%{transform:rotate(var(--r)) translateY(-54px) scaleY(.4)}50%{transform:rotate(var(--r)) translateY(-54px) scaleY(var(--h))}}" +
    ".azm-disc{position:absolute;left:17px;top:17px;width:90px;height:90px;border-radius:50%;display:grid;place-items:center;overflow:hidden;color:#d6efff;background:radial-gradient(circle at 35% 30%,#2a7bff 0,#0a2a8f 45%,#030a24 100%);border:3px solid #2aa6ff;box-shadow:0 0 18px rgba(40,170,255,.9),inset 0 0 18px rgba(0,0,0,.7)}" +
    ".azm-swirl{position:absolute;inset:-2px;border-radius:50%;background:conic-gradient(from 0deg,rgba(60,200,255,0),rgba(60,200,255,.65),rgba(60,100,255,0) 38%,rgba(130,80,255,.55) 68%,rgba(60,200,255,0));animation:azspin 5s linear infinite;animation-play-state:paused}@keyframes azspin{to{transform:rotate(360deg)}}" +
    ".azm-disc .azi{position:relative;width:46px;height:46px;filter:drop-shadow(0 0 8px #3cc8ff)}" +
    ".azm-info{position:relative;flex:1;min-width:0;align-self:stretch;display:flex;flex-direction:column;justify-content:center;gap:5px}" +
    ".azm-badges{position:absolute;top:0;right:0;display:flex;gap:6px;align-items:center}.azm-hd{padding:5px 9px;border-radius:12px;font-size:12px;font-weight:800;color:#fff;border:1.5px solid #2a7bff;background:#030816;box-shadow:0 0 8px rgba(40,130,255,.7)}" +
    ".azm-ib{width:30px;height:30px;border-radius:9px;border:1.5px solid #27e1ff;background:#03162e;color:#27e1ff;display:grid;place-items:center;padding:0;cursor:pointer}.azm-ib .azi{width:16px;height:16px}" +
    ".azm-name{display:flex;align-items:center;gap:7px;padding-right:86px;margin-top:34px}.azm-pi{width:24px;height:24px;border-radius:7px;display:grid;place-items:center;flex:none;background:linear-gradient(180deg,#2a8cff,#0a46c8);border:1px solid #6fd0ff;color:#fff}.azm-pi .azi{width:14px;height:14px}" +
    ".azm-name b{font-size:21px;line-height:1.2;color:#27e1ff;background:linear-gradient(90deg,#27e1ff,#fff);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;white-space:nowrap}" +
    ".azm-sub{font-size:12px;font-style:italic;color:#bcd6ff}.azm-tm{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:700;flex-wrap:wrap}.azm-st{font-size:11px;font-weight:600;color:#2fe0a0;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".azm-eqd{display:flex;align-items:flex-end;gap:3px;height:24px}.azm-eqd i{flex:1;max-width:7px;height:20%;border-radius:2px;background:linear-gradient(#27e1ff,#1e5bff);animation:azeq .8s ease-in-out infinite alternate;animation-delay:var(--d);animation-play-state:paused}@keyframes azeq{from{height:15%}to{height:100%}}" +
    ".azm-prog{margin:12px 2px 2px}" +
    ".azm-rg{-webkit-appearance:none;appearance:none;width:100%;height:24px;background:transparent;margin:0;--p:0%;outline:0}" +
    ".azm-rg::-webkit-slider-runnable-track{height:7px;border-radius:6px;background:linear-gradient(90deg,#27e1ff var(--p),rgba(40,100,255,.35) var(--p));box-shadow:0 0 10px rgba(40,170,255,.55)}" +
    ".azm-rg::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;margin-top:-6.5px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#6fd8ff 45%,#1e7bff);box-shadow:0 0 12px #27e1ff}" +
    ".azm-rg::-moz-range-track{height:7px;border-radius:6px;background:rgba(40,100,255,.35)}.azm-rg::-moz-range-progress{height:7px;border-radius:6px;background:#27e1ff}.azm-rg::-moz-range-thumb{width:20px;height:20px;border:0;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#6fd8ff 45%,#1e7bff);box-shadow:0 0 12px #27e1ff}" +
    ".azm-rg:disabled{opacity:.7}" +
    ".azm-ctl{display:flex;justify-content:center;align-items:center;gap:10px;margin:6px 0 4px}" +
    ".azm-r{width:48px;height:48px;flex:none;border-radius:50%;border:1.5px solid #1d7dff;background:radial-gradient(circle at 50% 28%,#0f3a9e,#030a24 80%);color:#eaf6ff;display:grid;place-items:center;padding:0;cursor:pointer;position:relative;box-shadow:0 0 12px rgba(30,125,255,.55),inset 0 0 8px rgba(80,180,255,.3);transition:transform .12s}.azm-r:active{transform:scale(.92)}" +
    ".azm-r.dim{opacity:.35}.azm-r.on{border-color:#27e1ff;color:#27e1ff;box-shadow:0 0 14px rgba(39,225,255,.9),inset 0 0 8px rgba(80,180,255,.3)}.azm-r.one::after{content:'1';position:absolute;right:12px;top:9px;font-size:9px;font-weight:800;color:#27e1ff}" +
    ".azm-play{position:relative;width:78px;height:78px;flex:none;border-radius:50%;border:0;padding:0;display:grid;place-items:center;color:#fff;cursor:pointer;background:radial-gradient(circle at 50% 30%,#8aeaff 0,#1aa8ff 36%,#0a52e0 76%,#0a2a8f 100%);box-shadow:0 0 0 3px #04122e,0 0 0 5px #25b5ff,0 0 0 8px rgba(37,181,255,.25),0 10px 28px rgba(0,120,255,.65),inset 0 2px 6px rgba(255,255,255,.75),inset 0 -8px 14px rgba(0,30,120,.55);transition:transform .12s}" +
    ".azm-play::before{content:'';position:absolute;top:5px;left:14%;width:72%;height:44%;border-radius:50% 50% 60% 60%/70% 70% 40% 40%;background:linear-gradient(rgba(255,255,255,.7),rgba(255,255,255,0))}" +
    ".azm-play:active{transform:scale(.93)}.azm-play .azi{position:relative;width:36px;height:36px;filter:drop-shadow(0 2px 3px rgba(0,30,110,.7))}" +
    ".azm-play.on::after{content:'';position:absolute;inset:-9px;border-radius:50%;border:2px solid rgba(39,225,255,.7);animation:azpulse 1.6s ease-out infinite}@keyframes azpulse{from{transform:scale(.92);opacity:.9}to{transform:scale(1.18);opacity:0}}" +
    ".azm-vol{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:6px}.azm-vol button{border:0;background:none;color:#eaf6ff;padding:4px;cursor:pointer}.azm-vol .azi{width:24px;height:24px}.azm-vol input{width:60%;max-width:240px}" +
    /* youtube video */
    ".azm-video{display:none;aspect-ratio:16/9;background:#000;border-radius:16px;overflow:hidden;margin:12px 0 0;position:relative;border:1.5px solid #1d7dff}.azm-video.show{display:block}.azm-video iframe,#am-yt{width:100%;height:100%;border:0}.azm-hint{font-size:12px;color:#ffb4b4;margin:6px 4px 0}.azm-hint:empty{display:none}" +
    /* toolbar */
    ".azm-tb{display:flex;gap:8px;margin:12px 0 0;align-items:center}" +
    ".azm-pill{height:46px;border-radius:24px;border:1.5px solid #1d7dff;background:linear-gradient(180deg,#030a24,#07163a);color:#fff;box-shadow:0 0 12px rgba(30,125,255,.5);display:flex;align-items:center;gap:6px;padding:0 12px;font-weight:700;font-size:13px;cursor:pointer;flex:none}" +
    ".azm-pill .azi{width:18px;height:18px}.azm-srch{flex:1;min-width:0;padding:0 4px 0 12px;cursor:text}.azm-srch input{flex:1;min-width:0;background:transparent;border:0;outline:0;color:#fff;font-size:14px;height:100%;padding:0}.azm-srch input::placeholder{color:#7f9bc9}" +
    ".azm-gob{width:34px;height:34px;border-radius:50%;border:0;padding:0;background:linear-gradient(135deg,#27e1ff,#1e6bff);color:#fff;display:grid;place-items:center;cursor:pointer;flex:none}.azm-gob .azi{width:16px;height:16px}" +
    ".azm-sq{width:46px;padding:0;justify-content:center}.azm-sq.on{border-color:#27e1ff;color:#27e1ff}" +
    ".azm .s-mp3,.azm .s-rd,.azm .s-yt{display:none}.azm[data-t=mp3] .s-mp3,.azm[data-t=radio] .s-rd,.azm[data-t=youtube] .s-yt{display:flex}" +
    /* list */
    ".azm-ls{margin-top:12px;max-height:320px;overflow-y:auto;-webkit-overflow-scrolling:touch}" +
    ".azm-row{display:flex;align-items:center;gap:10px;padding:10px;border-radius:14px;border:1.5px solid rgba(29,125,255,.45);background:#04122e;margin-bottom:7px;cursor:pointer}.azm-row.on{border-color:#27e1ff;box-shadow:0 0 10px rgba(39,225,255,.5)}" +
    ".azm-n{width:30px;text-align:center;color:#27e1ff;font-weight:700;font-size:16px;flex:none}.azm-tx{flex:1;min-width:0;display:flex;flex-direction:column}.azm-tx b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:600}.azm-tx small{color:#8fb0e0;font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".azm-hb{width:36px;height:36px;flex:none;border:0;border-radius:50%;background:transparent;color:#4d6a9b;display:grid;place-items:center;padding:0;cursor:pointer}.azm-hb.on{color:#27e1ff}.azm-empty{color:#8fb0e0;font-size:13px;text-align:center;padding:14px}.azm-more{width:100%;justify-content:center;margin-top:4px}" +
    /* now playing bar */
    ".azm-np{display:flex;align-items:center;gap:6px;margin-top:12px;padding:8px 8px 8px 14px;border-radius:28px;border:1.5px solid #1d7dff;background:linear-gradient(180deg,#030a24,#071a44);box-shadow:0 0 14px rgba(30,125,255,.55)}" +
    ".azm-eqs{width:42px;flex:none;height:26px}.azm-t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}.azm-t b{color:#27e1ff;font-weight:700}" +
    ".azm-np button{position:relative;width:40px;height:40px;flex:none;border-radius:50%;border:1.5px solid #1d7dff;background:radial-gradient(circle at 50% 30%,#0f3a9e,#030a24 80%);color:#8fb4e8;display:grid;place-items:center;padding:0;cursor:pointer}.azm-np button.on{color:#27e1ff;border-color:#27e1ff;box-shadow:0 0 10px rgba(39,225,255,.8)}" +
    "#am-moon[data-m]:not([data-m='']):after{content:attr(data-m);position:absolute;bottom:-5px;right:-4px;font-size:9px;font-weight:800;background:#27e1ff;color:#03162e;border-radius:8px;padding:1px 4px}" +
    ".azm-note{font-size:12px;color:#8fb0e0;line-height:1.6;padding:11px;border-radius:14px;border:1px solid rgba(29,125,255,.4);margin-top:12px}";
  D.head.appendChild(css);

  /* ---- register in the app ---- */
  var tries = 0;
  function reg() {
    if (typeof V === "undefined" || !V) { if (++tries < 80) setTimeout(reg, 100); return; }
    var prev = V.more;
    V.more = function () { return prev() + '<button type="button" class="sec" data-go="azmusic"><span class="ic">🎧</span><b>' + TITLE + "</b></button>"; };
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

/* v1: screen lock on the corner button (replaces fullscreen) */
;(function () {
  if (window.__azLock) return; window.__azLock = 1;
  var A = 'width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var OPEN = '<svg ' + A + '><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.4-2"/></svg>';
  var SHUT = '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  var st = document.createElement("style");
  st.textContent =
    "#azlk{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;background:rgba(2,8,24,.02);touch-action:none;-webkit-user-select:none;user-select:none;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:calc(70px + env(safe-area-inset-bottom,0px))}" +
    "#azlk .h{color:#cfeaff;font:600 13px system-ui,sans-serif;margin-bottom:14px;opacity:.4;transition:opacity .25s;text-shadow:0 1px 4px #000}" +
    "#azlk .h.on{opacity:1}" +
    "#azlk .b{position:relative;box-sizing:border-box;width:72px;height:72px;border-radius:50%;border:2px solid #27c9fb;background:rgba(6,20,58,.88);color:#27c9fb;display:flex;align-items:center;justify-content:center;box-shadow:0 0 18px rgba(39,201,251,.55);touch-action:none;padding:0}" +
    "#azlk .b .i{width:30px;height:30px}" +
    "#azlk .b .r{position:absolute;left:-2px;top:-2px;width:72px;height:72px;pointer-events:none}";
  document.head.appendChild(st);

  var ov = null, wl = null, raf = 0, t0 = 0, ring = null, hint = null, ht = 0;

  function wake() { try { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (s) { wl = s; }).catch(function () { }); } catch (e) { } }
  function unwake() { try { if (wl) { wl.release().catch(function () { }); wl = null; } } catch (e) { } }
  function flash() { if (!hint) return; hint.classList.add("on"); clearTimeout(ht); ht = setTimeout(function () { if (hint) hint.classList.remove("on"); }, 1200); }
  function tick() {
    var p = Math.min(1, (Date.now() - t0) / 1500);
    if (ring) ring.style.strokeDashoffset = 213.6 * (1 - p);
    if (p >= 1) { unlock(); return; }
    raf = requestAnimationFrame(tick);
  }
  function startHold() { t0 = Date.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
  function stopHold() { cancelAnimationFrame(raf); if (ring) ring.style.strokeDashoffset = 213.6; }
  function onPop(e) { if (!ov) return; e.stopImmediatePropagation(); try { history.pushState(null, "", location.href); } catch (x) { } flash(); }
  function onVis() { if (ov && document.visibilityState === "visible") wake(); }
  function block(e) { e.preventDefault(); e.stopPropagation(); }

  function lock() {
    if (ov) return;
    ov = document.createElement("div"); ov.id = "azlk";
    ov.innerHTML = '<div class="h">Hold the padlock to unlock</div><button type="button" class="b" aria-label="Hold to unlock">' + SHUT +
      '<svg class="r" viewBox="0 0 72 72"><circle cx="36" cy="36" r="34" fill="none" stroke="#27c9fb" stroke-width="3" stroke-dasharray="213.6" stroke-dashoffset="213.6" transform="rotate(-90 36 36)"/></svg></button>';
    hint = ov.querySelector(".h"); ring = ov.querySelector("circle");
    var b = ov.querySelector(".b");
    ["touchstart", "touchmove", "touchend", "click", "contextmenu", "wheel"].forEach(function (n) { ov.addEventListener(n, block, { passive: false }); });
    ov.addEventListener("pointerdown", function (e) { if (!e.target.closest(".b")) flash(); });
    b.addEventListener("pointerdown", function () { flash(); startHold(); });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (n) { b.addEventListener(n, stopHold); });
    document.body.appendChild(ov);
    try { history.pushState(null, "", location.href); } catch (x) { }
    window.addEventListener("popstate", onPop, true);
    document.addEventListener("visibilitychange", onVis);
    wake(); flash();
  }
  function unlock() {
    stopHold();
    window.removeEventListener("popstate", onPop, true);
    document.removeEventListener("visibilitychange", onVis);
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    ov = null; ring = null; hint = null; unwake();
  }

  window.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-am="full"]');
    if (!b) return;
    e.stopImmediatePropagation(); e.preventDefault(); lock();
  }, true);

  function fix() {
    var l = document.querySelectorAll('[data-am="full"]:not([data-azlk])'), i;
    for (i = 0; i < l.length; i++) { l[i].setAttribute("data-azlk", "1"); l[i].innerHTML = OPEN; l[i].setAttribute("aria-label", "Screen lock"); }
  }
  new MutationObserver(fix).observe(document.documentElement, { childList: true, subtree: true });
  fix();
})();
