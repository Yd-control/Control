/* قارئ ملفات Excel القديمة (.xls / BIFF8) داخل المتصفح — بلا أي مكتبة خارجية */
(function(){
function u16(b,o){return b[o]|(b[o+1]<<8)}function u32(b,o){return (b[o]|(b[o+1]<<8)|(b[o+2]<<16)|(b[o+3]<<24))>>>0}
function cfb(buf){var b=new Uint8Array(buf);
 if(u32(b,0)!==0xE011CFD0||u32(b,4)!==0xE11AB1A1)throw new Error('ليس ملف xls صالحاً');
 var ss=1<<u16(b,30),ms=1<<u16(b,32),nF=u32(b,44),dirS=u32(b,48),mCut=u32(b,56),mfS=u32(b,60),nMF=u32(b,64),dS=u32(b,68),nD=u32(b,72);
 var sec=function(i){var o=(i+1)*ss;return b.subarray(o,o+ss)};
 var difat=[];for(var i=0;i<109;i++){var v=u32(b,76+i*4);if(v<0xFFFFFFFA)difat.push(v)}
 var d=dS;for(var k=0;k<nD&&d<0xFFFFFFFA;k++){var s=sec(d);for(var j=0;j<ss/4-1;j++){var v2=u32(s,j*4);if(v2<0xFFFFFFFA)difat.push(v2)}d=u32(s,ss-4)}
 var fat=[];difat.forEach(function(x){var s=sec(x);for(var j=0;j<ss/4;j++)fat.push(u32(s,j*4))});
 function chain(st,tbl){var o=[],c=st,g=0;while(c<0xFFFFFFFA&&g++<1e6){o.push(c);c=tbl[c]}return o}
 function read(st,size,tbl,get,sz){var ch=chain(st,tbl),out=new Uint8Array(ch.length*sz);ch.forEach(function(c,i){out.set(get(c),i*sz)});return size!=null?out.subarray(0,size):out}
 var dir=read(dirS,null,fat,sec,ss),ents=[];
 for(var p=0;p+128<=dir.length;p+=128){var nl=u16(dir,p+64),nm='';for(var q=0;q<nl/2-1;q++)nm+=String.fromCharCode(u16(dir,p+q*2));ents.push({n:nm,t:dir[p+66],st:u32(dir,p+116),sz:u32(dir,p+120)})}
 var root=ents[0],mini=null,miniFat=null;
 function stream(e){if(e.sz<mCut){if(!mini){mini=read(root.st,root.sz,fat,sec,ss);var mf=read(mfS,null,fat,sec,ss),n=mf.length/4;miniFat=[];for(var i=0;i<n;i++)miniFat.push(u32(mf,i*4))}
   return read(e.st,e.sz,miniFat,function(c){return mini.subarray(c*ms,c*ms+ms)},ms)}
  return read(e.st,e.sz,fat,sec,ss)}
 var wb=ents.find(function(e){return e.t===2&&(e.n==='Workbook'||e.n==='Book')});if(!wb)throw new Error('لا توجد ورقة عمل داخل الملف');
 return stream(wb)}
function rk(v){var n;if(v&2)n=v>>2;else{var t=new DataView(new ArrayBuffer(8));t.setUint32(4,(v&0xFFFFFFFC)>>>0,true);n=t.getFloat64(0,true)}return (v&1)?n/100:n}
function recs(w){var o=[],p=0;while(p+4<=w.length){var t=u16(w,p),l=u16(w,p+2);o.push([t,p+4,l]);p+=4+l}return o}
function readSst(w,rs,i0){
 // نجمع بيانات SST مع CONTINUE بحدود القطع
 var parts=[],i=i0;parts.push(w.subarray(rs[i][1],rs[i][1]+rs[i][2]));i++;
 while(i<rs.length&&rs[i][0]===0x3C){parts.push(w.subarray(rs[i][1],rs[i][1]+rs[i][2]));i++}
 var pi=0,po=8,cur=parts[0],out=[],total=u32(parts[0],4);
 function next(){pi++;cur=parts[pi];po=0}
 function byte(){if(po>=cur.length)next();return cur[po++]}
 function rd16(){var a=byte(),b2=byte();return a|(b2<<8)}
 function rd32(){var a=rd16(),b2=rd16();return (a|(b2<<16))>>>0}
 for(var k=0;k<total&&pi<parts.length;k++){
  var cc=rd16(),fl=byte(),rich=0,ext=0;if(fl&8)rich=rd16();if(fl&4)ext=rd32();
  var s='',wide=fl&1,left=cc;
  while(left>0){if(po>=cur.length){next();wide=cur[po++]&1}
   var avail=cur.length-po,per=wide?2:1,take=Math.min(left,Math.floor(avail/per));
   if(take===0){next();wide=cur[po++]&1;continue}
   for(var j=0;j<take;j++){s+=wide?String.fromCharCode(cur[po]|(cur[po+1]<<8)):String.fromCharCode(cur[po]);po+=per}
   left-=take}
  var skip=rich*4+ext;while(skip>0){if(po>=cur.length)next();var a2=Math.min(skip,cur.length-po);po+=a2;skip-=a2}
  out.push(s)}
 return out}
function parse(buf){var w=cfb(buf),rs=recs(w),sst=[],cells={},sheet=-1,mr=0,mc=0,subs=0,first=null;
 // أول ورقة فقط
 var inSheet=false,bofN=0;
 for(var i=0;i<rs.length;i++){var t=rs[i][0],o=rs[i][1],l=rs[i][2];
  if(t===0xFC)sst=readSst(w,rs,i);
  else if(t===0x809){bofN++;if(bofN===2)inSheet=true}
  else if(t===0x0A){if(inSheet)break}
  else if(inSheet){
   var r,c,v;
   if(t===0xFD){r=u16(w,o);c=u16(w,o+2);v=sst[u32(w,o+6)]}
   else if(t===0x27E){r=u16(w,o);c=u16(w,o+2);v=rk(u32(w,o+6))}
   else if(t===0xBD){r=u16(w,o);var c0=u16(w,o+2),n=(l-6)/6;for(var k=0;k<n;k++){put(r,c0+k,rk(u32(w,o+4+k*6+2)))}continue}
   else if(t===0x203){r=u16(w,o);c=u16(w,o+2);v=new DataView(w.buffer,w.byteOffset+o+6,8).getFloat64(0,true)}
   else if(t===0x204){r=u16(w,o);c=u16(w,o+2);var n2=u16(w,o+6),f=w[o+8]&1;v='';for(var q=0;q<n2;q++)v+=f?String.fromCharCode(u16(w,o+9+q*2)):String.fromCharCode(w[o+9+q]);}
   else continue;
   put(r,c,v)}}
 function put(r,c,v){(cells[r]||(cells[r]={}))[c]=v;if(r>mr)mr=r;if(c>mc)mc=c}
 var g=[];for(var r2=0;r2<=mr;r2++){var row=[];for(var c2=0;c2<=mc;c2++){var x=cells[r2]&&cells[r2][c2];row.push(x==null?'':x)}g.push(row)}
 return g}
window.XLSOld={read:async function(f){return parse(await f.arrayBuffer())},parse:parse};
})();
