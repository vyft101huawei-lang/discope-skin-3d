(function () {
  var out = {}, W = innerWidth;
  function add(s) { out[s] = 1; }
  function vis(e) {
    var r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false;
    for (var p = e; p && p !== document.documentElement; p = p.parentElement) { var c = getComputedStyle(p); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.05) return false; }
    return true;
  }
  function scroller(e) { for (var p = e.parentElement; p && p !== document.body; p = p.parentElement) { var c = getComputedStyle(p); if (/auto|scroll/.test(c.overflowX) && p.scrollWidth > p.clientWidth + 1) return true; } return false; }
  function nm(e) { return (e.id ? '#' + e.id : '') + '.' + String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).replace(/\s+/g, '.'); }
  document.querySelectorAll('button,a,input,[role=button]').forEach(function (b) {
    if (!vis(b)) return; var r = b.getBoundingClientRect();
    if (r.width < 43.5 || r.height < 43.5) add('SMALL ' + nm(b) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' «' + (b.textContent || b.getAttribute('aria-label') || '').trim().slice(0, 18) + '»');
    if (!scroller(b) && (r.left < -1 || r.right > W + 1)) add('OFFSCREEN ' + nm(b) + ' ' + Math.round(r.left) + '..' + Math.round(r.right));
  });
  var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
  while ((n = w.nextNode())) {
    var t = n.nodeValue.trim(); if (!t) continue; var e = n.parentElement; if (!e || /SCRIPT|STYLE/.test(e.tagName) || !vis(e)) continue;
    var cs = getComputedStyle(e), fs = parseFloat(cs.fontSize);
    if (fs < 13.9 && !e.closest('#tabs')) add('TINY ' + fs + ' ' + nm(e) + ' «' + t.slice(0, 16) + '»');
    if (e.scrollWidth > e.clientWidth + 1 && cs.overflow !== 'visible' && !/auto|scroll/.test(cs.overflowX)) add('CUT ' + nm(e) + ' «' + t.slice(0, 26) + '»');
    if (cs.overflow === 'visible' && e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1 && !/inline$/.test(cs.display)) add('OVER ' + nm(e) + ' «' + t.slice(0, 26) + '» ' + e.scrollWidth + '>' + e.clientWidth);
    var rg = document.createRange(); rg.selectNodeContents(n); var r = rg.getBoundingClientRect();
    if (!scroller(e) && r.width > 0 && (r.left < -1 || r.right > W + 1)) add('TEXTOFF ' + nm(e) + ' «' + t.slice(0, 26) + '» ' + Math.round(r.left) + '..' + Math.round(r.right));
  }
  if (document.documentElement.scrollWidth > W + 1) add('HSCROLL ' + document.documentElement.scrollWidth);
  return Object.keys(out);
})()
