/* mz_resp.js v2 — one drawer, one state. The topbar menu button and the CSS agree on it. */
(function () {
  function isOpen() { return document.body.classList.contains('drawer-open'); }
  function set(on) {
    document.body.classList[on ? 'add' : 'remove']('drawer-open');
    document.body.classList[on ? 'add' : 'remove']('mz-drawer-open');
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('#mzDrawerBtn')) { setTimeout(function () { set(isOpen()); }, 0); return; }
    if (t.closest('#mzOverlay')) { set(false); }
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  try {
    new MutationObserver(function () {
      var a = isOpen(), b = document.body.classList.contains('mz-drawer-open');
      if (a && !b) document.body.classList.add('mz-drawer-open');
      if (!a && b) document.body.classList.remove('mz-drawer-open');
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  } catch (err) {}
})();
