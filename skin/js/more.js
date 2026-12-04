/* DiScope 3D · more.js — окно «Опции»: настройки, доступ, уведомления, мои машины. */
// ---------- экран «Ещё» ----------
function link(label, attr, icon) { return '<button class="row" ' + attr + '>' + (icon ? I(icon, 20) : '') + '<span class="k">' + L(label) + '</span><span class="go">' + I('chev', 20) + '</span></button>'; }
function fc(label, attr, icon) { return '<button class="fc" ' + attr + '>' + I(icon, 22) + '<b>' + L(label) + '</b></button>'; }
function textVal(v) { return has(v) ? esc(v) : '—'; }
var ROLE = { family: 'семья', guest: 'гость', owner: 'владелец', admin: 'администратор' };
function roleName(role) { return Object.prototype.hasOwnProperty.call(ROLE, role) ? esc(L(ROLE[role])) : textVal(role); }
function switchVal(v, yes, no) { return v === true ? esc(L(yes)) : v === false ? esc(L(no)) : '—'; }

function lvSummary(){var n=0,h=0;catalogCommands().forEach(function(c){var lv=levelsOf(c.cmd)||[];if(lv.length>1){n+=lv.length;h+=lv.length-lvVisibleCount(c.cmd);}});return n?(h?h+' '+L('скрыто'):L('все')):'—';}
function settingsHead(title){return '<button class="row page-back" data-sub="settings">'+I('back',20)+'<span class="k">'+L('Назад')+'</span></button><h3 class="sub-h">'+L(title)+'</h3>';}
function settingsRow(title,target,icon,value){return '<button class="row settings-row" data-sub="'+target+'">'+I(icon,20)+'<span class="k">'+L(title)+'</span>'+(value?'<span class="v">'+esc(value)+'</span>':'')+'<span class="go">'+I('chev',18)+'</span></button>';}
function settingsToggleRow(title,desc,yes,attr){return '<button class="row" '+attr+' role="switch" aria-checked="'+yes+'"><span class="k">'+L(title)+(desc?'<small>'+L(desc)+'</small>':'')+'</span><span class="check'+(yes?' yes':'')+'">'+(yes?I('check',16):'')+'</span></button>';}
function settingsGroup(title,html){return html?'<div class="sec"><span>'+L(title)+'</span></div><section class="card extra-data settings-group">'+html+'</section>':'';}
function c3HomeBadgesSummary(){var g=C3_HOME_GROUPS,o=[];Object.keys(g).forEach(function(k){if(c3HomeBadges[k]!==false)o.push(L(g[k]));});return o.length?o.join(', '):L('Скрыты');}
function screenSettings(){var lang={ru:'Русский',uk:'Українська',en:'English'};return subHead('Настройки')+settingsGroup('Интерфейс',settingsRow('Оформление','settings-appearance','gear',L(ACCENTS[accentNow()]))+settingsRow('Язык','settings-language','book',langPref?(lang[langPref]||langPref):L('Авто'))+settingsRow('Нижняя панель','navigation','sliders',String(navVisible().length))+settingsRow('Экран и отступы','settings-screen','sliders',layoutScale+'%')+settingsRow('Отображение элементов','settings-c3badges','sliders',c3HomeBadgesSummary())+settingsRow('Анимация движения','settings-motion','sliders',c3DriveOn()?L('Вкл'):L('Выкл'))+settingsRow('Карточки Главной','settings-cards','sliders',prepCols+'×'+prepRows+' · '+quickCols+'×'+rows)+settingsRow('Режимы функций','settings-lv','sliders',lvSummary())+settingsRow('Функции управления','settings-ctlpick','sliders',ctlVisibleCount()+'/'+tiles().length))+settingsGroup('Расчёты',settingsRow('Валюта и тариф','settings-currency','sliders',cur()||L('Авто')))+settingsGroup('Приложение',link('Настройки DiScope','data-open="settings"','gear')+settingsRow('Аккаунт','settings-account','user',''));}
function screenSettingsDetail(){var me=D.me||{};if(sub==='settings-language')return settingsHead('Язык')+'<section class="card"><div class="seg lang-seg">'+choiceButtons([['','Авто'],['ru','Русский'],['uk','Українська'],['en','English']],langPref,'lang')+'</div></section>';if(sub==='settings-appearance')return settingsHead('Оформление')+'<section class="card"><h3>'+L('Цветовая гамма')+'</h3><p class="hint">'+L('Тёмная основа «Полночь»; акцент меняет свет, кнопки и выбранные элементы.')+'</p><div class="accent-pal">'+
  Object.keys(ACCENTS).map(function(k){return '<button data-accent="'+k+'" class="'+(accentNow()===k?'on':'')+'" style="--sw:'+ACCENT_HEX[k]+'" aria-label="'+esc(L(ACCENTS[k]))+'" title="'+esc(L(ACCENTS[k]))+'"></button>';}).join('')+'</div><p class="hint">'+esc(L(ACCENTS[accentNow()]))+'</p></section>';if(sub==='settings-currency')return settingsHead('Валюта и тариф')+'<section class="card">'+currencyTools()+'</section><section class="card extra-data">'+row('Общая цена DiScope',appPrice()!==null?num(appPrice(),2,true)+' '+esc(cur()):'—')+row('Ручной тариф',isNum(tariff.p)?num(tariff.p,2,true)+' '+esc(currencyCode(tariff.c)):'—')+link('Изменить ручной тариф','data-tariff="1"','sliders')+'</section>';if(sub==='settings-account')return settingsHead('Аккаунт')+'<section class="card extra-data">'+row('Имя',textVal(me.name))+row('Почта',textVal(me.email))+link('Аккаунт и выход','data-open="account"','user')+'</section>';if(sub==='settings-c3badges'){var g=C3_HOME_GROUPS;return settingsHead('Элементы на Главной')+'<section class="card"><p class="hint">'+L('Выберите, что показывать на схеме авто на Главной')+'</p>'+Object.keys(g).map(function(k){return settingsToggleRow(g[k],'',c3HomeBadges[k]!==false,'data-c3group="'+k+'"');}).join('')+'</section>';}
if(sub==='settings-lv'){var cs=catalogCommands().filter(function(c){var lv=levelsOf(c.cmd);return lv&&lv.length>1;});var hh='<p class="hint">'+L('Выберите, сколько ступеней показывать у каждого действия. Скрытые ступени остаются в приложении.')+'</p>';if(!cs.length)hh+='<p class="hint">'+L('У этой машины нет действий со ступенями')+'</p>';cs.forEach(function(c){var lv=levelsOf(c.cmd),nm=(tiles().filter(function(t){return t.cmd===c.cmd;})[0]||{}).title||c.title||c.cmd;hh+='<div class="sec"><span>'+esc(nm)+'</span></div><section class="card"><div class="lvl">'+lv.map(function(x,j){var on=!lvHidden(c.cmd,j);return '<button data-lvhide="'+esc(c.cmd)+'|'+j+'" class="'+(on?'on':'off')+'" aria-pressed="'+on+'">'+esc(x.n)+'</button>';}).join('')+'</div></section>';});return settingsHead('Режимы функций')+hh;}
if(sub==='settings-cards'){var seg=function(attr,n,cur){var h='<div class="seg">';for(var i=1;i<=n;i++)h+='<button data-'+attr+'="'+i+'" class="'+(cur===i?'on':'')+'">'+i+'</button>';return h+'</div>';};return settingsHead('Карточки Главной')+'<div class="sec"><span>'+L('Подготовка')+'</span></div><section class="card"><h3>'+L('По горизонтали')+'</h3>'+seg('prepcol',3,prepCols)+'<h3 style="margin-top:10px">'+L('По вертикали')+'</h3>'+seg('preprow',2,prepRows)+'<p class="hint">'+L('До 6 карточек: 1–3 по горизонтали, 1–2 по вертикали.')+'</p></section>'+'<div class="sec"><span>'+L('Быстрые действия')+'</span></div><section class="card"><h3>'+L('По горизонтали')+'</h3>'+seg('qcol',6,quickCols)+'<h3 style="margin-top:10px">'+L('По вертикали')+'</h3>'+seg('qrow',3,rows)+'<p class="hint">'+L('До 18 кнопок: 1–6 по горизонтали, 1–3 по вертикали.')+'</p></section>';}
if(sub==='settings-motion')return settingsHead('Анимация движения')+'<section class="card"><p class="hint">'+L('Машина на Главной едет по дороге: крутятся колёса, бегут полосы. Выключите, чтобы экономить батарею.')+'</p>'+settingsToggleRow('Анимация движения','',c3DriveOn(),'data-c3drive="'+(c3DriveOn()?'0':'1')+'"')+'</section>';
if(sub==='settings-ctlpick'){var names={clim:'Климат',body:'Кузов',win:'Окна и люк',light:'Свет',other:'Прочее'},order=['clim','body','win','light','other'],h='<p class="hint">'+L('Выберите функции, которые показывать на вкладке «Управление». Остальные останутся в приложении.')+'</p>';var hid=ctlHidden();order.forEach(function(g){var arr=tiles().filter(function(t){return cat(t)===g;});if(!arr.length)return;h+='<div class="sec"><span>'+L(names[g])+'</span></div><section class="card extra-data">'+arr.map(function(t){var n=String(t.node||t.cmd||''),on=hid.indexOf(n)<0;return '<button class="row" data-ctlhide="'+esc(n)+'" role="switch" aria-checked="'+on+'">'+I(kind(t).icon,20)+'<span class="k">'+esc(nameOf(t))+'</span><span class="check'+(on?' yes':'')+'">'+(on?I('check',16):'')+'</span></button>';}).join('')+'</section>';});return settingsHead('Функции управления')+h+'<section class="card"><button class="btn" data-ctlreset="1">'+L('Показать все функции')+'</button></section>';}
return '';}
function optionsItem(id){var x=navItem(id);if(!navAllowed(x))return '';var attrs=navAttr(x);if(id==='motion'&&(D.car||{}).key_near!==true)attrs+=' style="opacity:.55"';return link(x[1],attrs,x[2]);}
function optionsGroup(title,ids,hidePinned){return settingsGroup(title,ids.filter(function(id){return !hidePinned||navOrder.indexOf(id)<0;}).map(optionsItem).join(''));}
function screenMore(){if(sub==='settings')return screenSettings();if(sub==='settings-screen')return '';if(String(sub||'').indexOf('settings-')===0)return screenSettingsDetail();if(sub==='navigation')return navEditor();if(sub==='access')return screenAccess();if(sub==='notify')return screenNotify();if(sub==='cars')return screenCars();if(sub==='info')return screenInfo();if(['diagnostics','equipment','aboutcar','cameras'].indexOf(sub)>=0)return screenExtra(sub);if(sub==='allsections')return subHead('Все разделы')+settingsGroup('Разделы',NAV_ITEMS.filter(function(x){return x[0]!=='more'&&x[0]!=='addcar'&&navAllowed(x);}).map(function(x){return optionsItem(x[0]);}).join(''));return '<h3 class="sub-h options-title">'+L('Опции')+'</h3>'+optionsGroup('Сервисы',['scn','map','camera','radio'],true)+optionsGroup('Автомобиль',['cars','info','diagnostics','manual'],false)+optionsGroup('Доступ и связь',['key','motion','access','notify'],false)+optionsGroup('Приложение',['settings','aboutcar'],false)+'<section class="card extra-data">'+link('Все разделы','data-sub="allsections"','more')+'</section>';}


function subHead(title) { return back() + '<h3 class="sub-h">' + L(title) + '</h3>'; }
function back() { var parent=sub==='navigation'||String(sub||'').indexOf('settings-')===0?'settings':''; return '<button class="row" data-sub="'+parent+'" style="border:0;color:var(--ac)">' + I('back', 20) + '<span class="k">' + L('Назад') + '</span></button>'; }
function lazy(key, fn, empty) {
  if (loading[key]) return;
  loading[key] = true;
  var store = cache, inFlight = loading, device = currentCar(), revision = accessRevision, carsRev = carsRevision;
  var done = function (r) {
    if (store !== cache || device !== currentCar() || (key === 'access' && (!ownsAccess() || revision !== accessRevision))) return;
    if (key === 'cars' && carsRev !== carsRevision) { inFlight[key] = false; return; }
    store[key] = r || empty; inFlight[key] = false; soft();
  };
  Promise.resolve().then(function () { return store === cache && device === currentCar() ? fn() : null; }).then(done, function () { done(empty); });
}
function screenAccess() {
  if (!ownsAccess()) return back() + '<p class="hint">—</p>';
  if (!cache.access) { lazy('access', function () { return ownsAccess() ? D.access() : null; }, {}); return back() + '<p class="hint">' + L('Загрузка…') + '</p>'; }
  var list = Array.isArray(cache.access) ? cache.access : null;
  return back() + '<section class="card"><h3>' + L('Семья и гости') + '</h3>' +
    (list && list.length ? list.map(function (p, i) {
      p = p || {};
      var perms = Array.isArray(p.perms) ? (p.perms.length ? p.perms.map(textVal).join(', ') : L('Нет дополнительных прав')) : '—';
      return '<div class="row"><span class="k">' + textVal(p.name) + '<small>' + roleName(p.role) + ' · ' + L('Срок доступа') + ': ' + textVal(when(p.until)) +
        '<br>' + L('Права') + ': ' + perms + '</small></span>' + (has(p.uid) ? '<button class="rm" data-revoke="' + i + '">' + L('Отозвать') + '</button>' : '') + '</div>';
    }).join('') : '<p class="hint">' + (list ? L('Пока только вы') : '—') + '</p>') +
    '<button class="btn p" data-invite="family">' + I('users', 20) + L('Пригласить в семью') + '</button>' +
    '<button class="btn" data-invite="guest">' + L('Пустить гостя на сутки') + '</button>' +
    link('Открыть в DiScope', 'data-open="access"', 'users') + '</section>';
}
function screenNotify() {
  if (!cache.notify) { lazy('notify', function () { return D.notify.get(); }, { events: [], all: [] }); return back() + '<p class="hint">' + L('Загрузка…') + '</p>'; }
  var on = Array.isArray(cache.notify.events) ? cache.notify.events : null, all = Array.isArray(cache.notify.all) ? cache.notify.all : [];
  return back() + '<section class="card"><h3>' + L('Уведомления') + '</h3>' + (all.length ? all.map(function (e, i) {
    e = e || {};
    if (!on || !has(e.id)) return row('Уведомления', textVal(e.title));
    var yes = on.indexOf(e.id) >= 0;
    return '<button class="row" data-ev="' + i + '" role="switch" aria-checked="' + yes + '"><span class="k">' + textVal(has(e.title) ? e.title : e.id) + '</span><span class="check' + (yes ? ' yes' : '') + '">' + (yes ? I('check', 16) : '') + '</span></button>';
  }).join('') : '<p class="hint">—</p>') + link('Открыть в DiScope', 'data-open="notify"', 'bell') + '</section>';
}
function carImage(pic) {
  if (typeof pic !== 'string' || !pic) return '';
  return '<img alt="" src="' + esc(pic) + '" style="width:44px;height:32px;object-fit:contain" loading="lazy">';
}
function screenCars() {
  if (!cache.cars) { lazy('cars', function () { return D.cars(); }, []); return back() + '<p class="hint">' + L('Загрузка…') + '</p>'; }
  var cur = (D.car || {}).device, list = Array.isArray(cache.cars) ? cache.cars : [];
  return back() + '<section class="card"><h3>' + L('Мои машины') + '</h3>' + list.map(function (c, i) {
    c = c || {};
    var current = has(c.device) && c.device === cur, pic = c.pic || (current ? (D.car || {}).pic : null), tag = has(c.device) ? 'button' : 'div';
    return '<' + tag + ' class="row"' + (has(c.device) ? ' data-car="' + i + '"' : '') + '>' + carImage(pic) + '<span class="k"' + (current ? ' style="color:var(--ac)"' : '') + '>' + textVal(c.name || c.model) + carSigHtml(c, current) +
      '<small>' + switchVal(c.online, 'на связи', 'нет связи') + ' · ' + dash(c.soc, '%', 0) + ' · ' + roleName(c.role) +
      (c.online === false ? ' · ' + textVal(when(c.last_seen)) : '') + (c.charging === true ? ' · ' + L('Заряжается') : c.plugged === true ? ' · ' + L('Кабель подключён') : '') +
      '<br>' + L('Модель') + ': ' + textVal(c.model) + ' · ' + L('Код модели') + ': ' + textVal(c.model_id) + ' · ' + L('Код марки') + ': ' + textVal(c.brand_id) + '</small></span>' +
      (current ? '<span class="go">' + I('check', 20) + '</span>' : '') + '</' + tag + '>';
  }).join('') + (list.length ? '' : '<p class="hint">—</p>') + link('Добавить машину', 'data-open="add_car"', 'plus') + '</section>';
}

