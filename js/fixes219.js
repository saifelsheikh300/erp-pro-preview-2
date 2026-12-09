/* fixes219.js — POS routing, POS board watchdog, tax type label, raw rpc name scrub */
(function () {
  'use strict';

  var POS_MAP = {
    'شاشة البيع': 'pos-sale',
    'فتح نقطة البيع': 'pos-terminals',
    'إقفال نقطة البيع': 'pos-sessions',
    'فاتورة نقاط البيع': 'pos-invoices',
    'فواتير نقاط البيع': 'pos-invoices',
    'سجل دمج الفواتير': 'pos-merges',
    'إعدادات نقاط البيع': 'pos-settings'
  };

  function mark(b) {
    try {
      var on = document.querySelectorAll('#nav .on, #nav .current, #nav .parent');
      for (var i = 0; i < on.length; i++) { on[i].classList.remove('on', 'current', 'parent'); on[i].removeAttribute('aria-current'); }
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

  /* type codes shown as Arabic in any table */
  var TYPE_AR = { T1: 'بيع', T2: 'شراء', T3: 'بيع وشراء', '1': 'بيع', '2': 'شراء', sale: 'بيع', purchase: 'شراء', both: 'بيع وشراء', sales: 'بيع' };
  function fixTypes(root) {
    var cells = root.querySelectorAll('td');
    for (var i = 0; i < cells.length; i++) {
      var el = cells[i];
      if (el.children.length) continue;
      var t = (el.textContent || '').trim();
      if (TYPE_AR[t] && TYPE_AR[t] !== t) el.textContent = TYPE_AR[t];
    }
  }

  function scrub(root) {
    try {
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      var n, todo = [];
      while ((n = walker.nextNode())) {
        var v = n.nodeValue || '';
        if (v.indexOf('من rpc_pos_settings') >= 0) todo.push([n, v.replace('من rpc_pos_settings', 'الإعدادات المحفوظة في قاعدة البيانات')]);
      }
      for (var i = 0; i < todo.length; i++) todo[i][0].nodeValue = todo[i][1];
    } catch (e) {}
  }

  function watchdog() {
    var scr = document.getElementById('screen');
    if (!scr) return;
    var h = scr.querySelector('h2') || scr.querySelector('h3');
    var title = h ? (h.textContent || '') : '';
    var isPosBoard = title.indexOf('أجهزة نقاط البيع') >= 0 || title.indexOf('ورديات الكاشير') >= 0;
    if (!isPosBoard) return;
    if (scr.getAttribute('data-pos-watch') === title) return;
    scr.setAttribute('data-pos-watch', title);
    setTimeout(function () {
      var h2 = scr.querySelector('h2') || scr.querySelector('h3');
      if (!h2 || (h2.textContent || '') !== title) return;
      var box = scr.querySelector('.stats');
      if (!box) return;
      var kids = box.children, allDash = kids.length > 0;
      for (var i = 0; i < kids.length; i++) {
        if ((kids[i].innerText || '').indexOf('—') < 0) { allDash = false; break; }
      }
      if (!allDash) return;
      var note = document.createElement('div');
      note.className = 'note';
      note.style.marginTop = '10px';
      note.innerHTML = '<span>مفيش بيانات وصلت من الخادم للشاشة دي. اضغط «تحديث» فوق. لو فضلت فاضية، الجلسة محتاجة تسجيل دخول.</span>';
      box.parentNode.insertBefore(note, box.nextSibling);
    }, 6000);
  }

  setInterval(function () {
    var s = document.getElementById('screen');
    if (!s) return;
    scrub(s);
    fixTypes(s);
    watchdog();
  }, 1500);
})();
