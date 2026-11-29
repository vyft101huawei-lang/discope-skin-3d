/* DiScope 3D · zones.js — детали машины на схеме: названия и состояния. */
// ---------- схема машины (вид сверху, перед — вверху) ----------
var BODY = 'M180 14C214 14 235 22 239 44L243 82C245 96 243 110 242 124L242 238C243 250 245 262 244 276L241 318C238 337 215 346 180 346C145 346 122 337 119 318L116 276C115 262 117 250 118 238L118 124C117 110 115 96 117 82L121 44C125 22 146 14 180 14Z';
function tyre(kpa) {
  kpa = toNum(kpa);
  if (kpa === null || kpa <= 0 || kpa > 1000) return '—';      // датчик молчит или прислал мусор
  var u = (D.units && D.units.tyre) || 'kpa';
  if (u === 'bar') return num(kpa / 100, 2, true) + ' ' + L('бар');   // 1 бар = 100 кПа → 2,45 бар
  if (u === 'psi') return num(kpa / 6.895, 0) + ' psi';             // 1 psi = 6,895 кПа
  return num(kpa, 0) + ' ' + L('кПа');
}
var DOORN = ['Дверь водителя', 'Дверь пассажира', 'Задняя левая', 'Задняя правая'];
var WINN = ['Окно водителя', 'Окно пассажира', 'Заднее левое', 'Заднее правое'];
var SEATN = ['Сиденье водителя', 'Сиденье пассажира', 'Заднее левое сиденье', 'Заднее правое сиденье'];
function zoneName(key) {
  var i = +key.slice(-1);
  if (key === 'portL') return L('Левый лючок');
  if (key === 'portR') return L('Правый лючок');
  if (key === 'shadeF') return L('Передняя шторка');
  if (key === 'shadeR') return L('Задняя шторка');
  if (key === 'climate') return L('Климат');
  if (key.slice(0, 4) === 'door') return L(DOORN[i]);
  if (key.slice(0, 4) === 'seat') return L(SEATN[i]);
  if (/^w\d$/.test(key)) return L(WINN[i]);
  if (key === 'lampLo') { var lo = zoneTiles(key).own; return lo.length === 1 ? nameOf(lo[0]) : L('Фары'); }
  if (key === 'cabL') { var cl = zoneTiles(key).own; return cl.length === 1 ? nameOf(cl[0]) : L('Свет салона'); }
  if (key === 'cabR') { var cr = zoneTiles(key).own; return cr.length === 1 ? nameOf(cr[0]) : L('Свет салона П'); }
  if (key === 'cabRL' || key === 'cabRR') { var cq = zoneTiles(key).own; return cq.length === 1 ? nameOf(cq[0]) : L(key === 'cabRL' ? 'Свет салона ЗЛ' : 'Свет салона ЗП'); }
  if (key === 'lampHi' || key === 'flash' || key === 'find') { var zo = zoneTiles(key).own; return zo.length === 1 ? nameOf(zo[0]) : L({ lampHi: 'Дальний свет', flash: 'Вспышки', find: 'Найти' }[key]); }
  return L({ hood: 'Капот', trunk: 'Багажник', portL: 'Лючок зарядки', portR: 'Лючок бака', fg: 'Лобовое стекло', rg: 'Заднее стекло', win: 'Окна и люк', steer: 'Руль', mirror: 'Зеркала', sun: 'Люк' }[key] || key);
}
// что сейчас: [текст, цвет: '' | 'w' (открыто, обогрев) | 'c' (окно, вентиляция)]
function zoneState(key) {
  var c = D.car || {}, i = +key.slice(-1), s = SIDES[i];
  var oc = function (v, fem) { return v === true ? [L(fem ? 'Открыта' : 'Открыт'), 'w'] : v === false ? [L(fem ? 'Закрыта' : 'Закрыт'), ''] : ['—', '']; };
  if (key === 'hood') return oc(c.hood_open);
  if (key === 'trunk') return oc(c.trunk_open);
  if (key === 'portL') return oc(portState(key));
  if (key === 'portR') return oc(portState(key));
  if (key === 'sun') return oc(c.sunroof_open);
  if (/^(lamp|cab|shade)/.test(key) || key === 'climate' || key === 'flash' || key === 'find') {
    var lt = zoneTiles(key).own;
    if (lt.some(isOn)) return [cap(L('включено')), 'w'];
    if (lt.length && lt.every(function (t) { return nowOf(t) === 'off'; })) return [cap(L('выключено')), ''];
    return [lt.length && lt.every(function (t) { return t.state == null; }) ? L('Нажмите') : '—', ''];
  }
  if (/^w\d$/.test(key)) { var wv = c.windows ? c.windows[s] : null; return !isNum(wv) ? ['—', ''] : wv > 0 ? [Math.round(wv) + '%', 'c'] : [L('Закрыто'), '']; }
  if (key.slice(0, 4) === 'door') {
    var r = oc(c.doors ? c.doors[s] : null, true), w = c.windows ? c.windows[s] : null;
    if (r[1] !== 'w' && isNum(w) && w > 0) return [L('Окно') + ' ' + Math.round(w) + '%', 'c'];
    return r;
  }
  if (key === 'win') {
    var windows = c.windows || {};
    if (SIDES.some(function (x) { return isNum(windows[x]) && windows[x] > 0; }) || c.sunroof_open === true) return [cap(L('открыто')), 'c'];
    var known = SIDES.every(function (x) { return windows[x] === 0; });
    var roofPresent = 'sunroof_open' in c || zoneTiles('sun').own.length > 0;
    return known && (!roofPresent || c.sunroof_open === false) ? [L('Закрыто'), ''] : ['—', ''];
  }
  var own = zoneTiles(key).own, on = own.filter(isOn);
  if (on.length) return [cap(on.map(function (t) { return L(isMassage(t)?'Массаж':kind(t).vent?'вентиляция':'обогрев'); }).filter(function (x, n, a) { return a.indexOf(x) === n; }).join(' · ')), kind(on[0]).vent ? 'c' : 'w'];
  return [own.length && own.every(function (t) { return nowOf(t) === 'off'; }) ? cap(L('выключено')) : '—', ''];
}

