/* msg.js — البلاغات والمراسلات بين المعلم والمرشد والخدمات وأخصائي الهمم
   إن كان «خادم مدرستي» مفعّلاً تصل كل الرسائل عبره مشفّرة (الملفات حتى 600 كيلوبايت)، وإلا بملف. */
(function(){
'use strict';
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const g=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const p=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const ymd=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const hm=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const fsafe=s=>String(s||'').replace(/[\\/:*?"<>|#&]/g,' ').replace(/\s+/g,' ').trim().slice(0,150);
const senSpec=()=>g('ms_senspec',0)===1;
const role=()=>{const r=typeof RL==='function'?RL():'teacher';return r==='teacher'&&senSpec()?'sen':r};
const myName=()=>g('ms_myname','')||((g('ms_zone_prof',{})||{}).teacher||'');
const RN={teacher:'المعلم',advisor:'المرشد الأكاديمي والمهني',services:'الخدمات المدرسية',sen:'أخصائي أصحاب الهمم',admin:'المدير',all:'كل المعلمين'};
const ADV_C=['تخريب للممتلكات','هروب من الحصة / الصف','شغب وفوضى','شجار أو اعتداء','تنمر','إساءة لفظية أو عدم احترام','استخدام الهاتف أثناء الحصة','تأخر متكرر','غياب متكرر عن الحصة','غش','حالة صحية أو نفسية تستدعي المتابعة','أخرى'];
const SRV_C=[['laptop','💻 طالب لا يملك جهاز حاسوب',1],['sdev','💻 تعطل جهاز طالب',1],['tdev','🖥️ تعطل جهاز المعلم أو جهاز العرض',0],['ac','❄️ تعطل التكييف',0],['light','💡 تعطل الإنارة',0],['board','🧑‍🏫 تعطل السبورة / السبورة الذكية',0],['elec','⚡ حالة كهربائية (خطر)',0],['vand','🔨 تخريب في المرافق',0],['water','💧 تسرب مياه',0],['clean','🧹 نظافة',0],['furn','🪑 أثاث مكسور (طاولات / كراسي)',0],['net','📶 انقطاع الإنترنت أو الشبكة',0],['oth','📝 أخرى',0]];
const SEN_C=['اختبار مكيّف','ورقة عمل','خطة تربوية فردية','تقرير متابعة','ملف آخر'];
const SENT_C=['توجيهات وتسهيلات لطالب','ملاحظات على اختبار أو ورقة عمل','تقرير متابعة طالب','أخرى'];
const ALR_C=['تنبيه بشأن حالة طلابية خاصة','متابعة سلوكية','حالة صحية','ظرف أسري','تسهيلات وتكييفات','أخرى'];
const URG=[['n','عادي'],['h','مهم'],['u','عاجل 🔴']];
const ST=[['new','🆕 جديد','#0ea5e9'],['wip','⏳ قيد المتابعة','#f59e0b'],['done','✅ تم الحل','#10b981']];
const PER=['الحصة 1','الحصة 2','الحصة 3','الحصة 4','الحصة 5','الحصة 6','الحصة 7','الحصة 8','الاستراحة','الطابور','بعد الدوام','أخرى'];
let BOX=null,PNL=null,TAB='new',KIND='',FILES=[],STU=[],busy=false;
async function load(){if(BOX)return BOX;try{BOX=(typeof idbGet==='function'?await idbGet('msgs'):null)||{}}catch(e){BOX={}}BOX.in=BOX.in||[];BOX.out=BOX.out||[];return BOX}
async function save(){try{await idbSet('msgs',BOX)}catch(e){alert('تعذر الحفظ على الجهاز: '+e.message)}}
async function students(){try{const a=await idbGet('adv');return (a&&a.students)||[]}catch(e){return []}}
const unread=()=>BOX?BOX.in.filter(m=>!m.seen).length:0;
const css=document.createElement('style');css.textContent=`
.mgp .tabs{display:flex;gap:6px;margin:4px 0 10px}.mgp .tabs button{flex:1;border:1px solid var(--bd);background:var(--c2);color:var(--tx);border-radius:14px;padding:10px 4px;font:inherit;font-weight:800;font-size:14px;cursor:pointer}.mgp .tabs button.on{background:linear-gradient(160deg,#6366f1,#4338ca);color:#fff;border-color:transparent;box-shadow:0 4px 0 #312e81}
.mgp .kinds{display:grid;grid-template-columns:1fr;gap:10px}.mgp .kinds button{border:0;border-radius:18px;padding:14px;color:#fff;font:inherit;text-align:start;cursor:pointer;display:flex;gap:12px;align-items:center}.mgp .kinds button span{font-size:30px}.mgp .kinds button b{display:block;font-size:16.5px}.mgp .kinds button small{opacity:.92;font-size:12.5px}
.mgp .k1{background:linear-gradient(160deg,#818cf8,#4f46e5);box-shadow:0 5px 0 #312e81}.mgp .k2{background:linear-gradient(160deg,#fb923c,#ea580c);box-shadow:0 5px 0 #9a3412}.mgp .k3{background:linear-gradient(160deg,#34d399,#059669);box-shadow:0 5px 0 #065f46}.mgp .k4{background:linear-gradient(160deg,#f472b6,#db2777);box-shadow:0 5px 0 #9d174d}
.mgp .chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.mgp .chips label{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--bd);background:var(--c2);border-radius:12px;padding:7px 10px;font-size:13.5px;cursor:pointer}.mgp .chips label.on{background:rgba(99,102,241,.15);border-color:#6366f1;font-weight:700}.mgp .chips input{width:18px;height:18px;margin:0}
.mgp .lbl{display:block;font-size:13px;color:var(--mu);margin:8px 0 2px}.mgp .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.mgp .msg{border-radius:16px;border:1px solid var(--bd);background:var(--c1);padding:12px;margin:10px 0;box-shadow:0 3px 0 rgba(0,0,0,.06)}.mgp .msg.un{border:2px solid #6366f1}.mgp .msg .hd{display:flex;align-items:center;gap:8px}.mgp .msg .hd b{flex:1;font-size:15.5px}.mgp .pill{border-radius:999px;padding:3px 10px;color:#fff;font-size:12px;font-weight:800;white-space:nowrap}
.mgp .meta{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}.mgp .meta span{background:var(--c2);border-radius:8px;padding:3px 8px;font-size:12.5px}.mgp .tx{white-space:pre-wrap;line-height:1.7;margin:6px 0}
.mgp .rep{background:rgba(16,185,129,.1);border-radius:12px;padding:8px 10px;margin-top:6px;font-size:14px}.mgp .bdg{display:inline-flex;min-width:20px;height:20px;border-radius:10px;background:#ef4444;color:#fff;font-size:12px;align-items:center;justify-content:center;padding:0 6px;margin-inline-start:4px}
`;document.head.appendChild(css);
function head(){return `<div class="cxh"><button class="btn g" data-mx>→ رجوع</button><b>📨 البلاغات والمراسلات</b><button class="btn g" data-mx>✕</button></div>`}
function kinds(){const r=role(),K=[];
 if(r==='teacher'||r==='admin'){K.push(['adv','k1','🧭','بلاغ إلى المرشد','حالة طلابية أو صفية: تخريب، هروب من الصف، شغب… مع الجناح والفصل والوقت']);K.push(['srv','k2','🛎️','بلاغ إلى الخدمات','حاسوب طالب، تعطل التكييف أو الإنارة أو السبورة، حالة كهربائية، تخريب…']);K.push(['sen','k3','♿','إلى أخصائي أصحاب الهمم','اختبارات وأوراق عمل وملفات'])}
 if(r==='advisor'||r==='services'||r==='admin')K.push(['alr','k4','📢','تنبيه للمعلمين بشأن حالة طلابية','يصل للمعلم المعني أو لكل المعلمين']);
 if(r==='sen')K.push(['senT','k3','♿','توجيهات وملاحظات لمعلم','تسهيلات طالب، ملاحظات على اختبار، تقرير متابعة']);
 return K}
function html(){const r=role(),ui=unread();
 return head()+`<main class="mgp"><div class="card" style="padding:10px 12px"><div class="row" style="align-items:center"><div style="flex:1"><b>${E(RN[r]||'')}</b>${myName()?' · '+E(myName()):''}</div>${r==='teacher'||r==='sen'?`<button class="btn g" data-msen style="width:auto;padding:6px 10px">${r==='sen'?'🚪 خروج من وضع أخصائي الهمم':'♿ دخول أخصائي الهمم'}</button>`:''}</div>
 <div class="tabs"><button data-mt="new" class="${TAB==='new'?'on':''}">✍️ جديد</button><button data-mt="in" class="${TAB==='in'?'on':''}">📥 الوارد${ui?`<span class="bdg">${ui}</span>`:''}</button><button data-mt="out" class="${TAB==='out'?'on':''}">📤 المرسل</button></div>
 <button class="btn g" data-mpull style="width:100%">🔄 تحديث البيانات — استلام البلاغات والملفات والردود</button></div>
 ${TAB==='new'?(KIND?form():`<div class="kinds">${kinds().map(k=>`<button class="${k[1]}" data-mk="${k[0]}"><span>${k[2]}</span><div><b>${k[3]}</b><small>${k[4]}</small></div></button>`).join('')}</div><div class="mu" style="margin-top:10px">${window.MSCLOUD&&MSCLOUD.on()?'🔒 يصل البلاغ إلى المختص فوراً عبر خادم مدرستي، مشفّراً لا يقرؤه غيركما. وتصلك حالته ورده هنا تلقائياً.':'🔒 كل بلاغ أو ملف يُجهَّز كملف ترسله مباشرة إلى المختص (واتساب أو غيره)، فيفتحه بزر «🔄 تحديث البيانات».'}</div>`):''}
 ${TAB==='in'?list(BOX.in,true):''}${TAB==='out'?list(BOX.out,false):''}</main>`}
function stuPicker(){const S=STU,gr=[...new Set(S.map(x=>x.gr).filter(Boolean))];
 return `<span class="lbl">👦 الطالب أو الطلاب</span>${S.length?`<div class="two"><select id="mgG"><option value="">الصف…</option>${gr.map(x=>`<option>${E(x)}</option>`).join('')}</select><select id="mgS"><option value="">الشعبة…</option></select></div><div class="chips" id="mgL"></div>`:''}<input id="mgN" placeholder="${S.length?'أو اكتب الأسماء (افصل بفاصلة)':'اكتب اسم الطالب أو الأسماء (افصل بفاصلة)'}">`}
function locFields(){const W=g('ms_wings',[]);return `<div class="two"><div><span class="lbl">🏢 الجناح</span><input id="mgW" list="mgWl" placeholder="مثال: الجناح B"><datalist id="mgWl">${W.map(w=>`<option value="${E(w)}">`).join('')}</datalist></div><div><span class="lbl">🚪 الفصل / المكان</span><input id="mgR" placeholder="مثال: 9/3 أو مختبر 2"></div></div>
 <div class="two"><div><span class="lbl">📅 التاريخ</span><input id="mgD" type="date" value="${ymd()}"></div><div><span class="lbl">⏰ الوقت</span><input id="mgT" type="time" value="${hm()}"></div></div><span class="lbl">🔔 الحصة</span><select id="mgP"><option value="">—</option>${PER.map(x=>`<option>${x}</option>`).join('')}</select>`}
function filesField(){return `<span class="lbl">📎 الملفات (اختبار، ورقة عمل، صور…)</span><button class="btn g" data-mfile>📎 إرفاق ملفات (${FILES.length})</button>${FILES.length?`<div class="mu">${FILES.map((f,i)=>`${E(f.n)} <button class="btn g" data-mfdel="${i}" style="width:auto;padding:2px 8px">✕</button>`).join(' · ')}</div>`:''}`}
function urg(){return `<span class="lbl">⚡ الأهمية</span><div class="chips">${URG.map((u,i)=>`<label><input type="radio" name="mgU" value="${u[0]}" ${i===0?'checked':''}>${u[1]}</label>`).join('')}</div>`}
function form(){const k=KIND;let b='';
 if(k==='adv')b=`<h2 style="margin:0">🧭 بلاغ إلى المرشد</h2><span class="lbl">نوع الحالة</span><select id="mgC">${ADV_C.map(x=>`<option>${x}</option>`).join('')}</select>${stuPicker()}${locFields()}${urg()}<span class="lbl">📝 وصف ما حدث</span><textarea id="mgX" placeholder="صف الموقف باختصار ودقة…" style="min-height:110px"></textarea>${filesField()}`;
 else if(k==='srv')b=`<h2 style="margin:0">🛎️ بلاغ إلى الخدمات</h2><span class="lbl">نوع البلاغ</span><select id="mgC">${SRV_C.map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('')}</select><div id="mgStuW" style="display:none">${stuPicker()}</div>${locFields()}${urg()}<span class="lbl">📝 التفاصيل</span><textarea id="mgX" placeholder="مثال: المكيف لا يبرّد منذ الصباح…" style="min-height:90px"></textarea>${filesField()}`;
 else if(k==='sen')b=`<h2 style="margin:0">♿ إلى أخصائي أصحاب الهمم</h2><span class="lbl">النوع</span><select id="mgC">${SEN_C.map(x=>`<option>${x}</option>`).join('')}</select>${stuPicker()}<span class="lbl">🏷️ العنوان</span><input id="mgTi" placeholder="مثال: اختبار العلوم الوحدة 3"><span class="lbl">📝 ملاحظة</span><textarea id="mgX" placeholder="ما المطلوب؟"></textarea>${filesField()}`;
 else if(k==='alr'||k==='senT')b=`<h2 style="margin:0">${k==='alr'?'📢 تنبيه للمعلمين':'♿ توجيهات وملاحظات لمعلم'}</h2><span class="lbl">إلى</span><input id="mgTo" list="mgTl" placeholder="اسم المعلم، أو اتركه فارغاً لكل المعلمين"><datalist id="mgTl">${(typeof sttU==='function'?sttU('t'):[]).map(t=>`<option value="${E(t)}">`).join('')}</datalist><span class="lbl">النوع</span><select id="mgC">${(k==='alr'?ALR_C:SENT_C).map(x=>`<option>${x}</option>`).join('')}</select>${stuPicker()}${k==='alr'?urg():''}<span class="lbl">🏷️ العنوان</span><input id="mgTi"><span class="lbl">📝 التفاصيل والتوجيهات</span><textarea id="mgX" style="min-height:100px"></textarea>${filesField()}`;
 return `<div class="card"><button class="btn g" data-mk="" style="width:auto;margin-bottom:6px">→ رجوع للأنواع</button>${b}
 ${myName()?'':`<span class="lbl">✍️ اسمك (يُحفظ مرة واحدة)</span><input id="mgMe">`}<button class="btn" data-msend style="margin-top:10px;font-size:17px">📤 إرسال</button><div class="mu" id="mgHint" style="margin-top:6px"></div></div>`}
function list(L,inbox){if(!L.length)return `<div class="card mu">${inbox?'لا يوجد وارد بعد. اضغط «🔄 تحديث البيانات» واختر الملف الذي وصلك.':'لم ترسل شيئاً بعد.'}</div>`;
 return L.slice().sort((a,b)=>(b.at||0)-(a.at||0)).map(m=>{const st=ST.find(s=>s[0]===(m.st||'new'))||ST[0],ug=URG.find(u=>u[0]===m.urg);
  return `<div class="msg${inbox&&!m.seen?' un':''}" data-mid="${E(m.id)}"><div class="hd"><b>${E(m.title||m.cat)}</b><span class="pill" style="background:${st[2]}">${st[1]}</span></div>
  <div class="meta"><span>${inbox?'من: '+E(RN[m.from.role]||'')+(m.from.name?' – '+E(m.from.name):''):'إلى: '+E(m.to.name||RN[m.to.role]||'')}</span>${m.title&&m.cat?`<span>${E(m.cat)}</span>`:''}${ug&&m.urg!=='n'?`<span>${ug[1]}</span>`:''}${m.students&&m.students.length?`<span>👦 ${E(m.students.join('، '))}</span>`:''}${m.cls?`<span>🏷️ ${E(m.cls)}</span>`:''}${m.wing?`<span>🏢 ${E(m.wing)}</span>`:''}${m.room?`<span>🚪 ${E(m.room)}</span>`:''}${m.date?`<span>📅 ${E(m.date)} ${E(m.time||'')}</span>`:''}${m.per?`<span>🔔 ${E(m.per)}</span>`:''}<span>${m.via==='cloud'?'☁️ عبر الخادم':'📁 ملف'}</span></div>
  ${m.text?`<div class="tx">${E(m.text)}</div>`:''}${(m.files||[]).map((f,i)=>`<button class="btn g" data-mopen="${E(m.id)}" data-i="${i}" data-box="${inbox?'in':'out'}" style="margin:3px 0">📎 ${E(f.n)}</button>`).join('')}
  ${m.reply?`<div class="rep">💬 الرد: ${E(m.reply)}</div>`:''}
  ${inbox&&m.kind!=='alr'&&m.kind!=='senT'?`<div class="two" style="margin-top:8px"><select data-mst="${E(m.id)}">${ST.map(s=>`<option value="${s[0]}" ${s[0]===(m.st||'new')?'selected':''}>${s[1]}</option>`).join('')}</select><button class="btn g" data-mrep="${E(m.id)}">💬 رد وإرسال الحالة</button></div>`:''}
  ${inbox&&!m.seen?`<button class="btn g" data-mseen="${E(m.id)}" style="margin-top:6px">👁️ تم الاطلاع</button>`:''}${!inbox?`<button class="btn r" data-mdel="${E(m.id)}" style="width:auto;margin-top:6px">🗑️ حذف من المرسل</button>`:''}</div>`}).join('')}
function draw(){if(!PNL)return;const y=PNL.scrollTop;PNL.innerHTML=html();PNL.scrollTop=y;wire()}
function wire(){const G=PNL.querySelector('#mgG'),S=PNL.querySelector('#mgS'),L=PNL.querySelector('#mgL');
 if(G){const fill=()=>{const secs=[...new Set(STU.filter(x=>x.gr===G.value).map(x=>x.s))].sort((a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true}));S.innerHTML='<option value="">الشعبة…</option>'+secs.map(x=>`<option>${E(x)}</option>`).join('');L.innerHTML=''};G.onchange=fill;
  S.onchange=()=>{L.innerHTML=STU.filter(x=>x.gr===G.value&&String(x.s)===S.value).slice(0,80).map(x=>`<label><input type="checkbox" value="${E(x.n)}">${E(x.n)}</label>`).join('');L.querySelectorAll('input').forEach(i=>i.onchange=()=>i.parentElement.classList.toggle('on',i.checked))}}
 const C=PNL.querySelector('#mgC'),SW=PNL.querySelector('#mgStuW');if(C&&SW){const f=()=>{const c=SRV_C.find(x=>x[0]===C.value);SW.style.display=c&&c[2]?'block':'none';const h=PNL.querySelector('#mgHint');if(h)h.textContent=c&&c[2]?'📁 لأنه يذكر طالباً سيُرسل كملف مباشرة إلى الخدمات.':(window.MSCLOUD&&MSCLOUD.on()?'☁️ سيصل إلى الخدمات فوراً عبر الخادم.':'📁 سيُجهَّز ملف ترسله إلى الخدمات.')};C.onchange=f;f()}}
function collect(){const q=s=>PNL.querySelector(s),v=s=>(q(s)&&q(s).value||'').trim();
 const st=[...PNL.querySelectorAll('#mgL input:checked')].map(i=>i.value).concat(v('#mgN').split(/[,،]/).map(x=>x.trim()).filter(Boolean));
 const G=v('#mgG'),S=v('#mgS'),u=PNL.querySelector('input[name="mgU"]:checked');
 if(q('#mgMe')&&v('#mgMe'))p('ms_myname',v('#mgMe'));
 const k=KIND,to=k==='adv'?{role:'advisor'}:k==='srv'?{role:'services'}:k==='sen'?{role:'sen'}:{role:v('#mgTo')?'teacher':'all',name:v('#mgTo')};
 let cat=v('#mgC');if(k==='srv'){const c=SRV_C.find(x=>x[0]===cat);cat=c?c[1]:cat}
 const sc=k==='srv'?SRV_C.find(x=>x[0]===v('#mgC')):null;
 return {id:rid(),kind:k,from:{role:role(),name:myName()},to,cat,title:v('#mgTi')||'',students:(k==='srv'&&sc&&!sc[2])?[]:st,cls:G?(G+(S?' / '+S:'')):'',wing:v('#mgW'),room:v('#mgR'),date:v('#mgD'),time:v('#mgT'),per:v('#mgP'),urg:u?u.value:'n',text:v('#mgX'),files:FILES.slice(),at:Date.now(),st:'new'}}
function pkgName(m){const t={adv:'بلاغ إلى المرشد',srv:'بلاغ إلى الخدمات',sen:'إلى أخصائي الهمم',alr:'تنبيه للمعلمين',senT:'توجيهات أخصائي الهمم'}[m.kind]||'رسالة';const d=new Date(),st=ymd()+' الساعة '+String(d.getHours()).padStart(2,'0')+'-'+String(d.getMinutes()).padStart(2,'0');return fsafe('مدرستي - '+t+' - '+(m.title||m.cat)+(m.cls?' - '+m.cls.replace(/\//g,'-'):'')+' - من '+(m.from.name||'')+(m.to&&m.to.name?' إلى '+m.to.name:'')+' - '+st).slice(0,150)+'.json'}
async function share(file){if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]});return true}catch(e){if(e&&e.name==='AbortError')return false}}
 if(window.CERT&&CERT._deliver){await CERT._deliver(file);return true}const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;document.body.appendChild(a);a.click();a.remove();return true}
async function send(){if(busy)return;const m=collect();
 if(!m.from.name){alert('اكتب اسمك أولاً');return}
 if((m.kind==='adv'||m.kind==='sen')&&!m.students.length&&!m.text&&!m.files.length){alert('أضف الطالب أو الوصف أو ملفاً');return}
 if(m.kind==='srv'&&!m.room&&!m.wing&&!m.text){alert('حدد المكان أو اكتب التفاصيل');return}
 if(m.wing){const W=g('ms_wings',[]);if(!W.includes(m.wing)){W.unshift(m.wing);p('ms_wings',W.slice(0,20))}}
 busy=true;try{
  const cloud=window.MSCLOUD&&MSCLOUD.on()&&MSCLOUD.msgSize(m)<800000;
  if(cloud){m.via='cloud';try{await MSCLOUD.putMsg(m);BOX.out.push(m);await save();FILES=[];KIND='';TAB='out';draw();alert('✅ وصلت رسالتك إلى '+(m.to.name||RN[m.to.role])+' عبر خادم مدرستي.\nستظهر حالتها والرد هنا تلقائياً.');return}catch(e){if(!e.net)throw e;alert('تعذر الوصول للخادم الآن ('+e.message+')\nسيُجهَّز ملف بدلاً من ذلك.')}}
  m.via='file';const f=new File([JSON.stringify({type:'ms-msg',v:1,at:Date.now(),uid:rid(),msgs:[m]})],pkgName(m),{type:'application/json'});
  BOX.out.push(m);await save();FILES=[];KIND='';TAB='out';draw();
  alert('📁 جُهّز الملف «'+f.name+'».\nأرسله الآن إلى '+(m.to.name||RN[m.to.role])+' (واتساب أو غيره)، فيفتحه بزر «🔄 تحديث البيانات».');await share(f)}
 catch(e){alert('تعذر الإرسال: '+(e.message||e))}finally{busy=false}}
async function importPkg(o){await load();let n=0,s=0;
 (o.msgs||[]).forEach(m=>{if(BOX.in.some(x=>x.id===m.id)||BOX.out.some(x=>x.id===m.id))return;m.seen=false;BOX.in.push(m);n++});
 (o.status||[]).forEach(u=>{const m=BOX.out.find(x=>x.id===u.id);if(m&&(u.at||0)>=(m.stAt||0)){m.st=u.st;m.reply=u.reply||m.reply;m.stAt=u.at;s++}});
 await save();if(PNL)draw();return {n,s}}
function forMe(m){const r=role(),t=m.to||{};if(m.from&&m.from.role===r&&(m.from.name||'')===myName())return false;
 if(t.role==='advisor')return r==='advisor'||r==='admin';if(t.role==='services')return r==='services'||r==='admin';if(t.role==='sen')return r==='sen';
 if(t.role==='all')return true;if(t.role==='teacher')return !t.name||t.name.trim()===myName().trim();return false}
async function pull(){if(!window.MSCLOUD||!MSCLOUD.on())return 0;await load();let ch=0;const L=await MSCLOUD.listMsg();const r=role();
 L.forEach(m=>{const o=BOX.out.find(x=>x.id===m.id);if(o){if((m.stAt||0)>(o.stAt||0)){o.st=m.st;o.reply=m.reply;o.stAt=m.stAt;ch++}return}
  if(forMe(m)){const i=BOX.in.find(x=>x.id===m.id);if(!i){m.seen=false;BOX.in.push(m);ch++}else if((m.stAt||0)>(i.stAt||0)){Object.assign(i,{st:m.st,reply:m.reply,stAt:m.stAt})}}});
 await save();return ch}
async function setStatus(id,st,reply){const m=BOX.in.find(x=>x.id===id);if(!m)return;m.st=st;if(reply!=null)m.reply=reply;m.stAt=Date.now();m.seen=true;await save();
 if(m.via==='cloud'&&window.MSCLOUD&&MSCLOUD.on()){try{await MSCLOUD.putMsg(m);draw();alert('✅ وصلت الحالة والرد إلى المرسل عبر الخادم');return}catch(e){}}
 const f=new File([JSON.stringify({type:'ms-msg',v:1,at:Date.now(),status:[{id:m.id,st:m.st,reply:m.reply||'',at:m.stAt}]})],fsafe('مدرستي - رد على بلاغ - '+(m.title||m.cat)+' - إلى '+(m.from.name||'')+' - '+ymd()+' الساعة '+hm().replace(':','-'))+'.json',{type:'application/json'});
 draw();alert('📁 جُهّز ملف الرد. أرسله إلى '+(m.from.name||'المرسل')+' ليفتحه بزر «🔄 تحديث البيانات».');await share(f)}
function b64(buf){const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}
function unb64(b){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
async function pickFiles(){const i=document.createElement('input');i.type='file';i.multiple=true;return new Promise(r=>{i.onchange=()=>r([...i.files]);i.click()})}
function senLogin(){if(senSpec()){if(confirm('الخروج من وضع أخصائي أصحاب الهمم على هذا الجهاز؟')){p('ms_senspec',0);if(window.MSCLOUD)MSCLOUD.lock('sen');KIND='';if(PNL)draw();if(typeof render==='function')render()}return}
 const v=prompt('رقم دخول أخصائي أصحاب الهمم (5 أرقام):','');if(!v)return;MSPIN.check('sen',v.trim()).then(ok=>{if(ok){p('ms_senspec',1);KIND='';TAB='in';if(PNL)draw();if(typeof render==='function')render();(async()=>{let un=false;try{if(window.MSCLOUD&&MSCLOUD.on()&&!MSCLOUD.canPub('sen'))un=await MSCLOUD.unlock('sen',v.trim())}catch(e){}alert('✅ مرحباً بك في وضع أخصائي أصحاب الهمم'+(un?'\n🔑 فُتحت صلاحية نشر حالات طلاب أصحاب الهمم من جهازك.':''));if(un&&typeof cloudSoon==='function')cloudSoon()})()}else alert('رقم غير صحيح')})}
async function open(tab){await load();STU=await students();if(tab)TAB=tab;if(PNL)PNL.remove();PNL=document.createElement('div');PNL.className='cxp';PNL.dir='rtl';document.body.appendChild(PNL);document.documentElement.style.overflow='hidden';draw();
 PNL.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.mx!=null)return close();
  if(d.mt){TAB=d.mt;KIND='';draw()}else if(d.mk!=null){KIND=d.mk;FILES=[];draw();PNL.scrollTop=0}
  else if(d.msend!=null)send();
  else if(d.mfile!=null){const fs=await pickFiles();let tot=FILES.reduce((a,f)=>a+f.size,0);for(const f of fs){if(tot+f.size>12e6){alert('حجم الملفات كبير (الحد 12 ميغابايت)');break}FILES.push({n:f.name,t:f.type,size:f.size,b:b64(await f.arrayBuffer())});tot+=f.size}const keep=[...PNL.querySelectorAll('input,select,textarea')].map(x=>[x.id,x.value]);draw();keep.forEach(([id,v])=>{const x=id&&PNL.querySelector('#'+id);if(x&&x.type!=='file')x.value=v})}
  else if(d.mfdel!=null){FILES.splice(+d.mfdel,1);draw()}
  else if(d.mopen){const m=(d.box==='in'?BOX.in:BOX.out).find(x=>x.id===d.mopen);const f=m&&m.files[+d.i];if(f)await share(new File([unb64(f.b)],f.n,{type:f.t||'application/octet-stream'}))}
  else if(d.mseen){const m=BOX.in.find(x=>x.id===d.mseen);if(m){m.seen=true;await save();draw();if(typeof render==='function')render()}}
  else if(d.mrep){const m=BOX.in.find(x=>x.id===d.mrep);const sel=PNL.querySelector(`[data-mst="${d.mrep}"]`);const r=prompt('الرد على المرسل (اختياري):',m&&m.reply||'');if(r===null)return;await setStatus(d.mrep,sel?sel.value:'wip',r)}
  else if(d.mdel){if(confirm('حذف من قائمة المرسل على جهازك؟')){BOX.out=BOX.out.filter(x=>x.id!==d.mdel);await save();draw()}}
  else if(d.mpull!=null){close();if(window.MSCLOUD&&MSCLOUD.on()&&typeof cloudPull==='function'){await cloudPull(false);open('in')}else if(typeof seImport==='function'){await seImport();open('in')}}
  else if(d.msen!=null)senLogin()})}
function close(){if(PNL){PNL.remove();PNL=null}document.documentElement.style.overflow='';if(typeof render==='function')render()}
window.MSG={open,close,importPkg,pull,load,unread:()=>{if(!BOX){load().then(()=>{if(unread()&&typeof render==='function')render()});return 0}return unread()},senSpec,senLogin};
})();
