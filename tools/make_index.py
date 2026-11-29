#!/usr/bin/env python3
"""tools/make_index.py — собрать указатель функций скина: docs/function-index.md.

  python3 tools/make_index.py            пересобрать указатель
  python3 tools/make_index.py --check    только проверить, что указатель не устарел (код возврата 1 — устарел)

Указатель отвечает на вопрос «в каком файле и на какой строке лежит функция». Он собирается из кода,
руками его править не нужно: после любой правки js-файлов запустите этот скрипт ещё раз.
В указатель попадают функции и переменные верхнего уровня каждого файла, а для scene3d.js — функции внутри S3D
и список того, что S3D отдаёт наружу. Файлы с данными (lib3d.js, model.js, model-tex.js) не разбираются.
"""
import os, re, sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIN = os.path.join(REPO, 'skin')
OUT = os.path.join(REPO, 'docs', 'function-index.md')
DATA = ('lib3d.js', 'model.js', 'model-tex.js')
RE_START = set('(,=:[!&|?{};+-*%<>~^')
RE_WORDS = ('return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new', 'else', 'do')


def scan(src):
    """Глубина вложенности фигурных скобок для каждой позиции; строки, комментарии и регулярные выражения пропускаются."""
    depth, n, i, d = [0] * (len(src) + 1), len(src), 0, 0
    code = [True] * (len(src) + 1)
    last = ''          # последний значимый символ кода
    word = ''          # последнее слово кода
    while i < n:
        c = src[i]; depth[i] = d
        if c in '"\'`':
            j = i + 1
            while j < n and src[j] != c:
                j += 2 if src[j] == '\\' else 1
            for k in range(i, min(j + 1, n)): depth[k] = d; code[k] = False
            i = j + 1; last = c; word = ''; continue
        if c == '/' and i + 1 < n and src[i + 1] == '/':
            j = src.find('\n', i); j = n if j < 0 else j
            for k in range(i, j): depth[k] = d; code[k] = False
            i = j; continue
        if c == '/' and i + 1 < n and src[i + 1] == '*':
            j = src.find('*/', i + 2); j = n if j < 0 else j + 2
            for k in range(i, j): depth[k] = d; code[k] = False
            i = j; continue
        if c == '/' and (last == '' or last in RE_START or word in RE_WORDS):
            j, cls = i + 1, False
            while j < n and (src[j] != '/' or cls) and src[j] != '\n':
                if src[j] == '\\': j += 1
                elif src[j] == '[': cls = True
                elif src[j] == ']': cls = False
                j += 1
            for k in range(i, min(j + 1, n)): depth[k] = d; code[k] = False
            i = j + 1; last = '/'; word = ''; continue
        if c == '{': d += 1
        elif c == '}': d -= 1
        if c.isalnum() or c in '_$':
            j = i
            while j < n and (src[j].isalnum() or src[j] in '_$'): depth[j] = d; j += 1
            word = src[i:j]; last = 'a'; i = j; continue
        if not c.isspace(): last = c; word = ''
        i += 1
    depth[n] = d
    return depth, code


def note(lines, ln, col):
    """Пояснение к функции: комментарий в конце той же строки или строка-комментарий прямо над ней."""
    line = lines[ln]
    m = re.search(r'//\s*(.+)$', line[col:])
    if m and len(line) < 400: return m.group(1).strip()
    if col < 4 and ln > 0:
        p = lines[ln - 1].strip()
        if p.startswith('//') and not p.startswith('// ---'): return p.lstrip('/ ').strip()
        if p.endswith('*/') and p.startswith('/*'): return p.strip('/* ').strip()
    return ''


def index(name, src):
    depth, code = scan(src)
    if depth[len(src)] != 0: raise SystemExit('%s: скобки не сошлись (глубина %d в конце файла) — проверьте файл или tools/make_index.py' % (name, depth[len(src)]))
    lines = src.split('\n'); starts = [0]
    for l in lines: starts.append(starts[-1] + len(l) + 1)
    def pos(i):
        lo, hi = 0, len(starts) - 1
        while lo < hi - 1:
            mid = (lo + hi) // 2
            if starts[mid] <= i: lo = mid
            else: hi = mid
        return lo, i - starts[lo]
    wrap = 1 if re.search(r'^var\s+\w+\s*=\s*\(function\s*\(\)\s*\{', src, re.M) and name == 'scene3d.js' else 0
    rows = []
    for m in re.finditer(r'^[ \t]*//\s*-{4,}\s*(.+?)\s*-*\s*$', src, re.M):
        ln, _ = pos(m.start()); rows.append((ln, 0, 'sec', m.group(1).strip(' -'), ''))
    for m in re.finditer(r'\bfunction\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)', src):
        if not code[m.start()] or depth[m.start()] != wrap: continue
        ln, col = pos(m.start()); rows.append((ln, col, 'fn', m.group(1) + '(' + re.sub(r'\s+', ' ', m.group(2)).strip() + ')', note(lines, ln, col)))
    for m in re.finditer(r'\bvar\s+([A-Za-z_$][\w$]*)', src):
        if not code[m.start()] or depth[m.start()] != 0: continue
        ln, col = pos(m.start())
        if col > 0 and len(lines[ln]) > 400: pass
        rows.append((ln, col, 'var', m.group(1), note(lines, ln, col) if col == 0 else ''))
    api = []
    if wrap:
        m = re.search(r'\n  return \{', src)
        if m:
            j = m.end(); body_d = depth[j]
            k = j
            while k < len(src) and depth[k] >= body_d: k += 1
            seg = src[j:k]; sd, sc = scan(seg)
            for mm in re.finditer(r'([A-Za-z_$][\w$]*)\s*:', seg):
                if sc[mm.start()] and sd[mm.start()] == 0 and (mm.start() == 0 or seg[:mm.start()].rstrip().endswith((',', '{')) or seg[:mm.start()].strip() == '' or seg[:mm.start()].rstrip().endswith('\n')): api.append(mm.group(1))
    rows.sort()
    return rows, api, len(lines) - (1 if src.endswith('\n') else 0)


def build():
    out = ['# Указатель функций', '',
           'Собирается из кода командой `python3 tools/make_index.py`. Руками не править: после правки js-файлов запустите команду ещё раз.',
           'Описание файлов — [files.md](files.md), карта проекта — [project-map.md](project-map.md).', '',
           'Обозначения: **раздел** — строка-заголовок внутри файла (`// ---------- …`); функция — `имя(параметры)`; переменная — `имя`. Число — номер строки.', '']
    names = sorted(f for f in os.listdir(os.path.join(SKIN, 'js')) if f.endswith('.js') and f not in DATA)
    total = 0
    for f in names:
        src = open(os.path.join(SKIN, 'js', f), encoding='utf8').read()
        rows, api, n = index(f, src)
        head = src.split('\n')[0]; m = re.match(r'/\*\s*(?:DiScope 3D · )?[\w.-]+\s*—\s*(.+?)(\*/)?\s*$', head)
        out += ['## js/%s' % f, '', (lambda t: t[:1].upper() + t[1:])((m.group(1).strip() if m else 'Без описания в первой строке').rstrip('.')) + '. Строк: %d.' % n, '']
        if api: out += ['Снаружи доступно как `S3D.имя`: ' + ', '.join('`%s`' % a for a in api) + '.', '']
        vs = [r for r in rows if r[2] == 'var']; fs = [r for r in rows if r[2] != 'var']
        if vs: out += ['Переменные верхнего уровня: ' + ', '.join('`%s` (%d)' % (r[3], r[0] + 1) for r in vs) + '.', '']
        if fs:
            out += ['| Строка | Имя | Пояснение из кода |', '|---:|---|---|']
            for ln, col, kind, nm, nt in fs:
                if kind == 'sec': out.append('| %d | **раздел: %s** | |' % (ln + 1, nm.replace('|', '/')))
                else: out.append('| %d | `%s` | %s |' % (ln + 1, nm.replace('|', '/'), nt.replace('|', '/')[:160])); total += 1
            out.append('')
    out.append('Всего функций в указателе: %d.' % total)
    return '\n'.join(out) + '\n'


if __name__ == '__main__':
    text = build()
    if '--check' in sys.argv:
        old = open(OUT, encoding='utf8').read() if os.path.exists(OUT) else ''
        if old != text: print('docs/function-index.md устарел: запустите python3 tools/make_index.py'); sys.exit(1)
        print('указатель функций актуален'); sys.exit(0)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    open(OUT, 'w', encoding='utf8').write(text)
    print('записан docs/function-index.md:', text.count('\n'), 'строк')
