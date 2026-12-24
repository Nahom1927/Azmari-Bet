/* AZEVTITLE: translates event template titles. Text only. */
(function () {
  var LG = ['am','om','so','ti','ar','zh','fr','es'];
  var T = {
"Movie":["ፊልም","Fiilmii","Filim","ፊልም","فيلم","电影","Film","Película"],
"Hotel":["ሆቴል","Hoteela","Hudheel","ሆቴል","فندق","酒店","Hôtel","Hotel"],
"Restaurant":["ምግብ ቤት","Mana nyaataa","Maqaaxi","ቤት መግቢ","مطعم","餐厅","Restaurant","Restaurante"],
"Bar":["ባር","Baarii","Baar","ባር","حانة","酒吧","Bar","Bar"],
"Siga bet (ሥጋ ቤት)":["ሥጋ ቤት","Mana foonii","Dukaanka hilibka","እንዳ ስጋ","محل لحوم","肉馆","Boucherie","Carnicería"],
"Room reservation":["ክፍል ማስያዝ","Kutaa qabachuu","Qabsashada qolka","ክፍሊ ምትሓዝ","حجز غرفة","房间预订","Réservation de chambre","Reserva de habitación"],
    'Concert / Music': ['ኮንሰርት / ሙዚቃ','Konsartii / Muuziqaa','Bandhig / Muusik','ኮንሰርት / ሙዚቃ','حفلة / موسيقى','音乐会 / 音乐','Concert / Musique','Concierto / Música'],
    'Wedding / Party': ['ሠርግ / ድግስ',"Gaa'ela / Affeerraa",'Aroos / Xaflad','መርዓ / ድግስ','زفاف / حفلة','婚礼 / 派对','Mariage / Fête','Boda / Fiesta'],
    'Sports': ['ስፖርት','Ispoortii','Isboorti','ስፖርት','رياضة','体育','Sports','Deportes'],
    'Workshop / Training': ['ወርክሾፕ / ስልጠና','Workishooppii / Leenjii','Aqoon-isweydaarsi / Tababar','ዎርክሾፕ / ስልጠና','ورشة / تدريب','研讨会 / 培训','Atelier / Formation','Taller / Capacitación'],
    'Religious / Cultural': ['ሃይማኖታዊ / ባህላዊ','Amantii / Aadaa','Diin / Dhaqan','ሃይማኖታዊ / ባህላዊ','ديني / ثقافي','宗教 / 文化','Religieux / Culturel','Religioso / Cultural'],
    'Business / Expo': ['ንግድ / ኤክስፖ','Daldala / Ekispoo','Ganacsi / Bandhig','ንግዲ / ኤክስፖ','أعمال / معرض','商业 / 展会','Affaires / Salon','Negocios / Feria']
  };
  function run() {
    var l = 'en';
    try { l = lang; } catch (e) {}
    if (l === 'sgw') l = 'am';
    var i = LG.indexOf(l), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      if (/^(SCRIPT|STYLE|TEXTAREA|OPTION|BUTTON)$/.test(n.parentNode.nodeName)) continue;
      var v = n.nodeValue, en = v === n.__evOut ? n.__ev : v.trim();
      if (!T.hasOwnProperty(en)) continue;
      var out = v.replace(v.trim(), i < 0 ? en : T[en][i]);
      n.__ev = en; n.__evOut = out;
      if (out !== v) n.nodeValue = out;
    }
  }
  setInterval(run, 700);
  run();
})();
