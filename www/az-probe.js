/* TEMP probe: lists what appears and disappears during startup */
(function () {
  var t0 = Date.now(), out = [];
  function tag(n) {
    return (n.tagName || "").toLowerCase() + (n.id ? "#" + n.id : "") + (typeof n.className === "string" && n.className ? "." + n.className.trim().replace(/\s+/g, ".") : "");
  }
  function pick(n) {
    if (n.nodeType !== 1) return false;
    var t = (n.textContent || "").trim();
    return /^(BUTTON|A)$/.test(n.tagName) || n.getAttribute("role") === "dialog" || (t.length > 0 && t.length < 300 && n.querySelector && !!n.querySelector("button,a,input"));
  }
  function note(sign, n) {
    if (out.length > 80 || !pick(n)) return;
    var pos = ""; try { pos = getComputedStyle(n).position; } catch (e) {}
    out.push(sign + " " + (Date.now() - t0) + "ms " + tag(n) + " pos:" + pos + " \"" + (n.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40) + "\"");
  }
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      [].forEach.call(m.addedNodes, function (n) { note("+", n); });
      [].forEach.call(m.removedNodes, function (n) { note("-", n); });
    });
  }).observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(function () { console.log("AZPROBE\n" + out.join("\n")); }, 6000);
})();
