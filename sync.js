/* sync.js — الخادم للبيانات غير الشخصية فقط (التعميمات، الجداول، أرقام الدخول المشفّرة، طلبات وكتالوج مختبري)
   بيانات الطلاب والمعلمين والعاملين وأصحاب الهمم تبقى على الأجهزة ولا تُرفع أبداً.
   Firestore REST + دخول مجهول. */
(function(){
'use strict';
const API_KEY='AIzaSyDaXL3TWFWosOuStW_fPcspkM0ZjZlDF_o',PROJ='school-control-f3a9c';
const B=()=>window.MSRV_BASE||{id:'https://identitytoolkit.googleapis.com',tok:'https://securetoken.googleapis.com',fs:'https://firestore.googleapis.com'};
const ROOT=()=>'projects/'+PROJ+'/databases/(default)/documents';
const DOCS=()=>B().fs+'/v1/'+ROOT();
const g=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const p=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const cfg=()=>g('ms_cloud',null);
const rnd=n=>{const a=new Uint8Array(n);crypto.getRandomValues(a);return [...a].map(x=>'abcdefghijkmnpqrstuvwxyz23456789'[x%32]).join('')};
let AU=g('ms_cloud_auth',null),tokP=null;
async function token(){
 if(AU&&AU.idToken&&AU.exp>Date.now()+60000)return AU.idToken;
 if(tokP)return tokP;
 tokP=(async()=>{try{
  if(AU&&AU.refreshToken){const r=await fetch(B().tok+'/v1/token?key='+API_KEY,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(AU.refreshToken)});
   if(r.ok){const j=await r.json();AU={idToken:j.id_token,refreshToken:j.refresh_token,uid:j.user_id,exp:Date.now()+(+j.expires_in||3600)*1000};p('ms_cloud_auth',AU);return AU.idToken}}
  const r=await fetch(B().id+'/v1/accounts:signUp?key='+API_KEY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({returnSecureToken:true})});
  if(!r.ok){const t=await r.text();let c='';try{c=JSON.parse(t).error.message}catch(e){c=t.slice(0,80)}
   throw new Error(/CONFIGURATION_NOT_FOUND/.test(c)?'خدمة Authentication لم تُفعَّل بعد في Firebase.\nافتح Authentication واضغط Get started، ثم فعّل Anonymous (الخطوات 5 إلى 8).':/ADMIN_ONLY_OPERATION|OPERATION_NOT_ALLOWED/.test(c)?'الدخول المجهول (Anonymous) غير مفعّل في Firebase.\nأكمل الخطوات 5 إلى 8 ثم حاول مجدداً.':/API_KEY|API key/i.test(c)?'مفتاح المشروع مرفوض من Firebase ('+c+').':'تعذر الاتصال بالخادم ('+r.status+(c?' – '+c:'')+')')}
  const j=await r.json();AU={idToken:j.idToken,refreshToken:j.refreshToken,uid:j.localId,exp:Date.now()+(+j.expiresIn||3600)*1000};p('ms_cloud_auth',AU);
  const c=cfg();if(c&&c.wr&&c.wr!==AU.uid){c.wr='';p('ms_cloud',c)}
  return AU.idToken}finally{tokP=null}})();
 return tokP}
async function req(method,url,body){const t=await token();const r=await fetch(url,{method,headers:{'Authorization':'Bearer '+t,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store'});
 if(r.status===404)return null;if(!r.ok){const tx=await r.text().catch(()=>'');let c='';try{c=JSON.parse(tx).error.message||''}catch(x){}const e=new Error(r.status===403?'لا تملك صلاحية الكتابة على الخادم.\nتأكد من لصق قواعد الحماية والضغط على Publish (الخطوات 9 إلى 14).':/database .* does not exist|NOT_FOUND/i.test(c)?'قاعدة بيانات Firestore غير موجودة في المشروع.':'خطأ من الخادم ('+r.status+(c?' – '+c.slice(0,120):'')+')');e.status=r.status;e.body=tx;throw e}
 return r.json()}
const S=s=>({stringValue:String(s)}),I=n=>({integerValue:String(Math.round(n))});
const path=(...a)=>'msync/'+cfg().sid+'/'+a.join('/');
const CH=800000;
/* قناة = نص JSON مقسّم إلى أجزاء إن كبر */
async function getCh(c){const d=await req('GET',DOCS()+'/'+path('ch',c));if(!d||!d.fields)return null;const f=d.fields,n=+(f.n&&f.n.integerValue||0),u=+(f.u&&f.u.integerValue||0);
 let j=f.j&&f.j.stringValue||'';for(let i=1;i<n;i++){const x=await req('GET',DOCS()+'/'+path('ch',c+'__'+i));j+=x&&x.fields&&x.fields.j?x.fields.j.stringValue:''}
 try{return {u,v:JSON.parse(j)}}catch(e){return null}}
async function putCh(c,obj){const j=JSON.stringify(obj),parts=[];for(let i=0;i<j.length;i+=CH)parts.push(j.slice(i,i+CH));if(!parts.length)parts.push('');const u=Date.now(),by=(typeof RL==='function'?RL():'');
 const writes=parts.map((x,i)=>({update:{name:ROOT()+'/'+path('ch',i?c+'__'+i:c),fields:i?{j:S(x)}:{j:S(x),u:I(u),n:I(parts.length),by:S(by)}}}));
 await req('POST',DOCS()+':commit',{writes});return u}
async function writer(){const c=cfg();if(!c||!c.wk)throw new Error('هذا الجهاز للقراءة فقط');await token();if(c.wr===AU.uid)return;
 await req('POST',DOCS()+':commit',{writes:[{update:{name:ROOT()+'/'+path('writers',AU.uid),fields:{k:S(c.wk),at:I(Date.now())}}}]});c.wr=AU.uid;p('ms_cloud',c)}
async function setup(){if(cfg()&&cfg().sid)return cfg();const sid=rnd(20),wk=rnd(24);p('ms_cloud',{sid,wk,at:Date.now()});await token();
 try{await req('POST',DOCS()+':commit',{writes:[
  {update:{name:ROOT()+'/msync/'+sid+'/meta/init',fields:{at:I(Date.now()),by:S(AU.uid)}},currentDocument:{exists:false}},
  {update:{name:ROOT()+'/msync/'+sid+'/wk/'+wk,fields:{at:I(Date.now())}},currentDocument:{exists:false}},
  {update:{name:ROOT()+'/msync/'+sid+'/writers/'+AU.uid,fields:{k:S(wk),at:I(Date.now())}}}]});
  const c=cfg();c.wr=AU.uid;p('ms_cloud',c);return c}catch(e){localStorage.removeItem('ms_cloud');throw e}}
/* طلبات مختبري: مستند لكل طلب */
const LABF=['id','expId','teacher','date','grade','track','subject','title','titleEnglish','requirements','lab','section','period','status','notes','u','del'];
async function putLab(x){const f={};LABF.forEach(k=>{if(x[k]!=null&&x[k]!=='')f[k]=k==='u'?I(x[k]):k==='del'?{booleanValue:true}:S(x[k])});if(!f.u)f.u=I(Date.now());
 await req('PATCH',DOCS()+'/'+path('labreq',encodeURIComponent(x.id)),{fields:f})}
async function listLab(){const out=[];let tk='';do{const d=await req('GET',DOCS()+'/'+path('labreq')+'?pageSize=300'+(tk?'&pageToken='+encodeURIComponent(tk):''));if(!d)break;(d.documents||[]).forEach(doc=>{const o={},f=doc.fields||{};Object.keys(f).forEach(k=>{const v=f[k];o[k]=v.integerValue!=null?+v.integerValue:v.booleanValue!=null?v.booleanValue:v.stringValue});if(o.id)out.push(o)});tk=d.nextPageToken||''}while(tk);return out}
/* بلاغات الخدمات غير الشخصية */
async function putMsg(m){const y={...m};delete y.files;delete y.seen;await req('PATCH',DOCS()+'/'+path('msg',encodeURIComponent(m.id)),{fields:{j:S(JSON.stringify(y)),to:S(m.to&&m.to.role||''),u:I(Date.now())}})}
async function listMsg(){const out=[];let tk='';do{const d=await req('GET',DOCS()+'/'+path('msg')+'?pageSize=300'+(tk?'&pageToken='+encodeURIComponent(tk):''));if(!d)break;(d.documents||[]).forEach(doc=>{try{const o=JSON.parse(doc.fields.j.stringValue);o.files=[];out.push(o)}catch(e){}});tk=d.nextPageToken||''}while(tk);return out}
function join(code){const m=String(code||'').trim().match(/^([a-z2-9]{20})(?:\.([a-z2-9]{24}))?$/);if(!m)return false;const old=cfg()||{};p('ms_cloud',{sid:m[1],wk:m[2]||(old.sid===m[1]?old.wk:'')||'',at:Date.now()});return true}
function links(){const c=cfg();if(!c)return null;const base=location.origin+location.pathname.replace(/[^/]*$/,'')+'home.html';return {t:base+'#j='+c.sid,w:c.wk?base+'#j='+c.sid+'.'+c.wk:''}}
window.MSCLOUD={cfg,putMsg,listMsg,on:()=>!!(cfg()&&cfg().sid),canWrite:()=>!!(cfg()&&cfg().wk),token,getCh,putCh,writer,setup,putLab,listLab,join,links,leave(){localStorage.removeItem('ms_cloud')}};
/* الانضمام برابط */
try{const h=location.hash.match(/[#&]j=([a-z2-9.]+)/);if(h){const ok=join(h[1]);history.replaceState(null,'',location.pathname+location.search);if(ok)setTimeout(()=>{alert(cfg().wk?'✅ تم ربط هذا الجهاز بالخادم (صلاحية النشر للإدارة والمرشد والخدمات وأخصائي المختبر).':'✅ تم ربط هذا الجهاز بالخادم. من الآن يكفي الضغط على «🔄 تحديث البيانات».');if(window.MSCLOUD_onJoin)MSCLOUD_onJoin()},900)}}catch(e){}
})();
