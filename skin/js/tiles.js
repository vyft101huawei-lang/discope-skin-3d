/* DiScope 3D · tiles.js — плитки машины: названия, к какой детали относятся, что сейчас включено. */
// ---------- подпись плитки: машина может отдать в title только действие («Включить») ----------
var SKIN_V = '3.58', SKIN_CHANGES = [{"version": "3.58", "date": "2026-12-04", "text": ["Климат: за задними сиденьями больше нет дыры — добавлена полка, закрывающая пустоту багажника", "Подсветка задних сидений расширена: область совпадает с сиденьем, а не с его частью", "Кнопка DiScope в правом верхнем углу: скин больше не перехватывает касания в этом углу и отпускает захват указателя"]}, {"version": "3.57", "date": "2026-12-04", "text": ["Климат: за задними сиденьями больше нет пустоты — лобовое и заднее стёкла не скрываются, прячется только панорамное стекло в кузове", "Функции, скрытые в «Опции → Настройки → Функции управления», больше не показываются в карточках деталей (сиденья, зоны)", "Подсветка сидений совпадает с самим сиденьем: области водителя, пассажира и задних мест пересчитаны по геометрии Song"]}, {"version": "3.56", "date": "2026-12-04", "text": ["Сборка под BYD YangWang U8 (ветка work/song-plus)", "Полная разборка: двери, окна, капот, распашной багажник, крыша/потолок, люк, шторки, лючки, оси колёс, статичные тормоза", "Климат показывает салон, кузов и бамперы целые"]}, {"version": "3.55", "date": "2026-12-04", "text": ["Сборка под BYD YangWang U7 animated (ветка work/song-plus)", "Сохранены исходные анимации (двери, окна, капот, багажник, спойлер), добавлены люк, шторки, лючки", "Климат показывает салон, кузов и бамперы целые"]}, {"version": "3.54", "date": "2026-12-04", "text": ["Сборка под BYD YangWang U7 (ветка work/song-plus)", "Модель разобрана по общему брифу: двери, окна, капот, багажник, крыша/потолок, панорама, лючки, шторки, оси колёс, статичные тормоза", "Климат показывает салон, кузов и бамперы целые"]}, {"version": "3.53", "date": "2026-12-04", "text": ["Сборка под BYD Han EV 2023 (ветка work/song-plus)", "Модель разобрана: двери, окна, капот, багажник, крыша/потолок, люк, шторки, лючки, оси колёс, статичные тормоза", "Климат показывает салон, кузов и бамперы целые"]}, {"version": "3.52", "date": "2026-12-04", "text": ["Сборка под BYD Song Plus EV 2022 (ветка work/song-plus)", "Модель разобрана по общему брифу: двери, окна, капот, багажник, лючки, люк, шторки, крыша/потолок, оси колёс, статичные тормоза", "Климат показывает салон, машина в кадре целиком"]}, {"version": "3.51", "date": "2026-12-04", "text": ["Климат: кузов, передний и задний бамперы больше не пропадают — в скрываемую часть уходит только стекло крыши", "Проверено на виде сбоку: машина целая, колеса и бамперы на месте"]}, {"version": "3.50", "date": "2026-12-04", "text": ["Климат: машина в кадре целиком — перед и зад больше не обрезаются", "Салон всегда открывается сверху: низкий угол камеры от прошлой модели не наследуется", "Положение машины сохраняется отдельно для каждой модели"]}, {"version": "3.49", "date": "2026-12-04", "text": ["Климат: стекло задней части крыши больше не закрывает салон", "Суппорты стоят на месте при вращении колёс, рисунок дисков читается лучше", "Шторки изогнуты по дуге крыши; ниши лючков глубже, с разъёмом и внутренней панелью"]}, {"version": "3.48", "date": "2026-12-04", "text": ["Климат: убрано стекло задней части крыши, которое закрывало салон и элементы управления", "Для Song Plus Ultra стёкла, запечённые в кузов, скрываются в Климате по флагу паспорта hideGlassInCabin", "Люк и шторки в Климате тоже скрываются, чтобы не перекрывать салон"]}, {"version": "3.47", "date": "2026-12-04", "text": ["Тестовая сборка под BYD Song Plus EV Ultra 2026 (ветка work/song-plus)", "Модель разобрана: двери, окна, капот, багажник, лючки, люк, шторки, крыша и потолок, оси колёс", "Климат показывает салон: крыша и потолок скрываются отдельными деталями", "Линзы фар вынесены в отдельную роль Ext_LampGlass"]}, {"version": "3.46", "date": "2026-12-04", "text": ["Кнопка питания вплотную к левому нижнему углу карточки", "Ось вращения колёс — по фактическому центру сетки: колёса больше не «прыгают»", "Ступени функций перенесены в «Функции управления»: у каждого действия видно, сколько ступеней и какие показывать"]}, {"version": "3.45", "date": "2026-12-04", "text": ["Климат: вид сверху развёрнут — капот слева, багажник справа", "Кнопка питания переехала в нижний левый угол карточки авто", "Подготовка: 1–3 карточки по горизонтали и 1–2 по вертикали, до 6", "Быстрые действия: 1–6 по горизонтали и 1–3 по вертикали, до 18 кнопок", "Колёса и разметка дороги движутся в правильную сторону", "Дорога стала трёхмерной: поворачивается вместе с машиной и уходит под колёса", "Режимы функций: в настройках выбирается, сколько ступеней показывать у каждого действия"]}, {"version": "3.44", "date": "2026-12-04", "text": ["Карточка авто на Главной и Управлении компактнее: машина видна целиком, пустого места меньше", "Приближение к выбранной детали ближе и идёт плавно, без рывков в сторону", "Карточку авто можно масштабировать пинчем; масштаб запоминается, «Вернуть вид» сбрасывает его", "Нижняя панель учитывает боковые безопасные зоны и скругления экрана", "Анимация движения: на Главной машина едет по пустынной дороге, колёса крутятся; включается в настройках", "Палитра акцентов оформления: Полночь, Лазурь, Фиалка, Янтарь, Роза, Изумруд", "В настройках можно выбрать функции, которые показывать на вкладке «Управление»"]}, {"version": "3.42", "date": "2026-12-02", "text": ["Цвет кузова выбирается из палитры: «Управление → Кузов», под схемой машины", "Палитра заводских цветов хранится в паспорте модели (palette), выбранный цвет сохраняется для каждой модели отдельно", "Перекрашивается только кузов: стёкла, фары, хром и салон не меняются; на цвет настоящей машины настройка не влияет"]}, {"version": "3.41", "date": "2026-12-02", "text": ["Модель машины: BYD Song Plus EV Ultra 2026 (автор Levi, лицензия Sketchfab Standard)", "Модель меняется одной командой sh tools/model/build-car.sh <имя>: сетка, текстуры и паспорт подставляются из профиля, код скина не трогается", "Паспорта моделей лежат рядом с профилями: tools/model/profiles/<имя>.car-config.js; есть паспорта Denza Z9GT, Song Plus и YangWang U7", "Требования к новой модели и готовый промт для ИИ-дизайнера — docs/prompt-designer.md"]}, {"version": "3.40", "date": "2026-12-02", "text": ["Добавлена модель BYD Song Plus EV: скин собран под неё в отдельной папке"]}, {"version": "3.37", "date": "2026-12-01", "text": ["Карточки действий больше не дублируются: одна функция показана одной карточкой", "Температуру водителя и пассажира подписывают отдельно: «Температура В» и «Температура П»", "Температуру можно выбирать, даже если шаг в диапазоне не указан"]}, {"version": "3.35", "date": "2026-12-01", "text": ["Зона касания кнопок вкладок и чипов состояния доведена до 44 px без изменения видимых размеров"]}, {"version": "3.33", "date": "2026-11-30", "text": ["Компактная карточка машины на Главной и Управлении: авто видно целиком", "Верхняя строка состояния на Главной свёрнута до значков", "Исправлена команда и подпись дверей: открытая дверь предлагает «Закрыть»"]}, {"version": "3.31", "date": "2026-11-29", "text": ["Числа, зависящие от 3D-модели машины, собраны в одном файле — паспорте модели: модель можно заменить, не правя код скина", "Номер версии в «Диагностике» и в имени файла отчёта берётся из одного места", "Вид и поведение скина не менялись"]}, {"version": "3.30", "date": "2026-11-29", "text": ["Детали машины нажимаются и при открытом окне действий: можно сразу перейти к соседней двери, капоту, колесу", "Камера приближается к выбранной детали; соседние детали остаются в кадре и нажимаются", "Касание больше не поворачивает машину: поворот начинается только после заметного движения пальца", "Касание считывается с самой машины, а не через «клик» браузера — на iPhone клик с пустого слоя не приходит", "Касание мимо машины и окна действий закрывает окно; кнопка под пальцем при этом не срабатывает", "Машина целиком помещается над окном действий, экран при выборе детали не сдвигается", "В «Диагностике» — журнал последних касаний машины и кнопка «Зоны касания»: показывает точками, какая деталь отвечает на касание"]}, {"version": "3.20", "date": "2026-11-29", "text": ["Машина стоит в три четверти спереди слева и сохраняет положение, пока его не изменит владелец; рядом кнопка «Вернуть вид»", "Подписи и линии на карточке машины убраны: нажимаются сами детали — двери, капот, багажник, лючок, стёкла, фары, колёса, сиденья, руль", "Касание детали подсвечивает её и открывает её действия; двойное касание выполняет главное действие сразу", "Двойное касание кузова открывает салон «Климат» и возвращает обратно", "Салон в «Климате» увеличен: в кадре оба ряда сидений, руль и стёкла, капот и багажник — за кадром", "Давление в шине — касанием колеса", "Нижняя панель: названия шести вкладок помещаются целиком", "Раскладка, размеры карточек и кнопок, вкладки и все функции — как в скине 1.72; оформление «Полночь»"]}, {"version": "1.72", "date": "2026-11-29", "text": ["Общий реестр возможностей выбранной машины по плиткам и командам DiScope", "Уровни из levels или диапазона с явным шагом; без подстановки трёх уровней", "Скрытие отсутствующих элементов и пустых категорий; временно заблокированные функции сохраняются", "Проверка команды и уровня перед отправкой, включая сценарии; обновление при смене машины", "Отчёт «Возможности машины», обработка ошибок и повтор загрузки"]}, {"version": "1.71", "date": "2026-11-29", "text": ["Опции и настройки сгруппированы, настройки разделены на отдельные экраны"]}, {"version": "1.70", "date": "2026-11-29", "text": ["Буквенные коды валют"]}, {"version": "1.69", "date": "2026-11-29", "text": ["Раздельные верхний и нижний отступы"]}, {"version": "1.68", "date": "2026-11-29", "text": ["Шестерёнка Опций вместо трёх точек"]}, {"version": "1.67", "date": "2026-11-29", "text": ["Ещё переименовано в Опции"]}, {"version": "1.66", "date": "2026-11-29", "text": ["Настраиваемая нижняя панель"]}, {"version": "1.65", "date": "2026-11-29", "text": ["Выбор валюты, включая UAH; без конвертации"]}, {"version": "1.64", "date": "2026-11-27", "text": ["Высота схемы рассчитывается по всей карточке с переключателем страниц", "Компактная шапка, ручной масштаб с сохранением ширины карточки", "Переключатель системных отступов и диагностика размеров всей карточки"]}, {"version": "1.60", "date": "2026-11-27", "text": ["Нижняя панель: вместо «Сценарии» — «Камера», вместо «Карта» — «Рация»", "«Сценарии» и «Карта» переехали в «Ещё → Сервисы»"]}, {"version": "1.59", "date": "2026-11-27", "text": ["На схеме машины в разделе «Свет» появились кнопки заднего света салона слева и справа"]}, {"version": "1.58", "date": "2026-11-27", "text": ["Обогрев руля больше не показывается включённым, когда он выключен", "Поездки: в итогах за период — кнопки дней, каждая открывает маршрут этого дня на карте", "Свет салона сзади слева и справа получил названия", "Журнал скина сам записывает изменения состояния машины и списка команд"]}, {"version": "1.57", "date": "2026-11-27", "text": ["Кнопка «Движение» больше не открывает окно, которое нельзя закрыть: без Bluetooth рядом с машиной скин только показывает подсказку"]}, {"version": "1.56", "date": "2026-11-27", "text": ["Поездки: в карточке поездки кнопка «Маршрут на карте», в итогах дня — «Маршрут за день на карте»", "Обогрев и вентиляция сидений, массаж и обогрев руля показывают состояние, которое прислала машина", "В «Ещё → Сервисы» кнопка «Движение»"]}, {"version": "1.55", "date": "2026-11-25", "text": ["На «Главной» под схемой машины — версия скина рядом с версией DiScope авто", "Там же версия приложения, если приложение её сообщает", "Выгрузка показывает, где скин искал версию приложения"]}, {"version": "1.54", "date": "2026-11-25", "text": ["В списке «Мои машины» у каждой машины значок связи", "Облачко теперь показывается по соединению с облаком BYD, код ошибки на него не влияет", "В разделе «Облако» добавлена строка «Токен»"]}, {"version": "1.53", "date": "2026-11-25", "text": ["В шапке рядом с названием машины — сила сигнала, четыре деления", "Значок облака появляется, когда облако BYD на связи", "Выгрузка показывает значения блока «Облако»"]}, {"version": "1.52", "date": "2026-11-25", "text": ["Стоимость считается по цене каждой поездки и зарядки из DiScope, как в оригинальной теме", "Если у записи цены нет, берётся общая цена DiScope, затем ручной тариф", "У зарядки со своей ценой стоит пометка"]}, {"version": "1.51", "date": "2026-11-25", "text": ["Если машина не сообщает состояние, скин после успешной команды сам показывает «включено» и анимацию на схеме", "Повторное нажатие на такую кнопку отправляет выключение", "В «Диагностике» появился раздел «Облако»"]}, {"version": "1.50", "date": "2026-11-25", "text": ["Длинное название машины в шапке обрезается и не раздвигает экран", "Шапка не заходит в правый верхний угол, где кнопка DiScope"]}, {"version": "1.49", "date": "2026-11-25", "text": ["Поездки: свой промежуток дат — кнопка «Даты», поля «С» и «По»", "Итоги, список, зарядки, график и пояснение считаются по выбранным датам"]}, {"version": "1.48", "date": "2026-11-25", "text": ["Расход и пробег на одном графике, под каждой датой — кВт·ч на 100 км", "Пояснение к расходу: высокий ли он и из-за чего, по данным поездок"]}, {"version": "1.47", "date": "2026-11-24", "text": ["Режим езды: Эко, Нормал, Спорт — в «Управление → Кузов» и в сценариях", "Кнопка питания узнаёт о климате по плитке приложения и не ждёт зря, если машина молчит", "Сценарий не отправляет уровень, которого у машины больше нет"]}, {"version": "1.46", "date": "2026-11-24", "text": ["Сценарий можно остановить кнопкой, он больше не остаётся «вечно выполняющимся»", "У шага сценария видно, сколько секунд он ждёт ответа", "Журнал скина в «Диагностике»: команды, ответы, ошибки и зависания"]}, {"version": "1.45", "date": "2026-11-22", "text": ["Кнопка питания: если команды «Завести» нет, она включает и выключает климат и ждёт ответа машины", "Стоимость поездок и зарядок берётся из цены DiScope, ручной тариф — запасной", "Выгрузка показывает текущую поездку и цены"]}, {"version": "1.44", "date": "2026-11-22", "text": ["Выгрузка полей показывает все поля машины, незнакомые скину поля и список команд", "В выгрузке видны значения питания и зажигания"]}, {"version": "1.43", "date": "2026-11-21", "text": ["Кнопка питания показывает только то, что сообщила машина, и ждёт её подтверждения", "Команды ждут ответа до 30 секунд, поздний ответ тоже показывается", "Свайпы стали легче и плавнее, соседний раздел едет под пальцем", "Меню «Ещё», «Сведения» и «Диагностика» без повторов", "Добавлен список «Что нового»"]}, {"version": "1.42", "date": "2026-11-20", "text": ["Сценарий останавливается на первой ошибке", "Открытие и отпирание в сценарии идут первыми", "Быстрый старт по ключу включает только климат и температуру"]}, {"version": "1.41", "date": "2026-11-20", "text": ["Статус замков больше не зависает после свайпа", "Экран сам сверяется с данными машины"]}, {"version": "1.40", "date": "2026-11-19", "text": ["Свайп между разделами «Управление»", "Общие карточки сидений и массажа", "Выбор темы и языка"]}];
var BARE = /^(включить|выключить|включение|выключение|вкл|выкл|открыть|закрыть|запустить|остановить|нажать|увімкнути|вимкнути|відчинити|зачинити|turn on|turn off|on|off|open|close|start|stop|enable|disable|toggle|run)$/;
function bare(v) { var x = String(v == null ? '' : v).toLowerCase().replace(/[^a-zа-яёіїєґ ]+/g, ' ').replace(/\s+/g, ' ').trim(); return !x || BARE.test(x); }
function nodeName(t) {
  var cm = cache.cmds || {}, own = cm[t.cmd], n = String(t.node || '');
  if (n === 'ac_temp_main' || n === 'ac_temp_deputy') return '';
  if (!bare(t.node_title)) return String(t.node_title).trim();
  if (own && !bare(own.node_title)) return String(own.node_title).trim();
  if (n) for (var c in cm) if (String(cm[c].node || '') === n && !bare(cm[c].node_title)) return String(cm[c].node_title).trim();
  return '';
}
// точные названия узлов, у которых машина не даёт слов (каталог Denza Z9 GT, 18.11.2026)
var NODEW = {
  electric_trunk: ['Эл. багажник', 'Ел. багажник', 'Power trunk'], electric_spoiler: ['Спойлер', 'Спойлер', 'Spoiler'], driving_mode: ['Режим езды', 'Режим їзди', 'Drive mode'], fragrance_level: ['Аромат', 'Аромат', 'Fragrance'],
  ac_temp_main: ['Температура В', 'Температура В', 'Temp driver'], ac_temp_deputy: ['Температура П', 'Температура П', 'Temp passenger'],
  light_low_beam_cmd: ['Ближний свет', 'Ближнє світло', 'Low beam'], light_high_beam_cmd: ['Дальний свет', 'Дальнє світло', 'High beam'],
  light_inside_left_cmd: ['Свет салона Л', 'Світло салону Л', 'Cabin light L'], light_inside_right_cmd: ['Свет салона П', 'Світло салону П', 'Cabin light R'],
    light_inside_rear_left_cmd: ['Свет салона ЗЛ', 'Світло салону ЗЛ', 'Cabin light RL'], light_inside_rear_right_cmd: ['Свет салона ЗП', 'Світло салону ЗП', 'Cabin light RR'],
  keyless_lock: ['Замки', 'Замки', 'Locks'], keyless_trunk: ['Багажник', 'Багажник', 'Trunk'], keyless_ac: ['Климат', 'Клімат', 'Climate'], windows: ['Окна', 'Вікна', 'Windows']
};
var CODEW = [
  [/massag/, 'Массаж', 'Масаж', 'Massage'], [/memor/, 'Память', 'Пам\u2019ять', 'Memory'], [/lumbar/, 'Поясница', 'Поперек', 'Lumbar'],
  [/heat|warm/, 'Подогрев', 'Підігрів', 'Heat'], [/vent|cool/, 'Вент.', 'Вент.', 'Vent'],
  [/electric_?door|power_?door/, 'Дверь', 'Двері', 'Door'], [/spoiler/, 'Спойлер', 'Спойлер', 'Spoiler'], [/fragrance|aroma|perfume/, 'Аромат', 'Аромат', 'Fragrance'],
  [/low_?beam|dipped|near_?light/, 'Ближний свет', 'Ближнє світло', 'Low beam'], [/high_?beam|main_?beam|far_?light/, 'Дальний свет', 'Дальнє світло', 'High beam'],
  [/rear_?fog|fog_?rear/, 'Задние ПТФ', 'Задні ПТФ', 'Rear fog'], [/fog/, 'ПТФ', 'ПТФ', 'Fog lights'],
  [/hazard|emergenc|warning_?l/, 'Аварийка', 'Аварійка', 'Hazards'], [/drl|daytime/, 'Дневные огни', 'Денні вогні', 'DRL'],
  [/position|parking_?l|side_?l|small_?l|marker|clearance/, 'Габариты', 'Габарити', 'Side lights'],
  [/ambient|atmos|mood/, 'Подсветка', 'Підсвітка', 'Ambient'], [/reading|dome|interior|inside|cabin_?l|room/, 'Свет салона', 'Світло салону', 'Cabin light'],
  [/welcome/, 'Приветствие', 'Привітання', 'Welcome'], [/head_?l|headlamp/, 'Фары', 'Фари', 'Headlights'], [/auto_?l|light_?auto/, 'Авто-свет', 'Авто-світло', 'Auto lights']
];
var QUALW = [[/massage_?level|strength|intens/, 'уровень', 'рівень', 'level'], [/massage_?mode|program/, 'режим', 'режим', 'mode']];
var POSW = { ru: ['В', 'П', 'ЗЛ', 'ЗП'], uk: ['В', 'П', 'ЗЛ', 'ЗП'], en: ['D', 'P', 'RL', 'RR'] };
function codeName(t) {
  var li = langNow() === 'uk' ? 1 : langNow() === 'en' ? 2 : 0, n = String(t.node || '').toLowerCase();
  if (Object.prototype.hasOwnProperty.call(NODEW, n)) return NODEW[n][li];
  var code = (n + ' ' + String(t.cmd || '')).toLowerCase(), w = '', q = '';
  for (var i = 0; i < CODEW.length; i++) if (CODEW[i][0].test(code)) { w = CODEW[i][li + 1]; break; }
  for (var j = 0; j < QUALW.length; j++) if (QUALW[j][0].test(code)) { q = QUALW[j][li + 1]; break; }
  var pos = kind(t).pos, pw = (POSW[langNow()] || POSW.ru)[pos];
  if (!w && /seat/.test(code)) w = langNow() === 'en' ? 'Seat' : langNow() === 'uk' ? 'Сидіння' : 'Сиденье';
  if (!w) return '';
  return (pos !== null && pw ? w + ' ' + pw : w) + (q ? ': ' + q : '');
}
function rawCode(t) { return String(t.node || '') || String(t.cmd || '').toLowerCase().replace(DIRW, '').replace(/^_+|_+$/g, '') || String(t.cmd || ''); }
function baseName(t) {
  var n = String(t.node || '').toLowerCase();
  if (n === 'ac_temp_main' || n === 'ac_temp_deputy') return codeName(t) || rawCode(t).replace(/_+/g, ' ');
  if (!bare(t.title)) return String(t.title).trim();
  var nn = nodeName(t); if (nn) return nn;
  return codeName(t) || rawCode(t).replace(/_+/g, ' ');
}
function nameOf(t) {
  var nm = baseName(t);
  if (!bare(t.title)) return nm;
  var same = tiles().filter(function (x) { return bare(x.title) && baseName(x) === nm; });
  return same.length > 1 && same.indexOf(t) >= 0 ? nm + ' ' + (same.indexOf(t) + 1) : nm;
}
// значок Bluetooth: телефон связан с машиной (car.key_near). На плитках — у команд «с ключом», кроме климата:
// в штатном экране у климата значка нет. Каким путём уйдёт команда, всё равно решает приложение.

var DIRW = /(^|_)(on|off|open|close|lock|unlock|start|stop|enable|disable|up|down|fold|unfold)(?=_|$)/g;
var keyOf = function (t) {
  var n = String(t.node || ''), all = cache.tiles || [];
  if (n && all.filter(function (x) { return String(x.node || '') === n; }).length > 1) return n + ':' + (t.state == null ? String(t.cmd || '') : String(t.cmd || '').toLowerCase().replace(DIRW, '$1*'));
  return String(n || t.cmd || t.title || '');
};
function tileBy(key) { return tiles().find(function (t) { return keyOf(t) === key; }); }

// ---------- какая плитка к какой детали машины (выбираем из каталога машины, своих команд нет) ----------
var SIDES = ['fl', 'fr', 'rl', 'rr'];
function kind(t) {
  // классификация — только по node/cmd/title; факты машины — в factOf()
  var code = (String(t.node || '') + ' ' + String(t.cmd || '')).toLowerCase(), title = String(t.title || '').trim();
  if (bare(title)) title = (title + ' ' + nodeName(t)).trim();
  title = title.toLowerCase();
  var tok = {}; code.split(/[^a-z0-9]+/).forEach(function (x) { if (x) tok[x] = 1; });
  var hay = code + ' ' + title, k = {};
  var pos = null;
  if (tok.rl || tok.lr || (tok.rear && tok.left) || /зад\S*\s+(лев|лів)|сзади слева|rear left/.test(title)) pos = 2;
  else if (tok.rr || (tok.rear && tok.right) || /зад\S*\s+прав|сзади справа|rear right/.test(title)) pos = 3;
  else if (tok.fr || tok.rf || tok.r || tok.passenger || tok.pass || tok.psg || tok.copilot || (tok.front && tok.right) || /пассажир|пасажир|passenger|перед\S*\s+прав/.test(title)) pos = 1;
  else if (tok.fl || tok.lf || tok.l || tok.driver || tok.drv || (tok.front && tok.left) || /водител|водія|driver|перед\S*\s+(лев|лів)/.test(title)) pos = 0;
  k.pos = pos;
  k.drive = /driving_?mode|drive_?mode/.test(code);
  k.heat = /heat|warm|defrost|defog|обогрев|подогрев|підігрів|обігрів/.test(hay);
  k.vent = /vent|cool|вентил/.test(hay);
  k.seat = /seat|сиден|сидін/.test(hay);
  k.steer = /steer|руля|руль|керм/.test(hay);
  k.fg = /windshield|windscreen|front_?defrost|defrost_?front|front_?(window|glass)_?(heat|defrost|defog)|лобов/.test(hay);
  k.rg = !k.fg && /rear_?defrost|defrost_?rear|rear_?glass|rear_?(window|screen)_?(heat|defrost|defog)|heated_?rear_?window|rear window (heat|defrost|defog)|задн\S*\s+ст[её]кл|заднього скла/.test(hay);
  k.trunk = /trunk|tailgate|boot_|багажник/.test(hay);
  k.hood = /hood|bonnet|frunk|капот/.test(hay);
  k.shade = /shade|шторк/.test(hay);
  k.sunroof = !k.shade && (/sunroof/.test(hay) || /(^|\s)люк(\s|$)/.test(title));
  k.cport = /charge_?(port|lid|cap|flap|door)|charge (port|lid|flap|door)|лючок заряд|порт\S* заряд/.test(hay) || !!tok.cp;
  k.fcap = /fuel_?(cap|lid|flap|door)|fuel (cap|lid|flap|door)|бензобак|лючок бак|топливн/.test(hay);
  k.child = !!tok.child || /детск|дитяч|child/.test(title);
  var lockish = !!(tok.lock || tok.unlock || tok.locks || tok.locking || /(^|[^b])lock/.test(code) || /замк|замок|запер|отпер|відімк|блокир|блокув|(^|\s)(un)?locks?(\s|$)/.test(title));
  var win = !k.fg && !k.rg && !k.sunroof && /window|окн|вікн|стеклопод/.test(hay);
  k.winlock = win && lockish;                      // «Блокировка окон» — это не окно и не замок машины
  k.window = win && !k.winlock;
  k.door = !k.fcap && !k.cport && !!(tok.door || tok.doors || /двер/.test(title));
  // замок машины: не детский, не замок багажника / лючка / окон / руля
  k.lock = lockish && !k.child && !k.winlock && !k.trunk && !k.hood && !k.cport && !k.fcap && !k.sunroof && !k.steer && !k.seat;
  if (k.lock) k.door = false;
  k.find = !tok.alarm && /find|horn|flash|найти|знайти|сигнал(?![иі])/.test(hay);
  k.ac = !k.seat && !!(tok.ac || /climate|климат|клімат|кондиц/.test(hay));
  k.acMain = k.ac && !k.heat && !k.vent && !k.steer && !/max|recirc|auto|рецирк|макс/.test(hay);   // это сам климат: факт car.ac_on
  k.mirror = /mirror|зеркал|дзеркал/.test(hay);
  k.lamp = /light|lamp|beam|fog|drl|hazard|свет|світл|фар|птф|габарит|аварийк/.test(hay) && !k.find;
  k.flash = k.find && /flash|blink|вспыш|мигн|моргн|спалах|блим/.test(hay) && !/horn|гудок|сигнал/.test(hay);
  // свет на схеме: ближний / дальний / салон слева и справа
  k.cab = k.lamp && /inside|cabin|interior|reading|dome|room|ambi|atmos|салон|чтен|подсвет|підсвіт/.test(hay);
  k.hi = k.lamp && !k.cab && /high_?beam|main_?beam|far_?light|дальн/.test(hay);
  k.lo = k.lamp && !k.cab && !k.hi;
  k.side = tok.left || /(^|\s)(лев|лів)\S*|\sл$/.test(title) ? 'l' : tok.right || /(^|\s)прав\S*|\sп$/.test(title) ? 'r' : null;
  k.openable = k.trunk || k.hood || k.sunroof || k.window || k.cport || k.fcap || k.door;
  k.icon = k.lock ? 'lock' : k.trunk ? 'trunk' : k.hood ? 'hood' : k.sunroof ? 'sun' : k.window || k.winlock ? 'win' : k.fcap ? 'fuel' : k.cport ? 'ev' :
    k.fg ? 'fg' : k.rg ? 'rg' : k.steer ? 'steer' : k.vent ? 'fan' : k.heat ? 'heat' : k.ac ? 'clim' : k.find ? (k.flash ? 'light' : 'sound') : k.door ? 'door' : k.lamp ? 'light' : k.mirror ? 'spark' : 'sliders';
  k.tone = k.vent || k.ac ? 'cool' : k.heat || k.fg || k.rg ? 'warm' : '';
  // что сделает нажатие — по коду команды; заголовок — только у непарной плитки (state:null)
  var c = String(t.cmd || '').toLowerCase(), ct = {}; c.split(/[^a-z0-9]+/).forEach(function (x) { if (x) ct[x] = 1; });
  var d = null;
  var w = {
    unlock: /unlock/.test(c), lock: !/unlock/.test(c) && /(^|[^b])lock/.test(c),
    open: /open|vent|unfold/.test(c) || !!ct.up, close: /close|shut/.test(c) || !!(ct.fold || ct.down),
    on: !!(ct.on || ct.start || ct.enable || ct.activate), off: !!(ct.off || ct.stop || ct.disable || ct.deactivate)
  };
  if (!w.unlock && !w.lock && !w.open && !w.close && !w.on && !w.off && t.state !== 'on' && t.state !== 'off') {
    var ti = title.replace(/^\s+/, '');
    w.unlock = /^(отпереть|відімкнути|розблок|unlock)/.test(ti); w.lock = /^(запереть|замкнути|заблок|lock\b)/.test(ti);
    w.open = /^(открыть|відчинити|відкрити|open)/.test(ti); w.close = /^(закрыть|зачинити|закрити|close)/.test(ti);
    w.on = /^(включить|увімкнути|turn on|start)/.test(ti); w.off = /^(выключить|вимкнути|turn off|stop)/.test(ti);
  }
  if (k.lock) d = w.unlock || (w.open && !w.close) ? 'unlock' : w.lock || w.close ? 'lock' : null;
  else if (k.openable) d = w.open || w.unlock || w.on ? (w.close || w.off ? null : 'open') : w.close || w.lock || w.off ? 'close' : null;
  else d = w.on && !w.off ? 'on' : w.off && !w.on ? 'off' : null;
  k.dir = d;
  return k;
}
var dirOf = function (t) { return kind(t).dir; };
var B = function (v) { return v === true || v === false ? v : null; };
// заперта ли машина по фактам: car.locked, иначе locks{}
function lockedFact() {
  var c = D.car || {};
  if (c.locked === true || c.locked === false) return c.locked;
  var v = c.locks && typeof c.locks === 'object' ? SIDES.map(function (s) { return c.locks[s]; }).filter(function (x) { return x === true || x === false; }) : [];
  return v.indexOf(false) >= 0 ? false : v.length === SIDES.length ? true : null;   // «заперт» — только если заперты все четыре
}
// факт машины для плитки: true — заперто / открыто / включено, false — нет, null — машина не сказала
function factOf(t) {
  var k = kind(t), c = D.car || {};
  if (k.lock) return k.pos === null ? lockedFact() : B(((c.locks && typeof c.locks === 'object') ? c.locks : {})[SIDES[k.pos]]);
  if (k.trunk) return B(c.trunk_open);
  if (k.hood) return B(c.hood_open);
  if (k.cport) { var id=String(t.node||'')+'_'+String(t.cmd||''); if(portRight(t))return B(portState('portR')); if(/(^|_)(left|l|fl|rl)(_|$)/i.test(id))return B(portState('portL')); return B(c.charge_port_open); }
  if (k.fcap) return B(c.fuel_cap_open);
  if (k.sunroof && !k.shade) return B(c.sunroof_open);
  if (k.door && k.pos !== null) return c.doors ? B(c.doors[SIDES[k.pos]]) : null;
  if (k.window && c.windows && typeof c.windows === 'object') {
    if (k.pos !== null) return isNum(c.windows[SIDES[k.pos]]) ? c.windows[SIDES[k.pos]] > 0 : null;
    var ws = SIDES.map(function (s) { return c.windows[s]; }).filter(isNum);
    return ws.some(function (x) { return x > 0; }) ? true : ws.length === SIDES.length ? false : null;   // «закрыто» — только если известны все четыре
  }
  if (k.acMain) return B(c.ac_on);
  var onOff = function (v) { return v === true || v === false ? v : isNum(v) ? v !== 0 : null; };
  if (k.seat && k.pos !== null && c.seats && typeof c.seats === 'object') {
    var se = c.seats[SIDES[k.pos]]; if (!se || typeof se !== 'object') return null;
    var cd = (String(t.node || '') + ' ' + String(t.cmd || '')).toLowerCase();
    if (/massage/.test(cd)) return onOff(/mode/.test(cd) ? se.massage_mode : se.massage_level);
    if (/armrest/.test(cd)) return onOff(se.armrest_heat);
    if (k.vent) return onOff(se.vent);
    if (k.heat) return onOff(se.heat);
  }
  return null;
}
// что сейчас по самой плитке ('on' — заперто / открыто / включено) — её state.
// Только у замка cmd главнее: плитка, которая предлагает «Отпереть», означает запертую машину
function tileNow(t) {
  if (t.state !== 'on' && t.state !== 'off') return null;
  var k = kind(t);
  if (k.lock && k.dir) return k.dir === 'unlock' ? 'on' : 'off';
  return t.state;
}
// что сейчас на самом деле: факт машины, потом плитка
var assumed = Object.create(null), ASSUME_MS = 30 * 60000;
function assumeKey(t) { return currentCar() + '|' + (String(t.node || '') || String(t.cmd || '')); }
function assumeGet(t) {
  var key = assumeKey(t), a = assumed[key]; if (!a) return null;
  if (Date.now() - a.at > ASSUME_MS || t.state !== a.base || (t.needs === 'acc' && (D.car || {}).ign === 0) || carOnline() === false) { delete assumed[key]; return null; }
  return a;
}
function assumeSet(t, cmd, args) {
  var k = kind(t); if (k.lock || k.find || k.flash || k.drive || factOf(t) !== null || (t.state !== 'on' && t.state !== 'off')) return;
  var v = /(_off|_close)$/.test(cmd) ? 'off' : /(_on|_open)$/.test(cmd) ? 'on' : (nowOf(t) === 'on' ? 'off' : 'on');
  if (args && isNum(args.level) && k.shade) v = args.level > 0 ? 'on' : 'off';
  if (v === t.state) { delete assumed[assumeKey(t)]; return; }
  assumed[assumeKey(t)] = { v: v, at: Date.now(), base: t.state };
  logAdd('ui', (t.node || cmd) + ': считаем «' + v + '» по команде ' + cmd);
}
function effCmd(t) {
  var c = String(t.cmd || ''), f = factOf(t), a = f === null ? assumeGet(t) : null, on = f !== null ? f : a ? a.v === 'on' : null;
  if (on === null) return c;
  var sw = on ? c.replace(/_on$/, '_off').replace(/_open$/, '_close') : c.replace(/_off$/, '_on').replace(/_close$/, '_open');
  var m = sw !== c && cache.cmds && cache.cmds[sw];
  return m && canUse(m) ? sw : c;
}
function nowOf(t) { var f = factOf(t); if (f === true) return 'on'; if (f === false) return 'off'; var a = assumeGet(t); return a ? a.v : tileNow(t); }
var isOn = function (t) { return nowOf(t) === 'on'; };
function iconOf(t) { var k = kind(t); return k.lock ? (nowOf(t) === 'off' ? 'unlock' : 'lock') : k.icon; }
function stateWord(t) { var w = stateWord0(t); return w !== '—' && factOf(t) === null && assumeGet(t) ? w + ' · ' + L('по команде') : w; }
function stateWord0(t) {
  var k = kind(t), n = nowOf(t);
  if (!n) return '—';
  if (k.lock) return k.pos === null ? L(n === 'on' ? 'заперты' : 'отперты') : L(n === 'on' ? 'заперта' : 'отперта');   // все замки / одна дверь (§7)
  if (k.openable) return n === 'on' ? L('открыто') : L('закрыто');
  return n === 'on' ? L('включено') : L('выключено');
}
// глагол — то, что сделает cmd; нет слова в cmd — обратное state плитки (не факта: нажатие переключает плитку)
function verb(t) {
  var k = kind(t), d = dirOf(t);
  var ec = effCmd(t); if (ec !== t.cmd) { d = /_off$/.test(ec) ? 'off' : /_close$/.test(ec) ? 'close' : /_on$/.test(ec) ? 'on' : 'open'; if (k.openable) d = d === 'on' ? 'open' : d === 'off' ? 'close' : d; }
  if (d) return L({ unlock: 'Отпереть', lock: 'Запереть', open: 'Открыть', close: 'Закрыть', on: 'Включить', off: 'Выключить' }[d]);
  var n = tileNow(t);
  if (!n) return L('Нажать');
  if (k.lock) return n === 'on' ? L('Отпереть') : L('Запереть');
  if (k.openable) return n === 'on' ? L('Закрыть') : L('Открыть');
  return n === 'on' ? L('Выключить') : L('Включить');
}
var pick = function (fn) { return tiles().filter(function (t) { return fn(kind(t)); }); };
// плитка замка: если их несколько (непарные «Запереть» / «Отпереть») — та, что нужна по факту; не знаем — «Запереть»
function lockTile() {
  var l = pick(function (k) { return k.lock && k.pos === null; });
  if (l.length < 2) return l[0] || null;
  var f = lockedFact(), want = f === true ? 'unlock' : 'lock';
  return l.find(function (t) { return dirOf(t) === want; }) || l.find(function (t) { return t.state === 'on' || t.state === 'off'; }) || l[0];
}
// заперта ли сейчас: факт, иначе плитка замка
function lockedNow() {
  var f = lockedFact(); if (f !== null) return f;
  var lt = lockTile(), n = lt ? tileNow(lt) : null;
  return n === 'on' ? true : n === 'off' ? false : null;
}
function seatTiles(i){return tiles().filter(function(t){var k=kind(t);return k.seat&&k.pos===i&&(k.heat||k.vent||isMassage(t));});}
function zoneTiles(key) {
  var i = +key.slice(-1), own = [], rel = [];
  if (key === 'hood') own = pick(function (k) { return k.hood; });
  else if (key === 'trunk') own = pick(function (k) { return k.trunk; });
  else if (key === 'portL') own = tiles().filter(function(t){var c=D.car||{},explicit=/(^|_)(left|l|fl|rl)(_|$)/i.test(String(t.node||'')+'_'+String(t.cmd||''));return kind(t).cport&&!portRight(t)&&(explicit||!('charge_port_l' in c||'charge_port_r' in c));});
  else if (key === 'portR') own = tiles().filter(function(t){return kind(t).cport&&portRight(t)||kind(t).fcap&&(D.car||{}).hybrid===true;});
  else if (key === 'fg') own = pick(function (k) { return k.fg; });
  else if (key === 'rg') own = pick(function (k) { return k.rg; });
  else if (key === 'win') own = pick(function (k) { return k.window || k.sunroof; });
  else if (key === 'steer') own = pick(function (k) { return k.steer && !k.seat; });
  else if (key === 'mirror') own = pick(function (k) { return k.mirror && k.heat; });
  else if (key === 'sun') own = pick(function (k) { return k.sunroof; });
  else if (key === 'shadeF') own = tiles().filter(function (t) { return t.node === 'sunshade_front'; });
  else if (key === 'shadeR') own = tiles().filter(function (t) { return t.node === 'sunshade_rear'; });
  else if (key === 'climate') own = pick(function (k) { return k.acMain; }).slice().sort(function (a,b) { return (canUse(b) ? 1 : 0) - (canUse(a) ? 1 : 0) || (b.needs === 'key' ? 1 : 0) - (a.needs === 'key' ? 1 : 0); });
  else if (key === 'lampLo') own = pick(function (k) { return k.lo; });
  else if (key === 'lampHi') own = pick(function (k) { return k.hi; });
  else if (key === 'cabL') own = pick(function (k) { return k.cab && k.side !== 'r' && !(k.pos >= 2); });
  else if (key === 'cabRL') own = pick(function (k) { return k.cab && k.pos === 2; });
  else if (key === 'cabRR') own = pick(function (k) { return k.cab && k.pos === 3; });
  else if (key === 'cabR') own = pick(function (k) { return k.cab && k.side === 'r' && !(k.pos >= 2); });
  else if (key === 'flash') own = pick(function (k) { return k.find && k.flash; });
  else if (key === 'find') own = pick(function (k) { return k.find && !k.flash; });
  else if (/^w\d$/.test(key)) own = pick(function (k) { return k.window && (k.pos === i || k.pos === null); });
  else if (key.slice(0, 4) === 'door') {
    own = pick(function (k) { return k.door && k.pos === i; });
    rel = pick(function (k) { return k.lock || (k.door && k.pos === null) || (k.window && (k.pos === i || k.pos === null)); });
  } else if (key.slice(0, 4) === 'seat') {
    own = seatTiles(i);
  }
  var shown = function (t) { return typeof ctlHidden !== 'function' || ctlHidden().indexOf(String(t.node || t.cmd || '')) < 0; };
  return { own: own.filter(shown), rel: rel.filter(shown) };
}

