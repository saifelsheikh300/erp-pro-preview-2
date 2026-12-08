/* navsnap.js — يمنع قطع أي صف في القائمة الجانبية نصّها عند الحد العلوي.
   بيشتغل مع أي سكرول (ماوس، تاتش، كيبورد): بيقيس الصف المقطوع فعلياً بـgetBoundingClientRect
   وبيحاذي حدوده مع أعلى القائمة، ولو مفيش مكان تحت بيطلع لفوق يخفي الصف المقطوع بالكامل. */
(function () {
  function snap() {
    var nav = document.getElementById('nav');
    if (!nav) return;
    var items = [].slice.call(nav.querySelectorAll('.item'));
    if (!items.length) return;
    var nr = nav.getBoundingClientRect();
    var cutTop = null, cutBottom = null;
    for (var i = 0; i < items.length; i++) {
      var r = items[i].getBoundingClientRect();
      if (r.top < nr.top - 1 && r.bottom > nr.top + 1) { cutTop = r.top; cutBottom = r.bottom; break; }
    }
    if (cutTop === null) return;
    var maxTop = nav.scrollHeight - nav.clientHeight;
    var down = nav.scrollTop + (nr.top - cutTop);
    var target = (down <= maxTop) ? down : nav.scrollTop - (cutBottom - nr.top);
    if (target < 0) target = 0;
    if (target > maxTop) target = maxTop;
    if (Math.abs(target - nav.scrollTop) < 1) return;
    nav.scrollTop = target;
  }
  function wire() {
    var nav = document.getElementById('nav');
    if (!nav) { setTimeout(wire, 250); return; }
    var t = null;
    nav.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(snap, 120); }, { passive: true });
    setTimeout(snap, 500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
})();
