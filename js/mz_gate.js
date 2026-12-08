/* mz_gate.js v3 — keep the app shell hidden until a real session exists, follow sign-in/out,
   and when a session drops mid-screen show the login form instead of the shell with a message. */
(function () {
  var applied = null;
  function apply(session) {
    var on = !!session;
    var app = document.getElementById('app');
    var login = document.getElementById('loginScreen');
    if (!on) {
      if (app) app.style.setProperty('display', 'none', 'important');
      if (login) login.style.setProperty('display', 'flex', 'important');
      if (document.body) document.body.classList.add('mz-lost');
    } else {
      if (app) app.style.removeProperty('display');
      if (login) login.style.setProperty('display', 'none', 'important');
      if (document.body) document.body.classList.remove('mz-lost');
    }
    applied = on;
  }
  function lost() { apply(null); }
  window.MZGateLost = lost;
  async function check() {
    try {
      if (typeof supabaseClient === 'undefined') return;
      var res = await supabaseClient.auth.getSession();
      var sess = res && res.data ? res.data.session : null;
      if (!sess) { lost(); return; }
      if (applied !== true) apply(sess);
    } catch (e) {}
  }
  document.addEventListener('DOMContentLoaded', async function () {
    try {
      if (typeof supabaseClient === 'undefined') return;
      var res = await supabaseClient.auth.getSession();
      apply(res && res.data ? res.data.session : null);
      supabaseClient.auth.onAuthStateChange(function (evt, sess) { setTimeout(function () { apply(sess); }, 0); });
      setInterval(check, 20000);
      window.addEventListener('focus', check);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
    } catch (e) {}
  });
})();
