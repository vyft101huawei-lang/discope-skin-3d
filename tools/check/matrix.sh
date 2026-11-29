#!/bin/sh
# tools/check/matrix.sh — полный обход скина в настольном браузере: 8 прогонов с разными данными, размерами и масштабом.
#
#   sh tools/check/matrix.sh            движок WebKit (ближе к iPhone, быстрее)
#   ENGINE=chromium sh tools/check/matrix.sh   движок Chromium с программным WebGL (медленнее)
#   ALL=1 sh tools/check/matrix.sh      показывать и замечания SMALL / TINY (см. docs/testing.md)
#
# Каждый прогон открывает все окна по списку шагов (walk*.json), на каждом окне запускает check.js и делает снимок.
# Итог печатается строками «[имя прогона] окно [замечания]». Пустой прогон = только строка «[имя] done».
# Снимки: tools/check/shots/ (или папка из SHOTS_DIR). Это проверка в настольном браузере, не на телефоне.
cd "$(dirname "$0")/../.." || exit 1
ENGINE_ARG=webkit; [ "$ENGINE" = "chromium" ] && ENGINE_ARG=
one() {  # one <имя> <запрос> <ШxВ> <файл шагов> [доп. ключи]
  tag="$1"; q="$2"; sz="$3"; walk="$4"; shift 4
  timeout 600 python3 tools/check/shot.py "$q" "$sz" "$(sed "s/T_/${tag}_/g" "tools/check/$walk")" x1 $ENGINE_ARG "$@" 2>&1 \
  | grep -v "KHR_parallel\|^$" | TAG="$tag" ALL="$ALL" python3 -c "
import sys, json, re, os
tag, show_all = os.environ['TAG'], os.environ.get('ALL')
for l in sys.stdin:
    l = l.rstrip()
    m = re.match(r'CHECK (\S+) (.*)', l)
    if m:
        try: it = [x for x in json.loads(m.group(2)) if show_all or not x.startswith(('TINY', 'SMALL'))]
        except Exception: it = [l[:300]]
        if it: print('[%s]' % tag, m.group(1), it)
    else: print('[%s]' % tag, l[:400])
"
  echo "[$tag] done"
}
( one on390 '?demo=online&ign=1' 390x844 walk.json
  one on320 '?demo=online'       320x568 walk.json
  one off   '?demo=offline'      430x932 walk.json
  one nul   '?demo=null'         390x844 walk.json ) &
( one doors '?demo=doors&lang=en' 480x900 walk.json
  one nogl  '?demo=online'       430x932 walk.json nogl
  one w120  '?demo=online&ign=1' 430x932 walk120.json
  one w80   '?demo=charging'     360x780 walk80.json ) &
wait
