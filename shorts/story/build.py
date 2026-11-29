#!/usr/bin/env python3
"""Сборка ролика: озвучка (tts) → аудио → проверка раскладки → рендер кадров → FFmpeg.
  python3 build.py                 — режим из config/script.json (audio.mode: tts | file)
  python3 build.py --w 720 --h 1280 --out out/preview.mp4   — быстрый предпросмотр
Режим file: положите свой трек/голос в audio.file, впишите start/end реплик (секунды) в script.json."""
import argparse,subprocess,os,sys,json
ap=argparse.ArgumentParser(); ap.add_argument('--w',type=int,default=1080); ap.add_argument('--h',type=int,default=1920); ap.add_argument('--out',default='out/video.mp4'); a=ap.parse_args()
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs('out',exist_ok=True)
SC=json.load(open('config/script.json')); A=SC['audio']; py=sys.executable
subprocess.check_call([py,'tools/make_scenes.py']) if os.environ.get('REGEN_SCENES') else None
if A['mode']=='tts': subprocess.check_call([py,'tools/tts.py']); subprocess.check_call([py,'tools/mixaudio.py']); audio='out/audio.wav'
else: audio=A['file']; assert audio and os.path.exists(audio),'audio.file не найден'
subprocess.check_call([py,'tools/check_layout.py'])
subprocess.check_call(['node','tools/render.cjs','full',str(a.w),str(a.h)])
subprocess.check_call(['ffmpeg','-y','-v','error','-i','out/video_silent.mp4','-i',audio,'-c:v','copy','-c:a','aac','-b:a','192k','-shortest',a.out]); os.remove('out/video_silent.mp4'); print('готово:',a.out)
