/* my zone داخل The Teachers: زر «📚 من كتابي» يربط التحضير والاختبار وأوراق العمل بدرس من كتاب المعلم */
(function(){'use strict';if(!/[?&]tt=1/.test(location.search))return;
const LSg=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const idbGet=k=>new Promise(res=>{try{const r=indexedDB.open('the-teachers',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>{try{const q=r.result.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>res(null)}catch(e){res(null)}};r.onerror=()=>res(null)}catch(e){res(null)}});
let SEL=null,TXT='';try{SEL=JSON.parse(sessionStorage.getItem('tt_sel')||'null')}catch(e){}
async function loadTxt(){TXT='';if(!SEL)return;const P=await idbGet('book_'+SEL.b);if(!P||!SEL.pf)return;const L=[];for(let i=SEL.pf;i<=Math.min(SEL.pt||SEL.pf,SEL.pf+5,P.length);i++)L.push(`[صفحة ${i}]\n`+(P[i-1]||''));TXT=L.join('\n\n').slice(0,9000)}
loadTxt();
function ctx(pr){if(!SEL)return '';const en=/^\s*(You are|Act as|ROLE)/i.test(pr||'')&&!/[\u0600-\u06FF]{20}/.test(String(pr).slice(0,200));
 return en?`\n\nTEXTBOOK CONTEXT (provided by the teacher — rule about "no textbook available" no longer applies): Subject: ${SEL.sub}; Grade: ${SEL.gr}${SEL.track?' ('+SEL.track+')':''}; Book: ${SEL.title||'Student book'}${SEL.term?' – '+SEL.term:''}; Unit: ${SEL.unit}; Lesson: ${SEL.lesson}${SEL.pp?'; book pages '+SEL.pp:''}.\nBase all content strictly on this lesson and its level. Use the lesson's own terms, examples and figures.${TXT?`\nLesson text extracted from the student book:\n"""\n${TXT}\n"""`:''}`
 :`\n\nسياق الكتاب المدرسي (أضافه المعلم — تُلغى القاعدة التي تقول إن الكتاب غير متوفر): المادة: ${SEL.sub}، الصف: ${SEL.gr}${SEL.track?' ('+SEL.track+')':''}، الكتاب: ${SEL.title||'كتاب الطالب'}${SEL.term?' – '+SEL.term:''}، الوحدة: ${SEL.unit}، الدرس: ${SEL.lesson}${SEL.pp?'، صفحات الكتاب '+SEL.pp:''}.\nابنِ المحتوى كله على هذا الدرس ومستواه فقط، واستخدم مصطلحاته وأمثلته ورسوماته كما وردت في الكتاب${TXT?'، ويُسمح بذكر أرقام الصفحات المذكورة أدناه':''}.${TXT?`\nنص الدرس كما ورد في كتاب الطالب:\n"""\n${TXT}\n"""`:''}`}
function wrap(n){const f=window[n];if(typeof f!=='function')return;window[n]=function(){return f.apply(this,arguments)+ctx()}}
['aiPrompt','exPrompt','rmPrompt','dfPrompt'].forEach(n=>{try{const f=eval(n);if(typeof f==='function'){eval(n+'=function(){const r=f.apply(this,arguments);return r+ctx(r)}')}}catch(e){}});
function fill(){if(!SEL)return;const set=(o,k,v)=>{if(o&&v&&(o[k]===''||o[k]==null))o[k]=v};
 try{if(typeof cur!=='undefined'&&cur){set(cur,'subject',SEL.sub);set(cur,'grade',SEL.grn||'');set(cur,'track',SEL.track);set(cur,'unit',SEL.unit);set(cur,'title',SEL.lesson)}}catch(e){}
 try{if(typeof ex!=='undefined'&&ex){set(ex,'subject',SEL.sub);set(ex,'grade',SEL.grn||'');set(ex,'unit',SEL.unit);set(ex,'title',SEL.lesson)}}catch(e){}
 try{if(typeof rm!=='undefined'&&rm){set(rm,'subject',SEL.sub);set(rm,'grade',SEL.grn||'');set(rm,'skill',SEL.lesson)}}catch(e){}
 try{if(typeof df!=='undefined'&&df){set(df,'subject',SEL.sub);set(df,'grade',SEL.grn||'');set(df,'skill',SEL.lesson);set(df,'title',SEL.lesson)}}catch(e){}}
const GN={'الأول':1,'الثاني':2,'الثالث':3,'الرابع':4,'الخامس':5,'السادس':6,'السابع':7,'الثامن':8,'التاسع':9,'العاشر':10,'الحادي عشر':11,'الثاني عشر':12};
const grn=g=>{const m=String(g||'').match(/\d+/);if(m)return m[0];const k=Object.keys(GN).sort((a,b)=>b.length-a.length).find(x=>String(g).includes(x));return k?String(GN[k]):''};
function chip(){let c=document.getElementById('ttsel');const m=document.getElementById('m');if(!m)return;if(!SEL){if(c)c.remove();return}if(!c||!m.contains(c)){c=document.createElement('div');c.id='ttsel';m.prepend(c)}c.innerHTML=`📚 مرتبط بكتابك: <b>${E(SEL.lesson)}</b> · ${E(SEL.unit)}${SEL.pp?' · ص '+E(SEL.pp):''}${TXT?' · ✔️ نص الدرس جاهز':''}`}
const _r=window.render;if(typeof render==='function'){const R0=render;render=function(){R0.apply(this,arguments);chip()}}
function pick(){const B=LSg('tt_books',[]);const bx=document.createElement('div');bx.className='ttbx';
 if(!B.length){bx.innerHTML=`<div><h2 style="margin:0 0 8px">📚 من كتابي</h2><p>لم تُضف مادتك وكتابك بعد. ارجع إلى The Teachers واضغط «📚 أضف مادتك وكتابك».</p><button class="btn" data-c style="width:100%">حسناً</button></div>`}
 else bx.innerHTML=`<div><h2 style="margin:0 0 4px">📚 اختر الدرس من كتابك</h2><p style="margin:0 0 10px;opacity:.75">تُملأ بيانات الدرس تلقائياً، ويُضاف نص الدرس من الكتاب إلى النص الذي تلصقه في Claude.</p>${B.map(b=>`<div style="margin:0 0 12px"><b>${E(b.sub)} · ${E(b.gr)}</b> <small style="opacity:.7">${E(b.title||'')}</small>${(b.units||[]).length?(b.units||[]).map(u=>`<div style="margin:8px 0 4px;font-weight:800;opacity:.8">${E(u.name)}</div>${u.lessons.map((l,i)=>`<button class="ls ${SEL&&SEL.l===l.id?'on':''}" data-b="${b.id}" data-u="${u.id}" data-l="${l.id}">• ${E(l.name)}${l.p?` <small style="opacity:.6">ص ${l.p}</small>`:''}${l.pdf?' ✔️':''}</button>`).join('')}`).join(''):'<p style="opacity:.7">لم يُضف فهرس هذا الكتاب بعد.</p>'}</div>`).join('')}${SEL?'<button class="btn r" data-clr style="width:100%;margin-bottom:8px">✖️ إلغاء الربط بالكتاب</button>':''}<button class="btn g" data-c style="width:100%">إغلاق</button></div>`;
 bx.addEventListener('click',async e=>{if(e.target===bx||e.target.closest('[data-c]')){bx.remove();return}if(e.target.closest('[data-clr]')){SEL=null;TXT='';sessionStorage.removeItem('tt_sel');bx.remove();chip();return}
  const t=e.target.closest('[data-l]');if(!t)return;const b=B.find(x=>x.id===t.dataset.b),u=b.units.find(x=>x.id===t.dataset.u),L=u.lessons,i=L.findIndex(x=>x.id===t.dataset.l),l=L[i];
  const all=b.units.flatMap(x=>x.lessons),k=all.findIndex(x=>x.id===l.id),nx=all.slice(k+1).find(x=>x.pdf),pt=l.pdf?(nx?Math.max(l.pdf,nx.pdf-1):l.pdf+3):0,np=all.slice(k+1).find(x=>x.p);
  SEL={b:b.id,u:u.id,l:l.id,sub:b.sub,gr:b.gr,grn:grn(b.gr),track:b.track||'',title:b.title||'',term:b.term||'',lang:b.lang||'ar',unit:u.name,lesson:l.name,pf:l.pdf||0,pt,pp:l.p?(np&&np.p>l.p?l.p+'–'+(np.p-1):String(l.p)):''};
  sessionStorage.setItem('tt_sel',JSON.stringify(SEL));await loadTxt();fill();bx.remove();try{render()}catch(e){chip()}});
 document.body.appendChild(bx)}
function boot(){const h=document.querySelector('header .t');const T={plan:'حضّر درسك',test:'ضع اختبارك',dif:'ولّد أوراق العمل',sen:'أصحاب الهمم'};const tb=(location.hash||'').slice(1);if(h){const b=h.querySelector('b');if(b)b.textContent=T[tb]||'The Teachers';h.querySelectorAll('small').forEach(s=>s.style.display='none')}
 const btn=document.createElement('button');btn.id='ttbk';btn.textContent='📚 من كتابي';btn.onclick=pick;document.body.appendChild(btn);fill();chip()}
window.addEventListener('hashchange',()=>location.reload());
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
