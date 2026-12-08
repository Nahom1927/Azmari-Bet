(function () {
  var LG = ["am", "om", "so", "ti", "ar", "zh", "fr", "es"];
  var D = {
    "Create account": ["መለያ ፍጠር", "Akaawuntii uumi", "Samee akoon", "ኣካውንት ፍጠር", "إنشاء حساب", "创建账户", "Créer un compte", "Crear cuenta"],
    "Log in": ["ግባ", "Seeni", "Gal", "እቶ", "تسجيل الدخول", "登录", "Se connecter", "Iniciar sesión"],
    "Log out": ["ውጣ", "Ba'i", "Ka bax", "ውጻእ", "تسجيل الخروج", "退出登录", "Se déconnecter", "Cerrar sesión"],
    "Forgot password?": ["የይለፍ ቃል ረሳሁ?", "Jecha darbii irraanfatte?", "Ma illowday erayga sirta?", "መሕለፊ ቃል ረሲዐ?", "نسيت كلمة المرور؟", "忘记密码？", "Mot de passe oublié ?", "¿Olvidaste tu contraseña?"],
    "Forgot password": ["የይለፍ ቃል ረሳሁ", "Jecha darbii irraanfatte", "Illowday erayga sirta", "መሕለፊ ቃል ረሲዐ", "نسيت كلمة المرور", "忘记密码", "Mot de passe oublié", "Olvidé mi contraseña"],
    "New here? Create account": ["አዲስ ነዎት? መለያ ይፍጠሩ", "Haaraa dha? Akaawuntii uumi", "Cusub? Samee akoon", "ሓድሽ ዲኹም? ኣካውንት ፍጠሩ", "جديد هنا؟ أنشئ حسابًا", "新用户？创建账户", "Nouveau ? Créer un compte", "¿Nuevo aquí? Crear cuenta"],
    "Already have an account? Log in": ["መለያ አለዎት? ይግቡ", "Akaawuntii qabda? Seeni", "Akoon ma haysataa? Gal", "ኣካውንት ኣለኩም ድዩ? እተዉ", "لديك حساب؟ سجّل الدخول", "已有账户？登录", "Déjà un compte ? Se connecter", "¿Ya tienes cuenta? Inicia sesión"],
    "Back to log in": ["ወደ መግቢያ ተመለስ", "Gara seensaatti deebi'i", "Ku laabo gelitaanka", "ናብ እቶት ተመለስ", "العودة لتسجيل الدخول", "返回登录", "Retour à la connexion", "Volver a iniciar sesión"],
    "Full name": ["ሙሉ ስም", "Maqaa guutuu", "Magaca oo dhan", "ምሉእ ስም", "الاسم الكامل", "姓名", "Nom complet", "Nombre completo"],
    "Email": ["ኢሜይል", "Imeelii", "Iimayl", "ኢሜይል", "البريد الإلكتروني", "电子邮箱", "E-mail", "Correo electrónico"],
    "Email or phone": ["ኢሜይል ወይም ስልክ", "Imeelii yookaan bilbila", "Iimayl ama taleefan", "ኢሜይል ወይ ተሌፎን", "البريد أو الهاتف", "邮箱或手机号", "E-mail ou téléphone", "Correo o teléfono"],
    "Phone": ["ስልክ", "Bilbila", "Taleefan", "ተሌፎን", "الهاتف", "手机号", "Téléphone", "Teléfono"],
    "Password": ["የይለፍ ቃል", "Jecha darbii", "Erayga sirta ah", "መሕለፊ ቃል", "كلمة المرور", "密码", "Mot de passe", "Contraseña"],
    "Confirm password": ["የይለፍ ቃል አረጋግጥ", "Jecha darbii mirkaneessi", "Xaqiiji erayga sirta", "መሕለፊ ቃል ኣረጋግጽ", "تأكيد كلمة المرور", "确认密码", "Confirmer le mot de passe", "Confirmar contraseña"],
    "New password": ["አዲስ የይለፍ ቃል", "Jecha darbii haaraa", "Erayga sirta ah ee cusub", "ሓድሽ መሕለፊ ቃል", "كلمة مرور جديدة", "新密码", "Nouveau mot de passe", "Contraseña nueva"],
    "Current password": ["የአሁኑ የይለፍ ቃል", "Jecha darbii amma jiru", "Erayga sirta ee hadda", "ናይ ሕጂ መሕለፊ ቃል", "كلمة المرور الحالية", "当前密码", "Mot de passe actuel", "Contraseña actual"],
    "Change password": ["የይለፍ ቃል ቀይር", "Jecha darbii jijjiiri", "Beddel erayga sirta", "መሕለፊ ቃል ቀይር", "تغيير كلمة المرور", "修改密码", "Changer le mot de passe", "Cambiar contraseña"],
    "Create a strong password": ["ጠንካራ የይለፍ ቃል ፍጠር", "Jecha darbii cimaa uumi", "Samee eray sir ah oo xoog leh", "ጠንካራ መሕለፊ ቃል ፍጠር", "أنشئ كلمة مرور قوية", "创建强密码", "Créez un mot de passe fort", "Crea una contraseña segura"],
    "Send code": ["ኮድ ላክ", "Koodii ergi", "Dir koodka", "ኮድ ስደድ", "إرسال الرمز", "发送验证码", "Envoyer le code", "Enviar código"],
    "Send a new code": ["አዲስ ኮድ ላክ", "Koodii haaraa ergi", "Dir koodh cusub", "ሓድሽ ኮድ ስደድ", "إرسال رمز جديد", "重新发送验证码", "Renvoyer un code", "Enviar un código nuevo"],
    "Verify": ["አረጋግጥ", "Mirkaneessi", "Xaqiiji", "ኣረጋግጽ", "تحقق", "验证", "Vérifier", "Verificar"],
    "Continue": ["ቀጥል", "Itti fufi", "Sii wad", "ቀጽል", "متابعة", "继续", "Continuer", "Continuar"],
    "Save": ["አስቀምጥ", "Olkaa'i", "Kaydi", "ዓቅብ", "حفظ", "保存", "Enregistrer", "Guardar"],
    "Saved ✓": ["ተቀምጧል ✓", "Olkaa'ameera ✓", "Waa la kaydiyay ✓", "ተዓቒቡ ✓", "تم الحفظ ✓", "已保存 ✓", "Enregistré ✓", "Guardado ✓"],
    "Edit profile": ["መገለጫ አርትዕ", "Piroofayilii gulaali", "Wax ka beddel profile-ka", "መግለጺ ኣርምም", "تعديل الملف الشخصي", "编辑资料", "Modifier le profil", "Editar perfil"],
    "Passwords do not match": ["የይለፍ ቃሎቹ አይመሳሰሉም", "Jechoonni darbii wal hin madaalan", "Erayada sirta ma isle'eka", "መሕለፊ ቃላት ኣይመሳሰሉን", "كلمتا المرور غير متطابقتين", "两次密码不一致", "Les mots de passe ne correspondent pas", "Las contraseñas no coinciden"],
    "Weak": ["ደካማ", "Dadhabaa", "Daciif", "ድኹም", "ضعيفة", "弱", "Faible", "Débil"],
    "Medium": ["መካከለኛ", "Giddu galeessa", "Dhexdhexaad", "ማእከላይ", "متوسطة", "中", "Moyen", "Media"],
    "Strong": ["ጠንካራ", "Cimaa", "Xoog leh", "ጠንካራ", "قوية", "强", "Fort", "Fuerte"],
    "At least 8 characters": ["ቢያንስ 8 ቁምፊዎች", "Yoo xiqqaate arfii 8", "Ugu yaraan 8 xaraf", "ብውሑዱ 8 ፊደላት", "8 أحرف على الأقل", "至少 8 个字符", "Au moins 8 caractères", "Al menos 8 caracteres"],
    "A lowercase letter": ["ትንሽ ፊደል", "Qubee xiqqaa", "Xaraf yar", "ንእሽቶ ፊደል", "حرف صغير", "一个小写字母", "Une minuscule", "Una minúscula"],
    "An uppercase letter": ["ትልቅ ፊደል", "Qubee guddaa", "Xaraf weyn", "ዓቢ ፊደል", "حرف كبير", "一个大写字母", "Une majuscule", "Una mayúscula"],
    "A number": ["ቁጥር", "Lakkoofsa", "Nambar", "ቁጽሪ", "رقم", "一个数字", "Un chiffre", "Un número"],
    "A symbol (like ! ? # @)": ["ምልክት (ለምሳሌ ! ? # @)", "Mallattoo (fkn ! ? # @)", "Calaamad (sida ! ? # @)", "ምልክት (ንኣብነት ! ? # @)", "رمز (مثل ! ? # @)", "一个符号（如 ! ? # @）", "Un symbole (comme ! ? # @)", "Un símbolo (como ! ? # @)"],
    "I agree to the Terms and Privacy Policy": ["በውሎችና በግላዊነት ፖሊሲ እስማማለሁ", "Haalawwanii fi Imaammata Iccitii ni fudhadha", "Waxaan oggolahay Shuruudaha iyo Siyaasadda Asturnaanta", "ምስ ውዕላትን ፖሊሲ ብሕትውናን ይሰማምዕ", "أوافق على الشروط وسياسة الخصوصية", "我同意条款和隐私政策", "J'accepte les conditions et la politique de confidentialité", "Acepto los Términos y la Política de privacidad"],
    "One account for Academy, Store, Jobs, Bands and Events.": ["አንድ መለያ ለአካዳሚ፣ ሱቅ፣ ስራዎች፣ ባንዶች እና ዝግጅቶች።", "Akaawuntii tokko Akaadaamii, Suuqii, Hojii, Bandii fi Taateewwanii.", "Hal akoon oo loogu talagalay Akadeemiyada, Dukaanka, Shaqooyinka, Kooxaha iyo Dhacdooyinka.", "ሓደ ኣካውንት ንኣካዳሚ፣ ዕዳጋ፣ ስራሕቲ፣ ባንዶን ፍጻሜታትን።", "حساب واحد للأكاديمية والمتجر والوظائف والفرق والفعاليات.", "一个账户通用于学院、商店、招聘、乐队和活动。", "Un seul compte pour l'Académie, la Boutique, les Emplois, les Groupes et les Événements.", "Una cuenta para Academia, Tienda, Empleos, Bandas y Eventos."],
    "Your full name": ["ሙሉ ስምዎ", "Maqaa kee guutuu", "Magacaaga oo dhan", "ምሉእ ስምካ", "اسمك الكامل", "您的姓名", "Votre nom complet", "Tu nombre completo"],
    "Your password": ["የይለፍ ቃልዎ", "Jecha darbii kee", "Erayga sirtaada", "መሕለፊ ቃልካ", "كلمة مرورك", "您的密码", "Votre mot de passe", "Tu contraseña"],
    "Type it again": ["እንደገና ይጻፉ", "Irra deebi'ii barreessi", "Mar kale ku qor", "ደጊምካ ጽሓፍ", "أعد كتابتها", "再输入一次", "Saisissez-le à nouveau", "Escríbela otra vez"],
    "Enter your code": ["ኮድዎን ያስገቡ", "Koodii kee galchi", "Geli koodkaaga", "ኮድካ ኣእቱ", "أدخل الرمز", "输入验证码", "Saisissez votre code", "Introduce tu código"],
    "Please wait…": ["እባክዎ ይጠብቁ…", "Maaloo eegi…", "Fadlan sug…", "በጃኹም ተጸበዩ…", "يرجى الانتظار…", "请稍候…", "Veuillez patienter…", "Espera un momento…"],
    "Checking…": ["በመፈተሽ ላይ…", "Mirkaneessaa jira…", "Waa la hubinayaa…", "ይምርመር ኣሎ…", "جارٍ التحقق…", "检查中…", "Vérification…", "Comprobando…"],
    "Enter a valid email.": ["ትክክለኛ ኢሜይል ያስገቡ።", "Imeelii sirrii galchi.", "Geli iimayl sax ah.", "ቅኑዕ ኢሜይል ኣእቱ።", "أدخل بريدًا إلكترونيًا صالحًا.", "请输入有效的邮箱。", "Saisissez un e-mail valide.", "Introduce un correo válido."],
    "Enter your full name.": ["ሙሉ ስምዎን ያስገቡ።", "Maqaa kee guutuu galchi.", "Geli magacaaga oo dhan.", "ምሉእ ስምካ ኣእቱ።", "أدخل اسمك الكامل.", "请输入您的姓名。", "Saisissez votre nom complet.", "Introduce tu nombre completo."],
    "Enter the 6-digit code.": ["ባለ 6 አሃዝ ኮዱን ያስገቡ።", "Koodii lakkoofsa 6 galchi.", "Geli koodka 6-ta lambar.", "ናይ 6 ቁጽሪ ኮድ ኣእቱ።", "أدخل الرمز المكوّن من 6 أرقام.", "请输入 6 位验证码。", "Saisissez le code à 6 chiffres.", "Introduce el código de 6 dígitos."],
    "Email, phone or password is wrong.": ["ኢሜይሉ፣ ስልኩ ወይም የይለፍ ቃሉ ትክክል አይደለም።", "Imeelii, bilbilli yookaan jechi darbii dogoggora.", "Iimaylka, taleefanka ama erayga sirta waa khalad.", "ኢሜይል፣ ተሌፎን ወይ መሕለፊ ቃል ጌጋ እዩ።", "البريد أو الهاتف أو كلمة المرور غير صحيحة.", "邮箱、手机号或密码有误。", "E-mail, téléphone ou mot de passe incorrect.", "Correo, teléfono o contraseña incorrectos."],
    "Welcome back.": ["እንኳን ደህና መጡ።", "Baga nagaan dhufte.", "Ku soo dhawoow.", "እንኳዕ ብደሓን መጻእኩም።", "مرحبًا بعودتك.", "欢迎回来。", "Bon retour.", "Bienvenido de nuevo."],
    "Your account is ready. You are signed in.": ["መለያዎ ዝግጁ ነው። ገብተዋል።", "Akaawuntiin kee qophiidha. Seentee jirta.", "Akoonkaagu waa diyaar. Waad gashay.", "ኣካውንትካ ድሉው እዩ። ኣትይካ ኣለኻ።", "حسابك جاهز. تم تسجيل دخولك.", "账户已创建，您已登录。", "Votre compte est prêt. Vous êtes connecté.", "Tu cuenta está lista. Has iniciado sesión."],
    "A new code was sent.": ["አዲስ ኮድ ተልኳል።", "Koodiin haaraan ergameera.", "Koodh cusub ayaa la diray.", "ሓድሽ ኮድ ተሰዲዱ።", "تم إرسال رمز جديد.", "已发送新的验证码。", "Un nouveau code a été envoyé.", "Se envió un código nuevo."],
    "No connection. Check your internet and try again.": ["ግንኙነት የለም። ኢንተርኔትዎን ያረጋግጡ እና እንደገና ይሞክሩ።", "Walqunnamtiin hin jiru. Interneetii kee ilaali, irra deebi'ii yaali.", "Xiriir ma jiro. Hubi internetkaaga oo mar kale isku day.", "ርክብ የለን። ኢንተርነትካ ኣረጋግጽ ደጊምካ ፈትን።", "لا يوجد اتصال. تحقق من الإنترنت وحاول مرة أخرى.", "无网络连接，请检查网络后重试。", "Pas de connexion. Vérifiez votre internet et réessayez.", "Sin conexión. Revisa tu internet e inténtalo de nuevo."],
    "Something went wrong. Please try again.": ["ችግር ተፈጥሯል። እባክዎ እንደገና ይሞክሩ።", "Rakkoon uumame. Maaloo irra deebi'ii yaali.", "Wax qalad ah ayaa dhacay. Fadlan mar kale isku day.", "ጸገም ተፈጢሩ። በጃኹም ደጊምኩም ፈትኑ።", "حدث خطأ. يرجى المحاولة مرة أخرى.", "出错了，请重试。", "Une erreur s'est produite. Veuillez réessayer.", "Algo salió mal. Inténtalo de nuevo."],
    "That code is wrong or expired. Try again or send a new one.": ["ኮዱ የተሳሳተ ወይም ጊዜው ያለፈ ነው። እንደገና ይሞክሩ ወይም አዲስ ይላኩ።", "Koodiin sun dogoggora yookaan yeroon isaa darbeera. Irra deebi'ii yaali yookaan haaraa ergi.", "Koodhkaas waa khalad ama wuu dhacay. Mar kale isku day ama mid cusub dir.", "እቲ ኮድ ጌጋ ወይ ዝሓለፎ እዩ። ደጊምካ ፈትን ወይ ሓድሽ ስደድ።", "الرمز غير صحيح أو منتهي الصلاحية. حاول مجددًا أو أرسل رمزًا جديدًا.", "验证码错误或已过期，请重试或重新发送。", "Ce code est incorrect ou expiré. Réessayez ou demandez-en un nouveau.", "Ese código es incorrecto o ha caducado. Inténtalo de nuevo o envía uno nuevo."],
    "Video lessons": ["የቪዲዮ ትምህርቶች", "Barnoota viidiyoo", "Casharrada fiidiyow", "ቪድዮ ትምህርቲ", "دروس الفيديو", "视频课程", "Cours vidéo", "Lecciones en video"],
    "Attendance": ["መገኘት", "Argama", "Imaanshaha", "ተሳትፎ", "الحضور", "考勤", "Présence", "Asistencia"],
    "Teacher attendance": ["የመምህር መገኘት", "Argama barsiisaa", "Imaanshaha macallinka", "ተሳትፎ መምህር", "حضور المعلمين", "教师考勤", "Présence des enseignants", "Asistencia de docentes"],
    "Bands": ["ባንዶች", "Bandiiwwan", "Kooxaha", "ባንዶታት", "الفرق", "乐队", "Groupes", "Bandas"],
    "Legends": ["ታላላቅ ሰዎች", "Gootota", "Halyeeyada", "ዝነኛታት", "الأساطير", "传奇人物", "Légendes", "Leyendas"],
    "Live station": ["ቀጥታ ጣቢያ", "Buufata kallattii", "Idaacadda tooska ah", "ቀጥታ ጣብያ", "المحطة المباشرة", "直播电台", "Station en direct", "Estación en vivo"],
    "Tuner · Guitar and Bass": ["ማስተካከያ · ጊታር እና ቤዝ", "Sirreessaa · Gitaarii fi Beezii", "Hagaajiyaha · Gitaar iyo Bees", "ኣስተኻኻሊ · ጊታርን ቤዝን", "ضبط الآلة · غيتار وباس", "调音器 · 吉他和贝斯", "Accordeur · Guitare et basse", "Afinador · Guitarra y bajo"]
  };
  function norm(s) { return String(s).replace(/\s+/g, " ").replace(/[.。]$/, "").trim(); }
  var M = {};
  Object.keys(D).forEach(function (k) { M[norm(k)] = D[k]; });
  function cur() { var l = "en"; try { l = lang; } catch (e) { } if (l === "sgw") l = "am"; return l; }
  function look(txt, l) { var i = LG.indexOf(l); if (i < 0) return null; var r = M[norm(txt)]; return r ? r[i] : null; }

  function doText(n, l) {
    var v = n.nodeValue;
    if (n.__t !== undefined && v !== n.__t) n.__o = v;
    if (n.__o === undefined) n.__o = v;
    var o = n.__o, out = o, tr = look(o, l);
    if (tr) { var m = o.match(/^(\s*)[\s\S]*?(\s*)$/); out = m[1] + tr + m[2]; }
    if (out !== v) n.nodeValue = out;
    n.__t = out;
  }
  function doAttr(el, l) {
    var v = el.getAttribute("placeholder");
    if (v === null) return;
    if (el.__pt !== undefined && v !== el.__pt) el.__po = v;
    if (el.__po === undefined) el.__po = v;
    var tr = look(el.__po, l), out = tr || el.__po;
    if (out !== v) el.setAttribute("placeholder", out);
    el.__pt = out;
  }
  var obs = null, timer = null;
  function run() {
    timer = null;
    var l = cur();
    if (obs) obs.disconnect();
    try {
      var roots = document.querySelectorAll("#azacc, #azu, .tile, h2");
      for (var i = 0; i < roots.length; i++) {
        var w = document.createTreeWalker(roots[i], NodeFilter.SHOW_TEXT, null, false), n;
        while ((n = w.nextNode())) {
          var p = n.parentNode && n.parentNode.nodeName;
          if (p === "SCRIPT" || p === "STYLE") continue;
          doText(n, l);
        }
      }
      var ins = document.querySelectorAll("#azacc input, #azu input");
      for (var j = 0; j < ins.length; j++) doAttr(ins[j], l);
    } catch (e) { }
    if (obs && document.body) obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  function sched() { if (timer) return; timer = setTimeout(run, 40); }
  function start() {
    obs = new MutationObserver(sched);
    document.addEventListener("change", function (e) { if (e.target && e.target.id === "lang") setTimeout(run, 60); });
    run();
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
  window.azI18n = { run: run };
})();
