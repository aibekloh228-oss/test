# «Первый месяц» — вертикальный ролик 9:16 (1080×1920, 30 fps), всё на русском, СТРОГО плоский 2D

Графика только плоская (42 коротких плана: крупные, средние, общие, вид сбоку/со спины, детали, машины; финал — живая сцена успеха): заливки, чёткий контур, жёсткие графические тени, фон двигается медленнее персонажей (параллакс слоёв). Нет 3D, свечения, размытия и «объёмных» градиентов.
Генератор ролика по структуре «ссора → поворот → прокачка → финал». Персонажи, сцены, текст и озвучка меняются в конфигах, без правки кода.

```
config/characters.json  персонажи: внешность (цвета, причёска, одежда, аксессуары), голос; reference — фото, sprite — готовая PNG-картинка
config/script.json      сценарий: реплики (speaker, text), тайминги, режим аудио (tts | file), музыка
config/scenes.json      раскадровка: фон, кто в кадре/поза/настроение, реквизит, камера, эффекты, переходы
src/art.js              отрисовка героев   src/bg.js фоны и реквизит   src/engine.js кадр/камера/переходы   src/subs.js субтитры
tools/tts.py            озвучка Piper (локально) → out/timing.json     tools/mixaudio.py голос + музыка с приглушением
tools/stylize.py        фото → плоский 2D-портрет (PNG)  |  tools/palette.py цвета по фото                     tools/check_layout.py лица не лезут под субтитры
tools/make_scenes.py    генератор scenes.json (можно править его или сам scenes.json)
build.py                озвучка → аудио → проверка → рендер → FFmpeg
```

## Установка
- Node.js 18+, `npm i -g playwright && npx playwright install chromium` (или любой Chromium)
- Python 3.10+: `pip install piper-tts numpy "opencv-python-headless==4.10.0.84"   # OpenCV именно 4.x (в 5.x нет детектора лиц)`
- FFmpeg в PATH
- Голоса Piper скачиваются сами в `assets/voices/` при первом запуске (huggingface.co/rhasspy/piper-voices).

## Запуск
```
python3 build.py                       # полный ролик 1080×1920 → out/story_ru.mp4 (укажите --out)
python3 build.py --w 540 --h 960 --out out/preview.mp4   # быстрый предпросмотр
```
Если нужно пересоздать раскадровку после правки `tools/make_scenes.py`: `python3 tools/make_scenes.py`.

## Заменить текст и тайминги
Откройте `config/script.json`. Каждая реплика: `{"id":"l1","speaker":"father","text":"…","start":null,"end":null}`.
- **mode "tts"** (по умолчанию): тайминги считаются по озвучке автоматически; паузы — `audio.gap`, `audio.lead`, у реплики можно добавить `"pause": 0.5`.
- **mode "file"**: поставьте `"mode":"file"`, положите свой трек/голос в `assets/` и укажите `"file":"assets/my.mp3"`; впишите `start`/`end` каждой реплики в секундах (и `"total"` в корне, если нужно). Слова на экране появляются пропорционально длине в пределах start–end.
Субтитры выводятся ТОЛЬКО из этого файла. Режим `reveal` (слова плавно появляются) или `karaoke` — в `config/scenes.json → style.subtitles.mode`.
Свою музыку: `audio.musicFile`.

## Заменить персонажей
`config/characters.json`: правьте цвета (`skin`, `hair`, `top`…), `hairStyle` (swoop, quiff, bald, short, curly, shag, long, pony, bob), `outfit` (sweater, polo, shirt, tee, jacket, crop, dress, skirt), `build` (slim | big), `accessories` (watch, stubble, septum, glasses…), параметры лица `face` (ширина, подбородок, веки…) и голос `voice` (модель Piper, `pitch` в полутонах, `speed`).
**Фото-референс:** положите фото в `assets/refs/`, выполните `python3 tools/palette.py assets/refs/photo.jpg` — получите цвета кожи/волос/одежды для вставки в characters.json (прическу и детали выбираете вручную). Фото в git не попадают.
**Фото → плоский 2D-портрет с сохранением черт лица:** `python3 tools/stylize.py assets/refs/photo.jpg assets/chars/hero.png` (поиск лица, вырезание фона GrabCut, постеризация цветов, тёмный контур; параметры `--colors`, `--line`, `--sat`), затем в characters.json: `"sprite": "assets/chars/hero.png"`. Это быстрый автоматический режим: на пёстром фоне вырезание фона может быть неидеальным, лучше фото с простым фоном; лучший результат даёт готовый нарисованный 2D-портрет с прозрачным фоном.
**Свой рисунок персонажа:** `"sprite": "assets/chars/hero.png"` — PNG с прозрачным фоном (портрет по пояс); тогда рисованная заготовка заменяется картинкой (дыхание/покачивание остаются, мимики рта нет).
Новый персонаж = новая запись в `characters`, затем используйте её id в `scenes.json` (`cast[].char`).

## Заменить сцены
`config/scenes.json`: у сцены `lines` (к каким репликам привязана) и доли `from`/`to`, `bg` (room, yard, suburb, photoStudio, loft, warehouse, warehouseExt, luxury, endcard, soft), `cast` (char, pose, x, y, s, say, mood), `props`, `camera`, `fx`, `tr`.
Герои по пояс (`B`): позы idle, plead, fist, point, present, talk, cross, shock, dslr, wave, hip, cheer; `view:"back"` — со спины. Герои в полный рост (`F`, `kind:"full"`): action stand|walk|carry|cross|cheer|fist|pocket|point, view side|front|back. Реквизит: `layer` far|mid|near (передний план двигается быстрее фона). Настроение: angry, scared, sad, happy, shock, plead, proud, neutral.
Новые фоны/реквизит добавляются функциями в `src/bg.js`.

## Своя озвучка (например, ElevenLabs)
Сгенерируйте каждую реплику отдельным файлом и назовите по id реплики из `config/script.json`: `assets/custom_voice/l1.mp3`, `l2.mp3`, … `l16.mp3` (также `l14b`, `l14c`). Любые реплики без файла озвучит Piper.
Тайминги пересчитаются автоматически по длине ваших файлов; затем `python3 build.py` (музыка приглушается под голос).
