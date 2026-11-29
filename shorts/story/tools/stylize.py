#!/usr/bin/env python3
"""Фото → плоский 2D-портрет (PNG с прозрачным фоном) для characters.json → "sprite".
Шаги (OpenCV): поиск лица → кадрирование «голова и плечи» → вырезание фона (GrabCut) → сглаживание → постеризация цветов (k-means) → тёмный контур.
Черты лица, причёска и одежда берутся с самого фото — поэтому узнаваемость сохраняется.
Использование: python3 tools/stylize.py assets/refs/photo.jpg assets/chars/hero.png [--colors 7] [--line 2]"""
import sys,argparse,cv2,numpy as np
ap=argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('dst'); ap.add_argument('--colors',type=int,default=10); ap.add_argument('--line',type=int,default=2); ap.add_argument('--height',type=int,default=900); ap.add_argument('--sat',type=float,default=1.3); a=ap.parse_args()
img=cv2.imread(a.src); assert img is not None,'не открыть '+a.src
H,W=img.shape[:2]; g=cv2.cvtColor(img,cv2.COLOR_BGR2GRAY)
faces=cv2.CascadeClassifier(cv2.data.haarcascades+'haarcascade_frontalface_default.xml').detectMultiScale(g,1.1,5,minSize=(max(60,W//10),)*2)
if len(faces)==0: x,y,w,h=int(W*.28),int(H*.12),int(W*.44),int(W*.44); print('лицо не найдено — центральная область',file=sys.stderr)
else: x,y,w,h=max(faces,key=lambda f:f[2]*f[3])
x0,x1=max(0,int(x-.95*w)),min(W,int(x+1.95*w)); y0,y1=max(0,int(y-.75*h)),min(H,int(y+2.9*h)); crop=img[y0:y1,x0:x1].copy()
s=a.height/crop.shape[0]; crop=cv2.resize(crop,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); ch,cw=crop.shape[:2]
# вырезание фона
mask=np.zeros((ch,cw),np.uint8); rect=(int(cw*.04),int(ch*.02),int(cw*.92),int(ch*.96)); bgm=np.zeros((1,65)); fgm=np.zeros((1,65))
fx_,fy_,fw_,fh_=int((x-x0)*s),int((y-y0)*s),int(w*s),int(h*s); mask[:]=cv2.GC_PR_BGD; mask[int(ch*.45):,:]=cv2.GC_PR_FGD
mask[fy_-int(fh_*.35):fy_+fh_,fx_-int(fw_*.15):fx_+int(fw_*1.15)]=cv2.GC_PR_FGD; mask[fy_+int(fh_*.2):fy_+int(fh_*.85),fx_+int(fw_*.15):fx_+int(fw_*.85)]=cv2.GC_FGD
cv2.grabCut(crop,mask,rect,bgm,fgm,6,cv2.GC_INIT_WITH_MASK); fg=np.where((mask==cv2.GC_FGD)|(mask==cv2.GC_PR_FGD),255,0).astype(np.uint8)
fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); fg=cv2.GaussianBlur(fg,(0,0),3); fg=np.where(fg>127,255,0).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(fg); 
if n>1: fg=np.where(lab==1+np.argmax(st[1:,cv2.CC_STAT_AREA]),255,0).astype(np.uint8)
# плоская раскраска: сильное сглаживание → яркость/насыщенность → k-means по цвету
sm=crop.copy()
for _ in range(2): sm=cv2.bilateralFilter(sm,7,45,7)
sm=cv2.pyrMeanShiftFiltering(sm,8,22)
hsv=cv2.cvtColor(sm,cv2.COLOR_BGR2HSV).astype(np.float32); hsv[...,1]=np.clip(hsv[...,1]*a.sat,0,255); hsv[...,2]=np.clip(255*(hsv[...,2]/255.0)**.85,0,255); sm=cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2BGR)
lab_=cv2.cvtColor(sm,cv2.COLOR_BGR2LAB).reshape(-1,3).astype(np.float32)
_,lbl,cent=cv2.kmeans(lab_,a.colors,None,(cv2.TERM_CRITERIA_EPS+cv2.TERM_CRITERIA_MAX_ITER,25,1.0),4,cv2.KMEANS_PP_CENTERS)
flat=cv2.cvtColor(cent.astype(np.uint8)[lbl.flatten()].reshape(ch,cw,3),cv2.COLOR_LAB2BGR); flat=cv2.medianBlur(flat,5)
# контур: только заметные границы цветовых областей + крупные детали
gr=cv2.GaussianBlur(cv2.cvtColor(sm,cv2.COLOR_BGR2GRAY),(0,0),1.3); ed=cv2.Canny(gr,28,85); ed=cv2.dilate(ed,np.ones((a.line,a.line),np.uint8))
n2,l2,st2,_=cv2.connectedComponentsWithStats(ed); keep=np.zeros_like(ed)
for i in range(1,n2):
    if st2[i,cv2.CC_STAT_AREA]>45: keep[l2==i]=255
flat[keep>0]=(22,18,30)
cnt,_=cv2.findContours(fg,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cv2.drawContours(flat,cnt,-1,(22,18,30),max(4,a.line*3))
out=cv2.cvtColor(flat,cv2.COLOR_BGR2BGRA); out[...,3]=fg
ys,xs=np.where(fg>0); out=out[ys.min():ys.max()+1,xs.min():xs.max()+1]
cv2.imwrite(a.dst,out); print('готово',a.dst,out.shape[1],'x',out.shape[0])
