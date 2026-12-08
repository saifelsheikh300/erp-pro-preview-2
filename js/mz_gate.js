/* mz_gate.js — keep the app shell hidden until a real session exists. */
(function () {
  function hide() {
    var app = document.getElementById('app');
    if (app) app.style.setProperty('display', 'none', 'important');
  }
  function show() {
    var app = document.getElementById('app');
    if (app) app.style.removeProperty('display');
  }
  document.addEventListener('DOMContentLoaded', async function () {
    try {
      if (typeof supabaseClient === 'undefined') return;
      var res = await supabaseClient.auth.getSession();
      var session = res && res.data && res.data.session;
      if (!session) {
        hide();
        var login = document.getElementById('loginScreen');
        if (login) login.style.setProperty('display', 'flex', 'important');
        // keep it hidden if anything later re-renders the shell
        var mo = new MutationObserver(function () { if (app_hidden()) hide(); });
        function app_hidden() { return true; }
        var app = document.getElementById('app');
        if (app) mo.observe(app, { attributes: true, attributeFilter: ['style', 'class'] });
      }
    } catch (e) {}
  });
  window.mzGateShow = show;
})();
