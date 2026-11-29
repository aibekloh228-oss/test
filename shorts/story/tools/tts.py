#!/usr/bin/env python3
"""Озвучка реплик из config/script.json голосами из config/characters.json (Piper TTS, локально) → out/voice/*.wav, out/voice.wav, out/timing.json.
Тайминги: реплики идут друг за другом (audio.lead — пауза в начале, audio.gap — между репликами; у реплики можно задать "pause").
Нужны модели голосов в assets/voices/<имя>.onnx (+ .onnx.json); если нет — скачиваются с huggingface.co/rhasspy/piper-voices."""
import json,os,sys,wave,subprocess,urllib.request
import numpy as np
from piper import PiperVoice
try: from piper import SynthesisConfig
except Exception: SynthesisConfig=None
here=os.path.dirname(os.path.abspath(__file__)); root=os.path.join(here,'..'); os.chdir(root)
CH=json.load(open('config/characters.json'))['characters']; SC=json.load(open('config/script.json')); A=SC['audio']
os.makedirs('out/voice',exist_ok=True); os.makedirs('assets/voices',exist_ok=True)
def model(name):
    p=f'assets/voices/{name}.onnx'
    if not os.path.exists(p):
        lang,spk,q=name.split('-'); base=f'https://huggingface.co/rhasspy/piper-voices/resolve/main/ru/ru_RU/{spk}/{q}/{name}'
        for ext in ('.onnx','.onnx.json'): urllib.request.urlretrieve(base+ext,f'assets/voices/{name}{ext}')
    return p
voices={}
def custom(line):
    # свои озвучки (например, из ElevenLabs): assets/custom_voice/<id>.mp3|wav|m4a|ogg — берутся вместо Piper
    for ext in ('mp3','wav','m4a','ogg','flac'):
        p=f"assets/custom_voice/{line['id']}.{ext}"
        if os.path.exists(p):
            out=f"out/voice/{line['id']}.wav"
            n=float(CH[line['speaker']]['voice'].get('customPitch',0)); r=2**(n/12); pre=f'asetrate=44100*{r},aresample=44100,atempo={1/r},' if n else ''
            subprocess.check_call(['ffmpeg','-y','-v','error','-i',p,'-af',pre+'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse','-ar','44100','-ac','1',out])
            with wave.open(out) as w: return w.getnframes()/w.getframerate()
    return None
def synth(line):
    d=custom(line)
    if d is not None: return d
    v=CH[line['speaker']]['voice']; name=v['model']
    if name not in voices: voices[name]=PiperVoice.load(model(name))
    raw=f"out/voice/{line['id']}_raw.wav"; out=f"out/voice/{line['id']}.wav"
    with wave.open(raw,'wb') as w:
        ls=1.0/float(v.get('speed',1.0))
        if SynthesisConfig: voices[name].synthesize_wav(line['text'],w,syn_config=SynthesisConfig(length_scale=ls))
        else: voices[name].synthesize(line['text'],w)
    n=float(v.get('pitch',0)); r=2**(n/12)
    flt=f"asetrate=22050*{r},aresample=22050,atempo={1/r}" if n else "anull"
    subprocess.check_call(['ffmpeg','-y','-v','error','-i',raw,'-af',flt+',silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse','-ar','44100','-ac','1',out])
    os.remove(raw)
    with wave.open(out) as w: return w.getnframes()/w.getframerate()
t=float(A.get('lead',.4)); gap=float(A.get('gap',.3)); lines={}; SR=44100
for l in SC['lines']:
    d=synth(l); lines[l['id']]={'start':round(t,3),'end':round(t+d,3),'wav':f"out/voice/{l['id']}.wav"}; t+=d+gap+float(l.get('pause',0)); print(f"{l['id']:>4} {l['speaker']:>9} {d:5.2f}s")
total=round(max(v['end'] for v in lines.values())+float(A.get('tail',1.6)),3)
buf=np.zeros(int(total*SR)+SR)
for k,v in lines.items():
    with wave.open(v['wav']) as w: x=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(float)/32768
    i=int(v['start']*SR); buf[i:i+len(x)]+=x
buf=buf/max(1e-6,np.abs(buf).max())*.92
with wave.open('out/voice.wav','wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf[:int(total*SR)]*32767).astype('<i2').tobytes())
json.dump({'lines':lines,'total':total},open('out/timing.json','w'),ensure_ascii=False,indent=1); print('итого',total,'с')
