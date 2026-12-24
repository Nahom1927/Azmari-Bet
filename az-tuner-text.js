/* AZTUNERTEXT: translates tuner instrument names. Text only. */
(function () {
  var LG = ['am','om','so','ti','ar','zh','fr','es'];
  var T = {
    Guitar: ['ጊታር','Gitaarii','Gitaar','ጊታር','غيتار','吉他','Guitare','Guitarra'],
    Bass: ['ቤዝ','Beezii','Bees','ቤዝ','باس','贝斯','Basse','Bajo'],
    Krar: ['ክራር','Kiraara','Kiraar','ክራር','كرار','克拉尔琴','Krar','Krar'],
    Begena: ['በገና','Beeganaa','Begena','በገና','بيغينا','贝格纳琴','Begena','Begena']
  };
  function run() {
    var l = 'en';
    try { l = lang; } catch (e) {}
    if (l === 'sgw') l = 'am';
    var i = LG.indexOf(l), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      if (/^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(n.parentNode.nodeName)) continue;
      var v = n.nodeValue, en = v === n.__tuOut ? n.__tu : v;
      var m = /^(\s*)(Guitar|Bass|Krar|Begena)(\s+(?:\d|[A-G]\d\s*[–-]\s*[A-G]\d)\s*)$/.exec(en);
      if (!m) continue;
      var out = i < 0 ? en : m[1] + T[m[2]][i] + m[3];
      n.__tu = en; n.__tuOut = out;
      if (out !== v) n.nodeValue = out;
    }
  }
  setInterval(run, 700);
  run();
})();
