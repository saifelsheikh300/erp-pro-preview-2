/* mz_emp.js — employees (الموظفون), live from the database. */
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
    var r = await c.from('employees').select('id,name,phone,job_title,status,deleted_at');
    if (r.error) throw r.error;
    return { rows: (r.data || []).map(function (x) {
      return { id: x.id, name: x.name || '—', phone: x.phone || '', job: x.job_title || '', status: x.status || '', deleted: !!x.deleted_at };
    }) };
  }

  function render() {
    var app = document.getElementById('app'); if (!app) return;
    if (!LIVE) {
      app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="employees" style="padding:44px;text-align:center;color:#667085;font-size:13px">جارٍ تحميل الموظفين من قاعدة البيانات…</div>';
      load().then(function (res) {
        if (res && res.noAuth) { if (window.MZGateLost) window.MZGateLost(); app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="employees" style="padding:44px;text-align:center;font-size:13px;color:#b45309">سجّل الدخول لعرض موظفيك من قاعدة البيانات.</div>'; return; }
        LIVE = res.rows; render();
      }).catch(function (e) {
        app.innerHTML = '<div class="e15-page mz-page mz-inv" data-mzpage="employees" style="padding:44px;text-align:center;font-size:13px;color:#b91c1c">تعذّر تحميل الموظفين: ' + esc(e && e.message || e) + '</div>';
      });
      return;
    }
    var all = LIVE.filter(function (r) { return !r.deleted; });
    var rows = all.filter(function (r) {
      if (!state.q) return true;
      var q = state.q.toLowerCase();
      return (r.name + ' ' + r.phone + ' ' + r.job).toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'ar'); });
    var active = all.filter(function (r) { return !/موقوف|غير نشط|inactive/i.test(r.status); }).length;
    var jobs = {};
    all.forEach(function (r) { if (r.job) jobs[r.job] = 1; });

    var usr = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>';
    var mag = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>';
    function kpi(label, val, tint) { return '<div class="mz-kcard"><div class="v">' + val + '</div><div class="l">' + label + '</div><span class="kic" style="background:' + tint + '">' + usr + '</span></div>'; }
    var head = '<div class="mz-inv-head"><div class="rh"><h1>الموظفون</h1><span class="cnt">' + all.length + '</span><span class="ic">' + usr + '</span></div><div class="lh"></div></div>';
    var kpis = '<div class="mz-inv-kpis">'
      + kpi('إجمالي الموظفين', num(all.length), 'rgba(124,58,237,.12)')
      + kpi('على رأس العمل', num(active), 'rgba(22,163,74,.12)')
      + kpi('وظائف مختلفة', num(Object.keys(jobs).length), 'rgba(234,138,0,.12)')
      + '</div>';
    var tools = '<div class="mz-inv-tools"><div class="mz-isearch">' + mag + '<input type="text" placeholder="بحث بالاسم أو التليفون أو الوظيفة…" value="' + esc(state.q) + '"></div></div>';
    var body = rows.map(function (r) {
      return '<tr data-eid="' + esc(r.id) + '">'
        + '<td class="no" style="font-weight:600">' + esc(r.name) + '</td>'
        + '<td dir="ltr" style="text-align:right">' + (r.phone ? esc(r.phone) : '—') + '</td>'
        + '<td>' + (r.job ? esc(r.job) : '—') + '</td>'
        + '<td>' + (r.status ? esc(r.status) : '—') + '</td></tr>';
    }).join('');
    var emptyRow = '<tr><td colspan="4" style="text-align:center;color:#98a2b3;padding:26px;font-size:13px">'
      + (all.length ? 'لا يوجد موظف مطابق للبحث.' : 'لا يوجد موظفون مسجّلون في قاعدة البيانات بعد.') + '</td></tr>';
    var table = '<div class="mz-inv-wrap"><table class="mz-inv-tbl mz-emp-tbl" style="min-width:0;width:100%"><thead><tr>'
      + '<th>الاسم</th><th>التليفون</th><th>الوظيفة</th><th>الحالة</th>'
      + '</tr></thead><tbody>' + (body || emptyRow) + '</tbody></table></div>';
    var fix = '<style>'
      + 'body.mz .mz-inv .mz-emp-tbl{ width:100% !important; min-width:0 !important; table-layout:auto !important }'
      + 'body.mz .mz-inv .mz-emp-tbl th:nth-child(n), body.mz .mz-inv .mz-emp-tbl td:nth-child(n){ width:auto !important; white-space:nowrap }'
      + 'body.mz .mz-inv .mz-emp-tbl th:nth-child(1){ width:34% !important }'
      + '</style>';
    app.innerHTML = fix + '<div class="e15-page mz-page mz-inv" data-mzpage="employees">' + head + kpis + tools + table + '</div>';
    var inp = app.querySelector('.mz-isearch input');
    if (inp) inp.addEventListener('input', function () {
      state.q = inp.value; var pos = inp.selectionStart; render();
      var n2 = app.querySelector('.mz-isearch input'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) {} }
    });
  }

  E.mzEmployees = render;
  if (window.MZREG) window.MZREG('employees', render);
})();
