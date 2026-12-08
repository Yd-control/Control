/* قارئ ملفات Excel/CSV بدون اتصال — يُرجع شبكة صفوف من أول ورقة */
(function(){
function xl_inf(src){var p=0,bit=0,cnt=0,o=new Uint8Array(src.length*5+1024),ol=0;
 function grow(n){if(ol+n>o.length){var t=new Uint8Array(Math.max(o.length*2,ol+n));t.set(o);o=t}}
 function bits(n){var v=0;for(var i=0;i<n;i++){if(cnt===0){if(p>=src.length)throw new Error('inflate eof');bit=src[p++];cnt=8}v|=(bit&1)<<i;bit>>=1;cnt--}return v}
 function build(l){var c=new Uint16Array(16),s=new Uint16Array(l.length),f=new Uint16Array(16),i;for(i=0;i<l.length;i++)c[l[i]]++;c[0]=0;for(i=1;i<16;i++)f[i]=f[i-1]+c[i-1];for(i=0;i<l.length;i++)if(l[i])s[f[l[i]]++]=i;return{c:c,s:s}}
 function dec(h){var code=0,first=0,index=0;for(var len=1;len<16;len++){code|=bits(1);var count=h.c[len];if(code-count<first)return h.s[index+(code-first)];index+=count;first+=count;first<<=1;code<<=1}throw new Error('inflate code')}
 var LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DE=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
 var fl=null,fd=null;
 function codes(lc,dc){for(;;){var s=dec(lc);if(s<256){grow(1);o[ol++]=s}else if(s===256)return;else{s-=257;if(s>=29)throw new Error('inflate sym');var len=LB[s]+bits(LE[s]),ds=dec(dc),d=DB[ds]+bits(DE[ds]);if(d>ol)throw new Error('inflate dist');grow(len);for(var i=0;i<len;i++){o[ol]=o[ol-d];ol++}}}}
 var last;do{last=bits(1);var t=bits(2);
  if(t===0){cnt=0;var n=src[p]|(src[p+1]<<8);p+=4;grow(n);o.set(src.subarray(p,p+n),ol);ol+=n;p+=n}
  else if(t===1){if(!fl){var l=new Uint8Array(288),i;for(i=0;i<144;i++)l[i]=8;for(;i<256;i++)l[i]=9;for(;i<280;i++)l[i]=7;for(;i<288;i++)l[i]=8;fl=build(l);var dl=new Uint8Array(30);for(i=0;i<30;i++)dl[i]=5;fd=build(dl)}codes(fl,fd)}
  else if(t===2){var nl=bits(5)+257,nd=bits(5)+1,nc=bits(4)+4,ord=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15],ls=new Uint8Array(19),i;for(i=0;i<nc;i++)ls[ord[i]]=bits(3);var ch=build(ls),lens=new Uint8Array(nl+nd),k=0;
   while(k<nl+nd){var s=dec(ch);if(s<16)lens[k++]=s;else{var pv=0,rp;if(s===16){pv=lens[k-1];rp=3+bits(2)}else if(s===17)rp=3+bits(3);else rp=11+bits(7);while(rp--)lens[k++]=pv}}
   codes(build(lens.subarray(0,nl)),build(lens.subarray(nl)))}
  else throw new Error('inflate type')}while(!last);
 return o.subarray(0,ol)}
async function xl_i(u8){try{if(typeof DecompressionStream==='undefined')throw 0;const ds=new DecompressionStream('deflate-raw');const w=ds.writable.getWriter();w.write(u8);w.close();return new Uint8Array(await new Response(ds.readable).arrayBuffer())}catch(e){return xl_inf(u8)}}
function docx_grid(xml){var doc=new DOMParser().parseFromString(xml,'application/xml'),tbs=doc.getElementsByTagName('w:tbl'),grid=[],room='';
 function tx(c){var ps=c.getElementsByTagName('w:p'),o=[];for(var i=0;i<ps.length;i++){var ts=ps[i].getElementsByTagName('w:t'),s='';for(var j=0;j<ts.length;j++)s+=ts[j].textContent;if(s.trim())o.push(s.trim())}return o.join(' ')}
 for(var t=0;t<tbs.length;t++){var trs=tbs[t].getElementsByTagName('w:tr'),rows=[];
  for(var r=0;r<trs.length;r++){var tcs=trs[r].getElementsByTagName('w:tc'),row=[];for(var c=0;c<tcs.length;c++)row.push(tx(tcs[c]));rows.push(row)}
  if(!rows.length)continue;
  if(rows.length===1){var mm=rows[0].join(' ').match(/القاعة\s*[(（]?\s*([^\s)）]+)/);if(mm){room=mm[1];continue}}
  rows.forEach(function(row,i){if(!row.some(function(z){return z}))return;if(room)row=row.concat([i===0?'القاعة':room]);grid.push(row)})}
 if(!grid.length)throw new Error('sheet');return [{name:'docx',grid:grid}]}
async function xl_x(buf){const u=new Uint8Array(buf),dv=new DataView(buf);let e=-1;for(let i=u.length-22;i>=Math.max(0,u.length-70000);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break}
 if(e<0)throw new Error('zip');const cnt=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const ents={};
 for(let k=0;k<cnt;k++){if(dv.getUint32(p,true)!==0x02014b50)break;const meth=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);
  const nm=new TextDecoder().decode(u.subarray(p+46,p+46+nl));ents[nm]={meth,cs,lo};p+=46+nl+el+cl}
 const rd=async nm=>{const t=ents[nm];if(!t)return null;const ln=dv.getUint16(t.lo+26,true),le=dv.getUint16(t.lo+28,true),s=t.lo+30+ln+le,raw=u.subarray(s,s+t.cs);return new TextDecoder().decode(t.meth===0?raw:await xl_i(raw))};
 if(ents['word/document.xml'])return docx_grid(await rd('word/document.xml'));
 if(ents['content.xml']&&!ents['xl/workbook.xml'])return ods_grid(await rd('content.xml'));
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
function csv(t){var L=String(t||'').replace(/^﻿/,'').split(/\r?\n/).filter(function(x){return x.trim()});var S=L.slice(0,30),best=',',bs=-1;
 ['\t',';',',','،','|'].forEach(function(d){var c=S.map(function(l){return l.split(d).length-1}).sort(function(a,b){return a-b}),m=c[Math.floor(c.length/2)]||0;if(m>bs){bs=m;best=d}});
 return L.map(function(l){var out=[],cur='',q=false;for(var i=0;i<l.length;i++){var ch=l[i];if(q){if(ch==='"'){if(l[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}else if(ch==='"'&&!cur.trim())q=true;else if(ch===best){out.push(cur.trim());cur=''}else cur+=ch}out.push(cur.trim());return out})}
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
function ods_grid(xml){var doc=new DOMParser().parseFromString(xml,'application/xml'),T='urn:oasis:names:tc:opendocument:xmlns:table:1.0',out=[];var tbs=doc.getElementsByTagNameNS(T,'table');
 for(var t=0;t<tbs.length;t++){var g=[],rows=tbs[t].getElementsByTagNameNS(T,'table-row');for(var r=0;r<rows.length;r++){var row=[],cs=rows[r].childNodes;for(var c=0;c<cs.length;c++){var e=cs[c];if(e.localName!=='table-cell'&&e.localName!=='covered-table-cell')continue;var n=Math.min(+(e.getAttributeNS(T,'number-columns-repeated')||1),200),v=(e.getAttributeNS('urn:oasis:names:tc:opendocument:xmlns:office:1.0','value')||'');var tx=[].map.call(e.getElementsByTagNameNS('urn:oasis:names:tc:opendocument:xmlns:text:1.0','p'),function(x){return x.textContent}).join(' ');for(var k=0;k<n;k++)row.push((tx||v).trim())}
  while(row.length&&!row[row.length-1])row.pop();if(row.some(Boolean))g.push(row)}if(g.length)out.push({name:tbs[t].getAttributeNS(T,'name')||'',grid:g})}
 if(!out.length)throw new Error('sheet');return out}
function html_grids(t){var d=new DOMParser().parseFromString(t,'text/html'),out=[];d.querySelectorAll('table').forEach(function(tb){var g=[];tb.querySelectorAll('tr').forEach(function(tr){var row=[];tr.querySelectorAll('th,td').forEach(function(c){var n=Math.min(+(c.getAttribute('colspan')||1),50),v=c.textContent.replace(/\s+/g,' ').trim();row.push(v);for(var k=1;k<n;k++)row.push('')});if(row.some(Boolean))g.push(row)});if(g.length)out.push(g)});return out}
function xml2003_grids(t){var d=new DOMParser().parseFromString(t,'application/xml'),out=[];var ws=d.getElementsByTagNameNS('*','Worksheet');for(var w=0;w<ws.length;w++){var g=[],rows=ws[w].getElementsByTagNameNS('*','Row');for(var r=0;r<rows.length;r++){var row=[],ci=0,cs=rows[r].getElementsByTagNameNS('*','Cell');for(var c=0;c<cs.length;c++){var ix=cs[c].getAttribute('ss:Index');if(ix)ci=+ix-1;var dt=cs[c].getElementsByTagNameNS('*','Data')[0];row[ci]=dt?dt.textContent.trim():'';ci++}for(var i=0;i<row.length;i++)if(row[i]==null)row[i]='';if(row.some(Boolean))g.push(row)}if(g.length)out.push(g)}return out}
function decodeTxt(buf){var u=new Uint8Array(buf);if(u[0]===0xFF&&u[1]===0xFE)return new TextDecoder('utf-16le').decode(buf);if(u[0]===0xFE&&u[1]===0xFF)return new TextDecoder('utf-16be').decode(buf);
 var t=new TextDecoder('utf-8').decode(buf);if((t.match(/�/g)||[]).length>3){try{return new TextDecoder('windows-1256').decode(buf)}catch(e){}}return t}
async function anyGrids(f){var buf=await f.arrayBuffer(),g=new Uint8Array(buf.slice(0,8));
 if(g[0]===0x50&&g[1]===0x4b){var sh=await xl_x(buf);return sh.map(function(s){return s.grid})}
 if(g[0]===0xD0&&g[1]===0xCF){if(!window.XLSOld)throw new Error('xls');try{return [XLSOld.parse(buf)]}catch(e){throw new Error('تعذّرت قراءة ملف Excel هذا (قد يكون محمياً بكلمة مرور). افتحه واحفظه بصيغة xlsx ثم أعد المحاولة.')}}
 if(g[0]===0x25&&g[1]===0x50&&g[2]===0x44&&g[3]===0x46)return [await MSFile.read(new File([buf],'f.pdf',{type:'application/pdf'}))];
 var t=decodeTxt(buf),h=t.slice(0,3000);
 if(/<table[\s>]/i.test(t)){var hg=html_grids(t);if(hg.length)return hg}
 if(/<Workbook[\s>]/i.test(h)&&/urn:schemas-microsoft-com:office:spreadsheet/.test(h)){var xg=xml2003_grids(t);if(xg.length)return xg}
 if(/^\s*[\[{]/.test(t)){try{var j=JSON.parse(t),a=Array.isArray(j)?j:(j.list||j.rows||j.data||null);if(Array.isArray(a)&&a.length&&typeof a[0]==='object'){var ks=Object.keys(a[0]);return [[ks].concat(a.map(function(o){return ks.map(function(k){return o[k]==null?'':String(o[k])})}))]}}catch(e){}}
 return [csv(t)]}
window.MSFile={iso:iso,sheets:async function(f){if(/\.pdf$/i.test(f.name)||f.type==='application/pdf')return [await MSFile.read(f)];return anyGrids(f)},read:async function(f,all){if(/\.pdf$/i.test(f.name)||f.type==='application/pdf')return pdfGrid(f).then(function(g){var t=g.map(function(r){return r.join(' ')}).join(' ').replace(/\s/g,''),ok=(t.match(/[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFFA-Za-z0-9.,:;\/\\|()\[\]\-–—_%+@#*؟،!?'"]/g)||[]).length;if(t.length&&ok/t.length<0.8)throw new Error('ملف PDF هذا خطوطه مشفّرة ولا يمكن قراءة نصه (يظهر رموزًا). استخدم نسخة Excel أو Word أو CSV من الملف.');return g});var buf=await f.arrayBuffer(),g=new Uint8Array(buf.slice(0,2));if(g[0]===0x50&&g[1]===0x4b){var sh=await xl_x(buf);if(!sh.length)throw new Error('empty');if(!all)return sh[0].grid;var out=[],h0=null;sh.forEach(function(s,i){s.grid.forEach(function(r,j){if(j===0){if(i===0)h0=r.join('|');else if(r.join('|')===h0)return}out.push(r)})});return out}var G=await anyGrids(new File([buf],f.name||'f',{type:f.type||''}));if(!all||G.length<2)return G[0]||[];var o2=[];G.forEach(function(x){o2=o2.concat(x)});return o2},
 pick:function(cb,label){var i=document.createElement('input');i.type='file';i.onchange=async function(){if(!i.files[0])return;try{cb(await MSFile.read(i.files[0]))}catch(e){alert('تعذّر قراءة الملف: '+e.message)}};i.click()}};
})();
