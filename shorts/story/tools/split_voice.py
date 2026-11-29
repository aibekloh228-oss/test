#!/usr/bin/env python3
"""Нарезка одного длинного файла озвучки (например, из ElevenLabs) на реплики → assets/custom_voice/<id>.wav.
Лишние слова-номера («Первое», «Второе»…) между репликами отбрасываются. Нужен порядок реплик в файле.
Использование: python3 tools/split_voice.py файл.mp3 l12,l15,l16,l6,l7,l8,l9,l11,l14c,l3,l5,l10,l14,l1,l2,l4,l13,l14b"""
import sys,os,re,json,subprocess,difflib
import numpy as np
from faster_whisper import WhisperModel
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
src,order=sys.argv[1],sys.argv[2].split(','); S={l['id']:l['text'] for l in json.load(open('config/script.json'))['lines']}
subprocess.check_call(['ffmpeg','-y','-v','error','-i',src,'-ar','16000','-ac','1','-f','f32le','/tmp/_sv.f32'])
m=WhisperModel('medium',device='cpu',compute_type='int8',cpu_threads=4)
seg,_=m.transcribe(np.fromfile('/tmp/_sv.f32',dtype='float32'),language='ru',word_timestamps=True,beam_size=5,condition_on_previous_text=False); seg=list(seg)
norm=lambda t:re.sub(r'[^а-яa-z0-9 ]','',t.lower().replace('ё','е')).strip()
NUMS={'первое','второе','третье','четвертое','пятое','шестое','седьмое'}
os.makedirs('assets/custom_voice',exist_ok=True); i=0; report=[]
for lid in order:
    exp=norm(S[lid]); first=exp.split()[0]; 
    while i<len(seg) and norm(seg[i].text) in NUMS and norm(seg[i].text)!=first: i+=1      # слово-номер вне реплики
    j=i; best=(0,i)
    acc=''
    while j<len(seg):
        acc=(acc+' '+norm(seg[j].text)).strip(); r=difflib.SequenceMatcher(None,acc,exp).ratio()
        if r>best[0]: best=(r,j)
        if r>.97 or len(acc)>len(exp)*1.4: break
        j+=1
    r,jj=best; words=[w for k in range(i,jj+1) for w in (seg[k].words or [])]; t0,t1=max(0,words[0].start-.06),words[-1].end+.14
    subprocess.check_call(['ffmpeg','-y','-v','error','-i',src,'-ss',f'{t0:.3f}','-to',f'{t1:.3f}','-ar','44100','-ac','1',f'assets/custom_voice/{lid}.wav'])
    report.append((lid,round(t0,2),round(t1,2),round(r,2))); i=jj+1
for x in report: print('%-5s %6.2f–%6.2f  совпадение с текстом %.2f'%x)
