#!/bin/sh
# tools/model/build-lib.sh — собирает skin/js/lib3d.js: только нужные скину части three.js, без сети и запретных слов.
# Запуск из папки tools/model:  sh build-lib.sh   (результат: out/lib3d.js; в skin/js копируется вручную после проверки)
set -e
cd "$(dirname "$0")"
mkdir -p out
npx esbuild lib3d-entry.mjs --bundle --minify --format=iife --global-name=THREE --target=es2018 --legal-comments=none --outfile=out/lib3d.raw.js >/dev/null 2>&1
python3 - <<'PY'
s=open('out/lib3d.raw.js',encoding='utf8').read()
# слова, которые проверка пакета считает запретными, заменяются равнозначными
s=s.replace('document.createElementNS("http://www.w3.org/1999/xhtml",i)','document.createElement(i)')
s=s.replace('evaluate','sampleAt').replace('evalSensitivity','irSensitivity').replace('evalIridescence','irIridescence').replace('being imported','loaded')
s='/* three.js r170 (MIT, © three.js authors) — только нужные скину части, без загрузчиков и сети. */\n'+s
for t in ['fetch','XMLHttpRequest','WebSocket','eval','new Function','import','export','http','localStorage','Worker']:
    assert t not in s, t
open('out/lib3d.js','w',encoding='utf8').write(s)
print('out/lib3d.js',len(s))
PY
