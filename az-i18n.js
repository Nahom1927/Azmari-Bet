window.azPro=!/[?&]i18n=0/.test(location.search);
if(!window.azPro){
!function(){var LG=["am","om","so","ti","ar","zh","fr","es"],D={"Concert / Music":["ኮንሰርት / ሙዚቃ","Konsartii / Muuziqaa","Bandhig / Muusik","ኮንሰርት / ሙዚቃ","حفلة / موسيقى","音乐会 / 音乐","Concert / Musique","Concierto / Música"],"Wedding / Party":["ሠርግ / ድግስ","Gaa'ela / Affeerraa","Aroos / Xaflad","መርዓ / ድግስ","زفاف / حفلة","婚礼 / 派对","Mariage / Fête","Boda / Fiesta"],"Sports":["ስፖርት","Ispoortii","Isboorti","ስፖርት","رياضة","体育","Sports","Deportes"],"Workshop / Training":["ወርክሾፕ / ስልጠና","Workishooppii / Leenjii","Aqoon-isweydaarsi / Tababar","ዎርክሾፕ / ስልጠና","ورشة / تدريب","研讨会 / 培训","Atelier / Formation","Taller / Capacitación"],"Religious / Cultural":["ሃይማኖታዊ / ባህላዊ","Amantii / Aadaa","Diin / Dhaqan","ሃይማኖታዊ / ባህላዊ","ديني / ثقافي","宗教 / 文化","Religieux / Culturel","Religioso / Cultural"],"Business / Expo":["ንግድ / ኤክስፖ","Daldala / Ekispoo","Ganacsi / Bandhig","ንግዲ / ኤክስፖ","أعمال / معرض","商业 / 展会","Affaires / Salon","Negocios / Feria"],"Movie":["ፊልም","Fiilmii","Filim","ፊልም","فيلم","电影","Film","Película"],"Hotel":["ሆቴል","Hoteela","Hudheel","ሆቴል","فندق","酒店","Hôtel","Hotel"],"Restaurant":["ምግብ ቤት","Mana nyaataa","Maqaaxi","ቤት መግቢ","مطعم","餐厅","Restaurant","Restaurante"],"Bar":["ባር","Baarii","Baar","ባር","حانة","酒吧","Bar","Bar"],"Siga bet (ሥጋ ቤት)":["ሥጋ ቤት","Mana foonii","Dukaanka hilibka","እንዳ ስጋ","محل لحوم","肉馆","Boucherie","Carnicería"],"Room reservation":["ክፍል ማስያዝ","Kutaa qabachuu","Qabsashada qolka","ክፍሊ ምትሓዝ","حجز غرفة","房间预订","Réservation de chambre","Reserva de habitación"],"Silver":["ብር ደረጃ","Meetii","Qalin","ብሩር","فضي","银牌","Argent","Plata"],"Gold":["ወርቅ","Warqee","Dahab","ወርቂ","ذهبي","金牌","Or","Oro"],"Platinum":["ፕላቲነም","Pilaatiniyeemii","Balaatiniyam","ፕላቲነም","بلاتيني","铂金","Platine","Platino"],"Create account":["መለያ ፍጠር","Akaawuntii uumi","Samee akoon","ኣካውንት ፍጠር","إنشاء حساب","创建账户","Créer un compte","Crear cuenta"],"Log in":["ግባ","Seeni","Gal","እቶ","تسجيل الدخول","登录","Se connecter","Iniciar sesión"],"Log out":["ውጣ","Ba'i","Ka bax","ውጻእ","تسجيل الخروج","退出登录","Se déconnecter","Cerrar sesión"],"Forgot password?":["የይለፍ ቃል ረሳሁ?","Jecha darbii irraanfatte?","Ma illowday erayga sirta?","መሕለፊ ቃል ረሲዐ?","نسيت كلمة المرور؟","忘记密码？","Mot de passe oublié ?","¿Olvidaste tu contraseña?"],"Forgot password":["የይለፍ ቃል ረሳሁ","Jecha darbii irraanfatte","Illowday erayga sirta","መሕለፊ ቃል ረሲዐ","نسيت كلمة المرور","忘记密码","Mot de passe oublié","Olvidé mi contraseña"],"New here? Create account":["አዲስ ነዎት? መለያ ይፍጠሩ","Haaraa dha? Akaawuntii uumi","Cusub? Samee akoon","ሓድሽ ዲኹም? ኣካውንት ፍጠሩ","جديد هنا؟ أنشئ حسابًا","新用户？创建账户","Nouveau ? Créer un compte","¿Nuevo aquí? Crear cuenta"],"Already have an account? Log in":["መለያ አለዎት? ይግቡ","Akaawuntii qabda? Seeni","Akoon ma haysataa? Gal","ኣካውንት ኣለኩም ድዩ? እተዉ","لديك حساب؟ سجّل الدخول","已有账户？登录","Déjà un compte ? Se connecter","¿Ya tienes cuenta? Inicia sesión"],"Back to log in":["ወደ መግቢያ ተመለስ","Gara seensaatti deebi'i","Ku laabo gelitaanka","ናብ እቶት ተመለስ","العودة لتسجيل الدخول","返回登录","Retour à la connexion","Volver a iniciar sesión"],"Full name":["ሙሉ ስም","Maqaa guutuu","Magaca oo dhan","ምሉእ ስም","الاسم الكامل","姓名","Nom complet","Nombre completo"],Email:["ኢሜይል","Imeelii","Iimayl","ኢሜይል","البريد الإلكتروني","电子邮箱","E-mail","Correo electrónico"],"Email or phone":["ኢሜይል ወይም ስልክ","Imeelii yookaan bilbila","Iimayl ama taleefan","ኢሜይል ወይ ተሌፎን","البريد أو الهاتف","邮箱或手机号","E-mail ou téléphone","Correo o teléfono"],Phone:["ስልክ","Bilbila","Taleefan","ተሌፎን","الهاتف","手机号","Téléphone","Teléfono"],Password:["የይለፍ ቃል","Jecha darbii","Erayga sirta ah","መሕለፊ ቃል","كلمة المرور","密码","Mot de passe","Contraseña"],"Confirm password":["የይለፍ ቃል አረጋግጥ","Jecha darbii mirkaneessi","Xaqiiji erayga sirta","መሕለፊ ቃል ኣረጋግጽ","تأكيد كلمة المرور","确认密码","Confirmer le mot de passe","Confirmar contraseña"],"New password":["አዲስ የይለፍ ቃል","Jecha darbii haaraa","Erayga sirta ah ee cusub","ሓድሽ መሕለፊ ቃል","كلمة مرور جديدة","新密码","Nouveau mot de passe","Contraseña nueva"],"Current password":["የአሁኑ የይለፍ ቃል","Jecha darbii amma jiru","Erayga sirta ee hadda","ናይ ሕጂ መሕለፊ ቃል","كلمة المرور الحالية","当前密码","Mot de passe actuel","Contraseña actual"],"Change password":["የይለፍ ቃል ቀይር","Jecha darbii jijjiiri","Beddel erayga sirta","መሕለፊ ቃል ቀይር","تغيير كلمة المرور","修改密码","Changer le mot de passe","Cambiar contraseña"],"Create a strong password":["ጠንካራ የይለፍ ቃል ፍጠር","Jecha darbii cimaa uumi","Samee eray sir ah oo xoog leh","ጠንካራ መሕለፊ ቃል ፍጠር","أنشئ كلمة مرور قوية","创建强密码","Créez un mot de passe fort","Crea una contraseña segura"],"Send code":["ኮድ ላክ","Koodii ergi","Dir koodka","ኮድ ስደድ","إرسال الرمز","发送验证码","Envoyer le code","Enviar código"],"Send a new code":["አዲስ ኮድ ላክ","Koodii haaraa ergi","Dir koodh cusub","ሓድሽ ኮድ ስደድ","إرسال رمز جديد","重新发送验证码","Renvoyer un code","Enviar un código nuevo"],Verify:["አረጋግጥ","Mirkaneessi","Xaqiiji","ኣረጋግጽ","تحقق","验证","Vérifier","Verificar"],Continue:["ቀጥል","Itti fufi","Sii wad","ቀጽል","متابعة","继续","Continuer","Continuar"],Save:["አስቀምጥ","Olkaa'i","Kaydi","ዓቅብ","حفظ","保存","Enregistrer","Guardar"],"Saved ✓":["ተቀምጧል ✓","Olkaa'ameera ✓","Waa la kaydiyay ✓","ተዓቒቡ ✓","تم الحفظ ✓","已保存 ✓","Enregistré ✓","Guardado ✓"],"Edit profile":["መገለጫ አርትዕ","Piroofayilii gulaali","Wax ka beddel profile-ka","መግለጺ ኣርምም","تعديل الملف الشخصي","编辑资料","Modifier le profil","Editar perfil"],"Passwords do not match":["የይለፍ ቃሎቹ አይመሳሰሉም","Jechoonni darbii wal hin madaalan","Erayada sirta ma isle'eka","መሕለፊ ቃላት ኣይመሳሰሉን","كلمتا المرور غير متطابقتين","两次密码不一致","Les mots de passe ne correspondent pas","Las contraseñas no coinciden"],Weak:["ደካማ","Dadhabaa","Daciif","ድኹም","ضعيفة","弱","Faible","Débil"],Medium:["መካከለኛ","Giddu galeessa","Dhexdhexaad","ማእከላይ","متوسطة","中","Moyen","Media"],Strong:["ጠንካራ","Cimaa","Xoog leh","ጠንካራ","قوية","强","Fort","Fuerte"],"At least 8 characters":["ቢያንስ 8 ቁምፊዎች","Yoo xiqqaate arfii 8","Ugu yaraan 8 xaraf","ብውሑዱ 8 ፊደላት","8 أحرف على الأقل","至少 8 个字符","Au moins 8 caractères","Al menos 8 caracteres"],"A lowercase letter":["ትንሽ ፊደል","Qubee xiqqaa","Xaraf yar","ንእሽቶ ፊደል","حرف صغير","一个小写字母","Une minuscule","Una minúscula"],"An uppercase letter":["ትልቅ ፊደል","Qubee guddaa","Xaraf weyn","ዓቢ ፊደል","حرف كبير","一个大写字母","Une majuscule","Una mayúscula"],"A number":["ቁጥር","Lakkoofsa","Nambar","ቁጽሪ","رقم","一个数字","Un chiffre","Un número"],"A symbol (like ! ? # @)":["ምልክት (ለምሳሌ ! ? # @)","Mallattoo (fkn ! ? # @)","Calaamad (sida ! ? # @)","ምልክት (ንኣብነት ! ? # @)","رمز (مثل ! ? # @)","一个符号（如 ! ? # @）","Un symbole (comme ! ? # @)","Un símbolo (como ! ? # @)"],"I agree to the Terms and Privacy Policy":["በውሎችና በግላዊነት ፖሊሲ እስማማለሁ","Haalawwanii fi Imaammata Iccitii ni fudhadha","Waxaan oggolahay Shuruudaha iyo Siyaasadda Asturnaanta","ምስ ውዕላትን ፖሊሲ ብሕትውናን ይሰማምዕ","أوافق على الشروط وسياسة الخصوصية","我同意条款和隐私政策","J'accepte les conditions et la politique de confidentialité","Acepto los Términos y la Política de privacidad"],"One account for Academy, Store, Jobs, Bands and Events.":["አንድ መለያ ለአካዳሚ፣ ሱቅ፣ ስራዎች፣ ባንዶች እና ዝግጅቶች።","Akaawuntii tokko Akaadaamii, Suuqii, Hojii, Bandii fi Taateewwanii.","Hal akoon oo loogu talagalay Akadeemiyada, Dukaanka, Shaqooyinka, Kooxaha iyo Dhacdooyinka.","ሓደ ኣካውንት ንኣካዳሚ፣ ዕዳጋ፣ ስራሕቲ፣ ባንዶን ፍጻሜታትን።","حساب واحد للأكاديمية والمتجر والوظائف والفرق والفعاليات.","一个账户通用于学院、商店、招聘、乐队和活动。","Un seul compte pour l'Académie, la Boutique, les Emplois, les Groupes et les Événements.","Una cuenta para Academia, Tienda, Empleos, Bandas y Eventos."],"Your full name":["ሙሉ ስምዎ","Maqaa kee guutuu","Magacaaga oo dhan","ምሉእ ስምካ","اسمك الكامل","您的姓名","Votre nom complet","Tu nombre completo"],"Your password":["የይለፍ ቃልዎ","Jecha darbii kee","Erayga sirtaada","መሕለፊ ቃልካ","كلمة مرورك","您的密码","Votre mot de passe","Tu contraseña"],"Type it again":["እንደገና ይጻፉ","Irra deebi'ii barreessi","Mar kale ku qor","ደጊምካ ጽሓፍ","أعد كتابتها","再输入一次","Saisissez-le à nouveau","Escríbela otra vez"],"Enter your code":["ኮድዎን ያስገቡ","Koodii kee galchi","Geli koodkaaga","ኮድካ ኣእቱ","أدخل الرمز","输入验证码","Saisissez votre code","Introduce tu código"],"Please wait…":["እባክዎ ይጠብቁ…","Maaloo eegi…","Fadlan sug…","በጃኹም ተጸበዩ…","يرجى الانتظار…","请稍候…","Veuillez patienter…","Espera un momento…"],"Checking…":["በመፈተሽ ላይ…","Mirkaneessaa jira…","Waa la hubinayaa…","ይምርመር ኣሎ…","جارٍ التحقق…","检查中…","Vérification…","Comprobando…"],"Enter a valid email.":["ትክክለኛ ኢሜይል ያስገቡ።","Imeelii sirrii galchi.","Geli iimayl sax ah.","ቅኑዕ ኢሜይል ኣእቱ።","أدخل بريدًا إلكترونيًا صالحًا.","请输入有效的邮箱。","Saisissez un e-mail valide.","Introduce un correo válido."],"Enter your full name.":["ሙሉ ስምዎን ያስገቡ።","Maqaa kee guutuu galchi.","Geli magacaaga oo dhan.","ምሉእ ስምካ ኣእቱ።","أدخل اسمك الكامل.","请输入您的姓名。","Saisissez votre nom complet.","Introduce tu nombre completo."],"Enter the 6-digit code.":["ባለ 6 አሃዝ ኮዱን ያስገቡ።","Koodii lakkoofsa 6 galchi.","Geli koodka 6-ta lambar.","ናይ 6 ቁጽሪ ኮድ ኣእቱ።","أدخل الرمز المكوّن من 6 أرقام.","请输入 6 位验证码。","Saisissez le code à 6 chiffres.","Introduce el código de 6 dígitos."],"Email, phone or password is wrong.":["ኢሜይሉ፣ ስልኩ ወይም የይለፍ ቃሉ ትክክል አይደለም።","Imeelii, bilbilli yookaan jechi darbii dogoggora.","Iimaylka, taleefanka ama erayga sirta waa khalad.","ኢሜይል፣ ተሌፎን ወይ መሕለፊ ቃል ጌጋ እዩ።","البريد أو الهاتف أو كلمة المرور غير صحيحة.","邮箱、手机号或密码有误。","E-mail, téléphone ou mot de passe incorrect.","Correo, teléfono o contraseña incorrectos."],"Welcome back.":["እንኳን ደህና መጡ።","Baga nagaan dhufte.","Ku soo dhawoow.","እንኳዕ ብደሓን መጻእኩም።","مرحبًا بعودتك.","欢迎回来。","Bon retour.","Bienvenido de nuevo."],"Your account is ready. You are signed in.":["መለያዎ ዝግጁ ነው። ገብተዋል።","Akaawuntiin kee qophiidha. Seentee jirta.","Akoonkaagu waa diyaar. Waad gashay.","ኣካውንትካ ድሉው እዩ። ኣትይካ ኣለኻ።","حسابك جاهز. تم تسجيل دخولك.","账户已创建，您已登录。","Votre compte est prêt. Vous êtes connecté.","Tu cuenta está lista. Has iniciado sesión."],"A new code was sent.":["አዲስ ኮድ ተልኳል።","Koodiin haaraan ergameera.","Koodh cusub ayaa la diray.","ሓድሽ ኮድ ተሰዲዱ።","تم إرسال رمز جديد.","已发送新的验证码。","Un nouveau code a été envoyé.","Se envió un código nuevo."],"No connection. Check your internet and try again.":["ግንኙነት የለም። ኢንተርኔትዎን ያረጋግጡ እና እንደገና ይሞክሩ።","Walqunnamtiin hin jiru. Interneetii kee ilaali, irra deebi'ii yaali.","Xiriir ma jiro. Hubi internetkaaga oo mar kale isku day.","ርክብ የለን። ኢንተርነትካ ኣረጋግጽ ደጊምካ ፈትን።","لا يوجد اتصال. تحقق من الإنترنت وحاول مرة أخرى.","无网络连接，请检查网络后重试。","Pas de connexion. Vérifiez votre internet et réessayez.","Sin conexión. Revisa tu internet e inténtalo de nuevo."],"Something went wrong. Please try again.":["ችግር ተፈጥሯል። እባክዎ እንደገና ይሞክሩ።","Rakkoon uumame. Maaloo irra deebi'ii yaali.","Wax qalad ah ayaa dhacay. Fadlan mar kale isku day.","ጸገም ተፈጢሩ። በጃኹም ደጊምኩም ፈትኑ።","حدث خطأ. يرجى المحاولة مرة أخرى.","出错了，请重试。","Une erreur s'est produite. Veuillez réessayer.","Algo salió mal. Inténtalo de nuevo."],"That code is wrong or expired. Try again or send a new one.":["ኮዱ የተሳሳተ ወይም ጊዜው ያለፈ ነው። እንደገና ይሞክሩ ወይም አዲስ ይላኩ።","Koodiin sun dogoggora yookaan yeroon isaa darbeera. Irra deebi'ii yaali yookaan haaraa ergi.","Koodhkaas waa khalad ama wuu dhacay. Mar kale isku day ama mid cusub dir.","እቲ ኮድ ጌጋ ወይ ዝሓለፎ እዩ። ደጊምካ ፈትን ወይ ሓድሽ ስደድ።","الرمز غير صحيح أو منتهي الصلاحية. حاول مجددًا أو أرسل رمزًا جديدًا.","验证码错误或已过期，请重试或重新发送。","Ce code est incorrect ou expiré. Réessayez ou demandez-en un nouveau.","Ese código es incorrecto o ha caducado. Inténtalo de nuevo o envía uno nuevo."],"Video lessons":["የቪዲዮ ትምህርቶች","Barnoota viidiyoo","Casharrada fiidiyow","ቪድዮ ትምህርቲ","دروس الفيديو","视频课程","Cours vidéo","Lecciones en video"],Attendance:["መገኘት","Argama","Imaanshaha","ተሳትፎ","الحضور","考勤","Présence","Asistencia"],"Teacher attendance":["የመምህር መገኘት","Argama barsiisaa","Imaanshaha macallinka","ተሳትፎ መምህር","حضور المعلمين","教师考勤","Présence des enseignants","Asistencia de docentes"],Bands:["ባንዶች","Bandiiwwan","Kooxaha","ባንዶታት","الفرق","乐队","Groupes","Bandas"],Legends:["ታላላቅ ሰዎች","Gootota","Halyeeyada","ዝነኛታት","الأساطير","传奇人物","Légendes","Leyendas"],"Live station":["ቀጥታ ጣቢያ","Buufata kallattii","Idaacadda tooska ah","ቀጥታ ጣብያ","المحطة المباشرة","直播电台","Station en direct","Estación en vivo"],"Tuner · Guitar and Bass":["ማስተካከያ · ጊታር እና ቤዝ","Sirreessaa · Gitaarii fi Beezii","Hagaajiyaha · Gitaar iyo Bees","ኣስተኻኻሊ · ጊታርን ቤዝን","ضبط الآلة · غيتار وباس","调音器 · 吉他和贝斯","Accordeur · Guitare et basse","Afinador · Guitarra y bajo"]};function norm(s){return String(s).replace(/\s+/g," ").replace(/[.。]$/,"").trim()}var M={};function look(txt,l){var i=LG.indexOf(l);if(i<0)return null;var r=M[norm(txt)];return r?r[i]:null}function doText(n,l){var v=n.nodeValue;void 0!==n.__t&&v!==n.__t&&(n.__o=v),void 0===n.__o&&(n.__o=v);var o=n.__o,out=o,tr=look(o,l);if(tr){var m=o.match(/^(\s*)[\s\S]*?(\s*)$/);out=m[1]+tr+m[2]}out!==v&&(n.nodeValue=out),n.__t=out}function doAttr(el,l){var v=el.getAttribute("placeholder");if(null!==v){void 0!==el.__pt&&v!==el.__pt&&(el.__po=v),void 0===el.__po&&(el.__po=v);var out=look(el.__po,l)||el.__po;out!==v&&el.setAttribute("placeholder",out),el.__pt=out}}Object.keys(D).forEach(function(k){M[norm(k)]=D[k]});var obs=null,timer=null;function run(){timer=null;var l=function(){var l="en";try{l=lang}catch(e){}return"sgw"===l&&(l="am"),l}();obs&&obs.disconnect();try{for(var roots=document.querySelectorAll("#azacc, #azu, .tile, h2, [data-aze-id]"),i=0;i<roots.length;i++)for(var n,w=document.createTreeWalker(roots[i],NodeFilter.SHOW_TEXT,null,!1);n=w.nextNode();){var p=n.parentNode&&n.parentNode.nodeName;"SCRIPT"!==p&&"STYLE"!==p&&!(n.parentNode.closest("[data-aze-id]")&&n.parentNode.closest("button,a,option,textarea"))&&doText(n,l)}for(var ins=document.querySelectorAll("#azacc input, #azu input"),j=0;j<ins.length;j++)doAttr(ins[j],l)}catch(e){}obs&&document.body&&obs.observe(document.body,{childList:!0,subtree:!0,characterData:!0})}function sched(){timer||(timer=setTimeout(run,40))}function start(){obs=new MutationObserver(sched),document.addEventListener("change",function(e){e.target&&"lang"===e.target.id&&setTimeout(run,60)}),run()}document.body?start():document.addEventListener("DOMContentLoaded",start),window.azI18n={run:run}}();

}
/* AZI18N: one translation system (test mode: ?i18n=1) */
(function () {
  if (!window.azPro) return;
  var words = {}, loading = {}, missing = {}, queue = new Set(), timer;
  var KEEP = "script,style,textarea,#lang,[contenteditable],.azsoc-c,.azmq6,.nz,.azb-meta,.azb-mem,[data-no-i18n]";
  var TITLES = ["concert / music","wedding / party","sports","workshop / training","religious / cultural","business / expo","movie","hotel","restaurant","bar","siga bet (ሥጋ ቤት)","room reservation","online music school","guest house"];
  var LOC = { am: "am-ET", om: "om-ET", so: "so-SO", ti: "ti-ET", ar: "ar", zh: "zh-CN", fr: "fr", es: "es" };
  function date(s) {
    var m = /^\s*(\d{1,2})\/(\d{1,2})\/(\d{4})\s*$/.exec(s), l = LOC[code()];
    if (!m || !l) return s;
    try {
      if (!Intl.DateTimeFormat.supportedLocalesOf([l]).length) return s;
      return new Date(+m[3], +m[1] - 1, +m[2]).toLocaleDateString(l, { year: "numeric", month: "long", day: "numeric", calendar: "gregory" });
    } catch (e) { return s; }
  }
  var ATTR = ["placeholder", "title", "aria-label"];
  var own = Object.prototype.hasOwnProperty;
  function code() {
    var l = "en";
    try { l = lang; } catch (e) {}
    return l === "sgw" ? "am" : l;
  }
  function norm(s) { return String(s).replace(/\s+/g, " ").replace(/[.。]$/, "").trim().toLowerCase(); }
  window.AZ_LANG = function (c, w) { words[c] = w; add(document.body); };
  function load(c) {
    if (c === "en" || words[c] || loading[c]) return;
    loading[c] = 1;
    var s = document.createElement("script");
    s.src = "i18n/" + c + ".js?v=11";
    s.onerror = function () { loading[c] = 0; };
    document.head.appendChild(s);
  }
  var AND = { am: " እና ", om: " fi ", so: " iyo ", ti: " ከምኡውን ", ar: " و", zh: "和", fr: " et ", es: " y " };
  var YEARS = { am: "{n} ዓመት", om: "Waggaa {n}", so: "{n} sano", ti: "{n} ዓመት", ar: "{n} سنوات", zh: "{n}年", fr: "{n} ans", es: "{n} años" };
  var GRADES = { am: "ከ{n} ክፍል", om: "Kutaa {n}", so: "Fasalka {n}", ti: "ክፍሊ {n}", ar: "الصفوف {n}", zh: "{n}年级", fr: "Classes {n}", es: "Grados {n}" };
  var AGO = {"min": {"am": "ከ{n} ደቂቃ በፊት", "om": "Daqiiqaa {n} dura", "so": "{n} daqiiqo kahor", "ti": "ቅድሚ {n} ደቒቕ", "ar": "منذ {n} دقيقة", "zh": "{n}分钟前", "fr": "Il y a {n} min", "es": "Hace {n} min"}, "hours": {"am": "ከ{n} ሰዓት በፊት", "om": "Sa'aatii {n} dura", "so": "{n} saacadood kahor", "ti": "ቅድሚ {n} ሰዓት", "ar": "منذ {n} ساعة", "zh": "{n}小时前", "fr": "Il y a {n} h", "es": "Hace {n} h"}, "days": {"am": "ከ{n} ቀን በፊት", "om": "Guyyaa {n} dura", "so": "{n} maalmood kahor", "ti": "ቅድሚ {n} መዓልቲ", "ar": "منذ {n} يوم", "zh": "{n}天前", "fr": "Il y a {n} j", "es": "Hace {n} días"}};
  var BY = {"am": "አቅራቢ፦ {n}", "om": "Kan qopheesse: {n}", "so": "Waxaa qabtay: {n}", "ti": "ኣቕራቢ፦ {n}", "ar": "بواسطة {n}", "zh": "主办：{n}", "fr": "par {n}", "es": "por {n}"};
  function pattern(k, W, c) {
    var m;
    if ((m = /^(\d+) years?$/.exec(k))) return YEARS[c] && YEARS[c].replace("{n}", m[1]);
    if ((m = /^grades (\d+\s*[–-]\s*\d+)$/.exec(k))) return GRADES[c] && GRADES[c].replace("{n}", m[1]);
    var p = k.split(" and ");
    if (p.length === 2 && own.call(W, p[0]) && own.call(W, p[1])) return W[p[0]] + AND[c] + W[p[1]];
  }
  function tr(s) {
    var c = code(), W = words[c];
    if (c === "en" || !W) return s;
    var hit = false;
    var by = /^by ([A-Z][^·•\n]{1,60})$/.exec(s.trim());
    if (by && BY[c]) return s.replace(s.trim(), function () { return BY[c].replace("{n}", function () { return by[1]; }); });
    var all = /^([^A-Za-z]*)([\s\S]*?)(\s*)$/.exec(s);
    if (own.call(W, norm(all[2]))) return all[1] + W[norm(all[2])] + all[3];
    var sep = s.indexOf(" • ") >= 0 ? " • " : " · ";
    var out = s.split(sep).map(function (part) {
      var age = /^(\d+) (min|hours|days) ago$/.exec(norm(part));
      if (age && AGO[age[2]][c]) { hit = true; return AGO[age[2]][c].replace("{n}", age[1]); }
      var whole = pattern(norm(part), W, c);
      if (whole) { hit = true; return whole; }
      var m = /^([^A-Za-z]*)([\s\S]*?)(\s*)$/.exec(part), k = norm(m[2]);
      if (!k) return part;
      if (own.call(W, k)) { hit = true; return m[1] + W[k] + m[3]; }
      var made = pattern(k, W, c);
      if (made) { hit = true; return m[1] + made + m[3]; }
      var lab = /^([^:：]{2,40}?)(\s*[:：][\s\S]*)$/.exec(m[2]);
      if (lab && own.call(W, norm(lab[1]))) { hit = true; return m[1] + W[norm(lab[1])] + lab[2] + m[3]; }
      return part;
    }).join(sep);
    if (!hit && /[A-Za-z]{2}/.test(s) && s.length < 90) missing[s.trim()] = 1;
    return out;
  }
  function text(n) {
    var p = n.parentElement;
    if (!p || p.closest(KEEP)) return;
    var b = p.closest(".evx-tabs button,.bnd-tabs button,.az-callnow,.azb-acts>*");
    if (b && !b.querySelector("svg")) return; // let the icon script finish first
    if (p.tagName === "OPTION" && !p.hasAttribute("value")) p.setAttribute("value", p.text);
    if (n.__out === undefined || n.nodeValue !== n.__out) n.__src = n.nodeValue;
    var key = norm(n.__src), value = p.closest(".azb-it") && !p.closest("b");
    if (p.closest(".azb-name") && TITLES.indexOf(key) < 0) n.__out = n.__src; // a title someone typed
    else if (value && !/^every ?where$/.test(key)) n.__out = date(n.__src); // what someone typed, or a date
    else n.__out = tr(n.__src);
    if (n.__out !== n.nodeValue) n.nodeValue = n.__out;
  }
  function attrs(e) {
    if (e.closest("#lang,[data-no-i18n]")) return;
    ATTR.forEach(function (a) {
      var v = e.getAttribute(a);
      if (v === null) return;
      if (e["__o" + a] === undefined || v !== e["__o" + a]) e["__s" + a] = v;
      e["__o" + a] = tr(e["__s" + a]);
      if (e["__o" + a] !== v) e.setAttribute(a, e["__o" + a]);
    });
  }
  function walk(node) {
    if (node.nodeType === 3) return text(node);
    if (node.nodeType !== 1) return;
    attrs(node);
    node.querySelectorAll("[placeholder],[title],[aria-label]").forEach(attrs);
    var w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) text(n);
  }
  function flush() {
    timer = null;
    load(code());
    var list = Array.from(queue);
    queue.clear();
    list.forEach(function (n) { if (n.isConnected) walk(n); });
  }
  function add(n) { if (!n) return; queue.add(n); if (!timer) timer = setTimeout(flush, 60); }
  function start() {
    // first visit only: use the phone's language if the app has it
    try {
      var sel = document.getElementById("lang"), want = (navigator.language || "").slice(0, 2);
      if (sel && localStorage.getItem("az_lang_seen") === null) {
        localStorage.setItem("az_lang_seen", "1");
        if (code() === "en" && want !== "en" && sel.querySelector('option[value="' + want + '"]')) {
          sel.value = want;
          sel.dispatchEvent(new Event("change", { bubbles: true }));
        }
      }
    } catch (e) {}
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === "childList") m.addedNodes.forEach(function (x) { add(x.nodeName.toLowerCase() === "svg" ? m.target : x); });
        else add(m.target);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
    document.addEventListener("change", function (e) {
      if (e.target.id === "lang") { add(document.body); }
    });
    add(document.body);
  }
  window.azMissing = function () { return Object.keys(missing).sort().join("\n"); };
  document.body ? start() : document.addEventListener("DOMContentLoaded", start);
})();
