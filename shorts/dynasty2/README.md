# Dynasty — storyboard lyric video (9:16, 1080×1920, 30 fps)

Модульный генератор: **что показывать** (config) отдельно от **как рисовать** (src) и **как собрать** (build.py).

```
config/storyboard.json  сцены: фон, герои (поза/мимика), реквизит, камера, эффекты, переход. Привязаны к СТРОКАМ текста
config/lyrics.json      слова и тайминги (генерируется tools/transcribe.py; ВЫЧИТАЙТЕ и правьте руками; в git не хранится)
src/art.js              иллюстрации героев (по пояс, позы, дыхание, моргание, неоновая подсветка)
src/bg.js               фоны и реквизит (город, студия, сцена, крыша, дорога/машина, телефон, кубок, купюры…)
src/engine.js           тайминги сцен, камера, переходы (whip/flash/cut), пост-обработка
src/subs.js             караоке-субтитры
tools/render.cjs        покадровый рендер (Playwright + Chromium Canvas 2D)
tools/transcribe.py     faster-whisper → config/lyrics.json
build.py                распознавание (опц.) → рендер → ffmpeg + аудио
```
Запуск: `python3 build.py --audio track.m4a --start 60.07 --dur 36 [--transcribe]`
Сцена в storyboard задаётся долей строки (`from`/`to` ∈ [0,1]), поэтому при новом аудио достаточно перегенерировать lyrics.json — сцены поедут за словами.
Нужны: node + playwright (chromium), ffmpeg, python3 (+ faster-whisper, numpy для распознавания).
Трек и тексты в репозиторий не коммитятся (.gitignore).
