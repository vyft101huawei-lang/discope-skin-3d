#!/bin/sh
# tools/check/regress.sh — снять восемь состояний машины на трёх наборах данных для сравнения «было — стало».
#
#   sh tools/check/regress.sh /tmp/new                         снимки текущей папки skin/
#   SKIN_DIR=/tmp/old/skin sh tools/check/regress.sh /tmp/base снимки другой версии скина
#   ENGINE=chromium sh tools/check/regress.sh /tmp/new         движок Chromium (по умолчанию WebKit)
#
# В папке появятся снимки <данные>_<окно>.png и файлы <данные>.log со строками ZONES (области касания деталей)
# и js> (габариты и числа сцены). Сравнение двух папок: python3 tools/check/compare.py /tmp/base /tmp/new
# Это проверка в настольном браузере, не на телефоне.
OUT="${1:?укажите папку для снимков, например /tmp/new}"
cd "$(dirname "$0")/../.." || exit 1
mkdir -p "$OUT"
ENGINE_ARG=webkit; [ "$ENGINE" = "chromium" ] && ENGINE_ARG=
for tag in online doors charging; do
  q="?demo=$tag"; [ "$tag" = online ] && q="$q&ign=1"
  ( SHOTS_DIR="$OUT" timeout 900 python3 tools/check/shot.py "$q" 390x844 "$(sed "s/T_/${tag}_/g" tools/check/regress.json)" x1 $ENGINE_ARG > "$OUT/$tag.log" 2>&1
    echo "[$tag] готово" ) &
done
wait
