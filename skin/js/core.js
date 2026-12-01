/* DiScope 3D · core.js — значки, память скина, возможности выбранной машины. */
// ---------- значки (контуры из макета) ----------
var P = {
  heat: 'M6 21c-4-6 4-7 0-13M12 21c-4-6 4-7 0-13M18 21c-4-6 4-7 0-13',
  fan: 'M12 10c-8-11 9-12 2 0M14 12c11-8 12 9 0 2M12 14c8 11-9 12-2 0M10 12c-11 8-12-9 0-2M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4',
  snow: 'M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3',
  lock: 'M6 10h12v11H6zM8 10V6a4 4 0 0 1 8 0v4', unlock: 'M6 10h12v11H6zM8 10V6a4 4 0 0 1 7.5-2M12 14v3',
  trunk: 'M3 17h14l4-5-5-6H4M17 17v3M6 17v3', hood: 'M3 16l3-6c1-2 3-3 5-3h10l0 9M3 16h18M3 16v3M21 16v3M8 12h8',
  steer: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 13a1.5 1.5 0 1 0 0-.01M3.5 11 9 12.5M20.5 11 15 12.5M12 14v7',
  sound: 'M3 9h4l5-5v16l-5-5H3V9ZM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
  door: 'M5 21V9l5-6h9v18H5ZM8 10h8V6h-4l-4 4ZM14 15h3', win: 'M4 20V8l6-5h10v17H4ZM4 14h16',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5',
  light: 'M13 5c8 0 8 14 0 14V5ZM3 6l6 2M2 12h7M3 18l6-2',
  fg: 'M3 6h18l-2 11H5L3 6ZM8 10c0 2 2 2 0 4M12 10c0 2 2 2 0 4M16 10c0 2 2 2 0 4', rg: 'M5 5h14l2 12H3L5 5ZM8 9c0 2 2 2 0 4M12 9c0 2 2 2 0 4M16 9c0 2 2 2 0 4',
  clim: 'M12 3v18M9 6l3-3 3 3M9 18l3 3 3-3M3 12h18', ev: 'M13 2 4 14h7l-1 8 9-12h-7l1-8Z',
  hist: 'M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v6l4 2', map: 'm3 5 6-3 6 3 6-3v17l-6 3-6-3-6 3V5ZM9 2v17M15 5v17', more: 'M5 12h.01M12 12h.01M19 12h.01',
  play: 'm8 4 12 8-12 8V4Z', plus: 'M12 5v14M5 12h14', check: 'm5 12 4 4L19 6', cam: 'M3 6h13v14H3zM16 10l5-3v12l-5-3',
  mic: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3ZM6 11a6 6 0 0 0 12 0M12 17v4',
  gear: 'M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1 1-3ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  pin: 'M12 22s8-8 8-14A8 8 0 0 0 4 8c0 6 8 14 8 14ZM12 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6', pulse: 'M2 12h5l2-6 4 12 2-6h7',
  car: 'm4 10 2-6h12l2 6M3 10h18v9H3zM6 14h2M16 14h2', sliders: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M10 10v4M16 16v4',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 11v6M12 7v1', x: 'M6 6l12 12M18 6 6 18', warn: 'M12 3 2 21h20L12 3ZM12 10v5M12 18v1',
  spark: 'M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M5 19l3-3M16 8l3-3', chev: 'm9 6 6 6-6 6', back: 'm15 6-6 6 6 6',
  users: 'M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M21 19v-1a4 4 0 0 0-3-3.8M16 4.2a3 3 0 0 1 0 5.6',
  bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4l2-2ZM10 21h4', book: 'M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4V4ZM20 4h-3a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h4V4Z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0', key: 'M14 3a6 6 0 0 0-5.6 8.2L3 16.6V21h4.4v-2.6H10V16h2.4l1.2-1.2A6 6 0 1 0 14 3ZM16 8h.01',
  fuel: 'M3 22V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M3 10h12M15 9h2a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h0V9l-3-3'
};
function I(n, s) { s = s || 20; return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (P[n] || P.info) + '"/></svg>'; }
function SI(n, x, y, s, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s / 24) + ')" fill="none" stroke="' + c + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + P[n] + '"/></g>'; }

// ---------- состояние скина ----------
function sget(k) { try { return D.store.get(k); } catch (e) { return null; } }
function sset(k, v) { try { D.store.set(k, v); } catch (e) {} }
var TABIDS = ['car', 'controls', 'scn', 'trips', 'map', 'more'];
var tab = sget('tab'); if (TABIDS.indexOf(tab) < 0) tab = 'car';
var sub = null;                 // подэкран «Ещё»: access | notify | cars
var sheet = null;               // окно действия: {t:'zone', key} | {t:'tile', key} | {t:'quick'}
var days = 7, filter = 'all';
var pm = sget('pm') === 'days' ? 'days' : sget('pm') === 'range' ? 'range' : 'month', mOff = 0, MAXM = 6, RANGE_MAX = 186, rng = sget('range'); if (!rng || typeof rng !== 'object') rng = {};   // период журнала: календарный месяц или последние N дней
var tsel = Object.create(null);   // выбранная, но ещё не отправленная температура климата
var cache = { tiles: null, cmds: null, stats: {}, access: null, notify: null, cars: null };
var busy = Object.create(null), loading = {}, onlineState = null;
var quick = sget('quick'); if (!Array.isArray(quick)) quick = null;
var c3HomeBadges = sget('c3HomeBadges');
if (!c3HomeBadges || typeof c3HomeBadges !== 'object') c3HomeBadges = { body: true, win: true, light: true, clim: true, cab: true };

var currentCar = function () { return (D.car || {}).device; };
var carOnline = function () { return onlineState === null ? (D.car || {}).online : onlineState; };
var ownsAccess = function () { return (D.car || {}).role === 'owner'; };
function validTiles(value) {
  return Array.isArray(value) ? value.filter(function (t) { return t && typeof t.cmd === 'string' && t.cmd.trim(); }) : [];
}
function loadTiles(keep){return capFetch(!!keep);}
var tilesRevision = 0;
// отпечаток фактов кузова и климата: по нему видно, что плитки старше состояния машины
var tilesSig = '';
function factSigNow() { var c = D.car || {}; return JSON.stringify([c.locked, c.locks, c.doors, c.windows, c.trunk_open, c.hood_open, c.sunroof_open, c.charge_port_open, c.fuel_cap_open, c.ac_on, c.ign, c.online, c.seats]); }

function capExplicitAbsent(x){return !!x&&(x.supported===false||x.present===false);}
function capRegistry(){var raw=Array.isArray(cache.tiles)?cache.tiles:[],cm=cache.cmds||{},old=cache.capModel;if(old&&old.raw===cache.tiles&&old.cm===cache.cmds)return old;
  var commands=Object.create(null),out=[],nodes=Object.create(null),seen=Object.create(null);
  var funcKey=function(t){var k=kind(t);if(k.acMain)return 'climate';if(k.lock)return 'lock';if(k.trunk)return 'trunk';if(k.window)return 'windows';return String(t.node||'');};
  Object.keys(cm).forEach(function(k){if(!capExplicitAbsent(cm[k])&&!raw.some(function(t){return t.cmd===k&&capExplicitAbsent(t);}))commands[k]=cm[k];});
  raw.forEach(function(t){if(capExplicitAbsent(t)||capExplicitAbsent(cm[t.cmd]))return;var fk=funcKey(t);if(!fk||out.some(function(x){return funcKey(x)===fk;}))return;out.push(t);seen[t.cmd]=true;if(t.node)nodes[t.node]=true;});
  Object.keys(commands).forEach(function(k){var c=commands[k];if(k==='automation_run'||seen[k]||(c.node&&nodes[c.node]))return;var fk=funcKey(c);if(!fk||out.some(function(x){return funcKey(x)===fk;}))return;var t=Object.assign({},c);t.state=c.state==null?null:c.state;t._capSource='commands';out.push(t);seen[k]=true;if(t.node)nodes[t.node]=true;});
  return cache.capModel={raw:cache.tiles,cm:cache.cmds,commands:commands,tiles:out};}
function capMeta(cmd){var c=(cache.cmds||{})[cmd],t=(cache.tiles||[]).find(function(x){return x.cmd===cmd;});if(!c&&!t)return null;if(capExplicitAbsent(c)||capExplicitAbsent(t))return null;return Object.assign({},t||{},c||{});}
function capLevelSpec(cmd){var c=capMeta(cmd),out=[],issue='',source='none';if(!c)return {values:[],source:source,issue:'not_published'};
  var scalar=function(v){return typeof v==='number'?isFinite(v):typeof v==='string'&&v.length>0&&v.length<=200;};
  var add=function(v,n){if(!scalar(v)){issue='invalid_level';return;}if(!out.some(function(x){return x.v===v;}))out.push({v:v,n:n==null?v:String(n)});};
  if(Array.isArray(c.levels)){source='levels_array';if(c.levels.length>1024)issue='too_many_values';else c.levels.forEach(function(x){if(x&&typeof x==='object')add(has(x.level)?x.level:x.value,has(x.title)?x.title:null);else add(x,null);});}
  else if(isNum(c.levels)&&Number.isInteger(c.levels)&&c.levels>0){source='levels_count';if(c.levels>1024)issue='too_many_values';else for(var n=1;n<=c.levels;n++)add(n,c.levels===3&&/^driving_mode/.test(cmd)?L(DRIVE_N[n-1]):null);}
  else if(c.range){source='range';var r=c.range,a=toNum(Array.isArray(r)?r[0]:r.min),b=toNum(Array.isArray(r)?r[1]:r.max),st=toNum(!Array.isArray(r)&&r.step!=null?r.step:c.step);
    if(a===null||b===null||b<a)issue='invalid_range';else if(a===b)add(a,null);else if(!(st>0))issue='missing_step';else{var count=Math.floor((b-a)/st+1e-8)+1;if(count>1024)issue='too_many_values';else for(var i=0;i<count;i++){var v=Number((a+i*st).toPrecision(12));if(v<=b+1e-8)add(v,null);}}}
  else if(c.levels!=null)issue='unknown_levels_format';return {values:issue?[]:out,source:source,issue:issue};}
function capLevelValid(cmd,v){return capLevelSpec(cmd).values.some(function(x){return x.v===v;});}
function capAllowed(cmd){var c=capMeta(cmd);if(!c||cache.capStatus!=='ready'||cache.capDevice!==currentCar()||cache.capRole!==(D.car||{}).role||carOnline()===false)return false;var t=(cache.tiles||[]).find(function(x){return x.cmd===cmd;}),m=(cache.cmds||{})[cmd];if((t&&t.enabled===false)||(m&&m.enabled===false))return false;return !!((t&&t.enabled===true)||(m&&m.enabled===true));}
function capCheck(cmd,args){if(cache.capStatus!=='ready'||cache.capDevice!==currentCar()||cache.capRole!==(D.car||{}).role)return L(cache.capStatus==='error'?'Не удалось получить возможности машины':'Обновляем возможности машины');if(carOnline()===false)return L('Машина не на связи');
  if(cmd==='automation_run'){var a=((D.car||{}).automations||[]).find(function(x){return args&&x.id===args.id;});return a&&a.enabled===true?'':L('Действие больше недоступно');}
  if(!capMeta(cmd))return L('Действие больше недоступно');if(!capAllowed(cmd))return disabledReason(capMeta(cmd));if(args&&Object.prototype.hasOwnProperty.call(args,'level')&&!capLevelValid(cmd,args.level))return L('Уровень больше недоступен. Выберите заново.');return '';}
function capNotice(){var state=cache.capStatus;if(state==='error')return '<section class="card cap-notice"><p>'+L('Не удалось получить возможности машины')+'</p><button data-cap-retry="1">'+L('Повторить')+'</button></section>';if(state!=='ready')return '<p class="tiny cap-notice">'+L('Обновляем возможности машины')+'</p>';return '';}
function capRead(){return new Promise(function(resolve,reject){var timer=setTimeout(function(){reject(new Error('capability_timeout'));},8000);Promise.resolve().then(function(){return Promise.all([D.tiles(),D.commands()]);}).then(function(v){clearTimeout(timer);resolve(v);},function(e){clearTimeout(timer);reject(e);});});}
function capFetch(keep){var store=cache,device=currentCar(),role=(D.car||{}).role,rev=tilesRevision,facts=factSigNow();if(store.capPromise)return store.capPromise;store.capStatus='loading';loading.tiles=true;
  var flight=capRead().then(function(pair){if(store!==cache||device!==currentCar())return;if(!Array.isArray(pair[0])||!Array.isArray(pair[1]))throw new Error('invalid_capability_payload');
    if(rev!==tilesRevision||role!==(D.car||{}).role||facts!==factSigNow()){store.capStatus='loading';store.capRetry=true;return;}
    var next=validTiles(pair[0]),cmds=validTiles(pair[1]);
    if(carOnline()===false&&next.length===0&&cmds.length===0&&store.capLast&&store.capLast.device===device&&store.capLast.role===role){store.tiles=store.capLast.tiles;store.cmds=store.capLast.cmds;store.capOfflineCache=true;}
    else{if(!keep||!Array.isArray(store.tiles))store.tiles=next;var map=Object.create(null);cmds.forEach(function(c){map[c.cmd]=c;});store.cmds=map;store.capOfflineCache=false;store.capLast={device:device,role:role,tiles:store.tiles.slice(),cmds:Object.assign(Object.create(null),store.cmds)};}
    store.capModel=null;store.capStatus='ready';store.capDevice=device;store.capRole=role;store.capAt=Date.now();tilesSig=factSigNow();watchCmds(store.cmds||{});
  }).catch(function(){if(store!==cache||device!==currentCar())return;store.capStatus='error';if(!Array.isArray(store.tiles))store.tiles=[];if(!store.cmds)store.cmds=Object.create(null);store.capModel=null;}).then(function(){if(store!==cache||device!==currentCar())return;store.capPromise=null;loading.tiles=false;if(store.capRetry){store.capRetry=false;setTimeout(function(){if(store===cache)loadTiles(true);},0);}if(ready)soft();});store.capPromise=flight;return flight;}
function capZoneControl(key){var z=zoneTiles(key);return z.own.length+z.rel.length>0;}
function capZoneVisible(key){if(capZoneControl(key))return true;var c=D.car||{},i=+key.slice(-1),side=SIDES[i],v=null;if(key==='hood')v=c.hood_open;else if(key==='trunk')v=c.trunk_open;else if(key==='sun')v=c.sunroof_open;else if(key==='portL'||key==='portR')v=portState(key);else if(/^door\d$/.test(key))v=c.doors&&c.doors[side];else if(/^w\d$/.test(key))v=c.windows&&c.windows[side];return typeof v==='boolean'||isNum(v);}
function capHasAroma(){return tiles().some(function(t){return /fragrance|perfume|aroma|аромат/i.test(String(t.node||'')+' '+String(t.cmd||'')+' '+String(t.title||''));})||[1,2,3].some(function(i){return toNum((D.car||{})['perfume_'+i+'_pct'])!==null;});}
function capCategoryIds(){var ids=[];tiles().forEach(function(t){var g=cat(t);if(g==='drive')g='body';if(ids.indexOf(g)<0)ids.push(g);});if(capHasAroma()||['ac_set_temp','cabin_temp'].some(function(k){return isNum((D.car||{})[k]);}))if(ids.indexOf('clim')<0)ids.push('clim');return ['clim','body','win','light','other'].filter(function(k){return ids.indexOf(k)>=0;});}
function capReport(){return {status:cache.capStatus||'unknown',usingCachedOfflineCapabilities:!!cache.capOfflineCache,updatedAt:cache.capAt||null,policy:'Published commands/tiles only. enabled=false is temporary. Unknown presence strings are not interpreted. No model-based equipment guesses.',rawTileCount:(cache.tiles||[]).length,visibleTileCount:tiles().length,categories:capCategoryIds(),commands:Object.keys(capRegistry().commands).map(function(cmd){var c=capMeta(cmd),sp=capLevelSpec(cmd);return {cmd:cmd,node:c.node||null,enabled:capAllowed(cmd),levelSource:sp.source,levelIssue:sp.issue,levels:sp.values.map(function(x){return {value:layoutSafe(x.v,'',0),label:layoutSafe(x.n,'',0)};})};})};}
function capStamp(){document.querySelectorAll('#screen .cseg,#screen .seat-q').forEach(function(e){var max=e.classList.contains('seat-q')?3:4;e.style.gridTemplateColumns='repeat('+Math.max(1,Math.min(max,e.children.length))+',minmax(0,1fr))';});document.querySelectorAll('#screen [data-tile],#sheet [data-tile],#screen [data-command],#sheet [data-command]').forEach(function(el){var t=el.dataset.tile!==undefined?tiles()[+el.dataset.tile]:catalogCommands()[+el.dataset.command];if(!t)return;el.dataset.capCmd=t.cmd;if(el.dataset.level!==undefined){var lv=levelsOf(t.cmd),v=lv&&lv[+el.dataset.level];el.dataset.capValue=v?JSON.stringify(v.v):'__none__';}});}

function tiles() { return capRegistry().tiles; }
