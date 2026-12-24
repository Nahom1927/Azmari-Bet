/* AZSTORETEXT: translates the Store top buttons. Text only. */
(function () {
  var LG = ['am','om','so','ti','ar','zh','fr','es'];
  var T = {
    'Sell': ['ሽጥ','Gurguri','Iibi','ሽጥ','بيع','出售','Vendre','Vender'],
    'Chats': ['ውይይቶች','Haasawa','Sheekooyinka','ዕላላት','المحادثات','聊天','Discussions','Chats'],
    'My ads': ['የእኔ ማስታወቂያዎች','Beeksisa koo','Xayeysiisyadayda','መፋለጢታተይ','إعلاناتي','我的广告','Mes annonces','Mis anuncios']
  };
  function run() {
    var l = 'en';
    try { l = lang; } catch (e) {}
    if (l === 'sgw') l = 'am';
    var i = LG.indexOf(l);
    document.querySelectorAll('button, a[class*="azs"]').forEach(function (b) {
      var w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        var v = n.nodeValue, m = /^(\s*(?:[+＋]\s*)?)([\s\S]*?)(\s*)$/.exec(v);
        var en = v === n.__stOut ? n.__st : m[2];
        if (!T.hasOwnProperty(en)) continue;
        var out = m[1] + (i < 0 ? en : T[en][i]) + m[3];
        n.__st = en; n.__stOut = out;
        if (out !== v) n.nodeValue = out;
      }
    });
  }
  setInterval(run, 700);
  run();
})();
