/* DiScope 3D · app.js — перерисовка, кнопка питания, отправка команд, нажатия, запуск. */
// ---------- общее ----------
var toastTimer;
function toast(text) {
  var t = $('toast');
  t.textContent = text;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
}
var drawPending = false, drawnSig = '', statusSig = '', SWIPE_MAX = 4000;
function swipeBusy() {
  var now = Date.now();
  if (carSwipe) { if (!carSwipe.at) carSwipe.at = now; if (now - carSwipe.at > SWIPE_MAX) carSwipe = null; }
  if (ctlSwipe) { if (!ctlSwipe.at) ctlSwipe.at = now; if (now - ctlSwipe.at > SWIPE_MAX) { ctlGhostDrop(); ctlSwipe = null; } }
  return !!(carSwipe || ctlSwipe);
}
function stateSig() {
  var c = D.car || {};
  return JSON.stringify([currentCar(), c.online, c.locked, c.locks, c.doors, c.windows, c.trunk_open, c.hood_open, c.sunroof_open, c.charge_port_open, c.charge_port_l, c.charge_port_r,
    cache.capStatus,cache.capAt,c.fuel_cap_open, c.ac_on, c.ac_set_temp, c.ign, c.charging, c.plugged, c.soc, c.key_near, c.has_key, c.seats, D.theme, D['lang']]);
}
function flushDraw() { setTimeout(function () { if (drawPending && !swipeBusy()) draw(); }, 80); }


function draw() {
  if (swipeBusy()) { drawPending = true; return; }
  var ae0 = document.activeElement; if (ae0 && ae0.dataset && ae0.dataset.rdate) { drawPending = true; return; }
  drawPending = false; drawnSig = stateSig();
  document.body.classList.remove('light');   // тёмная основа; акцент выбирается в настройках
  document.documentElement.setAttribute('data-accent', accentNow());
  document.body.style.setProperty('--at', -(Date.now() % 504000) + 'ms');
  document.documentElement.lang = langNow() || 'ru';
  $('top').innerHTML = topHtml();
  $('tabs').innerHTML = tabsHtml();
  var screens = { car: screenCar, controls: screenControls, scn: screenScn, trips: screenTrips, map: screenMap, more: screenMore };
  var sc = $('screen'), y = sc.scrollTop, viewKey = tab + ':' + (sub || '') + ':' + (tab === 'controls' ? ctl : tab === 'trips' ? tsub : '');
  var expanded = []; if (sc._detailView === viewKey) Array.prototype.forEach.call(sc.querySelectorAll('.extra-structure,.equipment-node'),function(d,i){if(d.open)expanded.push(i);});
  car3dPark(); sc.innerHTML = (tab === 'more' && sub === 'settings-screen' ? settingsHead('Экран и отступы')+layoutTools()+'<section class="card extra-data">'+link('Диагностика экрана','data-layout-report="1"','pulse')+'</section>' : '') + '<div id="scaled-content">' + (screens[tab] || screenCar)() + '</div>';
  layoutApply();
  Array.prototype.forEach.call(sc.querySelectorAll('.extra-structure,.equipment-node'),function(d,i){if(expanded.indexOf(i)>=0)d.open=true;});
  sc._detailView = viewKey;
  sc.scrollTop = y;
  drawSheet();
  capStamp();
  car3dMount();
  layoutQueue();
}
// Пока приложение показывает своё окно (подтверждение) и ждёт ответа машины — скин замирает:
// никаких анимаций и перерисовок под окном.
function hold(fn) {
  hold.n = (hold.n || 0) + 1; hold.t = Date.now(); document.body.classList.add('wait');
  var ae = document.activeElement; if (ae && ae !== document.body && ae.blur) ae.blur();
  var end = function () { hold.n = Math.max(0, hold.n - 1); if (!hold.n) { document.body.classList.remove('wait'); if (hold.dirty) { hold.dirty = false; setTimeout(draw, 0); } } };
  var pr; try { pr = Promise.resolve(fn()); } catch (e) { pr = Promise.reject(e); }
  return pr.then(function (r) { end(); return r; }, function (e) { end(); throw e; });
}
function soft() { if (hold.n && Date.now() - hold.t < 90000) { hold.dirty = true; return; } draw(); }
var wireBusy = Object.create(null);
var lastTap = null;
function repeatTap(action, e) {
  var key = JSON.stringify(action), now = e.timeStamp;
  // Между кликами плитка в том же месте может уже предлагать обратную команду.
  var sameSpot = lastTap && lastTap.kind === action[0] && lastTap.device === action[1] &&
    Math.abs(lastTap.x - e.clientX) <= 6 && Math.abs(lastTap.y - e.clientY) <= 6;
  if (lastTap && (lastTap.key === key || sameSpot) && (e.detail > 1 || now - lastTap.at < 500)) return true;
  lastTap = { key: key, kind: action[0], device: action[1], at: now, x: e.clientX, y: e.clientY }; return false;
}
function wireKey(cmd, args) { return JSON.stringify([currentCar(), cmd, cmd === 'automation_run' && args ? args.id : null]); }
// тема скина: '' — как в телефоне, иначе 'dark' / 'light' (выбор хранится в настройках скина)
var themePref = '';
function themeNow() { return themePref === 'light' || themePref === 'dark' ? themePref : D.theme; }
// язык скина: '' — как в приложении, иначе 'ru' / 'uk' / 'en'
var langPref = '';
var ACCENTS = { teal: 'Полночь', lazur: 'Лазурь', violet: 'Фиалка', amber: 'Янтарь', rose: 'Роза', emerald: 'Изумруд' };
var ACCENT_HEX = { teal: '#6ff5d8', lazur: '#7cc4ff', violet: '#b79bff', amber: '#ffc46b', rose: '#ff8fb1', emerald: '#8ef0a8' };
var accentPref = sget('accent') || 'teal';
function accentNow() { return ACCENTS[accentPref] ? accentPref : 'teal'; }
function langNow() { return langPref === 'ru' || langPref === 'uk' || langPref === 'en' ? langPref : D['lang']; }
// кнопка питания на главной: зелёная — машина включена, красная — выключена, серая — неизвестно
// красная кнопка шлёт «Завести» (keyless_start_engine); если такой команды у машины нет — «Климат включить».
// Удачная команда сразу меняет кнопку, и эта отметка держится, пока машина не пришлёт другие данные.
// «Климат выключить» гасит кнопку, только если машину включали климатом: тогда она глохнет вместе с ним.
var powerWait = null, POWER_WAIT_MS = 40000;
function powerStartCmd() { var cm = cache.cmds || {}; return cm.keyless_start_engine ? 'keyless_start_engine' : cm.keyless_ac_on ? 'keyless_ac_on' : ''; }
function powerClimate() { return powerStartCmd() === 'keyless_ac_on'; }
function powerStopUsable() { var st = (cache.cmds || {}).keyless_stop_engine; return !!(st && canUse(st)); }
function powerClimOn() {
  var c = D.car || {}; if (c.ac_on === true || c.ac_on === false) return c.ac_on;
  var t = (cache.tiles || []).filter(function (x) { return x.cmd === 'keyless_ac_on' || x.cmd === 'keyless_ac_off'; })[0];
  return t && t.state === 'on' ? true : t && t.state === 'off' ? false : null;
}
function powerState() {
  var cm = cache.cmds || {}, stop = cm.keyless_stop_engine, c = D.car || {};
  if (!stop && !powerStartCmd()) return null;
  if (carOnline() === false) return 'unknown';
  if (c.ign === 1 || powerStopUsable() || (powerClimate() && powerClimOn() === true)) return 'on';
  if (c.ign === 0 || stop || (powerClimate() && powerClimOn() === false)) return 'off';
  return 'unknown';
}
function powerBusy() { return !!(powerWait && powerWait.car === currentCar()); }
function powerExpect(want, clim) {
  if (clim && powerClimOn() === null) { logAdd('pwr', 'климат: машина состояние не сообщает, не ждём'); toast(L('Команда принята. Состояние климата машина не сообщает')); draw(); loadTiles(); return; }
  powerWait = { want: want, clim: !!clim, at: Date.now(), poll: Date.now(), car: currentCar() }; draw(); loadTiles();
}
function powerCheck() {
  var w = powerWait; if (!w) return;
  if (w.car !== currentCar()) { powerWait = null; return; }
  if (powerState() === w.want) { powerWait = null; logAdd('pwr', 'машина подтвердила: ' + w.want); toast(L(w.want === 'on' ? (w.clim ? 'Климат включён' : 'Машина заведена') : (w.clim ? 'Климат выключен' : 'Машина выключена'))); draw(); return; }
  if (Date.now() - w.at > POWER_WAIT_MS) {
    powerWait = null; logAdd('pwr', 'нет подтверждения: ' + w.want);
    toast(L(w.clim ? 'Команда принята, но машина не сообщила о климате' : w.want === 'on' ? 'Машина не подтвердила запуск' : 'Машина не подтвердила выключение'));
    draw(); loadTiles(); return;
  }
  if (Date.now() - w.poll > 3000) { w.poll = Date.now(); loadTiles(); }
}
function powerStart(cmd, pointer) {
  var started = busy, device = currentCar(), clim = cmd !== 'keyless_start_engine';
  if (started.power || powerBusy()) return;
  if (wireBusy[wireKey(cmd)]) { toast(L('Предыдущая команда ещё не ответила')); return; }
  if (pointer && repeatTap(['command', device, cmd, undefined], pointer)) return;
  var cm = cache.cmds || {}, unlock = cm.keyless_unlock;
  var same = function () { return started === busy && device === currentCar(); };
  started.power = true; draw();
  var sendUnlock = unlock && canUse(unlock) ? sendWithDeadline('keyless_unlock') : Promise.resolve({ ok: true });
  sendUnlock.then(function (u) {
    u = u || {};
    if (!same()) { delete started.power; return; }
    if (u.cancelled) { delete started.power; draw(); return; }
    if (!u.ok || u.pending) { delete started.power; toast(u.text || L('Замки не открылись')); draw(); loadTiles(); return; }
    sendWithDeadline(cmd).then(function (r) {
      delete started.power; r = r || {};
      if (!same()) return;
      if (r.cancelled) { draw(); return; }
      if (!r.ok || r.pending) { toast(r.text || L(r.pending ? 'В очереди' : 'не вышло')); draw(); loadTiles(); return; }
      powerExpect('on', clim);
    });
  });
}
function powerOff() {
  var started = busy, device = currentCar(), cm = cache.cmds || {}, stop = cm.keyless_stop_engine;
  if (started.power || powerBusy()) return;
  var same = function () { return started === busy && device === currentCar(); };
  var end = function (text) { delete started.power; if (!same()) return; toast(text); draw(); loadTiles(); };
  sheet = null;
  if (!powerStopUsable()) {
    var off = cm.keyless_ac_off;
    if (powerClimate() && off && canUse(off)) {
      started.power = true; draw();
      sendWithDeadline('keyless_ac_off').then(function (r) {
        r = r || {};
        if (!same()) { delete started.power; return; }
        if (r.cancelled) { delete started.power; draw(); return; }
        if (!r.ok || r.pending) { delete started.power; toast(r.text || L(r.pending ? 'В очереди' : 'не вышло')); draw(); loadTiles(); return; }
        closeDoorsAndLock(started, device);
      });
      return;
    }
    draw(); toast(stop ? disabledReason(stop) : L('Двигатель не выключен')); loadTiles(); return;
  }
  started.power = true; draw();
  sendWithDeadline('keyless_stop_engine').then(function (r) {
    r = r || {};
    if (!same()) { delete started.power; return; }
    if (r.cancelled) return end(L('отменено'));
    if (!r.ok || r.pending) return end((r.text || L(r.pending ? 'В очереди' : 'Двигатель не выключен')) + ' · ' + L('замки не закрывались'));
    closeDoorsAndLock(started, device);
  });
}
function closeDoorsAndLock(started, device) {
  var cm = cache.cmds || {}, c = D.car || {}, DOORN = ['Дверь водителя', 'Дверь пассажира', 'Задняя левая', 'Задняя правая'];
  var same = function () { return started === busy && device === currentCar(); };
  var end = function (text) { delete started.power; if (!same()) return; if (text) toast(text); powerExpect('off'); };
  var openDoors = [];
  SIDES.forEach(function (s) {
    if (c.doors && c.doors[s] === true) {
      var cmd = cm['electric_door_' + s + '_off'];
      if (cmd && canUse(cmd)) openDoors.push({ side: s, cmd: cmd });
      else openDoors.push({ side: s, noCmd: true });
    }
  });
  var noCmd = openDoors.filter(function (d) { return d.noCmd; });
  if (noCmd.length) {
    var names = noCmd.map(function (d) { return L(DOORN[SIDES.indexOf(d.side)]); });
    return end(L('Команда не выполнена. Закройте дверь') + ': ' + names.join(', '));
  }
  var closeNext = function () {
    var d = openDoors.shift();
    if (!d) {
      var lock = cm.keyless_lock;
      if (lock && canUse(lock)) {
        sendWithDeadline('keyless_lock').then(function (q) {
          q = q || {};
          end(q.ok && !q.pending ? '' : L('Замки не закрыты') + (q.text ? ': ' + q.text : ''));
        });
      } else end('');
      return;
    }
    sendWithDeadline(d.cmd).then(function (r) {
      r = r || {};
      if (!same()) { delete started.power; return; }
      if (r.cancelled) { delete started.power; draw(); return; }
      if (!r.ok || r.pending) return end((r.text || L('Дверь не закрылась')) + ' · ' + L(DOORN[SIDES.indexOf(d.side)]));
      closeNext();
    });
  };
  closeNext();
}

function sendWithDeadline(cmd,args){
  var capError=capCheck(cmd,args);if(capError){logAdd('cap','blocked '+cmd);return Promise.resolve({ok:false,text:capError,capabilityBlocked:true});}
  var id = wireKey(cmd, args), device = currentCar(), late = false, t0 = Date.now();
  wireBusy[id] = true;
  logAdd('cmd', cmd + (args && has(args.level) ? ' level=' + args.level : ''));
  return new Promise(function (resolve) {
    var timer = setTimeout(function () { late = true; logAdd('ans', cmd + ': нет ответа 30 с'); resolve({ ok: false, skinTimeout: true, text: L('Ответа нет. Проверьте состояние машины.') }); timer = setTimeout(function () { delete wireBusy[id]; }, 25000); }, 30000);
    var finish = function (r) {
      delete wireBusy[id]; clearTimeout(timer);
      logAdd('ans', cmd + ': ' + (!r ? 'пусто' : r.cancelled ? 'отмена' : r.pending ? 'в очереди' : r.ok ? 'ok' : 'отказ') + ' · ' + (Date.now() - t0) + ' мс' + (r && r.text ? ' · ' + r.text : '') + (late ? ' · поздно' : ''));
      if (late && r && !r.cancelled && device === currentCar()) { var c0 = (cache.cmds || {})[cmd]; toast((c0 && c0.title ? c0.title + ': ' : '') + (r.text || L(r.pending ? 'В очереди' : r.ok ? 'готово' : 'не вышло'))); draw(); loadTiles(); }
      resolve(r);
    };
    var pr;
    try { pr = device === currentCar() ? D.send(cmd, args) : { ok: false, cancelled: true }; } catch (e) { logAdd('err', 'send ' + cmd + ': ' + (e && e.message || e)); pr = { ok: false }; }
    Promise.resolve(pr).then(finish, function (e) { logAdd('err', 'send ' + cmd + ': ' + (e && e.message || e)); finish({ ok: false }); });
  });
}
function press(cmd, args, busyKey, pointer, tile) {
  var started = busy, device = currentCar();
  if (started[busyKey] || typeof cmd !== 'string' || !cmd.trim() || (cmd === 'automation_run' && (!args || !has(args.id)))) return;
  if (wireBusy[wireKey(cmd, args)]) { toast(L('Предыдущая команда ещё не ответила')); return; }
  // Первый ответ может прийти между двумя физическими кликами/тапами.
  if (pointer && repeatTap(['command', device, cmd, args], pointer)) return;
  started[busyKey] = true; draw();
  var done = function (r) {
    delete started[busyKey];
    if (started !== busy || device !== currentCar()) return;
    r = r || {};
    if (tile && r.ok && !r.pending && !r.cancelled) assumeSet(tile, cmd, args);
    if (!r.cancelled) toast(r.text || L(r.pending ? 'В очереди' : r.ok ? 'готово' : 'не вышло'));
    draw();
    loadTiles();                 // «можно / нельзя» поменялось — перечитать
  };
  sendWithDeadline(cmd, args).then(done);
}
function reset() { powerWait = null; tsel = Object.create(null); cache = { tiles: null, cmds: null, stats: {}, access: null, notify: null, cars: null }; loading = {}; busy = Object.create(null); onlineState = null; running = null; }
function go(t) { tab = t; sub = null; sheet = null; sset('tab', tab); $('screen').scrollTop = 0; draw(); }

function act(el, pointer) {
  var d=el.dataset;
  if(d.capReport){sheet={t:'batteryDiag',text:JSON.stringify(capReport(),null,2),title:L('Возможности машины')};draw();return;}
  if(d.capRetry){loadTiles();draw();return;}
  if(d.capCmd){var ct=d.tile!==undefined?tiles()[+d.tile]:d.command!==undefined?catalogCommands()[+d.command]:null;if(!ct||ct.cmd!==d.capCmd){toast(L('Действие больше недоступно'));draw();return;}if(d.capValue!==undefined){var cl=levelsOf(ct.cmd),cv=cl&&cl[+d.level];if(!cv||JSON.stringify(cv.v)!==d.capValue){toast(L('Уровень больше недоступен. Выберите заново.'));draw();return;}}}


  if(d.navStyle!==undefined){if(['both','icons','labels'].indexOf(d.navStyle)>=0){navStyle=d.navStyle;navSave();}return;}
  if(d.navReset){navOrder=NAV_DEFAULT.slice();navStyle='both';navSave();return;}
  if(d.navAdd){if(navOrder.length<6&&navOrder.indexOf(d.navAdd)<0&&navAllowed(navItem(d.navAdd))){var at=navOrder.indexOf('more');navOrder.splice(at<0?navOrder.length:at,0,d.navAdd);navSave();}return;}
  if(d.navRemove){var at=navOrder.indexOf(d.navRemove);if(d.navRemove!=='more'&&navOrder.length>2&&at>=0){navOrder.splice(at,1);navSave();}return;}
  if(d.navUp||d.navDown){var id=d.navUp||d.navDown,at=navOrder.indexOf(id),to=at+(d.navUp?-1:1);if(at>=0&&to>=0&&to<navOrder.length){var other=navOrder[to];navOrder[to]=id;navOrder[at]=other;navSave();}return;}

  if(d.layoutReport){layoutShow();return;}
  if(d.layoutStep){layoutSet(layoutScale+Number(d.layoutStep));return;}
  if(d.layoutReset){layoutSet(100);return;}
  if(d.layoutTop){layoutTop=d.layoutTop==='embedded'?'embedded':'system';sset('layoutTop',layoutTop);draw();return;}if(d.layoutBottom){layoutBottom=d.layoutBottom==='embedded'?'embedded':'system';sset('layoutBottom',layoutBottom);draw();return;}if(d.layoutSafeReset){layoutTop='system';layoutBottom='system';sset('layoutTop',layoutTop);sset('layoutBottom',layoutBottom);draw();return;}
  if (d.lang !== undefined) { langPref = d.lang === 'ru' || d.lang === 'uk' || d.lang === 'en' ? d.lang : ''; sset('lang', langPref); draw(); return; }
  if (d.massage !== undefined) { sheet = { t: 'massage', pos: +d.massage }; draw(); return; }
  if (d.theme !== undefined) { themePref = d.theme === 'light' || d.theme === 'dark' ? d.theme : ''; sset('theme', themePref); draw(); return; }
  if (d.paint !== undefined) { paintSet(+d.paint); draw(); return; }
  if (d.accent !== undefined) { accentPref = ACCENTS[d.accent] ? d.accent : 'teal'; sset('accent', accentPref); draw(); return; }
  if (d.c3drive !== undefined) { sset('c3drive', d.c3drive === '1'); if (C3.ok) S3D.drive(c3DriveNow() && tab === 'car' && C3.mode === 'home'); draw(); return; }
  if (d.ctlhide !== undefined) { ctlToggle(d.ctlhide); return; }
  if (d.lvhide) { var lq = String(d.lvhide).split('|'); lvToggle(lq[0], +lq[1]); return; }
  if (d.prepcol) { prepCols = Math.max(1, Math.min(3, +d.prepcol || 2)); sset('prepCols', prepCols); draw(); return; }
  if (d.preprow) { prepRows = Math.max(1, Math.min(2, +d.preprow || 1)); sset('prepRows', prepRows); draw(); return; }
  if (d.qcol) { quickCols = Math.max(1, Math.min(6, +d.qcol || 3)); sset('quickCols', quickCols); draw(); return; }
  if (d.qrow) { rows = Math.max(1, Math.min(3, +d.qrow || 2)); sset('rows', rows); draw(); return; }
  if (d.ctlreset) { ctlReset(); return; }
  if (d.power) {
    var pwc = powerStartCmd();
    if (powerBusy()) { toast(L('Ждём ответ машины')); return; }
    if (busy.power || (pwc && busy['cmd:' + pwc])) return;
    if (d.power === 'on') { sheet = { t: 'power' }; draw(); return; }
    if (d.power === 'off') { var pon = pwc && cache.cmds[pwc]; if (!pon) { toast(L('Команды запуска у машины нет')); return; } if (!canUse(pon)) { toast(disabledReason(pon)); return; } powerStart(pwc, pointer); return; }
    toast(L('Состояние машины неизвестно')); return;
  }
  if (d.poweroff) { powerOff(); return; }
  if (d.tstep) { var tsp = tempSpec(d.tstep); if (!tsp || !tsp.ok) return; tsel[d.tstep] = tempSnap(tsp, tempValue(d.tstep, tsp) + (+d.dir) * tsp.step); draw(); return; }
  if (d.tset) { var tss = tempSpec(d.tset); if (!tss || !tss.ok) return; if (!canUse(tss.c)) { toast(disabledReason(tss.c)); return; } press(d.tset, { level: tempValue(d.tset, tss) }, 'cmd:' + d.tset, pointer); return; }
  if (d.stemp !== undefined) {
    var tsc = sheet && sheet.t === 'scn' ? scnBy(sheet.id) : null, tp = tempSpec(SCN_TEMP); if (!tsc || !tp || !tp.ok) return;
    var tdir = +d.stemp, tcur = isNum(tsc.temp) ? tempSnap(tp, tsc.temp) : null;
    // середина — задать / вернуть «как в машине»; − и + — шаг, первый шаг начинается с температуры машины
    tsc.temp = tdir === 0 ? (tcur === null ? tempStart(tp) : null) : tcur === null ? tempStart(tp) : tempSnap(tp, tcur + tdir * tp.step);
    saveScn(); draw(); return;
  }
  if (d.swait !== undefined) {
    var wsc = sheet && sheet.t === 'scn' ? scnBy(sheet.id) : null; if (!wsc) return;
    wsc.wait = d.swait === 'auto' ? null : SCN_WAITS.indexOf(+d.swait) >= 0 ? +d.swait : 0;
    saveScn(); draw(); return;
  }
  if (d.details) { sheet={t:'extra',key:d.details};draw();return; }
  if (d.extendeddiag) { sheet={t:'batteryDiag',text:extendedDiagText(),title:L('Выгрузка дополнительных полей')};draw();return; }
  if (d.batterydiag) { sheet = { t: 'batteryDiag', text: batteryDiagText(D.car) }; draw(); return; }
  if (d.selectbattery) { var tx = $('battery-diag-text'); if (tx) { tx.focus(); tx.select(); try { tx.setSelectionRange(0, tx.value.length); } catch (e) {} } return; }
  if (d.zone) { sheet = { t: 'zone', key: d.zone }; if (!cache.tiles) loadTiles(); draw(); return; }
  if (d.scnstop) {
    var rs = running;
    if (rs) { rs.stopped = true; rs.steps.forEach(function (x) { if (x.st === 'wait' || x.st === 'hold') { x.st = 'skip'; x.text = L('остановлено'); } else if (x.st === 'send') { x.st = 'fail'; x.text = L('остановлено, ответа не дождались'); } }); running = null; logAdd('scn', 'остановлен вручную'); toast(L('Сценарий остановлен')); loadTiles(); }
    draw(); return;
  }
  if (d.maproute) {
    var ma = routeArgs(d.maproute);
    if (!ma) { toast(L('У этой поездки нет времени начала и конца')); return; }
    logAdd('map', 'маршрут: ' + JSON.stringify(ma));
    try { D.open('map', ma); } catch (e) { logAdd('err', 'open map: ' + (e && e.message || e)); toast(L('не вышло')); }
    return;
  }
  if (d.motion) {
    var mc = D.car || {};
    if (mc.key_near !== true) { logAdd('ui', 'движение: Bluetooth нет, окно не открываем'); toast(L(mc.has_key === false ? '«Движение» работает по Bluetooth. Сначала получите ключ' : 'Без Bluetooth приложение не открывает «Движение» из скина. Используйте «Классику»')); return; }
    logAdd('ui', 'движение: открываем');
    try { D.open('motion'); } catch (e) { logAdd('err', 'open motion: ' + (e && e.message || e)); toast(L('не вышло')); }
    return;
  }
  if (d.skinlog) { sheet = { t: 'batteryDiag', text: logText(), title: L('Журнал скина') }; draw(); return; }
  if (d.skinlogclear) { LOG = []; sset('log', LOG); toast(L('Журнал очищен')); draw(); return; }
  if (d.close) { sheet = null; draw(); return; }
  if (d.tab) { go(d.tab); return; }
  if (d.sub !== undefined) { if (d.sub === 'access' && !ownsAccess()) return; sub = d.sub || null; sheet = null; if (sub && !(sub === 'info' && tab === 'trips')) tab = 'more'; $('screen').scrollTop = 0; draw(); return; }
  if (d.open) { if (d.open === 'access' && !ownsAccess()) return; logAdd('ui', 'открыть: ' + String(d.open).slice(0, 24)); try { D.open(d.open); } catch (e) { logAdd('err', 'open ' + d.open + ': ' + (e && e.message || e)); } return; }
  if (d.mnav) { if (el.getAttribute && el.getAttribute('aria-disabled') === 'true') return; var mo = mOff + (+d.mnav); if (mo >= 0 && mo <= MAXM) { mOff = mo; $('screen').scrollTop = 0; } draw(); return; }
  if (d.pm) { pm = d.pm === 'range' ? 'range' : 'month'; sset('pm', pm); draw(); return; }
  if (d.days) { days = +d.days; pm = 'days'; sset('pm', pm); draw(); return; }
  if (d.filter) { filter = d.filter; draw(); return; }
  if (d.quickedit) { sheet = { t: 'quick' }; draw(); return; }
  if (d.rows) { rows = +d.rows; sset('rows', rows); draw(); return; }
  if (d.ctl) { var c0 = CTL_SWIPE.indexOf(ctl), c1 = CTL_SWIPE.indexOf(d.ctl); if (c0 >= 0 && c1 >= 0 && c0 !== c1) { ctlGo(c1, c1 > c0 ? 1 : -1); return; } ctl = d.ctl; sset('ctl', ctl); $('screen').scrollTop = 0; draw(); return; }
  if (d.tsub) { tsub = d.tsub; $('screen').scrollTop = 0; draw(); return; }
  if (d.route) { sheet = { t: 'route', key: d.route }; draw(); return; }
  if(d.currency!==undefined){tariff.c=currencyCode(d.currency);sset('tariff',tariff);draw();return;}
  if (d.tariff) { sheet = { t: 'tariff' }; draw(); return; }
  if (d.tar) { tariff.p = Math.max(0, Math.round(((isNum(tariff.p) ? tariff.p : 0) + (+d.tar) / 100) * 100) / 100); sset('tariff', tariff); draw(); return; }
  if (d.run) { runScn(d.run, pointer); return; }
  if (d.scn) { sheet = { t: 'scn', id: d.scn }; if (!cache.tiles) loadTiles(); draw(); return; }
  if (d.snew) { var ns = { id: 'u' + Date.now(), name: L('Новый сценарий'), custom: true, tone: '', icon: 'spark', keys: [], lv: {} }; scn.push(ns); saveScn(); sheet = { t: 'scn', id: ns.id }; draw(); return; }
  if (d.prepedit) { sheet = { t: 'prep' }; draw(); return; }
  if (d.prep) {
    var pl = prepList().map(function (x) { return x.id; }), pi = pl.indexOf(d.prep);
    if (pi >= 0) { if (pl.length > 1) pl.splice(pi, 1); else { toast(L('Оставьте хотя бы одну карточку подготовки')); return; } }
    else { pl.push(d.prep); if (pl.length > prepMax()) pl.shift(); }
    prep = pl; sset('prep', prep); draw(); return;
  }
  if (sheet && sheet.t === 'scn' && (d.stg !== undefined || d.slv !== undefined || d.sreset || d.sdel)) {
    var sc = scnBy(sheet.id); if (!sc) return;
    if (d.sdel) { scn = scn.filter(function (x) { return x !== sc; }); saveScn(); sheet = null; draw(); return; }
    if (d.sreset) { var s0 = SCN0.find(function (x) { return x.id === sc.id; }); sc.keys = null; sc.lv = {}; sc.temp = null; sc.wait = null; sc.custom = false; if (s0) sc.name = s0.name; saveScn(); draw(); return; }
    var st = tiles()[+(d.stg !== undefined ? d.stg : d.slv)]; if (!st) return;
    var sk = keyOf(st); sc.lv = sc.lv || {};
    if (d.slv !== undefined) { var sl = levelsOf(st.cmd); if (sl && sl[+d.level]) sc.lv[sk] = sc.lv[sk] === sl[+d.level].v ? null : sl[+d.level].v; }
    else { var ks = scnKeys(sc).slice(), ki = ks.indexOf(sk); if (ki >= 0) ks.splice(ki, 1); else ks.push(sk); sc.keys = ks; }
    saveScn(); draw(); return;
  }
  if (d.quick !== undefined) {
    var qt = tiles()[+d.quick]; if (!qt) return;
    var list = quickSelection().map(keyOf), qi = list.indexOf(keyOf(qt));
    if (qi >= 0) list.splice(qi, 1); else { list.push(keyOf(qt)); if (list.length > quickMax()) list.shift(); }
    quick = list; sset('quick', quick); draw(); return;
  }
  if (d.tile !== undefined) {
    var t = tiles()[+d.tile]; if (!t) return;
    if (!canUse(t)) { toast(disabledReason(t)); return; }
    if (busy[keyOf(t)]) return;
    var lv = levelsOf(t.cmd);
    if (d.level !== undefined) { if (lv && lv[+d.level]) press(t.cmd, { level: lv[+d.level].v }, keyOf(t), pointer, t); return; }
    if (lv && !d.direct) { sheet = { t: 'tile', key: keyOf(t) }; draw(); return; }
    press(effCmd(t), undefined, keyOf(t), pointer, t); return;
  }
  if (d.command !== undefined) {
    var c = catalogCommands()[+d.command]; if (!c) return;
    if (!canUse(c)) { toast(disabledReason(c)); return; }
    var key = 'cmd:' + c.cmd; if (busy[key]) return;
    var lv = levelsOf(c.cmd), level = lv && lv[+d.level];
    if (d.level !== undefined && !level) return;
    press(c.cmd, level ? { level: level.v } : undefined, key, pointer); return;
  }
  if (d.auto !== undefined) {
    var a = ((D.car || {}).automations || [])[+d.auto]; if (!a || !has(a.id)) return;
    if (carOnline() === false) { toast(L('Машина не на связи')); return; }
    if (a.enabled !== true) { toast(L(a.enabled === false ? 'выключена' : 'сейчас нельзя')); return; }
    if (busy['auto:' + a.id]) return;
    press('automation_run', { id: a.id }, 'auto:' + a.id, pointer); return;
  }
  if (d.car !== undefined) {
    var car = (cache.cars || [])[+d.car]; if (!car || !has(car.device) || hold.n || selecting) return;
    selecting = true;
    var doneSelect = function (r) {
      selecting = false;
      if (r && (r.ok === false || r.cancelled)) { if (!r.cancelled) toast(r.text || L('не вышло')); return; }
      if (observedDevice !== currentCar()) changedCar();
      go('car');
    };
    Promise.resolve().then(function () { return D.select(car.device); }).then(doneSelect, function () { doneSelect({ ok: false }); });
    return;
  }
  if (d.invite) {
    if (!ownsAccess() || hold.n || ['family', 'guest'].indexOf(d.invite) < 0) return;
    var device = currentCar();
    var until = d.invite === 'guest' ? new Date(Date.now() + 864e5).toISOString() : undefined;
    var args = { role: d.invite, perms: d.invite === 'family' ? ['key'] : [] }; if (until) args.until = until;
    hold(function () { return ownsAccess() && device === currentCar() ? D.invite(args) : null; }).then(function (r) {
      if (!ownsAccess() || device !== currentCar()) return;
      if (r && r.ok) { sheet = { t: 'invite', code: r.code, url: r.url }; cache.access = null; draw(); } else if (!r || !r.cancelled) toast((r && r.text) || L('не вышло'));
    }, function () { toast(L('не вышло')); });
    return;
  }
  if (d.revoke !== undefined) {
    var p = (cache.access || [])[+d.revoke], device = currentCar(); if (!ownsAccess() || hold.n || !p || !has(p.uid)) return;
    hold(function () { return ownsAccess() && device === currentCar() ? D.revoke(p.uid) : null; }).then(function (r) {
      if (!ownsAccess() || device !== currentCar()) return;
      if (r && r.ok) { cache.access = null; draw(); } else if (!r || !r.cancelled) toast((r && r.text) || L('не вышло'));
    }, function () { toast(L('не вышло')); });
    return;
  }
  if (d.c3group !== undefined) {
    c3HomeBadges[d.c3group] = c3HomeBadges[d.c3group] === false ? true : false; sset('c3HomeBadges', c3HomeBadges); draw(); return;
  }
  if (d.ev !== undefined) {
    var ev = ((cache.notify || {}).all || [])[+d.ev]; if (!ev || !has(ev.id) || !Array.isArray(cache.notify.events) || loading.notifySave) return;
    var notif = cache.notify, inFlight = loading, evs = notif.events.filter(has), ei = evs.indexOf(ev.id);
    if (ei >= 0) evs.splice(ei, 1); else evs.push(ev.id);
    inFlight.notifySave = true;
    var notifyDone = function (r) {
      inFlight.notifySave = false;
      if (notif !== cache.notify) return;
      if (r && r.ok) { notif.events = evs; draw(); } else toast((r && r.text) || L('не вышло'));
    };
    Promise.resolve().then(function () { return D.notify.set(evs); }).then(notifyDone, function () { notifyDone(null); });
  }
}

// Все нажатия — здесь
document.addEventListener('click', function (e) {
  if (!e.target.closest) return;
  var el = e.target.closest('button, [data-zone]');
  var ae = document.activeElement; if (ae && ae.tagName === 'INPUT' && ae !== e.target) ae.blur();
  if (el) { act(el, e.isTrusted && e.detail > 0 ? e : null); return; }
  if (e.target.classList && e.target.classList.contains('sheetbg')) { sheet = null; draw(); }
});
document.addEventListener('change', function (e) {
  var el = e.target, d = el && el.dataset; if (!d || !d.rdate) return;
  if (!/^\d{4}-\d\d-\d\d$/.test(el.value)) return;
  rng[d.rdate] = el.value; var r = rangeNow(); rng = { f: ymd(r.f), t: ymd(r.t) }; sset('range', rng);
  try { el.blur(); } catch (x) {}
  draw();
});
document.addEventListener('focusout', function (e) { var d = e.target && e.target.dataset; if (d && d.rdate) flushDraw(); });
document.addEventListener('input', function (e) {
  if(e.target && e.target.dataset.layoutRange){layoutSet(e.target.value);return;}
  var el = e.target, d = el && el.dataset; if (!d) return;
  if (d.name && sheet && sheet.t === 'scn') { var sc = scnBy(sheet.id); if (sc) { sc.name = String(el.value).slice(0, 40); sc.custom = true; saveScn(); } }
  if (d.cur) { tariff.c = currencyCode(String(el.value).slice(0, 6)); sset('tariff', tariff); }
});
document.addEventListener('focusout', function (e) { if (e.target && e.target.tagName === 'INPUT') setTimeout(draw, 0); });
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && sheet) { sheet = null; draw(); return; }
  if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.target.blur(); return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.closest) {
    var z = e.target.closest('g[data-zone]');
    if (z) { e.preventDefault(); act(z); }
  }
});

// Системная «Назад»: окно → подэкран → Главная
D.on('back', function () {
  if (sheet) { sheet = null; draw(); }
  else if (sub) { sub = null; draw(); }
  else if (tab !== 'car') go('car');
});
var observedDevice, observedRole, selecting = false, ready = false, accessRevision = 0, carsRevision = 0;
function changedCar() {
  observedDevice = currentCar(); observedRole = (D.car || {}).role;
  reset(); sub = null; sheet = null;
  if (ready) loadTiles();
}
D.on('status', function (c) {
  if (currentCar() !== observedDevice) changedCar();
  onlineState = c && typeof c.online === 'boolean' ? c.online : null;
  // Факты поменялись: перечитать плитки, чтобы не отправлять устаревшую команду.
  if (ready && cache.tiles && factSigNow() !== tilesSig) loadTiles();
  var role = (D.car || {}).role;
  if (role !== observedRole) {
    observedRole=role;cache.capStatus='loading';cache.capModel=null;if(ready)loadTiles(); accessRevision++; cache.access = null; loading.access = false;
    if (!ownsAccess()) { if (sub === 'access') sub = null; if (sheet && sheet.t === 'invite') sheet = null; }
    if (ready) draw(); return;
  }
  powerCheck(); watchCar();
  var sg = null; try { sg = JSON.stringify(D.car || null); } catch (e) {}
  if (ready && sg !== null && sg === statusSig && !drawPending) return;
  statusSig = sg;
  if (ready) soft();
});
D.on('tiles', function (t) {
  if (currentCar() !== observedDevice) changedCar();
  if(!Array.isArray(t)){cache.capStatus='error';cache.capModel=null;if(ready)soft();return;}
  tilesRevision++; cache.tiles=validTiles(t);cache.capModel=null;cache.capStatus='loading';tilesSig=factSigNow();
  if (ready) { loadTiles(true); soft(); }
});
D.on('cars', function (list) { carsRevision++; cache.cars = Array.isArray(list) ? list : []; if (ready && sub === 'cars') soft(); });
D.on('online', function (v) {
  if (currentCar() !== observedDevice) changedCar();
  onlineState = typeof v === 'boolean' ? v : null;
  if (ready) { loadTiles(); soft(); }
});
setInterval(function () {
  if (!ready || document.hidden) return;
  powerCheck(); watchCar(); swipeBusy();
  if (!drawPending && stateSig() === drawnSig) return;
  if (cache.tiles && factSigNow() !== tilesSig) loadTiles();
  soft();
}, 1500);
function wakeUp() {
  if (!ready || document.hidden) return;
  ctlGhostDrop(); carSwipe = null; ctlSwipe = null; loadTiles(); soft();
}
document.addEventListener('visibilitychange', wakeUp); window.addEventListener('pageshow', wakeUp); window.addEventListener('focus', wakeUp);
D.on('lang', function () { if (ready) { cache.notify = null; loading.notify = false; loadTiles(); soft(); } });

Object.assign(TR, {"с": ["с", "s"], "ч": ["год", "h"], "Да": ["Так", "Yes"], "Нет": ["Ні", "No"], "Массив": ["Масив", "Array"], "Объект": ["Об’єкт", "Object"], "Задано": ["Задано", "Set"], "Аромат": ["Аромат", "Fragrance"], "Картридж": ["Картридж", "Cartridge"], "Остатки картриджей по данным приложения": ["Залишки картриджів за даними застосунку", "Cartridge levels reported by app"], "Безопасный режим DiScope": ["Безпечний режим DiScope", "DiScope safe mode"], "Сбой автомобильной программы": ["Збій програми автомобіля", "Car app failure"], "Сеть": ["Мережа", "Network"], "Тип сети": ["Тип мережі", "Network type"], "Канал": ["Канал", "Channel"], "Сигнал · исходное значение": ["Сигнал · початкове значення", "Signal · raw value"], "Возраст данных": ["Вік даних", "Data age"], "Возраст связи": ["Вік зв’язку", "Connection age"], "Возраст геопозиции": ["Вік геопозиції", "Position age"], "Источник геопозиции": ["Джерело геопозиції", "Position source"], "Состояние геопозиции": ["Стан геопозиції", "Position state"], "Доверие к геопозиции": ["Довіра до геопозиції", "Position trust"], "Безопасный режим": ["Безпечний режим", "Safe mode"], "Причина ограничения": ["Причина обмеження", "Restriction reason"], "Циклические сбои": ["Циклічні збої", "Crash loop"], "Режим программы": ["Режим програми", "App mode"], "Версия на авто": ["Версія в авто", "Car app version"], "Данные": ["Дані", "Data"], "Связь": ["Зв’язок", "Connection"], "Замки": ["Замки", "Locks"], "Версия скина": ["Версія скіна", "Skin version"], "Сведения об обновлении не являются командой установки.": ["Дані про оновлення не є командою встановлення.", "Update metadata is not an install command."], "Структура без значений": ["Структура без значень", "Structure without values"], "Камеры": ["Камери", "Cameras"], "Только снимки": ["Лише знімки", "Snapshots only"], "Данные камер показаны как получены. Просмотр открывает штатный экран DiScope.": ["Дані камер як отримано. Перегляд відкриває екран DiScope.", "Camera metadata as received. Viewing opens the native DiScope screen."], "Есть в каталоге": ["Є в каталозі", "Listed in catalog"], "Каталог камер": ["Каталог камер", "Camera catalog"], "Структура доступна ниже": ["Структура нижче", "Structure below"], "Открыть камеру": ["Відкрити камеру", "Open camera"], "Только просмотр. Служебные идентификаторы и команды скрыты.": ["Лише перегляд. Ідентифікатори та команди приховано.", "Read only. Service identifiers and commands are hidden."], "Нет данных оборудования": ["Немає даних обладнання", "No equipment data"], "Узел": ["Вузол", "Node"], "Диагностика": ["Діагностика", "Diagnostics"], "Оборудование": ["Обладнання", "Equipment"], "О программе": ["Про програму", "About"], "Узлы автомобиля": ["Вузли автомобіля", "Vehicle nodes"], "Программа на автомобиле": ["Програма в автомобілі", "Car app"], "Состояние программы": ["Стан програми", "App status"], "Геопозиция": ["Геопозиція", "Position"], "Выгрузка дополнительных полей": ["Вивантаження додаткових полів", "Additional fields export"], "Левый лючок": ["Лівий лючок", "Left port"], "Правый лючок": ["Правий лючок", "Right port"], "Пробег на электричестве": ["Пробіг на електриці", "Electric mileage"], "Пробег на ДВС": ["Пробіг на ДВЗ", "Engine mileage"], "Средний расход авто · период не указан": ["Середня витрата авто · період невідомий", "Car average consumption · period unknown"], "Возраст состояния замков": ["Вік стану замків", "Lock state age"]});

Object.assign(TR, {"тариф не задан": ["тариф не задано", "tariff not set"], "Указать тариф": ["Вказати тариф", "Set tariff"], "Итого": ["Разом", "Total"], "Итого за день": ["Разом за день", "Day total"], "Итого за месяц": ["Разом за місяць", "Month total"], "Месяц": ["Місяць", "Month"], "Предыдущий месяц": ["Попередній місяць", "Previous month"], "Следующий месяц": ["Наступний місяць", "Next month"], "За поездки": ["За поїздки", "Trips cost"], "За зарядки": ["За зарядки", "Charging cost"], "в среднем": ["у середньому", "avg"], "макс.": ["макс.", "max"], "за день": ["за день", "per day"], "за поездку": ["за поїздку", "per trip"], "листайте": ["гортайте", "scroll"], "Температура": ["Температура", "Temperature"], "Водитель": ["Водій", "Driver"], "Пассажир": ["Пасажир", "Passenger"], "в машине": ["в авто", "in car"], "Задать": ["Задати", "Set"], "Диапазон": ["Діапазон", "Range"], "Задать температуру": ["Задати температуру", "Set temperature"], "машина не сообщила допустимый диапазон": ["авто не повідомило допустимий діапазон", "the car did not report the allowed range"], "как в машине": ["як в авто", "as set in car"], "Температуру задать нельзя: у этой машины нет такой команды. Включится та, что выставлена в машине": ["Температуру задати не можна: в цього авто немає такої команди. Увімкнеться та, що виставлена в авто", "Temperature cannot be set: this car has no such command. The temperature set in the car will be used"], "Пауза после климата — чтобы машина успела включиться": ["Пауза після клімату — щоб авто встигло увімкнутися", "Pause after climate — so the car has time to switch on"], "Авто": ["Авто", "Auto"], "Нет": ["Ні", "None"], "Пауза": ["Пауза", "Pause"], "осталось": ["залишилось", "left"], "Авто: следующие действия ждут, пока машина включится, но не дольше": ["Авто: наступні дії чекають, доки авто увімкнеться, але не довше", "Auto: next actions wait until the car is on, but no longer than"], "Действия идут сразу друг за другом": ["Дії йдуть одразу одна за одною", "Actions run one right after another"], "После включения климата сценарий подождёт": ["Після увімкнення клімату сценарій зачекає", "After climate starts the scenario waits"], "Ждём, пока машина включится": ["Чекаємо, доки авто увімкнеться", "Waiting for the car to switch on"], "Список поездок пришёл не полностью — суммы могут быть меньше, чем в приложении.": ["Список поїздок надійшов не повністю — суми можуть бути меншими, ніж у застосунку.", "The trip list is incomplete — totals may be lower than in the app."], "Возможно, приложение не отдаёт скину такую давнюю историю.": ["Можливо, застосунок не віддає скіну таку давню історію.", "The app may not provide history this old to the skin."]});
Object.assign(TR, {"Машина выключена. Нажмите, чтобы завести": ["Авто вимкнено. Натисніть, щоб завести", "Car is off. Tap to start"], "Команды запуска у машины нет": ["Команди запуску в авто немає", "The car has no start command"], "Сзади слева": ["Ззаду ліворуч", "Rear left"], "Сзади справа": ["Ззаду праворуч", "Rear right"], "Массаж": ["Масаж", "Massage"], "Подогрев": ["Підігрів", "Heating"], "Вентиляция": ["Вентиляція", "Ventilation"], "Режим": ["Режим", "Mode"], "Уровень": ["Рівень", "Level"], "Как в телефоне": ["Як у телефоні", "As on phone"], "Машина включена. Нажмите, чтобы выключить двигатель и закрыть замки": ["Авто увімкнено. Натисніть, щоб вимкнути двигун і зачинити замки", "Car is on. Tap to stop the engine and lock"], "Машина выключена. Нажмите, чтобы включить климат": ["Авто вимкнено. Натисніть, щоб увімкнути клімат", "Car is off. Tap to start climate"], "Состояние машины неизвестно": ["Стан авто невідомий", "Car state unknown"], "Двигатель не выключен": ["Двигун не вимкнено", "Engine not stopped"], "замки не закрывались": ["замки не зачинялися", "locks were not closed"], "Двигатель выключен. Замки уже закрыты": ["Двигун вимкнено. Замки вже зачинені", "Engine stopped. Already locked"], "Двигатель выключен. Команды закрытия замков у машины нет": ["Двигун вимкнено. Команди зачинення замків немає", "Engine stopped. The car has no lock command"], "Двигатель выключен, замки закрыты": ["Двигун вимкнено, замки зачинено", "Engine stopped, locked"], "Двигатель выключен, но замки не закрыты": ["Двигун вимкнено, але замки не зачинено", "Engine stopped, but not locked"], "Выключить машину?": ["Вимкнути авто?", "Turn the car off?"], "Двигатель будет выключен, затем закроются замки.": ["Двигун буде вимкнено, потім зачиняться замки.", "The engine will stop, then the doors will lock."], "Двигатель будет выключен.": ["Двигун буде вимкнено.", "The engine will stop."], "Отмена": ["Скасувати", "Cancel"], "Выключить": ["Вимкнути", "Turn off"]});
var TRN_ = {"О скине": ["Про скін", "About skin"], "Что нового": ["Що нового", "What’s new"], "установлена": ["встановлена", "installed"], "Сейчас": ["Зараз", "Now"], "Батарея и питание": ["Батарея і живлення", "Battery and power"], "Запас хода по машине": ["Запас ходу за авто", "Range by car"], "Свежесть данных": ["Свіжість даних", "Data freshness"], "Данные машины": ["Дані авто", "Car data"], "Геопозиция": ["Геопозиція", "Location"], "Источник": ["Джерело", "Source"], "Доверие": ["Довіра", "Trust"], "Сигнал": ["Сигнал", "Signal"], "Ночная сборка": ["Нічна збірка", "Nightly build"], "Номер сборки": ["Номер збірки", "Build number"], "Подробнее": ["Докладніше", "More"], "Настройки DiScope": ["Налаштування DiScope", "DiScope settings"], "Аккаунт": ["Акаунт", "Account"], "не выполнялось": ["не виконувалось", "not run"], "Машина заведена": ["Авто заведено", "Car started"], "Машина не подтвердила запуск": ["Авто не підтвердило запуск", "Car did not confirm start"], "Машина не подтвердила выключение": ["Авто не підтвердило вимкнення", "Car did not confirm shutdown"], "Ждём ответ машины": ["Чекаємо відповідь авто", "Waiting for the car"], "Замки не закрыты": ["Замки не зачинені", "Locks not closed"], "Программа на машине": ["Програма на авто", "Car software"], "Климат включён": ["Клімат увімкнено", "Climate on"], "Климат выключен": ["Клімат вимкнено", "Climate off"], "Команда принята, но машина не сообщила о климате": ["Команду прийнято, але авто не повідомило про клімат", "Command accepted, but the car did not report climate state"], "Климат включён. Нажмите, чтобы выключить": ["Клімат увімкнено. Натисніть, щоб вимкнути", "Climate is on. Tap to turn off"], "Выключить климат?": ["Вимкнути клімат?", "Turn climate off?"], "Климат по ключу будет выключен.": ["Клімат за ключем буде вимкнено.", "Keyless climate will be turned off."], "Цена DiScope": ["Ціна DiScope", "DiScope price"], "Общая цена DiScope": ["Загальна ціна DiScope", "DiScope default price"], "У поездок и зарядок со своей ценой считается по ней. Ручной тариф применяется, если цены нет.": ["Для поїздок і зарядок зі своєю ціною рахується за нею. Ручний тариф застосовується, якщо ціни немає.", "Trips and charges with their own price use it. The manual rate applies when there is no price."], "своя цена": ["своя ціна", "own price"], "Остановить сценарий": ["Зупинити сценарій", "Stop scenario"], "Закрыть": ["Закрити", "Close"], "остановлено": ["зупинено", "stopped"], "остановлено, ответа не дождались": ["зупинено, відповіді не дочекалися", "stopped, no reply yet"], "Сценарий остановлен": ["Сценарій зупинено", "Scenario stopped"], "Журнал скина": ["Журнал скіна", "Skin log"], "Очистить журнал": ["Очистити журнал", "Clear log"], "Журнал очищен": ["Журнал очищено", "Log cleared"], "Режим езды": ["Режим їзди", "Drive mode"], "Эко": ["Еко", "Eco"], "Нормал": ["Нормал", "Normal"], "Спорт": ["Спорт", "Sport"], "Какой режим включён сейчас, машина не сообщает": ["Який режим увімкнено зараз, авто не повідомляє", "The car does not report the current mode"], "Команда принята. Состояние климата машина не сообщает": ["Команду прийнято. Стан клімату авто не повідомляє", "Command accepted. The car does not report climate state"], "Под датой — кВт·ч на 100 км": ["Під датою — кВт·год на 100 км", "Below the date: kWh per 100 km"], "Низкая средняя скорость": ["Низька середня швидкість", "Low average speed"], "Машина подолгу включена, а проезжает мало: обогрев и электроника работают всё это время.": ["Авто довго увімкнене, а проїжджає мало: обігрів і електроніка працюють увесь цей час.", "The car stays on for long but covers little distance: heating and electronics run all that time."], "Короткие поездки": ["Короткі поїздки", "Short trips"], "из": ["з", "of"], "короче 5 км": ["коротші за 5 км", "shorter than 5 km"], "Салон и батарея каждый раз прогреваются заново.": ["Салон і батарея щоразу прогріваються заново.", "Cabin and battery warm up from scratch each time."], "Стоянка с включённой машиной": ["Стоянка з увімкненим авто", "Parked with the car on"], "без движения": ["без руху", "without moving"], "Оценка": ["Оцінка", "Estimate"], "пока машина включена, уходит около": ["поки авто увімкнене, витрачається близько", "while the car is on it draws about"], "это примерно": ["це приблизно", "that is roughly"], "энергии": ["енергії", "of the energy"], "На само движение — около": ["На сам рух — близько", "Driving itself takes about"], "Самый затратный день": ["Найвитратніший день", "Costliest day"], "на": ["на", "per"], "Холод": ["Холод", "Cold"], "сейчас за бортом": ["зараз надворі", "outside now"], "Обогрев салона и батареи заметно добавляет к расходу.": ["Обігрів салону й батареї помітно додає до витрати.", "Cabin and battery heating adds noticeably to consumption."], "Расход высокий": ["Витрата висока", "Consumption is high"], "Расход низкий": ["Витрата низька", "Consumption is low"], "Расход обычный": ["Витрата звичайна", "Consumption is typical"], "Средний по машине": ["Середня по авто", "Car average"], "выше на": ["вище на", "higher by"], "ниже на": ["нижче на", "lower by"], "Средний расход машина не сообщила — сравнить не с чем": ["Авто не повідомило середню витрату — порівняти ні з чим", "The car reported no average, nothing to compare with"], "Причины — оценка по времени, пробегу и энергии поездок. Температуру за прошлые дни машина не передаёт.": ["Причини — оцінка за часом, пробігом та енергією поїздок. Температуру за минулі дні авто не передає.", "Reasons are estimated from trip time, distance and energy. The car does not report past temperatures."], "Явной причины по данным поездок не видно.": ["Явної причини за даними поїздок не видно.", "No clear reason in the trip data."], "Даты": ["Дати", "Dates"], "С": ["З", "From"], "По": ["По", "To"], "не дальше полугода назад": ["не далі пів року тому", "no further than six months back"], "по команде": ["за командою", "by command"], "Облако": ["Хмара", "Cloud"], "Адрес серверов BYD": ["Адреса серверів BYD", "BYD server address"], "найден": ["знайдено", "found"], "не найден": ["не знайдено", "not found"], "Соединение с облаком BYD": ["З’єднання з хмарою BYD", "BYD cloud connection"], "Шаг подключения": ["Крок підключення", "Connection step"], "Регистрация": ["Реєстрація", "Registration"], "Код ошибки": ["Код помилки", "Error code"], "SIM в сети": ["SIM у мережі", "SIM online"], "да": ["так", "yes"], "Профиль связи": ["Профіль зв’язку", "Link profile"], "ОблакоДи": ["ОблакоДі", "CloudDi"], "Сессий через сервер": ["Сесій через сервер", "Sessions via server"], "туннель": ["тунель", "tunnel"], "облако BYD на связи": ["хмара BYD на зв’язку", "BYD cloud connected"], "Сигнал при последнем просмотре": ["Сигнал під час останнього перегляду", "Signal when last viewed"], "Облако BYD": ["Хмара BYD", "BYD cloud"], "Токен": ["Токен", "Token"], "не находит адрес серверов": ["не знаходить адресу серверів", "cannot find server address"], "соединения нет": ["з’єднання немає", "no connection"], "Скин": ["Скін", "Skin"], "Версии": ["Версії", "Versions"], "Приложение": ["Застосунок", "App"], "Маршрут на карте": ["Маршрут на карті", "Route on map"], "Маршрут за день на карте": ["Маршрут за день на карті", "Day route on map"], "Движение": ["Рух", "Driving"], "У этой поездки нет времени начала и конца": ["У цієї поїздки немає часу початку й кінця", "This trip has no start and end time"], "Без Bluetooth приложение не открывает «Движение» из скина. Используйте «Классику»": ["Без Bluetooth застосунок не відкриває «Рух» зі скіна. Використовуйте «Класику»", "Without Bluetooth the app does not open “Driving” from a skin. Use “Classic”"], "«Движение» работает по Bluetooth. Сначала получите ключ": ["«Рух» працює через Bluetooth. Спершу отримайте ключ", "“Driving” works over Bluetooth. Get the key first"], "Маршрут на карте — по дням": ["Маршрут на карті — за днями", "Route on map — by day"], "последние 31": ["останні 31", "latest 31"], "Свет салона ЗЛ": ["Світло салону ЗЛ", "Cabin light RL"], "Свет салона ЗП": ["Світло салону ЗП", "Cabin light RR"], "Камера": ["Камера", "Camera"], "Рация": ["Рація", "Radio"], "Карта": ["Карта", "Map"]}; Object.keys(TRN_).forEach(function (k) { if (!TR[k]) TR[k] = TRN_[k]; });

Object.assign(TR, {"Все функции скрыты. Включите их в «Опции → Настройки → Функции управления».": ["Усі функції приховано. Увімкніть їх у «Опції → Налаштування → Функції керування».", "All functions are hidden. Enable them in Options → Settings → Control functions."]});
Object.assign(TR, {"Ступени": ["Ступені", "Levels"], "ступень": ["ступінь", "level"], "из": ["з", "of"], "какие ступени показывать": ["які ступені показувати", "which levels to show"]});
Object.assign(TR, {"Карточки Главной": ["Картки Головної", "Home cards"], "По горизонтали": ["По горизонталі", "Across"], "По вертикали": ["По вертикалі", "Down"], "До 6 карточек: 1–3 по горизонтали, 1–2 по вертикали.": ["До 6 карток: 1–3 по горизонталі, 1–2 по вертикалі.", "Up to 6 cards: 1–3 across, 1–2 down."], "До 18 кнопок: 1–6 по горизонтали, 1–3 по вертикали.": ["До 18 кнопок: 1–6 по горизонталі, 1–3 по вертикалі.", "Up to 18 buttons: 1–6 across, 1–3 down."], "Режимы функций": ["Режими функцій", "Function levels"], "Выберите, сколько ступеней показывать у каждого действия. Скрытые ступени остаются в приложении.": ["Виберіть, скільки ступенів показувати для кожної дії. Приховані ступені залишаються в застосунку.", "Choose how many levels to show for each action. Hidden levels stay in the app."], "У этой машины нет действий со ступенями": ["У цього авто немає дій зі ступенями", "This car has no actions with levels"], "Оставьте хотя бы один режим": ["Залиште хоча б один режим", "Keep at least one level"], "скрыто": ["приховано", "hidden"], "все": ["усі", "all"]});
Object.assign(TR, {"Анимация движения": ["Анімація руху", "Driving animation"], "Функции управления": ["Функції керування", "Control functions"], "Цветовая гамма": ["Кольорова гама", "Color scheme"], "Тёмная основа «Полночь»; акцент меняет свет, кнопки и выбранные элементы.": ["Темна основа «Північ»; акцент змінює світло, кнопки та вибрані елементи.", "Dark Midnight base; the accent changes light, buttons and selected items."], "Выберите функции, которые показывать на вкладке «Управление». Остальные останутся в приложении.": ["Виберіть функції, які показувати на вкладці «Керування». Інші залишаться в застосунку.", "Choose which functions to show on the Controls tab. The rest stay in the app."], "Показать все функции": ["Показати всі функції", "Show all functions"], "Машина на Главной едет по дороге: крутятся колёса, бегут полосы. Выключите, чтобы экономить батарею.": ["Авто на Головній їде дорогою: обертаються колеса, біжать смуги. Вимкніть, щоб економити батарею.", "The car on Home drives along a road: wheels spin, lane markings move. Turn it off to save battery."], "Лазурь": ["Лазур", "Azure"], "Фиалка": ["Фіалка", "Violet"], "Янтарь": ["Бурштин", "Amber"], "Роза": ["Троянда", "Rose"], "Изумруд": ["Смарагд", "Emerald"], "Вкл": ["Увімк.", "On"], "Выкл": ["Вимк.", "Off"]});

D.ready.then(function () { var tp0 = sget('theme'); themePref = tp0 === 'light' || tp0 === 'dark' ? tp0 : ''; var lp0 = sget('lang'); langPref = lp0 === 'ru' || lp0 === 'uk' || lp0 === 'en' ? lp0 : ''; carPage=sget('carPage')===1?1:0; ready = true; observedDevice = currentCar(); observedRole = (D.car || {}).role; draw(); loadTiles(); });
