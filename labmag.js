/* labmag.js — مجلة المواد الكيميائية (GHS) + رسومات الأدوات والمواد. بيانات التصنيف حسب النظام العالمي المتجانس (GHS)؛ الرسومات توضيحية تقريبية. */
(function(){
const N=s=>String(s||'').replace(/[ًٌٍَُِّْ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[()|\-–—_،,]/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
/* ---------- رموز GHS ---------- */
const G={
'01':['قنبلة متفجرة','مواد متفجرة'],
'02':['لهب','مادة قابلة للاشتعال'],
'03':['لهب فوق دائرة','مادة مؤكسِدة'],
'04':['أسطوانة غاز','غاز مضغوط'],
'05':['تآكل','مادة أكّالة للجلد والعين والمعادن'],
'06':['جمجمة وعظمتان','سمّية حادة (قاتلة أو سامة)'],
'07':['علامة تعجب','مادة ضارة / مهيّجة / مسبّبة للحساسية'],
'08':['خطر على الصحة','مسرطنة / مطفّرة / سمّية للأعضاء أو التنفس'],
'09':['البيئة','خطر على البيئة المائية']};
const GL={
'01':'<circle cx="50" cy="58" r="14"/><path d="M50 44l4-12M60 48l10-8M40 48l-10-8M64 58l12 2M36 58l-12 2" stroke="#111" stroke-width="4" fill="none"/>',
'02':'<path d="M50 20c3 12 18 18 18 34a18 18 0 0 1-36 0c0-9 5-14 9-18 0 7 3 9 6 9-1-9-3-16 3-25z"/><rect x="30" y="76" width="40" height="5" rx="2"/>',
'03':'<circle cx="50" cy="66" r="13" fill="none" stroke="#111" stroke-width="6"/><path d="M50 22c3 7 12 10 12 21a12 12 0 0 1-24 0c0-6 3-9 6-12 0 5 2 6 4 6-1-6-2-10 2-15z"/><rect x="34" y="82" width="32" height="4" rx="2"/>',
'04':'<rect x="38" y="36" width="24" height="48" rx="11"/><rect x="45" y="24" width="10" height="14" rx="2"/><rect x="41" y="20" width="18" height="6" rx="2"/>',
'05':'<path d="M22 30l16 6-3 8-16-6zM50 24l16 4-2 8-16-4z"/><path d="M26 48l4 8M54 40l4 8M60 52l3 7" stroke="#111" stroke-width="4"/><path d="M18 74h24l8-8h8l4 8h20v8H18z"/><path d="M68 56c0-4 6-4 6 0v10h-6z"/>',
'06':'<ellipse cx="50" cy="40" rx="15" ry="16"/><rect x="40" y="50" width="20" height="12" rx="3"/><circle cx="44" cy="40" r="4" fill="#fff"/><circle cx="56" cy="40" r="4" fill="#fff"/><path d="M26 66l48 16M74 66L26 82" stroke="#111" stroke-width="6" stroke-linecap="round"/>',
'07':'<rect x="45" y="22" width="10" height="38" rx="4"/><circle cx="50" cy="73" r="6"/>',
'08':'<circle cx="50" cy="26" r="8"/><path d="M30 80c0-14 4-34 20-34s20 20 20 34z"/><path d="M50 52l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#fff"/>',
'09':'<path d="M18 62c8-8 18-8 26 0-8 8-18 8-26 0z"/><path d="M44 62l10-8v16z"/><path d="M66 50v24M66 50c-8-2-10-10-4-14 2-6 12-6 14 0 6 2 6 12-2 14" fill="none" stroke="#111" stroke-width="4"/><path d="M14 80q8-5 16 0t16 0 16 0 16 0" fill="none" stroke="#111" stroke-width="3"/>'};
function pic(c,s){s=s||44;return `<svg viewBox="0 0 100 100" width="${s}" height="${s}" role="img" aria-label="${G[c][0]}" style="flex:none"><polygon points="50,4 96,50 50,96 4,50" fill="#fff" stroke="#d6001c" stroke-width="7"/><g fill="#111">${GL[c]}</g></svg>`}
/* ---------- عبارات الخطر H (ترجمة قياسية مختصرة) ---------- */
const H={
H220:'غاز شديد الاشتعال',H221:'غاز قابل للاشتعال',H224:'سائل وبخاره شديدا الاشتعال',H225:'سائل وبخاره شديدا الاشتعال',H226:'سائل وبخاره قابلان للاشتعال',
H270:'قد يسبب الحريق أو يفاقمه (مؤكسِد)',H272:'قد يفاقم الحريق (مؤكسِد)',H280:'غاز مضغوط: قد ينفجر عند التسخين',H290:'قد يكون أكّالاً للمعادن',
H301:'سام عند البلع',H302:'ضار عند البلع','H302+H332':'ضار عند البلع أو الاستنشاق','H301+H311+H331':'سام عند البلع وملامسة الجلد والاستنشاق','H300+H310+H330':'قاتل عند البلع وملامسة الجلد والاستنشاق','H312+H332':'ضار بملامسة الجلد وعند الاستنشاق',
H304:'قد يكون مميتاً إذا بُلع ودخل المجاري التنفسية',H312:'ضار بملامسة الجلد',H314:'يسبب حروقاً شديدة للجلد وتلفاً للعين',H315:'يسبب تهيج الجلد',H317:'قد يسبب حساسية جلدية',H318:'يسبب تلفاً شديداً للعين',H319:'يسبب تهيجاً شديداً للعين',
H330:'قاتل عند الاستنشاق',H331:'سام عند الاستنشاق',H332:'ضار عند الاستنشاق',H334:'قد يسبب حساسية تنفسية أو ربواً',H335:'قد يسبب تهيج الجهاز التنفسي',H336:'قد يسبب النعاس أو الدوخة',
H340:'قد يسبب تشوهات وراثية',H341:'يُشتبه في أنه يسبب تشوهات وراثية',H350:'قد يسبب السرطان',H351:'يُشتبه في أنه يسبب السرطان',H360:'قد يضر بالخصوبة أو الجنين',H361:'يُشتبه في أنه يضر بالخصوبة أو الجنين',
H370:'يسبب تلفاً للأعضاء (الجهاز العصبي والبصر)',H372:'يسبب تلفاً للأعضاء عند التعرض المتكرر',H373:'قد يسبب تلفاً للأعضاء عند التعرض المتكرر',
H400:'شديد السمية للأحياء المائية',H410:'شديد السمية للأحياء المائية وتأثيره طويل الأمد',H411:'سام للأحياء المائية وتأثيره طويل الأمد',H412:'ضار للأحياء المائية وتأثيره طويل الأمد'};
/* ---------- الفئات ---------- */
const CAT={ac:['الأحماض','#e0483a'],bs:['القواعد','#2a7fd0'],sl:['الأملاح والأكاسيد','#8a6fd0'],or:['مذيبات عضوية وهيدروكربونات ووقود','#e08a1e'],gs:['الغازات','#1aa08a'],in:['كواشف وأدلة','#d0559a'],ot:['مواد أخرى','#6b7a8a']};
/* [صفحة, الاسم كما في الفهرس, EN, فئة, شكل, لون, رموز, الإشارة, أكواد H, (تخزين خاص)] */
const D=[
[7,'محلول الأمونيا','Ammonia solution','bs','liq','#dfeef2','05 07 09','خطر','H314 H335 H400','يُخزَّن بارداً في عبوة محكمة جيدة التهوية؛ يبعد عن الأحماض والهالوجينات ومركّبات الفضة.'],
[9,'الجليسرول','Glycerol','ot','liq','#e9eee0','','—',''],
[12,'شمع البرافين','Paraffin wax','ot','block','#f4f1e6','','—','','مادة صلبة قابلة للاحتراق: يبعد عن اللهب؛ يحفظ في مكان بارد جاف.'],
[14,'الإيثانول','Ethanol','or','liq','#e8f1f4','02 07','خطر','H225 H319'],
[16,'فوق أكسيد الهيدروجين','Hydrogen peroxide','ot','liq','#e3f1f6','05 07','خطر','H302 H318','عبوة معتمة مع فتحة تنفيس؛ بارداً بعيداً عن المواد العضوية والمعادن والمواد القابلة للاشتعال. (التصنيف لتركيز نحو 30%؛ التركيزات الأعلى مؤكسدة).'],
[18,'الميثانول','Methanol','or','liq','#e8f1f4','02 06 08','خطر','H225 H301+H311+H331 H370'],
[20,'البروبانول','Propan-1-ol','or','liq','#e8f1f4','02 05 07','خطر','H225 H318 H336'],
[23,'الهكسان','n-Hexane','or','liq','#f0f1d8','02 07 08 09','خطر','H225 H304 H315 H336 H361 H373 H411'],
[26,'الهكسين','1-Hexene','or','liq','#f0f1d8','02 08','خطر','H225 H304'],
[28,'حمض النيتريك','Nitric acid','ac','liq','#f3e7a3','03 05 06','خطر','H272 H290 H314 H331','خزانة أحماض مستقلة بعيداً تماماً عن المواد العضوية والمذيبات والمختزلات؛ عبوة زجاجية بغطاء مقاوم.'],
[30,'حمض الهيدروكلوريك','Hydrochloric acid','ac','liq','#e6f1ea','05 07','خطر','H290 H314 H335'],
[32,'حمض الكبريتيك','Sulfuric acid','ac','liq','#eef0e2','05','خطر','H290 H314','تخزين على رف منخفض؛ يضاف الحمض إلى الماء ببطء وليس العكس؛ يبعد عن الماء والقواعد والمواد العضوية.'],
[34,'حمض الأسيتيك','Acetic acid (glacial)','ac','liq','#eaf3ee','02 05','خطر','H226 H314','يجمد قرب 16°م؛ يبعد عن المؤكسدات (حمض النيتريك وبيرمنجنات) ومصادر الإشعال.'],
[37,'نترات البوتاسيوم','Potassium nitrate','sl','crystal','#f3f3ee','03','تحذير','H272'],
[40,'نترات الرصاص','Lead(II) nitrate','sl','crystal','#f1f1ec','03 05 07 08 09','خطر','H272 H302+H332 H318 H360 H373 H410'],
[43,'ثاني كرومات البوتاسيوم','Potassium dichromate','sl','crystal','#e8721c','03 05 06 08 09','خطر','H272 H301 H314 H317 H330 H334 H340 H350 H360 H372 H410'],
[46,'كلوريد البوتاسيوم','Potassium chloride','sl','crystal','#f3f3ee','','—',''],
[49,'كلوريد الكالسيوم','Calcium chloride','sl','crystal','#f3f3ee','07','تحذير','H319','عبوة محكمة جداً: ماصة للرطوبة.'],
[51,'كلوريد الباريوم','Barium chloride','sl','crystal','#f3f3ee','06','خطر','H301 H332'],
[53,'كلوريد الرصاص الثنائي','Lead(II) chloride','sl','powder','#f3f3ee','07 08 09','خطر','H302+H332 H360 H373 H410'],
[55,'كلوريد الفضة','Silver chloride','sl','powder','#ecebea','09','تحذير','H410','عبوة معتمة بعيداً عن الضوء.'],
[58,'كلوريد الخارصين','Zinc chloride','sl','crystal','#f3f3ee','05 07 09','خطر','H302 H314 H410','عبوة محكمة: ماصة للرطوبة.'],
[60,'كلوريد الأمونيوم','Ammonium chloride','sl','crystal','#f3f3ee','07','تحذير','H302 H319'],
[62,'بيرمنجنات البوتاسيوم','Potassium permanganate','sl','crystal','#4b1a63','03 05 07 09','خطر','H272 H302 H314 H410'],
[64,'ثاني أكسيد المنجنيز','Manganese dioxide','sl','powder','#2b2b2e','07','تحذير','H302+H332'],
[66,'ثاني أكسيد التيتانيوم','Titanium dioxide','sl','powder','#fafafa','','—',''],
[69,'كبريتات الخارصين','Zinc sulfate','sl','crystal','#f3f3ee','05 07 09','خطر','H302 H318 H410'],
[71,'كبريتات الألومنيوم','Aluminium sulfate','sl','crystal','#f3f3ee','05','خطر','H318'],
[73,'كبريتات النحاس','Copper(II) sulfate','sl','crystal','#2a73d8','05 07 09','خطر','H302 H318 H410'],
[75,'كبريتات الصوديوم','Sodium sulfate','sl','crystal','#f3f3ee','','—',''],
[77,'هيدروكسيد الباريوم','Barium hydroxide','bs','crystal','#f3f3ee','05 07','خطر','H302+H332 H314'],
[79,'هيدروكسيد المغنيسيوم','Magnesium hydroxide','bs','powder','#fafafa','','—',''],
[81,'هيدروكسيد البوتاسيوم','Potassium hydroxide','bs','pellets','#f3f3ee','05 07','خطر','H290 H302 H314'],
[83,'هيدروكسيد الصوديوم','Sodium hydroxide','bs','pellets','#f3f3ee','05','خطر','H290 H314'],
[86,'هيدروكسيد الأمونيوم','Ammonium hydroxide','bs','liq','#dfeef2','05 07 09','خطر','H314 H335 H400'],
[88,'يوديد البوتاسيوم','Potassium iodide','sl','crystal','#f3f3ee','','—','','عبوة معتمة محكمة بعيداً عن الضوء والرطوبة.'],
[90,'يوديد الرصاص الثنائي','Lead(II) iodide','sl','powder','#f1c40f','07 08 09','خطر','H302+H332 H360 H373 H410'],
[92,'كربونات الكالسيوم','Calcium carbonate','sl','powder','#fafafa','','—',''],
[94,'كربونات السترانشيوم','Strontium carbonate','sl','powder','#fafafa','','—',''],
[96,'كربونات الليثيوم','Lithium carbonate','sl','powder','#fafafa','07','تحذير','H302 H319'],
[98,'فينول فيثالين','Phenolphthalein','in','powder','#fafafa','08','خطر','H341 H350 H361'],
[100,'الميثيل البرتقالي','Methyl orange','in','powder','#e8932a','06','خطر','H301'],
[103,'اليود','Iodine','in','crystal','#3a2650','07 08 09','تحذير','H312+H332 H315 H319 H335 H372 H400','عبوة زجاجية محكمة بعيداً عن الضوء والمعادن والأمونيا؛ يتصاعد بخاره في الجو الحار.'],
[106,'محلول فهلنج 1','Fehling\'s solution A','in','liq','#2d7fe0','07 09','تحذير','H302 H315 H319 H410'],
[107,'محلول فهلنج 2','Fehling\'s solution B','in','liq','#dfeef2','05','خطر','H290 H314'],
[108,'حمض البنزويك','Benzoic acid','ac','powder','#fafafa','05 08','خطر','H315 H318 H372'],
[110,'أسيتات الصوديوم المائية','Sodium acetate trihydrate','sl','crystal','#f3f3ee','','—',''],
[112,'بودرة الكبريت','Sulfur powder','ot','powder','#e8d533','07','تحذير','H315','غبار قابل للاشتعال: يبعد عن المؤكسدات ومصادر الشرر.'],
[127,'الأسيتيلين','Acetylene','gs','gas','#8d3b3b','02 04','خطر','H220 H280'],
[128,'البروم','Bromine','ot','liq','#8a2b12','05 06 09','خطر','H314 H330 H400','خزانة غازات/مواد سامة مبردة وجيدة التهوية؛ عبوة زجاجية محكمة بعيداً عن المعادن والمواد العضوية والأمونيا.'],
[129,'ميثيل إيثيل كيتون','Methyl ethyl ketone','or','liq','#e8f1f4','02 07','خطر','H225 H319 H336'],
[130,'ثنائي إيثانول أمين','Diethanolamine','bs','liq','#eef0e2','05 07 08','خطر','H302 H315 H318 H373 H412'],
[132,'أمونيا','Ammonia (gas)','gs','gas','#7aa6c2','04 05 06 09','خطر','H221 H280 H314 H331 H400'],
[134,'حمض الفسفوريك','Phosphoric acid','ac','liq','#eef0e2','05','خطر','H290 H314'],
[135,'ثاني أكسيد الكبريت','Sulfur dioxide','gs','gas','#c8b650','04 05 06','خطر','H280 H314 H331'],
[136,'يوريا','Urea','ot','crystal','#f3f3ee','','—',''],
[138,'أوكتان','Octane','or','liq','#f3efd0','02 07 08 09','خطر','H225 H304 H315 H336 H410'],
[140,'أسيتون','Acetone','or','liq','#e8f1f4','02 07','خطر','H225 H319 H336'],
[141,'كبريتيد الهيدروجين','Hydrogen sulfide','gs','gas','#c9b24a','02 04 06 09','خطر','H220 H280 H330 H400','عبوات قائمة مثبتة في مكان جيد التهوية مع كاشف تسرب؛ غاز سام جداً برائحة البيض الفاسد (يُفقد الشمّ بتركيز عالٍ).'],
[142,'الفينول','Phenol','or','crystal','#f6ede9','05 06 08','خطر','H301+H311+H331 H314 H341 H373'],
[145,'ثنائي كلورو إيثيلين','1,2-Dichloroethylene','or','liq','#e8f1f4','02 07','خطر','H225 H332 H412'],
[146,'أول أكسيد الكربون','Carbon monoxide','gs','gas','#6e7f8f','02 04 06 08','خطر','H220 H280 H331 H360 H372','أسطوانة مثبتة في مكان جيد التهوية مع كاشف للغاز؛ غاز عديم اللون والرائحة وقاتل.'],
[147,'كيروسين','Kerosene','or','liq','#f1e7a8','02 07 08 09','خطر','H226 H304 H315 H336 H411'],
[148,'كبريت','Sulfur','ot','powder','#e8d533','07','تحذير','H315','غبار قابل للاشتعال: يبعد عن المؤكسدات ومصادر الشرر.'],
[149,'هيبو كلوريت الصوديوم','Sodium hypochlorite','ot','liq','#e9f0a8','05 09','خطر','H290 H314 H400','عبوة بلاستيكية معتمة بعيداً عن الأحماض (يتحرر الكلور السام) والضوء والحرارة.'],
[150,'كلوريد الألومنيوم','Aluminium chloride','sl','powder','#f4f1d6','05','خطر','H314','يتفاعل بعنف مع الماء ويتحرر HCl: عبوة محكمة جافة.'],
[151,'ميثان','Methane','gs','gas','#a33a3a','02 04','خطر','H220 H280'],
[152,'بنتان','Pentane','or','liq','#e8f1f4','02 07 08 09','خطر','H225 H304 H336 H411'],
[153,'بنزول','Benzene','or','liq','#e8f1f4','02 07 08','خطر','H225 H304 H315 H319 H340 H350 H372 H412'],
[154,'أكسجين','Oxygen','gs','gas','#e6ebef','03 04','خطر','H270 H280','يُفصل عن الغازات القابلة للاشتعال بمسافة لا تقل عن 6 م أو بحاجز؛ يبعد عن الشحوم والزيوت.'],
[155,'كلوروبنزين','Chlorobenzene','or','liq','#e8f1f4','02 07 09','تحذير','H226 H332 H411'],
[156,'حمض الهيدروفلوريك','Hydrofluoric acid','ac','liq','#e3f1f6','05 06','خطر','H300+H310+H330 H314','عبوة بلاستيكية (يتلف الزجاج)؛ خزانة مقفلة؛ مع جل غلوكونات الكالسيوم للإسعاف؛ أخطر الأحماض.'],
[158,'حمض الهيدروكلوريك اللامائي','Hydrogen chloride (anhydrous)','gs','gas','#9fb9c8','04 05 06','خطر','H280 H314 H331'],
[159,'تولوين','Toluene','or','liq','#e8f1f4','02 07 08','خطر','H225 H304 H315 H336 H361 H373'],
[160,'هيدرازين','Hydrazine','or','liq','#e8f1f4','02 05 06 08 09','خطر','H226 H301+H311+H331 H314 H317 H350 H410','خزانة مقفلة بعيداً عن المؤكسدات والأحماض والمعادن؛ مسرطن محتمل.'],
[161,'سولار','Diesel fuel','or','liq','#e6b94a','02 07 08 09','خطر','H226 H304 H315 H332 H351 H373 H411'],
[162,'سلفولان','Sulfolane','or','liq','#eef0e2','07','تحذير','H302'],
[163,'ثنائي ميثيل ثنائي الكبريت','Dimethyl disulfide','or','liq','#f1eec4','02','خطر','','تصنيف تفصيلي: راجع الصفحة المرجعية في ملف MSDS. مادة سائلة قابلة للاشتعال ذات رائحة نفّاذة.'],
[164,'ثنائي كلورو البروبيلين','Dichloropropylene','or','liq','#e8f1f4','02','خطر','','تصنيف تفصيلي: راجع الصفحة المرجعية في ملف MSDS. مركب عضوي مكلور سريع الاشتعال وسام.'],
[165,'هيدروجين','Hydrogen','gs','gas','#a33a3a','02 04','خطر','H220 H280'],
[166,'ايزوأوكتان','Isooctane','or','liq','#f3efd0','02 07 08 09','خطر','H225 H304 H315 H336 H410'],
[168,'رغوة الحريق','Fire-fighting foam','ot','liq','#e9d9a8','','—','','خليط تجاري: تصنيفه يختلف بحسب المنتج؛ راجع بطاقة المنتج والصفحة المرجعية في ملف MSDS.'],
[169,'بنزين','Gasoline','or','liq','#f1d68a','02 07 08 09','خطر','H224 H304 H315 H336 H340 H350 H361 H411'],
[170,'بيوتان','Butane','gs','gas','#a33a3a','02 04','خطر','H220 H280'],
[171,'مازوت','Fuel oil (mazut)','or','liq','#2d2a26','','—','','خليط هيدروكربونات ثقيلة: التصنيف يتفاوت بحسب المنتج؛ راجع الصفحة المرجعية في ملف MSDS.'],
[172,'هيدروكسيد الكالسيوم','Calcium hydroxide','bs','powder','#fafafa','05 07','خطر','H315 H318 H335'],
[173,'إسفلت','Asphalt (bitumen)','ot','block','#26231f','','—','','مادة قارية: تُستعمل ساخنة فتسبب حروقاً شديدة وأبخرة؛ راجع الصفحة المرجعية في ملف MSDS.']
];
/* ---------- نصوص الوقاية والتخزين والإسعاف (عامة حسب الرموز) ---------- */
const PREV={'02':'ابعد المادة عن اللهب والشرر والأسطح الساخنة ولا تدخّن؛ اعمل في مكان جيد التهوية.','03':'ابعدها عن المواد القابلة للاشتعال والعضوية والمختزلة ولا تخلطها بها.','04':'ثبّت الأسطوانة بسلسلة وتأكد من سلامة الصمام والوصلات؛ لا تعرّضها للحرارة.','05':'ارتدِ قفازات ونظارات واقية (وواقي وجه للتراكيز العالية) ومعطف المختبر.','06':'اعمل داخل خزانة سحب الغازات بقفازات ونظارات؛ لا تأكل ولا تشرب واغسل يديك بعد العمل.','07':'تجنّب ملامسة العين والجلد واستنشاق الغبار أو البخار؛ ارتدِ نظارات وقفازات.','08':'احصل على التعليمات قبل الاستعمال؛ تجنّب التعرض (خاصة الحوامل) وأقلّ الكمية للحد الأدنى.','09':'لا تُصرَّف في المجاري؛ اجمع المخلفات في وعاء نفايات مخصص.'};
const FA=[
[/H33[0-6]|H370/,'🌬️ الاستنشاق: انقله فوراً إلى الهواء الطلق، وإن صعب التنفس فاطلب الإسعاف.'],
[/H31[489]/,'👁️ العين: اغسلها بماء جارٍ 15 دقيقة على الأقل مع إبقاء الجفنين مفتوحين واطلب الطبيب.'],
[/H31[0245]|H317/,'🧴 الجلد: انزع الملابس الملوثة واغسل الجلد بوفرة من الماء 15 دقيقة.'],
[/H30[0-4]/,'👄 البلع: اغسل الفم بالماء ولا تُحدِث القيء؛ اطلب المساعدة الطبية فوراً.']];
const CATSTO={ac:'خزانة أحماض على رف منخفض بعيداً عن القواعد والمعادن والمؤكسدات؛ عبوة محكمة ومعنونة.',bs:'بعيداً عن الأحماض؛ عبوة بلاستيكية أو زجاجية بغطاء مناسب (الهيدروكسيدات تُلصق السدادات الزجاجية)؛ ماصة للرطوبة وCO₂.',or:'خزانة المواد القابلة للاشتعال بعيداً عن مصادر الحرارة والشرر والمؤكسدات؛ عبوة مغلقة وتهوية جيدة.',gs:'أسطوانة قائمة ومثبتة بسلسلة، في مكان جيد التهوية بعيداً عن الحرارة والشمس؛ الصمام مغلق وغطاء الحماية مركّب.',sl:'مكان بارد وجاف، عبوة محكمة الإغلاق ومعنونة.',in:'مكان بارد وجاف، عبوة محكمة ومعنونة.',ot:'مكان بارد وجاف جيد التهوية، عبوة محكمة ومعنونة.'};
const CATSP={ac:'التسرب: حيّد بمادة كربونات/بيكربونات ثم امسح بقطع ماص وتخلّص منه حسب تعليمات النفايات (لا تستعمل نشارة الخشب).',bs:'التسرب: حيّد بحمض ضعيف مخفف أو بمادة ماصة ثم اغسل الموضع بالماء.',or:'التسرب: أطفئ كل مصادر الإشعال، وهوِّ المكان، وامتصه بمادة ماصة خاملة (رمل/فيرميكوليت) في وعاء مغلق.',gs:'التسرب: أغلق الصمام إن أمكن وأخلِ المكان وهوِّه؛ لا تدخل بلا جهاز تنفس.',sl:'التسرب: اكنس بحذر دون إثارة غبار واجمعه في وعاء مغلق للنفايات.',in:'التسرب: اجمع بحذر دون غبار واغسل الموضع.',ot:'التسرب: امتصه بمادة ماصة خاملة واجمعه في وعاء مغلق.'};
const CATFIRE={ac:'الحريق: استعمل وسيلة تناسب المحيط (مسحوق/ CO₂ / رغوة)؛ لا ترشّ الماء مباشرة على الحمض المركّز.',bs:'الحريق: مسحوق جاف أو CO₂ أو رغوة.',or:'الحريق: رغوة مقاومة للكحول أو CO₂ أو مسحوق جاف؛ لا تستعمل الماء المباشر.',gs:'الحريق: أوقف التسرب قبل الإطفاء وبرّد الأسطوانات بالماء من بعيد.',sl:'الحريق: وسيلة تناسب المحيط؛ المؤكسدات تغذّي الحريق فلا تخنقه بالكتم.',in:'الحريق: وسيلة تناسب المحيط.',ot:'الحريق: وسيلة تناسب المحيط.'};
function parse(e){const hh=(e[8]||'').split(' ').filter(Boolean),pics=(e[6]||'').split(' ').filter(Boolean);
 const hs=hh.map(c=>{const k=c.includes('+')?c:c;return [c,H[c]||H[c.split('+')[0]]||'']});
 const sto=[];if(e[9])sto.push(e[9]);if(!e[9]||!/خزانة|مكان|عبوة/.test(e[9])||e[9].length<70)sto.push(CATSTO[e[3]]);
 if(pics.includes('03')&&e[3]!=='gs'&&!e[9])sto.push('مؤكسِد: بعيداً عن المواد القابلة للاشتعال والعضوية والمختزلة.');
 if(pics.includes('06')&&e[3]!=='gs'&&!/مقفلة/.test(e[9]||''))sto.push('سام: خزانة مقفلة مع سجل صرف.');
 const fa=[];const hj=hh.join(' ');FA.forEach(f=>{if(f[0].test(hj))fa.push(f[1])});
 return {p:e[0],n:e[1],en:e[2],cat:e[3],form:e[4],col:e[5],pics,sig:e[7],h:hs,sto:sto,prev:pics.map(x=>PREV[x]),fa,sp:CATSP[e[3]],fire:CATFIRE[e[3]],raw:e}}
const DB=D.map(parse);
/* مواد من كشف المختبر ليست في ملف MSDS PDF: [اسم الصحيفة, EN, فئة, شكل, لون, رموز, إشارة, H, تخزين] */
const X=[
['نيترات الفضة','Silver nitrate','sl','crystal','#f3f3ee','03 05 09','خطر','H272 H314 H410','عبوة معتمة بعيداً عن الضوء والمواد العضوية؛ تُسوّد الجلد والأقمشة.'],
['كلوريد النحاس الثنائي','Copper(II) chloride','sl','crystal','#3aa07a','05 07 09','خطر','H302 H312 H318 H410'],
['كلوريد الحديد الثنائي','Iron(II) chloride','sl','crystal','#9fc08a','05 07','خطر','H302 H314','عبوة محكمة: يتأكسد بالهواء والرطوبة.'],
['كلوريد الحديد الثلاثي','Iron(III) chloride','sl','crystal','#c28a3a','05 07','خطر','H290 H302 H315 H318','عبوة محكمة: ماص للرطوبة وأكّال للمعادن.'],
['نيترات الصوديوم','Sodium nitrate','sl','crystal','#f3f3ee','03 07','تحذير','H272 H319'],
['ثيوسيانات الأمونيوم','Ammonium thiocyanate','sl','crystal','#f3f3ee','07','تحذير','H302+H332 H312+H332 H412'],
['كلوريد الكوبلت الثنائي','Cobalt(II) chloride','sl','crystal','#c2527a','07 08 09','خطر','H302 H317 H334 H341 H350 H360 H410','مادة مسرطنة محتملة: خزانة مقفلة وتقليل التعامل معها.'],
['نيترات النيكل','Nickel(II) nitrate','sl','crystal','#3aa05a','03 05 07 08 09','خطر','H272 H302+H332 H315 H318 H334 H317 H341 H350 H360 H372 H410'],
['كرات الرصاص','Lead shot','sl','pellets','#7d868e','08 09','خطر','H360 H373 H410','اغسل اليدين بعد اللمس؛ لا تُستعمل قرب الطعام؛ تُجمع كنفايات خطرة.'],
['كبريتات الأمونيوم','Ammonium sulfate','sl','crystal','#f3f3ee','','—',''],
['أزرق البروموثيمول','Bromothymol blue','in','powder','#3a8fe0','','—',''],
['محلول بندكت','Benedict\'s solution','in','liq','#2d7fe0','','—','','راجع نص مرجع المدرسة أدناه؛ محلول قلوي يحتوي كبريتات النحاس.'],
['نفط خام','Crude oil','or','liq','#2d2a26','02 08','خطر','','سائل قابل للاشتعال بشدة وأبخرته خطرة؛ خزانة المواد القابلة للاشتعال.'],
['برادة الحديد','Iron filings','sl','powder','#7d868e','','—','','مكان جاف: تصدأ بالرطوبة.'],
['جرافيت','Graphite','ot','powder','#3a3a3d','','—',''],
['بوكسيت','Bauxite','ot','powder','#b5653a','','—',''],
['عنصر النحاس','Copper (metal)','ot','block','#c77b46','','—',''],
['خارصين','Zinc','sl','powder','#9aa6ae','','—','','مسحوق الخارصين دقيق الحبيبات قابل للاشتعال ويتفاعل مع الأحماض مولداً الهيدروجين؛ راجع نص مرجع المدرسة.']
];
const XD=X.map(x=>parse([0,x[0],x[1],x[2],x[3],x[4],x[5],x[6],x[7],x[8]]));
/* مطابقة اسم المادة بصحيفة المدرسة */
const K=s=>String(s||'').replace(/[ًٌٍَُِّْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/نيترات/g,'نترات').replace(/جليسرول|جلسرول/g,'جليسرول').replace(/كاليسيوم/g,'كالسيوم').replace(/ووم/g,'وم').replace(/[()|\-–—_،,]|\b(ii|iii)\b/gi,' ').replace(/(^|\s)ال/g,'$1').replace(/\s+/g,' ').trim();
const tk=s=>new Set(K(s).split(' ').filter(Boolean));
const ALIAS={'يوديد الرصاص الثنائي':'يوديد الرصاص (II)','محلول فهلنج 1':'فهلنج 1','محلول فهلنج 2':'فهلنج 2','كبريت':'','بودرة الكبريت':'بودرة الكبريت'};
function refFor(n,refs){const t=ALIAS[n]!=null?ALIAS[n]:n;if(!t)return null;const A=tk(t);let best=null,bs=0;refs.forEach(r=>{const B=tk(r.title);let i=0;A.forEach(x=>{if(B.has(x))i++});const s=i/Math.max(A.size,B.size||1);if(s>bs){bs=s;best=r}});return bs>=0.99?best:null}

/* ---------- رسم المواد ---------- */
function matSvg(form,col,lab,sz){sz=sz||96;const L=String(lab||'').slice(0,14).replace(/[&<>"]/g,'');col=col||'#e9eef2';
 const dark=/^#(2|3|4|5|1|0)/.test(col)&&parseInt(col.slice(1,3),16)<0x70;
 const glass='<defs><linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient></defs>';
 let b='';
 if(form==='liq'){b=`<rect x="40" y="8" width="24" height="12" rx="3" fill="#2b2f36"/><path d="M42 20h20v14c10 5 18 14 18 26v38c0 7-5 12-12 12H36c-7 0-12-5-12-12V60c0-12 8-21 18-26z" fill="#fff" stroke="#8aa0ad" stroke-width="2.5"/><path d="M26 66h52v32c0 6-4 10-10 10H36c-6 0-10-4-10-10z" fill="${col}" stroke="#8aa0ad" stroke-width="1"/><path d="M42 20h20v14c10 5 18 14 18 26v38c0 7-5 12-12 12H36c-7 0-12-5-12-12V60c0-12 8-21 18-26z" fill="url(#gl)"/><rect x="32" y="72" width="40" height="22" rx="2" fill="#fff" opacity=".92"/><text x="52" y="86" font-size="${L.length>9?6:8}" text-anchor="middle" fill="#111" font-family="sans-serif" font-weight="700">${L}</text>`}
 else if(form==='gas'){b=`<rect x="44" y="6" width="16" height="8" rx="2" fill="#555"/><rect x="48" y="14" width="8" height="12" fill="#777"/><rect x="30" y="24" width="44" height="82" rx="20" fill="${col}" stroke="#44525c" stroke-width="2.5"/><rect x="30" y="24" width="44" height="82" rx="20" fill="url(#gl)"/><rect x="36" y="56" width="32" height="22" rx="2" fill="#fff" opacity=".92"/><text x="52" y="70" font-size="${L.length>9?6:8}" text-anchor="middle" fill="#111" font-family="sans-serif" font-weight="700">${L}</text>`}
 else if(form==='block'){b=`<path d="M16 80l14-26h52l14 26z" fill="${col}" stroke="#7b8a94" stroke-width="2"/><rect x="16" y="80" width="82" height="22" rx="3" fill="${col}" stroke="#7b8a94" stroke-width="2"/><path d="M30 54h52l14 26H16z" fill="#fff" opacity=".18"/>`}
 else{const jar=`<rect x="26" y="14" width="52" height="12" rx="3" fill="#2b2f36"/><path d="M28 26h48v10c6 3 10 8 10 14v48c0 7-5 12-12 12H30c-7 0-12-5-12-12V50c0-6 4-11 10-14z" fill="#fff" stroke="#8aa0ad" stroke-width="2.5"/>`;
  let fill='';
  if(form==='powder')fill=`<path d="M20 74c10-18 20-26 32-26s22 8 32 26v22c0 6-4 10-10 10H30c-6 0-10-4-10-10z" fill="${col}" stroke="#9aa6ae" stroke-width="1"/>`;
  else if(form==='pellets')fill=[[34,84],[46,80],[58,84],[70,80],[40,94],[52,92],[64,94],[78,92],[30,98]].map(p=>`<ellipse cx="${p[0]}" cy="${p[1]}" rx="6" ry="4.4" fill="${col}" stroke="#9aa6ae"/>`).join('');
  else fill=[[36,84,0],[48,76,18],[60,84,-14],[70,74,25],[42,96,-20],[56,94,12],[72,94,-8],[30,98,30]].map(p=>`<polygon points="-6,-5 6,-7 8,4 -3,7" transform="translate(${p[0]} ${p[1]}) rotate(${p[2]})" fill="${col}" stroke="${dark?'#fff':'#6c7b86'}" stroke-opacity=".6"/>`).join('');
  b=jar+fill+`<path d="M28 26h48v10c6 3 10 8 10 14v48c0 7-5 12-12 12H30c-7 0-12-5-12-12V50c0-6 4-11 10-14z" fill="url(#gl)"/><rect x="30" y="56" width="44" height="18" rx="2" fill="#fff" opacity=".92"/><text x="52" y="68" font-size="${L.length>9?6:8}" text-anchor="middle" fill="#111" font-family="sans-serif" font-weight="700">${L}</text>`}
 return `<svg viewBox="0 0 104 120" width="${sz}" height="${Math.round(sz*1.15)}" aria-hidden="true" style="flex:none">${glass}${b}</svg>`}
/* ---------- أيقونات الأدوات ---------- */
const S='fill="none" stroke="#1fb5a5" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"',F='fill="#4fd1c5" fill-opacity=".35"';
const T={
beaker:`<path d="M18 12v38a6 6 0 0 0 6 6h24a6 6 0 0 0 6-6V12" ${S}/><path d="M14 12h40" ${S}/><path d="M19 30h34v20a5 5 0 0 1-5 5H24a5 5 0 0 1-5-5z" ${F}/><path d="M26 22h6M26 30h8" ${S}/>`,
conical:`<path d="M26 8h12M28 8v16L12 52a4 4 0 0 0 4 6h32a4 4 0 0 0 4-6L36 24V8" ${S}/><path d="M20 42h24l8 11a3 3 0 0 1-3 4H15a3 3 0 0 1-3-4z" ${F}/>`,
round:`<path d="M26 6h12M28 6v16" ${S}/><path d="M36 6v16" ${S}/><circle cx="32" cy="42" r="17" ${S}/><path d="M17 43a15 15 0 0 0 30 0z" ${F}/>`,
tube:`<path d="M24 6v40a8 8 0 0 0 16 0V6" ${S}/><path d="M20 6h24" ${S}/><path d="M24 30h16v16a8 8 0 0 1-16 0z" ${F}/>`,
tubes:`<path d="M10 40h44v14H10z" ${S}/><path d="M16 8v34M28 8v34M40 8v34" ${S}/><path d="M16 28h0M28 22h0M40 30h0" ${S}/><rect x="14" y="26" width="4" height="16" ${F}/><rect x="26" y="22" width="4" height="20" ${F}/><rect x="38" y="30" width="4" height="12" ${F}/>`,
burette:`<path d="M28 4v44M36 4v44M28 48l4 8 4-8" ${S}/><path d="M28 24h8v24h-8z" ${F}/><path d="M24 14h4M24 22h4M24 30h4M24 38h4" ${S}/><path d="M44 36h-8" ${S}/>`,
pipette:`<path d="M32 4v8M28 12h8v8h-8zM29 20l-1 22 4 12 4-12-1-22" ${S}/><path d="M30 34l2 18 2-18z" ${F}/>`,
dropper:`<path d="M24 6a8 8 0 0 1 16 0v12H24zM28 18v26l4 10 4-10V18" ${S}/><path d="M24 6a8 8 0 0 1 16 0v12H24z" fill="#0e6a78" opacity=".25"/>`,
cylinder:`<path d="M22 6h20M24 6v46a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4V6M18 58h28" ${S}/><path d="M24 30h16v22a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4z" ${F}/><path d="M24 16h6M24 24h6M24 32h6M24 40h6" ${S}/>`,
funnel:`<path d="M10 10h44L36 34v20h-8V34z" ${S}/><path d="M18 18h28L34 34h-4z" ${F}/>`,
sepfunnel:`<path d="M30 4h4M32 4v6" ${S}/><path d="M32 10c-12 0-18 12-14 22l10 12h8l10-12c4-10-2-22-14-22z" ${S}/><path d="M22 32h20l-8 12h-4z" ${F}/><path d="M32 44v10M26 52h12" ${S}/>`,
burner:`<path d="M26 34h12v22H26zM22 56h20" ${S}/><path d="M32 6c3 6 8 8 8 14a8 8 0 0 1-16 0c0-4 3-6 4-9 1 3 2 4 4 4 0-3-2-6 0-9z" fill="#ffb84a" stroke="#d9660a" stroke-width="2.5"/><path d="M26 40h12" ${S}/>`,
heater:`<rect x="10" y="38" width="44" height="16" rx="4" ${S}/><path d="M14 30h36" ${S}/><path d="M18 24c2-3 2-5 0-8M30 24c2-3 2-5 0-8M42 24c2-3 2-5 0-8" ${S}/><circle cx="46" cy="46" r="3" ${F}/>`,
balance:`<path d="M10 50h44l-4-12H14z" ${S}/><path d="M20 32h24" ${S}/><rect x="22" y="40" width="20" height="6" rx="2" ${F}/><path d="M32 32V20M20 20h24" ${S}/><rect x="14" y="8" width="20" height="8" rx="2" ${S}/>`,
therm:`<path d="M28 6a5 5 0 0 1 10 0v28a10 10 0 1 1-10 0z" ${S}/><circle cx="33" cy="46" r="6" fill="#e0483a"/><path d="M33 40V16" stroke="#e0483a" stroke-width="3"/><path d="M42 14h5M42 22h5M42 30h5" ${S}/>`,
microscope:`<path d="M26 8l10 4-6 16-10-4z" ${S}/><path d="M30 28c10 2 16 10 14 20" ${S}/><path d="M14 54h36M24 54c0-8 4-12 10-12" ${S}/><path d="M20 40h14" ${S}/><circle cx="34" cy="48" r="0"/>`,
lens:`<circle cx="26" cy="26" r="16" ${S}/><circle cx="26" cy="26" r="12" ${F}/><path d="M38 38l16 16" stroke="#0e6a78" stroke-width="6" stroke-linecap="round"/>`,
petri:`<ellipse cx="32" cy="38" rx="24" ry="9" ${S}/><path d="M8 38v-8c0-5 11-9 24-9s24 4 24 9v8" ${S}/><ellipse cx="32" cy="30" rx="18" ry="5" ${F}/><circle cx="26" cy="30" r="1.5" fill="#0e6a78"/><circle cx="36" cy="31" r="2" fill="#0e6a78"/>`,
watch:`<ellipse cx="32" cy="36" rx="22" ry="8" ${S}/><path d="M10 36c4-14 40-14 44 0" ${S}/><path d="M20 34c6-3 18-3 24 0" ${S}/>`,
mortar:`<path d="M10 28h44c0 14-8 24-22 24S10 42 10 28z" ${S}/><path d="M12 32h40c-2 10-9 16-20 16S14 42 12 32z" ${F}/><path d="M38 6l10 4-12 20" ${S}/>`,
dish:`<path d="M8 28h48c0 12-10 20-24 20S8 40 8 28z" ${S}/><path d="M12 30h40c-2 8-10 14-20 14S14 38 12 30z" ${F}/><path d="M24 54h16" ${S}/>`,
crucible:`<path d="M14 18h36l-6 30H20z" ${S}/><path d="M18 24h28l-4 22H22z" ${F}/><path d="M14 18h36" ${S}/>`,
stand:`<path d="M12 56h34M20 56V6" ${S}/><path d="M20 20h24v6H20zM44 20v6" ${S}/><path d="M20 38h18" ${S}/>`,
tongs:`<path d="M14 54l18-40M50 54L32 14" ${S}/><path d="M28 24l-6 4M36 24l6 4" ${S}/><path d="M32 14l0-6" ${S}/>`,
wire:`<path d="M6 42c8-14 14 14 22 0s14 14 22 0 8 6 8 6" ${S}/><circle cx="10" cy="40" r="4" ${F}/><circle cx="54" cy="48" r="4" ${F}/>`,
cell:`<rect x="12" y="20" width="40" height="26" rx="4" ${S}/><path d="M52 28h4v10h-4M20 14h6M23 11v6M40 14h6" ${S}/><path d="M20 33h24" ${S}/>`,
meter:`<rect x="14" y="6" width="36" height="52" rx="6" ${S}/><rect x="19" y="12" width="26" height="14" rx="2" ${F}/><text x="32" y="23" font-size="9" text-anchor="middle" fill="#0e6a78" font-family="sans-serif" font-weight="700">pH</text><circle cx="32" cy="40" r="6" ${S}/>`,
magnet:`<path d="M14 8h12v28a6 6 0 0 0 12 0V8h12v28a18 18 0 0 1-36 0z" ${S}/><path d="M14 8h12v8H14zM38 8h12v8H38z" fill="#e0483a" stroke="#0e6a78" stroke-width="2"/>`,
compass:`<circle cx="32" cy="32" r="22" ${S}/><path d="M32 14l6 18H26z" fill="#e0483a"/><path d="M32 50l-6-18h12z" fill="#0e6a78" opacity=".7"/>`,
spring:`<path d="M32 4v6l-10 4 20 5-20 5 20 5-20 5 20 5-10 4v6" ${S}/>`,
ruler:`<rect x="6" y="22" width="52" height="20" rx="2" ${S}/><path d="M14 22v8M22 22v5M30 22v8M38 22v5M46 22v8" ${S}/>`,
organ:`<path d="M32 8c-8 0-14 6-14 14 0 6 3 8 3 12 0 6-4 8-4 14 0 4 4 8 8 6 3-2 5 0 7 0 4 0 8-4 10-8 3-6 6-8 6-16 0-10-6-22-16-22z" ${S}/><path d="M32 14v34M26 24c4 2 8 2 12 0M26 34c4 2 8 2 12 0" ${S}/>`,
skull:`<ellipse cx="32" cy="26" rx="18" ry="18" ${S}/><path d="M22 40v10h20V40" ${S}/><circle cx="25" cy="27" r="4" ${F}/><circle cx="39" cy="27" r="4" ${F}/><path d="M28 44v6M36 44v6" ${S}/>`,
dna:`<path d="M20 6c0 14 24 14 24 26S20 46 20 58M44 6c0 14-24 14-24 26s24 14 24 26" ${S}/><path d="M24 14h16M22 24h20M22 40h20M24 50h16" ${S}/>`,
kit:`<rect x="8" y="22" width="48" height="32" rx="4" ${S}/><path d="M24 22v-6a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v6M8 36h48" ${S}/><rect x="28" y="32" width="8" height="8" rx="1" ${F}/>`,
cross:`<rect x="8" y="14" width="48" height="38" rx="5" fill="#fff" stroke="#d6001c" stroke-width="3"/><path d="M32 22v22M21 33h22" stroke="#d6001c" stroke-width="7"/>`,
bottle:`<path d="M28 6h8v10c8 3 12 8 12 16v18c0 4-3 8-8 8H24c-5 0-8-4-8-8V32c0-8 4-13 12-16z" ${S}/><path d="M18 34h28v16c0 4-3 6-6 6H24c-3 0-6-2-6-6z" ${F}/>`,
flask:`<path d="M26 6h12M28 6v18" ${S}/><path d="M36 6v18" ${S}/><path d="M28 24L12 52a4 4 0 0 0 4 6h32a4 4 0 0 0 4-6L36 24" ${S}/>`,
tube2:`<path d="M10 30h26l6 6h12M10 22h26" ${S}/><path d="M10 22v8" ${S}/>`,
generic:`<path d="M8 22l24-12 24 12v22L32 56 8 44z" ${S}/><path d="M8 22l24 12 24-12M32 34v22" ${S}/>`};
const KW=[[/انابيب اختبار|أنابيب اختبار|انبوب اختبار|حامل انابيب|حامل أنابيب/,'tubes'],[/ماسك انابيب|ماسك أنابيب|ماسك مزدوج|ماسك/,'tongs'],[/انابيب تفريغ|انابيب مختلفه|انابيب مختلفة|رنين|انابيب توصيل|أنابيب تفريغ|أنبوبة/,'tube2'],[/سحاح/,'burette'],[/قطار/,'dropper'],[/ماصه|ماصة/,'pipette'],[/مخبار|مدرج/,'cylinder'],[/قمع فصل/,'sepfunnel'],[/قمع/,'funnel'],[/دورق كروي/,'round'],[/دورق مخروط|دورق تفاعل|زجاجه وولف|زجاجة وولف/,'conical'],[/دورق|كاس|كؤوس|كوب/,'beaker'],[/بوتقه|بوتقة|جفنه|جفنة/,'crucible'],[/هاون/,'mortar'],[/طبق بتري|اطباق بتري|أطباق بتري/,'petri'],[/اطباق تشريح|أطباق تشريح|طبق اختبار|زجاجه ساعه|زجاجة ساعة/,'watch'],[/مجهر|مجاهر|شرائح مجهرية/,'microscope'],[/عدسه|عدسة/,'lens'],[/ميزان|موازين/,'balance'],[/ph ميتر|ميتر/,'meter'],[/ترمومتر|ترمس|مسعر/,'therm'],[/سخان|مقلب مغناطيسي|ابريق|إبريق|لغلي/,'heater'],[/مغناطيس|مغناطيسيه|مغناطيسية/,'magnet'],[/بوصله|بوصلة/,'compass'],[/زنبرك|نابض/,'spring'],[/قدمه|قدمة|شريط متري|مضمار/,'ruler'],[/سلك|اسلاك|أسلاك|مقاومه|مقاومة|محول|كهرب|دوائر|كشاف/,'wire'],[/dna/i,'dna'],[/جمجمه|جمجمة/,'skull'],[/مجسم|مقطع|نموذج (جهاز|خلية|خليه|دماغ)/,'organ'],[/خليه|خلية|الكترود|إلكترود|شمسيه|شمسية|قنطره|قنطرة|شريط خارصين|شرائح واقطاب|شرائح وأقطاب/,'cell'],[/dna|نموذج dna/,'dna'],[/جمجمه|جمجمة/,'skull'],[/مجسم|نموذج|مقطع/,'organ'],[/اسعاف|إسعاف/,'cross'],[/حامل|حوامل|قاعده|قاعدة|ثلاثي/,'stand'],[/حقيبه|حقيبة|حقائب|كرتونه|كرتونة|صندوق|علب|كتالوج|كرات|عبوه|عبوة/,'kit'],[/شاش|تشريح/,'cross'],[/عبوة ماء|ماء مقطر/,'bottle'],[/حوض|تموج|توربين|سقوط|محرك|مكبس|نماذج الجزيئات|ديناميكا/,'kit']];
function toolSvg(name,sz){sz=sz||56;const n=N(name);let k='generic';for(const r of KW){if(r[0].test(n)||r[0].test(name)){k=r[1];break}}return `<svg viewBox="0 0 64 64" width="${sz}" height="${sz}" aria-hidden="true" style="flex:none;overflow:visible;filter:drop-shadow(0 4px 5px rgba(0,0,0,.35));color:#12a594">${T[k]}</svg>`}
/* صورة مادة حسب الاسم (للمواد في المخزون) */
const FORMS=[[/برمنجنات/,'crystal','#4b1a63'],[/كبريتات النحاس/,'crystal','#2a73d8'],[/محلول بندكت|محلول فهلنج ?1/,'liq','#2d7fe0'],[/محلول فهلنج ?2/,'liq','#dfeef2'],[/يود/,'crystal','#3a2650'],[/كبريت\b|كبريت$/,'powder','#e8d533'],[/هيدروكسيد الصوديوم/,'pellets','#f3f3ee'],[/نفط/,'liq','#2d2a26'],[/كلوريد الكوبلت/,'crystal','#c2527a'],[/كلوريد (النحاس|نحاس)/,'crystal','#3aa07a'],[/كلوريد (الحديد|حديد)/,'crystal','#c28a3a'],[/نترات (الفضة|فضة)/,'crystal','#f3f3ee'],[/نترات نيكل/,'crystal','#3aa05a'],[/برادة|كرات رصاص|خارصين|نحاس$|^نحاس|جرافيت|بوكسيت/,'powder','#7d868e'],[/ازرق بروموثيمول|أزرق بروموثيمول|دليل/,'liq','#3a8fe0'],[/جليسرول|محلول|ايثانول|إيثانول|حمض|فوق|هكسان/,'liq','#e8f1f4']];
function matImg(name,en,sz){const n=N(name+' '+(en||''));let f=null;for(const r of FORMS){if(r[0].test(name)||r[0].test(n)){f=r;break}}
 if(!f){const d=DB.find(x=>N(x.n)===N(name))||DB.find(x=>N(x.en)===N(en));if(d)return matSvg(d.form,d.col,(en||d.en||''),sz);f=[0,'crystal','#f3f3ee']}
 return matSvg(f[1],f[2],String(en||'').split(/[ (]/)[0],sz)}

/* صور حقيقية من ويكيميديا كومنز (رخص حرة) — تُحمَّل من الإنترنت وتبقى الرسوم بديلاً عند عدم الاتصال */
const PH=[[/كبريتات النحاس|copper.{0,3}sulf/i,'Copper_sulfate_pentahydrate_crystals.jpg'],[/برمنجنات|permanganate/i,'Potassium_permanganate_crystals.jpg'],[/يوديد البوتاسيوم|potassium iodide/i,'Potassium_iodide.jpg'],[/كلوريد (ال)?نحاس|copper.{0,3}chloride/i,'Copper(II)_chloride.jpg'],[/كلوريد الأمونيوم|كلوريد الامونيوم|ammonium chloride/i,'Ammonium_chloride.jpg'],[/كربونات الكالسيوم|calcium carbonate/i,'Calcium_carbonate.jpg'],[/ثاني (أ|ا)كسيد المنجنيز|manganese.{0,3}dioxide/i,'Manganese-dioxide-sample.jpg'],[/نترات (ال)?نيكل|nickel.{0,3}nitrate/i,'Ni(NO3)2_hexahydrate_edit.jpg'],[/فينولفثالين|phenolphthalein/i,'Phenolphtalein.jpg'],[/ميثيل (ال)?برتقال|methyl orange/i,'Methyl_orange_02035.JPG'],[/جليسر|glycerol|glycerin/i,'Sample_of_Glycerine.jpg'],[/بارافين|paraffin/i,'Paraffin_wax.jpg'],[/اسيتون|أسيتون|acetone/i,'Sample_of_Acetone.jpg'],[/ايثانول|إيثانول|كحول|ethanol/i,'Ethyl_alcohol_usp_grade.jpg'],[/بيروكسيد الهيدروجين|hydrogen peroxide/i,'Peroxid_vodíku.jpg'],[/هيدروكلوريك|hydrochloric/i,'Hydrochloric_acid_30_percent.jpg'],[/كبريتيك|sulfuric|sulphuric/i,'Sulphuric_acid_96_percent_extra_pure.jpg'],[/نيتريك|nitric/i,'Nitric_acid_70_percent.jpg'],[/هيدروكسيد الصوديوم|sodium hydroxide/i,'Sodium_hydroxide.jpg'],[/برادة|iron filings/i,'Iron_Filings.jpg'],[/خارصين|زنك|zinc/i,'Zinc_granules.JPG'],[/(^|\s)يود(\s|$)|iodine/i,'Iodine_Crystals.jpg'],[/(^|\s)كبريت(\s|$)|sulfur\b|sulphur\b/i,'Sulfur_powder.jpg'],
[/حامل (حديد|معدني|تثبيت)|ستاند|retort stand/i,'Retort_stand_with_a_clamp.jpg'],[/مشبك|clamp/i,'Universal_clamp.jpg'],[/بنزن|بنسن|bunsen/i,'Bunsen_burner.jpg'],[/أنبوب اختبار|انبوب اختبار|أنابيب اختبار|test tube/i,'Test_tubes.jpg'],[/حامل أنابيب|حامل انابيب|tube rack/i,'Plastic_Test_Tube_Rack.JPG'],[/دورق مخروطي|erlenmeyer|conical flask/i,'Erlenmeyer_flask.jpg'],[/مخبار|graduated cylinder/i,'Graduated_cylinder.jpg'],[/كأس|بيكر|beaker/i,'Beakers.jpg'],[/سحاحة|burette/i,'Mohr_burette.jpg'],[/ميزان حرارة|ترمومتر|thermometer/i,'Laboratory_thermometer-01.jpg'],[/مجهر|microscope/i,'Compound_Microscope.JPG'],[/ميزان (إلكتروني|الكتروني|رقمي|حساس)|electronic balance/i,'Balance_electronique(1).JPG'],[/نابض|دينامومتر|ديناموميتر|spring scale/i,'Spring_scale.jpg'],[/عدسة مكبرة|مكبر|magnifying/i,'Magnifying_Glass_Photo.jpg'],[/مغناطيس|magnet/i,'Magnet0873.jpg'],[/طبق بتري|petri/i,'Petri_dish.jpg'],[/ماصة|قطارة|pipet/i,'Pipetten.JPG'],[/ملقط بوتقة|ملقاط|tongs/i,'Tongs1.JPG'],[/بوتقة|crucible/i,'Melting_crucible.jpg']];
const UP={};function photoFile(name,en){const a=String(name||''),b=String(en||'');for(const r of PH){if(r[0].test(a)||r[0].test(b))return r[1]}return null}
function wrapPh(name,en,svg,sz){const up=UP[N(name)];if(up)return `<span class="ph ${up.cut?'cut':'ok'}" style="width:${sz}px;height:${sz}px;flex:none"><span class="phb">${svg}</span><img src="${up.url}" alt=""></span>`;const f=photoFile(name,en);if(!f)return svg;const u='https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(f)+'?width=360';return `<span class="ph" style="width:${sz}px;height:${sz}px;flex:none"><span class="phb">${svg}</span><img src="${u}" crossorigin="anonymous" loading="lazy" referrerpolicy="no-referrer" alt="" onerror="LM.err(this)" onload="LM.cut(this)"></span>`}
/* إزالة الخلفية البيضاء للصورة (تعمل في الوضعين الليلي والنهاري) */
function flood(x,W,H){const d=x.getImageData(0,0,W,H),a=d.data,wh=i=>{const r=a[i],g=a[i+1],b=a[i+2];return Math.min(r,g,b)>226&&Math.max(r,g,b)-Math.min(r,g,b)<24},seen=new Uint8Array(W*H),st=[];
 const push=q=>{if(!seen[q]&&wh(q*4)){seen[q]=1;st.push(q)}};for(let i=0;i<W;i++){push(i);push((H-1)*W+i)}for(let j=0;j<H;j++){push(j*W);push(j*W+W-1)}
 let n=0;while(st.length){const q=st.pop();a[q*4+3]=0;n++;const cx=q%W,cy=(q/W)|0;if(cx>0)push(q-1);if(cx<W-1)push(q+1);if(cy>0)push(q-W);if(cy<H-1)push(q+W)}
 const f=n/(W*H);if(f>.06){for(let q=0;q<W*H;q++){if(a[q*4+3]===0)continue;const cx=q%W,cy=(q/W)|0;if((cx>0&&!a[(q-1)*4+3])||(cx<W-1&&!a[(q+1)*4+3])||(cy>0&&!a[(q-W)*4+3])||(cy<H-1&&!a[(q+W)*4+3])){if(Math.min(a[q*4],a[q*4+1],a[q*4+2])>190)a[q*4+3]=90}}x.putImageData(d,0,0)}return f}
function cut(im){const w=im.parentNode;try{if(im.dataset.c)return;im.dataset.c=1;const W=Math.min(300,im.naturalWidth),H=Math.round(im.naturalHeight*W/im.naturalWidth),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,W,H);if(flood(x,W,H)>.06){im.src=c.toDataURL('image/png');w.classList.add('cut')}else w.classList.add('ok')}catch(e){w.classList.add('ok')}}
/* صورة يضيفها المستخدم لصنف (من الكاميرا أو المعرض) مع إزالة الخلفية البيضاء */
async function fromFile(f,max){max=max||520;const bm=await createImageBitmap(f),k=Math.min(1,max/Math.max(bm.width,bm.height)),W=Math.round(bm.width*k),H=Math.round(bm.height*k),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(bm,0,0,W,H);const r=flood(x,W,H);return {url:c.toDataURL('image/png'),cut:r>.06}}
function err(im){if(im.getAttribute('crossorigin')&&!im.dataset.r){im.dataset.r=1;im.removeAttribute('crossorigin');im.src=im.src;im.onload=function(){this.parentNode.classList.add('ok')}}else im.remove()}
const _mi=matImg,_ts=toolSvg;
window.LM={N,K,tk,refFor,XD,G,pic,H,CAT,DB,matSvg,toolSvg:(n,z)=>wrapPh(n,"",_ts(n,z),(z||56)+12),matImg:(n,e,z)=>wrapPh(n,e,_mi(n,e,z),(z||56)+0),photoFile,cut,err,UP,fromFile,byPage:p=>DB.find(x=>x.p===p),find:n=>{const a=N(n);if(a.length<3)return null;return DB.find(x=>N(x.n)===a)||DB.find(x=>{const b=N(x.n);return b.length>=5&&(a.includes(b)||b.includes(a))})||null}};
})();
