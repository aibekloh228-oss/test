#!/usr/bin/env python3
"""Генератор config/scenes.json (раскадровка, 42 коротких плана). Правьте здесь или напрямую в scenes.json.
B(...) — герой по пояс (крупный/средний план), F(...) — герой в полный рост (view: side|front|back; action: stand|walk|carry|cross|cheer|fist|pocket|point)."""
import json,os
sc=[]
def B(char,pose,x,y,s,flip=False,**k): d=dict(char=char,pose=pose,x=x,y=y,s=s,flip=flip); d.update(k); return d
def F(char,action,x,y,s,view='front',flip=False,**k): d=dict(char=char,kind='full',action=action,view=view,x=x,y=y,s=s,flip=flip); d.update(k); return d
def P(type,x=0,y=0,s=1,layer='mid',**k): d=dict(type=type,x=x,y=y,s=s,layer=layer); d.update(k); return d
def add(lines,a,b,bg,cast=(),props=(),cam=('push',.12),fx=(),tr='cut',note='',lead=0.0):
    sc.append({'lines':lines,'from':a,'to':b,'lead':lead,'bg':bg,'bgp':{},'cast':list(cast),'props':list(props),'camera':{'move':cam[0],'amt':cam[1]},'fx':list(fx),'tr':tr,'note':note})
CAR=lambda x,y,s,col,dark,slide=None:[P('carBody',x,y,s,'far',part='back',col=col,dark=dark,slide=slide),P('carBody',x,y,s,'mid',part='front',col=col,dark=dark,slide=slide)]
# ---------- АКТ 1 — конфликт дома
add(['l1'],0,.3,'room',[F('father','walk',-60,850,1.45,'side',x2=240),F('son','stand',420,850,1.25,'front')],[],('pull',.12),[],'cut','общий план: отец входит в комнату с коробками',lead=.4)
add(['l1'],.3,.65,'room',[B('father','fist',270,950,1.55,mood='angry',say='l1')],[],('punch',.1),['speed'],'cut','отец орёт')
add(['l1'],.65,1,'room',[],[P('boxesClose')],('push',.1),[],'cut','деталь: коробки с вещами')
add(['l2'],0,.45,'room',[B('father','point',230,950,1.55,mood='angry',say='l2')],[],('push',.12),[],'cut','«какой ещё перекуп?»')
add(['l2'],.45,1,'room',[B('father','idle',110,1090,2.1,view='back'),B('son','idle',390,940,1.3,mood='scared')],[],('pull',.12),[],'cut','через плечо отца: сын сжался')
add(['l3'],0,.5,'room',[B('son','plead',270,950,1.65,mood='plead',say='l3')],[],('push',.12),[],'cut','сын просит один месяц',lead=.2)
add(['l3'],.5,1,'room',[F('son','stand',150,850,1.5,'side'),F('father','stand',390,850,1.65,'side',flip=True)],[],('panR',.3),[],'cut','два силуэта лицом к лицу')
add(['l4'],0,.45,'room',[B('father','fist',270,950,1.6,mood='angry',say='l4')],[],('shake',1),['speed'],'whip','отец гонит вон')
add(['l4'],.45,.8,'room',[F('father','point',400,850,1.7,'front'),F('son','carry',300,850,1.4,'side',flip=True,x2=90)],[],('panL',.3),[],'cut','сын уходит с коробкой')
add(['l4'],.8,1,'room',[],[P('door',150,440,1)],('push',.08),['flash'],'cut','хлопает дверь')
# ---------- АКТ 2 — поворот
add(['l5'],0,.45,'yard',[F('son','stand',300,860,1.5,'front')],[],('push',.12),[],'dissolve','сын один среди коробок',lead=.3)
add(['l5'],.45,1,'yard',[B('son','idle',270,950,1.65,mood='sad',say='l5')],[],('push',.1),[],'cut','крупно: «мне нужен шанс»')
add(['l6'],0,.4,'suburb',[F('son','stand',460,860,1.3,'front')],CAR(300,760,1.4,'#7a8498','#1a1d28',[-300,330]),('panL',.3),['speed'],'whip','подъезжает машина')
add(['l6'],.4,1,'suburb',[B('mentor','idle',290,950,1.5,mood='happy',say='l6')],[P('carInterior',layer='near')],('push',.1),[],'cut','наставник из окна машины')
add(['l7'],0,.5,'suburb',[B('mentor','present',270,950,1.55,mood='happy',say='l7')],[P('carInterior',layer='near')],('push',.12),[],'cut','«запрыгивай»')
add(['l7'],.5,.75,'suburb',[B('son','idle',270,950,1.65,mood='happy')],[],('pull',.1),[],'cut','сын удивлён и рад')
add(['l7'],.75,1,'suburb',[F('son','carry',60,860,1.4,'side',x2=330)],CAR(430,770,1.15,'#7a8498','#1a1d28'),('panR',.3),[],'cut','грузит коробки в машину')
# ---------- АКТ 3 — прокачка
add(['l8'],0,.4,'photoStudio',[F('mentor','point',150,860,1.5,'front'),F('son','stand',420,860,1.4,'side',flip=True)],[P('shirtHang',300,470,1.2,'far')],('push',.12),[],'whip','студия: первое — свет')
add(['l8'],.4,.7,'photoStudio',[],[P('shirtBig',270,470,2.3)],('pull',.12),['flash'],'cut','вещь сияет')
add(['l8'],.7,1,'photoStudio',[B('mentor','point',190,950,1.5,mood='happy')],[P('shirtHang',400,520,1.4,'far')],('push',.1),[],'cut','наставник показывает')
add(['l9'],0,.35,'photoStudio',[],[P('backdrop',layer='far')],('panR',.4),[],'cut','второе — чистый фон')
add(['l9'],.35,1,'photoStudio',[B('son','idle',140,950,1.25,mood='happy'),B('mentor','present',400,950,1.4,True,mood='happy',say='l9')],[P('backdrop',layer='far')],('panR',.2),[],'cut','наставник объясняет, сын кивает')
add(['l10'],0,.45,'loft',[B('son','idle',270,1080,2.0,view='back')],[],('push',.08),[],'whip','сын смотрит на город')
add(['l10'],.45,1,'loft',[B('son','dslr',270,950,1.6,mood='happy',say='l10')],[P('shutter')],('punch',.08),[],'cut','снимает на камеру, вспышка')
add(['l11'],0,.5,'soft',[],[P('appScreen',270,470,1.3,rot=-.03)],('push',.1),[],'cut','публикует объявление')
add(['l11'],.5,1,'soft',[],[P('ordersScreen',270,470,1.3,rot=.03)],('push',.1),[],'cut','заказы и выручка растут')
add(['l12'],0,.35,'warehouse',[F('worker1','carry',-40,860,1.2,'side',x2=300),F('worker2','carry',560,860,1.2,'side',flip=True,x2=230)],[],('push',.12),[],'dissolve','склад: работа кипит')
add(['l12'],.35,.7,'warehouse',[],[P('conveyor')],('panL',.3),['speed'],'cut','конвейер с посылками')
add(['l12'],.7,1,'warehouse',[F('son','walk',-80,860,1.5,'side',x2=300),F('mentor','walk',-220,860,1.5,'side',x2=140)],[],('panR',.4),[],'whip','хозяева идут по складу')
# ---------- АКТ 4 — финал: у него всё получилось
add(['l13'],0,.4,'warehouseExt',[F('worker1','stand',470,870,1.2,'front'),F('worker2','carry',560,870,1.2,'side',flip=True,x2=380)],CAR(300,770,1.5,'#3a3e50','#10121a',[-360,300]),('panR',.3),[],'dissolve','отец подъезжает к складу')
add(['l13'],.4,1,'warehouseExt',[B('father','idle',290,950,1.55,mood='shock',say='l13')],[P('carInterior',layer='near')],('punch',.1),[],'cut','«это всё твоё?!»')
add(['l14'],0,.4,'warehouseExt',[F('mentor','pocket',130,870,1.5,'front'),F('son_pro','cross',270,870,1.6,'front'),F('worker1','carry',600,870,1.2,'side',flip=True,x2=400)],[],('push',.12),[],'cut','сын в новом образе перед складом',lead=.2)
add(['l14'],.4,1,'warehouseExt',[B('son_pro','idle',270,950,1.6,mood='proud',say='l14',glassesUp=True)],[],('push',.1),[],'cut','«месяц прошёл, пап»')
add(['l14b'],0,.5,'warehouseExt',[B('father','idle',270,950,1.6,mood='soft',say='l14b')],[],('push',.08),[],'cut','отец смягчается')
add(['l14b'],.5,1,'warehouseExt',[B('son_pro','idle',150,950,1.25,mood='proud',glassesUp=True),B('father','idle',400,950,1.4,True,mood='soft')],[],('pull',.12),[],'cut','отец и сын рядом')
add(['l14c'],0,.5,'warehouseExt',[B('mentor','present',270,950,1.55,mood='happy',say='l14c')],[],('punch',.08),[],'cut','«команда растёт, едем дальше!»')
add(['l14c'],.5,1,'suburb',[F('son_pro','fist',450,860,1.45,'front')],CAR(300,770,1.4,'#aab4cc','#2a3045',[-420,300]),('pull',.12),['speed'],'whip','крутая машина подъезжает, герой на месте')
add(['l15'],0,.25,'luxury',[],CAR(300,780,1.7,'#c8283a','#3a0a10',[-460,300]),('shake',1),['speed'],'whip','красная спорткара')
add(['l15'],.25,.5,'luxury',[],[P('watchBig',270,470,1.5)],('push',.14),[],'cut','часы')
add(['l15'],.5,.75,'luxury',[F('son_pro','walk',170,860,1.3,'back'),F('mentor','walk',290,860,1.3,'back'),F('father','walk',410,860,1.35,'back')],[],('pull',.2),[],'cut','команда идёт к закату')
TEAM=lambda:[F('worker1','cheer',62,870,1.05,'front'),F('mentor','fist',168,870,1.2,'front'),F('son_pro','cheer',272,870,1.3,'front'),F('father','cross',386,870,1.2,'front'),F('worker2','cheer',488,870,1.05,'front')]
add(['l15'],.75,1,'luxury',TEAM(),[],('pull',.14),['confetti'],'cut','вся команда празднует')
add(['l16'],0,1,'luxury',TEAM(),[P('endText',0,200,1,'near')],('push',.05),['confetti'],'cut','панчлайн поверх живой сцены',lead=.0)
style={'subtitles':{'size':0.064,'y':0.885},'fadeOut':0.9}
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','config','scenes.json')
json.dump({'_help':'Раскадровка. Сцена привязана к репликам (lines) и долям from/to. cast: B — по пояс (char,pose,x,y,s,mood,say,view), F — в полный рост (action,view). mood: angry|scared|sad|happy|shock|plead|proud|soft|neutral. camera.move: push|pull|panL|panR|dutch|shake|punch|rise|orbit. tr: cut|whip|flash|dissolve. props.layer: far|mid|near.','style':style,'scenes':sc},open(out,'w'),ensure_ascii=False,indent=1)
print(len(sc),'сцен')
