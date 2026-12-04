#!/bin/sh
# tools/model/build-car.sh <имя> [--pack] — собрать скин под модель одной командой (основа 3.42, одна модель).
#
#   sh tools/model/build-car.sh denza-z9gt          собрать skin/ под модель и проверить пакет
#   sh tools/model/build-car.sh denza-z9gt --pack   то же + собрать dist/<версия>-<наименование авто>.zip
#
# <имя> — профиль tools/model/profiles/<имя>.json и паспорт tools/model/profiles/<имя>.car-config.js.
# Порядок работы профиля и паспорта — docs/car-model.md. Требования к исходной модели — docs/prompt-designer.md.
# Файлы модели кладутся прямо в skin/js/: model.js, model-tex.js и car-config.js (паспорт). Мультипакета в 3.42 нет.
set -e
NAME="${1:?укажите имя модели, например: sh tools/model/build-car.sh denza-z9gt}"
cd "$(dirname "$0")/../.." || exit 1
PROF="tools/model/profiles/$NAME.json"
PASS="tools/model/profiles/$NAME.car-config.js"
[ -f "$PROF" ] || { echo "нет профиля $PROF"; exit 1; }
[ -f "$PASS" ] || { echo "нет паспорта $PASS — создайте его по docs/car-model.md (раздел «Паспорт модели»)"; exit 1; }

cd tools/model
echo "[1/4] сетка: export.mjs profiles/$NAME.json"
node export.mjs "profiles/$NAME.json"
echo "[2/4] текстуры: textures.mjs profiles/$NAME.json"
node textures.mjs "profiles/$NAME.json"
cd ../..
echo "[3/4] файлы модели и паспорт перенесены в skin/js/"
cp tools/model/out/model.js tools/model/out/model-tex.js skin/js/
cp tools/model/profiles/"$NAME".car-config.js skin/js/car-config.js

echo "[4/4] проверка пакета"
python3 tools/pack.py --check
if [ "$2" = "--pack" ]; then
  TITLE=$(sed -n "s/.*title: '\([^']*\)'.*/\1/p" "$PASS" | head -1)
  [ -n "$TITLE" ] || { echo "в паспорте $PASS нет поля title"; exit 1; }
  # одинаковый title у нескольких профилей (u7 / u7-animated) — добавляем имя профиля, чтобы имена не совпадали
  DUP=$(grep -l "title: '$TITLE'" tools/model/profiles/*.car-config.js | wc -l | tr -d ' ')
  [ "$DUP" -gt 1 ] && TITLE="$TITLE $NAME"
  python3 tools/pack.py --name "$TITLE"
  echo "пакет собран: $(ls -t dist/*.zip | head -1)"
else
  echo "проверка пройдена; для zip: sh tools/model/build-car.sh $NAME --pack"
fi
