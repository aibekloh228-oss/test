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
elif A.get('music','beat')=='none':
    m=np.zeros(n)
elif A.get('music','beat')=='beat':   # современный бит: барабаны, 808-бас, аккорды, мелодия (96 BPM, Am–F–C–G)
    rng=np.random.default_rng(5); bpm=96; beat=60/bpm; m=np.zeros(n)
    def add(x,t0,sig):
        i=int(t0*SR); j=min(n,i+len(sig)); 
        if i<n: x[i:j]+=sig[:j-i]
    def kick(): d=np.arange(int(.38*SR))/SR; f=45+90*np.exp(-d*28); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-d*7)
    def snare(): d=np.arange(int(.25*SR))/SR; return (lp(rng.normal(size=len(d)),3)*np.exp(-d*22)*.9+np.sin(2*np.pi*190*d)*np.exp(-d*30)*.5)
    def hat(v): d=np.arange(int(.06*SR))/SR; x=rng.normal(size=len(d)); x=x-lp(x,6); return x*np.exp(-d*70)*v
    def bass(f,L): d=np.arange(int(L*SR))/SR; return (np.sin(2*np.pi*f*d)+.25*np.sin(2*np.pi*2*f*d))*np.exp(-d*1.6)*np.minimum(1,d/.01)
    def pluck(f): d=np.arange(int(.55*SR))/SR; return (np.sin(2*np.pi*f*d)+.35*np.sin(4*np.pi*f*d)+.15*np.sin(6*np.pi*f*d))*np.exp(-d*6.5)
    def pad(freqs,L): d=np.arange(int(L*SR))/SR; x=sum(np.sin(2*np.pi*f*d)+.4*np.sin(2*np.pi*2*f*d) for f in freqs); return x*np.minimum(1,np.minimum(d/.35,(L-d)/.6))*.07
    chords=[[57,60,64,69],[53,57,60,65],[48,52,55,60],[55,59,62,67]]; roots=[33,29,36,31]; scale=[69,72,74,76,79,81]
    bars=int(total/(beat*4))+2; intro=2; riser_start=total-7.0
    for b in range(bars):
        t0=b*beat*4; ch=chords[b%4]; add(m,t0,pad([440*2**((q-69)/12) for q in ch],beat*4+.3))
        if b>=intro:
            for k,(pos,v) in enumerate([(0,1),(2.5,.8),(3.5,.0),(6,.0),(8,1),(10.5,.8),(11.5,.7),(14,.0)]):
                if v>0: add(m,t0+pos*beat/2,kick()*v*.55)
            for pos in (4,12): add(m,t0+pos*beat/2,snare()*.4)
            for st in range(16): add(m,t0+st*beat/4,hat(.12 if st%2 else .2)*(1.4 if st%4==2 else 1))
            f=55*2**((roots[b%4]-33)/12)*(1 if roots[b%4]>30 else 1); add(m,t0,bass(f*1.0,beat*3.2)*.5); add(m,t0+beat*2.5,bass(f,beat*1.4)*.4)
            for st in range(8):
                nt=scale[(b*3+st*2+(st%3))%len(scale)]; vel=.22 if st%2==0 else .13
                add(m,t0+st*beat/2,pluck(440*2**((nt-69)/12))*vel)
    # нарастание и удар перед финалом
    r=np.clip((t-riser_start)/7.0,0,1)**2; m+=lp(rng.normal(size=n),8)*r*.05*(t>riser_start)
    add(m,riser_start+7.0-1.0,snare()*0.0)
    m=np.tanh(m*1.5)*.8
elif False:
    pass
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
