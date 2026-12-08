/* mz_resp.js — drawer sidebar for tablet/phone. */
(function () {
  function ready() {
    if (document.querySelector('.mz-burger')) return;
    var b = document.createElement('button');
    b.className = 'mz-burger';
    b.setAttribute('aria-label', 'القائمة');
    b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    document.body.appendChild(b);
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      document.body.classList.toggle('mz-drawer-open');
    });
    var ov = document.getElementById('mzOverlay');
    if (ov) ov.addEventListener('click', function () { document.body.classList.remove('mz-drawer-open'); });
    document.addEventListener('click', function (e) {
      if (!document.body.classList.contains('mz-drawer-open')) return;
      var side = document.getElementById('mzSide');
      if (side && side.contains(e.target)) return;
      if (e.target.closest && e.target.closest('.mz-burger')) return;
      document.body.classList.remove('mz-drawer-open');
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1100) document.body.classList.remove('mz-drawer-open');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
