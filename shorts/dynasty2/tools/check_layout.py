#!/usr/bin/env python3
"""Проверка раскладки: подбородки героев не должны заходить в зону субтитров (нижняя треть) — «без наездов на лица».
Формула для bust-героя: подбородок ≈ y − 232·s (в дизайн-координатах 540×960). Зона субтитров начинается примерно с y=690."""
import json,os,sys
ZONE=690
d=json.load(open(os.path.join(os.path.dirname(__file__),'..','config','storyboard.json')))
bad=0
for i,s in enumerate(d['scenes']):
    for c in s['cast']:
        if c.get('sil'): continue
        chin=c['y']-232*c['s']
        if chin>ZONE: bad+=1; print(f"сцена {i} ({s['note']}): {c['id']} подбородок y={chin:.0f} > {ZONE}  → поднимите y или уменьшите s")
print('OK: лица вне зоны субтитров' if not bad else f'проблем: {bad}'); sys.exit(1 if bad else 0)
