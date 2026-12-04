/* DiScope 3D · car3d.js — живая 3D-машина в карточке схемы.
   Подписей на карточке нет: нажимаются сами детали машины.
   • касание детали — деталь подсвечивается, внизу открываются её действия;
   • двойное касание детали — её главное действие выполняется сразу;
   • двойное касание мимо деталей — переход в салон («Климат») и обратно;
   • палец по машине — поворот; угол сохраняется, пока его не изменит пользователь.
   Один холст на весь скин: каждая перерисовка ставит его в карточку текущего окна (car3dPark → car3dMount).
   Если 3D на телефоне не запустилось — показывается прежняя плоская схема с подписями (carflat.js). */
var C3 = { ok: false, failed: false, started: false, cv: null, park: null, wrap: null, svg: null, mode: '', dyn: [], vb: null, W: 0, H: 0, k: 1, ox: 0, oy: 0,
  tap: null, last: null, tapT: 0, zoneBack: null, zoneAt: '', snaps: {}, snapSig: {}, sig: '', snapT: 0, focus: '', flash: '', flashT: 0, locked: null, blinkT: 0, blinking: false, lamps: 0, first: true,
  view: null, viewC: null, user: false, saveT: 0, from: null, pulse: '', aim: '', hold: '', out: null, eat: 0, pd: null, log: [], zfix: undefined };
var C3_CAR = window.S3_CAR || { view: {}, viewCabin: {}, viewTop: {}, cabin: {}, battery: {}, zoom: {}, wheels: {}, points: {}, pairs: {}, spots: {}, rearGlass: {}, portGrab: [0, 0, 0], credit: '' };   // паспорт модели: js/car-config.js
var C3_DEF = C3_CAR.view;                                      // машина по умолчанию: три четверти спереди слева
var C3_DBL = 360;                                              // мс между касаниями двойного нажатия
var C3_SLOP = 9, C3_TAPMS = 700;                               // касание: палец сдвинулся не больше 9 px и поднят не позже 0,7 с
var C3_ZOOM = C3_CAR.zoom;                                     // приближение к выбранной детали (соседние детали остаются в кадре)
var C3_WH = C3_CAR.wheels;                                     // середины колёс
var C3_DEFC = C3_CAR.viewCabin;                                // салон: сверху, перед — вверху
var C3_TOP = C3_CAR.viewTop;                                   // страница «Батарея»: строго сверху
var C3_CABIN = C3_CAR.cabin;                                   // кадр салона: оба ряда сидений, стёкла и зеркала; капот и багажник — за кадром
var C3_BODY = { x1: 100, x2: 260, y1: 4, y2: 342 };            // место кузова на схеме батареи (в единицах схемы)
var C3_WARM = 0xff8a2a, C3_COOL = 0x4fd2ff, C3_MINT = 0x6ff5d8;
var C3_AT = C3_CAR.points;                                     // точки на машине (влево +x, вверх +y, вперёд +z) и куда смотрит их поверхность: для значков и кольца выбранной детали
var C3_AT2 = C3_CAR.pairs;                                     // места из двух точек (зеркала)
var C3_DOOR = { door_lf: 0, door_rf: 1, door_lb: 2, door_rb: 3 };
var C3_WHEEL = { fl: 'Переднее левое колесо', fr: 'Переднее правое колесо', rl: 'Заднее левое колесо', rr: 'Заднее правое колесо' };
function c3DriveOn() { var v = sget('c3drive'); return v === null || v === undefined ? true : !!v; }
function c3DriveNow() { return c3DriveOn() && carOnline() !== false; }
function c3ScaleNow() { var v = Number(sget('c3scale')); return isFinite(v) && v > 0 ? v : 1; }

TR['Полночь'] = ['Північ', 'Midnight'];
TR['модель машины'] = ['модель авто', 'car model'];
TR['У 3D-скина одно оформление — тёмное, со стеклом и бирюзовым светом. Светлой темы пока нет.'] = ['У 3D-скіна одне оформлення — темне, зі склом і бірюзовим світлом. Світлої теми поки немає.', 'The 3D skin has one look — dark, with glass and teal light. There is no light theme yet.'];
TR['Переднее левое колесо'] = ['Переднє ліве колесо', 'Front left wheel'];
TR['Переднее правое колесо'] = ['Переднє праве колесо', 'Front right wheel'];
TR['Заднее левое колесо'] = ['Заднє ліве колесо', 'Rear left wheel'];
TR['Заднее правое колесо'] = ['Заднє праве колесо', 'Rear right wheel'];
TR['Касание детали — действия'] = ['Дотик до деталі — дії', 'Tap a part for actions'];
TR['двойное — запуск'] = ['подвійний — запуск', 'double tap to run'];
TR['Двойное касание кузова — салон'] = ['Подвійний дотик до кузова — салон', 'Double tap the body for the cabin'];
TR['Двойное касание мимо деталей — назад'] = ['Подвійний дотик повз деталі — назад', 'Double tap off the parts to go back'];
TR['Вернуть вид'] = ['Повернути вигляд', 'Reset view'];
TR['Зоны касания'] = ['Зони дотику', 'Touch zones'];
TR['Откройте экран с машиной'] = ['Відкрийте екран з машиною', 'Open the screen with the car'];
TR['Салон'] = ['Салон', 'Cabin'];
TR['Отображение элементов'] = ['Відображення елементів', 'Show element badges'];
TR['Значки управления на схеме авто'] = ['Значки керування на схемі авто', 'Control badges on car diagram'];
TR['Элементы на Главной'] = ['Елементи на Головній', 'Elements on Home'];
TR['Выберите, что показывать на схеме авто на Главной'] = ['Виберіть, що показувати на схемі авто на Головній', 'Choose what to show on the car diagram on Home'];
TR['Двери, капот и багажник'] = ['Двері, капот і багажник', 'Doors, hood and trunk'];
TR['Окна, люк и шторки'] = ['Вікна, люк і шторки', 'Windows, sunroof and shades'];
TR['Фары и свет'] = ['Фари і світло', 'Headlights and lights'];
TR['Климат, сиденья и обогревы'] = ['Клімат, сидіння і обігрівачі', 'Climate, seats and heaters'];
TR['Свет салона'] = ['Світло салону', 'Cabin light'];

function car3dOwns(e) { return !!(e && e.target && e.target.id === 's3-cv'); }     // палец на машине — это поворот, а не листание
function car3dMoving() { return false; }
function car3dGroup(m) { return m === 'clim' ? 'c' : m === 'battery' ? 'b' : 'a'; }
function car3dViewOf(m) { if (m === 'battery') return C3_TOP; if (m === 'clim') { var v = C3.viewC || C3_DEFC; return { az: v.az, el: Math.max(1.05, v.el) }; } return C3.view || C3_DEF; }
function car3dTurn(a, b) { var d = (a.az - b.az) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return Math.abs(d) + Math.abs(a.el - b.el); }
function car3dOff(m) { var g = car3dGroup(m); return g === 'b' ? false : car3dTurn(car3dViewOf(m), g === 'c' ? C3_DEFC : C3_DEF) > 0.05; }
function car3dRoofZones() { var c = D.car || {}; return ['sun', 'shadeF', 'shadeR'].filter(function (k) { return zoneTiles(k).own.length > 0 || (k === 'sun' && 'sunroof_open' in c); }); }
function car3dCabZones() {
  var rear = zoneTiles('cabRL').own.length || zoneTiles('cabRR').own.length;
  return (rear ? [['cabL', 'cabL'], ['cabR', 'cabR'], ['cabRL', 'cabRL'], ['cabRR', 'cabRR']] : [['cabL', 'cabL2'], ['cabR', 'cabR2']]).filter(function (q) { return zoneTiles(q[0]).own.length > 0; });
}
// значки-кружки на всех вкладках с карточкой авто
var C3_HOME_GROUPS = { body: 'Двери, капот и багажник', win: 'Окна, люк и шторки', light: 'Фары и свет', clim: 'Климат, сиденья и обогревы', cab: 'Свет салона' };
function car3dBadgeList(mode, groups) {
  var c = D.car || {}, list = [];
  groups = groups || {};
  function add(key, at, ic, on, col, g) { if (capZoneVisible(key) && (mode !== 'home' || groups[g] !== false)) list.push([key, at || key, ic, on, col]); }
  var bodyOn = function (k) {
    if (k === 'hood') return c.hood_open === true;
    if (k === 'trunk') return c.trunk_open === true;
    if (k === 'portL') return portState('portL') === true;
    if (k === 'portR') return portState('portR') === true;
    return (c.doors || {})[SIDES[+k.slice(-1)]] === true;
  };
  var bodyIcon = function (k) { return k === 'hood' ? 'hood' : k === 'trunk' ? 'trunk' : /^door/.test(k) ? 'door' : 'ev'; };
  if (mode === 'home' || mode === 'body') {
    ['hood', 'trunk', 'portL', 'portR', 'door0', 'door1', 'door2', 'door3'].forEach(function (k) { add(k, k, bodyIcon(k), bodyOn(k), '#ffb26b', 'body'); });
  }
  if (mode === 'home' || mode === 'win') {
    ['w0', 'w1', 'w2', 'w3'].forEach(function (k, i) { var v = (c.windows || {})[SIDES[i]]; add(k, k, 'win', isNum(v) && v > 0, '#7cc4ff', 'win'); });
    car3dRoofZones().forEach(function (k) { add(k, k, 'sun', k === 'sun' ? c.sunroof_open === true : zoneTiles(k).own.some(isOn), '#7cc4ff', 'win'); });
  }
  if (mode === 'home' || mode === 'light') {
    ['lampLo', 'lampHi'].forEach(function (k) { add(k, k, 'light', zoneTiles(k).own.some(isOn), '#ffe08a', 'light'); });
    ['flash', 'find'].forEach(function (k) { add(k, k, 'sound', zoneTiles(k).own.some(isOn), '#ffe08a', 'light'); });
  }
  if (mode === 'home' || mode === 'clim') {
    add('fg', 'fg', 'fg', zoneTiles('fg').own.some(isOn), '#ffb26b', 'clim');
    add('rg', 'rg', 'rg', zoneTiles('rg').own.some(isOn), '#ffb26b', 'clim');
    [0, 1, 2, 3].forEach(function (i) {
      var ts = seatTiles(i); if (!ts.length) return;
      var on = ts.some(isOn), vent = ts.some(function (t) { return kind(t).vent; });
      add('seat' + i, 'seat' + i, vent ? 'fan' : 'heat', on, vent ? '#7cc4ff' : '#ffb26b', 'clim');
    });
    add('steer', 'steer', 'heat', zoneTiles('steer').own.some(isOn), '#ffb26b', 'clim');
    add('mirror', 'mirror', 'heat', zoneTiles('mirror').own.some(isOn), '#ffb26b', 'clim');
    add('climate', 'climate', 'clim', zoneTiles('climate').own.some(isOn), '#7cc4ff', 'clim');
  }
  if (mode === 'home') {
    car3dCabZones().forEach(function (q) { add(q[0], q[1], 'light', zoneTiles(q[0]).own.some(isOn), '#ffe08a', 'cab'); });
  }
  return list;
}
// подсказка под машиной вместо легенды цветов
function car3dHint(mode) {
  if (C3.failed || typeof S3D === 'undefined') return '';
  var hint = '<div class="legend c3-hint"><span>' + L('Касание детали — действия') + ' · ' + L('двойное — запуск') + '</span><span>' + L(mode === 'clim' ? 'Двойное касание мимо деталей — назад' : 'Двойное касание кузова — салон') + '</span></div>';
  return '<div class="c3-foot">' + (mode === 'home' ? (C3.powerHtml || '') : '') + hint + '</div>';
}

// ---------- карточка: холст с машиной, значки только у того, чего на кузове не видно (шторки, свет салона)
function carSvg(mode) {
  if (C3.failed || typeof S3D === 'undefined') return carSvgFlat(mode);
  var c = D.car || {}, o = '', sel = sheet && sheet.t === 'zone' ? sheet.key : null, m = mode || 'home';
  var badge = function (key, at, ic, on, col) {
    var st = zoneState(key);
    return '<g class="hot badge' + (on ? ' on' : '') + (sel === key ? ' sel' : '') + '" data-zone="' + key + '" data-c3a="' + at + '" data-c3k="b" role="button" tabindex="0" aria-label="' + esc(zoneName(key) + ': ' + st[0]) + '" style="--bc:' + col + '"><circle r="12" class="bg"/>' + SI(ic, -7, -7, 14, on ? col : '#d6e4ec') + '</g>';
  };
  var badges = car3dBadgeList(m, m === 'home' ? c3HomeBadges : null);
  if (badges.length) o += '<g class="c3-badges">' + badges.map(function (b) { return badge(b[0], b[1], b[2], b[3], b[4]); }).join('') + '</g>';
  // вторая страница «Главной»: батарея под полом машины и её значения
  if (m === 'battery') {
    var pct = toNum(c.soc), fill = pct === null ? 0 : Math.max(0, Math.min(100, pct));
    o += '<defs><marker id="energyArrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto" markerUnits="strokeWidth"><path d="M0 0L5 2.5L0 5Z" fill="#6ff5d8"/></marker>' +
      '<linearGradient id="c3bat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9dfff0" stop-opacity=".5"/><stop offset="1" stop-color="#1fb89c" stop-opacity=".28"/></linearGradient></defs>';
    o += '<rect class="c3-batt" x="140" y="118" width="80" height="150" rx="14"/>';
    o += '<rect x="145" y="' + (263 - fill * 1.4).toFixed(1) + '" width="70" height="' + (fill * 1.4).toFixed(1) + '" rx="9" fill="url(#c3bat)"/>';
    for (var br = 1; br < 10; br++) o += '<path d="M147 ' + (123 + br * 14) + 'H213" stroke="#6ff5d8" stroke-opacity=".28" stroke-width=".8"/>';
    o += '<text class="c3-batt-v" x="180" y="198" text-anchor="middle">' + (pct === null ? '—' : esc(num(pct, 0)) + '%') + '</text>';
    var pair = function (a, b, unit, d) { var aa = toNum(a), bb = toNum(b); return (aa === null ? '—' : num(aa, d)) + ' / ' + (bb === null ? '—' : num(bb, d)) + ' ' + unit; };
    [[true, 54, 'Ёмкость', dash(c.capacity_kwh, L('кВт·ч'), 1), 150, 136], [false, 54, 'Расчётная ёмкость', dash(c.capacity_calc_kwh, L('кВт·ч'), 1), 210, 136],
      [true, 134, 'Батарея min / max', pair(c.batt_temp_min, c.batt_temp_max, '°C', 1), 150, 172], [false, 134, 'Напряжение', dash(c.batt_v, L('В'), 1), 210, 172],
      [true, 214, 'Ток батареи', dash(c.batt_a, L('А'), 1), 150, 220], [false, 214, 'Средний расход', dash(c.avg_kwh_per100, L('кВт·ч/100 км'), 1), 210, 220],
      [true, 294, 'Ячейки min / max', pair(c.cell_v_min, c.cell_v_max, L('В'), 3), 150, 252], [false, 294, 'Разброс ячеек', dash(c.cell_delta_mv, L('мВ'), 0), 210, 252]].forEach(function (q) {
      var left = q[0], x = left ? 90 : 270, y = q[1];
      o += '<g class="battery-callout"><path d="M' + (left ? 96 : 264) + ' ' + (y + 5) + 'H' + (left ? 112 : 248) + 'L' + q[4] + ' ' + q[5] + '" fill="none" stroke="#6ff5d8" stroke-opacity=".6" stroke-width=".85" marker-end="url(#energyArrow)"/>' +
        '<text x="' + x + '" y="' + y + '" text-anchor="' + (left ? 'end' : 'start') + '"><tspan class="bp-label" x="' + x + '">' + esc(L(q[2])) + '</tspan><tspan class="bp-value" x="' + x + '" dy="15">' + esc(q[3]) + '</tspan></text></g>';
    });
    o += '<text x="180" y="-13" text-anchor="middle" class="ln">' + esc(L('Батарея и энергия')) + '</text>';
  }
  // кольцо на выбранной детали: стоит в её точке и идёт за машиной
  if (m !== 'battery') o += '<g class="c3-ring" style="display:none"><circle class="c3-pulse" r="9"><animate attributeName="r" values="4;17" dur="1.5s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="1.5s" repeatCount="indefinite"/></circle></g>';

  var power = '';
  if (m === 'home') {
    var pst = powerState(), pcmd = powerStartCmd(), pbusy = busy.power || powerBusy() || (pcmd && busy['cmd:' + pcmd]);
    if (pst) { var plab = L(pst === 'on' ? (powerStopUsable() || !powerClimate() ? 'Машина включена. Нажмите, чтобы выключить двигатель и закрыть замки' : 'Климат включён. Нажмите, чтобы выключить') : pst === 'off' ? (pcmd === 'keyless_start_engine' ? 'Машина выключена. Нажмите, чтобы завести' : 'Машина выключена. Нажмите, чтобы включить климат') : 'Состояние машины неизвестно');
      power = '<button class="auto-power pw-' + pst + (pbusy ? ' busy' : '') + '" data-power="' + pst + '" aria-label="' + esc(plab) + '" title="' + esc(plab) + '"' + (pst === 'unknown' ? ' aria-disabled="true"' : '') + '>' + (pbusy ? '<i class="sp"></i>' : '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3v9M6.3 5.8a8.5 8.5 0 1 0 11.4 0"/></svg>') + '</button>'; }
  }
  if (m === 'home') C3.powerHtml = power;
  var unl = (m === 'home' || m === 'body') && lockedNow() === false;
  var reset = m === 'battery' ? '' : '<button class="c3-reset" data-c3reset="1" aria-label="' + esc(L('Вернуть вид')) + '" title="' + esc(L('Вернуть вид')) + '"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg></button>';
  var scene = (m === 'home' && c3DriveNow()) ? '<div class="c3-scene" aria-hidden="true"><i class="sky"></i><i class="sun"></i><i class="earth"></i></div>' : '';
  return '<div class="car-wrap c3' + (carOnline() === false ? ' pale' : '') + (unl ? ' c3-unl' : '') + (C3.ok ? '' : ' c3-wait') + (car3dOff(m) ? ' c3-moved' : '') + (scene ? ' c3-drive' : '') + '" data-c3="' + m + '">' + scene +
    '<div class="c3-slot"><div class="c3-load"><i class="sp"></i><span>' + esc(L('Загрузка…')) + '</span></div></div>' +
    '<svg class="car3d" viewBox="' + (m === 'light' ? '-12 8 384 340' : '-12 -16 384 360') + '" width="100%" role="group" aria-label="' + L('Машина') + '">' + o + '</svg>' + reset + '</div>';
}

// ---------- холст: убрать перед перерисовкой, поставить в карточку после
function car3dPark() {
  if (!C3.cv) { C3.cv = document.getElementById('s3-cv'); C3.park = document.getElementById('s3-park'); }
  if (C3.cv && C3.park && C3.cv.parentNode !== C3.park) C3.park.appendChild(C3.cv);
  C3.wrap = null; C3.svg = null; C3.dyn = []; C3.ring = null;
  var sc = document.getElementById('screen'); C3.keepY = sc ? sc.scrollTop : null;   // место экрана до перерисовки
}
function car3dMount() {
  if (C3.failed || typeof S3D === 'undefined') return;
  if (!C3.cv) car3dPark();
  var slots = document.querySelectorAll('#screen .c3-slot'), slot = null, i;
  for (i = 0; i < slots.length; i++) {
    var s = slots[i], pane = s.closest('.car-pane');
    if (s.closest('.ctl-ghost') || (pane && !pane.classList.contains('is-active'))) { car3dGhost(s); continue; }
    if (!slot) slot = s;
  }
  if (!slot || !C3.cv) { if (C3.ok) S3D.focus(null); C3.focus = ''; car3dSheet(); return; }
  slot.appendChild(C3.cv);
  C3.wrap = slot.parentNode; C3.svg = C3.wrap.querySelector('svg.car3d'); C3.ring = C3.svg.querySelector('.c3-ring');
  var mode = C3.wrap.getAttribute('data-c3') || 'home', changed = mode !== C3.mode, g0 = car3dGroup(C3.mode), g1 = car3dGroup(mode);
  C3.mode = mode; C3.vb = mode === 'light' ? [-12, 8, 384, 340] : [-12, -16, 384, 360];
  C3.dyn = [].slice.call(C3.svg.querySelectorAll('[data-c3a]')).map(function (el) { return { el: el, a: el.getAttribute('data-c3a'), k: el.getAttribute('data-c3k'), zone: el.getAttribute('data-zone'), x: 0, y: 0, px: 0, py: 0, hide: true }; });
  car3dSheet(true); C3.keepY = null;
  if (!C3.started) { car3dStart(); return; }
  if (!C3.ok) return;
  S3D.resize();
  car3dMirror(mode);
  if (C3.first) { S3D.view(car3dViewOf(mode), 0); car3dFit(0); C3.first = false; }
  else if (changed) { C3.hold = ''; if (g0 !== g1) { C3.user = false; S3D.view(car3dViewOf(mode), 750); } car3dFit(g0 !== g1 ? 750 : 0); }
  S3D.drive(c3DriveNow() && mode === 'home');
  C3.W = 0; car3dPlace(); S3D.kick();
  clearTimeout(C3.snapT); if (!sheet && C3.snapSig[mode] !== C3.sig) C3.snapT = setTimeout(function () { C3.wantSnap = true; if (C3.ok) S3D.kick(); }, 1400);   // снимок для листания — только когда вид машины изменился
}
// кадр и поля: в салоне — только салон; на остальных окнах — вся машина целиком при любом повороте
function car3dFit(ms) {
  if (!C3.ok) return;
  var m = C3.mode, vb = C3.vb, W = C3.cv.clientWidth, H = C3.cv.clientHeight; C3.fitW = W; C3.fitH = H;
  if (m === 'battery') {
    var k = Math.min(W / vb[2], H / vb[3]), ox = (W - vb[2] * k) / 2, oy = (H - vb[3] * k) / 2;
    S3D.frame(C3_CAR.battery, 0);
    S3D.pad(Math.max(0.02, (oy + (C3_BODY.y1 - vb[1]) * k) / H), Math.max(0.02, 1 - (oy + (C3_BODY.y2 - vb[1]) * k) / H), Math.max(0.03, (ox + (C3_BODY.x1 - vb[0]) * k) / W));
  } else if (m === 'clim') { S3D.frame(null, ms); S3D.pad(0.06, 0.06, 0.02); }   // салон сверху, но машина целиком: не режем перед и зад
  else { S3D.frame(null, ms); S3D.pad(0.03, m === 'home' ? 0.05 : 0.07, 0.015); }
}
// окно детали (дверь, окно, багажник…) открыто — машина остаётся на виду над ним: экран подвигается к схеме, а после закрытия возвращается
function car3dSheet(redraw) {
  var box = document.getElementById('sheet'), sc = document.getElementById('screen'), at = tab + '/' + ctl;
  var on = !!(sheet && sheet.t === 'zone' && C3.ok && C3.wrap && C3.mode !== 'battery');
  if (box) box.classList.toggle('c3-zone', on);
  if (!sc) return;
  if (on && C3.zoneBack === null) {
    var d = C3.wrap.getBoundingClientRect().top - sc.getBoundingClientRect().top - 6;
    C3.zoneBack = sc.scrollTop; C3.zoneAt = at;
    if (Math.abs(d) > 4) car3dScroll(sc, sc.scrollTop + d);
  } else if (on && redraw && C3.keepY !== null && Date.now() - (C3.zoneT || 0) > 700 && Math.abs(sc.scrollTop - C3.keepY) > 1) {
    sc.scrollTop = C3.keepY;                                    // перерисовка окна не сдвигает машину под пальцем
  } else if (!on && C3.zoneBack !== null) {
    var b = C3.zoneBack; C3.zoneBack = null;
    if (!sheet && C3.zoneAt === at) car3dScroll(sc, b);
  }
}
function car3dScroll(sc, y) { C3.zoneT = Date.now(); try { sc.scrollTo({ top: Math.max(0, y), behavior: carCalm() ? 'auto' : 'smooth' }); } catch (e) { sc.scrollTop = Math.max(0, y); } }
function car3dGhost(slot) {                                    // соседняя страница при листании: снимок машины вместо живого холста
  var w = slot.parentNode, m = w && w.getAttribute('data-c3'), u = C3.snaps[m] || C3.snaps[C3.mode];
  if (u) { slot.style.backgroundImage = 'url(' + u + ')'; slot.classList.add('snap'); }
}
function car3dGhosts() {                                       // все карточки, где сейчас нет живого холста, получают снимок
  [].forEach.call(document.querySelectorAll('#screen .c3-slot'), function (s) { if (!C3.cv || C3.cv.parentNode !== s) car3dGhost(s); });
}
// ---------- цвет кузова: палитра из паспорта (palette), выбранный цвет хранится на модель
function paintKey() { return 'paint_' + (C3_CAR.id || 'car'); }
function paintColor() { var v = sget(paintKey()); return typeof v === 'number' ? v : C3_CAR.paint; }
function paintSet(hex) {
  if (typeof C3_CAR.paint === 'undefined') return;
  sset(paintKey(), hex === C3_CAR.paint ? null : hex);
  if (C3.ok) S3D.paint(hex);
}
function car3dStart() {
  C3.started = true;
  var keep = function (v, d) { return v && isNum(v.az) && isNum(v.el) ? { az: v.az, el: Math.max(0.03, Math.min(1.5708, v.el)) } : { az: d.az, el: d.el }; };
  var vid = C3_CAR.id || 'car';
  C3.view = keep(sget('c3view_' + vid), C3_DEF); C3.viewC = keep(sget('c3viewc_' + vid), C3_DEFC);
  if (C3.viewC.el < 1.05) C3.viewC.el = C3_DEFC.el;   // салон всегда сверху: низкий угол от прошлой модели не тащим
  var done = false, fail = function () { if (done) return; done = true; C3.failed = true; window.__s3ready = true; car3dPark(); try { logAdd('3d', 'нет 3D: ' + ((S3D.info && S3D.info.why) || '?')); } catch (e) {} draw(); };
  try {
    var ret = S3D.init(C3.cv, function (ok) {
      if (done) return; if (!ok) return fail();
      done = true; C3.ok = true;
      S3D.paint(paintColor());                                     // цвет кузова из настроек
      S3D.scale(c3ScaleNow()); S3D.onScale(function (v) { sset('c3scale', v); });   // пинч-масштаб запоминается
      Object.keys(C3_AT).forEach(function (k) { S3D.anchor('c3_' + k, [C3_AT[k]]); });
      Object.keys(C3_AT2).forEach(function (k) { S3D.anchor('c3_' + k, C3_AT2[k]); });
      S3D.onFrame(car3dPlace);
      S3D.onDrag(function () { if (C3.mode !== 'battery') C3.user = true; });
      car3dBind();
      S3D.drive(c3DriveNow() && C3.mode === 'home');
      window.__s3ready = true;
      draw();
    });
    if (ret === false) fail();
  } catch (e) { fail(); }
  setTimeout(function () { if (!done) fail(); }, 45000);
}
function car3dSnapSoon() {                                     // машину повернули — снимки для листания устарели
  var g = car3dGroup(C3.mode); Object.keys(C3.snaps).forEach(function (m) { if (car3dGroup(m) === g) { delete C3.snaps[m]; delete C3.snapSig[m]; } });
  clearTimeout(C3.snapT); C3.snapT = setTimeout(function () { C3.wantSnap = true; if (C3.ok) S3D.kick(); }, 1200);
}
// вернуть машину в исходное положение (кнопка появляется только после поворота)
function car3dReset() {
  if (!C3.ok || C3.mode === 'battery') return;
  var c = C3.mode === 'clim'; C3.user = false;
  var vid = C3_CAR.id || 'car';
  if (c) { C3.viewC = { az: C3_DEFC.az, el: C3_DEFC.el }; sset('c3viewc_' + vid, null); } else { C3.view = { az: C3_DEF.az, el: C3_DEF.el }; sset('c3view_' + vid, null); }
  S3D.view(car3dViewOf(C3.mode), 650); S3D.scale(1); sset('c3scale', null); if (C3.wrap) C3.wrap.classList.remove('c3-moved'); car3dSnapSoon();
}

// ---------- палец на машине: касание или поворот
// Касание считается по самому холсту (pointer-события, на старых WebView — touch), а не по «клику»:
// iOS не присылает клик с пустых слоёв и переносит его на ближайшую кнопку.
function car3dBind() {
  var cv = C3.cv, d = document;
  var ts = function (e) { return e && e.timeStamp > 0 ? e.timeStamp : Date.now(); };   // время самого касания, а не его обработки: занятый экран касание не теряет
  var down = function (id, x, y, e) { C3.tap = { id: id, x: x, y: y, t: ts(e), far: 0 }; };
  var move = function (id, x, y) { var t = C3.tap; if (t && t.id === id) t.far = Math.max(t.far, Math.abs(x - t.x) + Math.abs(y - t.y)); };
  var up = function (id, x, y, how, e) {
    var t = C3.tap; if (!t || t.id !== id) return; C3.tap = null; t.far = Math.max(t.far, Math.abs(x - t.x) + Math.abs(y - t.y));
    if (t.far <= C3_SLOP && ts(e) - t.t < C3_TAPMS) car3dTapAt(t.x, t.y, how, ts(e)); else if (t.far > C3_SLOP) car3dSnapSoon();
  };
  var cancel = function () { C3.tap = null; }, ptrs = 0;
  var pdown = function () { ptrs++; if (ptrs > 1) C3.tap = null; };      // второй палец — пинч, а не касание детали
  var pup = function () { ptrs = Math.max(0, ptrs - 1); };
  if (window.PointerEvent) {
    cv.addEventListener('pointerdown', pdown, true);
    cv.addEventListener('pointerup', pup, true);
    cv.addEventListener('pointercancel', pup, true);
    cv.addEventListener('pointerdown', function (e) { if (e.isPrimary === false || e.button > 0) return; down(e.pointerId, e.clientX, e.clientY, e); });
    cv.addEventListener('pointermove', function (e) { move(e.pointerId, e.clientX, e.clientY); });
    cv.addEventListener('pointerup', function (e) { up(e.pointerId, e.clientX, e.clientY, 'pointer:' + (e.pointerType || ''), e); });
    cv.addEventListener('pointercancel', cancel);
      } else {
    var pt = function (e) { return (e.changedTouches && e.changedTouches[0]) || e; };
    cv.addEventListener('touchstart', function (e) { var q = pt(e); if (e.touches && e.touches.length > 1) { C3.tap = null; return; } down('t', q.clientX, q.clientY, e); }, { passive: true });
    cv.addEventListener('touchmove', function (e) { var q = pt(e); move('t', q.clientX, q.clientY); }, { passive: true });
    cv.addEventListener('touchend', function (e) { var q = pt(e); up('t', q.clientX, q.clientY, 'touch', e); if (e.cancelable) e.preventDefault(); });
    cv.addEventListener('touchcancel', cancel);
    cv.addEventListener('mousedown', function (e) { down('m', e.clientX, e.clientY, e); });
    cv.addEventListener('mousemove', function (e) { move('m', e.clientX, e.clientY); });
    cv.addEventListener('mouseup', function (e) { up('m', e.clientX, e.clientY, 'mouse', e); });
  }
  cv.addEventListener('click', function () {});               // холст «нажимаемый»: iOS не уводит касание машины на соседнюю кнопку
  // касание началось на машине, а «клик» пришёл на другую кнопку — это перенос iOS, его не выполняем
  d.addEventListener('pointerdown', function (e) {
    if (e.clientX > innerWidth - 130 && e.clientY < 62) return;   // угол приложения: не перехватываем кнопку DiScope
    var t = e.target; C3.pd = { cv: t === cv, t: Date.now() };
    C3.out = car3dZoneOn() && t !== cv && t.closest && !t.closest('.sheet') && !t.closest('[data-c3reset]') ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: ts(e), far: 0 } : null;
  }, true);
  d.addEventListener('pointermove', function (e) { var o = C3.out; if (o && o.id === e.pointerId) o.far = Math.max(o.far, Math.abs(e.clientX - o.x) + Math.abs(e.clientY - o.y)); }, true);
  d.addEventListener('pointercancel', function () { C3.out = null; }, true);
  // окно детали открыто, касание мимо машины и мимо окна — окно закрывается (кнопка под пальцем при этом не срабатывает)
  d.addEventListener('pointerup', function (e) {
    if (e.clientX > innerWidth - 130 && e.clientY < 62) return;
    var o = C3.out; C3.out = null; if (!o || o.id !== e.pointerId || !car3dZoneOn()) return;
    if (o.far <= C3_SLOP && ts(e) - o.t < C3_TAPMS) { C3.eat = Date.now() + 700; clearTimeout(C3.tapT); sheet = null; draw(); }
  }, true);
}
function car3dZoneOn() { return !!(sheet && sheet.t === 'zone' && C3.ok && C3.wrap && C3.mode !== 'battery'); }
// рамка холста на экране. Старые WebKit отдают рамку без учёта масштаба страницы (zoom) — приводим к экранным точкам.
function car3dZoomFix() {
  if (C3.zfix === undefined) {
    try {
      var a = document.createElement('div'); a.style.cssText = 'position:fixed;left:0;top:0;zoom:2;visibility:hidden;pointer-events:none';
      a.innerHTML = '<i style="display:block;width:10px;height:10px"></i>'; document.body.appendChild(a);
      C3.zfix = a.firstChild.getBoundingClientRect().width < 15; document.body.removeChild(a);
    } catch (e) { C3.zfix = false; }
  }
  return C3.zfix ? (typeof layoutScale === 'number' ? layoutScale : 100) / 100 : 1;
}
function car3dRect() { var r = C3.cv.getBoundingClientRect(), q = car3dZoomFix(); return { left: r.left * q, top: r.top * q, width: r.width * q, height: r.height * q }; }
// точка экрана -> точка холста в единицах сцены
function car3dPoint(cx, cy) { S3D.resize(); var rc = car3dRect(), sz = S3D.size(); return { x: (cx - rc.left) * (sz[0] / (rc.width || 1)), y: (cy - rc.top) * (sz[1] / (rc.height || 1)), rc: rc, sz: sz }; }
function car3dLog() { return C3.log; }

// ---------- проверка на телефоне: поверх машины рисуются точки — какая деталь откликнется в каждом месте экрана
var C3_PROBE = ['#ff5a5a', '#58e06a', '#3aa0ff', '#ffe04a', '#ff6ae0', '#4af0f0', '#ff9a3a', '#ffffff', '#a070ff', '#b0f040'];
function car3dProbe() {
  var old = document.getElementById('c3-probe'); if (old) old.parentNode.removeChild(old);
  sub = null; sheet = null; tab = 'car'; draw();
  var tries = 0, lastTop = null, go = function () {
    var tp = C3.cv ? Math.round(C3.cv.getBoundingClientRect().top) : null, calm = C3.ok && C3.wrap && tp === lastTop && S3D.zoomK() < 1.001 && !S3D.info.busy; lastTop = tp;
    if (!calm && tries++ < 25) { setTimeout(go, 250); return; }                 // ждём, пока машина и экран остановятся
    if (!C3.ok || !C3.wrap || !C3.cv || C3.mode === 'battery') { toast(L('Откройте экран с машиной')); return; }
    var rc = car3dRect(), o = document.createElement('canvas'), k = Math.min(window.devicePixelRatio || 1, 2), vw = window.innerWidth, vh = window.innerHeight;
    o.id = 'c3-probe'; o.width = Math.round(vw * k); o.height = Math.round(vh * k);
    o.style.cssText = 'position:fixed;left:0;top:0;width:' + vw + 'px;height:' + vh + 'px;z-index:60;pointer-events:none';
    document.body.appendChild(o);
    var g = o.getContext('2d'), col = {}, n = 0, y = Math.max(0, rc.top), y1 = Math.min(vh, rc.top + rc.height), STEP = 8; g.scale(k, k);
    var legend = function () {
      var keys = Object.keys(col), hh = keys.length * 19 + 40, ly = Math.min(vh - 10 - hh, rc.top + rc.height + 6), lw = Math.min(vw - 16, 250); g.textBaseline = 'middle';
      g.fillStyle = '#060a16'; g.fillRect(8, ly, lw, hh); g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1; g.strokeRect(8.5, ly + 0.5, lw - 1, hh - 1);   // сплошная рамка: это окно проверки поверх экрана
      g.font = 'bold 14px sans-serif'; g.fillStyle = '#7df5dc'; g.fillText(L('Зоны касания'), 18, ly + 16); g.font = '14px sans-serif';
      keys.forEach(function (z, i) { g.fillStyle = col[z]; g.fillRect(18, ly + 30 + i * 19 + 4, 11, 11); g.fillStyle = '#fff'; g.fillText(/^wheel_/.test(z) ? L(C3_WHEEL[z.slice(6)]) : zoneName(z), 37, ly + 30 + i * 19 + 10); });
    };
    var row = function () {
      if (!o.parentNode) return;
      for (var r = 0; r < 6 && y < y1; r++, y += STEP) for (var x = rc.left; x < rc.left + rc.width; x += STEP) {
        var q = car3dPoint(x, y), h = car3dFind(q.x, q.y), z = h.zone || (h.wheel ? 'wheel_' + h.wheel : '');
        if (!z) { if (h.key) { g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x, y, 1, 1); } continue; }
        if (!col[z]) col[z] = C3_PROBE[n++ % C3_PROBE.length];
        g.fillStyle = col[z]; g.fillRect(x - 1.5, y - 1.5, 3, 3);
      }
      if (y < y1) setTimeout(row, 0); else legend();
    };
    row();
    setTimeout(function () { var off = function () { if (o.parentNode) o.parentNode.removeChild(o); document.removeEventListener('pointerdown', off, true); }; document.addEventListener('pointerdown', off, true); }, 600);
  };
  setTimeout(go, 600);
}

// ---------- приближение к выбранной детали
// какая доля холста окажется под окном детали, когда экран доедет до машины
function car3dHidden() {
  var sh = document.querySelector('#sheet .sheet'), sc = document.getElementById('screen'); if (!sh || !sc || !car3dZoneOn()) return 0;
  var rc = car3dRect(), q = car3dZoomFix(), wr = C3.wrap.getBoundingClientRect(), sr = sc.getBoundingClientRect(), box = sh.offsetParent ? sh.offsetParent.getBoundingClientRect() : { top: 0 };
  var d = (wr.top - sr.top) * q - 6; d = Math.max(-sc.scrollTop, Math.min(d, sc.scrollHeight - sc.clientHeight - sc.scrollTop));   // сколько экрану ещё ехать
  var top = box.top + sh.offsetTop, hid = (rc.top - d + rc.height - top) / (rc.height || 1);
  return Math.max(0, Math.min(0.5, Math.round(hid * 50) / 50));
}
function car3dAim(ms) {
  if (!C3.ok) return;
  var z = car3dZoneOn() ? sheet.key : C3.hold, key = C3.mode === 'battery' ? '' : (z || ''), sig = key + '@' + car3dGroup(C3.mode);
  if (sig === C3.aim) return; C3.aim = sig;
  var p = key ? (C3_WH[key] || C3_AT[key] || (C3_AT2[key] && C3_AT2[key].reduce(function (a, q) { return [a[0] + q[0] / C3_AT2[key].length, a[1] + q[1] / C3_AT2[key].length, a[2] + q[2] / C3_AT2[key].length]; }, [0, 0, 0]))) : null;
  if (!p) { S3D.zoom(null, 1, ms); return; }
  var c = C3.mode === 'clim', t = S3D.center(), c0 = c ? [0, (C3_CABIN.y0 + C3_CABIN.y1) / 2, (C3_CABIN.z0 + C3_CABIN.z1) / 2] : t, s = c ? C3_ZOOM.sc : C3_ZOOM.s;
  S3D.zoom([t[0] + (p[0] - c0[0]) * s, t[1] + (p[1] - c0[1]) * s, t[2] + (p[2] - c0[2]) * s], c ? C3_ZOOM.kc : C3_ZOOM.k, ms || 620, 0);
}

// ---------- палец: что под ним
function car3dFocusOf(z) {
  if (/^door\d$/.test(z)) return ['door_lf', 'door_rf', 'door_lb', 'door_rb'][+z.slice(-1)];
  if (/^w\d$/.test(z)) return ['win_lf', 'win_rf', 'win_lb', 'win_rb'][+z.slice(-1)];
  if (/^seat\d$/.test(z) || z === 'steer' || z === 'mirror' || z === 'hood' || z === 'trunk') return z;
  if (z === 'lampLo' || z === 'lampHi') return capZoneVisible('lampLo') && capZoneVisible('lampHi') ? (z === 'lampLo' ? 'lampfL' : 'lampfR') : 'lampf';
  if (z === 'flash' || z === 'find') return capZoneVisible('flash') && capZoneVisible('find') ? (z === 'flash' ? 'lamprL' : 'lamprR') : 'lampr';
  if (z === 'rg') return C3.mode === 'clim' ? 'rshelf' : 'rglass';   // в салоне стекло за кадром — светится полка под ним
  return { portL: 'capl', portR: 'capr', fg: 'glass', win: 'window', climate: 'dash', sun: 'roof', shadeF: 'roof', shadeR: 'roof', cabL: 'roof', cabR: 'roof', cabRL: 'roof', cabRR: 'roof' }[z] || '';
}
function car3dNear(h, list) {                                  // ближайшая из точек (для крыши: люк, шторки, свет салона)
  var best = null, bd = 1e9;
  list.forEach(function (q) { var a = C3_AT[q[1]], d = (a[0] - h.x) * (a[0] - h.x) + (a[2] - h.z) * (a[2] - h.z); if (d < bd) { bd = d; best = q[0]; } });
  return best;
}
function car3dMap(m, h, px, py) {
  var key = h.key, part = key.split('.')[0], z = null, ok = capZoneVisible, pair = function (a, b, left) { return ok(a) && ok(b) ? (left ? a : b) : ok(a) ? a : ok(b) ? b : null; };
  if (m === 'home' || m === 'body') {
    if (part in C3_DOOR) z = m === 'home' && /\.win$/.test(key) ? 'w' + C3_DOOR[part] : 'door' + C3_DOOR[part];
    else if (key === 'body.hood') z = 'hood';
    else if (key === 'body.capl') z = 'portL';
    else if (key === 'body.capr') z = 'portR';
    else if (part === 'trunk') z = m === 'home' && h.mat === 'Ext_Glass' && zoneTiles('rg').own.length ? 'rg' : 'trunk';
    else if (key === 'body.wsh' && m === 'home' && zoneTiles('fg').own.length) z = 'fg';
    else if (key === 'body.roof' && m === 'home') z = car3dNear(h, car3dRoofZones().map(function (k) { return [k, k]; }));
    else if (key === 'body.lampf' && m === 'home') z = pair('lampLo', 'lampHi', h.x > 0);
    else if (key === 'trunk.lampr' && m === 'home') z = pair('flash', 'find', h.x > 0);
    else if (key === 'body.ext') ['portL', 'portR'].forEach(function (p) { var a = C3_AT[p]; var g = C3_CAR.portGrab; if (Math.abs(h.x - a[0]) < g[0] && Math.abs(h.y - a[1]) < g[1] && Math.abs(h.z - a[2]) < g[2]) z = p; });   // вокруг лючка — тоже лючок: он маленький
  } else if (m === 'win') {
    if (part in C3_DOOR) z = 'w' + C3_DOOR[part];
    else if (key === 'body.roof') z = car3dNear(h, car3dRoofZones().map(function (k) { return [k, k]; }));
  } else if (m === 'light') {
    if (key === 'body.lampf') z = pair('lampLo', 'lampHi', h.x > 0);
    else if (key === 'trunk.lampr') z = pair('flash', 'find', h.x > 0);
    else if (key === 'body.roof') z = car3dNear(h, car3dCabZones());
  } else if (m === 'clim') {
    var t = S3D.pick(px, py, /wsh|\.win|Ext_Glass|roof/);     // что видно сквозь стекло
    if (t && t.key === 'body.int' && /^seat\d$|^steer$/.test(t.reg)) z = t.reg;
    else if (key === 'body.wsh') z = 'fg';
    else if ((part === 'trunk' && h.mat === 'Ext_Glass') || (Math.abs(h.x) < C3_CAR.rearGlass.x && (h.z < C3_CAR.rearGlass.z || (t && t.z < C3_CAR.rearGlass.z)))) z = 'rg';   // за спинками заднего ряда — заднее стекло
    else if (part in C3_DOOR && /^mirror/.test(h.reg)) z = 'mirror';
    else if (t && t.key === 'body.int') z = 'climate';
  }
  return z && ok(z) ? z : null;
}
function car3dFind(px, py) {
  var r = { zone: null, wheel: '', focus: '', key: '' }, bd = 26 * 26 * C3.k * C3.k;
  C3.dyn.forEach(function (q) { if (q.k !== 'b' || q.hide) return; var d = (q.px - px) * (q.px - px) + (q.py - py) * (q.py - py); if (d < bd) { bd = d; r.zone = q.zone; } });
  if (!r.zone) {
    var h = S3D.pick(px, py);
    if (h) { r.key = h.key + (h.reg ? '/' + h.reg : ''); r.zone = car3dMap(C3.mode, h, px, py); if (!r.zone && /^body\.wheel/.test(h.key) && (C3.mode === 'home' || C3.mode === 'body')) r.wheel = (h.z > 0 ? 'f' : 'r') + (h.x > 0 ? 'l' : 'r'); }
  }
  r.focus = r.zone ? car3dFocusOf(r.zone) : r.wheel ? 'wheel_' + r.wheel : '';
  return r;
}
// ---------- касание и двойное касание
function car3dTapAt(cx, cy, how, at) {
  if (!C3.ok || !C3.wrap || C3.mode === 'battery') return;
  var q = car3dPoint(cx, cy), px = q.x, py = q.y;
  var now = at || (window.performance && performance.now ? performance.now() : Date.now()), hit = car3dFind(px, py), prev = C3.last, dbl = !!(prev && now - prev.t < C3_DBL && Math.abs(cx - prev.x) + Math.abs(cy - prev.y) < 44);
  clearTimeout(C3.tapT); C3.last = dbl ? null : { t: now, x: cx, y: cy, hit: hit };
  car3dRipple(cx, cy);
  C3.log.push({ at: new Date().toISOString(), how: how || 'call', mode: C3.mode, tap: [Math.round(cx), Math.round(cy)], canvas: [Math.round(q.rc.left), Math.round(q.rc.top), Math.round(q.rc.width), Math.round(q.rc.height)], scene: q.sz, point: [Math.round(px), Math.round(py)], scale: typeof layoutScale === 'number' ? layoutScale : null, zoomFix: C3.zfix, dpr: window.devicePixelRatio, part: hit.key || null, zone: hit.zone || (hit.wheel ? 'wheel_' + hit.wheel : null), double: dbl, sheet: sheet && sheet.t === 'zone' ? sheet.key : null }); if (C3.log.length > 20) C3.log.shift();
  if (dbl) {
    var z = prev.hit.zone || hit.zone;                          // двойное касание запускает деталь первого касания
    if (z && /^(sun|shadeF|shadeR)$/.test(z) && C3.mode === 'home') { car3dCabin(); return; }   // на Главной двойное касание крыши — в салон
    if (z) car3dRun(z); else if (!hit.wheel && !prev.hit.wheel) car3dCabin();
    return;
  }
  if (hit.zone) { car3dFlash(hit.focus, hit.zone); C3.tapT = setTimeout(function () { car3dOpen(hit.zone); }, C3_DBL + 20); }
  else if (hit.wheel) { C3.hold = hit.focus; if (sheet && sheet.t === 'zone') { sheet = null; draw(); } car3dFlash(hit.focus, ''); toast(L(C3_WHEEL[hit.wheel]) + ' · ' + tyre(((D.car || {}).tyres || {})[hit.wheel])); }
  else if (sheet && sheet.t === 'zone') C3.tapT = setTimeout(function () { if (sheet && sheet.t === 'zone') { sheet = null; draw(); } }, C3_DBL + 20);
}
// одно касание: действия детали. Если у машины для детали нет кнопок — показываем её состояние.
function car3dOpen(z) {
  if (capZoneControl(z)) { sheet = { t: 'zone', key: z }; if (!cache.tiles) loadTiles(); draw(); return; }
  C3.hold = z; if (sheet && sheet.t === 'zone') { sheet = null; draw(); }   // открытое окно другой детали закрывается: выбрана эта
  car3dFlash(car3dFocusOf(z), z);
  toast(zoneName(z) + ' · ' + zoneState(z)[0]);
}
// двойное касание: главное действие детали — то же, что первая кнопка в её окне
function car3dRun(z) {
  var q = zoneTiles(z), t = q.own[0] || q.rel.filter(function (x) { return kind(x).lock; })[0] || q.rel[0];
  car3dFlash(car3dFocusOf(z), z);
  if (!t) { toast(zoneName(z) + ' · ' + zoneState(z)[0]); return; }
  if (!canUse(t)) { toast(disabledReason(t)); return; }
  if (busy[keyOf(t)]) return;
  toast(nameOf(t) + ' · ' + verb(t));
  press(effCmd(t), undefined, keyOf(t), null, t);
}
// двойное касание мимо деталей: в салон и обратно
function car3dCabin() {
  clearTimeout(C3.flashT); C3.flash = ''; C3.pulse = '';
  if (C3.mode === 'clim') { var b = C3.from || { tab: 'car', ctl: ctl }; C3.from = null; tab = b.tab; if (b.tab === 'controls' && b.ctl) { ctl = b.ctl; sset('ctl', ctl); } }
  else { C3.from = { tab: tab, ctl: ctl }; tab = 'controls'; ctl = 'clim'; sset('ctl', ctl); }
  sub = null; sheet = null; sset('tab', tab); var sc = document.getElementById('screen'); if (sc) sc.scrollTop = 0; draw();
}
// подсветить деталь на короткое время (окно действий держит подсветку само, пока открыто)
function car3dFlash(f, z) {
  clearTimeout(C3.flashT); C3.flash = f || ''; C3.pulse = z || '';
  if (C3.ok && f !== C3.focus) { C3.focus = f || ''; S3D.focus(f || null); }
  car3dRing(); car3dAim(); if (C3.ok) S3D.kick();
  C3.flashT = setTimeout(function () { C3.flash = ''; C3.pulse = ''; C3.hold = ''; car3dAim(); if (!(sheet && sheet.t === 'zone') && C3.ok) { C3.focus = ''; S3D.focus(null); } car3dRing(); }, 1900);
}
function car3dRipple(cx, cy) {                                 // круг под пальцем: касание принято
  var r = document.getElementById('c3-ripple'); if (!r) { r = document.createElement('i'); r.id = 'c3-ripple'; document.body.appendChild(r); }
  r.style.left = cx + 'px'; r.style.top = cy + 'px'; r.classList.remove('go'); void r.offsetWidth; r.classList.add('go');
}
// клики: кнопка «Вернуть вид»; лишние клики после касания машины или закрытия окна детали гасим
document.addEventListener('click', function (e) {
  var t = e.target; if (!t || !t.closest) return;
  if (t.closest('[data-c3reset]')) { e.stopPropagation(); e.preventDefault(); car3dReset(); return; }
  if (Date.now() < C3.eat && !t.closest('.sheet')) { e.stopPropagation(); e.preventDefault(); return; }
  if (C3.pd && C3.pd.cv && Date.now() - C3.pd.t < 900 && t !== C3.cv) { e.stopPropagation(); e.preventDefault(); }
}, true);

// ---------- машина на экране повторяет настоящую
function car3dMirror(mode) {
  var c = D.car || {}, d = c.doors || {}, w = c.windows || {}, body = mode === 'home' || mode === 'body', DOOR = ['door_lf', 'door_rf', 'door_lb', 'door_rb'], WIN = ['win_lf', 'win_rf', 'win_lb', 'win_rb'];
  var ms = C3.first ? 0 : undefined;
  SIDES.forEach(function (s, i) { S3D.set(DOOR[i], d[s] === true && mode !== 'battery' && mode !== 'clim' ? 0.74 : 0, ms); S3D.set(WIN[i], isNum(w[s]) ? Math.max(0, Math.min(1, w[s] / 100)) : 0, ms); });
  S3D.set('trunk', c.trunk_open === true && mode !== 'battery' && mode !== 'clim' ? 1 : 0, ms); S3D.set('hood', c.hood_open === true && mode !== 'battery' && mode !== 'clim' ? 1 : 0, ms);
  S3D.set('capl', portState('portL') === true ? 1 : 0, ms); S3D.set('capr', portState('portR') === true || ((c.charging === true || c.plugged === true) && portState('portR') === null) ? 1 : 0, ms);
  S3D.set('roof', mode === 'clim' ? 1 : 0, 0);
  S3D.set('sun', c.sunroof_open === true ? 1 : 0, ms);
  ['shadeF', 'shadeR'].forEach(function (z) { S3D.set(z, zoneTiles(z).own.some(isOn) ? 1 : 0, ms); });
  C3.lamps = pick(function (k) { return k.lamp && !k.cab; }).some(isOn) ? 1 : 0; if (!C3.blinking) S3D.set('lights', C3.lamps, 300);
  var lk = lockedNow(); if (C3.locked !== null && lk !== null && lk !== C3.locked && body) car3dBlink(lk ? 1 : 2);   // заперли — фары мигнут раз, отперли — два
  if (lk !== null) C3.locked = lk;
  var clim = c.ac_on === true || (c.ac_on == null && zoneTiles('climate').own.some(isOn)), want = toNum(c.ac_set_temp), cab = toNum(c.cabin_temp);
  S3D.air(mode === 'clim' && clim, want !== null && cab !== null && want > cab + 1 ? C3_WARM : want !== null && cab !== null && want < cab - 1 ? C3_COOL : C3_MINT);
  [0, 1, 2, 3].forEach(function (i) {
    var ts = mode === 'clim' ? seatTiles(i).filter(function (t) { return !isMassage(t) && isOn(t); }) : [], v = ts.some(function (t) { return kind(t).vent; }), h = !v && ts.length > 0;
    var sp = C3_CAR.spots['seat' + i]; if (sp) S3D.spot('seat' + i, sp.at, sp.size, h ? C3_WARM : v ? C3_COOL : 0);
  });
  if (C3_CAR.spots.steer) S3D.spot('wheel', C3_CAR.spots.steer.at, C3_CAR.spots.steer.size, mode === 'clim' && pick(function (k) { return k.steer && !k.seat; }).some(isOn) ? C3_WARM : 0);
  // включённый обогрев виден на самой детали: стекло и зеркала светятся тёплым
  var warm = mode === 'home' || mode === 'clim';
  S3D.mark('glass', warm && zoneTiles('fg').own.some(isOn) ? C3_WARM : 0); S3D.mark('rglass', warm && zoneTiles('rg').own.some(isOn) ? C3_WARM : 0);
  S3D.mark('mirror', mode === 'clim' && zoneTiles('mirror').own.some(isOn) ? C3_WARM : 0);
  C3.sig = [mode, C3.cv.clientWidth, SIDES.map(function (s) { return (d[s] === true ? 1 : 0) + ':' + (isNum(w[s]) ? w[s] : 0); }).join(), c.trunk_open === true, c.hood_open === true, S3D.get('capl'), S3D.get('capr'), C3.lamps, clim, lk].join('|');
  var zs = sheet && sheet.t === 'zone' ? sheet.key : '', f = zs ? car3dFocusOf(zs) : C3.flash;
  if (zs) C3.pulse = zs; else if (!C3.flash) C3.pulse = '';
  if (f !== C3.focus) { C3.focus = f; S3D.focus(f || null); }
  car3dAim();
}
function car3dBlink(n) {
  clearTimeout(C3.blinkT); C3.blinking = true;
  (function step(left) {
    S3D.set('lights', 1, 110);
    C3.blinkT = setTimeout(function () { S3D.set('lights', left > 1 ? 0 : C3.lamps, 260); if (left > 1) C3.blinkT = setTimeout(function () { step(left - 1); }, 300); else C3.blinking = false; }, 240);
  })(n);
}


// ---------- каждый кадр: значки и кольцо идут за машиной; угол, выбранный пальцем, запоминается
function car3dPlace() {
  if (!C3.ok || !C3.wrap || !C3.cv) return;
  var W = C3.cv.clientWidth, H = C3.cv.clientHeight; if (!W || !H) return;
  if (W !== C3.W || H !== C3.H) { C3.W = W; C3.H = H; var vb = C3.vb; C3.k = Math.min(W / vb[2], H / vb[3]); C3.ox = (W - vb[2] * C3.k) / 2; C3.oy = (H - vb[3] * C3.k) / 2; }
  if (C3.mode === 'battery' && (W !== C3.fitW || H !== C3.fitH)) car3dFit(0);
  if (C3.wantSnap && S3D.zoomK() < 1.001) { C3.wantSnap = false; try { C3.snaps[C3.mode] = C3.cv.toDataURL('image/png'); C3.snapSig[C3.mode] = C3.sig; car3dGhosts(); } catch (e) {} }
  if (C3.user && C3.mode !== 'battery') {
    var a = S3D.angles(), v = { az: Math.atan2(Math.sin(a.az), Math.cos(a.az)), el: a.el }, cm = C3.mode === 'clim';
    if (cm) C3.viewC = v; else C3.view = v;
    C3.wrap.classList.toggle('c3-moved', car3dOff(C3.mode));
    var vid = C3_CAR.id || 'car';
    clearTimeout(C3.saveT); C3.saveT = setTimeout(function () { sset('c3view_' + vid, C3.view); sset('c3viewc_' + vid, C3.viewC); }, 500);
  }
  var vb0 = C3.vb, k = C3.k, b = [], i, j, n;
  for (i = 0; i < C3.dyn.length; i++) {
    var q = C3.dyn[i], p = S3D.project('c3_' + q.a); if (!p) continue;
    q.hide = p.face < 0.1; q.px = p.x; q.py = p.y; q.x = vb0[0] + (p.x - C3.ox) / k; q.y = vb0[1] + (p.y - C3.oy) / k;
    if (!q.hide) b.push(q);
  }
  for (n = 0; n < 4; n++) for (i = 0; i < b.length; i++) for (j = i + 1; j < b.length; j++) {     // значки не налезают друг на друга при низком взгляде
    var dx = b[j].x - b[i].x, dy = b[j].y - b[i].y, dd = Math.sqrt(dx * dx + dy * dy), need = 27;
    if (dd < need) { if (dd < 0.01) { dx = 0; dy = 1; dd = 1; } var push = (need - dd) / 2; b[i].x -= dx / dd * push; b[i].y -= dy / dd * push; b[j].x += dx / dd * push; b[j].y += dy / dd * push; }
  }
  for (i = 0; i < C3.dyn.length; i++) {
    var e = C3.dyn[i]; e.el.style.display = e.hide ? 'none' : '';
    if (!e.hide) { e.el.setAttribute('transform', 'translate(' + e.x.toFixed(1) + ' ' + e.y.toFixed(1) + ')'); e.px = C3.ox + (e.x - vb0[0]) * k; e.py = C3.oy + (e.y - vb0[1]) * k; }
  }
  car3dRing();
}
function car3dRing() {
  if (!C3.ring || !C3.ok) return;
  var z = C3.pulse, key = z, p = null;
  if (z) { for (var i = 0; i < C3.dyn.length; i++) if (C3.dyn[i].zone === z) { if (!C3.dyn[i].hide) p = { x: C3.dyn[i].x, y: C3.dyn[i].y }; key = null; break; } }
  if (key) { var q = S3D.project('c3_' + key); if (q && q.face > 0.05) p = { x: C3.vb[0] + (q.x - C3.ox) / C3.k, y: C3.vb[1] + (q.y - C3.oy) / C3.k }; }
  C3.ring.style.display = p ? '' : 'none';
  if (p) C3.ring.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')');
}
