/* mz_demoflag.js — loud banner on any screen that is not wired to the database yet. */
(function () {
  var WIRED = ['.mz-dash', '.mz-inv-head', '.mz-invf', '.mz-hub', '.mz-soonpage'];
  var WIRED_TITLES = ['\u0644\u0648\u062d\u0629 \u0627\u0644\u062a\u062d\u0643\u0645', '\u0641\u0648\u0627\u062a\u064a\u0631 \u0627\u0644\u0645\u0628\u064a\u0639\u0627\u062a', '\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a'];
  function has(el, sel) { return !!el.querySelector(sel); }
  function title() {
    var t = document.getElementById('mzTop');
    if (!t) return '';
    var h = t.querySelector('.mz-crumb, .mz-title, h1, b, span');
    return (t.innerText || '').trim().split('\n')[0];
  }
  function wired(el) {
    if (has(el, '[data-mzpage]')) return true;
    if (has(el, '.mz-invf')) return true;
    if (has(el, '.mz-soonpage')) return true;                    // invoice form is always live
    var t = title();
    var okTitle = WIRED_TITLES.indexOf(t) >= 0;
    if (!okTitle) return false;                               // any other page title = not wired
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
