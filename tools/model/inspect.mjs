// tools/model/inspect.mjs — осмотр новой модели перед заменой: что в ней есть и чего не хватает скину.
//
//   node inspect.mjs путь/к/scene.gltf [глубина]
//
// Печатает: дерево узлов (до заданной глубины, по умолчанию 4) с числом треугольников, материалы и их текстуры,
// анимации (какие узлы двигаются), габариты и положение модели. По этому списку заполняется профиль в profiles/.
import fs from 'fs';
import path from 'path';

const file = process.argv[2];
if (!file) { console.log('использование: node inspect.mjs путь/к/scene.gltf [глубина]'); process.exit(1); }
const DEPTH = parseInt(process.argv[3] || '4', 10);
const g = JSON.parse(fs.readFileSync(file, 'utf8'));
const N = g.nodes || [];
const I = () => [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
function mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k*4+r] * b[c*4+k]; o[c*4+r] = s; } return o; }
function trs(t, q, s) { const [x,y,z,w] = q, [sx,sy,sz] = s;
  return [ (1-2*(y*y+z*z))*sx, (2*(x*y+z*w))*sx, (2*(x*z-y*w))*sx, 0, (2*(x*y-z*w))*sy, (1-2*(x*x+z*z))*sy, (2*(y*z+x*w))*sy, 0, (2*(x*z+y*w))*sz, (2*(y*z-x*w))*sz, (1-2*(x*x+y*y))*sz, 0, t[0],t[1],t[2],1 ]; }
const local = n => n.matrix ? n.matrix.slice() : trs(n.translation || [0,0,0], n.rotation || [0,0,0,1], n.scale || [1,1,1]);
const trisOfMesh = m => (g.meshes[m].primitives || []).reduce((a, p) => a + (p.indices !== undefined ? g.accessors[p.indices].count : g.accessors[p.attributes.POSITION].count) / 3, 0);
const animated = new Map();
(g.animations || []).forEach(a => a.channels.forEach(ch => { const k = ch.target.node; animated.set(k, (animated.get(k) || new Set()).add(ch.target.path)); }));

const bb = { min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9] }; let total = 0;
function grow(w, m) {
  for (const p of g.meshes[m].primitives) { const a = g.accessors[p.attributes.POSITION]; if (!a.min || !a.max) continue;
    if (Math.min(a.max[0] - a.min[0], a.max[1] - a.min[1], a.max[2] - a.min[2]) < 0.002) continue;   // плоские листы (тень под машиной) в габариты не входят
    for (let i = 0; i < 8; i++) { const x = i & 1 ? a.max[0] : a.min[0], y = i & 2 ? a.max[1] : a.min[1], z = i & 4 ? a.max[2] : a.min[2];
      const v = [w[0]*x + w[4]*y + w[8]*z + w[12], w[1]*x + w[5]*y + w[9]*z + w[13], w[2]*x + w[6]*y + w[10]*z + w[14]];
      for (let k = 0; k < 3; k++) { if (v[k] < bb.min[k]) bb.min[k] = v[k]; if (v[k] > bb.max[k]) bb.max[k] = v[k]; } } }
}
function sub(i, w) { const n = N[i], m = mul(w, local(n)); let t = 0; if (n.mesh !== undefined) { t += trisOfMesh(n.mesh); grow(m, n.mesh); } (n.children || []).forEach(c => t += sub(c, m)); n._t = t; n._w = m; return t; }
const roots = g.scenes[g.scene || 0].nodes; roots.forEach(r => total += sub(r, I()));

console.log('== УЗЛЫ (имя · треугольников · [движется])');
(function show(i, d) { const n = N[i];
  if (d <= DEPTH && n._t > 0) console.log('  '.repeat(d) + (n.name || '(без имени #' + i + ')') + ' · ' + Math.round(n._t) + (animated.has(i) ? ' · [движется: ' + [...animated.get(i)].join(', ') + ']' : ''));
  (n.children || []).forEach(c => show(c, d + 1)); })(roots[0], 0);
for (let r = 1; r < roots.length; r++) console.log('(ещё один корень сцены: ' + (N[roots[r]].name || roots[r]) + ')');

console.log('\n== МАТЕРИАЛЫ (имя · текстуры)');
const img = t => t ? (g.images[g.textures[t.index].source].uri || '(внутри файла)') : '—';
(g.materials || []).forEach(m => { const p = m.pbrMetallicRoughness || {};
  console.log(' ', m.name, '· цвет:', img(p.baseColorTexture), '· металл/шероховатость:', img(p.metallicRoughnessTexture), '· затенение:', img(m.occlusionTexture), m.alphaMode === 'BLEND' ? '· прозрачный' : ''); });

console.log('\n== АНИМАЦИИ');
if (!(g.animations || []).length) console.log('  нет — движение дверей и багажника задаётся в профиле (hinges)');
(g.animations || []).forEach(a => console.log(' ', a.name || '(без имени)', '· узлы:', [...new Set(a.channels.map(ch => N[ch.target.node].name))].join(', ')));

const sz = bb.max.map((v, k) => v - bb.min[k]);
console.log('\n== ГАБАРИТЫ (как в файле, до поправки fix; плоские листы вроде тени не считаются)');
console.log('  x:', bb.min[0].toFixed(3), '…', bb.max[0].toFixed(3), ' y:', bb.min[1].toFixed(3), '…', bb.max[1].toFixed(3), ' z:', bb.min[2].toFixed(3), '…', bb.max[2].toFixed(3));
console.log('  размер: ', sz.map(v => v.toFixed(2)).join(' × '), ' · треугольников всего:', Math.round(total));
const long = sz.indexOf(Math.max(...sz));
console.log('\n== ЧТО ПРОВЕРИТЬ');
console.log('  • длинная сторона — по оси', 'xyz'[long] + (long === 2 ? ' (так и нужно: машина стоит вдоль z)' : ' (нужно вдоль z: задайте в профиле fix.turnY = 90 или −90)'));
console.log('  • вертикаль — y от', bb.min[1].toFixed(2), 'до', bb.max[1].toFixed(2) + (Math.abs(bb.min[1]) > 0.05 ? ' (пол должен быть на 0: задайте fix.move[1] = ' + (-bb.min[1]).toFixed(3) + ')' : ' (пол на нуле)'));
console.log('  • длина машины', Math.max(...sz).toFixed(2), '— должна быть в метрах, около 4–5,5' + (Math.max(...sz) > 20 || Math.max(...sz) < 2 ? ' (задайте fix.scale)' : ''));
console.log('  • середина по ширине и длине:', ((bb.min[0] + bb.max[0]) / 2).toFixed(3), ((bb.min[2] + bb.max[2]) / 2).toFixed(3), '— должна быть около 0 (fix.move)');
if (g.buffers && (g.buffers.length !== 1 || !g.buffers[0].uri)) console.log('  • модель в одном файле .glb или с несколькими .bin — пересохраните как «glTF Separate» (gltf + bin + textures)');
