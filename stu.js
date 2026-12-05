/* stu.js — قوائم الطلاب: عرض للجميع، وإضافة/حذف/نقل للمدير والمرشد فقط — محلي على الجهاز */
(function(){
'use strict';
const isEN=()=>!!(window.I18N&&I18N.lang==='en');
const T=(a,e)=>isEN()?e:a;
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const canEdit=()=>typeof canStu==='function'?canStu():false;
const GORD=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'];
const gOrd=g=>{const m=String(g).match(/\d+/);if(m)return +m[0];const i=GORD.findIndex(x=>String(g).includes(x));return i<0?99:i+1};
const secSort=(a,b)=>String(a).localeCompare(String(b),'ar',{numeric:true});
let PNL=null,REC=null,F={g:'',s:'',q:''},SEL=new Set(),busy=false;
async function load(){try{REC=(typeof idbGet==='function'?await idbGet('adv'):null)||{}}catch(e){REC={}}REC.students=REC.students||[]}
async function save(){REC.at=REC.at||new Date().toLocaleString('en-GB');await idbSet('adv',REC);if(window.ADV)ADV.d=null}
const grades=()=>[...new Set(REC.students.map(x=>x.gr).filter(Boolean))].sort((a,b)=>gOrd(a)-gOrd(b));
const secsOf=g=>[...new Set(REC.students.filter(x=>!g||x.gr===g).map(x=>x.s).filter(x=>x!==''&&x!=null))].sort(secSort);
const shown=()=>{const q=F.q.trim();return REC.students.filter(x=>(!F.g||x.gr===F.g)&&(!F.s||String(x.s)===String(F.s))&&(!q||(x.n+' '+(x.e||'')+' '+(x.id||'')).includes(q))).sort((a,b)=>gOrd(a.gr)-gOrd(b.gr)||secSort(a.s,b.s)||String(a.n).localeCompare(String(b.n),'ar'))};
const css=document.createElement('style');css.textContent=`
.stx .tb{width:100%;border-collapse:separate;border-spacing:0 5px;font-size:14.5px}.stx .tb td{background:var(--c2);padding:9px 8px}.stx .tb td:first-child{border-radius:0 12px 12px 0;width:34px;text-align:center;color:var(--mu);font-weight:700}.stx .tb td:last-child{border-radius:12px 0 0 12px}[dir=ltr] .stx .tb td:first-child{border-radius:12px 0 0 12px}[dir=ltr] .stx .tb td:last-child{border-radius:0 12px 12px 0}
.stx .tb small{display:block;color:var(--mu);font-size:12px;direction:ltr;text-align:inherit}.stx .tb input{width:22px;height:22px;margin:0;accent-color:#2563eb}
.stx .cs{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.stx .cs button{border:1px solid var(--bd);background:var(--c2);color:var(--tx);border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}.stx .cs button.on{background:linear-gradient(160deg,#60a5fa,#2563eb);color:#fff;border-color:transparent}
.stx .ed{display:grid;grid-template-columns:1fr 1fr;gap:8px}.stx .ed .btn{margin:0}.stx .ro{background:rgba(14,165,233,.1);border-radius:12px;padding:8px 10px;font-size:13.5px}
.stx .ia{display:flex;gap:6px}.stx .ia button{border:0;border-radius:10px;padding:6px 8px;font:inherit;cursor:pointer;background:rgba(127,127,127,.15)}
`;document.head.appendChild(css);
function html(){const ed=canEdit(),L=shown(),G=grades(),S=secsOf(F.g),n=REC.students.length;
 const head=`<div class="cxh"><button class="btn g" data-sx>${T('→ رجوع','← Back')}</button><b>👥 ${T('قوائم الطلاب','Student lists')}</b><button class="btn g" data-sx>✕</button></div>`;
 if(!n)return head+`<main class="stx"><div class="card" style="text-align:center"><div style="font-size:42px">👥</div><b>${T('لا توجد قوائم طلاب على هذا الجهاز بعد','No student lists on this device yet')}</b><p class="mu">${ed?T('استورد ملف «بيانات الطلاب» من قسم المرشد، أو أضف الطلاب يدوياً بالأسفل.','Import the student data file from the Counselor section, or add students manually below.'):T('تصلك القوائم من الإدارة: افتح «الأقسام» ثم «📥 استلام محتوى من المدير» واختر الملف الذي أرسلته الإدارة.','Lists come from the administration: open Sections, then “📥 Receive content from the principal” and choose the file they sent.')}</p></div>${ed?addForm():''}</main>`;
 return head+`<main class="stx">
 <div class="card">${ed?'':`<div class="ro">👁️ ${T('للعرض فقط — الإضافة والحذف والنقل للمدير والمرشد.','View only — adding, deleting and moving are for the principal and counselor.')}</div>`}
  <div class="row" style="margin-top:6px"><select data-sf="g"><option value="">${T('كل الصفوف','All grades')} (${n})</option>${G.map(g=>`<option ${g===F.g?'selected':''} value="${E(g)}">${E(g)} (${REC.students.filter(x=>x.gr===g).length})</option>`).join('')}</select>
  <select data-sf="s"><option value="">${T('كل الشعب','All sections')}</option>${S.map(x=>`<option ${String(x)===String(F.s)?'selected':''} value="${E(x)}">${T('شعبة ','Section ')}${E(x)} (${REC.students.filter(y=>(!F.g||y.gr===F.g)&&String(y.s)===String(x)).length})</option>`).join('')}</select></div>
  <input data-sq placeholder="🔎 ${T('ابحث بالاسم أو الرقم…','Search by name or number…')}" value="${E(F.q)}">
  <div class="row"><span class="mu" style="flex:1">${T('المعروض: ','Shown: ')}<b>${L.length}</b> ${T('طالب','students')}</span><button class="btn g" data-sdoc style="width:auto;padding:6px 12px">📄 Word</button><button class="btn g" data-stxt style="width:auto;padding:6px 12px">📤 ${T('نص','Text')}</button></div></div>
 ${ed?`<div class="card"><div class="ed"><button class="btn" data-sadd>➕ ${T('إضافة طالب','Add student')}</button><button class="btn g" data-sall>☑️ ${T('تحديد المعروض','Select shown')}</button><button class="btn g" data-smv ${SEL.size?'':'disabled'}>🔀 ${T('نقل المحددين','Move selected')} (${SEL.size})</button><button class="btn r" data-sdel ${SEL.size?'':'disabled'}>🗑️ ${T('حذف المحددين','Delete selected')} (${SEL.size})</button></div><div id="stadd"></div></div>`:''}
 <div class="card"><table class="tb">${L.slice(0,600).map((x,i)=>`<tr>${ed?`<td><input type="checkbox" data-sck="${E(x.id)}" ${SEL.has(x.id)?'checked':''}></td>`:`<td>${i+1}</td>`}<td><b>${E(x.n)}</b>${x.e?`<small>${E(x.e)}</small>`:''}</td><td style="white-space:nowrap">${E(x.gr)}<br><span class="tag">${T('شعبة ','Sec ')}${E(x.s)}</span></td>${ed?`<td><div class="ia"><button data-s1mv="${E(x.id)}" title="${T('نقل','Move')}">🔀</button><button data-s1del="${E(x.id)}" title="${T('حذف','Delete')}">🗑️</button></div></td>`:''}</tr>`).join('')||`<tr><td colspan="4" class="mu">${T('لا نتائج','No results')}</td></tr>`}</table>${L.length>600?`<div class="mu">${T('يُعرض أول 600 — استخدم التصفية.','First 600 shown — use the filters.')}</div>`:''}</div></main>`}
function gradeSel(id,val){const G=grades();return `<select id="${id}">${G.map(g=>`<option ${g===val?'selected':''}>${E(g)}</option>`).join('')}<option value="__n">✏️ ${T('صف آخر…','Other grade…')}</option></select><input id="${id}n" placeholder="${T('اكتب الصف، مثال: الصف التاسع','Type the grade, e.g. Grade 9')}" style="display:none">`}
function addForm(){return `<div class="card"><h3 style="margin:0 0 6px">➕ ${T('إضافة طالب','Add a student')}</h3><input id="san" placeholder="${T('اسم الطالب بالعربية','Student name (Arabic)')}"><input id="sae" placeholder="${T('الاسم بالإنجليزية (اختياري)','Name in English (optional)')}" style="direction:ltr">
 <div class="row">${gradeSel('sag',F.g||'')}<input id="sas" placeholder="${T('الشعبة','Section')}" value="${E(F.s)}" inputmode="numeric" style="max-width:110px"></div>
 <div class="row"><select id="sagd"><option value="ذكر">${T('ذكر','Male')}</option><option value="أنثى">${T('أنثى','Female')}</option></select><button class="btn" data-sadd2>💾 ${T('حفظ الطالب','Save student')}</button></div></div>`}
const gv=(m,id)=>{const s=m.querySelector('#'+id);return s.value==='__n'?(m.querySelector('#'+id+'n').value||'').trim():s.value};
function wireGrade(m,id){const s=m.querySelector('#'+id);if(s)s.onchange=()=>{m.querySelector('#'+id+'n').style.display=s.value==='__n'?'block':'none'}}
function draw(){if(!PNL)return;const y=PNL.scrollTop;PNL.innerHTML=html();PNL.scrollTop=y;wireGrade(PNL,'sag')}
function moveDlg(ids){const list=REC.students.filter(x=>ids.includes(x.id));if(!list.length)return;const g0=list[0].gr;
 const m=typeof modal==='function'?modal(`<h2>🔀 ${T('نقل','Move')} ${list.length>1?list.length+T(' طلاب',' students'):E(list[0].n)}</h2><div class="mu">${T('من: ','From: ')}${E(g0)} / ${E(list[0].s)}</div><span class="mu">${T('إلى الصف','To grade')}</span>${gradeSel('mvg',g0)}<span class="mu">${T('إلى الشعبة','To section')}</span><input id="mvs" inputmode="numeric" placeholder="${T('رقم الشعبة','Section number')}"><button class="btn" id="mvok">✅ ${T('تنفيذ النقل','Move now')}</button>`):null;if(!m)return;
 m.style.zIndex='60';wireGrade(m,'mvg');m.querySelector('#mvok').onclick=async()=>{const g=gv(m,'mvg'),s=(m.querySelector('#mvs').value||'').trim();if(!g||!s){alert(T('اختر الصف واكتب الشعبة','Choose the grade and type the section'));return}
  list.forEach(x=>{x.gr=g;x.s=/^\d+$/.test(s)?s:s});await save();SEL.clear();m.remove();draw();alert(T('✅ تم نقل ','✅ Moved ')+list.length+T(' إلى ',' to ')+g+' / '+s)}}
async function del(ids){const list=REC.students.filter(x=>ids.includes(x.id));if(!list.length)return;
 if(!confirm(T('حذف ','Delete ')+(list.length>1?list.length+T(' طلاب',' students'):'«'+list[0].n+'»')+T(' من القوائم؟ لا يمكن التراجع.','? This cannot be undone.')))return;
 REC.students=REC.students.filter(x=>!ids.includes(x.id));ids.forEach(i=>SEL.delete(i));await save();draw()}
function txt(){const L=shown();let o=T('قائمة الطلاب','Student list')+(F.g?' – '+F.g:'')+(F.s?' / '+F.s:'')+'\n';L.forEach((x,i)=>o+=(i+1)+'. '+x.n+(F.s?'':' ('+x.gr+' / '+x.s+')')+'\n');return o}
function share(){const t=txt();if(navigator.share)navigator.share({text:t}).catch(()=>{});else{try{navigator.clipboard.writeText(t);alert(T('نُسخ النص','Copied'))}catch(e){prompt('',t)}}}
const X=s=>String(s==null?'':s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
async function word(){if(!window.CERT||!CERT._zip){alert('…');return}const L=shown();if(!L.length)return;const en=new TextEncoder(),sc=REC.school||{};
 const title=T('قائمة طلاب ','Students of ')+(F.g||T('كل الصفوف','all grades'))+(F.s?T(' – الشعبة ',' – Section ')+F.s:'');
 const P=(t,o)=>{o=o||{};return `<w:p><w:pPr><w:bidi/><w:jc w:val="${o.al||'center'}"/><w:spacing w:after="${o.af==null?80:o.af}"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Tajawal" w:hAnsi="Tajawal" w:cs="Tajawal"/>${o.b?'<w:b/><w:bCs/>':''}<w:sz w:val="${o.sz||24}"/><w:szCs w:val="${o.sz||24}"/>${o.c?`<w:color w:val="${o.c}"/>`:''}<w:rtl/></w:rPr><w:t xml:space="preserve">${X(t)}</w:t></w:r></w:p>`};
 const cell=(t,w,h)=>`<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${h?'<w:shd w:val="clear" w:color="auto" w:fill="1E3A8A"/>':''}<w:vAlign w:val="center"/></w:tcPr>${P(t,{sz:22,b:h,c:h?'FFFFFF':null,af:0})}</w:tc>`;
 const cols=F.s?[[700,'م'],[5200,'اسم الطالب'],[3100,'Name']]:[[700,'م'],[4300,'اسم الطالب'],[2400,'الصف'],[1600,'الشعبة']];
 const rows=L.map((x,i)=>`<w:tr><w:trPr><w:cantSplit/></w:trPr>${(F.s?[i+1,x.n,x.e||'']:[i+1,x.n,x.gr,x.s]).map((v,j)=>cell(String(v),cols[j][0])).join('')}</w:tr>`).join('');
 const tbl=`<w:tbl><w:tblPr><w:bidiVisual/><w:tblW w:w="${cols.reduce((a,c)=>a+c[0],0)}" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>${['top','left','bottom','right','insideH','insideV'].map(b=>`<w:${b} w:val="single" w:sz="6" w:color="94A3B8"/>`).join('')}</w:tblBorders><w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tr><w:trPr><w:tblHeader/></w:trPr>${cols.map(c=>cell(c[1],c[0],1)).join('')}</w:tr>${rows}</w:tbl>`;
 const body=P('وزارة التربية والتعليم',{b:1,sz:26})+(sc.n?P((/^مدرسة/.test(sc.n)?'':'مدرسة ')+sc.n,{b:1,sz:24}):'')+P(title,{b:1,sz:32,c:'1E3A8A',af:60})+P(T('عدد الطلاب: ','Students: ')+L.length+'   ·   '+new Date().toLocaleDateString('en-GB'),{sz:20,c:'64748B',af:160})+tbl;
 const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="900" w:right="900" w:bottom="900" w:left="900" w:header="400" w:footer="400" w:gutter="0"/><w:bidi/></w:sectPr></w:body></w:document>`;
 const fs=[{name:'[Content_Types].xml',data:en.encode('<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')},{name:'_rels/.rels',data:en.encode('<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')},{name:'word/document.xml',data:en.encode(doc)}];
 const name=title.replace(/[\\/:*?"<>|#&]/g,' ').replace(/\s+/g,' ').trim()+'.docx';
 await CERT._deliver(new File([CERT._zip(fs,'application/vnd.openxmlformats-officedocument.wordprocessingml.document')],name,{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}))}
async function open(){if(PNL)PNL.remove();PNL=document.createElement('div');PNL.className='cxp';PNL.dir=isEN()?'ltr':'rtl';document.body.appendChild(PNL);document.documentElement.style.overflow='hidden';
 PNL.innerHTML=`<div class="cxh"><b>👥 ${T('قوائم الطلاب','Student lists')}</b></div><main><div class="card mu">${T('جارٍ التحميل…','Loading…')}</div></main>`;
 await load();SEL.clear();draw();
 PNL.addEventListener('click',async e=>{const b=e.target.closest('button,input[type=checkbox]');if(!b)return;const d=b.dataset;
  if(d.sx!=null)return close();
  if(d.sdoc!=null)return word();if(d.stxt!=null)return share();
  if(!canEdit())return;
  if(d.sck){if(b.checked)SEL.add(d.sck);else SEL.delete(d.sck);const y=PNL.scrollTop;draw();PNL.scrollTop=y}
  else if(d.sall!=null){const L=shown();const all=L.every(x=>SEL.has(x.id));L.forEach(x=>all?SEL.delete(x.id):SEL.add(x.id));draw()}
  else if(d.smv!=null)moveDlg([...SEL]);else if(d.sdel!=null)del([...SEL]);
  else if(d.s1mv)moveDlg([d.s1mv]);else if(d.s1del)del([d.s1del]);
  else if(d.sadd!=null){const box=PNL.querySelector('#stadd');box.innerHTML=box.innerHTML?'':addForm();wireGrade(PNL,'sag');const n=PNL.querySelector('#san');if(n)n.focus()}
  else if(d.sadd2!=null){if(busy)return;const n=(PNL.querySelector('#san').value||'').trim(),g=gv(PNL,'sag'),s=(PNL.querySelector('#sas').value||'').trim();if(!n||!g||!s){alert(T('اكتب الاسم واختر الصف والشعبة','Type the name and choose grade and section'));return}
   busy=true;REC.students.push({id:'m'+Date.now().toString(36),n,e:(PNL.querySelector('#sae').value||'').trim(),g:PNL.querySelector('#sagd').value,gr:g,s,manual:1});await save();busy=false;F.g=g;F.s=s;draw();alert(T('✅ أُضيف ','✅ Added ')+n)}});
 PNL.addEventListener('change',e=>{const t=e.target;if(t.dataset.sf){F[t.dataset.sf]=t.value;if(t.dataset.sf==='g')F.s='';draw()}});
 PNL.addEventListener('input',e=>{const t=e.target;if(t.dataset.sq!=null){F.q=t.value;clearTimeout(t._t);t._t=setTimeout(()=>{const p=t.selectionStart;draw();const n=PNL.querySelector('[data-sq]');if(n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}},300)}})}
function close(){if(PNL){PNL.remove();PNL=null}document.documentElement.style.overflow='';if(typeof render==='function')render()}
window.STU={open,close};
})();
