// tools/model/export.mjs — исходная модель glTF -> компактная модель скина js/model.js.
//
//   node export.mjs [профиль] [плотность] [куда]
//     профиль   — файл из profiles/ (по умолчанию profiles/denza-z9gt.json)
//     плотность — множитель числа треугольников (1 — как задано в профиле; 0.7 — легче, 1.3 — подробнее)
//     куда      — файл результата (по умолчанию out/model.js)
//
// Что делает: читает сцену, раскладывает детали по осям вращения (двери, багажник) и по частям (капот, фары, салон…),
// упрощает сетку по правилам профиля, сжимает координаты до 16 бит и записывает всё одной строкой base64.
// Формат результата и названия осей, частей и материалов описаны в docs/car-model.md.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
import { safeString, assertSafe } from './lib/safe.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROFILE = path.resolve(process.argv[2] || path.join(HERE, 'profiles/denza-z9gt.json'));
const prof = JSON.parse(fs.readFileSync(PROFILE, 'utf8'));
const SRC = path.resolve(path.dirname(PROFILE), prof.src);
const OUT = path.resolve(process.argv[4] || path.join(HERE, 'out/model.js'));
const K = parseFloat(process.argv[3] || '1');
const g = JSON.parse(fs.readFileSync(path.join(SRC, prof.gltf || 'scene.gltf'), 'utf8'));
if (!g.buffers || g.buffers.length !== 1 || !g.buffers[0].uri) throw new Error('нужен glTF с одним внешним файлом .bin (не .glb): пересохраните модель как «glTF Separate»');
const bin = fs.readFileSync(path.join(SRC, g.buffers[0].uri));
await MeshoptSimplifier.ready; await MeshoptEncoder.ready;

// ---------- матрицы (column-major, как в glTF)
const I = () => [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
function mul(a, b) { const o = new Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k*4+r] * b[c*4+k]; o[c*4+r] = s; } return o; }
function trs(t, q, s) { const [x,y,z,w] = q, [sx,sy,sz] = s;
  return [ (1-2*(y*y+z*z))*sx, (2*(x*y+z*w))*sx, (2*(x*z-y*w))*sx, 0,
           (2*(x*y-z*w))*sy, (1-2*(x*x+z*z))*sy, (2*(y*z+x*w))*sy, 0,
           (2*(x*z+y*w))*sz, (2*(y*z-x*w))*sz, (1-2*(x*x+y*y))*sz, 0, t[0],t[1],t[2],1 ]; }
function det3(m) { return m[0]*(m[5]*m[10]-m[6]*m[9]) - m[4]*(m[1]*m[10]-m[2]*m[9]) + m[8]*(m[1]*m[6]-m[2]*m[5]); }
function inv(m) { // общий обратный 4x4
  const o = new Array(16), a = m;
  const b00=a[0]*a[5]-a[1]*a[4], b01=a[0]*a[6]-a[2]*a[4], b02=a[0]*a[7]-a[3]*a[4], b03=a[1]*a[6]-a[2]*a[5], b04=a[1]*a[7]-a[3]*a[5], b05=a[2]*a[7]-a[3]*a[6];
  const b06=a[8]*a[13]-a[9]*a[12], b07=a[8]*a[14]-a[10]*a[12], b08=a[8]*a[15]-a[11]*a[12], b09=a[9]*a[14]-a[10]*a[13], b10=a[9]*a[15]-a[11]*a[13], b11=a[10]*a[15]-a[11]*a[14];
  const d = 1/(b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06);
  o[0]=(a[5]*b11-a[6]*b10+a[7]*b09)*d; o[1]=(a[2]*b10-a[1]*b11-a[3]*b09)*d; o[2]=(a[13]*b05-a[14]*b04+a[15]*b03)*d; o[3]=(a[10]*b04-a[9]*b05-a[11]*b03)*d;
  o[4]=(a[6]*b08-a[4]*b11-a[7]*b07)*d; o[5]=(a[0]*b11-a[2]*b08+a[3]*b07)*d; o[6]=(a[14]*b02-a[12]*b05-a[15]*b01)*d; o[7]=(a[8]*b05-a[10]*b02+a[11]*b01)*d;
  o[8]=(a[4]*b10-a[5]*b08+a[7]*b06)*d; o[9]=(a[1]*b08-a[0]*b10-a[3]*b06)*d; o[10]=(a[12]*b04-a[13]*b02+a[15]*b00)*d; o[11]=(a[9]*b02-a[8]*b04-a[11]*b00)*d;
  o[12]=(a[5]*b07-a[4]*b09-a[6]*b06)*d; o[13]=(a[0]*b09-a[1]*b07+a[2]*b06)*d; o[14]=(a[13]*b01-a[12]*b03-a[14]*b00)*d; o[15]=(a[8]*b03-a[9]*b01+a[10]*b00)*d;
  return o; }

// ---------- чтение аксессоров
const CT = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
function acc(i) { const a = g.accessors[i], bv = g.bufferViews[a.bufferView], T = CT[a.componentType], n = NC[a.type];
  const off = (bv.byteOffset || 0) + (a.byteOffset || 0), st = bv.byteStride || T.BYTES_PER_ELEMENT * n;
  const out = new (a.componentType === 5126 ? Float32Array : (T === Uint32Array ? Uint32Array : Float32Array))(a.count * n);
  const dv = new DataView(bin.buffer, bin.byteOffset + off);
  const rd = { 5120: 'getInt8', 5121: 'getUint8', 5122: 'getInt16', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32' }[a.componentType];
  const nrm = a.normalized ? ({ 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 }[a.componentType]) : 0;
  for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) { let v = dv[rd](k * st + c * T.BYTES_PER_ELEMENT, true); if (nrm) v = Math.max(v / nrm, -1); out[k * n + c] = v; }
  return out; }

// ---------- обход
const N = g.nodes, par = new Array(N.length).fill(-1);
N.forEach((n, i) => (n.children || []).forEach(c => par[c] = i));
const local = n => n.matrix ? n.matrix.slice() : trs(n.translation || [0,0,0], n.rotation || [0,0,0,1], n.scale || [1,1,1]);
const world = new Array(N.length);
// поправка осей исходной модели (профиль, поле fix): масштаб, поворот вокруг вертикали, сдвиг. Нужна, чтобы машина встала как требует скин:
// влево +x, вверх +y, вперёд +z, метры, пол на y = 0, середина машины на x = 0.
const fix = prof.fix || {}, fs_ = fix.scale || 1, fa = (fix.turnY || 0) * Math.PI / 180, fm = fix.move || [0, 0, 0];
const FIX = (fs_ === 1 && !fa && !fm[0] && !fm[1] && !fm[2]) ? I() : [Math.cos(fa) * fs_, 0, -Math.sin(fa) * fs_, 0, 0, fs_, 0, 0, Math.sin(fa) * fs_, 0, Math.cos(fa) * fs_, 0, fm[0], fm[1], fm[2], 1];
const roots = g.scenes[g.scene || 0].nodes;
(function walk(i, pm) { world[i] = mul(pm, local(N[i])); (N[i].children || []).forEach(c => walk(c, world[i])); })(roots[0], FIX);
for (let r = 1; r < roots.length; r++) (function walk(i, pm) { world[i] = mul(pm, local(N[i])); (N[i].children || []).forEach(c => walk(c, world[i])); })(roots[r], FIX);

const PIV = prof.pivots;                                    // имя узла исходной модели -> имя оси в скине
const pivots = [{ n: 'body', node: -1 }];
N.forEach((n, i) => { if (PIV[n.name]) pivots.push({ n: PIV[n.name], node: i }); });
const pivOf = i => { for (let k = i; k >= 0; k = par[k]) if (PIV[N[k].name]) return pivots.findIndex(p => p.node === k); return 0; };
const anc = (i, re) => { for (let k = i; k >= 0; k = par[k]) if (re.test(N[k].name || '')) return true; return false; };
const BODY = (prof.bodyParts || []).map(([re, part]) => [new RegExp(re), part]);
const LAMPGLASS = prof.lampGlass ? new RegExp(prof.lampGlass) : null;   // стекло фар: отдельная роль, чтобы линзы не блестели как окна
const DOOR_GLASS = prof.doorGlass ? new RegExp(prof.doorGlass) : null, TAIL = prof.tailLamp ? new RegExp(prof.tailLamp) : null;
function partOf(i, pv) {
  if (pv === 0) {
    for (const [re, part] of BODY) if (anc(i, re)) return part;
    return 'ext';
  }
  if (/^door/.test(pivots[pv].n) && DOOR_GLASS && anc(i, DOOR_GLASS)) return 'win';
  if (TAIL && anc(i, TAIL)) return 'lampr';
  return 'main';
}
const MATS = prof.materials || {}, unknown = new Set();
function matOf(name) { if (MATS[name]) return MATS[name]; unknown.add(name); return name.replace(/^M_/, ''); }

// ---------- сбор групп (ось, часть, материал)
const groups = new Map();
N.forEach((n, i) => {
  if (n.mesh === undefined || world[i] === undefined) return;
  let pv = pivOf(i), part = partOf(i, pv);
  const rel = pv === 0 ? world[i] : mul(inv(world[pivots[pv].node]), world[i]);
  const flip = det3(rel) < 0;
  for (const p of g.meshes[n.mesh].primitives) {
    let mat = matOf(g.materials[p.material].name);
    if (mat === 'Ext_Glass' && LAMPGLASS && anc(i, LAMPGLASS)) mat = 'Ext_LampGlass';
    let roofGlass = part === 'ext' && mat === 'Ext_Glass' && prof.bodyGlassPart;   // только стекло, не весь кузов
    if (roofGlass && prof.bodyGlassMinY) { const ap = g.accessors[p.attributes.POSITION]; if (ap && ap.min && ap.max) { const cy = (ap.min[1] + ap.max[1]) / 2; const wy = rel[5] * cy + rel[13]; if (wy < prof.bodyGlassMinY) roofGlass = false; } }
    const gp = roofGlass ? prof.bodyGlassPart : part;
    const key = pv + '|' + gp + '|' + mat;
    let G = groups.get(key); if (!G) groups.set(key, G = { pv, part: gp, mat, pos: [], nrm: [], uv: [[], [], []], idx: [], vc: 0 });
    const P = acc(p.attributes.POSITION), Nn = acc(p.attributes.NORMAL), ix = acc(p.indices), vc = P.length / 3;
    const uvs = [0, 1, 2].map(k => p.attributes['TEXCOORD_' + k] !== undefined ? acc(p.attributes['TEXCOORD_' + k]) : null);
    for (let v = 0; v < vc; v++) {
      const x = P[v*3], y = P[v*3+1], z = P[v*3+2];
      G.pos.push(rel[0]*x + rel[4]*y + rel[8]*z + rel[12], rel[1]*x + rel[5]*y + rel[9]*z + rel[13], rel[2]*x + rel[6]*y + rel[10]*z + rel[14]);
      const a = Nn[v*3], b = Nn[v*3+1], c = Nn[v*3+2];
      let nx = rel[0]*a + rel[4]*b + rel[8]*c, ny = rel[1]*a + rel[5]*b + rel[9]*c, nz = rel[2]*a + rel[6]*b + rel[10]*c;
      const l = Math.hypot(nx, ny, nz) || 1; G.nrm.push(nx / l, ny / l, nz / l);
      for (let k = 0; k < 3; k++) { const u = uvs[k] || uvs[0]; G.uv[k].push(u ? u[v*2] : 0, u ? u[v*2+1] : 0); }
    }
    // обход треугольников сверяем с нормалями вершин: у зеркальных деталей он бывает перевёрнут
    let agree = 0, against = 0; const base = G.vc * 3;
    for (let t = 0; t < ix.length; t += 3) {
      const A = base + ix[t] * 3, B = base + ix[t+1] * 3, C = base + ix[t+2] * 3;
      const ux = G.pos[B] - G.pos[A], uy = G.pos[B+1] - G.pos[A+1], uz = G.pos[B+2] - G.pos[A+2], wx = G.pos[C] - G.pos[A], wy = G.pos[C+1] - G.pos[A+1], wz = G.pos[C+2] - G.pos[A+2];
      const fx = uy * wz - uz * wy, fy = uz * wx - ux * wz, fz = ux * wy - uy * wx;
      const d = fx * (G.nrm[A] + G.nrm[B] + G.nrm[C]) + fy * (G.nrm[A+1] + G.nrm[B+1] + G.nrm[C+1]) + fz * (G.nrm[A+2] + G.nrm[B+2] + G.nrm[C+2]);
      if (d > 0) agree++; else if (d < 0) against++;
    }
    const rev = against > agree;
    if (rev !== flip) console.log('winding', n.name, 'det<0:', flip, 'agree', agree, 'against', against);
    for (let t = 0; t < ix.length; t += 3) { if (rev) G.idx.push(ix[t] + G.vc, ix[t+2] + G.vc, ix[t+1] + G.vc); else G.idx.push(ix[t] + G.vc, ix[t+1] + G.vc, ix[t+2] + G.vc); }
    G.vc += vc;
  }
});

// лючки зарядки слева и справа лежат одной деталью — делим по сторонам
for (const [key, G] of [...groups]) {
  if (G.part !== 'cap') continue;
  const mk = part => ({ pv: G.pv, part, mat: G.mat, pos: G.pos, nrm: G.nrm, uv: G.uv, idx: [], vc: G.vc });
  const L = mk('capl'), Rr = mk('capr');
  for (let t = 0; t < G.idx.length; t += 3) { const cx = G.pos[G.idx[t] * 3] + G.pos[G.idx[t+1] * 3] + G.pos[G.idx[t+2] * 3]; (cx > 0 ? L : Rr).idx.push(G.idx[t], G.idx[t+1], G.idx[t+2]); }
  groups.delete(key); groups.set(key + 'l', L); groups.set(key + 'r', Rr);
}

// ---------- упрощение
const RULE = prof.simplify || {};                          // материал -> [доля треугольников, допуск в метрах]
const UVN = prof.uvSets || {};                             // материал -> сколько наборов координат текстуры сохранять
const chunks = []; let off = 0;
const push = ta => { const b = Buffer.from(ta.buffer, ta.byteOffset, ta.byteLength); const o = off; chunks.push(b); off += b.length; const pad = (4 - off % 4) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); off += pad; } return o; };
const outG = []; let t0 = 0, t1 = 0, v1 = 0;
for (const G of groups.values()) {
  let idx = new Uint32Array(G.idx); const pos = new Float32Array(G.pos), nrm = new Float32Array(G.nrm);
  t0 += idx.length / 3;
  let [ratio, err] = RULE[G.mat] || [1, 0]; ratio = Math.min(1, ratio * K);
  if (ratio < 1 && idx.length > 600) {
    const target = Math.max(300, Math.floor(idx.length / 3 * ratio) * 3);
    const [ni] = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, nrm, 3, [0.4, 0.4, 0.4], null, target, err / Math.sqrt(K), ['ErrorAbsolute']);
    idx = ni;
  }
  const [remap, uniq] = MeshoptEncoder.reorderMesh(idx, true, false); // idx переписан на месте
  const P = new Float32Array(uniq * 3), Q = new Float32Array(uniq * 3), U = [0, 1, 2].map(() => new Float32Array(uniq * 2));
  for (let v = 0; v < remap.length; v++) { const r = remap[v]; if (r === 0xffffffff) continue;
    for (let c = 0; c < 3; c++) { P[r*3+c] = pos[v*3+c]; Q[r*3+c] = nrm[v*3+c]; }
    for (let k = 0; k < 3; k++) { U[k][r*2] = G.uv[k][v*2]; U[k][r*2+1] = G.uv[k][v*2+1]; } }
  const rng = (A, n) => { const mn = new Array(n).fill(1e9), mx = new Array(n).fill(-1e9); for (let i = 0; i < A.length; i++) { const c = i % n; if (A[i] < mn[c]) mn[c] = A[i]; if (A[i] > mx[c]) mx[c] = A[i]; } return [mn, mx]; };
  const quant = (A, n) => { const [mn, mx] = rng(A, n), o = new Uint16Array(A.length); for (let i = 0; i < A.length; i++) { const c = i % n, d = mx[c] - mn[c] || 1; o[i] = Math.round((A[i] - mn[c]) / d * 65535); } return [o, mn.map(x => +x.toFixed(6)), mx.map(x => +x.toFixed(6))]; };
  const [qp, bmin, bmax] = quant(P, 3);
  const qn = new Int8Array(uniq * 3); for (let i = 0; i < qn.length; i++) qn[i] = Math.round(Math.max(-1, Math.min(1, Q[i])) * 127);
  const e = { p: G.pv, part: G.part, mat: G.mat, vc: uniq, ic: idx.length, bmin, bmax, uv: [] };
  e.op = push(qp); e.on = push(qn);
  for (let k = 0; k < (UVN[G.mat] || 1); k++) { const [qu, mn, mx] = quant(U[k], 2); e.uv.push({ o: push(qu), mn, mx }); }
  if (uniq <= 65535) { e.oi = push(new Uint16Array(idx)); e.w = 2; } else { e.oi = push(idx); e.w = 4; }
  outG.push(e); t1 += idx.length / 3; v1 += uniq;
}

// ---------- оси и анимации
// Движение по профилю: поворот детали вокруг оси axis на deg градусов; at — точка петли. Ось и точка — в координатах машины (влево +x, вверх +y, вперёд +z).
function hingeTracks(o, h) {
  const pin = inv(o.pre), ax = h.axis || [0, 1, 0], al = Math.hypot(ax[0], ax[1], ax[2]) || 1;
  let a = [pin[0]*ax[0] + pin[4]*ax[1] + pin[8]*ax[2], pin[1]*ax[0] + pin[5]*ax[1] + pin[9]*ax[2], pin[2]*ax[0] + pin[6]*ax[1] + pin[10]*ax[2]];
  const l = Math.hypot(a[0], a[1], a[2]) || 1; a = a.map(x => x / l);
  const at = h.at ? [pin[0]*h.at[0] + pin[4]*h.at[1] + pin[8]*h.at[2] + pin[12], pin[1]*h.at[0] + pin[5]*h.at[1] + pin[9]*h.at[2] + pin[13], pin[2]*h.at[0] + pin[6]*h.at[1] + pin[10]*h.at[2] + pin[14]] : o.t.slice();
  const n = 13, ts = [], rv = [], pv = [], q0 = o.r, d = [o.t[0] - at[0], o.t[1] - at[1], o.t[2] - at[2]];
  for (let k = 0; k < n; k++) {
    const ang = (h.deg || 0) * Math.PI / 180 * k / (n - 1), s = Math.sin(ang / 2), q = [a[0] * s, a[1] * s, a[2] * s, Math.cos(ang / 2)];
    // q * q0
    rv.push(q[3]*q0[0] + q[0]*q0[3] + q[1]*q0[2] - q[2]*q0[1], q[3]*q0[1] - q[0]*q0[2] + q[1]*q0[3] + q[2]*q0[0], q[3]*q0[2] + q[0]*q0[1] - q[1]*q0[0] + q[2]*q0[3], q[3]*q0[3] - q[0]*q0[0] - q[1]*q0[1] - q[2]*q0[2]);
    // поворот вектора d кватернионом q
    const [x, y, z, w] = q, tx = 2 * (y * d[2] - z * d[1]), ty = 2 * (z * d[0] - x * d[2]), tz = 2 * (x * d[1] - y * d[0]);
    pv.push(at[0] + d[0] + w * tx + (y * tz - z * ty), at[1] + d[1] + w * ty + (z * tx - x * tz), at[2] + d[2] + w * tz + (x * ty - y * tx));
    ts.push(+(k / (n - 1)).toFixed(4));
  }
  const out = [{ path: 'rotation', t: ts, v: rv.map(x => +x.toFixed(5)) }];
  if (h.at) out.push({ path: 'translation', t: ts, v: pv.map(x => +x.toFixed(5)) });
  return out;
}
const P = pivots.map((p, i) => {
  if (i === 0) return { n: 'body' };
  const nd = N[p.node], o = { n: p.n, pre: world[par[p.node]].map(x => +x.toFixed(6)), t: nd.translation || [0,0,0], r: nd.rotation || [0,0,0,1], tr: [] };
  for (const a of g.animations || []) for (const ch of a.channels) if (ch.target.node === p.node) {
    const s = a.samplers[ch.sampler];
    o.tr.push({ path: ch.target.path, t: Array.from(acc(s.input)).map(x => +x.toFixed(4)), v: Array.from(acc(s.output)).map(x => +x.toFixed(5)) });
  }
  const h = (prof.hinges || {})[p.n];
  if (h) o.tr = hingeTracks(o, h);                          // движение задано в профиле: заменяет анимацию из модели
  if (!o.tr.length) console.log('внимание: у оси', p.n, 'нет движения — в модели нет анимации, в профиле нет hinges.' + p.n);
  return o;
});

const all = Buffer.concat(chunks);
const model = { v: 1, credit: prof.credit || '', piv: P, grp: outG };
const safe = safeString(all.toString('base64'));                          // запретные слова внутри base64 разрезаются
const head = '/* ' + (prof.headerModel || '3D-модель машины') + ' */\nvar S3_MODEL=' + JSON.stringify(model) + ';\n';
assertSafe('описание модели (названия осей, частей, материалов и подпись)', head);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, head + 'var S3_MODEL_BIN=' + safe.text + ';\n');
if (unknown.size) console.log('внимание: материалы без записи в профиле (materials):', [...unknown].join(', '));
const need = ['door_lf', 'door_rf', 'door_lb', 'door_rb', 'trunk'].filter(n => !pivots.some(p => p.n === n));
if (need.length) console.log('внимание: в профиле нет осей', need.join(', '), '— эти детали не будут открываться');
console.log('разрезов в base64:', safe.cuts);
console.log('groups', outG.length, 'tris', t0, '->', t1, 'verts', v1, 'bin', (all.length / 1048576).toFixed(2) + ' MB', 'js', (fs.statSync(OUT).size / 1048576).toFixed(2) + ' MB');
const byMat = {}; outG.forEach(e => byMat[e.mat] = (byMat[e.mat] || 0) + e.ic / 3); console.log(byMat);
