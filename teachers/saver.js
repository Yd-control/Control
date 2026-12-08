/* شاشة التوقف: بعد دقيقة بلا لمس يظهر الفيديو، ويختفي عند أول لمسة */
(function(){var IDLE=60*1000,last=Date.now(),el=null,ck=0,en=document.documentElement.lang==='en';
 function clock(){if(!el)return;var d=new Date(),h=d.getHours(),m=('0'+d.getMinutes()).slice(-2),D=en?['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']:['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],M=en?['January','February','March','April','May','June','July','August','September','October','November','December']:['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  el.querySelector('.svt').textContent=h+':'+m;el.querySelector('.svd').textContent=D[d.getDay()]+' '+d.getDate()+' '+M[d.getMonth()]}
 function show(){if(el||document.getElementById('splash'))return;el=document.createElement('div');el.id='saver';
  el.innerHTML='<video src="screensaver.mp4" poster="screensaver.jpg" autoplay muted loop playsinline webkit-playsinline></video><div class="svc"><div class="svt"></div><div class="svd"></div></div><div class="svh">'+(en?'Touch to continue':'المس الشاشة للعودة')+'</div>';
  document.body.appendChild(el);var v=el.querySelector('video');v.play&&v.play().catch(function(){});clock();ck=setInterval(clock,10000);requestAnimationFrame(function(){el&&el.classList.add('on')})}
 function hide(e){if(!el)return false;var x=el;el=null;clearInterval(ck);x.classList.remove('on');setTimeout(function(){x.remove()},450);if(e){e.preventDefault();e.stopPropagation()}return true}
 function act(e){if(el&&hide(e))return arm();arm()}
 function arm(){last=Date.now()}
 setInterval(function(){if(!el&&!document.hidden&&Date.now()-last>=IDLE)show()},2000);
 ['pointerdown','keydown','touchstart','wheel'].forEach(function(n){document.addEventListener(n,act,{capture:true,passive:n==='wheel'||n==='touchstart'})});
 document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('#saver')){e.preventDefault();e.stopPropagation()}},true);
 document.addEventListener('scroll',arm,{passive:true,capture:true});
 document.addEventListener('visibilitychange',function(){if(!document.hidden)arm()});
 var st=document.createElement('style');st.textContent='#saver{position:fixed;inset:0;z-index:2000;background:#000;opacity:0;transition:opacity .45s;cursor:pointer}#saver.on{opacity:1}#saver video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#saver .svc{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 9vh);text-align:center;color:#fff;text-shadow:0 2px 18px rgba(0,0,0,.6)}#saver .svt{font:400 clamp(64px,20vw,140px)/1 Lz,Lalezar,Tajawal,system-ui,sans-serif;direction:ltr;letter-spacing:2px}#saver .svd{font:800 clamp(16px,4.6vw,24px) Tj,Tajawal,system-ui,sans-serif;opacity:.9;margin-top:6px}#saver .svh{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 22px);color:rgba(255,230,200,.85);font:800 14px Tj,Tajawal,system-ui,sans-serif;padding:6px 16px;border-radius:999px;background:rgba(0,0,0,.35);border:1px solid rgba(255,170,90,.4);animation:svb 2.4s ease-in-out infinite;white-space:nowrap}@keyframes svb{50%{opacity:.4}}';
 document.head.appendChild(st);arm();
 window.TTSaver={show:show,hide:hide}})();
