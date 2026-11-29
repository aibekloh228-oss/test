# Синтез фоновой музыки и звуков под ролик (без внешних файлов)
import numpy as np, wave, sys, json, os
SR=44100; T=json.load(open('shots.json')); DUR=T['total']; out=sys.argv[1]
rng=np.random.default_rng(7); n=int(SR*DUR); t=np.arange(n)/SR
def env(t0,dur,a=.5,r=1.5):
    e=np.zeros(n); i0=int(t0*SR); i1=min(n,i0+int(dur*SR)); x=np.arange(i1-i0)/SR
    e[i0:i1]=np.minimum(1,x/a)*np.minimum(1,(dur-x)/r).clip(0,1); return e
def lp(x,k):  # простой фильтр низких частот
    y=np.cumsum(x); y[k:]=y[k:]-y[:-k]; return y/k
mix=np.zeros(n)
# мягкий пад: Am - F - C - G, меняется каждые ~6 c
chords=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]
step=6.0; k=0; ts=0
while ts<DUR:
    for m in chords[k%4]:
        f=440*2**((m-69)/12); 
        for d in (-.004,0,.004):
            mix+=env(ts,step+1.5,1.8,2.2)*np.sin(2*np.pi*f*(1+d)*t)*.05
    k+=1; ts+=step
# бас
for i in range(int(DUR//step)+1):
    f=55*2**(([9,5,0,7][i%4])/12); mix+=env(i*step,step+1,1.5,1.5)*np.sin(2*np.pi*f*t)*.07
# арпеджио «колокольчик»
notes=[69,72,76,72,67,71,74,71]
tt=1.0; j=0
while tt<DUR-1:
    f=440*2**((notes[j%8]+ (0 if (tt//12)%2==0 else -2)-69)/12)
    e=env(tt,1.6,.01,1.5)*np.exp(-(t-tt).clip(0)*2.2)
    mix+=e*(np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*2*f*t))*.028; tt+=0.62*2; j+=1
# вода: фильтрованный шум
w=lp(rng.normal(size=n),40)*1.4*(0.6+.4*np.sin(2*np.pi*.12*t)); mix+=w*.05
# шорох при растворениях (короткие «вуш»)
starts=[0]; 
for s in T['starts'][1:]:
    e=env(s-.1,.5,.2,.3); mix+=lp(rng.normal(size=n),12)*e*.12
# колокольчики-акценты (рассыпалась / собралась / подплыла / финал)
for s,f in [(T['starts'][6]+.1,988),(T['starts'][8]+.4,1175),(T['starts'][16]+.5,1319),(T['starts'][18]+1.6,1568)]:
    for h,a in [(1,1),(2.01,.45),(3.02,.25)]:
        mix+=np.exp(-(t-s).clip(0)*1.5)*(t>=s)*np.sin(2*np.pi*f*h*t)*.07*a
# финальный подъём + хвост
rise=np.clip((t-(DUR-3.9))/3.9,0,1)**2; mix+=rise*np.sin(2*np.pi*(220+rise*660)*t)*.05
# ---- голос диктора
vo=np.zeros(n)
for i,(st,vd) in enumerate(zip(T['starts'],T['voice'])):
    with wave.open(f'voice/line_{i:02d}.wav') as w:
        sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(float)/32768
    x=np.interp(np.arange(0,len(x),sr/SR),np.arange(len(x)),x)
    i0=int((st+T['voiceOffset'])*SR); i1=min(n,i0+len(x)); vo[i0:i1]+=x[:i1-i0]
vo=vo/max(1e-6,np.abs(vo).max())*.95
vo=np.tanh(vo*1.5)/np.tanh(1.5)*.92          # лёгкая компрессия
a_env=lp(np.abs(vo),int(SR*.12)); a_env=np.clip(a_env/ (a_env.max()+1e-9)*3,0,1)
duck=1-.55*a_env                              # музыка тише под речью
mix=mix*duck
mix*=np.minimum(1,t/1.2)*np.minimum(1,(DUR-t)/.8)
mix=np.tanh(mix*2.2)*.55+vo*.9
st=np.stack([mix,np.roll(mix,180)],1); pcm=(st*32767).astype('<i2')
with wave.open(out,'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())
print('audio ok',DUR)
