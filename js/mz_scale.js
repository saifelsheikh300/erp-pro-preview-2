/* mz_scale.js — UI scale control: live zoom, 80–150%, 100% = the tuned density. */
(function () {
  var E = window.ERP15 || window.E; if (!E) return;
  var KEY = 'mz_scale';
  var MIN = 80, MAX = 150, STEP = 5;

  function read() {
    try { var v = parseFloat(localStorage.getItem(KEY)); return (v >= MIN && v <= MAX) ? v : 100; } catch (e) { return 100; }
  }
  function apply(v) {
    try {
      if (v === 100) document.documentElement.style.removeProperty('zoom');
      else document.documentElement.style.zoom = (v / 100);
    } catch (e) {}
  }
  function save(v) { try { localStorage.setItem(KEY, String(v)); } catch (e) {} }
  function set(v) { v = Math.max(MIN, Math.min(MAX, Math.round(v / STEP) * STEP)); apply(v); save(v); return v; }

  window.mzScale = { get: read, set: set, apply: apply };

  E.mzScalePage = function () {
    var app = document.getElementById('app'); if (!app) return;
    var v = read();
    var html = '<div class="e15-page mz-page"><div class="mz-hub" style="max-width:720px">'
      + '<h1>حجم الواجهة</h1><p>كبّر أو صغّر كل الشاشة. ١٠٠٪ هو الحجم المضبوط على مقاس منظومة.</p>'
      + '<div class="mz-card" style="margin-top:18px;padding:20px">'
      + '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px">'
      + '<span style="font-size:13px;color:#667085">حجم العرض</span>'
      + '<b id="mzScaleVal" style="font-size:20px;color:#172033">' + v + '%</b></div>'
      + '<input id="mzScaleRange" type="range" min="' + MIN + '" max="' + MAX + '" step="' + STEP + '" value="' + v + '" style="width:100%;accent-color:#7c3aed;direction:ltr">'
      + '<div style="display:flex;justify-content:space-between;font-size:11px;color:#98a2b3;margin-top:6px;direction:ltr"><span>' + MIN + '%</span><span>100%</span><span>' + MAX + '%</span></div>'
      + '<div style="display:flex;gap:10px;align-items:center;margin-top:16px">'
      + '<button id="mzScaleReset" class="e15-btn">إرجاع للافتراضي</button>'
      + '<button id="mzScale100" class="e15-btn">١٠٠٪</button>'
      + '<span style="font-size:11.5px;color:#98a2b3">بيتحفظ ويتطبق على كل الصفحات</span>'
      + '</div></div></div></div>';
    app.innerHTML = html;
    document.body.classList.remove('ex-noside');
    var r = document.getElementById('mzScaleRange'), out = document.getElementById('mzScaleVal');
    if (r) r.addEventListener('input', function () {
      var nv = set(parseFloat(r.value));
      if (out) out.textContent = nv + '%';
    });
    var rs = document.getElementById('mzScaleReset');
    if (rs) rs.addEventListener('click', function () {
      var nv = set(100); if (r) r.value = nv; if (out) out.textContent = nv + '%';
    });
    var h100 = document.getElementById('mzScale100');
    if (h100) h100.addEventListener('click', function () {
      var nv = set(100); if (r) r.value = nv; if (out) out.textContent = nv + '%';
    });
  };
  apply(read());
})();
