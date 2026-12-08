/* mz_demoflag.js — loud banner on any screen that is not wired to the database yet. */
(function () {
  var WIRED = ['.mz-dash', '.mz-inv-head', '.mz-invf', '.mz-hub'];
  function wired(el) {
    for (var i = 0; i < WIRED.length; i++) if (el.querySelector(WIRED[i])) return true;
    return false;
  }
  function banner() {
    var d = document.createElement('div');
    d.id = 'mzDemoBanner';
    d.setAttribute('dir', 'rtl');
    d.style.cssText = 'position:relative;z-index:60;margin:0 0 14px;padding:14px 16px;border:2px solid #dc2626;border-radius:10px;'
      + 'background:#fef2f2;color:#991b1b;font-size:14px;font-weight:700;line-height:1.8;display:flex;gap:10px;align-items:flex-start';
    d.innerHTML = '<span style="font-size:18px;line-height:1">⚠️</span>'
      + '<span>هذه الشاشة <u>غير موصولة بقاعدة البيانات بعد</u>. كل الأرقام والأسماء الظاهرة هنا <u>بيانات تجريبية</b> وليست بيانات شركتك. '
      + 'الشاشات الموصولة فعلياً حتى الآن: لوحة التحكم، فواتير المبيعات وقائمتها، والإعدادات.</span>';
    return d;
  }
  function scan() {
    var app = document.getElementById('app');
    if (!app) return;
    var has = document.getElementById('mzDemoBanner');
    var empty = app.children.length === 0 || (app.children.length === 1 && app.children[0].id === 'mzDemoBanner');
    if (empty) { if (has) has.remove(); return; }
    if (wired(app)) { if (has) has.remove(); return; }
    if (!has) app.insertBefore(banner(), app.firstChild);
  }
  function start() {
    var app = document.getElementById('app');
    if (!app) return;
    var t = null;
    new MutationObserver(function () {
      if (t) clearTimeout(t);
      t = setTimeout(scan, 60);
    }).observe(app, { childList: true });
    scan();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
