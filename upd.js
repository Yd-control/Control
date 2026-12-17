/* upd.js — التحديث التلقائي لكل تطبيقات مدرستي (مدرستي · كنترول · my zone · The Teachers)
   كل صفحة تحمل رقم إصدارها في <meta name="build">، والموقع يحمل أحدث رقم في version.json.
   يُفحص الإصدار عند فتح التطبيق، وعند الرجوع إليه من الخلفية، وكل 5 دقائق.
   إن وُجد إصدار أحدث: تُحذف النسخة المخزّنة ويُعاد فتح الصفحة تلقائياً — البيانات المحفوظة على الجهاز لا تُمس.
   إن كان المستخدم يكتب أو داخل نافذة مفتوحة، يظهر شريط صغير ويُطبّق التحديث عند انتهائه. */
(function(){
'use strict';
const me=document.currentScript;
const B=((document.querySelector('meta[name="build"]')||{}).content||'').trim();
const VURL=new URL('version.json',me&&me.src?me.src:location.href).href;
const ss={g:k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},s:(k,v)=>{try{sessionStorage.setItem(k,v)}catch(e){}}};
const lbl=b=>{const m=/^(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/.exec(b||'');return m?(m[3]+'/'+m[2]+' · '+m[4]+':'+m[5]):(b||'—')};
let latest='',busyT=null,checking=false;
function busy(){const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.type!=='button')return true;
 if(document.querySelector('#pdfv,.bx,.modal.on,[data-busy]'))return true;
 const ov=document.querySelector('#ov.on');if(ov&&ov.querySelector('input:not([type=file]):not([type=button]),textarea')){const f=[...ov.querySelectorAll('input,textarea')].some(x=>x.type!=='file'&&x.type!=='date'&&x.type!=='search'&&String(x.value||'').trim());if(f)return true}
 return false}
async function apply(){try{if(navigator.serviceWorker){const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.unregister().catch(()=>{})))}}catch(e){}
 try{if(window.caches){const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}}catch(e){}
 const u=new URL(location.href);u.searchParams.set('u',Date.now().toString(36));location.replace(u.pathname+u.search+u.hash)}
function bar(){if(document.getElementById('updbar'))return;const d=document.createElement('div');d.id='updbar';
 d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:100000;background:#0f766e;color:#fff;border-radius:14px;padding:10px 14px;font:700 14px Tajawal,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35);display:flex;gap:10px;align-items:center;direction:rtl;max-width:92vw';
 d.innerHTML='<span>🔄 يوجد تحديث جديد للتطبيق</span><button style="background:#fff;color:#0f766e;border:0;border-radius:10px;padding:6px 12px;font:800 14px inherit;font-family:inherit;cursor:pointer">تحديث الآن</button>';
 d.querySelector('button').onclick=()=>apply();document.body.appendChild(d)}
async function check(){if(checking||!B||!navigator.onLine)return;checking=true;
 try{const r=await fetch(VURL+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=await r.json();latest=String(v.b||'');paint();
  if(!latest||latest<=B)return;
  const k='upd_'+latest,n=+(ss.g(k)||0);if(n>=2){bar();return}  /* الموقع لم ينشر الصفحة بعد: لا تكرار للتحديث، يكفي الشريط */
  if(busy()){bar();clearInterval(busyT);busyT=setInterval(()=>{if(!busy()){clearInterval(busyT);ss.s(k,n+1);apply()}},3000);return}
  ss.s(k,n+1);apply()}catch(e){}finally{checking=false}}
function paint(){document.querySelectorAll('[data-build-label]').forEach(e=>{e.textContent='الإصدار '+lbl(B)+(latest&&latest>B?' · ⬆️ تحديث متاح':' · ✓ الأحدث');e.title='اضغط للتحقق من التحديث الآن'})}
try{new MutationObserver(()=>{if(document.querySelector('[data-build-label]:empty'))paint()}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
window.MSUPD={build:B,label:()=>lbl(B),check,apply,now:async()=>{latest='';await check();if(!latest||latest<=B){if(confirm('التطبيق على أحدث إصدار ('+lbl(B)+').\nإعادة تحميله الآن على أي حال؟'))apply()}}};
document.addEventListener('click',e=>{if(e.target.closest('[data-build-label]'))MSUPD.now()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
window.addEventListener('pageshow',e=>{if(e.persisted)check()});
window.addEventListener('online',check);
setInterval(()=>{if(!document.hidden)check()},5*60*1000);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{paint();setTimeout(check,1200)});else{paint();setTimeout(check,1200)}
})();
