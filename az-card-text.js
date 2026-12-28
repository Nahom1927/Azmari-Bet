/* AZCARDTEXT: translates the Artist label and tier badge. Text only. */
(function () {
  var LG = ['en','am','om','so','ti','ar','zh','fr','es'];
  var A = ['Artist','አርቲስት','Artistii','Fanaanka','ኣርቲስት','الفنان','艺术家','Artiste','Artista'];
  var T = {
    Silver: ['Silver','ብር ደረጃ','Meetii','Qalin','ብሩር','فضي','银牌','Argent','Plata'],
    Gold: ['Gold','ወርቅ','Warqee','Dahab','ወርቂ','ذهبي','金牌','Or','Oro'],
    Platinum: ['Platinum','ፕላቲነም','Pilaatiniyeemii','Balaatiniyam','ፕላቲነም','بلاتيني','铂金','Platine','Platino'],
    Bronze: ['Bronze','ነሐስ','Naasii','Maar','ነሃስ','برونزي','铜牌','Bronze','Bronce'],
    Basic: ['Basic','መሠረታዊ',"Bu'uura",'Aasaasi','መሰረታዊ','أساسي','基础','Basique','Básico']
  };
  var RX = new RegExp('^(\\s*)(' + A.join('|') + ')(\\s*[:：])');
  function run() {
    var l = 'en';
    try { l = lang; } catch (e) {}
    if (l === 'sgw') l = 'am';
    var i = Math.max(0, LG.indexOf(l)), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      if (/^(SCRIPT|STYLE|TEXTAREA|OPTION|BUTTON)$/.test(n.parentNode.nodeName)) continue;
      var v = n.nodeValue, out = v.replace(RX, function (m, a, b, c) { return a + A[i] + c; });
      var en = v === n.__ctOut ? n.__ct : v.trim();
      if (T.hasOwnProperty(en)) { out = v.replace(v.trim(), T[en][i]); n.__ct = en; n.__ctOut = out; }
      if (out !== v) n.nodeValue = out;
    }
  }
  setInterval(run, 700);
  run();
})();
