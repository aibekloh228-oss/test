#!/usr/bin/env python3
"""Проверка: подбородки героев не заходят в зону субтитров (нижняя треть, y>690 из 960). Формула: подбородок ≈ y − 229·s.
Герои в окне машины (inCar) и силуэты пропускаются."""
import json,os,sys
ZONE=670
d=json.load(open(os.path.join(os.path.dirname(__file__),'..','config','scenes.json')))
bad=0
for i,s in enumerate(d['scenes']):
    for c in s.get('cast',[]):
        if c.get('inCar') or c.get('sil') or c.get('kind')=='full' or c.get('view')=='back': continue
        chin=c['y']-229*c['s']
        if chin>ZONE: bad+=1; print(f"сцена {i+1} ({s.get('note','')}): {c['char']} подбородок y={chin:.0f} > {ZONE} → поднимите y или уменьшите s")
print('OK: лица вне зоны субтитров' if not bad else f'проблем: {bad}'); sys.exit(1 if bad else 0)
