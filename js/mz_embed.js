/* mz_embed.js v1 — open one registered screen with no app chrome, for the shell iframe.
   Only runs when the URL carries embed=1; the normal app is untouched. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('embed') !== '1') return;
  var key = q.get('screen') || '';

  function chrome() {
    if (document.getElementById('mzEmbedCss')) return;
    var s = document.createElement('style');
    s.id = 'mzEmbedCss';
    s.textContent =
      '#mzSide,#mzSide *,#mzTop,#mzOverlay,#mzDrawerBtn,#sidebarBackdrop{display:none!important}' +
      'html,body,body.mz{padding:0!important;margin:0!important;background:#fff!important;min-height:0!important}' +
      '#app{width:100%!important;max-width:none!important;margin:0!important;padding:0!important;border:0!important;box-shadow:none!important;border-radius:0!important}';
    document.head.appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', chrome); else chrome();

  var n = 0;
  var iv = setInterval(function () {
    n++;
    var ready = document.body && document.body.classList.contains('e15-ready');
    if (ready && window.MZREG_HAS && window.MZREG_HAS(key)) {
      clearInterval(iv);
      chrome();
      try { window.MZREG_RUN(key); } catch (e) {}
      setTimeout(chrome, 1000);
      document.documentElement.setAttribute('data-mzembed', key);
      return;
    }
    if (n > 160) { clearInterval(iv); document.documentElement.setAttribute('data-mzembed', 'timeout:' + key); }
  }, 250);
})();
