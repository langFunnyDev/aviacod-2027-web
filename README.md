# АВИАКОД — Новогодний посадочный талон 2027 (`2027.aviacod.ru`)

Интерактивная новогодняя открытка в стиле авиационного посадочного талона (рейс **NY2027**) с видео-поздравлением команды Авиакод.

## Что внутри

- `index.html`, `styles.css`, `script.js` — адаптивная вёрстка посадочного талона с интерактивным ноутбуком, отрывным корешком, падающим ASCII-снегом и вертикальным видеоплеером (поддерживает авто-открытие по `?play=1` / `#play`).
- `assets/newyear2027.mp4` — оптимизированное web-видео (`H.264 + AAC`, `+faststart`, 1072×1920).
- `assets/video-poster.jpg` — постер-кадр видео.
- `assets/scene-art.png` — иллюстрация (самолёт, вышка, ёлка, символ 2027 года) с прозрачным фоном.
- `assets/qr.svg`, `assets/pdf417-vertical.svg`, `assets/pdf417-horizontal.svg` — настоящие сканируемые векторные QR-код и штрихкод PDF417, ведущие на `https://2027.aviacod.ru/?play=1`.
- `assets/og-card.png` — Open Graph превью и готовая открытка с рабочими QR и PDF417 кодами для рассылки в мессенджерах и почте.
- `CNAME` — привязка домена `2027.aviacod.ru` к GitHub Pages.
- `.nojekyll` — прямая раздача статических файлов на GitHub Pages.

## Деплой на GitHub Pages

1. В настройках репозитория **Settings → Pages**:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` / `/ (root)`
   - **Custom domain**: `2027.aviacod.ru` (подтянется автоматически из файла `CNAME`)
   - После проверки DNS включить **Enforce HTTPS**.
2. В DNS-зоне домена `aviacod.ru` добавить запись:
   - Тип: `CNAME`
   - Имя (Host): `2027`
   - Значение (Target): `langfunnydev.github.io`
