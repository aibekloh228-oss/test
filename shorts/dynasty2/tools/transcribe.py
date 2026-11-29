#!/usr/bin/env python3
"""Распознаёт слова с таймингами (faster-whisper) и пишет config/lyrics.json для выбранного отрезка трека.
Распознавание рэпа ошибается — ОБЯЗАТЕЛЬНО вычитайте config/lyrics.json и поправьте слова вручную.
Запуск: python3 tools/transcribe.py track.m4a <start_sec> <dur_sec>"""
import sys,json,re,subprocess,numpy as np
from faster_whisper import WhisperModel
audio,start,dur=sys.argv[1],float(sys.argv[2]),float(sys.argv[3])
subprocess.check_call(['ffmpeg','-y','-v','error','-i',audio,'-ar','16000','-ac','1','-f','f32le','/tmp/t16.f32'])
m=WhisperModel('medium',device='cpu',compute_type='int8'); seg,_=m.transcribe(np.fromfile('/tmp/t16.f32',dtype='float32'),language='ru',word_timestamps=True,beam_size=5,condition_on_previous_text=False)
cens=lambda w:re.sub(r'(?i)(х)у(й)',lambda q:q.group(1)+'*'+q.group(2),w)
lines=[]
for s in seg:
    if s.end<start or s.start>start+dur: continue
    tim=[(cens(w.word.strip()),w.start-start,w.end-start) for w in (s.words or []) if w.word.strip()]
    if tim and tim[-1][2]<=dur: lines.append({'s':tim[0][1],'e':tim[-1][2],'rows':[[{'t':t,'s':a,'e':b} for t,a,b in tim]]})
beat=0.395
json.dump({'t0':start,'beat':beat,'dur':dur,'lines':lines},open('config/lyrics.json','w'),ensure_ascii=False)
print(len(lines),'строк записано в config/lyrics.json (проверьте текст!)')
