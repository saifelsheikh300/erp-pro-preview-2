/* mz_wh.js — warehouses (المستودعات), new Manzuma shell, live from the database. */
(function () {
  var E = window.ERP15 || window.E;
  if (!E) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function num(v) { return (Number(v) || 0).toLocaleString('en-US'); }
  var state = { q: '' };
  var LIVE = null;

  async function load() {
    var c = (typeof supabaseClient !== 'undefined') ? supabaseClient : null;
    if (!c) throw new Error('لا توجد طبقة اتصال بقاعدة البيانات.');
    var s = await c.auth.getSession();
    if (!s || !s.data || !s.data.session) return { noAuth: true };
    var r = await c.from('warehouses').select('id,name,code,location,description,manager_name,is_default_online,branch_type,deleted_at');
    if (r.error) throw r.error;
    return { rows: (r.data || []).map(function (x) {
      return { id: x.id, name: x.name || '—', code: x.code || '', location: x.location || '',
        desc: x.description || '', manager: x.manager_name || '', online: !!x.is_default_online,
        type: x.branch_type || '', deleted: !!x.deleted_at };
    }) };
  }

  function render() {
    var app = document.getElementById('app'); if (!app) return;
    if (!LIVE) {
      app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="warehouses" style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل المستودعات من قاعدة البيانات…</div>';
      load().then(function (res) {
        if (res && res.noAuth) { if (window.MZGateLost) window.MZGateLost(); app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="warehouses" style="padding:44px;text-align:center;font-size:13px;color:#b45309">سجّل الدخول لعرض مستودعاتك من قاعدة البيانات.</div>'; return; }
        LIVE = res.rows; render();
      }).catch(function (e) {
        app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="warehouses" style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل المستودعات: ' + esc(e && e.message || e) + '</div>';
      });
      return;
    }
    var all = LIVE.filter(function (r) { return !r.deleted; });
    var rows = all.filter(function (r) {
      if (!state.q) return true;
      var q = state.q.toLowerCase();
      return (r.name + ' ' + r.code + ' ' + r.location + ' ' + r.manager).toLowerCase().indexOf(q) >= 0;
    });
    var online = all.filter(function (r) { return r.online; }).length;
    var withMgr = all.filter(function (r) { return !!r.manager; }).length;
    var wh = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 9 12 4l9 5"/><path d="M5 10v9M9.5 10v9M14.5 10v9M19 10v9"/><path d="M3 20h18"/></svg>';
    var mag = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';
    function kpi(label, val, tint) {
      return '<div class="mz-kcard"><div class="v">' + val + '</div><div class="l">' + label + '</div><span class="kic" style="background:' + tint + '">' + wh + '</span></div>';
    }
    var head = '<div class="mz-inv-head"><div class="rh"><h1>المستودعات</h1><span class="cnt">' + all.length + '</span><span class="ic">' + wh + '</span></div><div class="lh"></div></div>';
    var kpis = '<div class="mz-inv-kpis">'
      + kpi('إجمالي المستودعات', num(all.length), 'rgba(124,58,237,.12)')
      + kpi('مستودع أونلاين افتراضي', num(online), 'rgba(22,163,74,.12)')
      + kpi('له مدير مسجّل', num(withMgr), 'rgba(234,138,0,.12)')
      + '</div>';
    var tools = '<div class="mz-inv-tools"><div class="mz-isearch">' + mag + '<input type="text" placeholder="بحث بالاسم أو الكود أو الموقع…" value="' + esc(state.q) + '"></div></div>';
    var body = rows.map(function (r) {
      return '<tr data-wid="' + esc(r.id) + '">'
        + '<td class="no" style="font-weight:600">' + esc(r.name) + '</td>'
        + '<td dir="ltr" style="text-align:right">' + (r.code ? esc(r.code) : '—') + '</td>'
        + '<td>' + (r.location ? esc(r.location) : '—') + '</td>'
        + '<td>' + (r.manager ? esc(r.manager) : '—') + '</td>'
        + '<td>' + (r.type ? esc(r.type) : '—') + '</td>'
        + '<td><span class="mz-chip" style="color:#15803d;border-color:#15803d">نشط</span></td></tr>';
    }).join('');
    var emptyRow = '<tr><td colspan="6" style="text-align:center;color:#98a2b3;padding:26px;font-size:13px">'
      + (all.length ? 'لا يوجد مستودع مطابق للبحث.' : 'لا توجد مستودعات مسجّلة في قاعدة البيانات بعد.') + '</td></tr>';
    var table = '<div class="mz-inv-wrap"><table class="mz-inv-tbl mz-wh-tbl" style="min-width:0;width:100%"><thead><tr>'
      + '<th>المستودع</th><th>الكود</th><th>الموقع</th><th>المدير</th><th>النوع</th><th>الحالة</th>'
      + '</tr></thead><tbody>' + (body || emptyRow) + '</tbody></table></div>';
    var fix = '<style>'
      + 'body.mz .mz-inv .mz-wh-tbl{ width:100% !important; min-width:0 !important; table-layout:auto !important }'
      + 'body.mz .mz-inv .mz-wh-tbl th:nth-child(n), body.mz .mz-inv .mz-wh-tbl td:nth-child(n){ width:auto !important; white-space:nowrap }'
      + 'body.mz .mz-inv .mz-wh-tbl th:nth-child(1){ width:30% !important }'
      + '</style>';
    app.innerHTML = fix + '<div class="e15-page mz-page mz-inv" data-mzpage="warehouses">' + head + kpis + tools + table + '</div>';
    var inp = app.querySelector('.mz-isearch input');
    if (inp) inp.addEventListener('input', function () {
      state.q = inp.value; var pos = inp.selectionStart; render();
      var n2 = app.querySelector('.mz-isearch input'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} }
    });
  }

  E.mzWarehouses = render;
  if (window.MZREG) window.MZREG('warehouses', render);
})();
