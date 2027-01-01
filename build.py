import json,re
S='/mnt/user-data/outputs/iphone-src/';O='/mnt/user-data/outputs/tracker-test/'
r=lambda p:open(p).read()
old=r('/mnt/user-data/outputs/chastity-tracker/app.js')
A=json.JSONDecoder().raw_decode(old[old.index('const ACH=')+10:])[0]
A=[a for a in A if not re.search('edge|ruined|denied_week',a[0])]
for a in A: a[5]=[k for k in a[5] if any(b[0]==k for b in A)]
orig=old[old.index('function originals(){'):old.index('const failDates')]
tiles=r(S+'tiles.js');consts=tiles[tiles.index("const FLAKE"):tiles.index("{const before=month")]
ice=r(S+'ice.js');ice=ice[:ice.index('{const before=month')]
lines=r(S+'lines.js');lines=lines[:lines.index('const WIFE=')]
js='const ACH='+json.dumps(A,ensure_ascii=False)+';\n'+orig+consts+ice+lines+r('app.js')
import base64
face=lambda n,f,w,s:f"@font-face{{font-family:'{n}';font-weight:{w};font-style:{s};src:url(data:font/woff2;base64,{base64.b64encode(open('fonts/'+f+'.woff2','rb').read()).decode()})}}\n"
fonts=face('Outfit','outfit-latin-400-normal',400,'normal')+face('Outfit','outfit-latin-600-normal',600,'normal')+face('Playfair Display','playfair-display-latin-500-italic',500,'italic')
css=fonts+r('app.css')+r(S+'tiles.css')
js=re.sub(r'\b([Oo])rgasm(s?)(-free)?\b',lambda m:('S' if m[1]=='O' else 's')+'issygasm'+m[2]+(m[3] or ''),js[:js.index('const LINES')])+js[js.index('const LINES'):js.index('const $=')]+re.sub(r'\borgasm(s?)\b',r'sissygasm\1',js[js.index('const $='):])
open(O+'index.html','w').write(r('page.html').replace('/*CSS*/',css).replace('/*JS*/',js))
open(O+'manifest.webmanifest','w').write(r('/mnt/user-data/outputs/iphone-app/manifest.webmanifest').replace('My Tracker','Tracker Test'))
open(O+'sw.js','w').write(r('/mnt/user-data/outputs/iphone-app/sw.js').replace('tracker-v1','tracker-test-v1'))
