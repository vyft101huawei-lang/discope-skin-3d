/* DiScope 3D · carflat.js — запасная плоская схема машины (из 1.72): показывается, если 3D на телефоне не запустилось. */
function carSvgFlat(mode) {
  var c = D.car || {}, o = '', sel = sheet && sheet.t === 'zone' ? sheet.key : null, m = mode || 'home';
  var SHOW = { home: /^(hood|trunk|door\d|port[LR]|fg|rg|seat\d|climate)$/, body: /^(hood|trunk|door\d|port[LR])$/, clim: /^(fg|rg|seat\d|steer|mirror|climate)$/, win: /^(w\d|sun|shadeF|shadeR)$/, light: /^(lampLo|lampHi|cabL|cabR|cabRL|cabRR|flash|find)$/, battery: /^$/ }[m];
  var doors = c.doors || {}, wins = c.windows || {};
  var hot = function (key, inner) {
    if(!SHOW.test(key)||!capZoneControl(key))return '<g class="cap-readonly" pointer-events="none">'+inner+'</g>';
    var st = zoneState(key);
    return '<g class="hot' + (sel === key ? ' sel' : '') + '" data-zone="' + key + '" role="button" tabindex="0" aria-label="' + esc(zoneName(key) + ': ' + st[0]) + '">' + inner + '</g>';
  };
  var badge = function (x, y, ic, on, col) { return '<g class="badge' + (on ? ' on' : '') + '" style="--bc:' + col + '"><circle cx="' + x + '" cy="' + y + '" r="12" class="bg"/>' + SI(ic, x - 7, y - 7, 14, on ? col : '#d6e4ec') + '</g>'; };
  // подпись: имя + состояние, линия к детали
  var label = function (key, x, y, anchor, tx, ty, nohit, nm, hh) {
    if(!SHOW.test(key)||!capZoneVisible(key))return '';
    var st = zoneState(key), left = anchor === 'end', mid = anchor === 'middle';
    var line = mid ? (tx != null ? '<path class="ll" d="M' + x + ' ' + (y + 18) + 'L' + tx + ' ' + ty + '"/>' : '') : tx == null ? '' : '<path class="ll" d="M' + (left ? x + 5 : x - 5) + ' ' + (y + 4) + 'H' + (left ? 112 : 248) + 'L' + tx + ' ' + ty + '"/>';
    var txt = '<text x="' + x + '" y="' + y + '" text-anchor="' + anchor + '"><tspan class="ln" x="' + x + '">' + esc(nm ? L(nm) : zoneName(key)) + '</tspan><tspan class="ls ' + st[1] + '" x="' + x + '" dy="13">' + esc(st[0]) + '</tspan></text>';
    return line + (mid || nohit ? '' : '<rect class="hit" x="' + (left ? -10 : 262) + '" y="' + (y - (hh ? 18 : 25)) + '" width="108" height="' + (hh || 58) + '" rx="8"/>') + txt;
  };

  o += '<defs>' +
    '<linearGradient id="paint" x1="0" x2="1"><stop offset="0" stop-color="#0d151c"/><stop offset=".18" stop-color="#3b4b57"/><stop offset=".34" stop-color="#1c2731"/><stop offset=".5" stop-color="#151e26"/><stop offset=".66" stop-color="#1c2731"/><stop offset=".82" stop-color="#3b4b57"/><stop offset="1" stop-color="#0d151c"/></linearGradient>' +
    '<linearGradient id="paintV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>' +
    '<linearGradient id="glass2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2d4b62"/><stop offset=".45" stop-color="#0a1620"/><stop offset="1" stop-color="#1b3346"/></linearGradient>' +
    '<radialGradient id="warmG"><stop offset="0" stop-color="#ffb26b" stop-opacity=".95"/><stop offset="1" stop-color="#ff7a2e" stop-opacity=".15"/></radialGradient>' +
    '<radialGradient id="coolG"><stop offset="0" stop-color="#9fd6ff" stop-opacity=".9"/><stop offset="1" stop-color="#3a8fd6" stop-opacity=".15"/></radialGradient>' +
    '<radialGradient id="floor" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#3ddbc0" stop-opacity=".16"/><stop offset="1" stop-color="#3ddbc0" stop-opacity="0"/></radialGradient>' +
    '<filter id="blur6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>' +
    '<filter id="blur2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter></defs>';
  o += '<ellipse cx="180" cy="180" rx="150" ry="190" fill="url(#floor)"/>';
  o += '<ellipse cx="180" cy="186" rx="80" ry="176" fill="#000" opacity=".5" filter="url(#blur6)"/>';
  var wheel = function (x, y) { return '<rect x="' + x + '" y="' + y + '" width="15" height="46" rx="6" fill="#05080b"/><rect x="' + (x + 3) + '" y="' + (y + 5) + '" width="9" height="36" rx="4" fill="#28333b"/>'; };
  o += wheel(108, 54) + wheel(237, 54) + wheel(108, 256) + wheel(237, 256);
  var bodyMode = m === 'home' || m === 'body';
  if (bodyMode && lockedNow() === false) o += '<g class="pul" pointer-events="none"><path d="' + BODY + '" fill="none" stroke="#ff9d42" stroke-width="11" stroke-opacity=".18"/><path d="' + BODY + '" fill="none" stroke="#ff9d42" stroke-width="6" stroke-opacity=".3"/></g><path d="' + BODY + '" fill="none" stroke="#ffb26b" stroke-width="2.2"/>';
  o += '<path d="M118 126C106 120 99 122 98 129C102 134 111 134 118 132Z" fill="url(#paint)" stroke="#5d7180" stroke-width=".8"/><path d="M242 126C254 120 261 122 262 129C258 134 249 134 242 132Z" fill="url(#paint)" stroke="#5d7180" stroke-width=".8"/>';
  o += '<path d="' + BODY + '" fill="url(#paint)" stroke="#6f8796" stroke-opacity=".7" stroke-width="1.1"/><path d="' + BODY + '" fill="url(#paintV)"/>';
  o += '<path d="M128 40C124 70 123 100 124 130M232 40C236 70 237 100 236 130M124 236C123 262 124 290 129 322M236 236C237 262 236 290 231 322" fill="none" stroke="#9fb5c3" stroke-opacity=".35" stroke-width="1.2"/>';

  // капот (деталь и подпись — одна большая кнопка)
  var hOpen = bodyMode && c.hood_open === true;
  o += '<path d="M138 38C152 31 208 31 222 38L228 102H132Z" fill="#05090d"/>';
  if (hOpen) o += '<rect x="146" y="46" width="68" height="44" rx="6" fill="#141d24" stroke="#2b3a45"/><path d="M152 56h56M152 66h56M152 76h56" stroke="#24323c" stroke-width="3"/>';
  o += hot('hood', '<rect class="hit" x="126" y="-28" width="108" height="127" rx="8"/>' +
    '<g style="transform:translateY(' + (hOpen ? -22 : 0) + 'px) scaleY(' + (hOpen ? .82 : 1) + ');transform-box:fill-box;transform-origin:50% 0"><path d="M136 36C150 28 210 28 224 36L230 104H130Z" fill="url(#paint)" stroke="' + (hOpen ? '#ffb26b' : '#7f97a6') + '" stroke-width="' + (hOpen ? 1.8 : 1) + '" stroke-opacity="' + (hOpen ? 1 : .6) + '"/><path d="M160 40L157 100M200 40L203 100" stroke="#9fb5c3" stroke-opacity=".3"/></g>' +
    (bodyMode&&capZoneControl('hood') ? badge(180, 70, 'hood', hOpen, '#ffb26b') : '') + label('hood', 180, -14, 'middle'));
  var lampOn = m === 'light' && pick(function (k) { return k.lamp && !k.cab; }).some(isOn);
  var cabOn = m === 'light' && pick(function (k) { return k.cab; }).some(isOn);
  if (lampOn) o += '<path d="M118 28L102 -2H258L242 28Z" fill="url(#floor)" opacity=".85" pointer-events="none"/>';
  o += '<g pointer-events="none"><path d="M132 26Q180 12 228 26" fill="none" stroke="#bff7ff" stroke-width="' + (lampOn ? 5 : 3) + '" stroke-linecap="round" opacity="' + (lampOn ? .95 : .5) + '" filter="url(#blur2)"/><path d="M132 26Q180 12 228 26" fill="none" stroke="#f2feff" stroke-width="' + (lampOn ? 2.6 : 1.8) + '" stroke-linecap="round" opacity="' + (lampOn ? 1 : .75) + '"/></g>';

  // лобовое стекло
  var fgT = zoneTiles('fg').own, fgOn = (m === 'home' || m === 'clim') && fgT.some(isOn);
  var ws = '<path d="M130 106Q180 94 230 106L226 152H134Z" fill="url(#glass2)" stroke="#6f8fa3" stroke-opacity=".8"/>';
  if (fgOn) ws += '<g class="pul">' + [112, 120, 128, 136, 144].map(function (y) { return '<path d="M' + (138 + (152 - y) * .06) + ' ' + y + 'H' + (222 - (152 - y) * .06) + '" stroke="#ff9d42" stroke-width="1.4"/>'; }).join('') + '</g>';
  o += fgT.length ? hot('fg', '<rect class="hit" x="126" y="96" width="108" height="58"/>' + ws + ((m === 'home' || m === 'clim') ? badge(180, 126, 'fg', fgOn, '#ffb26b') : '')) : ws;

  // салон
  o += '<rect x="134" y="152" width="92" height="112" rx="18" fill="#0b141b"/><path d="M136 154H224V164Q180 170 136 164Z" fill="#141e26"/><rect x="160" y="156" width="40" height="5" rx="2.5" fill="#0d3a52" opacity=".9"/>';
  o += '<rect x="175" y="166" width="10" height="58" rx="4" fill="#18232c" stroke="#26343f" stroke-width=".6"/>';
  var SP = [[158, 186], [202, 186], [158, 236], [202, 236]];
  o += [0, 1, 2, 3].map(function (i) {
    var cx = SP[i][0], cy = SP[i][1], on = (m === 'home' || m === 'clim') ? seatTiles(i).filter(function(t){return !isMassage(t)&&isOn(t);}) : [];
    var v = on.some(function (t) { return kind(t).vent; }), h = !v && on.length > 0;
    var base = h ? '#4a2c18' : v ? '#173048' : '#232f39', edge = sel === 'seat' + i ? '#3ddbc0' : h ? '#ffb26b' : v ? '#7cc4ff' : '#3a4b58', sw = sel === 'seat' + i ? 2.4 : 1;
    var g = '<rect x="' + (cx - 15) + '" y="' + (cy - 16) + '" width="30" height="24" rx="8" fill="' + base + '" stroke="' + edge + '" stroke-width="' + sw + '"/>' +
      '<rect x="' + (cx - 16) + '" y="' + (cy + 7) + '" width="32" height="10" rx="5" fill="' + base + '" stroke="' + edge + '" stroke-width="' + sw + '"/>' +
      '<rect x="' + (cx - 7) + '" y="' + (cy + 17) + '" width="14" height="5" rx="2.5" fill="#1b252e" stroke="' + edge + '" stroke-width=".8"/>' +
      '<path d="M' + (cx - 9) + ' ' + (cy - 12) + 'v16M' + cx + ' ' + (cy - 12) + 'v16M' + (cx + 9) + ' ' + (cy - 12) + 'v16" stroke="#000" stroke-opacity=".25"/>';
    if (h || v) g += '<rect x="' + (cx - 15) + '" y="' + (cy - 16) + '" width="30" height="24" rx="8" fill="url(#' + (h ? 'warmG' : 'coolG') + ')" class="pul"/>';
    return hot('seat' + i, '<rect class="hit" x="' + (i % 2 ? 180 : 122) + '" y="' + (i < 2 ? 152 : 210) + '" width="58" height="58"/>' + g);
  }).join('');
  if (cabOn) o += '<ellipse cx="180" cy="204" rx="36" ry="42" fill="url(#warmG)" opacity=".55" pointer-events="none"/>';
  var stOn = (m === 'home' || m === 'clim') && pick(function (k) { return k.steer && !k.seat; }).some(isOn);
  o += '<g pointer-events="none"><ellipse cx="158" cy="168" rx="11" ry="4.2" fill="none" stroke="' + (stOn ? '#ffb26b' : '#93a8b6') + '" stroke-width="2.6"/><rect x="155" y="166" width="6" height="4" rx="1.5" fill="#93a8b6"/></g>';
  if ((m === 'home' || m === 'clim') && c.ac_on === true) o += '<g pointer-events="none">' + [146, 164, 196, 214].map(function (x, i) { return [0, 1, 2].map(function (j) { return '<circle cx="' + x + '" cy="166" r="' + (1.6 - j * .3) + '" fill="#7cc4ff" class="air" style="animation-delay:calc(var(--at, 0s) - ' + ((i * 300 + j * 800) / 1000) + 's)"/>'; }).join(''); }).join('') + '</g>';
  o += '<rect x="134" y="152" width="92" height="112" rx="18" fill="url(#glass2)" opacity=".38" stroke="' + ((m === 'home' || m === 'win') && c.sunroof_open === true ? '#7cc4ff' : '#6f8fa3') + '" stroke-opacity=".7" pointer-events="none"/>';

  // стёкла дверей: чем больше открыто, тем короче полоска
  o += SIDES.map(function (s, i) {
    var x = i % 2 ? 227 : 126, y = i < 2 ? 152 : 208, pct = isNum(wins[s]) ? Math.max(0, Math.min(100, wins[s])) : 0;
    return '<g pointer-events="none"><rect x="' + x + '" y="' + y + '" width="7" height="54" rx="3.5" fill="#05090d"/><rect x="' + x + '" y="' + y + '" width="7" height="' + (54 * (1 - pct / 100 * .82)).toFixed(1) + '" rx="3.5" fill="url(#glass2)" stroke="' + (pct > 0 ? '#7cc4ff' : '#6f8fa3') + '" stroke-width=".8"/></g>';
  }).join('');

  // двери: деталь на кузове и подпись сбоку — одна большая кнопка
  var DL = [[90, 118, 158], [270, 118, 158], [90, 194, 217], [270, 194, 217]];
  var doorG = [0, 1, 2, 3].map(function (i) {
    var left = i % 2 === 0, y0 = i < 2 ? 126 : 192, len = i < 2 ? 64 : 56, open = bodyMode && doors[SIDES[i]] === true, x = left ? 116 : 236;
    var col = open ? '#ffb26b' : sel === 'door' + i ? '#3ddbc0' : '#7f97a6';
    return hot('door' + i, '<rect class="hit" x="' + (left ? -10 : 238) + '" y="' + (i < 2 ? 93 : 181) + '" width="132" height="' + (i < 2 ? 88 : 68) + '" rx="8"/>' +
      '<path d="M' + (left ? 120 : 240) + ' ' + y0 + 'v' + len + '" stroke="#0a1015" stroke-width="1.2"/>' +
      '<g style="transform:rotate(' + (open ? (left ? 14 : -14) : 0) + 'deg);transform-box:fill-box;transform-origin:50% 0"><rect x="' + x + '" y="' + y0 + '" width="8" height="' + len + '" rx="3" fill="url(#paint)" stroke="' + col + '" stroke-width="' + (open || sel === 'door' + i ? 1.8 : 1) + '"/><rect x="' + (left ? x + 5 : x + 1) + '" y="' + (y0 + len * .45) + '" width="2" height="8" rx="1" fill="#c9d6de" opacity=".8"/></g>' +
      label('door' + i, DL[i][0], DL[i][1], left ? 'end' : 'start', left ? 122 : 238, DL[i][2], true));
  }).join('');
  o += doorG;

  // заднее стекло
  var rgT = zoneTiles('rg').own, rgOn = (m === 'home' || m === 'clim') && rgT.some(isOn);
  var rgl = '<path d="M136 266H224L220 300Q180 308 140 300Z" fill="url(#glass2)" stroke="#6f8fa3" stroke-opacity=".8"/>';
  if (rgOn) rgl += '<g class="pul">' + [272, 279, 286, 293].map(function (y) { return '<path d="M141 ' + y + 'H219" stroke="#ff9d42" stroke-width="1.3"/>'; }).join('') + '</g>';
  o += rgT.length ? hot('rg', '<rect class="hit" x="126" y="260" width="108" height="58"/>' + rgl + ((m === 'home' || m === 'clim') ? badge(180, 284, 'rg', rgOn, '#ffb26b') : '')) : rgl;

  // багажник (деталь и подпись — одна большая кнопка)
  var tOpen = bodyMode && c.trunk_open === true;
  o += '<path d="M140 302Q180 310 220 302L226 330Q180 342 134 330Z" fill="#05090d"/>';
  if (tOpen) o += '<rect x="148" y="308" width="64" height="20" rx="4" fill="#141d24" stroke="#2b3a45"/>';
  o += hot('trunk', '<rect class="hit" x="126" y="' + (rgT.length ? 318 : 302) + '" width="108" height="' + (rgT.length ? 72 : 88) + '" rx="8"/>' +
    '<g style="transform:translateY(' + (tOpen ? 12 : 0) + 'px) scaleY(' + (tOpen ? .75 : 1) + ');transform-box:fill-box;transform-origin:50% 100%"><path d="M140 302Q180 310 220 302L227 330Q180 342 133 330Z" fill="url(#paint)" stroke="' + (tOpen ? '#ffb26b' : '#7f97a6') + '" stroke-width="' + (tOpen ? 1.8 : 1) + '" stroke-opacity="' + (tOpen ? 1 : .6) + '"/></g>' +
    (bodyMode&&capZoneControl('trunk') ? badge(180, 320, 'trunk', tOpen, '#ffb26b') : '') + label('trunk', 180, 366, 'middle'));
  o += '<g pointer-events="none"><path d="M132 334Q180 348 228 334" fill="none" stroke="#ff3b4a" stroke-width="4" opacity=".6" filter="url(#blur2)"/><path d="M132 334Q180 348 228 334" fill="none" stroke="#ff8a94" stroke-width="1.6" stroke-linecap="round"/></g>';

  // лючки: рисуем только те, что у машины есть
  var port = function (key, cx, field, exists) {
    if (!exists) return '';
    var op = bodyMode && portState(key) === true, chg = false, left = cx < 180;
    var col = chg ? '#6ee7a0' : op ? '#ffb26b' : '#7f97a6';
    var g = '<rect x="' + (cx - 5) + '" y="236" width="10" height="13" rx="3" fill="' + (op || chg ? '#05090d' : 'url(#paint)') + '" stroke="' + col + '" stroke-width="' + (op || chg ? 1.5 : 1) + '"/>';
    if (chg) g += '<circle cx="' + cx + '" cy="242.5" r="9" fill="none" stroke="#6ee7a0" stroke-width="1.6" class="chg"/>' + SI('ev', cx - 5, 237, 10, '#6ee7a0');
    else if (op) g += '<circle cx="' + cx + '" cy="242.5" r="8" fill="none" stroke="#ffb26b" stroke-width="1.4"/>';
    return hot(key, g + label(key, left ? 90 : 270, 294, left ? 'end' : 'start', cx, 251));
  };
  o += port('portL', 120, 'charge_port_l', 'charge_port_l' in c || 'charge_port_open' in c || zoneTiles('portL').own.length > 0);
  o += port('portR', 240, 'charge_port_r', 'charge_port_r' in c || 'fuel_cap_open' in c || zoneTiles('portR').own.length > 0);

  // подписи раздела «Климат»
  if (m === 'clim') o += [['fg', 90, 80, 'end', 150, 126, 'Лобовое стекло'], ['steer', 90, 138, 'end', 147, 168, 'Руль'], ['seat0', 90, 196, 'end', 143, 190, 'Водитель'], ['seat2', 90, 254, 'end', 143, 236, 'Заднее левое'],
    ['mirror', 270, 80, 'start', 258, 128, 'Зеркала'], ['seat1', 270, 138, 'start', 217, 186, 'Пассажир'], ['seat3', 270, 196, 'start', 217, 236, 'Заднее правое'], ['rg', 270, 254, 'start', 215, 284, 'Заднее стекло']].map(function (q) {
    if(!capZoneVisible(q[0]))return '';
    return hot(q[0], label(q[0], q[1], q[2], q[3], q[4], q[5], false, q[6]));
  }).join('');
  // подписи раздела «Окна и люк»
  if (m === 'win') {
    o += [['w0', 90, 118, 'end', 128, 170], ['w1', 270, 118, 'start', 232, 170], ['w2', 90, 206, 'end', 128, 226], ['w3', 270, 206, 'start', 232, 226]].map(function (q) { return hot(q[0], label(q[0], q[1], q[2], q[3], q[4], q[5])); }).join('');
    if ('sunroof_open' in c || zoneTiles('sun').own.length) o += hot('sun', '<rect class="hit" x="126" y="-30" width="108" height="76" rx="8"/>' + label('sun', 180, -14, 'middle', 180, 24) + badge(180, 24, 'sun', c.sunroof_open === true, '#7cc4ff'));
  }


  // отдельные шторки на передней и задней половинах крыши; люк — отдельная зона сверху
  if (m === 'win') o += [['shadeF', 152, 90, 282, 'end'], ['shadeR', 208, 270, 282, 'start']].map(function (q) {
    var zt = zoneTiles(q[0]).own; if (!zt.length) return '';
    var on = zt.some(isOn), yy = q[1];
    return hot(q[0], '<rect class="hit" x="134" y="' + yy + '" width="92" height="56" rx="10"/>' +
      (on ? '<rect x="138" y="' + (yy + 4) + '" width="84" height="48" rx="8" fill="#7cc4ff" opacity=".16" pointer-events="none"/>' : '') +
      badge(180, yy + 28, 'sun', on, '#7cc4ff') + label(q[0], q[2], q[3], q[4], 180, yy + 28));
  }).join('');
  // климат запускается со схемы, обе доступные цепочки берём из каталога
  if (m === 'clim' && zoneTiles('climate').own.length) {
    var cy = m === 'home' ? 370 : 64, cx = m === 'home' ? 280 : 180, acOn = zoneTiles('climate').own.some(isOn);
    o += hot('climate', '<rect class="hit" x="' + (m === 'home' ? 256 : 153) + '" y="' + (cy - 24) + '" width="' + (m === 'home' ? 104 : 54) + '" height="48" rx="12"/>' + badge(cx, cy, 'clim', acOn, '#7cc4ff') +
      (m === 'clim' ? label('climate', 270, 28, 'start', 180, cy) : '<text x="300" y="' + (cy + 4) + '" class="ln">' + esc(L('Климат')) + '</text>'));
  }

  // раздел «Свет»: деталь на машине и подпись сбоку — одна кнопка, как у кузова
  var rearCab = zoneTiles('cabRL').own.length || zoneTiles('cabRR').own.length;
  var LROWS = [
    ['lampLo', 90, 62, 'end', 150, 30, 126, 14, 54, 88, 153, 62],
    ['lampHi', 270, 62, 'start', 210, 30, 180, 14, 54, 88, 207, 62]].concat(rearCab ? [
    ['cabL', 90, 170, 'end', 146, 181, 134, 152, 46, 58, 158, 181],
    ['cabR', 270, 170, 'start', 214, 181, 180, 152, 46, 58, 202, 181],
    ['cabRL', 90, 234, 'end', 146, 239, 134, 210, 46, 58, 158, 239],
    ['cabRR', 270, 234, 'start', 214, 239, 180, 210, 46, 58, 202, 239]] : [
    ['cabL', 90, 196, 'end', 146, 211, 134, 152, 46, 112, 158, 211],
    ['cabR', 270, 196, 'start', 214, 211, 180, 152, 46, 112, 202, 211]]).concat([
    ['flash', 90, 318, 'end', 146, 336, 126, 300, 54, 48, 156, 322],
    ['find', 270, 318, 'start', 214, 336, 180, 300, 54, 48, 204, 322]]);
  if (m === 'light') o += [LROWS][0].map(function (q) {
    var zt = zoneTiles(q[0]).own; if (!zt.length) return '';
    var zon = zt.some(isOn);
    return hot(q[0], '<rect class="hit" x="' + q[6] + '" y="' + q[7] + '" width="' + q[8] + '" height="' + q[9] + '" rx="8"/>' +
      badge(q[10], q[11], q[0] === 'find' ? 'sound' : 'light', zon, '#ffe08a') + label(q[0], q[1], q[2], q[3], q[4], q[5]));
  }).join('');


  // Вторая страница: батарея показана условно, а значения взяты из состояния авто.
  if (m === 'battery') {
    o += '<defs><marker id="energyArrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto" markerUnits="strokeWidth"><path d="M0 0L5 2.5L0 5Z" fill="#3ddbc0"/></marker></defs>';
    o += '<rect x="140" y="153" width="80" height="106" rx="12" fill="#102c30" stroke="#3ddbc0" stroke-width="1.4"/>';
    var pct = toNum(c.soc), fill = pct === null ? 0 : Math.max(0, Math.min(100, pct));
    o += '<rect x="144" y="' + (255 - fill * .98) + '" width="72" height="' + (fill * .98) + '" rx="7" fill="#29bb9d" opacity=".22"/>';
    for (var br = 0; br < 8; br++) o += '<path d="M146 ' + (162 + br * 12) + 'H214" stroke="#3ddbc0" stroke-opacity=".28" stroke-width=".8"/>';
    o += '<path d="M180 154V258" stroke="#3ddbc0" stroke-opacity=".2" stroke-width=".8"/>';
    o += '<text x="180" y="203" text-anchor="middle" fill="#c2fff1" font-size="13" font-weight="600">' + (pct === null ? '—' : esc(num(pct, 0)) + '%') + '</text>';
    var pair = function(a,b,unit,d){ var aa=toNum(a),bb=toNum(b);return (aa===null?'—':num(aa,d))+' / '+(bb===null?'—':num(bb,d))+' '+unit; };
    var data = [
      [true, 54, 'Ёмкость', dash(c.capacity_kwh, L('кВт·ч'), 1), 150, 166],
      [false, 54, 'Расчётная ёмкость', dash(c.capacity_calc_kwh, L('кВт·ч'), 1), 210, 166],
      [true, 134, 'Батарея min / max', pair(c.batt_temp_min,c.batt_temp_max,'°C',1), 150, 190],
      [false, 134, 'Напряжение', dash(c.batt_v,L('В'),1), 210, 190],
      [true, 214, 'Ток батареи', dash(c.batt_a,L('А'),1), 150, 220],
      [false, 214, 'Средний расход', dash(c.avg_kwh_per100,L('кВт·ч/100 км'),1), 210, 220],
      [true, 294, 'Ячейки min / max', pair(c.cell_v_min,c.cell_v_max,L('В'),3), 150, 246],
      [false, 294, 'Разброс ячеек', dash(c.cell_delta_mv,L('мВ'),0), 210, 246]
    ];
    data.forEach(function(q){var left=q[0],x=left?90:270,y=q[1];
      o += '<g class="battery-callout"><path d="M'+(left?96:264)+' '+(y+5)+'H'+(left?112:248)+'L'+q[4]+' '+q[5]+'" fill="none" stroke="#3ddbc0" stroke-opacity=".6" stroke-width=".85" marker-end="url(#energyArrow)"/>'+
        '<text x="'+x+'" y="'+y+'" text-anchor="'+(left?'end':'start')+'"><tspan class="bp-label" x="'+x+'">'+esc(L(q[2]))+'</tspan><tspan class="bp-value" x="'+x+'" dy="15">'+esc(q[3])+'</tspan></text></g>';
    });
    o += '<text x="180" y="-13" text-anchor="middle" class="ln">'+esc(L('Батарея и энергия'))+'</text>';
  }

  // давление в шинах
  var ty = c.tyres || {};
  if (bodyMode) o += [['fl', 90, 62, 'end'], ['fr', 270, 62, 'start'], ['rl', 90, 345, 'end'], ['rr', 270, 345, 'start']].map(function (q) {
    return '<text class="ty" x="' + q[1] + '" y="' + q[2] + '" text-anchor="' + q[3] + '">' + esc(tyre(ty[q[0]])) + '</text>';
  }).join('');

  var power = '';
  if (m === 'home') {
    var pst = powerState(), pcmd = powerStartCmd(), pbusy = busy.power || powerBusy() || (pcmd && busy['cmd:' + pcmd]);
    if (pst) { var plab = L(pst === 'on' ? (powerStopUsable() || !powerClimate() ? 'Машина включена. Нажмите, чтобы выключить двигатель и закрыть замки' : 'Климат включён. Нажмите, чтобы выключить') : pst === 'off' ? (pcmd === 'keyless_start_engine' ? 'Машина выключена. Нажмите, чтобы завести' : 'Машина выключена. Нажмите, чтобы включить климат') : 'Состояние машины неизвестно');
      power = '<button class="auto-power pw-' + pst + (pbusy ? ' busy' : '') + '" data-power="' + pst + '" aria-label="' + esc(plab) + '" title="' + esc(plab) + '"' + (pst === 'unknown' ? ' aria-disabled="true"' : '') + '>' + (pbusy ? '<i class="sp"></i>' : '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3v9M6.3 5.8a8.5 8.5 0 1 0 11.4 0"/></svg>') + '</button>'; }
  }
  return '<div class="car-wrap' + (carOnline() === false ? ' pale' : '') + '"><svg class="car3d" viewBox="' + (m === 'light' ? '-12 2 384 356' : '-12 -30 384 424') + '" width="100%" role="group" aria-label="' + L('Машина') + '">' + o + '</svg>' + power + '</div>';
}

