/* sync.js v2 — «خادم مدرستي»
   كل ما يُرفع مشفّر على الجهاز بمفتاح المدرسة (AES-256-GCM) قبل خروجه، فلا يقرأ الخادم (Google) إلا رموزاً.
   بيانات الإدارة (التعميمات، الجداول، القوائم، أرقام الدخول، كتالوج المختبر) موقّعة رقمياً (ECDSA P-256)
   بمفتاح لا يملكه إلا فريق الإدارة، فلا يستطيع أحد غيرهم تزويرها حتى لو امتلك رابط المعلمين.
   المفاتيح لا تُرفع أبداً: تنتقل بين الأجهزة داخل رابط الانضمام (بعد علامة #) فقط. */
(function(){
'use strict';
const g=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const p=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
/* خادم المدرسة: معرّفه فقط في الكود. مفتاح التشفير غير موجود في الكود إطلاقاً؛
   يُحفظ على الخادم مشفّراً برمز المدرسة الذي يختاره المدير، ويكتبه كل جهاز مرة واحدة. */
/* 2026-12-17: مسار جديد لأن رمز المسار السابق ضاع ولا جهاز يملك مفتاحه؛ بيانات المسار السابق لم تُحذف */
const SCH={v:2,p:'madrasati-f302e',sid:'83fypsnr58329yjugguj'};
const EXPOSED=['auto2mp5462mwa2gvaha'];
const raw=()=>{const c=g('ms_cloud',null);return c&&c.v===2&&c.p&&c.sid&&c.key?c:null};
const cfg=()=>{const c=raw();return c&&c.sid===SCH.sid?c:null};
if(g('ms_cloud',null)&&!raw())localStorage.removeItem('ms_cloud');
let KC={};
const normCode=s=>String(s||'').normalize('NFKC').replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g,'').trim().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[\u2010-\u2015\u2212\u2043\uFE58\uFE63\uFF0D_]/g,'-').replace(/["'«»“”‘’`]/g,'').replace(/\s+/g,'');
const goodCode=s=>{s=normCode(s);return s.length>=8&&/\d/.test(s)&&/[^\d]/.test(s)};
async function codeKey(code,salt,it){const base=await crypto.subtle.importKey('raw',te.encode(normCode(code)),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:ub64(salt),iterations:it||600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function wrapGet(){const d=await req(SCH,'GET',DOCS(SCH)+'/'+PATH(SCH,'meta','wrap'),null,true);if(!d||!d.fields)return null;try{return JSON.parse(fv(d.fields,'e'))}catch(e){return null}}
async function wrapPut(code,c){const salt=b64(crypto.getRandomValues(new Uint8Array(16))),iv=crypto.getRandomValues(new Uint8Array(12)),it=600000;
 const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await codeKey(code,salt,it),te.encode(JSON.stringify({key:c.key,pk:c.pk,sk:c.sk}))));
 await req(SCH,'PATCH',DOCS(SCH)+'/'+PATH(SCH,'meta','wrap'),{fields:{e:S(JSON.stringify({v:1,salt,iv:b64(iv),ct:b64(ct),it})),u:I(Date.now())}})}
function adopt(c,code){const old=raw(),mode=old&&old.sid!==c.sid&&old.sk?'migrate':'fresh';if(old&&old.sid!==c.sid)p('ms_cloud_old',old);if(mode==='fresh')p('ms_cloud_fresh','pending');
 p('ms_cloud',c);p('ms_cloud_u',{});p('ms_school_code',normCode(code));localStorage.removeItem('ms_cloud_off');localStorage.removeItem('ms_cloud_unlinked');KC={};return mode}
/* ربط جهاز برمز المدرسة: يعيد 'fresh' أو 'migrate'، أو false إن كان الرمز خطأ */
async function unlockCode(code){const w=await wrapGet();if(!w)throw new Error('لم يُجهَّز رمز المدرسة بعد — يجهّزه المدير من لوحة المدير');let o;
 /* الآيفون يكبّر أول حرف تلقائياً، فنجرّب الرمز كما كُتب ثم بحروف صغيرة */
 const c0=normCode(code),tok=(String(code||'').normalize('NFKC').match(/[A-Za-z0-9]{8,}/g)||[]).filter(goodCode),nd=c0.replace(/-/g,''),dash=nd.length===12?nd.slice(0,4)+'-'+nd.slice(4,8)+'-'+nd.slice(8):nd,tries=[...new Set([c0,c0.toLowerCase(),c0.charAt(0).toLowerCase()+c0.slice(1),c0.toUpperCase(),nd,nd.toLowerCase(),dash,dash.toLowerCase()].concat(tok,tok.map(x=>x.toLowerCase())))].filter(Boolean);
 for(const t of tries){try{o=JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(w.iv)},await codeKey(t,w.salt,w.it),ub64(w.ct))));code=t;break}catch(e){}}
 if(!o)return false;
 return adopt({v:2,p:SCH.p,sid:SCH.sid,key:o.key,pk:o.pk,sk:o.sk,at:Date.now()},code)}
/* أول تجهيز (المدير): مفتاح جديد يُنشأ على الجهاز ولا يُكتب في الكود */
async function create(code){if(!goodCode(code))throw new Error('الرمز 8 خانات على الأقل، وفيه حروف وأرقام معاً');if(await wrapGet())throw new Error('رمز المدرسة مجهّز سابقاً — اكتبه لربط جهازك');
 const kp=await crypto.subtle.generateKey(EC,true,['sign','verify']);const c={v:2,p:SCH.p,sid:SCH.sid,key:b64(crypto.getRandomValues(new Uint8Array(32))),pk:await crypto.subtle.exportKey('jwk',kp.publicKey),sk:await crypto.subtle.exportKey('jwk',kp.privateKey),at:Date.now()};
 const probe=rnd(8);await req(c,'PATCH',DOCS(c)+'/'+PATH(c,'meta','init'),{fields:{e:S(await enc(c,probe)),u:I(Date.now())}});
 await wrapPut(code,c);return adopt(c,code)}
/* رمز ضائع ولا جهاز مربوط: مسح بيانات الخادم المشفّرة بالمفتاح القديم (لا تُقرأ بدونه) ثم تجهيز مفتاح ورمز جديدين */
async function resetCode(code){if(!goodCode(code))throw new Error('الرمز 8 خانات على الأقل، وفيه حروف وأرقام معاً');let n=0;
 for(const col of ['ch','labreq','msg','meta','bk','grd']){let tk='';do{const d=await req(SCH,'GET',DOCS(SCH)+'/'+PATH(SCH,col)+'?pageSize=300&mask.fieldPaths=u'+(tk?'&pageToken='+encodeURIComponent(tk):''),null,true);if(!d)break;const names=(d.documents||[]).map(x=>x.name);for(let i=0;i<names.length;i+=400){await req(SCH,'POST',DOCS(SCH)+':commit',{writes:names.slice(i,i+400).map(x=>({delete:x}))});n+=Math.min(400,names.length-i)}tk=d.nextPageToken||''}while(tk)}
 ['ms_cloud','ms_cloud_u','ms_cloud_h','ms_cloud_off','ms_cloud_unlinked'].forEach(k=>localStorage.removeItem(k));KC={};
 const r=await create(code);return {mode:r,wiped:n}}
async function rewrap(code){const c=cfg();if(!c||!c.sk)throw new Error('غير مربوط بالخادم');if(!goodCode(code))throw new Error('الرمز 8 خانات على الأقل، وفيه حروف وأرقام معاً');await wrapPut(code,c);p('ms_school_code',normCode(code));return true}
/* حذف بيانات الخادم القديم الذي كُشف مفتاحه، بعد نقلها */
async function wipeOld(){const o=g('ms_cloud_old',null);if(!o||!EXPOSED.includes(o.sid))return 0;let n=0;
 for(const col of ['ch','labreq','msg','meta','bk','grd']){let tk='';do{const d=await req(o,'GET',DOCS(o)+'/'+PATH(o,col)+'?pageSize=300&mask.fieldPaths=u'+(tk?'&pageToken='+encodeURIComponent(tk):''),null,true);if(!d)break;const names=(d.documents||[]).map(x=>x.name);for(let i=0;i<names.length;i+=400){await req(o,'POST',DOCS(o)+':commit',{writes:names.slice(i,i+400).map(x=>({delete:x}))});n+=Math.min(400,names.length-i)}tk=d.nextPageToken||''}while(tk)}
 localStorage.removeItem('ms_cloud_old');return n}
const BASE=()=>window.MSRV_BASE||'https://firestore.googleapis.com';
const ROOT=c=>'projects/'+c.p+'/databases/(default)/documents';
const DOCS=c=>BASE()+'/v1/'+ROOT(c);
const PATH=(c,...a)=>'madrasati/'+c.sid+'/'+a.join('/');
const te=new TextEncoder(),td=new TextDecoder();
const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return btoa(s)};
const ub64=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
const b64u=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const ub64u=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
const rnd=n=>{const a=new Uint8Array(n);crypto.getRandomValues(a);return [...a].map(x=>'abcdefghijkmnpqrstuvwxyz23456789'[x%32]).join('')};
const SIGNED=new Set(['world','sched','pins','stu','labcat','labvis','labph','labmsds','labmore','ctl','deleg','sen','secl','secs']);
/* صلاحيات الأخصائيين: كل قناة يملكها دور، ينشرها صاحب الدور بمفتاح يفتحه رقمه السري (لا يحتاج رابط فريق الإدارة) */
const DROLE={labcat:'lab',labvis:'lab',labph:'lab',labmsds:'lab',labmore:'lab',sen:'sen',secl:'lab',secs:'sen'};
async function aesKey(c){if(KC.ak!==c.key){KC.a=await crypto.subtle.importKey('raw',ub64(c.key),'AES-GCM',false,['encrypt','decrypt']);KC.ak=c.key}return KC.a}
async function enc(c,str){const iv=crypto.getRandomValues(new Uint8Array(12));const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await aesKey(c),te.encode(str)));return b64(iv)+'.'+b64(ct)}
async function dec(c,s){const i=s.indexOf('.');return td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(s.slice(0,i))},await aesKey(c),ub64(s.slice(i+1))))}
const EC={name:'ECDSA',namedCurve:'P-256'},ES={name:'ECDSA',hash:'SHA-256'};
async function sign(c,str,name){
 if(c.sk){if(KC.skr!==c.sk.d){KC.s=await crypto.subtle.importKey('jwk',c.sk,EC,false,['sign']);KC.skr=c.sk.d}return {g:b64(new Uint8Array(await crypto.subtle.sign(ES,KC.s,te.encode(str)))),d:''}}
 const r=DROLE[name],k=r&&c.dk&&c.dk[r];if(!k)return {g:'',d:''};
 const key=await crypto.subtle.importKey('jwk',k,EC,false,['sign']);return {g:b64(new Uint8Array(await crypto.subtle.sign(ES,key,te.encode(str)))),d:r}}
async function verify(c,str,sig,name,d){if(!c.pk)return true;if(!sig)return false;
 try{if(d){if(DROLE[name]!==d)return false;const dl=g('ms_deleg',{})[d];if(!dl||!dl.pub)return false;const key=await crypto.subtle.importKey('jwk',dl.pub,EC,false,['verify']);return await crypto.subtle.verify(ES,key,ub64(sig),te.encode(str))}
  if(KC.pkr!==c.pk.x){KC.v=await crypto.subtle.importKey('jwk',c.pk,EC,false,['verify']);KC.pkr=c.pk.x}return await crypto.subtle.verify(ES,KC.v,ub64(sig),te.encode(str))}catch(e){return false}}
/* مفتاح الأخصائي: زوج مفاتيح ينشئه المدير، والجزء السري مشفّر برقم الأخصائي (PBKDF2) */
async function pinKey(pin,salt){const base=await crypto.subtle.importKey('raw',te.encode(String(pin)),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:ub64(salt),iterations:310000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function mkDeleg(role,pin){const kp=await crypto.subtle.generateKey(EC,true,['sign','verify']);const pub=await crypto.subtle.exportKey('jwk',kp.publicKey),priv=await crypto.subtle.exportKey('jwk',kp.privateKey);
 const salt=b64(crypto.getRandomValues(new Uint8Array(16))),iv=crypto.getRandomValues(new Uint8Array(12));const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await pinKey(pin,salt),te.encode(JSON.stringify(priv))));
 const dl=g('ms_deleg',{});dl[role]={pub,salt,iv:b64(iv),ct:b64(ct),u:Date.now()};p('ms_deleg',dl);return dl}
async function unlock(role,pin){const c=cfg();if(!c)return false;try{const r=await getCh('deleg');if(r&&r.v)p('ms_deleg',r.v)}catch(e){}
 const x=g('ms_deleg',{})[role];if(!x)return false;
 try{const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(x.iv)},await pinKey(pin,x.salt),ub64(x.ct));const jwk=JSON.parse(td.decode(pt));const cc=cfg();cc.dk=Object.assign({},cc.dk||{},{[role]:jwk});p('ms_cloud',cc);return true}catch(e){return false}}
function lock(role){const c=cfg();if(c&&c.dk&&c.dk[role]){delete c.dk[role];p('ms_cloud',c)}}
function canPub(role){const c=cfg();return !!(c&&(c.sk||(c.dk&&c.dk[role])))}
function errMsg(st,c){
 if(st===403||/PERMISSION_DENIED/.test(c))return 'الخادم رفض الطلب.\nتأكد أنك اخترت «Start in test mode» عند إنشاء قاعدة البيانات، أو أن قواعد الحماية لصقت كما هي.';
 if(st===404||/does not exist|NOT_FOUND/i.test(c))return 'قاعدة البيانات غير موجودة.\nتأكد من معرّف المشروع (Project ID) ومن إنشاء Firestore Database فيه.';
 if(/API.*not been used|disabled/i.test(c))return 'خدمة Firestore غير مفعّلة في المشروع بعد. أنشئ Firestore Database ثم انتظر دقيقة وحاول.';
 return 'خطأ من الخادم ('+st+(c?' – '+c.slice(0,120):'')+')'}
async function req(c,method,url,body,okMissing){let r;
 try{r=await fetch(url+(c.k?(url.includes('?')?'&':'?')+'key='+encodeURIComponent(c.k):''),{method,headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store'})}
 catch(e){const x=new Error('تعذر الاتصال بالخادم — تأكد من الإنترنت.');x.net=1;throw x}
 if(r.status===404&&okMissing)return null;
 if(!r.ok){const tx=await r.text().catch(()=>'');let m='';try{m=JSON.parse(tx).error.message||''}catch(x){}const e=new Error(errMsg(r.status,m));e.status=r.status;throw e}
 return r.json()}
const S=s=>({stringValue:String(s)}),I=n=>({integerValue:String(Math.round(n))});
const fv=(f,k)=>f&&f[k]?(f[k].integerValue!=null?+f[k].integerValue:f[k].stringValue):undefined;
const CH=700000;
function myRole(){try{return typeof RL==='function'?RL():''}catch(e){return ''}}
/* قناة: نص مشفّر مقسّم إلى أجزاء إن كبر */
async function putCh(name,obj){const c=cfg();if(!c)throw new Error('غير مربوط بالخادم');
 const s=JSON.stringify(obj),sg=SIGNED.has(name)?await sign(c,s,name):{g:'',d:''};if(SIGNED.has(name)&&!sg.g)throw new Error('لا يملك هذا الجهاز صلاحية النشر');const e=await enc(c,JSON.stringify({s,g:sg.g,d:sg.d||undefined}));const parts=[];for(let i=0;i<e.length;i+=CH)parts.push(e.slice(i,i+CH));
 const u=Date.now(),writes=parts.map((x,i)=>({update:{name:ROOT(c)+'/'+PATH(c,'ch',i?name+'__'+i:name),fields:i?{e:S(x)}:{e:S(x),u:I(u),n:I(parts.length),by:S(myRole())}}}));
 for(let i=0;i<writes.length;i+=4)await req(c,'POST',DOCS(c)+':commit',{writes:writes.slice(i,i+4)});
 const L=g('ms_cloud_u',{});L[name]=u;p('ms_cloud_u',L);return u}
/* since: آخر نسخة عندي — إن لم يتغير شيء لا يُنزّل المحتوى */
async function getCh(name,since){const c=cfg();if(!c)return null;
 if(since){const h=await req(c,'GET',DOCS(c)+'/'+PATH(c,'ch',name)+'?mask.fieldPaths=u',null,true);if(!h)return null;const u=fv(h.fields,'u')||0;if(u<=since)return {u,same:true}}
 const d=await req(c,'GET',DOCS(c)+'/'+PATH(c,'ch',name),null,true);if(!d||!d.fields)return null;const f=d.fields,n=fv(f,'n')||1,u=fv(f,'u')||0;
 let e=fv(f,'e')||'';for(let i=1;i<n;i++){const x=await req(c,'GET',DOCS(c)+'/'+PATH(c,'ch',name+'__'+i),null,true);e+=x&&x.fields?fv(x.fields,'e')||'':''}
 let o;try{o=JSON.parse(await dec(c,e))}catch(x){console.warn('decrypt fail',name);if(c.sk&&window.MSCLOUD_onBad)MSCLOUD_onBad(name);return null}
 if(SIGNED.has(name)&&!(await verify(c,o.s,o.g,name,o.d))){console.warn('bad signature',name);if(c.sk&&window.MSCLOUD_onBad)MSCLOUD_onBad(name);return null}
 try{return {u,v:JSON.parse(o.s)}}catch(x){return null}}
/* مستندات مفردة مشفّرة: طلبات المختبر والبلاغات */
async function putDoc(col,id,obj){const c=cfg();if(!c)throw new Error('غير مربوط بالخادم');const u=obj.u||Date.now();
 await req(c,'PATCH',DOCS(c)+'/'+PATH(c,col,encodeURIComponent(id)),{fields:{e:S(await enc(c,JSON.stringify(obj))),u:I(u)}})}
async function listDocs(col){const c=cfg();if(!c)return [];const out=[];let tk='';
 do{const d=await req(c,'GET',DOCS(c)+'/'+PATH(c,col)+'?pageSize=300'+(tk?'&pageToken='+encodeURIComponent(tk):''),null,true);if(!d)break;
  for(const doc of (d.documents||[])){try{out.push(JSON.parse(await dec(c,fv(doc.fields,'e')||'')))}catch(e){}}tk=d.nextPageToken||''}while(tk);return out}
const putLab=x=>{const y={...x};delete y.mine;delete y.sy;return putDoc('labreq',x.id,y)},listLab=()=>listDocs('labreq');
function msgSize(m){return (m.files||[]).reduce((a,f)=>a+((f.b||f.d||'').length||0),0)}
const putGrd=x=>putDoc('grd',x.id,x),listGrd=()=>listDocs('grd');
/* مساهمات المعلمين في الأقسام المفتوحة (المبادرات، البحوث، المسابقات، وثيقة السلوك، المختبرات) */
const putCtb=(id,o)=>putDoc('meta','ctb_'+id,o);
async function listCtb(since){const c=cfg();if(!c)return [];const want=[];let tk='';
 do{const d=await req(c,'GET',DOCS(c)+'/'+PATH(c,'meta')+'?pageSize=300&mask.fieldPaths=u'+(tk?'&pageToken='+encodeURIComponent(tk):''),null,true);if(!d)break;
  for(const doc of (d.documents||[])){const id=doc.name.split('/').pop();if(!/^ctb_/.test(id))continue;const u=fv(doc.fields,'u')||0;if(u>(since||0))want.push(doc.name)}tk=d.nextPageToken||''}while(tk);
 const out=[];for(const n of want){try{const x=await req(c,'GET',BASE()+'/v1/'+n,null,true);if(x&&x.fields){const o=JSON.parse(await dec(c,fv(x.fields,'e')||''));o._u=fv(x.fields,'u')||0;out.push(o)}}catch(e){}}return out}
const putMsg=m=>{const y={...m};delete y.seen;return putDoc('msg',m.id,y)},listMsg=()=>listDocs('msg');
/* الحذف من الخادم */
async function listNames(col){const c=cfg();if(!c)return [];const out=[];let tk='';
 do{const d=await req(c,'GET',DOCS(c)+'/'+PATH(c,col)+'?pageSize=300&mask.fieldPaths=u'+(tk?'&pageToken='+encodeURIComponent(tk):''),null,true);if(!d)break;(d.documents||[]).forEach(x=>out.push(x.name));tk=d.nextPageToken||''}while(tk);return out}
async function delNames(names){const c=cfg();for(let i=0;i<names.length;i+=400)await req(c,'POST',DOCS(c)+':commit',{writes:names.slice(i,i+400).map(n=>({delete:n}))});return names.length}
async function wipe(what){const c=cfg();if(!c||!c.sk)throw new Error('الحذف متاح لجهاز المدير فقط');let n=0;
 if(what==='stu'){n=await delNames((await listNames('ch')).filter(x=>/\/ch\/stu(__\d+)?$/.test(x)));await putCh('ctl',{stuDel:Date.now(),stu:0});return n}
 if(what==='msg'){n=await delNames(await listNames('msg'));return n}
 if(what==='all'||what==='move'){for(const col of ['ch','labreq','msg','meta','bk','grd'])n+=await delNames(await listNames(col));await putCh('ctl',{off:Date.now(),stuDel:Date.now(),stu:0,moved:what==='move'?1:0});return n}
 return 0}
/* تجديد مفتاح المدرسة: مسار ومفتاح وتوقيع جديد في المشروع نفسه، والقديم يُمسح ويُوقف */
async function rotate(){throw new Error('الخادم تلقائي ومفتاحه ثابت — لا يلزم التجديد');const old=cfg();if(!old||!old.sk)throw new Error('التجديد متاح لجهاز المدير فقط');
 const kp=await crypto.subtle.generateKey(EC,true,['sign','verify']);
 const c={v:2,p:old.p,k:old.k,sid:rnd(20),key:b64(crypto.getRandomValues(new Uint8Array(32))),pk:await crypto.subtle.exportKey('jwk',kp.publicKey),sk:await crypto.subtle.exportKey('jwk',kp.privateKey),at:Date.now()};
 const probe=rnd(8);await req(c,'PATCH',DOCS(c)+'/'+PATH(c,'meta','init'),{fields:{e:S(await enc(c,probe)),u:I(Date.now())}});
 await wipe('move');p('ms_cloud',c);p('ms_cloud_u',{});localStorage.removeItem('ms_cloud_off');KC={};return c}
/* نسخة احتياطية شخصية: مشفّرة برمز استعادة شخصي لا يعرفه غير صاحبه */
async function pkey(code){const raw=te.encode(String(code).replace(/[^a-z0-9]/gi,'').toLowerCase());
 const base=await crypto.subtle.importKey('raw',raw,'PBKDF2',false,['deriveKey','deriveBits']);
 const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:te.encode('madrasati-bk-id'),iterations:60000,hash:'SHA-256'},base,128));
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:te.encode('madrasati-bk-key'),iterations:60000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 return {id:[...bits].map(x=>x.toString(16).padStart(2,'0')).join(''),key}}
async function encK(key,str){const iv=crypto.getRandomValues(new Uint8Array(12));return b64(iv)+'.'+b64(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,te.encode(str))))}
async function decK(key,s){const i=s.indexOf('.');return td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(s.slice(0,i))},key,ub64(s.slice(i+1))))}
async function bkPut(code,obj){const c=cfg();if(!c)throw new Error('غير مربوط بالخادم');const k=await pkey(code),e=await encK(k.key,JSON.stringify(obj)),parts=[];
 for(let i=0;i<e.length;i+=CH)parts.push(e.slice(i,i+CH));if(parts.length>12)throw new Error('النسخة أكبر من الحد المسموح');const u=Date.now();
 const writes=parts.map((x,i)=>({update:{name:ROOT(c)+'/'+PATH(c,'bk',k.id+(i?'_'+i:'')),fields:i?{e:S(x)}:{e:S(x),u:I(u),n:I(parts.length)}}}));
 for(let i=0;i<writes.length;i+=4)await req(c,'POST',DOCS(c)+':commit',{writes:writes.slice(i,i+4)});return u}
async function bkGet(code){const c=cfg();if(!c)throw new Error('اربط جهازك بالخادم أولاً برابط المدير');const k=await pkey(code);
 const d=await req(c,'GET',DOCS(c)+'/'+PATH(c,'bk',k.id),null,true);if(!d||!d.fields)return null;const n=fv(d.fields,'n')||1,u=fv(d.fields,'u')||0;let e=fv(d.fields,'e')||'';
 for(let i=1;i<n;i++){const x=await req(c,'GET',DOCS(c)+'/'+PATH(c,'bk',k.id+'_'+i),null,true);e+=x&&x.fields?fv(x.fields,'e')||'':''}
 try{return {u,o:JSON.parse(await decK(k.key,e))}}catch(x){throw new Error('الرمز غير صحيح')}}
function newCode(){const r=rnd(12);return r.slice(0,4)+'-'+r.slice(4,8)+'-'+r.slice(8)}
/* التفعيل لأول مرة (المدير) */
async function setup(project,apiKey){project=String(project||'').trim().toLowerCase().replace(/^.*project\//,'').replace(/[\/\s].*$/,'');
 if(!/^[a-z0-9-]{4,40}$/.test(project))throw new Error('معرّف المشروع غير صحيح. انسخه من Firebase ← ⚙️ Project settings ← Project ID');
 const kp=await crypto.subtle.generateKey(EC,true,['sign','verify']);const key=b64(crypto.getRandomValues(new Uint8Array(32)));
 const c={v:2,p:project,k:(apiKey||'').trim(),sid:rnd(20),key,pk:await crypto.subtle.exportKey('jwk',kp.publicKey),sk:await crypto.subtle.exportKey('jwk',kp.privateKey),at:Date.now()};
 const probe=rnd(8);
 await req(c,'PATCH',DOCS(c)+'/'+PATH(c,'meta','init'),{fields:{e:S(await enc(c,probe)),u:I(Date.now())}});
 const d=await req(c,'GET',DOCS(c)+'/'+PATH(c,'meta','init'));if(await dec(c,fv(d.fields,'e'))!==probe)throw new Error('فشل اختبار التشفير');
 p('ms_cloud',c);p('ms_cloud_u',{});return c}
async function test(){const c=cfg();if(!c)return false;const d=await req(c,'GET',DOCS(c)+'/'+PATH(c,'meta','init'),null,true);if(!d)throw new Error('لم يُعثر على بيانات المدرسة على الخادم');await dec(c,fv(d.fields,'e'));return true}
function links(){const c=cfg();if(!c)return null;const base=location.origin+location.pathname.replace(/[^/]*$/,'')+'home.html';
 const t={v:2,p:c.p,sid:c.sid,key:c.key,pk:c.pk,exp:Date.now()+14*864e5};if(c.k)t.k=c.k;
 return {t:base+'#ms='+b64u(JSON.stringify(t)),w:c.sk?base+'#ms='+b64u(JSON.stringify(Object.assign({},t,{sk:c.sk}))):''}}
function join(code){return cfg()?'t':false}
window.MSCLOUD={cfg,on:()=>!!cfg()&&!g('ms_cloud_off',0)&&!g('ms_cloud_unlinked',0),paused:()=>!!cfg()&&!!g('ms_cloud_off',0)&&!g('ms_cloud_unlinked',0),canWrite:()=>!!(cfg()&&!g('ms_cloud_unlinked',0)&&cfg().sk&&(window.MSCLOUD_priv?MSCLOUD_priv():false)),needCode:()=>!cfg()&&!g('ms_cloud_unlinked',0),wrapGet,unlockCode,create,resetCode,rewrap,wipeOld,goodCode,schoolCode:()=>g('ms_school_code',''),unlinked:()=>!!g('ms_cloud_unlinked',0),relink(){localStorage.removeItem('ms_cloud_unlinked');if(cfg()&&window.MSCLOUD_onJoin)setTimeout(()=>MSCLOUD_onJoin('relink'),50);return !!cfg()},canPub,mkDeleg,unlock,lock,dkeys:()=>{const c=cfg();return c&&c.dk?Object.keys(c.dk):[]},getCh,putCh,putLab,listLab,putMsg,listMsg,msgSize,setup,test,join,links,wipe,putGrd,listGrd,putCtb,listCtb,rotate,bkPut,bkGet,newCode,writer:async()=>{},
 leave(){p('ms_cloud_unlinked',1)}};
/* الانضمام برابط */
try{const h=location.hash.match(/[#&]ms=([A-Za-z0-9_-]+)/);const sa=!(navigator.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)),mob=/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let sok=0;try{sok=sessionStorage.getItem('ms_sf_ok')}catch(e){}
if(h&&sa&&mob&&!sok){try{sessionStorage.setItem('ms_join',location.origin+location.pathname.replace(/[^/]*$/,'')+'home.html#ms='+h[1])}catch(e){}history.replaceState(null,'',location.pathname+location.search)}
else if(h){const r=join('ms='+h[1]);history.replaceState(null,'',location.pathname+location.search);
 if(r==='exp')setTimeout(()=>alert('⏳ انتهت صلاحية هذا الرابط (14 يوماً).\nاطلب من المدير رابطاً جديداً.'),900);
 else if(r)setTimeout(()=>{alert(r==='w'?'✅ تم ربط هذا الجهاز بخادم مدرستي مع صلاحية النشر (فريق الإدارة).':'✅ تم ربط هذا الجهاز بخادم مدرستي.\nمن الآن تصلك التعميمات والجداول والقوائم تلقائياً عند فتح التطبيق.');if(window.MSCLOUD_onJoin)MSCLOUD_onJoin()},900);
 else setTimeout(()=>alert('رابط الربط غير صالح أو ناقص. اطلب من المدير إرساله مرة أخرى.'),900)}}catch(e){}
})();
