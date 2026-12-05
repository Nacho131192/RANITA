# Recorta el dibujo en piezas, quita el humo y rellena lo que queda oculto.
import sys, json
import numpy as np, cv2
D=sys.argv[1]
img=cv2.imread(D+'/orig.jpg'); H,W=img.shape[:2]
P=json.load(open(D+'/piezas.json'))
def poly(pts):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.array(pts,np.int32)],255); return m
mn=img.min(axis=2).astype(np.int32); mx=img.max(axis=2).astype(np.int32)
# 1) Papel: casi blanco y poco color (zonas grandes)
white=((mn>232)&(mx-mn<22)).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(white,connectivity=4)
paper=np.isin(lab,[i for i in range(1,n) if st[i,4]>=300]).astype(np.uint8)*255
fg=cv2.GaussianBlur(cv2.dilate(255-paper,np.ones((3,3),np.uint8)),(0,0),.7).astype(np.float32)/255
fade=np.clip((250-mn)/16,0,1)            # lo casi blanco se vuelve transparente
# 2) Humo: manchas oscuras gruesas (los contornos son finos y desaparecen al «abrir»)
dark=(mn<105).astype(np.uint8)*255
k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11))
smoke=cv2.morphologyEx(dark,cv2.MORPH_OPEN,k)
smoke=cv2.bitwise_and(smoke,poly(P['zonaHumo'])) if 'zonaHumo' in P else smoke
smoke=cv2.dilate(smoke,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))
body=img.copy()
# Humo encima de la pierna derecha: se reconstruye la piel y se redibuja el contorno
inside=cv2.bitwise_and(smoke,poly(P['piernaD']))
body=cv2.inpaint(body,inside,9,cv2.INPAINT_TELEA)
for line in P['contornos']:
    cv2.polylines(body,[np.array(line,np.int32)],False,(42,36,40),5,cv2.LINE_AA)
gone=cv2.bitwise_and(smoke,255-poly(P['piernaD']))
alpha=fg*fade*(1-gone.astype(np.float32)/255)
skin=np.array([222,204,186],np.uint8)   # BGR del gris azulado de la piel
def cap(c,r,shade):
    m=np.zeros((H,W,4),np.uint8)
    cv2.circle(m,tuple(c),r,(int(skin[0]*shade),int(skin[1]*shade),int(skin[2]*shade),255),-1,cv2.LINE_AA)
    cv2.circle(m,tuple(c),r,(42,36,40,255),5,cv2.LINE_AA)
    return m
order=['forearmL','forearmR','upperL','upperR','torso','legs']
taken=np.zeros((H,W),np.uint8); out={}
for k in order:
    m=poly(P[k])
    if k=='legs': m=cv2.bitwise_and(m,255-poly(P['forearmL']));m=cv2.bitwise_and(m,255-poly(P['forearmR']))
    else: m=cv2.bitwise_and(m,255-taken)
    taken=cv2.bitwise_or(taken,m)
    a=cv2.GaussianBlur(m,(0,0),.6).astype(np.float32)/255*alpha
    rgba=np.dstack([body,(a*255).astype(np.uint8)])
    if k=='torso':  # contorno del costado, que queda a la vista al levantar los brazos
        lay=np.zeros_like(rgba)
        for line in P['costados']: cv2.polylines(lay,[np.array(line,np.int32)],False,(42,36,40,255),5,cv2.LINE_AA)
        rgba=over(lay,rgba) if False else rgba
        for line in P['costados']: cv2.polylines(rgba,[np.array(line,np.int32)],False,(42,36,40,255),5,cv2.LINE_AA)
    if k in('upperL','upperR'):   # bolas de hombro y codo detrás del brazo
        s=k[-1]; base=np.zeros_like(rgba)
        for c,r,sh in P['caps'+s]:
            cp=cap(c,r,sh); msk=cp[:,:,3:]>0; base=np.where(msk,cp,base)
        fa=rgba[:,:,3:].astype(np.float32)/255
        comp=(rgba[:,:,:3]*fa+base[:,:,:3]*(1-fa)).astype(np.uint8)
        al=np.maximum(rgba[:,:,3],base[:,:,3])
        rgba=np.dstack([comp,al])
    ys,xs=np.where(rgba[:,:,3]>8); x0,y0,x1,y1=xs.min(),ys.min(),xs.max()+1,ys.max()+1
    piece=rgba[y0:y1,x0:x1]
    cv2.imwrite(f'{D}/w_{k}.webp',piece,[cv2.IMWRITE_WEBP_QUALITY,90]); cv2.imwrite(f'{D}/p_{k}.png',piece)
    out[k]=[int(x0),int(y0),int(x1),int(y1)]
json.dump(out,open(D+'/bbox.json','w'))
# Control: todas las piezas sobre cuadros, tintadas
chk=np.full((H,W,3),255,np.uint8)
for y in range(0,H,16):
    for x in range(0,W,16):
        if (x//16+y//16)%2: chk[y:y+16,x:x+16]=225
cols={'forearmL':(60,60,255),'forearmR':(0,140,255),'upperL':(0,170,0),'upperR':(200,200,0),'torso':(255,80,0),'legs':(200,0,160)}
for k in reversed(order):
    p=cv2.imread(f'{D}/p_{k}.png',cv2.IMREAD_UNCHANGED); x0,y0,x1,y1=out[k]
    a=p[:,:,3:].astype(np.float32)/255; t=(p[:,:,:3]*.7+np.array(cols[k])*.3) if len(sys.argv)>2 else p[:,:,:3]
    chk[y0:y1,x0:x1]=(t*a+chk[y0:y1,x0:x1]*(1-a)).astype(np.uint8)
cv2.imwrite(D+'/control.png',chk); print(out)
