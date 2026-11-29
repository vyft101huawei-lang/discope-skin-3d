/* DiScope 3D · trips.js — окно «Поездки». */
// ---------- экран «Поездки»: Поездки · Расход и пробег · Зарядка ----------
function statsPrice() {
  var ks = Object.keys(cache.stats || {});
  for (var i = ks.length - 1; i >= 0; i--) { var st = cache.stats[ks[i]], pr = st && st.price, p = pr && typeof pr === 'object' ? toNum(pr.kwh) : null; if (p !== null && p > 0 && p < 100000) return { p: p, c: typeof pr.currency === 'string' && /^[A-Za-z]{2,5}$/.test(pr.currency) ? pr.currency : '' }; }
  return null;
}
function appPrice() {
  var sp = statsPrice(); if (sp) return sp.p;
  var ks = Object.keys(cache.stats || {}), best = null;
  var pick = function (list) {
    if (!Array.isArray(list)) return;
    list.forEach(function (x) { var p = x && toNum(x.price_kwh), t = x && Date.parse(x.start); if (p !== null && p > 0 && p < 100000 && (!best || (t || 0) >= best.t)) best = { p: p, t: t || 0 }; });
  };
  ks.forEach(function (k) { var st = cache.stats[k]; if (st) pick(st.charges); });
  if (!best) ks.forEach(function (k) { var st = cache.stats[k]; if (st) pick(st.trips); });
  return best ? best.p : null;
}
function currencyCode(v){var k=String(v||'').trim().toUpperCase();return {'₴':'UAH','ГРН':'UAH','BR':'BYN','БР':'BYN','€':'EUR','$':'USD','ZŁ':'PLN','₽':'RUB'}[k]||k;}
function currencyLabel(v){return currencyCode(v);}
function cur(){var sp=statsPrice();return currencyLabel((sp&&sp.c)||tariff.c||'');}
function settingsHelp(text){return '<details class="settings-help"><summary>'+L('Подробнее')+'</summary><p class="tiny">'+L(text)+'</p></details>';}
function currencyTools(){return '<div class="lab">'+L('Валюта')+'</div><div class="seg currency-seg">'+choiceButtons([['','Авто'],['UAH','UAH'],['BYN','BYN'],['EUR','EUR'],['USD','USD'],['PLN','PLN'],['RUB','RUB']],currencyCode(tariff.c),'currency')+'</div><p class="tiny">'+L('Сейчас для сумм')+': '+esc(cur()||'—')+'</p>'+settingsHelp('Валюта для цен без указанной валюты. Если DiScope сообщает валюту цены, используется она. Конвертации нет; тариф вводите в выбранной валюте.');}

function priceNow() { var a = appPrice(); return a !== null ? { p: a, app: true } : isNum(tariff.p) ? { p: tariff.p, app: false } : null; }
function priceLabel() { var q = priceNow(); return q ? L(q.app ? 'Цена DiScope' : 'Тариф') + ' · ' + num(q.p, 2, true) + ' ' + esc(cur()) : L('Указать тариф'); }
function itemPrice(x) { var p = x && toNum(x.price_kwh); if (p !== null && p > 0 && p < 100000) return p; var q = priceNow(); return q ? q.p : null; }
function costOf(src) {
  var l = Array.isArray(src) ? src : [src], sum = 0, any = false;
  l.forEach(function (x) { var p = itemPrice(x); if (x && isNum(x.kwh) && p !== null) { sum += x.kwh * p; any = true; } });
  return any ? sum : null;
}
function money(kwh, src) {
  var v = src ? costOf(src) : null;
  if (v === null && !src) { var q = priceNow(); v = isNum(kwh) && q ? kwh * q.p : null; }
  return v !== null ? num(v, 2, true) + ' <em>' + esc(cur()) + '</em>' : '—';
}
function hm(iso) { var d = new Date(iso); if (!has(iso) || isNaN(d)) return '—'; var p = function (n) { return (n < 10 ? '0' : '') + n; }; return p(d.getHours()) + ':' + p(d.getMinutes()); }
function dayKey(iso) { var d = new Date(iso); return !has(iso) || isNaN(d) ? '' : d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function dayLabel(iso) {
  var d = new Date(iso); if (!has(iso) || isNaN(d)) return '—';
  var txt; try { txt = d.toLocaleDateString(langNow() || 'ru', { day: 'numeric', month: 'long' }); } catch (e) { txt = ddmm(iso); }
  var k = dayKey(iso);
  if (k === dayKey(new Date().toISOString())) return L('Сегодня') + ', ' + txt;
  if (k === dayKey(new Date(Date.now() - 864e5).toISOString())) return L('Вчера') + ', ' + txt;
  return txt;
}
function mins(a, b) { if (!has(a) || !has(b)) return null; var m = (new Date(b) - new Date(a)) / 60000; return isFinite(m) && m >= 0 ? m : null; }
function durM(m) { if (!isNum(m)) return '—'; m = Math.round(m); var h = Math.floor(m / 60), r = m % 60; return h ? h + ' ' + L('ч') + (r ? ' ' + r + ' ' + L('мин') : '') : m + ' ' + L('мин'); }   // «2 ч», не «2 ч 0 мин»
function sumOf(l, f) { var s = 0, any = false; l.forEach(function (x) { if (isNum(x[f])) { s += x[f]; any = true; } }); return any ? s : null; }
function per100(kwh, km) { return isNum(kwh) && isNum(km) && km > 0 ? kwh / km * 100 : null; }
function cellH(k, v, cls) { return '<div class="' + (cls || '') + '"><small>' + L(k) + '</small><b>' + v + '</b></div>'; }
function val(v, unit, digits) { return toNum(v) !== null ? num(v, digits) + (unit ? (unit === '%' ? '' : ' ') + '<em>' + unit + '</em>' : '') : '—'; }
function monthStart(off) { var n = new Date(); return new Date(n.getFullYear(), n.getMonth() - off, 1); }
function ymd(d) { var p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
function rangeNow() {
  var n = new Date(), today = new Date(n.getFullYear(), n.getMonth(), n.getDate()), min = new Date(today.getTime()); min.setDate(min.getDate() - RANGE_MAX);
  var parse = function (v) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(v || '')); if (!m) return null; var d = new Date(+m[1], +m[2] - 1, +m[3]); return isNaN(d) ? null : d; };
  var t = parse(rng.t) || today, f = parse(rng.f);
  if (!f) { f = new Date(t.getTime()); f.setDate(f.getDate() - 6); }
  if (f > t) { var x = f; f = t; t = x; }
  if (t > today) t = today; if (f > t) f = new Date(t.getTime());
  if (f < min) f = min; if (t < f) t = new Date(f.getTime());
  var e = new Date(t.getTime()); e.setDate(e.getDate() + 1);
  return { f: f, t: t, a: f.getTime(), b: e.getTime(), min: min, today: today, n: Math.round((e.getTime() - f.getTime()) / 864e5) };
}
function rangeHtml() {
  var r = rangeNow(), inp = function (k, lab, d) { return '<label><small>' + L(lab) + '</small><input type="date" data-rdate="' + k + '" value="' + ymd(d) + '" min="' + ymd(r.min) + '" max="' + ymd(r.today) + '" aria-label="' + L(lab) + '"></label>'; };
  return '<div class="rng">' + inp('f', 'С', r.f) + inp('t', 'По', r.t) + '</div><p class="tiny" style="text-align:center;margin:0 0 8px">' + cnt(r.n, 'день') + ' · ' + L('не дальше полугода назад') + '</p>';
}
function periodLabel() {
  if (pm === 'range') { var rr = rangeNow(); return ymd(rr.f) === ymd(rr.t) ? ddmm(rr.f) : ddmm(rr.f) + ' – ' + ddmm(rr.t); }
  if (pm !== 'month') return days === 1 ? L('Сегодня') : cnt(days, 'день');
  var d = monthStart(mOff), t = '';
  try { t = d.toLocaleDateString(langNow() || 'ru', { month: 'long' }); } catch (e) {}
  if (!t || /\d/.test(t)) t = (d.getMonth() < 9 ? '0' : '') + (d.getMonth() + 1);
  return t.charAt(0).toUpperCase() + t.slice(1) + ' ' + d.getFullYear();
}
function statsNow() {
  var rg = pm === 'range' ? rangeNow() : null, month = pm !== 'days', a = rg ? rg.a : month ? monthStart(mOff).getTime() : 0, b = rg ? rg.b : month ? monthStart(mOff - 1).getTime() : 0;
  var d0 = month ? Math.max(1, Math.ceil((Date.now() - a) / 864e5) + 1) : days, s = cache.stats[d0];
  if (!s && !loading['st' + d0]) {
    loading['st' + d0] = true;
    var empty = { total: {}, trips: [], charges: [] };
    var store = cache, inFlight = loading, device = currentCar();
    var done = function (r) { if (store !== cache || device !== currentCar()) return; store.stats[d0] = r || empty; inFlight['st' + d0] = false; soft(); };
    Promise.resolve().then(function () { return D.stats(d0); }).then(done, function () { done(empty); });
  }
  if (!s) return null;
  var list = function (l) { return (Array.isArray(l) ? l : []).filter(Boolean); };
  var trips = list(s.trips), charges = list(s.charges), total = s.total || {}, rawKm = sumOf(trips, 'km');
  // приложение насчитало за период заметно больше, чем есть в списке — список пришёл не весь
  var partial = isNum(total.km) && total.km > 0 && (!isNum(rawKm) || rawKm < total.km * 0.97 - 1);
  if (!month) return { total: total, trips: trips, charges: charges, partial: partial };
  var inMonth = function (x) { var t = new Date(x.start).getTime(); return t >= a && t < b; };
  trips = trips.filter(inMonth); charges = charges.filter(inMonth);
  return { total: { km: sumOf(trips, 'km'), kwh: sumOf(trips, 'kwh'), liters: sumOf(trips, 'liters') }, trips: trips, charges: charges, partial: partial };
}
function screenTrips() {
  if (sub === 'info') return screenInfo();
  var s = statsNow();
  var h = '<div class="pills">' + [['list', 'Поездки'], ['use', 'Расход и пробег'], ['chg', 'Зарядка']].map(function (x) {
    return '<button data-tsub="' + x[0] + '" class="' + (tsub === x[0] ? 'on' : '') + '">' + L(x[1]) + '</button>';
  }).join('') + '</div>';
  h += '<div class="seg">' + [1, 7, 30].map(function (d) {
    return '<button data-days="' + d + '" class="' + (pm === 'days' && d === days ? 'on' : '') + '">' + (d === 1 ? L('Сегодня') : cnt(d, 'день')) + '</button>';
  }).join('') + '<button data-pm="month" class="' + (pm === 'month' ? 'on' : '') + '">' + L('Месяц') + '</button><button data-pm="range" class="' + (pm === 'range' ? 'on' : '') + '">' + L('Даты') + '</button></div>';
  if (pm === 'range') h += rangeHtml();
  if (pm === 'month') h += '<div class="mnav"><button data-mnav="1"' + (mOff >= MAXM ? ' aria-disabled="true"' : '') + ' aria-label="' + L('Предыдущий месяц') + '">‹</button><b>' + esc(periodLabel()) + '</b><button data-mnav="-1"' + (mOff <= 0 ? ' aria-disabled="true"' : '') + ' aria-label="' + L('Следующий месяц') + '">›</button></div>';
  if (tsub === 'use') return h + screenUse(s);
  if (!s) return h + '<p class="hint">' + L('Загрузка…') + '</p>';
  if (tsub === 'chg') return h + screenChg(s);
  var tot = s.total, trips = s.trips, charges = s.charges;
  var priced = !!priceNow() || trips.concat(charges).some(function (x) { return toNum(x.price_kwh) > 0; }), kwhU = L('кВт·ч');
  // ячейка: подпись, значение, вторая строка; у всех строк одна сетка из трёх колонок
  var cell = function (label, main, second, cls) {
    return '<span class="jr-c '+(cls||'')+'"><small>'+L(label)+'</small><strong>'+main+'</strong>'+(second?'<i>'+second+'</i>':'')+'</span>';
  };
  var grid = function (body) { return '<span class="jr-g">'+body+'</span>'; };
  var pay = function (kwh, src) { if (!priced || !isNum(kwh)) return ''; var m = money(kwh, src); return m === '—' ? '' : m; };          // кВт·ч × тариф скина
  var payOr = function (kwh, src) { return pay(kwh, src) || '—'; };
  var rate = function (kw, km) { var p = per100(kw, km); return isNum(p) ? val(p, kwhU+'/100') : ''; };
  var spentV = function (k) { return isNum(k) ? (k > 0 ? '−' : k < 0 ? '+' : '') + val(Math.abs(k), kwhU) : '—'; };
  var gainV = function (k) { return isNum(k) ? '+' + val(k, kwhU) : '—'; };
  var socV = function (v) { var n = toNum(v); return n === null ? '—' : num(n, Math.abs(n - Math.round(n)) > 0.04 ? 1 : 0); };
  var socPair = function (x) { return socV(x.soc_from) + ' → ' + socV(x.soc_to) + (toNum(x.soc_to) !== null ? '%' : ''); };
  var go = '<i class="jr-go" aria-hidden="true">›</i>';
  var card = function (route, title, meta, body, cls) {
    var tag = route ? 'button' : 'section';
    return '<'+tag+' class="jrow '+(cls||'')+'"'+(route?' type="button" data-route="'+esc(route)+'"':'')+'>'+(title?'<span class="jr-h"><b>'+title+'</b><span>'+meta+'</span></span>':'')+(route?go:'')+body+'</'+tag+'>';
  };
  var sep = function (text, cls) { return '<div class="jsep '+(cls||'')+'"><span>'+text+'</span></div>'; };   // подпись по центру, вне карточек
  var note = function (t, cls) { return '<span class="jr-note '+(cls||'')+'">'+t+'</span>'; };
  var fuel = function (x) { return isNum(x.liters) ? note(L('Бензин')+' · '+val(x.liters, L('л'))) : ''; };
  // итог (период, день): без зарядок — одна строка, с зарядками — две
  var totalBody = function (km, kw, cl, withCharges, tl) {
    var ck = sumOf(cl, 'kwh');
    if (!withCharges) return grid(cell('Пробег', val(km, L('км'))) + cell('Потрачено', spentV(kw), pay(kw, tl), 'spent') + cell('На 100 км', val(per100(kw, km), kwhU)));
    return grid(cell('Пробег', val(km, L('км'))) + cell('Потрачено', spentV(kw), '', 'spent') + cell('На 100 км', val(per100(kw, km), kwhU))) +
      grid(cell('Заряжено', gainV(ck), cnt(cl.length, 'зарядка'), 'gained') + cell('За поездки', payOr(kw, tl), '', 'spent') + cell('За зарядки', payOr(ck, cl), '', 'gained'));
  };
  h += sep(L(pm === 'month' ? 'Итого за месяц' : 'Итого') + (pm === 'month' ? '' : ' · ' + esc(periodLabel())) + ' · ' + cnt(trips.length, 'поездка'), 'sum') +
    '<div class="jday">' + card(trips.length ? 'p' : '', '', '',
    totalBody(tot.km, tot.kwh, charges, true, trips) + fuel(tot) + (priced ? '' : note(L('Стоимость') + ' · ' + L('тариф не задан'))) +
    (s.partial ? note(L('Список поездок пришёл не полностью — суммы могут быть меньше, чем в приложении.'), 'warnnote') : ''), 'jr-total jr-period') + '</div>';
  h += '<div class="journal-tools"><button data-tariff="1" class="'+(priced?'':'need')+'">'+priceLabel()+'</button></div>';
  var daysMap = Object.create(null), order = [];
  function put(c, x, i) { var k = dayKey(x.start); if (!daysMap[k]) { daysMap[k] = { k: k, at: x.start, items: [] }; order.push(daysMap[k]); } daysMap[k].items.push({ c: c, x: x, i: i }); }
  trips.forEach(function (x, i) { put('t', x, i); }); charges.forEach(function (x, i) { put('c', x, i); });
  order.sort(function (a, b) { return new Date(b.at) - new Date(a.at) || 0; });
  if (!order.length) h += '<p class="hint">'+L('Поездок нет')+'</p>'+((pm==='month'&&mOff>0)||pm==='range'?'<p class="tiny">'+L('Возможно, приложение не отдаёт скину такую давнюю историю.')+'</p>':'');
  order.forEach(function (d) {
    d.items.sort(function (a, b) { return new Date(b.x.start) - new Date(a.x.start) || 0; });
    var pickOf = function (c) { return d.items.filter(function (it) { return it.c === c; }).map(function (it) { return it.x; }); };
    var dt = pickOf('t'), dc = pickOf('c');
    // дата — разделитель по центру; ниже блок поездок и зарядок; под ним подпись «Итого за день» и светлая карточка итога
    h += sep(esc(dayLabel(d.at)), 'date') + '<div class="jday">';
    d.items.forEach(function (it) {
      var x = it.x, time = esc(hm(x.start)) + '–' + esc(hm(x.end)), duration = esc(dur(x.start, x.end));
      if (it.c === 't') h += card('t' + it.i, time, duration, grid(cell('Пробег', val(x.km, L('км')), rate(x.kwh, x.km)) + cell('Потрачено', val(x.kwh, kwhU), pay(x.kwh, x), 'spent') + cell('Заряд', socPair(x))) + fuel(x), 'jr-trip');
      else h += card('', L('Зарядка') + ' · ' + time, duration + (x.price_own === true ? ' · ' + L('своя цена') : ''), grid(cell('Получено', gainV(x.kwh), pay(x.kwh, x), 'gained') + cell('Мощность до', val(x.max_kw, L('кВт'))) + cell('Заряд', socPair(x))), 'jr-charge');
    });
    h += '</div>';
    if (dt.length) h += sep(L('Итого за день') + ' · ' + cnt(dt.length, 'поездка'), 'sum') + '<div class="jday">' + card('d' + d.k, '', '', totalBody(sumOf(dt, 'km'), sumOf(dt, 'kwh'), dc, dc.length > 0, dt), 'jr-total') + '</div>';
  });
  return h + '<button class="btn" data-open="trips">' + I('hist', 20) + L('Все поездки') + '</button>';
}
// «Расход и пробег»: только то, что считается за выбранный период, + сравнение двух расчётов запаса хода
function screenUse(s) {
  var c = D.car || {}, tot = (s && s.total) || {}, per = periodLabel();
  if (!s) return '<section class="card extra-data">'+row('Пробег на электричестве',dash(c.odo_ev_km,L('км'),0))+(c.hybrid===true?row('Пробег на ДВС',dash(c.odo_ice_km,L('км'),0)):'')+'</section><p class="hint">'+L('Загрузка…')+'</p>';
  var ty = c.tyres || {}, pale = c.online === false ? ' pale' : '';
  var box = function (t, body) { return '<div class="sec"><span>' + t + '</span></div><section class="card' + pale + '" style="padding:2px 12px">' + body + '</section>'; };
  var soc = toNum(c.soc_fine) !== null ? dash(c.soc_fine, '%', 1) : dash(c.soc, '%', 0);
  return box(L('Расход') + ' · ' + per,
      row('Пробег', dash(tot.km, L('км'))) + row('Потрачено', dash(tot.kwh, L('кВт·ч'))) +
      row('Средний расход', toNum(per100(tot.kwh, tot.km)) !== null ? num(per100(tot.kwh, tot.km)) + ' ' + L('кВт·ч') + '/100 ' + L('км') : '—') +
      (c.hybrid || has(tot.liters) ? row('Бензин', dash(tot.liters, L('л'))) : '')) +
    box(L('Запас хода и пробег') + ' · ' + L('расчёт машины'),
      row('Запас хода', dash(c.range_km, L('км'), 0)) + row('Общий пробег', dash(c.odo_km, L('км'), 0)) + row('Пробег на электричестве',dash(c.odo_ev_km,L('км'),0)) + (c.hybrid===true?row('Пробег на ДВС',dash(c.odo_ice_km,L('км'),0)):'') + row('Средний расход авто · период не указан',dash(c.avg_kwh_per100,L('кВт·ч/100 км'),1)) +
      (c.hybrid ? row('Бензин', dash(c.fuel_l, L('л')) + (toNum(c.fuel_pct) !== null ? ' · ' + dash(c.fuel_pct, '%', 0) : '')) : '')) +
    box(L('Запас хода и заряд') + ' · ' + L('расчёт DiScope'),
      row('Запас хода', dash(c.range_calc_km, L('км'), 0)) + row('Заряд', soc) + ('soh' in c ? row('Состояние батареи', dash(c.soh, '%', 0)) : '') +
      (c.hybrid ? row('На бензине', dash(c.fuel_range_calc_km, L('км'), 0)) : '')) +
    box(L('Давление в шинах'),
      [['fl', 'Переднее левое'], ['fr', 'Переднее правое'], ['rl', 'Заднее левое'], ['rr', 'Заднее правое']].map(function (q) { return row(q[1], esc(tyre(ty[q[0]]))); }).join('')) +
    '<button class="btn" data-sub="info">' + I('info', 20) + L('Сведения о машине') + '</button>';
}
function screenChg(s) {
  var c = D.car || {}, ch = s.charges, tot = sumOf(ch, 'kwh');
  var st = c.charging === true ? L('Заряжается') : c.charging === false ? L('Не заряжается') : '—';
  var h = '<div class="sec"><span>' + L('Сейчас') + '</span><button data-tariff="1">' + priceLabel() + '</button></div><section class="card" style="padding:2px 12px">' +
    row('Состояние', '<b style="color:var(--' + (c.charging ? 'ok' : 'fg') + ')">' + st + '</b>') + row('Кабель', L(c.plugged === true ? 'Кабель подключён' : c.plugged === false ? 'Не подключён' : '—')) +
    row('Мощность', dash(c.charging_kw, L('кВт'))) + row('Заряд', dash(isNum(c.soc_fine) ? c.soc_fine : c.soc, '%')) + row('Лимит заряда', dash(c.charge_limit_pct, '%', 0)) + '</section>';
  h += '<div class="sec"><span>' + L('Зарядки') + '</span></div>';
  if (!ch.length) return h + '<p class="hint">' + L('Зарядок нет') + '</p>';
  h += '<section class="card" style="padding:2px 12px">' + ch.map(function (x) {
    return '<div class="row"><span class="k">' + esc(dayLabel(x.start)) + ', ' + hm(x.start) + '<small>' + esc(dur(x.start, x.end)) + ' · ' + val(x.soc_from, '', 0) + ' → ' + val(x.soc_to, '%', 0).replace(/<\/?em>/g, '') + (isNum(x.max_kw) ? ' · ' + num(x.max_kw) + ' ' + L('кВт') : '') + '</small></span>' +
      '<span class="v"><b style="color:var(--ok);display:block">' + (isNum(x.kwh) ? '+' + num(x.kwh) + ' ' + L('кВт·ч') : '—') + '</b><b style="color:var(--wm);font-weight:600">' + money(x.kwh, x).replace(/<\/?em>/g, '') + '</b></span></div>';
  }).join('') + '<div class="row"><span class="k"><b>' + L('Итого') + '</b><small>' + cnt(ch.length, 'зарядка') + '</small></span><span class="v"><b style="color:var(--ok);display:block">' + (isNum(tot) ? '+' + num(tot) + ' ' + L('кВт·ч') : '—') + '</b><b style="color:var(--wm);font-weight:600">' + money(tot, ch).replace(/<\/?em>/g, '') + '</b></span></div></section>';
  return h;
}
// столбики: по поездкам (день) или по дням (период)
function bars(title, vals, labels, color, unit, per) {
  var max = Math.max.apply(null, vals.concat([0])), n = vals.length, tot = vals.reduce(function (a, b) { return a + b; }, 0);
  if (!n || !(max > 0)) return '';
  var avg = tot / n, H = 64, fmt = function (v) { return num(v, v >= 100 ? 0 : 1); };
  var cols = vals.map(function (v, i) {
    return '<span class="bcol' + (v === max ? ' bmax' : '') + '"><em>' + fmt(v) + '</em><i style="height:' + Math.max(2, v / max * H).toFixed(1) + 'px;background:' + color + '"></i><small>' + esc(labels[i] || '') + '</small></span>';
  }).join('');
  return '<div class="chart"><div class="ch"><b style="color:' + color + '">' + L(title) + '</b><span>' + L('всего') + ' ' + num(tot) + ' ' + unit + '</span></div>' +
    '<div class="ch sub"><span><u></u>' + L('в среднем') + ' ' + fmt(avg) + ' · ' + L('макс.') + ' ' + fmt(max) + ' ' + unit + (per ? ' ' + per : '') + '</span>' + (n > 10 ? '<span>← ' + L('листайте') + '</span>' : '') + '</div>' +
    '<div class="bscroll" dir="rtl"><div class="btrack" dir="ltr"><span class="bavg" style="bottom:' + (18 + avg / max * H).toFixed(1) + 'px"></span>' + cols + '</div></div></div>';
}
function duo(kw, km, labels, per) {
  var n = kw.length, mk = Math.max.apply(null, kw.concat([0])), mm = Math.max.apply(null, km.concat([0]));
  if (!n || !(mk > 0 || mm > 0)) return '';
  var add = function (a, b) { return a + b; }, tk = kw.reduce(add, 0), tm = km.reduce(add, 0), avg = per100(tk, tm), H = 64;
  var f = function (v) { return num(v, v >= 100 ? 0 : 1); }, hgt = function (v, m) { return (m > 0 ? Math.max(2, v / m * H) : 2).toFixed(1); };
  var cols = kw.map(function (v, i) {
    var p = per100(v, km[i]), hi = isNum(p) && isNum(avg) && p > avg * 1.2;
    return '<span class="bcol duo"><span class="dv"><em style="color:var(--wm)">' + f(v) + '</em><em style="color:var(--cl)">' + f(km[i]) + '</em></span>' +
      '<span class="db"><i style="height:' + hgt(v, mk) + 'px;background:var(--wm)"></i><i style="height:' + hgt(km[i], mm) + 'px;background:var(--cl)"></i></span>' +
      '<small>' + esc(labels[i] || '') + '</small><small class="dp' + (hi ? ' hi' : '') + '">' + (isNum(p) ? f(p) : '—') + '</small></span>';
  }).join('');
  return '<div class="chart"><div class="ch lg"><span><i style="background:var(--wm)"></i>' + L('кВт·ч') + ' &nbsp; <i style="background:var(--cl)"></i>' + L('км') + ' ' + per + '</span><span>' + num(tk) + ' ' + L('кВт·ч') + ' · ' + num(tm) + ' ' + L('км') + '</span></div>' +
    '<div class="ch sub"><span>' + L('Под датой — кВт·ч на 100 км') + (isNum(avg) ? ' · ' + L('в среднем') + ' ' + f(avg) : '') + '</span>' + (n > 7 ? '<span>← ' + L('листайте') + '</span>' : '') + '</div>' +
    '<div class="bscroll" dir="rtl"><div class="btrack" dir="ltr">' + cols + '</div></div></div>';
}
function insightHtml(list, kw, km, labels, byDay) {
  var c = D.car || {}, tk = sumOf(list, 'kwh'), tm = sumOf(list, 'km'), p = per100(tk, tm);
  if (!isNum(p) || !list.length) return '';
  var U = L('кВт·ч') + '/100 ' + L('км'), f = function (v) { return num(v, v >= 100 ? 0 : 1); };
  var base = toNum(c.avg_kwh_per100), ratio = base !== null && base > 0 ? p / base : null;
  var hours = 0, rows = [];
  list.forEach(function (x) { var m = mins(x.start, x.end); if (m !== null && m > 0) { hours += m / 60; if (isNum(x.km) && isNum(x.kwh)) rows.push([x.km, m / 60, x.kwh]); } });
  var speed = hours > 0 ? tm / hours : null;
  var shortN = list.filter(function (x) { return isNum(x.km) && x.km < 5; }).length;
  var idle = list.filter(function (x) { return isNum(x.km) && x.km < 0.3 && isNum(x.kwh) && x.kwh > 0.2; }), idleK = sumOf(idle, 'kwh');
  var high = ratio !== null && ratio > 1.15, low = ratio !== null && ratio < 0.9, why = [];
  if (speed !== null && speed < 20) why.push('<b>' + L('Низкая средняя скорость') + '</b> — ' + f(speed) + ' ' + L('км/ч') + '. ' + L('Машина подолгу включена, а проезжает мало: обогрев и электроника работают всё это время.'));
  if (list.length >= 3 && shortN / list.length >= 0.5) why.push('<b>' + L('Короткие поездки') + '</b> — ' + shortN + ' ' + L('из') + ' ' + list.length + ' ' + L('короче 5 км') + '. ' + L('Салон и батарея каждый раз прогреваются заново.'));
  if (idle.length && isNum(idleK) && idleK >= 0.5) why.push('<b>' + L('Стоянка с включённой машиной') + '</b> — ' + cnt(idle.length, 'поездка') + ' ' + L('без движения') + ', ' + f(idleK) + ' ' + L('кВт·ч') + '.');
  if (rows.length >= 6 && isNum(tk) && tk > 0) {
    var Sxx = 0, Shh = 0, Sxh = 0, Sxy = 0, Shy = 0;
    rows.forEach(function (r) { Sxx += r[0] * r[0]; Shh += r[1] * r[1]; Sxh += r[0] * r[1]; Sxy += r[0] * r[2]; Shy += r[1] * r[2]; });
    var det = Sxx * Shh - Sxh * Sxh;
    if (det > 1e-6) {
      var a = (Sxy * Shh - Shy * Sxh) / det, b = (Shy * Sxx - Sxy * Sxh) / det, share = b * hours / tk;
      if (a * 100 >= 8 && a * 100 <= 60 && b >= 0.3 && b <= 15 && share >= 0.2) why.push('<b>' + L('Оценка') + '</b>: ' + L('пока машина включена, уходит около') + ' ' + f(b) + ' ' + L('кВт') + ' — ' + L('это примерно') + ' ' + Math.round(Math.min(share, 0.95) * 100) + ' % ' + L('энергии') + '. ' + L('На само движение — около') + ' ' + f(a * 100) + ' ' + U + '.');
    }
  }
  if (byDay && kw.length >= 3) {
    var wi = -1, wp = 0;
    kw.forEach(function (v, i) { var q = per100(v, km[i]); if (isNum(q) && km[i] >= 1 && q > wp) { wp = q; wi = i; } });
    if (wi >= 0 && wp > p * 1.2) why.push('<b>' + L('Самый затратный день') + '</b> — ' + esc(labels[wi]) + ': ' + f(wp) + ' ' + U + ' (' + f(kw[wi]) + ' ' + L('кВт·ч') + ' ' + L('на') + ' ' + f(km[wi]) + ' ' + L('км') + ').');
  }
  var ot = toNum(c.outside_temp);
  if (ot !== null && ot <= 5) why.push('<b>' + L('Холод') + '</b> — ' + L('сейчас за бортом') + ' ' + num(ot, 0) + ' °C. ' + L('Обогрев салона и батареи заметно добавляет к расходу.'));
  var head = L(high ? 'Расход высокий' : low ? 'Расход низкий' : ratio !== null ? 'Расход обычный' : 'Расход') + ': ' + f(p) + ' ' + U;
  var subl = ratio !== null ? L('Средний по машине') + ' ' + f(base) + (Math.abs(ratio - 1) >= 0.05 ? ' · ' + L(ratio > 1 ? 'выше на' : 'ниже на') + ' ' + Math.round(Math.abs(ratio - 1) * 100) + ' %' : '') : L('Средний расход машина не сообщила — сравнить не с чем');
  var show = high || ratio === null ? why : [];
  return '<section class="card insight' + (high ? ' hi' : low ? ' lo' : '') + '"><b>' + head + '</b><small>' + subl + '</small>' +
    (show.length ? '<ul>' + show.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><p class="tiny">' + L('Причины — оценка по времени, пробегу и энергии поездок. Температуру за прошлые дни машина не передаёт.') + '</p>' : high ? '<p class="tiny">' + L('Явной причины по данным поездок не видно.') + '</p>' : '') + '</section>';
}
function routeHtml() {
  var s = statsNow(); if (!s) return '<h3>' + L('Загрузка…') + '</h3>';
  var key = sheet.key, list, title, subt;
  if (key === 'p') { list = s.trips.slice(); title = 'Маршруты за период'; subt = periodLabel(); }
  else if (key.charAt(0) === 'd') { list = s.trips.filter(function (x) { return dayKey(x.start) === key.slice(1); }); title = 'Маршруты за день'; subt = list.length ? dayLabel(list[0].start) : '—'; }
  else { list = s.trips[+key.slice(1)] ? [s.trips[+key.slice(1)]] : []; title = 'Маршрут и итоги поездки'; subt = list.length ? dayLabel(list[0].start) + ' · ' + hm(list[0].start) + '–' + hm(list[0].end) : '—'; }
  list.sort(function (a, b) { return new Date(a.start) - new Date(b.start) || 0; });
  var km = sumOf(list, 'km'), kw = sumOf(list, 'kwh'), drive = 0, anyT = false, stops = 0, anyGap = false;
  list.forEach(function (x, i) {
    var m = mins(x.start, x.end); if (m !== null) { drive += m; anyT = true; }
    if (i && dayKey(x.start) && dayKey(x.start) === dayKey(list[i - 1].start)) { var gap = mins(list[i - 1].end, x.start); if (gap !== null) { stops += gap; anyGap = true; } }
  });
  var h = '<h3>' + L(title) + '</h3><p class="tiny">' + esc(subt) + ' · ' + cnt(list.length, 'поездка') + '</p>';
  if (key !== 'p' && routeArgs(key)) h += '<button class="btn" data-maproute="' + esc(key) + '">' + I('map', 20) + L(key.charAt(0) === 'd' ? 'Маршрут за день на карте' : 'Маршрут на карте') + '</button>';
  if (key === 'p' && list.length) {
    var seenD = {}, dl = [];
    list.forEach(function (x) { var k = dayKey(x.start); if (k && !seenD[k]) { seenD[k] = 1; dl.push([k, x.start]); } });
    dl.reverse();
    h += '<p class="tiny" style="margin:8px 0 4px">' + L('Маршрут на карте — по дням') + (dl.length > 31 ? ' · ' + L('последние 31') : '') + '</p><div class="dayroutes">' +
      dl.slice(0, 31).map(function (q) { return '<button data-maproute="d' + esc(q[0]) + '">' + esc(ddmm(q[1])) + '</button>'; }).join('') + '</div>';
  }
  if (list.length > 1) {
    var gv, gk, gl;
    if (key === 'p' && (pm !== 'days' || days > 1)) {
      var m2 = {}, ord = [];
      list.forEach(function (x) { var k = dayKey(x.start); if (!m2[k]) { m2[k] = { at: x.start, km: 0, kw: 0 }; ord.push(m2[k]); } m2[k].km += isNum(x.km) ? x.km : 0; m2[k].kw += isNum(x.kwh) ? x.kwh : 0; });
      gv = ord.map(function (d) { return d.kw; }); gk = ord.map(function (d) { return d.km; }); gl = ord.map(function (d) { return ddmm(d.at); });
    } else { gv = list.map(function (x) { return isNum(x.kwh) ? x.kwh : 0; }); gk = list.map(function (x) { return isNum(x.km) ? x.km : 0; }); gl = list.map(function (x) { return hm(x.start); }); }
    var gper = L(key === 'p' && (pm !== 'days' || days > 1) ? 'за день' : 'за поездку');
    h += duo(gv, gk, gl, gper);
  }
  h += insightHtml(list, gv || [], gk || [], gl || [], key === 'p' && (pm !== 'days' || days > 1));
  h += '<section class="card jc" style="margin:10px 0 0"><div class="jg">' +
    cellH('Пробег', val(km, L('км'))) + cellH('Время в пути', anyT ? durM(drive) : '—') +
    cellH('Потрачено', val(kw, L('кВт·ч')), 'o') + cellH('Стоимость', money(kw, list), 'o') +
    cellH('Средний расход', val(per100(kw, km), L('кВт·ч') + '/100 ' + L('км'))) + cellH('Средняя скорость', anyT && drive > 0 && isNum(km) ? val(km / (drive / 60), L('км/ч'), 0) : '—') +
    (list.length === 1 ? cellH('Заряд до', val(list[0].soc_from, '%', 0)) + cellH('Заряд после', val(list[0].soc_to, '%', 0)) : cellH('Поездки', String(list.length)) + cellH('Интервалы между поездками', anyGap ? durM(stops) : '—')) + '</div></section>';
  if (list.length > 1) h += '<div style="margin-top:8px">' + list.slice(-40).reverse().map(function (x) {
    return '<div class="step"><span class="n"><b>' + (key === 'p' ? esc(ddmm(x.start) + ' ' + hm(x.start)) : hm(x.start)) + ' – ' + hm(x.end) + '</b><small>' + esc(dur(x.start, x.end)) + '</small></span><span style="text-align:right;font-variant-numeric:tabular-nums">' + (isNum(x.km) ? num(x.km) + ' ' + L('км') : '—') + '<small style="display:block;color:var(--wm);font-size:12.5px">' + (isNum(x.kwh) ? num(x.kwh) + ' ' + L('кВт·ч') : '—') + '</small></span></div>';
  }).join('') + '</div>';
  return h + '<button class="btn p" data-open="trips">' + I('hist', 20) + L('Открыть журнал поездок в DiScope') + '</button>';
}

