#!/usr/bin/env python3
"""Генератор config/scenes.json (раскадровка). Можно править прямо этот файл или сразу scenes.json."""
import json,os
sc=[]
def C(char,pose,x,y,s,flip=False,**k): d=dict(char=char,pose=pose,x=x,y=y,s=s,flip=flip); d.update(k); return d
def P(type,x=0,y=0,s=1,z=0,**k): d=dict(type=type,x=x,y=y,s=s,z=z); d.update(k); return d
def add(lines,a,b,bg,cast=(),props=(),cam=('push',.12),fx=(),tr='cut',note='',bgp=None,lead=0.0):
    sc.append({'lines':lines,'from':a,'to':b,'lead':lead,'bg':bg,'bgp':bgp or {},'cast':list(cast),'props':list(props),'camera':{'move':cam[0],'amt':cam[1]},'fx':list(fx),'tr':tr,'note':note})
# АКТ 1 — завязка
add(['l1'],0,.5,'room',[C('father','fist',270,1010,1.55,say='l1',mood='angry')],[],('push',.14),['speed'],'cut','отец орёт про коробки',lead=.4)
add(['l1'],.5,1,'room',[C('son','idle',270,1010,1.6,mood='scared')],[],('pull',.12),[],'cut','реакция сына')
add(['l2'],0,.55,'room',[C('father','point',230,1010,1.55,say='l2',mood='angry')],[],('punch',.1),[],'cut','«какой ещё перекуп?»')
add(['l2'],.55,1,'room',[C('son','idle',120,948,1.15,mood='scared'),C('father','fist',400,983,1.3,say='l2',mood='angry',flip=True)],[],('pull',.14),[],'cut','общий план: отец давит')
add(['l3'],0,1,'room',[C('son','plead',270,1010,1.7,say='l3',mood='plead')],[],('push',.12),[],'cut','сын просит один месяц',lead=.2)
add(['l4'],0,.6,'room',[C('father','fist',270,1010,1.6,say='l4',mood='angry')],[],('shake',1),['speed'],'whip','отец гонит вон')
add(['l4'],.6,1,'room',[C('son','shock',380,1010,1.4,mood='shock')],[P('door',150,440,1,0)],('push',.08),[],'cut','хлопает дверь')
# АКТ 2 — поворот
add(['l5'],0,1,'yard',[C('son','idle',300,1020,1.5,say='l5',mood='sad')],[],('push',.12),[],'dissolve','сын среди коробок на газоне',lead=.3)
add(['l6'],0,.4,'suburb',[C('mentor','idle',-173,791,.62,mood='happy',x2=327,inCar=True)],[P('carBody',300,740,1.9,-1,part='back',slide=[-200,300],col='#7a8498'),P('carBody',300,740,1.9,1,part='front',slide=[-200,300],col='#7a8498')],('panL',.3),['speed'],'whip','подъезжает дорогая машина')
add(['l6'],.4,1,'suburb',[C('mentor','idle',327,791,.62,say='l6',mood='happy',inCar=True),C('son','idle',110,885,.9,mood='scared')],[P('carBody',300,740,1.9,-1,part='back',col='#7a8498'),P('carBody',300,740,1.9,1,part='front',col='#7a8498')],('push',.1),[],'cut','наставник из окна: «это твой товар?»')
add(['l7'],0,.5,'suburb',[C('mentor','present',270,1010,1.6,say='l7',mood='happy')],[],('push',.12),[],'cut','«по-взрослому? запрыгивай»')
add(['l7'],.5,1,'suburb',[C('son','idle',270,1010,1.6,mood='happy')],[],('pull',.1),[],'cut','сын удивлён и рад')
# АКТ 3 — прокачка
add(['l8'],0,.5,'photoStudio',[C('mentor','point',130,990,1.35,say='l8',mood='happy')],[P('shirtHang',360,560,1.5,0)],('push',.1),[],'whip','первое — свет')
add(['l8'],.5,1,'photoStudio',[],[P('shirtBig',270,470,2.3,0)],('pull',.12),['flash'],'cut','вещь сияет')
add(['l9'],0,1,'photoStudio',[C('son','idle',120,980,1.3,mood='happy'),C('mentor','present',400,1010,1.45,say='l9',mood='happy',flip=True)],[P('backdrop',0,0,1,-1)],('panR',.4),[],'cut','второе — фон')
add(['l10'],0,.6,'loft',[C('son','dslr',270,1010,1.6,say='l10',mood='happy')],[P('shutter',0,0,1,1)],('push',.12),[],'whip','сын снимает на фоне города')
add(['l10'],.6,1,'loft',[C('son','dslr',270,1190,2.6,mood='proud')],[P('shutter',0,0,1,1)],('punch',.08),[],'cut','камера крупно, вспышка')
add(['l11'],0,1,'soft',[],[P('appScreen',270,470,1.3,0,rot=-.03)],('push',.1),[],'cut','публикация в приложении и первые заказы')
add(['l12'],0,.5,'warehouse',[C('son','cross',270,1010,1.5,mood='proud')],[],('push',.14),[],'dissolve','склад вместо гаража')
add(['l12'],.5,1,'warehouse',[C('son','idle',150,980,1.3,mood='proud'),C('mentor','present',390,980,1.3,mood='happy',flip=True)],[],('panL',.4),['speed'],'whip','команда идёт по складу')
# АКТ 4 — кульминация и финал
add(['l13'],0,.45,'warehouseExt',[C('father','idle',-257,810,.5,mood='angry',x2=373,inCar=True)],[P('carBody',330,745,1.6,-1,part='back',slide=[-400,330],col='#3a3e50',dark='#10121a'),P('carBody',330,745,1.6,1,part='front',slide=[-400,330],col='#3a3e50',dark='#10121a')],('panR',.3),[],'dissolve','отец подъезжает к складу')
add(['l13'],.45,1,'warehouseExt',[C('father','idle',270,1010,1.6,say='l13',mood='shock')],[],('punch',.1),[],'cut','«это всё твоё?!»')
add(['l14'],0,1,'warehouseExt',[C('son','idle',130,980,1.3,say='l14',mood='proud'),C('mentor','hip',400,980,1.3,mood='happy',flip=True)],[],('push',.12),[],'cut','«месяц прошёл, пап»',lead=.2)
add(['l15'],0,.35,'luxury',[],[P('carBody',300,780,1.7,0,part='back',slide=[-460,300],col='#c8283a',dark='#3a0a10'),P('carBody',300,780,1.7,1,part='front',slide=[-460,300],col='#c8283a',dark='#3a0a10')],('shake',1),['speed'],'whip','дорогая машина')
add(['l15'],.35,.7,'luxury',[],[P('watchBig',270,470,1.5,0)],('push',.14),[],'cut','часы крупно')
add(['l15'],.7,1,'luxury',[C('son','idle',150,980,1.3,mood='proud'),C('mentor','present',390,980,1.3,mood='happy',flip=True)],[],('pull',.14),[],'cut','успех: закат')
add(['l16'],0,1,'endcard',[],[P('endText',0,330,1,0)],('push',.06),[],'dissolve','титры',lead=.2)
style={'subtitles':{'mode':'reveal','y':0.8,'size':0.072},'fadeOut':0.8}
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','config','scenes.json')
json.dump({'_help':'Раскадровка. Сцена привязана к репликам (lines) и долям from/to. cast.char — id из characters.json, say — id реплики (рот двигается только во время неё), mood: angry|scared|sad|happy|shock|plead|proud|neutral. camera.move: push|pull|panL|panR|dutch|shake|punch|rise|orbit. tr: cut|whip|flash|dissolve.','style':style,'scenes':sc},open(out,'w'),ensure_ascii=False,indent=1)
print(len(sc),'сцен')
