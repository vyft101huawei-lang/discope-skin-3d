/* DiScope 3D · home.js — окно «Главная». */
// ---------- экран «Главная» ----------

var carPage = 0, carSwipe = null, carSwipeBlock = 0;
function carPagerHtml(first) {
  var car = carSvg(), battery = carSvg('battery');
  var second = first.replace(car, battery);
  second = second.replace(/<div class="legend[^"]*">[\s\S]*?<\/div>/, '<div class="legend battery-note">' + L('Параметры автомобиля · только просмотр') + '</div>');
  // У второй страницы нет управляющих чипов: состояние — только на первой.
  second = second.replace(/<div class="chips">[\s\S]*?<\/div>/, '<div class="chips battery-page-title"><span class="chip">'+L('Батарея и энергия')+'</span></div>');
  var pane = function(html,n){return '<div class="car-pane'+(carPage===n?' is-active':'')+'" aria-hidden="'+(carPage===n?'false':'true')+'">'+html+'</div>';};
  return '<div class="car-pager" role="region" aria-label="'+esc(L('Карточка автомобиля'))+'"><div class="car-pages">'+pane(first,0)+pane(second,1)+'</div><div class="car-page-nav"><button data-carpage="prev" aria-label="'+L('Предыдущая страница')+'">‹</button><button class="car-page-tab'+(carPage===0?' active':'')+'" data-carpage="0" aria-pressed="'+(carPage===0)+'"><i></i>'+L('Автомобиль')+'</button><button class="car-page-tab'+(carPage===1?' active':'')+'" data-carpage="1" aria-pressed="'+(carPage===1)+'"><i></i>'+L('Батарея')+'</button><button data-carpage="next" aria-label="'+L('Следующая страница')+'">›</button></div></div>';
}
// Страницы лежат рядом: 0 — «Автомобиль», 1 — «Батарея». Пока палец ведёт или идёт доводка, carSwipe не пуст и draw() ждёт.
var CAR_GAP = 12, CAR_MS = 320;
function carCalm() { try { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
function carPanes(el) {
  el = el || document.querySelector('.car-pages'); if (!el) return null;
  var p = el.querySelectorAll('.car-pane'); return p.length === 2 ? { el: el, a: p[0], b: p[1], w: el.clientWidth + CAR_GAP } : null;
}
function carPlace(q, x, smooth) {             // x — сдвиг первой страницы, px: 0 — видна она, −w — видна вторая
  q.a.style.transition = q.b.style.transition = smooth ? 'transform ' + CAR_MS + 'ms cubic-bezier(.2,.75,.25,1)' : 'none';
  q.a.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)'; q.b.style.transform = 'translate3d(' + (x + q.w).toFixed(1) + 'px,0,0)';
}
function carMark(n) { Array.prototype.forEach.call(document.querySelectorAll('.car-page-tab'), function (b, i) { b.classList.toggle('active', i === n); }); }
function carCommit(n) { carPage = n === 0 ? 0 : 1; sset('carPage', carPage); draw(); }
function carSettle(q, n) {                    // доводим до страницы n и только потом перерисовываем
  q.el.classList.add('sliding'); void q.el.offsetWidth; carMark(n);
  carPlace(q, n === 0 ? 0 : -q.w, true);
  carSwipe = { anim: true };
  setTimeout(function () { carSwipe = null; carCommit(n); }, CAR_MS + 30);
}
function changeCarPage(n){
  n = n === 0 ? 0 : 1;
  if (carSwipe) return;
  var q = n !== carPage && tab === 'car' && !sheet && !carCalm() ? carPanes() : null;
  if (!q) { carCommit(n); return; }
  q.el.classList.add('sliding'); carPlace(q, carPage === 0 ? 0 : -q.w, false); carSettle(q, n);
}
document.addEventListener('pointerdown',function(e){
  var el=e.target.closest&&e.target.closest('.car-pages');
  if(!el||sheet||carSwipe||e.isPrimary===false||e.button>0||car3dOwns(e))return;
  carSwipe={el:el,id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,horizontal:false,vertical:false,q:null,at:Date.now()};swTrack(carSwipe,e);
});
document.addEventListener('pointermove',function(e){
  if(!carSwipe||carSwipe.anim||e.pointerId!==carSwipe.id)return;
  var dx=e.clientX-carSwipe.x,dy=e.clientY-carSwipe.y;carSwipe.dx=dx;carSwipe.at=Date.now();swTrack(carSwipe,e);
  if(!carSwipe.horizontal&&!carSwipe.vertical&&(Math.abs(dx)>8||Math.abs(dy)>8)){
    if(Math.abs(dx)>Math.abs(dy)*1.1){carSwipe.horizontal=true;carSwipeBlock=Date.now()+700;
      if(!carCalm()){carSwipe.q=carPanes(carSwipe.el);if(carSwipe.q)carSwipe.q.el.classList.add('sliding');}}
    else carSwipe.vertical=true;
  }
  if(carSwipe.horizontal){
    if(e.cancelable)e.preventDefault();
    var q=carSwipe.q;
    if(q){var off=(carPage===0&&dx>0)||(carPage===1&&dx<0)?dx*0.25:dx;      // за край — с сопротивлением
      carPlace(q,(carPage===0?0:-q.w)+Math.max(-q.w,Math.min(q.w,off)),false);}
  }
},{passive:false});
function finishCarSwipe(e){
  if(!carSwipe||carSwipe.anim||e.pointerId!==carSwipe.id)return;
  var q=carSwipe;carSwipe=null;
  if(!q.horizontal){flushDraw();return;}
  carSwipeBlock=Date.now()+600;
  var sd=swDir(q.dx,swVel(q,e)),go=(carPage===0&&sd===1)||(carPage===1&&sd===-1),n=go?(carPage===0?1:0):carPage;
  if(q.q)carSettle(q.q,n);else if(go)carCommit(n);
}
document.addEventListener('pointerup',finishCarSwipe);document.addEventListener('pointercancel',finishCarSwipe);
document.addEventListener('click',function(e){
  var el=e.target.closest&&e.target.closest('[data-carpage]');
  if(el){e.preventDefault();e.stopImmediatePropagation();var v=el.dataset.carpage;changeCarPage(v==='0'?0:v==='1'?1:carPage===0?1:0);return;}
  if(Date.now()<carSwipeBlock&&e.target.closest&&e.target.closest('.car-pages')){e.preventDefault();e.stopImmediatePropagation();}
},true);

function screenCar() {
  var c=D.car||{},h=offlineBox()+capNotice()+carWarningHtml();
  if (!cache.tiles) loadTiles();
  var range = has(c.range_calc_km) ? c.range_calc_km : c.range_km;
  var lim = isNum(c.charge_limit_pct) && c.charge_limit_pct > 0 && c.charge_limit_pct <= 100 ? c.charge_limit_pct : null;   // −5 или 140 — не показывать
  var socValue = isNum(c.soc_fine) ? c.soc_fine : c.soc, soc = isNum(socValue) ? Math.max(0, Math.min(100, socValue)) : 0;

  var carStart = h.length, remainEnergy = toNum(c.remain_kwh);
  if (remainEnergy !== null && remainEnergy < 0) remainEnergy = null;
  var remainText = remainEnergy === null ? '—' : num(remainEnergy, 1, true);
  h += '<section class="card' + (carOnline() === false ? ' pale' : '') + '"><div class="energy energy-three">' +
    '<b>' + (isNum(socValue) ? num(socValue, isNum(c.soc_fine) ? 1 : 0) + '<span>%</span>' : '—') + '</b>' +
    '<i aria-hidden="true">--</i><b>' + esc(remainText) + '<span> ' + L('кВт·ч') + '</span></b>' +
    '<i aria-hidden="true">--</i><b>' + (isNum(range) ? num(range, 0) + '<span> ' + L('км') + '</span>' : '—') + '</b></div>' +
    '<div class="bar' + (c.charging ? ' run' : '') + '"><i style="width:' + soc + '%"></i>' + (lim ? '<u style="left:' + lim + '%"></u>' : '') + '</div>' +
    '<div class="meta tiny"><span>' + L('Обновлено') + ' ' + (when(c.last_seen) ? esc(when(c.last_seen)) : '—') + '</span><span>' + L('Салон') + ' ' + dash(c.cabin_temp, '°C', 0) + ' · ' + L('Улица') + ' ' + dash(c.outside_temp, '°C', 0) + '</span></div>';
  if (c.hybrid === true) h += '<div class="tiny" style="margin-top:4px">' + L('Бензин') + ': ' + dash(c.fuel_l, L('л')) + ' · ' + dash(c.fuel_pct, '%') + ' · ' + dash(c.fuel_range_calc_km, L('км'), 0) + '</div>';

  // чипы: замок — кнопка (команда из каталога машины)
  var chips = '', lt = lockTile(), lkd = lockedNow();
  if (lt) {
    var lk = keyOf(lt), locked = lkd === true;
    chips += '<button class="chip ' + (lkd === null ? '' : lkd === false ? 'warn' : 'ok') + (canUse(lt) ? '' : ' off') + (busy[lk] ? ' busy' : '') + '" data-tile="' + tiles().indexOf(lt) + '" data-direct="1" aria-label="' + esc((!bare(lt.title) ? lt.title : L('Замки')) + ': ' + verb(lt)) + '"' + (canUse(lt) ? '' : ' aria-disabled="true"') + '>' +
      (busy[lk] ? '<i class="sp"></i>' : I(lkd === null ? 'info' : locked ? 'lock' : 'unlock', 18)) + (btOn() ? BT_SVG : '') + '</button>';
  } else if (lkd !== null) chips += '<span class="chip ' + (lkd ? 'ok' : 'warn') + '" aria-label="' + esc(L(lkd ? 'Заперт' : 'Отперт')) + '">' + I(lkd ? 'lock' : 'unlock', 16) + (btOn() ? BT_SVG : '') + '</span>';
  if (c.charging) chips += '<span class="chip ok"><i></i>' + L('Заряжается') + (toNum(c.charging_kw) !== null ? ' · ' + num(c.charging_kw) + ' ' + L('кВт') : '') + '</span>';
  else if (c.plugged) chips += '<span class="chip">' + L('Кабель подключён') + '</span>';
  if (c.ac_on === true) chips += '<span class="chip cool"><i></i>' + L('Климат включён') + '</span>';
  if (c.doors && SIDES.some(function (s) { return c.doors[s] === true; })) chips += '<span class="chip warn" aria-label="' + esc(L('Двери открыты')) + '">' + I('door', 16) + '</span>';
  if (c.trunk_open === true) chips += '<button class="chip warn" data-zone="trunk" aria-label="' + esc(L('Багажник открыт')) + '">' + I('trunk', 18) + '</button>';
  if (c.hood_open === true) chips += '<button class="chip warn" data-zone="hood" aria-label="' + esc(L('Капот открыт')) + '">' + I('hood', 18) + '</button>';
  if (c.windows && SIDES.some(function (s) { return c.windows[s] > 0; })) chips += '<button class="chip cool" data-zone="win" aria-label="' + esc(L('Окна открыты')) + '">' + I('win', 18) + '</button>';
  if (c.sunroof_open === true) chips += '<span class="chip cool" aria-label="' + esc(L('Люк открыт')) + '">' + I('sun', 16) + '</span>';
  if (lim) chips += '<span class="chip">' + L('Лимит') + ' ' + num(lim, 0) + '%</span>';
  if (chips) h += '<div class="chips">' + chips + '</div>';

  h += carSvg() +
    (car3dHint('home') || '<div class="legend"><span><i style="background:var(--wm)"></i>' + cap(L('открыто')) + ' · ' + L('обогрев') + '</span><span><i style="background:var(--cl)"></i>' + L('Окно') + ' · ' + L('вентиляция') + '</span></div>') + versHtml() + '</section>';

  h = h.slice(0, carStart) + carPagerHtml(h.slice(carStart));

  // подготовка — свои сценарии
  h += '<div class="sec"><span>' + L('Подготовка') + '</span><button data-prepedit="1">' + L('Выбрать карточки') + '</button></div><div class="start" style="grid-template-columns:repeat(' + prepCols + ',minmax(0,1fr))">' + prepList().map(sbxHtml).join('') + '</div>';

  // быстрые действия
  h += '<div class="sec"><span>' + L('Быстрые действия') + '</span>' + (tiles().length ? '<button data-quickedit="1">' + I('sliders', 16) + L('Настроить') + '</button>' : '') + '</div>';
  if (!cache.tiles) h += '<p class="hint">' + L('Загрузка…') + '</p>';
  else {
    var q = quickList();
    h += q.length ? '<div class="q" style="grid-template-columns:repeat(' + quickCols + ',minmax(0,1fr))">' + q.map(tileHtml).join('') + '</div>' : '<p class="hint">' + L('Кнопок нет') + '</p>';
  }

  // где стоит
  h += '<div class="sec"><span>' + L('Где стоит') + '</span></div><section class="card" style="padding:2px 12px"><button class="row" data-tab="map">' + I('pin', 22) +
    '<span class="k">' + (has(c.address) ? esc(c.address) : isNum(c.lat) && isNum(c.lon) ? c.lat.toFixed(5) + ', ' + c.lon.toFixed(5) : '—') + '</span><span class="go">' + I('chev', 20) + '</span></button></section>';
  h += '<div class="credit" lang="en"><i></i><span>Design by <b>OldRiddle</b></span><i></i></div><p class="c3-credit">' + L('модель машины') + ': ' + esc(C3_CAR.credit) + '</p>';
  return h;
}
function quickList() {
  return quickSelection().slice(0, quickMax());
}
function quickSelection() { return quick === null ? tiles().slice(0, quickMax()) : quick.map(tileBy).filter(Boolean); }


