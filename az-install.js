/* Install popup for azmari.online visitors. Slides up politely, returns a few times, never shown inside the app. */
(function () {
  "use strict";
  /* PUT THE APK DOWNLOAD LINK HERE (a GitHub Release file). Empty = only the browser's own install prompt. */
  var APK_URL = "";
  var FIRST_MS = 5000, REPEAT_MS = 60000, MAX_SHOWS = 20, KEY = "az-install-done", CNT = "az-install-n";
  var D = document, W = window, UA = navigator.userAgent || "";

  if (!/(^|\.)azmari\.online$/i.test(location.hostname)) return;
  if (W.Capacitor && W.Capacitor.isNativePlatform && W.Capacitor.isNativePlatform()) return;
  if ((W.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone) return;
  var android = /Android/i.test(UA), ios = /iPhone|iPad|iPod/i.test(UA);
  if (!android && !ios) return;
  try { var t = +localStorage.getItem(KEY); if (t && Date.now() - t < 7 * 864e5) return; } catch (e) {}

  var shows = 0;
  try { shows = +sessionStorage.getItem(CNT) || 0; } catch (e) {}
  var deferred = null, box = null, timer = 0;
  W.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; });
  W.addEventListener("appinstalled", function () { finish(); });

  var st = D.createElement("style");
  st.textContent =
    "#azin{position:fixed;left:12px;right:12px;bottom:12px;z-index:100001;max-width:460px;margin:0 auto;padding:16px;border-radius:20px;" +
    "color:#eaf6ff;font:14px/1.45 system-ui,sans-serif;border:1px solid rgba(120,215,255,.65);" +
    "background:linear-gradient(160deg,rgba(18,52,120,.94),rgba(5,16,48,.96));-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);" +
    "box-shadow:0 10px 40px rgba(0,0,0,.55),0 0 24px rgba(39,196,255,.35),inset 0 1px 0 rgba(255,255,255,.35);" +
    "transform:translateY(130%);opacity:0;transition:transform .5s cubic-bezier(.2,.9,.3,1.2),opacity .4s}" +
    "#azin.on{transform:none;opacity:1}" +
    "#azin .r{display:flex;gap:12px;align-items:center}" +
    "#azin .ic{flex:none;width:48px;height:48px;border-radius:14px;display:grid;place-items:center;font:800 24px system-ui;color:#fff;" +
    "background:linear-gradient(145deg,#27c4ff,#0a4fd6);box-shadow:0 0 14px rgba(39,196,255,.7)}" +
    "#azin b{display:block;font-size:16px;color:#fff}#azin small{opacity:.8;display:block}" +
    "#azin .bt{display:flex;gap:10px;margin-top:14px}" +
    "#azin button{flex:1;padding:12px;border-radius:12px;font:700 15px system-ui;cursor:pointer;border:1px solid rgba(120,215,255,.6);background:transparent;color:#cfeeff}" +
    "#azin button.go{flex:2;border:0;color:#fff;background:linear-gradient(135deg,#27c4ff,#0a66ff);box-shadow:0 4px 16px rgba(10,102,255,.6);animation:azinp 2.2s ease-in-out 1s infinite}" +
    "@keyframes azinp{0%,100%{box-shadow:0 4px 16px rgba(10,102,255,.6)}50%{box-shadow:0 4px 26px rgba(39,196,255,.95)}}" +
    "@media (prefers-reduced-motion:reduce){#azin{transition:opacity .2s}#azin button.go{animation:none}}" +
    "#azin .h{margin-top:10px;font-size:12px;opacity:.75}";
  D.head.appendChild(st);

  function el(tag, cls, text) { var e = D.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function close(cb) {
    if (!box) return;
    box.classList.remove("on");
    var b = box; box = null;
    setTimeout(function () { b.remove(); if (cb) cb(); }, 550);
  }
  function finish() {
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
    clearTimeout(timer); close();
  }
  function later() {
    close();
    clearTimeout(timer);
    if (shows < MAX_SHOWS) timer = setTimeout(show, REPEAT_MS);
  }
  function show() {
    if (box) return;
    if (D.hidden) { timer = setTimeout(show, 5000); return; }
    if (!(ios || deferred || APK_URL)) { if (shows < MAX_SHOWS) timer = setTimeout(show, REPEAT_MS); return; }
    shows++;
    try { sessionStorage.setItem(CNT, String(shows)); } catch (e) {}
    box = el("div"); box.id = "azin"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Get the Azmari app");
    var r = el("div", "r"), tx = el("div");
    r.appendChild(el("div", "ic", "A"));
    tx.appendChild(el("b", "", "Get the Azmari app"));
    tx.appendChild(el("small", "", ios ? "Add Azmari to your home screen for one-tap access." : "Faster, full screen, and one tap from your home screen."));
    r.appendChild(tx); box.appendChild(r);
    var bt = el("div", "bt"), no = el("button", "", "Not now"), go;
    no.type = "button"; no.onclick = later;
    bt.appendChild(no);
    if (ios) {
      go = el("button", "go", "Got it"); go.type = "button"; go.onclick = finish;
      bt.appendChild(go); box.appendChild(bt);
      box.appendChild(el("div", "h", "Tap the Share button in Safari, then choose \u201cAdd to Home Screen\u201d."));
    } else {
      go = el("button", "go", "Install"); go.type = "button";
      go.onclick = function () {
        if (deferred) {
          deferred.prompt();
          deferred.userChoice.then(function (c) { deferred = null; if (c && c.outcome === "accepted") finish(); else later(); });
        } else {
          W.location.href = APK_URL; finish();
        }
      };
      bt.appendChild(go); box.appendChild(bt);
      if (!deferred) box.appendChild(el("div", "h", "After the download, open the file and allow \u201cInstall unknown apps\u201d if Android asks."));
    }
    D.body.appendChild(box);
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (box) box.classList.add("on"); }); });
  }
  function start() { timer = setTimeout(show, shows ? REPEAT_MS : FIRST_MS); }
  if (D.readyState === "complete") start(); else W.addEventListener("load", start);
})();
