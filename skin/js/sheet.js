/* DiScope 3D · sheet.js — нижнее окно действия. */
// ---------- окно действия ----------
function sheetHtml() {
  var h = '<button class="x" data-close="1" aria-label="' + L('Закрыть') + '">' + I('x', 22) + '</button>';
  if (sheet.t === 'invite' && ownsAccess()) return h + '<h3>' + L('Приглашение') + '</h3>' + row('Код', textVal(sheet.code)) +
    '<label class="lab" for="invite-url">' + L('Ссылка приглашения') + '</label><input class="inp" id="invite-url" readonly value="' + esc(has(sheet.url) ? sheet.url : '—') + '">';

  if (sheet.t === 'power') return h + '<h3>' + L(powerStopUsable() || !powerClimate() ? 'Выключить машину?' : 'Выключить климат?') + '</h3><p class="tiny">' + L(!powerStopUsable() && powerClimate() ? 'Климат по ключу будет выключен.' : cache.cmds && cache.cmds.keyless_lock ? 'Двигатель будет выключен, затем закроются замки.' : 'Двигатель будет выключен.') + '</p><div class="two"><button class="btn" data-close="1">' + L('Отмена') + '</button><button class="btn bad" data-poweroff="1">' + L('Выключить') + '</button></div>';
  if (sheet.t === 'batteryDiag') return h + '<h3>' + esc(sheet.title||L('Диагностика батареи')) + '</h3><p class="tiny">' + L('Локальный снимок данных. Перед отправкой проверьте текст.') + '</p><textarea id="battery-diag-text" readonly rows="14" style="display:block;width:100%;box-sizing:border-box;min-height:240px;max-height:50vh;font:14px/1.4 ui-monospace,Menlo,monospace;background:var(--p2);color:var(--fg);border:1px solid var(--ln);border-radius:12px;padding:10px;white-space:pre;overflow:auto;-webkit-user-select:text;user-select:text">' + esc(sheet.text || '') + '</textarea><button class="btn" data-selectbattery="1">' + L('Выделить текст') + '</button><button class="btn" data-close="1">' + L('Закрыть') + '</button>';


  if (sheet.t === 'extra') {
    var title={connection:'Связь',position:'Геопозиция',health:'Состояние программы',aroma:'Аромат'}[sheet.key]||'Диагностика';
    var body=sheet.key==='connection'?connectionHtml():sheet.key==='position'?positionHtml():sheet.key==='health'?healthHtml():sheet.key==='aroma'?aromaHtml(true):'';
    return h+'<h3>'+L(title)+'</h3><div class="extra-data">'+body+'</div>';
  }

  if (sheet.t === 'route') return h + routeHtml();
  if (sheet.t === 'run') {
    var st = sheet.steps, dn = st.filter(function (x) { return x.st !== 'wait' && x.st !== 'send' && x.st !== 'hold'; }).length;
    return h + '<h3>' + esc(sheet.name) + '</h3><p class="tiny">' + dn + ' ' + L('из') + ' ' + st.length + '</p><div class="bar"><i style="width:' + (st.length ? dn / st.length * 100 : 0) + '%"></i></div>' + st.map(function (x) {
      return '<div class="step ' + x.st + '">' + (x.st === 'send' || x.st === 'hold' ? '<i class="sp"></i>' : '<span class="o">' + (x.st === 'ok' ? I('check', 12) : x.st === 'fail' ? I('x', 12) : x.st === 'queued' ? '…' : '') + '</span>') +
        '<span class="n"><b>' + esc(x.title) + '</b><small' + (x.st === 'send' && x.at ? ' data-at="' + x.at + '"' : '') + '>' + esc(x.st === 'wait' ? L('Ожидает') : x.st === 'send' ? L('Отправляем…') : x.text) + '</small></span></div>';
    }).join('') + (running === sheet ? '<button class="btn bad" data-scnstop="1">' + L('Остановить сценарий') + '</button>' : '<button class="btn" data-close="1">' + L('Закрыть') + '</button>');
  }
  if (sheet.t === 'scn') {
    var sc = scnBy(sheet.id); if (!sc) return h + '<h3>—</h3>';
    var keys = scnKeys(sc), all = tiles().slice().sort(function (a, b) { return (cat(a) === 'clim' ? 0 : 1) - (cat(b) === 'clim' ? 0 : 1); });
    h += '<h3>' + esc(scnName(sc)) + '</h3><div class="lab">' + L('Название') + '</div><input class="inp" data-name="1" maxlength="40" value="' + esc(scnName(sc)) + '" aria-label="' + L('Название') + '">' +
      '<div class="lab">' + L('Что включать') + '</div>';
    if (!cache.tiles) h += '<p class="hint">' + L('Загрузка…') + '</p>';
    else if (!all.length) h += '<p class="hint">' + L('Кнопок нет') + '</p>';
    var climKey = scnClimateKey(sc);
    h += all.map(function (t) {
      var k = keyOf(t), yes = keys.indexOf(k) >= 0, lv = yes ? levelsOf(t.cmd) : null, i = tiles().indexOf(t);
      var r = '<button class="row" data-stg="' + i + '" role="switch" aria-checked="' + yes + '">' + I(iconOf(t), 20) + '<span class="k">' + esc(nameOf(t)) + '</span><span class="tg' + (yes ? ' yes' : '') + '"></span></button>';
      if (lv) r += '<div class="lvl" style="margin:0 0 8px">' + lv.map(function (x, j) { return '<button data-slv="' + i + '" data-level="' + j + '" class="' + (sc.lv && sc.lv[k] === x.v ? 'on' : '') + '">' + esc(x.n) + '</button>'; }).join('') + '</div>';
      if (yes && k === climKey) r += scnTempHtml(sc) + scnWaitHtml(sc);
      return r;
    }).join('');
    return h + '<div class="two">' + (SCN0.some(function (x) { return x.id === sc.id; }) ? '<button class="btn" data-sreset="1">' + L('Сбросить') + '</button>' : '<button class="btn bad" data-sdel="1">' + L('Удалить') + '</button>') + '<button class="btn p" data-close="1">' + L('Готово') + '</button></div>';
  }
  if (sheet.t === 'prep') {
    var chosenP = prepList().map(function (x) { return x.id; });
    return h + '<h3>' + L('Подготовка') + '</h3><div style="margin-top:8px">' + scn.map(function (x) {
      var yes = chosenP.indexOf(x.id) >= 0;
      return '<button class="row" data-prep="' + esc(x.id) + '" role="switch" aria-checked="' + yes + '"><span class="k">' + esc(scnName(x)) + '</span><span class="tg' + (yes ? ' yes' : '') + '"></span></button>';
    }).join('') + '</div><button class="btn" data-tab="scn">' + I('spark', 20) + L('Все сценарии') + '</button>';
  }
  if (sheet.t === 'tariff') {
    return h + '<h3>' + L('Тариф') + '</h3>' + (appPrice() !== null ? '<p class="tiny">' + L('Общая цена DiScope') + ': ' + num(appPrice(), 2, true) + '. ' + L('У поездок и зарядок со своей ценой считается по ней. Ручной тариф применяется, если цены нет.') + '</p>' : '') + '<div class="lab">' + L('Цена за кВт·ч') + '</div><div class="cz"><div class="stp"><button data-tar="-1" aria-label="−' + num(0.01, 2) + '">−</button><b>' + (isNum(tariff.p) ? num(tariff.p, 2, true) : '—') + '</b><button data-tar="1" aria-label="+' + num(0.01, 2) + '">+</button></div>' +
      '<div class="stp"><button data-tar="-10" aria-label="−' + num(0.1) + '" style="font-size:15px">−' + num(0.1) + '</button><button data-tar="10" aria-label="+' + num(0.1) + '" style="font-size:15px">+' + num(0.1) + '</button></div></div>' +
      currencyTools() + '<input class="inp" data-cur="1" maxlength="6" value="' + esc(currencyCode(tariff.c || '')) + '" placeholder="UAH" aria-label="' + L('Валюта') + '">' +
      '<button class="btn p" data-close="1">' + L('Готово') + '</button>';
  }
  if (sheet.t === 'quick') {
    var chosen = quickSelection().map(keyOf);
    h += '<h3>' + L('Быстрые действия') + '</h3><div class="lab">' + L('Сколько рядов показывать') + '</div><div class="lvl">' + [1, 2, 3].map(function (n) { return '<button data-rows="' + n + '" class="' + (rows === n ? 'on' : '') + '">' + n + '</button>'; }).join('') + '</div><div style="margin-top:8px">' + tiles().map(function (t, i) {
      var yes = chosen.indexOf(keyOf(t)) >= 0;
      return '<button class="row" data-quick="' + i + '" role="switch" aria-checked="' + yes + '">' + I(iconOf(t), 20) + '<span class="k">' + esc(nameOf(t)) + '</span><span class="tg' + (yes ? ' yes' : '') + '"></span></button>';
    }).join('') + '</div><p class="hint">' + L('Показываются первые выбранные кнопки по числу рядов.') + '</p>';
    return h;
  }
  if (sheet.t === 'massage') return h + massageSheetHtml(sheet.pos);
  if (sheet.t === 'tile') {
    var t = tileBy(sheet.key);
    if (!t) return h + '<h3>—</h3>';
    if (kind(t).lock) h += row('Возраст состояния замков',esc(ageVal((D.car||{}).locked_age_s)));
    return h + '<h3>' + esc(nameOf(t)) + '</h3>' + (/fragrance|perfume|aroma/i.test(String(t.node||'')+' '+String(t.cmd||''))?aromaHtml(false):'') + offlineBox(true).replace('class="offline"', 'class="offline" style="margin:10px 0 0"') + actHtml(t) + note();
  }
  var key = sheet.key, st = zoneState(key), z = zoneTiles(key), i = +key.slice(-1);
  h += '<h3>' + esc(zoneName(key)) + '</h3><p class="hint" style="margin-top:2px">' + L('Сейчас') + ': <b style="color:' + (st[1] === 'w' ? 'var(--wm)' : st[1] === 'c' ? 'var(--cl)' : 'var(--fg)') + '">' + esc(st[0]) + '</b></p>';
  if (key.slice(0, 4) === 'door') {
    var c = D.car || {}, w = c.windows ? c.windows[SIDES[i]] : null;
    var lock = (c.locks || {})[SIDES[i]];
    h += '<p class="tiny">' + L('Окно') + ': ' + dash(w, '%', 0) + ' · ' + L('Замок') + ': ' + switchVal(lock, 'заперт', 'отперт') + '</p>';
  }
  if (key === 'climate') h += setTempHtml() + tempHtml();
  if (key.slice(0,4)==='door') h += row('Возраст состояния замков',esc(ageVal((D.car||{}).locked_age_s)));
  h += offlineBox(true).replace('class="offline"', 'class="offline" style="margin:10px 0 0"');
  if (!cache.tiles) h += '<p class="hint">' + L('Загрузка…') + '</p>';
  h += z.own.map(actHtml).join('');
  if (z.rel.length) h += '<div class="gl">' + L('Рядом') + '</div>' + z.rel.map(actHtml).join('');
  if (cache.tiles && !z.own.length) h += '<p class="hint">' + L('У этой машины нет кнопки для этой детали.') + '</p>';
  if (cache.tiles && !z.own.length && !z.rel.length) h += '<button class="btn" data-tab="controls">' + I('sliders', 20) + L('Все кнопки') + '</button>';
  else h += note();
  return h;
}
function note() { return '<p class="tiny" style="margin-top:12px">' + L('Опасное действие подтвердит окно DiScope.') + '</p>'; }
function drawSheet() {
  var box = $('sheet');
  if (!sheet) { if (box.firstChild) box.innerHTML = ''; return; }
  var cur = box.querySelector('.sheet'), ae = document.activeElement;
  if (cur && ae && (ae.tagName === 'INPUT' || (sheet.t === 'batteryDiag' && ae.tagName === 'TEXTAREA')) && cur.contains(ae)) return;   // не мешаем вводу
  if (cur) { var st = cur.scrollTop, sl = Array.prototype.map.call(cur.querySelectorAll('.bscroll'), function (e) { return e.scrollLeft; }); cur.innerHTML = sheetHtml(); cur.scrollTop = st;
    Array.prototype.forEach.call(cur.querySelectorAll('.bscroll'), function (e, i) { if (sl[i]) e.scrollLeft = sl[i]; }); }   // без повторной анимации, графики не отматываются
  else {
    box.innerHTML = '<div class="sheetbg" data-close="1"><div class="sheet" role="dialog" aria-modal="true">' + sheetHtml() + '</div></div>';
    var x = box.querySelector('.x'); if (x) try { x.focus({ preventScroll: true }); } catch (e) {}
  }
  capStamp();
}

