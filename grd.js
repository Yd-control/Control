/* grd.js — الدرجات: المعلم يرفع درجات طلابه (تشخيصي، تقويمات، نهاية الفصل)، وتظهر للمدير والمرشد تلقائياً في جداول احترافية.
   مع الخادم: تُرفع مشفّرة إلى مجموعة grd ويستلمها المدير والمرشد. بدونه: ملف يُرسل للإدارة. */
(function(){
'use strict';
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KD=[['diag','تشخيصي',100],['q1','تقويم 1',10],['q2','تقويم 2',10],['q3','تقويم 3',10],['q4','تقويم 4',10],['fin','اختبار نهاية الفصل',100]];
const KN=k=>(KD.find(x=>x[0]===k)||[k,k])[1];
const TERMS=[[1,'الفصل الأول'],[2,'الفصل الثاني'],[3,'الفصل الثالث']];
const curTerm=()=>{const m=new Date().getMonth()+1;return m>=8&&m<=11?1:(m===12||m<=3)?2:3};
const curYear=()=>{const d=new Date(),y=d.getFullYear();return d.getMonth()>=7?y+'-'+(y+1):(y-1)+'-'+y};
const GORD=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'];
const gOrd=g=>{const m=String(g).match(/\d+/);if(m)return +m[0];const i=GORD.findIndex(x=>String(g).includes(x));return i<0?99:i+1};
const ns=(a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true});
const role=()=>{try{return RL()}catch(e){return 'teacher'}};
const viewer=()=>['admin','advisor'].includes(role());
const myName=()=>{try{return (JSON.parse(localStorage.getItem('ms_myname')||'""')||'').trim()}catch(e){return ''}};
const hid=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return 'g'+h.toString(36)};
const pct=(v,mx)=>v==null||v===''||v==='غ'||!mx?null:Math.round(1000*(+v)/mx)/10;
const band=p=>p==null?'':p>=85?'gA':p>=70?'gB':p>=50?'gC':'gD';
let PNL=null,MODE='t',ST={},STU=[],MINE=[],ALL={};
const css=document.createElement('style');css.textContent=`
.grx .seg2{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.grx .seg2 button{border:1px solid var(--bd);background:var(--c2);color:var(--tx);border-radius:999px;padding:7px 12px;font:inherit;font-size:14px;font-weight:700;cursor:pointer}.grx .seg2 button.on{background:linear-gradient(160deg,#818cf8,#4f46e5);color:#fff;border-color:transparent}
.grx .gt{width:100%;border-collapse:separate;border-spacing:0 4px;font-size:14px}.grx .gt td,.grx .gt th{padding:7px 6px;background:var(--c2);text-align:center}.grx .gt th{background:linear-gradient(160deg,#6366f1,#4338ca);color:#fff;font-size:12.5px;position:sticky;top:0}.grx .gt td.nm{text-align:start;font-weight:700}.grx .gt tr td:first-child,.grx .gt tr th:first-child{border-radius:0 10px 10px 0}.grx .gt tr td:last-child,.grx .gt tr th:last-child{border-radius:10px 0 0 10px}
.grx .gt input{width:64px;text-align:center;font-size:16px;padding:6px 4px;margin:0;border-radius:10px}.grx .gt button.ab{border:0;border-radius:8px;padding:5px 8px;font:inherit;font-size:12px;cursor:pointer;background:rgba(127,127,127,.15)}.grx .gt button.ab.on{background:#fee2e2;color:#b91c1c;font-weight:800}
.grx .gA{background:#dcfce7!important;color:#166534;font-weight:800}.grx .gB{background:#dbeafe!important;color:#1e40af;font-weight:800}.grx .gC{background:#fef9c3!important;color:#854d0e;font-weight:800}.grx .gD{background:#fee2e2!important;color:#991b1b;font-weight:800}
.grx .sc{overflow-x:auto;-webkit-overflow-scrolling:touch}.grx .kp{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:8px 0}.grx .kp div{border-radius:14px;padding:10px;text-align:center;background:var(--c2)}.grx .kp b{display:block;font-size:22px}.grx .kp small{color:var(--mu)}
.grx .sh{display:flex;justify-content:space-between;align-items:center;gap:8px;border-radius:14px;padding:10px 12px;margin-top:8px;background:rgba(99,102,241,.08);cursor:pointer;border:0;width:100%;font:inherit;color:inherit;text-align:start}
.grx .lg span{display:inline-block;border-radius:8px;padding:2px 8px;margin:2px;font-size:12px}
`;document.head.appendChild(css);
async function loadStu(){try{const a=await idbGet('adv');STU=(a&&a.students)||[]}catch(e){STU=[]}}
async function loadMine(){try{MINE=(await idbGet('grdmine'))||[]}catch(e){MINE=[]}}
async function saveMine(){await idbSet('grdmine',MINE)}
async function loadAll(){try{ALL=(await idbGet('grdall'))||{}}catch(e){ALL={}}}
async function saveAll(){await idbSet('grdall',ALL)}
const classes=()=>{const m=new Map();STU.forEach(x=>{if(!x.gr)return;const k=x.gr+'|'+x.s;if(!m.has(k))m.set(k,{gr:x.gr,s:x.s,t:x.t||''})});return [...m.values()].sort((a,b)=>gOrd(a.gr)-gOrd(b.gr)||ns(a.s,b.s))};
const clsStu=(gr,s)=>STU.filter(x=>x.gr===gr&&String(x.s)===String(s)).sort((a,b)=>String(a.n).localeCompare(String(b.n),'ar'));
const mySubjects=()=>{try{const n=myName();return [...new Set((STT()||[]).filter(r=>!n||String(r.t).trim()===n).map(r=>r.s).filter(Boolean))]}catch(e){return []}};
function head(t){return `<div class="cxh"><button class="btn g" data-gx>→ رجوع</button><b>${t}</b><button class="btn g" data-gx>✕</button></div>`}
/* ===== المعلم ===== */
function tHome(){const cl=window.MSCLOUD&&MSCLOUD.on();const L=MINE.filter(x=>!x.del).sort((a,b)=>(b.u||0)-(a.u||0));
 return head('📊 رفع الدرجات')+`<main class="grx"><div class="card"><h2 style="margin:0 0 4px">📊 رفع الدرجات</h2><div class="mu"><span>اختر الصف والمادة ونوع التقويم، واكتب الدرجات.</span> ${cl?'<span>تصل للمدير والمرشد</span> <b>تلقائياً</b> <span>مشفّرة عبر خادم مدرستي.</span>':'<span>ثم أرسل الملف للإدارة.</span>'}</div>
 ${myName()?`<div class="mu" style="margin-top:6px">👤 المعلم: <b>${E(myName())}</b> <button class="btn g" data-gname style="width:auto;padding:2px 10px">تغيير</button></div>`:`<button class="btn g" data-gname style="width:100%;margin-top:6px">👤 اكتب اسمك أولاً (يظهر للإدارة)</button>`}
 <button class="btn" data-gnew style="width:100%;font-size:18px;margin-top:8px">➕ كشف درجات جديد</button></div>
 ${L.length?`<div class="card"><h3 style="margin:0 0 4px">كشوفي (${L.length})</h3>${L.map(x=>`<button class="sh" data-gopen="${x.id}"><span><b>${E(x.sub)}</b> · ${E(x.gr)} / ${E(x.s)}<br><small class="mu">${KN(x.k)} · ${TERMS[x.term-1][1]} · من ${x.max} · ${Object.keys(x.m||{}).length} طالب</small></span><span class="tag ${x.sent?'ok':''}">${x.sent?'✅ أُرسل':'⏳ لم يُرسل'}</span></button>`).join('')}${!cl&&L.some(x=>!x.sent)?'<button class="btn" data-gfile style="width:100%;margin-top:8px">📤 إرسال الكشوف غير المرسلة للإدارة (ملف)</button>':''}</div>`:''}</main>`}
function tForm(){const S=ST,C=classes(),subs=mySubjects();
 return head('📊 كشف درجات')+`<main class="grx"><div class="card">
 <label class="mu">الفصل الدراسي</label><div class="seg2">${TERMS.map(t=>`<button data-gterm="${t[0]}" class="${S.term===t[0]?'on':''}">${t[1]}</button>`).join('')}</div>
 <label class="mu">الصف والشعبة</label><select id="g_cls"><option value="">— اختر —</option>${C.map(c=>`<option value="${E(c.gr+'|'+c.s)}" ${S.gr===c.gr&&String(S.s)===String(c.s)?'selected':''}>${E(c.gr)} / ${E(c.s)}${c.t?' — '+E(c.t):''}</option>`).join('')}</select>
 <label class="mu">المادة</label>${subs.length?`<select id="g_sub"><option value="">— اختر —</option>${subs.map(x=>`<option ${S.sub===x?'selected':''}>${E(x)}</option>`).join('')}<option value="__o" ${S.sub&&!subs.includes(S.sub)?'selected':''}>مادة أخرى…</option></select>`:''}<input id="g_subo" placeholder="اسم المادة" value="${E(S.sub&&!subs.includes(S.sub)?S.sub:'')}" style="${subs.length&&!(S.sub&&!subs.includes(S.sub))?'display:none':''}">
 <label class="mu">نوع التقويم</label><div class="seg2">${KD.map(k=>`<button data-gk="${k[0]}" class="${S.k===k[0]?'on':''}">${k[1]}${k[0]==='q3'||k[0]==='q4'?' <small>(عند اللزوم)</small>':''}</button>`).join('')}</div>
 <div class="row" style="align-items:center"><label class="mu" style="flex:1">الدرجة العظمى</label><input id="g_max" type="number" inputmode="decimal" value="${S.max||''}" style="max-width:110px;text-align:center"></div></div>
 ${S.gr?gTable():'<div class="card mu">اختر الصف والشعبة لتظهر قائمة الطلاب.</div>'}</main>`}
function gTable(){const S=ST,L=clsStu(S.gr,S.s);if(!L.length)return '<div class="card mu">لا يوجد طلاب في هذه الشعبة.</div>';
 const vals=L.map(x=>S.m[x.id]).filter(v=>v!=null&&v!==''&&v!=='غ').map(Number),av=vals.length?Math.round(10*vals.reduce((a,b)=>a+b,0)/vals.length)/10:'—';
 return `<div class="card"><div class="row" style="align-items:center;justify-content:space-between"><b id="g_cnt">${L.length} طالب · مُدخل ${vals.length}</b><span class="tag" id="g_av">المتوسط ${av}</span></div>
 <div class="row" style="margin:6px 0"><button class="btn g" data-gpaste>📋 لصق عمود من Excel</button><button class="btn g" data-gxls>📥 من ملف Excel</button></div>
 <div class="sc"><table class="gt"><tr><th>#</th><th>الطالب</th><th>الدرجة</th><th>غائب</th></tr>${L.map((x,i)=>{const v=S.m[x.id],ab=v==='غ',p=pct(v,S.max);return `<tr><td>${i+1}</td><td class="nm">${E(x.n)}${x.sp?' ♿':''}</td><td class="${band(p)}"><input data-gm="${E(x.id)}" type="text" inputmode="decimal" value="${ab||v==null?'':E(v)}" ${ab?'disabled':''}></td><td><button class="ab ${ab?'on':''}" data-gab="${E(x.id)}">غ</button></td></tr>`}).join('')}</table></div>
 <button class="btn" data-gsave style="width:100%;font-size:18px;margin-top:10px">💾 حفظ ${window.MSCLOUD&&MSCLOUD.on()?'وإرسال للإدارة':''}</button>${S.id?'<button class="btn r" data-gdel style="width:100%;margin-top:8px">🗑️ حذف هذا الكشف</button>':''}</div>`}
function readForm(){const p=PNL,S=ST;const c=p.querySelector('#g_cls');if(c&&c.value){const [gr,s]=c.value.split('|');S.gr=gr;S.s=s;const x=STU.find(y=>y.gr===gr&&String(y.s)===String(s));S.tr=(x&&x.t)||''}
 const sb=p.querySelector('#g_sub'),so=p.querySelector('#g_subo');S.sub=sb&&sb.value&&sb.value!=='__o'?sb.value:(so?so.value.trim():S.sub);const mx=p.querySelector('#g_max');if(mx&&mx.value)S.max=+mx.value;
 p.querySelectorAll('[data-gm]').forEach(i=>{if(i.disabled)return;const v=i.value.trim().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(',','.');if(v==='')delete S.m[i.dataset.gm];else S.m[i.dataset.gm]=v})}
async function tSave(){readForm();const S=ST;if(!myName()){alert('اكتب اسمك أولاً من «👤»');return}
 if(!S.gr||!S.sub||!S.k||!S.max){alert('أكمل: الصف والشعبة، المادة، نوع التقويم، الدرجة العظمى');return}
 const bad=Object.entries(S.m).filter(([k,v])=>v!=='غ'&&(isNaN(+v)||+v<0||+v>S.max));if(bad.length){alert('توجد '+bad.length+' درجة غير صحيحة (أكبر من '+S.max+' أو ليست رقماً). صحّحها أولاً.');return}
 const id=hid([myName(),S.sub,S.term,curYear(),S.gr,S.s,S.k].join('|'));const L=clsStu(S.gr,S.s),nm={};L.forEach(x=>nm[x.id]=x.n);
 const sh={id,tc:myName(),sub:S.sub,term:S.term,yr:curYear(),gr:S.gr,s:S.s,tr:S.tr||'',k:S.k,max:S.max,m:{...S.m},nm,u:Date.now(),sent:0};
 if(S.id&&S.id!==id){const o=MINE.find(x=>x.id===S.id);if(o){o.del=1;o.u=Date.now();o.sent=0}}
 const i=MINE.findIndex(x=>x.id===id);if(i>=0)MINE[i]=sh;else MINE.push(sh);await saveMine();
 if(window.MSCLOUD&&MSCLOUD.on()){try{for(const x of MINE.filter(y=>!y.sent)){const y={...x};delete y.sent;await MSCLOUD.putGrd(y);x.sent=1}await saveMine();alert('✅ حُفظ الكشف ووصل للمدير والمرشد.')}catch(e){alert('حُفظ على جهازك، وتعذر الإرسال الآن ('+(e.message||e)+').\nسيُعاد الإرسال عند فتح «رفع الدرجات» مرة أخرى.')}}
 else alert('✅ حُفظ الكشف. أرسله للإدارة من «📤 إرسال الكشوف غير المرسلة».');
 ST={};MODE='t';draw()}
async function tFile(){const L=MINE.filter(x=>!x.sent);if(!L.length)return;const o={type:'ms-grd',v:1,at:Date.now(),uid:'u'+Date.now().toString(36),from:myName(),sheets:L.map(x=>{const y={...x};delete y.sent;return y})};
 await saveFile(fclean('مدرستي - درجات - من '+myName()+' - '+fstamp())+'.json',JSON.stringify(o),null,'📊 درجات من '+myName()+' — افتح الملف في مدرستي من «🔄 تحديث البيانات».');L.forEach(x=>x.sent=1);await saveMine();draw()}
async function pasteCol(){readForm();let t='';try{t=await navigator.clipboard.readText()}catch(e){}if(!t)t=prompt('الصق عمود الدرجات (درجة في كل سطر بترتيب الأسماء):','')||'';if(!t)return;
 const v=t.split(/\r?\n/).map(x=>x.trim()).filter(x=>x!=='');const L=clsStu(ST.gr,ST.s);L.forEach((x,i)=>{if(v[i]!=null)ST.m[x.id]=/^(غ|غائب|ab|a)$/i.test(v[i])?'غ':v[i].replace(',','.')});draw()}
async function fromXls(){readForm();if(!window.MSFile){alert('قارئ الملفات غير متاح');return}MSFile.pick(g=>{const L=clsStu(ST.gr,ST.s);let n=0;const nz=s=>String(s||'').replace(/\s+/g,' ').trim();
 g.forEach(r=>{const cells=r.map(nz);const x=L.find(s=>cells.some(c=>c&&(c===nz(s.n)||c===nz(s.id)||c===nz(s.e))));if(!x)return;const num=cells.slice().reverse().find(c=>/^\d+(\.\d+)?$/.test(c)&&c!==nz(x.id));if(num!=null){ST.m[x.id]=num;n++}});
 draw();alert('✅ قُرئت '+n+' درجة من الملف (تمت المطابقة بالاسم أو رقم الطالب).')})}
/* ===== المدير والمرشد ===== */
let VF={term:0,sub:'',tc:'',gr:'',s:'',tr:'',k:''},VD=null;
const sheets=()=>Object.values(ALL).filter(x=>!x.del);
function vHome(){const L=sheets();if(!VF.term)VF.term=curTerm();
 const uniq=f=>[...new Set(L.filter(x=>x.term===VF.term).map(f).filter(Boolean))].sort(ns);
 const F=L.filter(x=>x.term===VF.term&&(!VF.sub||x.sub===VF.sub)&&(!VF.tc||x.tc===VF.tc)&&(!VF.gr||x.gr===VF.gr)&&(!VF.s||String(x.s)===VF.s)&&(!VF.tr||x.tr===VF.tr)&&(!VF.k||x.k===VF.k));
 const grp={};F.forEach(x=>{const key=[x.sub,x.tc,x.gr,x.s].join('|');(grp[key]=grp[key]||{sub:x.sub,tc:x.tc,gr:x.gr,s:x.s,tr:x.tr,ks:{}}).ks[x.k]=x});
 const rows=Object.values(grp).sort((a,b)=>ns(a.sub,b.sub)||gOrd(a.gr)-gOrd(b.gr)||ns(a.s,b.s));
 const st=x=>{const v=Object.values(x.m||{}).filter(v=>v!=='غ'&&v!=='').map(Number).filter(n=>!isNaN(n));if(!v.length)return null;const a=v.reduce((p,q)=>p+q,0)/v.length;return {avg:Math.round(1000*a/x.max)/10,pass:Math.round(100*v.filter(n=>n/x.max>=.5).length/v.length),n:v.length}};
 const allV=[];F.forEach(x=>Object.values(x.m||{}).forEach(v=>{if(v!=='غ'&&!isNaN(+v))allV.push(100*(+v)/x.max)}));
 const avg=allV.length?Math.round(10*allV.reduce((a,b)=>a+b,0)/allV.length)/10:'—',pass=allV.length?Math.round(100*allV.filter(p=>p>=50).length/allV.length):'—';
 const ksUsed=KD.filter(k=>rows.some(r=>r.ks[k[0]]));if(PNL)PNL._rows=rows;
 const sel=(id,lab,vals,cur)=>`<select data-vf="${id}"><option value="">${lab}: الكل</option>${vals.map(v=>`<option ${String(cur)===String(v)?'selected':''}>${E(v)}</option>`).join('')}</select>`;
 return head('📊 الدرجات')+`<main class="grx"><div class="card"><h2 style="margin:0 0 4px">📊 لوحة الدرجات</h2><div class="mu">تصل تلقائياً من المعلمين. اضغط على أي صف لعرض درجات الطلاب.</div>
 <div class="seg2">${TERMS.map(t=>`<button data-vterm="${t[0]}" class="${VF.term===t[0]?'on':''}">${t[1]}</button>`).join('')}</div>
 <div class="row">${sel('sub','المادة',uniq(x=>x.sub),VF.sub)}${sel('tc','المعلم',uniq(x=>x.tc),VF.tc)}</div>
 <div class="row">${sel('gr','الصف',uniq(x=>x.gr).sort((a,b)=>gOrd(a)-gOrd(b)),VF.gr)}${sel('s','الشعبة',uniq(x=>String(x.s)),VF.s)}</div>
 <div class="row">${sel('tr','المسار',uniq(x=>x.tr),VF.tr)}<select data-vf="k"><option value="">التقويم: الكل</option>${KD.map(k=>`<option value="${k[0]}" ${VF.k===k[0]?'selected':''}>${k[1]}</option>`).join('')}</select></div>
 <div class="kp"><div><b>${F.length}</b><small>كشف</small></div><div><b>${new Set(F.map(x=>x.tc)).size}</b><small>معلم</small></div><div class="${typeof avg==='number'?band(avg):''}"><b>${avg}${typeof avg==='number'?'%':''}</b><small>المتوسط العام</small></div><div class="${typeof pass==='number'?band(pass):''}"><b>${pass}${typeof pass==='number'?'%':''}</b><small>نسبة النجاح (50% فأكثر)</small></div></div>
 <div class="lg mu"><span class="gA">85% فأكثر</span><span class="gB">70–84%</span><span class="gC">50–69%</span><span class="gD">أقل من 50%</span></div>
 <div class="row" style="margin-top:6px"><button class="btn g" data-vcsv>📤 تصدير Excel</button><button class="btn g" data-vsync>🔄 تحديث</button></div></div>
 ${rows.length?`<div class="card"><div class="sc"><table class="gt"><tr><th>المادة</th><th>المعلم</th><th>الصف / الشعبة</th><th>المسار</th>${ksUsed.map(k=>`<th>${k[1]}<br><small>متوسط · نجاح</small></th>`).join('')}</tr>
 ${rows.map((r,i)=>`<tr data-vrow="${i}" style="cursor:pointer"><td class="nm">${E(r.sub)}</td><td class="nm">${E(r.tc)}</td><td>${E(r.gr)} / ${E(r.s)}</td><td>${E(r.tr||'—')}</td>${ksUsed.map(k=>{const x=r.ks[k[0]],q=x&&st(x);return q?`<td class="${band(q.avg)}">${q.avg}%<br><small>${q.pass}% · ${q.n}</small></td>`:'<td>—</td>'}).join('')}</tr>`).join('')}</table></div></div>`:`<div class="card mu">${L.length?'لا كشوف مطابقة للتصفية.':'لم تصل درجات من المعلمين بعد.'}</div>`}</main>`}
function vDetail(r){const ks=KD.filter(k=>r.ks[k[0]]),nm={};ks.forEach(k=>Object.assign(nm,r.ks[k[0]].nm||{}));const ids=Object.keys(nm).sort((a,b)=>String(nm[a]).localeCompare(String(nm[b]),'ar'));
 return head('📊 '+E(r.sub)+' · '+E(r.gr)+' / '+E(r.s))+`<main class="grx"><button class="btn g" data-vback>← لوحة الدرجات</button><div class="card"><h3 style="margin:0">${E(r.sub)} — ${E(r.gr)} / ${E(r.s)}</h3><div class="mu">المعلم: ${E(r.tc)} · ${E(r.tr||'')} · ${TERMS[(r.ks[ks[0][0]].term||1)-1][1]}</div></div>
 <div class="card"><div class="sc"><table class="gt"><tr><th>#</th><th>الطالب</th>${ks.map(k=>`<th>${k[1]}<br><small>من ${r.ks[k[0]].max}</small></th>`).join('')}<th>المعدل %</th></tr>
 ${ids.map((id,i)=>{const ps=[];const cells=ks.map(k=>{const x=r.ks[k[0]],v=(x.m||{})[id];const p=pct(v,x.max);if(p!=null)ps.push(p);return `<td class="${band(p)}">${v==null?'—':E(v)}</td>`}).join('');const a=ps.length?Math.round(10*ps.reduce((p,q)=>p+q,0)/ps.length)/10:null;return `<tr><td>${i+1}</td><td class="nm">${E(nm[id])}</td>${cells}<td class="${band(a)}">${a==null?'—':a+'%'}</td></tr>`}).join('')}</table></div></div></main>`}
function csv(){const L=sheets().filter(x=>x.term===VF.term);const rows=[['المادة','المعلم','الصف','الشعبة','المسار','التقويم','الدرجة العظمى','الطالب','الدرجة','النسبة %']];
 L.forEach(x=>Object.keys(x.m||{}).forEach(id=>{const v=x.m[id];rows.push([x.sub,x.tc,x.gr,x.s,x.tr,KN(x.k),x.max,(x.nm||{})[id]||id,v,pct(v,x.max)==null?'':pct(v,x.max)])}));
 const t='﻿'+rows.map(r=>r.map(c=>'"'+String(c==null?'':c).replace(/"/g,'""')+'"').join(',')).join('\r\n');
 saveFile(fclean('مدرستي - كشف الدرجات - '+TERMS[VF.term-1][1]+' - '+fstamp())+'.csv',t,'text/csv')}
/* ===== الاستلام ===== */
async function pull(){if(!viewer()||!window.MSCLOUD||!MSCLOUD.on())return 0;await loadAll();let n=0;const L=await MSCLOUD.listGrd();L.forEach(x=>{if(!x||!x.id)return;const c=ALL[x.id];if(!c||(x.u||0)>(c.u||0)){ALL[x.id]=x;if(!x.del)n++}});if(n)await saveAll();return n}
async function importPkg(o){await loadAll();let n=0;(o.sheets||[]).forEach(x=>{const c=ALL[x.id];if(!c||(x.u||0)>(c.u||0)){ALL[x.id]=x;n++}});await saveAll();return n}
async function resend(){if(!window.MSCLOUD||!MSCLOUD.on())return;let ch=0;for(const x of MINE.filter(y=>!y.sent)){try{const y={...x};delete y.sent;await MSCLOUD.putGrd(y);x.sent=1;ch=1}catch(e){break}}if(ch)await saveMine()}
/* ===== اللوحة ===== */
function draw(){if(!PNL)return;const y=PNL.scrollTop;PNL.innerHTML=MODE==='t'?tHome():MODE==='f'?tForm():MODE==='d'&&VD?vDetail(VD):vHome();PNL.scrollTop=MODE==='f'?y:0;if(window.I18N&&I18N.apply)try{I18N.apply(PNL)}catch(e){}}
async function open(mode){if(PNL)PNL.remove();PNL=document.createElement('div');PNL.className='cxp';PNL.dir='rtl';document.body.appendChild(PNL);document.documentElement.style.overflow='hidden';
 PNL.innerHTML=head('📊 الدرجات')+'<main><div class="card mu">جارٍ التحميل…</div></main>';
 await loadStu();await loadMine();await loadAll();MODE=mode||(viewer()?'v':'t');if(MODE==='t')resend();if(MODE==='v'){pull().then(n=>{if(n){toast&&toast('📊 وصلت درجات جديدة ('+n+')');draw()}}).catch(()=>{})}draw();
 PNL.addEventListener('click',async e=>{const b=e.target.closest('button,tr[data-vrow]');if(!b)return;const d=b.dataset;
  if(d.gx!=null){if(MODE==='f'){if(confirm('الخروج دون حفظ؟')){MODE='t';draw()}return}if(MODE==='d'){MODE='v';draw();return}return close()}
  if(d.gname!=null){const v=prompt('اسمك كما تريد أن يظهر للإدارة:',myName());if(v!=null){localStorage.setItem('ms_myname',JSON.stringify(v.trim()));draw()}return}
  if(d.gnew!=null){ST={term:curTerm(),m:{},k:'',max:''};MODE='f';draw();return}
  if(d.gopen){const x=MINE.find(y=>y.id===d.gopen);if(x){ST={...x,m:{...x.m}};MODE='f';draw()}return}
  if(d.gfile!=null)return tFile();
  if(d.gterm){readForm();ST.term=+d.gterm;draw();return}
  if(d.gk){readForm();ST.k=d.gk;const k=KD.find(x=>x[0]===d.gk);if(!ST.max)ST.max=k[2];draw();return}
  if(d.gab){readForm();ST.m[d.gab]=ST.m[d.gab]==='غ'?'':'غ';if(ST.m[d.gab]==='')delete ST.m[d.gab];draw();return}
  if(d.gpaste!=null)return pasteCol();if(d.gxls!=null)return fromXls();if(d.gsave!=null)return tSave();
  if(d.gdel!=null){if(!confirm('حذف هذا الكشف؟ يُحذف من لوحة الإدارة أيضاً.'))return;const x=MINE.find(y=>y.id===ST.id);if(x){x.del=1;x.u=Date.now();x.sent=0;await saveMine();await resend()}ST={};MODE='t';draw();return}
  if(d.vterm){VF.term=+d.vterm;draw();return}if(d.vcsv!=null)return csv();
  if(d.vsync!=null){const n=await pull().catch(er=>{alert(er.message);return 0});toast&&toast(n?'📊 وصلت '+n+' كشوف جديدة':'✅ لا جديد');draw();return}
  if(d.vback!=null){MODE='v';draw();return}
  if(d.vrow!=null){const rows=PNL._rows||[];VD=rows[+d.vrow];if(VD){MODE='d';draw()}return}});
 PNL.addEventListener('input',e=>{const t=e.target;if(!t.dataset||!t.dataset.gm)return;const ins=[...PNL.querySelectorAll('[data-gm]')];let n=0,sm=0;ins.forEach(i=>{const v=i.value.trim().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(',','.');if(!i.disabled&&v!==''&&!isNaN(+v)){n++;sm+=+v}});const c=PNL.querySelector('#g_cnt'),a=PNL.querySelector('#g_av');if(c)c.textContent=ins.length+' طالب · مُدخل '+n;if(a)a.textContent='المتوسط '+(n?Math.round(10*sm/n)/10:'—');const mx=+(PNL.querySelector('#g_max')||{}).value||ST.max,v=+t.value.replace(',','.'),td=t.parentElement;if(td){td.className=t.value.trim()===''||isNaN(v)?'':band(mx?Math.round(100*v/mx):null);if(mx&&v>mx)td.className='gD'}});
 PNL.addEventListener('change',e=>{const t=e.target;if(t.dataset.vf){VF[t.dataset.vf]=t.value;draw()}else if(t.id==='g_cls'){readForm();draw()}else if(t.id==='g_sub'){const o=PNL.querySelector('#g_subo');if(o)o.style.display=t.value==='__o'?'':'none'}})}
function close(){if(PNL){PNL.remove();PNL=null}document.documentElement.style.overflow='';if(typeof render==='function')render()}
window.GRD={open,close,pull,importPkg};
})();
