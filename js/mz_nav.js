/* mz_nav.js — navigation must never leave another page's body under a new title. */
(function () {
  function app() { return document.getElementById('app'); }
  function label() {
    var t = document.getElementById('mzTop');
    if (!t) return '';
    return (t.innerText || '').trim().split('\n')[0] || '';
  }
  function emptyState(name) {
    var a = app(); if (!a) return;
    var n = name || label() || 'هذه الشاشة';
    a.innerHTML = '<div class="e15-page mz-page"><div class="mz-soonpage" dir="rtl">'
      + '<div class="ic"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m21 8-9-5-9 5v8l9 5 9-5z"/><path d="M3.3 7.3 12 12l8.7-4.7M12 22V12"/></svg></div>'
      + '<span class="chip">قيد التوصيل</span>'
      + '<h1>' + n + '</h1>'
      + '<p>شاشة «' + n + '» لسه بتتوصل بقاعدة البيانات. مفيش أرقام تجريبية هنا، ومفيش صفحة تانية بتتعرض مكانها.</p>'
      + '<div class="acts"><button class="e15-btn primary" onclick="navigate(\'desktop\')">رجوع للوحة التحكم</button></div>'
      + '</div></div>';
    document.body.classList.remove('ex-noside');
  }
  function guard(fn) {
    if (typeof fn !== 'function' || fn.__mzNav) return fn;
    var w = function () {
      var a = app();
      var before = a ? a.innerHTML : '';
      var want = arguments[1] || arguments[0] || '';
      var out = fn.apply(this, arguments);
      setTimeout(function () {
        var now = app() ? app().innerHTML : '';
        if (!now || now === before) emptyState(String(want).replace(/^#/, '') || label());
      }, 700);
      return out;
    };
    w.__mzNav = true;
    return w;
  }
  function install() {
    if (window.navigate) window.navigate = guard(window.navigate);
    var E = window.ERP15 || window.E;
    if (E && E.mzGo) E.mzGo = guard(E.mzGo);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(install, 0); });
  else setTimeout(install, 0);
})();
