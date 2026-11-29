# Чужие части и их лицензии

В скине используются три чужие работы. Их авторы и условия перечислены здесь; при замене любой из них этот файл
нужно обновить.

## 3D-модель машины

- Название: «DENZA Z9GT»
- Автор: GARAGISTA — https://sketchfab.com/vinishows-1753d1
- Источник: https://sketchfab.com/3d-models/denza-z9gt-ee07b92fbdfe4795a92d4ce925fccdef
- Лицензия: Creative Commons Attribution 4.0 (CC BY 4.0) — http://creativecommons.org/licenses/by/4.0/
- Условие: указывать автора. Коммерческое использование и изменение разрешены.

Что изменено: сетка упрощена (398 761 → 191 160 треугольников), координаты сжаты, текстуры уменьшены и пережаты,
цвет кузова задан чёрным. Исходные файлы модели без изменений лежат в `model-src/denza-z9gt/` вместе с её
`license.txt`.

Где указан автор: строка «модель машины: GARAGISTA, CC BY 4.0» на «Главной» скина (поле `credit` в
`skin/js/car-config.js`), первая строка файлов `skin/js/model.js` и `skin/js/model-tex.js`.

Требуемая автором формулировка:

> This work is based on "DENZA Z9GT" (https://sketchfab.com/3d-models/denza-z9gt-ee07b92fbdfe4795a92d4ce925fccdef)
> by GARAGISTA (https://sketchfab.com/vinishows-1753d1) licensed under CC-BY-4.0
> (http://creativecommons.org/licenses/by/4.0/)

## Библиотека 3D-графики

- three.js, выпуск r170 — https://github.com/mrdoob/three.js
- Лицензия: MIT, © three.js authors
- Файл: `skin/js/lib3d.js` — сборка только нужных скину частей (список в `tools/model/lib3d-entry.mjs`).

## Шрифт заголовков

- Unbounded — https://github.com/googlefonts/unbounded
- © 2022 The Unbounded Project Authors
- Лицензия: SIL Open Font License 1.1 — https://scripts.sil.org/OFL
- Файл: `skin/fonts/U.woff2`.

## Инструменты разработки

В пакет скина не входят, ставятся командой `npm install` в `tools/model/`:
meshoptimizer (упрощение сетки), sharp (сжатие картинок), esbuild (сборка библиотеки), three (исходник библиотеки).
Для проверки в браузере используется Playwright.

## Сам скин

Автор скина — Barys Vishniakou (подпись в скине: «Design by OldRiddle»). Лицензия на код скина не выбрана:
репозиторий закрытый, все права у автора.
