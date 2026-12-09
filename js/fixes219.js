/* fixes219.js — توجيه شاشات نقاط البيع + عرض نوع قالب الضريبة بالعربي */
(function () {
  'use strict';

  /* ===== 1) توجيه قائمة نقاط البيع للشاشات الحقيقية ===== */
  var POS_MAP = {
    'شاشة البيع': 'pos-sale',
    'فتح نقطة البيع': 'pos-terminals',
    'إقفال نقطة البيع': 'pos-sessions',
    'فواتير نقاط البيع': 'pos-invoices',
    'سجل دمج الفواتير': 'pos-merges',
    'إعدادات نقاط البيع': 'pos-settings'
  };

  function mark(b) {
    try {
      Array.prototype.forEach.call(document.querySelectorAll('#nav .on, #nav .current, #nav .parent'), function (x) {
        x.classList.remove('on', 'current', 'parent');
        x.removeAttribute('aria-current');
      });
      b.classList.add('current');
      b.setAttribute('aria-current', 'page');
      var sub = b.closest('.sub');
      if (sub && sub.previousElementSibling) sub.previousElementSibling.classList.add('parent');
    } catch (e) {}
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('#nav .sub button, #nav button');
    if (!b) return;
    var label = (b.textContent || '').replace(/قريبًا/g, '').replace(/\*/g, '').trim();
    var route = POS_MAP[label];
    if (!route) return;
    var pages = null;
    try { pages = PAGES; } catch (err) { pages = null; }
    if (!pages || !pages[route]) return;
    e.preventDefault();
    e.stopPropagation();
    mark(b);
    var home = document.getElementById('home'), scr = document.getElementById('screen');
    if (home) home.hidden = true;
    if (scr) scr.hidden = false;
    if (typeof window.openRoute === 'function') window.openRoute(route);
    var hh = document.querySelector('header h1');
    if (hh) hh.textContent = 'نقاط البيع / ' + label;
  }, true);

  /* ===== 2) نوع قالب الضريبة: تحويل الكود لعربي في العرض ===== */
  var TYPE_AR = { T1: 'بيع', T2: 'شراء', T3: 'بيع وشراء', '1': 'بيع', '2': 'شراء', sale: 'بيع', purchase: 'شراء', both: 'بيع وشراء', sales: 'بيع' };
  function fixTaxTypes(root) {
    var cells = root.querySelectorAll('td');
    for (var i = 0; i < cells.length; i++) {
      var el = cells[i];
      if (el.children.length) continue;
      var t = (el.textContent || '').trim();
      var ar = TYPE_AR[t];
      if (ar && t !== ar) el.textContent = ar;
    }
  }
  function watch() {
    var scr = document.getElementById('screen');
    if (!scr) { setTimeout(watch, 400); return; }
    try {
      new MutationObserver(function () {
        var h = document.querySelector('#screen h2');
        if (!h || (h.textContent || '').indexOf('قوالب الضرائب') < 0) return;
        fixTaxTypes(document.getElementById('screen'));
      }).observe(scr, { childList: true, subtree: true });
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(watch, 600); });
  else setTimeout(watch, 600);
})();
