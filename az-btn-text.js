/* AZBTNTEXT: translates card button words. Text only. */
(function () {
  var LG = ['am','om','so','ti','ar','zh','fr','es'];
  var T = {
    'Chat': ['ውይይት','Haasaa','Sheeko','ዕላል','دردشة','聊天','Discuter','Chat'],
    'Reserve': ['ቦታ ያስይዙ','Qabadhu','Qabso','ቦታ ሓዝ','احجز','预订','Réserver','Reservar'],
    'Booking': ['ቦታ ማስያዝ','Qabannaa','Ballan','ምትሓዝ','حجز','预订','Réservation','Reserva'],
    'Group': ['ቡድን','Garee','Koox','ጉጅለ','مجموعة','群组','Groupe','Grupo'],
    'Call Now': ['አሁን ደውል','Amma bilbili','Hadda wac','ሕጂ ደውል','اتصل الآن','立即致电','Appeler','Llamar ahora']
  };
  function run() {
    var l = 'en';
    try { l = lang; } catch (e) {}
    if (l === 'sgw') l = 'am';
    var i = LG.indexOf(l);
    document.querySelectorAll('.evx-tabs button, .bnd-tabs button, .az-callnow, .azb-acts > *').forEach(function (b) {
      if (!b.querySelector('svg')) return;
      var w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        var v = n.nodeValue, en = v === n.__btOut ? n.__bt : v.trim();
        if (!T.hasOwnProperty(en)) continue;
        var out = v.replace(v.trim(), i < 0 ? en : T[en][i]);
        n.__bt = en; n.__btOut = out;
        if (out !== v) n.nodeValue = out;
      }
    });
  }
  setInterval(run, 700);
  run();
})();
