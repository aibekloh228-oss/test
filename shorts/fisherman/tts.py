import sys,wave,json,re
from piper import PiperVoice
try:
    from piper import SynthesisConfig
except Exception: SynthesisConfig=None
voice_name=sys.argv[1]; ls=float(sys.argv[2])
v=PiperVoice.load(f'./{voice_name}.onnx')
lines=json.load(open(sys.argv[3]))
out=[]
for i,t in enumerate(lines):
    fn=f'./{voice_name}_{i:02d}.wav'
    with wave.open(fn,'wb') as w:
        if SynthesisConfig: v.synthesize_wav(t,w,syn_config=SynthesisConfig(length_scale=ls))
        else: v.synthesize(t,w)
    with wave.open(fn) as w: out.append(w.getnframes()/w.getframerate())
print(json.dumps([round(x,2) for x in out]))
