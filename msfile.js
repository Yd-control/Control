/* قارئ ملفات Excel/CSV بدون اتصال — يُرجع شبكة صفوف من أول ورقة */
(function(){
async function xl_i(u8){const ds=new DecompressionStream('deflate-raw');const w=ds.writable.getWriter();w.write(u8);w.close();return new Uint8Array(await new Response(ds.readable).arrayBuffer())}
async function xl_x(buf){const u=new Uint8Array(buf),dv=new DataView(buf);let e=-1;for(let i=u.length-22;i>=Math.max(0,u.length-70000);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break}
 if(e<0)throw new Error('zip');const cnt=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const ents={};
 for(let k=0;k<cnt;k++){if(dv.getUint32(p,true)!==0x02014b50)break;const meth=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);
  const nm=new TextDecoder().decode(u.subarray(p+46,p+46+nl));ents[nm]={meth,cs,lo};p+=46+nl+el+cl}
 const rd=async nm=>{const t=ents[nm];if(!t)return null;const ln=dv.getUint16(t.lo+26,true),le=dv.getUint16(t.lo+28,true),s=t.lo+30+ln+le,raw=u.subarray(s,s+t.cs);return new TextDecoder().decode(t.meth===0?raw:await xl_i(raw))};
 const dp=new DOMParser(),ss=[];const sx=await rd('xl/sharedStrings.xml');
 if(sx){dp.parseFromString(sx,'application/xml').querySelectorAll('si').forEach(si=>{ss.push([...si.querySelectorAll('t')].map(t=>t.textContent).join(''))})}
 let list=[];try{const wb=await rd('xl/workbook.xml'),rl=await rd('xl/_rels/workbook.xml.rels');if(wb&&rl){const rel={};dp.parseFromString(rl,'application/xml').querySelectorAll('Relationship').forEach(r=>{rel[r.getAttribute('Id')]=r.getAttribute('Target')});
  dp.parseFromString(wb,'application/xml').querySelectorAll('sheet').forEach(sh=>{if(sh.getAttribute('state')==='hidden')return;let t=rel[sh.getAttribute('r:id')]||'';if(!t)return;t=t.replace(/^\/?(xl\/)?/,'');list.push({name:sh.getAttribute('name')||'',path:'xl/'+t})})}}catch(er){list=[]}
 if(!list.length)list=Object.keys(ents).filter(n=>/^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort((a,b)=>parseInt(a.match(/\d+/)[0])-parseInt(b.match(/\d+/)[0])).map((n,i)=>({name:'ورقة '+(i+1),path:n}));
 if(!list.length)throw new Error('sheet');const out=[];
 for(const sh of list){const x=await rd(sh.path);if(!x)continue;const doc=dp.parseFromString(x,'application/xml'),grid=[];
  doc.querySelectorAll('row').forEach(r=>{const cells=[];r.querySelectorAll('c').forEach(c=>{const ref=c.getAttribute('r')||'',m=ref.match(/^([A-Z]+)/);let ci=0;if(m)for(const ch of m[1])ci=ci*26+ch.charCodeAt(0)-64;ci=Math.max(0,ci-1);
   const t=c.getAttribute('t'),v=c.querySelector('v');let val='';if(t==='s'&&v)val=ss[+v.textContent]||'';else if(t==='inlineStr')val=[...c.querySelectorAll('t')].map(z=>z.textContent).join('');else if(v)val=v.textContent;cells[ci]=String(val).replace(/[\t\r\n]+/g,' ').trim()});
   const a=[];for(let i=0;i<cells.length;i++)a.push(cells[i]||'');if(a.some(z=>z))grid.push(a)});
  if(grid.length)out.push({name:sh.name,grid})}
 return out}
function csv(t){var L=String(t||'').split(/\r?\n/).filter(function(x){return x.trim()});var d=L.some(function(l){return l.indexOf('\t')>-1})?'\t':(L.some(function(l){return l.indexOf(';')>-1})?';':(L.some(function(l){return l.indexOf('،')>-1&&l.indexOf(',')<0})?'،':','));return L.map(function(l){return l.split(d).map(function(x){return x.trim().replace(/^"|"$/g,'')})})}
function iso(v){v=String(v==null?'':v).trim().replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)});if(/^\d{4}-\d\d-\d\d/.test(v))return v.slice(0,10);var m=v.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);if(m)return m[3]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[1]).slice(-2);if(/^\d{5}(\.\d+)?$/.test(v)){var d=new Date(Date.UTC(1899,11,30)+Math.floor(+v)*864e5);return d.toISOString().slice(0,10)}return ''}


var AR=/[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
function cellText(p){var ar=p.some(function(i){return AR.test(i.s)});if(!ar){var o='';p.forEach(function(i,k){if(k){var g=i.x-(p[k-1].x+p[k-1].w);o+=(g>i.h*.25?' ':'')}o+=i.s});return o.normalize('NFKC').replace(/\s+/g,' ').trim()}
 var d=p.slice().reverse(),t=[],pv=null;d.forEach(function(i){var g=pv?pv.x-(i.x+i.w):0;t.push({s:i.s,sp:pv&&g>i.h*.25,dg:/^[\d.,:\/-]+$/.test(i.s.trim())});pv=i});
 var o='',k=0;while(k<t.length){if(t[k].dg){var j=k;while(j<t.length&&t[j].dg)j++;var run=t.slice(k,j).reverse();run.forEach(function(r,q){o+=((q===0&&t[k].sp)?' ':'')+r.s});k=j}else{o+=(t[k].sp?' ':'')+t[k].s;k++}}
 return o.normalize('NFKC').replace(/\s+/g,' ').trim()}
async function pdfGrid(f){var base=(document.currentScript&&document.currentScript.src)||'';var pre='lib/',lib;try{lib=await import(new URL(pre+'pdf.min.mjs',location.href).href)}catch(e){pre='';lib=await import(new URL('pdf.min.mjs',location.href).href)}lib.GlobalWorkerOptions.workerSrc=new URL(pre+'pdf.worker.min.mjs',location.href).href;
 var doc=await lib.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise,grid=[];
 for(var pn=1;pn<=doc.numPages;pn++){var pg=await doc.getPage(pn),tc=await pg.getTextContent(),its=tc.items.filter(function(i){return i.str&&i.str.trim()}).map(function(i){return{s:i.str,x:i.transform[4],y:i.transform[5],w:i.width,h:Math.abs(i.transform[3])||10}});
  its.sort(function(a,b){return b.y-a.y||a.x-b.x});var rows=[];its.forEach(function(it){var r=rows[rows.length-1];if(r&&Math.abs(r.y-it.y)<Math.max(3,it.h*.4))r.it.push(it);else rows.push({y:it.y,it:[it]})});
  rows.forEach(function(r){r.it.sort(function(a,b){return a.x-b.x});var cells=[],cur=null;r.it.forEach(function(it){if(cur&&it.x-(cur.x2)<Math.max(it.h*0.9,6)){cur.p.push(it);cur.x2=Math.max(cur.x2,it.x+it.w)}else{cur={p:[it],x2:it.x+it.w};cells.push(cur)}});
   var out=cells.map(function(c){return cellText(c.p)});
   var arRow=r.it.filter(function(i){return AR.test(i.s)}).length>r.it.length/2;if(arRow)out.reverse();grid.push(out)})}
 return grid.filter(function(r){return r.some(Boolean)})}
window.MSFile={iso:iso,read:async function(f,all){if(/\.pdf$/i.test(f.name)||f.type==='application/pdf')return pdfGrid(f).then(function(g){var t=g.map(function(r){return r.join(' ')}).join(' ').replace(/\s/g,''),ok=(t.match(/[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFFA-Za-z0-9.,:;\/\\|()\[\]\-–—_%+@#*؟،!?'"]/g)||[]).length;if(t.length&&ok/t.length<0.8)throw new Error('ملف PDF هذا خطوطه مشفّرة ولا يمكن قراءة نصه (يظهر رموزًا). استخدم نسخة Excel أو Word أو CSV من الملف.');return g});var buf=await f.arrayBuffer(),g=new Uint8Array(buf.slice(0,2));if(g[0]===0x50&&g[1]===0x4b){var sh=await xl_x(buf);if(!sh.length)throw new Error('empty');if(!all)return sh[0].grid;var out=[],h0=null;sh.forEach(function(s,i){s.grid.forEach(function(r,j){if(j===0){if(i===0)h0=r.join('|');else if(r.join('|')===h0)return}out.push(r)})});return out}if(/\.xls$/i.test(f.name)&&g[0]===0xD0)throw new Error('احفظ الملف بصيغة xlsx أو csv (xls القديمة غير مدعومة)');return csv(new TextDecoder('utf-8').decode(buf))},
 pick:function(cb,label){var i=document.createElement('input');i.type='file';i.onchange=async function(){if(!i.files[0])return;try{cb(await MSFile.read(i.files[0]))}catch(e){alert('تعذّر قراءة الملف: '+e.message)}};i.click()}};
})();
