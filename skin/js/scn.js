/* DiScope 3D · scn.js — сценарии подготовки и окно «Сценарии». */
// ---------- сценарии подготовки: хранятся в телефоне, действия — только плитки машины ----------
var LOG = sget('log'); if (!Array.isArray(LOG)) LOG = [];
function logAdd(kind, text) {
  try { LOG.push([Date.now(), String(kind), String(text).slice(0, 220)]); if (LOG.length > 400) LOG = LOG.slice(-400); sset('log', LOG); } catch (e) {}
}
function logText() {
  var p = function (n) { return (n < 10 ? '0' : '') + n; }, c = D.car || {};
  var head = 'DiScope skin ' + SKIN_V + ' · ' + new Date().toISOString() + '\nign=' + c.ign + ' online=' + c.online + ' ac_on=' + c.ac_on + ' locked=' + c.locked + ' v=' + (typeof c.v === 'string' && /^[\w.+-]{1,20}$/.test(c.v) ? c.v : '?') + '\n';
  return head + LOG.map(function (x) { var d = new Date(x[0]); return p(d.getDate()) + '.' + p(d.getMonth() + 1) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()) + ' [' + x[1] + '] ' + x[2]; }).join('\n');
}
window.addEventListener('error', function (e) { logAdd('err', (e && e.message || 'ошибка') + (e && e.lineno ? ' @' + e.lineno : '')); });
window.addEventListener('unhandledrejection', function (e) { var r = e && e.reason; logAdd('err', 'promise: ' + (r && r.message || r)); });
(function () {
  var last = Date.now();
  document.addEventListener('visibilitychange', function () { last = Date.now(); logAdd('app', document.hidden ? 'скин скрыт' : 'скин снова на экране'); });
  setInterval(function () { var now = Date.now(); if (!document.hidden && now - last > 4000) logAdd('stall', 'экран не отвечал ' + Math.round((now - last) / 1000) + ' с'); last = now; }, 1000);
})();
logAdd('app', 'запуск ' + SKIN_V);
var SCN0 = [{ id: 'winter', name: 'Зимний старт', tone: 'w', icon: 'heat' }, { id: 'summer', name: 'Летний старт', tone: 's', icon: 'snow' }, { id: 'air', name: 'Проветрить', tone: '', icon: 'fan' }, { id: 'fast', name: 'Быстрый нагрев', tone: 'w', icon: 'heat' }];
var scn = sget('scn');
if (!Array.isArray(scn) || !scn.length) scn = SCN0.map(function (s) { return { id: s.id, name: s.name, tone: s.tone, icon: s.icon, keys: null, lv: {} }; });
scn = scn.filter(function (s) { return s && typeof s === 'object' && has(s.id); });
var prep = sget('prep'); if (!Array.isArray(prep)) prep = null;
var rows = +sget('rows'); if (!(rows >= 1 && rows <= 3)) rows = 2;
var quickCols = +sget('quickCols'); if (!(quickCols >= 1 && quickCols <= 6)) quickCols = 3;
var prepCols = +sget('prepCols'); if (!(prepCols >= 1 && prepCols <= 3)) prepCols = 2;
var prepRows = +sget('prepRows'); if (!(prepRows >= 1 && prepRows <= 2)) prepRows = 1;
function prepMax() { return prepCols * prepRows; }
function quickMax() { return rows * quickCols; }
var ctl = sget('ctl') || 'clim', tsub = 'list', running = null;
var tariff = sget('tariff'); if (!tariff || typeof tariff !== 'object') tariff = { p: null, c: '' };
function saveScn() { sset('scn', scn); }
function scnBy(id) { return scn.find(function (s) { return String(s.id) === String(id); }); }
function scnName(s) { return s.custom ? String(s.name || '') : L(s.name || ''); }
function autoKeys(id) {
  var f = {
    winter: function (k) { return k.acMain || (k.steer && !k.seat) || (k.seat && k.heat && k.pos === 0) || k.rg; },
    summer: function (k) { return k.acMain || (k.seat && k.vent && k.pos === 0); },
    air: function (k) { return k.acMain; },
    fast: function (k) { return k.acMain || (k.steer && !k.seat) || (k.seat && k.heat && (k.pos === 0 || k.pos === 1)) || k.fg; }
  }[id];
  // непарные «выключить» (ac_off и т.п.) в сценарий подготовки не берём
  var list = f ? tiles().filter(function (t) { var k = kind(t); return f(k) && !(k.dir === 'off' || k.dir === 'close'); }) : [];
  if (list.some(function (t) { return kind(t).acMain && t.needs === 'key'; })) list = list.filter(function (t) { return t.needs !== 'acc'; });
  return list.map(keyOf);
}
function scnKeys(s) { return Array.isArray(s.keys) ? s.keys : autoKeys(s.id); }
function scnDesc(s) {
  var ck = scnClimateKey(s), csp = isNum(s.temp) ? tempSpec(SCN_TEMP) : null;
  var t = scnKeys(s).map(function (k) { var x = tileBy(k); return x ? nameOf(x) + (k === ck && csp && csp.ok ? ' ' + tempText(csp, tempSnap(csp, s.temp)) : '') : null; }).filter(Boolean);
  if (!t.length) return L('Действия не выбраны');
  return t.slice(0, 3).join(', ') + (t.length > 3 ? (langNow() === 'en' ? ' +' + (t.length - 3) + ' more' : ' ' + L('и ещё') + ' ' + (t.length - 3)) : '');
}
function prepList() {
  var l = (prep || []).map(scnBy).filter(Boolean);
  return l.length ? l.slice(0, prepMax()) : scn.slice(0, prepMax());
}
function sbxHtml(s) {
  var off = carOnline() === false;
  return '<div class="sbx ' + esc(s.tone || '') + (off ? ' off' : '') + '"><button class="run" data-run="' + esc(s.id) + '"' + (off ? ' aria-disabled="true"' : '') + '><span class="ic">' + I(s.icon || 'spark', 24) + '</span><b>' + esc(scnName(s)) + '</b><small>' + esc(scnDesc(s)) + '</small></button>' +
    '<button class="cfg" data-scn="' + esc(s.id) + '" aria-label="' + L('Настроить') + '">' + I('sliders', 18) + '</button></div>';
}
function runScn(id, pointer) {
  var s = scnBy(id); if (!s) return;
  if (running) { toast(L('Сценарий ещё выполняется')); return; }
  if (carOnline() === false) { toast(L('Машина не на связи')); return; }
  if (!cache.tiles) { loadTiles(); toast(L('Загрузка…')); return; }
  var keys=scnKeys(s).filter(tileBy);
  var invalidLevel=keys.some(function(k){var t=tileBy(k),want=s.lv&&s.lv[k];return has(want)&&!capLevelValid(kind(t).drive?DRIVE_CMD:t.cmd,want);});
  if(invalidLevel){toast(L('Уровень больше недоступен. Выберите заново.'));sheet={t:'scn',id:s.id};draw();return;}
  var risky = function (k) { var t = tileBy(k), d = dirOf(t); return has(t.risk) ? t.risk !== 'safe' : (d === 'unlock' || d === 'open'); };
  keys = keys.filter(risky).concat(keys.filter(function (k) { return !risky(k); }));
  if (!keys.length) { sheet = { t: 'scn', id: s.id }; draw(); return; }
  if (pointer && repeatTap(['scenario', currentCar(), id], pointer)) return;
  var steps = keys.map(function (k) {
    var t = tileBy(k), want = s.lv && s.lv[k], lv = levelsOf(kind(t).drive ? DRIVE_CMD : t.cmd);
    var hit = lv && has(want) ? lv.filter(function (x) { return x.v === want; })[0] : null;
    return { key: k, title: nameOf(t) + (hit ? (kind(t).drive ? ': ' + hit.n : ', ' + L('уровень') + ' ' + hit.n) : ''), want: hit ? hit.v : null, st: 'wait', text: '' };
  });
  var cKey = scnClimateKey(s), tSp = tempSpec(SCN_TEMP), waitMode = scnWaitMode(s);
  if (cKey && isNum(s.temp) && tSp && tSp.ok) {
    var tAt = keys.indexOf(cKey), tWant = tempSnap(tSp, s.temp);
    if (tAt >= 0) steps.splice(tAt, 0, { temp: true, cmd: SCN_TEMP, key: null, title: L('Температура') + ' ' + tempText(tSp, tWant), want: tWant, st: 'wait', text: '' });
  }
  var runSheet = { t: 'run', name: scnName(s), steps: steps };
  running = runSheet; sheet = runSheet; draw();
  logAdd('scn', 'старт «' + scnName(s) + '»: ' + steps.map(function (x) { return x.title; }).join(' → ') + ' · пауза ' + waitMode);
  var ticker = setInterval(function () {
    if (running !== runSheet) { clearInterval(ticker); return; }
    Array.prototype.forEach.call(document.querySelectorAll('.sheet .step small[data-at]'), function (el) { el.textContent = L('Отправляем…') + ' ' + Math.max(0, Math.round((Date.now() - (+el.dataset.at)) / 1000)) + ' ' + L('с'); });
  }, 1000);
  var i = 0, device = currentCar(), started = busy, climAt = null;
  var alive = function () { return running === runSheet && !runSheet.stopped && device === currentCar(); };
  var finish = function () {
    if (running !== runSheet) return;
    running = null; clearInterval(ticker); logAdd('scn', 'конец: ' + steps.map(function (x) { return x.st; }).join(',')); loadTiles(); draw();
  };
  // Авто: действие, которому нужна включённая машина, ждёт её после запуска климата (перечитываем кнопки раз в 2 с)
  var holdFor = function (st, needs) {
    if (waitMode !== 'auto' || climAt === null || needs !== 'acc' || carOnline() === false) return false;
    var left = Math.ceil((climAt + SCN_AUTO_S * 1000 - Date.now()) / 1000); if (left <= 0) return false;
    if (st.st !== 'hold') logAdd('scn', 'ждём включения машины для «' + (st.title || '') + '», до ' + left + ' с');
    st.st = 'hold'; st.text = L('Ждём, пока машина включится') + ' · ' + left + ' ' + L('с'); if (sheet === runSheet) drawSheet(); else draw(); i--;
    setTimeout(function () { if (!alive()) return finish(); refreshTiles().then(next, next); }, 2000);
    return true;
  };
  var stopRest = function (st) {
    steps.slice(i).forEach(function (x) { if (x !== st && (x.st === 'wait' || x.st === 'hold')) { x.st = 'skip'; x.text = L('не выполнялось'); } });
    logAdd('scn', 'стоп на шаге «' + (st.title || '') + '»: ' + st.text);
    if (sheet !== runSheet) toast((st.title || '') + ': ' + st.text);
    draw(); return finish();
  };
  var afterClimate = function () {
    if (waitMode === 0) return next();
    if (waitMode === 'auto') { refreshTiles().then(next, next); return; }
    var ps = { pause: true, key: null, title: L('Пауза') + ' ' + waitMode + ' ' + L('с'), want: null, st: 'hold', text: '' }, end = Date.now() + waitMode * 1000;
    steps.splice(i, 0, ps); i++;
    var tick = function () {
      if (!alive()) return finish();
      var left = Math.ceil((end - Date.now()) / 1000);
      if (left <= 0) { ps.st = 'ok'; ps.text = L('готово'); draw(); refreshTiles().then(next, next); return; }
      ps.text = L('осталось') + ' ' + left + ' ' + L('с'); draw(); setTimeout(tick, 1000);
    };
    tick();
  };
  function next() {
    try { return next0(); } catch (e) {
      logAdd('err', 'сценарий: ' + (e && e.message || e));
      steps.forEach(function (x) { if (x.st === 'wait' || x.st === 'hold' || x.st === 'send') { x.st = 'fail'; x.text = L('не выполнялось'); } });
      return finish();
    }
  }
  function next0() {
    if (!alive() || i >= steps.length) return finish();
    var st = steps[i++], t = null, cmdName, key, args;
    if (st.temp) {
      var sp = tempSpec(st.cmd);
      if (!sp || !sp.ok) { st.st = 'skip'; st.text = L('нет у машины'); draw(); return next(); }
      if (!canUse(sp.c)) {
        // температуре нужна включённая машина, а климат ещё впереди — переносим её сразу за климат
        var ci = -1; for (var j = i; j < steps.length; j++) if (!steps[j].temp && !steps[j].pause && steps[j].key === cKey) { ci = j; break; }
        if (sp.c.needs === 'acc' && ci >= 0 && waitMode !== 0 && carOnline() !== false) { steps.splice(i - 1, 1); steps.splice(ci, 0, st); i--; draw(); return next(); }
        if (holdFor(st, sp.c.needs)) return;
        st.st = 'fail'; st.text = disabledReason(sp.c); return stopRest(st);
      }
      cmdName = st.cmd; key = 'cmd:' + st.cmd; args = { level: tempSnap(sp, st.want) };
    } else {
      t = tileBy(st.key);
      if (!t) { st.st = 'skip'; st.text = L('нет у машины'); draw(); return next(); }
      if (isOn(t) && !kind(t).drive) { st.st = 'skip'; st.text = L(kind(t).lock ? 'уже заперты' : kind(t).openable ? 'уже открыто' : 'уже включено'); draw(); return next(); }
      if ((dirOf(t) === 'off' || dirOf(t) === 'close') && !kind(t).drive) { st.st = 'skip'; st.text = L(dirOf(t) === 'close' ? 'закроет — пропущено' : 'выключит — пропущено'); draw(); return next(); }
      if (!canUse(t)) {
        if (holdFor(st, t.needs)) return;
        st.st = 'fail'; st.text = disabledReason(t); return stopRest(st);
      }
      cmdName = kind(t).drive && cache.cmds && cache.cmds[DRIVE_CMD] ? DRIVE_CMD : t.cmd; key = keyOf(t); args = st.want !== null ? { level: st.want } : undefined;
    }
    if (started[key] || wireBusy[wireKey(cmdName, args)]) { st.st = 'skip'; st.text = L('Предыдущая команда ещё не ответила'); draw(); return next(); }
    started[key] = true;
    st.st = 'send'; st.at = Date.now(); draw();
    var done = function (r) {
      delete started[key];
      if (!alive()) return finish();
      r = r || {};
      if (r.cancelled || r.skinTimeout) {
        st.st = 'fail'; st.text = r.text || L('отменено');
        steps.slice(i).forEach(function (x) { x.st = 'skip'; x.text = L('отменено'); });
        if (r.skinTimeout && sheet !== runSheet) toast(st.text);
        return finish();
      }
      st.st = r.pending ? 'queued' : r.ok ? 'ok' : 'fail'; st.text = r.text || L(r.pending ? 'В очереди' : r.ok ? 'готово' : 'не вышло'); draw();
      if (st.st === 'fail') return stopRest(st);
      if (!st.temp && st.key === cKey && (r.ok || r.pending) && i < steps.length) { climAt = Date.now(); return afterClimate(); }
      next();
    };
    sendWithDeadline(cmdName, args).then(done);
  }
  next();
}

// ---------- экран «Сценарии» ----------
function screenScn() {
  var c = D.car || {}, h = offlineBox(true);
  if (!cache.tiles) loadTiles();
  h += '<div class="sec"><span>' + L('Подготовка к поездке') + '</span><button data-snew="1">' + I('plus', 16) + L('Новый') + '</button></div>';
  h += scn.map(function (s) {
    var off = carOnline() === false;
    return '<div class="sl' + (off ? ' off' : '') + '"><button class="go2" data-run="' + esc(s.id) + '"' + (off ? ' aria-disabled="true"' : '') + '><span class="pl">' + I('play', 18) + '</span><span class="n"><b>' + esc(scnName(s)) + '</b><small>' + esc(scnDesc(s)) + '</small></span></button>' +
      '<button class="cfg" data-scn="' + esc(s.id) + '" aria-label="' + L('Настроить') + '">' + I('sliders', 20) + '</button></div>';
  }).join('');
  h += '<div class="sec"><span>' + L('Автоматизации') + '</span></div>';
  var au = Array.isArray(c.automations) ? c.automations : [];
  h += au.length ? au.map(function (a, i) {
    if (!a || !has(a.id)) return '';
    var b = busy['auto:' + a.id], last = a.last || {}, stamp = when(last.at) || '—';
    var ok = a.enabled === true && carOnline() !== false;
    var icon = typeof a.icon === 'string' && Object.prototype.hasOwnProperty.call(P, a.icon) ? a.icon : 'play';
    return '<div class="sl' + (ok ? '' : ' off') + '"><button class="go2" data-auto="' + i + '"' + (ok ? '' : ' aria-disabled="true"') + '><span class="pl">' + (b ? '<i class="sp"></i>' : I(icon, 18)) + '</span><span class="n"><b>' + esc(has(a.name) ? a.name : '—') + '</b>' +
      '<small>' + esc([has(a.when) ? a.when : '—', a.enabled === true ? L('включена') : a.enabled === false ? L('выключена') : '—', a.active === true ? L('Активна') : a.active === false ? L('Не активна') : '—'].join(' · ')) + '</small>' + (a.last && when(last.at) ? '<small style="color:var(--' + (last.ok === true ? 'ok' : last.ok === false ? 'bad' : 'fg') + ')">' + L('Последний запуск') + ': ' + esc(stamp) + (last.ok === true || last.ok === false ? ' · ' + L(last.ok ? 'Успешно' : 'не вышло') : '') + '</small>' : '') + '</span></button></div>';
  }).join('') : '<p class="hint">' + (Array.isArray(c.automations) ? L('Нет автоматизаций') : '—') + '</p>';
  return h;
}


var SCN_TEMP = 'ac_temp_main_set';
function scnClimateKey(sc) { var ks = scnKeys(sc); for (var i = 0; i < ks.length; i++) { var t = tileBy(ks[i]); if (t && kind(t).acMain) return ks[i]; } return null; }
function scnTempHtml(sc) {
  var sp = tempSpec(SCN_TEMP), car = toNum((D.car || {}).ac_set_temp), inCar = car !== null ? ' · ' + num(car, 1) + ' °C' : '';
  if (!sp || !sp.ok) return car !== null ? '<p class="tiny stemp-note">' + L('в машине') + ' ' + num(car, 1) + ' °C</p>' : '';
  var set = isNum(sc.temp), v = set ? tempSnap(sp, sc.temp) : null;
  return '<div class="lvl stemp" style="margin:0 0 8px" aria-label="' + L('Температура') + '">' +
    '<button data-stemp="-1" aria-label="−"' + (set && v <= sp.min ? ' aria-disabled="true"' : '') + '>−</button>' +
    '<button data-stemp="0" class="' + (set ? 'on' : '') + '" aria-pressed="' + set + '"><small>' + L('Температура') + '</small>' + (set ? tempText(sp, v) : L('как в машине') + inCar) + '</button>' +
    '<button data-stemp="1" aria-label="+"' + (set && v >= sp.max ? ' aria-disabled="true"' : '') + '>+</button></div>';
}
// пауза после климата: null — авто (ждём, пока машина включится), 0 — без паузы, N — ровно N секунд
var SCN_WAITS = [5, 10, 20, 30], SCN_AUTO_S = 40;
function scnWaitMode(sc) { var w = sc.wait; return w === 0 ? 0 : isNum(w) && w > 0 ? Math.min(120, w) : 'auto'; }
function scnWaitHtml(sc) {
  var m = scnWaitMode(sc), b = function (v, label) { return '<button data-swait="' + v + '" class="' + (m === v ? 'on' : '') + '" aria-pressed="' + (m === v) + '">' + label + '</button>'; };
  return '<p class="tiny swait-cap">' + L('Пауза после климата — чтобы машина успела включиться') + '</p><div class="lvl swait" style="margin:0 0 4px">' +
    b('auto', L('Авто')) + SCN_WAITS.map(function (n) { return b(n, n + ' ' + L('с')); }).join('') + b(0, L('Нет')) + '</div>' +
    '<p class="tiny swait-note">' + (m === 'auto' ? L('Авто: следующие действия ждут, пока машина включится, но не дольше') + ' ' + SCN_AUTO_S + ' ' + L('с') : m === 0 ? L('Действия идут сразу друг за другом') : L('После включения климата сценарий подождёт') + ' ' + m + ' ' + L('с')) + '</p>';
}
