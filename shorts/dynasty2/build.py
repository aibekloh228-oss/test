#!/usr/bin/env python3
"""Сборка ролика: (1) опционально распознать текст/тайминги из аудио, (2) отрендерить кадры, (3) смуксовать с треком.
Использование:  python3 build.py --audio path/to/track.m4a --start 60.07 --dur 36 [--transcribe] [--w 1080 --h 1920]
Конфиги, которые можно править руками: config/storyboard.json (сцены) и config/lyrics.json (слова и тайминги)."""
import argparse,subprocess,os,sys
ap=argparse.ArgumentParser(); ap.add_argument('--audio',required=True); ap.add_argument('--start',type=float,default=60.07); ap.add_argument('--dur',type=float,default=36.0)
ap.add_argument('--w',type=int,default=1080); ap.add_argument('--h',type=int,default=1920); ap.add_argument('--transcribe',action='store_true'); ap.add_argument('--out',default='out/dynasty.mp4'); a=ap.parse_args()
here=os.path.dirname(os.path.abspath(__file__)); os.chdir(here); os.makedirs('out',exist_ok=True)
if a.transcribe: subprocess.check_call([sys.executable,'tools/transcribe.py',a.audio,str(a.start),str(a.dur)])
subprocess.check_call(['ffmpeg','-y','-v','error','-ss',str(a.start),'-t',str(a.dur),'-i',a.audio,'-af',f'afade=t=out:st={a.dur-.8}:d=0.8','-ar','44100','-ac','2','out/clip.wav'])
subprocess.check_call(['node','tools/render.cjs','full',str(a.w),str(a.h)])
subprocess.check_call(['ffmpeg','-y','-v','error','-i','out/video_silent.mp4','-i','out/clip.wav','-c:v','copy','-c:a','aac','-b:a','192k','-shortest',a.out]); os.remove('out/video_silent.mp4'); print('готово:',a.out)
