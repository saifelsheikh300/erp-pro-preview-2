/* mz_nav.js v4 — a screen may never show another screen's body under its own title.
   Pages register themselves with MZREG; anything not registered gets its own honest
   empty state (right title, right breadcrumb, «قيد التوصيل»), never a borrowed page. */
(function () {
  var PAGES = {};
  var enforcing = false;

  window.MZREG = function (k, fn) { if (k && typeof fn === 'function') PAGES[k] = fn; };
  /* v4: let the shell run a registered screen directly instead of routing it
     through the legacy router first (which could paint over the DB screen). */
  window.MZREG_HAS = function (k) { return !!(k && PAGES[k]); };
  window.MZREG_RUN = function (k) { if (k && PAGES[k]) { PAGES[k](); return true; } return false; };

  function app() { return document.getElementById('app'); }
  function lsget(k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function activeKey() { var k = lsget('mz_active'); return typeof k === 'string' ? k : ''; }
  function crumbLabel() {
    var c = lsget('mz_crumb');
    if (c && c.n) return String(c.n);
    var t = document.getElementById('mzTop');
    return t ? ((t.innerText || '').trim().split('\n')[0] || '') : '';
  }
  function handled(k) {
    if (!k) return true;
    if (k.indexOf('soon:') === 0) return true;
    if (k.charAt(0) === '#') return true;
    return k === 'home' || k === 'kpi' || k === 'invoices';
  }
  function empty(k) {
    var a = app(); if (!a) return;
    var n = crumbLabel() || 'هذه الشاشة';
    a.innerHTML = '<div class="e15-page mz-page"><div class="mz-soonpage" dir="rtl" data-mzk="' + k.replace(/"/g, '') + '">'
      + '<div class="ic"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/></svg></div>'
      + '<span class="chip">قيد التوصيل</span>'
      + '<h1>' + n + '</h1>'
      + '<p>شاشة «' + n + '» لسه بتتوصل بقاعدة البيانات. مفيش أرقام تجريبية هنا، ومفيش صفحة تانية بتتعرض مكانها.</p>'
      + '<div class="acts"><button class="e15-btn primary" onclick="ERP15.mzGo(\'home\',\'لوحة التحكم\',\'لوحة التحكم\')">رجوع للوحة التحكم</button></div>'
      + '</div></div>';
  }
  function tick() {
    if (!enforcing) return;
    var k = activeKey();
    var a = app(); if (!a) return;
    if (PAGES[k]) {
      if (!a.querySelector('[data-mzpage="' + k + '"]')) PAGES[k]();
      return;
    }
    if (handled(k)) return;
    var s = a.querySelector('.mz-soonpage');
    if (s && s.getAttribute('data-mzk') === k) return;
    empty(k);
  }
  function start() {
    document.addEventListener('click', function (e) {
      var s = document.getElementById('mzSide');
      if (s && e.target && s.contains(e.target)) { enforcing = true; setTimeout(tick, 120); setTimeout(tick, 500); }
    }, true);
    setInterval(tick, 400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
