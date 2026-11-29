/* DiScope 3D · info.js — сведения о машине и диагностика. */
function batteryDiagText(car) {
  var c=car&&typeof car==='object'?car:{},out=['DiScope skin '+SKIN_V+' · диагностика состояния','Полный список имён полей (без значений):',Object.keys(c).sort().join(', ')||'(пусто)','','Параметры батареи/энергии и версия авто:'];
  var fields=['soc','soc_fine','remain_pct','remain_kwh','capacity_kwh','capacity_calc_kwh','capacity_remain_kwh','soh','range_calc_km','range_km','avg_kwh_per100','batt_v','batt_a','batt_temp_min','batt_temp_max','cell_v_min','cell_v_max','cell_delta_mv','aux_v','power_kw','avail_power_kw','charging','charging_kw','charge_limit_pct','v'];
  fields.forEach(function(k){if(!Object.prototype.hasOwnProperty.call(c,k))return;var v=c[k],text;
    if(v==null)text=String(v);else if(typeof v==='number')text=isFinite(v)?String(v):'[некорректное число]';else if(typeof v==='boolean')text=String(v);
    else if(typeof v==='string'&&k==='v'&&/^[vV]?[0-9][0-9a-zA-Z._+\- ]{0,60}$/.test(v))text=v;
    else if(typeof v==='string'&&/^\s*-?\d+(?:[.,]\d+)?\s*$/.test(v)&&v.length<=24)text=v+' [строка]';else text='[значение скрыто; тип '+typeof v+']';
    out.push(k+' = '+text);
  });return out.join('\n');
}

function diagText() {
  var cm = cache.cmds || {}, row = function (a) { return a.map(function (v) { return v == null ? '-' : typeof v === 'object' ? JSON.stringify(v) : String(v); }).join(' | '); };
  var out = ['skin ' + SKIN_V + ' · tiles ' + tiles().length + ' · commands ' + Object.keys(cm).length, 'TILES: node | cmd | title | state | enabled | needs | reason'];
  tiles().forEach(function (t) { out.push(row([t.node, t.cmd, t.title, t.state, t.enabled, t.needs, t.reason])); });
  out.push('COMMANDS: node | cmd | title | node_title | enabled | needs | reason | levels | range');
  Object.keys(cm).forEach(function (c) { var x = cm[c]; out.push(row([x.node, x.cmd, x.title, x.node_title, x.enabled, x.needs, x.reason || x.reason_code, x.levels, x.range])); });
  return out.join('\n');
}
// ключ плитки: node; если node у машины повторяется — node + cmd (у парной плитки — cmd без «on/off/open/close…», он меняется при нажатии)

function carWarningHtml(){var c=D.car||{};if(c.safe_mode!==true&&c.app_crashloop!==true)return '';return '<button class="extra-alert" data-details="health">'+I('warn',20)+'<span>'+L(c.safe_mode===true?'Безопасный режим DiScope':'Сбой автомобильной программы')+'</span>'+I('chev',16)+'</button>';}
function connectionHtml(){var c=D.car||{};return row('Состояние',switchVal(c.online,'на связи','нет связи'))+row('Сеть',scalarVal(c.net_name))+row('Тип сети',scalarVal(c.net_type))+row('Канал',scalarVal(c.net))+row('Сигнал · исходное значение',scalarVal(c.sig))+row('Возраст данных',esc(ageVal(c.data_age_s)))+row('Возраст связи',esc(ageVal(c.seen_age_s)))+row('Последний раз',has(c.last_seen)?esc(when(c.last_seen)):'—')+'<button class="btn" data-sub="cars">'+L('Мои машины')+'</button>';}
function positionHtml(){var c=D.car||{};return row('Возраст геопозиции',esc(ageVal(c.pos_age_s)))+row('Источник геопозиции',scalarVal(c.pos_src))+row('Состояние геопозиции',scalarVal(c.pos_state))+row('Доверие к геопозиции',scalarVal(c.pos_trusted))+row('Точность',dash(c.pos_acc_m,L('м'),0));}
function healthHtml(){var c=D.car||{};return row('Безопасный режим',scalarVal(c.safe_mode))+row('Причина ограничения',scalarVal(c.safe_reason))+row('Циклические сбои',scalarVal(c.app_crashloop))+row('Режим программы',scalarVal(c.app_mode))+row('Версия на авто',scalarVal(c.v))+row('Данные',esc(ageVal(c.data_age_s)))+row('Связь',esc(ageVal(c.seen_age_s)))+row('Замки',esc(ageVal(c.locked_age_s)));}
function aboutCarHtml(){var c=D.car||{};return row('Версия скина',esc(SKIN_V))+row('Версия на авто',scalarVal(c.v))+row('Nightly · исходное значение',scalarVal(c.nightly))+row('Nightly build · исходное значение',scalarVal(c.nightly_build))+'<p class="tiny">'+L('Сведения об обновлении не являются командой установки.')+'</p>'+structureHtml(c.ota,'ota');}
// Структура для безопасного обмена: без значений строк, чисел и идентификаторов.
function typeTree(v,depth){
  if(v===null)return 'null';if(v===undefined)return 'нет поля';
  if(depth<=0)return Array.isArray(v)?'array['+v.length+']':typeof v;
  if(Array.isArray(v))return {type:'array',count:v.length,sample:v.length?typeTree(v[0],depth-1):null};
  if(typeof v==='object'){var o={};Object.keys(v).slice(0,50).forEach(function(k){if(/token|pass|secret|auth|email|phone|address|(^|_)(vin|lat|lon|device|uid|id|name)(_|$)/i.test(k))return;if(!/^[a-zA-Z_][a-zA-Z0-9_]{0,44}$/.test(k))return;o[k]=typeTree(v[k],depth-1);});return o;}
  return typeof v;
}
function structureHtml(v,label){var txt=JSON.stringify(typeTree(v,5),null,2);return '<details class="extra-structure"><summary>'+L('Структура без значений')+' · '+esc(label)+'</summary><pre>'+esc(txt)+'</pre></details>';}
function safeLocalValue(v){if(v==null)return '—';if(typeof v==='boolean'||typeof v==='number')return scalarVal(v);if(typeof v==='string'&&v.length<=48&&!/https?:|@|token|password/i.test(v))return esc(v);return '['+esc(typeof v)+']';}
function cameraHtml(){var c=D.car||{},cams=c.cameras,h=row('Только снимки',scalarVal(c.camera_snap_only));
  h+='<p class="tiny">'+L('Данные камер показаны как получены. Просмотр открывает штатный экран DiScope.')+'</p>';
  if(Array.isArray(cams)&&cams.length){cams.slice(0,32).forEach(function(cam,i){var name=cam&&typeof cam==='object'&&(cam.title||cam.name||cam.label);h+=row(L('Камера')+' '+(i+1),name?esc(String(name).slice(0,80)):L('Есть в каталоге'));});}
  else h+=row('Каталог камер',cams==null?'—':L('Структура доступна ниже'));
  return h+'<button class="btn p" data-open="camera">'+I('cam',20)+L('Открыть камеру')+'</button>'+structureHtml(cams,'cameras');}
function deviceEntries(v){if(Array.isArray(v))return v.map(function(x,i){return [String(i),x];});if(v&&typeof v==='object')return Object.keys(v).map(function(k){return [k,v[k]];});return [];}
function equipmentHtml(){var c=D.car||{},list=deviceEntries(c.devices),h='<p class="tiny">'+L('Только просмотр. Служебные идентификаторы и команды скрыты.')+'</p>';
  if(!list.length)return h+'<p class="hint">'+L('Нет данных оборудования')+'</p>';
  list.slice(0,120).forEach(function(entry,i){var d=entry[1];if(!d||typeof d!=='object')return;var title=d.title||d.name||d.label||L('Узел')+' '+(i+1),props=d.props;
    h+='<details class="equipment-node"><summary>'+esc(String(title).slice(0,100))+'</summary>';
    if(props&&typeof props==='object')Object.keys(props).slice(0,100).forEach(function(k){if(/token|pass|secret|auth|email|phone|address|^lat$|^lon$|^vin$|^id$|device/i.test(k))return;var q=props[k],value=q&&typeof q==='object'&&'value' in q?q.value:q;var label=q&&typeof q==='object'&&(q.title||q.label)||k;
      var unit=q&&typeof q==='object'&&typeof q.unit==='string'&&/^[a-zA-Zа-яА-ЯёЁ°%·/0-9²³ _.-]{0,20}$/.test(q.unit)?q.unit:'';
      h+=row(String(label).slice(0,80),safeLocalValue(value)+(unit?' '+esc(unit):''));
    });h+='</details>';
  });return h+structureHtml(c.devices,'devices');}
function extendedDiagText(){var c=D.car||{},o={skin:SKIN_V,fields:{},structures:{}};
  var numbers=['ac_set_temp','perfume_1_pct','perfume_2_pct','perfume_3_pct','odo_ev_km','odo_ice_km','data_age_s','seen_age_s','locked_age_s','pos_age_s','sig'];
  var enums=['net_type','net_name','pos_src','pos_state','app_mode','nightly_build'];
  var bools=['charge_port_l','charge_port_r','pos_trusted','safe_mode','app_crashloop','nightly','camera_snap_only'];
  numbers.forEach(function(k){var v=c[k];if(k in c)o.fields[k]=v==null?null:toNum(v);});
  enums.forEach(function(k){var v=c[k];if(!(k in c))return;o.fields[k]=v==null?null:typeof v==='string'&&/^[a-zA-Z0-9_.+ -]{1,32}$/.test(v)?v:typeof v==='number'?v:'[тип '+typeof v+'; скрыто]';});
  bools.forEach(function(k){if(k in c)o.fields[k]=boolState(c[k])||c[k]==null?c[k]:'[тип '+typeof c[k]+']';});
  o.fields.safe_reason=c.safe_reason==null?null:'[текст причины доступен локально, скрыт из выгрузки]';
  ['devices','cameras','ota','alt_pos','link','presence','pwr','acc'].forEach(function(k){o.structures[k]=typeTree(c[k],5);});
  var KNOWN=' ac_on ac_set_temp address app_crashloop app_mode automations aux_v avg_kwh_per100 batt_a batt_temp_max batt_temp_min batt_v brand_id byd_cloud cabin_temp camera_snap_only cameras capacity_calc_kwh capacity_kwh cell_delta_mv cell_v_max cell_v_min charge_limit_pct charge_port_l charge_port_open charge_port_r charging charging_kw cloud_di cmd data_age_s device devices doors fuel_cap_open fuel_l fuel_pct fuel_range_calc_km gained gear has_key hood_open hybrid ign key_near last_seen lat levels locked locked_age_s locks lon model model_id name needs net net_name net_type nightly nightly_build node_title odo_ev_km odo_ice_km odo_km online ota outside_temp perfume_1_pct perfume_2_pct perfume_3_pct pic plugged pos_acc_m pos_age_s pos_src pos_state pos_trusted power_kw range range_calc_km range_km remain_kwh replace role safe_mode safe_reason seats seen_age_s sig soc soc_fine soh speed spent split sunroof_open title trunk_open tyres v windows ',okName=function(k){return /^[a-zA-Z_][a-zA-Z0-9_]{0,44}$/.test(k);};
  var typ=function(v){return v===null?'null':Array.isArray(v)?'array['+v.length+']':typeof v;};
  var safe=function(v){return v==null?null:typeof v==='number'||typeof v==='boolean'?v:typeof v==='string'&&(/^[a-zA-Z0-9_.+ -]{1,32}$/.test(v)||/^\d{4}-\d\d-\d\dT[\d:.]+(Z|[+-]\d\d:?\d\d)?$/.test(v))?v:'[тип '+typ(v)+'; скрыто]';};
  var flat=function(x){if(!x||typeof x!=='object'||Array.isArray(x))return safe(x);var r={};Object.keys(x).filter(okName).sort().slice(0,30).forEach(function(k){r[k]=x[k]&&typeof x[k]==='object'?typ(x[k]):safe(x[k]);});return r;};
  o.at=new Date().toISOString();
  var ua0='';try{ua0=navigator.userAgent||'';}catch(e){}
  var br0={};Object.keys(D).filter(okName).sort().forEach(function(k){var v=D[k];br0[k]=typeof v==='function'?'function':v&&typeof v==='object'?(typeof v.then==='function'?'promise':Array.isArray(v)?typ(v):Object.keys(v).filter(okName).sort().slice(0,30)):safe(v);});
  o.app={version_found:appVer(),skin:SKIN_V,car_v:safe(c.v),bridge_values:br0,ua_products:(ua0.match(/[A-Za-z][A-Za-z0-9_.-]{1,24}\/[0-9][0-9A-Za-z._-]{0,20}/g)||[]).slice(0,12)};
  var se0=null;if(c.seats&&typeof c.seats==='object'&&!Array.isArray(c.seats)){se0={};Object.keys(c.seats).filter(okName).sort().slice(0,8).forEach(function(k){se0[k]=flat(c.seats[k]);});}
  o.seats={seats:se0,wheel_heat:'wheel_heat' in c?safe(c.wheel_heat):'поля нет',tiles:(cache.tiles||[]).filter(function(x){var k=kind(x);return k.seat||k.steer;}).slice(0,24).map(function(x){return [safe(x.node),safe(x.cmd),safe(x.state),factOf(x)];})};
  o.now={};['ign','pwr','acc','link','presence','online','speed','gear','ac_on','locked','key_near','has_key','charging','plugged','power_kw','avail_power_kw','avg_kwh_per100','fuel_l_per100_now','aux_charging','any_open','shutdown_at'].forEach(function(k){if(k in c)o.now[k]=safe(c[k]);});
  var st0=(cache.cmds||{}).keyless_stop_engine,sa0=(cache.cmds||{}).keyless_start_engine;
  o.now.stop_engine_enabled=st0?!!st0.enabled:null;o.now.start_engine_enabled=sa0?!!sa0.enabled:null;o.now.power_button=powerState();o.now.power_button_mode=powerStartCmd()||null;o.now.climate_tile=powerClimOn();
  var dt0=(cache.tiles||[]).filter(function(x){return String(x.node||'')==='driving_mode';})[0];o.now.driving_mode_tile=dt0?{state:safe(dt0.state),cmd:safe(dt0.cmd)}:null;
  o.cloud={byd_cloud:flat(c.byd_cloud),cloud_di:flat(c.cloud_di),cloud_step:safe(c.cloud_step),sig:safe(c.sig),cloud_icon:carOnline()!==false&&cloudOk(c)};
  var cl0=Array.isArray(cache.cars)?cache.cars:null;o.cars_list=cl0?{count:cl0.length,fields:cl0[0]&&typeof cl0[0]==='object'?Object.keys(cl0[0]).filter(okName).sort():null}:'список машин ещё не открывали';
  o.trip=flat(c.trip);
  var keys=Object.keys(c).filter(okName).sort();
  o.all_fields={};keys.forEach(function(k){o.all_fields[k]=typ(c[k]);});
  o.unknown_fields={};keys.forEach(function(k){if(KNOWN.indexOf(' '+k+' ')<0)o.unknown_fields[k]=c[k]&&typeof c[k]==='object'?typeTree(c[k],3):safe(c[k]);});
  o.commands=cache.cmds?Object.keys(cache.cmds).filter(okName).sort():null;
  o.bridge=Object.keys(D).filter(okName).sort();
  var skp=Object.keys(cache.stats||{}),stp=skp.length?cache.stats[skp[skp.length-1]]:null;
  if(stp){var lastOf=function(l){return Array.isArray(l)&&l.length?l.slice().sort(function(a,b){return (Date.parse(b&&b.start)||0)-(Date.parse(a&&a.start)||0);})[0]:null;};
    var prs={};(Array.isArray(stp.trips)?stp.trips:[]).concat(Array.isArray(stp.charges)?stp.charges:[]).forEach(function(x){var p=x&&toNum(x.price_kwh);if(p!==null)prs[p]=(prs[p]||0)+1;});
    o.prices={price:flat(stp.price),total:flat(stp.total),last_trip:flat(lastOf(stp.trips)),last_charge:flat(lastOf(stp.charges)),price_counts:prs,refuels:Array.isArray(stp.refuels)?stp.refuels.length:typ(stp.refuels),used_by_skin:priceNow()};}
  var names=function(x){return x&&typeof x==='object'?Object.keys(x).filter(function(k){return /^[a-zA-Z_][a-zA-Z0-9_]{0,44}$/.test(k);}).sort():null;};
  var sk=Object.keys(cache.stats||{}),st=sk.length?cache.stats[sk[sk.length-1]]:null;
  o.stats_fields=st?{days:+sk[sk.length-1],top:names(st),total:names(st.total),trip:names(Array.isArray(st.trips)?st.trips[0]:null),charge:names(Array.isArray(st.charges)?st.charges[0]:null),trips_count:Array.isArray(st.trips)?st.trips.length:null,charges_count:Array.isArray(st.charges)?st.charges.length:null}:'статистика ещё не загружена — сначала откройте «Поездки»';
  return JSON.stringify(o,null,2);
}
function extraSection(title,html){return '<div class="sec"><span>'+L(title)+'</span></div><section class="card extra-data">'+html+'</section>';}
function aboutSkinHtml() {
  return SKIN_CHANGES.map(function (v, i) {
    return '<div class="about-v"><span>' + esc(v.version) + (i === 0 ? ' · ' + L('установлена') : '') + '</span><small>' + esc(v.date.split('-').reverse().join('.')) + '</small></div><ul class="about-list">' +
      v.text.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
  }).join('');
}
function cloudHtml() {
  var c = D.car || {}, b = c.byd_cloud, d = c.cloud_di, ob = function (x) { return x && typeof x === 'object' && !Array.isArray(x); };
  if (!ob(b) && !ob(d)) return '';
  b = ob(b) ? b : {}; d = ob(d) ? d : {};
  var cc = [has(b.iccid_cc) ? 'ICCID: ' + b.iccid_cc : '', has(b.imsi_cc) ? 'IMSI: ' + b.imsi_cc : ''].filter(Boolean).join(', ');
  var via = [d.vpn === true ? 'VPN' : '', d.nat === true ? 'NAT' : '', d.tun === true ? L('туннель') : ''].filter(Boolean).join(' · ');
  return extraSection('Облако', row('Облако BYD', cloudOk(c) ? '<b style="color:var(--ok)">' + L('на связи') + '</b>' : b.addr === false ? L('не находит адрес серверов') : b.tcp === false ? L('соединения нет') : '—') +
    row('Адрес серверов BYD', switchVal(b.addr, 'найден', 'не найден')) + row('Соединение с облаком BYD', switchVal(b.tcp, 'есть', 'нет')) +
    row('Шаг подключения', scalarVal(b.step)) + row('Токен', scalarVal(b.token)) + row('Регистрация', scalarVal(b.reg)) + row('Код ошибки', scalarVal(b.err)) +
    row('SIM', has(b.sim) ? esc(String(b.sim)) + (cc ? ' (' + esc(cc) + ')' : '') : cc ? esc(cc) : '—') + row('SIM в сети', switchVal(b.sim_up, 'да', 'нет')) +
    row('Профиль связи', scalarVal(b.apn)) + row('ОблакоДи', via ? esc(via) : '—') + row('Сессий через сервер', scalarVal(d.sess)));
}
function screenExtra(kind) {
  var c = D.car || {};
  if (kind === 'equipment') return '<button class="row" data-sub="diagnostics" style="border:0;color:var(--ac)">' + I('back', 20) + '<span class="k">' + L('Диагностика') + '</span></button><h3 class="sub-h">' + L('Оборудование') + '</h3>' + extraSection('Узлы автомобиля', equipmentHtml());
  if (kind === 'aboutcar') return subHead('О скине') + extraSection('Версии', row('Приложение', appVer() ? esc(appVer()) : '—') + row('Скин', esc(SKIN_V)) + row('DiScope авто', textVal(c.v))) + extraSection('Что нового', aboutSkinHtml());
  if (kind === 'cameras') return subHead('Камеры') + extraSection('Камеры', cameraHtml());
  var upd = (has(c.nightly) ? row('Ночная сборка', scalarVal(c.nightly)) : '') + (has(c.nightly_build) ? row('Номер сборки', scalarVal(c.nightly_build)) : '') + structureHtml(c.ota, 'ota');
  return subHead('Диагностика') +
    extraSection('Связь', row('Состояние', switchVal(c.online, 'на связи', 'нет связи')) + row('Последний раз', has(c.last_seen) && when(c.last_seen) ? esc(when(c.last_seen)) : '—') +
      row('Сеть', scalarVal(c.net_name)) + row('Тип сети', scalarVal(c.net_type)) + row('Канал', scalarVal(c.net)) + row('Сигнал', scalarVal(c.sig))) +
    cloudHtml() +
    extraSection('Свежесть данных', row('Данные машины', esc(ageVal(c.data_age_s))) + row('Связь', esc(ageVal(c.seen_age_s))) + row('Замки', esc(ageVal(c.locked_age_s))) + row('Геопозиция', esc(ageVal(c.pos_age_s)))) +
    extraSection('Геопозиция', row('Координаты', isNum(c.lat) && isNum(c.lon) ? c.lat.toFixed(5) + ', ' + c.lon.toFixed(5) : '—') + row('Точность', dash(c.pos_acc_m, L('м'), 0)) +
      row('Источник', scalarVal(c.pos_src)) + row('Состояние', scalarVal(c.pos_state)) + row('Доверие', scalarVal(c.pos_trusted))) +
    extraSection('Программа на машине', row('Режим программы', scalarVal(c.app_mode)) + row('Безопасный режим', scalarVal(c.safe_mode)) + row('Причина ограничения', scalarVal(c.safe_reason)) +
      row('Циклические сбои', scalarVal(c.app_crashloop)) + row('Код модели', textVal(c.model_id)) + row('Идентификатор машины', textVal(c.device)) + upd) +
    extraSection('Подробнее', link('Возможности машины','data-cap-report="1"','sliders')+link('Полная диагностика '+SKIN_V, 'data-layout-report="1"', 'pulse') + link('Журнал скина', 'data-skinlog="1"', 'hist') + link('Оборудование', 'data-sub="equipment"', 'sliders') + link('Выгрузка дополнительных полей', 'data-extendeddiag="1"', 'book') + link('Очистить журнал', 'data-skinlogclear="1"', 'x'));
}


// ---------- «Сведения о машине»: все поля §5 по разделам, у каждого значения — подпись и единица ----------
function screenInfo() {
  var c = D.car || {};
  var h = subHead('Сведения о машине');
  h += extraSection('Машина', row('Название', textVal(c.name)) + row('Модель', textVal(c.model)) + row('Роль', roleName(c.role)) + row('Одометр', dash(c.odo_km, L('км'), 0)) +
    row('Ключ в телефоне', switchVal(c.has_key, 'есть', 'нет')) + row('Программа на машине', textVal(c.v)));
  h += extraSection('Сейчас', row('Машина', (c.ign === 0 || c.ign === 1) ? switchVal(c.ign === 1, 'Машина включена', 'Машина выключена') : '—') +
    row('Скорость', dash(c.speed, L('км/ч'), 0)) + row('Передача', textVal(c.gear)));
  h += extraSection('Батарея и питание', row('Состояние батареи', dash(c.soh, '%', 0)) + row('Запас хода по машине', dash(c.range_km, L('км'), 0)) +
    row('Мощность автомобиля', dash(c.power_kw, L('кВт'))) + row('Питание 12 В', dash(c.aux_v, L('В'), 1)) +
    (c.hybrid ? row('Бензин', dash(c.fuel_l, L('л')) + (toNum(c.fuel_pct) !== null ? ' · ' + dash(c.fuel_pct, '%', 0) : '')) : ''));
  return h;
}
