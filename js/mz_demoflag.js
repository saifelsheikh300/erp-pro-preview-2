/* mz_demoflag.js v8 — loud banner on any screen that is not wired to the database yet. */
(function () {
  /* v8: the decision follows what the page actually renders, not a name list.
     A page is wired when it shows a real DB-backed screen, the invoice form,
     a hub/menu page, or the shell's own «قيد التوصيل» page (which already
     says so itself). Everything else keeps the banner. */
  var WIRED = ['[data-mzpage]', '.mz-invf', '.mz-hub', '.mz-soonpage', '.mz-dash'];
  function has(el, sel) { return !!el.querySelector(sel); }
  function wired(el) {
    for (var i = 0; i < WIRED.length; i++) if (has(el, WIRED[i])) return true;
    return false;
  }
  function banner() {
    var d = document.createElement('div');
    d.id = 'mzDemoBanner';
    d.setAttribute('dir', 'rtl');
    d.style.cssText = 'position:relative;z-index:60;margin:0 0 14px;padding:14px 16px;border:2px solid #dc2626;border-radius:10px;'
      + 'background:#fef2f2;color:#991b1b;font-size:14px;font-weight:700;line-height:1.8;display:flex;gap:10px;align-items:flex-start';
    d.innerHTML = '<span style="font-size:18px;line-height:1">⚠️</span>'
      + '<span>هذه الشاشة <u>غير موصولة بقاعدة البيانات بعد</u>. أي أرقام أو أسماء ظاهرة هنا <u>ليست بيانات شركتك</u>. '
      + 'الشاشات الموصولة فعلًا هي اللي مش بتظهر فيها الرسالة دي — افتح أي شاشة من القائمة وشوف: لو مفيش تحذير أحمر، يبقى الشاشة بتقرأ من قاعدة البيانات.</span>';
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
    setInterval(scan, 700);
    scan();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
