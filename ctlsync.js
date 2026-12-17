/* ctlsync.js — مزامنة كنترول بين نسخته المستقلة ونسخته داخل مدرستي عبر خادم المدرسة المشفّر.
   يعتمد على sync.js (MSCLOUD) ورمز المدرسة. الدمج على مستوى كل مفتاح: ما عدّلته على هذا الجهاز يبقى،
   وما تغيّر على الجهاز الآخر يصل. لا يُرفع شيء من جهاز فارغ قبل أن يستلم. */
(function(){
'use strict';
const NOSYNC=/^ctl_(lastbk|snooze|rl|th|snd|ok|okt|inited|v|seed\d+|sync_.*)$/;
const DOC_CAP=6e6;
const T0=Date.now();let touched=false,busy=false,pending=false;
addEventListener('pointerdown',()=>{touched=true},{passive:true,capture:true});
addEventListener('keydown',()=>{touched=true},{capture:true});
const g=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const p=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const hs=s=>{s=String(s);let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h+':'+s.length};
const keys=()=>Object.keys(localStorage).filter(k=>k.indexOf('ctl_')===0&&!NOSYNC.test(k));
const snap=()=>{const o={};keys().forEach(k=>{o[k]=localStorage.getItem(k)});return o};
const hasData=()=>{try{return (g('ctl_man',[])||[]).length>0||(g('ctl_halls',[])||[]).some(h=>(h.st||[]).length)||(g('ctl_sched',[])||[]).some(x=>x&&x.s)}catch(e){return false}};
/* وثائق كنترول وصوره (IndexedDB) */
const idb=()=>new Promise((r,j)=>{const q=indexedDB.open('control',1);q.onupgradeneeded=()=>q.result.createObjectStore('f',{keyPath:'id'});q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
async function docsAll(){const d=await idb();return new Promise((r,j)=>{const q=d.transaction('f').objectStore('f').getAll();q.onsuccess=()=>r(q.result||[]);q.onerror=()=>j(q.error)})}
async function docsSet(arr){const d=await idb();return new Promise((r,j)=>{const t=d.transaction('f','readwrite'),s=t.objectStore('f');s.clear();(arr||[]).forEach(x=>s.put(x));t.oncomplete=()=>r();t.onerror=()=>j(t.error)})}
const enc=x=>{if(x instanceof Blob)return null;return x};
async function docsPack(){const a=await docsAll();const out=[];let n=0;for(const x of a){const y={};for(const k in x){const v=x[k];if(v instanceof Blob){y[k]={__b64:await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(v)})}}else if(v instanceof ArrayBuffer){y[k]={__ab:btoa(String.fromCharCode.apply(null,new Uint8Array(v)))}}else y[k]=v}const s=JSON.stringify(y);n+=s.length;if(n>DOC_CAP)return {big:true};out.push(y)}return {docs:out}}
async function docsUnpack(arr){const out=[];for(const y of arr||[]){const x={};for(const k in y){const v=y[k];if(v&&v.__b64){x[k]=await (await fetch(v.__b64)).blob()}else if(v&&v.__ab){const b=atob(v.__ab),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);x[k]=u.buffer}else x[k]=v}out.push(x)}return out}

function ui(){let e=document.getElementById('ctlsy');if(!e){e=document.createElement('div');e.id='ctlsy';e.style.cssText='position:fixed;left:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);z-index:99990;font:700 13px inherit;font-family:inherit;direction:rtl;max-width:calc(100% - 20px)';document.body.appendChild(e)}return e}
function pill(html,bg,onclick){const e=ui();e.innerHTML=`<button style="border:0;border-radius:999px;padding:8px 14px;background:${bg};color:#fff;box-shadow:0 3px 10px rgba(0,0,0,.25);font:inherit">${html}</button>`;e.firstChild.onclick=onclick||null}
function status(){if(!window.MSCLOUD)return;
 if(MSCLOUD.needCode&&MSCLOUD.needCode()){pill('🔑 اربط كنترول بالخادم للمزامنة','#0e7490',link);return}
 if(!MSCLOUD.on()){pill('⛓️ كنترول غير متزامن — اضغط للربط','#64748b',()=>{if(MSCLOUD.relink)MSCLOUD.relink();setTimeout(cycle,800)});return}
 const t=g('ctl_sync_t',0),er=g('ctl_sync_err','');
 pill(er?'⚠️ تعذرت المزامنة — اضغط للمحاولة':'☁️ متزامن'+(t?' · '+new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):''),er?'#dc2626':'#059669',()=>cycle(true))}
async function link(){const v=prompt('اكتب «رمز المدرسة» (مرة واحدة فقط) — هو الرمز الذي اخترته في مدرستي ← لوحة المدير ← ☁️ خادم مدرستي ← 🔑 رمز المدرسة، وليس معرّف Firebase:','');if(!v)return;
 try{const r=await MSCLOUD.unlockCode(v);if(!r){const t=String(v).trim(),bad=/[^\x20-\x7E]/.test(t);alert('رمز المدرسة غير صحيح.\n\nما وصل للتطبيق: «'+t+'» ('+[...t].length+' خانات)'+(bad?'\n⚠️ فيه حروف غير إنجليزية أو رموز مخفية — اكتبه بلوحة المفاتيح الإنجليزية أو الصقه.':'')+'\n\nانسخ الرمز من مدرستي ← لوحة المدير ← ☁️ خادم مدرستي ← «📋 نسخ الرمز» ثم الصقه هنا.');return}p('ctl_sync_h',{});alert('✅ رُبط كنترول بالخادم. جارٍ المزامنة…');cycle(true)}catch(e){alert(e.message||e)}}
function needReload(msg){if(!touched&&Date.now()-T0<15000){(window.__rl?window.__rl():location.reload());return}
 pill('🔄 '+msg+' — اضغط للتحديث','#d97706',()=>(window.__rl?window.__rl():location.reload()))}

async function cycle(force){if(!window.MSCLOUD||!MSCLOUD.on()){status();return}if(busy){pending=true;return}busy=true;
 try{let changed=false,docChanged=false;
  const H=g('ctl_sync_h',{}),cur=snap();const dirty=new Set(Object.keys(cur).filter(k=>H[k]!==hs(cur[k])));Object.keys(H).forEach(k=>{if(!(k in cur))dirty.add(k)});
  const first=!Object.keys(H).length,empty0=!hasData();if(first&&empty0)pill('⏳ جارٍ جلب بيانات كنترول من الخادم…','#0e7490');
  const r=await MSCLOUD.getCh('ctlx',force?0:g('ctl_sync_u',0));
  if(r&&r.v&&r.v.ls){const S=r.v.ls;
   for(const k of Object.keys(S)){if(dirty.has(k)&&!(first&&!hasData()))continue;if(localStorage.getItem(k)!==S[k]){localStorage.setItem(k,S[k]);changed=true}H[k]=hs(S[k])}
   for(const k of Object.keys(H)){if(!(k in S)&&!dirty.has(k)&&k in cur){localStorage.removeItem(k);delete H[k];changed=true}}
   if(first&&!hasData())dirty.clear();
   p('ctl_sync_u',r.u);p('ctl_sync_h',H)}
  /* الوثائق */
  const dr=await MSCLOUD.getCh('ctlxd',force?0:g('ctl_sync_du',0)).catch(()=>null);const dl=await docsAll().catch(()=>[]);const dfp=hs(JSON.stringify(dl.map(x=>[x.id,JSON.stringify(x).length])));
  if(dr&&dr.v&&dr.v.docs&&(g('ctl_sync_dfp','')===dfp||!dl.length)){await docsSet(await docsUnpack(dr.v.docs));p('ctl_sync_du',dr.u);p('ctl_sync_dfp',hs(JSON.stringify((await docsAll()).map(x=>[x.id,JSON.stringify(x).length]))));docChanged=true}
  /* الرفع */
  const now=snap(),H2=g('ctl_sync_h',{});const up=Object.keys(now).some(k=>H2[k]!==hs(now[k]))||Object.keys(H2).some(k=>!(k in now));
  if(up&&(hasData()||!first)){const u=await MSCLOUD.putCh('ctlx',{ls:now,at:Date.now()});const H3={};Object.keys(now).forEach(k=>H3[k]=hs(now[k]));p('ctl_sync_h',H3);p('ctl_sync_u',u)}
  const dl2=await docsAll().catch(()=>[]),dfp2=hs(JSON.stringify(dl2.map(x=>[x.id,JSON.stringify(x).length])));
  if(dl2.length&&dfp2!==g('ctl_sync_dfp','')){const pk=await docsPack();if(!pk.big){const u=await MSCLOUD.putCh('ctlxd',{docs:pk.docs,at:Date.now()});p('ctl_sync_du',u)}p('ctl_sync_dfp',dfp2)}
  p('ctl_sync_t',Date.now());p('ctl_sync_err','');
  if((changed||docChanged)&&empty0&&hasData()){(window.__rl?window.__rl():location.reload());return}
  if(changed||docChanged)needReload('وصل تحديث من نسخة كنترول الأخرى');
  else if(empty0&&!(r&&r.v&&r.v.ls)){p('ctl_sync_none',1);pill('ℹ️ الخادم لا يحتوي بيانات كنترول بعد — افتح كنترول على الجهاز الذي فيه بياناتك ليرفعها، ثم أعد فتح هذه الصفحة','#b45309',()=>cycle(true))}
  else status()}
 catch(e){p('ctl_sync_err',String(e&&e.message||e));status()}
 finally{busy=false;if(pending){pending=false;setTimeout(cycle,500)}}}

function start(){status();setTimeout(cycle,1200);setInterval(()=>{if(document.visibilityState!=='hidden')cycle()},20000);
 document.addEventListener('visibilitychange',()=>{cycle()});addEventListener('pagehide',()=>{cycle()});addEventListener('online',()=>cycle())}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
window.CTLSYNC={cycle,link};
})();
