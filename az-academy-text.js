/* AZACADEMYTEXT: translates Academy text. Text only. */
(function () {
  var LG = ['am','om','so','ti','ar','zh','fr','es'], D = {};
  var hold = 0;
  `Morning|ጠዋት|Ganama|Subax|ንግሆ|صباحًا|上午|Matin|Mañana
Afternoon|ከሰዓት|Waaree booda|Galab|ድሕሪ ቐትሪ|بعد الظهر|下午|Après-midi|Tarde
Evening|ማታ|Galgala|Fiid|ምሸት|مساءً|晚上|Soir|Noche
Weekend|ቅዳሜና እሁድ|Dhuma torbanii|Dhammaadka toddobaadka|ቀዳምን ሰንበትን|نهاية الأسبوع|周末|Week-end|Fin de semana
Main instrument / major course|ዋና መሣሪያ / ዋና ኮርስ|Meeshaa ijoo / koorsii guddaa|Qalabka koowaad / koorsada weyn|ቀንዲ መሳርሒ / ቀንዲ ኮርስ|الآلة الرئيسية / التخصص|主修乐器 / 主修课程|Instrument principal / cours majeur|Instrumento principal / curso principal
Choose the instrument or voice you will study as your main specialization. Your instructor will use this selection to tailor your practical lessons.|እንደ ዋና ሙያዎ የሚማሩትን መሣሪያ ወይም ድምፅ ይምረጡ። አስተማሪዎ የተግባር ትምህርቶችዎን ለማዘጋጀት ይህን ምርጫ ይጠቀማል።|Meeshaa yookiin sagalee akka ogummaa ijootti barattu filadhu. Barsiisaan kee barnoota qabatamaa kee qopheessuuf filannoo kana fayyadama.|Dooro qalabka ama codka aad u baran doonto takhasuskaaga koowaad. Macallinkaagu wuxuu doorashadan u isticmaali doonaa casharradaada ficilka ah.|ከም ቀንዲ ሞያኻ እትመሃሮ መሳርሒ ወይ ድምፂ ምረጽ። መምህርካ ናይ ግብሪ ትምህርትኻ ንምድላው ነዚ ምርጫ ክጥቀመሉ እዩ።|اختر الآلة أو الصوت الذي ستدرسه كتخصص رئيسي. سيستخدم مدربك هذا الاختيار لتصميم دروسك العملية.|请选择作为主修方向的乐器或声乐。导师将根据您的选择安排实践课程。|Choisissez l'instrument ou la voix comme spécialité principale. Votre instructeur adaptera vos cours pratiques à ce choix.|Elige el instrumento o la voz como especialidad principal. Tu instructor adaptará tus clases prácticas a esta elección.
Under 18? A parent or guardian phone number is needed. ID: kebele ID, school ID or passport.|ዕድሜዎ ከ18 በታች ነው? የወላጅ ወይም የአሳዳጊ ስልክ ቁጥር ያስፈልጋል። መታወቂያ፦ የቀበሌ መታወቂያ፣ የትምህርት ቤት መታወቂያ ወይም ፓስፖርት።|Umuriin kee 18 gadii? Lakkoofsi bilbilaa maatii yookiin guddistuu barbaachisaadha. Eenyummeessaa: waraqaa gandaa, kan mana barumsaa yookiin paaspoortii.|Ma ka yar tahay 18? Lambarka waalidka ama mas'uulka ayaa loo baahan yahay. Aqoonsi: kaarka kebele, kaarka dugsiga ama baasaboor.|ዕድሜኻ ትሕቲ 18 ድዩ? ቁጽሪ ስልኪ ወላዲ ወይ ኣዕባዪ የድሊ። መንነት፦ ናይ ቀበሌ መንነት፣ ናይ ቤት ትምህርቲ መንነት ወይ ፓስፖርት።|أقل من 18 سنة؟ يلزم رقم هاتف أحد الوالدين أو ولي الأمر. الهوية: بطاقة القبلي أو المدرسة أو جواز السفر.|未满18岁？需提供父母或监护人电话号码。证件：居民证、学生证或护照。|Moins de 18 ans ? Le téléphone d'un parent ou tuteur est requis. Pièce : carte de kebele, carte scolaire ou passeport.|¿Menor de 18? Se necesita el teléfono de un padre o tutor. Identificación: carné de kebele, escolar o pasaporte.
Description (about you, max 300 characters)|መግለጫ (ስለ እርስዎ፣ እስከ 300 ፊደላት)|Ibsa (waa'ee kee, hanga qubee 300)|Sharaxaad (adiga kugu saabsan, ugu badnaan 300 xaraf)|መግለጺ (ብዛዕባኻ፣ ክሳብ 300 ፊደላት)|الوصف (عنك، بحد أقصى 300 حرف)|简介（关于您，最多300字）|Description (sur vous, 300 caractères max.)|Descripción (sobre ti, máx. 300 caracteres)
Location (area or town)|ቦታ (ሰፈር ወይም ከተማ)|Bakka (naannoo yookiin magaalaa)|Goobta (xaafad ama magaalo)|ቦታ (ከባቢ ወይ ከተማ)|الموقع (المنطقة أو المدينة)|所在地（地区或城镇）|Lieu (quartier ou ville)|Ubicación (zona o ciudad)
Subjects|የትምህርት ዓይነቶች|Gosa barnootaa|Maaddooyinka|ዓይነታት ትምህርቲ|المواد|科目|Matières|Materias
Instructors|አስተማሪዎች|Barsiisota|Macallimiinta|መምህራን|المدربون|导师|Instructeurs|Instructores
My profile|የእኔ መገለጫ|Piroofaayilii koo|Astaantayda|ናተይ መገለጺ|ملفي الشخصي|我的资料|Mon profil|Mi perfil
Tap to add your photo.|ፎቶዎን ለመጨመር ይንኩ።|Suuraa kee dabaluuf tuqi.|Taabo si aad sawirkaaga ugu darto.|ስእልኻ ንምውሳኽ ጠውቕ።|اضغط لإضافة صورتك.|点击添加照片。|Touchez pour ajouter votre photo.|Toca para añadir tu foto.
Lead|ዋና|Hangafa|Hormuud|ዋና|رئيسي|主讲|Principal|Principal
Traditional|ባህላዊ|Aadaa|Dhaqameed|ባህላዊ|تقليدية|传统乐器|Traditionnels|Tradicionales
Strings|የክር መሣሪያዎች|Meeshaalee ribuu|Qalabka xargaha|መሳርሒታት ገመድ|الآلات الوترية|弦乐器|Cordes|Cuerdas
Wind and brass|የትንፋሽ መሣሪያዎች|Meeshaalee afuufaa|Qalabka neefta|መሳርሒታት ትንፋስ|آلات النفخ|管乐器|Vents et cuivres|Vientos y metales
Keys and percussion|የቁልፍና የምት መሣሪያዎች|Kiiboordii fi rukuttaa|Kiiboodh iyo garaac|ኪቦርድን ወቕዕን|المفاتيح والإيقاع|键盘与打击乐|Claviers et percussions|Teclados y percusión
Voice|ድምፅ|Sagalee|Cod|ድምፂ|الصوت|声乐|Voix|Voz
Vocal|ድምፃዊ|Sirbaa|Heesid|ድምጻዊ|غناء|演唱|Chant|Canto
Krar|ክራር|Kiraara|Kiraar|ክራር|كرار|克拉尔琴|Krar|Krar
Masinko|ማሲንቆ|Masinqoo|Masinqo|ማሲንቆ|ماسنكو|马辛科琴|Masinko|Masinko
Washint|ዋሽንት|Ulullee|Washint|ሻምብቆ|واشنت|瓦辛特笛|Washint|Washint
Begena|በገና|Beeganaa|Begena|በገና|بيغينا|贝格纳琴|Begena|Begena
Kebero|ከበሮ|Dibbee|Durbaan|ከበሮ|كبرو|凯贝罗鼓|Kebero|Kebero
Violin|ቫዮሊን|Vaayoliinii|Fiyooliin|ቫዮሊን|كمان|小提琴|Violon|Violín
Cello|ቼሎ|Cheelloo|Jello|ቸሎ|تشيلو|大提琴|Violoncelle|Violonchelo
Guitar|ጊታር|Gitaarii|Gitaar|ጊታር|غيتار|吉他|Guitare|Guitarra
Bass guitar|ቤዝ ጊታር|Gitaarii beezii|Gitaar bees|ቤዝ ጊታር|غيتار باس|贝斯吉他|Guitare basse|Bajo eléctrico
Bass|ቤዝ|Beezii|Bees|ቤዝ|باس|贝斯|Basse|Bajo
Saxophone|ሳክስፎን|Saaksofoonii|Saksofoon|ሳክስፎን|ساكسفون|萨克斯|Saxophone|Saxofón
Trumpet|ትራምፔት|Tiraampeetii|Turumbo|ትራምፔት|بوق|小号|Trompette|Trompeta
Flute|ዋሽንት|Ulullee|Siin-baar|ፍሉት|ناي|长笛|Flûte|Flauta
Clarinet|ክላርኔት|Kilaarineetii|Kilaarinet|ክላርኔት|كلارينيت|单簧管|Clarinette|Clarinete
Trombone|ትሮምቦን|Tiroomboonii|Tarombon|ትሮምቦን|ترومبون|长号|Trombone|Trombón
Piano|ፒያኖ|Piyaanoo|Biyaano|ፒያኖ|بيانو|钢琴|Piano|Piano
Keyboard|ኪቦርድ|Kiiboordii|Kiiboodh|ኪቦርድ|لوحة المفاتيح|电子琴|Clavier|Teclado
Drums|ድራም|Dibbee|Durbaanno|ከበሮታት|طبول|架子鼓|Batterie|Batería
Accordion|አኮርዲዮን|Akkoordiyoonii|Akordiyon|ኣኮርድዮን|أكورديون|手风琴|Accordéon|Acordeón
University|ዩኒቨርሲቲ|Yuunivarsiitii|Jaamacad|ዩኒቨርሲቲ|جامعة|大学|Université|Universidad
Adult|አዋቂ|Ga'eessa|Qof weyn|ዓቢ|بالغ|成人|Adulte|Adulto`.split('\n').forEach(function (r) { var p = r.split('|'); D[p[0].toLowerCase()] = p.slice(1); });
  var AND = [' እና ',' fi ',' iyo ',' ከምኡውን ',' و','和',' et ',' y '];
  var YEARS = ['{n} ዓመት','Waggaa {n}','{n} sano','{n} ዓመት','{n} سنوات','{n}年','{n} ans','{n} años'];
  var GRADES = ['ከ{n} ክፍል','Kutaa {n}','Fasalka {n}','ክፍሊ {n}','الصفوف {n}','{n}年级','Classes {n}','Grados {n}'];
  function one(t, i) {
    var k = t.replace(/\s+/g, ' ').toLowerCase(), m;
    if ((m = /^([\d,]+) birr \/ (\d+) months?$/i.exec(t))) return ['{p} ብር / {n} ወር','Birrii {p} / ji’a {n}','{p} birr / {n} bilood','{p} ብር / {n} ወርሒ','{p} بر / {n} أشهر','{p}比尔 / {n}个月','{p} birrs / {n} mois','{p} birr / {n} meses'][i].replace('{p}', m[1]).replace('{n}', m[2]);
    if (D.hasOwnProperty(k)) return D[k][i];
    if ((m = /^(\d+) years?$/i.exec(t))) return YEARS[i].replace('{n}', m[1]);
    if ((m = /^Grades (\d+\s*[–-]\s*\d+)$/i.exec(t))) return GRADES[i].replace('{n}', m[1]);
    var p = t.split(' and ');
    if (p.length === 2 && D.hasOwnProperty(p[0].toLowerCase()) && D.hasOwnProperty(p[1].toLowerCase()))
      return D[p[0].toLowerCase()][i] + AND[i] + D[p[1].toLowerCase()][i];
    return t;
  }
  function run() {
    if (Date.now() < hold) return;
    var l = 'en';
    try { l = lang; } catch (e) {}
    if (l === 'sgw') l = 'am';
    var i = LG.indexOf(l), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      if (/^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(n.parentNode.nodeName)) continue;
      if (n.__ac === undefined || n.nodeValue !== n.__acv) n.__ac = n.nodeValue;
      var m = /^([^A-Za-z0-9]*)([\s\S]*?)(\s*)$/.exec(n.__ac);
      var out = i < 0 ? n.__ac : m[1] + m[2].split(' · ').map(function (x) { return one(x, i); }).join(' · ') + m[3];
      if (out !== n.nodeValue) n.nodeValue = out;
      n.__acv = out;
    }
  }
  document.addEventListener('click', function (ev) {
    if (!ev.target.closest || !ev.target.closest('button, label, [role="button"], input')) return;
    hold = Date.now() + 300;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) if (n.__ac !== undefined && n.nodeValue === n.__acv) n.nodeValue = n.__acv = n.__ac;
    setTimeout(run, 350);
  }, true);
  setInterval(run, 700);
  run();
})();
