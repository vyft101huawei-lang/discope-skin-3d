#!/usr/bin/env python3
"""tools/check/compare.py — сравнить два набора снимков, снятых tools/check/regress.sh.

  python3 tools/check/compare.py /tmp/base /tmp/new

Сравнивает:
  1. строки ZONES и js> в файлах .log — области касания деталей и числа сцены. Они должны совпасть точно,
     если правка не должна была менять вид;
  2. снимки .png по точкам (нужна библиотека Pillow: pip install pillow). Для каждого снимка печатается число
     заметно отличающихся точек. Для отличающихся снимков рядом сохраняется картинка «было | стало» diff_<имя>.png
     во второй папке.
Несколько десятков–сотен точек в мигающих элементах (кольцо выбранной детали, точки на плитках, зарядка,
ленты воздуха) — это разная фаза анимации. Код возврата 1 — отличаются строки ZONES / js>.
"""
import os, re, sys

def lines(path):
    return [l.rstrip() for l in open(path, encoding='utf8', errors='replace') if re.match(r'(ZONES|js>)', l)]

def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    a, b = sys.argv[1], sys.argv[2]
    bad = 0
    for f in sorted(os.listdir(a)):
        if not f.endswith('.log'):
            continue
        if not os.path.exists(os.path.join(b, f)):
            print('%-22s нет во второй папке' % f); bad += 1; continue
        la, lb = lines(os.path.join(a, f)), lines(os.path.join(b, f))
        if la == lb:
            print('%-22s области касания и числа сцены совпали (%d строк)' % (f, len(la)))
        else:
            bad += 1
            print('%-22s ОТЛИЧАЮТСЯ:' % f)
            for i in range(max(len(la), len(lb))):
                x, y = (la[i] if i < len(la) else '—'), (lb[i] if i < len(lb) else '—')
                if x != y:
                    print('   было:  ' + x[:400]); print('   стало: ' + y[:400])
    try:
        from PIL import Image, ImageChops
    except ImportError:
        print('Pillow не установлен — снимки не сравнивались (pip install pillow)')
        sys.exit(1 if bad else 0)
    for f in sorted(os.listdir(a)):
        if not f.endswith('.png') or f.startswith('diff_'):
            continue
        pb = os.path.join(b, f)
        if not os.path.exists(pb):
            print('%-22s нет во второй папке' % f); continue
        ia, ib = Image.open(os.path.join(a, f)).convert('RGB'), Image.open(pb).convert('RGB')
        if ia.size != ib.size:
            print('%-22s разный размер: %s и %s' % (f, ia.size, ib.size)); continue
        mask = ImageChops.difference(ia, ib).convert('L').point(lambda p: 255 if p > 24 else 0)
        n = mask.histogram()[255]
        box = mask.getbbox()
        if not n:
            print('%-22s совпал' % f); continue
        both = Image.new('RGB', (ia.width * 2 + 12, ia.height), 'white')
        both.paste(ia, (0, 0)); both.paste(ib, (ia.width + 12, 0))
        both.save(os.path.join(b, 'diff_' + f))
        print('%-22s отличается точек: %d, область %s → diff_%s' % (f, n, box, f))
    sys.exit(1 if bad else 0)

if __name__ == '__main__':
    main()
