#!/usr/bin/env python3
"""Подбор цветов персонажа по референсному фото (OpenCV): кожа, волосы, одежда → фрагмент для config/characters.json.
Использование: python3 tools/palette.py assets/refs/photo.jpg
Это именно подбор палитры. Причёску, одежду и аксессуары выбирайте вручную в characters.json (hairStyle, outfit, accessories)."""
import sys,cv2,numpy as np,json
img=cv2.imread(sys.argv[1]); assert img is not None,'не удалось открыть '+sys.argv[1]
g=cv2.cvtColor(img,cv2.COLOR_BGR2GRAY); fc=cv2.CascadeClassifier(cv2.data.haarcascades+'haarcascade_frontalface_default.xml')
faces=fc.detectMultiScale(g,1.1,5,minSize=(80,80))
H,W=g.shape
if len(faces)==0: x,y,w,h=int(W*.3),int(H*.2),int(W*.4),int(H*.4); print('лицо не найдено автоматически — беру центральную область',file=sys.stderr)
else: x,y,w,h=max(faces,key=lambda f:f[2]*f[3])
def med(x0,y0,x1,y1):
    x0,y0=max(0,x0),max(0,y0); x1,y1=min(W,x1),min(H,y1); r=img[y0:y1,x0:x1].reshape(-1,3); return np.median(r,axis=0) if len(r) else np.array([128,128,128])
hexc=lambda bgr:'#%02x%02x%02x'%(int(bgr[2]),int(bgr[1]),int(bgr[0]))
skin=med(x+int(w*.3),y+int(h*.45),x+int(w*.7),y+int(h*.7)); hair=med(x+int(w*.25),y-int(h*.18),x+int(w*.75),y+int(h*.08)); top=med(x,y+int(h*1.35),x+w,y+int(h*1.9))
dark=lambda c,k:np.clip(np.array(c)*k,0,255)
print(json.dumps({'skin':hexc(skin),'skin2':hexc(dark(skin,.85)),'hair':hexc(hair),'hair2':hexc(np.clip(np.array(hair)*1.25,0,255)),'top':hexc(top),'top2':hexc(dark(top,.82))},ensure_ascii=False,indent=1))
