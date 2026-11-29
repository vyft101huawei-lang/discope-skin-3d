#!/usr/bin/env python3
"""tools/version.py — номер версии и список «Что нового» в одном месте.

Источник — skin/skin.json (поля version и changes). Скрипт переносит их:
  • в строку `var SKIN_V = '…', SKIN_CHANGES = […];` файла skin/js/tiles.js, откуда их берёт весь скин;
  • в файл CHANGELOG.md в корне репозитория (история версий для чтения на GitHub).

  python3 tools/version.py            перенести версию из skin.json в tiles.js и CHANGELOG.md
  python3 tools/version.py --check    только проверить, что они совпадают (код возврата 1, если нет)
"""
import json, os, re, sys
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIN_JSON = os.path.join(REPO, 'skin', 'skin.json')
TILES = os.path.join(REPO, 'skin', 'js', 'tiles.js')
CHANGELOG = os.path.join(REPO, 'CHANGELOG.md')
PAT = re.compile(r"var SKIN_V = '[^']*', SKIN_CHANGES = \[.*\];")

def line(skin):
    return "var SKIN_V = '%s', SKIN_CHANGES = %s;" % (skin['version'], json.dumps(skin['changes'], ensure_ascii=False))

def changelog(skin):
    out = ['# История версий', '',
           'Файл собирается из `skin/skin.json` командой `python3 tools/version.py`. Руками не править:',
           'новая запись добавляется в начало списка `changes` в `skin/skin.json`.', '',
           'Версии 1.40–1.72 — плоский скин, от которого 3D-скин взял раскладку и функции. Версии 2.00–3.10 (первые сборки 3D-скина) в список',
           '«Что нового» не вносились.', '']
    for c in skin.get('changes') or []:
        out.append('## %s%s' % (c.get('version', '?'), ' — ' + c['date'] if c.get('date') else ''))
        out.append('')
        text = c.get('text') or []
        for t in ([text] if isinstance(text, str) else text):
            out.append('- ' + str(t))
        out.append('')
    return '\n'.join(out).rstrip() + '\n'

def main():
    skin = json.load(open(SKIN_JSON, encoding='utf8'))
    src = open(TILES, encoding='utf8').read()
    found = PAT.findall(src)
    if len(found) != 1:
        sys.exit('tiles.js: строка SKIN_V не найдена или встречается несколько раз')
    want, log = line(skin), changelog(skin)
    have = open(CHANGELOG, encoding='utf8').read() if os.path.exists(CHANGELOG) else ''
    if '--check' in sys.argv:
        if found[0] != want:
            sys.exit('версия в tiles.js не совпадает со skin.json — запустите: python3 tools/version.py')
        if have != log:
            sys.exit('CHANGELOG.md не совпадает со skin.json — запустите: python3 tools/version.py')
        print('версия', skin['version'], '— skin.json, tiles.js и CHANGELOG.md совпадают')
        return
    if found[0] != want:
        open(TILES, 'w', encoding='utf8').write(src.replace(found[0], want))
    if have != log:
        open(CHANGELOG, 'w', encoding='utf8', newline='\n').write(log)
    print('версия', skin['version'], '— записана в skin/js/tiles.js и CHANGELOG.md')

if __name__ == '__main__':
    main()
