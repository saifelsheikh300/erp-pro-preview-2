/* mz_gate.js — keep the app shell hidden until a real session exists, and follow sign-in/out. */
(function () {
  function apply(session) {
    var app = document.getElementById('app');
    var login = document.getElementById('loginScreen');
    if (!session) {
      if (app) app.style.setProperty('display', 'none', 'important');
      if (login) login.style.setProperty('display', 'flex', 'important');
    } else {
      if (app) app.style.removeProperty('display');
      if (login) login.style.setProperty('display', 'none', 'important');
    }
  }
  document.addEventListener('DOMContentLoaded', async function () {
    try {
      if (typeof supabaseClient === 'undefined') return;
      var res = await supabaseClient.auth.getSession();
      apply(res && res.data ? res.data.session : null);
      supabaseClient.auth.onAuthStateChange(function (evt, sess) { setTimeout(function () { apply(sess); }, 0); });
    } catch (e) {}
  });
})();
