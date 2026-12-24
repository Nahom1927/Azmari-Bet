(function () {
  if (location.search.indexOf('debug=1') < 0) return;
  var log = [];
  addEventListener('error', function (e) {
    var t = e.target;
    log.push(e.message ? e.message + ' @ ' + String(e.filename).split('/').pop() + ':' + e.lineno : 'failed to load ' + (t.src || t.href));
  }, true);
  addEventListener('unhandledrejection', function (e) { log.push('promise: ' + (e.reason && e.reason.message || e.reason)); });
  setTimeout(function () {
    var b = document.body, m = document.elementFromPoint(innerWidth / 2, innerHeight / 2), d = document.createElement('pre');
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;margin:0;padding:12px;overflow:auto;background:#fff;color:#000;font:12px monospace;white-space:pre-wrap';
    d.textContent = 'text length: ' + b.innerText.length + '\nbody: ' + getComputedStyle(b).display + ' ' + b.offsetHeight +
      '\nmiddle: ' + (m ? m.tagName + '#' + m.id + '.' + m.getAttribute('class') : 'nothing') +
      '\nerrors: ' + log.length + '\n' + log.slice(0, 15).join('\n');
    document.documentElement.appendChild(d);
  }, 10000);
})();
