/* AZSTORETEXT v2: translates Store buttons, categories and search hint. Text only. */
(function () {
  var LG = ['am','om','so','ti','ar','zh','fr','es'];
  var T = {
"Contact":["አግኙ","Qunnamaa","La xiriir","ርኸቡ","تواصل","联系","Contacter","Contactar"],
"Mark as sold":["ተሽጧል ብለው ምልክት ያድርጉ","Gurgurameera jedhi","U calaamadee in la iibiyay","ከም ዝተሸጠ ምልክት ግበር","تحديد كمباع","标记为已售","Marquer comme vendu","Marcar como vendido"],
"Audio":["የድምፅ መሣሪያዎች","Meeshaalee sagalee","Qalabka codka","መሳርሒታት ድምፂ","الصوتيات","音响设备","Audio","Audio"],
"Rental":["ኪራይ","Kiraa","Kiro","ክራይ","إيجار","租赁","Location","Alquiler"],
    'Sell': ['ሽጥ','Gurguri','Iibi','ሽጥ','بيع','出售','Vendre','Vender'],
    'Chats': ['ውይይቶች','Haasawa','Sheekooyinka','ዕላላት','المحادثات','聊天','Discussions','Chats'],
    'My ads': ['የእኔ ማስታወቂያዎች','Beeksisa koo','Xayeysiisyadayda','መፋለጢታተይ','إعلاناتي','我的广告','Mes annonces','Mis anuncios'],
    'All': ['ሁሉም','Hunda','Dhammaan','ኩሉ','الكل','全部','Tout','Todo'],
    'Keyboards': ['ኪቦርዶች','Kiiboordiiwwan','Kiiboodhyada','ኪቦርዳት','لوحات المفاتيح','键盘乐器','Claviers','Teclados'],
    'Strings': ['የክር መሣሪያዎች','Meeshaalee ribuu','Qalabka xargaha','መሳርሒታት ገመድ','الآلات الوترية','弦乐器','Cordes','Cuerdas'],
    'Traditional': ['ባህላዊ','Aadaa','Dhaqameed','ባህላዊ','تقليدية','传统乐器','Traditionnels','Tradicionales'],
    'Percussion': ['የምት መሣሪያዎች','Meeshaalee rukuttaa','Qalabka garaaca','መሳርሒታት ወቕዒ','الإيقاع','打击乐器','Percussions','Percusión'],
    'Wind': ['የትንፋሽ መሣሪያዎች','Meeshaalee afuufaa','Qalabka neefta','መሳርሒታት ትንፋስ','آلات النفخ','管乐器','Vents','Viento'],
    'What are you looking for?': ['ምን ይፈልጋሉ?','Maal barbaadda?','Maxaad raadinaysaa?','እንታይ ትደሊ?','عمّ تبحث؟','您在找什么？','Que cherchez-vous ?','¿Qué estás buscando?']
  };
  function tr(s, i) {
    var m = /^([^A-Za-z]*)([\s\S]*?)(\s*)$/.exec(s);
    return i >= 0 && T.hasOwnProperty(m[2]) ? m[1] + T[m[2]][i] + m[3] : s;
  }
  function run() {
    var l = 'en';
    try { l = lang; } catch (e) {}
    if (l === 'sgw') l = 'am';
    var i = LG.indexOf(l);
    document.querySelectorAll('button, [class*="azs"]').forEach(function (b) {
      var w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        if (/^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(n.parentNode.nodeName)) continue;
        if (n.__so === undefined || n.nodeValue !== n.__sv) n.__so = n.nodeValue;
        var out = tr(n.__so, i);
        if (out !== n.nodeValue) n.nodeValue = out;
        n.__sv = out;
      }
    });
    document.querySelectorAll('input[placeholder]').forEach(function (e) {
      if (e.__so === undefined || e.placeholder !== e.__sv) e.__so = e.placeholder;
      var out = tr(e.__so, i);
      if (out !== e.placeholder) e.placeholder = out;
      e.__sv = out;
    });
  }
  setInterval(run, 700);
  run();
})();
