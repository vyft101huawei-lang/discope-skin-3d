#!/usr/bin/env python3
"""tools/model/check-model.py — проверка разобранной модели перед сборкой скина.

  python3 tools/model/check-model.py model-src/song-plus-ultra [--normals]

Проверяет: обязательные узлы и анимации, габариты и пол, пивоты, пустые узлы.
Код возврата 1 — есть ошибки.
"""
import json, os, sys, math

REQUIRED_NODES = [
    'Car', 'Door_LF', 'Door_RF', 'Door_LB', 'Door_RB',
    'WINDOW_FL_PIVOT', 'WINDOW_FR_PIVOT', 'WINDOW_RL_PIVOT', 'WINDOW_RR_PIVOT',
    'HOOD_PIVOT', 'Trunk_Body',
    'Roof_Panel', 'Roof_Headliner',
    'ChargePort_L', 'ChargePort_R',
    'Sunroof_Panel', 'Shade_F', 'Shade_R',
    'Wheel_Front', 'Wheel_Rear', 'Brake_Static', 'Body',
]
OPTIONAL_NODES = ['Lamp_Front', 'Lamp_Rear']
REQUIRED_ANIMS = [
    'Door_FL_Open', 'Door_FR_Open', 'Door_RL_Open', 'Door_RR_Open',
    'Window_FL_Open', 'Window_FR_Open', 'Window_RL_Open', 'Window_RR_Open',
    'Hood_Open', 'Trunk_Open',
    'ChargePort_L_Open', 'ChargePort_R_Open',
    'Sunroof_Open', 'Shade_F_Open', 'Shade_R_Open',
]


def mul(a, b):
    o = [0.0] * 16
    for c in range(4):
        for r in range(4):
            o[c * 4 + r] = sum(a[k * 4 + r] * b[c * 4 + k] for k in range(4))
    return o


def local(n):
    if 'matrix' in n:
        m = n['matrix']
        return [m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7], m[8], m[9], m[10], m[11], m[12], m[13], m[14], m[15]]
    t = n.get('translation', [0, 0, 0]); r = n.get('rotation', [0, 0, 0, 1]); s = n.get('scale', [1, 1, 1])
    x, y, z, w = r
    R = [[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
         [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
         [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]
    return [R[0][0] * s[0], R[1][0] * s[0], R[2][0] * s[0], 0,
            R[0][1] * s[1], R[1][1] * s[1], R[2][1] * s[1], 0,
            R[0][2] * s[2], R[1][2] * s[2], R[2][2] * s[2], 0,
            t[0], t[1], t[2], 1]


def world_matrix(nodes, parent, i):
    m = local(nodes[i])
    while parent[i] >= 0:
        i = parent[i]
        m = mul(local(nodes[i]), m)
    return m


def transform(m, p):
    x, y, z = p
    return (m[0] * x + m[4] * y + m[8] * z + m[12],
            m[1] * x + m[5] * y + m[9] * z + m[13],
            m[2] * x + m[6] * y + m[10] * z + m[14])


def main():
    src = sys.argv[1].rstrip('/')
    gltf = json.load(open(os.path.join(src, 'scene.gltf'), encoding='utf8'))
    nodes = gltf.get('nodes', [])
    names = [n.get('name', '') for n in nodes]
    errors, warns = [], []

    for req in REQUIRED_NODES:
        if req not in names:
            errors.append('нет узла %s' % req)
    for opt in OPTIONAL_NODES:
        if opt not in names:
            warns.append('нет необязательного узла %s' % opt)

    anims = [a.get('name', '') for a in gltf.get('animations', [])]
    for req in REQUIRED_ANIMS:
        if req not in anims:
            errors.append('нет анимации %s' % req)

    parent = [-1] * len(nodes)
    for i, n in enumerate(nodes):
        for c in n.get('children', []):
            parent[c] = i

    # габариты по min/max аксессоров и мировым матрицам
    lo = [1e9, 1e9, 1e9]; hi = [-1e9, -1e9, -1e9]
    for i, n in enumerate(nodes):
        if n.get('mesh') is None:
            continue
        if 'CarShadow' in names[i]:
            continue
        m = world_matrix(nodes, parent, i)
        for prim in gltf['meshes'][n['mesh']].get('primitives', []):
            acc = gltf['accessors'][prim['attributes']['POSITION']]
            if 'min' not in acc:
                continue
            mn, mx = acc['min'], acc['max']
            for cx in (mn[0], mx[0]):
                for cy in (mn[1], mx[1]):
                    for cz in (mn[2], mx[2]):
                        p = transform(m, (cx, cy, cz))
                        for k in range(3):
                            lo[k] = min(lo[k], p[k]); hi[k] = max(hi[k], p[k])

    size = [round(hi[k] - lo[k], 3) for k in range(3)]
    print('габариты: %.3f × %.3f × %.3f м, низ y=%.3f' % (size[0], size[2], size[1], lo[1]))
    if not (4.2 <= size[2] <= 5.0):
        errors.append('длина %.2f м — вне 4.2…5.0' % size[2])
    if not (1.7 <= size[0] <= 2.1):
        warns.append('ширина %.2f м — вне 1.7…2.1' % size[0])
    if not (1.35 <= size[1] <= 1.85):
        warns.append('высота %.2f м — вне 1.35…1.85' % size[1])
    if not (-0.03 <= lo[1] <= 0.06):
        errors.append('пол y=%.3f — должен быть около 0' % lo[1])

    # пивоты: печатаем мировые позиции
    print('пивоты (мировые x,y,z):')
    for nm in ['Door_LF', 'Door_RF', 'Door_LB', 'Door_RB', 'HOOD_PIVOT', 'Trunk_Body',
               'ChargePort_L', 'ChargePort_R', 'Sunroof_Panel', 'Shade_F', 'Shade_R',
               'Wheel_Front', 'Wheel_Rear']:
        if nm in names:
            i = names.index(nm)
            p = transform(world_matrix(nodes, parent, i), (0, 0, 0))
            print('  %-16s %7.3f %7.3f %7.3f' % (nm, p[0], p[1], p[2]))

    # пустые узлы (без mesh и без детей) — кроме служебных
    for i, n in enumerate(nodes):
        if n.get('mesh') is None and not n.get('children') and names[i] not in ('Car',):
            warns.append('пустой узел %s' % names[i])

    for w in warns:
        print('⚠', w)
    for e in errors:
        print('⛔', e)

    if '--normals' in sys.argv:
        nn = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'check', 'normals-noise.py')
        if os.path.exists(nn):
            import subprocess
            r = subprocess.run([sys.executable, nn, src], capture_output=True, text=True)
            print(r.stdout.strip() or r.stderr.strip())

    if errors:
        print('\nНЕ ГОТОВО: %d ошибок' % len(errors))
        sys.exit(1)
    print('\nПроверка модели пройдена.')


if __name__ == '__main__':
    main()
