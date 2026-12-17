/* نغمات مدرستي: نقر وكتابة ونجاح (WebAudio، بلا ملفات) + زر كتم موحّد */
(function(){
 var KEY='ms_sfx',AC=null,last=0,on=true;
 try{on=localStorage.getItem(KEY)!=='0'}catch(e){}
 function ctx(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
 function tone(f,d,type,v,w,f2){if(!on)return;var c=ctx();if(!c)return;try{var o=c.createOscillator(),g=c.createGain(),t=c.currentTime+(w||0);o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v||.12,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.03)}catch(e){}}
 var click=function(){tone(760,.07,'triangle',.13,0,380)};
 var type=function(k){var now=Date.now();if(now-last<35)return;last=now;var s=k==='Backspace'?210:k===' '?300:380+Math.random()*120;tone(s,.035,'square',.035,0,s*.7)};
 var ok=function(){tone(660,.11,'sine',.12);tone(880,.11,'sine',.12,.09);tone(1175,.18,'sine',.12,.18)};
 var warn=function(){tone(300,.14,'triangle',.12,0,220)};
 function set(v){on=!!v;try{localStorage.setItem(KEY,on?'1':'0')}catch(e){}var b=document.getElementById('sfxb');if(b)b.textContent=on?'🔊':'🔇';if(window.MSMusic&&MSMusic.on!==on)MSMusic.setOn(on);if(on){ctx();click()}}
 window.MSFX={click:click,type:type,ok:ok,warn:warn,set:set,get on(){return on},ctx:ctx};
 var BTN='button,.btn,.tile,.ib,.ic,summary,nav button,a.btn,label.l,.chip,.pk button,.hb,.big,.tab,.cat';
 document.addEventListener('pointerdown',function(e){ctx();var t=e.target;if(t&&t.closest&&t.closest(BTN)&&!t.closest('#sfxb'))click()},true);
 document.addEventListener('keydown',function(e){var t=e.target;if(!t||!/^(INPUT|TEXTAREA)$/.test(t.tagName))return;if(e.key.length===1||e.key==='Backspace'||e.key==='Enter')type(e.key)},true);
 /* نغمة نجاح عند ظهور رسالة toast */
 try{new MutationObserver(function(m){for(var i=0;i<m.length;i++)for(var j=0;j<m[i].addedNodes.length;j++){var n=m[i].addedNodes[j];if(n.id==='tst'||(n.querySelector&&n.querySelector('#tst'))){var tx=(n.textContent||'');(/✓|تم|جاهز|saved|ready/i.test(tx))?ok():null}}}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
 function btn(){if(document.getElementById('sfxb')||document.getElementById('snd'))return;var h=document.querySelector('header');if(!h)return;var b=document.createElement('button');b.id='sfxb';b.type='button';b.className='ib';b.setAttribute('data-noi','1');b.title='الأصوات / Sounds';b.textContent=on?'🔊':'🔇';b.onclick=function(){set(!on)};var th=document.getElementById('thm');if(th&&th.parentNode===h)h.insertBefore(b,th);else h.appendChild(b)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',btn);else btn();
 setTimeout(btn,600);
})();
/* موسيقى الخلفية: تبدأ من الافتتاحية وتستمر عبر الصفحات حتى الخروج؛ كتم وتبديل المقطع */
(function(){
 var TR=[{id:'uae',ar:'🇦🇪 موسيقى إماراتية',en:'🇦🇪 Emirati music',src:'music/emirati.mp3'},{id:'sax',ar:'🎷 ساكسفون',en:'🎷 Saxophone',src:'music/saxophone.mp3'}];
 var K={on:'ms_mon',tr:'ms_mtrack',pos:'ms_mpos'},VOL=.5,au=null,wantPlay=false,fadeT=null,err=false,vv=0,dbg='';
 function g(k,d){try{var v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}}
 function s(k,v){try{localStorage.setItem(k,v)}catch(e){}}
 var on=g(K.on,'1')!=='0',tid=g(K.tr,'uae');if(!TR.some(function(t){return t.id===tid}))tid='uae';
 var L=g('ms_lang','ar')==='en'?'en':'ar';
 function tr(){return TR.filter(function(t){return t.id===tid})[0]}
 var SCR=(document.currentScript&&document.currentScript.src)||location.href,ROOT=new URL(/\/control\/[^\/]*$/.test(new URL(SCR).pathname)?'../':'./',SCR).href;
 var base='',ALL=[];
 function fsrc(b){return new URL(b+tr().src.replace(/^music\//,''),ROOT).href}
 function make(tried){if(au)return au;tried=tried||[];var b=base,a=new Audio(fsrc(b));au=a;ALL.push(a);a.loop=true;a.preload='auto';a.volume=0;vv=0;a.setAttribute('playsinline','');
  a.onerror=function(){if(au!==a)return;dbg+=(dbg?' | ':'')+'e'+(a.error?a.error.code:'?')+' '+a.src.split('/').slice(-2).join('/');tried.push(b);var nb=['','music/'].filter(function(x){return tried.indexOf(x)<0})[0];
   if(nb!==undefined){base=nb;s('ms_mbase',nb);au=null;try{a.pause()}catch(e){}make(tried);if(au&&on&&wantPlay){try{au.volume=1}catch(e){}var q=au.play();if(q&&q.catch)q.catch(function(){})}return}
   err=true;au=null;ui()};
  try{var p=JSON.parse(g(K.pos,'null'));if(p&&p.t===tid&&Date.now()-p.ts<20000){au.addEventListener('loadedmetadata',function(){try{au.currentTime=Math.min(p.p,Math.max(0,au.duration-1))}catch(e){}},{once:true})}}catch(e){}
  return au}
 function fade(to,ms,done){clearInterval(fadeT);if(!au)return;var step=(to-vv)/(ms/50);fadeT=setInterval(function(){if(!au){clearInterval(fadeT);return}var v=vv+step;vv=v;if((step>0&&v>=to)||(step<=0&&v<=to)){v=to;clearInterval(fadeT);if(done)done()}try{au.volume=Math.max(0,Math.min(1,v))}catch(e){}},50)}
 function play(){wantPlay=true;if(!on)return;make();if(!au)return;try{au.muted=false}catch(e){}var p=au.play();if(p&&p.then)p.then(function(){fade(VOL,1600)}).catch(function(){})}
 function pause(){savePos();clearInterval(fadeT);ALL.forEach(function(a){try{a.muted=true;a.pause();a.onerror=null;a.removeAttribute('src');a.load()}catch(e){}});ALL=[];au=null}
 function savePos(){if(au&&!au.paused)s(K.pos,JSON.stringify({t:tid,p:au.currentTime,ts:Date.now()}))}
 function setOn(v){on=!!v;s(K.on,on?'1':'0');if(on){play()}else{wantPlay=false;pause()}ui()}
 function setTrack(id){err=false;if(id===tid&&au){return}tid=id;s(K.tr,id);var was=au&&!au.paused;if(au){try{au.pause()}catch(e){}au=null}s(K.pos,'null');if(on){wantPlay=true;make();if(au){var p=au.play();if(p&&p.then)p.then(function(){fade(VOL,1200)}).catch(function(){})}}ui()}
 window.MSMusic={play:play,pause:pause,setOn:setOn,setTrack:setTrack,get on(){return on},get track(){return tid},get audio(){return au},tracks:TR};
 /* إيقاف عند الخروج أو إخفاء التطبيق واستئناف عند العودة */
 document.addEventListener('visibilitychange',function(){if(document.hidden){savePos();if(au)try{au.pause()}catch(e){}}else if(on&&wantPlay){play();arm()}});
 addEventListener('pagehide',function(){savePos();if(au)try{au.pause()}catch(e){}});
 setInterval(savePos,1500);
 /* بدء/استئناف: عند أول لمسة (متطلب المتصفحات) ثم تلقائياً بعد الانتقال بين الصفحات */
 var armed=false;function arm(){if(armed)return;armed=true;var E=['touchend','click','pointerup','keydown','pointerdown','touchstart'];function done(){E.forEach(function(x){document.removeEventListener(x,h,true)});armed=false}
  var h=function(ev){if(ev&&ev.target&&ev.target.closest&&ev.target.closest('#musb,#musm'))return;if(!on){done();return}if(au&&!au.paused){done();return}wantPlay=true;make();if(!au)return;try{au.muted=false;au.volume=Math.max(au.volume,.05)}catch(e){}var p;try{p=au.play()}catch(e){return}if(p&&p.then)p.then(function(){fade(VOL,1600);done()}).catch(function(){});else done()};E.forEach(function(x){document.addEventListener(x,h,true)})}
 function boot(){var p=null;try{p=JSON.parse(g(K.pos,'null'))}catch(e){}var inSplash=!!document.getElementById('msSplash');if(inSplash&&tid!=='uae'){tid='uae';s(K.tr,'uae');s(K.pos,'null');if(au){try{au.pause()}catch(e){}au=null}}if(on){wantPlay=true;arm();make();if(au){var q=au.play();if(q&&q.then)q.then(function(){fade(VOL,1600)}).catch(function(){})}}}
 /* واجهة: زر 🎵 وقائمة */
 function ui(){var b=document.getElementById('musb');if(b)b.textContent=err?'⚠️':(on?'🎵':'🔇');var m=document.getElementById('musm');if(m)fill(m)}
 function fill(m){var h='';if(err)h+='<div style="padding:8px 12px;font-size:12px;color:#b91c1c">'+(L==='en'?'Music files not found — upload the music folder (music/emirati.mp3, music/saxophone.mp3)':'ملفات الموسيقى غير موجودة — ارفع مجلد music (music/emirati.mp3 و music/saxophone.mp3)')+'</div>';TR.forEach(function(t){h+='<button type="button" data-t="'+t.id+'" class="'+(t.id===tid?'on':'')+'">'+(t.id===tid?'✓ ':'')+t[L]+'</button>'});h+='<button type="button" data-o="1">'+(on?(L==='en'?'🔇 Mute music':'🔇 كتم الموسيقى'):(L==='en'?'🎵 Turn music on':'🎵 تشغيل الموسيقى'))+'</button>';h+='<div style="padding:4px 12px;font-size:10px;opacity:.5;text-align:center">sfx v74 · '+(on?'on':'off')+' · '+tid+(au?(au.paused?' · paused':' · playing'):' · no-audio')+(dbg?' · '+dbg:'')+'</div>';m.innerHTML=h}
 function btn(){if(document.getElementById('musb'))return;var h=document.querySelector('header');if(!h)return;var anchor=document.getElementById('sfxb')||document.getElementById('snd');var host=anchor?anchor.parentNode:h;var b=document.createElement('button');b.id='musb';b.type='button';b.className=(anchor&&anchor.className)||'ib';b.setAttribute('data-noi','1');b.title='الموسيقى / Music';b.textContent=on?'🎵':'🔇';
  var m=document.createElement('div');m.id='musm';m.setAttribute('data-noi','1');m.hidden=true;document.body.appendChild(m);
  b.onclick=function(e){e.stopPropagation();fill(m);var r=b.getBoundingClientRect();m.style.top=(r.bottom+8)+'px';m.style[L==='en'?'left':'right']=Math.max(8,L==='en'?r.left:innerWidth-r.right)+'px';err=false;if(!m.hidden){m.hidden=true;return}if(on&&(!au||au.paused))play();m.hidden=false;fill(m);clearTimeout(window.__mt);window.__mt=setTimeout(function(){m.hidden=true},6000)};
  m.onclick=function(e){e.stopPropagation();clearTimeout(window.__mt);window.__mt=setTimeout(function(){m.hidden=true},6000);var t=e.target.closest('button');if(!t)return;if(t.dataset.t){setTrack(t.dataset.t);if(!on)setOn(true)}else if(t.dataset.o){setOn(!on)}fill(m)};
  document.addEventListener('click',function(e){if(!m.hidden&&!m.contains(e.target))m.hidden=true});
  host.insertBefore(b,anchor||null)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){btn();boot()});else{btn();boot()}
 setTimeout(btn,700);
})();
