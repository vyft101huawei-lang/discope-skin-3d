#!/usr/bin/env python3
# tools/check/normals-noise.py — шум нормалей кузова: средний угол между нормалями соседних вершин.
#
#   python3 tools/check/normals-noise.py model-src/<имя>            порог 15° (эталон song-plus ~12°)
#   python3 tools/check/normals-noise.py model-src/<имя> --all      все меши, не только 10 крупнейших
#
# «Мятая» машина в скине — это шумная сетка исходника: глянцевая краска превращает микробугры во вмятины.
# Лечится у дизайнера: Shade Smooth / Smooth by Angle 30–40°, Laplacian Smooth по панелям, Merge by Distance.
# ВНИМАНИЕ: замер ловит только высокочастотный шум. Среднечастотную волнистость панелей
# (рваные блики на чёрном глянце) числом не отличить от проектных штамповок — приёмка визуальная:
# shot.py с paintSet(0x05070a), блик должен идти ровной полосой (эталон denza-z9gt).
import json, struct, math, random, sys, os

def acc(g, b, ai):
    a = g['accessors'][ai]; bv = g['bufferViews'][a['bufferView']]
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    fmt = {5126: 'f', 5125: 'I', 5123: 'H', 5121: 'B'}[a['componentType']]
    st = bv.get('byteStride') or struct.calcsize(fmt) * n
    return [struct.unpack_from('<' + fmt * n, b, off + k * st) for k in range(a['count'])]

def main():
    src = sys.argv[1] if len(sys.argv) > 1 else ''
    if not src or not os.path.isdir(src):
        print('укажите папку модели: python3 tools/check/normals-noise.py model-src/<имя>'); return 2
    gltf = os.path.join(src, 'scene.gltf')
    g = json.load(open(gltf))
    uri = g['buffers'][0]['uri']
    b = open(os.path.join(src, uri), 'rb').read()
    rows = []
    for m in g.get('meshes', []):
        for p in m['primitives']:
            t = g['accessors'][p['indices']]['count'] // 3
            rows.append((t, m.get('name', '?'), p))
    rows.sort(key=lambda r: -r[0])
    if '--all' not in sys.argv: rows = rows[:10]
    random.seed(1)
    worst, fail = [], 0
    for t, name, p in rows:
        pos = acc(g, b, p['attributes']['POSITION']); nrm = acc(g, b, p['attributes']['NORMAL'])
        idx = [i[0] for i in acc(g, b, p['indices'])]
        sample = random.sample(range(0, max(1, len(idx) - 3), 3), min(600, max(1, len(idx) // 3)))
        tot = cnt = 0
        for tt in sample:
            a1, a2, a3 = idx[tt], idx[tt + 1], idx[tt + 2]
            if a1 >= len(nrm) or a2 >= len(nrm) or a3 >= len(nrm): continue
            for u, v in ((nrm[a1], nrm[a2]), (nrm[a2], nrm[a3]), (nrm[a1], nrm[a3])):
                d = sum(x * y for x, y in zip(u, v))
                tot += math.acos(max(-1.0, min(1.0, d))); cnt += 1
        if not cnt: continue
        deg = math.degrees(tot / cnt)
        mark = 'ОК' if deg <= 15 else 'ШУМ'
        if deg > 15: fail += 1
        worst.append((deg, mark, name, t))
    worst.sort(key=lambda r: -r[0])
    for deg, mark, name, t in worst:
        print(f'{mark:4s} {deg:6.2f}°  {name[:50]:52s} {t} тр.')
    print(f'порог 15° · эталон song-plus ~12° · итог: {"ПРИНЯТО" if not fail else "ШУМНЫХ МЕШЕЙ: " + str(fail)}')
    return 1 if fail else 0

if __name__ == '__main__':
    sys.exit(main())
