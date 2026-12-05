/* cert.js — شهادات التقدير: تصميم ومعاينة وحفظ PDF و Word وصورة — محلي على الجهاز فقط */
(function(){
'use strict';
const isEN=()=>!!(window.I18N&&I18N.lang==='en');
const T=(a,e)=>isEN()?e:a;
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LSg=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const LSs=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const rid=()=>Math.random().toString(36).slice(2,9);
const realAdm=()=>typeof isAdm==='function'?isAdm():LSg('ms_role','')==='admin';
let MODE='st';const adm=()=>MODE==='adm';const LK=()=>MODE==='adm'?'ms_cert_log_adm':'ms_cert_log';
const pad=(n,l)=>String(n).padStart(l||2,'0');
const dmy=iso=>{const p=String(iso||'').split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:''};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const fsafe=s=>String(s||'').replace(/[\\/:*?"<>|#&]/g,' ').replace(/\s+/g,' ').trim().slice(0,90);

/* ---------- خطوط إضافية للشهادة الإنجليزية ---------- */
(function(){if(document.getElementById('certFonts'))return;const l=document.createElement('link');l.id='certFonts';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Cinzel:wght@600;800&family=Great+Vibes&family=Aref+Ruqaa:wght@400;700&family=Lalezar&family=Tajawal:wght@400;500;700;800&display=swap';document.head.appendChild(l)})();

/* ---------- البيانات الثابتة ---------- */
const KINDS=[['st','🎒','طالب','Student'],['tc','👨‍🏫','معلم','Teacher'],['sf','🧑‍🔧','العاملون والداعمون','Staff & support'],['org','🏛️','جهات ومؤسسات','Entities']];
const TITLES=[['شهادة شكر وتقدير','Certificate of Appreciation'],['شهادة تقدير','Certificate of Recognition'],['شهادة تفوق','Certificate of Excellence'],['شهادة تميز','Certificate of Distinction'],['شهادة إنجاز','Certificate of Achievement'],['شهادة تكريم','Certificate of Honor'],['شهادة شكر','Certificate of Thanks']];
/* أسباب التكريم: [مفتاح, مذكر, مؤنث, إنجليزي] */
const RS={
 st:[['ex','تفوقه الدراسي','تفوقها الدراسي','outstanding academic achievement'],['pr','تقدمه الملحوظ في مستواه','تقدمها الملحوظ في مستواها','remarkable progress'],['mo','حسن أخلاقه','حسن أخلاقها','good manners and character'],['cm','التزامه وانضباطه','التزامها وانضباطها','commitment and discipline'],['at','مواظبته على الحضور','مواظبتها على الحضور','regular attendance'],['pa','مشاركته الفاعلة في الصف','مشاركتها الفاعلة في الصف','active participation in class'],['ac','تميزه في الأنشطة المدرسية','تميزها في الأنشطة المدرسية','excellence in school activities'],['cr','إبداعه وابتكاره','إبداعها وابتكارها','creativity and innovation'],['co','تعاونه مع زملائه ومعلميه','تعاونها مع زميلاتها ومعلماتها','cooperation with peers and teachers']],
 tc:[['ds','تميزه في الأداء','تميزها في الأداء','distinguished performance'],['co','تعاونه المثمر','تعاونها المثمر','fruitful cooperation'],['ef','جهوده المتميزة','جهودها المتميزة','outstanding efforts'],['ik','إخلاصه وتفانيه في العمل','إخلاصها وتفانيها في العمل','sincerity and dedication'],['in','إبداعه في أساليب التدريس','إبداعها في أساليب التدريس','creative teaching methods'],['im','أثره الواضح في نتائج طلابه','أثرها الواضح في نتائج طالباتها','clear impact on student results'],['cm','التزامه وانضباطه','التزامها وانضباطها','commitment and discipline'],['av','إسهامه في الأنشطة والفعاليات','إسهامها في الأنشطة والفعاليات','contribution to school activities']],
 sf:[['ik','إخلاصه في العمل','إخلاصها في العمل','sincerity at work'],['co','تعاونه الدائم','تعاونها الدائم','constant cooperation'],['ef','جهوده المتميزة','جهودها المتميزة','outstanding efforts'],['cm','التزامه وانضباطه','التزامها وانضباطها','commitment and discipline'],['sa','حرصه على سلامة الطلبة','حرصها على سلامة الطلبة','care for student safety'],['he','رعايته الصحية للطلبة','رعايتها الصحية للطلبة','health care for students'],['sv','حسن تعامله وخدمته للجميع','حسن تعاملها وخدمتها للجميع','courteous service to everyone'],['cl','عنايته بنظافة المدرسة وجمالها','عنايتها بنظافة المدرسة وجمالها','care for the school’s cleanliness and beauty']],
 org:[['su','دعمها المتواصل للمدرسة','دعمها المتواصل للمدرسة','continuous support to the school'],['co','تعاونها المثمر','تعاونها المثمر','fruitful cooperation'],['pa','شراكتها المجتمعية الفاعلة','شراكتها المجتمعية الفاعلة','active community partnership'],['sp','رعايتها الكريمة لفعاليات المدرسة','رعايتها الكريمة لفعاليات المدرسة','generous sponsorship of school events'],['ev','إسهامها في إنجاح فعاليات المدرسة','إسهامها في إنجاح فعاليات المدرسة','contribution to the success of school events'],['aw','جهودها في التوعية والتثقيف','جهودها في التوعية والتثقيف','awareness and education efforts']]
};
const DEF_R={st:['ex','mo'],tc:['ds','co','ef','ik'],sf:['ik','co','ef'],org:['su','co']};
const ROLES=[['موظف إداري','موظفة إدارية','Administrative Staff'],['عامل خدمات','عاملة خدمات','Support Worker'],['سائق حافلة','سائقة حافلة','Bus Driver'],['مشرف حافلة','مشرفة حافلة','Bus Supervisor'],['ممرض المدرسة','ممرضة المدرسة','School Nurse'],['طبيب المدرسة','طبيبة المدرسة','School Doctor'],['حارس أمن','حارسة أمن','Security Guard'],['فني مختبر','فنية مختبر','Lab Technician'],['أمين مصادر التعلم','أمينة مصادر التعلم','Learning Resources Officer'],['أخصائي اجتماعي','أخصائية اجتماعية','Social Worker'],['مرشد أكاديمي','مرشدة أكاديمية','Academic Counselor'],['أخصائي نفسي','أخصائية نفسية','Psychologist'],['منسق','منسقة','Coordinator'],['ولي أمر','ولية أمر','Parent'],['متطوع','متطوعة','Volunteer']];
const STAGES=[['0','كل المراحل','All stages'],['1','الحلقة الأولى (1–4)','Cycle 1 (G1–4)'],['2','الحلقة الثانية (5–8)','Cycle 2 (G5–8)'],['3','الحلقة الثالثة (9–12)','Cycle 3 (G9–12)']];

/* ---------- التصاميم ---------- */
const DS=[
 {id:'kids',ar:'نجوم المرح',en:'Fun Stars',g:'st',stg:[1],fr:'kids',dc:'stars',tf:'kid',p:{bg:['#fffdf2','#fff0f7'],rb:['#ff5c8a','#ffb020','#3cc47c','#3aa0ff','#9b6bff'],ti:'#ff3d7f',nm:'#5b3fd6',tx:'#33415c',hd:'#33415c',ac:'#ffb020',ln:'#ff9ec0'}},
 {id:'rain',ar:'قوس قزح',en:'Rainbow',g:'st',stg:[1],fr:'wave',dc:'bubbles',tf:'kid',p:{bg:['#f2fbff','#fff7e8'],rb:['#3aa0ff','#3cc47c','#ffcf3d','#ff8a3d','#ff5c8a'],ti:'#1f7ae0',nm:'#e5532d',tx:'#2c3e50',hd:'#2c3e50',ac:'#ffcf3d',ln:'#9ccff5'}},
 {id:'party',ar:'احتفال ملوّن',en:'Celebration',g:'st',stg:[1,2],fr:'classic',dc:'confetti',tf:'kid',p:{bg:['#ffffff','#fff6ec'],fr:'#f97316',fr2:'#a855f7',rb:['#f97316','#a855f7','#22c55e','#3b82f6','#ec4899'],ti:'#ea580c',nm:'#7c3aed',tx:'#3f3f46',hd:'#3f3f46',ac:'#f59e0b',ln:'#fdba74'}},
 {id:'space',ar:'رواد الفضاء',en:'Space Explorers',g:'st',stg:[2],fr:'classic',dc:'space',tf:'cal',p:{bg:['#0b1640','#24104d'],fr:'#7dd3fc',fr2:'#c4b5fd',rb:['#7dd3fc','#c4b5fd','#fda4af','#fde68a'],ti:'#ffd166',nm:'#7dd3fc',tx:'#e8eefc',hd:'#e8eefc',ac:'#ffd166',ln:'#7dd3fc',dark:1}},
 {id:'sci',ar:'عالِم المستقبل',en:'Future Scientist',g:'st',stg:[2,3],fr:'modern',dc:'atoms',tf:'cal',p:{bg:['#f0fdfa','#ecfeff'],fr:'#0d9488',fr2:'#0891b2',rb:['#14b8a6','#06b6d4','#22c55e'],ti:'#0f766e',nm:'#0e7490',tx:'#1e3a3a',hd:'#1e3a3a',ac:'#14b8a6',ln:'#5eead4'}},
 {id:'geo',ar:'عصري هندسي',en:'Modern Geometric',g:'st',stg:[3],fr:'modern',dc:'geo',tf:'cal',p:{bg:['#ffffff','#f3f1ff'],fr:'#4f46e5',fr2:'#0ea5e9',rb:['#6366f1','#0ea5e9','#a855f7'],ti:'#4338ca',nm:'#1d4ed8',tx:'#1e1b4b',hd:'#1e1b4b',ac:'#818cf8',ln:'#a5b4fc'}},
 {id:'royal',ar:'الأزرق الملكي',en:'Royal Blue',g:'st',stg:[2,3],fr:'classic',dc:'laurel',tf:'cal',p:{bg:['#fbfdff','#eaf1ff'],fr:'#1e3a8a',fr2:'gold',ti:'#1e3a8a',nm:'#9a6b12',tx:'#1f2a44',hd:'#1f2a44',ac:'#c99a2e',ln:'#c99a2e'}},
 {id:'uae',ar:'ألوان الوطن',en:'National Colors',g:'all',stg:[1,2,3],fr:'uae',dc:'laurel',tf:'cal',p:{bg:['#fffdf7','#f8f1e2'],ti:'#c8102e',nm:'#00732f',tx:'#1f2937',hd:'#1f2937',ac:'#c99a2e',ln:'#00732f'}},
 {id:'bgold',ar:'الأسود والذهب',en:'Black & Gold',g:'lux',stg:[3],fr:'lux',dc:'laurel',tf:'cal',p:{bg:['#17140f','#2c2519'],ti:'gold',nm:'#f3d98b',tx:'#efe6cf',hd:'#efe6cf',ac:'#d4af37',ln:'#d4af37',dark:1}},
 {id:'navy',ar:'الكحلي الملكي',en:'Royal Navy',g:'lux',stg:[3],fr:'lux',dc:'laurel',tf:'cal',p:{bg:['#0a1733','#16306a'],ti:'gold',nm:'#f3d98b',tx:'#eef2ff',hd:'#eef2ff',ac:'#d4af37',ln:'#d4af37',dark:1}},
 {id:'burg',ar:'العنابي الفاخر',en:'Burgundy Luxe',g:'lux',stg:[3],fr:'lux',dc:'laurel',tf:'cal',p:{bg:['#3a0913','#64142a'],ti:'gold',nm:'#f6dc94',tx:'#fbeff1',hd:'#fbeff1',ac:'#d4af37',ln:'#d4af37',dark:1}},
 {id:'emer',ar:'الزمرد والذهب',en:'Emerald & Gold',g:'lux',stg:[3],fr:'lux',dc:'laurel',tf:'cal',p:{bg:['#05261c','#0c4634'],ti:'gold',nm:'#f3d98b',tx:'#ecfdf5',hd:'#ecfdf5',ac:'#d4af37',ln:'#d4af37',dark:1}},
 {id:'pearl',ar:'اللؤلؤي الذهبي',en:'Pearl & Gold',g:'lux',stg:[2,3],fr:'lux',dc:'laurel',tf:'cal',p:{bg:['#fffdf8','#f2ece0'],ti:'gold',nm:'#7a5512',tx:'#3b3426',hd:'#3b3426',ac:'#c9a227',ln:'#c9a227'}},
 {id:'sand',ar:'الزخرفة العربية',en:'Arabesque',g:'lux',stg:[1,2,3],fr:'arab',dc:'none',tf:'cal',p:{bg:['#fdf6e6','#f3e3c0'],fr:'#7a4a1e',ti:'#6b3410',nm:'#8a5a2b',tx:'#3d2a16',hd:'#3d2a16',ac:'#d9ab4f',ln:'#b8863b'}}
];
const DEF_D={st:'kids',tc:'navy',sf:'emer',org:'bgold'};
const dsOf=id=>DS.find(d=>d.id===id)||DS[0];

/* ---------- الإعدادات والحالة ---------- */
const CFG0={school:'',zone:'',schoolEn:'',showEn:true,pr:'',prg:'m',tn:'',tg:'m',subj:'',x2n:'',x2t:'',ser:{}};
let CFG=Object.assign({},CFG0,LSg('ms_cert_cfg',{}));
const saveCfg=()=>LSs('ms_cert_cfg',CFG);
const ST0=()=>({kind:'st',ds:{},title:{},rs:JSON.parse(JSON.stringify(DEF_R)),other:{},period:'',lang:isEN()?'en':'ar',stage:'0',date:today(),list:{st:[],tc:[],sf:[],org:[]},cls:'',sec:'',q:'',role:'0',addTc:false,pg:0});
let S=Object.assign(ST0(),LSg('ms_cert_st',{}));
['st','tc','sf','org'].forEach(k=>{S.list[k]=S.list[k]||[];if(!S.rs[k])S.rs[k]=DEF_R[k].slice()});
S.date=today();
const saveSt=()=>LSs('ms_cert_st',Object.assign({},S,{q:''}));
let DATA={students:[],staff:[],school:{},ok:false};
async function loadData(){try{const a=(typeof idbGet==='function'?await idbGet('adv'):null)||{};DATA.students=a.students||[];DATA.staff=a.staff||[];DATA.school=a.school||{}}catch(e){}
 // قوائم الطلاب من «التمايز» في my zone
 try{(LSg('ms_zone_dif',[])||[]).forEach(d=>{const cls=[d.grade,d.section].filter(Boolean).join(' / ');((d.base&&d.base.rows)||[]).forEach(r=>{const n=String(r.n||'').trim();if(n&&!DATA.students.some(x=>x.n===n))DATA.students.push({id:'z'+rid(),n,gr:d.grade||'',s:d.section||'',src:'zone'})})})}catch(e){}
 const sc=DATA.school||{};
 if(!CFG.school){CFG.school=sc.n?(/^مدرسة/.test(sc.n)?sc.n:'مدرسة '+sc.n)+(sc.ring?' – الحلقة '+String(sc.ring).replace(/الحلقة\s*/,''):''):'مدرسة الخليل بن أحمد – الحلقة 3 – بنين'}
 if(!CFG.zone){CFG.zone=sc.zone?'النطاق '+String(sc.zone).replace(/النطاق\s*/,''):'النطاق 8.5'}
 const pf=LSg('ms_zone_prof',{});if(!CFG.tn&&pf.teacher)CFG.tn=pf.teacher;if(!CFG.subj&&pf.subject)CFG.subj=pf.subject;
 saveCfg();DATA.ok=true}
const teacherNames=()=>{const s=new Set;(DATA.staff||[]).forEach(t=>t.n&&s.add(t.n));try{if(typeof sttU==='function')sttU('t').forEach(n=>s.add(n))}catch(e){}return [...s].sort((a,b)=>a.localeCompare(b,'ar'))};
const staffOf=n=>(DATA.staff||[]).find(t=>t.n===n);

/* ---------- نصوص الشهادة ---------- */
const issuerTeacher=()=>S.kind==='st'&&!adm();
function texts(r,d){const en=d.lang==='en',k=d.kind,f=r.g==='f';
 const ti=TITLES[+(S.title[k]||0)]||TITLES[0];
 let intro,sub='',wish;
 if(en){
  intro=issuerTeacher()?'The '+(CFG.subj||'class')+' teacher and the school administration proudly present this certificate to':'The school administration proudly presents this certificate to';
  if(k==='st')sub=r.cls?'Class: '+r.cls:'';
  else if(k==='sf')sub=r.re||'';else if(k==='tc')sub=r.sub||'';
  wish=k==='org'?'Wishing you continued success and prosperity.':'Wishing '+(f?'her':'him')+' continued success and excellence.';
 }else{
  const pref=k==='st'?(f?'الطالبة':'الطالب'):k==='tc'?(f?'الأستاذة':'الأستاذ'):k==='sf'?(f?'السيدة':'السيد'):'';
  intro=issuerTeacher()?(CFG.tg==='f'?'تتقدم معلمة ':'يتقدم معلم ')+(CFG.subj?'مادة '+CFG.subj:'الصف')+' وإدارة المدرسة بخالص الشكر والتقدير إلى '+pref:'تتقدم إدارة المدرسة بخالص الشكر والتقدير إلى '+pref;
  if(k==='st')sub=r.cls?'الصف: '+r.cls:'';
  else if(k==='sf')sub=r.ra||'';else if(k==='tc')sub=r.sub||'';
  wish=k==='st'?(f?'متمنين لها دوام التفوق والنجاح':'متمنين له دوام التفوق والنجاح'):k==='tc'?(f?'متمنين لها مزيداً من العطاء والتميز':'متمنين له مزيداً من العطاء والتميز'):k==='sf'?(f?'متمنين لها دوام التوفيق والسداد':'متمنين له دوام التوفيق والسداد'):'متمنين لكم دوام التقدم والازدهار';
 }
 const L=RS[k].filter(x=>(S.rs[k]||[]).includes(x[0])),oth=String(S.other[k]||'').trim(),per=String(d.period||'').trim();
 let rs='';
 if(en){const a=L.map(x=>x[3]);if(oth)a.push(oth);if(a.length)rs='In recognition of '+(a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0])+(per?' '+per:'')+'.'}
 else{const a=L.map(x=>f||k==='org'?x[2]:x[1]);
  if(a.length){rs='وذلك ل'+a.join('، و');if(oth)rs+='، و'+oth.replace(/^و\s*/,'')}
  else if(oth)rs='وذلك '+(/^(ل|ب|ت|ال|على|في|من)/.test(oth)?oth:'ل'+oth);
  if(rs)rs+=(per?' '+per:'')+'.'}
 return {title:en?ti[1]:ti[0],intro,name:en?(r.e||r.n):r.n,sub,rs,wish}}
function signers(d){const en=d.lang==='en',o=[];
 const pr={t:en?'School Principal':(CFG.prg==='f'?'مديرة المدرسة':'مدير المدرسة'),n:CFG.pr||''};
 if(issuerTeacher()||(d.kind==='st'&&S.addTc))o.push({t:en?'Subject Teacher':(CFG.tg==='f'?'معلمة المادة':'معلم المادة'),n:CFG.tn||''});
 else if(CFG.x2t||CFG.x2n)o.push({t:CFG.x2t||(en?'':''),n:CFG.x2n||''});
 o.push(pr);return o}

/* ---------- الرسم ---------- */
const LW=1400,LH=990;
let EMB=null;function emblem(){if(EMB)return EMB;EMB=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='emblem.png'});return EMB}
let FNT=null;function fonts(){if(FNT)return FNT;const L=['700 80px "Aref Ruqaa"','400 40px "Aref Ruqaa"','400 60px Lalezar','400 30px Tajawal','700 30px Tajawal','800 30px Tajawal','700 60px Cinzel','400 80px "Great Vibes"'];FNT=Promise.race([Promise.all(L.map(f=>document.fonts.load(f,'شهادة Ab').catch(()=>0))),new Promise(r=>setTimeout(r,3500))]).then(()=>1);return FNT}
const rng=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
function goldG(c,x0,y0,x1,y1){const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'#8a6a1f');g.addColorStop(.25,'#f7e38f');g.addColorStop(.5,'#b8892b');g.addColorStop(.75,'#fff2b8');g.addColorStop(1,'#9c7425');return g}
const col=(c,v,x0,y0,x1,y1)=>v==='gold'?goldG(c,x0||0,y0||0,x1||LW,y1||LH):v;
function rrect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function star(c,x,y,r,n,rot,inner){c.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,rr=i%2?r*(inner||.45):r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.closePath()}
function star8(c,x,y,r){c.save();c.translate(x,y);c.beginPath();c.rect(-r,-r,2*r,2*r);c.rotate(Math.PI/4);c.rect(-r,-r,2*r,2*r);c.restore()}
function bg(c,p){const g=c.createLinearGradient(0,0,LW,LH);g.addColorStop(0,p.bg[0]);g.addColorStop(1,p.bg[1]);c.fillStyle=g;c.fillRect(0,0,LW,LH);
 const rg=c.createRadialGradient(LW/2,LH*.45,80,LW/2,LH*.45,LW*.7);rg.addColorStop(0,p.dark?'rgba(255,255,255,.06)':'rgba(255,255,255,.55)');rg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=rg;c.fillRect(0,0,LW,LH)}
function cornerOrn(c,x,y,sx,sy,st,s){c.save();c.translate(x,y);c.scale(sx*.72,sy*.72);c.strokeStyle=st;c.fillStyle=st;c.lineWidth=3;s=s||1;
 c.beginPath();c.moveTo(0,70*s);c.quadraticCurveTo(0,0,70*s,0);c.stroke();
 c.beginPath();c.moveTo(14,110*s);c.bezierCurveTo(14,40,40,14,110*s,14);c.stroke();
 c.beginPath();c.arc(36,36,10,0,Math.PI*2);c.stroke();star(c,36,36,6,4,0,.4);c.fill();
 c.beginPath();c.moveTo(70*s,0);c.quadraticCurveTo(90*s,18,70*s,30);c.quadraticCurveTo(58,18,70*s,0);c.fill();
 c.beginPath();c.moveTo(0,70*s);c.quadraticCurveTo(18,90*s,30,70*s);c.quadraticCurveTo(18,58,0,70*s);c.fill();
 c.restore()}
function curl(c,x,y,sx,sy,st){c.save();c.translate(x,y);c.scale(sx*.68,sy*.68);c.strokeStyle=st;c.lineWidth=2.6;
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(60,0,95,25,95,60);c.bezierCurveTo(95,85,70,95,55,82);c.bezierCurveTo(42,70,52,52,66,58);c.stroke();
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(0,60,25,95,60,95);c.bezierCurveTo(85,95,95,70,82,55);c.bezierCurveTo(70,42,52,52,58,66);c.stroke();
 c.beginPath();c.moveTo(18,18);c.bezierCurveTo(60,30,30,60,18,18);c.fillStyle=st;c.fill();
 c.beginPath();c.arc(118,8,4,0,7);c.arc(8,118,4,0,7);c.fill();
 c.beginPath();c.moveTo(105,8);c.lineTo(190,8);c.moveTo(8,105);c.lineTo(8,190);c.stroke();c.restore()}
function frame(c,D){const p=D.p;
 if(D.fr==='classic'){const g=col(c,p.fr2==='gold'?'gold':p.fr);c.strokeStyle=col(c,p.fr);c.lineWidth=12;c.strokeRect(30,30,LW-60,LH-60);c.strokeStyle=g;c.lineWidth=3;c.strokeRect(50,50,LW-100,LH-100);c.lineWidth=1.5;c.strokeRect(58,58,LW-116,LH-116);
  const st=p.fr2==='gold'?goldG(c,0,0,200,200):p.fr2;[[58,58,1,1],[LW-58,58,-1,1],[58,LH-58,1,-1],[LW-58,LH-58,-1,-1]].forEach(a=>cornerOrn(c,a[0],a[1],a[2],a[3],st))}
 else if(D.fr==='lux'){c.save();c.globalAlpha=p.dark?.05:.07;c.strokeStyle=p.dark?'#fff':'#a08040';c.lineWidth=1;for(let i=-LH;i<LW;i+=26){c.beginPath();c.moveTo(i,0);c.lineTo(i+LH,LH);c.stroke();c.beginPath();c.moveTo(i+LH,0);c.lineTo(i,LH);c.stroke()}c.restore();
  const g=goldG(c,0,0,LW,LH);c.strokeStyle=g;c.lineWidth=16;c.strokeRect(26,26,LW-52,LH-52);c.lineWidth=2.5;c.strokeRect(48,48,LW-96,LH-96);c.lineWidth=1.2;c.strokeRect(56,56,LW-112,LH-112);
  [[62,62,1,1],[LW-62,62,-1,1],[62,LH-62,1,-1],[LW-62,LH-62,-1,-1]].forEach(a=>curl(c,a[0],a[1],a[2],a[3],goldG(c,0,0,200,200)));
  c.fillStyle=g;[[LW/2,48],[LW/2,LH-48],[48,LH/2],[LW-48,LH/2]].forEach(a=>{c.save();c.translate(a[0],a[1]);c.rotate(Math.PI/4);c.fillRect(-9,-9,18,18);c.restore()})}
 else if(D.fr==='arab'){c.fillStyle=p.fr;c.fillRect(24,24,LW-48,48);c.fillRect(24,LH-72,LW-48,48);c.fillRect(24,24,48,LH-48);c.fillRect(LW-72,24,48,LH-48);
  c.fillStyle=p.ac;const sp=48;for(let x=48;x<=LW-48;x+=sp){star8(c,x,48,13);c.fill();star8(c,x,LH-48,13);c.fill()}for(let y=48+sp;y<LH-48;y+=sp){star8(c,48,y,13);c.fill();star8(c,LW-48,y,13);c.fill()}
  c.fillStyle=p.fr;for(let x=48;x<=LW-48;x+=sp){c.beginPath();c.arc(x,48,4,0,7);c.arc(x,LH-48,4,0,7);c.fill()}for(let y=48+sp;y<LH-48;y+=sp){c.beginPath();c.arc(48,y,4,0,7);c.arc(LW-48,y,4,0,7);c.fill()}
  c.strokeStyle=p.ac;c.lineWidth=3;c.strokeRect(84,84,LW-168,LH-168);c.lineWidth=1;c.strokeRect(92,92,LW-184,LH-184)}
 else if(D.fr==='kids'){c.lineWidth=16;c.lineCap='round';const n=p.rb.length;p.rb.forEach((cl,i)=>{c.strokeStyle=cl;c.setLineDash([34,34*(n-1)]);c.lineDashOffset=-i*34;rrect(c,34,34,LW-68,LH-68,46);c.stroke()});c.setLineDash([2,14]);c.lineDashOffset=0;c.strokeStyle=p.ln;c.lineWidth=5;rrect(c,58,58,LW-116,LH-116,34);c.stroke();c.setLineDash([]);c.lineCap='butt'}
 else if(D.fr==='wave'){const W=(y0,amp,cl,ph,top)=>{c.beginPath();c.moveTo(0,top?0:LH);for(let x=0;x<=LW;x+=10)c.lineTo(x,y0+Math.sin(x/90+ph)*amp);c.lineTo(LW,top?0:LH);c.closePath();c.fillStyle=cl;c.fill()};
  c.globalAlpha=.9;p.rb.forEach((cl,i)=>{W(44-i*7,10,cl,i*.9,true)});p.rb.slice().reverse().forEach((cl,i)=>{W(LH-44+i*7,10,cl,i*.9+2,false)});c.globalAlpha=1;
  c.strokeStyle=p.ln;c.lineWidth=4;c.setLineDash([16,12]);c.beginPath();c.moveTo(40,90);c.lineTo(40,LH-90);c.moveTo(LW-40,90);c.lineTo(LW-40,LH-90);c.stroke();c.setLineDash([])}
 else if(D.fr==='modern'){const tri=(pts,cl,a)=>{c.globalAlpha=a;c.fillStyle=cl;c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fill();c.globalAlpha=1};
  tri([[LW,0],[LW-220,0],[LW,170]],p.fr,.9);tri([[LW,0],[LW-120,0],[LW,250]],p.fr2,.75);tri([[LW,140],[LW,260],[LW-90,200]],p.rb[2]||p.fr,.6);
  tri([[0,LH],[220,LH],[0,LH-170]],p.fr,.9);tri([[0,LH],[120,LH],[0,LH-250]],p.fr2,.75);tri([[0,LH-140],[0,LH-260],[90,LH-200]],p.rb[2]||p.fr,.6);
  c.strokeStyle=p.fr;c.lineWidth=3;c.strokeRect(44,44,LW-88,LH-88);c.strokeStyle=p.fr2;c.lineWidth=1.2;c.strokeRect(54,54,LW-108,LH-108)}
 else if(D.fr==='uae'){c.fillStyle='#c8102e';c.fillRect(24,24,56,LH-48);const st=(y,cl)=>{c.fillStyle=cl;c.fillRect(80,y,LW-104,11)};st(24,'#00732f');st(46,'#000000');st(LH-35,'#00732f');st(LH-57,'#000000');
  c.strokeStyle=goldG(c,0,0,LW,LH);c.lineWidth=3;c.strokeRect(96,74,LW-130,LH-148);c.lineWidth=1;c.strokeRect(104,82,LW-146,LH-164)}
}
function deco(c,D){const p=D.p,R=rng(D.id.length*997+7),zone=()=>{const L=R()<.5;return [L?95+R()*120:LW-215+R()*120,230+R()*500]};
 if(D.dc==='stars'){for(let i=0;i<22;i++){const [x,y]=zone();c.fillStyle=p.rb[i%p.rb.length];star(c,x,y,9+R()*16,5,R()*6);c.fill()}}
 else if(D.dc==='confetti'){for(let i=0;i<46;i++){const [x,y]=zone();c.save();c.translate(x,y);c.rotate(R()*6);c.fillStyle=p.rb[i%p.rb.length];if(i%3)c.fillRect(-7,-3,14,6);else{c.beginPath();c.arc(0,0,5,0,7);c.fill()}c.restore()}
  for(let i=0;i<8;i++){const [x,y]=zone();c.strokeStyle=p.rb[i%p.rb.length];c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+10,y-14,x+20,y+14,x+30,y);c.stroke()}}
 else if(D.dc==='bubbles'){for(let i=0;i<20;i++){const [x,y]=zone();c.globalAlpha=.35;c.fillStyle=p.rb[i%p.rb.length];c.beginPath();c.arc(x,y,8+R()*22,0,7);c.fill()}c.globalAlpha=1;
  const cloud=(x,y,s)=>{c.fillStyle='#ffffff';c.globalAlpha=.95;c.beginPath();c.arc(x,y,26*s,0,7);c.arc(x+30*s,y-12*s,32*s,0,7);c.arc(x+62*s,y,26*s,0,7);c.rect(x,y,62*s,26*s);c.fill();c.globalAlpha=1};cloud(120,250,1);cloud(LW-210,700,1.1)}
 else if(D.dc==='space'){for(let i=0;i<90;i++){c.fillStyle='rgba(255,255,255,'+(.4+R()*.6)+')';const x=60+R()*(LW-120),y=60+R()*(LH-120);if(x>300&&x<1100&&y>200&&y<780)continue;c.beginPath();c.arc(x,y,R()*2.2+.4,0,7);c.fill()}
  const pl=(x,y,r,a,b,ring)=>{const g=c.createRadialGradient(x-r/3,y-r/3,r/5,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();if(ring){c.strokeStyle='rgba(253,230,138,.85)';c.lineWidth=4;c.beginPath();c.ellipse(x,y,r*1.7,r*.45,-.35,0,7);c.stroke()}};
  pl(165,560,52,'#fde68a','#f97316',true);pl(LW-170,330,38,'#a5f3fc','#2563eb',false);pl(LW-130,720,22,'#fbcfe8','#db2777',false);
  c.fillStyle='#fde68a';c.beginPath();c.arc(150,300,30,0,7);c.fill();c.fillStyle=p.bg[0];c.beginPath();c.arc(163,290,27,0,7);c.fill();
  c.save();c.translate(LW-190,560);c.rotate(-.6);c.fillStyle='#e2e8f0';c.beginPath();c.ellipse(0,0,16,44,0,0,7);c.fill();c.fillStyle='#f43f5e';c.beginPath();c.moveTo(-16,20);c.lineTo(-30,46);c.lineTo(-8,36);c.fill();c.beginPath();c.moveTo(16,20);c.lineTo(30,46);c.lineTo(8,36);c.fill();c.fillStyle='#38bdf8';c.beginPath();c.arc(0,-10,8,0,7);c.fill();c.fillStyle='#fb923c';c.beginPath();c.moveTo(-9,44);c.lineTo(0,70);c.lineTo(9,44);c.fill();c.restore();
  c.fillStyle='#ffd166';[[330,215],[1070,215],[110,780],[1290,780]].forEach(q=>{star(c,q[0],q[1],10,4,0,.3);c.fill()})}
 else if(D.dc==='atoms'){const atom=(x,y,s,cl)=>{c.strokeStyle=cl;c.lineWidth=3;for(let i=0;i<3;i++){c.beginPath();c.ellipse(x,y,46*s,16*s,i*Math.PI/3,0,7);c.stroke()}c.fillStyle=cl;c.beginPath();c.arc(x,y,7*s,0,7);c.fill()};atom(150,420,1.3,p.fr);atom(LW-150,600,1.2,p.fr2);atom(LW-140,300,.7,p.rb[2]);
  const hex=(x,y,r)=>{c.beginPath();for(let i=0;i<6;i++){const a=Math.PI/3*i+Math.PI/6;c.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))}c.closePath();c.stroke()};c.strokeStyle=p.fr2;c.lineWidth=2.5;hex(130,640,24);hex(171,664,24);hex(130,688,24);c.fillStyle=p.fr;[[130,616],[171,640],[171,688],[130,712]].forEach(q=>{c.beginPath();c.arc(q[0],q[1],5,0,7);c.fill()})}
 else if(D.dc==='geo'){c.lineWidth=2.5;for(let i=0;i<14;i++){const [x,y]=zone(),r=10+R()*20;c.strokeStyle=p.rb[i%p.rb.length];c.globalAlpha=.7;c.beginPath();for(let k=0;k<6;k++){const a=Math.PI/3*k;c.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))}c.closePath();if(i%3===0){c.fillStyle=p.rb[i%p.rb.length];c.globalAlpha=.25;c.fill()}c.stroke()}c.globalAlpha=1}
}
function laurel(c,x,y,dir,cl,s){c.save();c.translate(x,y);c.scale(dir*s,s);c.strokeStyle=cl;c.fillStyle=cl;c.lineWidth=3;c.beginPath();c.moveTo(0,40);c.quadraticCurveTo(-55,20,-60,-45);c.stroke();
 for(let i=0;i<7;i++){const t=i/7,px=-(1-(1-t)*(1-t))*60*(.4+t*.6),py=40-t*85;c.save();c.translate(px,py);c.rotate(-.9-t*.6);c.beginPath();c.ellipse(0,-9,4.5,11,0,0,7);c.fill();c.restore();c.save();c.translate(px,py);c.rotate(.5-t*.6);c.beginPath();c.ellipse(9,-2,4.5,11,1.2,0,7);c.fill();c.restore()}c.restore()}
function fit(c,txt,font,size,maxW,min){let s=size;c.font=font.replace('#',s);while(c.measureText(txt).width>maxW&&s>(min||12)){s-=2;c.font=font.replace('#',s)}return s}
function wrap(c,txt,maxW){const w=String(txt).split(/\s+/),L=[];let cur='';w.forEach(x=>{const t=cur?cur+' '+x:x;if(c.measureText(t).width>maxW&&cur){L.push(cur);cur=x}else cur=t});if(cur)L.push(cur);return L}
async function paint(cv,k,r,d,serial){await fonts();const em=await emblem();const c=cv.getContext('2d');cv.width=Math.round(LW*k);cv.height=Math.round(LH*k);c.setTransform(k,0,0,k,0,0);
 const D=dsOf(d.ds),p=D.p,en=d.lang==='en',X=texts(r,d);c.textBaseline='alphabetic';
 bg(c,p);frame(c,D);deco(c,D);
 const AR='Tajawal, "Geeza Pro", "Noto Naskh Arabic", Tahoma, sans-serif',CAL=D.tf==='kid'?'Lalezar, Tajawal, sans-serif':'"Aref Ruqaa", "Noto Naskh Arabic", serif';
 const inset=D.fr==='arab'?112:D.fr==='uae'?122:D.fr==='lux'||D.fr==='classic'?116:D.fr==='modern'?100:92;
 /* الترويسة */
 c.fillStyle=p.hd;c.direction='rtl';c.textAlign='right';const hx=LW-inset-6;
 c.font='800 25px '+AR;c.fillText('وزارة التربية والتعليم',hx,inset+12);
 fit(c,CFG.school||'','700 #px '+AR,22,360,14);c.fillText(CFG.school||'',hx,inset+46);
 c.font='600 21px '+AR;c.fillText(CFG.zone||'',hx,inset+78);
 if(CFG.showEn){c.direction='ltr';c.textAlign='left';const lx=inset+6;c.font='700 21px '+AR;c.fillText('Ministry of Education',lx,inset+12);let ly=inset+44;
  if(CFG.schoolEn){fit(c,CFG.schoolEn,'600 #px '+AR,19,340,12);c.fillText(CFG.schoolEn,lx,ly);ly+=30}
  const zn=String(CFG.zone||'').match(/[\d.]+/);if(zn){c.font='600 19px '+AR;c.fillText('Cluster '+zn[0],lx,ly)}}
 if(em){const h=122,w=em.width*h/em.height,et=D.fr==='arab'||D.fr==='uae'?inset-16:D.fr==='lux'||D.fr==='classic'?inset-58:inset-48;c.drawImage(em,LW/2-w/2,et,w,h)}
 /* العنوان */
 const ty=inset+205;c.textAlign='center';c.direction=en?'ltr':'rtl';
 const tfont=en?(D.tf==='kid'?'800 #px '+AR:'700 #px Cinzel, Georgia, serif'):'700 #px '+CAL;
 const ts=fit(c,X.title,tfont,en?58:(D.tf==='kid'?78:84),760,30);
 c.save();if(p.dark||p.ti==='gold'){c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=6;c.shadowOffsetY=2}c.fillStyle=col(c,p.ti,LW/2-300,ty-70,LW/2+300,ty);c.fillText(X.title,LW/2,ty);c.restore();
 const tw=c.measureText(X.title).width;
 if(D.dc==='laurel'){laurel(c,LW/2-tw/2-38,ty-16,1,col(c,p.ac==='#d4af37'?'gold':p.ac,0,ty-80,LW,ty),1);laurel(c,LW/2+tw/2+38,ty-16,-1,col(c,p.ac==='#d4af37'?'gold':p.ac,0,ty-80,LW,ty),1)}
 /* فاصل */
 const dy=ty+30;c.strokeStyle=col(c,p.ln==='#d4af37'||p.ln==='#c9a227'?'gold':p.ln);c.lineWidth=2;c.beginPath();c.moveTo(LW/2-190,dy);c.lineTo(LW/2-16,dy);c.moveTo(LW/2+16,dy);c.lineTo(LW/2+190,dy);c.stroke();c.fillStyle=c.strokeStyle;c.save();c.translate(LW/2,dy);c.rotate(Math.PI/4);c.fillRect(-7,-7,14,14);c.restore();
 /* المقدمة */
 c.fillStyle=p.tx;fit(c,X.intro,'500 #px '+AR,29,1040,18);c.fillText(X.intro,LW/2,dy+58);
 /* الاسم */
 const nfont=en?(D.tf==='kid'?'800 #px '+AR:'400 #px "Great Vibes", "Aref Ruqaa", serif'):'700 #px '+CAL;const ny=dy+136;
 fit(c,X.name||'—',nfont,en?(D.tf==='kid'?62:78):(D.tf==='kid'?66:72),1000,26);c.save();if(p.dark){c.shadowColor='rgba(0,0,0,.4)';c.shadowBlur=6}c.fillStyle=col(c,p.nm);c.fillText(X.name||'—',LW/2,ny);c.restore();
 const nw=Math.min(1000,Math.max(320,c.measureText(X.name||'—').width+80));c.strokeStyle=col(c,p.ln==='#d4af37'||p.ln==='#c9a227'?'gold':p.ln);c.lineWidth=2;c.beginPath();c.moveTo(LW/2-nw/2,ny+22);c.quadraticCurveTo(LW/2,ny+34,LW/2+nw/2,ny+22);c.stroke();
 let y=ny+62;
 if(X.sub){c.fillStyle=p.tx;fit(c,X.sub,'700 #px '+AR,25,900,14);c.fillText(X.sub,LW/2,y);y+=46}else y+=14;
 /* السبب */
 if(X.rs){c.fillStyle=p.tx;let fs=28,L;for(;fs>=17;fs-=1){c.font='500 '+fs+'px '+AR;L=wrap(c,X.rs,960);if(L.length<=3)break}const lh=fs*1.55;L.forEach((l,i)=>c.fillText(l,LW/2,y+i*lh));y+=L.length*lh+4}
 c.font='700 26px '+AR;c.fillStyle=col(c,p.dark?p.nm:p.tx);c.fillText(X.wish,LW/2,y+8);
 /* التوقيعات والختم */
 const sg=signers(d),by=LH-inset-122;c.direction=en?'ltr':'rtl';
 const sigAt=(x,s)=>{c.textAlign='center';c.fillStyle=p.tx;c.font='800 23px '+AR;c.fillText(s.t||'',x,by);c.font='600 22px '+AR;if(s.n){fit(c,s.n,'600 #px '+AR,22,300,13);c.fillText(s.n,x,by+36)}c.strokeStyle=p.dark?'rgba(255,255,255,.55)':'rgba(0,0,0,.45)';c.lineWidth=1.5;c.setLineDash([3,5]);c.beginPath();c.moveTo(x-120,by+82);c.lineTo(x+120,by+82);c.stroke();c.setLineDash([]);c.font='500 15px '+AR;c.fillStyle=p.dark?'rgba(255,255,255,.6)':'rgba(0,0,0,.45)';c.fillText(en?'Signature':'التوقيع',x,by+102)};
 const stampAt=x=>{c.strokeStyle=p.dark?'rgba(255,255,255,.4)':'rgba(0,0,0,.28)';c.lineWidth=2;c.setLineDash([6,6]);c.beginPath();c.arc(x,by+40,58,0,7);c.stroke();c.setLineDash([]);c.textAlign='center';c.font='600 17px '+AR;c.fillStyle=p.dark?'rgba(255,255,255,.5)':'rgba(0,0,0,.35)';c.fillText(en?'School Stamp':'ختم المدرسة',x,by+44)};
 const R=LW-inset-170,Lx=inset+170,first=en?Lx:R,last=en?R:Lx;
 if(sg.length>1){sigAt(first,sg[0]);stampAt(LW/2);sigAt(last,sg[1])}else{sigAt(first,sg[0]);stampAt(last)}
 /* التذييل */
 c.font='500 16px '+AR;c.fillStyle=p.dark?'rgba(255,255,255,.7)':'rgba(0,0,0,.55)';const fy=LH-inset+4;
 c.direction='rtl';c.textAlign='right';c.fillText((en?'Date: ':'التاريخ: ')+dmy(d.date),LW-inset-6,fy);
 if(serial){c.textAlign='left';c.fillText((en?'No. ':'رقم الشهادة: ')+serial,inset+6,fy)}
 return cv}

/* ---------- ملفات: PDF و Word وصورة ---------- */
const toJpg=cv=>new Promise(r=>cv.toBlob(b=>r(b),'image/jpeg',.93));
async function pdfOf(pages){const en=new TextEncoder(),parts=[],offs=[];let len=0;const push=x=>{const u=typeof x==='string'?en.encode(x):x;parts.push(u);len+=u.length};
 const W=841.89,H=595.28,n=pages.length,obj=i=>{offs[i]=len};push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'.replace(/[\u0080-ÿ]/g,'X'));
 const kids=[];for(let i=0;i<n;i++)kids.push((3+i*3)+' 0 R');
 obj(1);push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');obj(2);push('2 0 obj\n<< /Type /Pages /Kids ['+kids.join(' ')+'] /Count '+n+' >>\nendobj\n');
 for(let i=0;i<n;i++){const pg=3+i*3,ct=pg+1,im=pg+2,P=pages[i],cs='q '+W+' 0 0 '+H+' 0 0 cm /Im0 Do Q';
  obj(pg);push(pg+' 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /XObject << /Im0 '+im+' 0 R >> >> /Contents '+ct+' 0 R >>\nendobj\n');
  obj(ct);push(ct+' 0 obj\n<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream\nendobj\n');
  obj(im);push(im+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+P.w+' /Height '+P.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+P.u.length+' >>\nstream\n');push(P.u);push('\nendstream\nendobj\n')}
 const tot=3+n*3,xo=len;let x='xref\n0 '+tot+'\n0000000000 65535 f \n';for(let i=1;i<tot;i++)x+=String(offs[i]).padStart(10,'0')+' 00000 n \n';push(x+'trailer\n<< /Size '+tot+' /Root 1 0 R >>\nstartxref\n'+xo+'\n%%EOF');
 return new Blob(parts,{type:'application/pdf'})}
const CRT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc=u=>{let c=-1;for(let i=0;i<u.length;i++)c=CRT[(c^u[i])&255]^(c>>>8);return(c^-1)>>>0};
function zip(fs,type){const en=new TextEncoder(),ch=[],cd=[];let off=0;const u16=v=>[v&255,v>>8&255],u32=v=>[v&255,v>>8&255,v>>16&255,v>>24&255];
 for(const f of fs){const nm=en.encode(f.name),c=crc(f.data),h=[0x50,0x4b,3,4,20,0,0,8,0,0,0,0,0,0,...u32(c),...u32(f.data.length),...u32(f.data.length),...u16(nm.length),0,0];ch.push(new Uint8Array(h),nm,f.data);cd.push(new Uint8Array([0x50,0x4b,1,2,20,0,20,0,0,8,0,0,0,0,0,0,...u32(c),...u32(f.data.length),...u32(f.data.length),...u16(nm.length),0,0,0,0,0,0,0,0,0,0,0,0,...u32(off)]),nm);off+=h.length+nm.length+f.data.length}
 let cs=0;cd.forEach(u=>cs+=u.length);return new Blob([...ch,...cd,new Uint8Array([0x50,0x4b,5,6,0,0,0,0,...u16(fs.length),...u16(fs.length),...u32(cs),...u32(off),0,0])],{type})}
function docxOf(pages,title){const en=new TextEncoder(),CX=10692000,CY=7560000;
 const pic=(i)=>`<w:p><w:pPr>${i?'<w:pageBreakBefore/>':''}<w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:rPr><w:sz w:val="2"/></w:rPr></w:pPr><w:r><w:rPr><w:noProof/><w:sz w:val="2"/></w:rPr><w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="${i+1}" behindDoc="1" locked="1" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV><wp:extent cx="${CX}" cy="${CY}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="${i+1}" name="certificate ${i+1}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${i+1}" name="c${i+1}.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rI${i}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${CX}" cy="${CY}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r></w:p>`;
 const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>${pages.map((_,i)=>pic(i)).join('')}<w:sectPr><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="567" w:right="567" w:bottom="567" w:left="567" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`;
 const rels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+pages.map((_,i)=>`<Relationship Id="rI${i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/c${i+1}.jpg"/>`).join('')+'</Relationships>';
 const fs=[{name:'[Content_Types].xml',data:en.encode('<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>')},
  {name:'_rels/.rels',data:en.encode('<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>')},
  {name:'docProps/core.xml',data:en.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>'+String(title).replace(/[&<>]/g,'')+'</dc:title><dc:creator>مدرستي</dc:creator></cp:coreProperties>')},
  {name:'word/document.xml',data:en.encode(doc)},{name:'word/_rels/document.xml.rels',data:en.encode(rels)}];
 pages.forEach((p,i)=>fs.push({name:'word/media/c'+(i+1)+'.jpg',data:p.u}));
 return zip(fs,'application/vnd.openxmlformats-officedocument.wordprocessingml.document')}
const isTouch=()=>matchMedia('(pointer:coarse)').matches||/iPhone|iPad|iPod|Android/.test(navigator.userAgent);
function dlA(file){const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},4000)}
function readyBox(file){const m=document.createElement('div');m.className='bx';m.style.zIndex='60';m.innerHTML=`<div style="text-align:center"><div style="font-size:40px">✅</div><b>${T('الملف جاهز','File ready')}</b><div class="mu" style="margin:6px 0 12px;word-break:break-word">${E(file.name)}</div><button class="btn" data-fs style="width:100%">💾 ${T('حفظ / مشاركة','Save / share')}</button><button class="btn g" data-fd style="width:100%;margin-top:8px">⬇️ ${T('تنزيل على الجهاز','Download')}</button><button class="btn g" data-fx style="width:100%;margin-top:8px">${T('إغلاق','Close')}</button></div>`;
 m.onclick=async e=>{const d=e.target.dataset||{};if(d.fs!=null){try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file]});m.remove()}else{dlA(file);m.remove()}}catch(x){if(!x||x.name!=='AbortError'){dlA(file);m.remove()}}}else if(d.fd!=null){dlA(file);m.remove()}else if(d.fx!=null||e.target===m)m.remove()};document.body.appendChild(m)}
async function deliver(file){if(isTouch()&&navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e&&e.name==='AbortError')return;readyBox(file);return}}dlA(file)}

/* ---------- الواجهة ---------- */
let PNL=null,busy=false;
const css=document.createElement('style');css.textContent=`
.cxp{position:fixed;inset:0;z-index:40;background:var(--bg);overflow:auto;-webkit-overflow-scrolling:touch}
.cxp .cxh{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px 10px;background:var(--c1);border-bottom:1px solid var(--bd)}
.cxp .cxh b{flex:1;font-size:18px;text-align:center}.cxp .cxh .btn{width:auto;padding:8px 14px}
.cxp main{max-width:760px;margin:0 auto;padding:10px 12px 90px}
.cxp .stp{display:flex;align-items:center;gap:8px;margin:2px 0 8px;font-size:16.5px}.cxp .stp i{font-style:normal;display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;color:#fff;font-weight:800;background:linear-gradient(160deg,#f59e0b,#d97706);box-shadow:0 3px 0 #92400e}
.cxp .kd{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:6px 0 4px}.cxp .kd button{border:0;border-radius:16px;padding:12px 6px;font:inherit;font-weight:800;font-size:14.5px;color:#fff;cursor:pointer;background:linear-gradient(160deg,#94a3b8,#64748b);box-shadow:0 5px 0 #475569;display:flex;flex-direction:column;align-items:center;gap:2px}.cxp .kd button span{font-size:24px}.cxp .kd button.on{background:linear-gradient(160deg,#fbbf24,#d97706);box-shadow:0 5px 0 #92400e,0 0 0 3px #fde68a}.cxp .kd button:active{transform:translateY(3px);box-shadow:0 2px 0 #0004}
.cxp .lst{max-height:290px;overflow:auto;border:1px solid var(--bd);border-radius:14px;background:var(--bg);margin:6px 0}.cxp .lst label{display:flex;align-items:center;gap:10px;padding:9px 12px;border-bottom:1px solid var(--bd);cursor:pointer;font-size:15px}.cxp .lst label:last-child{border:0}.cxp .lst input{width:22px;height:22px;margin:0;flex:0 0 auto;accent-color:#d97706}.cxp .lst small{color:var(--mu);margin-inline-start:auto;font-size:12px}
.cxp .chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.cxp .chip{display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:4px 6px 4px 10px;background:linear-gradient(160deg,#fde68a,#fbbf24);color:#422006;font-weight:700;font-size:14px;box-shadow:0 2px 0 #b45309}.cxp .chip button{border:0;background:rgba(0,0,0,.12);color:#422006;border-radius:999px;width:26px;height:26px;font:inherit;font-size:13px;cursor:pointer;padding:0}
.cxp .rsn{display:grid;grid-template-columns:1fr 1fr;gap:7px}.cxp .rsn label{display:flex;align-items:center;gap:8px;border-radius:12px;padding:9px 10px;background:var(--c2);border:1px solid var(--bd);font-size:14px;cursor:pointer;line-height:1.35}.cxp .rsn label.on{border-color:#d97706;background:rgba(245,158,11,.16);font-weight:700}.cxp .rsn input{width:20px;height:20px;margin:0;flex:0 0 auto;accent-color:#d97706}
.cxp .all{display:flex;align-items:center;gap:8px;font-weight:800;margin:4px 0 8px}.cxp .all input{width:22px;height:22px;margin:0;accent-color:#d97706;flex:0 0 auto}
.cxp .lbl{font-size:13px;color:var(--mu);margin:8px 0 0;display:block}
.cxp .pv{position:relative;border-radius:14px;overflow:hidden;box-shadow:0 8px 24px rgba(0,0,0,.25);background:#fff;aspect-ratio:1400/990}.cxp .pv canvas{width:100%;height:100%;display:block}.cxp .pv .ld{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.55);font-weight:800;color:#333}
.cxp .pgn{display:flex;align-items:center;justify-content:center;gap:10px;margin:8px 0}.cxp .pgn .btn{width:auto;padding:6px 14px}
.cxp .ex{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:10px}.cxp .ex button{border:0;border-radius:16px;padding:13px 4px;font:inherit;font-weight:800;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:14px}.cxp .ex button span{font-size:24px}.cxp .ex .e1{background:linear-gradient(160deg,#ef4444,#b91c1c);box-shadow:0 5px 0 #7f1d1d}.cxp .ex .e2{background:linear-gradient(160deg,#3b82f6,#1d4ed8);box-shadow:0 5px 0 #1e3a8a}.cxp .ex .e3{background:linear-gradient(160deg,#22c55e,#15803d);box-shadow:0 5px 0 #14532d}.cxp .ex button:active{transform:translateY(3px)}.cxp .ex button[disabled]{opacity:.5}
.cxp .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.cxp .seg3{display:flex;gap:6px}.cxp .seg3 button{flex:1;border:1px solid var(--bd);border-radius:12px;padding:9px 4px;font:inherit;font-weight:700;background:var(--c2);color:var(--tx);cursor:pointer}.cxp .seg3 button.on{background:linear-gradient(160deg,#fbbf24,#d97706);color:#fff;border-color:transparent}
.cxp details.set>summary{list-style:none;cursor:pointer;font-weight:800}.cxp details.set>summary::-webkit-details-marker{display:none}
.cxp .lg .it{display:flex;align-items:center;gap:8px}.cxp .lg .it>div{flex:1;min-width:0}
`;document.head.appendChild(css);

function recHtml(){const k=S.kind,L=S.list[k];
 const chips=L.length?`<div class="chips">${L.map((r,i)=>`<span class="chip">${k==='org'?'':`<button data-cg="${i}" title="${T('ذكر/أنثى','Male/female')}">${r.g==='f'?'♀':'♂'}</button>`}${E(r.n)}${r.ra?' · '+E(r.ra):''}<button data-cdel="${i}">✕</button></span>`).join('')}</div><div class="row"><span class="mu">${T('عدد الشهادات: ','Certificates: ')}<b>${L.length}</b></span><button class="btn g" data-cclr style="flex:0 0 auto;width:auto;padding:5px 12px">🧹 ${T('مسح القائمة','Clear list')}</button></div>`:`<div class="mu">${T('لم تُختر أسماء بعد.','No names chosen yet.')}</div>`;
 let pick='';
 if(k==='st'){const S0=DATA.students,cls=[...new Set(S0.map(x=>x.gr).filter(Boolean))],secs=[...new Set(S0.filter(x=>!S.cls||x.gr===S.cls).map(x=>x.s).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));
  const q=S.q.trim(),vis=S0.filter(x=>(!S.cls||x.gr===S.cls)&&(!S.sec||String(x.s)===String(S.sec))&&(!q||(x.n+' '+(x.e||'')).includes(q)));
  pick=S0.length?`<div class="two"><div><span class="lbl">${T('الصف','Grade')}</span><select data-cset="cls"><option value="">${T('كل الصفوف','All grades')}</option>${cls.map(c=>`<option ${c===S.cls?'selected':''}>${E(c)}</option>`).join('')}</select></div><div><span class="lbl">${T('الشعبة','Section')}</span><select data-cset="sec"><option value="">${T('كل الشعب','All sections')}</option>${secs.map(c=>`<option ${String(c)===String(S.sec)?'selected':''}>${E(c)}</option>`).join('')}</select></div></div>
  <input data-cq placeholder="🔎 ${T('ابحث باسم الطالب…','Search student name…')}" value="${E(S.q)}">
  <div class="row"><button class="btn g" data-call style="padding:7px">✅ ${T('تحديد كل المعروضين','Select all shown')} (${vis.length})</button></div>
  <div class="lst">${vis.slice(0,400).map(x=>{const on=L.some(r=>r.sid===x.id);return `<label><input type="checkbox" data-cst="${E(x.id)}" ${on?'checked':''}><span>${E(x.n)}</span><small>${E([x.gr,x.s].filter(Boolean).join(' / '))}</small></label>`}).join('')||`<div class="mu" style="padding:10px">${T('لا نتائج','No results')}</div>`}</div>`
  :`<div class="mu" style="background:var(--c2);border-radius:12px;padding:10px">💡 ${T('لا توجد قوائم طلاب على هذا الجهاز بعد. اكتب الأسماء بالأسفل (اسم في كل سطر)، أو ستظهر تلقائياً من قوائم «التمايز» في my zone ومن ملفات الإدارة.','No student lists on this device yet. Type names below (one per line); lists from Differentiation in my zone and admin files appear here automatically.')}</div>`}
 else if(k==='tc'){const q=S.q.trim(),N=teacherNames().filter(n=>!q||n.includes(q));
  pick=N.length?`<input data-cq placeholder="🔎 ${T('ابحث باسم المعلم…','Search teacher name…')}" value="${E(S.q)}"><div class="lst">${N.map(n=>{const on=L.some(r=>r.n===n);const sf=staffOf(n);return `<label><input type="checkbox" data-ctc="${E(n)}" ${on?'checked':''}><span>${E(n)}</span><small>${E(sf&&sf.subj&&sf.subj[0]||'')}</small></label>`}).join('')}</div>`:''}
 else if(k==='sf'){pick=`<span class="lbl">${T('الوظيفة','Role')}</span><select data-cset="role">${ROLES.map((r,i)=>`<option value="${i}" ${String(i)===String(S.role)?'selected':''}>${isEN()?r[2]:r[0]}</option>`).join('')}<option value="x" ${S.role==='x'?'selected':''}>✏️ ${T('وظيفة أخرى…','Other role…')}</option></select>${S.role==='x'?`<input id="cxrole" placeholder="${T('اكتب الوظيفة','Type the role')}">`:''}`}
 const manual=`<span class="lbl">${k==='org'?T('اسم الجهة أو المؤسسة','Entity or institution name'):T('إضافة اسم يدوياً (يمكن لصق عدة أسماء، اسم في كل سطر)','Add names manually (paste several, one per line)')}</span><textarea id="cxman" rows="2" style="min-height:56px" placeholder="${k==='org'?T('مثال: القيادة العامة للدفاع المدني','e.g. Civil Defence General Command'):T('الاسم الكامل','Full name')}"></textarea>
 ${k==='st'?`<input id="cxcls" placeholder="${T('الصف/الشعبة للأسماء اليدوية (اختياري) مثال: 9/3','Class for manual names (optional) e.g. 9/3')}">`:''}${k==='tc'?`<input id="cxsub" placeholder="${T('سطر تحت الاسم (اختياري) مثال: معلم العلوم','Line under the name (optional) e.g. Science teacher')}">`:''}
 <div class="row">${k!=='org'?`<select id="cxg" style="flex:0 0 120px"><option value="m">${T('ذكر','Male')}</option><option value="f">${T('أنثى','Female')}</option></select>`:''}<button class="btn" data-cadd>➕ ${T('إضافة','Add')}</button></div>`;
 return chips+pick+manual}
function html(){const k=S.kind,D=dsOf(S.ds[k]||DEF_D[k]),A=adm();const rsL=RS[k],sel=S.rs[k]||[];
 const opts=g=>DS.filter(d=>g==='st'?(d.g==='st'||d.g==='all'):d.g==='lux').map(d=>{const rec=k==='st'&&S.stage!=='0'&&d.stg.includes(+S.stage);return `<option value="${d.id}" ${d.id===D.id?'selected':''}>${rec?'⭐ ':''}${isEN()?d.en:d.ar}</option>`}).join('');
 return `<div class="cxh"><button class="btn g" data-cx>${T('→ رجوع','← Back')}</button><b>🏅 ${A?T('شهادات المدير','Principal certificates'):T('شهادات تقدير الطلاب','Student certificates')}</b><button class="btn g" data-cx>✕</button></div><main>
 ${A?`<div class="kd">${KINDS.map(x=>`<button data-ck="${x[0]}" class="${k===x[0]?'on':''}"><span>${x[1]}</span>${isEN()?x[3]:x[2]}</button>`).join('')}</div>`:''}
 <div class="card"><div class="stp"><i>1</i><b>${k==='st'?T('اختر الطالب أو الطلاب','Choose the student(s)'):k==='tc'?T('اختر المعلم أو المعلمين','Choose the teacher(s)'):k==='sf'?T('العاملون والموظفون الداعمون','Staff & support workers'):T('الجهة أو المؤسسة','Entity or institution')}</b></div>${recHtml()}</div>
 <div class="card"><div class="stp"><i>2</i><b>${T('سبب التكريم','Reason for recognition')}</b></div>
  <label class="all"><input type="checkbox" data-rall ${sel.length===rsL.length?'checked':''}>✅ ${T('اختيار الكل','Select all')}</label>
  <div class="rsn">${rsL.map(x=>{const on=sel.includes(x[0]);return `<label class="${on?'on':''}"><input type="checkbox" data-rs="${x[0]}" ${on?'checked':''}>${isEN()?x[3]:x[1]}</label>`}).join('')}</div>
  <span class="lbl">✏️ ${T('سبب آخر (اختياري)','Another reason (optional)')}</span><input data-cf="other" value="${E(S.other[k]||'')}" placeholder="${T('مثال: فوزه بالمركز الأول في مسابقة العلوم','e.g. winning first place in the science fair')}">
  <span class="lbl">📅 ${T('الفترة أو المناسبة (اختياري)','Period or occasion (optional)')}</span><input data-cf="period" value="${E(S.period||'')}" placeholder="${T('مثال: خلال الفصل الدراسي الأول 2026-2027','e.g. during Term 1, 2026-2027')}"></div>
 <div class="card"><div class="stp"><i>3</i><b>${T('شكل الشهادة','Certificate design')}</b></div>
  ${k==='st'?`<span class="lbl">🎓 ${T('المرحلة الدراسية (تُبرز التصاميم المناسبة بـ ⭐)','School stage (suitable designs marked ⭐)')}</span><select data-cset="stage">${STAGES.map(s=>`<option value="${s[0]}" ${s[0]===S.stage?'selected':''}>${isEN()?s[2]:s[1]}</option>`).join('')}</select>`:''}
  <span class="lbl">🎨 ${T('التصميم','Design')}</span><select data-cset="ds"><optgroup label="${T('🎒 تصاميم ملوّنة للطلاب','🎒 Colourful student designs')}">${opts('st')}</optgroup><optgroup label="${T('👑 تصاميم فاخرة','👑 Luxury designs')}">${opts('lux')}</optgroup></select>
  <div class="two"><div><span class="lbl">🏷️ ${T('عنوان الشهادة','Title')}</span><select data-cset="title">${TITLES.map((t,i)=>`<option value="${i}" ${String(i)===String(S.title[k]||0)?'selected':''}>${S.lang==='en'?t[1]:t[0]}</option>`).join('')}</select></div>
  <div><span class="lbl">🌐 ${T('لغة الشهادة','Certificate language')}</span><div class="seg3"><button data-clang="ar" class="${S.lang!=='en'?'on':''}">عربي</button><button data-clang="en" class="${S.lang==='en'?'on':''}">English</button></div></div></div>
  <span class="lbl">🗓️ ${T('تاريخ الشهادة','Certificate date')}</span><input type="date" data-cf="date" value="${E(S.date)}"></div>
 <div class="card"><details class="set"${CFG.pr?'':' open'}><summary><div class="stp"><i>4</i><b>${T('الترويسة والتوقيعات','Letterhead & signatures')}</b><span class="mu" style="margin-inline-start:auto">⚙️</span></div></summary>
  <div class="mu">${T('تُحفظ على جهازك وتُستخدم في كل الشهادات.','Saved on your device and used for all certificates.')}</div>
  <span class="lbl">${T('السطر الثاني: اسم المدرسة','Line 2: school name')}</span><input data-cg2="school" value="${E(CFG.school)}">
  <span class="lbl">${T('السطر الثالث: النطاق','Line 3: cluster')}</span><input data-cg2="zone" value="${E(CFG.zone)}">
  <span class="lbl">${T('اسم المدرسة بالإنجليزية (اختياري)','School name in English (optional)')}</span><input data-cg2="schoolEn" value="${E(CFG.schoolEn)}" style="direction:ltr" placeholder="Al Khalil Bin Ahmed School">
  <label class="all"><input type="checkbox" data-cg2b="showEn" ${CFG.showEn?'checked':''}>${T('إظهار الترويسة الإنجليزية يسار الشعار','Show English letterhead left of the emblem')}</label>
  <div class="two"><div><span class="lbl">${T('اسم مدير المدرسة','Principal name')}</span><input data-cg2="pr" value="${E(CFG.pr)}"></div><div><span class="lbl">${T('الصفة','Title')}</span><select data-cg2="prg"><option value="m" ${CFG.prg!=='f'?'selected':''}>${T('مدير المدرسة','Principal (m)')}</option><option value="f" ${CFG.prg==='f'?'selected':''}>${T('مديرة المدرسة','Principal (f)')}</option></select></div></div>
  ${!A||k==='st'?`<div class="two"><div><span class="lbl">${T('اسم المعلم','Teacher name')}</span><input data-cg2="tn" value="${E(CFG.tn)}"></div><div><span class="lbl">${T('المادة','Subject')}</span><input data-cg2="subj" value="${E(CFG.subj)}"></div></div><span class="lbl">${T('المعلم','Teacher')}</span><select data-cg2="tg"><option value="m" ${CFG.tg!=='f'?'selected':''}>${T('معلم','Male teacher')}</option><option value="f" ${CFG.tg==='f'?'selected':''}>${T('معلمة','Female teacher')}</option></select>`:''}
  ${A&&k==='st'?`<label class="all"><input type="checkbox" data-caddtc ${S.addTc?'checked':''}>${T('إضافة توقيع معلم المادة بجانب المدير','Add the subject teacher signature next to the principal')}</label>`:''}
  ${A&&!(k==='st'&&S.addTc)?`<div class="two"><div><span class="lbl">${T('توقيع إضافي: الصفة (اختياري)','Extra signer: title (optional)')}</span><input data-cg2="x2t" value="${E(CFG.x2t)}" placeholder="${T('نائب المدير','Vice principal')}"></div><div><span class="lbl">${T('الاسم','Name')}</span><input data-cg2="x2n" value="${E(CFG.x2n)}"></div></div>`:''}
 </details></div>
 <div class="card"><div class="stp"><i>5</i><b>${T('المعاينة والحفظ','Preview & save')}</b></div>
  <div class="pv"><canvas id="cxcv"></canvas><div class="ld" id="cxld">${T('جارٍ التجهيز…','Preparing…')}</div></div>
  <div class="pgn" id="cxpg"></div>
  <div class="ex"><button class="e1" data-cout="pdf"><span>📄</span>PDF</button><button class="e2" data-cout="doc"><span>📝</span>Word</button><button class="e3" data-cout="img"><span>🖼️</span>${T('صورة','Image')}</button></div>
  <div class="mu" style="margin-top:8px">${T('عدة أسماء = ملف واحد بعدة صفحات (شهادة لكل اسم). الصورة تُحفظ لكل اسم على حدة وهي مناسبة للواتساب. ملف Word يطابق الشهادة تماماً كصفحة جاهزة للطباعة.','Several names = one file with a page per name. Images are saved one per name (good for WhatsApp). The Word file matches the certificate exactly as a print-ready page.')}</div></div>
 ${logHtml()}</main>`}
function logHtml(){const L=LSg(LK(),[]);if(!L.length)return '';
 return `<div class="card lg"><details><summary style="list-style:none;cursor:pointer"><b>🗂️ ${T('الشهادات الصادرة','Issued certificates')} <span class="tag">${L.length}</span></b></summary>${L.slice(0,60).map((x,i)=>`<div class="it"><div><b>${E(x.names.slice(0,3).join('، '))}${x.names.length>3?' +'+(x.names.length-3):''}</b><div class="mu">${E(x.title)} · ${dmy(x.date)} · ${E(x.ser||'')}</div></div><button class="btn g" data-creuse="${i}" style="width:auto;padding:5px 10px">↺ ${T('إعادة','Reuse')}</button></div>`).join('')}<button class="btn g" data-clogx style="margin-top:6px">🗑 ${T('مسح السجل','Clear log')}</button></details></div>`}
function cur(){const k=S.kind;return {kind:k,ds:S.ds[k]||DEF_D[k],lang:S.lang,period:S.period,date:S.date}}
function previewRecs(){const L=S.list[S.kind];if(L.length)return L;const k=S.kind;return [{n:k==='st'?T('اسم الطالب','Student name'):k==='tc'?T('اسم المعلم','Teacher name'):k==='sf'?T('اسم الموظف','Staff name'):T('اسم الجهة','Entity name'),g:'m',cls:k==='st'?'9/3':'',ra:k==='sf'?ROLES[2][0]:'',re:k==='sf'?ROLES[2][2]:'',demo:1}]}
const nextSer=()=>{const y=(S.date||today()).slice(0,4);return y+'/'+pad((CFG.ser[y]||0)+1,4)};
let pvT=0,pvN=0;
function preview(){clearTimeout(pvT);pvT=setTimeout(async()=>{if(!PNL)return;const cv=PNL.querySelector('#cxcv'),ld=PNL.querySelector('#cxld');if(!cv)return;const my=++pvN;
 const R=previewRecs();if(S.pg>=R.length)S.pg=0;const pg=PNL.querySelector('#cxpg');pg.innerHTML=R.length>1?`<button class="btn g" data-cpg="-1">${isEN()?'←':'→'}</button><b>${S.pg+1} / ${R.length}</b><button class="btn g" data-cpg="1">${isEN()?'→':'←'}</button>`:'';
 const w=cv.parentElement.clientWidth||340,k=Math.min(2.2,w*(window.devicePixelRatio||1)/LW);
 const tmp=document.createElement('canvas');await paint(tmp,k,R[S.pg],cur(),nextSer());if(my!==pvN)return;cv.width=tmp.width;cv.height=tmp.height;cv.getContext('2d').drawImage(tmp,0,0);if(ld)ld.style.display='none'},120)}
function draw(keep){if(!PNL)return;const y=PNL.scrollTop;PNL.innerHTML=html();if(keep!==false)PNL.scrollTop=y;preview()}
function addManual(){const k=S.kind,ta=PNL.querySelector('#cxman'),v=(ta&&ta.value||'').split(/\n|،(?=\s*\S)/).map(x=>x.trim()).filter(Boolean);if(!v.length){alert(T('اكتب الاسم أولاً','Type a name first'));return}
 const g=(PNL.querySelector('#cxg')||{}).value||'m',cls=((PNL.querySelector('#cxcls')||{}).value||'').trim(),sub=((PNL.querySelector('#cxsub')||{}).value||'').trim();
 let ra='',re='';if(k==='sf'){if(S.role==='x'){ra=re=((PNL.querySelector('#cxrole')||{}).value||'').trim()}else{const r=ROLES[+S.role]||ROLES[0];ra=g==='f'?r[1]:r[0];re=r[2]}}
 v.forEach(n=>S.list[k].push({id:rid(),n,g,cls,sub,ra,re}));S.pg=S.list[k].length-1;saveSt();draw()}
async function out(kind){if(busy)return;const k=S.kind,L=S.list[k];if(!L.length){alert(T('اختر اسماً واحداً على الأقل','Choose at least one name'));return}
 if(!(S.rs[k]||[]).length&&!String(S.other[k]||'').trim()&&!confirm(T('لم تختر سبباً للتكريم. متابعة دون سبب؟','No reason selected. Continue without a reason?')))return;
 busy=true;const bt=PNL.querySelectorAll('[data-cout]');bt.forEach(b=>b.disabled=true);const ld=PNL.querySelector('#cxld');if(ld){ld.style.display='flex';ld.textContent=T('جارٍ إنشاء الملف…','Creating the file…')}
 try{const d=cur(),y=(S.date||today()).slice(0,4),K=2480/LW,pages=[],sers=[];let n0=CFG.ser[y]||0;const tt=texts(L[0],d).title;
  for(const r of L){n0++;const ser=y+'/'+pad(n0,4);sers.push(ser);const cv=document.createElement('canvas');await paint(cv,K,r,d,ser);const b=await toJpg(cv);pages.push({u:new Uint8Array(await b.arrayBuffer()),w:cv.width,h:cv.height,b,n:r.n});cv.width=cv.height=1}
  CFG.ser[y]=n0;saveCfg();
  const base=L.length===1?fsafe(tt+' - '+(d.lang==='en'&&L[0].e?L[0].e:L[0].n)):fsafe((d.lang==='en'?tt.replace(/^Certificate/,'Certificates'):tt.replace(/^شهادة/,'شهادات'))+' - '+(k==='st'&&S.cls?S.cls+' - ':'')+L.length+(d.lang==='en'?' certificates':' شهادة'));
  const log=LSg(LK(),[]);log.unshift({at:Date.now(),date:d.date,kind:k,title:tt,names:L.map(r=>r.n),ser:sers[0]+(sers.length>1?' – '+sers[sers.length-1]:''),st:{kind:k,ds:d.ds,rs:(S.rs[k]||[]).slice(),other:S.other[k]||'',period:S.period,lang:S.lang,title:S.title[k]||0,list:L}});LSs(LK(),log.slice(0,200));
  if(kind==='pdf')await deliver(new File([await pdfOf(pages)],base+'.pdf',{type:'application/pdf'}));
  else if(kind==='doc')await deliver(new File([docxOf(pages,tt)],base+'.docx',{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}));
  else{const fs=pages.map(p=>new File([p.b],fsafe(tt+' - '+p.n)+'.jpg',{type:'image/jpeg'}));
   if(isTouch()&&navigator.canShare&&navigator.canShare({files:fs})){try{await navigator.share({files:fs})}catch(e){if(!e||e.name!=='AbortError'){if(fs.length===1)readyBox(fs[0]);else fs.forEach(dlA)}}}else fs.forEach((f,i)=>setTimeout(()=>dlA(f),i*400))}
 }catch(e){alert(T('تعذر إنشاء الملف: ','Could not create the file: ')+(e&&e.message||e))}
 busy=false;draw()}
function open(kind){if(PNL)PNL.remove();PNL=document.createElement('div');PNL.className='cxp';PNL.dir=isEN()?'ltr':'rtl';document.body.appendChild(PNL);document.documentElement.style.overflow='hidden';
 MODE=kind==='adm'&&realAdm()?'adm':'st';if(MODE==='st')S.kind='st';
 PNL.innerHTML=`<div class="cxh"><b>🏅 ${T('شهادات التقدير','Certificates')}</b></div><main><div class="card mu">${T('جارٍ التحميل…','Loading…')}</div></main>`;
 loadData().then(()=>draw(false));
 PNL.addEventListener('click',e=>{const b=e.target.closest('button,input[type=checkbox]');if(!b)return;const d=b.dataset;
  if(d.cx!=null)close();
  else if(d.ck){S.kind=d.ck;S.q='';S.pg=0;saveSt();draw(false)}
  else if(d.cst){const x=DATA.students.find(s=>s.id===d.cst);const L=S.list.st,i=L.findIndex(r=>r.sid===d.cst);if(i>=0)L.splice(i,1);else if(x)L.push({id:rid(),sid:x.id,n:x.n,e:x.e||'',g:x.g==='أنثى'?'f':'m',cls:[x.gr,x.s].filter(Boolean).join(' / ')});S.pg=Math.max(0,L.length-1);saveSt();draw()}
  else if(d.ctc){const L=S.list.tc,i=L.findIndex(r=>r.n===d.ctc);if(i>=0)L.splice(i,1);else{const sf=staffOf(d.ctc);L.push({id:rid(),n:d.ctc,e:sf&&sf.e||'',g:'m',sub:''})}S.pg=Math.max(0,L.length-1);saveSt();draw()}
  else if(d.call!=null){const q=S.q.trim();DATA.students.filter(x=>(!S.cls||x.gr===S.cls)&&(!S.sec||String(x.s)===String(S.sec))&&(!q||(x.n+' '+(x.e||'')).includes(q))).forEach(x=>{if(!S.list.st.some(r=>r.sid===x.id))S.list.st.push({id:rid(),sid:x.id,n:x.n,e:x.e||'',g:x.g==='أنثى'?'f':'m',cls:[x.gr,x.s].filter(Boolean).join(' / ')})});saveSt();draw()}
  else if(d.cdel!=null){S.list[S.kind].splice(+d.cdel,1);S.pg=0;saveSt();draw()}
  else if(d.cg!=null){const r=S.list[S.kind][+d.cg];r.g=r.g==='f'?'m':'f';if(S.kind==='sf'&&S.role!=='x'){const R=ROLES.find(z=>z[0]===r.ra||z[1]===r.ra);if(R)r.ra=r.g==='f'?R[1]:R[0]}S.pg=+d.cg;saveSt();draw()}
  else if(d.cclr!=null){if(confirm(T('مسح كل الأسماء المختارة؟','Clear all chosen names?'))){S.list[S.kind]=[];S.pg=0;saveSt();draw()}}
  else if(d.cadd!=null)addManual();
  else if(d.rall!=null){S.rs[S.kind]=b.checked?RS[S.kind].map(x=>x[0]):[];saveSt();draw()}
  else if(d.rs){const a=S.rs[S.kind]||(S.rs[S.kind]=[]),i=a.indexOf(d.rs);if(i>=0)a.splice(i,1);else a.push(d.rs);saveSt();draw()}
  else if(d.clang){S.lang=d.clang;saveSt();draw()}
  else if(d.cg2b){CFG[d.cg2b]=b.checked;saveCfg();preview()}
  else if(d.caddtc!=null){S.addTc=b.checked;saveSt();draw()}
  else if(d.cpg){const n=previewRecs().length;S.pg=(S.pg+ +d.cpg+n)%n;preview()}
  else if(d.cout)out(d.cout);
  else if(d.creuse!=null){const x=LSg(LK(),[])[+d.creuse];if(x&&x.st){const s=x.st;S.kind=adm()?s.kind:'st';S.ds[S.kind]=s.ds;S.rs[S.kind]=s.rs;S.other[S.kind]=s.other;S.period=s.period;S.lang=s.lang;S.title[S.kind]=s.title;S.list[S.kind]=JSON.parse(JSON.stringify(s.list||[]));S.pg=0;saveSt();draw(false);PNL.scrollTop=0}}
  else if(d.clogx!=null){if(confirm(T('مسح سجل الشهادات الصادرة؟','Clear the issued certificates log?'))){LSs(LK(),[]);draw()}}
 });
 PNL.addEventListener('change',e=>{const t=e.target,d=t.dataset;
  if(d.cset){const v=t.value;if(d.cset==='ds')S.ds[S.kind]=v;else if(d.cset==='title')S.title[S.kind]=v;else if(d.cset==='cls'){S.cls=v;S.sec=''}else S[d.cset]=v;saveSt();draw()}
  else if(d.cg2){CFG[d.cg2]=t.value.trim();saveCfg();preview()}
  else if(d.cf){if(d.cf==='other')S.other[S.kind]=t.value;else S[d.cf]=t.value;saveSt();preview()}});
 PNL.addEventListener('input',e=>{const t=e.target,d=t.dataset;
  if(d.cq!=null){S.q=t.value;clearTimeout(t._t);t._t=setTimeout(()=>{const p=t.selectionStart;draw();const n=PNL.querySelector('[data-cq]');if(n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}},350)}
  else if(d.cf){if(d.cf==='other')S.other[S.kind]=t.value;else S[d.cf]=t.value;saveSt();preview()}
  else if(d.cg2){CFG[d.cg2]=t.value;saveCfg();preview()}});
 addEventListener('resize',preview)}
function close(){if(PNL){PNL.remove();PNL=null}document.documentElement.style.overflow='';if(location.hash==='#cert')history.replaceState(null,'',location.pathname+location.search)}
window.CERT={open,close,_zip:zip,_deliver:deliver,_paint:paint,_texts:texts,_pdf:pdfOf,_docx:docxOf,_S:()=>S,_CFG:()=>CFG,DS};
document.addEventListener('click',e=>{const b=e.target.closest('[data-cert]');if(b){e.preventDefault();e.stopPropagation();open(b.dataset.cert||'')}},true);
const hk=()=>{if(location.hash==='#cert')setTimeout(()=>open(),400)};if(document.readyState==='complete')hk();else addEventListener('load',hk);
})();
