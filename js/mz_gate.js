/* mz_gate.js — keep the app shell hidden until a real session exists. */
(function () {
  document.addEventListener('DOMContentLoaded', async function () {
    try {
      if (typeof supabaseClient === 'undefined') return;
      var res = await supabaseClient.auth.getSession();
      var session = res && res.data && res.data.session;
      var app = document.getElementById('app');
      var login = document.getElementById('loginScreen');
      if (!session) {
        if (app) app.style.display = 'none';
        if (login) login.style.display = 'flex';
      }
    } catch (e) {}
  });
})();
