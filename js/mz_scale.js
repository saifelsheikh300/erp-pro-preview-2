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
    // render the real settings hub first, then add the scale card as one of its sections
    if (window.ERP15 && window.ERP15.mzGo) {
      try { window.ERP15.mzGo('#hubsettings', '\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a', '\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a'); } catch (e) {}
    }
    var v = read();
    var grid = document.querySelector('.mz-hubgrid');
    var host = grid || app;
    var wrap = document.createElement('div');
    wrap.className = grid ? 'mz-hubcard mz-scalecard' : '';
    wrap.style.cssText = grid ? 'cursor:default;align-items:flex-start' : 'margin-top:18px;padding:20px;border:1px solid #e4e7ec;border-radius:12px;background:#fff';
    wrap.innerHTML = '<div style="width:100%">'
      + '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px">'
      + '<b style="font-size:14px;color:#172033">\u062d\u062c\u0645 \u0627\u0644\u0648\u0627\u062c\u0647\u0629</b>'
      + '<b id="mzScaleVal" style="font-size:18px;color:#7c3aed">' + v + '%</b></div>'
      + '<input id="mzScaleRange" type="range" min="' + MIN + '" max="' + MAX + '" step="' + STEP + '" value="' + v + '" style="width:100%;accent-color:#7c3aed;direction:ltr">'
      + '<div style="display:flex;justify-content:space-between;font-size:10.5px;color:#98a2b3;margin-top:4px;direction:ltr"><span>' + MIN + '%</span><span>100%</span><span>' + MAX + '%</span></div>'
      + '<div style="display:flex;gap:8px;align-items:center;margin-top:12px;flex-wrap:wrap">'
      + '<button id="mzScaleReset" class="e15-btn" style="font-size:12px;padding:6px 10px">\u0625\u0631\u062c\u0627\u0639 \u0644\u0644\u0627\u0641\u062a\u0631\u0627\u0636\u064a</button>'
      + '<button id="mzScale100" class="e15-btn" style="font-size:12px;padding:6px 10px">100%</button>'
      + '<span style="font-size:11px;color:#98a2b3">\u064a\u062a\u062d\u0641\u0638 \u0648\u064a\u062a\u0637\u0628\u0642 \u0639\u0644\u0649 \u0643\u0644 \u0627\u0644\u0635\u0641\u062d\u0627\u062a</span>'
      + '</div></div>';
    host.appendChild(wrap);
    document.body.classList.remove('ex-noside');
    var r = document.getElementById('mzScaleRange'), out = document.getElementById('mzScaleVal');
    function paint(nv) { if (r) r.value = nv; if (out) out.textContent = nv + '%'; }
    if (r) r.addEventListener('input', function () { paint(set(parseFloat(r.value))); });
    var rs = document.getElementById('mzScaleReset'); if (rs) rs.addEventListener('click', function () { paint(set(100)); });
    var h = document.getElementById('mzScale100'); if (h) h.addEventListener('click', function () { paint(set(100)); });
  };
  apply(read());
})();
