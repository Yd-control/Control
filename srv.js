/* srv.js — قسم الخدمات المدرسية: ملف المبنى المدرسي (12 وحدة) — بيانات محلية على الجهاز فقط */
(function(){
const K=window.ADVK;if(!K)return;const T3=K.T3,E=K.E,iso=K.iso,fmt=K.fmt,dl=K.dl;
const KEY='srv',uid=()=>Math.random().toString(36).slice(2,9);
const S=window.SRV={u:LS('ms_srvu',''),t:LS('ms_srvt',''),r:'',d:null,loading:false,rm:'',tm:'1',open:{}};
const D0=()=>({decs:[],tasks:{},bld:{},rooms:[],act:{},tech:{},regs:{},drills:[],gates:null,plans:[],tg:{}});
async function load(){if(S.d||S.loading)return;S.loading=true;try{S.d=Object.assign(D0(),await idbGet(KEY)||{})}catch(e){S.d=D0()}S.loading=false;if(typeof secOpen!=='undefined'&&secOpen==='services')rr()}
async function save(){try{await idbSet(KEY,S.d)}catch(e){alert('تعذر الحفظ على الجهاز')}}
function rr(){const y=scrollY;render();scrollTo(0,y)}
const css=document.createElement('style');css.textContent=`
.srv .un{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0}
.srv .un button{position:relative;border:0;border-radius:18px;padding:14px 8px 12px;font:inherit;font-weight:800;font-size:14.5px;color:#fff;box-shadow:0 6px 0 rgba(0,0,0,.3),inset 0 2px 0 rgba(255,255,255,.35);cursor:pointer;line-height:1.35;transform:perspective(600px) rotateX(5deg)}
.srv .un button:active{transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.3)}.srv .un button span{display:block;font-size:28px;margin-bottom:2px}.srv .un button i{position:absolute;top:6px;left:8px;font-style:normal;font-size:11px;opacity:.85}.srv .un button b{position:absolute;top:6px;right:8px;background:rgba(0,0,0,.28);border-radius:99px;padding:1px 8px;font-size:11px}
.srv .u0{background:linear-gradient(160deg,#2fd5c0,#0b8f80)}.srv .u1{background:linear-gradient(160deg,#a58bff,#6240d8)}.srv .u2{background:linear-gradient(160deg,#ffb84d,#d77a0c)}.srv .u3{background:linear-gradient(160deg,#ff7a6b,#c0392b)}.srv .u4{background:linear-gradient(160deg,#5aa9ff,#1f63c9)}.srv .u5{background:linear-gradient(160deg,#5ee08a,#1f9b4a)}
.srv .st{display:inline-block;padding:2px 9px;border-radius:99px;font-size:12px;font-weight:800;color:#fff;white-space:nowrap}.srv .s-g{background:#1f9b4a}.srv .s-y{background:#d77a0c}.srv .s-r{background:#c0392b}.srv .s-n{background:#6b7694}.srv .s-b{background:#1f63c9}
.srv .rb{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}.srv .rb button{flex:1 1 44%;border:0;border-radius:12px;padding:9px 6px;font:inherit;font-weight:700;font-size:13px;color:var(--tx);background:var(--c1);box-shadow:0 3px 0 rgba(0,0,0,.25);cursor:pointer}.srv .rb button.on{color:#fff}.srv .rb button.on.g{background:#1f9b4a}.srv .rb button.on.y{background:#d77a0c}.srv .rb button.on.r{background:#c0392b}.srv .rb button.on.n{background:#6b7694}
.srv .fld{margin:6px 0}.srv .fld label{display:block;font-size:12.5px;color:var(--mu);margin-bottom:2px}.srv .fld input,.srv .fld select,.srv .fld textarea{width:100%;box-sizing:border-box;margin:0}
.srv .pbar{height:12px;border-radius:99px;background:rgba(0,0,0,.15);overflow:hidden;box-shadow:inset 0 2px 3px rgba(0,0,0,.25)}.srv .pbar i{display:block;height:100%;background:linear-gradient(90deg,#2fd5c0,#1f9b4a)}
.srv .plan img{width:100%;border-radius:12px;box-shadow:0 4px 10px rgba(0,0,0,.25)}
`;document.head.appendChild(css);
/* ---------- أدوات النماذج ---------- */
const roomOpts=()=>(S.d.rooms||[]).map(r=>[r.id,r.n]);
function fld(c,v){const k=c.k,id='data-f="'+k+'"',val=v==null?'':v;let h;
 if(c.t==='s')h=`<select ${id}>${(c.o||[]).map(o=>`<option ${String(val)===String(o)?'selected':''}>${E(o)}</option>`).join('')}</select>`;
 else if(c.t==='r')h=`<select ${id}><option value="">—</option>${roomOpts().map(o=>`<option value="${o[0]}" ${val===o[0]?'selected':''}>${E(o[1])}</option>`).join('')}</select>`;
 else if(c.t==='x')h=`<textarea ${id} rows="3">${E(val)}</textarea>`;
 else h=`<input ${id} type="${c.t==='d'?'date':c.t==='n'?'number':c.t==='tm'?'time':'text'}" ${c.t==='n'?'inputmode="decimal"':''} value="${E(val)}">`;
 return `<div class="fld"><label>${c.l}</label>${h}</div>`}
const rd=(m,cols)=>{const o={};cols.forEach(c=>{const e=m.querySelector('[data-f="'+c.k+'"]');o[c.k]=e?e.value.trim():''});return o};
const modal2=h=>{const m=modal('<div class="adv srv">'+h+'</div>');return m};
/* ---------- المستندات: معاينة + Word حقيقي (.docx بالشعار) + PDF بالطباعة ---------- */
let EMB=null;async function emb(){if(EMB)return EMB;try{const b=await (await fetch('emblem.png')).blob();EMB=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)})}catch(e){EMB=''}return EMB}
const CT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc=u=>{let c=-1;for(let i=0;i<u.length;i++)c=CT[(c^u[i])&255]^(c>>>8);return(c^-1)>>>0};
function zipStore(fs){const en=new TextEncoder(),ch=[],cd=[];let off=0;const u16=v=>[v&255,v>>8&255],u32=v=>[v&255,v>>8&255,v>>16&255,v>>24&255];
 for(const f of fs){const nm=en.encode(f.name),c=crc(f.data),h=[0x50,0x4b,3,4,20,0,0,8,0,0,0,0,0,0,...u32(c),...u32(f.data.length),...u32(f.data.length),...u16(nm.length),0,0];
  ch.push(new Uint8Array(h),nm,f.data);cd.push([0x50,0x4b,1,2,20,0,20,0,0,8,0,0,0,0,0,0,...u32(c),...u32(f.data.length),...u32(f.data.length),...u16(nm.length),0,0,0,0,0,0,0,0,0,0,0,0,...u32(off)],nm);off+=h.length+nm.length+f.data.length}
 let cs=0;const cdp=[];cd.forEach(x=>{const u=x instanceof Uint8Array?x:new Uint8Array(x);cdp.push(u);cs+=u.length});
 const end=new Uint8Array([0x50,0x4b,5,6,0,0,0,0,...u16(fs.length),...u16(fs.length),...u32(cs),...u32(off),0,0]);return new Blob([...ch,...cdp,end],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}
const X=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function runs(n,b,out){n.childNodes.forEach(c=>{if(c.nodeType===3){const t=c.textContent.replace(/\s+/g,' ');if(t.trim()||t===' ')out.push(`<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>${b?'<w:b/><w:bCs/>':''}<w:sz w:val="24"/><w:szCs w:val="24"/><w:rtl/></w:rPr><w:t xml:space="preserve">${X(t)}</w:t></w:r>`)}
 else if(c.nodeType===1){const tg=c.tagName;if(tg==='BR')out.push('<w:r><w:br/></w:r>');else if(tg==='IMG')return;else runs(c,b||tg==='B'||tg==='STRONG',out)}})}
const para=(n,o)=>{o=o||{};const r=[];runs(n,o.b,r);const cen=o.c||/text-align:\s*center/.test(n.getAttribute&&n.getAttribute('style')||'');return `<w:p><w:pPr><w:bidi/><w:spacing w:after="${o.sp||100}"/>${cen?'<w:jc w:val="center"/>':''}</w:pPr>${r.join('')}</w:p>`};
function tbl(t){const rows=[...t.rows],nc=Math.max(...rows.map(r=>[...r.cells].reduce((a,c)=>a+(c.colSpan||1),0))),wt=Array.from({length:nc},(_,i)=>{let m=4;rows.forEach(r=>{let ci=0;[...r.cells].forEach(c=>{if((c.colSpan||1)===1&&ci===i)m=Math.max(m,Math.min(40,c.textContent.trim().length));ci+=c.colSpan||1})});return m}),ts=wt.reduce((a,b)=>a+b,0),W=wt.map(x=>Math.floor(9800*x/ts));
 const bd=['top','left','bottom','right','insideH','insideV'].map(s=>`<w:${s} w:val="single" w:sz="4" w:space="0" w:color="444444"/>`).join('');
 return `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:bidiVisual/><w:tblBorders>${bd}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${W.map(x=>`<w:gridCol w="${x}"/>`.replace('w=','w:w=')).join('')}</w:tblGrid>${rows.map(r=>`<w:tr><w:trPr><w:cantSplit/></w:trPr>${(()=>{let cix=0;return [...r.cells].map(c=>{const sp=c.colSpan||1,cw=W.slice(cix,cix+sp).reduce((a,b)=>a+b,0),th=c.tagName==='TH',ps=[];const parts=[];let cur=[];c.childNodes.forEach(k=>{cur.push(k)});const tmp=document.createElement('div');tmp.innerHTML=c.innerHTML;const blocks=[...tmp.children].some(k=>/^(P|DIV)$/.test(k.tagName))?[...tmp.children]:[tmp];blocks.forEach(k=>ps.push(para(k,{b:th,sp:40})));const out=`<w:tc><w:tcPr><w:tcW w:w="${cw}" w:type="dxa"/>${sp>1?`<w:gridSpan w:val="${sp}"/>`:''}${th?'<w:shd w:val="clear" w:color="auto" w:fill="E8EDF5"/>':''}</w:tcPr>${ps.join('')}</w:tc>`;cix+=sp;return out}).join('')})()}</w:tr>`).join('')}</w:tbl><w:p/>`}
function body(root){const o=[];root.childNodes.forEach(n=>{if(n.nodeType!==1)return;const tg=n.tagName,cl=n.className||'';if(/noprint/.test(cl)||tg==='STYLE')return;
 if(tg==='TABLE')o.push(tbl(n));else if(/^H[1-4]$/.test(tg))o.push(para(n,{b:1,c:1,sp:160}));else if(tg==='OL'||tg==='UL')[...n.children].forEach((li,i)=>{const p=document.createElement('p');p.textContent=(tg==='OL'?(i+1)+'. ':'• ')+li.textContent;o.push(para(p))});
 else if(tg==='IMG')return;else if(cl.indexOf('emb')>=0)return;else o.push(para(n))});return o.join('')}
async function mkDocx(root,name,hdr){const e=await emb(),rels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'+(e?'<Relationship Id="rIdE" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/emblem.png"/>':'')+'</Relationships>';
 const img=e?`<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="540000" cy="698000"/><wp:docPr id="1" name="emblem"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name="emblem.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdE"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="540000" cy="698000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`:'';
 const h=hdr?`<w:p><w:pPr><w:bidi/><w:jc w:val="center"/><w:spacing w:after="160"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:rtl/></w:rPr><w:t xml:space="preserve">${X(hdr)}</w:t></w:r></w:p>`:'';
 const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>${img}${h}${body(root)}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000" w:header="500" w:footer="500" w:gutter="0"/><w:bidi/></w:sectPr></w:body></w:document>`;
 const en=new TextEncoder(),fs=[{name:'[Content_Types].xml',data:en.encode('<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>')},
 {name:'_rels/.rels',data:en.encode('<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')},
 {name:'word/document.xml',data:en.encode(doc)},{name:'word/_rels/document.xml.rels',data:en.encode(rels)},
 {name:'word/styles.xml',data:en.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:bidi="ar-AE"/></w:rPr></w:rPrDefault></w:docDefaults></w:styles>')}];
 if(e){const bin=atob(e.split(',')[1]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);fs.push({name:'word/media/emblem.png',data:u})}
 dl(name+'.docx',zipStore(fs))}
async function schoolHdr(){let s={};try{s=(await idbGet('adv')||{}).school||{}}catch(e){}const b=(S.d&&S.d.bld)||{};const n=s.n||b.name||'';return [s.em?'إمارة: '+s.em:'',s.zone?'نطاق: '+s.zone:'',n?'مدرسة: '+n:''].filter(Boolean).join('   |   ')}
async function docOut(title,html,name){const e=await emb(),hd=await schoolHdr();
 const m=modal(`<style>.fdoc{font-family:Tahoma,Arial,sans-serif;font-size:15px;line-height:1.9;color:#111}.fdoc h2{font-family:Tahoma,Arial,sans-serif;text-align:center;font-size:19px;margin:6px 0 10px;border-bottom:3px double #333;padding-bottom:6px;color:#111!important}.fdoc table{width:100%;border-collapse:collapse;margin:8px 0}.fdoc td,.fdoc th{border:1px solid #444;padding:6px 8px;vertical-align:top;color:#111}.fdoc th{background:#e8edf5}.fdoc .emb{text-align:center}.fdoc .emb img{height:64px}.fdoc .hd{text-align:center;font-size:13px;margin-bottom:6px}@page{size:A4;margin:14mm}@media print{body.advpr .bx:not(.pbx){display:none!important}body.advpr>*:not(.bx){display:none!important}body.advpr .bx{position:static!important;background:#fff!important;padding:0!important;overflow:visible!important}body.advpr .bx>div>.btn{display:none!important}body.advpr,body.advpr .bx,body.advpr .bx>div{background:#fff!important}body.advpr .bx>div{box-shadow:none!important;max-width:none!important;padding:0!important}.noprint{display:none!important}.fdoc{border:0!important;padding:0!important}.fdoc tr{break-inside:avoid}}</style>
 <div class="noprint mu">✏️ النص قابل للتعديل قبل الطباعة أو الحفظ.</div><div id="sdoc" class="fdoc" contenteditable="true" dir="rtl" style="background:#fff;border:1px solid #bbb;border-radius:10px;padding:12px;margin:8px 0">${e?`<div class="emb"><img src="${e}"></div>`:''}${hd?`<div class="hd">${E(hd)}</div>`:''}${html}</div><div class="row noprint"><button class="btn" id="sdp">🖨️ طباعة / حفظ PDF</button><button class="btn g" id="sdw">📝 ملف Word</button></div><div class="row noprint"><button class="btn g" id="sds">📤 مشاركة نص</button></div>`);
 m.classList.add('pbx');m.querySelector('#sdp').onclick=()=>{document.body.classList.add('advpr');setTimeout(()=>{try{window.print()}catch(e){}setTimeout(()=>document.body.classList.remove('advpr'),500)},100)};
 m.querySelector('#sdw').onclick=()=>{const r=m.querySelector('#sdoc').cloneNode(true);r.querySelectorAll('.emb,.hd').forEach(x=>x.remove());mkDocx(r,name,hd)};
 m.querySelector('#sds').onclick=()=>shareTxt(m.querySelector('#sdoc').innerText)}
window.MSDOC={docx:mkDocx,hdr:schoolHdr,emb:emb};
const csv=(cols,rows)=>'﻿'+[cols.map(c=>'"'+c.l+'"').join(',')].concat(rows.map(r=>cols.map(c=>'"'+String(r[c.k]==null?'':r[c.k]).replace(/"/g,'""')+'"').join(','))).join('\n');
const STC={'مفتوح':'s-r','قيد الإصلاح':'s-y','تم الإصلاح':'s-g','لم تبدأ':'s-n','جارٍ التنفيذ':'s-b','مكتملة':'s-g','تحتاج متابعة':'s-y','جاهز':'s-g','جاهز مع ملاحظات':'s-y','غير جاهز':'s-r','لم يُفحص':'s-n','متوفر ويعمل':'s-g','متوفر مع ملاحظات':'s-y','غير متوفر':'s-r','فعال':'s-g','جيد':'s-b','تحتاج إلى تحسين':'s-y','تم التنفيذ':'s-g','مسودة':'s-n','بانتظار الاعتماد':'s-y','معتمد':'s-g','أُلغي/استُبدل':'s-r','أُرسل':'s-b','بانتظار الرد':'s-y','تم الرد':'s-g','معتمدة':'s-g','قيد الطلب':'s-y','لم تُراجع':'s-n','تمت المراجعة':'s-g'};
const pill=t=>t?`<span class="st ${STC[t]||'s-n'}">${E(t)}</span>`:'—';
/* ---------- تعريفات ---------- */
const UN=[['01','👷','فريق المبنى المدرسي'],['02','🏫','بيانات المبنى والجاهزية'],['03','💻','البنية الرقمية'],['04','🚨','الإخلاء والطوارئ'],['05','🛠️','الصيانة والمرافق'],['06','🧼','النظافة والزراعة والآفات'],['07','🪑','الأثاث والأصول والحبر'],['08','🤝','الاجتماعات الدورية'],['09','🔍','الجولات والزيارات'],['10','📇','المراسلات ودليل الجهات'],['11','🚪','المداخل والمخارج'],['12','📊','التقارير والأرشيف']];
const RT=['فصل دراسي','مختبر','قاعة','مرافق صحية','مقصف','عيادة','ساحة','غرفة معلمين','أخرى'];
const CR={'فصل دراسي':['النظافة','الإضاءة والتكييف','الأثاث','السبورة / الشاشة','السلامة (مخرج وطفاية)'],'مختبر':['النظافة','التهوية والتكييف','أدوات السلامة','تجهيزات المختبر','شاشة / عارض'],'قاعة':['النظافة','الإضاءة والصوت','التكييف','المقاعد','مخارج الطوارئ'],'مرافق صحية':['النظافة','الماء والتصريف','الأبواب والأقفال','المستلزمات'],'مقصف':['النظافة','التبريد والحفظ','الاشتراطات الصحية','الأرضيات'],'عيادة':['النظافة','الأدوية وحقيبة الإسعاف','السرير والتجهيز','التكييف'],'ساحة':['النظافة','الظل والأرضيات','التسوير','الإضاءة'],'غرفة معلمين':['النظافة','الإضاءة والتكييف','الأثاث','السلامة'],'أخرى':['النظافة','الإضاءة والتكييف','الأثاث','السلامة']};
const FAC=['المختبرات','قاعات الأنشطة','غرف الحاسوب','المسرح','قاعة الاجتماعات','غرف أصحاب الهمم','غرفة المصادر','الصالة الرياضية','الفنون البصرية','الفنون السمعية'];
const TASKS=['نظافة المبنى المدرسي','الصيانة الدورية','تجهيز الفصول','المقصف المدرسي','ضوابط المختبرات وغرفة المصادر','التجميل والتشجير','الساحات والملاعب','معايير الأمن والسلامة','مرافق الطلبة','احتياجات أصحاب الهمم','احتياجات الموظفين','التدريب على الإخلاء'];
const TST=['لم تبدأ','جارٍ التنفيذ','مكتملة','تحتاج متابعة'];
const RDY=['جاهز','جاهز مع ملاحظات','غير جاهز','لم يُفحص'];
const CS=['فصل دراسي','مختبر','قاعة'];
const EV=['جاهزية المخارج والمسارات ونقاط التجمع','إلمام فريق الطوارئ بمهامه','وضوح جرس الإنذار وسرعة الاستجابة','ارتداء اللباس المميز لفرق السلامة','خروج منظم دون تدافع','الدعم اللوجستي في نقاط التجمع','الإخلاء خلال أقل من 5 دقائق','دقة الحصر ومطابقة الأعداد','جاهزية فريق الإسعاف وحقيبته','استخدام معدات الإطفاء','إخلاء أصحاب الهمم (0 / 3 / 5)','تأمين البوابات الخارجية','حضور 95% فأكثر من الطلبة','الجدية وواقعية التمرين','تطبيق الإخلاء والاحتماء وفق الخطة'];
const SCN=['حريق / انفجار','زلزال','فيضان / عواصف','مواد خطرة','انقطاع الكهرباء / الماء','حالة صحية طارئة / وباء','تهديد أمني','أخرى'];
const TEAMS=[['🛎️','فريق الاستقبال','استقبال الجهات الرسمية، تأمين البوابات، منع دخول الزوار'],['🏃','فريق الإخلاء','إخراج الطلبة بنظام من الفصول إلى نقاط التجمع والتأكد من خلو المبنى'],['🧯','فريق الإطفاء','التعامل مع بدايات الحريق بالمعدات المناسبة بأمان'],['⛑️','فريق الإسعاف','تقديم الإسعاف الأولي وتجهيز حقيبة الإسعاف ومتابعة الحالات']];
const TG=[['cls','الفصول'],['ext','المخارج'],['fe','الطفايات'],['aid','حقائب الإسعاف'],['hos','خراطيم الإطفاء'],['asm','نقاط التجمع']];
const REG={
 mnt:{t:'طلبات الصيانة',i:'🛠️',c:[{k:'no',l:'رقم الطلب'},{k:'rm',l:'الموقع',t:'r'},{k:'ds',l:'وصف العطل',t:'x'},{k:'dt',l:'تاريخ الطلب',t:'d'},{k:'st',l:'الحالة',t:'s',o:['مفتوح','قيد الإصلاح','تم الإصلاح']},{k:'fx',l:'تاريخ الإصلاح',t:'d'},{k:'nt',l:'ملاحظات',t:'x'}],sh:['rm','ds','dt','st']},
 tank:{t:'صيانة خزانات المياه',i:'💧',c:[{k:'dt',l:'التاريخ',t:'d'},{k:'nx',l:'الموعد القادم',t:'d'},{k:'co',l:'الجهة المنفذة'},{k:'st',l:'الحالة',t:'s',o:['تم التنفيذ','بانتظار الرد','مفتوح']},{k:'nt',l:'ملاحظات',t:'x'}],sh:['dt','co','nx','st']},
 lift:{t:'صيانة المصاعد',i:'🛗',c:[{k:'dt',l:'التاريخ',t:'d'},{k:'nx',l:'الموعد القادم',t:'d'},{k:'co',l:'الجهة المنفذة'},{k:'st',l:'الحالة',t:'s',o:['تم التنفيذ','بانتظار الرد','مفتوح']},{k:'nt',l:'ملاحظات',t:'x'}],sh:['dt','co','nx','st']},
 fire:{t:'زيارات معدات الإطفاء',i:'🧯',c:[{k:'dt',l:'التاريخ',t:'d'},{k:'nx',l:'الموعد القادم',t:'d'},{k:'co',l:'الجهة المنفذة'},{k:'st',l:'الحالة',t:'s',o:['تم التنفيذ','بانتظار الرد','مفتوح']},{k:'nt',l:'ملاحظات',t:'x'}],sh:['dt','co','nx','st']},
 steril:{t:'سجل التعقيم',i:'🧴',c:[{k:'dt',l:'التاريخ',t:'d'},{k:'co',l:'الجهة'},{k:'ar',l:'المناطق'},{k:'st',l:'الحالة',t:'s',o:['تم التنفيذ','بانتظار الرد','مفتوح']},{k:'nt',l:'ملاحظات',t:'x'}],sh:['dt','co','ar','st']},
 clean:{t:'النظافة (شركة / نموذج / مراجعة)',i:'🧹',c:[{k:'dt',l:'التاريخ',t:'d'},{k:'co',l:'شركة النظافة'},{k:'fm',l:'النموذج'},{k:'st',l:'المراجعة',t:'s',o:['لم تُراجع','تمت المراجعة']},{k:'nt',l:'ملاحظات',t:'x'}],sh:['dt','co','fm','st']},
 agri:{t:'الزراعة والتشجير',i:'🌱',c:[{k:'dt',l:'التاريخ',t:'d'},{k:'ar',l:'الموقع'},{k:'wk',l:'العمل المنفذ'},{k:'st',l:'الحالة',t:'s',o:['تم التنفيذ','بانتظار الرد','مفتوح']},{k:'nt',l:'ملاحظات',t:'x'}],sh:['dt','ar','wk','st']},
 pest:{t:'مكافحة الآفات',i:'🐜',c:[{k:'dt',l:'التاريخ',t:'d'},{k:'nx',l:'الموعد القادم',t:'d'},{k:'co',l:'الجهة'},{k:'st',l:'الحالة',t:'s',o:['تم التنفيذ','بانتظار الرد','مفتوح']},{k:'nt',l:'ملاحظات',t:'x'}],sh:['dt','co','nx','st']},
 furn:{t:'الأثاث والأصول',i:'🪑',c:[{k:'nm',l:'الصنف'},{k:'rm',l:'الموقع',t:'r'},{k:'q',l:'العدد',t:'n'},{k:'st',l:'الحالة',t:'s',o:['جيد','يحتاج صيانة','تالف']},{k:'nt',l:'ملاحظات',t:'x'}],sh:['nm','rm','q','st']},
 drop:{t:'الإسقاط والتالف',i:'🗑️',c:[{k:'nm',l:'الصنف'},{k:'q',l:'العدد',t:'n'},{k:'dt',l:'التاريخ',t:'d'},{k:'st',l:'الحالة',t:'s',o:['قيد الطلب','معتمدة','بانتظار الرد']},{k:'nt',l:'ملاحظات',t:'x'}],sh:['nm','q','dt','st']},
 ink:{t:'الحبر والطابعات',i:'🖨️',c:[{k:'pr',l:'الطابعة / الموقع'},{k:'ty',l:'نوع الحبر'},{k:'q',l:'الكمية',t:'n'},{k:'dt',l:'التاريخ',t:'d'},{k:'nt',l:'ملاحظات',t:'x'}],sh:['pr','ty','q','dt']},
 meet:{t:'الاجتماعات الدورية',i:'🤝',c:[{k:'pa',l:'الفئة',t:'s',o:['حارس الأمن','سائقو الحافلات ومشرفوها','عاملو النظافة','مسؤولو السلامة','الممرض','مشرفو المقصف','أخرى']},{k:'dt',l:'التاريخ',t:'d'},{k:'tm',l:'الوقت',t:'tm'},{k:'pl',l:'المكان'},{k:'pr',l:'مقدّم الاجتماع'},{k:'mn',l:'المحضر والتوصيات',t:'x'}],sh:['pa','dt','pl']},
 tour:{t:'الجولات والزيارات',i:'🔍',c:[{k:'gl',l:'الهدف'},{k:'dt',l:'التاريخ',t:'d'},{k:'tm',l:'الوقت',t:'tm'},{k:'ar',l:'منطقة الملاحظة'},{k:'st',l:'المستوى',t:'s',o:['فعال','جيد','تحتاج إلى تحسين','تم التنفيذ']},{k:'ac',l:'الإجراء المتخذ',t:'x'}],sh:['dt','ar','st']},
 dir:{t:'دليل الجهات والمزودين',i:'📇',c:[{k:'co',l:'الجهة / الشركة'},{k:'sv',l:'الخدمة'},{k:'em',l:'البريد'},{k:'ph',l:'الهاتف'}],sh:['co','sv','ph']},
 corr:{t:'المراسلات',i:'✉️',c:[{k:'dt',l:'التاريخ',t:'d'},{k:'to',l:'الجهة'},{k:'sb',l:'الموضوع'},{k:'st',l:'الحالة',t:'s',o:['أُرسل','بانتظار الرد','تم الرد']},{k:'nt',l:'ملاحظات',t:'x'}],sh:['dt','to','sb','st']},
 gates:{t:'خطة الدخول والخروج',i:'🚪',c:[{k:'ct',l:'الفئة',t:'s',o:['سيارات الموظفين','حافلات الطلبة','طلبة السيارات الخاصة','أولياء الأمور والزوار']},{k:'gt',l:'البوابة / المدخل'},{k:'tm',l:'الوقت'},{k:'rt',l:'المسار والتعليمات',t:'x'}],sh:['ct','gt','tm']},
 dev:{t:'الأجهزة (موديل / رقم تسلسلي)',i:'🔢',c:[{k:'ty',l:'نوع الجهاز',t:'s',o:['سبورة ذكية','داتاشو قديم','داتاشو جديد','صندوق شحن (الوزارة)','صندوق شحن (ألف)','حاسوب','طابعة','أخرى']},{k:'rm',l:'الموقع',t:'r'},{k:'md',l:'الموديل'},{k:'sn',l:'الرقم التسلسلي'},{k:'st',l:'الحالة',t:'s',o:['متوفر ويعمل','متوفر مع ملاحظات','غير متوفر']},{k:'nt',l:'ملاحظات',t:'x'}],sh:['ty','rm','md','sn']},
 tech:{t:'أعداد البنية الرقمية بالمواقع',i:'💻',c:[{k:'rm',l:'الموقع',t:'r'},{k:'sb',l:'سبورة ذكية',t:'n'},{k:'od',l:'داتاشو قديم',t:'n'},{k:'nw',l:'داتاشو جديد',t:'n'},{k:'mb',l:'صندوق شحن (الوزارة)',t:'n'},{k:'ab',l:'صندوق شحن (ألف)',t:'n'},{k:'st',l:'الحالة',t:'s',o:['متوفر ويعمل','متوفر مع ملاحظات','غير متوفر']},{k:'nt',l:'ملاحظات',t:'x'}],sh:['rm','sb','nw','st']}
};
const UR={'03':['tech','dev'],'05':['mnt','tank','lift','fire'],'06':['steril','clean','agri','pest'],'07':['furn','drop','ink'],'08':['meet'],'09':['tour'],'10':['dir','corr'],'11':['gates']};
const rg=k=>(S.d.regs[k]=S.d.regs[k]||[]);
const rn=id=>{const r=S.d.rooms.find(x=>x.id===id);return r?r.n:'—'};
const cell=(c,v)=>c.t==='r'?E(rn(v)):c.t==='d'?E(fmt(v)||'—'):c.t==='s'?pill(v):E(String(v==null||v===''?'—':v).slice(0,40));
const tot=(k,f)=>rg(k).reduce((a,x)=>a+(+x[f]||0),0);
/* الجاهزية */
function rdy(r){const L=CR[r.type]||CR['أخرى'],v=L.map((_,i)=>(r.chk||{})[i]||'');if(v.includes('r'))return'غير جاهز';if(v.includes('y'))return'جاهز مع ملاحظات';if(v.length&&v.every(x=>x==='g'))return'جاهز';return'لم يُفحص'}
/* ---------- المركز ---------- */
function hub(){const d=S.d,rc=d.rooms.length,tk=TASKS.map((_,i)=>d.tasks[i]||{}),dn=tk.filter(x=>x.st==='مكتملة').length;
 const bd=['01',d.decs.length+' قرار'],cnt={'01':d.decs.length+' قرار','02':rc+' موقع','03':rg('tech').length+' موقع','04':d.drills.length+' تمرين','05':rg('mnt').filter(x=>x.st!=='تم الإصلاح').length+' مفتوح','06':rg('steril').length+rg('clean').length+' سجل','07':rg('furn').length+' صنف','08':rg('meet').length+' اجتماع','09':rg('tour').length+' جولة','10':rg('dir').length+' جهة','11':rg('gates').length+' بند','12':''};
 const ready=d.rooms.filter(r=>rdy(r)==='جاهز').length;
 return `<div class="kp"><div class="k1"><b>${rc}</b><span>موقعًا مسجّلًا</span></div><div class="k2"><b>${ready}</b><span>جاهز</span></div><div class="k3"><b>${dn}/12</b><span>مهام مكتملة</span></div><div class="k4"><b>${rg('mnt').filter(x=>x.st!=='تم الإصلاح').length}</b><span>أعطال مفتوحة</span></div></div>
 <div class="nt">🏫 <b>ملف المبنى المدرسي</b> — اختر وحدة. كل البيانات تُحفظ على جهازك فقط.</div><div class="un">${UN.map((u,i)=>`<button class="u${i%6}" data-sv="u:${u[0]}"><i>${u[0]}</i>${cnt[u[0]]?`<b>${cnt[u[0]]}</b>`:''}<span>${u[1]}</span>${u[2]}</button>`).join('')}</div>`}
/* ---------- سجل عام ---------- */
function regView(k){const R=REG[k],rows=rg(k),q=(S.q||'').trim();const f=q?rows.filter(x=>JSON.stringify(x).includes(q)||R.c.some(c=>c.t==='r'&&rn(x[c.k]).includes(q))):rows,cs=R.c.filter(c=>R.sh.includes(c.k));
 return `<h3>${R.i} ${R.t}</h3><div class="rb"><button class="on g" data-sv="ra:${k}">➕ إضافة</button><button data-sv="rc:${k}">📤 CSV</button></div><input class="sq" data-svq placeholder="🔎 بحث…" value="${E(S.q||'')}">
 ${f.length?T3('c'+(cs.length%6+1),cs.map(c=>c.l).concat(['']),f.map(x=>cs.map(c=>cell(c,x[c.k])).concat([`<button class="sp" data-sv="re:${k}:${x.id}">✏️</button>`]))):'<div class="nt">لا توجد سجلات بعد — اضغط ➕ إضافة.</div>'}
 <div class="mu">${f.length} من ${rows.length}</div>`}
function regModal(k,id){const R=REG[k],x=id?rg(k).find(y=>y.id===id):{},ed=!!id;
 const m=modal2(`<h3>${R.i} ${ed?'تعديل':'إضافة'} — ${R.t}</h3>${R.c.map(c=>fld(c,x[c.k])).join('')}<div class="rb"><button class="on g" id="sv_ok">💾 حفظ</button>${ed?'<button class="on r" id="sv_del">🗑️ حذف</button>':''}</div>`);
 m.querySelector('#sv_ok').onclick=async()=>{const o=rd(m,R.c);if(ed)Object.assign(x,o);else rg(k).push(Object.assign({id:uid()},o));await save();m.remove();rr()};
 const dl2=m.querySelector('#sv_del');if(dl2)dl2.onclick=async()=>{if(confirm('حذف هذا السجل؟')){S.d.regs[k]=rg(k).filter(y=>y.id!==id);await save();m.remove();rr()}}}
function techTot(){return `<div class="kp"><div class="k1"><b>${tot('tech','sb')}</b><span>سبورة ذكية</span></div><div class="k2"><b>${tot('tech','od')}</b><span>داتاشو قديم</span></div><div class="k3"><b>${tot('tech','nw')}</b><span>داتاشو جديد</span></div><div class="k4"><b>${tot('tech','mb')}</b><span>شحن الوزارة</span></div><div class="k5"><b>${tot('tech','ab')}</b><span>شحن ألف</span></div></div><div class="mu">الإجمالي يُحسب تلقائيًا. الموديلات والأرقام التسلسلية في تبويب «الأجهزة».</div>`}
/* ---------- 01 الفريق ---------- */
function u01(){const d=S.d;
 const decs=d.decs.length?T3('c2',['القرار','الإصدار','الحالة',''],d.decs.map(x=>[`<b>${E(x.name)}</b><br><span class="mu">رقم ${E(x.no||'—')} · ${E(fmt(x.date))}</span>`,'v'+(x.ver||1),pill(x.st),`<button class="sp" data-sv="de:${x.id}">📄</button>`])):'<div class="nt">لا قرارات بعد. اضغط ➕ لإنشاء قرار تشكيل الفريق.</div>';
 const ts=TASKS.map((n,i)=>{const t=d.tasks[i]||{};return [`<b>${i+1}. ${n}</b>${t.who?`<br><span class="mu">👤 ${E(t.who)}</span>`:''}`,pill(t.st||'لم تبدأ'),E(fmt(t.due)||'—'),`<button class="sp" data-sv="te:${i}">✏️</button>`]});
 const late=TASKS.filter((_,i)=>{const t=d.tasks[i]||{};return t.due&&t.st!=='مكتملة'&&t.due<iso()}).length;
 return `<h3>📜 قرارات التشكيل</h3><div class="rb"><button class="on g" data-sv="dn">➕ قرار جديد</button></div>${decs}<div class="nt">🔒 القرار المعتمد لا يُعدَّل ولا يُحذف؛ يُنشأ منه إصدار جديد يحلّ محله بعد اعتماده. زر التطبيق ليس توقيعًا رسميًا.</div>
 <h3>✅ مهام الفريق (12)</h3>${late?`<div class="nt">⚠️ ${late} مهمة متأخرة عن موعدها</div>`:''}${T3('c4',['المهمة','الحالة','الموعد',''],ts)}`}
function decModal(id){const x=id?S.d.decs.find(y=>y.id===id):null,lock=x&&x.st==='معتمد';
 const yr=(()=>{const n=new Date(),y=n.getFullYear();return n.getMonth()>=7?y+'–'+(y+1):(y-1)+'–'+y})();
 const v=x||{no:'',date:iso(),year:yr,name:'فريق المبنى المدرسي',head:'',members:'',st:'مسودة',ver:1};
 const m=modal2(`<h3>📜 قرار تشكيل الفريق ${x?'— إصدار '+(v.ver||1):''}</h3>${lock?'<div class="nt">🔒 قرار معتمد: للقراءة فقط. أنشئ إصدارًا جديدًا للتعديل.</div>':''}
 ${[{k:'no',l:'رقم القرار'},{k:'date',l:'التاريخ',t:'d'},{k:'year',l:'العام الدراسي'},{k:'name',l:'اسم الفريق'},{k:'head',l:'مدير المدرسة'},{k:'members',l:'الأعضاء — سطر لكل عضو: الاسم | الرقم الوظيفي | المسمى | المهمة',t:'x'},{k:'st',l:'الحالة',t:'s',o:['مسودة','بانتظار الاعتماد','معتمد']}].map(c=>fld(c,v[c.k])).join('')}
 <div class="rb">${lock?'<button class="on g" id="dv">🆕 إصدار جديد</button>':'<button class="on g" id="dok">💾 حفظ</button>'}<button id="dpr">📄 عرض / طباعة</button>${x&&!lock&&x.st==='مسودة'?'<button class="on r" id="ddl">🗑️ حذف</button>':''}</div>`);
 if(lock)m.querySelectorAll('input,select,textarea').forEach(e=>e.disabled=true);
 const cur=()=>Object.assign({},v,rd(m,[{k:'no'},{k:'date'},{k:'year'},{k:'name'},{k:'head'},{k:'members'},{k:'st'}]));
 const ok=m.querySelector('#dok');if(ok)ok.onclick=async()=>{const o=cur();if(x){const was=x.st;Object.assign(x,o);if(o.st==='معتمد'&&was!=='معتمد'&&x.prev){const p=S.d.decs.find(y=>y.id===x.prev);if(p)p.st='أُلغي/استُبدل'}}else S.d.decs.push(Object.assign({id:uid()},o));await save();m.remove();rr()};
 const nv=m.querySelector('#dv');if(nv)nv.onclick=async()=>{S.d.decs.push(Object.assign({},x,{id:uid(),st:'مسودة',ver:(x.ver||1)+1,prev:x.id}));await save();m.remove();rr()};
 const dd=m.querySelector('#ddl');if(dd)dd.onclick=async()=>{if(confirm('حذف المسودة؟')){S.d.decs=S.d.decs.filter(y=>y.id!==x.id);await save();m.remove();rr()}};
 m.querySelector('#dpr').onclick=()=>{const o=cur(),rows=o.members.split('\n').filter(l=>l.trim()).map((l,i)=>{const p=l.split('|').map(s=>s.trim());return `<tr><td>${i+1}</td><td>${E(p[0]||'')}</td><td>${E(p[1]||'')}</td><td>${E(p[2]||'')}</td><td>${E(p[3]||'')}</td></tr>`}).join('');
  docOut('قرار',`<h2>قرار رقم (${E(o.no)}) بتاريخ ${E(fmt(o.date))}</h2><p style="text-align:center">(التكليفات الإدارية الداخلية للعام الدراسي ${E(o.year)})</p><p style="text-align:center"><b>قرار تشكيل ${E(o.name)}</b></p><p>بناءً على المصلحة العامة وسير العملية التعليمية:</p><p><b>المادة الأولى:</b> قررت إدارة المدرسة تشكيل ${E(o.name)} بعضوية كل من:</p><table><tr><th>م</th><th>الاسم</th><th>الرقم الوظيفي</th><th>المسمى الوظيفي</th><th>المهمة</th></tr>${rows}</table><p style="text-align:center">يُعتمد،،</p><p style="text-align:center"><b>مدير المدرسة${o.head?': '+E(o.head):''}</b></p>${o.st==='معتمد'?'':'<p class="noprint" style="color:#b00">⚠️ '+E(o.st)+' — لم يُعتمد بعد.</p>'}`,'قرار_تشكيل_'+o.name.replace(/\s+/g,'_'))}}
function taskModal(i){const t=S.d.tasks[i]||{};const m=modal2(`<h3>✅ ${i+1}. ${TASKS[i]}</h3>${[{k:'who',l:'المسؤول'},{k:'st',l:'الحالة',t:'s',o:TST},{k:'due',l:'الموعد',t:'d'},{k:'nt',l:'ملاحظات',t:'x'}].map(c=>fld(c,t[c.k])).join('')}<div class="rb"><button class="on g" id="tok">💾 حفظ</button></div>`);
 m.querySelector('#tok').onclick=async()=>{S.d.tasks[i]=Object.assign(rd(m,[{k:'who'},{k:'st'},{k:'due'},{k:'nt'}]),{upd:iso()});await save();m.remove();rr()}}
/* ---------- 02 المبنى ---------- */
const BF=[{k:'name',l:'اسم المبنى'},{k:'code',l:'رقم المبنى (البلدية)'},{k:'dtype',l:'نوع التصميم'},{k:'bdate',l:'تاريخ الإنشاء'},{k:'emir',l:'المنطقة التعليمية'},{k:'clus',l:'النطاق'},{k:'cls',l:'عدد الغرف الصفية',t:'n'},{k:'cap',l:'السعة',t:'n'},{k:'addr',l:'العنوان',t:'x'},{k:'lat',l:'خط العرض'},{k:'lng',l:'خط الطول'},{k:'floors',l:'عدد الأدوار',t:'n'},{k:'src',l:'مصدر البيانات'},{k:'srcd',l:'تاريخ التحقق',t:'d'}];
function u02(){const d=S.d,b=d.bld,rs=d.rooms,q=(S.q||'').trim();
 const f=rs.filter(r=>(!q||(r.n+r.type+r.id+(r.wing||'')).includes(q))&&(!S.rf||rdy(r)===S.rf));
 const st=cnt=>RDY.map(s=>rs.filter(r=>rdy(r)===s).length);const sc=st();
 return `<h3>🏢 بطاقة المبنى</h3>${b.name||b.code?T3('c1',['البيان','القيمة'],BF.filter(c=>b[c.k]).map(c=>[c.l,E(c.t==='d'?fmt(b[c.k]):b[c.k])])):'<div class="nt">لم تُدخل بيانات المبنى. أدخلها أو استورد ملف معلومات المدرسة (يُقرأ على جهازك فقط).</div>'}
 <div class="rb"><button class="on g" data-sv="be">✏️ تعديل البطاقة</button><button data-sv="bi">📥 استيراد من ملف Word</button></div><input type="file" id="svbi" accept=".docx" hidden>
 <div class="mu">⚠️ تحقّق من الأرقام مع الحصر الفعلي للمبنى؛ لا تُفترض أرقام.</div>
 <h3>🗺️ المخططات</h3>${(d.plans||[]).map(p=>`<div class="rb"><button data-sv="po:${p.id}">📄 ${E(p.n)}</button><button class="on r" style="flex:0 0 20%" data-sv="pd:${p.id}">🗑️</button></div>`).join('')||'<div class="nt">أرفق مخطط الدور الأرضي والأول (صورة أو PDF) — يبقى على جهازك.</div>'}
 <div class="rb"><button class="on g" data-sv="pa">➕ إرفاق مخطط</button></div><input type="file" id="svpf" accept="image/*,application/pdf" hidden>
 <h3>📍 سجل المواقع والمرافق</h3><div class="kp"><div class="k2"><b>${sc[0]}</b><span>جاهز</span></div><div class="k4"><b>${sc[1]}</b><span>مع ملاحظات</span></div><div class="k3"><b>${sc[2]}</b><span>غير جاهز</span></div><div class="k6"><b>${sc[3]}</b><span>لم يُفحص</span></div></div>
 <div class="rb"><button class="on g" data-sv="ra:room">➕ موقع جديد</button>${['','جاهز','غير جاهز'].map(s=>`<button class="${S.rf===s?'on n':''}" data-sv="rf:${s}">${s||'الكل'}</button>`).join('')}</div><input class="sq" data-svq placeholder="🔎 بحث بالاسم أو الرقم أو النوع…" value="${E(S.q||'')}">
 ${f.length?T3('c5',['الرقم','الموقع','النوع','الجاهزية',''],f.map(r=>[E(r.id),`<b>${E(r.n)}</b>`+(r.floor?`<br><span class="mu">${E(r.floor)}${r.wing?' · '+E(r.wing):''}</span>`:''),E(r.type),pill(rdy(r)),`<button class="sp" data-sv="re:room:${r.id}">✏️</button>`])):'<div class="nt">لا مواقع مسجلة. السجل المركزي هو المرجع الوحيد لكل الوحدات (بلا تكرار إدخال).</div>'}
 <h3>📈 نسب تفعيل المرافق</h3>${T3('c3',['المرفق','الفصل 1 %','الفصل 2 %','الفصل 3 %'],FAC.map(n=>{const a=d.act[n]||{};return [n].concat([1,2,3].map(t=>`<input type="number" inputmode="numeric" min="0" max="100" style="width:64px" data-act="${n}|${t}" value="${a[t]==null?'':a[t]}">`))}))}`}
function roomModal(id){const x=id?S.d.rooms.find(r=>r.id===id):null,v=x||{type:'فصل دراسي'},ck=Object.assign({},v.chk||{});
 const cols=[{k:'n',l:'اسم الموقع'},{k:'type',l:'النوع',t:'s',o:RT},{k:'floor',l:'الدور'},{k:'wing',l:'الجناح'},{k:'use',l:'الاستخدام'},{k:'cap',l:'السعة',t:'n'},{k:'eq',l:'التجهيزات',t:'x'},{k:'nt',l:'ملاحظات',t:'x'}];
 const m=modal2(`<h3>📍 ${x?'تعديل':'موقع جديد'} ${x?'('+E(x.id)+')':''}</h3>${cols.map(c=>fld(c,v[c.k])).join('')}<h4>✔️ فحص الجاهزية</h4><div id="crit"></div><div id="rdy"></div><div class="rb"><button class="on g" id="rok">💾 حفظ</button>${x?'<button class="on r" id="rdl">🗑️ حذف</button>':''}</div>`);
 const draw=()=>{const ty=m.querySelector('[data-f="type"]').value,L=CR[ty]||CR['أخرى'];m.querySelector('#crit').innerHTML=L.map((n,i)=>`<div>${n}</div><div class="rb" data-i="${i}">${[['g','✅ جاهز'],['y','⚠️ ملاحظات'],['r','❌ غير جاهز'],['n','⏳']].map(b=>`<button class="${b[0]} ${(ck[i]||'n')===b[0]?'on':''}" data-v="${b[0]}">${b[1]}</button>`).join('')}</div>`).join('');
  m.querySelector('#rdy').innerHTML='الحالة المشتقة (تكتمل بفحص كل البنود): '+pill(rdy({type:ty,chk:ck}))};
 draw();m.querySelector('[data-f="type"]').onchange=draw;
 m.querySelector('#crit').onclick=e=>{const b=e.target.closest('button[data-v]');if(!b)return;const i=b.parentNode.dataset.i;if(b.dataset.v==='n')delete ck[i];else ck[i]=b.dataset.v;draw()};
 m.querySelector('#rok').onclick=async()=>{const o=rd(m,cols);if(!o.n){alert('اكتب اسم الموقع');return}o.chk=ck;if(x)Object.assign(x,o);else{const mx=S.d.rooms.reduce((a,r)=>Math.max(a,parseInt(String(r.id).replace(/\D/g,''))||0),0),id2='R-'+String(mx+1).padStart(3,'0');S.d.rooms.push(Object.assign({id:id2},o))}await save();m.remove();rr()};
 const dd=m.querySelector('#rdl');if(dd)dd.onclick=async()=>{if(confirm('حذف الموقع؟ ستبقى السجلات المرتبطة به بلا موقع.')){S.d.rooms=S.d.rooms.filter(r=>r.id!==id);await save();m.remove();rr()}}}
function bldModal(){const b=S.d.bld;const m=modal2(`<h3>🏢 بطاقة المبنى</h3>${BF.map(c=>fld(c,b[c.k])).join('')}<div class="rb"><button class="on g" id="bok">💾 حفظ</button></div>`);m.querySelector('#bok').onclick=async()=>{S.d.bld=rd(m,BF);await save();m.remove();rr()}}
async function bldImport(f){try{const x=await zipRead(await f.arrayBuffer(),n=>n==='word/document.xml'),dx=new DOMParser().parseFromString(x,'text/xml'),mp={};
 for(const tr of dx.getElementsByTagNameNS('*','tr')){const c=[...tr.getElementsByTagNameNS('*','tc')].map(t=>[...t.getElementsByTagNameNS('*','t')].map(n=>n.textContent).join('').trim());if(c.length>=2)mp[c[0].replace(/[:\s]+$/,'').toLowerCase()]=c[1]}
 const g=k=>mp[k]||'';const b=S.d.bld;
 const set=(k,v)=>{if(v)b[k]=v};set('name',g('building name'));set('code',g('building number'));set('dtype',g('building design type'));
 const bd=g('establishing date').split('/');if(bd.length===3)set('bdate',bd[2]+'-'+bd[1]+'-'+bd[0]);
 set('emir',g('education emirate'));set('clus',g('cluster'));set('cls',g('classroom'));set('cap',g('physical/school capacity'));set('lat',g('latitude'));set('lng',g('longitude'));set('addr',g('addresses'));
 b.src='ملف معلومات المدرسة والمرافق (مستورد)';b.srcd=iso();await save();rr();alert('تم استيراد بيانات المبنى فقط (دون أسماء أو أرقام اتصال). راجعها.')}catch(e){alert('تعذّر قراءة الملف')}}
/* ---------- 04 الإخلاء ---------- */
function u04(){const d=S.d,tg=d.tg;
 return `<h3>🧮 أعداد المنشأة</h3><div class="kp">${TG.map((g,i)=>`<div class="k${i+1}"><b>${tg[g[0]]||'—'}</b><span>${g[1]}</span></div>`).join('')}</div><div class="rb"><button data-sv="tg">✏️ تعديل الأعداد</button></div>
 <h3>👥 فرق الطوارئ</h3>${T3('c3',['الفريق','المهام','الأعضاء'],TEAMS.map((t,i)=>[t[0]+' '+t[1],t[2],`<textarea data-tm="${i}" rows="2" style="width:100%" placeholder="الأسماء">${E((d.tg.teams||{})[i]||'')}</textarea>`]))}
 <h3>☎️ أرقام الطوارئ</h3>${T3('c4',['الجهة','الرقم'],[['🚓 الشرطة','999'],['🚒 الدفاع المدني','997'],['🚑 الإسعاف','991'],['🏛️ الوزارة','80037322']])}
 <h3>🚨 السيناريوهات</h3><div class="rb">${SCN.map(s=>`<button data-sv="sc:${s}">${s}</button>`).join('')}</div>
 <h3>📝 سجل تمارين الإخلاء</h3><div class="rb"><button class="on g" data-sv="ra:drill">➕ تمرين جديد</button></div>
 ${d.drills.length?T3('c3',['التاريخ','السيناريو','الزمن','الحضور','النتيجة',''],d.drills.map(x=>{const r=drTot(x);return [E(fmt(x.dt)),E(x.sc||'—'),E(x.dur||'—')+' د',r.att==null?'—':r.att+'%',`<b>${r.pct}%</b>`,`<button class="sp" data-sv="re:drill:${x.id}">✏️</button>`]})):'<div class="nt">لم يُسجَّل تمرين بعد. الزمن المستهدف: أقل من 5 دقائق.</div>'}`}
function drTot(x){const s=x.sc2||[],t=EV.reduce((a,_,i)=>a+(+s[i]||0),0),att=+x.tot>0?Math.round(+x.att/+x.tot*1000)/10:null;return{t,pct:Math.round(t/75*100),att}}
function drillModal(id){const x=id?S.d.drills.find(y=>y.id===id):null,v=x||{dt:iso(),dur:'',sc:SCN[0]},sc=(v.sc2||[]).slice();
 const cols=[{k:'dt',l:'التاريخ',t:'d'},{k:'st',l:'وقت البدء',t:'tm'},{k:'dur',l:'الزمن المستغرق (دقيقة)',t:'n'},{k:'tot',l:'إجمالي الطلبة',t:'n'},{k:'att',l:'الحاضرون أثناء التمرين',t:'n'},{k:'sc',l:'السيناريو',t:'s',o:SCN},{k:'asm',l:'نقاط التجمع',t:'n'},{k:'sp',l:'الأخصائي'},{k:'ob',l:'ملاحظات عامة',t:'x'}];
 const m=modal2(`<h3>📝 ${x?'تعديل':'تمرين'} إخلاء</h3>${cols.map(c=>fld(c,v[c.k])).join('')}<div id="att" class="nt"></div><h4>🎯 المعايير (0–5)</h4><div id="evl"></div><div id="evt" class="kp"></div><div class="rb"><button class="on g" id="dok2">💾 حفظ</button><button id="dpr2">📄 عرض / طباعة</button>${x?'<button class="on r" id="ddl2">🗑️ حذف</button>':''}</div>`);
 const vals=i=>i===10?[0,3,5]:[0,1,2,3,4,5];
 const cur=()=>{const o=rd(m,cols);o.sc2=sc;return o};
 const upd=()=>{const o=cur(),r=drTot(o);m.querySelector('#att').innerHTML=r.att==null?'نسبة الحضور = الحاضرون ÷ الإجمالي × 100':`نسبة الحضور: <b>${r.att}%</b> ${r.att>=95?'✅ ≥95%':'⚠️ أقل من 95%'}`;m.querySelector('#evt').innerHTML=`<div class="k1"><b>${r.t}/75</b><span>المجموع</span></div><div class="k2"><b>${r.pct}%</b><span>النسبة</span></div>`;m.querySelector('#evl').querySelectorAll('.rb').forEach(rb=>{const i=+rb.dataset.i;rb.querySelectorAll('button').forEach(b=>b.classList.toggle('on',sc[i]!=null&&+b.dataset.v===+sc[i]))})};
 m.querySelector('#evl').innerHTML=EV.map((n,i)=>`<div>${i+1}. ${n}</div><div class="rb" data-i="${i}">${vals(i).map(n2=>`<button class="g" data-v="${n2}" style="flex:1 1 14%">${n2}</button>`).join('')}</div>`).join('');
 m.querySelector('#evl').onclick=e=>{const b=e.target.closest('button[data-v]');if(!b)return;sc[+b.parentNode.dataset.i]=+b.dataset.v;upd()};
 m.addEventListener('input',upd);upd();
 m.querySelector('#dok2').onclick=async()=>{const o=cur();if(x)Object.assign(x,o);else S.d.drills.push(Object.assign({id:uid()},o));await save();m.remove();rr()};
 const dd=m.querySelector('#ddl2');if(dd)dd.onclick=async()=>{if(confirm('حذف التمرين؟')){S.d.drills=S.d.drills.filter(y=>y.id!==id);await save();m.remove();rr()}};
 m.querySelector('#dpr2').onclick=()=>{const o=cur(),r=drTot(o);docOut('تقرير',`<h2>تقرير تقييم تمرين الإخلاء الداخلي</h2><table><tr><td>التاريخ</td><td>${E(fmt(o.dt))}</td><td>السيناريو</td><td>${E(o.sc)}</td></tr><tr><td>وقت البدء</td><td>${E(o.st)}</td><td>الزمن المستغرق</td><td>${E(o.dur)} دقيقة</td></tr><tr><td>إجمالي الطلبة</td><td>${E(o.tot)}</td><td>الحاضرون</td><td>${E(o.att)} (${r.att==null?'—':r.att+'%'})</td></tr><tr><td>نقاط التجمع</td><td>${E(o.asm)}</td><td>الأخصائي</td><td>${E(o.sp)}</td></tr></table><table><tr><th>م</th><th>المعيار</th><th>الدرجة</th></tr>${EV.map((n,i)=>`<tr><td>${i+1}</td><td>${n}</td><td>${sc[i]==null?'—':sc[i]}</td></tr>`).join('')}<tr><th colspan="2">المجموع</th><th>${r.t}/75 (${r.pct}%)</th></tr></table><p><b>ملاحظات عامة:</b> ${E(o.ob)}</p>`,'تقييم_تمرين_الإخلاء_'+(o.dt||''))}}
const SCT={'حريق / انفجار':['إطلاق الإنذار والاتصال بـ 997','إخلاء الطلبة عبر أقرب مخرج آمن','فريق الإطفاء يتعامل مع البداية إن أمكن بأمان','الحصر في نقاط التجمع وإبلاغ المفقودين'],'زلزال':['الاحتماء تحت الطاولات وبعيدًا عن النوافذ','بعد توقف الهزة الإخلاء المنظم','تجنّب المصاعد','الحصر وتفقد الإصابات'],'فيضان / عواصف':['إبقاء الطلبة داخل المبنى بعيدًا عن النوافذ','إيقاف الأنشطة الخارجية','متابعة تعليمات الجهات المختصة'],'مواد خطرة':['إبعاد الجميع عن المصدر وتهوية المكان','الاتصال بـ 997','إخلاء بعكس اتجاه الرياح'],'انقطاع الكهرباء / الماء':['تفعيل الإضاءة الاحتياطية','إبلاغ الجهة المسؤولة','تقدير استمرار الدوام حسب الحالة'],'حالة صحية طارئة / وباء':['استدعاء الممرض والإسعاف الأولي','الاتصال بـ 991 عند الحاجة','إبلاغ ولي الأمر والإدارة'],'تهديد أمني':['تأمين البوابات والاتصال بـ 999','الاحتماء داخل الفصول وإغلاقها','انتظار تعليمات الجهات الأمنية'],'أخرى':['اتباع الخطة المعتمدة وتعليمات الإدارة']};
/* ---------- 12 التقارير ---------- */
function u12(){const d=S.d,rows=[['فريق المبنى',d.decs.length+' قرار / '+d.decs.filter(x=>x.st==='معتمد').length+' معتمد'],['مهام الفريق',TASKS.filter((_,i)=>(d.tasks[i]||{}).st==='مكتملة').length+'/12 مكتملة'],['المواقع',d.rooms.length+' (جاهز '+d.rooms.filter(r=>rdy(r)==='جاهز').length+' — غير جاهز '+d.rooms.filter(r=>rdy(r)==='غير جاهز').length+')'],['تمارين الإخلاء',d.drills.length]].concat(Object.keys(REG).map(k=>[REG[k].i+' '+REG[k].t,rg(k).length+' سجل']));
 return `<h3>📊 ملخص الملف</h3>${T3('c2',['الوحدة','الحالة'],rows)}<div class="rb"><button class="on g" data-sv="sh">📤 مشاركة الملخص</button><button data-sv="bk">💾 نسخة احتياطية</button><button data-sv="rs">♻️ استعادة</button></div><input type="file" id="svrs" accept=".json" hidden><div class="nt">النسخة الاحتياطية لا تتضمن المخططات المرفقة. لا ينبغي نشر القرارات الداخلية أو الأسماء على واجهة عامة.</div>`}
/* ---------- الصفحة ---------- */
function unitPage(){const u=UN.find(x=>x[0]===S.u),ks=UR[S.u];let h='';
 if(S.u==='01')h=u01();else if(S.u==='02')h=u02();else if(S.u==='04')h=u04();else if(S.u==='12')h=u12();
 else if(ks){if(!ks.includes(S.t))S.t=ks[0];h=(S.u==='03'&&S.t==='tech'?techTot():'')+(ks.length>1?`<div class="rb">${ks.map(k=>`<button class="${S.t===k?'on n':''}" data-sv="tt:${k}">${REG[k].i} ${REG[k].t}</button>`).join('')}</div>`:'')+regView(S.t)}
 return `<button class="btn g" style="width:100%;margin-bottom:8px" data-sv="home">→ كل الوحدات</button><h2>${u[1]} ${u[0]} — ${u[2]}</h2>${h}`}
S.html=function(){if(!S.d){load();return '<div class="adv srv"><div class="nt">⏳ جارٍ التحميل…</div></div>'}return '<div class="adv srv">'+(S.u?unitPage():hub())+'</div>'};
/* ---------- الأحداث ---------- */
const blobKey=id=>'srvplan_'+id;
document.addEventListener('click',async e=>{const b=e.target.closest('[data-sv]');if(!b||!S.d)return;const a=b.dataset.sv,p=a.split(':'),d=S.d;
 if(a==='home'){S.u='';S.q='';S.rf='';SV('ms_srvu','');rr()}
 else if(p[0]==='u'){S.u=p[1];S.q='';S.rf='';S.t='';SV('ms_srvu',S.u);rr();scrollTo(0,0)}
 else if(p[0]==='tt'){S.t=p[1];S.q='';rr()}
 else if(p[0]==='rf'){S.rf=p[1];rr()}
 else if(p[0]==='ra'){p[1]==='room'?roomModal():p[1]==='drill'?drillModal():regModal(p[1])}
 else if(p[0]==='re'){p[1]==='room'?roomModal(p[2]):p[1]==='drill'?drillModal(p[2]):regModal(p[1],p[2])}
 else if(p[0]==='rc'){const R=REG[p[1]];dl(R.t+'.csv',new Blob([csv(R.c,rg(p[1]))],{type:'text/csv'}))}
 else if(a==='dn')decModal();else if(p[0]==='de')decModal(p[1]);else if(p[0]==='te')taskModal(+p[1]);
 else if(a==='be')bldModal();
 else if(a==='bi')document.getElementById('svbi').click();
 else if(a==='pa')document.getElementById('svpf').click();
 else if(p[0]==='po'){const bl=await idbGet(blobKey(p[1]));if(bl){const u=URL.createObjectURL(bl);window.open(u,'_blank')}}
 else if(p[0]==='pd'){if(confirm('حذف المخطط من الجهاز؟')){d.plans=d.plans.filter(x=>x.id!==p[1]);try{await idbSet(blobKey(p[1]),null)}catch(e){}await save();rr()}}
 else if(a==='tg'){const m=modal2(`<h3>🧮 أعداد المنشأة</h3>${TG.map(g=>fld({k:g[0],l:g[1],t:'n'},d.tg[g[0]])).join('')}<div class="rb"><button class="on g" id="tgo">💾 حفظ</button></div>`);m.querySelector('#tgo').onclick=async()=>{Object.assign(d.tg,rd(m,TG.map(g=>({k:g[0]}))));await save();m.remove();rr()}}
 else if(p[0]==='sc'){const s=SCT[p[1]]||[];modal2(`<h3>🚨 ${E(p[1])}</h3><ol>${s.map(x=>`<li>${E(x)}</li>`).join('')}</ol><div class="nt">خطوات مختصرة للتذكير؛ المرجع هو خطة الطوارئ المعتمدة.</div>`)}
 else if(a==='sh'){shareTxt('ملخص ملف المبنى المدرسي\n'+[...document.querySelectorAll('.srv table.t3 tr')].map(r=>[...r.children].map(c=>c.innerText.trim()).join(': ')).join('\n'))}
 else if(a==='bk'){dl('ملف_المبنى_نسخة_احتياطية_'+iso()+'.json',new Blob([JSON.stringify(d)],{type:'application/json'}))}
 else if(a==='rs')document.getElementById('svrs').click();
});
document.addEventListener('change',async e=>{const t=e.target;if(!S.d)return;
 if(t.id==='svbi'&&t.files[0]){await bldImport(t.files[0]);t.value=''}
 else if(t.id==='svpf'&&t.files[0]){const f=t.files[0],id=uid();try{await idbSet(blobKey(id),f);S.d.plans.push({id,n:f.name});await save();rr()}catch(x){alert('تعذر الحفظ')}t.value=''}
 else if(t.id==='svrs'&&t.files[0]){try{const j=JSON.parse(await t.files[0].text());if(confirm('استبدال بيانات ملف المبنى الحالية؟')){S.d=Object.assign(D0(),j);await save();rr()}}catch(x){alert('ملف غير صالح')}t.value=''}
 else if(t.dataset&&t.dataset.act){const q=t.dataset.act.split('|');(S.d.act[q[0]]=S.d.act[q[0]]||{})[q[1]]=t.value;await save()}
 else if(t.dataset&&t.dataset.tm!=null){(S.d.tg.teams=S.d.tg.teams||{})[t.dataset.tm]=t.value;await save()}
});
document.addEventListener('input',e=>{const t=e.target;if(t.hasAttribute&&t.hasAttribute('data-svq')){S.q=t.value;clearTimeout(S.qt);S.qt=setTimeout(()=>{const p=t.selectionStart;rr();const n=document.querySelector('[data-svq]');if(n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}},350)}});
if(typeof secOpen!=='undefined'&&secOpen==='services')load();
})();
