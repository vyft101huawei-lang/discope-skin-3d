/* DiScope 3D · frame.js — рамка: шапка, сигнал, нижняя панель, общие кусочки экранов. */
// ---------- шапка и вкладки ----------

function ageVal(v) { var n=toNum(v); if(n===null||n<0)return '—';return n<60?num(n,0)+' '+L('с'):n<3600?num(n/60,0)+' '+L('мин'):num(n/3600,1)+' '+L('ч'); }
function scalarVal(v) { if(v==null)return '—';if(v===true)return L('Да');if(v===false)return L('Нет');if(typeof v==='number')return isFinite(v)?esc(num(v,3)):'—';if(typeof v==='string')return esc(v.slice(0,240));return esc(Array.isArray(v)?L('Массив')+' ('+v.length+')':L('Объект')); }
function boolState(v){return v===true||v===false;}
function portState(key){var c=D.car||{};if(key==='portL')return boolState(c.charge_port_l)?c.charge_port_l:boolState(c.charge_port_open)?c.charge_port_open:null;
  return boolState(c.charge_port_r)?c.charge_port_r:boolState(c.fuel_cap_open)?c.fuel_cap_open:null;}
function portRight(t){return /(^|_)(right|r|rr|fr)(_|$)/i.test(String(t.node||'')+'_'+String(t.cmd||''));}

function cloudOk(c) { var b = (c || {}).byd_cloud; return !!(b && typeof b === 'object' && b.tcp === true && b.addr !== false); }
var sigMem = sget('sigmem'); if (!sigMem || typeof sigMem !== 'object' || Array.isArray(sigMem)) sigMem = {};
function sigIcon(n, live, cl, old) {
  n = Math.max(0, Math.min(4, Math.round(n)));
  var bars = '';
  for (var i = 0; i < 4; i++) { var hh = 5 + i * 3, lit = live && i < n; bars += '<rect x="' + (i * 5) + '" y="' + (14 - hh) + '" width="3.4" height="' + hh + '" rx="1" fill="' + (lit ? 'var(--ok)' : 'currentColor') + '"' + (lit ? '' : ' opacity=".28"') + '/>'; }
  return '<span class="sigb' + (old ? ' old' : '') + '" role="img" aria-label="' + esc(L(old ? 'Сигнал при последнем просмотре' : 'Сигнал') + ' ' + n + '/4' + (cl ? ' · ' + L('облако BYD на связи') : '')) + '">' +
    (cl ? '<svg class="sigc" viewBox="0 0 24 16" width="15" height="10" aria-hidden="true"><path d="M6.5 15a5 5 0 0 1-.6-9.96A6.5 6.5 0 0 1 18.4 6.6 4.3 4.3 0 0 1 18 15z" fill="var(--ac)"/></svg>' : '') +
    '<svg viewBox="0 0 19 14" width="19" height="14" aria-hidden="true">' + bars + '</svg></span>';
}
function sigHtml() {
  var c = D.car || {}, n = toNum(c.sig); if (n === null) return '';
  var live = carOnline() !== false, cl = live && cloudOk(c), id = currentCar();
  if (has(id)) {
    var m = sigMem[id];
    if (!m || m.s !== n || m.c !== cl || Date.now() - m.t > 600000) {
      sigMem[id] = { s: n, c: cl, t: Date.now() };
      var ks = Object.keys(sigMem); if (ks.length > 12) { ks.sort(function (a, b) { return sigMem[a].t - sigMem[b].t; }); delete sigMem[ks[0]]; }
      sset('sigmem', sigMem);
    }
  }
  return sigIcon(n, live, cl, false);
}
function carSigHtml(x, current) {
  if (current) { var h = sigHtml(); if (h) return h; }
  var n = toNum(x.sig); if (n !== null) return sigIcon(n, x.online !== false, x.online !== false && cloudOk(x), false);
  var m = has(x.device) ? sigMem[x.device] : null;
  if (m && isNum(m.s) && x.online === true && Date.now() - m.t < 12 * 3600e3) return sigIcon(m.s, true, !!m.c, true);
  return '<i class="dot' + (x.online === true ? ' on' : x.online === false ? ' off' : '') + '" style="display:inline-block;vertical-align:middle;margin-left:7px"></i>';
}
function appVer() {
  var ok = function (v) { v = typeof v === 'number' ? String(v) : v; return typeof v === 'string' && /^v?\d{1,4}(\.\d{1,5}){1,3}([-+][\w.]{1,12})?$/.test(v) ? v.replace(/^v/, '') : null; };
  var me = D.me && typeof D.me === 'object' ? D.me : {}, app = D.app && typeof D.app === 'object' ? D.app : {}, c = D.car || {};
  var list = [D.app_version, D.appVersion, D.app_v, D.version, D.build, app.version, app.v, me.app_version, me.app_v, me.version, c.app_version, c.app_v, c.client_v];
  for (var i = 0; i < list.length; i++) { var v = ok(list[i]); if (v) return v; }
  try { var m = /\b(?:DiScope|ОблакоДи|CloudDi)[\/ ]v?(\d+(?:\.\d+){1,3})/i.exec(navigator.userAgent || ''); if (m) return m[1]; } catch (e) {}
  return null;
}
function versHtml() {
  var c = D.car || {}, a = appVer();
  return '<div class="tiny vers">' + (a ? '<span>' + L('Приложение') + ' ' + esc(a) + '</span>' : '') + '<span>' + L('Скин') + ' ' + esc(SKIN_V) + '</span><span>' + L('DiScope авто') + ' ' + esc(has(c.v) ? c.v : '—') + '</span></div>';
}
function routeArgs(key) {
  var st = statsNow(); if (!st || !Array.isArray(st.trips)) return null;
  key = String(key);
  if (key.charAt(0) === 'd') {
    var x = st.trips.filter(function (q) { return dayKey(q.start) === key.slice(1); })[0], dd = x ? new Date(x.start) : null;
    return dd && !isNaN(dd) ? { day: ymd(dd) } : null;
  }
  if (key.charAt(0) !== 't') return null;
  var t = st.trips[+key.slice(1)];
  return t && typeof t.start === 'string' && typeof t.end === 'string' ? { start: t.start, end: t.end } : null;
}
var WATCH = ['key_near', 'has_key', 'ble_holder', 'ign', 'pwr', 'acc', 'gear', 'locked', 'link', 'presence', 'online', 'pos_state', 'app_mode', 'shutdown_at', 'any_open', 'charging', 'wheel_heat'];
var watchPrev = null, watchCmdPrev = null;
function watchVal(v) {
  if (v === undefined) return 'нет';
  if (v === null || typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (typeof v === 'string') return /^[\w.:+ -]{1,24}$/.test(v) ? v : '[строка ' + v.length + ']';
  return Array.isArray(v) ? '[массив ' + v.length + ']' : '[объект: ' + Object.keys(v).filter(function (k) { return /^\w{1,20}$/.test(k); }).slice(0, 6).join(',') + ']';
}
function watchCar() {
  try {
    var c = D.car; if (!c || typeof c !== 'object') return;
    var id = currentCar(), cur = { __car: String(id) };
    WATCH.forEach(function (k) { cur[k] = watchVal(c[k]); });
    var sp = toNum(c.speed); cur.moving = sp === null ? 'нет' : String(sp > 0);
    var keys = Object.keys(c).filter(function (k) { return /^\w{1,40}$/.test(k); }).sort(); cur.__keys = keys.join(' ');
    var p = watchPrev; watchPrev = cur;
    if (!p || p.__car !== cur.__car) { logAdd('car', 'сейчас: ' + ['key_near', 'ble_holder', 'ign', 'gear', 'locked', 'moving'].map(function (k) { return k + '=' + cur[k]; }).join(' ')); return; }
    var ch = WATCH.concat(['moving']).filter(function (k) { return p[k] !== cur[k]; }).map(function (k) { return k + ': ' + p[k] + ' → ' + cur[k]; });
    if (ch.length) logAdd('car', ch.join(' · '));
    if (p.__keys !== cur.__keys) {
      var a = p.__keys.split(' '), b = keys, add = b.filter(function (k) { return a.indexOf(k) < 0; }), del = a.filter(function (k) { return b.indexOf(k) < 0; });
      if (add.length || del.length) logAdd('car', 'поля: ' + (add.length ? '+' + add.slice(0, 12).join(',') : '') + (del.length ? ' −' + del.slice(0, 12).join(',') : ''));
    }
  } catch (e) {}
}
function watchCmds(m) {
  try {
    var id = String(currentCar()), names = Object.keys(m).filter(function (k) { return /^\w{1,48}$/.test(k); }).sort();
    var on = names.filter(function (k) { return m[k] && m[k].enabled !== false; }).length, cur = { car: id, names: names, on: on };
    var p = watchCmdPrev; watchCmdPrev = cur;
    if (!p || p.car !== id) { logAdd('cmds', 'команд ' + names.length + ', доступно ' + on); return; }
    var add = names.filter(function (k) { return p.names.indexOf(k) < 0; }), del = p.names.filter(function (k) { return names.indexOf(k) < 0; });
    if (add.length || del.length) logAdd('cmds', (add.length ? 'новые: ' + add.slice(0, 12).join(',') : '') + (del.length ? ' пропали: ' + del.slice(0, 12).join(',') : ''));
    if (p.on !== on) logAdd('cmds', 'доступно ' + p.on + ' → ' + on + ' из ' + names.length);
  } catch (e) {}
}
function topHtml() {
  var c = D.car || {};
  var net = carOnline() === false ? '<i class="dot off"></i>'+L('нет связи') : carOnline()?'<i class="dot on"></i>'+L('на связи'):'<i class="dot"></i>—';
  if(has(c.net))net+=' · '+esc(c.net);
  if(toNum(c.data_age_s)!==null&&toNum(c.data_age_s)>=0)net+=' · '+esc(ageVal(c.data_age_s));
  return '<button class="logo" data-details="connection" aria-label="'+L('Связь')+'">'+I('pulse',20)+'</button>'+
    '<div class="brand"><button class="brand-name" data-sub="cars" aria-label="'+L('Мои машины')+'"><span class="name"><span>'+esc(c.name||c.model||'—')+'</span><i>▾</i>'+sigHtml()+'</span></button>'+
    '<button class="net" data-details="connection" aria-label="'+L('Связь')+'">'+net+'</button></div>';
}
// 1.60: «Камера» и «Рация» в нижней панели открывают экраны приложения; «Сценарии» и «Карта» — в «Ещё → Сервисы»

var NAV_DEFAULT=['car','controls','camera','trips','radio','more'];
var NAV_ITEMS=[['car','Главная','car','tab','car'],['controls','Управление','sliders','tab','controls'],['camera','Камера','cam','open','camera'],['trips','Поездки','hist','tab','trips'],['radio','Рация','mic','open','radio'],['more','Опции','gear','tab','more'],['scn','Сценарии','spark','tab','scn'],['map','Карта','map','tab','map'],['key','Получить ключ','key','open','keyless_setup'],['motion','Движение','play','motion','1'],['access','Семья и гости','users','sub','access'],['manual','Инструкции и ошибки','book','open','manual'],['notify','Уведомления','bell','sub','notify'],['cars','Мои машины','car','sub','cars'],['addcar','Добавить машину','plus','open','add_car'],['info','Сведения о машине','info','sub','info'],['diagnostics','Диагностика','pulse','sub','diagnostics'],['settings','Настройки','gear','sub','settings'],['aboutcar','О скине','spark','sub','aboutcar']];
function navItem(id){return NAV_ITEMS.find(function(x){return x[0]===id;});}
function navAllowed(x){return x&&(x[0]!=='access'||ownsAccess());}
function navClean(v){var a=[];if(!Array.isArray(v))return NAV_DEFAULT.slice();v.forEach(function(k){if(navItem(k)&&a.indexOf(k)<0&&a.length<6)a.push(k);});if(a.indexOf('more')<0){if(a.length===6)a.pop();a.push('more');}if(a.length<2)a.unshift('car');return a;}
var navOrder=navClean(sget('navOrder')),navStyle=sget('navStyle');if(['both','icons','labels'].indexOf(navStyle)<0)navStyle='both';
function navVisible(){var a=navOrder.map(navItem).filter(navAllowed);if(a.length<2)a.unshift(navItem('car'));return a;}
function navAttr(x){return 'data-'+x[3]+'="'+x[4]+'"';}
function navMatches(x){if(x[3]==='tab')return x[4]===tab&&(tab!=='more'||!sub);if(x[3]!=='sub'||tab!=='more')return false;return x[4]===sub||(x[4]==='settings'&&(String(sub||'').indexOf('settings-')===0||sub==='navigation'));}
function tabsHtml(){var a=navVisible(),direct=a.some(function(x){return x[0]!=='more'&&navMatches(x);});$('tabs').style.gridTemplateColumns='repeat('+a.length+',minmax(0,1fr))';$('tabs').setAttribute('data-nav-style',navStyle);$('tabs').setAttribute('data-n',a.length);return a.map(function(x){var on=x[0]==='more'?!direct:navMatches(x);return '<button '+navAttr(x)+' data-nav-id="'+x[0]+'" class="'+(on?'on':'')+'" aria-label="'+esc(L(x[1]))+'" title="'+esc(L(x[1]))+'"'+(on?' aria-current="page"':'')+'>'+I(x[2],21)+'<span>'+esc(L(x[1]))+'</span></button>';}).join('');}
function navSave(){navOrder=navClean(navOrder);sset('navOrder',navOrder);sset('navStyle',navStyle);draw();}
function choiceButtons(a,v,attr){return a.map(function(x){return '<button data-'+attr+'="'+esc(x[0])+'" class="'+(v===x[0]?'on':'')+'" aria-pressed="'+(v===x[0])+'">'+esc(L(x[1]))+'</button>';}).join('');}
function navEditor(){return settingsHead('Нижняя панель')+'<section class="card"><h3>'+L('Отображение')+'</h3><div class="seg">'+choiceButtons([['both','Значки и подписи'],['icons','Только значки'],['labels','Только подписи']],navStyle,'nav-style')+'</div><p class="tiny">'+L('От 2 до 6 пунктов. «Опции» нельзя убрать, но можно перемещать.')+'</p></section><section class="card nav-editor"><h3>'+L('На панели')+' · '+navOrder.length+'/6</h3>'+navOrder.map(function(id,i){var x=navItem(id);return '<div class="nav-edit-row"><span class="nav-edit-name">'+I(x[2],20)+'<span>'+esc(L(x[1]))+(!navAllowed(x)?'<small>'+L('Нет доступа для этой машины')+'</small>':'')+'</span></span><button data-nav-up="'+id+'" aria-label="'+esc(L('Выше')+': '+L(x[1]))+'"'+(!i?' disabled':'')+'>↑</button><button data-nav-down="'+id+'" aria-label="'+esc(L('Ниже')+': '+L(x[1]))+'"'+(i===navOrder.length-1?' disabled':'')+'>↓</button><button data-nav-remove="'+id+'" aria-label="'+esc(L('Убрать')+': '+L(x[1]))+'"'+(id==='more'||navOrder.length<=2?' disabled':'')+'>−</button></div>';}).join('')+'</section><section class="card nav-editor"><h3>'+L('Добавить на панель')+'</h3>'+NAV_ITEMS.filter(function(x){return navAllowed(x)&&navOrder.indexOf(x[0])<0;}).map(function(x){return '<div class="nav-edit-row"><span class="nav-edit-name">'+I(x[2],20)+'<span>'+esc(L(x[1]))+'</span></span><button data-nav-add="'+x[0]+'" aria-label="'+esc(L('Добавить на панель')+': '+L(x[1]))+'"'+(navOrder.length>=6?' disabled':'')+'>+</button></div>';}).join('')+'</section><button class="btn" data-nav-reset="1">'+L('Вернуть стандартную панель')+'</button>';}


// ---------- общие кусочки ----------
function when(iso) {
  var d = new Date(iso);
  if (!has(iso) || isNaN(d)) return '';
  var p = function (n) { return (n < 10 ? '0' : '') + n; }, t = p(d.getHours()) + ':' + p(d.getMinutes()), now = new Date();
  var same = function (x) { return x.getFullYear() === d.getFullYear() && x.getMonth() === d.getMonth() && x.getDate() === d.getDate(); };
  if (same(now)) return L('сегодня') + ' ' + t;                                                   // «сегодня 05:28»
  if (same(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))) return L('вчера') + ' ' + t;
  return ddmm(iso) + (d.getFullYear() !== now.getFullYear() ? '.' + String(d.getFullYear()).slice(2) : '') + ' ' + t;
}
function ddmm(iso) { var d = new Date(iso); if (!has(iso) || isNaN(d)) return ''; var p = function (n) { return (n < 10 ? '0' : '') + n; }; return p(d.getDate()) + '.' + p(d.getMonth() + 1); }
function dur(a, b) {
  var m = mins(a, b); return m === null ? '—' : durM(m);
}
function offlineBox(extra) {
  var c = D.car || {};
  if (carOnline() !== false) return '';
  return '<div class="offline">' + I('warn', 20) + '<span>' + L('Машина не на связи') + (extra ? ' — ' + L('кнопки не работают') : '') +
    (c.last_seen && when(c.last_seen) ? ' · ' + L('последний раз') + ' ' + esc(when(c.last_seen)) : '') + '</span></div>';
}
var canUse = function(t){return !!t&&capAllowed(t.cmd);};
function capability(t) {
  var need = t.needs === 'key' ? L('С ключом') : t.needs === 'acc' ? L('Только при включённом автомобиле') : has(t.needs) ? t.needs : '';
  var risk = t.risk === 'moderate' ? L('Умеренный риск') : t.risk === 'safe' ? L('Обычное действие') : has(t.risk) ? t.risk : '';
  return [need, risk].filter(Boolean).map(esc).join(' · ');
}
function disabledReason(t) {
  if(cache.capStatus!=='ready')return L(cache.capStatus==='error'?'Не удалось получить возможности машины':'Обновляем возможности машины');
  var m = cache.cmds && cache.cmds[t.cmd] || {};
  return carOnline() === false ? L('Машина не на связи') : (t.reason || m.reason || (has(m.reason_code) ? String(m.reason_code) : L('сейчас нельзя')));
}
var DRIVE_CMD = 'driving_mode_on', DRIVE_N = ['Эко', 'Нормал', 'Спорт'];
function levelsOf(cmd){var a=capLevelSpec(cmd).values;return a.length?a:null;}
function lvHidden(cmd,j){var m=sget('lvhide');if(!m||typeof m!=='object')return false;var a=m[cmd];return Array.isArray(a)&&a.indexOf(j)>=0;}
function lvVisibleCount(cmd){var lv=levelsOf(cmd)||[],n=0;lv.forEach(function(x,j){if(!lvHidden(cmd,j))n++;});return n;}
function lvToggle(cmd,j){var lv=levelsOf(cmd)||[];if(!lv[j])return;var m=sget('lvhide');if(!m||typeof m!=='object')m={};var a=Array.isArray(m[cmd])?m[cmd].slice():[],i=a.indexOf(j);if(i>=0){if(lvVisibleCount(cmd)<=1){toast(L('Оставьте хотя бы один режим'));return;}a.splice(i,1);}else{a.push(j);a.sort();}m[cmd]=a;sset('lvhide',m);draw();}

function tileHtml(t) {
  var k = kind(t), i = tiles().indexOf(t), ok = canUse(t), b = busy[keyOf(t)], on = isOn(t);
  return '<button class="t ' + k.tone + (on ? ' on' : '') + (ok ? '' : ' off') + (b ? ' busy' : '') + '" data-tile="' + i + '"' + (ok ? '' : ' aria-disabled="true"') + '>' +
    '<span class="ti">' + (b ? '<i class="sp"></i>' : I(iconOf(t), 22)) + (on ? '<u' + (k.lock ? ' class="st"' : '') + '></u>' : '') + '</span>' +
    '<b>' + esc(nameOf(t)) + '</b><small>' + esc(b ? L('Отправляем…') : ok ? stateWord(t) : L('недоступно')) + '</small>' + (btTile(t) ? BT_SVG : '') + '</button>';
}
function actHtml(t) {
  var k = kind(t), i = tiles().indexOf(t), ok = canUse(t), b = busy[keyOf(t)], lv = levelsOf(t.cmd);
  var h = '<button class="act' + (isOn(t) ? ' on' : '') + (ok ? '' : ' off') + (b ? ' busy' : '') + '" data-tile="' + i + '" data-direct="1"' + (ok ? '' : ' aria-disabled="true"') + '>' +
    (b ? '<i class="sp"></i>' : I(iconOf(t), 22)) + '<span class="n"><b>' + esc(nameOf(t)) + '</b><small>' + esc(ok ? stateWord(t) : disabledReason(t)) + '</small></span>' +
    '<em>' + verb(t) + '</em></button>';
  if (ok && capability(t)) h += '<p class="tiny">' + capability(t) + '</p>';
  if (lv) { var shown = []; lv.forEach(function (x, j) { if (!lvHidden(t.cmd, j)) shown.push({ x: x, j: j }); });
    if (shown.length) h += '<div class="lvl' + (ok ? '' : ' off') + '" aria-label="' + L('Уровень') + '">' + shown.map(function (q) {
      return '<button data-tile="' + i + '" data-level="' + q.j + '"' + (ok ? '' : ' aria-disabled="true"') + '>' + esc(q.x.n) + '</button>';
    }).join('') + '</div>'; }
  return h;
}

