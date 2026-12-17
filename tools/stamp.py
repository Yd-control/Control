#!/usr/bin/env python3
"""ختم الإصدار قبل كل رفع: python3 tools/stamp.py
يكتب رقم إصدار واحد (وقت الإمارات YYMMDDHHMM) في version.json وفي كل صفحة وملفات sw.js،
ويحدّث ?v= لملفات js/css المحلية، فتتحدّث كل الأجهزة تلقائياً عبر upd.js."""
import re,json,os,datetime
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B=(datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)+datetime.timedelta(hours=4)).strftime('%y%m%d%H%M')
PAGES=['home.html','index.html','zone.html','control/index.html','teachers/index.html','teachers/studio.html']
SWS=['sw.js','control/sw.js','teachers/sw.js']
for p in PAGES:
    f=os.path.join(R,p)
    if not os.path.exists(f):continue
    s=open(f,encoding='utf-8').read();rel='../'*p.count('/')
    meta=f'<meta name="build" content="{B}">'
    if 'name="build"' in s:s=re.sub(r'<meta name="build" content="[^"]*">',meta,s)
    else:s=re.sub(r'<head>',lambda m:'<head>'+meta,s,count=1)
    tag=f'<script src="{rel}upd.js?v={B}"></script>'
    if 'upd.js?v=' in s:s=re.sub(r'<script src="[./]*upd\.js\?v=[^"]*"></script>',tag,s)
    else:s=s.replace('</head>',tag+'</head>',1)
    s=re.sub(r'((?:src|href)="(?!https?:|//|data:)[^"?]+\.(?:js|css|mjs|webmanifest))\?v=[^"]*"',lambda m:m.group(1)+'?v='+B+'"',s)
    open(f,'w',encoding='utf-8').write(s)
for p in SWS:
    f=os.path.join(R,p)
    if not os.path.exists(f):continue
    s=open(f,encoding='utf-8').read()
    s=re.sub(r"const (V|C)='([^']*?)(?:-v?\d+)'",lambda m:f"const {m.group(1)}='{m.group(2)}-{B}'",s,count=1)
    if 'version\\.json' not in s:
        s=s.replace("self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);","self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(/version\\.json$/.test(u.pathname))return;",1)
        s=s.replace("const u=new URL(r.url);if(u.origin!==location.origin)return;","const u=new URL(r.url);if(u.origin!==location.origin)return;if(/version\\.json$/.test(u.pathname))return;",1)
    open(f,'w',encoding='utf-8').write(s)
json.dump({'b':B},open(os.path.join(R,'version.json'),'w'))
print('build',B)
