#!/usr/bin/env python3
"""tools/pack.py — проверить папку skin/ по правилам пакета DiScope и собрать zip.

  python3 tools/pack.py            проверить и собрать dist/discope-skin-3d-<версия>.zip
  python3 tools/pack.py --check    только проверить, zip не собирать

Что проверяется (правила — docs/rules.md):
  1. в корне есть index.html и skin.json; паспорт скина только в skin.json;
  2. размер пакета не больше 10 МБ, файлов не больше 300;
  3. все файлы, подключённые в index.html, существуют; лишних js/css в папке нет;
  4. в файлах нет запретных слов (сеть, хранилище браузера, выполнение строк как кода);
  5. версия в skin.json совпадает с версией в js/tiles.js;
  6. каждый js-файл разбирается без ошибок (если установлен node).
Код возврата 0 — пакет собран, 1 — найдено нарушение.
"""
import json, os, re, shutil, subprocess, sys, zipfile

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIN = os.path.join(REPO, 'skin')
DIST = os.path.join(REPO, 'dist')
MAX_BYTES = 10 * 1024 * 1024
MAX_FILES = 300

# Файлы с данными: библиотека 3D и модель. В них слова ищутся как простые подстроки,
# потому что проверка приложения читает их как текст и не отличает код от данных.
DATA_FILES = ('js/lib3d.js', 'js/model.js', 'js/model-tex.js')
DATA_WORDS = ['fetch', 'XMLHttpRequest', 'WebSocket', 'new Function', 'localStorage', 'sessionStorage', 'Worker', 'import', 'export']
DATA_WORDS_ANY_CASE = ['http', 'eval']          # в model.js и model-tex.js (данные base64) ищутся без учёта регистра
BASE64_FILES = ('js/model.js', 'js/model-tex.js')

# Свой код: слова ищутся как вызовы и инструкции (чтобы не срабатывать на «!important» в стилях).
CODE_RULES = [
    (r'fetch\s*\(', 'запрос в сеть: fetch('),
    (r'XMLHttpRequest', 'запрос в сеть: XMLHttpRequest'),
    (r'WebSocket', 'сеть: WebSocket'),
    (r'EventSource', 'сеть: EventSource'),
    (r'sendBeacon', 'сеть: sendBeacon'),
    (r'\beval\s*\(', 'выполнение строки как кода: eval('),
    (r'new\s+Function', 'выполнение строки как кода: new Function'),
    (r'^\s*import\s', 'подключение модулей: import'),
    (r'\bimport\s*\(', 'подключение модулей: import()'),
    (r'^\s*export\s', 'модули: export'),
    (r'https?:', 'адрес в интернете'),
    (r'www\.', 'адрес в интернете'),
    (r'localStorage|sessionStorage|indexedDB', 'хранилище браузера (память скина — только DiScope.store)'),
    (r'new\s+(Shared)?Worker', 'фоновые потоки'),
    (r'<script[^>]+type\s*=\s*["\']module', 'скрипт-модуль'),
]
TEXT_EXT = ('.js', '.css', '.html', '.json', '.svg', '.txt', '.md')


def files():
    out = []
    for d, _, fs in os.walk(SKIN):
        for f in fs:
            p = os.path.join(d, f)
            out.append((os.path.relpath(p, SKIN).replace(os.sep, '/'), p))
    return sorted(out)


def check():
    bad = []
    fl = files()
    names = [n for n, _ in fl]
    total = sum(os.path.getsize(p) for _, p in fl)

    # 1. корень пакета
    for need in ('index.html', 'skin.json'):
        if need not in names:
            bad.append('в корне skin/ нет файла %s' % need)
    if bad:
        return bad, total, len(fl), None
    html = open(os.path.join(SKIN, 'index.html'), encoding='utf8').read()
    if 'discope-skin' in html:
        bad.append('index.html: паспорт скина должен быть только в skin.json')
    try:
        skin = json.load(open(os.path.join(SKIN, 'skin.json'), encoding='utf8'))
    except Exception as e:
        return ['skin.json не читается: %s' % e], total, len(fl), None
    for key in ('name', 'author', 'version', 'contract', 'screens', 'perms'):
        if key not in skin:
            bad.append('skin.json: нет поля %s' % key)

    # 2. размер и число файлов
    if total > MAX_BYTES:
        bad.append('пакет %.2f МБ — больше 10 МБ' % (total / 1048576))
    if len(fl) > MAX_FILES:
        bad.append('в пакете %d файлов — больше 300' % len(fl))

    # 3. подключённые файлы
    linked = re.findall(r'<script\s+src="([^"]+)"', html) + re.findall(r'<link[^>]+href="([^"]+)"', html)
    for ref in linked:
        if ref not in names:
            bad.append('index.html подключает %s, а такого файла нет' % ref)
    for n in names:
        if n.endswith(('.js', '.css')) and n not in linked:
            bad.append('%s лежит в пакете, но не подключён в index.html' % n)
    if re.search(r'<script(?![^>]*\ssrc=)[^>]*>\s*\S', html):
        bad.append('index.html: код внутри <script> — скрипты подключаются только файлами')

    # 4. запретные слова
    for n, p in fl:
        if not n.endswith(TEXT_EXT):
            continue
        s = open(p, encoding='utf8', errors='replace').read()
        if n in DATA_FILES:
            for w in DATA_WORDS:
                if w in s:
                    bad.append('%s: запретное слово «%s» (в данных оно разбивается на части — см. docs/car-model.md)' % (n, w))
            low = s.lower() if n in BASE64_FILES else s
            for w in DATA_WORDS_ANY_CASE:
                if w in low:
                    bad.append('%s: запретное слово «%s» (%d раз)' % (n, w, low.count(w)))
            continue
        for i, line in enumerate(s.split('\n'), 1):
            for pat, why in CODE_RULES:
                if re.search(pat, line):
                    bad.append('%s:%d — %s: %s' % (n, i, why, line.strip()[:90]))

    # 5. версия
    tiles = os.path.join(SKIN, 'js', 'tiles.js')
    if os.path.exists(tiles):
        m = re.search(r"var SKIN_V = '([^']*)'", open(tiles, encoding='utf8').read())
        if not m:
            bad.append('js/tiles.js: не найдена строка SKIN_V')
        elif m.group(1) != str(skin.get('version')):
            bad.append('версия: skin.json %s, js/tiles.js %s — запустите python3 tools/version.py' % (skin.get('version'), m.group(1)))
    ch = skin.get('changes') or []
    if ch and ch[0].get('version') != skin.get('version'):
        bad.append('skin.json: первая запись changes — версия %s, а версия скина %s' % (ch[0].get('version'), skin.get('version')))

    # 6. разбор js
    node = shutil.which('node')
    if node:
        for n, p in fl:
            if n.endswith('.js'):
                r = subprocess.run([node, '--check', p], capture_output=True, text=True)
                if r.returncode:
                    bad.append('%s: ошибка разбора — %s' % (n, (r.stderr.strip().split('\n') or [''])[-1][:160]))
    else:
        print('node не найден — разбор js пропущен')
    return bad, total, len(fl), skin


def main():
    bad, total, count, skin = check()
    print('файлов: %d из %d · размер: %.2f МБ из 10' % (count, MAX_FILES, total / 1048576))
    if bad:
        print('\nНАРУШЕНИЯ (%d):' % len(bad))
        for b in bad:
            print('  -', b)
        sys.exit(1)
    print('проверка пройдена · версия', skin['version'])
    if '--check' in sys.argv:
        return
    os.makedirs(DIST, exist_ok=True)
    # Правило имени: «версия скина»-«наименование авто».zip (необязательный --name; без него — discope-skin-3d-<версия>.zip)
    nm = ''
    if '--name' in sys.argv:
        nm = sys.argv[sys.argv.index('--name') + 1].strip()
    if nm:
        out = os.path.join(DIST, '%s-%s.zip' % (skin['version'], nm))
    else:
        out = os.path.join(DIST, 'discope-skin-3d-%s.zip' % skin['version'])
    if os.path.exists(out):
        os.remove(out)
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for n, p in files():
            z.write(p, n)                     # index.html и skin.json оказываются в корне архива
    print('пакет: %s · %.2f МБ' % (os.path.relpath(out, REPO), os.path.getsize(out) / 1048576))


if __name__ == '__main__':
    main()
