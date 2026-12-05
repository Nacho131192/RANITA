import sys, json
from PIL import Image, ImageDraw, ImageChops, ImageFilter
D=sys.argv[1]
im=Image.open(D+'/orig.jpg').convert('RGB'); W,H=im.size
# Fondo: casi blanco y conectado con el borde
px=im.load()
bg=Image.new('L',(W,H),0); b=bg.load()
from collections import deque
def white(x,y):
    r,g,bb=px[x,y]; return min(r,g,bb)>232 and max(r,g,bb)-min(r,g,bb)<22
seen=set()
for y in range(H):
    for x in range(W):
        if (x,y) in seen or not white(x,y): continue
        comp=[(x,y)];seen.add((x,y));i=0
        while i<len(comp):
            cx,cy=comp[i];i+=1
            for nx,ny in ((cx+1,cy),(cx-1,cy),(cx,cy+1),(cx,cy-1)):
                if 0<=nx<W and 0<=ny<H and (nx,ny) not in seen and white(nx,ny):
                    seen.add((nx,ny));comp.append((nx,ny))
        if len(comp)>=300:
            for c in comp: b[c]=255
fg=ImageChops.invert(bg).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.7))
P=json.load(open(D+'/poly.json'))
order=['forearmL','forearmR','upperL','upperR','torso','legs','trailL','trailR','back']
taken=Image.new('L',(W,H),0)
info={}
for k in order:
    m=Image.new('L',(W,H),0)
    if k=='back': ImageDraw.Draw(m).rectangle([0,0,W,720],fill=255)
    else: ImageDraw.Draw(m).polygon([tuple(p) for p in P[k]],fill=255)
    if k=='legs':
        arms=Image.new('L',(W,H),0)
        for q in ('forearmL','forearmR'): ImageDraw.Draw(arms).polygon([tuple(t) for t in P[q]],fill=255)
        m=ImageChops.subtract(m,arms)
    else: m=ImageChops.subtract(m,taken)
    taken=ImageChops.lighter(taken,m)
    a=ImageChops.multiply(m.filter(ImageFilter.GaussianBlur(.6)),fg)
    wk=im.convert('RGB').split(); mn=ImageChops.darker(ImageChops.darker(wk[0],wk[1]),wk[2])
    wa=mn.point(lambda v:max(0,min(255,int((250-v)*255/16))))
    a=ImageChops.multiply(a,wa)
    piece=im.copy(); piece.putalpha(a)
    bb=a.point(lambda v:255 if v>8 else 0).getbbox()
    piece=piece.crop(bb); piece.save(f'{D}/p_{k}.png'); info[k]=bb
json.dump(info,open(D+'/bbox.json','w'))
# Vista de control: cada pieza tintada sobre cuadros
chk=Image.new('RGB',(W,H),(255,255,255)); d=ImageDraw.Draw(chk)
for x in range(0,W,16):
    for y in range(0,H,16):
        if (x//16+y//16)%2: d.rectangle([x,y,x+15,y+15],fill=(225,225,225))
cols={'forearmL':(255,0,0),'forearmR':(255,120,0),'upperL':(0,160,0),'upperR':(0,200,200),'torso':(0,0,255),'legs':(160,0,200),'trailL':(120,80,0),'trailR':(120,80,0),'back':(0,0,0)}
for k in order:
    p=Image.open(f'{D}/p_{k}.png'); bb=info[k]
    t=Image.new('RGB',p.size,cols[k]); t=Image.blend(p.convert('RGB'),t,.35); t.putalpha(p.getchannel('A'))
    chk.paste(t,bb[:2],t)
chk.save(D+'/control.png'); print(info)
