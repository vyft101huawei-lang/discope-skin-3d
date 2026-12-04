/* DiScope 3D · scene3d.js — живая 3D-сцена машины: модель, свет, камера, открытие дверей и акценты.
   Экраны сценой только управляют: S3D.init, S3D.set, S3D.view, S3D.focus, S3D.project. */
var S3D = (function () {
  'use strict';
  var T = window.THREE;
  var R = null, scene, cam, carG, cv;
  var piv = {}, parts = {}, mats = {}, anchors = {}, overlays = {}, lampMats = [], pickList = [];
  var W = 0, H = 0, raf = 0, last = 0, ready = false, dirty = true, fails = '';
  var view = { az: 0.74, el: 0.25 }, vel = { az: 0, el: 0 }, pad = { t: 0.06, b: 0.1, s: 0.05 };
  var st = { door_lf: 0, door_rf: 0, door_lb: 0, door_rb: 0, trunk: 0, hood: 0, capl: 0, capr: 0, roof: 0, lights: 0, win_lf: 0, win_rf: 0, win_lb: 0, win_rb: 0, glow: 0, air: 0, sun: 0, shadeF: 0, shadeR: 0 };
  var userZoom = 1, driveOn = false, wheels = [], roadTex = null, roadMesh = null;
  var tw = {}, subs = [], focusKey = null, focusT = 0;
  var info = { ok: false, gl: '', tris: 0, loadMs: 0, fps: 0, why: '', busy: false };
  var CAR = window.S3_CAR || {};                                   // паспорт модели: js/car-config.js
  var PAINT = CAR.paint, CHARGE = CAR.charge;                       // цвет кузова; лючок зарядки справа (r) или слева (l)
  var RING = CAR.ring, OPEN = CAR.open, LAMPS = CAR.lamps, TARGET = new T.Vector3(0, 0.66, 0), BOX = { x: 1.0, y0: 0, y1: 1.5, z0: -2.6, z1: 2.6 };
  var zm = { x: 0, y: 0, z: 0, k: 1, b: 0 };                              // приближение к выбранной детали: куда сдвинут взгляд и во сколько раз ближе камера
  var FR = null;                                                    // свой кадр (например, только салон); null — вся машина с кольцом
  var v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), v4 = new T.Vector3(), qa = new T.Quaternion(), qb = new T.Quaternion();
  var VIEWS = { q: { az: 0.62, el: 0.24 }, front: { az: 0.0, el: 0.12 }, side: { az: 1.5708, el: 0.07 }, rear: { az: 2.42, el: 0.24 }, top: { az: 1.5708, el: 1.5708 }, cabin: { az: 1.5708, el: 1.5708 } };

  // ---------- данные модели
  function bytes(s) { var b = atob(s), n = b.length, u = new Uint8Array(n); for (var i = 0; i < n; i++) u[i] = b.charCodeAt(i); return u.buffer; }
  function dq(buf, off, n, c, mn, mx) { var q = new Uint16Array(buf, off, n * c), o = new Float32Array(n * c); for (var i = 0; i < o.length; i++) { var k = i % c; o[i] = mn[k] + q[i] / 65535 * (mx[k] - mn[k]); } return o; }

  function texture(key, srgb, ch) {
    var t = new T.Texture(); t.flipY = false; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.channel = ch || 0;
    t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.userData.key = key; return t;
  }
  function loadTextures(list, done) {
    var left = list.length, fin = false;
    function one() { if (--left <= 0 && !fin) { fin = true; done(); } }
    list.forEach(function (t) { var im = new Image(); im.onload = function () { t.image = im; t.needsUpdate = true; one(); }; im.onerror = one; im.src = S3_TEX[t.userData.key]; });
    setTimeout(function () { if (!fin) { fin = true; done(); } }, 3000);
  }

  function makeMaterials(env) {
    var tx = {
      shadow: texture('shadow', true), extPl: texture('extPl', true), extPlMR: texture('extPlO', false, 1), extPlAO: texture('extPlO', false, 2),
      glass: texture('glass', true), extImg: texture('extImg', true), paintO: texture('paintO', false), wheel: texture('wheel', true),
      intPl: texture('intPl', true), intPlMR: texture('intPlO', false, 1), intPlAO: texture('intPlO', false, 2), cloth: texture('cloth', true), clothO: texture('clothO', false),
      intImg: texture('intImg', true), lea2: texture('lea2', true), lea: texture('lea', true), leaO: texture('leaO', false, 1), leaO0: texture('leaO', false, 0), ipaintO: texture('ipaintO', false)
    };
    var tile = CAR.texTile || {};                                   // текстуры, которые кладутся плиткой, — из паспорта модели
    for (var tk in tile) if (tx[tk]) { tx[tk].repeat.fromArray(tile[tk].repeat || [1, 1]); tx[tk].offset.fromArray(tile[tk].offset || [0, 0]); }
    var P = T.MeshPhysicalMaterial, S = T.MeshStandardMaterial;
    function paint(ao) { return new P({ color: PAINT, metalness: 0.55, roughness: 0.36, clearcoat: 1, clearcoatRoughness: 0.03, aoMap: ao, aoMapIntensity: 0.8, envMap: env, envMapIntensity: 1.45 }); }
    mats.Ext_Paint = paint(tx.paintO); mats.Int_Paint = paint(tx.ipaintO);
    if (mats.Ext_Glass) { mats.Ext_LampGlass = mats.Ext_Glass.clone(); mats.Ext_LampGlass.metalness = 0.12; mats.Ext_LampGlass.roughness = 0.22; mats.Ext_LampGlass.opacity = 0.55; mats.Ext_LampGlass.envMapIntensity = 0.45; mats.Ext_LampGlass.color.set(0xeaf6ff); }
    mats.Ext_ChromePlastic = new S({ map: tx.extPl, metalnessMap: tx.extPlMR, roughnessMap: tx.extPlMR, aoMap: tx.extPlAO, metalness: 1, roughness: 1, envMap: env, envMapIntensity: 1.1 });
    mats.Ext_Glass = new P({ map: tx.glass, transparent: true, opacity: 0.9, metalness: 0.85, roughness: 0.03, envMap: env, envMapIntensity: 1.5, side: T.DoubleSide, depthWrite: false });
    mats.Ext_Image = new S({ map: tx.extImg, metalness: 0.4, roughness: 0.45, envMap: env });
    mats.Ext_Lamp = new S({ map: tx.extImg, emissiveMap: tx.extImg, emissive: 0xffffff, emissiveIntensity: 0, metalness: 0.4, roughness: 0.4, envMap: env });
    mats.Ext_Plate = new S({ color: 0x0a0b0d, metalness: 0.3, roughness: 0.6, envMap: env });
    mats.Ext_Wheel = new S({ map: tx.wheel, metalness: 0.55, roughness: 0.62, envMap: env, envMapIntensity: 0.9 });
    mats.ExtCarShadow = new T.MeshBasicMaterial({ map: tx.shadow, color: 0x000000, transparent: true, depthWrite: false, toneMapped: false });
    mats.Int_ChromePlastic = new S({ map: tx.intPl, metalnessMap: tx.intPlMR, roughnessMap: tx.intPlMR, aoMap: tx.intPlAO, metalness: 1, roughness: 1, envMap: env, envMapIntensity: 0.9 });
    mats.Int_Leather = new S({ map: tx.lea, aoMap: tx.leaO, metalness: 0.05, roughness: 0.6, envMap: env, envMapIntensity: 0.8 });
    mats.Int_Leather02 = new S({ map: tx.lea2, aoMap: tx.leaO0, metalness: 0.05, roughness: 0.62, envMap: env, envMapIntensity: 0.8 });
    mats.Int_Cloth = new S({ map: tx.cloth, aoMap: tx.clothO, metalness: 0, roughness: 0.95, envMap: env, envMapIntensity: 0.7 });
    mats.Int_Image = new S({ map: tx.intImg, metalness: 0.3, roughness: 0.5, envMap: env, emissiveMap: tx.intImg, emissive: 0xffffff, emissiveIntensity: 0.12 });
    lampMats = [mats.Ext_Lamp];
    var list = []; for (var k in tx) list.push(tx[k]); return list;
  }

  function build() {
    var M = window.S3_MODEL, buf = bytes(window.S3_MODEL_BIN), tris = 0;
    carG = new T.Group(); scene.add(carG);
    M.piv.forEach(function (p) {
      var a = new T.Group(), b = new T.Group();
      if (p.pre) { a.matrixAutoUpdate = false; a.matrix.fromArray(p.pre); b.position.fromArray(p.t); b.quaternion.fromArray(p.r); }
      a.add(b); carG.add(a); piv[p.n] = { g: b, def: p };
    });
    M.grp.forEach(function (e) {
      var geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(dq(buf, e.op, e.vc, 3, e.bmin, e.bmax), 3));
      geo.setAttribute('normal', new T.BufferAttribute(new Int8Array(buf, e.on, e.vc * 3), 3, true));
      e.uv.forEach(function (u, k) { geo.setAttribute(k ? 'uv' + k : 'uv', new T.BufferAttribute(dq(buf, u.o, e.vc, 2, u.mn, u.mx), 2)); });
      geo.setIndex(new T.BufferAttribute(e.w === 2 ? new Uint16Array(buf, e.oi, e.ic) : new Uint32Array(buf, e.oi, e.ic), 1));
      geo.computeBoundingSphere(); geo.computeBoundingBox();
      var pn = M.piv[e.p].n, key = pn + '.' + e.part, lamp = (e.part === 'lampf' || e.part === 'lampr') && e.mat === 'Ext_Image';
      var m = new T.Mesh(geo, lamp ? mats.Ext_Lamp : mats[e.mat]); m.userData.mat = e.mat; m.userData.key = key;
      if (e.mat !== 'ExtCarShadow') pickList.push(m);
      if (e.mat === 'ExtCarShadow') m.renderOrder = -2;
      if (e.mat === 'Ext_Glass') m.renderOrder = 2;
      var G = parts[key]; if (!G) { G = parts[key] = new T.Group(); piv[pn].g.add(G); }
      G.add(m); tris += e.ic / 3;
    });
    info.tris = Math.round(tris);
    // габариты по кузову
    var bb = new T.Box3(); ['body.ext', 'body.hood', 'trunk.main'].forEach(function (k) { if (parts[k]) { parts[k].updateWorldMatrix(true, true); bb.expandByObject(parts[k]); } });
    BOX = { x: Math.max(-bb.min.x, bb.max.x), y0: 0, y1: bb.max.y, z0: bb.min.z, z1: bb.max.z };
    TARGET.set(0, bb.max.y * 0.46, (bb.min.z + bb.max.z) / 2);
    hinge('body.hood', 'hood'); hinge('body.capl', 'capl'); hinge('body.capr', 'capr'); makeAnchors(bb);
  }

  // капот и лючок зарядки: своих анимаций в модели нет — делаем петлю по габаритам детали
  var hinges = {};
  function hinge(key, name) {
    var G = parts[key]; if (!G) return;
    var b = new T.Box3().setFromObject(G), h = new T.Vector3(), c = b.getCenter(new T.Vector3());
    if (name === 'hood') h.set(0, b.max.y, b.min.z); else h.set(c.x, c.y, b.max.z);
    // под деталью — тёмная ниша, чтобы открытый капот или лючок не показывал пустоту
    var dark = new T.MeshStandardMaterial({ color: 0x040507, metalness: 0, roughness: 1, envMap: mats.Ext_Paint.envMap, envMapIntensity: 0.18, side: T.DoubleSide });
    var under = new T.Group(), two = mats.Ext_Paint.clone(); two.side = T.DoubleSide; mats['two_' + name] = two;
    G.children.forEach(function (m) { under.add(new T.Mesh(m.geometry, dark)); m.material = two; });
    if (name === 'hood') { under.scale.set(0.985, 1, 0.985); under.position.set(0, -0.09, c.z * 0.015); } else under.position.set(c.x > 0 ? -0.025 : 0.025, 0, 0);
    G.parent.add(under);
    var inner = new T.Group(); while (G.children.length) inner.add(G.children[0]);
    inner.position.copy(h).negate(); G.position.copy(h); G.add(inner);
    hinges[name] = { g: G, side: c.x > 0 ? 1 : -1 };
  }

  function centerOf(key, mat) {
    var G = parts[key], b = new T.Box3(); if (!G) return null;
    G.updateWorldMatrix(true, true);
    G.traverse(function (o) { if (o.isMesh && (!mat || o.userData.mat === mat)) { b.union(new T.Box3().copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } });
    return b.isEmpty() ? null : b;
  }
  function makeAnchors(bb) {
    function add(name, key, mat, f, nrm, alt) {
      var b = centerOf(key, mat); if (!b) return;
      var c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3());
      c.x += s.x * f[0] / 2; c.y += s.y * f[1] / 2; c.z += s.z * f[2] / 2;
      var G = parts[key]; G.worldToLocal(c);
      (anchors[name] = anchors[name] || []).push({ g: G, p: c, n: new T.Vector3(nrm[0], nrm[1], nrm[2]).normalize() });
    }
    add('lock', 'door_lf.main', 'Ext_Paint', [1, 0.25, -0.35], [1, 0.15, 0]);
    add('lock', 'door_rf.main', 'Ext_Paint', [-1, 0.25, -0.35], [-1, 0.15, 0]);
    add('trunk', 'trunk.main', 'Ext_Paint', [0, -0.25, -0.85], [0, 0.6, -1]);
    add('hood', 'body.hood', null, [0, 0.6, 0.1], [0, 1, 0.35]);
    add('charge', 'body.cap' + CHARGE, null, [0, 0, 0], [CHARGE === 'l' ? 1 : -1, 0.1, 0]);
    add('climate', 'body.roof', 'Ext_Glass', [0, 1, 0.15], [0, 1, 0]);
    add('lights', 'body.lampf', 'Ext_Glass', [0.72, -0.28, 0.9], [0.45, 0.1, 1]);
    add('lights', 'body.lampf', 'Ext_Glass', [-0.72, -0.28, 0.9], [-0.45, 0.1, 1]);
    add('window', 'door_lf.win', null, [1, 0, 0], [1, 0.3, 0]);
    add('window', 'door_rf.win', null, [-1, 0, 0], [-1, 0.3, 0]);
  }

  // ---------- студия: отражения на кузове
  function makeEnv() {
    var s = new T.Scene(), G = new T.BoxGeometry(1, 1, 1);
    function box(w, h, d, x, y, z, hex, k, side) { var c = new T.Color(hex).multiplyScalar(k); var m = new T.Mesh(G, new T.MeshBasicMaterial({ color: c, side: side || T.FrontSide })); m.scale.set(w, h, d); m.position.set(x, y, z); s.add(m); return m; }
    box(60, 30, 60, 0, 10, 0, 0x05070d, 1, T.BackSide);              // тёмный зал
    box(60, 0.2, 60, 0, -4.9, 0, 0x08201f, 1);                       // пол с бирюзовым отсветом
    box(14, 0.2, 26, 0, 13, 0, 0x8fa6c8, 0.55);                      // мягкий потолок: кузов остаётся чёрным
    box(1.1, 0.2, 22, -4.2, 12, 0, 0xffffff, 11);                    // две длинные лампы над машиной — линии на капоте и крыше
    box(1.1, 0.2, 22, 4.2, 12, 0, 0xffffff, 11);
    box(0.2, 1.3, 24, -13, 5.2, 0, 0xf2f8ff, 9);                     // боковые полосы — блик вдоль борта
    box(0.2, 1.3, 24, 13, 5.2, 0, 0xf2f8ff, 9);
    box(0.2, 4, 26, -18, 0.4, 0, 0x26e8c4, 0.9);                     // бирюзовый отсвет слева
    box(0.2, 4, 26, 18, 0.4, 0, 0x6a4cff, 1.0);                      // фиолетовый справа
    box(12, 1.2, 0.2, 0, 5.5, 17, 0xffffff, 7);                      // полоса спереди
    box(12, 1.2, 0.2, 0, 5.5, -17, 0xdfe9ff, 6);                     // и сзади
    var pm = new T.PMREMGenerator(R), rt = pm.fromScene(s, 0.02, 0.1, 100); pm.dispose();
    s.traverse(function (o) { if (o.material) o.material.dispose(); }); G.dispose();
    return rt.texture;
  }

  // свет фар и фонарей: мягкое пятно поверх лампы, смотрит на зрителя и гаснет, когда лампа отвернулась
  var glows = [];
  function makeGlows() {
    var c = document.createElement('canvas'); c.width = 128; c.height = 64; var x = c.getContext('2d');
    var g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,0.55)'); g.addColorStop(0.5, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.save(); x.scale(1, 0.5); x.fillStyle = g; x.fillRect(0, 0, 128, 128); x.restore();
    var t = new T.CanvasTexture(c);
    function add(key, sel, hex, w, h, nrm) {
      var G = parts[key]; if (!G) return;
      var b = new T.Box3(), any = false, p = new T.Vector3();
      G.traverse(function (m) { if (!m.isMesh || m.userData.mat !== 'Ext_Image') return; var a = m.geometry.attributes.position; for (var i = 0; i < a.count; i += 3) { p.fromBufferAttribute(a, i); if (sel(p)) { b.expandByPoint(p); any = true; } } });
      if (!any) return;
      var m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: t, color: hex, transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
      b.getCenter(m.position); m.scale.set(w, h, 1); m.renderOrder = 5; m.visible = false; G.add(m);
      glows.push({ m: m, g: G, n: new T.Vector3(nrm[0], nrm[1], nrm[2]).normalize() });
    }
    var fd = LAMPS.frontDir, rd = LAMPS.rearDir;
    add('body.lampf', function (p) { return p.z > LAMPS.frontZ && p.x > LAMPS.frontX; }, LAMPS.frontColor, LAMPS.frontGlow[0], LAMPS.frontGlow[1], fd);
    add('body.lampf', function (p) { return p.z > LAMPS.frontZ && p.x < -LAMPS.frontX; }, LAMPS.frontColor, LAMPS.frontGlow[0], LAMPS.frontGlow[1], [-fd[0], fd[1], fd[2]]);
    add('trunk.lampr', function () { return true; }, LAMPS.rearColor, LAMPS.rearGlow[0], LAMPS.rearGlow[1], rd);
  }
  function aimGlows() {
    for (var i = 0; i < glows.length; i++) {
      var o = glows[i], k = st.lights; if (k < 0.01) { o.m.visible = false; continue; }
      var wp = o.m.getWorldPosition(v1), f = v2.copy(o.n).transformDirection(o.g.matrixWorld).dot(v3.copy(cam.position).sub(wp).normalize());
      o.m.visible = f > 0.02; o.m.material.opacity = k * Math.min(1, Math.max(0, f) * 1.6) * 0.95;
      o.g.getWorldQuaternion(qa).invert(); o.m.quaternion.copy(qa.multiply(cam.quaternion));
    }
  }

  function makeFloor() {
    var c = document.createElement('canvas'); c.width = c.height = 512; var x = c.getContext('2d');
    var g = x.createRadialGradient(256, 256, 0, 256, 256, 256);
    g.addColorStop(0, 'rgba(110,245,216,0.20)'); g.addColorStop(0.55, 'rgba(110,245,216,0.10)'); g.addColorStop(0.80, 'rgba(110,245,216,0.05)');
    g.addColorStop(0.845, 'rgba(120,250,225,0.16)'); g.addColorStop(0.862, 'rgba(190,255,240,0.5)'); g.addColorStop(0.88, 'rgba(120,250,225,0.18)'); g.addColorStop(1, 'rgba(110,245,216,0)');
    x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    var m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; m.scale.set(RING.x * 2 / 0.862, RING.z * 2 / 0.862, 1); m.position.set(0, -0.004, TARGET.z); m.renderOrder = -3; scene.add(m);
  }

  // ---------- акцент на детали: светящаяся кромка поверх выбранной части
  // подсветка детали: список кусков модели, какие материалы светятся и (если нужно) рамка в координатах кузова — влево +x, вверх +y, вперёд +z
  var EXT = /^Ext_(Paint|Glass|Image)/, ANY = /./;
  function F(p, m, b) { return { p: p, m: m || EXT, b: b || null }; }
  var REG = CAR.regions, BX = CAR.boxes;                           // места в салоне и на кузове, у которых нет своей детали в модели, и рамки подсветки — из паспорта модели
  var FOCUS = {
    lock: [F(['door_lf.main', 'door_rf.main', 'door_lb.main', 'door_rb.main'])], door_lf: [F(['door_lf.main'])], door_rf: [F(['door_rf.main'])], door_lb: [F(['door_lb.main'])], door_rb: [F(['door_rb.main'])],
    trunk: [F(['trunk.main', 'trunk.lampr'])], hood: [F(['body.hood'])], charge: [F(['body.cap' + CHARGE])], capl: [F(['body.capl'])], capr: [F(['body.capr'])], climate: [F(['body.roof'])],
    lights: [F(['body.lampf', 'trunk.lampr'])], window: [F(['door_lf.win', 'door_rf.win', 'door_lb.win', 'door_rb.win'])], roof: [F(['body.roof'])], body: [F(['body.ext'])],
    win_lf: [F(['door_lf.win'])], win_rf: [F(['door_rf.win'])], win_lb: [F(['door_lb.win'])], win_rb: [F(['door_rb.win'])], lampf: [F(['body.lampf'])], lampr: [F(['trunk.lampr'])],
    glass: [F(['body.wsh'], null, BX.glass)], rglass: [F(['trunk.main'], /^Ext_Glass/)],
    lampfL: [F(['body.lampf'], null, [0, -9, -9, 9, 9, 9])], lampfR: [F(['body.lampf'], null, [-9, -9, -9, 0, 9, 9])],
    lamprL: [F(['trunk.lampr'], null, [0, -9, -9, 9, 9, 9])], lamprR: [F(['trunk.lampr'], null, [-9, -9, -9, 0, 9, 9])],
    wheel_fl: [F(['body.wheelf', 'body.wheel'], ANY, [0, -9, 0, 9, 9, 9])], wheel_fr: [F(['body.wheelf', 'body.wheel'], ANY, [-9, -9, 0, 0, 9, 9])],
    wheel_rl: [F(['body.wheelf', 'body.wheel'], ANY, [0, -9, -9, 9, 9, 0])], wheel_rr: [F(['body.wheelf', 'body.wheel'], ANY, [-9, -9, -9, 0, 9, 0])],
    seat0: [F(['body.int'], /^Int_(Leather|Cloth)/, REG.seat0)], seat1: [F(['body.int'], /^Int_(Leather|Cloth)/, REG.seat1)], seat2: [F(['body.int'], /^Int_(Leather|Cloth)/, REG.seat2)], seat3: [F(['body.int'], /^Int_(Leather|Cloth)/, REG.seat3)],
    steer: [F(['body.int'], ANY, REG.steer)], dash: [F(['body.int'], ANY, REG.dash), F(['body.int'], ANY, BX.tunnel)],
    rshelf: [F(['body.int', 'trunk.main', 'body.ext'], ANY, BX.rshelf)],
    mirror: [F(['door_lf.main'], ANY, REG.mirrorL), F(['door_rf.main'], ANY, REG.mirrorR)]
  };
  var RIMV = 'varying vec3 vN;varying vec3 vV;varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;vec4 mv=viewMatrix*w;vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}';
  var RIMF = 'uniform vec3 c;uniform float k;uniform vec3 b0;uniform vec3 b1;varying vec3 vN;varying vec3 vV;varying vec3 vW;void main(){if(any(lessThan(vW,b0))||any(greaterThan(vW,b1)))discard;float f=1.0-abs(dot(normalize(vN),normalize(vV)));float a=(0.5+0.5*pow(f,2.0))*k;gl_FragColor=vec4(c*a,a);}';
  function rimMat(b) {
    return new T.ShaderMaterial({
      uniforms: { c: { value: new T.Color(0x6ff5d8) }, k: { value: 0 }, b0: { value: new T.Vector3(b ? b[0] : -99, b ? b[1] : -99, b ? b[2] : -99) }, b1: { value: new T.Vector3(b ? b[3] : 99, b ? b[4] : 99, b ? b[5] : 99) } },
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: RIMV, fragmentShader: RIMF
    });
  }
  // kind: 'f' — выбранная деталь (пульсирует), 'm' — постоянная отметка состояния (например, включён обогрев стекла)
  function overlay(name, kind) {
    var id = (kind || 'f') + ':' + name; if (overlays[id]) return overlays[id];
    var o = { mats: [], list: [] };
    (FOCUS[name] || []).forEach(function (f) {
      var mat = rimMat(f.b); o.mats.push(mat);
      f.p.forEach(function (key) {
        var G = parts[key]; if (!G) return;
        G.traverse(function (x) { if (x.isMesh && x.userData.key && f.m.test(x.userData.mat)) { var m = new T.Mesh(x.geometry, mat); m.renderOrder = 5; m.visible = false; x.parent.add(m); o.list.push(m); } });
      });
    });
    return (overlays[id] = o);
  }

  // ---------- климат: потоки воздуха из дефлекторов и тёплое / прохладное свечение сидений и руля (видно, когда крыша снята)
  var air = null, airMat = null, airT = 0, spots = {}, spotTex = null, lastAmb = 0;
  function ribbon(a, c, b, w0, w1) {                                   // лента вдоль дуги a → c → b, расширяется от w0 до w1; вторая лента стоит ребром
    var N = 22, pos = [], uv = [], idx = [], p = new T.Vector3(), d = new T.Vector3(), sd = new T.Vector3(), up = new T.Vector3(0, 1, 0), i, t, k, w;
    for (k = 0; k < 2; k++) for (i = 0; i <= N; i++) {
      t = i / N; w = (w0 + (w1 - w0) * t) * (k ? 0.55 : 1);
      p.set(0, 0, 0).addScaledVector(a, (1 - t) * (1 - t)).addScaledVector(c, 2 * t * (1 - t)).addScaledVector(b, t * t);
      d.set(0, 0, 0).addScaledVector(a, -2 * (1 - t)).addScaledVector(c, 2 - 4 * t).addScaledVector(b, 2 * t).normalize();
      if (k) sd.copy(up); else sd.crossVectors(d, up).normalize();
      pos.push(p.x + sd.x * w, p.y + sd.y * w, p.z + sd.z * w, p.x - sd.x * w, p.y - sd.y * w, p.z - sd.z * w); uv.push(t, 0, t, 1);
    }
    for (k = 0; k < 2; k++) for (i = 0; i < N; i++) { var o = k * (N + 1) * 2 + i * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2));
    g.setIndex(new T.BufferAttribute(new Uint16Array(idx), 1)); g.computeBoundingSphere();
    return g;
  }
  function makeAir() {
    airMat = new T.ShaderMaterial({
      uniforms: { c: { value: new T.Color(0x6ff5d8) }, k: { value: 0 }, t: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide,
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: 'uniform vec3 c;uniform float k;uniform float t;varying vec2 u;void main(){float e=1.0-abs(u.y*2.0-1.0);e=smoothstep(0.0,0.9,e);float w=0.5+0.5*sin((u.x*2.2-t)*6.2832);w=0.3+0.7*w*w;' +
        'float f=smoothstep(0.0,0.08,u.x)*(1.0-smoothstep(0.35,1.0,u.x));float a=e*w*f*k*0.8;gl_FragColor=vec4(mix(c,vec3(1.0),0.25*w*e),a);}'
    });
    air = new T.Group(); air.visible = false;
    function V(x, y, z) { return new T.Vector3(x, y, z); }
    (CAR.air || []).forEach(function (e) {                                                        // ленты от дефлекторов — из паспорта модели
      var m = new T.Mesh(ribbon(V(e.from[0], e.from[1], e.from[2]), V(e.via[0], e.via[1], e.via[2]), V(e.to[0], e.to[1], e.to[2]), e.w[0], e.w[1]), airMat);
      m.renderOrder = 6; air.add(m);
    });
    carG.add(air);
    var cn = document.createElement('canvas'); cn.width = cn.height = 64; var x2 = cn.getContext('2d'), g = x2.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.45, 'rgba(255,255,255,0.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x2.fillStyle = g; x2.fillRect(0, 0, 64, 64);
    spotTex = new T.CanvasTexture(cn);
  }
  // свечение в точке салона: name — имя для повторных вызовов, at [x, y, z], size [ширина, длина], hex — цвет или 0 (погасить)
  function spot(name, at, size, hex) {
    if (!ready && !carG) return;
    var o = spots[name];
    if (!o) {
      if (!hex || !spotTex) return;
      var m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: spotTex, color: hex, transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
      m.rotation.x = -Math.PI / 2; m.position.set(at[0], at[1], at[2]); m.scale.set(size[0], size[1], 1); m.renderOrder = 6; m.visible = false; carG.add(m);
      o = spots[name] = { m: m, k: 0, to: 0 };
    }
    if (hex) o.m.material.color.set(hex);
    o.to = hex ? 1 : 0; kick();
  }
  function airSet(on, hex) { if (!airMat) return; if (hex) airMat.uniforms.c.value.set(hex); set('air', on ? 1 : 0, 700); }
  function ambient(dt) {                                               // true — есть что оживлять (кадры идут, пока окно климата открыто)
    var show = st.roof > 0.5, any = false, k;
    if (air) { air.visible = show && st.air > 0.01; if (air.visible) { airMat.uniforms.k.value = st.air; airMat.uniforms.t.value = airT; any = true; } }
    for (k in spots) {
      var o = spots[k]; if (o.k !== o.to) { o.k += Math.max(-dt * 2.2, Math.min(dt * 2.2, o.to - o.k)); dirty = true; }
      o.m.visible = show && o.k > 0.01; if (o.m.visible) { o.m.material.opacity = o.k * (0.72 + 0.16 * Math.sin(airT * 2.4)); any = true; }
    }
    if (any) airT += dt * 0.55;
    return any;
  }

  // ---------- состояние частей
  function track(p, k) {
    var d = p.def; if (!d.tr) return;
    for (var j = 0; j < d.tr.length; j++) {
      var tr = d.tr[j], ts = tr.t, n = ts.length, tt = k * ts[n - 1], i = 0; while (i < n - 2 && ts[i + 1] < tt) i++;
      var f = Math.max(0, Math.min(1, (tt - ts[i]) / ((ts[i + 1] - ts[i]) || 1)));
      if (tr.path === 'rotation') { qa.fromArray(tr.v, i * 4); qb.fromArray(tr.v, (i + 1) * 4); p.g.quaternion.copy(qa).slerp(qb, f); }
      else { v1.fromArray(tr.v, i * 3); v2.fromArray(tr.v, (i + 1) * 3); p.g.position.copy(v1).lerp(v2, f); }
    }
  }
  function makeWheels() {                                            // колёса крутятся вокруг оси x через их центр
    var w = CAR.wheels || {};
    [['body.wheelf', w.wheel_fl], ['body.wheel', w.wheel_rl]].forEach(function (q) {
      var m = parts[q[0]], c = q[1]; if (!m || !c) return;
      m.updateMatrixWorld(true);
      var ctr = new T.Box3().setFromObject(m).getCenter(new T.Vector3());     // ось колеса — по фактическому центру сетки, а не по паспорту
      var g = new T.Group(); g.position.set(0, ctr.y, ctr.z); m.position.set(0, -ctr.y, -ctr.z);
      g.add(m); carG.add(g); wheels.push(g); info['wheel' + q[0]] = [Math.round(ctr.y * 1000) / 1000, Math.round(ctr.z * 1000) / 1000];
    });
  }
  function makeShelf() {                                             // полка за задними сиденьями: закрывает пустоту в Климате
    if (!CAR.cabinShelf) return;
    var m = new T.Mesh(new T.PlaneGeometry(1.6, 1.3), new T.MeshStandardMaterial({ color: 0x0b0d12, roughness: 1, metalness: 0 }));
    m.rotation.x = -Math.PI / 2; m.position.set(0, 1.15, -1.62); scene.add(m);
  }
  function makeRoad() {                                               // дорога в 3D: полосы уходят вперёд и поворачиваются вместе с камерой
    var c = document.createElement('canvas'); c.width = 256; c.height = 128;
    var g = c.getContext('2d'), grd = g.createLinearGradient(0, 0, 256, 0);
    grd.addColorStop(0, '#30343e'); grd.addColorStop(.5, '#3f4450'); grd.addColorStop(1, '#30343e');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 128);
    g.fillStyle = 'rgba(255,255,255,.035)'; for (var i = 0; i < 60; i++) g.fillRect((i * 71) % 256, (i * 37) % 128, 2, 2);
    g.fillStyle = 'rgba(255,240,200,.8)'; g.fillRect(124, 4, 8, 58);
    roadTex = new T.CanvasTexture(c); roadTex.colorSpace = T.SRGBColorSpace; roadTex.wrapS = T.ClampToEdgeWrapping; roadTex.wrapT = T.RepeatWrapping;
    roadTex.repeat.set(1, 120); roadTex.anisotropy = 4;
    roadMesh = new T.Mesh(new T.PlaneGeometry(24, 400), new T.MeshBasicMaterial({ map: roadTex }));
    roadMesh.rotation.x = -Math.PI / 2; roadMesh.position.set(0, -0.02, 0); roadMesh.renderOrder = -3; roadMesh.visible = false; scene.add(roadMesh);
  }
  function apply() {
    ['door_lf', 'door_rf', 'door_lb', 'door_rb'].forEach(function (k) { if (!piv[k]) return; track(piv[k], st[k]); var w = parts[k + '.win']; if (w) w.position.y = OPEN.win * st['win_' + k.slice(5)]; });
    ['trunk', 'st_l1', 'st_l2', 'st_r1', 'st_r2'].forEach(function (k) { if (piv[k]) track(piv[k], st.trunk); });
    ['sun', 'shadeF', 'shadeR'].forEach(function (k) { if (piv[k]) track(piv[k], st[k]); });   // люк и шторки Song
    if (hinges.hood) hinges.hood.g.rotation.x = OPEN.hood * st.hood;
    if (hinges.capl) hinges.capl.g.rotation.y = -OPEN.cap * st.capl;
    if (hinges.capr) hinges.capr.g.rotation.y = OPEN.cap * st.capr;
    var off = st.roof > 0.5; ['body.roof', 'body.roofint'].forEach(function (k) { if (parts[k]) parts[k].visible = !off; });
    ['sun', 'shadeF', 'shadeR'].forEach(function (k) { if (piv[k]) piv[k].g.visible = !off; });   // в Климате прячем люк и шторки, иначе они закрывают салон
    if (CAR.hideGlassInCabin) {   // если в паспорте модели включено — в Климате прячем и стёкла, иначе они закрывают салон
      if (parts['body.ext']) parts['body.ext'].children.forEach(function (m) { if (m.userData && m.userData.mat === 'Ext_Glass') m.visible = !off; });   // только панорамное стекло в кузове; лобовое и заднее не трогаем, иначе за сиденьями пустота
    }
    for (var i = 0; i < lampMats.length; i++) lampMats[i].emissiveIntensity = LAMPS.power * st.lights;
    if (focusKey) overlay(focusKey).mats.forEach(function (m) { m.uniforms.k.value = st.glow; });
  }

  // ---------- камера: вписать машину в окно при любом повороте
  function place() {
    var ce = Math.cos(view.el), se = Math.sin(view.el), sa = Math.sin(view.az), ca = Math.cos(view.az);
    var dir = v1.set(sa * ce, se, ca * ce), up = v2.set(-sa * se, ce, -ca * se), right = v3.crossVectors(up, dir);
    var th = Math.tan(cam.fov * Math.PI / 360), pb = pad.b + zm.b, tv = th * (1 - pad.t - pb), tHh = th * cam.aspect * (1 - 2 * pad.s);
    var dOpen = Math.max(st.door_lf, st.door_rf, st.door_lb, st.door_rb), bx = BOX.x + OPEN.doorOut * dOpen, by1 = BOX.y1 + OPEN.trunkUp * st.trunk + OPEN.hoodUp * st.hood, bz0 = BOX.z0 - OPEN.trunkBack * st.trunk;   // открытая крышка багажника выступает назад
    var d = 0, cy = 0, bz1 = BOX.z1, by0 = BOX.y0;
    if (FR) { bx = FR.x; by0 = FR.y0; by1 = FR.y1; bz0 = FR.z0; bz1 = FR.z1; }
    var i, x, y, z, px, py, pz;
    for (i = 0; i < 8; i++) {
      x = (i & 1 ? bx : -bx) - TARGET.x, y = (i & 2 ? by1 : by0) - TARGET.y; z = (i & 4 ? bz1 : bz0) - TARGET.z;
      px = x * right.x + y * right.y + z * right.z, py = x * up.x + y * up.y + z * up.z; pz = x * dir.x + y * dir.y + z * dir.z;
      d = Math.max(d, pz + Math.abs(px) / tHh, pz + Math.abs(py) / tv);
    }
    for (i = 0; i < 4 && !FR; i++) {                                  // световое кольцо на полу тоже в кадре
      x = i === 0 ? RING.x : i === 1 ? -RING.x : 0; y = -TARGET.y; z = i === 2 ? RING.z : i === 3 ? -RING.z : 0;
      px = x * right.x + y * right.y + z * right.z; py = x * up.x + y * up.y + z * up.z; pz = x * dir.x + y * dir.y + z * dir.z;
      d = Math.max(d, pz + Math.abs(px) / (tHh * 1.04), pz + Math.abs(py) / (tv * 1.04));
    }
    d = d / (zm.k * userZoom);                                       // приближение: камера ближе и смотрит на деталь; пинч — общий масштаб
    v4.copy(TARGET); v4.x += zm.x; v4.y += zm.y; v4.z += zm.z;
    // приближение идёт прямо к детали: камера не подбирает кадр по бокам (это давало рывки в сторону)
    cy = (pb - pad.t) * th * d;                                    // сдвиг кадра под подписи сверху и снизу
    cam.position.copy(v4).addScaledVector(dir, d).addScaledVector(up, -cy);
    cam.up.copy(up); cam.lookAt(v1.copy(v4).addScaledVector(up, -cy));
    cam.near = Math.max(0.3, d - 6); cam.far = d + 300; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  }

  // ---------- кадр
  function kick() { dirty = true; info.busy = true; if (!raf && ready) { last = 0; raf = requestAnimationFrame(tick); } }
  function tick(now) {
    raf = 0; var real = last ? (now - last) / 1000 : 0, dt = last ? Math.min(0.2, real) : 0.016, active = false;
    if (real > 0) info.fps = info.fps ? info.fps * 0.85 + 0.15 / real : 1 / real;   // честный счёт: только подряд идущие кадры
    last = now;
    for (var k in tw) { var t = tw[k]; t.p = Math.min(1, t.p + dt / t.d); var e = t.p * t.p * (3 - 2 * t.p); t.set(t.a + (t.b - t.a) * e); if (t.p >= 1) delete tw[k]; else active = true; dirty = true; }
    if (!drag.on && (Math.abs(vel.az) > 0.02 || Math.abs(vel.el) > 0.02)) {
      view.az += vel.az * dt; view.el = clampEl(view.el + vel.el * dt); var f = Math.pow(0.0025, dt); vel.az *= f; vel.el *= f; active = true; dirty = true;
    }
    if (focusKey) { focusT += dt; if (focusT < 2.4) { st.glow = 0.62 + 0.38 * Math.cos(focusT * 5.2); active = true; dirty = true; } else if (st.glow !== 0.8) { st.glow = 0.8; dirty = true; } }
    var driveFrame = false;
    if (driveOn && ready) { var wv = dt * 7.5; for (var wi = 0; wi < wheels.length; wi++) wheels[wi].rotation.x += wv;
      if (roadTex) roadTex.offset.y -= dt * 0.85; driveFrame = true; dirty = true; }
    var amb = ambient(dt);
    var still = false;
    if (amb && !dirty && now - lastAmb > 30) { dirty = true; still = true; }   // ожившее окно климата рисуем не чаще 30 кадров в секунду; камера стоит — метки не трогаем
    if (dirty) { dirty = false; lastAmb = now; apply(); place(); scene.updateMatrixWorld(); aimGlows(); R.render(scene, cam); for (var i = 0; !still && i < subs.length; i++) subs[i](); }
    info.busy = active;
    if (active || driveFrame || amb || drag.on) raf = requestAnimationFrame(tick); else last = 0;
  }
  function clampEl(e) { return Math.max(0.03, Math.min(1.5708, e)); }
  function tween(key, a, b, ms, set) { tw[key] = { a: a, b: b, d: Math.max(0.001, ms / 1000), p: 0, set: set }; kick(); }

  // ---------- палец: машина идёт за пальцем, вниз — взгляд сверху
  var drag = { on: false, id: null, x: 0, y: 0, t: 0, moved: 0, live: false, sx: 0, sy: 0 }, SLOP = 9, pts = {}, pinch = null;
  function pinchDist() { var k = Object.keys(pts); if (k.length < 2) return 0; var a = pts[k[0]], b = pts[k[1]]; return Math.sqrt((a.x-b.x)*(a.x-b.x) + (a.y-b.y)*(a.y-b.y)); }
  function bind() {
    cv.addEventListener('pointerdown', function (e) {
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(pts).length === 2) { pinch = { d: pinchDist(), z: userZoom }; drag.on = false; drag.live = false; try { cv.setPointerCapture(e.pointerId); } catch (_) {} kick(); return; }
      drag.on = true; drag.live = false; drag.id = e.pointerId; drag.x = drag.sx = e.clientX; drag.y = drag.sy = e.clientY; drag.t = e.timeStamp; drag.moved = 0; vel.az = vel.el = 0; delete tw.az; delete tw.el; try { cv.setPointerCapture(e.pointerId); } catch (_) {} kick();
    });
    cv.addEventListener('pointermove', function (e) {
      if (pts[e.pointerId]) { pts[e.pointerId].x = e.clientX; pts[e.pointerId].y = e.clientY; }
      if (pinch && Object.keys(pts).length >= 2) { var d = pinchDist(); if (pinch.d > 6 && d > 6) { userZoom = Math.max(0.55, Math.min(2.4, pinch.z * pinch.d / d)); if (user.onScale) user.onScale(userZoom); kick(); } return; }
      if (!drag.on || e.pointerId !== drag.id) return;
      if (!drag.live) { if (Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) <= SLOP) return; drag.live = true; drag.x = e.clientX; drag.y = e.clientY; drag.t = e.timeStamp; return; }   // дрожание пальца при касании — не поворот
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y, dt = Math.max(0.004, (e.timeStamp - drag.t) / 1000), k = 3.4 / Math.max(240, W);
      drag.x = e.clientX; drag.y = e.clientY; drag.t = e.timeStamp; drag.moved += Math.abs(dx) + Math.abs(dy);
      var da = -dx * k, de = dy * k; view.az += da; view.el = clampEl(view.el + de);
      vel.az = vel.az * 0.5 + 0.5 * da / dt; vel.el = vel.el * 0.5 + 0.5 * de / dt; if (drag.moved > 4 && user.onDrag) user.onDrag(); kick();
    });
    function up(e) { delete pts[e.pointerId]; if (Object.keys(pts).length < 2) pinch = null; try { cv.releasePointerCapture(e.pointerId); } catch (_) {} if (e.pointerId !== drag.id) return; drag.on = false; if (!drag.live || e.timeStamp - drag.t > 90) vel.az = vel.el = 0; drag.live = false; vel.az = Math.max(-6, Math.min(6, vel.az)); vel.el = Math.max(-4, Math.min(4, vel.el)); kick(); }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); ready = false; }, false);
    cv.addEventListener('webglcontextrestored', function () { ready = true; kick(); }, false);
  }
  var user = { onDrag: null, onScale: null };

  // ---------- наружу
  function init(canvas, done) {
    var t0 = performance.now(); cv = canvas;
    try {
      if (!T || !window.S3_MODEL) throw new Error('нет данных модели');
      if (!window.S3_CAR) throw new Error('нет паспорта модели');
      R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) { info.why = String(e && e.message || e); if (done) done(false); return false; }
    R.setClearColor(0x000000, 0); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.0; R.outputColorSpace = T.SRGBColorSpace;
    info.gl = R.capabilities.isWebGL2 ? 'WebGL2' : 'WebGL';
    scene = new T.Scene(); cam = new T.PerspectiveCamera(24, 1, 0.3, 60);
    var list, ta = performance.now(), tb, tc;
    try { var env = makeEnv(); tb = performance.now(); list = makeMaterials(env); build(); makeWheels(); info.wheels = wheels.length; makeFloor(); makeRoad(); makeShelf(); makeGlows(); makeAir(); tc = performance.now(); info.tEnv = Math.round(tb - ta); info.tBuild = Math.round(tc - tb); }
    catch (e2) { info.why = String(e2 && e2.message || e2); if (done) done(false); return false; }
    bind(); resize();
    loadTextures(list, function () {
      apply(); place();
      function go() { ready = true; info.ok = true; R.render(scene, cam); info.loadMs = Math.round(performance.now() - t0); kick(); if (done) done(true); }
      if (R.compileAsync) R.compileAsync(scene, cam).then(go, go); else go();   // шейдеры собираются в фоне, экран не замирает
    });
    if (window.ResizeObserver) new ResizeObserver(resize).observe(cv); else window.addEventListener('resize', resize);
    return true;
  }
  function resize() {
    var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h || (w === W && h === H)) return;
    W = w; H = h; R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); R.setSize(w, h, false); cam.aspect = w / h; kick();
    if (ready) { apply(); place(); scene.updateMatrixWorld(); aimGlows(); R.render(scene, cam); }   // сразу новый кадр: холст не мигает при смене размера
  }
  function setView(v, ms) {
    var g = typeof v === 'string' ? VIEWS[v] : v; if (!g) return;
    if ((v === 'top' || v === 'cabin') && cam.aspect < 1) g = { az: Math.PI, el: g.el };   // на высоком экране машина сверху встаёт вдоль экрана
    vel.az = vel.el = 0; var a0 = view.az, a1 = g.az, two = Math.PI * 2; a1 = a0 + ((((a1 - a0) % two) + two + Math.PI) % two - Math.PI);
    if (ms === 0) { delete tw.az; delete tw.el; view.az = a1; view.el = g.el; kick(); return; }
    tween('az', a0, a1, ms || 900, function (x) { view.az = x; }); tween('el', view.el, g.el, ms || 900, function (x) { view.el = x; });
  }
  function set(key, val, ms) {
    if (key === 'cap') key = 'cap' + CHARGE;
    if (!(key in st)) return; val = Math.max(0, Math.min(1, +val || 0));
    if (ms === 0 || !ready) { delete tw[key]; st[key] = val; kick(); return; }
    if (Math.abs(st[key] - val) < 0.001 && !tw[key]) return;
    tween(key, st[key], val, ms || (key === 'trunk' ? 1500 : key === 'roof' ? 1 : 950), function (x) { st[key] = x; });
  }
  function focus(name) {
    if (focusKey) overlay(focusKey).list.forEach(function (m) { m.visible = false; });
    focusKey = name && FOCUS[name] ? name : null; focusT = 0; st.glow = 0;
    if (focusKey) overlay(focusKey).list.forEach(function (m) { m.visible = true; });
    kick();
  }
  // постоянная отметка на детали: цвет (0 — убрать)
  function mark(name, hex) {
    if (!FOCUS[name] || !ready) return;
    if (!hex && !overlays['m:' + name]) return;
    var o = overlay(name, 'm');
    o.mats.forEach(function (m) { if (hex) m.uniforms.c.value.set(hex); m.uniforms.k.value = 0.5; });
    o.list.forEach(function (m) { m.visible = !!hex; }); kick();
  }
  // палец -> деталь машины. Возвращает кусок модели, материал, точку на кузове и место (сиденье, руль, зеркало…), если точка в него попала.
  var pInv = new T.Matrix4(), pO = new T.Vector3(), pD = new T.Vector3(), pA = new T.Vector3();
  function shown(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
  function pick(px, py, skip) {
    if (!ready || !W || !H) return null;
    cam.updateMatrixWorld(true);
    var org = cam.position, dir = pA.set(px / W * 2 - 1, 1 - py / H * 2, 0.5).unproject(cam).sub(org).normalize();
    var best = Infinity, hit = null, EPS = 1e-9;
    for (var n = 0; n < pickList.length; n++) {
      var m = pickList[n], g = m.geometry, bb = g.boundingBox; if ((skip && skip.test(m.userData.key + '/' + m.userData.mat)) || !shown(m)) continue;
      pInv.copy(m.matrixWorld).invert(); pO.copy(org).applyMatrix4(pInv); pD.copy(org).add(dir).applyMatrix4(pInv).sub(pO);
      var ox = pO.x, oy = pO.y, oz = pO.z, dx = pD.x, dy = pD.y, dz = pD.z;
      // рамка куска: мимо — дальше не считаем
      var t0 = 0, t1 = best, a, b, k, c, lo, hi, ok = true;
      for (k = 0; k < 3 && ok; k++) {
        a = k === 0 ? ox : k === 1 ? oy : oz; b = k === 0 ? dx : k === 1 ? dy : dz; lo = k === 0 ? bb.min.x : k === 1 ? bb.min.y : bb.min.z; hi = k === 0 ? bb.max.x : k === 1 ? bb.max.y : bb.max.z;
        if (Math.abs(b) < EPS) { if (a < lo || a > hi) ok = false; }
        else { c = (lo - a) / b; var c2 = (hi - a) / b; if (c > c2) { var sw = c; c = c2; c2 = sw; } if (c > t0) t0 = c; if (c2 < t1) t1 = c2; if (t0 > t1) ok = false; }
      }
      if (!ok) continue;
      var P = g.attributes.position.array, I = g.index.array, L = I.length;
      for (var i = 0; i < L; i += 3) {
        var i0 = I[i] * 3, i1 = I[i + 1] * 3, i2 = I[i + 2] * 3;
        var ax = P[i0], ay = P[i0 + 1], az = P[i0 + 2];
        var e1x = P[i1] - ax, e1y = P[i1 + 1] - ay, e1z = P[i1 + 2] - az, e2x = P[i2] - ax, e2y = P[i2 + 1] - ay, e2z = P[i2 + 2] - az;
        var hx = dy * e2z - dz * e2y, hy = dz * e2x - dx * e2z, hz = dx * e2y - dy * e2x, det = e1x * hx + e1y * hy + e1z * hz;
        if (det > -EPS && det < EPS) continue;
        var f = 1 / det, sx = ox - ax, sy = oy - ay, sz = oz - az, u = f * (sx * hx + sy * hy + sz * hz); if (u < 0 || u > 1) continue;
        var qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = f * (dx * qx + dy * qy + dz * qz); if (v < 0 || u + v > 1) continue;
        var t = f * (e2x * qx + e2y * qy + e2z * qz);
        if (t > 0.05 && t < best) { best = t; hit = m; }
      }
    }
    if (!hit) return null;
    var p = pO.copy(org).addScaledVector(dir, best); carG.worldToLocal(p);
    var r = { key: hit.userData.key, mat: hit.userData.mat, x: p.x, y: p.y, z: p.z, reg: '' };
    for (var name in REG) { var q = REG[name]; if (p.x >= q[0] && p.x <= q[3] && p.y >= q[1] && p.y <= q[4] && p.z >= q[2] && p.z <= q[5]) { r.reg = name; break; } }
    return r;
  }
  // точка на машине -> место на экране (для стеклянных меток); берётся сторона, обращённая к зрителю
  function project(name) {
    var list = anchors[name], best = null; if (!list || !ready) return null;
    for (var i = 0; i < list.length; i++) {
      var a = list[i], p = v1.copy(a.p); a.g.localToWorld(p);
      var n = v2.copy(a.n).transformDirection(a.g.matrixWorld), toCam = v3.copy(cam.position).sub(p).normalize(), f = n.dot(toCam);
      p.project(cam); var r = { x: (p.x * 0.5 + 0.5) * W, y: (0.5 - p.y * 0.5) * H, face: f };
      if (!best || r.face > best.face) best = r;
    }
    return best;
  }
  // своя точка на машине (в координатах кузова: влево +x, вверх +y, вперёд +z) — для меток окон «Управление» и «Климат»
  function anchor(name, list) {
    anchors[name] = list.map(function (a) { return { g: carG, p: new T.Vector3(a[0], a[1], a[2]), n: new T.Vector3(a[3], a[4], a[5]).normalize() }; });
  }
  // кадр: null — вся машина; {x,y0,y1,z0,z1} — только эта часть (салон сверху)
  function frame(b, ms) {
    var a = FR || { x: BOX.x, y0: BOX.y0, y1: BOX.y1, z0: BOX.z0, z1: BOX.z1 }, to = b || { x: BOX.x, y0: BOX.y0, y1: BOX.y1, z0: BOX.z0, z1: BOX.z1 };
    if (!ready || ms === 0) { delete tw.frame; FR = b ? to : null; kick(); return; }
    tween('frame', 0, 1, ms || 900, function (k) {
      FR = k >= 1 && !b ? null : { x: a.x + (to.x - a.x) * k, y0: a.y0 + (to.y0 - a.y0) * k, y1: a.y1 + (to.y1 - a.y1) * k, z0: a.z0 + (to.z0 - a.z0) * k, z1: a.z1 + (to.z1 - a.z1) * k };
    });
  }
  // приблизить камеру к точке машины: p = [x, y, z] (влево, вверх, вперёд) или null — вернуть общий вид
  function zoom(p, k, ms, sink) {                                 // sink — доля кадра снизу, закрытая окном детали: машина встаёт в оставшуюся часть
    var a = { x: zm.x, y: zm.y, z: zm.z, k: zm.k, b: zm.b }, b = p ? { x: p[0] - TARGET.x, y: p[1] - TARGET.y, z: p[2] - TARGET.z, k: k || 1, b: Math.max(0, Math.min(0.5, sink || 0)) } : { x: 0, y: 0, z: 0, k: 1, b: 0 };
    if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.z - b.z) + Math.abs(a.k - b.k) + Math.abs(a.b - b.b) < 0.001 && !tw.zoom) return;
    if (!ready || ms === 0) { delete tw.zoom; zm.x = b.x; zm.y = b.y; zm.z = b.z; zm.k = b.k; zm.b = b.b; kick(); return; }
    tween('zoom', 0, 1, ms || 520, function (t) { zm.x = a.x + (b.x - a.x) * t; zm.y = a.y + (b.y - a.y) * t; zm.z = a.z + (b.z - a.z) * t; zm.k = a.k + (b.k - a.k) * t; zm.b = a.b + (b.b - a.b) * t; });
  }
  function paint(hex) { PAINT = hex; ['Ext_Paint', 'Int_Paint', 'two_hood', 'two_capl', 'two_capr'].forEach(function (k) { if (mats[k]) mats[k].color.set(hex); }); kick(); }
  return {
    init: init, resize: resize, view: setView, pick: pick, mark: mark, set: set, get: function (k) { if (k === 'cap') k = 'cap' + CHARGE; return tw[k] ? tw[k].b : st[k]; }, focus: focus, project: project, paint: paint, info: info,
    onFrame: function (fn) { subs.push(fn); }, onDrag: function (fn) { user.onDrag = fn; }, onScale: function (fn) { user.onScale = fn; }, pad: function (t, b, s) { pad.t = t; pad.b = b; pad.s = s; kick(); },
    angles: function () { return { az: view.az, el: view.el }; }, kick: kick,
    scale: function (v) { if (v === undefined) return userZoom; userZoom = Math.max(0.55, Math.min(2.4, +v || 1)); kick(); return userZoom; },
    drive: function (on) { driveOn = !!on; if (roadMesh) roadMesh.visible = driveOn; if (driveOn) kick(); }, air: airSet, spot: spot, anchor: anchor, frame: frame, box: function () { return BOX; }, zoom: zoom, zoomK: function () { return tw.zoom ? 2 : zm.k; }, size: function () { return [W, H]; }, center: function () { return [TARGET.x, TARGET.y, TARGET.z]; }
  };
})();
