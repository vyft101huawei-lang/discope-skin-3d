/* DiScope 3D · map.js — окно «Карта». */
// ---------- экран «Карта» ----------
function mapBox(c) {
  if (!isNum(c.lat) || !isNum(c.lon)) return '<div class="map"><div class="ph">' + I('pin', 28) + L('Положение неизвестно') + '</div></div>';
  if (!D.map || !D.map.tileUrl) return '<div class="map"><div class="ph">' + I('map', 28) + L('Карта откроется в приложении') + '</div></div>';
  var z = 16, n = Math.pow(2, z), fx = (c.lon + 180) / 360 * n, lat = Math.max(-85.05112878, Math.min(c.lat, 85.05112878)) * Math.PI / 180;
  var fy = (1 - Math.log(Math.tan(lat) + 1 / Math.cos(lat)) / Math.PI) / 2 * n;
  var tx = Math.floor(fx), ty = Math.floor(fy), offX = (fx - tx) * 256, offY = (fy - ty) * 256, imgs = '';
  for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) {
    if (ty + dy < 0 || ty + dy >= n) continue;
    var url = String(D.map.tileUrl).replace('{z}', z).replace('{x}', ((tx + dx) % n + n) % n).replace('{y}', ty + dy);
    imgs += '<img alt="" src="' + esc(url) + '" style="left:calc(50% + ' + (dx * 256 - offX) + 'px);top:calc(50% + ' + (dy * 256 - offY) + 'px)">';
  }
  return '<div class="map">' + imgs + '<div class="pin"></div></div>';
}
function row(label, value) { return '<div class="row"><span class="k">' + esc(L(label)) + '</span><span class="v' + (value === '—' ? ' none' : '') + '">' + value + '</span></div>'; }
function screenMap() {
  var c = D.car || {};
  return offlineBox() + '<section class="card">' + mapBox(c) + '<p class="hint" style="color:var(--fg);font-size:15px">' + (has(c.address) ? esc(c.address) : '—') + '</p>' +
    row('Координаты', isNum(c.lat) && isNum(c.lon) ? c.lat.toFixed(5) + ', ' + c.lon.toFixed(5) : '—') +
    row('Точность', dash(c.pos_acc_m, L('м'), 0)) + '<button class="row" data-details="position"><span class="k">'+L('Геопозиция')+'</span><span class="v">'+esc(ageVal(c.pos_age_s))+'</span>'+I('chev',16)+'</button>' +
    '<button class="btn p" data-open="map">' + I('map', 20) + L('Открыть карту') + '</button></section>';
}

