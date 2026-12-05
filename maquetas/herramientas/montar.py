import sys, json, base64
from PIL import Image
D,T,OUT=sys.argv[1:4]
bb=json.load(open(D+'/bbox.json')); P={}
for k,(x0,y0,x1,y1) in bb.items():
    data=base64.b64encode(open(f'{D}/w_{k}.webp','rb').read()).decode()
    P[k]={'src':'data:image/webp;base64,'+data,'x':x0,'y':y0,'w':x1-x0,'h':y1-y0}
s=open(T).read().replace('__PIEZAS__',json.dumps(P,separators=(',',':')))
open(OUT,'w').write(s); print(len(s))
