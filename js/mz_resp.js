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

/* v3 — the layout must know the real room it has, not the screen size in device pixels.
   150% zoom on a 390 phone leaves 260 CSS px; media queries cannot see that. */
(function () {
  function sync() {
    try {
      var z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
      var eff = Math.round(window.innerWidth / z);
      var h = document.documentElement;
      h.setAttribute('data-mzeff', eff);
      h.classList.toggle('mz-tiny', eff < 330);
    } catch (e) {}
  }
  setInterval(sync, 400);
  window.addEventListener('resize', sync);
  document.addEventListener('DOMContentLoaded', sync);
  sync();
})();
