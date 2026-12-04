/* DiScope 3D · controls.js — окно «Управление»: Климат · Кузов · Окна и люк · Свет. */
var BT_SVG = '<svg class="bt" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Bluetooth"><path d="M7 7l10 10-5 5V2l5 5L7 17"/></svg>';
function btOn() { var c = D.car || {}; return c.key_near === true && c.has_key !== false; }
function btTile(t) { return btOn() && t.needs === 'key' && !kind(t).acMain; }
// «Управление»: разделы Климат · Кузов · Окна и люк · Свет листаются свайпом, как страницы на главной.
// Пока палец ведёт или идёт доводка, ctlSwipe не пуст и draw() ждёт.
var CTL_SWIPE = ['clim', 'body', 'win', 'light'], ctlSwipe = null, ctlSwipeBlock = 0, CTL_MS = 300, SW_GAP = 12, SW_TH = 40;
function swTrack(q, e) {
  var t = e.timeStamp || Date.now();
  if (q.lt === undefined) { q.sx = q.lx = e.clientX; q.st = q.lt = t; return; }
  if (t - q.st > 60) { q.sx = q.lx; q.st = q.lt; }
  q.lx = e.clientX; q.lt = t;
}
function swVel(q, e) { var t = e.timeStamp || Date.now(); return q.st === undefined || t - q.st < 8 ? 0 : (e.clientX - q.sx) / (t - q.st); }
function swDir(dx, v) { return dx <= -SW_TH || (dx <= -16 && v < -0.35) ? 1 : dx >= SW_TH || (dx >= 16 && v > 0.35) ? -1 : 0; }
function ctlMove(el, x, smooth) {
  el.style.transition = smooth ? 'transform ' + CTL_MS + 'ms cubic-bezier(.2,.75,.25,1)' : 'none';
  el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
}
function ctlGhostDrop() { var g = document.querySelector('.ctl-ghost'); if (g && g.parentNode) g.parentNode.removeChild(g); }
function ctlGhost(q, dir) {
  if (q.gdir === dir) return q.ghost;
  ctlGhostDrop(); q.ghost = null; q.gdir = dir;
  var n = q.i + dir; if (n < 0 || n >= CTL_SWIPE.length || carCalm()) return null;
  var keep = ctl, html = ''; try { ctl = CTL_SWIPE[n]; html = screenControls(); } catch (e) { html = ''; } ctl = keep;
  var tmp = document.createElement('div'); tmp.innerHTML = html; var src = tmp.querySelector('.ctl-swipe'); if (!src) return null;
  var g = document.createElement('div'); g.className = 'ctl-ghost'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = src.innerHTML;
  g.style.top = q.el.offsetTop + 'px'; g.style.left = q.el.offsetLeft + 'px'; g.style.width = q.el.offsetWidth + 'px'; g.style.height = Math.max(q.el.offsetHeight, 240) + 'px';
  q.el.parentNode.appendChild(g); q.ghost = g; car3dGhosts(); q.w = q.el.offsetWidth + SW_GAP;
  return g;
}
function ctlGo(n, dir) {
  ctl = CTL_SWIPE[n]; sset('ctl', ctl); ctlGhostDrop(); ctlSwipe = null; $('screen').scrollTop = 0; draw();
  var el = document.querySelector('.ctl-swipe'); if (!el || carCalm()) return;
  el.style.transition = 'none'; el.style.transform = 'translate3d(' + (dir * 28) + 'px,0,0)'; el.style.opacity = '0'; void el.offsetWidth;
  el.style.transition = 'transform 240ms cubic-bezier(.2,.75,.25,1), opacity 240ms ease'; el.style.transform = 'translate3d(0,0,0)'; el.style.opacity = '1';
  setTimeout(function () { if (el.isConnected) { el.style.transition = el.style.transform = el.style.opacity = ''; } }, 290);
}
document.addEventListener('pointerdown', function (e) {
  var el = e.target.closest && e.target.closest('.ctl-swipe');
  if (!el || sheet || ctlSwipe || carSwipe || tab !== 'controls' || e.isPrimary === false || e.button > 0 || car3dOwns(e)) return;
  ctlSwipe = { el: el, id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, horizontal: false, vertical: false, i: CTL_SWIPE.indexOf(ctl), at: Date.now() };
  swTrack(ctlSwipe, e);
});
document.addEventListener('pointermove', function (e) {
  var q = ctlSwipe; if (!q || q.anim || e.pointerId !== q.id) return;
  var dx = e.clientX - q.x, dy = e.clientY - q.y; q.dx = dx; q.at = Date.now(); swTrack(q, e);
  if (!q.horizontal && !q.vertical && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
    if (Math.abs(dx) > Math.abs(dy) * 1.1) { q.horizontal = true; ctlSwipeBlock = Date.now() + 700; } else q.vertical = true;
  }
  if (q.vertical) { ctlSwipe = null; flushDraw(); return; }
  if (q.horizontal) {
    if (e.cancelable) e.preventDefault();
    if (carCalm()) return;
    var edge = (q.i <= 0 && dx > 0) || (q.i >= CTL_SWIPE.length - 1 && dx < 0);
    if (edge) { ctlMove(q.el, dx * 0.25, false); return; }
    var g = ctlGhost(q, dx < 0 ? 1 : -1);
    ctlMove(q.el, dx, false); if (g) ctlMove(g, dx + q.gdir * q.w, false);
  }
}, { passive: false });
function finishCtlSwipe(e) {
  var q = ctlSwipe; if (!q || q.anim || e.pointerId !== q.id) return;
  if (!q.horizontal) { ctlSwipe = null; flushDraw(); return; }
  ctlSwipeBlock = Date.now() + 500;
  var dir = swDir(q.dx, swVel(q, e)), n = q.i + dir;
  if (q.i < 0 || n < 0 || n >= CTL_SWIPE.length) dir = 0;
  var commit = function () { ctlGhostDrop(); ctlSwipe = null; if (dir) { ctl = CTL_SWIPE[n]; sset('ctl', ctl); } draw(); };
  if (carCalm()) { commit(); return; }
  q.anim = true; q.at = Date.now();
  var g = dir ? ctlGhost(q, dir) : q.ghost, w = q.w || q.el.offsetWidth + SW_GAP;
  if (g && dir) { ctlMove(g, q.dx + dir * w, false); void g.offsetWidth; }
  ctlMove(q.el, dir ? -dir * w : 0, true); if (g) ctlMove(g, dir ? 0 : q.gdir * w, true);
  setTimeout(function () { if (ctlSwipe === q) commit(); }, CTL_MS + 30);
}
document.addEventListener('pointerup', finishCtlSwipe); document.addEventListener('pointercancel', finishCtlSwipe);
// после свайпа палец отпускается над плиткой — это не нажатие
document.addEventListener('click', function (e) { if (Date.now() < ctlSwipeBlock && e.target.closest && e.target.closest('.ctl-swipe')) { e.stopPropagation(); e.preventDefault(); } }, true);

// сиденья: группа на каждое место, в ряду «Подогрев · Вентиляция · Массаж»; уровень и режим массажа — в одной карточке
var SEAT_NAMES = ['Водитель', 'Пассажир', 'Сзади слева', 'Сзади справа'];
function isMassage(t) { return /massag/.test((String(t.node || '') + ' ' + String(t.cmd || '')).toLowerCase()); }
function massageTiles(pos) {
  return tiles().filter(function (t) { var k = kind(t); return k.seat && k.pos === pos && isMassage(t); }).sort(function (a, b) { return seatOrder(a) - seatOrder(b); });
}
function seatTileHtml(t) {
  var k = kind(t), i = tiles().indexOf(t), ok = canUse(t), b = busy[keyOf(t)], on = isOn(t), name = k.pos === null ? nameOf(t) : k.heat ? L('Подогрев') : k.vent ? L('Вентиляция') : nameOf(t);
  return '<button class="t ' + k.tone + (on ? ' on' : '') + (ok ? '' : ' off') + (b ? ' busy' : '') + '" data-tile="' + i + '"' + (ok ? '' : ' aria-disabled="true"') + '>' +
    '<span class="ti">' + (b ? '<i class="sp"></i>' : I(iconOf(t), 22)) + (on ? '<u></u>' : '') + '</span>' +
    '<b>' + esc(name) + '</b><small>' + esc(b ? L('Отправляем…') : ok ? stateWord(t) : L('недоступно')) + '</small></button>';
}
function massageCardHtml(pos, list) {
  var ok = list.some(canUse), on = list.some(isOn), b = list.some(function (t) { return busy[keyOf(t)]; }), k = kind(list[0]);
  return '<button class="t ' + k.tone + (on ? ' on' : '') + (ok ? '' : ' off') + (b ? ' busy' : '') + '" data-massage="' + pos + '">' +
    '<span class="ti">' + (b ? '<i class="sp"></i>' : I(iconOf(list[0]), 22)) + (on ? '<u></u>' : '') + '</span>' +
    '<b>' + L('Массаж') + '</b><small>' + esc(b ? L('Отправляем…') : ok ? L(on ? 'включено' : 'выключено') : L('недоступно')) + '</small></button>';
}
function seatGroupsHtml(seats) {
  var h = '';
  [0, 1, 2, 3, null].forEach(function (pos) {
    var mine = seats.filter(function (t) { return kind(t).pos === pos; }); if (!mine.length) return;
    var mass = pos === null ? [] : mine.filter(isMassage), cells = mine.filter(function (t) { return mass.indexOf(t) < 0; }).map(seatTileHtml);
    if (mass.length) cells.push(massageCardHtml(pos, mass));
    h += '<div class="seat-h">' + L(pos === null ? 'Прочее' : SEAT_NAMES[pos]) + '</div><div class="q seat-q">' + cells.join('') + '</div>';
  });
  return h;
}
function massageSheetHtml(pos) {
  var list = massageTiles(pos);
  if (!list.length) return '<h3>—</h3>';
  var h = '<h3>' + L('Массаж') + ' · ' + L(SEAT_NAMES[pos] || '') + '</h3>' + offlineBox(true).replace('class="offline"', 'class="offline" style="margin:10px 0 0"');
  list.forEach(function (t) {
    var c = (String(t.node || '') + ' ' + String(t.cmd || '')).toLowerCase(), cap = /massage_?level/.test(c) ? 'Уровень' : /massage_?mode/.test(c) ? 'Режим' : '';
    var i = tiles().indexOf(t), ok = canUse(t), b = busy[keyOf(t)], lv = levelsOf(t.cmd);
    h += '<div class="lab">' + (cap ? L(cap) : esc(nameOf(t))) + '</div>' +
      '<button class="act' + (isOn(t) ? ' on' : '') + (ok ? '' : ' off') + (b ? ' busy' : '') + '" data-tile="' + i + '" data-direct="1"' + (ok ? '' : ' aria-disabled="true"') + '>' +
      (b ? '<i class="sp"></i>' : I(iconOf(t), 22)) + '<span class="n"><b>' + L(cap || 'Массаж') + '</b><small>' + esc(ok ? stateWord(t) : disabledReason(t)) + '</small></span><em>' + verb(t) + '</em></button>';
    if (lv) h += '<div class="lvl' + (ok ? '' : ' off') + '" aria-label="' + L(cap || 'Уровень') + '">' + lv.map(function (x, j) {
      return '<button data-tile="' + i + '" data-level="' + j + '"' + (ok ? '' : ' aria-disabled="true"') + '>' + esc(x.n) + '</button>';
    }).join('') + '</div>';
  });
  return h;
}
function seatOrder(t) {
  var k = kind(t), c = (String(t.node || '') + ' ' + String(t.cmd || '')).toLowerCase();
  var f = k.heat ? 0 : k.vent ? 1 : /massage_?level/.test(c) ? 2 : /massage_?mode/.test(c) ? 3 : /massag/.test(c) ? 4 : 5;
  return f * 10 + (k.pos === null ? 9 : k.pos);
}


var TEMP_CMDS = [['ac_temp_main_set', 'Водитель'], ['ac_temp_deputy_set', 'Пассажир']];
function tempSpec(cmd) {
  var c=capMeta(cmd);if(!c)return null;
  var r = c.range, a = null, b = null, st = null;
  if (Array.isArray(r)) { a = toNum(r[0]); b = toNum(r[1]); }
  else if (r && typeof r === 'object') { a = toNum(r.min); b = toNum(r.max); st = toNum(r.step); }
  if (a === null || b === null || !(b > a)) return { c: c, ok: false };
  if(!(st>0))st=toNum(c.step);if(!(st>0))st=1;
  return { c: c, ok: true, min: a, max: b, step: st };
}
function tempSnap(sp, v) {                    // к шагу и в границы диапазона машины
  v = sp.min + Math.round((v - sp.min) / sp.step) * sp.step;
  return Math.max(sp.min, Math.min(sp.max, Math.round(v * 100) / 100));
}
function tempStart(sp) { var cur = toNum((D.car || {}).ac_set_temp); return tempSnap(sp, cur !== null ? cur : (sp.min + sp.max) / 2); }   // то, что выставлено в машине у водителя
function tempText(sp, v) { var dg = sp.step % 1 ? 1 : 0; return num(v, dg, dg > 0) + ' °C'; }
function tempValue(cmd, sp) { return isNum(tsel[cmd]) ? tempSnap(sp, tsel[cmd]) : tempStart(sp); }
function tempHtml() {
  var c = D.car || {}, h = '';
  TEMP_CMDS.forEach(function (q) {
    var sp = tempSpec(q[0]); if (!sp) return;
    if (!sp.ok) return;
    var v = tempValue(q[0], sp), ok = canUse(sp.c), b = busy['cmd:' + q[0]], dg = sp.step % 1 ? 1 : 0, txt = tempText(sp, v);
    var stepBtn = function (dir, sign, edge) { return '<button data-tstep="' + q[0] + '" data-dir="' + dir + '" aria-label="' + sign + num(sp.step, dg) + ' °C"' + (edge ? ' aria-disabled="true"' : '') + '>' + sign + '</button>'; };
    h += '<div class="tset' + (ok ? '' : ' off') + '"><div class="tset-h"><b>' + L('Температура') + ' · ' + L(q[1]) + '</b><span>' + (q[0] === 'ac_temp_main_set' ? L('в машине') + ' ' + dash(c.ac_set_temp, '°C', 1) : '') + '</span></div>' +
      '<div class="stp">' + stepBtn(-1, '−', v <= sp.min) + '<b>' + txt + '</b>' + stepBtn(1, '+', v >= sp.max) + '</div>' +
      '<button class="btn p" data-tset="' + q[0] + '"' + (ok && !b ? '' : ' aria-disabled="true"') + '>' + (b ? '<i class="sp"></i>' + L('Отправляем…') : L('Задать') + ' ' + txt) + '</button>' +
      '<p class="tiny">' + (ok ? L('Диапазон') + ': ' + num(sp.min, dg) + '–' + num(sp.max, dg) + ' °C' : esc(disabledReason(sp.c))) + '</p></div>';
  });
  return h;
}
// температура в сценарии: хранится в сценарии (sc.temp), уходит в машину вместе с климатом

function refreshTiles(){return capFetch(false);}
function setTempHtml(){var c=D.car||{};return '<div class="extra-inline">'+I('clim',18)+'<span>'+L('Задано')+': '+dash(c.ac_set_temp,'°C',1)+'</span><span>'+L('Салон')+': '+dash(c.cabin_temp,'°C',1)+'</span></div>';}

function aromaSummary(){var c=D.car||{},a=[1,2,3].map(function(i){var n=toNum(c['perfume_'+i+'_pct']);return n!==null&&n>=0&&n<=100?num(n,0)+'%':null;}).filter(Boolean);return a.length?a.join(' / '):L('Управление');}
function aromaHtml(withActions){if(!capHasAroma())return '<p class="tiny">'+L('Приложение не передало эту функцию')+'</p>';var c=D.car||{},h='<div class="aroma-grid">';[1,2,3].forEach(function(i){var n=toNum(c['perfume_'+i+'_pct']);if(n===null||n<0||n>100)return;h+='<div><small>'+L('Картридж')+' '+i+'</small><b>'+num(n,0)+'%</b><div class="aroma-bar"><i style="width:'+n+'%"></i></div></div>';});h+='</div>';if(withActions)h+=tiles().filter(function(t){return /fragrance|perfume|aroma|аромат/i.test(String(t.node||'')+' '+String(t.cmd||'')+' '+String(t.title||''));}).map(actHtml).join('');return h;}

// ---------- выбранные функции: что показывать на вкладке «Управление»
function ctlHidden(){var a=sget('ctlhide');return Array.isArray(a)?a.map(String):[];}
function ctlKey(t){return String((t&&t.node)||(t&&t.cmd)||'');}
function ctlList(){return tiles().filter(function(t){return ctlHidden().indexOf(ctlKey(t))<0;});}
function ctlVisibleCount(){return ctlList().length;}
function ctlToggle(k){var a=ctlHidden(),i=a.indexOf(String(k));if(i<0)a.push(String(k));else a.splice(i,1);sset('ctlhide',a);draw();}
function ctlReset(){sset('ctlhide',[]);draw();}

// ---------- экран «Управление»: Климат · Кузов · Окна и люк · Свет ----------
function cat(t) {
  var k = kind(t), hay = (String(t.node || '') + ' ' + String(t.cmd || '') + ' ' + String(t.title || '')).toLowerCase();
  if (k.drive) return 'drive';
  if (k.window || k.winlock || k.sunroof || /shade|spoiler|шторк|спойлер|проветр|провітр/.test(hay)) return 'win';
  if (k.lamp || k.find) return 'light';
  if (k.ac || k.heat || k.vent || k.seat || k.steer || k.fg || k.rg || /recirc|defrost|defog|purif|aroma|fragrance|air|рецирк|обдув|аромат|очист/.test(hay)) return 'clim';
  if (k.lock || k.child || k.trunk || k.hood || k.door || k.cport || k.fcap || k.mirror) return 'body';
  return 'other';
}
function catalogCommands() {
  return Object.keys(capRegistry().commands).filter(function(cmd){return cmd!=='automation_run';}).map(function(cmd){return capRegistry().commands[cmd];});
}
function commandHtml(c, i) {
  var ok = canUse(c), b = busy['cmd:' + c.cmd], lv = levelsOf(c.cmd);
  var tl = tiles().filter(function (t) { return t.cmd === c.cmd; })[0];      // без title — подпись плитки, а не служебный id
  var nn0 = nodeName(c) || codeName(c) || (tl ? nameOf(tl) : ''), ct0 = has(c.title) ? String(c.title).trim() : '';
  var name = !ct0 ? (nn0 || c.cmd) : !bare(ct0) ? ct0 : nn0 ? nn0 + ' · ' + ct0 : ct0 + ' · ' + c.cmd, node = has(c.node_title) && !bare(ct0) ? String(c.node_title) : '', detail = capability(c);
  if (node.trim() === String(name).trim()) node = '';
  return '<button class="act' + (ok ? '' : ' off') + '" data-command="' + i + '"' + (ok ? '' : ' aria-disabled="true"') + '>' +
    (b ? '<i class="sp"></i>' : I(kind(c).icon, 22)) + '<span class="n"><b>' + esc(name) + '</b><small>' +
    (ok ? [esc(node), detail] : [esc(node), esc(disabledReason(c) === L('сейчас нельзя') ? L('Недоступно') : L('Недоступно') + ': ' + disabledReason(c))]).filter(Boolean).join(' · ') + '</small></span></button>' +
    (lv ? '<div class="lvl' + (ok ? '' : ' off') + '" aria-label="' + esc(L('Уровень')) + '">' + lv.map(function (x, j) {
      return '<button data-command="' + i + '" data-level="' + j + '"' + (ok ? '' : ' aria-disabled="true"') + '>' + esc(x.n) + '</button>';
    }).join('') + '</div>' : '');
}
function keylessState(c) {
  return c.has_key === false ? L('Нет ключа') : c.has_key === true && c.key_near === true ? L('Ключ рядом') :
    c.has_key === true && c.key_near === false ? L('Ключ не на связи') : '—';
}
function driveHtml() {
  var c=capMeta(DRIVE_CMD),lv=c?levelsOf(DRIVE_CMD):null; if (!c || !lv) return '';
  var ok = canUse(c), idx = catalogCommands().indexOf(c), b = busy['cmd:' + DRIVE_CMD];
  return '<div class="sec"><span>' + L('Режим езды') + '</span></div><section class="card"><div class="lvl drive-lvl' + (ok ? '' : ' off') + '" style="margin:0" aria-label="' + L('Режим езды') + '">' +
    lv.map(function (x, j) { return '<button data-command="' + idx + '" data-level="' + j + '"' + (ok ? '' : ' aria-disabled="true"') + '>' + esc(x.n) + '</button>'; }).join('') + '</div>' +
    '<p class="tiny" style="margin:8px 0 0">' + esc(b ? L('Отправляем…') : ok ? L('Какой режим включён сейчас, машина не сообщает') : disabledReason(c)) + '</p></section>';
}

function paintHtml(){                                          // палитра цвета кузова: только экран, на машину не влияет
  if(C3.failed||typeof S3_CAR==='undefined'||typeof S3_CAR.paint==='undefined')return '';
  var pal=Array.isArray(S3_CAR.palette)&&S3_CAR.palette.length?S3_CAR.palette:[S3_CAR.paint];
  if(pal.indexOf(S3_CAR.paint)<0)pal=[S3_CAR.paint].concat(pal);
  var cur=paintColor();
  var row=pal.map(function(x){var css='#'+('00000'+x.toString(16)).slice(-6);
    return '<button data-paint="'+x+'" class="psw'+(cur===x?' on':'')+'" style="background:'+css+'" aria-label="'+css+'"></button>';}).join('');
  return '<div class="sec"><span>'+L('Цвет кузова')+'</span></div><section class="card"><div class="prow">'+row+'</div><p class="tiny" style="margin:8px 0 0">'+L('Цвет меняется только на схеме: краску настоящей машины он не перекрашивает')+'</p></section>';
}

function screenControls(){if(!Array.isArray(cache.tiles)){loadTiles();return capNotice();}var c=D.car||{},by={};ctlList().forEach(function(t){var g=cat(t);if(g==='drive')g='body';(by[g]=by[g]||[]).push(t);});
  var ids=capCategoryIds().filter(function(id){return (by[id]||[]).length>0;}),primary=[['clim','Климат','clim'],['body','Кузов','door'],['win','Окна и люк','win'],['light','Свет','light']].filter(function(x){return ids.indexOf(x[0])>=0;});CTL_SWIPE=primary.map(function(x){return x[0];});var extra=[];
  if(ctlList().some(function(t){return t.needs==='key';}))extra.push(['keyless','Кейлес','key']);if(catalogCommands().length)extra.push(['catalog','Все команды','sliders']);if(ids.indexOf('other')>=0)extra.push(['other','Прочее','sliders']);
  var all=primary.concat(extra);if(!all.some(function(x){return x[0]===ctl;}))ctl=all.length?all[0][0]:'';
  var btn=function(x){return '<button data-ctl="'+x[0]+'" class="'+(ctl===x[0]?'on':'')+'">'+I(x[2],20)+'<span>'+L(x[1])+'</span></button>';};
  var h=offlineBox(true)+capNotice()+(primary.length?'<div class="cseg">'+primary.map(btn).join('')+'</div>':''),more=extra.length?'<div class="sec"><span>'+L('Дополнительно')+'</span></div><div class="cseg">'+extra.map(btn).join('')+'</div>':'';
  if(!all.length)return h+(tiles().length?'<p class="hint">'+L('Все функции скрыты. Включите их в «Опции → Настройки → Функции управления».')+'</p>':cache.capStatus==='ready'?'<p class="hint">'+L('Приложение не передало команды для этой машины')+'</p>':'');var list=by[ctl]||[],grid=function(a){return '<div class="q">'+a.map(tileHtml).join('')+'</div>';};
  if(ctl==='catalog')return h+'<div class="sec"><span>'+L('Все команды')+'</span></div><section class="card">'+catalogCommands().map(commandHtml).join('')+'</section><button class="btn" data-cap-report="1">'+L('Возможности машины')+'</button>'+more;
  if(ctl==='keyless')return h+'<section class="card"><h3>'+L('Кейлес')+'</h3><p class="hint">'+esc(keylessState(c))+'</p>'+grid(ctlList().filter(function(t){return t.needs==='key';}))+'</section>'+more;
  var at=h.length;if(ctl!=='other')h+='<section class="card" style="padding-top:4px;padding-bottom:4px">'+carSvg(ctl)+car3dHint(ctl)+'</section>';
  if(ctl==='body')h+=paintHtml();
  if(ctl==='clim'){if(isNum(c.ac_set_temp)||isNum(c.cabin_temp))h+=setTempHtml();if(['ac_temp_main_set','ac_temp_deputy_set'].some(function(cmd){var sp=tempSpec(cmd);return sp&&sp.ok;}))h+='<button class="row" data-zone="climate">'+I('clim',20)+'<span class="k">'+L('Задать температуру')+'</span>'+I('chev',16)+'</button>';
    if(capHasAroma())h+='<button class="row aroma-link" data-details="aroma">'+I('sliders',20)+'<span class="k">'+L('Аромат')+'</span><span class="v">'+esc(aromaSummary())+'</span>'+I('chev',16)+'</button>';
    var seats=list.filter(function(t){return kind(t).seat;}).sort(function(a,b){return seatOrder(a)-seatOrder(b);}),rest=list.filter(function(t){return !kind(t).seat;});if(seats.length)h+='<div class="sec"><span>'+L('Сиденья')+'</span></div>'+seatGroupsHtml(seats);if(rest.length)h+='<div class="sec"><span>'+L('Режимы климата и обогревы')+'</span></div>'+grid(rest);
  }else{var ordinary=list.filter(function(t){return !kind(t).drive;});if(ordinary.length)h+=grid(ordinary);if(ctl==='body')h+=driveHtml();}if(CTL_SWIPE.indexOf(ctl)>=0)h=h.slice(0,at)+'<div class="ctl-swipe">'+h.slice(at)+'</div>';return h+more;}
