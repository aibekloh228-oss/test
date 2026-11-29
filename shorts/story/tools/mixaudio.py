#!/usr/bin/env python3
"""Сведение дорожки: голос (out/voice.wav) + музыка (synth или ваш файл audio.musicFile) с автоматическим приглушением под речью → out/audio.wav."""
import json,os,wave,subprocess,numpy as np
here=os.path.dirname(os.path.abspath(__file__)); os.chdir(os.path.join(here,'..'))
SC=json.load(open('config/script.json')); A=SC['audio']; T=json.load(open('out/timing.json')); total=T['total']; SR=44100; n=int(total*SR); t=np.arange(n)/SR
def rd(p):
    with wave.open(p) as w: return np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(float)/32768
voice=np.zeros(n); v=rd('out/voice.wav'); voice[:min(n,len(v))]=v[:n]
def lp(x,k): y=np.cumsum(x); y[k:]=y[k:]-y[:-k]; return y/k
if A.get('musicFile'):
    subprocess.check_call(['ffmpeg','-y','-v','error','-stream_loop','-1','-i',A['musicFile'],'-t',str(total),'-ar',str(SR),'-ac','1','out/_music.wav']); m=rd('out/_music.wav')[:n]; m=np.pad(m,(0,n-len(m)))
else:   # мягкая синтез-подложка: аккорды + лёгкий пульс; темп 96 BPM
    m=np.zeros(n); beat=60/96; chords=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]; step=beat*8
    for k in range(int(total/step)+2):
        for note in chords[k%4]:
            f=440*2**((note-69)/12); e=np.clip(np.minimum((t-k*step)/1.2,(k*step+step+1.0-t)/1.2),0,1); m+=e*np.sin(2*np.pi*f*t)*.05
    for i in range(int(total/beat)+1):
        e=np.exp(-(t-i*beat).clip(0)*14)*(t>=i*beat); f=220 if i%4 else 110; m+=e*np.sin(2*np.pi*f*t)*(.06 if i%2==0 else .025)
    m+=lp(np.random.default_rng(1).normal(size=n),30)*.03
env=lp(np.abs(voice),int(SR*.15)); env=np.clip(env/(env.max()+1e-9)*3,0,1); duck=1-.7*env
mv=float(A.get('musicVolume',.5)); mix=m*mv*duck*(np.minimum(1,t/1.0)*np.minimum(1,(total-t)/1.2))+voice
mix=np.tanh(mix*1.4)*.9
with wave.open('out/audio.wav','wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype('<i2').tobytes())
print('out/audio.wav',total,'с')
