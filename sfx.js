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
 function set(v){on=!!v;try{localStorage.setItem(KEY,on?'1':'0')}catch(e){}var b=document.getElementById('sfxb');if(b)b.textContent=on?'🔊':'🔇';if(on){ctx();click()}}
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
